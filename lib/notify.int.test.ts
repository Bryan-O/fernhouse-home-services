// Integration test for the "texts aren't live yet" email fallback (TEXTS_LIVE = false) against the
// local Supabase stack. No Twilio/Resend keys, so the `messages` table shows what would be sent.
// Run: npm run test:int (needs `npx supabase start`).
import { beforeAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';

const RUN = !!process.env.SUPABASE_INT;
const OWNER_MOBILE = '+14045550198';
const OWNER_EMAIL = 'owner@example.com';

type Db = ReturnType<typeof import('./supabase/admin').createServiceClient>;
let db: Db;
let notify: typeof import('./notify');
let config: typeof import('./config');
let todayIso: () => string;
let addDays: (iso: string, n: number) => string;

const mobile = () => `+1404556${String(Math.floor(Math.random() * 9000) + 1000)}`;

const messages = async (where: Record<string, string>) => {
  let q = db.from('messages').select('template, channel, subject, body, to_address, dedupe_key, error');
  for (const [k, v] of Object.entries(where)) q = q.eq(k, v);
  return (await q).data ?? [];
};

let owner: string | null = null;
/** The auth user who verifies documents (the owner). */
async function ownerId() {
  if (owner) return owner;
  const { data, error } = await db.auth.admin.createUser({ email: `owner-${randomUUID().slice(0, 8)}@example.com`, email_confirm: true });
  if (error) throw new Error(error.message);
  return (owner = data.user.id);
}

/** A confirmed weekly yard plan whose first visit is done and waiting on a cleanup-upgrade answer. */
async function yardWithPendingUpgrade() {
  const phone = mobile();
  const email = `${phone.slice(-4)}-${randomUUID().slice(0, 4)}@example.com`;
  let plan: string | null = null;
  for (const day of ['mon', 'tue', 'wed', 'thu', 'fri']) {
    for (let week = 0; week < 8 && !plan; week++) {
      const { data } = await db.rpc('start_booking', {
        p: {
          idempotency_key: randomUUID(), service: 'pet', frequency: 'weekly', dogs: 1, yard_condition: 'kept', route_day: day,
          date: addDays(todayIso(), 2 + week * 7), price_per_visit_cents: 2000, first_visit_cents: 2000, discount_cents: 0,
          customer: { name: 'Robin Yard', mobile: phone, email }, address: { street: `${phone} Yard St`, city: 'Atlanta', zip: '30303' },
          consents: [{ kind: 'booking', version: 'test', text: 'test' }],
        },
      });
      if ((data as { ok: boolean }).ok) plan = (data as { plan_id: string }).plan_id;
    }
    if (plan) break;
  }
  if (!plan) throw new Error('no open route day');
  await db.rpc('confirm_booking', { p_plan_id: plan, p: { payment_intent: `pi_y_${plan.slice(0, 8)}`, amount_cents: 2000, stripe_customer_id: `cus_${plan.slice(0, 8)}`, payment_method_id: 'pm_test', card_brand: 'visa', card_last4: '4242' } });
  const { data: v } = await db.from('visits').select('id').eq('plan_id', plan).order('date').limit(1).single();
  const { data: pro, error: proErr } = await db.from('pros').insert({ name: 'Test Pro', mobile: mobile(), service_types: ['pet'] }).select('id').single();
  if (proErr) throw new Error(proErr.message);
  // A pro is only assignable with insurance, bond and background check verified and in date.
  const verified = { verified_by: await ownerId(), verified_at: new Date().toISOString() };
  const docs = await db.from('pro_documents').insert(['insurance', 'bond', 'background_check'].map((kind) => ({
    pro_id: pro!.id, kind, file_url: `pros/${pro!.id}/${kind}.pdf`, expires_on: kind === 'background_check' ? null : addDays(todayIso(), 365), ...verified,
  })));
  if (docs.error) throw new Error(docs.error.message);
  const done = await db.from('visits').update({ pro_id: pro!.id, assigned_at: new Date().toISOString(), status: 'done', completed_at: new Date().toISOString(), upgrade_status: 'pending', upgrade_cents: 6500, gate_photo_url: `visits/${v!.id}/test.jpg` }).eq('id', v!.id);
  if (done.error) throw new Error(done.error.message);
  const { data: p } = await db.from('plans').select('customer_id').eq('id', plan).single();
  return { plan, phone, email, visitId: v!.id as string, customerId: p!.customer_id as string };
}

describe.skipIf(!RUN)('email while texts are not live', () => {
  beforeAll(async () => {
    process.env.OWNER_ALERT_MOBILE = OWNER_MOBILE;
    process.env.OWNER_ALERT_EMAIL = OWNER_EMAIL;
    db = (await import('./supabase/admin')).createServiceClient();
    notify = await import('./notify');
    config = await import('./config');
    ({ todayIso, addDays } = await import('./booking'));
  });

  it('is switched off for now', () => {
    expect(config.TEXTS_LIVE).toBe(false);
  });

  it('emails the "find my booking" link to the address on the booking', async () => {
    const y = await yardWithPendingUpgrade();
    await notify.notifyManageLink(y.customerId, y.phone);
    const sent = await messages({ customer_id: y.customerId, template: 'manageLinkEmail' });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ channel: 'email', to_address: y.email, subject: 'Your link to manage your booking' });
    expect(sent[0].body).toMatch(/\/b\/[A-Za-z0-9_-]{32}/);
    // The text is still logged against the mobile, so the hourly limit per number keeps counting.
    expect(await messages({ customer_id: y.customerId, template: 'manageLink', channel: 'sms' })).toHaveLength(1);
  });

  it('asks about the cleanup upgrade by email, shows it on the manage page, and takes the answer there', async () => {
    const y = await yardWithPendingUpgrade();
    await notify.notifyUpgradeAsked(y.visitId);
    const asked = await messages({ customer_id: y.customerId, template: 'cleanupUpgrade', channel: 'email' });
    expect(asked).toHaveLength(1);
    expect(asked[0].to_address).toBe(y.email);
    expect(asked[0].body).toContain('$65 instead of $20');

    const view = await (await import('./manage')).loadManage(y.customerId);
    expect(view!.plans[0].lastDone?.upgrade).toEqual({ priceCents: 6500, wasCents: 2000, booked: 'kept up weekly' });

    const { answerUpgrade } = await import('./visit-ops');
    expect(await answerUpgrade(y.customerId, false, randomUUID())).toEqual({ handled: false, reply: null }); // not this visit
    expect(await answerUpgrade(y.customerId, false, y.visitId)).toMatchObject({ handled: true });
    expect((await db.from('visits').select('upgrade_status').eq('id', y.visitId).single()).data!.upgrade_status).toBe('declined');
    expect(await answerUpgrade(y.customerId, true, y.visitId)).toMatchObject({ handled: false }); // answered once only
    expect((await (await import('./manage')).loadManage(y.customerId))!.plans[0].lastDone?.upgrade).toBeNull();
  });

  it('copies owner text alerts to the owner’s inbox, but not new bookings twice', async () => {
    const y = await yardWithPendingUpgrade();
    await notify.notifyUpgradeDeclined(y.visitId);
    const alert = await messages({ to_address: OWNER_EMAIL, template: 'ownerUpgradeDeclined', dedupe_key: `upgrade-no:${y.visitId}:owner:alert_email` });
    expect(alert).toHaveLength(1);
    expect(alert[0]).toMatchObject({ channel: 'email', subject: 'Fernhouse alert — Upgrade declined' });
    expect(alert[0].body).toContain('Robin Y. said NO');

    await notify.notifyBookingConfirmed(y.plan);
    const booked = await messages({ to_address: OWNER_EMAIL, template: 'ownerNewBooking' });
    expect(booked.filter((m) => m.dedupe_key?.startsWith(`booking:${y.plan}:`))).toHaveLength(1);
  });

  it('emails the weather move and the couldn’t-get-in note', async () => {
    const y = await yardWithPendingUpgrade();
    await notify.notifyWeatherMove(y.visitId);
    await notify.notifyNoAccess(y.visitId, 'gate locked');
    expect((await messages({ customer_id: y.customerId, template: 'weatherMove', channel: 'email' }))[0]?.subject).toMatch(/^Storms today — your yard visit moves to /);
    expect((await messages({ customer_id: y.customerId, template: 'noAccess', channel: 'email' }))[0]?.body).toContain('(gate locked)');
  });
});

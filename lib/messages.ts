// Customer-facing message copy: text-message consent wording, every text and email
// (design/Messages.dc.html), and owner/pro alerts. Values arrive already formatted
// ("Tue, Oct 27", "8–11 AM", "$165", "Visa 4242"); lib/notify.ts fills them in and sends.
// Consent wording is saved with each consent in `sms_consent`, so bump the version
// whenever the wording changes.

import { AUTOMATIONS, BRAND, OFFER, PET_WASTE_PRICING, POLICIES, TEXTS_LIVE } from './config';

// How we reach customers with updates: by text once texts are live (TEXTS_LIVE), by email until then.
// How the gate photo reaches yard customers: by text, or on their booking page (linked from the receipt email).
export const GATE_PHOTO = TEXTS_LIVE
  ? { hero: 'text you a photo of your latched gate', faq: 'we text you a photo of your latched gate after every visit', card: 'You get a text with a photo of your latched gate.' }
  : { hero: 'photograph your latched gate', faq: 'we photograph your latched gate after every visit — it’s on your booking page, linked from your receipt email', card: 'We photograph your latched gate after every visit — it’s on your booking page, linked from your receipt email.' };

export const REACH = TEXTS_LIVE
  ? { verb: 'text', past: 'texted', a: 'a text', Cap: 'Text', inbox: 'texts' }
  : { verb: 'email', past: 'emailed', a: 'an email', Cap: 'Email', inbox: 'email' } as const;

export const CONSENT = {
  // Booking Step 3 (both services). The page adds links to the Privacy Policy and Terms after it.
  booking: {
    version: 'booking-2026-10-21',
    text: 'By giving your mobile number, you agree to get booking texts from Fernhouse — confirmations, reminders and visit updates. Message frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.',
  },
  // Separate, unchecked box — marketing only with this opt-in.
  marketing: {
    version: 'marketing-2026-10-21',
    text: 'Also text me offers, up to 2 a month',
  },
  quote: {
    version: 'quote-2026-10-21',
    text: 'By tapping Text me a quote, you agree to get texts from Fernhouse about your quote. Msg & data rates may apply. Reply STOP to opt out, HELP for help.',
  },
  // Recorded when the owner adds a pro who has agreed to job texts.
  pro: {
    version: 'pro-2026-10-23',
    text: 'I agree to get job texts from Fernhouse about visits assigned to me. Message frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.',
  },
  waitlist: {
    version: 'waitlist-2026-10-21',
    text: 'We’ll send one text when we reach your area. Msg & data rates may apply. Reply STOP to opt out.',
  },
} as const;

// ───────── Texts ─────────
// Every customer and pro text starts with "Fernhouse:" and links only to our own domain
// (no link shorteners). The first text to a new number carries HELP/STOP.
// Never ask customers to reply CANCEL or STOP to mean anything else — carriers treat them as opt-outs.

const HELP_STOP = 'Reply HELP for help, STOP to opt out.';

export const TEXTS = {
  // Home cleaning
  bookingConfirmed: (v: { service: string; when: string; street: string; link: string }) =>
    `Fernhouse: You’re booked! ${v.service} ${v.when} at ${v.street}. Manage anytime: ${v.link}\n${HELP_STOP}`,
  teamConfirmed: (v: { when: string; freeUntil: string; link: string }) =>
    `Fernhouse: Your team is confirmed for ${v.when}. Free changes until ${v.freeUntil}: ${v.link}`,
  eveningBefore: (v: { window: string }) =>
    `Fernhouse: Reminder — your clean is tomorrow, ${v.window}. Please secure pets and have access ready. Questions? Just reply.`,
  onTheWay: (v: { eta: string }) => `Fernhouse: Your team is on the way and should arrive by ${v.eta}.`,
  visitDone: (v: { amount: string; card: string; until: string; link: string }) =>
    `Fernhouse: Your clean is done. ${v.amount} was charged to ${v.card}. Something not right? Tell us by ${v.until} for a free re-clean: ${v.link}`,
  // "We’ve texted you a confirmation" after a reschedule on the manage page.
  visitMoved: (v: { when: string; fee?: { amount: string; card: string }; freeUntil: string; link: string }) =>
    `Fernhouse: Your visit moved to ${v.when}.${v.fee ? ` A ${v.fee.amount} late fee was charged to ${v.fee.card}.` : ''} Free changes until ${v.freeUntil}: ${v.link}`,
  // Late cancellation; free cancellations get the same text without the fee line.
  cancelled: (v: { date: string; fee?: { amount: string; card: string }; refund?: { amount: string; card: string }; next?: string }) =>
    `Fernhouse: Your ${v.date} visit is cancelled.` +
    (v.fee ? ` A ${v.fee.amount} late fee was charged to ${v.fee.card}.` : '') +
    (v.refund ? ` We’ve refunded ${v.refund.amount} to ${v.refund.card}.` : '') +
    (v.next ? ` Your plan continues ${v.next}.` : ''),

  // Pet waste removal
  yardBooked: (v: { plan: string; first: string; once: boolean; link: string }) =>
    v.once
      ? `Fernhouse: Yard service booked! ${v.plan}, ${v.first}. We’ll text a gate photo after the visit. Manage: ${v.link}\n${HELP_STOP}`
      : `Fernhouse: Yard service booked! ${v.plan}, first visit ${v.first}. We’ll text a gate photo after every visit. Manage: ${v.link}\n${HELP_STOP}`,
  yardDone: (v: { amount: string; card: string; until: string }) =>
    `Fernhouse: Yard scooped and gate latched (photo above). ${v.amount} charged to ${v.card}. Missed a spot? Reply by ${v.until} and we’ll come back free.`,
  cleanupUpgrade: (v: { booked: string; price: string; was: string }) =>
    `Fernhouse: Your yard needed more than “${v.booked},” so today’s cleanup is ${v.price} instead of ${v.was}. Reply YES to go ahead, or NO to skip this visit with no fee.`,
  weatherMove: (v: { date: string }) => `Fernhouse: Storms today — your yard visit moves to ${v.date}. No action needed.`,
  noAccess: (v: { reason: string }) =>
    `Fernhouse: We couldn’t get into your yard today (${v.reason}). Reply with access info and we’ll come back tomorrow.`,

  // Account, quotes and keyword replies
  manageLink: (url: string) => `Fernhouse: Here’s your link to manage your booking: ${url} It expires in 7 days.`,
  quoteReceived: () =>
    `Fernhouse: Thanks — we got your quote request. We’ll text your price within ${AUTOMATIONS.quoteReplyBusinessHours} business hours. Reply STOP to opt out.`,
  paymentFailed: (v: { card: string; date: string; link: string }) =>
    `Fernhouse: We couldn’t charge ${v.card} for your ${v.date} visit. Please update your card within ${AUTOMATIONS.cardUpdateDeadlineHours} hours to keep your plan: ${v.link}`,
  // The one reminder, 24 hours later (build step 8).
  paymentFailedReminder: (v: { card: string; date: string; deadline: string; link: string }) =>
    `Fernhouse: Reminder — we still couldn’t charge ${v.card} for your ${v.date} visit. Please update your card by ${v.deadline} to keep your plan: ${v.link}`,
  // Reply to NO on the cleanup-upgrade question.
  upgradeDeclined: () => 'Fernhouse: No problem — today’s visit is skipped with no fee. Your regular price applies next time.',
  stop: () => 'Fernhouse: You’re unsubscribed and won’t get more texts. Reply START to resubscribe.',
  help: () =>
    `Fernhouse: For help with your booking call ${BRAND.phone} or email ${BRAND.email}. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out.`,
  start: () => 'Fernhouse: You’re resubscribed to booking texts. Reply STOP to opt out.',
  // Marketing: only to customers who ticked the optional offers box; at most 2 a month.
  offerYard: (v: { link: string }) =>
    `Fernhouse: Add weekly yard service to your home clean — from $${PET_WASTE_PRICING.weekly1Dog}/visit, no contracts: ${v.link} Reply STOP to opt out.`,

  // To the owner (own mobile)
  ownerNewBooking: (v: { ref: string; summary: string; when: string; area: string; price: string; link: string }) =>
    `New booking ${v.ref}: ${v.summary}, ${v.when}, ${v.area}, ${v.price}. Assign a pro: ${v.link}`,
  ownerUnassigned: (v: { count: number; next: string; link: string }) =>
    `Reminder: ${v.count} booking${v.count === 1 ? '' : 's'} still need${v.count === 1 ? 's' : ''} a pro. The next is ${v.next}. ${v.link}`,
  ownerCardDeclined: (v: { name: string; amount: string; what: string; told: boolean; link: string }) =>
    `Card declined: ${v.name}, ${v.amount} for the ${v.what}.${v.told ? ` Customer has been ${REACH.past}.` : ` Customer could not be ${REACH.past}.`} ${v.link}`,
  ownerNoAccess: (v: { name: string; date: string; reason: string; link: string }) =>
    `No access: ${v.name}, ${v.date} (${v.reason}). Customer has been ${REACH.past}. ${v.link}`,
  ownerRedo: (v: { kind: 're-clean' | 're-scoop'; name: string; what: string; note: string; link: string }) =>
    `${v.kind === 're-clean' ? 'Re-clean' : 'Re-scoop'} request: ${v.name}, ${v.what}${v.note ? ` — “${v.note}”` : ''}. ${v.link}`,
  ownerLowRating: (v: { name: string; score: number; what: string; link: string }) =>
    `Low rating: ${v.name} gave their ${v.what} ${v.score} out of 5. ${v.link}`,
  ownerPlanPaused: (v: { name: string; amount: string; what: string; link: string }) =>
    `Plan paused: ${v.name} hasn’t updated their card in ${AUTOMATIONS.cardUpdateDeadlineHours} hours (${v.amount} for the ${v.what}). ${v.link}`,
  ownerUpgradeDeclined: (v: { name: string; date: string; link: string }) =>
    `Upgrade declined: ${v.name} said NO to the ${v.date} yard cleanup price, so it isn’t charged. ${v.link}`,
  ownerQuote: (v: { dogs: number; overHalfAcre: boolean; phone: string; link: string }) =>
    `Quote request: ${v.dogs} dog${v.dogs === 1 ? '' : 's'}${v.overHalfAcre ? ', yard over ½ acre' : ''}. Text a price to ${v.phone}. ${v.link}`,

  // To pros — only what they need for one visit
  proJobAssigned: (v: { service: string; date: string; window: string; city: string; link: string }) =>
    `Fernhouse: New job — ${v.service}, ${v.date}, arrive ${v.window}, ${v.city}. Details: ${v.link} ${HELP_STOP}`,
  proDayOf: (v: { service: string; window: string; street: string; city: string; link: string }) =>
    `Fernhouse: Today — ${v.service}, ${v.window}, ${v.street}, ${v.city}. Access and notes: ${v.link}`,
  proDayOfRoute: (v: { count: number; first: string; link: string }) =>
    `Fernhouse: Today — ${v.count} yard${v.count === 1 ? '' : 's'}, starting ${v.first}. Gate codes and notes: ${v.link}`,
  proDocsLink: (v: { link: string }) =>
    `Fernhouse: Upload your insurance, bond and background check here: ${v.link}`,
  docExpiring: (v: { pro: string; doc: string; date: string; link: string }) =>
    `Fernhouse: ${v.pro}’s ${v.doc} expires ${v.date}. Upload a new one to keep getting jobs: ${v.link}`,
} as const;

export type TextTemplate = keyof typeof TEXTS;

// Inbound keywords (carrier rules). YES only re-subscribes a number that has opted out —
// otherwise it answers a "Reply YES" question (cleanup upgrade).
export const KEYWORDS = {
  stop: ['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'REVOKE', 'OPTOUT'],
  help: ['HELP', 'INFO'],
  start: ['START', 'UNSTOP'],
  startIfOptedOut: ['YES'],
} as const;

// ───────── Emails ─────────
// Laid out by lib/email-html.ts to match the design: brand line, heading, intro, detail rows,
// optional callout, one button, fine print, footer.

export interface EmailContent {
  subject: string;
  preview: string;
  heading: string;
  intro?: string;
  rows?: { label: string; value: string; strong?: boolean }[];
  callout?: { before: string; strong?: string; after?: string };
  button?: { label: string; url: string };
  note?: string;
  footer: string;
  /** A row of 1–5 links (the private rating), shown instead of a button. */
  scale?: { links: string[]; low: string; high: string };
  /** Show Privacy · Terms links after the footer. */
  legalLinks?: boolean;
}

const FOOTER = `${BRAND.name} · ${BRAND.region} · ${BRAND.phone}`;
const CHANGE_NOTE = `Free changes until ${POLICIES.freeChangeHours} hours before your visit; $${POLICIES.lateCancelFee} after that. ${POLICIES.guaranteeHours}-hour re-clean guarantee. You pay Fernhouse, never anyone directly.`;

export const EMAILS = {
  bookingConfirmed: (v: {
    firstName: string; when: string; whenShort: string; service: string; serviceShort: string; street: string;
    plan: string; firstLabel?: string; first?: string; address: string; link: string;
  }): EmailContent => ({
    subject: `You’re booked — ${v.whenShort}`,
    preview: `${v.serviceShort} at ${v.street}. Manage or reschedule anytime.`,
    heading: `You’re booked, ${v.firstName}.`,
    intro: `We’ll ${REACH.verb} you when your team is confirmed, and again the evening before.`,
    rows: [
      { label: 'When', value: v.when },
      { label: 'Service', value: v.service },
      { label: 'Plan', value: v.plan },
      ...(v.firstLabel && v.first ? [{ label: v.firstLabel, value: v.first }] : []),
      { label: 'Address', value: v.address },
    ],
    button: { label: 'Manage booking', url: v.link },
    note: CHANGE_NOTE,
    footer: FOOTER,
    legalLinks: true,
  }),

  yardBooked: (v: {
    firstName: string; subjectPlan: string; firstShort: string; plan: string; dogs: string; first: string;
    firstPrice: string; perVisit: string; address: string; once: boolean; link: string;
  }): EmailContent => ({
    subject: v.once ? `Yard cleanup booked — ${v.firstShort}` : `Yard service booked — ${v.subjectPlan}, starting ${v.firstShort}`,
    preview: `${v.plan} at ${v.address.split(',')[0]}. Nothing is charged until after each visit.`,
    heading: `Your yard is booked, ${v.firstName}.`,
    intro: `${TEXTS_LIVE ? 'We’ll text a gate photo after every visit' : 'After every visit we’ll email you, with a photo of your latched gate on your booking page'}, so you know the gate is latched. Missed a spot? Tell us within ${POLICIES.guaranteeWindow} and we’ll come back to re-scoop, free.`,
    rows: [
      { label: 'Route day', value: v.plan },
      { label: 'Dogs', value: v.dogs },
      { label: 'First visit', value: v.first },
      { label: v.once ? 'Cleanup' : 'First visit price', value: v.firstPrice },
      ...(v.once ? [] : [{ label: 'After that', value: v.perVisit }]),
      { label: 'Address', value: v.address },
    ],
    button: { label: 'Manage booking', url: v.link },
    note: `Your card is charged after each visit, never before. Change your route day free until ${POLICIES.petChangeCutoffHour - 12} PM the night before. You pay Fernhouse, never anyone directly.`,
    footer: FOOTER,
    legalLinks: true,
  }),

  receipt: (v: {
    isPet: boolean; dateShort: string; amount: string; amountExact: string; card: string; cardShort: string; line: string;
    tax: string; total: string; until: string; receiptNo: string; link: string;
  }): EmailContent => ({
    subject: `Receipt — your ${v.dateShort} ${v.isPet ? 'yard visit' : 'clean'}, ${v.amount}`,
    preview: `Paid with ${v.cardShort}. Not happy with something? Tell us within ${POLICIES.guaranteeWindow}.`,
    heading: 'Thanks — here’s your receipt.',
    rows: [
      { label: v.line, value: v.amountExact },
      { label: 'Tax', value: v.tax },
      { label: `Total paid · ${v.card}`, value: v.total, strong: true },
    ],
    callout: v.isPet
      ? { before: 'Missed a spot? Tell us by ', strong: v.until, after: ' and we’ll come back to re-scoop, free.' }
      : { before: 'Something not right? Tell us by ', strong: v.until, after: ' and we’ll send a team back to re-clean, free.' },
    button: { label: v.isPet ? 'Request a re-scoop' : 'Request a re-clean', url: v.link },
    ...(v.isPet ? { note: 'Your gate photo from this visit is on your booking page.' } : {}),
    footer: `Receipt ${v.receiptNo} · ${FOOTER}`,
  }),

  visitMoved: (v: { when: string; was: string; fee?: string; freeUntil: string; link: string }): EmailContent => ({
    subject: `Your visit moved to ${v.when}`,
    preview: 'The rest of your plan is unchanged.',
    heading: `Your visit moved to ${v.when}.`,
    intro: 'The rest of your plan is unchanged.',
    rows: [
      { label: 'Was', value: v.was },
      { label: 'Now', value: v.when },
      ...(v.fee ? [{ label: 'Late fee', value: v.fee }] : []),
      { label: 'Free changes until', value: v.freeUntil },
    ],
    button: { label: 'Manage booking', url: v.link },
    note: CHANGE_NOTE,
    footer: FOOTER,
    legalLinks: true,
  }),

  visitSkipped: (v: { what: string; date: string; when: string; next?: string; isPet: boolean; link: string }): EmailContent => ({
    subject: `Your ${v.date} ${v.what} is skipped`,
    preview: v.next ? `Your next visit is ${v.next}.` : 'The rest of your plan is unchanged.',
    heading: `Your ${v.date} ${v.what} is skipped.`,
    intro: 'The rest of your plan is unchanged.',
    rows: [{ label: 'Skipped', value: v.when }, ...(v.next ? [{ label: 'Next visit', value: v.next }] : [])],
    button: { label: 'Manage booking', url: v.link },
    note: v.isPet
      ? `Changed your mind? Bring it back from your manage link until ${POLICIES.petChangeCutoffHour - 12} PM the night before.`
      : 'Changed your mind? Bring it back from your manage link before the visit starts.',
    footer: FOOTER,
    legalLinks: true,
  }),

  visitRestored: (v: { what: string; date: string; when: string; link: string }): EmailContent => ({
    subject: `Your ${v.date} ${v.what} is back on`,
    preview: 'The rest of your plan is unchanged.',
    heading: `Your ${v.date} ${v.what} is back on.`,
    intro: 'We’ll see you then. The rest of your plan is unchanged.',
    rows: [{ label: 'Visit', value: v.when }],
    button: { label: 'Manage booking', url: v.link },
    footer: FOOTER,
    legalLinks: true,
  }),

  planResumed: (v: { plan: string; next?: string; link: string }): EmailContent => ({
    subject: 'Your plan is back on',
    preview: v.next ? `Your next visit is ${v.next}.` : `Your ${v.plan} has resumed.`,
    heading: 'Your plan is back on.',
    intro: `Your ${v.plan} has resumed.`,
    rows: v.next ? [{ label: 'Next visit', value: v.next }] : [],
    button: { label: 'Manage booking', url: v.link },
    note: 'Pause again anytime from your manage link — there’s no fee.',
    footer: FOOTER,
    legalLinks: true,
  }),

  routeDayChanged: (v: { day: string; plan: string; first?: string; link: string }): EmailContent => ({
    subject: `Your yard day is now ${v.day}`,
    preview: 'Your price and the rest of your plan stay the same.',
    heading: `Your yard day is now ${v.day}.`,
    intro: 'Your price and the rest of your plan stay the same.',
    rows: [{ label: 'Route day', value: v.plan }, ...(v.first ? [{ label: 'First visit', value: v.first }] : [])],
    button: { label: 'Manage booking', url: v.link },
    note: `Change your route day free until ${POLICIES.petChangeCutoffHour - 12} PM the night before a visit.`,
    footer: FOOTER,
    legalLinks: true,
  }),

  cancelled: (v: { date: string; fee?: string; card: string; refund?: string; next?: string; rebook: string }): EmailContent => ({
    subject: `Your ${v.date} visit is cancelled`,
    preview: v.fee ? `A ${v.fee} late fee applied.` : 'There’s no fee.',
    heading: `Your ${v.date} visit is cancelled.`,
    intro: v.next ? `The rest of your plan is unchanged. Your next visit is ${v.next}.` : 'There are no more visits on this booking.',
    rows: [
      { label: 'Late fee', value: v.fee ? `${v.fee} · ${v.card}` : 'None' },
      ...(v.refund ? [{ label: 'Refund', value: `${v.refund} to ${v.card}` }] : []),
      { label: 'Next visit', value: v.next ?? 'None — your plan has ended' },
    ],
    button: { label: 'Book again', url: v.rebook },
    note: v.refund ? 'Refunds usually reach your card in 5–10 business days.' : CHANGE_NOTE,
    footer: FOOTER,
    legalLinks: true,
  }),

  cardDeclined: (v: { card: string; date: string; amount: string; deadline: string; link: string }): EmailContent => ({
    subject: 'Action needed: update your card',
    preview: `We couldn’t charge ${v.card} for your ${v.date} visit.`,
    heading: 'We couldn’t charge your card.',
    intro: `Your bank declined ${v.amount} for your ${v.date} visit. Please add a new card by ${v.deadline} to keep your plan — after that it pauses.`,
    rows: [
      { label: 'Visit', value: v.date },
      { label: 'Amount', value: v.amount },
      { label: 'Card', value: v.card },
    ],
    button: { label: 'Update card', url: v.link },
    note: 'Your card details go straight to our payment processor; we never see or store the full number.',
    footer: FOOTER,
    legalLinks: true,
  }),

  planPaused: (v: { plan: string; link: string }): EmailContent => ({
    subject: 'Your plan is paused',
    preview: 'No visits until you resume — anytime, from your manage link.',
    heading: 'Your plan is paused.',
    intro: `No visits are scheduled for your ${v.plan} until you resume. There’s no fee to pause or resume.`,
    button: { label: 'Resume plan', url: v.link },
    note: 'Access notes and gate codes are deleted when service ends, as our Privacy Policy describes.',
    footer: FOOTER,
    legalLinks: true,
  }),

  planEnded: (v: { plan: string; kept?: string; rebook: string }): EmailContent => ({
    subject: 'Your plan has ended',
    preview: v.kept ? `Your ${v.kept} visit stays booked.` : 'No more visits are scheduled.',
    heading: 'Your plan has ended.',
    intro: v.kept
      ? `Your ${v.plan} is cancelled. Your visit on ${v.kept} is less than ${POLICIES.freeChangeHours} hours away and stays booked — you can still cancel it from your manage link.`
      : `Your ${v.plan} is cancelled and no more visits are scheduled. Thanks for having us.`,
    button: { label: 'Book again', url: v.rebook },
    note: 'Access notes and gate codes are deleted when service ends, as our Privacy Policy describes.',
    footer: FOOTER,
    legalLinks: true,
  }),

  // Day after the first visit (build step 8). Private — never published as a review.
  // Tapping a number opens the manage page with that score picked; the customer confirms it there.
  rating: (v: { firstName: string; isPet: boolean; links: string[] }): EmailContent => ({
    subject: v.isPet ? 'How did your first yard visit go?' : 'How did your first clean go?',
    preview: 'One question, 1 to 5. Only we see your answer.',
    heading: `How did we do, ${v.firstName}?`,
    intro: `On a scale of 1 to 5, how was your first ${v.isPet ? 'yard visit' : 'clean'}? Your answer goes only to us, so we can fix anything that wasn’t right.`,
    scale: { links: v.links, low: '1 = not good', high: '5 = great' },
    footer: FOOTER,
    legalLinks: true,
  }),

  // A declined card wasn't replaced within 48 hours.
  planPausedPayment: (v: { plan: string; date: string; link: string }): EmailContent => ({
    subject: 'Your plan is paused',
    preview: 'We couldn’t charge your card, so no more visits are scheduled for now.',
    heading: 'Your plan is paused.',
    intro: `We still couldn’t charge your card for your ${v.date} visit, so we’ve paused your ${v.plan}. Add a new card and resume anytime from your manage link.`,
    button: { label: 'Update card', url: v.link },
    note: 'Once your card is updated, we’ll retry the charge. Nothing else is charged while your plan is paused.',
    footer: FOOTER,
    legalLinks: true,
  }),

  // ── Sent by email while texts aren't live (TEXTS_LIVE): the same updates the texts carry ──
  teamConfirmed: (v: { when: string; freeUntil: string; link: string }): EmailContent => ({
    subject: `Your team is confirmed for ${v.when}`,
    preview: `Free changes until ${v.freeUntil}.`,
    heading: 'Your team is confirmed.',
    intro: `A ${BRAND.name} pro is booked for your visit. We’ll email you again the evening before.`,
    rows: [{ label: 'When', value: v.when }, { label: 'Free changes until', value: v.freeUntil }],
    button: { label: 'Manage booking', url: v.link },
    note: CHANGE_NOTE,
    footer: FOOTER,
    legalLinks: true,
  }),

  eveningBefore: (v: { window: string; link: string }): EmailContent => ({
    subject: `Reminder: your clean is tomorrow, ${v.window}`,
    preview: 'Please secure pets and have access ready.',
    heading: 'Your clean is tomorrow.',
    intro: `Your team arrives ${v.window}. Please secure pets and have access ready. Questions? Call or text us at ${BRAND.phone}.`,
    button: { label: 'Manage booking', url: v.link },
    footer: FOOTER,
    legalLinks: true,
  }),

  onTheWay: (v: { eta: string }): EmailContent => ({
    subject: `Your team is on the way — arriving by ${v.eta}`,
    preview: `Your team should arrive by ${v.eta}.`,
    heading: 'Your team is on the way.',
    intro: `They should arrive by ${v.eta}.`,
    footer: FOOTER,
  }),

  cleanupUpgrade: (v: { booked: string; price: string; was: string; link: string }): EmailContent => ({
    subject: 'Your yard needed more cleanup — approve or skip',
    preview: `Today’s cleanup is ${v.price} instead of ${v.was}. Nothing is charged until you choose.`,
    heading: 'Your yard needed more cleanup today.',
    intro: `It needed more than “${v.booked},” so today’s cleanup is ${v.price} instead of ${v.was}. Nothing is charged until you choose: approve the cleanup, or skip this visit with no fee.`,
    button: { label: 'Approve or skip', url: v.link },
    note: 'After this visit you pay your regular per-visit price.',
    footer: FOOTER,
    legalLinks: true,
  }),

  weatherMove: (v: { date: string; link: string }): EmailContent => ({
    subject: `Storms today — your yard visit moves to ${v.date}`,
    preview: 'No action needed.',
    heading: `Your yard visit moves to ${v.date}.`,
    intro: 'Storms are coming through today, so we’ve moved your visit. No action needed.',
    button: { label: 'Manage booking', url: v.link },
    footer: FOOTER,
  }),

  noAccess: (v: { reason: string; link: string }): EmailContent => ({
    subject: 'We couldn’t get in today',
    preview: 'Send us access info and we’ll come back.',
    heading: 'We couldn’t get in today.',
    intro: `Our pro couldn’t get in today (${v.reason}). Update your gate code or access notes on your booking page, or call or text us at ${BRAND.phone}, and we’ll arrange another time.`,
    button: { label: 'Update access info', url: v.link },
    footer: FOOTER,
  }),

  manageLink: (v: { link: string }): EmailContent => ({
    subject: 'Your link to manage your booking',
    preview: `It works for 7 days. No password needed.`,
    heading: 'Manage your booking',
    intro: 'Here’s your secure link to see, reschedule or cancel your visits. It works for 7 days — no password needed.',
    button: { label: 'Manage booking', url: v.link },
    note: 'Didn’t ask for this? You can ignore this email.',
    footer: FOOTER,
  }),

  paymentFailedReminder: (v: { card: string; date: string; deadline: string; link: string }): EmailContent => ({
    subject: 'Reminder: please update your card',
    preview: `We still couldn’t charge ${v.card} for your ${v.date} visit.`,
    heading: 'We still couldn’t charge your card.',
    intro: `Please add a new card by ${v.deadline} to keep your plan — after that it pauses.`,
    rows: [{ label: 'Visit', value: v.date }, { label: 'Card', value: v.card }],
    button: { label: 'Update card', url: v.link },
    footer: FOOTER,
    legalLinks: true,
  }),

  // An owner text alert, copied to the owner's inbox while texts aren't live.
  ownerAlert: (v: { body: string; link: string }): EmailContent => {
    const title = v.body.split(/[:.]/)[0].slice(0, 60);
    return {
      subject: `${BRAND.name} alert — ${title}`,
      preview: v.body.slice(0, 90),
      heading: title,
      intro: v.body,
      button: { label: 'Open dashboard', url: v.link },
      footer: FOOTER,
    };
  },

  // To the owner
  ownerNewBooking: (v: { ref: string; summary: string; whenShort: string; rows: { label: string; value: string }[]; link: string }): EmailContent => ({
    subject: `New booking ${v.ref} — ${v.summary}, ${v.whenShort}`,
    preview: 'Assign a pro from the dashboard.',
    heading: `New booking ${v.ref}`,
    intro: 'It’s waiting on the dashboard until you assign a pro.',
    rows: v.rows,
    button: { label: 'Assign a pro', url: v.link },
    note: 'Access notes and gate codes are on the dashboard, not in email.',
    footer: FOOTER,
  }),

  ownerInbound: (v: { from: string; who: string; body: string; link: string }): EmailContent => ({
    subject: `Text from ${v.who}`,
    preview: v.body.slice(0, 90),
    heading: `Text from ${v.who}`,
    rows: [{ label: 'From', value: v.from }, { label: 'Message', value: v.body }],
    button: { label: 'Open dashboard', url: v.link },
    note: `Reply by text from ${BRAND.phone} — replying to this email doesn’t reach the customer.`,
    footer: FOOTER,
  }),
} as const;

export const QUOTE = {
  sent: (phone: string) => `Thanks — we’ll text ${phone} with your quote.`,
  intro: 'Leave your mobile number and we’ll text you a quote today — no payment needed.',
  titleDogs: '5 or more dogs? Let’s quote your yard.',
  titleYard: 'Yard over ½ acre? Let’s quote it.',
} as const;

// The 20% first-clean offer is named only where the booking is (OFFER.firstCleanPct).
export const FIRST_CLEAN_ROW = `First clean (${OFFER.firstCleanPct}% off)`;

// How a visit is named inside messages ("your Oct 27 yard visit is skipped").
export const VISIT_WORD = { pet: 'yard visit', clean: 'visit' } as const;
export const PLAN_NAME = (isPet: boolean, freq: string) => (isPet ? `${freq.toLowerCase()} yard service` : `${freq.toLowerCase()} clean`);

// The "yard needed more cleanup" card on the manage page.
export const UPGRADE = {
  heading: 'Your yard needed more cleanup',
  body: (v: { booked: string; price: string; was: string }) =>
    `It needed more than “${v.booked},” so this visit’s cleanup is ${v.price} instead of ${v.was}. Nothing is charged until you choose.`,
  approve: (price: string) => `Approve ${price}`,
  skip: 'Skip this visit, no fee',
  approved: 'Approved — we’ll charge the cleanup to your card and email your receipt.',
  declined: 'No problem — this visit is skipped with no fee. Your regular price applies next time.',
} as const;

// The private rating card on the manage page (from the rating email).
export const RATING = {
  heading: (what: string) => `How was your ${what}?`,
  sub: '1 is not good, 5 is great. Only we see your answer.',
  send: 'Send rating',
  thanks: 'Thanks — we’ve got your rating.',
  thanksLow: 'Thanks for telling us. We’ll be in touch to make it right.',
  done: 'Thanks — you’ve already rated this visit.',
  scoreLabel: (n: number) => `${n} out of 5`,
} as const;

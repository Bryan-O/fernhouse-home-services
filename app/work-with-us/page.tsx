import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Faq } from '@/components/Faq';
import { HowSteps, WhyCard } from '@/components/Sections';
import { Calendar, Check, Clipboard, Lock, PhoneCheck, Pin, Shield, Sparkle } from '@/components/Icons';
import { BRAND, LINKS, PRO_JOIN, SERVICE_AREAS } from '@/lib/config';

// For cleaners who want to take jobs through Fernhouse. Shared by link (TikTok and Instagram
// messages, a bio link); it isn't in the customer menus. Joining is by email or text for now:
// the owner adds each pro on the dashboard and sends them the document upload link.

export const metadata: Metadata = {
  title: { absolute: `Work with ${BRAND.name} — House Cleaning Jobs in ${BRAND.region}` },
  description: `Independent house cleaners in ${BRAND.areaLine}: ${BRAND.name} finds and books the customers and takes payment. You choose the jobs that fit your schedule.`,
};

const SUBJECT = `I'd like to clean with ${BRAND.name}`;
const BODY = [
  'Hi Fernhouse,',
  '',
  'Name:',
  'Neighborhoods or suburbs I can cover:',
  'Standard cleans, deep cleans or both:',
  'What I charge for a standard clean of a 2-bed, 1-bath home:',
  'Do I have liability insurance, a bond and a background check? (yes / some / not yet):',
  'My TikTok or Instagram (optional):',
].join('\n');
const MAILTO = `mailto:${BRAND.email}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}`;
const SMS = `sms:${BRAND.phoneE164}`;

const NEED = [
  'Liability insurance, in date',
  'A bond',
  'A background check',
  'Your own cleaning supplies and equipment',
  'Experience cleaning homes',
  'A smartphone, for job details and updates',
  `${PRO_JOIN.minAge} or older`,
];

const FAQS = [
  ['Do I work for Fernhouse?', `No — you stay independent. You decide which jobs to take, when you work and how you clean. ${BRAND.name} finds the customer, books the visit and takes payment.`],
  ['How much will I earn?', 'Pay depends on the size of the home and the type of clean. You see the pay for each job before you say yes, and you can turn down any job.'],
  ['When do I get paid?', `${PRO_JOIN.payCadence === 'weekly' ? 'Weekly' : PRO_JOIN.payCadence}, for every job you finish that week (Monday to Sunday). Customers pay ${BRAND.name} online, so you never chase a payment.`],
  ['Will customers see my name or my social media?', `No. Customers book ${BRAND.name}, so your name, photos and profiles aren’t shown on our site. You get only what you need for each job — the address and access notes unlock at ${LINKS.jobAccessUnlockHour} AM on the day.`],
  ['Can I keep my own clients?', `Yes. Your own clients are yours. Customers who book through ${BRAND.name} keep booking and paying through ${BRAND.name}, so please don’t take them on directly.`],
  ['What if I need to cancel a job?', `Tell us at least 24 hours ahead so we can find another pro or move the visit with the customer.`],
  ['Where are the jobs?', `${SERVICE_AREAS.join(', ')}. You tell us which areas you cover.`],
] as const;

export default function WorkWithUsPage() {
  return (
    <div className="page">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader variant="work" />
      <main id="main">
        <section aria-labelledby="work-h" style={{ background: 'var(--paper)' }}>
          <div className="wrap sec" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 820 }}>
            <span className="small" style={{ color: 'var(--accent)', fontWeight: 700 }}>For house cleaners in {BRAND.metro}</span>
            <h1 id="work-h" className="display h1">Clean homes. We bring you the customers.</h1>
            <p className="body" style={{ margin: 0, color: 'var(--ink-2)', maxWidth: 640 }}>
              {BRAND.name} finds and books house-cleaning customers in {BRAND.areaLine}, takes payment, and handles
              scheduling and changes. You pick the jobs that fit your schedule. We’re launching now and looking for our first pros.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a className="btn btn-primary btn-block-m" href={MAILTO}>Email us to get started</a>
              <a className="btn btn-secondary btn-block-m" href={SMS}><PhoneCheck size={18} /> Text {BRAND.phone}</a>
            </div>
            <p className="small" style={{ margin: 0, color: 'var(--muted)' }}>
              Or write to <a className="link" href={MAILTO}>{BRAND.email}</a>.
            </p>
          </div>
        </section>

        <HowSteps steps={[
          { icon: <Clipboard stroke="var(--accent)" />, title: 'Tell us about you', body: 'Email or text us your name, the areas you cover and the cleans you do. We’ll get back to you to talk it through.' },
          { icon: <Shield stroke="var(--accent)" />, title: 'Send your documents', body: 'Upload your insurance, bond and background check through a private link. We check each one before you get jobs.' },
          { icon: <Calendar stroke="var(--accent)" />, title: 'Take the jobs you want', body: 'We offer you jobs near you with the pay shown up front. Say yes to the ones that fit, and get the details on your phone.' },
        ]} />

        <section aria-labelledby="why-h" style={{ background: 'var(--paper-2)' }}>
          <div className="wrap sec" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 id="why-h" className="display h2">Why clean with {BRAND.name}</h2>
            <div className="why-grid">
              <WhyCard filled icon={<Sparkle stroke="var(--accent)" />} title="Customers without the marketing">
                We find the customers and book them online, so you spend your time cleaning, not posting, quoting or messaging.
              </WhyCard>
              <WhyCard filled icon={<Lock stroke="var(--accent)" />} title={`Paid ${PRO_JOIN.payCadence}, never chasing`}>
                Customers pay {BRAND.name} by card when they book or on the day of the visit. You get paid for every job you finish.
              </WhyCard>
              <WhyCard filled icon={<Calendar stroke="var(--accent)" />} title="Your schedule, your areas">
                Take the jobs that suit you and turn down the rest. Tell us which neighborhoods and suburbs you want to work in.
              </WhyCard>
              <WhyCard filled icon={<Pin stroke="var(--accent)" />} title="We handle the back-and-forth">
                Reschedules, cancellations, reminders and payment problems go through us. You get a clear job page with what you need.
              </WhyCard>
            </div>
          </div>
        </section>

        <section aria-labelledby="need-h" style={{ background: 'var(--paper)' }}>
          <div className="wrap sec" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 820 }}>
            <h2 id="need-h" className="display h2">What you’ll need</h2>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
              {NEED.map((n) => (
                <li key={n} className="body" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <Check size={20} stroke="var(--accent)" style={{ flex: 'none', marginTop: 2 }} />{n}
                </li>
              ))}
            </ul>
            <p className="body" style={{ margin: 0, color: 'var(--ink-2)' }}>
              Missing one of the documents? Get in touch anyway, and we’ll tell you what’s needed before your first job.
            </p>
          </div>
        </section>

        <Faq title="Good to know" items={FAQS} />

        <section className="on-accent" aria-label="Get started" style={{ background: 'var(--accent-fill)', color: '#FFFFFF' }}>
          <div className="wrap sec" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
            <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h2 className="display h2" style={{ color: '#FFFFFF' }}>Ready to talk?</h2>
              <p className="body" style={{ margin: 0, color: '#FFFFFF' }}>Send us a few details and we’ll be in touch about joining {BRAND.name}.</p>
            </div>
            <a className="btn btn-white btn-block-m" href={MAILTO}>Email us to get started</a>
          </div>
        </section>
      </main>
      <SiteFooter variant="minimal" />
    </div>
  );
}

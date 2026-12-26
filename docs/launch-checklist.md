# Launch checklist

In order. Every key goes into the hosting environment's settings (Vercel → Project → Settings →
Environment Variables), never into code or chat. `.env.example` lists each one.

## 1. Business decisions (no code)

- [ ] Legal entity: an LLC with an EIN, or sole proprietor. This decides the text-message registration type.
- [ ] Illinois attorney review of the Terms and Privacy Policy (`app/terms`, `app/privacy`; values in `lib/config.ts` → `LEGAL`).
- [ ] Ask an insurance agent whether Fernhouse itself needs general liability cover.
- [ ] Confirm the 74 Chicago-area service ZIPs (`lib/config.ts` → `SERVICE_ZIPS`) and the "next size up" pricing rule (`lookupHome`).
- [ ] Moving to Illinois: register the business in Illinois (LLC with the Secretary of State, or an
  assumed name with the county clerk), check whether Chicago and each suburb need a business license,
  and confirm with an accountant that no sales tax applies to residential cleaning.
- [ ] Get a Chicago-area phone number and swap it into `BRAND.phone` (`lib/config.ts`).
- [ ] Run `supabase/migrations/20261226000013_chicago_time.sql` once in the hosted Supabase SQL Editor
  (moves the database's "today" to Chicago time).
- [x] Yard photo for the home page’s pet card and the pet waste page (`public/img/yard.webp`, from Unsplash).
- [ ] Recruit the first pros for each area, and check their insurance, bond and background check (Pros tab).

## 2. Accounts and domain

- [x] Buy the domain: fernhouseclean.com (bought on Vercel, matches `BRAND.domain`).
- [ ] **Vercel:** import the GitHub repo (the free plan works) and add the domain. The hourly jobs run from a free GitHub Actions schedule: add the `CRON_URL` and `CRON_SECRET` repository secrets (`docs/scheduled-jobs.md`).
- [ ] **Supabase:** create the project, push the schema and create the owner account (`supabase/README.md`).
- [ ] **Field encryption:** generate `FIELD_ENCRYPTION_KEY` once and keep a copy somewhere safe. Losing it makes saved access notes unreadable.
- [ ] `SITE_ORIGIN=https://<your-domain>` and `CRON_SECRET` (a long random string).

## 3. Payments (Stripe)

- [ ] Start in **test mode**: `STRIPE_SECRET_KEY=sk_test_…`, with a webhook to `https://<domain>/api/stripe/webhook` for the six events listed in `.env.example`, and `STRIPE_WEBHOOK_SECRET`.
- [ ] Make test bookings (card `4242 4242 4242 4242`). Try a declined card (`4000 0000 0000 0341`), a cancel inside 24 hours, a reschedule, and marking a visit done from the job page.
- [ ] Switch to live keys and a live webhook only after that works.

## 4. Texts and email (`docs/texts-and-email.md`)

- [ ] **Twilio:** start text-message registration (brand, then campaign) as soon as the site is live at its real domain. It takes 1–3 weeks. Then set up the Messaging Service (Smart Encoding, Advanced Opt-Out with our STOP/HELP/START copy and YES removed from opt-in keywords, incoming webhook), and add the keys.
- [ ] **Resend:** verify the sending domain and add `RESEND_API_KEY`.
- [ ] `OWNER_ALERT_MOBILE` (your mobile) and, if you like, `OWNER_ALERT_EMAIL`.
- [ ] Text STOP, HELP and START to the business number and check the replies.

## 5. Analytics and ads (`docs/analytics-and-ads.md`)

- [ ] GA4 Measurement ID. Turn off history-based page views, and mark `purchase` and `generate_lead` as key events.
- [ ] Meta Pixel ID and Conversions API token. Check a test booking in Events Manager → Test events.

## 6. Final checks on the live site

- [ ] Book a real clean and a real yard plan with your own card, then refund them from Stripe.
- [ ] Find my booking → the text arrives → reschedule and cancel work.
- [ ] Assign a pro → their text and job link work. On the visit day: on my way, gate photo, mark done → the customer's text and receipt.
- [ ] The next morning: the hourly jobs ran (GitHub → Actions → Hourly jobs shows the runs).
- [ ] `/robots.txt` and `/sitemap.xml` load. Submit the sitemap in Google Search Console.

## What the site already does at launch

- Pages pass an automated WCAG 2.2 AA check (axe), plus keyboard checks: visible focus everywhere, no sideways scrolling at 320px, focus moved to errors and new steps, reduced motion respected.
- Security headers on every page. Manage and job links send no referrer and aren't indexed.
- Public forms that send texts are rate-limited (`lib/config.ts` → `LIMITS`).
- Friendly error and 404 pages. Nothing technical is shown to customers.

## Later (not needed for launch)

- [ ] Home-screen install for the owner dashboard and pro job pages: a web app manifest and app icon,
  so `/admin` and `/job/...` open full-screen from a phone's home screen. No offline mode or push
  notifications (bookings need a live connection, and texts already do the notifying).
- [ ] Bring back pet waste removal (built, switched off for the Chicago launch): set
  `SERVICES.petWaste = true` in `lib/config.ts`. Its page, booking option, menu links, FAQs and Terms
  section all come back. Winter snow will mean more weather moves than in Atlanta.
- [ ] Expanding across Illinois (Naperville, Aurora, Joliet, Rockford, Springfield…). The whole state
  is on Central time and the Illinois-law Terms already apply.
  - Site: add the new ZIPs and cities (`lib/config.ts` → `SERVICE_AREAS`, `SERVICE_ZIPS`; 74 Chicago-area
    ZIPs today) and change the "Chicago and nearby suburbs" wording, ideally with a page per city.
  - Capacity per region: one shared calendar today, so a Rockford booking would use up a Chicago
    slot. Give capacity, blocked days and bookings a region, and filter the dashboard by it.
  - Prices per region only if other cities should cost less (one price list today).
  - Owner side: business licenses in each new city, insurance that covers the whole state, and vetted
    pros recruited there before opening bookings.
- [ ] Expanding to another state. Prove Chicago first; then, for each new city:
  - Site: its ZIPs and cities, its own wording and ideally its own page (the pages say "Chicago" today).
  - Capacity per city: one shared calendar today, so a second city would use up Chicago's slots.
  - Time zone per city: everything runs on Chicago (Central) time (`TIMEZONE` in `lib/config.ts` and
    `local_today()` in the database). Central-time cities work as is.
  - Prices per city if they differ, and sales tax per state (some states tax cleaning services).
  - Owner side: register to do business there, local licenses, an attorney review of the Terms and
    Privacy Policy (they say Illinois law), contractor rules in that state, insurance that covers it.
  - Rough effort: a Central-time city at the same prices is about a day; a different time zone or
    prices means making the whole system multi-city (several days).

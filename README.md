# ChangeGrows Wellness

A calm, independently deployable, mobile-first subscription wellness experience. **All meditation timer durations are free, forever.** Membership sells enhancements, not additional meditation time.

## Verified recovery inventory (December 14, 2026)

The standalone GitHub repository initially contained only README.md. The *original ChangeGrows Base44 application* (app ID `6aec669d28bff0517c66ecdb`) is accessible and contains reusable Wellness source, although the legacy standalone screen routes and all production integrations are not yet recovered or verified.

Confirmed reusable source:
- `src/components/wellness/WellnessHome.jsx`, `WellnessNavigation.jsx`, `wellness-home.css`
- `src/components/practice/PracticeReturnSummary.jsx`, `PracticeStreak.jsx`
- `src/components/today/PersonalPractice.jsx`, `DailyRitual.jsx`, `WellnessOfWeek.jsx`
- `src/components/quotes/`, `src/components/articles/`, `src/components/team/`
- `src/lib/streak.js`, `src/lib/wellness-guided-content.js`, `src/lib/wellness-guided-scripts.server.js`
- `src/data/plans.js` identifies historical $9 monthly / $84 annual and IDs `member-monthly` / `member-annual`; **not yet validated against live Stripe**.
- Data schemas: `WellnessPrompt`, `Quote`, `QuoteReading`, `SavedQuote`, `QuotePulse`, plus other related personal wellness collections.
- Existing tests: `tests/wellness-guided-content.test.js`, `tests/wellness-weekly-progress.test.js`, `tests/public-quote-portability.test.js`, and related privacy tests.
- Legacy scenic assets are referenced through Base44 media URLs; inventory/copy authorized assets before removing Base44 hosting dependencies.

**Important:** this is a *source inventory*, not a completed source export or proof that data, payments, deployments, signed-in experiences or media are safely migrated. Do not modify the live ChangeGrows Base44 source simply to extract Wellness.

## Product and membership contract

### Free — $0
- Unlimited meditation timer **with no duration cap**, with accessible basic timer controls.
- Daily two-minute prompts and reflection.
- Steady breathing and basic breathwork.
- Free quote library, basic affirmations, saved quotes for signed-in users, streaks and consistency.
- Basic background and soundscape options where previously available.

### Member — $9/month or $84/year
- Everything in Free, plus premium soundscapes and backgrounds.
- Advanced breathwork patterns and expanded routines.
- Complete deep-dive reading library, expanded saved content and journaling.
- Personalized Boho companion/coaching only when separately validated for availability, permission and cost.

Do not show a duration-based upgrade banner, paywall unlimited meditation, silently change prices, or create duplicate live Stripe products/prices. Verify any existing seven-day trial before advertising it.

## Restoration phases and release gates

1. **Recover legacy source, artwork, content and data.** Inventory legacy pages/components/assets/schemas and export both source and database records with integrity verification. Keep rights and user privacy intact.
2. **Migrate to Cloudflare + Supabase.** Deploy independent frontend/server routes, configure secure authenticated persistence, RLS and secrets in private staging. Migrate identities and content safely.
3. **Restore features.** Free unlimited meditation timer, guided practice, breathing, soundscapes, routines, journal, quotes, deep dives, saved history, streaks and teams only when tested.
4. **Correct subscription UX.** Show $9 monthly and $84 annual, clear free/member entitlements and reliable upgrade flows. Free timer access must be regression-tested.
5. **Reconnect Stripe.** Audit existing *live* product/price/customer resources before changing configurations; never take live payments without verified entitlements and checkout.
6. **Automate subscriptions.** Verify webhook signatures, idempotency, renewals, payment failures, cancellation, refund and subscription reconciliation; enforce on backend.
7. **Unify founder reporting.** Gross MRR, active memberships, Stripe fees, infrastructure cost, refunds, churn, conversion, contribution profit.
8. **Test and publicly relaunch.** End-to-end tests, accessibility, mobile, authentication isolation, billing, observability and rollback. Only then restore navigation on ChangeGrowsInc.com.

## Release discipline
The existing repo is currently a **restoration workspace**, not a live or completed app. Run and verify private staging first. Keep the original polished green, brown, beige and cream identity, artwork and animations. Avoid disrupting other ChangeGrows products.

## Economics
Keep basic timer, breathing and streak functions client-side where safe. Premium delivery and provider-backed features need rate limits and unit-cost budgets. Recurring subscriptions can reduce manual work but are not zero-maintenance.

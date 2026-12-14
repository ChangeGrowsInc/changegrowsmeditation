# ChangeGrows Wellness

**Independent Cloudflare + Supabase private staging now deployed (December 14, 2026).**  
[Open founder-only preview](https://wellness-preview.changegrowsinc.com/) · [Restoration pull request](https://github.com/ChangeGrowsInc/changegrowsmeditation/pull/2) · [Engineering tracker](https://github.com/ChangeGrowsInc/changegrowsmeditation/issues/1)

## Membership policy — unchanged
- **Free:** All meditation timer durations (including custom longer sessions), 2-minute prompts, basic breathwork, basic quotes and practice streaks.
- **Member ($9/month or $84/year):** Premium ambient experiences, advanced breathwork, guided sessions, backgrounds, readings, expanded journaling/routines and enhanced support.
- A meditation timer duration is **never** a reason to require an upgrade.
- Pricing and membership access are represented in the restored app; **Stripe billing and the production paid lifecycle are not connected yet**. Do not create duplicate live prices.

## What was recovered
- **47 original Base44 code/schema files** preserved under `legacy-source/` without modifying the original app.
- **55 original media files** preserved under `public/media/`: 4 scenic images, 3 nature recordings, 48 narrated guide clips. Verified SHA-256 inventory at `assets/recovered-checksums.json`.
- **376 quotes**, **154 linked deep dives**, **10 daily prompts** and **11 original essays** restored into independent Supabase staging with row-level security.
- Original authored guided cue timing, home layout, colors, and responsive visual styling preserved.
- Five personal historical records securely quarantined in Supabase pending identity mapping between Base44 and the shared ChangeGrows Supabase Auth account (not visible in UI until verified).

## What is available on private staging
- Cloudflare Worker `changegrows-wellness-private` serves standalone browser application and API. Browser assets no longer request Base44.
- Existing Supabase Auth identity, private founder-only preview gate, and RLS-protected personal records.
- Free meditation timers (custom session lengths), breathwork, 3 recovered nature recordings plus synthesized ambience, original guided sessions and narration, quote library, saved quotes, long-form readings, journal, routines and streak calculation.
- Browser mock-auth smoke tests verified home, 90-minute free timer, quotes, journal, routines and guided playback. Database ownership/entitlement tests verified founder vs nonfounder visibility.
- No changes to the public ChangeGrows navigation or other business applications.

## What's still unfinished
- Verify the real owner's browser sign-in and all operations end-to-end; recover historical activity only after account ownership is matched.
- Seamless sign-in across all ChangeGrows domains is not completed; private preview shares the Supabase Auth project but has its own session origin.
- Migrate 55 binaries from GitHub raw staging cache to Cloudflare R2/Static Assets for production serving.
- Confirm premium access on payment status and complete Stripe checkout, secure signed webhooks, cancellation, refunds and founder revenue/cost reporting.
- Comprehensive mobile, accessibility, content-rights, security, load and rollback testing before public relaunch.

Architecture and verification details: [app/README.md](app/README.md). Source modules in `app/`, SQL migrations in `supabase/migrations/`, GH Actions in `.github/workflows/`.

## Private relaunch readiness (December 14, 2026)

- First-party founder preview: https://wellness-preview.changegrowsinc.com/ (Cloudflare-backed, login protected).
- **Account:** Existing ChangeGrows Supabase identity is reused. The Account tab has a real-session diagnostic button. An actual founder login needs the owner to sign in; cross-product one-click SSO is still blocked by the missing central `changegrowsinc.com/login` route.
- **Recovery:** Five historical personal records are still quarantined. A secure request, original-email ownership map and server-side verified-transfer procedure are ready; no records transfer before both identities are verified.
- **Mobile:** 60 route-and-width combinations across 320–768px passed in a browser with mocked authentication. Original responsive visuals retained, 44px mobile tap targets and safe-area spacing added; native iOS Safari/audio interaction remains an owner acceptance step.
- **Billing:** Live Stripe catalog had no Wellness product or price. Private code includes Checkout/portal endpoints, Stripe signature verification, event idempotency, and server-validated subscriptions. Payment buttons are **disabled**, with no live charges, until product tax code, vetted $9/month and $84/year prices, and restricted secrets/webhook are configured.
- CI: [Independent staging checks](https://github.com/ChangeGrowsInc/changegrowsmeditation/actions) run against original content, free timers and payment-security contracts.

The public ChangeGrows homepage and other products remain unchanged. See `app/README.md` for architecture.

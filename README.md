# ChangeGrows Wellness

**Independent Cloudflare + Supabase private staging now deployed (December 14, 2026).**  
[Open founder-only preview](https://changegrows-wellness-private.sh24dywbws.workers.dev/) · [Restoration pull request](https://github.com/ChangeGrowsInc/changegrowsmeditation/pull/2) · [Engineering tracker](https://github.com/ChangeGrowsInc/changegrowsmeditation/issues/1)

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

# ChangeGrows Wellness — independent private staging

Cloudflare Worker: `changegrows-wellness-private`  
Private preview: https://changegrows-wellness-private.sh24dywbws.workers.dev/  
Branch: `restore-wellness-from-base44` (draft PR #2; not merged or publicly relaunched)

## What is running
- Original responsive home hero, green/beige/brown identity, four original scenic backgrounds.
- Three original recovered field recordings, 48 original voice clips, original authored cues for eight guided sessions, and synthesized ambience fallbacks.
- Unlimited free meditation timer (custom 1–1440 minute sessions; duration is never membership-gated), breathwork, guided sessions and streak logging.
- Supabase-backed quote browsing, saved quotes, 154 quote-specific deep dives, 11 long-form readings, personal journal and routines.
- Shared **Supabase Auth project** with other independent ChangeGrows apps; the private preview permits only the verified founder preview identity through a server-side RPC and Supabase RLS. Cross-domain single-sign-on is **not** finished.
- 55 original media binaries recovered outside Base44, with SHA-256 checksums stored under `assets/recovered-checksums.json`.

## Deployment wiring
- `app/worker.mjs`: Worker request handlers, preview auth and Supabase REST proxy. Requires only the **public** `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` Worker bindings. **Never** use a service-role secret in browser code.
- `app/markup.mjs`: HTML document.
- `app/styles.mjs`: original Wellness homepage CSS + responsive standalone UI.
- `app/client.mjs`: standalone client code (exported string served as `/client.js`).
- `app/practices.mjs` and `app/guided.mjs`: original authored guided metadata and cue timeline.
- `public/media/`: recovered art, recordings, narration. During staging, Worker serves from this repository's restoration branch through an authenticated-by-origin **public GitHub raw file cache**, not Base44. Move media to Cloudflare R2 or Workers Static Assets before production.
- Run `node --test tests/staging-app.test.mjs restored-src/tests/meditation-duration-policy.test.mjs` and review GitHub Actions before changing a Worker version.

## Supabase
Use existing `changegrows-core-staging` Supabase project; all Wellness tables use `wellness_` prefix and RLS.
- Editorial content: 376 quotes (233 free, 143 Member), 154 deep-dive readings (all linked to source quote), 10 daily prompts, 11 essays.
- Personal data: practice sessions, saved items, journals, routines, daily check-ins. All are owned by the signed-in `auth.uid()`.
- Member-only collections require `wellness_has_member_access()`, which checks verified membership records or a private staging preview allowance. Billing writes are server-only.
- Five historical personal records from the Base44 app (3 sessions, 1 check-in and 1 Boho-related wellness routine) are preserved in `wellness_legacy_user_imports`, with **no browser read privileges**. They have **not** been assigned to a Supabase user because the original Base44 login email does not currently match an Auth identity. Link and verify the original account before transfer.
- No actual subscription charges or account migrations were performed.

## Verification (Dec 14, 2026)
- Worker deployment and workers.dev hostname enabled. Health, HTML, CSS, JS, original Sage Forest media, original rain audio and unauthorized API 401 checked over HTTP.
- SQL RLS simulation: founder preview sees 376 quotes and 154 deep dives; non-preview user sees only 233 free quotes and zero deep dives.
- A 90-minute meditation record and a journal write succeeded as the preview account under RLS in rolled-back transactions (no test records retained).
- Syntax and app contract CI passed for prior deployed version. Recheck CI after every update.

## Still needed before public launch
- Owner/browser acceptance testing for login and every interaction on iPhone and desktop.
- Confirm what parts of the central ChangeGrows account system must provide seamless cross-domain SSO.
- Migrate user-owned legacy records only after verified account mapping.
- Confirm premium authorization during payment changes, and complete Stripe Checkout, signed webhooks, retries, cancellation, refunds and founder finance metrics.
- Migrate GitHub-backed static media to Cloudflare-owned storage/CDN, verify all 55 assets and content rights.
- Add account export/deletion, monitoring, accessibility, abuse controls, rollback and full end-to-end security tests.
- Keep Wellness hidden from the public ChangeGrows company directory until production checks pass.

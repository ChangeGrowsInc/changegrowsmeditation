# ChangeGrows Wellness

A calm, lightweight daily wellness application focused on repeatable mindful practices, not an endlessly growing content feed.

## Restoration status
The original GitHub repository contained only this README at restoration kickoff (December 14, 2026). Earlier application UI and data may reside in the original Base44 project and must be inventoried and recovered before replacing or claiming parity. This repository is the restoration workspace, **not** evidence that the legacy app or production deployment has been recovered.

## Product scope (preserve existing requirements)
- Daily two-minute prompt, with free practice sessions up to five minutes and Member sessions up to thirty minutes.
- Guided breathwork: Steady for free, advanced patterns for Member.
- Practice streaks and consistency percentage across the experience.
- Curated quote library with topics, saved quotes, deeper readings, and progress.
- Member journaling, routines, soundscapes, premium backgrounds, and deep dives.
- Team experience with facilitators and shared streaks, gated from individual rollout if unfinished.
- Original calming green, brown, beige and white visual identity.
- Accessible, responsive mobile-first experience and transparent account/privacy controls.

## Membership
Free: daily prompt, up-to-five-minute meditation, Steady breathwork, basic quotes and streaks.

Member: **$9/month** (legacy planned price; verify actual Stripe live product before activating checkout), thirty-minute sessions, premium breathwork patterns, quote deep dives, saved content, soundscapes, journal/routines and premium appearance.

Membership access must come from a verified backend entitlement synchronized by Stripe webhooks, never from front-end flags. Preserve existing Stripe configuration and avoid creating duplicate products or prices without checking the account.

## Recovery checklist
1. Inventory the legacy Base44 Wellness app: source/export, design assets, content tables, settings, permissions and user records.
2. Recover the original visuals and working flows without breaking any existing users.
3. Add independently deployed frontend, secure authentication and persistent storage.
4. Verify timers, breathwork animations, session logs, streak calculation, saved quotes, readings, journals and device behavior.
5. Connect existing live Stripe billing with idempotent webhook handling, plan entitlement changes, retries, cancellation and refunds. Restrict premium API operations server-side.
6. Add founder reporting: gross monthly recurring revenue, successful charges, Stripe fees, infrastructure spend, refunds, net contribution and conversion.
7. Run mobile, accessibility, data-isolation, billing, rate-limit and cost-cap checks in private staging.
8. Only after successful verification, restore Wellness to the ChangeGrows companies directory and release public pages.

## Launch discipline
Keep this a deliberately narrow, self-serve product. The priority is recurring value and positive unit economics rather than an expensive content or AI feature backlog. Passive revenue still requires upkeep, billing support and customer acquisition.

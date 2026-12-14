# ChangeGrows Wellness — Base44 visual parity audit

Last checked: December 14, 2026

## Baseline and rule
**The original Base44 Wellness app is the visual and behavioral source of truth.** The public `wellness.changegrowsinc.com` currently serves a compact custom Worker UI assembled from string templates (`app/client.mjs`, `app/styles.mjs`). It is **not** a faithful port of the original route components. Green tests do not establish original design parity. Do not declare the restoration complete merely because a route opens, data is present, or a timer starts.

Original application: Base44 `6aec669d28bff0517c66ecdb`. Source archived in `legacy-source/`; the source remains available through the original Base44 app.

**QA preview for this branch:** https://changegrows-wellness-parity.sh24dywbws.workers.dev/#quotes . This is a **separate experimental Worker**, NOT the public release. The public domain must not be retargeted until visual QA gates pass.

## Screen-by-screen state

| Screen | Original source | State on isolated parity branch | Outstanding fidelity gaps |
| --- | --- | --- | --- |
| Wellness homepage | `src/components/wellness/WellnessHome.jsx`, `wellness-home.css`, `src/routes/_site/wellness-studio.jsx` | Approximate rebuild already on public | Replace inline string renderer with exact component structure and imagery. Boho widget is only a link, not original embedded chat. |
| Navigation | `src/components/wellness/WellnessNavigation.jsx`, site header and appearance components | Approximate five tabs + More; CSS spill fixed | Original colored wordmark treatment, site controls, mobile alignment and actual route semantics must match. |
| **Quote library** | `src/components/quotes/LibraryMasthead.jsx`, `QuoteCard.jsx`, `src/routes/_site/quotes.jsx` | **Restored masthead, topic chips, cards and 12-item paging on isolated QA Worker** | Test quote search and share on browsers; original author-diverse daily rotation and full share dialog have not been ported. |
| Practice studio | `src/routes/_site/practice.jsx`, `src/lib/soundscapes.js`, practice timing helpers | Functional substitute | Full dark immersive meditation stage, settings modal, breathing controls, soundscape choices, original timer layout, soundscape ducking, backgrounds and mobile interactions. |
| Guided player | `src/routes/_site/guided.jsx`, `guided.css`, `src/lib/wellness-guided-content.js` | Functional substitute | True original full scenic player, breathing orb and cue timing, narration mixing, controls, options layout. |
| Affirmations + gathas | `src/routes/_site/affirmations.jsx`, `gathas.jsx`, `src/components/tools/FreeGenerator.jsx` | Text and generators restored; some layouts approximated | Compare spacing, type, selection controls and content against original screenshots. |
| 8 Pillars | `src/routes/_site/eight-pillars.jsx` | Original written content restored, simple layout | Original photographs / scenic sections and exact responsive treatment incomplete. |
| Saved, journal and account | `src/routes/_site/saved.jsx`, account and journaling sources | **Not publicly launched** | Secure independent auth, historical account linking, read/write storage, original forms and interactions. |
| Membership | `src/routes/_site/membership.jsx` | Disabled public launch | Restore visual layout and live Stripe access only after verified pricing and webhook setup. |
| Images/audio | Original `media.base44.com` images, soundscape and narrated clips | Core recovered assets exist in independent repo and proxy | Do not substitute new images or generated audio. Confirm every original asset URL is resolved and licensed for independent serving. |

## Exit criteria
1. Reuse the **actual original React JSX/CSS/component structure** whenever feasible. Remove Base44 calls through narrow data-service adapters, not UI redesign.
2. Capture baseline original screens at 390px iPhone, 768px tablet and desktop; compare against independent Cloudflare rendering at the same sizes.
3. Verify interactions: all navigation tabs, scenic backgrounds, timer customization and sessions, breathwork animations, ambient audio, guided voice clips, quote share/deep dives, affirmation and gatha generators, reading library, and account workflows.
4. Keep private user data unreadable to anonymous visitors; never grant membership on client state alone. All meditation durations remain free as directed by founder.
5. Retain app in **draft PR** until visual and behavioral parity is accepted and no previously working features regress.
6. Deploy the whole verified restoration to production once, not piecemeal live CSS patches.

## QA evidence for current incremental work
- Separate Cloudflare Worker deployment created successfully, isolated from production.
- Playwright checked desktop `/#quotes`: HTTP 200, original 'Quote library' green masthead, 12 quote cards, 18 category choices, search placeholder, successful 'Calm' filter with 7 cards, no page errors.
- At 390px, quote grid is single-column and document width does not overflow.
- GitHub PR includes `tests/base44-visual-parity.test.mjs` to catch missing markup, pagination and invalid JavaScript.

This audit intentionally does **not** say the overall Wellness restoration is finished.

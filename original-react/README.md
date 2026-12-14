# Original React Wellness restoration (first screen)

This is the first independently buildable React entry point using the archived original WellnessHome JSX and CSS, rather than the production string-template Worker. It is **not** a complete application and must not replace the public website.

Run `npm install && npm run build` inside `original-react/`; output is `dist/`. Serve `/media/` from independently recovered media or Cloudflare storage. The recovered original JSX/CSS provides original scene photography, hero, welcome, shortcuts, category filter, guided-session tiles, resume and progress. Other archived screens under `legacy-source/` still need adapter ports.

**Known blockers:** This stage renders only the original homepage. Its links to other screens are not yet implemented in this React build. Boho is a link fallback rather than the embedded original. Authentication and membership are incomplete, and the existing production Worker remains unchanged. No payments or user data are modified.

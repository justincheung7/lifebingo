# Life Bingo

A five-by-five goal board with 24 personal goals, a free flower tile, and shared Villages.

## Local preview

With Node.js 22 or later, run `node preview.cjs` from this directory. Open [the demo](http://localhost:4173/) or [the mobile view](http://localhost:4173/mobile). Restart the server after editing the Worker. Demo sign-in and board data are simulated and reset on reload.

- [Try a winning row](http://localhost:4173/?preview=in-existing&bingo=1) by checking Plant a garden.
- [Test sign-in](http://localhost:4173/?preview=out-new) with sample code JADE-2027.
- [Preview welcome email](http://localhost:4173/welcome-email) and [monthly digest](http://localhost:4173/village-digest).

Run `node --check worker.mjs && node test.cjs` to check syntax and bingo logic.

## Deployment notes

The self-contained Cloudflare Worker in `worker.mjs` includes client assets and server logic. The backend is based on the existing deployed bundle. This repository does not deploy automatically. Keep the existing LIFE_BINGO_DB D1 binding and GOOGLE_CLIENT_ID setting. Never commit database exports or secrets.

Review the 24-goal migration on staging before deploying. A full legacy board omits square 25. A shorter board moves its last-square goal to an available position. The original card revision remains in storage.

Optional email delivery requires EMAIL, MAIL_FROM, APP_URL and a monthly scheduled trigger on the first day of the month (UTC). The digest covers the prior UTC calendar month. Test with a staging sender before enabling delivery.

## Local development

Run `npm ci --ignore-scripts` here first. The loopback-only server opens sample villages without authentication by default. Set LIFE_BINGO_PRIVATE=1 to require sign-in. In that mode Google must allow http://localhost:4173 as a JavaScript origin for the Life Bingo client. The preview server verifies the developer’s Google ID token before serving any simulated account, including [empty Activity](http://localhost:4173/activity-empty). Access expires after eight hours or a server restart. The deployed Worker does not include the developer panel.

## Visual system

Edit shared type, spacing, sizes, and layout in `ui/system.css`. Spacing tokens multiply a 4px unit. Standard pages use a 768px content column with responsive outer gutters. Headings use the title and section styles. The welcome artwork and illustrated game pieces keep their own proportions.

Use `@/components/ui/button` for shadcn buttons. Choose default, outline, or ghost, with default, sm, or icon sizing. The member link uses the same component through `asChild`. Field components live in `ui/controls.tsx`. Add static controls and reusable client templates in `ui/build.tsx`. React runs at build time only.

Run `npm run build` to regenerate the marked HTML and stylesheet regions in the Worker, then `npm test`. Check desktop and narrow mobile layouts with the local sample data before releasing.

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

## Private local development

Run `npm ci --ignore-scripts` here first. Google must allow http://localhost:4173 as a JavaScript origin for the Life Bingo client. The preview server verifies the developer’s Google ID token before serving any simulated account, including [empty Activity](http://localhost:4173/activity-empty). Access expires after eight hours or a server restart. The deployed Worker does not include the developer panel.

Edit the shadcn/ui controls in ui/controls.tsx and ui/build.tsx, then run `npm run build` to regenerate the marked HTML in the Worker. React runs only during the build. The Chinese navigation and mahjong tiles use the original app code.

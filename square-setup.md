# Square Sandbox integration — preview branch

## Repository work completed

- Added `square-worker.js`, a server-side Cloudflare Worker handler for Square-hosted checkout.
- Added a Wrangler configuration that declares the Worker entry point and static asset binding.
- Connected the browser cart to `POST /api/checkout` and added a readiness check at `GET /api/checkout-status`.
- The Worker calculates prices server-side and ignores browser-supplied prices.
- Only the two sticker SKUs are allowlisted. Original paintings are excluded until availability and prices are confirmed.
- The Worker always calls Square's Sandbox host; it cannot be switched to Production by an environment variable.
- Checkout is fail-closed unless `SQUARE_CHECKOUT_ENABLED=true` and the Sandbox secret and location are configured.
- Added `.assetsignore` so internal Markdown notes and the Worker configuration are not exposed as public static files.
- No Square access token or other secret is stored in GitHub.

## Deployment status — important

The Worker code is committed to the `shop-draft-preview` branch, but it is **not yet running in Cloudflare**.

Cloudflare's current preview configuration is deploying static assets only. Its Runtime Variables and Secrets panel explicitly says variables cannot be added to a Worker that only has static assets. The preview build therefore needs to be changed to deploy the Worker script defined by `wrangler.jsonc`, with the static asset binding, rather than publishing only the static files.

Do not add values under the Build-time Variables and Secrets section: those are build-time values, not Worker runtime bindings.

## Required preview Worker runtime settings after Worker deployment is enabled

- Secret: `SQUARE_ACCESS_TOKEN` — Sandbox access token only
- Variable: `SQUARE_LOCATION_ID=L3KGF0Z4GQNFV`
- Variable: `SQUARE_ENVIRONMENT=sandbox`
- Variable: `SQUARE_CHECKOUT_ENABLED=false` until the test plan is ready
- Variable: `ALLOWED_ORIGINS=https://shop-draft-preview-zotanovart-studios.contact-zotanovart.workers.dev`

Never put access tokens in GitHub, HTML, browser JavaScript, or chat.

## Remaining launch blockers

1. Configure Cloudflare's preview build/deployment to deploy the Worker script and static assets. Confirm the preview-only scope before changing settings.
2. Add the runtime variables above and the Sandbox access token as a Worker secret.
3. Confirm sticker prices ($5 single / $20 bundle) and actual inventory.
4. Decide shipping charges. The current Worker requests a shipping address but does not calculate or charge shipping.
5. Add payment webhooks before treating a browser redirect as proof of payment or sending order confirmation emails.
6. Test successful, cancelled, declined, invalid-cart, and repeated-click scenarios in Sandbox.
7. Keep production credentials, production environment, and the live site untouched until separately approved.

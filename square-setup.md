# Square Sandbox integration — preview branch

## Completed in the preview branch

- Added `square-worker.js`, a Cloudflare Worker entry point for Square-hosted checkout.
- Updated `wrangler.jsonc` to route `/api/*` through the Worker while serving the static site through the `ASSETS` binding.
- Connected the browser cart to `POST /api/checkout`.
- Added `GET /api/checkout-status`; the checkout button stays disabled unless the Sandbox Worker is fully configured and explicitly enabled.
- The Worker calculates prices server-side and does not trust browser-supplied prices.
- Only the two sticker SKUs are allowlisted. Original paintings are intentionally excluded until availability and prices are confirmed.
- The Worker is locked to Square Sandbox and refuses production environment configuration.
- No access token or other secret is stored in GitHub.

## Cloudflare configuration still required

In the preview Worker only, configure:

- Entry point from the committed Wrangler config: `square-worker.js`
- Static assets binding: `ASSETS` (repository root)
- Secret: `SQUARE_ACCESS_TOKEN` (Sandbox access token only)
- Variable: `SQUARE_LOCATION_ID` (Sandbox location ID)
- Variable: `SQUARE_ENVIRONMENT=sandbox`
- Variable: `SQUARE_CHECKOUT_ENABLED=false` until the remaining launch decisions and Sandbox test plan are ready
- Variable: `ALLOWED_ORIGINS` = `https://shop-draft-preview-zotanovart-studios.contact-zotanovart.workers.dev`

Do not put access tokens in GitHub, HTML, browser JavaScript, or chat.

## Still required before enabling Sandbox checkout

1. Confirm sticker prices ($5 single / $20 bundle) and actual inventory.
2. Decide shipping charges. The Worker currently requests a shipping address but does not calculate or charge shipping.
3. Configure the preview Worker variables/secrets and verify the preview deployment.
4. Review Square Sandbox payment-link behavior and test successful, cancelled, declined, invalid-cart, and repeated-click scenarios.
5. Configure payment webhooks before treating a return/redirect as proof of payment or sending order confirmation emails.
6. Keep production credentials, production environment, and the live site untouched until separately approved.

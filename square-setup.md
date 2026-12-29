# Square Sandbox integration — preview branch

This is an implementation scaffold for the private `shop-draft-preview` branch only.

## Current status

- `square-worker.js` contains a server-side Square Checkout API handler.
- The handler defaults to Sandbox and uses server-side product prices; it never accepts prices from the browser.
- Only the two sticker SKUs are allowlisted. Original paintings are intentionally excluded until availability and prices are confirmed.
- Checkout is fail-closed: it returns "Checkout is not enabled yet" unless `SQUARE_CHECKOUT_ENABLED=true`.
- The handler requests a shipping address from Square Checkout.
- No Square token is stored in this repository.
- This file is not yet wired into Wrangler or deployed. The existing browser cart remains a preview and cannot create orders.

## Cloudflare Worker configuration required before testing

Configure the preview Worker with:

- Entry point: `square-worker.js`
- Static assets directory: repository root, bound as `ASSETS`
- Worker-first route: `/api/*`
- Secret: `SQUARE_ACCESS_TOKEN` (Sandbox access token only)
- Variable: `SQUARE_LOCATION_ID` (Sandbox location ID)
- Variable: `SQUARE_ENVIRONMENT=sandbox`
- Variable: `SQUARE_CHECKOUT_ENABLED=false` until the cart UI and test process are ready
- Variable: `ALLOWED_ORIGINS` set to the exact preview origin, e.g. `https://shop-draft-preview-zotanovart-studios.contact-zotanovart.workers.dev`

Never put access tokens in GitHub, HTML, JavaScript delivered to browsers, or chat.

## Still required before enabling checkout

1. Wire the Worker entry point and asset binding in the preview deployment configuration.
2. Connect the cart's checkout button to `POST /api/checkout` and redirect only to the returned Square-hosted URL.
3. Confirm sticker inventory and whether the $5 / $20 planned prices are final.
4. Decide shipping charges. The current handler asks Square to collect a shipping address but does not calculate or charge shipping.
5. Add and verify Square payment webhooks before sending order confirmations or treating a redirect as proof of payment.
6. Test successful, cancelled, declined, duplicate/retried, and invalid-cart scenarios in Sandbox.
7. Keep production credentials, production environment, and the live site untouched until separately approved.

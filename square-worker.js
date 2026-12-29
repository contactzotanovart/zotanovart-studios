/**
 * Zotanovart Studios — Square Sandbox checkout worker.
 * Checkout is fail-closed until explicitly enabled in Cloudflare.
 */
const API_VERSION = "2026-12-16";
const PRODUCTS = Object.freeze({
  "STICKER-SINGLE-TBD": { name: "Studio Sticker", amount: 500, maxQuantity: 20 },
  "STICKER-BUNDLE-5": { name: "Sticker Bundle · Set of 5", amount: 2000, maxQuantity: 10 }
});
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8", "cache-control": "no-store"
  }});
}
function isAllowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(v => v.trim()).filter(Boolean);
  return !origin || allowed.includes(origin);
}
async function createCheckout(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!isAllowedOrigin(request, env)) return json({ error: "Origin not allowed." }, 403);
  if (env.SQUARE_CHECKOUT_ENABLED !== "true") return json({ error: "Checkout is not enabled yet." }, 503);
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID || env.SQUARE_ENVIRONMENT === "production") {
    return json({ error: "Square Sandbox is not configured." }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 10) {
    return json({ error: "Your bag is empty or contains too many line items." }, 400);
  }
  const lineItems = [];
  for (const item of body.items) {
    const product = item && PRODUCTS[item.sku];
    const quantity = Number(item && item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > product.maxQuantity) {
      return json({ error: "One or more items are unavailable for checkout." }, 400);
    }
    lineItems.push({ name: product.name, quantity: String(quantity),
      base_price_money: { amount: product.amount, currency: "USD" } });
  }
  let response;
  try {
    response = await fetch("https://connect.squareupsandbox.com/v2/online-checkout/payment-links", {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
        "Square-Version": API_VERSION, "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotency_key: crypto.randomUUID(),
        order: { location_id: env.SQUARE_LOCATION_ID, line_items: lineItems },
        checkout_options: { ask_for_shipping_address: true },
        payment_note: "Zotanovart Studios website order"
      })
    });
  } catch { return json({ error: "Square could not be reached. Please try again." }, 502); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.payment_link?.url) {
    console.error("Square checkout failed", { status: response.status,
      errors: result.errors?.map(e => ({ category: e.category, code: e.code })) });
    return json({ error: "Square could not create checkout. Please try again later." }, 502);
  }
  return json({ checkoutUrl: result.payment_link.url });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/checkout") return createCheckout(request, env);
    if (url.pathname === "/api/checkout-status" && request.method === "GET") {
      return json({ ready: env.SQUARE_CHECKOUT_ENABLED === "true" &&
        Boolean(env.SQUARE_ACCESS_TOKEN && env.SQUARE_LOCATION_ID) &&
        env.SQUARE_ENVIRONMENT !== "production" });
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  }
};

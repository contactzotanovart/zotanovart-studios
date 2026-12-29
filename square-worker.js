/**
 * Zotanovart Studios — Square Sandbox checkout scaffold.
 *
 * Not active until this module is configured as the Cloudflare Worker entrypoint,
 * the Square secrets are added, and SQUARE_CHECKOUT_ENABLED is explicitly set.
 * Never trust prices or product names sent by the browser.
 */
const API_VERSION = "2026-12-16";

const PRODUCTS = Object.freeze({
  "STICKER-SINGLE-TBD": {
    name: "Studio Sticker",
    amount: 500,
    maxQuantity: 20
  },
  "STICKER-BUNDLE-5": {
    name: "Sticker Bundle · Set of 5",
    amount: 2000,
    maxQuantity: 10
  }
});

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function isAllowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);
  return !origin || allowed.includes(origin);
}

async function createCheckout(request, env) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }
  if (!isAllowedOrigin(request, env)) {
    return json({ error: "Origin not allowed." }, 403);
  }
  if (env.SQUARE_CHECKOUT_ENABLED !== "true") {
    return json({ error: "Checkout is not enabled yet." }, 503);
  }
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) {
    return json({ error: "Square Sandbox is not configured." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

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
    lineItems.push({
      name: product.name,
      quantity: String(quantity),
      base_price_money: { amount: product.amount, currency: "USD" }
    });
  }

  const sandbox = env.SQUARE_ENVIRONMENT !== "production";
  const squareHost = sandbox
    ? "https://connect.squareupsandbox.com"
    : "https://connect.squareup.com";

  const payload = {
    idempotency_key: crypto.randomUUID(),
    order: {
      location_id: env.SQUARE_LOCATION_ID,
      line_items: lineItems
    },
    checkout_options: {
      ask_for_shipping_address: true,
      merchant_support_email: "contact.zotanovart@gmail.com"
    },
    payment_note: "Zotanovart Studios website order"
  };

  let squareResponse;
  try {
    squareResponse = await fetch(`${squareHost}/v2/online-checkout/payment-links`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
        "Square-Version": API_VERSION,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    return json({ error: "Square could not be reached. Please try again." }, 502);
  }

  const result = await squareResponse.json().catch(() => ({}));
  if (!squareResponse.ok || !result.payment_link?.url) {
    // Do not expose credentials or raw provider responses to the browser.
    console.error("Square checkout request failed", {
      status: squareResponse.status,
      errors: result.errors?.map(error => ({
        category: error.category,
        code: error.code
      }))
    });
    return json({ error: "Square could not create checkout. Please try again later." }, 502);
  }

  return json({
    checkoutUrl: result.payment_link.url,
    paymentLinkId: result.payment_link.id,
    orderId: result.payment_link.order_id
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/checkout") {
      return createCheckout(request, env);
    }

    // Static site handling is attached when this module is wired into Wrangler.
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  }
};

/* Zotanovart Studios — private cart prototype.
   This is a browser-only preview: it does not create orders or process payments. */
(function () {
  'use strict';

  const STORAGE_KEY = 'zotanovart-cart-preview-v1';
  const products = {
    'ORIG-SUNDAY-MORNING': { name: 'Sunday Morning', price: null, type: 'original', maxQty: 1 },
    'ORIG-BAKERS-DOZEN': { name: "Baker's Dozen", price: null, type: 'original', maxQty: 1 },
    'STICKER-SINGLE-TBD': { name: 'Studio Sticker', price: 5, type: 'sticker' },
    'STICKER-BUNDLE-5': { name: 'Sticker Bundle · Set of 5', price: 20, type: 'sticker-bundle' }
  };

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved.filter(item =>
        item && products[item.sku] && Number.isInteger(item.quantity) && item.quantity > 0
      ) : [];
    } catch (_) { return []; }
  }

  let cart = readCart();

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (_) {}
    renderCart();
  }

  function money(value) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  function totalItems() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function subtotal() {
    return cart.reduce((sum, item) => sum + (products[item.sku].price == null ? 0 : products[item.sku].price * item.quantity), 0);
  }

  function addItem(sku) {
    const product = products[sku];
    if (!product) return;
    const existing = cart.find(item => item.sku === sku);
    if (existing) {
      if (product.maxQty && existing.quantity >= product.maxQty) return;
      existing.quantity += 1;
    } else {
      cart.push({ sku, quantity: 1 });
    }
    saveCart();
    openCart();
  }

  function changeQuantity(sku, delta) {
    const product = products[sku];
    const item = cart.find(entry => entry.sku === sku);
    if (!item || !product) return;
    const next = item.quantity + delta;
    if (next < 1) cart = cart.filter(entry => entry.sku !== sku);
    else if (!product.maxQty || next <= product.maxQty) item.quantity = next;
    saveCart();
  }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function installStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .cart-launch{display:inline-flex;align-items:center;gap:8px;margin-left:8px;padding:8px 13px;border:1px solid var(--paprika);border-radius:99px;background:transparent;color:var(--paprika);font:700 .74rem 'DM Sans',sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
      .cart-count{display:inline-grid;place-items:center;min-width:21px;height:21px;padding:0 5px;border-radius:50%;background:var(--wine);color:var(--paper);font-size:.68rem}
      .cart-add{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 14px;border:1px solid var(--paprika);border-radius:3px;background:var(--paprika);color:var(--paper);font:700 .72rem 'DM Sans',sans-serif;letter-spacing:.05em;text-transform:uppercase;cursor:pointer}
      .cart-add:hover:not(:disabled){background:var(--fire)}
      .cart-add:disabled{border-color:#cdbba7;background:#eee4d7;color:#806f60;cursor:not-allowed}
      .cart-card-action{display:flex;align-items:center;justify-content:flex-end;margin-top:12px}
      .cart-dialog{position:fixed;inset:0 0 0 auto;margin:0;width:min(460px,100vw);max-width:100vw;height:100vh;height:100dvh;max-height:100vh;max-height:100dvh;padding:0;border:0;border-left:1px solid var(--line);border-radius:16px 0 0 16px;background:var(--paper);color:var(--ink);box-shadow:-18px 0 55px rgba(64,1,1,.22);overflow:auto}
      .cart-dialog[open]{animation:cart-slide-in .24s ease-out}
      .cart-dialog::backdrop{background:rgba(35,12,9,.48);backdrop-filter:blur(2px)}
      @keyframes cart-slide-in{from{transform:translateX(32px);opacity:.7}to{transform:translateX(0);opacity:1}}
      .cart-panel{box-sizing:border-box;display:flex;flex-direction:column;min-height:100%;padding:28px}
      .cart-lines{flex:1}
      .cart-footer{margin-top:auto}
      .cart-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding-bottom:16px;border-bottom:1px solid var(--line)}
      .cart-head h2{margin:0;color:var(--wine);font:500 2rem/1.15 'Playfair Display',serif}
      .cart-close{width:38px;height:38px;border:1px solid var(--line);border-radius:50%;background:transparent;color:var(--wine);font-size:1.45rem;cursor:pointer}
      .cart-empty{padding:35px 8px;text-align:center;color:var(--muted)}
      .cart-empty strong{display:block;margin-bottom:7px;color:var(--wine);font:500 1.45rem 'Playfair Display',serif}
      .cart-lines{display:grid;gap:0;max-height:45vh;overflow:auto}
      .cart-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:17px 0;border-bottom:1px solid var(--line)}
      .cart-line h3{margin:0;color:var(--wine);font:500 1.15rem 'Playfair Display',serif}
      .cart-line p{margin:3px 0;color:var(--muted);font-size:.8rem}
      .cart-line-price{font-weight:700;color:var(--paprika);white-space:nowrap}
      .cart-controls{display:flex;align-items:center;gap:9px;margin-top:9px}
      .cart-controls button{width:29px;height:29px;border:1px solid var(--line);border-radius:50%;background:#fffaf1;color:var(--wine);font-size:1rem;cursor:pointer}
      .cart-controls button:disabled{opacity:.4;cursor:not-allowed}
      .cart-remove{margin-left:7px;border:0!important;background:transparent!important;color:var(--muted)!important;text-decoration:underline;font-size:.72rem!important;width:auto!important}
      .cart-summary{display:flex;justify-content:space-between;gap:12px;padding:18px 0 6px;font-size:1rem}
      .cart-checkout{width:100%;margin-top:12px;padding:14px;border:0;border-radius:3px;background:var(--paprika);color:var(--paper);font:700 .78rem 'DM Sans',sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.65;cursor:not-allowed}
      .cart-preview-note{margin:12px 0 0;color:var(--muted);font-size:.75rem;line-height:1.5}
      .cart-checkout-error{margin:10px 0 0;color:#9b2c1f;font-size:.8rem;line-height:1.45}
      .cart-dialog [hidden]{display:none!important}
      @media(max-width:850px){.cart-launch{margin:8px 0 0}}
      @media(max-width:560px){.cart-dialog{width:100vw;border-radius:0;border-left:0}.cart-panel{padding:22px 18px}.cart-head h2{font-size:1.7rem}}
      @media(prefers-reduced-motion:reduce){.cart-dialog[open]{animation:none}}
    `;
    document.head.appendChild(style);
  }

  function buildCartUI() {
    const nav = document.querySelector('.nav-wrap nav');
    if (nav) {
      const launch = document.createElement('button');
      launch.className = 'cart-launch';
      launch.type = 'button';
      launch.innerHTML = 'Your bag <span class="cart-count" aria-live="polite">0</span>';
      launch.addEventListener('click', openCart);
      nav.insertAdjacentElement('afterend', launch);
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'cart-dialog';
    dialog.id = 'zotanovart-cart';
    dialog.setAttribute('aria-labelledby', 'cart-title');
    dialog.innerHTML = `
      <div class="cart-panel">
        <div class="cart-head">
          <div><div class="eyebrow">From the studio</div><h2 id="cart-title">Your shopping bag</h2></div>
          <button class="cart-close" type="button" aria-label="Close shopping bag">×</button>
        </div>
        <div class="cart-empty" hidden><strong>Your bag is empty.</strong>Find something lovely in the shop and it'll appear here.</div>
        <div class="cart-lines"></div>
        <div class="cart-footer">
          <div class="cart-summary"><span>Subtotal <small>(priced items only)</small></span><strong class="cart-subtotal">$0.00</strong></div>
          <button class="cart-checkout" type="button" disabled aria-describedby="cart-checkout-note">Square Sandbox checkout is not configured</button>
          <p class="cart-preview-note" id="cart-checkout-note">Checkout is being prepared. Original paintings are not available for purchase yet; only confirmed sticker products can be checked out once Sandbox testing is enabled.</p>
          <p class="cart-checkout-error" role="alert" hidden></p>
        </div>
      </div>`;
    document.body.appendChild(dialog);
    const checkoutButton = dialog.querySelector('.cart-checkout');
    const checkoutError = dialog.querySelector('.cart-checkout-error');
    checkoutButton.addEventListener('click', async () => {
      if (checkoutButton.disabled) return;
      const eligible = cart.filter(item => item.sku === 'STICKER-SINGLE-TBD' || item.sku === 'STICKER-BUNDLE-5');
      if (!eligible.length || eligible.length !== cart.length) {
        checkoutError.hidden = false;
        checkoutError.textContent = 'Original paintings are not available for checkout yet. Please remove them from your bag.';
        return;
      }
      checkoutButton.disabled = true;
      checkoutButton.textContent = 'Preparing secure checkout…';
      checkoutError.hidden = true;
      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: eligible.map(item => ({ sku: item.sku, quantity: item.quantity })) })
        });
        const result = await response.json();
        if (!response.ok || !result.checkoutUrl) throw new Error(result.error || 'Checkout could not be started.');
        window.location.assign(result.checkoutUrl);
      } catch (error) {
        checkoutError.hidden = false;
        checkoutError.textContent = error.message || 'Checkout is temporarily unavailable.';
        checkoutButton.disabled = false;
        checkoutButton.textContent = 'Try secure checkout again';
      }
    });
    fetch('/api/checkout-status').then(response => response.ok ? response.json() : null).then(status => {
      if (status && status.ready) {
        checkoutButton.disabled = false;
        checkoutButton.textContent = 'Continue to secure checkout';
      }
    }).catch(() => {});
    dialog.querySelector('.cart-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('click', event => {
      const button = event.target.closest('[data-cart-action]');
      if (!button) return;
      const sku = button.dataset.sku;
      if (button.dataset.cartAction === 'increase') changeQuantity(sku, 1);
      if (button.dataset.cartAction === 'decrease') changeQuantity(sku, -1);
      if (button.dataset.cartAction === 'remove') {
        cart = cart.filter(item => item.sku !== sku);
        saveCart();
      }
    });
  }

  function openCart() {
    const dialog = document.getElementById('zotanovart-cart');
    if (dialog && !dialog.open) dialog.showModal();
  }

  function renderCart() {
    const count = document.querySelector('.cart-count');
    if (count) count.textContent = totalItems();
    const dialog = document.getElementById('zotanovart-cart');
    if (!dialog) return;
    const empty = dialog.querySelector('.cart-empty');
    const lines = dialog.querySelector('.cart-lines');
    const footer = dialog.querySelector('.cart-footer');
    const isEmpty = cart.length === 0;
    empty.hidden = !isEmpty;
    lines.hidden = isEmpty;
    footer.hidden = isEmpty;
    lines.innerHTML = cart.map(item => {
      const product = products[item.sku];
      const maxed = product.maxQty && item.quantity >= product.maxQty;
      return `
        <article class="cart-line">
          <div>
            <h3>${escapeText(product.name)}</h3>
            <p>${product.type === 'original' ? 'One-of-a-kind original' : product.type === 'sticker-bundle' ? 'Set of five waterproof stickers' : 'Waterproof vinyl sticker'}</p>
            <div class="cart-controls">
              <button type="button" data-cart-action="decrease" data-sku="${item.sku}" aria-label="Decrease quantity">−</button>
              <span aria-label="Quantity">${item.quantity}</span>
              <button type="button" data-cart-action="increase" data-sku="${item.sku}" aria-label="Increase quantity" ${maxed ? 'disabled' : ''}>+</button>
              <button type="button" class="cart-remove" data-cart-action="remove" data-sku="${item.sku}">Remove</button>
            </div>
          </div>
          <div class="cart-line-price">${product.price == null ? 'Price to be confirmed' : money(product.price * item.quantity)}</div>
        </article>`;
    }).join('');
    dialog.querySelector('.cart-subtotal').textContent = money(subtotal());
  }

  function installProductButtons() {
    document.querySelectorAll('.shop-card[data-sku]').forEach(card => {
      const sku = card.dataset.sku;
      const product = products[sku];
      if (!product) return;
      const bottom = card.querySelector('.shop-card-bottom');
      if (!bottom || bottom.querySelector('.cart-add')) return;
      const wrap = document.createElement('div');
      wrap.className = 'cart-card-action';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cart-add';
      {
        button.textContent = 'Add to bag';
        button.addEventListener('click', event => {
          event.stopPropagation();
          addItem(sku);
        });
      }
      wrap.appendChild(button);
      card.appendChild(wrap);
    });

    const modalProducts = [
      ['shop-sunday-morning', 'ORIG-SUNDAY-MORNING'],
      ['shop-bakers-dozen', 'ORIG-BAKERS-DOZEN'],
      ['shop-studio-sticker', 'STICKER-SINGLE-TBD'],
      ['shop-sticker-bundle', 'STICKER-BUNDLE-5']
    ];
    modalProducts.forEach(([dialogId, sku]) => {
      const modal = document.getElementById(dialogId);
      const copy = modal && modal.querySelector('.artwork-dialog-copy');
      const product = products[sku];
      if (!copy || copy.querySelector('.cart-add')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cart-add';
      button.style.marginTop = '8px';
      {
        button.textContent = 'Add to bag';
        button.addEventListener('click', () => addItem(sku));
      }
      copy.appendChild(button);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    installStyles();
    buildCartUI();
    installProductButtons();
    renderCart();
  });
})();
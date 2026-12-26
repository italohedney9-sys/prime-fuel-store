// Sales funnel: the landing page (/start/) and the cart offers (free-shipping bar + one-tap add).
// Each channel gets its own address, so the Cloudflare visit counter shows where people came from:
//   /start/tiktok/  /start/pinterest/  /start/google/  /start/email/   (same page; /start/ is the canonical one)
import './funnel.css';
import { KIT_ON } from './flags.js';
import { POLICY_PATH } from './policy.js';

export const START_PATH = '/start/';
export const FREE_SHIPPING = 39;
export const ON_START = /^\/start(?:\/(?:tiktok|pinterest|google|email))?\/?(?:index\.html)?$/.test(location.pathname);

const num = s => Number(String(s || '').replace(/[^0-9.]/g, '')) || 0;
const usd = n => `$${n.toFixed(2)}`;

export const startHtml = ({ kitArt, kit }) => `
  <section class="kit start-hero" data-kit>
    <div class="kit-copy">
      <h1>No gym membership needed.</h1>
      <p>The Home Gym Starter Kit: a push-up board, 11-piece resistance bands and an ab wheel set. Train your whole body in the space of a yoga mat.</p>
      <p class="kit-price" data-kit-price></p>
      <button type="button" class="btn" data-kit-add>Add the kit to cart</button>
      <p class="form-msg" data-kit-msg role="status"></p>
      <p class="start-note">Free US shipping · Delivered in about 7 days · 30-day returns</p>
    </div>
    <div class="kit-art">${kitArt}</div>
  </section>
  <section class="block">
    <h2 class="start-h">What you get</h2>
    <ul class="start-items">${kit.map(k => `
      <li><a href="/product/${k.slug}/"><img data-item="${k.slug}" alt="${k.name}" width="900" height="1125" loading="lazy"></a>
        <div><h3>${k.name}</h3><p>${k.start}</p><p class="price" data-item-price="${k.slug}"></p></div></li>`).join('')}
    </ul>
  </section>
  <section class="block start-one">
    <h2 class="start-h">Rather start with one?</h2>
    <div class="grid" data-start-one></div>
  </section>
  <section class="block start-mail">
    <h2 class="start-h">Not today? Keep 10% off.</h2>
    <p class="muted">Get code FUEL for your first order, plus new drops and deals by email.</p>
    <form class="signup-form" data-start-form novalidate>
      <input type="email" name="email" placeholder="you@email.com" autocomplete="email" required aria-label="Email">
      <button class="btn" type="submit">Get my 10% off</button>
    </form>
    <p data-start-msg role="status"></p>
    <p class="small muted">By signing up you agree to receive marketing emails from PRIME FUEL. Unsubscribe anytime.</p>
  </section>
  <section class="block start-faq">
    <h2 class="start-h">Before you order</h2>
    <details><summary>How does the 15% off work?</summary><p>It comes off automatically in your cart when you buy any 3 home-gym items. No code needed.</p></details>
    <details><summary>How long is delivery?</summary><p>In the United States, about 7 days: orders of $39 or more ship free and smaller orders ship for $4.99. To the UK and Europe, an estimated 10-15 business days for a flat $9.99.</p></details>
    <details><summary>Can I return it?</summary><p>Yes, within 30 days of delivery if it is new and unused. We pay return shipping when an item is defective or wrong; otherwise the customer does. <a href="${POLICY_PATH}">Read the full policy</a></p></details>
    <details><summary>How heavy are the bands?</summary><p>5, 10, 15, 20 and 45 lb. Combine them for more resistance.</p></details>
    <details><summary>Does the board come with a bag?</summary><p>The kit uses the board without the bag. A version with a bag is available on the <a href="/product/${kit[0].slug}/">board's page</a>.</p></details>
  </section>
  <div class="start-sticky" data-start-sticky><span data-sticky-kit></span><button type="button" class="btn" data-sticky-add>Get the kit</button></div>`;

/** What the cart should offer next. `products` = catalog, `rule` = slugs that count for the automatic 15%, `kit` = kit slugs. */
export function cartOffer(cart, products, rule, kit) {
  const byId = new Map(products.map(p => [p.id, p])), bySlug = new Map(products.map(p => [p.slug, p]));
  const inCart = new Set(cart.lines.map(l => byId.get(l.productId)?.slug).filter(Boolean));
  const gym = cart.lines.reduce((n, l) => n + (rule.has(byId.get(l.productId)?.slug) ? Number(l.quantity) : 0), 0);
  const spent = Math.max(0, num(cart.subtotal) - num(cart.discount));
  const missing = Math.max(0, FREE_SHIPPING - spent);
  const need = KIT_ON && gym ? Math.max(0, 3 - gym) : 0;
  const pool = [...kit, ...[...rule].filter(s => !kit.includes(s))].map(s => bySlug.get(s)).filter(p => p?.inStock && !inCart.has(p.slug));
  const items = KIT_ON && (need || missing) ? pool.slice(0, 2) : [];
  return { gym, missing, need, items, pct: Math.min(100, Math.round(spent / FREE_SHIPPING * 100)) };
}

export function offerHtml(o, esc, leads) {
  const add = need => (need === 1 ? '1 more home-gym item' : `${need} more home-gym items`);
  return `<div class="offer">
    <p class="offer-ship">${o.missing ? `<b>${usd(o.missing)}</b> away from free US shipping` : '<b>Free US shipping</b> unlocked'}</p>
    <div class="offer-bar" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${o.pct}"><i style="width:${o.pct}%"></i></div>
    ${o.need ? `<p class="offer-kit">Add ${add(o.need)} and <b>15% comes off all of them</b>.</p>` : KIT_ON && o.gym >= 3 ? '<p class="offer-kit">Your 15% home-gym discount is on.</p>' : ''}
    ${o.items.length ? `<ul>${o.items.map(p => `<li><img src="${esc(leads[p.slug] || p.image)}" alt="" loading="lazy"><span>${esc(p.name)}<b>${esc(p.price)}</b></span><button type="button" class="btn btn-ghost" data-offer="${esc(p.slug)}" aria-label="Add ${esc(p.name)}">Add</button></li>`).join('')}</ul>` : ''}
  </div>`;
}

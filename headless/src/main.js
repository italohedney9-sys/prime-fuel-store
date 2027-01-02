import './style.css';
import { scenes, sceneFor, startFilm, fillPrices, LEADS, isStill, kitArt, drift, rush, playIntro, priceText, SLUGS } from './film.js';
import { openingHtml, startOpening } from './opening.js';
import { KIT_ON, GYM_ON } from './flags.js';
import { watchFit } from './fit.js';
import { startTracking, rememberCheckout, purchaseReturn } from './track.js';
import { ON_START, START_PATH, startHtml, cartOffer, offerHtml } from './funnel.js';
import { POLICY_HTML, POLICY_META, POLICY_PATH, POLICY_TITLE, RETURNS_SHORT } from './policy.js';
import {
  searchProducts, fetchCategories, fetchProductBySlug, resolveVariant,
  fetchCart, addToCart, updateQuantity, removeLine, applyCoupon, checkoutUrl, refreshCatalog, submitSignup, fetchReviews
} from './wix.js';

const app = document.querySelector('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const BASE_URL = new URL(import.meta.env.BASE_URL, window.location.origin).href;

// Main navigation: category slugs that exist in the Wix store.
const NAV = [
  { label: 'Shop All', slug: '' },
  { label: 'Men', slug: 'men' },
  { label: 'Women', slug: 'women' },
  { label: 'Equipment', slug: 'accessories' },
  ...(GYM_ON ? [{ label: 'Footwear', slug: 'footwear' }] : []) // empty while the shoes have no supplier
];

let cart = { lines: [], count: 0 };

// New Year campaign (coupon NEWYEAR15 in Wix: 15% off, one per customer, Dec 26 2026 – Jan 31 2027, US Eastern).
const PROMO = { code: 'NEWYEAR15', start: Date.parse('2026-12-26T05:00:00Z'), end: Date.parse('2027-02-01T05:00:00Z') };
const promoLive = () => Date.now() >= PROMO.start && Date.now() < PROMO.end;
const promoSoon = () => Date.now() < PROMO.start;
const NEW_YEAR = {
  gym: !GYM_ON ? ['rubber-coated-weight-plates-for-home-and-gym-use', 'household-abdominal-wheel-fitness-board', 'automatic-rebound-abdominal-wheel', 'compact-pilates-sliding-board', '13-piece-yoga-pilates-set', 'grip-strengthener-spring-grip-finger-exerciser', 'boxing-target-machine', 'ascent-clear-whey-protein-isolate-orange-mango'] : ['everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym', 'soozier-wall-mount-pull-up-bar-upper-body-training-workout-home-gym', '9-in-1-push-up-rack-board-system-fitness-workout-train-gym-exercise', 'foldable-9-in-1-push-up-board-for-home-gym', '11-fitness-workout-bands-sports-gym', 'multifunctional-abdominal-wheel-pull-strap-gym-fitness-training-set', 'gym-fitness-adjustable-count-hand-grip-set', 'luvas-treino-peso', 'garrafa-aço-térmica']
};


// Products featured in our TikTok videos (newest first). Linked from the TikTok bio: primefuelstore.net/picks
// While most of them are hidden (no supplier), the page shows store picks instead and does not claim they are from the videos.
const TIKTOK_PICKS = !GYM_ON ? ['fit-flow-set', 'slim-fit-sports-jacket', 'peach-fit-yoga-pants', 'slim-fit-dry-fit-jacket-for-men-one-piece', 'ascent-clear-whey-protein-isolate-orange-mango', 'flow-fit-sleeveless-jumpsuit', 'slim-fit-dry-fit-running-tank-top-for-men-one-piece', 'lift-fit-bra'] : [
  'soozier-wall-mount-pull-up-bar-upper-body-training-workout-home-gym',
  '4081447-iron-ic-casual-outdoor-gym-yoga-running-mens-athletic-pants',
  'slim-fit-dry-fit-jacket-for-men-one-piece',
  'everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym',
  '2021-sports-set-women-gradient-fitness-yoga-tracksuit-gym-jogging',
  '11-fitness-workout-bands-sports-gym',
  'womens-striped-lines-sports-brown-leggings',
  'foldable-9-in-1-push-up-board-for-home-gym'
];

// Photo shown on each category tile of the home page (falls back to the first product of the category).
const CAT_PICS = { men: 'slim-fit-dry-fit-running-tank-top-for-men-one-piece', women: 'lift-fit-bra', accessories: 'everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym' };

// ---------------------------------------------------------------- layout
function shell() {
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="announce" role="note">${promoLive() ? `
      <a href="#/new-year">New Year Sale: 15% off with code <b>${PROMO.code}</b></a><span class="dot">•</span>
      <span>Free US shipping over $39</span>` : `
      <span>Free US shipping over $39</span><span class="dot">•</span>
      <span>10% off your first order: code <b>FUEL</b></span><span class="dot hide-sm">•</span>
      ${promoSoon() ? '<a class="hide-sm" href="#/new-year">New Year Sale starts Dec 26 →</a>' : '<span class="hide-sm">Secure checkout</span>'}`}
    </div>
    <header class="header">
      <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false" data-menu>
        <span></span><span></span><span></span>
      </button>
      <a class="logo" href="#/" aria-label="PRIME FUEL home"><span class="logo-mark" aria-hidden="true"></span>PRIME FUEL</a>
      <nav class="nav" aria-label="Main">
        ${NAV.map(n => `<a href="#/shop${n.slug ? '/' + n.slug : ''}">${n.label}</a>`).join('')}
        ${promoLive() || promoSoon() ? '<a class="nav-promo" href="#/new-year">New Year</a>' : ''}
      </nav>
      <a class="icon-btn cart-btn" href="#/cart" aria-label="Cart">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0"/></svg>
        <span class="cart-count" data-count hidden>0</span>
      </a>
    </header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="footer">
      <div class="footer-brand"><span class="logo-mark" aria-hidden="true"></span>PRIME FUEL <small>BUILT FOR MORE</small></div>
      <div class="footer-cols">
        <div><h4>Shop</h4>${NAV.map(n => `<a href="#/shop${n.slug ? '/' + n.slug : ''}">${n.label}</a>`).join('')}</div>
        <div><h4>Help</h4><a href="${POLICY_PATH}">Shipping &amp; Returns</a><a href="https://checkout.primefuelstore.net/contact">Contact</a><a href="https://checkout.primefuelstore.net/about-us">About us</a></div>
        <div><h4>Checkout</h4><p>Payments are processed on our secure Wix checkout. Shipping and taxes are calculated there.</p></div>
      </div>
      <p class="copy">© ${new Date().getFullYear()} PRIME FUEL</p>
    </footer>`);
  document.querySelector('[data-menu]').addEventListener('click', e => {
    const open = document.body.classList.toggle('menu-open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
}

function setCount(n) {
  const el = document.querySelector('[data-count]');
  el.textContent = n;
  el.hidden = !n;
}

// Every product has its own page, /product/<slug>/ (written by scripts/pages.mjs). The old #/product/<slug> links still work.
// (A preview build, served from another folder, has no product pages of its own and uses the # links.)
const productPath = slug => import.meta.env.BASE_URL === '/' ? `/product/${encodeURIComponent(slug)}/` : `#/product/${encodeURIComponent(slug)}`;
const PAGE_SLUG = (() => { const m = location.pathname.match(/^\/product\/([^/]+)\/?(?:index\.html)?$/); try { return m ? decodeURIComponent(m[1]) : ''; } catch { return ''; } })();
const ON_POLICY = /^\/shipping-returns\/?(?:index\.html)?$/.test(location.pathname);

function setCanonical(path) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.append(el); }
  el.href = `https://www.primefuelstore.net${path}`;
}

function setMeta(title, description) {
  document.title = title ? `${title} | PRIME FUEL` : 'PRIME FUEL | Performance gear built for more';
  document.querySelector('meta[name="description"]').setAttribute('content',
    description || 'Performance training apparel and gym gear for men and women. Free US shipping over $39.');
}

function toast(msg, ok = true, ms = 3200) {
  const t = document.createElement('div');
  t.className = `toast ${ok ? '' : 'error'}`;
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

const skeleton = n => Array.from({ length: n }, () => '<div class="card skeleton"><div class="card-img"></div><div class="sk-line"></div><div class="sk-line short"></div></div>').join('');

function card(p) {
  return `<a class="card" href="${productPath(p.slug)}">
    <div class="card-img">${p.image ? `<img src="${esc(LEADS[p.slug] || p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async">` : '<span class="no-img">PRIME FUEL</span>'}
      ${!p.inStock ? '<span class="badge out">Sold out</span>' : p.compareAt ? '<span class="badge">Sale</span>' : ''}</div>
    <h3>${esc(p.name)}</h3>
    <p class="price">${p.priceFrom ? 'From ' : ''}${esc(p.price)}${p.compareAt ? ` <s>${esc(p.compareAt)}</s>` : ''}</p>
  </a>`;
}

function errorBlock(msg) {
  return `<div class="empty"><p>${esc(msg)}</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
}

// ---------------------------------------------------------------- pages
async function home() {
  setMeta('', '');
  playIntro();
  app.innerHTML = `
    ${openingHtml(isStill())}
    ${scenes.hero(productPath)}
    <div class="marquee" aria-hidden="true"><div class="marquee-track">${'<span>BUILT FOR MORE</span><span>TRAIN HARDER</span><span>FREE US SHIPPING OVER $39</span><span>CODE FUEL · 10% OFF</span>'.repeat(4)}</div></div>
    ${GYM_ON ? scenes.board(productPath) + scenes.bell(productPath) : ''}
    ${scenes.pants(productPath)}
    ${scenes.whey(productPath)}
    ${kitHtml()}
    ${promoLive() || promoSoon() ? `<a class="ny-strip reveal" href="#/new-year">${rush}<span class="eyebrow">${promoLive() ? 'Now on · ends Jan 31' : 'Starts Dec 26'}</span><strong>New Year. New Standard.</strong><span>${promoLive() ? `15% off with code ${PROMO.code}` : 'Build your home gym for 2027'} →</span></a>` : ''}
    <section class="block" id="essentials">
      <div class="block-head reveal"><h2>The Essentials</h2><a href="#/shop/the-essentials">View all</a></div>
      <div class="grid rail" data-essentials>${skeleton(4)}</div>
    </section>
    <section class="block">
      <div class="block-head reveal"><h2>Shop by category</h2></div>
      <div class="cat-tiles" data-cats>${NAV.slice(1).map(n => `<a class="cat-tile reveal" href="#/shop/${n.slug}"><span>${n.label}</span></a>`).join('')}</div>
    </section>
    <ul class="trust reveal">
      <li><b>Free shipping</b> on US orders of $39+</li>
      <li><b>10% off</b> your first order: code FUEL</li>
      <li><b>Delivery in ~7 days</b> · <b>${RETURNS_SHORT}</b></li>
    </ul>
    <section class="block">
      <div class="block-head reveal"><h2>All products</h2><a href="#/shop">Shop all</a></div>
      <div class="grid" data-all>${skeleton(8)}</div>
    </section>`;
  startFilm(app, productPath);
  startOpening(app, { slugs: SLUGS, price: priceText, path: productPath });
  observeReveals();
  watchFit(app);
  try {
    const cats = await fetchCategories();
    const ess = cats.find(c => c.slug === 'the-essentials');
    const [a, b] = await Promise.all([
      ess ? searchProducts({ categoryId: ess.id, limit: 8 }) : Promise.resolve({ products: [] }),
      searchProducts({ limit: 12 })
    ]);
    const essEl = app.querySelector('[data-essentials]');
    if (essEl) essEl.innerHTML = a.products.length ? a.products.map(card).join('') : '';
    if (!a.products.length) essEl?.closest('.block')?.remove();
    const everything = (await searchProducts({ limit: 200 })).products;
    fillPrices(app, everything);
    // Category tiles use a real product photo from each category.
    NAV.slice(1).forEach(n => {
      const cat = cats.find(c => c.slug === n.slug), tile = app.querySelector(`[data-cats] [href="#/shop/${n.slug}"]`);
      const pic = CAT_PICS[n.slug] ? everything.find(p => p.slug === CAT_PICS[n.slug] && p.hero) : null;
      const p = pic || (cat && everything.find(x => x.cats?.includes(cat.id) && x.hero));
      if (p && tile) { tile.classList.add('has-img'); tile.insertAdjacentHTML('afterbegin', `<img src="${esc((LEADS[p.slug] || p.hero).replace('w_1200,h_1200', 'w_700,h_800'))}" alt="" loading="lazy">`); }
    });
    const allEl = app.querySelector('[data-all]');
    if (allEl) allEl.innerHTML = b.products.map(card).join('') || '<p class="muted">New products coming soon.</p>';
    observeReveals();
  } catch (e) {
    console.error(e);
    const el = app.querySelector('[data-all]');
    if (el) el.outerHTML = errorBlock('We could not load the products right now.');
  }
}

let revealObs = null;
function observeReveals() {
  if (!('IntersectionObserver' in window) || isStill()) {
    document.querySelectorAll('.reveal, .grid .card').forEach(el => el.classList.add('in'));
    return;
  }
  revealObs ??= new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal:not(.in), .grid .card:not(.in)').forEach((el, k) => {
    if (el.classList.contains('card')) el.style.setProperty('--d', `${(k % 4) * 70}ms`);
    revealObs.observe(el);
  });
}

async function shop(slug) {
  app.innerHTML = `<section class="block page-top">
      <h1 class="page-title" data-title>${slug ? '' : 'Shop all'}</h1>
      <div class="chips scroll" data-chips></div>
      <div class="grid" data-grid>${skeleton(8)}</div>
      <div class="more"><button class="btn btn-ghost" data-more hidden>Load more</button></div>
    </section>`;
  try {
    const cats = await fetchCategories();
    const cat = slug ? cats.find(c => c.slug === slug) : null;
    if (slug && !cat) { notFound('That category does not exist.'); return; }
    const title = slug === 'accessories' ? 'Equipment' : cat ? cat.name : 'Shop all';
    setMeta(title, cat?.description || `Shop ${title.toLowerCase()} at PRIME FUEL. Free US shipping over $39.`);
    app.querySelector('[data-title]').textContent = title;
    const top = ['men', 'women', 'accessories', 'footwear', 'clothing', 'the-essentials', 'complete-the-kit'];
    const chips = [{ name: 'All', slug: '' }, ...cats.filter(c => top.includes(c.slug)).sort((a, b) => top.indexOf(a.slug) - top.indexOf(b.slug))];
    app.querySelector('[data-chips]').innerHTML = chips.map(c =>
      `<a class="chip ${c.slug === (slug || '') ? 'active' : ''}" href="#/shop${c.slug ? '/' + c.slug : ''}">${esc(c.name === 'Accessories' ? 'Equipment' : c.name)}</a>`).join('');
    const grid = app.querySelector('[data-grid]');
    const more = app.querySelector('[data-more]');
    let page = await searchProducts({ categoryId: cat?.id, limit: 24 });
    if (slug === 'accessories') { // the home-gym gear leads this page, even when it sits in another Wix category
      const by = new Map((await searchProducts({ limit: 500 })).products.map(p => [p.slug, p]));
      const gym = NEW_YEAR.gym.map(s => by.get(s)).filter(Boolean);
      page = { ...page, products: [...gym, ...page.products.filter(p => !gym.some(g => g.id === p.id))] };
    }
    grid.innerHTML = page.products.map(card).join('') || '<p class="muted">No products here yet.</p>';
    observeReveals();
    const syncMore = () => { more.hidden = !page.nextCursor; };
    syncMore();
    more.onclick = async () => {
      more.disabled = true;
      try {
        page = await searchProducts({ cursor: page.nextCursor, limit: 24 });
        grid.insertAdjacentHTML('beforeend', page.products.map(card).join(''));
        observeReveals();
        syncMore();
      } catch { toast('Could not load more products.', false); }
      more.disabled = false;
    };
  } catch (e) {
    console.error(e);
    app.querySelector('[data-grid]').outerHTML = errorBlock('We could not load the products right now.');
  }
}


// A supplier option whose choices read "Color / Size" is shown as two pickers that resolve to the one choice.
function splitOption(o) {
  if (o.choices.length < 4 || !o.choices.every(c => c.label.split(' / ').length === 2)) return null;
  const a = [...new Set(o.choices.map(c => c.label.split(' / ')[0]))];
  const b = [...new Set(o.choices.map(c => c.label.split(' / ')[1]))];
  return a.length > 1 && b.length > 1 ? { a, b } : null;
}

function optionHtml(o) {
  const split = splitOption(o);
  if (split) {
    return ['a', 'b'].map((part, k) => `
      <fieldset class="opt">
        <legend>${k ? 'Size' : 'Color'}: <span data-part-sel="${o.id}-${part}">Select</span></legend>
        <div class="opt-choices">${split[part].map(v => `<button type="button" class="opt-btn" data-part="${part}" data-optsplit="${o.id}" data-val="${esc(v)}">${esc(v)}</button>`).join('')}</div>
      </fieldset>`).join('');
  }
  return `
    <fieldset class="opt">
      <legend>${esc(o.label)}${o.choices.length > 1 ? ': <span data-sel="' + o.id + '">Select</span>' : ''}</legend>
      <div class="opt-choices">${o.choices.map(c => `<button type="button" class="opt-btn" data-opt="${o.id}" data-choice="${c.id}" ${c.inStock ? '' : 'disabled'}>${esc(c.label)}</button>`).join('')}</div>
    </fieldset>`;
}

async function product(slug) {
  const prebuilt = app.dataset.static === slug;
  if (!prebuilt) app.innerHTML = `<section class="pdp page-top"><div class="pdp-gallery skeleton"><div class="card-img"></div></div><div class="pdp-info"><div class="sk-line"></div><div class="sk-line short"></div></div></section>`;
  let p;
  try { p = await fetchProductBySlug(slug); }
  catch (e) { if (e.status === 404) { notFound('This product is no longer available.'); return; } console.error(e); if (prebuilt) toast('We could not load the buying options. Please refresh the page.', false); else app.innerHTML = errorBlock('We could not load this product.'); return; }
  delete app.dataset.static;
  setMeta(p.name, (p.description || `${p.name} at PRIME FUEL.`).slice(0, 155));

  if (LEADS[slug]) p.gallery = [LEADS[slug], ...p.gallery];
  const selected = {};
  p.options.forEach(o => { if (o.choices.length === 1) selected[o.id] = o.choices[0].id; });
  let qty = 1;

  app.innerHTML = `
    <nav class="crumbs page-top"><a href="#/shop">Shop</a> / <span>${esc(p.name)}</span></nav>
    <section class="pdp">
      <div class="pdp-gallery">
        <div class="pdp-main"><img data-main src="${esc(p.gallery[0] || '')}" alt="${esc(p.name)}"></div>
        ${p.gallery.length > 1 ? `<div class="thumbs">${p.gallery.map((g, i) => `<button class="thumb ${i ? '' : 'active'}" data-thumb="${esc(g)}" aria-label="Image ${i + 1}"><img src="${esc(g.replace(/w_1000,h_1250/, 'w_160,h_200'))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      </div>
      <div class="pdp-info">
        <h1>${esc(p.name)}</h1>
        <button type="button" class="pdp-stars" data-stars hidden></button>
        <p class="pdp-price" data-price>${p.priceFrom ? 'From ' : ''}${esc(p.price)}${p.compareAt ? ` <s>${esc(p.compareAt)}</s>` : ''}</p>
        <p class="ship-note">Free US shipping over $39 · 10% off your first order with code <b>FUEL</b></p>
        ${p.options.map(optionHtml).join('')}
        <div class="qty-row">
          <div class="qty"><button type="button" data-qty="-1" aria-label="Decrease">−</button><span data-qtyval>1</span><button type="button" data-qty="1" aria-label="Increase">+</button></div>
          <button class="btn btn-wide" data-add ${p.inStock ? '' : 'disabled'}>${p.inStock ? 'Add to cart' : 'Sold out'}</button>
        </div>
        <p class="form-msg" data-msg role="alert"></p>
        ${p.description ? `<div class="desc"><h2>Details</h2><p>${esc(p.description).replace(/\n/g, '<br>')}</p></div>` : ''}
        <ul class="pdp-trust">
          <li><b>US delivery in about 7 days</b>. Free US shipping over $39. <a href="${POLICY_PATH}">UK &amp; Europe delivery</a></li>
          <li><b>${RETURNS_SHORT}</b>. <a href="${POLICY_PATH}">See how it works</a></li>
          <li><b>Secure checkout</b>. Card payments processed by Wix</li>
          <li>Questions? <a href="https://checkout.primefuelstore.net/contact">Contact us</a></li>
        </ul>
      </div>
    </section>
    <div class="sticky-buy"><span data-sticky-price>${esc(p.price)}</span><button class="btn" data-add2 ${p.inStock ? '' : 'disabled'}>${p.inStock ? 'Add to cart' : 'Sold out'}</button></div>
    ${sceneFor(slug) ? `<div class="pdp-scene">${scenes[sceneFor(slug)](productPath, false)}</div>` : ''}
    <section class="block reviews" id="reviews" data-reviews><div class="block-head"><h2>Customer reviews</h2></div><p class="rv-empty">Loading reviews…</p></section>
    ${KIT_RULE_SLUGS.has(slug) ? kitHtml() : ''}
    <section class="block"><div class="block-head"><h2>You may also like</h2></div><div class="grid" data-related>${skeleton(4)}</div></section>`;

  loadReviews(p.id);
  startFilm(app, productPath);
  const mainImg = app.querySelector('[data-main]');
  app.querySelectorAll('[data-thumb]').forEach(b => b.addEventListener('click', () => {
    mainImg.src = b.dataset.thumb;
    app.querySelectorAll('[data-thumb]').forEach(x => x.classList.toggle('active', x === b));
  }));

  const msg = app.querySelector('[data-msg]');
  const refresh = () => {
    const v = resolveVariant(p, selected);
    if (v) {
      app.querySelector('[data-price]').innerHTML = `${esc(v.price)}${v.compareAt ? ` <s>${esc(v.compareAt)}</s>` : ''}`;
      app.querySelector('[data-sticky-price]').textContent = v.price;
      if (v.image) mainImg.src = v.image;
    }
    p.options.forEach(o => {
      const s = app.querySelector(`[data-sel="${o.id}"]`);
      if (s) s.textContent = o.choices.find(c => c.id === selected[o.id])?.label || 'Select';
    });
  };
  app.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
    selected[b.dataset.opt] = b.dataset.choice;
    app.querySelectorAll(`[data-opt="${b.dataset.opt}"]`).forEach(x => x.classList.toggle('active', x === b));
    msg.textContent = '';
    refresh();
  }));
  const parts = {};
  app.querySelectorAll('[data-optsplit]').forEach(b => b.addEventListener('click', () => {
    const o = p.options.find(x => x.id === b.dataset.optsplit);
    const key = `${o.id}-${b.dataset.part}`;
    parts[key] = b.dataset.val;
    app.querySelectorAll(`[data-optsplit="${o.id}"][data-part="${b.dataset.part}"]`).forEach(x => x.classList.toggle('active', x === b));
    app.querySelector(`[data-part-sel="${key}"]`).textContent = b.dataset.val;
    const a = parts[`${o.id}-a`], s = parts[`${o.id}-b`];
    // grey out sizes that don't exist for the chosen color (and vice versa)
    app.querySelectorAll(`[data-optsplit="${o.id}"]`).forEach(x => {
      const other = x.dataset.part === 'a' ? s : a;
      if (!other) { x.disabled = false; return; }
      const label = x.dataset.part === 'a' ? `${x.dataset.val} / ${other}` : `${other} / ${x.dataset.val}`;
      const c = o.choices.find(ch => ch.label === label);
      x.disabled = !c || !c.inStock;
    });
    const match = a && s ? o.choices.find(ch => ch.label === `${a} / ${s}`) : null;
    if (match) selected[o.id] = match.id; else delete selected[o.id];
    msg.textContent = '';
    refresh();
  }));
  app.querySelectorAll('[data-qty]').forEach(b => b.addEventListener('click', () => {
    qty = Math.max(1, Math.min(10, qty + Number(b.dataset.qty)));
    app.querySelector('[data-qtyval]').textContent = qty;
  }));
  p.options.forEach(o => { if (selected[o.id]) app.querySelector(`[data-choice="${selected[o.id]}"]`)?.classList.add('active'); });
  refresh();

  const add = async btn => {
    const missing = p.options.find(o => !selected[o.id]);
    if (missing) { msg.textContent = splitOption(missing) ? 'Please choose a color and size.' : `Please choose a ${missing.label.toLowerCase()}.`; app.querySelector('.opt')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const v = resolveVariant(p, selected);
    if (p.options.length && !v) { msg.textContent = 'That combination is not available.'; return; }
    if (v && !v.inStock) { msg.textContent = 'That option is sold out.'; return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Adding…';
    try {
      cart = await addToCart(p, v, qty, selected);
      setCount(cart.count);
      toast('Added to cart');
      btn.textContent = 'Added ✓';
      setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 1500);
      showMiniCart(p);
    } catch (e) {
      msg.textContent = e.message;
      btn.textContent = label; btn.disabled = false;
    }
  };
  app.querySelector('[data-add]').addEventListener('click', e => add(e.currentTarget));
  app.querySelector('[data-add2]').addEventListener('click', e => add(e.currentTarget));

  try {
    const catId = p.categoryIds[0];
    const r = await searchProducts({ categoryId: catId || null, limit: 9 });
    const items = r.products.filter(x => x.id !== p.id).slice(0, 8);
    const el = app.querySelector('[data-related]');
    if (el) el.innerHTML = items.map(card).join('');
    observeReveals();
    if (!items.length) el?.closest('.block')?.remove();
  } catch { app.querySelector('[data-related]')?.closest('.block')?.remove(); }
}

function showMiniCart(p) {
  document.querySelector('.mini')?.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="mini" role="dialog" aria-label="Added to cart">
      <p><b>Added to cart</b> · ${esc(p.name)}</p>
      <div class="mini-actions"><a class="btn" href="#/cart">View cart & checkout</a><button class="btn btn-ghost" data-close>Keep shopping</button></div>
    </div>`);
  const m = document.querySelector('.mini');
  m.querySelector('[data-close]').onclick = () => m.remove();
  m.querySelector('a').onclick = () => m.remove();
  setTimeout(() => m?.remove(), 7000);
}

async function cartPage() {
  setMeta('Cart', 'Your PRIME FUEL cart.');
  app.innerHTML = `<section class="block page-top cart"><h1 class="page-title">Your cart</h1><div data-cart><div class="sk-line"></div><div class="sk-line short"></div></div></section>`;
  const box = app.querySelector('[data-cart]');
  const render = () => {
    setCount(cart.count);
    if (!cart.lines.length) {
      box.innerHTML = `<div class="empty"><p>Your cart is empty.</p><a class="btn" href="#/shop">Start shopping</a></div>`;
      return;
    }
    box.innerHTML = `
      <ul class="lines">${cart.lines.map(l => `
        <li class="line">
          <div class="line-img">${l.image ? `<img src="${esc(l.image)}" alt="">` : ''}</div>
          <div class="line-body">
            <p class="line-name">${esc(l.name)}</p>
            ${l.options ? `<p class="muted small">${esc(l.options)}</p>` : ''}
            <p class="small">${esc(l.unit)}</p>
            <div class="line-actions">
              <div class="qty sm"><button data-dec="${l.id}" aria-label="Decrease">−</button><span>${l.quantity}</span><button data-inc="${l.id}" aria-label="Increase">+</button></div>
              <button class="link" data-rm="${l.id}">Remove</button>
            </div>
          </div>
          <p class="line-total">${esc(l.total)}</p>
        </li>`).join('')}</ul>
      <div data-offers></div>
      <form class="coupon" data-coupon>
        <label for="coupon">Discount code</label>
        <div class="coupon-row"><input id="coupon" name="code" placeholder="e.g. FUEL" autocomplete="off" value="${esc(cart.coupon)}"><button class="btn btn-ghost" type="submit">Apply</button></div>
      </form>
      <div class="summary">
        <p><span>Subtotal</span><span>${esc(cart.subtotal)}</span></p>
        ${cart.discount ? `<p class="disc"><span>Discount</span><span>−${esc(cart.discount)}</span></p>` : ''}
        ${cart.total ? `<p class="tot"><span>Estimated total</span><span>${esc(cart.total)}</span></p>` : ''}
        <p class="muted small">Shipping and taxes are calculated at checkout. Free US shipping on orders of $39+. UK &amp; Europe: flat $9.99. Some items ship to the US only.</p>
        <button class="btn btn-wide" data-checkout>Checkout securely</button>
        <p class="form-msg" data-msg role="alert"></p>
      </div>`;
    const msg = box.querySelector('[data-msg]');
    const run = async fn => { box.classList.add('busy'); try { cart = await fn(); render(); } catch (e) { msg.textContent = e.message; } box.classList.remove('busy'); };
    box.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { const l = cart.lines.find(x => x.id === b.dataset.inc); run(() => updateQuantity(l.id, l.quantity + 1)); });
    box.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const l = cart.lines.find(x => x.id === b.dataset.dec); run(() => l.quantity > 1 ? updateQuantity(l.id, l.quantity - 1) : removeLine(l.id)); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => run(() => removeLine(b.dataset.rm)));
    searchProducts({ limit: 500 }).then(({ products }) => {
      const slot = box.querySelector('[data-offers]');
      if (!slot) return;
      slot.innerHTML = offerHtml(cartOffer(cart, products, KIT_RULE_SLUGS, KIT.map(k => k.slug)), esc, LEADS);
      slot.querySelectorAll('[data-offer]').forEach(b => b.onclick = () => run(() => addCheapest(b.dataset.offer)));
    }).catch(() => {});
    box.querySelector('[data-coupon]').onsubmit = e => {
      e.preventDefault();
      const code = new FormData(e.currentTarget).get('code');
      if (!String(code).trim()) return;
      run(() => applyCoupon(String(code))).then(() => { if (!msg.textContent) toast('Code applied'); });
    };
    box.querySelector('[data-checkout]').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Opening secure checkout…';
      try { const to = await checkoutUrl(BASE_URL); rememberCheckout(cart); window.location.href = to; }
      catch (err) { msg.textContent = err.message; b.disabled = false; b.textContent = 'Checkout securely'; }
    };
  };
  try { cart = await fetchCart(); render(); }
  catch (e) { console.error(e); box.innerHTML = errorBlock('We could not load your cart.'); }
}

function notFound(text = 'Page not found.') {
  setMeta('Not found', '');
  app.innerHTML = `<section class="block page-top"><div class="empty"><p>${esc(text)}</p><a class="btn" href="#/shop">Back to shop</a></div></section>`;
}

async function newYear() {
  setMeta('New Year, New Standard', 'Start 2027 strong: home gym gear and training apparel. 15% off with code NEWYEAR15, Dec 26 – Jan 31. Free US shipping over $39.');
  const live = promoLive(), soon = promoSoon();
  const offer = live
    ? `<p class="ny-code">Use code <b>${PROMO.code}</b> at checkout for <b>15% off</b> your order. Ends January 31.</p>`
    : soon
      ? `<p class="ny-code">The New Year Sale starts <b>December 26</b>: 15% off with code <b>${PROMO.code}</b>. First order today? Code <b>FUEL</b> gives you 10% off now.</p>`
      : `<p class="ny-code">First order? Code <b>FUEL</b> gives you 10% off.</p>`;
  app.innerHTML = `
    <section class="ny-hero">
      <div class="grain" aria-hidden="true"></div>
      <p class="eyebrow reveal-line" style="--d:.1s">The 2027 reset</p>
      <h1 class="cine-title"><span class="reveal-line" style="--d:.25s">NEW YEAR.</span><span class="reveal-line" style="--d:.45s">NEW <em>STANDARD.</em></span></h1>
      <p class="lead reveal-line" style="--d:.65s">No gym membership, no excuses. Everything you need to train at home and look the part.</p>
      <div class="reveal-line" style="--d:.8s">${offer}</div>
      <button type="button" class="btn reveal-line" style="--d:.95s" data-ny-jump>Build your home gym</button>
    </section>
    ${kitHtml()}
    <section class="block" id="ny-gym"><div class="block-head reveal"><h2>Build your home gym</h2><a href="#/shop/accessories">All equipment</a></div><div class="grid" data-ny="gym">${skeleton(4)}</div></section>
    <section class="block"><div class="block-head reveal"><h2>Train in style</h2><a href="#/shop/the-essentials">The Essentials</a></div><div class="grid" data-ny="wear">${skeleton(4)}</div></section>
    <ul class="trust reveal">
      <li><b>Free shipping</b> on US orders of $39+</li>
      <li><b>${live ? '15% off' : '10% off'}</b> ${live ? `with code ${PROMO.code}` : 'your first order: code FUEL'}</li>
      <li><b>Secure checkout</b> powered by Wix</li>
    </ul>`;
  app.querySelector('[data-ny-jump]').addEventListener('click', () => document.getElementById('ny-gym').scrollIntoView({ behavior: 'smooth' }));
  observeReveals();
  try {
    const { products } = await searchProducts({ limit: 500 });
    const bySlug = new Map(products.map(p => [p.slug, p]));
    const pick = list => list.map(s => bySlug.get(s)).filter(Boolean);
    const cats = await fetchCategories();
    const ess = cats.find(c => c.slug === 'the-essentials');
    const wear = ess ? (await searchProducts({ categoryId: ess.id, limit: 8 })).products : [];
    const fill = (key, items) => { const el = app.querySelector(`[data-ny="${key}"]`); if (el) el.innerHTML = items.map(card).join('') || '<p class="muted">Coming soon.</p>'; };
    fill('gym', pick(NEW_YEAR.gym));
    fill('wear', wear.filter(p => !NEW_YEAR.gym.includes(p.slug)).slice(0, 8));
    observeReveals();
  } catch (e) {
    console.error(e);
    app.querySelector('[data-ny="gym"]').outerHTML = errorBlock('We could not load the products right now.');
  }
}

async function tiktokPicks() {
  setMeta(GYM_ON ? 'As seen on TikTok' : 'Our picks', (GYM_ON ? 'Every product from our TikTok videos in one place.' : 'Training gear we like right now, in one place.') + ' Free US shipping over $39 and 10% off your first order with code FUEL.');
  const live = promoLive();
  const code = live ? PROMO.code : 'FUEL';
  app.innerHTML = `
    <section class="picks-hero page-top">
      <p class="eyebrow">@primefuelshop</p>
      <h1>${GYM_ON ? 'As seen on TikTok' : 'Our picks'}</h1>
      <p class="lead">${GYM_ON ? 'Every product from our videos, in one place.' : 'Training gear we like right now.'} Tap one to see sizes, colors and price.</p>
      <div class="picks-code">
        <span>${live ? '15% off' : '10% off your first order'} · code <b>${code}</b></span>
        <button type="button" class="btn" data-copy="${code}">Copy code</button>
      </div>
      <p class="muted small">Free US shipping over $39 · US delivery in about 7 days · ${RETURNS_SHORT}</p>
    </section>
    <section class="block"><div class="grid" data-picks>${skeleton(6)}</div></section>`;
  app.querySelector('[data-copy]').addEventListener('click', e => {
    const b = e.currentTarget;
    try { navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✓'; } catch { b.textContent = b.dataset.copy; }
  });
  try {
    const { products } = await searchProducts({ limit: 500 });
    const bySlug = new Map(products.map(p => [p.slug, p]));
    const items = TIKTOK_PICKS.map(s => bySlug.get(s)).filter(Boolean);
    app.querySelector('[data-picks]').innerHTML = items.map(card).join('') || '<p class="muted">Coming soon.</p>';
    observeReveals();
  } catch (e) {
    console.error(e);
    app.querySelector('[data-picks]').outerHTML = errorBlock('We could not load the products right now.');
  }
}

// Landing page of the sales funnel: one offer, no menu. Linked from TikTok, Pinterest, Google and email.
const START_ONE = ['foldable-9-in-1-push-up-board-for-home-gym', '11-fitness-workout-bands-sports-gym', 'soozier-wall-mount-pull-up-bar-upper-body-training-workout-home-gym', 'everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym'];
async function start() {
  setMeta('Home Gym Starter Kit', 'Push-up board, 11-piece resistance bands and ab wheel set with 15% off applied automatically. Free US shipping.');
  app.innerHTML = startHtml({ kitArt, kit: KIT });
  const bar = app.querySelector('[data-start-sticky]'), main = app.querySelector('[data-kit-add]');
  bar.querySelector('[data-sticky-add]').addEventListener('click', () => { main.scrollIntoView({ block: 'center' }); main.click(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => bar.classList.toggle('show', !en.isIntersecting && en.boundingClientRect.top < 0)).observe(main);
  const form = app.querySelector('[data-start-form]'), note = app.querySelector('[data-start-msg]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = form.email.value.trim(), btn = form.querySelector('button');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { note.textContent = 'Please enter a valid email.'; return; }
    btn.disabled = true; note.textContent = '';
    try {
      await submitSignup(email);
      setSignupState({ done: Date.now() });
      form.hidden = true;
      note.innerHTML = 'Your code is <b class="signup-code">FUEL</b>. Enter it in your cart for 10% off your first order.';
    } catch (x) { console.error(x); btn.disabled = false; note.textContent = 'Something went wrong. Please try again.'; }
  });
  try {
    const by = new Map((await searchProducts({ limit: 500 })).products.map(p => [p.slug, p]));
    KIT.forEach(k => {
      const p = by.get(k.slug); if (!p) return;
      app.querySelector(`[data-item="${k.slug}"]`).src = LEADS[k.slug] || p.image;
      app.querySelector(`[data-item-price="${k.slug}"]`).textContent = p.price;
    });
    const total = kitPrice(KIT.map(k => priceNum(by.get(k.slug)?.price)));
    app.querySelector('[data-sticky-kit]').textContent = `$${total.toFixed(2)} · free shipping`;
    app.querySelector('[data-start-one]').innerHTML = START_ONE.map(s => by.get(s)).filter(Boolean).map(card).join('');
    observeReveals();
  } catch (e) { console.error(e); app.querySelector('.start-one')?.remove(); }
}

function shippingReturns() {
  setMeta(POLICY_TITLE, POLICY_META);
  app.innerHTML = POLICY_HTML;
}


// ---------------------------------------------------------------- email signup popup
// Shows once per visitor (after 10 s or half a page of scrolling), never on the cart. Dismiss = hidden for 7 days.
const SIGNUP_KEY = 'pf_signup_v1';
function signupState() { try { return JSON.parse(localStorage.getItem(SIGNUP_KEY) || 'null'); } catch { return null; } }
function setSignupState(v) { try { localStorage.setItem(SIGNUP_KEY, JSON.stringify(v)); } catch { /* private mode */ } }
function signupAllowed() {
  const st = signupState();
  if (st?.done) return false;
  if (st?.dismissed && Date.now() - st.dismissed < 7 * 864e5) return false;
  return !(KIT_ON && ON_START) && !location.hash.startsWith('#/cart') && !location.hash.startsWith('#/start') && !document.querySelector('.signup, .mini'); // never over the "Added to cart" box
}
function openSignup() {
  if (!signupAllowed()) return;
  const el = document.createElement('div');
  el.className = 'signup';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'signup-title');
  el.innerHTML = `
    <div class="signup-card">
      <button type="button" class="signup-x" aria-label="Close" data-close>×</button>
      <p class="eyebrow">BUILT FOR MORE</p>
      <h2 id="signup-title">Get 10% off your first order</h2>
      <p class="muted">Join the list for new drops and member-only deals.</p>
      <form class="signup-form" novalidate>
        <input type="email" name="email" placeholder="you@email.com" autocomplete="email" required aria-label="Email">
        <button class="btn" type="submit">Get my 10% off</button>
      </form>
      <p class="signup-err" role="alert" hidden></p>
      <p class="small muted">By signing up you agree to receive marketing emails from PRIME FUEL. Unsubscribe anytime.</p>
    </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));
  const close = () => { el.classList.remove('open'); setTimeout(() => el.remove(), 250); };
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('[data-close]')) {
      if (!signupState()?.done) setSignupState({ dismissed: Date.now() });
      close();
    }
  });
  const form = el.querySelector('form');
  const err = el.querySelector('.signup-err');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email.'; err.hidden = false; return; }
    const btn = form.querySelector('button');
    btn.disabled = true; btn.textContent = 'Sending…'; err.hidden = true;
    try {
      await submitSignup(email);
      setSignupState({ done: Date.now() });
      el.querySelector('.signup-card').innerHTML = `
        <button type="button" class="signup-x" aria-label="Close" data-close>×</button>
        <p class="eyebrow">You're in</p>
        <h2>Your code: <span class="signup-code">FUEL</span></h2>
        <p class="muted">10% off your first order. Enter it in your cart.</p>
        <button type="button" class="btn" data-copy>Copy code</button>
        <button type="button" class="btn btn-ghost" data-close>Keep shopping</button>`;
      el.querySelector('[data-copy]').addEventListener('click', ev => {
        try { navigator.clipboard.writeText('FUEL'); ev.currentTarget.textContent = 'Copied ✓'; } catch { /* ignore */ }
      });
    } catch (x) {
      console.error(x);
      btn.disabled = false; btn.textContent = 'Get my 10% off';
      err.textContent = 'Something went wrong. Please try again.'; err.hidden = false;
    }
  });
}
function scheduleSignup() {
  if (!signupAllowed()) return;
  const timer = document.body.classList.contains('on-home') ? 0 : setTimeout(openSignup, 10000);
  const onScroll = () => {
    const ess = document.getElementById('essentials'); // on the home page: only after the film
    if (ess ? ess.getBoundingClientRect().top < window.innerHeight * 0.4 : window.scrollY > document.body.scrollHeight * 0.5 - window.innerHeight) {
      clearTimeout(timer); window.removeEventListener('scroll', onScroll); openSignup();
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ---------------------------------------------------------------- Home Gym Starter Kit (Wix rule: 15% off 3+ home-gym items)
const KIT = [
  { slug: 'foldable-9-in-1-push-up-board-for-home-gym', name: '9-in-1 Push-Up Board', start: 'Color-coded hand positions for chest, shoulders, back and triceps. Folds flat.' },
  { slug: '11-fitness-workout-bands-sports-gym', name: '11-Piece Resistance Bands', start: 'Five bands, two handles, two ankle straps, a door anchor and a tote bag.' },
  { slug: 'multifunctional-abdominal-wheel-pull-strap-gym-fitness-training-set', name: 'Ab Wheel Set', start: 'Ab wheel, lifting handles, straight grip and latex rope. Comes apart to store.' }
];
const KIT_RULE_SLUGS = new Set([...KIT.map(k => k.slug), '9-in-1-push-up-rack-board-system-fitness-workout-train-gym-exercise', 'gym-fitness-adjustable-count-hand-grip-set', 'soozier-wall-mount-pull-up-bar-upper-body-training-workout-home-gym']);
const priceNum = s => Number(String(s || '').replace(/[^0-9.]/g, '')) || 0;

// Same rounding as Wix: 15% per item, discount cut to whole cents (so the page never shows less than the cart charges).
const kitPrice = prices => prices.reduce((n, p) => n + Math.round(p * 100) - Math.floor(Math.round(p * 100) * 0.15 + 1e-9), 0) / 100;

/** Adds one unit of the cheapest in-stock version of a product. */
async function addCheapest(slug) {
  const p = await fetchProductBySlug(slug);
  const v = [...p.variants].filter(x => x.inStock).sort((a, b) => priceNum(a.price) - priceNum(b.price))[0] || p.variants[0];
  return addToCart(p, v, 1, v?.choices || {});
}

function kitHtml() {
  if (!KIT_ON) return '';
  return `<section class="kit reveal" data-kit>
    <div class="kit-copy">
      <p class="eyebrow">Bundle &amp; save 15%</p>
      <h2>Home Gym Starter Kit</h2>
      <p>Push-up board, 11-piece resistance bands and ab wheel: a full-body routine that fits under the couch. <b>15% off is applied automatically</b> when you buy any 3 home-gym items. Free US shipping.</p>
      <ul class="kit-list">${KIT.map(k => `<li>${k.name}</li>`).join('')}</ul>
      <p class="kit-price" data-kit-price></p>
      <button type="button" class="btn" data-kit-add>Add the kit to cart</button>
      <p class="form-msg" data-kit-msg role="status"></p>
    </div>
    <div class="kit-art">${kitArt}</div>
    ${drift(-.28, 'k1')}${drift(.34, 'k2')}
  </section>`;
}

async function wireKit(root) {
  const el = root.querySelector('[data-kit]'); if (!el) return;
  el.querySelector('[data-kit-add]').addEventListener('click', async e => {
    const btn = e.currentTarget, msg = el.querySelector('[data-kit-msg]');
    btn.disabled = true; btn.textContent = 'Adding the kit…'; msg.textContent = '';
    try {
      for (const k of KIT) cart = await addCheapest(k.slug);
      setCount(cart.count);
      toast('Kit added: 15% off applies automatically');
      location.hash = '#/cart';
    } catch (err) {
      msg.textContent = err.message || 'Something went wrong. Try again.';
      btn.disabled = false; btn.textContent = 'Add the kit to cart';
    }
  });
  try {
    const { products } = await searchProducts({ limit: 500 });
    const by = new Map(products.map(p => [p.slug, p]));
    const items = KIT.map(k => by.get(k.slug)).filter(Boolean);
    const total = items.reduce((s, p) => s + priceNum(p.price), 0);
    if (total) el.querySelector('[data-kit-price]').innerHTML = `<s>$${total.toFixed(2)}</s> <b>$${kitPrice(items.map(p => priceNum(p.price))).toFixed(2)}</b> with the kit`;
  } catch { /* the kit button still works without the preview */ }
}
new MutationObserver(() => {
  const el = app.querySelector('[data-kit]:not([data-wired])');
  if (el) { el.dataset.wired = '1'; wireKit(app); }
}).observe(app, { childList: true, subtree: true });

// ---------------------------------------------------------------- router
function route() {
  // On a product page every other section lives on the home document.
  if ((PAGE_SLUG || ON_POLICY || ON_START) && location.hash.startsWith('#/')) { location.replace(`/${location.search}${location.hash}`); return; }
  if (/^#\/shipping-returns\b/.test(location.hash)) { location.replace(POLICY_PATH + location.search); return; }
  document.body.classList.remove('menu-open');
  document.querySelector('.mini')?.remove();
  const parts = PAGE_SLUG ? ['product', PAGE_SLUG] : ON_POLICY ? ['shipping-returns'] : ON_START ? ['start'] : (location.hash.replace(/^#\/?/, '').split('?')[0] || '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'start' && !KIT_ON) parts.length = 0; // channel links open the home page while the kit is off
  setCanonical(parts[0] === 'product' && parts[1] ? productPath(parts[1]) : ON_POLICY ? POLICY_PATH : parts[0] === 'start' ? START_PATH : '/');
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#/${parts.join('/')}`));
  window.scrollTo(0, 0);
  document.body.classList.toggle('on-home', !parts.length);
  document.body.classList.toggle('on-start', parts[0] === 'start');
  document.body.classList.remove('stage-light');
  if (!parts.length) return home();
  if (parts[0] === 'shop') return shop(parts[1] || '');
  if (parts[0] === 'product' && parts[1]) return product(parts[1]);
  if (parts[0] === 'cart') return cartPage();
  if (parts[0] === 'new-year') return newYear();
  if (parts[0] === 'picks' || parts[0] === 'tiktok') return tiktokPicks();
  if (parts[0] === 'start') return start();
  if (parts[0] === 'shipping-returns') return shippingReturns();
  return notFound();
}

shell();
window.addEventListener('hashchange', route);
window.addEventListener('pf:motion', route);
window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', window.scrollY > 40), { passive: true });
startTracking();
const PAID = purchaseReturn();
route();
if (PAID) toast('Thank you! Your order is confirmed. Check your email for the details.', true, 12000);
// Pages paint from the built-in catalog; then check Wix for price/product changes and quietly repaint the list pages.
refreshCatalog().then(changed => {
  const onList = !PAGE_SLUG && !ON_POLICY && !ON_START && (!location.hash.replace(/^#\/?/, '') || location.hash.startsWith('#/shop'));
  if (changed && onList && window.scrollY < 200) route();
}).catch(() => {});
fetchCart().then(c => { cart = c; setCount(c.count); }).catch(() => {});
if (!PAID) scheduleSignup();

// ---------------------------------------------------------------- reviews (real, verified buyers only — never seeded)
const starsHtml = n => `<span class="rv-stars" aria-label="${n.toFixed(1)} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i - 0.25 ? 'on' : n >= i - 0.75 ? 'half' : ''}">★</i>`).join('')}</span>`;
async function loadReviews(productId) {
  const box = app.querySelector('[data-reviews]');
  if (!box || !productId) return;
  let data;
  try { data = await fetchReviews(productId); } catch (e) { console.warn(e); data = { reviews: [], avg: 0, total: 0 }; }
  if (!box.isConnected) return;
  const head = `<div class="block-head"><h2>Customer reviews</h2></div>`;
  if (!data.reviews.length) {
    box.innerHTML = `${head}<p class="rv-empty">No reviews yet. Reviews here come only from customers who bought this item: we email a review link after delivery.</p>`;
    return;
  }
  const stars = app.querySelector('[data-stars]');
  if (stars) { stars.innerHTML = `${starsHtml(data.avg)} <span>${data.avg.toFixed(1)} (${data.total} review${data.total === 1 ? '' : 's'})</span>`; stars.hidden = false; stars.onclick = () => box.scrollIntoView({ behavior: 'smooth' }); }
  box.innerHTML = `${head}
    <p class="rv-sum">${starsHtml(data.avg)} <b>${data.avg.toFixed(1)} out of 5</b> · ${data.total} review${data.total === 1 ? '' : 's'}</p>
    <ul class="rv-list">${data.reviews.map(r => `<li>
      <p class="rv-top">${starsHtml(r.rating)} <b>${esc(r.name)}</b>${r.verified ? ' <span class="rv-ver">Verified buyer</span>' : ''}${r.date ? ` <time>${esc(new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</time>` : ''}</p>
      ${r.title ? `<p class="rv-title">${esc(r.title)}</p>` : ''}
      ${r.body ? `<p>${esc(r.body).replace(/\n/g, '<br>')}</p>` : ''}
    </li>`).join('')}</ul>`;
}

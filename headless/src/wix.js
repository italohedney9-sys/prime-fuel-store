// Wix Headless data layer for the PRIME FUEL storefront (REST, visitor token).
// The catalog, cart, coupons, shipping and checkout all stay in Wix (Catalog V3 + eCom Cart V2).
// Request shapes follow Wix's headless storefront templates (wix/skills: headless-templates/storefront).

import { API, img, money, summary, loadCatalog } from './catalog-core.js';
import seed from './seed.json';
export { img, money };
const CLIENT_ID = import.meta.env.VITE_WIX_CLIENT_ID;
export const WIX_STORES_APP_ID = '215238eb-22a5-4c36-9e7b-e7c08025e04e';
const TOKEN_KEY = 'pf_wix_tokens_v3';

const DETAIL_FIELDS = ['CURRENCY', 'MEDIA_ITEMS_INFO', 'MIN_PRICE_VARIANT', 'DISCOUNT_INFO', 'PLAIN_DESCRIPTION', 'VARIANT_OPTION_CHOICE_NAMES', 'DIRECT_CATEGORIES_INFO'];

// ---------------------------------------------------------------- tokens
// The visitor token IS the cart identity: mint anonymous once, then refresh (never re-mint per load).
let tokenPromise = null;

function readTokens() {
  try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); } catch { return null; }
}
function saveTokens(t) {
  try { localStorage.setItem(TOKEN_KEY, JSON.stringify(t)); } catch { /* private mode */ }
}

async function tokenRequest(body) {
  const res = await fetch(`${API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: CLIENT_ID, ...body })
  });
  if (!res.ok) throw new Error(`Token request failed (${res.status})`);
  const d = await res.json();
  const t = { access: d.access_token, refresh: d.refresh_token, exp: Date.now() + (d.expires_in || 14400) * 1000 - 60000 };
  saveTokens(t);
  return t;
}

async function getToken(force = false) {
  if (!CLIENT_ID) throw new Error('Store connection is not configured.');
  const t = readTokens();
  if (!force && t?.access && t.exp > Date.now()) return t.access;
  if (!tokenPromise) {
    tokenPromise = (async () => {
      if (t?.refresh) {
        try { return (await tokenRequest({ grantType: 'refresh_token', refreshToken: t.refresh })).access; } catch { /* fall through */ }
      }
      return (await tokenRequest({ grantType: 'anonymous' })).access;
    })().finally(() => { tokenPromise = null; });
  }
  return tokenPromise;
}

export class WixError extends Error {
  constructor(status, body) {
    super(body?.message || `Request failed (${status})`);
    this.status = status;
    this.code = body?.details?.applicationError?.code;
  }
}

async function wix(path, { method = 'POST', body, query } = {}, retried = false) {
  let url = API + path;
  if (query) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) (Array.isArray(v) ? v : [v]).forEach(x => qs.append(k, x));
    url += `?${qs}`;
  }
  const res = await fetch(url, {
    method,
    headers: { Authorization: await getToken(), 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {})
  });
  if (res.status === 401 && !retried) { await getToken(true); return wix(path, { method, body, query }, true); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new WixError(res.status, data);
  return data;
}

// ---------------------------------------------------------------- catalog
// The catalog is baked in at build time and kept fresh in the background, so the home and shop
// pages paint instantly. Product pages, cart and checkout always read live from Wix.
const CATALOG_KEY = 'pf_catalog_v1';
const MAX_AGE = 10 * 60 * 1000;
let catalog = (() => {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(CATALOG_KEY) || 'null'); } catch { /* private mode */ }
  return cached?.at > (seed?.at || 0) ? cached : seed;
})();
let refreshing = null;

/** Re-reads the catalog from Wix (at most once per 10 minutes unless forced). Resolves true if it changed. */
export function refreshCatalog(force = false) {
  if (!force && catalog?.products?.length && Date.now() - catalog.at < MAX_AGE) return Promise.resolve(false);
  refreshing ??= loadCatalog(wix).then(next => {
    const changed = JSON.stringify([next.products, next.categories]) !== JSON.stringify([catalog?.products, catalog?.categories]);
    catalog = next;
    try { localStorage.setItem(CATALOG_KEY, JSON.stringify(next)); } catch { /* quota */ }
    return changed;
  }).finally(() => { refreshing = null; });
  return refreshing;
}

async function ready() {
  if (!catalog?.products?.length) await refreshCatalog(true);
  return catalog;
}

/** One page of visible products, optionally in a category. */
export async function searchProducts({ categoryId = null, limit = 24, cursor = null } = {}) {
  const { products } = await ready();
  const list = categoryId ? products.filter(p => p.cats?.includes(categoryId)) : products;
  const from = Number(cursor) || 0;
  return { products: list.slice(from, from + limit), nextCursor: from + limit < list.length ? String(from + limit) : null };
}

/** Visible Stores categories (the "All Products" system category dropped). */
export async function fetchCategories() {
  return (await ready()).categories;
}

// Labels from the supplier import are cleaned up for buyers (the data in Wix is untouched).
const LABELS = { tamanho: 'Size', cor: 'Color', colour: 'Color', 'primary colour': 'Color', type: 'Type' };
const SIZE_PT = { P: 'S', G: 'L', GG: 'XL' };
const COLOR_PT = { preto: 'Black', cinza: 'Grey', azul: 'Blue', branco: 'White', prateado: 'Silver', verde: 'Green', vermelho: 'Red', rosa: 'Pink', 'azul marinho': 'Navy Blue', 'cinza escuro': 'Dark Grey' };

function optionLabel(name, choices) {
  const key = String(name || '').trim().toLowerCase();
  if (LABELS[key]) return LABELS[key];
  if (/^option\s*#/i.test(name)) return choices.some(c => / \/ /.test(c)) ? 'Color / Size' : 'Style';
  return name;
}
function choiceLabel(optionName, name) {
  const key = String(optionName || '').trim().toLowerCase();
  if (key === 'tamanho' && SIZE_PT[name]) return SIZE_PT[name];
  if (key === 'tamanho' && /^\d{2}$/.test(name)) return `EU ${name}`;
  if (key === 'cor') {
    const lower = name.toLowerCase();
    const base = Object.keys(COLOR_PT).sort((a, b) => b.length - a.length).find(k => lower.startsWith(k));
    if (base) return COLOR_PT[base] + name.slice(base.length).replace(/^\s+/, ' ').replace(/^ $/, '');
  }
  return name;
}

/** A full product for the product page, with options and variants. */
export async function fetchProductBySlug(slug) {
  const res = await wix(`/stores/v3/products/slug/${encodeURIComponent(slug)}`, { method: 'GET', query: { fields: DETAIL_FIELDS } });
  const p = res.product;
  const base = summary(p);
  const gallery = (p.media?.itemsInfo?.items || []).filter(m => m.image || m.mediaType === 'IMAGE').map(m => img(m, 900, 1125, 78));
  if (!gallery.length && base.image) gallery.push(img(p.media?.main, 900, 1125, 78));
  const options = (p.options || []).map(o => {
    const choices = (o.choicesSettings?.choices || []).filter(c => c.visible !== false);
    return {
      id: o.id,
      key: o.key || o.name,
      label: optionLabel(o.name, choices.map(c => c.name)),
      choices: choices.map(c => ({ id: c.choiceId, key: c.key || c.name, label: choiceLabel(o.name, c.name), inStock: c.inStock !== false }))
    };
  });
  const variants = (p.variantsInfo?.variants || []).filter(v => v.visible !== false).map(v => ({
    id: v.id,
    choices: Object.fromEntries((v.choices || []).map(c => [c.optionChoiceIds?.optionId, c.optionChoiceIds?.choiceId])),
    price: v.price?.actualPrice?.formattedAmount || money(v.price?.actualPrice?.amount, p.currency),
    compareAt: v.price?.compareAtPrice?.amount && Number(v.price.compareAtPrice.amount) > Number(v.price.actualPrice?.amount)
      ? v.price.compareAtPrice.formattedAmount || money(v.price.compareAtPrice.amount, p.currency) : '',
    inStock: v.inventoryStatus?.inStock !== false,
    image: v.media ? img(v.media, 1000, 1250) : ''
  }));
  return { ...base, description: htmlToText(p.plainDescription || ''), gallery, options, variants, categoryIds: (p.directCategoriesInfo?.categories || []).map(c => c.id) };
}

function htmlToText(html) {
  const doc = new DOMParser().parseFromString(String(html), 'text/html');
  doc.querySelectorAll('p, br, li, h1, h2, h3, h4').forEach(n => n.append('\n'));
  return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
}

/** The variant matching every selected option (optionId → choiceId), or null. */
export function resolveVariant(product, selected) {
  if (!product.options.length) return product.variants[0] || null;
  return product.variants.find(v => product.options.every(o => v.choices[o.id] === selected[o.id])) || null;
}

// ---------------------------------------------------------------- cart (eCom Cart V2)
const CART = '/ecom/v2/carts/current';
const CART_ERRORS = {
  ITEM_NOT_FOUND_IN_CATALOG: 'This item is no longer available.',
  INSUFFICIENT_INVENTORY: 'This item is now out of stock.',
  ERROR_COUPON_DOES_NOT_EXIST: "That code doesn't exist. Check it and try again.",
  ERROR_COUPON_IS_NOT_ACTIVE: 'That code is not active.',
  ERROR_COUPON_USAGE_EXCEEDED: 'That code has already been used.',
  ERROR_COUPON_LIMIT_PER_CUSTOMER_EXCEEDED: 'You have already used this code.',
  ERROR_COUPON_HAS_EXPIRED: 'That code has expired.'
};
function cartError(e) { return new Error(CART_ERRORS[e?.code] || e?.message || 'Something went wrong. Please try again.'); }

const imageCache = new Map();
const tr = x => (typeof x === 'string' ? x : x?.translated || x?.original || '');
const fmt = (m, cur) => { const v = m?.convertedAmount ?? m?.amount; return v == null || v === '' ? '' : money(v, cur || 'USD'); };
async function cartView(raw) {
  const cur = raw?.currency || raw?.conversionCurrency || 'USD';
  const lines = (raw?.lineItems || []).map(l => ({
    id: l.id,
    productId: l.source?.catalogReference?.catalogItemId,
    name: tr(l.name) || 'Item',
    options: (l.attributes?.descriptionLines || []).map(d => {
      const label = tr(d.name), value = tr(d.plainText) || tr(d.colorInfo);
      return label && value ? `${/^option\s*#/i.test(label) ? 'Option' : label}: ${value}` : value || label;
    }).filter(Boolean).join(' · '),
    quantity: l.quantityInfo?.confirmedQuantity ?? l.quantityInfo?.requestedQuantity ?? 1,
    unit: fmt(l.pricing?.unitPrice, cur),
    total: fmt(l.pricing?.totalPrice, cur),
    status: l.status || 'IN_STOCK',
    image: l.attributes?.image ? img(l.attributes.image, 200, 250) : ''
  }));
  const missing = [...new Set(lines.filter(l => !l.image && l.productId && !imageCache.has(l.productId)).map(l => l.productId))];
  if (missing.length) {
    try {
      const res = await wix('/stores/v3/products/query', { body: { query: { filter: { id: { $in: missing } }, cursorPaging: { limit: 100 } } } });
      for (const p of res.products || []) imageCache.set(p.id, img(p.media?.main, 200, 250));
    } catch { /* images are a nicety */ }
  }
  lines.forEach(l => { if (!l.image) l.image = imageCache.get(l.productId) || ''; });
  let totals = null;
  if (lines.length) {
    try {
      const est = await wix(`${CART}/estimate`, { body: { calculateTax: true, calculateAdditionalFees: true } });
      const ps = est.summary?.priceSummary || est.priceSummary || {};
      totals = { subtotal: fmt(ps.subtotal, cur), discount: Number(ps.discount?.amount) > 0 ? fmt(ps.discount, cur) : '', total: fmt(ps.total, cur) };
    } catch { /* display nicety */ }
  }
  return {
    id: raw?.id || null,
    lines,
    count: lines.reduce((n, l) => n + Number(l.quantity || 0), 0),
    subtotal: totals?.subtotal || lines.length && money(lines.reduce((n, l) => n + Number(String(l.total).replace(/[^0-9.]/g, '') || 0), 0), cur) || '',
    discount: totals?.discount || '',
    total: totals?.total || '',
    coupon: raw?.coupons?.[0]?.code || ''
  };
}

async function currentRaw() {
  try { return (await wix(CART, { method: 'GET' })).cart || null; }
  catch (e) { if (e.status === 404) return null; throw e; }
}

export async function fetchCart() { return cartView(await currentRaw()); }

export async function addToCart(product, variant, quantity, selected) {
  try {
    const options = {};
    if (variant?.id && product.options.length) {
      options.variantId = variant.id;
      const pairs = {};
      for (const o of product.options) {
        const c = o.choices.find(x => x.id === selected[o.id]);
        if (c) pairs[o.key] = c.key;
      }
      if (Object.keys(pairs).length) options.options = pairs;
    }
    const res = await wix(`${CART}/add-line-items`, {
      body: { catalogItems: [{ quantity, catalogReference: { catalogItemId: product.id, appId: WIX_STORES_APP_ID, ...(Object.keys(options).length ? { options } : {}) } }] }
    });
    const line = (res.cart?.lineItems || []).find(l => l.source?.catalogReference?.catalogItemId === product.id && (!options.variantId || l.source?.catalogReference?.options?.variantId === options.variantId));
    if (line?.status && line.status !== 'IN_STOCK') throw new Error('This item is not available right now.');
    if (!line || line.quantityInfo?.confirmedQuantity === 0) throw new Error('This item could not be added. Please choose another option.');
    return cartView(res.cart);
  } catch (e) { throw e instanceof WixError ? cartError(e) : e; }
}

export async function updateQuantity(lineItemId, quantity) {
  try {
    const res = await wix(`${CART}/update-line-items`, { body: { lineItems: [{ lineItemId, quantity: { newQuantity: quantity } }] } });
    return cartView(res.cart);
  } catch (e) { throw cartError(e); }
}

export async function removeLine(lineItemId) {
  try {
    const res = await wix(`${CART}/remove-line-items`, { body: { lineItemIds: [lineItemId] } });
    return cartView(res.cart);
  } catch (e) { throw cartError(e); }
}

export async function applyCoupon(code) {
  try {
    const res = await wix(`${CART}/add-coupon`, { body: { coupon: { code: code.trim() } } });
    return cartView(res.cart);
  } catch (e) { throw cartError(e); }
}

/** Wix-hosted checkout URL; the visitor returns to this storefront afterwards. */
export async function checkoutUrl(returnUrl) {
  const raw = await currentRaw();
  if (!raw?.lineItems?.length) throw new Error('Your cart is empty.');
  const res = await wix('/headless/v1/redirect-session', {
    body: { ecomCheckout: { checkoutId: raw.id }, callbacks: { postFlowUrl: returnUrl, thankYouPageUrl: returnUrl } }
  });
  const url = res.redirectSession?.fullUrl;
  if (!url) throw new Error("Checkout couldn't start. Please try again.");
  return url;
}

// ---------------------------------------------------------------- email signup (Wix Forms → subscribed contact)
const SIGNUP_FORM_ID = '047a8ef6-ff0f-4d92-8b20-99b1100edf22';
export async function submitSignup(email) {
  return wix('/form-submission-service/v4/submissions', {
    body: { submission: { formId: SIGNUP_FORM_ID, submissions: { email_pf01: email, subscribe_pf01: true } } }
  });
}

// ---------------------------------------------------------------- reviews (Wix Reviews: real buyers only, collected by review-request email)
export async function fetchReviews(productId) {
  const res = await wix('/reviews/v1/reviews/query', {
    body: { query: { filter: { namespace: 'stores', entityId: productId }, paging: { limit: 20 } } }
  });
  const reviews = (res.reviews || []).map(r => ({
    rating: r.content?.rating || 0,
    title: r.content?.title || '',
    body: r.content?.body || '',
    name: r.author?.authorName || 'Customer',
    date: r.reviewDate || r.createdDate,
    verified: !!r.verified
  })).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return { reviews, avg, total: res.metadata?.total ?? reviews.length };
}

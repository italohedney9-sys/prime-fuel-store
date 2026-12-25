// After `vite build`: write a real page for every visible product (dist/product/<slug>/index.html),
// plus sitemap.xml and robots.txt, so search engines and link previews see each product on its own URL.
// Uses only the public client ID and an anonymous visitor token (no secrets).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { API, img, money, summary } from '../src/catalog-core.js';
import { KIT_ON } from '../src/flags.js';
import { POLICY_HTML, POLICY_META, POLICY_PATH, POLICY_TITLE } from '../src/policy.js';
import { feedItem, feedXml, heldBecause } from './feed.mjs';

const SITE = 'https://www.primefuelstore.net';
const root = new URL('../', import.meta.url);
const env = Object.fromEntries(readFileSync(new URL('.env.production', root), 'utf8')
  .split('\n').map(l => l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2]]));
const clientId = process.env.VITE_WIX_CLIENT_ID || env.VITE_WIX_CLIENT_ID;
const seed = JSON.parse(readFileSync(new URL('src/seed.json', root), 'utf8'));
const template = readFileSync(new URL('dist/index.html', root), 'utf8');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const toText = html => String(html || '')
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>|<\/(p|li|h[1-6]|div)>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
  .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
const pathOf = slug => `/product/${encodeURIComponent(slug)}/`;
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

async function connect() {
  const t = await (await fetch(`${API}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId, grantType: 'anonymous' }) })).json();
  if (!t.access_token) throw new Error('no visitor token');
  return async slug => {
    const q = ['CURRENCY', 'MEDIA_ITEMS_INFO', 'PLAIN_DESCRIPTION', 'VARIANT_OPTION_CHOICE_NAMES'].map(f => `fields=${f}`).join('&');
    const url = `${API}/stores/v3/products/slug/${encodeURIComponent(slug)}?${q}`;
    for (let i = 0; ; i++) {
      const r = await fetch(url, { headers: { Authorization: t.access_token } });
      if (r.ok) return (await r.json()).product;
      if (r.status === 404) return null;
      if (i >= 4) throw new Error(`${slug} ${r.status}`);
      await new Promise(ok => setTimeout(ok, 1500 * 2 ** i));
    }
  };
}

function jsonLd(p, s, description, images) {
  const prices = (p.variantsInfo?.variants || []).filter(v => v.visible !== false).map(v => Number(v.price?.actualPrice?.amount)).filter(Number.isFinite);
  const low = prices.length ? Math.min(...prices) : Number(p.actualPriceRange?.minValue?.amount);
  const high = prices.length ? Math.max(...prices) : low;
  const common = {
    priceCurrency: p.currency || 'USD',
    availability: `https://schema.org/${s.inStock ? 'InStock' : 'OutOfStock'}`,
    url: SITE + pathOf(s.slug)
  };
  const sku = p.variantsInfo?.variants?.length === 1 ? p.variantsInfo.variants[0].sku : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: s.name,
    image: images,
    description: description || s.name,
    ...(sku ? { sku } : {}),
    ...(p.brand?.name ? { brand: { '@type': 'Brand', name: p.brand.name } } : {}),
    offers: high > low
      ? { '@type': 'AggregateOffer', lowPrice: low.toFixed(2), highPrice: high.toFixed(2), offerCount: prices.length, ...common }
      : { '@type': 'Offer', price: low.toFixed(2), itemCondition: 'https://schema.org/NewCondition', ...common }
  };
}

const swap = (html, re, to) => { if (!re.test(html)) throw new Error(`template changed: ${re}`); return html.replace(re, () => to); };

function policyPage() {
  const url = SITE + POLICY_PATH;
  let html = template.replace(/\s*<link rel="preload" as="image"[^>]*>/, '').replace(/<link rel="canonical"[^>]*>\s*/, '');
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(POLICY_TITLE)} | PRIME FUEL</title>`);
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(POLICY_META)}" />`);
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(POLICY_TITLE)}" />`);
  html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(POLICY_META)}" />`);
  html = swap(html, /<\/head>/, `<link rel="canonical" href="${url}" />\n<meta property="og:url" content="${url}" />\n</head>`);
  return swap(html, /<main id="app"><\/main>/, `<main id="app">${POLICY_HTML}</main>`);
}

// Funnel landing page. One copy per channel so the visit counter tells them apart; only /start/ is for Google.
const START_TITLE = 'Home Gym Starter Kit';
const START_META = 'Push-up board, 11-piece resistance bands and ab wheel set with 15% off applied automatically. Free US shipping.';
function startPage(indexed) {
  if (!KIT_ON) return swap(template.replace(/<link rel="canonical"[^>]*>\s*/, ''), /<\/head>/, `<link rel="canonical" href="${SITE}/" />\n<meta name="robots" content="noindex" />\n</head>`);
  const url = `${SITE}/start/`;
  let html = template.replace(/\s*<link rel="preload" as="image"[^>]*>/, '').replace(/<link rel="canonical"[^>]*>\s*/, '');
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${START_TITLE} | PRIME FUEL</title>`);
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${START_META}" />`);
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${START_TITLE}" />`);
  html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${START_META}" />`);
  return swap(html, /<\/head>/, `<link rel="canonical" href="${url}" />\n<meta property="og:url" content="${url}" />\n${indexed ? '' : '<meta name="robots" content="noindex" />\n'}</head>`);
}

function page(p, related) {
  const s = summary(p);
  const description = toText(p.plainDescription);
  const items = (p.media?.itemsInfo?.items || []).filter(m => m.image || m.mediaType === 'IMAGE');
  const first = items.length ? img(items[0], 900, 1125, 78) : img(p.media?.main, 900, 1125, 78);
  const big = (items.length ? items : [p.media?.main].filter(Boolean)).slice(0, 6).map(m => img(m, 1200, 1200, 85).replace(',enc_auto', ''));
  const price = s.price || money(p.actualPriceRange?.minValue?.amount, p.currency);
  const metaDesc = clip(`${price ? `${s.priceFrom ? 'From ' : ''}${price}. ` : ''}${description.replace(/\n/g, ' ') || s.name} Free US shipping over $39.`, 158);
  const url = SITE + pathOf(s.slug);
  const title = `${s.name} | PRIME FUEL`;
  const head = `<link rel="canonical" href="${esc(url)}" />
<meta property="og:site_name" content="PRIME FUEL" />
<meta property="og:url" content="${esc(url)}" />
${big[0] ? `<meta property="og:image" content="${esc(big[0])}" />\n<meta name="twitter:card" content="summary_large_image" />` : ''}
<meta property="product:price:amount" content="${esc(Number(p.actualPriceRange?.minValue?.amount || 0).toFixed(2))}" />
<meta property="product:price:currency" content="${esc(p.currency || 'USD')}" />
<script type="application/ld+json">${JSON.stringify(jsonLd(p, s, description, big)).replace(/</g, '\\u003c')}</script>`;
  const main = `<main id="app" data-static="${esc(s.slug)}">
<nav class="crumbs page-top"><a href="/#/shop">Shop</a> / <span>${esc(s.name)}</span></nav>
<section class="pdp">
<div class="pdp-gallery"><div class="pdp-main">${first ? `<img src="${esc(first)}" alt="${esc(s.name)}" fetchpriority="high">` : ''}</div></div>
<div class="pdp-info"><h1>${esc(s.name)}</h1>
<p class="pdp-price">${s.priceFrom ? 'From ' : ''}${esc(price)}${s.compareAt ? ` <s>${esc(s.compareAt)}</s>` : ''}</p>
<p class="ship-note">Free US shipping over $39 · 10% off your first order with code <b>FUEL</b></p>
${description ? `<div class="desc"><h2>Details</h2><p>${esc(description).replace(/\n/g, '<br>')}</p></div>` : ''}</div>
</section>
<section class="block"><div class="block-head"><h2>You may also like</h2></div><ul>${related.map(r => `<li><a href="${pathOf(r.slug)}">${esc(r.name)}</a></li>`).join('')}</ul></section>
</main>`;
  let html = template.replace(/\s*<link rel="preload" as="image"[^>]*>/, '').replace(/<link rel="canonical"[^>]*>\s*/, '');
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(metaDesc)}" />`);
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(s.name)}" />`);
  html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(metaDesc)}" />`);
  html = swap(html, /<meta property="og:type"[^>]*>/, '<meta property="og:type" content="product" />');
  html = swap(html, /<\/head>/, `${head}\n</head>`);
  return swap(html, /<main id="app"><\/main>/, main);
}

// Old Wix address (/product-page/<slug>): an instant redirect that Google treats as permanent. The script keeps ?utm_… tags.
const redirectPage = (to, name) => `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${esc(name)} | PRIME FUEL</title>
<link rel="canonical" href="${esc(SITE + to)}">
<script>location.replace(${JSON.stringify(to)} + location.search);</script>
<meta http-equiv="refresh" content="0; url=${esc(SITE + to)}">
</head>
<body style="background:#0a0a0a;color:#fff;font-family:sans-serif"><a href="${esc(to)}" style="color:#c6ff00">${esc(name)}</a></body>
</html>
`;

const get = process.env.PAGES_FIXTURE
  ? (f => async slug => f.find(p => p.slug === slug) || null)(JSON.parse(readFileSync(process.env.PAGES_FIXTURE, 'utf8')))
  : await connect();
const urls = ['/'];
const feed = [];
const categorySlug = new Map(seed.categories.map(c => [c.id, c.slug]));
for (const [i, item] of seed.products.entries()) {
  const p = await get(item.slug);
  if (!p || p.visible === false) { console.warn('skipped (not for sale):', item.slug); continue; }
  const same = seed.products.filter(r => r.slug !== item.slug && r.cats?.some(c => item.cats?.includes(c)));
  const pool = same.length ? same : seed.products.filter(r => r.slug !== item.slug);
  const related = Array.from({ length: Math.min(6, pool.length) }, (_, k) => pool[(i + k) % pool.length]);
  const dir = new URL(`dist/product/${encodeURIComponent(item.slug)}/`, root);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), page(p, related));
  urls.push(pathOf(item.slug));
  const text = toText(p.plainDescription), held = heldBecause(p, text);
  if (held) console.log(`not in the feed (${held}):`, p.name);
  else feed.push(feedItem(p, text, SITE + pathOf(item.slug), (item.cats || []).map(c => categorySlug.get(c)).filter(Boolean)));
  const old = new URL(`dist/product-page/${encodeURIComponent(item.slug)}/`, root);
  mkdirSync(old, { recursive: true });
  writeFileSync(new URL('index.html', old), redirectPage(pathOf(item.slug), item.name));
}
if (urls.length < 2) throw new Error('no product pages written');
const products = urls.length - 1;
mkdirSync(new URL(`dist${POLICY_PATH}`, root), { recursive: true });
writeFileSync(new URL(`dist${POLICY_PATH}index.html`, root), policyPage());
urls.push(POLICY_PATH);
for (const channel of ['', 'tiktok/', 'pinterest/', 'google/', 'email/']) {
  mkdirSync(new URL(`dist/start/${channel}`, root), { recursive: true });
  writeFileSync(new URL(`dist/start/${channel}index.html`, root), startPage(!channel));
}
if (KIT_ON) urls.push('/start/');
writeFileSync(new URL('dist/sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${esc(SITE + u)}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(new URL('dist/robots.txt', root), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(new URL('dist/catalog.xml', root), feedXml(SITE, feed));
console.log(`pages: ${products} products, feed: ${feed.length}`);

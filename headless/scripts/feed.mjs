// Product feed for Google Merchant Center and Pinterest (RSS 2.0 + g: attributes), written next to the product pages.
// One entry per product: its cheapest in-stock variant, so the feed price equals the "From" price on the page.
import { img } from '../src/catalog-core.js';

// Third-party sports brands stay out: Google may ask for proof that they are genuine.
const HELD_BRANDS = /\b(nike|puma|adidas|sperry|under armour|reebok|new balance|samsung)\b/i;
// Title says green, photo and variant are grey.
const HELD_SLUGS = new Set(['green-sweatshirt-mens-printed-jacket-mens-stuff-hoodless-sweatshirt-men-mens-pul']);
// Photo to lead with (position in the gallery) when the first one has text or measurements on it.
const LEAD_PHOTO = { 'foldable-9-in-1-push-up-board-for-home-gym': 5, 'everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym': 1,
  'peach-fit-yoga-pants': 4 };
// Color shown in the lead photo, so the entry describes the variant people see: [store option, name to publish].
const PHOTO_COLOR = {
  'yoga-gym-leggings-high-waist': ['bright pink', 'Pink'], 'flow-fit-sleeveless-jumpsuit': ['black'], 'slim-fit-sports-jacket': ['pink'],
  'slim-fit-t-shirts': ['pink'], 'flex-fit-zipper-bodysuit': ['grape purple', 'Purple'], 'flex-fit-zip-jumpsuit': ['turquoise', 'Green'],
  'lift-fit-bra': ['black'], 'slim-fit-top': ['black'], 'peach-fit-yoga-pants': ['red'], 'fit-watch-pro': ['black']
};
// Products sold in one color that is not a store option.
const ONE_COLOR = { 'womens-striped-lines-sports-brown-leggings': 'Brown', 'textured-ruched-bum-gym-leggings-white-with-blueblack': 'White/Blue' };
const WOMEN = new Set(['slim-fit-t-shirts']), MEN = new Set(['mono-fit-athletic-trousers']);
const COLORS = { preto: 'Black', branco: 'White', cinza: 'Grey', azul: 'Blue', verde: 'Green', vermelho: 'Red', rosa: 'Pink', colour: '', multi: 'Multicolor' };
const SIZE = /^(one size|x{0,5}s|s|m|l|x{1,5}l|\d{1,2}xl|small|medium|large|x-?small|x-?large|[smlx]+\/[smlx]+|us ?\d+(\.\d)?|\d{1,2}(\.\d)?)$/i;

const x = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const photo = m => img(m, 1200, 1200, 88).replace('/fill/', '/fit/').replace(/,al_c|,enc_auto/g, '');
const titleCase = s => s.toLowerCase().replace(/(^|[\s/-])\p{L}/gu, c => c.toUpperCase());

export function heldBecause(p, text) {
  if (HELD_BRANDS.test(p.name)) return 'third-party brand';
  if (HELD_SLUGS.has(p.slug)) return 'title and photo do not match';
  if (!(p.variantsInfo?.variants || []).some(v => v.sku)) return 'no supplier code (SKU)';
  if (/^\[/.test(text) || text.length < 40) return 'raw supplier description';
  return '';
}

function options(v) {
  const out = {};
  for (const c of v.choices || []) {
    const name = c.optionChoiceNames?.optionName || '', value = (c.optionChoiceNames?.choiceName || '').trim();
    const parts = /^option\s*#/i.test(name) ? value.split(' / ') : [value];
    for (const part of parts) {
      const t = part.trim();
      if (/size|tamanho/i.test(name) || (/^option/i.test(name) && SIZE.test(t))) out.size = t;
      else if (/colou?r|cor\b/i.test(name) || /^option/i.test(name)) out.color = COLORS[t.toLowerCase()] ?? titleCase(t.replace(/\s*\((small|medium|large|x+l)\)|\s+set$/gi, ''));
    }
  }
  if (out.color && !/^[\p{L}][\p{L} /-]+$/u.test(out.color)) delete out.color;
  return out;
}

export function feedItem(p, text, url, categories) {
  const live = (p.variantsInfo?.variants || []).filter(v => v.visible !== false);
  const cost = v => Number(v.price?.actualPrice?.amount);
  const stocked = live.filter(v => v.inventoryStatus?.inStock !== false);
  const byPrice = [...(stocked.length ? stocked : live)].sort((a, b) => cost(a) - cost(b));
  const want = PHOTO_COLOR[p.slug];
  const v = byPrice.find(o => want && cost(o) === cost(byPrice[0]) && options(o).color?.toLowerCase() === want[0]) || byPrice[0];
  const gallery = (p.media?.itemsInfo?.items || []).filter(m => m.image || m.mediaType === 'IMAGE');
  const lead = gallery[LEAD_PHOTO[p.slug] ?? -1] || (v.media?.image || v.media?.url ? v.media : null) || gallery[0] || p.media?.main;
  const image = photo(lead);
  const more = [...new Set(gallery.map(photo))].filter(u => u !== image).slice(0, LEAD_PHOTO[p.slug] == null ? 8 : 0);
  const price = cost(v);
  const gym = /pull-?up|push-?up|dumbbell|resistance band|ab wheel|grip strength/i.test(p.name);
  const watch = /watch/i.test(p.name), belt = /belt/i.test(p.name);
  const apparel = !gym && !watch && !belt;
  const gender = WOMEN.has(p.slug) || /\bwomen/i.test(p.name) || categories.includes('women') ? 'female' : MEN.has(p.slug) || /\bmen/i.test(p.name) || categories.includes('men') ? 'male' : 'unisex';
  const brand = p.brand?.name || (/^iron-ic\b/i.test(p.name) ? 'Iron-Ic' : '');
  const picked = options(v), size = picked.size;
  const shown = want && picked.color?.toLowerCase() === want[0] ? want[1] || picked.color : picked.color;
  const color = apparel || watch ? shown || ONE_COLOR[p.slug] : '';
  if (want && picked.color?.toLowerCase() !== want[0]) console.log('feed: photo color not available at the lowest price:', p.name);
  const type = gym ? 'Home Gym Equipment' : watch ? 'Smartwatches' : belt ? 'Support Belts' : `${gender === 'female' ? "Women's " : gender === 'male' ? "Men's " : ''}Activewear`;
  const tags = [
    ['id', p.id], ['title', p.name.slice(0, 150)], ['description', text.slice(0, 4900)], ['link', url], ['image_link', image],
    ...more.map(u => ['additional_image_link', u]),
    ['availability', stocked.length ? 'in_stock' : 'out_of_stock'], ['price', `${price.toFixed(2)} ${p.currency || 'USD'}`], ['condition', 'new'],
    ...(brand ? [['brand', brand]] : [['identifier_exists', 'no']]),
    ...(gym ? [['google_product_category', 'Sporting Goods > Exercise & Fitness']] : apparel ? [['google_product_category', 'Apparel & Accessories > Clothing > Activewear']] : []),
    ['product_type', type],
    ...(apparel ? [['gender', gender], ['age_group', 'adult']] : []),
    ...(color ? [['color', color]] : []), ...(size && apparel ? [['size', size]] : [])
  ];
  return `<item>\n${tags.map(([k, val]) => `<g:${k}>${x(val)}</g:${k}>`).join('\n')}
<g:shipping><g:country>US</g:country><g:service>Standard</g:service><g:price>${price > 40 ? '0.00' : '4.99'} USD</g:price></g:shipping>
</item>`;
}

export const feedXml = (site, items) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>PRIME FUEL</title>
<link>${site}</link>
<description>Training apparel and home-gym gear. Ships to the United States.</description>
${items.join('\n')}
</channel>
</rss>
`;

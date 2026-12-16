// Shared by the browser and the build-time snapshot: turns Wix V3 data into what the pages show.
export const API = 'https://www.wixapis.com';
export const STORES_TREE = { appNamespace: '@wix/stores', treeKey: null };
export const CATALOG_FIELDS = ['CURRENCY', 'MEDIA_ITEMS_INFO', 'ALL_CATEGORIES_INFO'];

// Wix resizes on its CDN; enc_auto serves AVIF/WebP to browsers that take them.
export function img(media, w = 600, h = 600, q = 80) {
  const url = typeof media === 'string' ? media : media?.image?.url || media?.url || media?.id || '';
  const m = url.match(/static\.wixstatic\.com\/media\/([^/?#]+)/) || url.match(/^wix:image:\/\/v1\/([^/#]+)/) || url.match(/^([0-9a-f]{6}_[0-9a-f]{32}~mv2\.\w+)$/);
  return m ? `https://static.wixstatic.com/media/${m[1]}/v1/fill/w_${w},h_${h},al_c,q_${q},enc_auto/${m[1]}` : url;
}

export function money(amount, currency = 'USD') {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);
}

export function summary(p) {
  const min = p.actualPriceRange?.minValue, max = p.actualPriceRange?.maxValue;
  const cmp = p.compareAtPriceRange?.minValue;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: img(p.media?.main, 480, 600, 75),
    hero: img(p.media?.main, 1200, 1200, 72),
    priceFrom: min?.amount != null && max?.amount != null && min.amount !== max.amount,
    price: min?.formattedAmount || money(min?.amount, p.currency),
    compareAt: cmp && Number(cmp.amount) > Number(min?.amount) ? cmp.formattedAmount || money(cmp.amount, p.currency) : '',
    inStock: p.inventory?.availabilityStatus !== 'OUT_OF_STOCK',
    ribbon: p.ribbon?.name || '',
    cats: (p.allCategoriesInfo?.categories || []).map(c => c.id)
  };
}

/** The whole visible catalog (55 products today) in two parallel calls. */
export async function loadCatalog(call) {
  const [all, cats, prods] = await Promise.all([
    call('/stores/v3/all-products-category', { method: 'GET' }).catch(() => null),
    call('/categories/v1/categories/query', {
      body: { treeReference: STORES_TREE, fields: ['DESCRIPTION'], query: { filter: { visible: true }, cursorPaging: { limit: 100 } } }
    }),
    call('/stores/v3/products/search', { body: { fields: CATALOG_FIELDS, search: { filter: { visible: true }, cursorPaging: { limit: 100 } } } })
  ]);
  let products = prods.products || [];
  let cursor = prods.pagingMetadata?.hasNext ? prods.pagingMetadata.cursors?.next : null;
  while (cursor) {
    const next = await call('/stores/v3/products/search', { body: { fields: CATALOG_FIELDS, search: { cursorPaging: { limit: 100, cursor } } } });
    products = products.concat(next.products || []);
    cursor = next.pagingMetadata?.hasNext ? next.pagingMetadata.cursors?.next : null;
  }
  return {
    at: Date.now(),
    categories: (cats.categories || [])
      .filter(c => c.visible !== false && c.id !== all?.categoryId && c.slug !== 'all-products')
      .map(c => ({ id: c.id, name: c.name, slug: c.slug, count: c.itemCounter ?? null, parentId: c.parentCategory?.id || null, description: c.description || '' })),
    products: products.map(summary)
  };
}

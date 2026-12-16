// Build step: bake the current catalog into the bundle so pages paint without waiting on the API.
// Uses only the public client ID and an anonymous visitor token (no secrets).
import { readFileSync, writeFileSync } from 'node:fs';
import { API, loadCatalog } from '../src/catalog-core.js';

const env = Object.fromEntries(readFileSync(new URL('../.env.production', import.meta.url), 'utf8')
  .split('\n').map(l => l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2]]));
const clientId = process.env.VITE_WIX_CLIENT_ID || env.VITE_WIX_CLIENT_ID;
const out = new URL('../src/seed.json', import.meta.url);

try {
  const t = await (await fetch(`${API}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId, grantType: 'anonymous' }) })).json();
  const call = async (path, { method = 'POST', body } = {}) => {
    const r = await fetch(API + path, { method, headers: { Authorization: t.access_token, 'Content-Type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
    if (!r.ok) throw new Error(`${path} ${r.status}`);
    return r.json();
  };
  const cat = await loadCatalog(call);
  writeFileSync(out, JSON.stringify(cat));
  console.log(`snapshot: ${cat.products.length} products, ${cat.categories.length} categories`);
} catch (e) {
  // A failed snapshot must not break the build: the site then loads the catalog live.
  console.warn('snapshot skipped:', e.message);
}

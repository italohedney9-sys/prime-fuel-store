// Google Ads purchase measurement (account "Italo Ads", conversion "Compra PRIME FUEL").
// Wix sends the buyer back here after payment with ?orderId=<id>; that is the only moment a purchase is reported.
// No ad personalization and no customer data (name, email, address) is sent.
const ADS_ID = 'AW-16635343577';
const PURCHASE = 'AW-16635343577/o32wCJ2a59QdENnlrPw9';
const LIVE = location.hostname === 'www.primefuelstore.net' || location.search.includes('track-test');
const PENDING = 'pf_checkout', DONE = 'pf_orders';

function gtag() { window.dataLayer.push(arguments); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

export function startTracking() {
  if (!LIVE) return;
  window.dataLayer = window.dataLayer || [];
  // The store sells to the US and Europe. Visitors from places that require prior consent (Europe, UK, Brazil) get no ad cookies.
  // Decided here by time zone: Google's own region list fails closed when it cannot place the visitor, and US sales would be lost.
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
  const ads = /^(Europe|Atlantic)\/|^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba|Campo_Grande|Maceio|Araguaina|Porto_Velho|Boa_Vista|Rio_Branco|Santarem|Eirunepe|Noronha)$/.test(zone) ? 'denied' : 'granted';
  gtag('consent', 'default', { ad_storage: ads, ad_user_data: ads, ad_personalization: 'denied', analytics_storage: 'denied' });
  gtag('js', new Date());
  gtag('config', ADS_ID, { allow_ad_personalization_signals: false, allow_enhanced_conversions: false });
  const s = document.createElement('script');
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.append(s);
}

/** Remember the amount right before leaving for the Wix checkout ("$44.99" → 44.99). */
export function rememberCheckout(cart) {
  const value = Number(String(cart.total || cart.subtotal || '').replace(/[^0-9.]/g, ''));
  if (value > 0) write(PENDING, { value, at: Date.now() });
}

/** Back from a paid checkout? Report it once and return true so the page can say thanks. */
export function purchaseReturn() {
  const url = new URL(location.href);
  const id = url.searchParams.get('orderId');
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return false;
  const done = read(DONE, []);
  if (LIVE && !done.includes(id)) {
    const p = read(PENDING, null);
    const data = { send_to: PURCHASE, transaction_id: id };
    if (p?.value && Date.now() - p.at < 864e5) Object.assign(data, { value: p.value, currency: 'USD' });
    gtag('event', 'conversion', data);
    write(DONE, [...done, id].slice(-20));
    try { localStorage.removeItem(PENDING); } catch { /* storage blocked */ }
  }
  url.searchParams.delete('orderId');
  history.replaceState(null, '', url);
  return true;
}

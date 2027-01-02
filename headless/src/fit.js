// Big display words fit their box in any language. When the browser translates the page
// (e.g. "BUILT FOR" becomes "CONSTRUÍDO PARA"), the words shrink so they stay on screen
// instead of spilling over the product photo. English text keeps its designed size.
const textW = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
const RULES = [
  // [selector, how much room the text needs, how much room there is]
  ['.hero-type', el => {
    const parts = [...el.children], row = getComputedStyle(el).display === 'flex';
    return row ? parts.reduce((a, p) => a + textW(p), 0) + (parseFloat(getComputedStyle(el).columnGap) || 0) * (parts.length - 1) : Math.max(...parts.map(textW));
  }, el => { const s = getComputedStyle(el); return el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - (s.display === 'flex' ? el.clientWidth * .05 : innerWidth * .045); }],
  ['.p-word, .w-word', el => Math.max(...[...el.children].map(c => c.offsetWidth)), el => el.clientWidth * .94],
  ['.s-whey .w-copy h2', el => el.scrollWidth, el => el.clientWidth]
];
function fitOne(el, need, room) {
  const t = el.style.transition; el.style.transition = 'none'; el.style.fontSize = '';
  const base = parseFloat(getComputedStyle(el).fontSize), n = need(el), r = room(el);
  if (n > r && r > 0) el.style.fontSize = `${Math.max(base * .4, base * r / n * .98)}px`;
  el.offsetWidth; el.style.transition = t;
}
export function fitWords(root = document) {
  RULES.forEach(([sel, need, room]) => root.querySelectorAll(sel).forEach(el => { if (el.isConnected && el.clientWidth) fitOne(el, need, room); }));
}
let raf = 0;
const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; fitWords(); }); };
let watching = null;
export function watchFit(root) {
  soon();
  if (watching === root) return; watching = root;
  // translation and the product carousel both change the text: refit after every change
  new MutationObserver(soon).observe(root, { childList: true, characterData: true, subtree: true });
  addEventListener('resize', soon);
  document.fonts?.ready.then(soon);
  // the browser may also set lang on <html> when it translates
  new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
}

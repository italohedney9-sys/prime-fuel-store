// The scroll film: each champion product is one lit scene. Scroll is the playhead (sets --p, 0 to 1, on every scene).
import { GYM_ON } from './flags.js';
import './film.css';
import heroMan from './film/hero-man.webp';
import bellSide from './film/bell-side.webp';
import bellEnd from './film/bell-end.webp';
import wFlow from './film/w-flow.webp';
import wGreen from './film/w-mint.webp';
import wOrange from './film/w-orange.webp';
import wGrey from './film/w-grey.webp';
import fxRush from './film/fx-rush.mp4';
import whMango from './film/wh-mango.webp';
import whCookie from './film/wh-cookie.webp';
import whCoco from './film/wh-coco.webp';
import whVanilla from './film/wh-vanilla.webp';
import inOrange from './film/in-orange.webp';
import inCookie from './film/in-cookie.webp';
import inCoco from './film/in-coco.webp';
import inPine from './film/in-pine.webp';
import inVanilla from './film/in-vanilla.webp';
import dpHandle from './film/dp-handle.webp';
import dpTray from './film/dp-tray.webp';
import dpPlate from './film/dp-plate.webp';
import kitBoard from './film/kit-board.webp';
import kitBands from './film/kit-bands.webp';
import kitWheel from './film/kit-wheel.webp';
import bands from './film/bands-main.webp';
import bp0 from './film/bands-p0.webp';
import bp1 from './film/bands-p1.webp';
import bp2 from './film/bands-p2.webp';
import bp3 from './film/bands-p3.webp';
import bp4 from './film/bands-p4.webp';
import board from './film/board.webp';
import chest from './film/board-chest.webp';
import shoulders from './film/board-shoulders.webp';
import back from './film/board-back.webp';
import triceps from './film/board-triceps.webp';
import boardLead from './film/board-lead.webp';
import bellLead from './film/bell-lead.webp';

export const SLUGS = {
  board: 'foldable-9-in-1-push-up-board-for-home-gym',
  bell: 'everfit-24kg-dumbbells-adjustable-dumbbell-weight-plates-home-gym',
  flow: 'fit-flow-set',
  pants: 'peach-fit-yoga-pants',
  bands: '11-fitness-workout-bands-sports-gym',
  whey: 'ascent-clear-whey-protein-isolate-orange-mango',
  wheel: 'multifunctional-abdominal-wheel-pull-strap-gym-fitness-training-set'
};
// Our own photo leads for products whose first supplier photo is an infographic.
export const LEADS = { [SLUGS.board]: boardLead, [SLUGS.bell]: bellLead };

const MUSCLES = [
  { id: 'chest', name: 'Chest', color: 'Blue', src: chest },
  { id: 'shoulders', name: 'Shoulders', color: 'Red', src: shoulders },
  { id: 'back', name: 'Back', color: 'Yellow', src: back },
  { id: 'triceps', name: 'Triceps', color: 'Green', src: triceps }
];

// The opening turntable: the last word of the slogan, the product and the stage colour change together.
const TURN = GYM_ON ? [
  { slug: SLUGS.board, word: 'more.', name: 'Push-Up Board', src: heroMan, w: 962, h: 748, alt: 'Man doing a push-up on the push-up board', tone: 'dark' },
  { slug: SLUGS.flow, word: 'flow.', name: 'Fit Flow Set', src: wFlow, w: 556, h: 1000, alt: 'Woman in the black Fit Flow training set', tone: 'lime' },
  { slug: SLUGS.bell, word: 'curls.', name: 'Adjustable Dumbbell', src: bellSide, w: 875, h: 519, alt: 'Adjustable dumbbell on its stand', tone: 'light' },
  { slug: SLUGS.whey, word: 'flavor.', name: 'Orange Mango Whey', src: whMango, w: 937, h: 900, alt: 'Ascent orange mango whey with fresh oranges and mango', tone: 'lime' },
  { slug: SLUGS.wheel, word: 'core.', name: 'Ab Wheel Set', src: kitWheel, w: 620, h: 561, alt: 'Ab wheel with handles', tone: 'light' }
] : [
  { slug: SLUGS.flow, word: 'more.', name: 'Fit Flow Set', src: wFlow, w: 556, h: 1000, alt: 'Woman in the black Fit Flow training set', tone: 'lime' },
  { slug: SLUGS.whey, word: 'fuel.', name: 'Orange Mango Whey', src: whMango, w: 937, h: 900, alt: 'Ascent orange mango whey with fresh oranges and mango', tone: 'light' },
  { slug: SLUGS.pants, word: 'moves.', name: 'Peach Fit Yoga Pants', src: wGrey, w: 400, h: 940, alt: 'Woman in grey Peach Fit yoga pants', tone: 'lime' }
];
const COLORS = [
  { name: 'Green', hex: '#7fdccb', src: wGreen, w: 378 },
  { name: 'Orange', hex: '#ff9a63', src: wOrange, w: 368 },
  { name: 'Grey', hex: '#c9cbca', src: wGrey, w: 400 }
];
// Whey bar: facts come from the front label of each product.
const FLAVORS = [
  { slug: SLUGS.whey, word: 'Mango', name: 'Orange Mango', brand: 'Ascent Clear Whey', fact: '20 g of protein per scoop', src: whMango, w: 937, h: 900, bits: [inOrange, inOrange, inOrange, inOrange, inOrange] },
  { slug: 'dux-nutrition-fresh-whey-pineapple-coconut-20g-of-protein-per-serving-am', word: 'Coconut', name: 'Pineapple Coconut', brand: 'DUX Fresh Whey', fact: '20 g of protein per serving', src: whCoco, w: 831, h: 803, bits: [inCoco, inPine, inPine, inCoco, inPine] },
  { slug: 'ronnie-coleman-signature-series-pro-antium-whey-protein-powder-with-bcaa-s-and', word: 'Cookie', name: 'Double Chocolate', brand: 'Pro-Antium by Ronnie Coleman', fact: '30 g of protein, with real cookie pieces', src: whCookie, w: 1043, h: 900, bits: [inCookie, inCookie, inCookie, inCookie, inCookie] },
  { slug: 'redcon1-isotope-100-whey-isolate-vanilla-keto-friendly-whey-protein-powder', word: 'Vanilla', name: 'Vanilla', brand: 'REDCON1 Isotope', fact: '25 g of protein, 0 g of sugar', src: whVanilla, w: 629, h: 871, bits: [inVanilla, inVanilla, inVanilla, inVanilla, inVanilla] }
];
const WAVE = 'M0 60 C 90 20 180 20 270 56 S 450 96 540 60 S 720 20 810 56 S 990 96 1080 60 S 1260 20 1350 56 S 1530 96 1620 60 S 1800 20 1890 56 S 2070 96 2160 60 V 400 H 0 Z';
const DRIP = 'M0 0 H1200 V46 C1180 46 1172 60 1170 92 C1168 150 1128 150 1126 96 C1124 62 1106 58 1088 60 C1064 62 1062 96 1060 170 C1058 236 1012 236 1010 172 C1008 90 1000 62 972 60 C944 58 940 84 938 116 C936 160 900 160 898 116 C896 74 880 58 848 60 C812 62 808 110 806 206 C804 282 752 282 750 208 C748 104 740 62 706 58 C676 56 670 78 668 104 C666 144 630 144 628 104 C626 70 610 56 580 58 C544 60 540 100 538 154 C536 214 492 214 490 154 C488 92 480 60 448 58 C416 56 412 96 410 184 C408 256 358 256 356 184 C354 96 346 60 316 58 C288 56 284 80 282 112 C280 156 244 156 242 112 C240 72 226 58 198 60 C166 62 162 90 160 136 C158 192 114 192 112 136 C110 84 100 58 72 58 C48 58 44 70 42 88 C40 118 10 116 8 86 C6 66 4 50 0 48 Z';
const buy = (slug, path, label) => `<div class="f-buy"><a class="btn" href="${path(slug)}">${label}</a><span class="f-price" data-price-for="${slug}"></span></div>`;

// The ten plates that make up the dumbbell (supplier data: 0.6, 1.2, 2.2, 3.2 and 3.4 kg, two of each) and their relative size.
const PLATES = [['1.3', .72], ['2.6', .8], ['4.9', .94], ['7.1', 1], ['7.5', 1]];
export const kitArt = `<img class="ka ka-wheel" src="${kitWheel}" alt="Ab wheel" loading="lazy"><img class="ka ka-bands" src="${kitBands}" alt="Resistance band set" loading="lazy"><img class="ka ka-board" src="${kitBoard}" alt="Push-up board" loading="lazy">`;
export const rush = `<video class="rush" src="${fxRush}" muted loop playsinline autoplay preload="none" aria-hidden="true"></video>`;
export const drift = (k, cls) => `<img class="drift ${cls}" data-drift="${k}" src="${cls.includes('hd') ? dpHandle : dpPlate}" alt="" loading="lazy">`;

export const scenes = {
  hero: path => `
    <section class="scene s-hero" data-scene data-turn data-s="0" data-tone="${TURN[0].tone}" aria-label="PRIME FUEL">
      <div class="pin">
        ${TURN.map((x, i) => `<div class="stage-bg bg-${x.tone}${i ? '' : ' on'}" aria-hidden="true"></div>`).join('')}
        <h1 translate="no" class="hero-type" aria-label="Built for more."><span class="ht-a" aria-hidden="true">Built for</span> <span class="ht-b" data-hero-word aria-hidden="true">more.</span></h1>
        <div class="orbit">${TURN.map((x, i) => `<div class="hero-item it${i}${i ? '' : ' cur'}" style="--d:${((i + TURN.length + 2) % TURN.length) - 2}" ${i ? 'aria-hidden="true"' : ''}><div class="hw"><img src="${x.src}" width="${x.w}" height="${x.h}" alt="${x.alt}" ${i ? 'decoding="async"' : 'fetchpriority="high"'} draggable="false"></div></div>`).join('')}</div>
        <div class="hero-foot">
          <a class="hero-now" data-hero-now href="${path(TURN[0].slug)}"><span data-hero-name>${TURN[0].name}</span> <b class="f-price" data-hero-price data-price-for="${TURN[0].slug}"></b></a>
          <div class="hero-cta">${GYM_ON ? '<a class="btn" href="#/shop/accessories">Shop home gym</a>' : '<a class="btn" href="#/shop/women">Shop women</a>'}<a class="btn btn-ghost" href="#/shop">Shop all</a></div>
          <button type="button" class="motion-btn" data-motion hidden>▶ Play the animations</button>
          <div class="turn-keys" role="group" aria-label="Choose a product">${TURN.map((x, i) => `<button type="button" data-go="${i}" aria-label="${x.name}" aria-pressed="${!i}"><i></i></button>`).join('')}</div>
        </div>
      </div>
    </section>`,
  board: (path, buyable = true) => `
    <section class="scene s-board" data-scene data-board data-m="chest" aria-label="Push-up board">
      <div class="pin">
        <div class="f-copy"><h2>Move your hands.<br>Change the muscle.</h2></div>
        <div translate="no" class="b-word" aria-live="polite"><span data-word>Chest</span></div>
        <div class="b-stage"><img src="${board}" width="1200" height="351" alt="Color-coded push-up board seen from above" loading="lazy">${MUSCLES.map(m => `<img class="b-lit" data-lit="${m.id}" src="${m.src}" width="1200" height="351" alt="" loading="lazy">`).join('')}</div>
        <div class="b-keys" role="group" aria-label="Choose a muscle">${MUSCLES.map(m => `<button type="button" data-m="${m.id}" aria-pressed="${m.id === 'chest'}"><i aria-hidden="true"></i>${m.name}</button>`).join('')}</div>
        ${buyable ? buy(SLUGS.board, path, 'Get the board') : ''}
      </div>
    </section>`,
  bell: (path, buyable = true) => `
    <section class="scene s-bell" data-scene aria-label="Adjustable dumbbell">
      <div class="pin">
        <div class="f-copy"><h2>One dumbbell.<br>Fifteen weights.</h2></div>
        <div class="bell-stage"><img class="dp-tray" src="${dpTray}" width="760" height="210" alt="" loading="lazy"><div class="dp-row">${PLATES.map(([lb, s], i) => `<figure style="--i:${i - 2};--s:${s}"><img src="${dpPlate}" width="340" height="385" alt="" loading="lazy"><figcaption>${lb} lb ×2</figcaption></figure>`).join('')}</div><img class="dp-handle" src="${dpHandle}" width="661" height="199" alt="" loading="lazy"><img class="bell-end" src="${bellEnd}" width="430" height="679" alt="" loading="lazy"><img class="bell-side" src="${bellSide}" width="875" height="519" alt="Adjustable dumbbell on its stand" loading="lazy"></div>
        <p class="hint">Drag to load it</p>
        <div class="meter"><b>5.5<small>lb</small></b><div class="ticks" aria-hidden="true">${Array.from({ length: 15 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><b class="hi">53<small>lb</small></b></div>
        ${buyable ? buy(SLUGS.bell, path, 'Get the dumbbell') : ''}
      </div>
    </section>`,
  pants: (path, buyable = true) => `
    <section class="scene s-pants" data-scene data-colors data-c="0" aria-label="Peach Fit leggings">
      <div class="pin">
        <div translate="no" class="p-word" aria-hidden="true"><span data-color-word>${COLORS[0].name}</span></div>
        <div class="p-stage">${COLORS.map((c, i) => `<img class="${i ? '' : 'on'}" src="${c.src}" width="${c.w}" height="940" alt="${i ? '' : 'Woman in the Peach Fit leggings and matching top'}" loading="lazy">`).join('')}</div>
        <div class="f-copy"><h2>Same fit.<br>Your color.</h2><p>Seamless and stretchy, for yoga, training or every day. Leggings alone or the full set.</p>
          <div class="p-keys" role="group" aria-label="Choose a color">${COLORS.map((c, i) => `<button type="button" data-color="${i}" aria-pressed="${!i}"><i style="background:${c.hex}"></i>${c.name}</button>`).join('')}</div>
          ${buyable ? buy(SLUGS.pants, path, 'See all colors') : ''}</div>
      </div>
    </section>`,
  whey: path => `
    <section class="scene s-whey" data-scene data-whey data-w="0" aria-label="Whey protein flavors">
      <div class="pin">
        <svg class="w-drip" viewBox="0 0 1200 290" preserveAspectRatio="none" aria-hidden="true"><path d="${DRIP}"/></svg>
        <div translate="no" class="w-word" aria-hidden="true"><span data-w-word>${FLAVORS[0].word}</span></div>
        <div class="w-bits back" aria-hidden="true"><img data-bit="0" src="${FLAVORS[0].bits[0]}" alt=""><img data-bit="1" src="${FLAVORS[0].bits[1]}" alt=""></div>
        <div class="w-tub">${FLAVORS.map((f, i) => `<img class="${i ? '' : 'on'}" src="${f.src}" width="${f.w}" height="${f.h}" alt="${i ? '' : `${f.brand}, ${f.name}`}" loading="lazy">`).join('')}</div>
        <div class="w-pool" aria-hidden="true"><svg class="w-wave a" viewBox="0 0 2160 400" preserveAspectRatio="none"><path d="${WAVE}"/></svg><svg class="w-wave b" viewBox="0 0 2160 400" preserveAspectRatio="none"><path d="${WAVE}"/></svg></div>
        <div class="w-bits" aria-hidden="true"><img data-bit="2" src="${FLAVORS[0].bits[2]}" alt=""><img data-bit="3" src="${FLAVORS[0].bits[3]}" alt=""><img data-bit="4" src="${FLAVORS[0].bits[4]}" alt=""></div>
        <div class="w-copy">
          <div><h2 data-w-name>${FLAVORS[0].name}</h2><p><b data-w-brand>${FLAVORS[0].brand}</b><br><span data-w-fact>${FLAVORS[0].fact}</span></p></div>
          <div><div class="w-keys" role="group" aria-label="Choose a flavor">${FLAVORS.map((f, i) => `<button type="button" data-flavor="${i}" data-slug="${f.slug}" aria-pressed="${!i}">${f.word}</button>`).join('')}</div>
          <div class="f-buy"><a class="btn" data-w-link href="${path(FLAVORS[0].slug)}">Get this flavor</a><span class="f-price" data-w-price data-price-for="${FLAVORS[0].slug}"></span></div></div>
        </div>
      </div>
    </section>`,
  bands: (path, buyable = true) => `
    <section class="scene s-bands" data-scene aria-label="Resistance bands">
      <div class="pin">
        <div translate="no" class="bands-type" aria-hidden="true">Eleven pieces</div>
        <div class="bands-img"><img src="${bands}" width="432" height="408" alt="Resistance band set with handles, ankle straps, door anchor and bag" loading="lazy">${[bp0, bp1, bp2, bp3, bp4].map((s, i) => `<img class="bp bp${i}" src="${s}" width="432" height="408" alt="" loading="lazy">`).join('')}</div>
        <div class="f-copy"><h2>Eleven pieces.<br>One bag.</h2><p>Five bands, two handles, two ankle straps, a door anchor and the bag that carries them.</p>${buyable ? buy(SLUGS.bands, path, 'Get the bands') : ''}</div>
      </div>
    </section>`
};
export const sceneFor = slug => Object.keys(SLUGS).find(k => SLUGS[k] === slug && scenes[k]);

// Battery saver and "reduce motion" ask for a still page. We honour that, keep every touch gesture working,
// and offer a button to turn the motion on (remembered on this device).
const sys = matchMedia('(prefers-reduced-motion: reduce)');
const MOTION_KEY = 'pf_motion';
// A link ending in ?motion=1 always plays everything, on any device setting, and replays the opening on every load.
const SHOW_ALL = /[?&]motion=1\b/.test(location.search);
try { if (SHOW_ALL || localStorage.getItem(MOTION_KEY) === '1') document.documentElement.classList.add('motion'); } catch { /* private mode */ }
export const isStill = () => sys.matches && !document.documentElement.classList.contains('motion');
let live = [], drifts = [], ticking = false;

function setMuscle(el, id) {
  if (el.dataset.m === id) return;
  el.dataset.m = id;
  const word = el.querySelector('[data-word]');
  word.textContent = MUSCLES.find(m => m.id === id).name;
  if (!isStill()) word.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  el.querySelectorAll('.b-keys button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === id)));
}

// Horizontal drags only: vertical swipes keep scrolling the page.
function setColor(el, i) {
  i = (i + COLORS.length) % COLORS.length;
  if (Number(el.dataset.c) === i) return;
  el.dataset.c = i;
  el.querySelectorAll('.p-stage img').forEach((m, k) => m.classList.toggle('on', k === i));
  el.querySelectorAll('[data-color]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  const w = el.querySelector('[data-color-word]'); w.textContent = COLORS[i].name;
  if (!isStill()) w.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function startColors(el) {
  let timer = 0, by = false;
  const go = i => { by = true; clearInterval(timer); setColor(el, i); }, at = () => Number(el.dataset.c);
  el.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.color))));
  const st = el.querySelector('.p-stage'); const g = { side: dx => go(at() + (dx < 0 ? 1 : -1)), tap: () => go(at() + 1) };
  flick(st, g); dragX(st, { end: dx => Math.abs(dx) > 30 && g.side(dx), tap: g.tap });
  if (isStill()) return;
  new IntersectionObserver(([x]) => { clearInterval(timer); if (x.isIntersecting && !by) timer = setInterval(() => setColor(el, at() + 1), 2400); }, { threshold: .4 }).observe(el);
}

// Whey bar: the old tub sinks, the new one bursts up out of its own flavor, the ingredients rain in.
function setFlavor(el, i, path) {
  const n = FLAVORS.length, off = k => el.querySelector(`[data-flavor="${k}"]`).hidden;
  i = (i + n) % n; for (let g = 0; g < n && off(i); g++) i = (i + 1) % n;
  const was = Number(el.dataset.w); if (i === was) return;
  const f = FLAVORS[i], q = s => el.querySelector(s), tubs = el.querySelectorAll('.w-tub img'), move = !isStill();
  el.dataset.w = i;
  tubs.forEach((t, k) => t.classList.toggle('on', k === i));
  if (move) {
    tubs[was].animate([{ transform: 'translate(-50%,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(-50%,85%) rotate(-14deg)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.6,0,.9,.4)' });
    tubs[i].animate([{ transform: 'translate(-50%,95%) rotate(16deg)', opacity: 1 }, { transform: 'translate(-50%,-9%) rotate(-3deg)', opacity: 1, offset: .62 }, { transform: 'translate(-50%,2%) rotate(1deg)', opacity: 1, offset: .84 }, { transform: 'translate(-50%,0) rotate(0deg)', opacity: 1 }], { duration: 1150, delay: 330, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
    q('.w-drip').animate([{ transform: 'scaleY(.12)' }, { transform: 'scaleY(1.1)', offset: .8 }, { transform: 'scaleY(1)' }], { duration: 1900, easing: 'cubic-bezier(.25,.6,.3,1)' });
    q('.w-pool').animate([{ transform: 'none' }, { transform: 'translateY(-5%)', offset: .42 }, { transform: 'translateY(1.5%)', offset: .72 }, { transform: 'none' }], { duration: 1300, delay: 260, easing: 'ease-in-out' });
    q('[data-w-word]').animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 620, delay: 300, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  el.querySelectorAll('[data-bit]').forEach((b, k) => {
    const swap = () => { b.src = f.bits[k]; };
    if (!move) return swap();
    const s = k % 2 ? 1 : -1;
    b.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 45svh', rotate: `${s * 90}deg`, opacity: 0 }], { duration: 380, easing: 'ease-in' }).onfinish = () => {
      swap();
      b.animate([{ translate: `${-s * 10}vw -75svh`, rotate: `${-s * 260}deg`, opacity: 1 }, { translate: '0 3svh', rotate: `${s * 14}deg`, opacity: 1, offset: .74 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 1000 + k * 110, delay: k * 90, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'backwards' });
    };
  });
  q('[data-w-word]').textContent = f.word; q('[data-w-name]').textContent = f.name; q('[data-w-brand]').textContent = f.brand; q('[data-w-fact]').textContent = f.fact;
  const link = q('[data-w-link]'), pr = q('[data-w-price]'); link.href = path(f.slug); pr.dataset.priceFor = f.slug; pr.textContent = priceMap.get(f.slug) || '';
  el.querySelectorAll('[data-flavor]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
}
function startWhey(el, path) {
  let timer = 0, by = false, last = 0;
  const at = () => Number(el.dataset.w), go = i => { if (Date.now() - last < 700) return; last = Date.now(); by = true; clearInterval(timer); setFlavor(el, i, path); };
  el.querySelectorAll('[data-flavor]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.flavor))));
  const g = { side: dx => go(at() + (dx < 0 ? 1 : -1)), tap: () => go(at() + 1) }, st = el.querySelector('.w-tub');
  flick(st, g); dragX(st, { end: dx => Math.abs(dx) > 30 && g.side(dx), tap: g.tap });
  if (isStill()) return;
  new IntersectionObserver(([x]) => { clearInterval(timer); if (x.isIntersecting && !by) timer = setInterval(() => !document.hidden && setFlavor(el, at() + 1, path), 4200); }, { threshold: .4 }).observe(el);
}

function dragX(el, { move, end, tap }) {
  let x0 = null, y0 = 0, on = false;
  const stop = (e, ok) => { if (x0 === null) return; const dx = e.clientX - x0, was = on; x0 = null; on = false; if (was) end?.(ok ? dx : 0); else if (ok && Math.hypot(dx, e.clientY - y0) < 9) tap?.(e); };
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { on = true; try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } }
    if (on) move?.(dx);
  });
  el.addEventListener('pointerup', e => stop(e, true));
  el.addEventListener('pointercancel', e => stop(e, false));
}

// Phones: only listens (passive), so the page always scrolls normally.
function flick(el, { side, tap }) {
  let a = null;
  el.addEventListener('touchstart', e => { const p = e.changedTouches[0]; a = e.touches.length > 1 || e.target.closest('a,button') ? null : { x: p.clientX, y: p.clientY, s: scrollY, t: Date.now() }; }, { passive: true });
  const end = e => {
    if (!a) return;
    const p = e.changedTouches[0], dx = p.clientX - a.x, dy = p.clientY - a.y, moved = Math.abs(scrollY - a.s) > 6, dt = Date.now() - a.t; a = null;
    if (moved || dt > 700) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 2) side?.(dx); else if (Math.hypot(dx, dy) < 8) tap?.();
  };
  el.addEventListener('touchend', end, { passive: true });
  let last = null; // some browsers cancel a sideways touch instead of ending it
  el.addEventListener('touchmove', e => { last = e.changedTouches[0]; }, { passive: true });
  el.addEventListener('touchcancel', () => { if (last) end({ changedTouches: [last] }); a = last = null; }, { passive: true });
}

// Everything on stage leans toward the mouse.
const aim = { x: 0, y: 0, tx: 0, ty: 0, on: false };
function lean() {
  aim.x += (aim.tx - aim.x) * .09; aim.y += (aim.ty - aim.y) * .09;
  for (const s of live) if (s.near) { s.el.style.setProperty('--mx', aim.x.toFixed(3)); s.el.style.setProperty('--my', aim.y.toFixed(3)); }
  if (Math.abs(aim.tx - aim.x) + Math.abs(aim.ty - aim.y) > .004) requestAnimationFrame(lean); else aim.on = false;
}
const aimAt = (x, y) => { aim.tx = Math.max(-1, Math.min(1, x)); aim.ty = Math.max(-1, Math.min(1, y)); if (!aim.on && live.length) { aim.on = true; requestAnimationFrame(lean); } };
addEventListener('pointermove', e => e.pointerType === 'mouse' && aimAt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
// Opening, home page only, once per visit, tap to skip: the logo blinks on the brand colour, climbs to the header and a round
// window opens on the page.
const LOGO = `<svg viewBox="0 0 600 200" aria-hidden="true"><g class="lg-bar"><rect x="98" y="94" width="150" height="12"/><rect x="352" y="94" width="150" height="12"/></g>${[[166, 20, 170], [142, 20, 132], [120, 18, 92]].map(([x, w, h], i) => `<g class="lg-p lg-l" style="--i:${i}"><rect x="${x}" y="${100 - h / 2}" width="${w}" height="${h}" rx="3"/></g><g class="lg-p lg-r" style="--i:${i}"><rect x="${600 - x - w}" y="${100 - h / 2}" width="${w}" height="${h}" rx="3"/></g>`).join('')}</svg><b>PF</b>`;
export function playIntro() {
  const KEY = 'pf_open';
  if (isStill()) return;
  try { if (!SHOW_ALL && sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch { return; }
  const root = document.documentElement, el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = `<div class="in-lime"></div><div class="in-logo">${LOGO}</div><button type="button" class="in-skip">Skip intro</button>`;
  document.body.append(el); root.classList.add('intro-on');
  let done = false;
  const finish = () => { if (done) return; done = true; root.classList.remove('intro-on'); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'both' }).onfinish = () => el.remove(); };
  const born = Date.now(); el.addEventListener('click', () => { if (Date.now() - born > 700) finish(); }); // the tap that starts it must not close it
  addEventListener('keydown', finish, { once: true });
  setTimeout(finish, 8000); // never trap anyone
  const q = s => el.querySelector(s), logo = q('.in-logo'), c = 'translate(-50%,-50%)';
  const A = (n, k, o) => n.animate(k, { fill: 'both', ...o });
  A(logo, [{ opacity: 0, transform: `${c} scale(.8)` }, { opacity: 1, transform: `${c} scale(1.04)`, offset: .7 }, { opacity: 1, transform: `${c} scale(1)` }], { duration: 620, delay: 250, easing: 'cubic-bezier(.2,.8,.2,1)' });
  A(logo, [{ opacity: 1 }, { opacity: .08 }, { opacity: 1 }], { duration: 520, delay: 1150, iterations: 2, fill: 'none', easing: 'ease-in-out' });
  setTimeout(() => { // the logo climbs to the header, the window opens on the page
    if (done) return;
    const to = document.querySelector('.header .logo')?.getBoundingClientRect(), from = logo.getBoundingClientRect();
    if (to) A(logo, [{ transform: `${c} scale(1)`, opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `${c} translate(${to.left + 32 - innerWidth / 2}px,${to.top + to.height / 2 - innerHeight / 2}px) scale(${(64 / from.width).toFixed(3)})`, opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)' });
    q('.in-skip').remove();
    const lime = q('.in-lime'), R = Math.hypot(innerWidth, innerHeight), cy = innerHeight * .58, t0 = performance.now() + 220;
    (function hole(now) {
      if (done) return;
      const k = Math.max(0, Math.min(1, (now - t0) / 1250)), s = k < .5 ? .2 * (1 - (1 - k / .5) ** 3) : .2 + .8 * ((k - .5) / .5) ** 2.2, rad = s * R;
      const m = `radial-gradient(circle at 50% ${cy}px, transparent ${rad}px, #000 ${rad + 1.5}px)`; lime.style.webkitMaskImage = m; lime.style.maskImage = m;
      if (k < 1) requestAnimationFrame(hole); else { done = true; root.classList.remove('intro-on'); el.remove(); }
    })(performance.now());
  }, 2550);
}

// Phones: the board and the dumbbell run on their own clock as soon as they are on screen, so a quick scroll never skips them.
const phone = matchMedia('(max-width: 820px)');
function autoPlay(s) {
  const el = s.el; let raf = 0, timer = 0, by = false;
  const stop = () => { cancelAnimationFrame(raf); clearInterval(timer); raf = timer = 0; };
  const start = () => {
    stop();
    if (s.board) { if (!by) timer = setInterval(() => setMuscle(el, MUSCLES[(MUSCLES.findIndex(m => m.id === el.dataset.m) + 1) % 4].id), 1500); return; }
    let t0 = 0; const run = now => { t0 ||= now; const k = Math.min(1, (now - t0) / 6200); paintBell(el, s.ticks, k); if (k < 1) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run);
  };
  if (s.board) el.addEventListener('touchstart', e => { if (e.target.closest('.b-keys, .b-stage')) { by = true; stop(); } }, { passive: true });
  else el.querySelector('.bell-stage').addEventListener('click', start);
  new IntersectionObserver(([x]) => x.isIntersecting ? start() : stop(), { threshold: .5 }).observe(el);
}

function startTouch(root) {
  const board = root.querySelector('[data-board]');
  if (board) {
    const next = n => { const i = MUSCLES.findIndex(m => m.id === board.dataset.m); setMuscle(board, MUSCLES[(i + n + 4) % 4].id); };
    const g = { side: dx => next(dx < 0 ? 1 : -1), tap: () => next(1) };
    flick(board.querySelector('.b-stage'), g); dragX(board.querySelector('.b-stage'), { end: dx => Math.abs(dx) > 30 && g.side(dx), tap: g.tap });
  }

  const bell = root.querySelector('.s-bell');
  if (bell) {
    const ticks = [...bell.querySelectorAll('.ticks i')]; let from = 0;
    const read = () => Number(bell.style.getPropertyValue('--p')) || (isStill() ? .8 : 0);
    dragX(bell.querySelector('.pin'), {
      move(dx) { if (!bell.dataset.hold) { from = read(); bell.dataset.hold = '1'; } paintBell(bell, ticks, Math.min(1, Math.max(0, from + dx / (innerWidth * .75)))); },
      end() { bell.dataset.hold = '2'; bell.dataset.y = scrollY; }
    });
  }

  const set = root.querySelector('.bands-img');
  if (set) set.addEventListener('click', () => {
    const far = [[-70, 40, -160], [-40, -60, 140], [30, 45, 200], [70, -30, -180], [-20, -80, 160]];
    set.querySelectorAll('.bp').forEach((b, i) => b.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${far[i][0]}% ${far[i][1]}%`, rotate: `${far[i][2]}deg`, offset: .42 }, { translate: '0 0', rotate: '0deg' }], { duration: isStill() ? 1 : 1100, easing: 'cubic-bezier(.4,0,.2,1)', delay: i * 40 }));
    set.querySelector('img').animate([{ scale: 1 }, { scale: 1.06, offset: .3 }, { scale: 1 }], { duration: isStill() ? 1 : 700, easing: 'ease-out' });
  });

  const btn = root.querySelector('[data-motion]');
  if (btn) { btn.hidden = !isStill(); ['click', 'pointerup'].forEach(ev => btn.addEventListener(ev, () => { if (!isStill()) return; try { localStorage.setItem(MOTION_KEY, '1'); } catch { /* private mode */ } try { sessionStorage.removeItem('pf_open'); } catch { /* private mode */ } document.documentElement.classList.add('motion'); dispatchEvent(new Event('pf:motion')); })); }
}
function paintBell(el, ticks, p) {
  el.style.setProperty('--p', p.toFixed(4));
  const n = Math.round(Math.min(1, p / .82) * 15);
  ticks.forEach((t, i) => t.classList.toggle('on', i < n)); el.classList.toggle('full', n === 15);
}

let turnTimer = 0, priceMap = new Map(), pathOf = s => s;
function turnTo(el, i) {
  const n = TURN.length; i = (i + n) % n;
  const cur = Number(el.dataset.s); if (i === cur) return;
  el.dataset.s = i;
  el.querySelectorAll('.hero-item').forEach((it, k) => {
    const d = ((k - i + n + 2) % n) - 2; const jump = Math.abs(d - Number(it.style.getPropertyValue('--d'))) > 1;
    if (jump) it.style.transition = 'none'; // the one that wraps round the back must not cross the stage
    it.style.setProperty('--d', d);
    if (jump) { it.offsetWidth; it.style.transition = ''; if (!isStill()) it.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 900); }
    it.classList.toggle('cur', !d);
    d ? it.setAttribute('aria-hidden', 'true') : it.removeAttribute('aria-hidden');
  });
  el.dataset.tone = TURN[i].tone; el.querySelectorAll('.stage-bg').forEach((b, k) => b.classList.toggle('on', k === i));
  const w = el.querySelector('[data-hero-word]');
  w.innerHTML = [...TURN[i].word].map((c, k) => `<i style="--k:${k}">${c}</i>`).join('');
  const now = el.querySelector('[data-hero-now]'); now.href = pathOf(TURN[i].slug);
  now.querySelector('[data-hero-name]').textContent = TURN[i].name;
  const pr = now.querySelector('[data-hero-price]'); pr.dataset.priceFor = TURN[i].slug; pr.textContent = priceMap.get(TURN[i].slug) || '';
  el.querySelectorAll('[data-go]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  document.body.classList.toggle('stage-light', TURN[i].tone !== 'dark');
}
function startTurn(el, path) {
  pathOf = path; clearInterval(turnTimer); document.body.classList.remove('stage-light');
  const go = (i, byHand) => { turnTo(el, i); if (byHand) { clearInterval(turnTimer); turnTimer = 0; } };
  const at = () => Number(el.dataset.s);
  el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.go), true)));
  const orbit = el.querySelector('.orbit');
  dragX(el.querySelector('.pin'), {
    move(dx) { orbit.classList.add('held'); orbit.style.setProperty('--drag', (dx / innerWidth * 42).toFixed(2)); },
    end(dx) { orbit.classList.remove('held'); orbit.style.setProperty('--drag', 0); if (Math.abs(dx) > 40) go(at() + (dx < 0 ? 1 : -1), true); },
    tap() { go(at() + 1, true); }
  });
  flick(el.querySelector('.pin'), { side: dx => go(at() + (dx < 0 ? 1 : -1), true), tap: () => go(at() + 1, true) });
  if (isStill()) return;
  turnTimer = setInterval(() => { if (!el.isConnected) return clearInterval(turnTimer); if (!document.hidden && !document.documentElement.classList.contains('intro-on') && Math.abs(el.getBoundingClientRect().top) < innerHeight * .25) go(at() + 1); }, 3800);
}

function frame() {
  ticking = false;
  const vh = innerHeight;
  for (const d of drifts) { const r = d.box.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) d.el.style.transform = `translateY(${((r.top + r.height / 2 - vh / 2) * d.k).toFixed(1)}px) rotate(${((r.top - vh / 2) * d.k * .22).toFixed(1)}deg)`; }
  for (const s of live) {
    const r = s.el.getBoundingClientRect();
    const near = r.bottom > 0 && r.top < vh; if (near !== s.near) { s.near = near; s.el.classList.toggle('near', near); }
    if (r.bottom < -vh || r.top > vh * 2) continue;
    // p: 0 to 1 while the scene is pinned. e: 0 to 1 while it enters from below.
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
    const e = Math.min(1, Math.max(0, 1 - r.top / vh));
    s.el.style.setProperty('--e', e.toFixed(4));
    if (s.el.dataset.hold) { if (s.el.dataset.hold === '1' || Math.abs(scrollY - s.el.dataset.y) < 40) continue; delete s.el.dataset.hold; s.n = -1; }
    if (s.auto) continue;
    if (s.ticks) { paintBell(s.el, s.ticks, p); continue; }
    s.el.style.setProperty('--p', p.toFixed(4));
    if (s.board) {
      const step = Math.min(3, Math.floor(p * 4));
      if (step !== s.step) { if (s.step !== undefined || step) setMuscle(s.el, MUSCLES[step].id); s.step = step; }
    }
  }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

export function startFilm(root, path = s => s) {
  live = [...root.querySelectorAll('[data-scene]')].map(el => ({ el, board: el.matches('[data-board]'), ticks: el.matches('.s-bell') ? [...el.querySelectorAll('.ticks i')] : null }));
  root.querySelectorAll('[data-board] .b-keys button').forEach(b => b.addEventListener('click', () => setMuscle(b.closest('[data-board]'), b.dataset.m)));
  const turn = root.querySelector('[data-turn]'); if (turn) startTurn(turn, path);
  startTouch(root);
  const whey = root.querySelector('[data-whey]'); if (whey) startWhey(whey, path);
  const colors = root.querySelector('[data-colors]'); if (colors) startColors(colors);
  root.querySelectorAll('video').forEach(v => { v.muted = true; if (isStill()) { v.removeAttribute('autoplay'); return; } new IntersectionObserver(([x]) => x.isIntersecting ? v.play().catch(() => {}) : v.pause(), { rootMargin: '20%' }).observe(v); });
  drifts = isStill() ? [] : [...root.querySelectorAll('[data-drift]')].map(el => ({ el, box: el.parentElement, k: Number(el.dataset.drift) }));
  if (isStill()) { live.forEach(s => { s.el.classList.add('still', 'full'); s.ticks?.forEach(t => t.classList.add('on')); }); live = []; return; }
  if (phone.matches) live.forEach(s => { if (s.board || s.ticks) { s.auto = true; autoPlay(s); } });
  frame();
}
export const priceText = slug => priceMap.get(slug) || '';
export function fillPrices(root, products) {
  const by = new Map(products.map(p => [p.slug, p]));
  products.forEach(p => priceMap.set(p.slug, p.inStock ? `${p.priceFrom ? 'From ' : ''}${p.price}` : 'Sold out'));
  if (products.length) root.querySelectorAll('[data-flavor]').forEach(b => { b.hidden = !by.has(b.dataset.slug); }); // only flavors the store sells
  root.querySelectorAll('[data-price-for]').forEach(el => {
    const p = by.get(el.dataset.priceFor);
    if (!p) return;
    el.textContent = p.inStock ? `${p.priceFrom ? 'From ' : ''}${p.price}` : 'Sold out';
  });
}

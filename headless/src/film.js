// The scroll film: each champion product is one lit scene. Scroll is the playhead (sets --p, 0 to 1, on every scene).
import './film.css';
import heroMan from './film/hero-man.webp';
import bellSide from './film/bell-side.webp';
import bellEnd from './film/bell-end.webp';
import dpHandle from './film/dp-handle.webp';
import dpTray from './film/dp-tray.webp';
import dpPlate from './film/dp-plate.webp';
import kitBoard from './film/kit-board.webp';
import kitBands from './film/kit-bands.webp';
import kitWheel from './film/kit-wheel.webp';
import barRoom from './film/bar-room.webp';
import barMan from './film/bar-man.webp';
import heroBar from './film/hero-bar.webp';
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
  bar: 'soozier-wall-mount-pull-up-bar-upper-body-training-workout-home-gym',
  bands: '11-fitness-workout-bands-sports-gym'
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
const TURN = [
  { slug: SLUGS.board, word: 'more.', name: 'Push-Up Board', src: heroMan, w: 962, h: 748, alt: 'Man doing a push-up on the push-up board' },
  { slug: SLUGS.bell, word: 'curls.', name: 'Adjustable Dumbbell', src: bellSide, w: 875, h: 519, alt: 'Adjustable dumbbell on its stand' },
  { slug: SLUGS.bar, word: 'pull-ups.', name: 'Pull-Up Bar', src: heroBar, w: 743, h: 1129, alt: 'Man doing a pull-up on the wall-mounted bar' }
];
const buy = (slug, path, label) => `<div class="f-buy"><a class="btn" href="${path(slug)}">${label}</a><span class="f-price" data-price-for="${slug}"></span></div>`;

// The ten plates that make up the dumbbell (supplier data: 0.6, 1.2, 2.2, 3.2 and 3.4 kg, two of each) and their relative size.
const PLATES = [['1.3', .72], ['2.6', .8], ['4.9', .94], ['7.1', 1], ['7.5', 1]];
export const kitArt = `<img class="ka ka-wheel" src="${kitWheel}" alt="Ab wheel" loading="lazy"><img class="ka ka-bands" src="${kitBands}" alt="Resistance band set" loading="lazy"><img class="ka ka-board" src="${kitBoard}" alt="Push-up board" loading="lazy">`;
export const drift = (k, cls) => `<img class="drift ${cls}" data-drift="${k}" src="${cls.includes('hd') ? dpHandle : dpPlate}" alt="" loading="lazy">`;

export const scenes = {
  hero: path => `
    <section class="scene s-hero" data-scene data-turn data-s="0" aria-label="PRIME FUEL">
      <div class="pin">
        <div class="stage-bg bg0" aria-hidden="true"></div><div class="stage-bg bg1" aria-hidden="true"></div><div class="stage-bg bg2" aria-hidden="true"></div>
        <h1 class="hero-type" aria-label="Built for more."><span class="ht-a" aria-hidden="true">Built for</span> <span class="ht-b" data-hero-word aria-hidden="true">more.</span></h1>
        <div class="orbit">${TURN.map((x, i) => `<div class="hero-item it${i}" style="--d:${i === 2 ? -1 : i}" ${i ? 'aria-hidden="true"' : ''}><img src="${x.src}" width="${x.w}" height="${x.h}" alt="${x.alt}" ${i ? 'decoding="async"' : 'fetchpriority="high"'} draggable="false"></div>`).join('')}</div>
        <div class="hero-foot">
          <a class="hero-now" data-hero-now href="${path(TURN[0].slug)}"><span data-hero-name>${TURN[0].name}</span> <b class="f-price" data-hero-price data-price-for="${TURN[0].slug}"></b></a>
          <div class="hero-cta"><a class="btn" href="#/shop/accessories">Shop home gym</a><a class="btn btn-ghost" href="#/shop">Shop all</a></div>
          <button type="button" class="motion-btn" data-motion hidden>Turn on motion</button>
          <div class="turn-keys" role="group" aria-label="Choose a product">${TURN.map((x, i) => `<button type="button" data-go="${i}" aria-label="${x.name}" aria-pressed="${!i}"><i></i></button>`).join('')}</div>
        </div>
      </div>
    </section>`,
  board: (path, buyable = true) => `
    <section class="scene s-board" data-scene data-board data-m="chest" aria-label="Push-up board">
      <div class="pin">
        <div class="f-copy"><h2>Move your hands.<br>Change the muscle.</h2></div>
        <div class="b-word" aria-live="polite"><span data-word>Chest</span></div>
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
  bar: (path, buyable = true) => `
    <section class="scene s-bar" data-scene aria-label="Pull-up bar">
      <div class="pin">
        <div class="bar-kick"><div class="bar-shot"><img class="bar-room" src="${barRoom}" width="1300" height="1300" alt="" loading="lazy"><img class="bar-man" src="${barMan}" width="1300" height="1300" alt="Man doing a pull-up on the wall-mounted bar at home" loading="lazy"></div></div>
        <div class="bar-flash" aria-hidden="true"></div>
        <p class="reps" aria-live="polite"><b data-reps>0</b> <span data-reps-label>reps. Tap him.</span></p>
        <div class="f-copy"><h2>Your wall is<br>the gym now.</h2><p>Pull-ups, chin-ups and hanging core work. It mounts once and takes no floor space.</p>${buyable ? buy(SLUGS.bar, path, 'Get the bar') : ''}</div>
      </div>
    </section>`,
  bands: (path, buyable = true) => `
    <section class="scene s-bands" data-scene aria-label="Resistance bands">
      <div class="pin">
        <div class="bands-type" aria-hidden="true">Eleven pieces</div>
        <div class="bands-img"><img src="${bands}" width="432" height="408" alt="Resistance band set with handles, ankle straps, door anchor and bag" loading="lazy">${[bp0, bp1, bp2, bp3, bp4].map((s, i) => `<img class="bp bp${i}" src="${s}" width="432" height="408" alt="" loading="lazy">`).join('')}</div>
        <div class="f-copy"><h2>Eleven pieces.<br>One bag.</h2><p>Five bands, two handles, two ankle straps, a door anchor and the bag that carries them.</p>${buyable ? buy(SLUGS.bands, path, 'Get the bands') : ''}</div>
      </div>
    </section>`
};
export const sceneFor = slug => Object.keys(SLUGS).find(k => SLUGS[k] === slug);

// Battery saver and "reduce motion" ask for a still page. We honour that, keep every touch gesture working,
// and offer a button to turn the motion on (remembered on this device).
const sys = matchMedia('(prefers-reduced-motion: reduce)');
const MOTION_KEY = 'pf_motion';
try { if (localStorage.getItem(MOTION_KEY) === '1') document.documentElement.classList.add('motion'); } catch { /* private mode */ }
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
function dragX(el, { move, end, tap }) {
  let x0 = null, y0 = 0, on = false;
  const stop = (e, ok) => { if (x0 === null) return; const dx = e.clientX - x0, was = on; x0 = null; on = false; if (was) end?.(ok ? dx : 0); else if (ok && Math.hypot(dx, e.clientY - y0) < 9) tap?.(e); };
  el.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { on = true; try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } }
    if (on) move?.(dx);
  });
  el.addEventListener('pointerup', e => stop(e, true));
  el.addEventListener('pointercancel', e => stop(e, false));
}

// Everything on stage leans toward the mouse; on phones that report it, toward the way the phone is tilted.
const aim = { x: 0, y: 0, tx: 0, ty: 0, on: false };
function lean() {
  aim.x += (aim.tx - aim.x) * .09; aim.y += (aim.ty - aim.y) * .09;
  for (const s of live) if (s.near) { s.el.style.setProperty('--mx', aim.x.toFixed(3)); s.el.style.setProperty('--my', aim.y.toFixed(3)); }
  if (Math.abs(aim.tx - aim.x) + Math.abs(aim.ty - aim.y) > .004) requestAnimationFrame(lean); else aim.on = false;
}
const aimAt = (x, y) => { aim.tx = Math.max(-1, Math.min(1, x)); aim.ty = Math.max(-1, Math.min(1, y)); if (!aim.on && live.length) { aim.on = true; requestAnimationFrame(lean); } };
addEventListener('pointermove', e => aimAt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
let tilt0 = null;
addEventListener('deviceorientation', e => { if (e.gamma === null) return; tilt0 ??= { g: e.gamma, b: e.beta }; tilt0.g += (e.gamma - tilt0.g) * .01; tilt0.b += (e.beta - tilt0.b) * .01; aimAt((e.gamma - tilt0.g) / 16, (e.beta - tilt0.b) / 16); });

// Opening: the logo's barbell gets loaded, then the plates pull the screen apart. Home page only, once per visit, tap to skip.
export function playIntro() {
  const KEY = 'pf_intro';
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch { return; }
  if (isStill()) return;
  const el = document.createElement('div');
  el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="ih ih-l"><div class="iw"><svg viewBox="0 0 600 200" aria-hidden="true"><rect class="ibar" x="98" y="94" width="150" height="12" fill="#c6ff00"/><rect class="ip ip0" x="166" y="15.0" width="20" height="170" rx="3" fill="#c6ff00"/><rect class="ip ip1" x="142" y="34.0" width="20" height="132" rx="3" fill="#d5d7d0"/><rect class="ip ip2" x="120" y="54.0" width="18" height="92" rx="3" fill="#8a8c86"/></svg></div></div><div class="ih ih-r"><div class="iw"><svg viewBox="0 0 600 200" aria-hidden="true"><rect class="ibar" x="352" y="94" width="150" height="12" fill="#c6ff00"/><rect class="ip ip0" x="414" y="15.0" width="20" height="170" rx="3" fill="#c6ff00"/><rect class="ip ip1" x="438" y="34.0" width="20" height="132" rx="3" fill="#d5d7d0"/><rect class="ip ip2" x="462" y="54.0" width="18" height="92" rx="3" fill="#8a8c86"/></svg></div></div><div class="ilogo"><b>PF</b><span>Prime Fuel</span></div>`;
  document.body.append(el);
  document.documentElement.classList.add('intro-on');
  const open = () => { if (el.classList.contains('open')) return; el.classList.add('open'); document.documentElement.classList.remove('intro-on'); setTimeout(() => el.remove(), 900); };
  const t = setTimeout(open, 1650);
  el.addEventListener('pointerdown', () => { clearTimeout(t); open(); });
  addEventListener('wheel', open, { once: true, passive: true }); addEventListener('keydown', open, { once: true });
}

function startTouch(root) {
  const board = root.querySelector('[data-board]');
  if (board) dragX(board.querySelector('.b-stage'), { move() {}, end(dx) { if (Math.abs(dx) < 30) return; const i = MUSCLES.findIndex(m => m.id === board.dataset.m); setMuscle(board, MUSCLES[(i + (dx < 0 ? 1 : 3)) % 4].id); }, tap(e) { const i = MUSCLES.findIndex(m => m.id === board.dataset.m); setMuscle(board, MUSCLES[(i + 1) % 4].id); } });

  const bell = root.querySelector('.s-bell');
  if (bell) {
    const ticks = [...bell.querySelectorAll('.ticks i')]; let from = 0;
    const read = () => Number(bell.style.getPropertyValue('--p')) || (isStill() ? .8 : 0);
    dragX(bell.querySelector('.pin'), {
      move(dx) { if (!bell.dataset.hold) { from = read(); bell.dataset.hold = '1'; } paintBell(bell, ticks, Math.min(1, Math.max(0, from + dx / (innerWidth * .75)))); },
      end() { bell.dataset.hold = '2'; bell.dataset.y = scrollY; }
    });
  }

  const bar = root.querySelector('.s-bar');
  if (bar) {
    const out = bar.querySelector('[data-reps]'); let n = 0;
    bar.querySelector('.pin').addEventListener('click', e => {
      if (e.target.closest('a')) return;
      n = n >= 10 ? 1 : n + 1; out.textContent = n;
      bar.querySelector('[data-reps-label]').textContent = n === 1 ? 'rep' : n === 10 ? 'reps. Done.' : 'reps';
      const o = { duration: 620, easing: 'cubic-bezier(.3,0,.2,1)' };
      if (!isStill()) { bar.querySelector('.bar-kick').animate([{ transform: 'none' }, { transform: 'translateY(5.5%) scale(1.03)', offset: .4 }, { transform: 'none' }], o); }
      bar.querySelector('.bar-flash').animate([{ opacity: .5 }, { opacity: 0 }], { duration: 420 });
      out.parentElement.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    });
  }

  const set = root.querySelector('.bands-img');
  if (set) set.addEventListener('click', () => {
    const far = [[-70, 40, -160], [-40, -60, 140], [30, 45, 200], [70, -30, -180], [-20, -80, 160]];
    set.querySelectorAll('.bp').forEach((b, i) => b.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${far[i][0]}% ${far[i][1]}%`, rotate: `${far[i][2]}deg`, offset: .42 }, { translate: '0 0', rotate: '0deg' }], { duration: isStill() ? 1 : 1100, easing: 'cubic-bezier(.4,0,.2,1)', delay: i * 40 }));
    set.querySelector('img').animate([{ scale: 1 }, { scale: 1.06, offset: .3 }, { scale: 1 }], { duration: isStill() ? 1 : 700, easing: 'ease-out' });
  });

  const btn = root.querySelector('[data-motion]');
  if (btn) { btn.hidden = !isStill(); ['click', 'pointerup'].forEach(ev => btn.addEventListener(ev, () => { if (!isStill()) return; try { localStorage.setItem(MOTION_KEY, '1'); } catch { /* private mode */ } document.documentElement.classList.add('motion'); dispatchEvent(new Event('pf:motion')); })); }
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
    const d = ((k - i + n + 1) % n) - 1; const jump = Math.abs(d - Number(it.style.getPropertyValue('--d'))) > 1;
    if (jump) it.style.transition = 'none'; // the one that wraps round the back must not cross the stage
    it.style.setProperty('--d', d);
    if (jump) { it.offsetWidth; it.style.transition = ''; if (!isStill()) it.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], 900); }
    d ? it.setAttribute('aria-hidden', 'true') : it.removeAttribute('aria-hidden');
  });
  const w = el.querySelector('[data-hero-word]');
  w.innerHTML = [...TURN[i].word].map((c, k) => `<i style="--k:${k}">${c}</i>`).join('');
  const now = el.querySelector('[data-hero-now]'); now.href = pathOf(TURN[i].slug);
  now.querySelector('[data-hero-name]').textContent = TURN[i].name;
  const pr = now.querySelector('[data-hero-price]'); pr.dataset.priceFor = TURN[i].slug; pr.textContent = priceMap.get(TURN[i].slug) || '';
  el.querySelectorAll('[data-go]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  document.body.classList.toggle('stage-light', i !== 0);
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
  if (isStill()) return;
  turnTimer = setInterval(() => { if (!el.isConnected) return clearInterval(turnTimer); if (!document.hidden && scrollY < innerHeight * .25) go(at() + 1); }, 3800);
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
  drifts = isStill() ? [] : [...root.querySelectorAll('[data-drift]')].map(el => ({ el, box: el.parentElement, k: Number(el.dataset.drift) }));
  if (isStill()) { live.forEach(s => { s.el.classList.add('still', 'full'); s.ticks?.forEach(t => t.classList.add('on')); }); live = []; return; }
  frame();
}
export function fillPrices(root, products) {
  const by = new Map(products.map(p => [p.slug, p]));
  products.forEach(p => priceMap.set(p.slug, p.inStock ? `${p.priceFrom ? 'From ' : ''}${p.price}` : 'Sold out'));
  root.querySelectorAll('[data-price-for]').forEach(el => {
    const p = by.get(el.dataset.priceFor);
    if (!p) return;
    el.textContent = p.inStock ? `${p.priceFrom ? 'From ' : ''}${p.price}` : 'Sold out';
  });
}

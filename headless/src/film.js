// The scroll film: each champion product is one lit scene. Scroll is the playhead (sets --p, 0 to 1, on every scene).
import './film.css';
import heroMan from './film/hero-man.webp';
import bellSide from './film/bell-side.webp';
import bellEnd from './film/bell-end.webp';
import barRoom from './film/bar-room.webp';
import barMan from './film/bar-man.webp';
import bands from './film/bands.webp';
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

const buy = (slug, path, label) => `<div class="f-buy"><a class="btn" href="${path(slug)}">${label}</a><span class="f-price" data-price-for="${slug}"></span></div>`;

export const scenes = {
  hero: path => `
    <section class="scene s-hero" data-scene aria-label="PRIME FUEL">
      <div class="pin">
        <div class="f-light" aria-hidden="true"></div>
        <h1 class="hero-type"><span class="ht-a">Built for</span> <span class="ht-b">more.</span></h1>
        <img class="hero-man" src="${heroMan}" width="962" height="748" alt="Man doing a push-up on the PRIME FUEL push-up board" fetchpriority="high">
        <div class="hero-foot">
          <p>No gym membership needed. Strength gear that fits at home.</p>
          <div class="hero-cta"><a class="btn" href="#/shop/accessories">Shop home gym</a><a class="btn btn-ghost" href="#/shop">Shop all</a></div>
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
        <div class="bell-stage"><img class="bell-end" src="${bellEnd}" width="430" height="679" alt="" loading="lazy"><img class="bell-side" src="${bellSide}" width="875" height="519" alt="Adjustable dumbbell on its stand" loading="lazy"></div>
        <div class="meter"><b>5.5<small>lb</small></b><div class="ticks" aria-hidden="true">${Array.from({ length: 15 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><b class="hi">53<small>lb</small></b></div>
        ${buyable ? buy(SLUGS.bell, path, 'Get the dumbbell') : ''}
      </div>
    </section>`,
  bar: (path, buyable = true) => `
    <section class="scene s-bar" data-scene aria-label="Pull-up bar">
      <div class="pin">
        <div class="bar-shot"><img class="bar-room" src="${barRoom}" width="1300" height="1300" alt="" loading="lazy"><img class="bar-man" src="${barMan}" width="1300" height="1300" alt="Man doing a pull-up on the wall-mounted bar at home" loading="lazy"></div>
        <div class="f-copy"><h2>Your wall is<br>the gym now.</h2><p>Pull-ups, chin-ups and hanging core work. It mounts once and takes no floor space.</p>${buyable ? buy(SLUGS.bar, path, 'Get the bar') : ''}</div>
      </div>
    </section>`,
  bands: (path, buyable = true) => `
    <section class="scene s-bands" data-scene aria-label="Resistance bands">
      <div class="pin">
        <div class="bands-type" aria-hidden="true">Eleven pieces</div>
        <img class="bands-img" src="${bands}" width="432" height="408" alt="Resistance band set with handles, ankle straps, door anchor and bag" loading="lazy">
        <div class="f-copy"><h2>Eleven pieces.<br>One bag.</h2><p>Five bands, two handles, two ankle straps, a door anchor and the bag that carries them.</p>${buyable ? buy(SLUGS.bands, path, 'Get the bands') : ''}</div>
      </div>
    </section>`
};
export const sceneFor = slug => Object.keys(SLUGS).find(k => SLUGS[k] === slug);

const still = matchMedia('(prefers-reduced-motion: reduce)');
let live = [], ticking = false;

function setMuscle(el, id) {
  if (el.dataset.m === id) return;
  el.dataset.m = id;
  const word = el.querySelector('[data-word]');
  word.textContent = MUSCLES.find(m => m.id === id).name;
  if (!still.matches) word.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  el.querySelectorAll('.b-keys button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === id)));
}

function frame() {
  ticking = false;
  const vh = innerHeight;
  for (const s of live) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) continue;
    // p: 0 to 1 while the scene is pinned. e: 0 to 1 while it enters from below.
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
    const e = Math.min(1, Math.max(0, 1 - r.top / vh));
    s.el.style.setProperty('--p', p.toFixed(4));
    s.el.style.setProperty('--e', e.toFixed(4));
    if (s.board) {
      const step = Math.min(3, Math.floor(p * 4));
      if (step !== s.step) { if (s.step !== undefined || step) setMuscle(s.el, MUSCLES[step].id); s.step = step; }
    }
    if (s.ticks) { const n = Math.round(Math.min(1, p / .8) * 15); if (n !== s.n) { s.n = n; s.ticks.forEach((t, i) => t.classList.toggle('on', i < n)); s.el.classList.toggle('full', n === 15); } }
  }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

export function startFilm(root, products = []) {
  live = [...root.querySelectorAll('[data-scene]')].map(el => ({ el, board: el.matches('[data-board]'), ticks: el.matches('.s-bell') ? [...el.querySelectorAll('.ticks i')] : null }));
  root.querySelectorAll('[data-board] .b-keys button').forEach(b => b.addEventListener('click', () => setMuscle(b.closest('[data-board]'), b.dataset.m)));
  fillPrices(root, products);
  if (still.matches) { live.forEach(s => { s.el.classList.add('still', 'full'); s.ticks?.forEach(t => t.classList.add('on')); }); live = []; return; }
  frame();
}
export function fillPrices(root, products) {
  const by = new Map(products.map(p => [p.slug, p]));
  root.querySelectorAll('[data-price-for]').forEach(el => {
    const p = by.get(el.dataset.priceFor);
    if (!p) return;
    el.textContent = p.inStock ? `${p.priceFrom ? 'From ' : ''}${p.price}` : 'Sold out';
  });
}

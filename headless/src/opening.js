// Opening film of the home page. It plays the search on its own, then follows the scroll.
// Drawn on a canvas in two layouts: portrait (phones) and landscape (computers). Prices come from the live catalog.
import './opening.css';
import wFlow from './film/w-flow.webp';
import wGrey from './film/w-grey.webp';
import wGreen from './film/w-mint.webp';
import wOrange from './film/w-orange.webp';
import legs from './film/legs.webp';
import fz0 from './film/fz0.webp';
import fz1 from './film/fz1.webp';
import fz2 from './film/fz2.webp';
import fz3 from './film/fz3.webp';
import mJacket from './film/m-jacket.webp';
import mTank1 from './film/m-tank1.webp';
import mTank3 from './film/m-tank3.webp';
import mComp from './film/m-comp.webp';

const SRC = { wFlow, wGrey, wGreen, wOrange, legs, fz0, fz1, fz2, fz3, mJacket, mTank1, mTank3, mComp };
// Only products that are on sale and have a supplier (since Jan 2027: women's and men's activewear).
const SL = { legs: 'elevate-scrunch-booty-high-waisted-seamless-leggings', zip: 'flex-fit-zip-jumpsuit', mjacket: 'slim-fit-dry-fit-jacket-for-men-one-piece', flow: 'fit-flow-set' };
const LIME = '#C6FF00', INK = '#0a0a0a', OFF = '#f1f3ec', UI = '"Inter Variable", system-ui, sans-serif';
const KEY = 'pf_opening', T0 = 1.9, END = 15.4; // the scroll plays the film from T0 to END (seconds)

let slugs, priceOf = () => '', x, land = false, x0 = 0, y0 = 0, x1 = 0, y1 = 0, BW = 0, BH = 0, autoT = 0;
const I = {};

// ---------------------------------------------------------------- helpers
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), P = (t, a, b) => cl((t - a) / (b - a)), L = (a, b, k) => a + (b - a) * k;
const io = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, oe = k => k >= 1 ? 1 : 1 - 2 ** (-10 * k), ie = k => k <= 0 ? 0 : 2 ** (10 * k - 10), oc = k => 1 - (1 - k) ** 3;
const sp = (t, f = 2.1, d = 6.5) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t);
const rr = (cx, cy, w, h, r) => { x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
const circ = (cx, cy, r) => { x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, 7); };
const bg = c => { x.fillStyle = c; x.fillRect(x0 - 2, y0 - 2, BW + 4, BH + 4); };
const txt = (s, cx, cy, size, col, f = 'Anton', al = 'center', w = '') => { x.font = `${w} ${size}px ${f}`; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillStyle = col; x.fillText(s, cx, cy); };
const at = (cx, cy, s, f, rot = 0) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); f(); x.restore(); };
const img = (n, cx, cy, w, { rot = 0, sx = 1, a = 1 } = {}) => { const i = I[n]; if (!i) return; const h = w * i.height / i.width; x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(rot); x.scale(sx, 1); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); };
// A group drawn around (px, py) in portrait moves to (lx, ly) at scale s in landscape.
const G = (px, py, lx, ly, s, f) => { x.save(); if (land) { x.translate(lx, ly); x.scale(s, s); x.translate(-px, -py); } f(); x.restore(); };
const sheet = (k, r, f) => { x.save(); x.beginPath(); x.roundRect(x0 - 4, y0 + BH * (1 - k), BW + 8, BH + 300, [r, r, 0, 0]); x.clip(); f(); x.restore(); };
const dots = (c, r) => { x.fillStyle = c; for (let py = Math.ceil(y0 / 72) * 72; py < y1; py += 72) for (let px = Math.ceil(x0 / 72) * 72; px < x1; px += 72) x.fillRect(px - r, py - r, r * 2, r * 2); };
const S = (c, w = 8) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
// Words rise out of a mask, one after the other.
function rise(s, cx, base, size, col, t, t0, out = 1e9) {
  x.font = `${size}px Anton`;
  const ws = s.split(' '), sw = x.measureText(' ').width, wd = ws.map(w => x.measureText(w).width);
  let X = cx - (wd.reduce((a, b) => a + b, 0) + sw * (ws.length - 1)) / 2;
  x.save(); x.beginPath(); x.rect(-4000, base - size * 1.02, 8000, size * 1.12); x.clip();
  ws.forEach((w, i) => { const k = oe(P(t, t0 + i * .07, t0 + i * .07 + .6)), o = ie(P(t, out + i * .03, out + i * .03 + .3)); txt(w, X, base + size * 1.15 * (1 - k) - size * 1.2 * o, size, col, 'Anton', 'left'); X += wd[i] + sw; });
  x.restore();
}
const line = (...p) => { x.beginPath(); p.forEach(q => { x.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]); }); x.stroke(); };
const ICONS = [
  () => line([-18, 0, 18, 0], [-22, -24, -22, 24], [22, -24, 22, 24], [-37, -13, -37, 13], [37, -13, 37, 13]),
  () => { circ(0, 13, 23); x.stroke(); x.beginPath(); x.moveTo(-14, -6); x.lineTo(-17, -24); x.quadraticCurveTo(-17, -34, -7, -34); x.lineTo(7, -34); x.quadraticCurveTo(17, -34, 17, -24); x.lineTo(14, -6); x.stroke(); },
  () => { rr(0, 9, 34, 50, 9); x.stroke(); line([-9, -16, -9, -32, 9, -32, 9, -16], [-17, 6, 0, 6]); },
  () => line([7, -36, -19, 5, -1, 5, -7, 36, 19, -6, 1, -6, 7, -36]),
  () => { x.beginPath(); x.moveTo(0, 31); x.bezierCurveTo(-48, 0, -34, -34, -14, -30); x.quadraticCurveTo(-4, -28, 0, -17); x.quadraticCurveTo(4, -28, 14, -30); x.bezierCurveTo(34, -34, 48, 0, 0, 31); x.stroke(); },
  () => { x.beginPath(); [[-37, -17], [-29, 0], [-20, -4], [-20, 32], [20, 32], [20, -4], [29, 0], [37, -17], [14, -30]].reduce((_, q) => x.lineTo(...q), x.moveTo(-14, -30)); x.quadraticCurveTo(0, -16, -14, -30); x.stroke(); },
  () => { circ(0, 4, 27); x.stroke(); line([0, -10, 0, 4, 11, 10], [-8, -36, 8, -36]); },
  () => line([-34, 22, -12, -2, 4, 12, 33, -22], [13, -23, 33, -22, 33, -2])
];
const cursor = (cx, cy, s) => at(cx, cy, s, () => { x.beginPath(); [[0, 74], [18, 58], [31, 88], [45, 82], [32, 53], [56, 51]].reduce((_, q) => x.lineTo(...q), x.moveTo(0, 0)); x.closePath(); x.fillStyle = '#fff'; x.fill(); S(INK, 5); x.stroke(); });

// ---------------------------------------------------------------- A: the search bar
const BY = 930, BX = 908;
const world = () => land ? [960 + (BX - 540), 560 + (BY - 780)] : [BX, BY];
function search(t) {
  bg(INK); x.globalAlpha = .1; dots('#cfcfcf', 2); x.globalAlpha = 1;
  G(540, 780, 960, 560, 1, () => {
    const z = 1 + .05 * io(P(t, .4, 2.1)) + .55 * ie(P(t, 2.05, 2.6));
    x.save(); x.translate(BX, BY); x.scale(z, z); x.translate(-BX, -BY);
    x.fillStyle = LIME;
    const R = t * 760 - 60;
    if (t < 3) for (let j = -12; j < 14; j++) for (let i = -10; i < 11; i++) { const px = i * 72, py = j * 72, w = 1 - Math.abs(Math.hypot(px, py) - R) / 210; if (w <= 0) continue; x.globalAlpha = .75 * w * Math.exp(-t * .7); circ(540 + px, BY + py, 2.4 + 5 * w); x.fill(); }
    x.globalAlpha = 1;
    rise('WHAT ARE YOU', 540, 610, 150, '#fff', t, -.2); rise('TRAINING FOR?', 540, 775, 150, LIME, t, -.05);
    const w = L(150, 890, sp(t + .09, 1.5, 6)), h = 150, g = x.createConicGradient(t * 3.4, 540, BY);
    [[0, 0], [.3, .15], [.52, 1], [.6, 1], [.66, 1], [.8, 0], [1, 0]].forEach(([o, a], i) => g.addColorStop(o, i === 4 ? '#fff' : `rgba(198,255,0,${a})`));
    x.strokeStyle = g; x.globalAlpha = .09; for (let i = 1; i < 7; i++) { rr(540, BY, w, h, 75); x.lineWidth = i * 15; x.stroke(); } x.globalAlpha = 1;
    rr(540, BY, w, h, 75); x.fillStyle = '#161616'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#3a3a3a'; x.stroke(); x.strokeStyle = g; x.lineWidth = 7; x.stroke();
    x.globalAlpha = P(t, .25, .5); S('#cfcfcf', 7); circ(168, BY - 6, 20); x.stroke(); line([183, BY + 9, 198, BY + 24]);
    const q = 'a new fit for 2027', s = q.slice(0, Math.floor(P(t, .5, 1.85) * q.length + .001));
    txt(s || 'Search your goal', 230, BY + 20, 58, s ? '#fff' : '#8b8b8b', UI, 'left', '600');
    x.fillStyle = LIME; x.fillRect(234 + (s ? x.measureText(s).width : 0), BY - 32, 5, 64); x.globalAlpha = 1;
    const act = t > 1.75, pr = 1 - .16 * Math.sin(Math.PI * P(t, 2.3, 2.52));
    at(BX, BY, cl(sp(t - .2), 0, 2) * pr, () => { circ(0, 0, 54); x.fillStyle = act ? LIME : '#3a3a3a'; x.fill(); S(act ? INK : '#cfcfcf', 9); line([-18, 0, 18, 0], [3, -16, 18, 0, 3, 16]); });
    const ck = io(P(t, 1.92, 2.28)); if (t > 1.92 && t < 2.62) cursor(L(1180, BX + 4, ck), L(1420, BY + 8, ck), pr);
    x.restore();
    const e = io(P(t, 2.5, 3)); if (e > 0) { circ(BX, BY, L(54 * z, 3000, e * e)); x.fillStyle = LIME; x.fill(); }
  });
}

// ---------------------------------------------------------------- B: the wall of icons
function wall(t) {
  bg(LIME);
  const u = t - 2.72, gx = 208, gy = 180, suck = ie(P(t, 4.2, 4.72)), [ox, oy] = world(), mx = land ? 960 : 540, my = land ? 540 : 900;
  for (let j = Math.floor(y0 / gy); j <= y1 / gy + 1; j++) for (let i = Math.floor(x0 / gx) - 1; i <= x1 / gx + 1; i++) {
    let px = i * gx + (j & 1 ? gx / 2 : 0) - 20 + u * 26 * (j & 1 ? 1 : -1), py = j * gy;
    const d0 = Math.hypot(px - ox, py - oy), d = Math.hypot(px - mx, py - my); let s = sp(u - d0 / 3600, 1.8, 6); if (s <= 0) continue;
    s *= 1 + .26 * Math.sin(cl((u * 1500 - 560 - d) / 260) * Math.PI);
    const kk = cl(suck * (1.5 - d / 3200)); px = L(px, mx, kk); py = L(py, my, kk); s *= 1 - .85 * kk;
    const m = ((i + j * 2) % 5 + 5) % 5, f = m === 1 ? '#fff' : m === 3 ? '#8fbf00' : INK;
    at(px, py, s, () => { circ(0, 0, 92); x.fillStyle = f; x.fill(); S(f === INK ? LIME : INK, 8); ICONS[((i * 3 + j * 5) % 8 + 8) % 8](); }, .5 * Math.max(0, 1 - u * 2 + d0 / 1800));
  }
  const k = sp(t - 3.25, 1.7, 6.5); if (k <= 0) return;
  const w = L(180, 900, k) * (1 - suck) + 230 * suck, grow = io(P(t, 4.62, 5));
  if (grow > 0) { circ(mx, my, L(115, 2600, grow * grow)); x.fillStyle = INK; x.fill(); return; }
  rr(mx, my, w + 26, 256, 140); x.fillStyle = LIME; x.fill(); rr(mx, my, w, 230, 120); x.fillStyle = INK; x.fill();
  x.save(); x.clip(); x.globalAlpha = 1 - P(t, 4.25, 4.4); rise('YOUR NEW FIT', mx, my + 43, 118, LIME, t, 3.35); x.restore();
}

// A photo on a rounded card with a soft shadow (the photo fills the card).
function card(n, cx, cy, w, h, { rot = 0, sx = 1, a = 1, sc = 1 } = {}) {
  const i = I[n]; x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(rot); x.scale(sx * sc, sc);
  x.fillStyle = 'rgba(0,0,0,.28)'; rr(0, 26, w, h, 44); x.fill(); rr(0, 0, w, h, 44); x.fillStyle = '#e7e5ec'; x.fill();
  if (i) { x.save(); x.clip(); const k = Math.max(w / i.width, h / i.height); x.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); x.restore(); }
  x.restore();
}

// ---------------------------------------------------------------- C: women, the zip jumpsuit fans out in its colours
const ZIP = ['fz0', 'fz1', 'fz2', 'fz3'];
let CW = 640, CH = 800; // cards are bigger on phones (set in draw)
function women(t) {
  bg(INK);
  const slam = t - 6, sh = slam > 0 ? Math.exp(-slam * 11) * 22 : 0, DY = land ? 1170 : 1290;
  x.save(); x.translate(Math.sin(slam * 90) * sh, Math.cos(slam * 70) * sh);
  G(540, DY, 1380, 600, .92, () => {
    const gl = x.createRadialGradient(540, 1130, 40, 540, 1130, 800); gl.addColorStop(0, '#2c3320'); gl.addColorStop(1, 'rgba(10,10,10,0)'); x.globalAlpha = cl((t - 4.85) * 2); x.fillStyle = gl; x.fillRect(-300, 300, 1700, 1700); x.globalAlpha = 1;
    if (slam < 0) {
      for (let n = 3; n >= 0; n--) { // four colours fly in as a fan, then close into one card
        const a = 4.95 + (3 - n) * .09, k = oe(P(t, a, a + .5)), c = ie(P(t, 5.5, 5.98)); if (t < a) continue;
        const d = n - 1.5, X = L(540 + d * (land ? 300 : 190), 540, c), Y = L(DY + 1500, DY + Math.abs(d) * 40, k) - Math.abs(d) * 40 * c;
        card(ZIP[n], X, Y, CW, CH, { rot: L(d * .2 + (1 - k) * d * .4, 0, c), sc: L(.82, 1, c) });
      }
    } else {
      x.globalAlpha = .55; x.fillStyle = '#000'; x.beginPath(); x.ellipse(540, DY + CH / 2 + 60, 360, 30, 0, 0, 7); x.fill(); x.globalAlpha = 1;
      const st = Math.max(0, Math.floor((t - 6.2) / .3)), q = t - 6.2 - st * .3, n = t < 6.2 ? 0 : (st + 1) % 4;
      card(ZIP[n], 540, DY + Math.sin(t * 2.2) * 8, CW, CH, { sc: 1 + .06 * Math.exp(-slam * 7) * Math.cos(slam * 16), sx: t < 6.2 ? 1 : L(.08, 1, oe(P(q, 0, .16))) });
      if (slam < .4) { const r = oc(slam / .4); S(LIME, 26 * (1 - r)); x.globalAlpha = 1 - r; rr(540, DY, L(CW, CW * 1.5, r), L(CH, CH * 1.5, r), 60); x.stroke(); x.globalAlpha = 1; }
    }
  });
  G(540, 500, 500, 490, 1.12, () => { rise('ONE ZIP.', 540, 330, 150, '#fff', t, 5, 5.72); rise('8 COLORS.', 540, 330, 150, LIME, t, 6); });
  x.restore();
}

// ---------------------------------------------------------------- D: men, a deck of training gear
const MEN = [['mJacket', 'JACKETS', '#1c8f3c'], ['mTank1', 'TANKS', '#2f6bff'], ['mTank3', 'BLACK', '#0a0a0a'], ['mComp', 'LAYERS', '#e23b46']];
function men(t) {
  bg(OFF); dots('#d9ddcf', 3);
  const idx = cl(Math.floor((t - 7.75) / .5), -1, 3), k0 = t - 7.75 - idx * .5, b = sp(t - 7.5, 1.4, 5.5);
  G(540, 440, 490, 470, 1, () => {
    rise('TRAIN IN', 540, 330, 120, INK, t, 7.5); if (idx < 0) return;
    x.save(); x.beginPath(); x.rect(-600, 372, 2280, 275); x.clip(); const k = oe(P(k0, 0, .32));
    if (idx > 0) txt(MEN[idx - 1][1], 540, 600 - 270 * k, 205, MEN[idx - 1][2]); txt(MEN[idx][1], 540, 600 + 280 * (1 - k), 205, MEN[idx][2]); x.restore();
  });
  G(540, 1090, 1375, 590, .8, () => {
    const top = Math.max(0, idx);
    for (let i = 0; i <= top; i++) {
      const a = 7.75 + i * .5, k = i ? oe(P(t, a - .1, a + .3)) : 1, d = top - i, dk = i < top ? oe(P(t, 7.75 + top * .5 - .1, 7.75 + top * .5 + .3)) : 0, dd = d - 1 + dk;
      const X = i ? L(1500, 540, k) : 540, Y = (i ? 0 : L(1700, 0, b)) + (land ? 1060 : 1230);
      card(MEN[i][0], X - Math.max(0, dd) * 80, Y - Math.max(0, dd) * 24, CW, CH, { rot: (1 - k) * .35 - Math.max(0, dd) * .08, sc: 1 - Math.max(0, dd) * .06, a: 1 - Math.max(0, dd) * .25 });
    }
  });
}

// ---------------------------------------------------------------- E: activewear
const LOOKS = [['wGrey', '#d5d8d2'], ['wGreen', '#7fdccb'], ['wOrange', '#ff9a63']], CUT = [9.7, 10.125, 10.5, 10.875];
function wear(t) {
  bg(INK); const mx = land ? 960 : 540, my = land ? 590 : 960;
  LOOKS.forEach(([n, c], i) => {
    if (t < CUT[i]) return; const k = io(P(t, CUT[i], CUT[i] + .32));
    sheet(k, 160 * (1 - k), () => { bg(c); txt('MOVE', mx, land ? 900 : 900 + (1 - k) * 300, land ? 900 : 520, 'rgba(255,255,255,.55)'); const off = (1 - sp(t - CUT[i] - .05, 1.5, 6)) * 500;
      // the orange photo is cropped at the hair, so its top edge stays outside the screen
      if (i === 2) { const w = Math.max(land ? 480 : 735, 0), h = w * 940 / 368; img(n, mx, y0 - 6 + h / 2 + off, w); } else img(n, mx, my + off, land ? 365 : 560); });
  });
  if (t < CUT[3]) return;
  x.save(); circ(mx, my + 40, 2300 * io(P(t, CUT[3], CUT[3] + .4)) ** 1.4); x.clip(); bg(LIME);
  x.font = '400px Anton'; const fw = x.measureText('FLOW').width + 70, rows = Math.ceil(BH / 430) + 1, r0 = land ? 0 : Math.floor((y0 - 480) / 430);
  for (let r = r0; r < r0 + rows + 1; r++) { const off = ((t - 10.7) * 150 * (r % 2 ? 1 : -1)) % fw; x.globalAlpha = (land ? r === 0 || r === 1 : r === 1 || r === 2) ? 1 : .16; for (let X = Math.floor(x0 / fw) - 1; X * fw < x1 + fw; X++) txt('FLOW', X * fw + off + 200, (land ? 500 : 480) + r * 430, 400, INK); }
  x.globalAlpha = 1; const w = land ? 495 : 700, gh = Math.exp(-(t - CUT[3] - .35) * 3.2);
  if (t > CUT[3] + .3 && gh > .02) for (let g = 3; g > 0; g--) img('wFlow', mx + g * 110 * gh * (g % 2 ? 1 : -1), my, w, { a: .2 * gh });
  img('wFlow', mx, my + (1 - sp(t - CUT[3] - .1, 1.3, 5.5)) * 900, w, { rot: Math.sin(t * 2) * .012 });
  x.restore();
}

// ---------------------------------------------------------------- F: the bag fills up
const ITEMS = [['legs', 'Scrunch Leggings', 'legs', 120], ['mJacket', 'Training Jacket', 'mjacket', 206], ['wFlow', 'Fit Flow Set', 'flow', 86], ['fz0', 'Zip Jumpsuit', 'zip', 206]];
function phone(t) {
  bg(INK); x.globalAlpha = .2; dots('#cfcfcf', 2); x.globalAlpha = 1;
  const u = t - 12.2, z = 1 + .1 * io(P(t, 12.9, 13.5));
  if (land) { rise('GEAR UP.', 560, 520, 250, '#fff', t, 12.35); rise('SHOW UP.', 560, 800, 250, LIME, t, 12.5); }
  G(540, 940, 1400, 585, .62, () => at(540, L(2900, 940, sp(u, 1.4, 6)), z, () => {
    x.globalAlpha = .035; x.fillStyle = LIME; for (let i = 1; i < 7; i++) { rr(0, 0, 760 + i * 28, 1420 + i * 28, 110 + i * 14); x.fill(); } x.globalAlpha = 1;
    rr(0, 0, 760, 1420, 110); x.fillStyle = '#262626'; x.fill(); rr(0, 0, 724, 1384, 92); x.fillStyle = OFF; x.fill(); x.save(); x.clip();
    rr(0, -640, 170, 34, 20); x.fillStyle = INK; x.fill(); txt('PRIME FUEL', -310, -525, 66, INK, 'Anton', 'left');
    const n = [0, 1, 2, 3].filter(i => t > 12.95 + i * .13).length;
    S(INK, 7); at(270, -548, 1, () => { line([-26, -14, 26, -14, 22, 30, -22, 30, -26, -14]); x.beginPath(); x.moveTo(-13, -14); x.quadraticCurveTo(-13, -36, 0, -36); x.quadraticCurveTo(13, -36, 13, -14); x.stroke(); if (n) { circ(30, -26, 23); x.fillStyle = LIME; x.fill(); txt(n, 30, -14, 33, INK, UI, 'center', '800'); } });
    ITEMS.forEach((p, i) => {
      const y = -355 + i * 232 + (1 - oe(P(u, .18 + i * .07, .75 + i * .07))) * 600; rr(0, y, 650, 208, 44); x.fillStyle = '#fff'; x.fill(); rr(-210, y, 206, 184, 34); x.fillStyle = '#e6e9de'; x.fill();
      x.save(); x.clip(); img(p[0], -210, y, p[3]); x.restore(); txt(p[1], -88, y - 10, 39, INK, UI, 'left', '700'); txt(priceOf(SL[p[2]]), -88, y + 48, 38, '#5a5f52', UI, 'left', '600');
      const o = 12.95 + i * .13, on = t > o; at(262, y + 48, 1 + .3 * (on ? Math.exp(-(t - o) * 12) : 0), () => { circ(0, 0, 34); x.fillStyle = on ? LIME : INK; x.fill(); S(on ? INK : '#fff', 7); on ? line([-13, 1, -3, 11, 14, -9]) : line([-12, 0, 12, 0], [0, -12, 0, 12]); });
    });
    const cy = L(900, 596, oe(P(u, .45, .95))); rr(0, cy, 650, 124, 62); x.fillStyle = INK; x.fill(); txt('Checkout', 0, cy + 17, 48, LIME, UI, 'center', '700'); x.restore();
  }));
  const e = io(P(t, 13.5, 13.95)); if (e <= 0) return;
  const s = land ? .62 * z : z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  rr(L(land ? 1400 : 540, mx, e), L(land ? 585 + 596 * s : 940 + 596 * z, my, e), L(650 * s, BW + 60, e), L(124 * s, BH + 60, e), L(68, 0, e)); x.fillStyle = LIME; x.fill();
}

// ---------------------------------------------------------------- G: the logo
function logo(t) {
  bg(LIME); G(540, 960, 960, 480, .85, () => {
    const g = x.createRadialGradient(540, 860, 0, 540, 860, 900); g.addColorStop(0, '#e9ff94'); g.addColorStop(1, 'rgba(198,255,0,0)'); x.fillStyle = g; x.fillRect(-400, -100, 1880, 1920);
    const hit = t - 14.5, sh = hit > 0 ? Math.exp(-hit * 12) * 16 : 0;
    at(540 + Math.sin(hit * 80) * sh, 820, 1.72, () => {
      x.fillStyle = INK; const b = oe(P(t, 13.85, 14.2)); x.fillRect(-52 - 150 * b, -6, 150 * b, 12); x.fillRect(52, -6, 150 * b, 12);
      [[166, 20, 170], [142, 20, 132], [120, 18, 92]].forEach(([X, w, h], i) => { if (t < 14.02 + i * .1) return; const o = (1 - ie(P(t, 14.02 + i * .1, 14.3 + i * .1))) * 420; for (const s of [-1, 1]) { rr(s * (300 - X - w / 2 + o), 0, w, h, 3); x.fill(); } });
      const p = sp(t - 14, 2, 7); if (p > 0) { x.save(); x.transform(1, 0, -.158, 1, 0, 0); x.scale(p, p); txt('PF', 0, 60, 150, INK); x.restore(); }
    });
    rise('PRIME FUEL', 540, 1190, 190, INK, t, 14.4); const m = oe(P(t, 14.65, 15.2)); x.globalAlpha = m; x.letterSpacing = '14px'; txt('BUILT FOR MORE', 547, 1285, 50, INK, UI, 'center', '700'); x.letterSpacing = '0px'; x.globalAlpha = 1;
  });
}

function draw(t) {
  CW = land ? 640 : 780; CH = land ? 800 : 975;
  if (t < 3) search(t); else if (t < 5) wall(t); else if (t < 7.4) women(t);
  else if (t < 7.85) { const k = io(P(t, 7.4, 7.85)); women(t); sheet(k, 140 * (1 - k * k), () => men(t)); }
  else if (t < 9.7) men(t); else if (t < 10.05) { const k = io(P(t, 9.7, 10.02)); men(t); sheet(k, 140 * (1 - k), () => wear(t)); }
  else if (t < 12.15) wear(t); else if (t < 12.5) { wear(t); x.save(); circ((x0 + x1) / 2, (y0 + y1) / 2, 2300 * io(P(t, 12.15, 12.48)) ** 1.4); x.clip(); phone(t); x.restore(); }
  else if (t < 13.95) phone(t); else logo(t);
}

// ---------------------------------------------------------------- page
const all = /[?&]motion=1\b/.test(location.search);
const mark = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ } };
export function openingHtml(isStill) {
  const C = CanvasRenderingContext2D.prototype;
  if (isStill || !C.roundRect || !C.createConicGradient) return ''; // reduced motion and old browsers go straight to the store
  try { if (!all && sessionStorage.getItem(KEY)) return ''; } catch { /* private mode */ }
  return `<section class="op" data-op aria-label="PRIME FUEL opening film"><div class="op-pin"><canvas aria-hidden="true"></canvas>
    <a class="btn op-cta" data-op-cta href="#/shop"></a>
    <div class="op-end" data-op-end><a class="btn" href="#/shop/women">Shop women</a><a class="btn" href="#/shop/men">Shop men</a></div>
    <div class="op-foot"><span data-op-hint>Scroll to play</span><button type="button" data-op-skip>Skip to the store</button></div></div></section>`;
}
export function startOpening(root, { slugs: sl, price, path }) {
  const el = root.querySelector('[data-op]'); if (!el) return;
  slugs = sl; priceOf = s => price(s) || '';
  const cv = el.querySelector('canvas'), pin = el.querySelector('.op-pin'), cta = el.querySelector('[data-op-cta]'), end = el.querySelector('[data-op-end]'), hint = el.querySelector('[data-op-hint]'), foot = el.querySelector('.op-foot'), skip = el.querySelector('[data-op-skip]');
  x = cv.getContext('2d', { alpha: false });
  const LINKS = [[5.9, 7.5, 'Shop the zip jumpsuit', path(SL.zip), SL.zip, 'l'], [7.9, 9.7, 'Shop men', '#/shop/men', '', 'l'], [11, 12.2, 'Shop the Fit Flow Set', path(SL.flow), SL.flow, 'r']];
  let cur = autoT, last = -1, prev = 0, near = true, raf = 0, sel, done = false, tf = 1, sig = '';
  const size = () => {
    const w = pin.clientWidth, h = pin.clientHeight, k = Math.min(devicePixelRatio || 1, (w > h ? 1600 : 900) / w);
    land = w > h; const s = land ? Math.min(w / 1920, h / 1080) : Math.min(w / 1080, h / 1620), mx = land ? 960 : 540, my = land ? 540 : 950;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); BW = w / s; BH = h / s; x0 = mx - BW / 2; x1 = mx + BW / 2; y0 = my - BH / 2; y1 = my + BH / 2; tf = s * k; last = -1; wake();
  };
  const tick = now => {
    raf = 0; if (!el.isConnected) return void ro.disconnect(); if (!near) return;
    const dt = Math.min(.05, prev ? (now - prev) / 1000 : .016); prev = now;
    const r = el.getBoundingClientRect(), p = cl(-r.top / Math.max(1, r.height - innerHeight));
    if (autoT < T0 && !document.documentElement.classList.contains('intro-on')) autoT = Math.min(T0, autoT + dt * (p > .01 ? 4 : 1));
    const goal = autoT < T0 ? autoT : L(T0, END, p); cur += (goal - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(goal - cur) < .002) cur = goal;
    const ps = Object.values(SL).map(priceOf).join(); if (ps !== sig) { sig = ps; last = -1; sel = null; }
    foot.style.transform = r.top > 0 ? `translateY(${-r.top}px)` : ''; // the promo bar pushes the first screen down
    if (cur !== last) {
      last = cur; x.setTransform(tf, 0, 0, tf, -x0 * tf, -y0 * tf); x.globalAlpha = 1; draw(cur);
      const n = LINKS.find(c => cur >= c[0] && cur < c[1]); if (n !== sel) { sel = n; cta.classList.toggle('on', !!n); if (n) { const pr = n[4] ? priceOf(n[4]) : ''; cta.textContent = n[2] + (pr ? ` · ${pr.replace('From', 'from')}` : ''); cta.href = n[3]; cta.dataset.at = n[5]; } }
      end.classList.toggle('on', cur > 14.7); hint.classList.toggle('off', cur > 2.4); skip.classList.toggle('off', cur > 14.7); el.classList.toggle('lit', (cur > 2.9 && cur < 4.9) || (cur > 7.75 && cur < 12.3) || cur > 13.8);
      if (cur > 14.7 && !done) { done = true; mark(); }
    }
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && near) { prev = 0; raf = requestAnimationFrame(tick); } };
  const ro = new ResizeObserver(size); ro.observe(pin);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }).observe(el);
  skip.addEventListener('click', () => { mark(); scrollTo({ top: el.nextElementSibling.offsetTop, behavior: 'instant' }); });
  el.addEventListener('click', e => { if (e.target.closest('a')) mark(); });
  const redraw = () => { last = -1; wake(); };
  Promise.all([document.fonts.load('100px Anton'), document.fonts.load('600 60px "Inter Variable"'), document.fonts.load('700 60px "Inter Variable"')]).then(redraw).catch(() => {});
  for (const [n, src] of Object.entries(SRC)) { if (I[n]) continue; const i = new Image(); i.onload = () => { I[n] = i; redraw(); }; i.src = src; }
  size();
}

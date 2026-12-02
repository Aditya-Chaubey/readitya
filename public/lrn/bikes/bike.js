/* lrn · No.31 · Bike Lore — core: helpers, bike renderer, hero, chrome */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = (x, d = 0) => x.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function once(el, fn, th = .35) { if (!el) return; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function vis(el, fn) { if (!el) return; new IntersectionObserver(es => fn(es[0].isIntersecting), { threshold: .05 }).observe(el); }
function mk(cv, h, hm) { // responsive canvas
  const c = typeof cv === 'string' ? $(cv) : cv; const ctx = c.getContext('2d');
  const o = { c, ctx, W: 0, H: 0, draw: null };
  const fit = () => { const W = c.parentElement.clientWidth; const H = W < 620 && hm ? hm : h; const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = W; o.H = H; o.draw && o.draw(); };
  new ResizeObserver(fit).observe(c.parentElement); fit(); return o;
}
function chips(box, items, cur, cb) {
  box.innerHTML = items.map((t, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === cur}" data-i="${i}">${t}</button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', box).forEach(x => x.setAttribute('aria-checked', x === b)); cb(+b.dataset.i); });
}
let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ═══════════ THE BIKE RENDERER (units: mm, rear axle at 0,0, y down) ═══════════ */
const BIKES = {
  road:    { rw: 336, tw: 26, F: [990, 0], BB: [410, 70], ST: [262, -430], HT: [800, -482], HB: [842, -340], S: [205, -622], stem: [792, -512], H: [892, -505], bar: 'drop', col: '#e3262f', disc: 1 },
  gravel:  { rw: 352, tw: 42, F: [1025, 0], BB: [420, 72], ST: [270, -420], HT: [815, -492], HB: [858, -347], S: [212, -614], stem: [806, -524], H: [902, -514], bar: 'flare', col: '#13a05c', disc: 1 },
  hardtail:{ rw: 372, tw: 60, knob: 1, F: [1160, 0], BB: [445, 55], ST: [330, -320], HT: [912, -528], HB: [952, -400], S: [262, -648], stem: [906, -548], H: [968, -566], bar: 'riser', col: '#ff7a2f', sus: 1, disc: 1 },
  fullsus: { rw: 372, tw: 62, knob: 1, F: [1190, 0], BB: [450, 50], ST: [335, -315], HT: [930, -530], HB: [970, -402], S: [266, -650], stem: [924, -550], H: [986, -568], bar: 'riser', col: '#7a5cff', sus: 1, rear: 1, disc: 1 },
  hybrid:  { rw: 340, tw: 36, F: [1030, 0], BB: [420, 70], ST: [270, -440], HT: [836, -540], HB: [872, -382], S: [214, -632], stem: [828, -568], H: [906, -578], bar: 'flat', col: '#5b93f0', disc: 1 },
  folding: { rw: 205, tw: 34, F: [935, 0], BB: [430, 40], fold: 1, ST: [380, -205], HT: [860, -300], HB: [880, -230], S: [318, -760], stem: [850, -760], H: [850, -800], bar: 'fold', col: '#e3262f' },
  touring: { rw: 340, tw: 36, F: [1045, 0], BB: [455, 72], ST: [305, -440], HT: [855, -500], HB: [895, -356], S: [246, -628], stem: [846, -534], H: [940, -526], bar: 'drop', col: '#2f6e5c', racks: 1, fenders: 1 },
  fixie:   { rw: 336, tw: 24, deep: 1, F: [985, 0], BB: [405, 66], ST: [258, -438], HT: [800, -470], HB: [840, -330], S: [202, -628], stem: [794, -490], H: [900, -492], bar: 'bull', col: '#17181a', fixed: 1, nobrake: 1 },
  bmx:     { rw: 255, tw: 52, knob: 1, F: [880, 0], BB: [385, -5], ST: [305, -250], HT: [765, -360], HB: [790, -252], S: [262, -330], stem: [770, -400], H: [735, -575], bar: 'bmx', col: '#7fd0c3', fixed: 1 },
  ebike:   { rw: 340, tw: 42, F: [1050, 0], BB: [430, 66], ST: [290, -400], HT: [850, -545], HB: [888, -380], S: [228, -630], stem: [842, -572], H: [920, -584], bar: 'flat', col: '#3a3f47', batt: 1, motor: 1, disc: 1, fenders: 1 },
  roadster:{ rw: 356, tw: 40, F: [1125, 0], BB: [470, 60], ST: [338, -510], HT: [925, -566], HB: [962, -392], S: [300, -650], stem: [925, -630], H: [828, -650], bar: 'swept', col: '#1b1b1b', pin: 1, carrier: 1, guard: 1, fenders: 1, rod: 1, fixed: 1, double: 1 },
  boom:    { rw: 350, tw: 30, F: [1090, 0], BB: [460, 60], ST: [320, -500], HT: [900, -540], HB: [940, -380], S: [290, -650], stem: [900, -600], H: [830, -630], bar: 'swept', col: '#3b2b22', fixed: 1, nobrake: 1, wood: 1 },
  steel:   { rw: 336, tw: 24, F: [995, 0], BB: [410, 70], ST: [258, -452], HT: [800, -462], HB: [842, -322], S: [200, -630], stem: [790, -500], H: [882, -496], bar: 'drop', col: '#7fd0c3', thin: 1, fixed: 0, lug: 1 },
  aero:    { rw: 336, tw: 28, deep: 1, F: [990, 0], BB: [410, 70], ST: [282, -398], HT: [800, -482], HB: [842, -340], S: [205, -622], stem: [794, -506], H: [892, -500], bar: 'drop', col: '#17181a', thick: 1, disc: 1, accent: '#e3262f' },
  mtb81:   { rw: 335, tw: 54, knob: 1, F: [1085, 0], BB: [455, 40], ST: [318, -440], HT: [880, -500], HB: [918, -372], S: [255, -640], stem: [880, -540], H: [928, -556], bar: 'mtbflat', col: '#b8452f' },
  rover:   { rw: 330, tw: 12, solid: 1, F: [1060, 0], BB: [470, 40], rover: 1, ST: [380, -380], HT: [905, -520], HB: [930, -400], S: [340, -640], stem: [905, -600], H: [860, -630], bar: 'swept', col: '#2a2a2a', fixed: 1, nobrake: 1 },
};
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = v => Math.hypot(v[0], v[1]);
const nrm = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const P = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const ln = (a, b, c, w, x = '') => `<path d="M${P(a)}L${P(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>`;

function wheelSVG(cx, g, cls) {
  const r = g.rw, tw = g.tw, rim = r - tw - (g.deep ? 26 : 5), spokes = g.deep ? 18 : (g.wood ? 12 : 16);
  let s = `<g transform="translate(${cx} 0)">`;
  if (g.fenders) s += `<path d="M${-(r + 12) * Math.cos(.35)} ${-(r + 12) * Math.sin(.35)} A ${r + 12} ${r + 12} 0 0 1 ${(r + 12) * Math.cos(.35)} ${-(r + 12) * Math.sin(.35)}" stroke="${g.col === '#1b1b1b' ? '#222' : '#555'}" stroke-width="12" fill="none" transform="rotate(${cx ? -20 : 10})"/>`;
  s += `<circle r="${r - tw / 2}" fill="none" stroke="${g.solid ? '#333' : '#1d1d1d'}" stroke-width="${tw}"/>`;
  if (g.knob) s += `<circle r="${r - 3}" fill="none" stroke="#1d1d1d" stroke-width="12" stroke-dasharray="14 12"/>`;
  s += `<g class="${cls}">`;
  if (g.deep) s += `<circle r="${rim}" fill="none" stroke="#2a2c30" stroke-width="52"/>`; else s += `<circle r="${rim}" fill="none" stroke="${g.wood ? '#a0703c' : '#a7adb5'}" stroke-width="${g.wood ? 22 : 11}"/>`;
  const ir = g.deep ? rim - 26 : rim - 6;
  for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2; s += `<path d="M${(24 * Math.cos(a + .5)).toFixed(1)} ${(24 * Math.sin(a + .5)).toFixed(1)}L${(ir * Math.cos(a)).toFixed(1)} ${(ir * Math.sin(a)).toFixed(1)}" stroke="${g.wood ? '#8a5a2c' : '#c4c9cf'}" stroke-width="${g.wood ? 12 : 3.5}"/>`; }
  if (g.disc) s += `<circle r="80" fill="none" stroke="#9ea4ab" stroke-width="7"/>`;
  s += `</g><circle r="${g.motor && cx === 0 ? 70 : 26}" fill="#3a3d42" stroke="#111" stroke-width="4"/></g>`;
  return s;
}
/* bike(type|geo, {crank, wheelR, wheelF, scale, ground}) → svg string; wheel/crank groups carry classes for animation */
function bike(t, o = {}) {
  const g = typeof t === 'string' ? BIKES[t] : t; const R = [0, 0], F = g.F, BB = g.BB, ST = g.ST, HT = g.HT, HB = g.HB, S = g.S;
  const c = g.col, tw = g.thin ? 15 : g.thick ? 34 : 22, chainR = g.bmx ? 70 : 98, cogR = g.fixed ? 40 : 36;
  const cr = o.crank ?? 0.6, tag = o.tag || '';
  let s = '';
  // rear wheel, front wheel
  s += `<g class="wR${tag}">` + wheelSVG(0, g, 'sp') + '</g>';
  s += `<g class="wF${tag}">` + wheelSVG(F[0], g, 'sp') + '</g>';
  // rack + panniers (rear)
  if (g.racks || g.carrier) { const top = -g.rw - 55; s += ln([-120, top], [220, top], '#333', 12) + ln([-80, top], [0, 0], '#333', 8) + ln([200, top], [ST[0] - 10, ST[1] + 40], '#333', 8); if (g.racks) s += `<rect x="-200" y="${top + 6}" width="230" height="250" rx="34" fill="#c0392b" stroke="#111" stroke-width="6"/><rect x="${F[0] - 110}" y="${-g.rw + 70}" width="170" height="190" rx="28" fill="#c0392b" stroke="#111" stroke-width="6"/>` + ln([F[0] - 120, -g.rw + 60], [F[0] + 80, -g.rw + 60], '#333', 10); }
  // drivetrain: chainring, chain, cog
  const ch = (a, b, ra, rb) => { const d = sub(b, a), L = len(d), u = nrm(d), k = (ra - rb) / L, sn = Math.sqrt(Math.max(0, 1 - k * k)); const n1 = [u[0] * k - u[1] * sn, u[1] * k + u[0] * sn], n2 = [u[0] * k + u[1] * sn, u[1] * k - u[0] * sn];
    return ln(add(a, n1, ra), add(b, n1, rb), '#4b4f55', 9) + ln(add(a, n2, ra), add(b, n2, rb), '#4b4f55', 9); };
  s += `<circle cx="0" cy="0" r="${cogR}" fill="none" stroke="#6d737a" stroke-width="16"/>` + (g.fixed ? '' : `<circle cx="0" cy="0" r="${cogR + 22}" fill="none" stroke="#7d838a" stroke-width="7"/>`);
  s += ch(BB, R, chainR, cogR);
  if (!g.fixed) s += `<path d="M18 30 L36 100 L8 150" stroke="#2b2e33" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="36" cy="100" r="12" fill="#2b2e33"/><circle cx="8" cy="150" r="12" fill="#2b2e33"/>`;
  if (g.guard) s += `<path d="M${BB[0] + 110} ${BB[1] - 40} A 115 115 0 0 1 ${BB[0] + 60} ${BB[1] + 90} L 0 ${cogR + 18} L 0 ${-cogR - 18} Z" fill="#111" stroke="#c9a54a" stroke-width="5"/>`;
  // frame
  const fr = [];
  if (g.fold) { fr.push(ln(R, BB, c, tw), ln(R, [ST[0] - 20, ST[1] + 20], c, tw - 6), ln(BB, ST, c, tw), ln(ST, HB, c, tw + 14), ln(ST, add(S, [0, 70]), '#b9bec4', 18)); }
  else if (g.rover) { fr.push(`<path d="M${P(HT)} Q ${P([620, -360])} ${P(BB)}" stroke="${c}" stroke-width="${tw}" fill="none" stroke-linecap="round"/>`, ln(BB, R, c, tw - 4), ln(R, [470, -300], c, tw - 6), ln([470, -300], [540, -250], c, tw - 4), ln([470, -300], add(S, [0, 50]), c, tw - 6)); }
  else {
    fr.push(ln(R, BB, c, tw - 4), ln(R, ST, c, tw - 6), ln(BB, ST, c, tw), ln(ST, HT, c, tw), ln(BB, HB, c, tw + 3), ln(HB, HT, c, tw + 8));
    if (g.double) fr.push(ln(add(ST, [10, 80]), add(HB, [-5, -30]), c, tw - 6));
    if (g.rear) fr.push(ln([BB[0] + 40, BB[1] - 90], [ST[0] + 120, ST[1] + 60], '#e6e6e6', 30), ln([ST[0] + 120, ST[1] + 60], [ST[0] + 260, ST[1] + 20], '#444', 18));
    if (g.batt) { const a = add(BB, nrm(sub(HB, BB)), 70), b = add(BB, nrm(sub(HB, BB)), 400); fr.push(ln(a, b, '#7fd0c3', 64), ln(a, b, '#2b2e33', 44)); }
    if (g.pin) fr.push(ln(BB, HB, '#c9a54a', 3), ln(ST, HT, '#c9a54a', 3));
    if (g.accent) fr.push(ln(add(BB, nrm(sub(HB, BB)), 150), add(BB, nrm(sub(HB, BB)), 290), g.accent, tw + 3));
    if (g.lug) fr.push(`<circle cx="${HT[0]}" cy="${HT[1]}" r="18" fill="#c9cdd2"/><circle cx="${ST[0]}" cy="${ST[1]}" r="16" fill="#c9cdd2"/><circle cx="${BB[0]}" cy="${BB[1]}" r="30" fill="#c9cdd2"/>`);
  }
  s += fr.join('');
  // fork
  const ax = nrm(sub(HB, HT)), ctl = add(HB, ax, g.fold ? 120 : 260);
  if (g.sus) s += ln(HB, add(HB, ax, 230), '#2b2e33', 44) + ln(add(HB, ax, 30), add(HB, ax, 200), '#d8dadd', 30) + ln(add(HB, ax, 200), F, '#2b2e33', 40);
  else s += `<path d="M${P(HB)} Q ${P(ctl)} ${P(F)}" stroke="${g.fold ? c : g.thick ? '#17181a' : c}" stroke-width="${tw - 2}" fill="none" stroke-linecap="round"/>`;
  if (g.rod) s += ln(add(HB, ax, 40), [F[0] - 10, -g.rw + 30], '#888', 5);
  // seatpost + saddle
  if (!g.fold) s += ln(ST, S, '#b9bec4', 18);
  const sad = g.bar === 'swept' || g.wood ? `<path d="M${S[0] - 90} ${S[1] - 6} Q ${S[0] - 70} ${S[1] - 40} ${S[0] + 10} ${S[1] - 34} L ${S[0] + 110} ${S[1] - 22} Q ${S[0] + 40} ${S[1] + 8} ${S[0] - 90} ${S[1] - 6}Z" fill="#5a3a22" stroke="#111" stroke-width="5"/>` + (g.wood || g.rover ? '' : `<path d="M${S[0] - 70} ${S[1]} q 15 30 0 50 q -15 20 0 40" stroke="#888" stroke-width="7" fill="none"/>`)
    : `<path d="M${S[0] - 120} ${S[1] - 18} Q ${S[0] - 110} ${S[1] - 42} ${S[0] - 40} ${S[1] - 38} L ${S[0] + 150} ${S[1] - 22} Q ${S[0] + 40} ${S[1] + 2} ${S[0] - 120} ${S[1] - 18}Z" fill="#141414"/>`;
  s += sad;
  // stem + bars
  const H = g.H, st = g.stem;
  if (g.bar !== 'fold') s += ln(HT, st, '#2b2e33', 22);
  if (g.bar === 'drop') s += ln(st, H, '#2b2e33', 20) + `<path d="M${P(H)} q 62 -2 68 42 q 4 36 -30 52 q -30 16 -16 58 q 14 28 -40 24" stroke="#2b2e33" stroke-width="22" fill="none" stroke-linecap="round"/>` + (g.nobrake ? '' : `<path d="M${H[0] + 50} ${H[1] - 6} q 26 6 24 50 l -10 50" stroke="#3a3d42" stroke-width="26" fill="none" stroke-linecap="round"/>`);
  else if (g.bar === 'flare') s += ln(st, H, '#2b2e33', 20) + `<path d="M${P(H)} q 54 -2 60 40 q 4 34 -24 56 q -22 20 -4 60 q 14 26 -46 20" stroke="#2b2e33" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${H[0] + 46} ${H[1] - 6} q 26 6 24 50 l -8 46" stroke="#3a3d42" stroke-width="26" fill="none" stroke-linecap="round"/>`;
  else if (g.bar === 'bull') s += ln(st, H, '#2b2e33', 20) + `<path d="M${P(H)} q 40 0 70 -40 q 20 -26 50 -24" stroke="#d9d4c7" stroke-width="24" fill="none" stroke-linecap="round"/>`;
  else if (g.bar === 'flat' || g.bar === 'mtbflat') s += ln(st, H, '#2b2e33', 22) + ln(add(H, [-20, 0]), add(H, [20, 0]), '#111', 34) + `<path d="M${H[0] - 6} ${H[1] - 10} l 34 30" stroke="#3a3d42" stroke-width="10" stroke-linecap="round"/>`;
  else if (g.bar === 'riser') s += ln(st, [H[0] - 10, H[1] + 22], '#2b2e33', 26) + `<path d="M${H[0] - 30} ${H[1] + 20} q 20 -2 30 -24" stroke="#2b2e33" stroke-width="20" fill="none" stroke-linecap="round"/>` + ln(add(H, [-24, -8]), add(H, [18, 6]), '#111', 36);
  else if (g.bar === 'swept') s += `<path d="M${P(st)} q 60 -30 40 -60 q -40 -40 -110 -20 L ${P(H)}" stroke="#2b2e33" stroke-width="18" fill="none" stroke-linecap="round"/>` + ln(add(H, [-30, 0]), add(H, [10, 0]), '#111', 30);
  else if (g.bar === 'bmx') s += ln(st, [st[0] - 20, st[1] - 30], '#2b2e33', 26) + `<path d="M${st[0] - 20} ${st[1] - 30} L ${H[0]} ${H[1]}" stroke="#2b2e33" stroke-width="22" stroke-linecap="round"/>` + ln([st[0] - 30, st[1] - 120], [H[0] + 20, H[1] + 70], '#2b2e33', 14) + ln(add(H, [-20, 0]), add(H, [20, 0]), '#111', 32);
  else if (g.bar === 'fold') s += ln(HB, [H[0] + 10, H[1] + 40], '#b9bec4', 22) + ln(add(H, [-30, 30]), add(H, [30, 30]), '#111', 30);
  if (!g.nobrake && !g.disc && !g.rod) s += `<circle cx="${F[0] - g.rw * .28}" cy="${-g.rw + 18}" r="16" fill="#555"/>`;
  if (g.disc) s += `<rect x="${F[0] - 95}" y="-40" width="44" height="30" rx="8" fill="#2b2e33"/><rect x="-60" y="${-75}" width="40" height="30" rx="8" fill="#2b2e33" transform="rotate(30)"/>`;
  // crank + pedals (animated group)
  s += `<g class="crk${tag}" transform="translate(${BB[0]} ${BB[1]}) rotate(${(cr * 180 / Math.PI).toFixed(1)})">`;
  s += `<circle r="${chainR}" fill="none" stroke="#8b9198" stroke-width="12"/>` + (g.fixed || g.bmx ? '' : `<circle r="${chainR - 20}" fill="none" stroke="#8b9198" stroke-width="7"/>`) + `<circle r="22" fill="#2b2e33"/>`;
  s += `<path d="M0 0L172 0" stroke="#3a3d42" stroke-width="26" stroke-linecap="round"/><rect x="152" y="-12" width="58" height="24" rx="6" fill="#111" class="pd"/>`;
  s += `</g>`;
  if (g.motor) s += `<circle cx="0" cy="0" r="74" fill="none" stroke="#7fd0c3" stroke-width="10"/>`;
  return s;
}
/* rider: legs via 2-link IK */
function knee(hip, ank, L1, L2, fwd = 1) {
  const d = sub(ank, hip), D = clamp(len(d), Math.abs(L1 - L2) + 1, L1 + L2 - .5); const u = nrm(d);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const m = add(hip, u, a); return [m[0] - u[1] * h * fwd, m[1] + u[0] * h * fwd];
}
function riderSVG(g, cr, o = {}) {
  const S = g.S, BB = g.BB, L1 = o.L1 || 440, L2 = o.L2 || 440, jersey = o.jersey || '#ffd400', skin = '#c8906a';
  const hip = add(S, [25, -45]), sh = o.sh || add(hip, [300, -420]), hand = o.hand || add(g.H, [60, 0]);
  const leg = a => { const p = add(BB, [172 * Math.cos(a), 172 * Math.sin(a)]); const ank = add(p, [-62, -66]); const k = knee(hip, ank, L1, L2, 1); return { p, ank, k }; };
  const far = leg(cr + Math.PI), nr = leg(cr);
  const lg = (l, col, sk) => ln(hip, l.k, col, 92) + ln(l.k, l.ank, sk, 64) + ln(l.ank, add(l.p, [70, 6]), '#111', 40);
  let s = lg(far, '#0d0d0e', '#a8775a');
  s += ln(hip, sh, jersey, 150) + `<path d="M${P(add(hip, [-30, 20]))} L ${P(add(hip, [90, -60]))}" stroke="#111" stroke-width="120" stroke-linecap="round"/>`;
  const el = knee(sh, hand, 290, 290, -1);
  s += lg(nr, '#141414', skin);
  s += ln(sh, el, jersey, 74) + ln(el, hand, skin, 52);
  const head = add(sh, [110, -150]);
  s += ln(sh, add(head, [-20, 40]), skin, 60) + `<circle cx="${head[0]}" cy="${head[1]}" r="95" fill="${skin}"/><path d="M${head[0] - 120} ${head[1] - 10} Q ${head[0] - 90} ${head[1] - 150} ${head[0] + 40} ${head[1] - 120} Q ${head[0] + 130} ${head[1] - 90} ${head[0] + 120} ${head[1] - 20} Z" fill="${o.helmet || '#fff'}" stroke="#111" stroke-width="10"/><path d="M${head[0] + 30} ${head[1] - 4} l 80 6" stroke="#111" stroke-width="26" stroke-linecap="round"/>`;
  return { s, nr, far, hip };
}
/* custom early machines */
function earlySVG(kind) {
  if (kind === 'drais') return `<g><g class="wR"><circle r="330" fill="none" stroke="#7a4b23" stroke-width="30"/>${[...Array(10)].map((_, i) => { const a = i / 10 * 6.283; return `<path d="M0 0L${330 * Math.cos(a)} ${330 * Math.sin(a)}" stroke="#7a4b23" stroke-width="16"/>`; }).join('')}<circle r="40" fill="#5a3518"/></g><g transform="translate(1000 0)" class="wF"><circle r="330" fill="none" stroke="#7a4b23" stroke-width="30"/>${[...Array(10)].map((_, i) => { const a = i / 10 * 6.283; return `<path d="M0 0L${330 * Math.cos(a)} ${330 * Math.sin(a)}" stroke="#7a4b23" stroke-width="16"/>`; }).join('')}<circle r="40" fill="#5a3518"/></g>
    <path d="M-60 -60 L 120 -430 L 860 -430 L 1000 0" stroke="#b07a3a" stroke-width="54" fill="none" stroke-linejoin="round"/><path d="M120 -430 L 0 0" stroke="#b07a3a" stroke-width="40"/><path d="M900 -440 L 860 -620 L 960 -640" stroke="#7a4b23" stroke-width="26" fill="none" stroke-linecap="round"/><rect x="330" y="-500" width="260" height="70" rx="30" fill="#6b2f22"/><path d="M640 -430 l 60 -90 l 60 90" stroke="#7a4b23" stroke-width="20" fill="none"/></g>`;
  if (kind === 'bone') return `<g><g class="wR"><circle r="300" fill="none" stroke="#6b4423" stroke-width="34"/><circle r="314" fill="none" stroke="#555" stroke-width="10"/>${[...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return `<path d="M0 0L${300 * Math.cos(a)} ${300 * Math.sin(a)}" stroke="#6b4423" stroke-width="14"/>`; }).join('')}</g><g transform="translate(1000 0)" class="wF"><circle r="430" fill="none" stroke="#6b4423" stroke-width="34"/><circle r="444" fill="none" stroke="#555" stroke-width="10"/>${[...Array(14)].map((_, i) => { const a = i / 14 * 6.283; return `<path d="M0 0L${430 * Math.cos(a)} ${430 * Math.sin(a)}" stroke="#6b4423" stroke-width="14"/>`; }).join('')}</g>
    <path d="M0 0 C 200 -420 600 -560 960 -520" stroke="#3b3b3b" stroke-width="40" fill="none"/><path d="M1000 0 L 950 -560 L 960 -640" stroke="#3b3b3b" stroke-width="34" fill="none"/><path d="M860 -650 L 1080 -650" stroke="#3b3b3b" stroke-width="22" stroke-linecap="round"/><rect x="420" y="-600" width="250" height="60" rx="26" fill="#3a2316"/><g transform="translate(1000 0)" class="crk"><path d="M0 0 L 150 0" stroke="#3b3b3b" stroke-width="24"/><rect x="130" y="-14" width="70" height="28" fill="#222"/></g></g>`;
  if (kind === 'penny') return `<g><g transform="translate(0 ${-0})" class="wR"><circle r="200" fill="none" stroke="#1f1f1f" stroke-width="24"/>${[...Array(10)].map((_, i) => { const a = i / 10 * 6.283; return `<path d="M0 0L${200 * Math.cos(a)} ${200 * Math.sin(a)}" stroke="#aaa" stroke-width="5"/>`; }).join('')}</g><g transform="translate(880 ${-445})" class="wF"><circle r="645" fill="none" stroke="#1f1f1f" stroke-width="26"/><circle r="628" fill="none" stroke="#999" stroke-width="10"/>${[...Array(40)].map((_, i) => { const a = i / 40 * 6.283; return `<path d="M0 0L${628 * Math.cos(a)} ${628 * Math.sin(a)}" stroke="#bbb" stroke-width="4"/>`; }).join('')}<circle r="40" fill="#333"/></g>
    <path d="M0 0 C 120 -400 380 -900 760 -1080" stroke="#2a2a2a" stroke-width="40" fill="none"/><path d="M880 -445 L 790 -1120" stroke="#2a2a2a" stroke-width="36"/><path d="M700 -1150 L 900 -1150" stroke="#2a2a2a" stroke-width="20" stroke-linecap="round"/><rect x="560" y="-1130" width="220" height="56" rx="24" fill="#3a2316"/><g transform="translate(880 -445)" class="crk"><path d="M0 0L130 0" stroke="#333" stroke-width="22"/><rect x="110" y="-12" width="60" height="26" fill="#222"/></g></g>`;
  return '';
}
const EARLY_GROUND = { drais: 330, bone: 444, penny: 200 };

/* ═══════════ HERO: pedal the bike ═══════════ */
(() => {
  const svg = $('#scene'); if (!svg) return;
  const g = { ...BIKES.road, col: '#7fd0c3' };
  const COGS = [11, 12, 13, 14, 15, 17, 19, 21, 24, 28], FR = 50;
  let gi = 5, cad = 0, v = 0, dist = 0, crank = .4, wa = 0, held = false, auto = 1.6, W = 0, H = 0, sc = .3, bx = 0, gy = 0, running = false, visible = true;
  let hillsEl, dashEl, stonesEl, paintEl, bikeEl, riderEl, wR, wF, crk;
  const hillPath = (w, base, amp, seed, step) => { let d = `M0 ${base}`; for (let x = 0; x <= w; x += step) { const y = base - amp * (.55 + .25 * Math.sin(x * .004 + seed) + .2 * Math.sin(x * .011 + seed * 2.3)) ; d += ` L${x} ${y.toFixed(1)}`; } return d + ` L${w} ${base + 400} L0 ${base + 400}Z`; };
  function build() {
    W = svg.clientWidth; H = svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mob = W < 820, roadH = clamp(H * .17, 90, 170), roadY = H - roadH;
    sc = mob ? Math.min(W * .62 / 1700, .2) : clamp(Math.min(W * .4, H * .62) / 1700, .16, .36);
    bx = mob ? W * .5 - 500 * sc : W * .64 - 400 * sc; gy = roadY + roadH * .62 - 336 * sc;
    const wTile = W * 2;
    svg.innerHTML = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12182e"/><stop offset=".45" stop-color="#3b2d5c"/><stop offset=".75" stop-color="#c8603f"/><stop offset="1" stop-color="#ffb062"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fff1c2"/><stop offset=".6" stop-color="#ffcf6a"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#sky)"/>
      <g opacity=".8">${[...Array(40)].map((_, i) => `<circle cx="${(i * 137.5) % W}" cy="${(i * 71.3) % (H * .4)}" r="${i % 5 ? 1 : 1.6}" fill="#fff" opacity="${.3 + (i % 4) * .15}"/>`).join('')}</g>
      <circle cx="${W * (mob ? .78 : .74)}" cy="${roadY - H * .07}" r="${Math.min(W, H) * .16}" fill="url(#sun)"/>
      <g id="hills">
        <path d="${hillPath(wTile, roadY - H * .04, H * .34, 1, 24)}" fill="#3a2a52" data-k=".05"/>
        <path d="${hillPath(wTile, roadY + 4, H * .22, 4, 20)}" fill="#2a1f3d" data-k=".12"/>
        <path d="${hillPath(wTile, roadY + 8, H * .1, 7, 16)}" fill="#1c1729" data-k=".25"/>
      </g>
      <rect y="${roadY}" width="${W}" height="${roadH}" fill="#232528"/>
      <rect y="${roadY}" width="${W}" height="6" fill="#d8d3c6"/>
      <line id="dash" x1="0" x2="${W}" y1="${roadY + roadH * .72}" y2="${roadY + roadH * .72}" stroke="#f0d34a" stroke-width="${clamp(roadH * .06, 5, 9)}" stroke-dasharray="60 50"/>
      <g id="paint"></g><g id="stones"></g>
      <ellipse cx="${bx + 495 * sc}" cy="${gy + 340 * sc}" rx="${760 * sc}" ry="${40 * sc}" fill="#000" opacity=".35"/>
      <g id="hb" transform="translate(${bx} ${gy}) scale(${sc})"><g id="hb-bike"></g><g id="hb-rider"></g></g>`;
    hillsEl = $$('#hills path', svg); dashEl = $('#dash', svg); stonesEl = $('#stones', svg); paintEl = $('#paint', svg);
    $('#hb-bike', svg).innerHTML = bike(g, { crank: crank }); bikeEl = $('#hb-bike', svg); riderEl = $('#hb-rider', svg);
    wR = $('.wR .sp', bikeEl); wF = $('.wF .sp', bikeEl); crk = $('.crk', bikeEl);
    // milestones + road paint, repeating
    const sp = Math.max(W * .9, 700), stoneH = clamp(roadH * .55, 46, 80);
    let st = '', pt = ''; const names = ['SINHAGAD 24', 'KHADAKWASLA 9', 'PUNE 3', 'LEH 1,021', 'BRM 200'];
    for (let i = 0; i < 4; i++) { const x = i * sp + sp * .3; st += `<g data-x="${x}"><path d="M${-stoneH * .32} ${roadY + 2} v${-stoneH * .7} a${stoneH * .32} ${stoneH * .32} 0 0 1 ${stoneH * .64} 0 v${stoneH * .7} z" fill="#f4f1e8" stroke="#111" stroke-width="2"/><path d="M${-stoneH * .32} ${roadY + 2 - stoneH * .7} a${stoneH * .32} ${stoneH * .32} 0 0 1 ${stoneH * .64} 0 z" fill="#ffd400" stroke="#111" stroke-width="2"/><text x="0" y="${roadY - stoneH * .3}" text-anchor="middle" font-size="${stoneH * .14}" font-weight="800" fill="#111">${names[i % 5].split(' ')[0]}</text><text x="0" y="${roadY - stoneH * .12}" text-anchor="middle" font-size="${stoneH * .17}" font-weight="800" fill="#111">${names[i % 5].split(' ')[1]}</text></g>`; }
    const words = ['ALLEZ VIKRAM', 'CHALO!', 'VAMOS', 'ALLEZ ALLEZ'];
    for (let i = 0; i < 4; i++) { const x = i * sp + sp * .75; pt += `<text data-x="${x}" x="0" y="${roadY + roadH * .45}" font-family="Permanent Marker" font-size="${clamp(roadH * .3, 22, 44)}" fill="#f4f1e8" opacity=".85" transform="skewX(-12)">${words[i]}</text>`; }
    stonesEl.innerHTML = st; paintEl.innerHTML = pt; stonesEl.dataset.span = paintEl.dataset.span = sp * 4;
    frame(0, true);
  }
  function frame(dt, force) {
    const dev = FR / COGS[gi] * 2.105;
    const hold = held || auto > 0;
    if (auto > 0) auto -= dt;
    if (hold) {
      const legV = cad * dev / 60; if (legV < v - .05) cad = v * 60 / dev; // catch up with the freewheel
      const ratio = FR / COGS[gi]; cad += (92 - cad) * dt * clamp(2.6 / ratio, .35, 2.2) * (cad < 30 ? .7 : 1) + (cad < 20 ? 30 * dt : 0);
      v = Math.max(v, cad * dev / 60);
      v -= (0.0035 * v * v) * dt;
    } else { cad = Math.max(0, cad - 160 * dt); v = Math.max(0, v - (0.004 * v * v + 0.12) * dt); }
    if (hold) crank += cad / 60 * 2 * Math.PI * dt;
    wa += v / .336 * dt; dist += v * dt;
    // draw
    const deg = wa * 180 / Math.PI; wR.setAttribute('transform', `rotate(${deg.toFixed(1)})`); wF.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
    crk.setAttribute('transform', `translate(${g.BB[0]} ${g.BB[1]}) rotate(${(crank * 180 / Math.PI).toFixed(1)})`);
    riderEl.innerHTML = riderSVG(g, crank, { jersey: '#ffd400', helmet: '#e3262f' }).s;
    const px = dist * 1000 * sc; // road moves at true scale
    dashEl.setAttribute('stroke-dashoffset', (px % 110).toFixed(1));
    hillsEl.forEach(h => { const k = +h.dataset.k; h.setAttribute('transform', `translate(${-((px * k) % W).toFixed(1)} 0)`); });
    const span = +stonesEl.dataset.span;
    [...stonesEl.children, ...paintEl.children].forEach(n => { let x = (+n.dataset.x - px) % span; if (x < -200) x += span; n.setAttribute(n.tagName === 'text' ? 'x' : 'transform', n.tagName === 'text' ? (x + 60).toFixed(1) : `translate(${x.toFixed(1)} 0)`); });
    $('#hc-spd').textContent = (v * 3.6).toFixed(1); $('#hc-cad').textContent = Math.round(hold ? cad : 0); $('#hc-dist').textContent = fmt(dist); $('#hc-gear').textContent = FR + '×' + COGS[gi];
  }
  let last = 0;
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; frame(dt); if (visible && (v > .01 || held || auto > 0 || cad > 0)) requestAnimationFrame(loop); else running = false; }
  const kick = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const pedal = $('#pedal');
  const on = e => { e.preventDefault(); held = true; auto = 0; pedal.classList.add('on'); kick(); }, off = () => { held = false; pedal.classList.remove('on'); };
  pedal.addEventListener('pointerdown', on); addEventListener('pointerup', off); pedal.addEventListener('pointerleave', off); pedal.addEventListener('pointercancel', off);
  pedal.addEventListener('keydown', e => { if (e.key === 'Enter') on(e); }); pedal.addEventListener('keyup', e => { if (e.key === 'Enter') off(); });
  const shift = d => { const dev0 = FR / COGS[gi]; gi = clamp(gi + d, 0, COGS.length - 1); cad = cad * (FR / COGS[gi]) / dev0 > 0 ? v * 60 / (FR / COGS[gi] * 2.105) : 0; kick(); frame(0); };
  $('#g-up').addEventListener('click', () => shift(-1)); $('#g-down').addEventListener('click', () => shift(1));
  addEventListener('keydown', e => { if (scrollY > innerHeight * .6 || e.target.closest('input,textarea,button,select')) return; if (e.code === 'Space') { e.preventDefault(); if (!held) on(e); } else if (e.key === '+' || e.key === '=') shift(-1); else if (e.key === '-') shift(1); });
  addEventListener('keyup', e => { if (e.code === 'Space') off(); });
  vis($('#hero'), v2 => { visible = v2; if (v2) kick(); });
  new ResizeObserver(() => build()).observe(svg);
  build(); if (reduce) auto = 0; else kick();
})();

/* ═══════════ CHROME: mast, route card, stage profile, reveals, lightbox, credits ═══════════ */
(() => {
  const mast = $('#mast'), hero = $('#hero'), stage = $('#stage'), svg = $('#stage-svg'), rider = $('#stage-rider'), kmEl = $('#stage-km'), mkm = $('#mast-km');
  const secs = $$('[data-ch]'); const list = $('#route-list'), route = $('#route'), btn = $('#route-btn');
  const CLIMBS = { 1: [.14, 'Côte de Mannheim'], 2: [.42, 'Col de la Physique'], 3: [.26, 'Montée du Showroom'], 4: [.33, 'Ghat de la Route'], 5: [.2, 'Côte du Garage'], 6: [.38, 'Sinhagad'] };
  let tops = [], docTop = 0, docLen = 1, prof = [], done = new Set(), lastPart = 0;
  list.innerHTML = secs.map((s, i) => `<li class="${s.classList.contains('part') ? 'rpart' : ''}" data-i="${i}"><a href="#${s.id}"><span class="km">km 0</span><span>${s.dataset.ch}</span><span class="tk"></span></a></li>`).join('');
  const lis = $$('li', list);
  btn.addEventListener('click', () => { const o = route.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  list.addEventListener('click', e => { if (e.target.closest('a')) { route.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('click', e => { if (route.classList.contains('open') && !e.target.closest('#route,#route-btn')) { route.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  function measure() {
    docTop = hero.offsetHeight; const end = $('#sources').offsetTop; docLen = Math.max(1, end - docTop);
    tops = secs.map(s => s.getBoundingClientRect().top + scrollY);
    secs.forEach((s, i) => { $('.km', lis[i]).textContent = 'km ' + Math.max(0, Math.round((tops[i] - docTop) / docLen * 100)); });
    // elevation profile
    const N = 200; prof = [];
    const parts = secs.filter(s => s.dataset.part).map(s => [(s.getBoundingClientRect().top + scrollY - docTop) / docLen, +s.dataset.part]);
    for (let i = 0; i <= N; i++) { const x = i / N; let y = .08 + .02 * Math.sin(x * 40) + .015 * Math.sin(x * 97);
      parts.forEach(([p, k]) => { const [h] = CLIMBS[k]; const c = p + .05; y += h * Math.exp(-((x - c) ** 2) / (2 * .022 ** 2)) + h * .4 * Math.exp(-((x - c + .03) ** 2) / (2 * .03 ** 2)); });
      prof.push(clamp(y, 0, .95)); }
    const mx = Math.max(...prof);
    prof = prof.map(y => y / mx * .9);
    const d = 'M0 100 ' + prof.map((y, i) => `L${(i / N * 1000).toFixed(1)} ${(100 - y * 100).toFixed(1)}`).join(' ') + ' L1000 100Z';
    svg.setAttribute('viewBox', '0 0 1000 100');
    svg.innerHTML = `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd400"/><stop offset="1" stop-color="#ffd400" stop-opacity=".12"/></linearGradient><clipPath id="pc"><rect id="pcr" width="0" height="100"/></clipPath></defs><path d="${d}" fill="#3a3e45"/><path d="${d}" fill="url(#pg)" clip-path="url(#pc)"/>` +
      parts.map(([p]) => `<line x1="${p * 1000}" x2="${p * 1000}" y1="0" y2="100" stroke="#fff" stroke-opacity=".25" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`).join('');
    $$('.lab', stage).forEach(n => n.remove());
    parts.forEach(([p, k]) => { const s = document.createElement('span'); s.className = 'lab'; s.textContent = CLIMBS[k][1]; s.style.cssText = `position:absolute;left:calc(14px + (100% - 118px) * ${(p + .006).toFixed(4)});top:3px;font:600 9.5px var(--mono);color:#b9b6ad;pointer-events:none;white-space:nowrap`; s.dataset.k = k; stage.appendChild(s); });
    onScroll();
  }
  function onScroll() {
    const y = scrollY; mast.classList.toggle('solid', y > hero.offsetHeight - 70); stage.classList.toggle('on', y > hero.offsetHeight * .7);
    const f = clamp((y + innerHeight * .5 - docTop) / docLen, 0, 1), km = f * 100;
    kmEl.textContent = km.toFixed(1) + ' km'; mkm.textContent = 'km ' + km.toFixed(1) + ' / 100';
    const w = stage.clientWidth - 118, idx = Math.round(f * (prof.length - 1)), ey = prof[idx] || 0, sh = stage.clientHeight - 8;
    rider.style.left = (14 + f * w) + 'px'; rider.style.top = (4 + sh * (1 - ey)) + 'px';
    const r = $('#pcr', svg); if (r) r.setAttribute('width', f * 1000);
    let cur = 0; secs.forEach((s, i) => { const rb = s.getBoundingClientRect(); if (rb.top < innerHeight * .5) cur = i; if (rb.bottom < innerHeight * .55 && !done.has(i)) { done.add(i); lis[i].classList.add('done'); } });
    lis.forEach((l, i) => l.classList.toggle('here', i === cur));
    const pk = +(secs[cur].dataset.part || 0); if (pk && pk !== lastPart && y > 0) { lastPart = pk; toast(`Climb ${pk}: ${CLIMBS[pk][1]}. Allez!`); }
    if (f > .995 && !done.has('fin')) { done.add('fin'); toast('100 km. Your first century. Chai is on us.'); }
  }
  stage.addEventListener('click', e => { const rc = stage.getBoundingClientRect(); const f = clamp((e.clientX - rc.left - 14) / (rc.width - 118), 0, 1); scrollTo({ top: docTop + f * docLen - innerHeight * .4, behavior: 'smooth' }); });
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => requestAnimationFrame(measure));
  addEventListener('load', measure); setTimeout(measure, 300); measure();
  new ResizeObserver(() => requestAnimationFrame(measure)).observe($('#story'));
  // reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .02 });
  $$('.fig,.photo,.lore,.callout,.tips,.pull,.bib,.prose h2').forEach(el => { el.classList.add('rv'); io.observe(el); });
  // lightbox
  const lb = $('#lightbox');
  document.addEventListener('click', e => { const im = e.target.closest('.photo img'); if (!im) return; $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = im.closest('figure').querySelector('figcaption')?.textContent || ''; lb.hidden = false; });
  lb.addEventListener('click', () => lb.hidden = true); addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; route.classList.remove('open'); } });
  // credits
  const C = { drais: 'Draisine or Laufmaschine, around 1820. Archetype of the Bicycle. Pic 01.jpg', draisnews: 'Drais - Badwochenblatt - Ausschnitt.png', bone: 'Velicoped tillverkad 1867 i Vrigstad.jpg', penny: 'Hy Sandham, Bicycling, 1887.jpg', stevens: '(Stevens1891Russland) pg008 THOMAS STEVENS.jpg', rover: 'Rover safety bicycle of 1885 (left cropped).jpg', roverad: '1885 Rover bicycle advertisement.jpg', dunlop: 'John Boyd Dunlop.jpg', anthony: 'Susan B. Anthony by Frances Benjamin Johnston.jpg', londonderry: 'Annie Londonderry vers 1896.jpg', wright: 'Wright Cycle Company, c. 1990 (9e8e6a1f-1dd8-b71b-0b7f-648ecb47291e).jpg', milkman: 'Bicycle for a Milkman (5281814656).jpg', tms: 'Two-mass-skate bike.jpg', breezer: 'Marin Museum of Bicycling (44618533914).jpg', brompton: 'Brompton bicycle folded.jpg', mtb: 'Mountain Biking Deer Creek Trail, Crested Butte, CO.jpg', part5: 'Peloton of the 2026 Tour de France Femmes, Vionnaz, Valais.jpg', peloton: 'Tadej Pogacar and his team in front of the peloton during Simacourbe climb of Tour de France 2024 stage 13.jpg', coppi: 'Coppi e Bartali 1952.jpg', repair: 'Bicycle repair shop.jpg', garin: 'Maurice Garin Tour 1903.jpg', terront: 'Terront.jpg', khardung: 'Mountain biking Ladahk, India 43037992 624b2b553f.jpg', merckx: "Eddy Merckx, arrivée du record du monde de l'heure à Mexico (1972).jpg" };
  const Wb = { pgt: ['Pune Grand Tour 2026, sprint finish', 'Pune Grand Tour (punegrandtour.in)'], part3: ['Pune Grand Tour 2026, stage 2 peloton', 'Pune Grand Tour, via malharnews.com'], bihar: ['Schoolgirls cycling in Bihar', 'The Times of India'], atlas: ['Atlas Cycles advertisement', 'Atlas Cycle Industries, via vishytheknight.wordpress.com'], heroimpact: ['Hero Impact advertisement, 1992', 'Hero Cycles, via noshtradamus.com'], ganna: ['Filippo Ganna, hour record, Grenchen 2022', 'Getty Images, via Velo (outsideonline.com)'], part6: ['Road near Sinhagad', 'Brad Beaman (bradbeaman.wordpress.com)'] };
  const cl = $('#credits'); if (cl) cl.innerHTML = Object.entries(C).map(([k, f]) => `<li><b>${k}</b><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}" rel="noopener" target="_blank">${f.replace(/\.(jpe?g|png)$/i, '')}</a> · Wikimedia Commons</li>`).join('') + Object.entries(Wb).map(([k, [t, o]]) => `<li><b>${k}</b>${t} · © ${o}</li>`).join('');
})();

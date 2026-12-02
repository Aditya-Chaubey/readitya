/* lrn · No.32 · Moto Lore — core: helpers, motorcycle renderer, engine audio, hero, chrome */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = (x, d = 0) => x.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function once(el, fn, th = .3) { if (!el) return; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function vis(el, fn) { if (!el) return; new IntersectionObserver(es => fn(es[0].isIntersecting), { threshold: .05 }).observe(el); }
function mk(cv, h, hm) {
  const c = typeof cv === 'string' ? $(cv) : cv; const ctx = c.getContext('2d');
  const o = { c, ctx, W: 0, H: 0, draw: null };
  const fit = () => { const W = c.parentElement.clientWidth; if (!W) return; const H = W < 620 && hm ? hm : h; const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = W; o.H = H; o.draw && o.draw(); };
  new ResizeObserver(fit).observe(c.parentElement); fit(); return o;
}
function chips(box, items, cur, cb, multi) {
  box.innerHTML = items.map((t, i) => `<button type="button" class="chip" ${multi ? `aria-pressed="${[].concat(cur).includes(i)}"` : `role="radio" aria-checked="${i === cur}"`} data-i="${i}">${t}</button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return;
    if (multi) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); cb($$('.chip', box).map((x, i) => x.getAttribute('aria-pressed') === 'true' ? i : -1).filter(i => i >= 0)); }
    else { $$('.chip', box).forEach(x => x.setAttribute('aria-checked', x === b)); cb(+b.dataset.i); } });
}
let toastT; function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const ln = (a, b, c, w, ex = '') => `<path d="M${P(a[0], a[1])}L${P(b[0], b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${ex}/>`;
function knee(h, a, L1, L2, dir = 1) { // two-link IK, returns joint
  const dx = a[0] - h[0], dy = a[1] - h[1]; let d = Math.hypot(dx, dy); d = Math.min(d, L1 + L2 - .1); d = Math.max(d, Math.abs(L1 - L2) + .1);
  const ang = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), t = ang - dir * Math.acos(c);
  return [h[0] + L1 * Math.cos(t), h[1] + L1 * Math.sin(t)];
}

/* ── Motorcycle renderer ──
   units ≈ mm, rear axle at (0,0), y down, ground at y = rr. */
const STY = {
  classic:  { rr: 325, fr: 332, wb: 1390, rake: 27, hb: 830, sh: 805, spoke: 1, tank: 'tear', seat: 'saddle', bar: 'pull', lamp: 'round', exh: 'pea', eng: 'single', guard: 'deep', fork: 'tele', shock: 'twin', lean: 6, col: '#8c1c13', acc: '#d4a24c' },
  commuter: { rr: 300, fr: 300, wb: 1240, rake: 26, hb: 800, sh: 790, spoke: 0, tank: 'comm', seat: 'bench', bar: 'flat', lamp: 'comm', exh: 'comm', eng: 'small', guard: 'short', fork: 'tele', shock: 'twin', lean: 6, col: '#22356e', acc: '#c9ced6' },
  roadster: { rr: 315, fr: 315, wb: 1360, rake: 25, hb: 840, sh: 800, spoke: 0, tank: 'muscle', seat: 'step', bar: 'flat', lamp: 'small', exh: 'stub', eng: 'liquid', guard: 'hug', fork: 'usd', shock: 'mono', lean: 14, col: '#e0e3e6', acc: '#d0391f' },
  cafe:     { rr: 320, fr: 322, wb: 1400, rake: 25, hb: 790, sh: 800, spoke: 1, tank: 'long', seat: 'hump', bar: 'clip', lamp: 'round', exh: 'pea2', eng: 'twin', guard: 'short', fork: 'tele', shock: 'twin', lean: 34, col: '#1f5a3f', acc: '#d4a24c' },
  scrambler:{ rr: 325, fr: 340, wb: 1400, rake: 26, hb: 880, sh: 830, spoke: 1, knob: 1, tank: 'tear', seat: 'flat', bar: 'wide', lamp: 'round', exh: 'high', eng: 'twin', guard: 'high', fork: 'tele', shock: 'twin', lean: 8, col: '#c7742a', acc: '#17181b' },
  cruiser:  { rr: 312, fr: 330, wb: 1610, rake: 32, hb: 790, sh: 690, spoke: 0, tank: 'cruise', seat: 'low', bar: 'cruise', lamp: 'round', exh: 'long', eng: 'vtwin', guard: 'deep', fork: 'tele', shock: 'twin', lean: -6, col: '#17181b', acc: '#c9ced6' },
  adventure:{ rr: 325, fr: 350, wb: 1510, rake: 26, hb: 1010, sh: 860, spoke: 1, knob: 1, tank: 'adv', seat: 'tall', bar: 'wide', lamp: 'beak', exh: 'adv', eng: 'liquid', guard: 'beak', fork: 'usd', shock: 'mono', lean: 4, col: '#f1efe8', acc: '#1f7a7f' },
  sport:    { rr: 315, fr: 312, wb: 1390, rake: 24, hb: 830, sh: 830, spoke: 0, tank: 'sport', seat: 'sport', bar: 'clip', lamp: 'fair', exh: 'side', eng: 'four', guard: 'hug', fork: 'usd', shock: 'mono', lean: 46, col: '#d0391f', acc: '#17181b' },
  tourer:   { rr: 318, fr: 318, wb: 1690, rake: 29, hb: 900, sh: 780, spoke: 0, tank: 'tour', seat: 'king', bar: 'tour', lamp: 'tour', exh: 'long', eng: 'twin', guard: 'hug', fork: 'tele', shock: 'mono', lean: 4, col: '#4b5563', acc: '#c9ced6' },
  scooter:  { rr: 220, fr: 230, wb: 1300, rake: 27, hb: 900, sh: 770, spoke: 0, scooter: 1, lean: 0, col: '#7fc8c0', acc: '#f4ecdb' },
};
function wheelSVG(cx, cy, r, o = {}) {
  const tw = o.tw || r * .26, rim = r - tw, sp = [];
  if (o.spoke) for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, b = a + (i % 2 ? .5 : -.5); sp.push(`M${P(cx + 34 * Math.cos(b), cy + 34 * Math.sin(b))}L${P(cx + (rim - 8) * Math.cos(a), cy + (rim - 8) * Math.sin(a))}`); }
  const alloy = o.spoke ? '' : [0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283 - 1.57, b = a + .2; return `<path d="M${P(cx + 40 * Math.cos(a), cy + 40 * Math.sin(a))}L${P(cx + (rim - 10) * Math.cos(a - .09), cy + (rim - 10) * Math.sin(a - .09))}L${P(cx + (rim - 10) * Math.cos(b), cy + (rim - 10) * Math.sin(b))}Z" fill="${o.wc || '#2b2e33'}"/>`; }).join('');
  const knobs = o.knob ? [...Array(28)].map((_, i) => { const a = i / 28 * 6.283; return `<rect x="${(cx + r * Math.cos(a) - 9).toFixed(1)}" y="${(cy + r * Math.sin(a) - 9).toFixed(1)}" width="18" height="18" rx="3" fill="#141414" transform="rotate(${(a * 57.3).toFixed(0)} ${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)})"/>`; }).join('') : '';
  return `<g class="whl">${knobs}<circle cx="${cx}" cy="${cy}" r="${r - tw / 2}" fill="none" stroke="#141414" stroke-width="${tw}"/><circle cx="${cx}" cy="${cy}" r="${rim}" fill="none" stroke="${o.spoke ? '#b9bec5' : (o.wc || '#2b2e33')}" stroke-width="${o.spoke ? 12 : 16}"/>${o.spoke ? `<path d="${sp.join('')}" stroke="#c9ced6" stroke-width="3"/>` : alloy}${o.disc ? `<circle cx="${cx}" cy="${cy}" r="${r * .45}" fill="none" stroke="#8f959c" stroke-width="16"/>` : `<circle cx="${cx}" cy="${cy}" r="${r * .3}" fill="#8f959c" opacity=".9"/>`}<circle cx="${cx}" cy="${cy}" r="30" fill="#5d6269" stroke="#222" stroke-width="5"/></g>`;
}
function geo(st, ov = {}) {
  const g = Object.assign({}, STY[st], ov); const a = g.rake * Math.PI / 180, dir = [-Math.sin(a), -Math.cos(a)];
  const F = [g.wb, g.rr - g.fr], fl = (F[1] - (g.rr - g.hb)) / Math.cos(a);
  const Hb = [F[0] + fl * dir[0], F[1] + fl * dir[1]], Ht = [Hb[0] + 170 * dir[0], Hb[1] + 170 * dir[1]];
  const seatY = g.rr - g.sh, C = [g.wb * .53, g.scooter ? 40 : (st === 'cruiser' ? 70 : st === 'adventure' ? 20 : 55)];
  const sf = g.wb * (st === 'cruiser' ? .4 : st === 'tourer' ? .42 : .43);
  // grip
  const bars = { pull: [-170, -120], flat: [-60, -70], clip: [30, 70], wide: [-90, -150], cruise: [-260, -260], tour: [-150, -90] };
  const bo = bars[g.bar] || [-100, -100]; const G = [Ht[0] + bo[0], Ht[1] + bo[1]];
  const pegs = { cruiser: [C[0] + 260, 90], sport: [C[0] - 250, 20], cafe: [C[0] - 210, 50], adventure: [C[0] - 150, 120], scooter: [C[0] + 120, 150] };
  const peg = pegs[st] || [C[0] - 180, 95];
  return Object.assign(g, { st, a, dir, F, fl, Hb, Ht, seatY, C, sf, G, peg, hip: [sf - (st === 'cruiser' ? 120 : st === 'sport' ? 70 : 120), seatY - 30] });
}
function moto(st, o = {}) {
  const g = geo(st, o.g || {}); const col = o.col || g.col, acc = o.acc || g.acc; const { rr, fr, wb, F, Hb, Ht, seatY, C, sf } = g;
  const out = [], frameC = '#1d1f23', chrome = '#c9ced6';
  if (g.scooter) return scooterSVG(g, col, acc, o);
  const rearW = wheelSVG(0, 0, rr, { spoke: g.spoke, knob: g.knob, disc: !g.spoke || st === 'adventure', tw: st === 'cruiser' ? 100 : null });
  const frontW = wheelSVG(F[0], F[1], fr, { spoke: g.spoke, knob: g.knob, disc: st !== 'commuter', tw: st === 'adventure' ? 70 : st === 'cruiser' ? 95 : null });
  // exhaust (behind)
  const hx = C[0] + 60, hy = C[1] - 150;
  const ex = {
    pea: `<path d="M${P(hx + 40, hy + 20)}C${P(hx + 70, C[1] + 60)} ${P(C[0] - 60, C[1] + 130)} ${P(C[0] - 260, C[1] + 115)}L${P(-60, 60)}" stroke="${chrome}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M${P(330, 92)}L${P(-90, 58)}" stroke="${chrome}" stroke-width="48" stroke-linecap="round"/>`,
    pea2: `<path d="M${P(hx + 40, hy + 20)}C${P(hx + 70, C[1] + 60)} ${P(C[0] - 60, C[1] + 130)} ${P(C[0] - 260, C[1] + 115)}L${P(-40, 70)}" stroke="${chrome}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${P(320, 98)}L${P(-60, 66)}" stroke="${chrome}" stroke-width="44" stroke-linecap="round"/><path d="M${P(300, 40)}L${P(-60, 10)}" stroke="#aeb4bc" stroke-width="40" stroke-linecap="round"/>`,
    comm: `<path d="M${P(hx + 20, hy + 40)}C${P(hx + 40, C[1] + 70)} ${P(C[0] - 80, C[1] + 110)} ${P(C[0] - 240, C[1] + 80)}" stroke="#555" stroke-width="28" fill="none"/><path d="M${P(360, 60)}L${P(60, 10)}" stroke="#2b2e33" stroke-width="56" stroke-linecap="round"/><path d="M${P(330, 40)}L${P(150, 10)}" stroke="#9aa0a8" stroke-width="30" stroke-linecap="round"/>`,
    stub: `<path d="M${P(hx + 30, hy + 30)}C${P(hx + 50, C[1] + 80)} ${P(C[0] - 40, C[1] + 140)} ${P(C[0] - 150, C[1] + 130)}" stroke="#444" stroke-width="30" fill="none"/><path d="M${P(C[0] - 120, C[1] + 120)}L${P(C[0] - 330, C[1] + 70)}" stroke="#2b2e33" stroke-width="80" stroke-linecap="round"/>`,
    high: `<path d="M${P(hx + 40, hy + 20)}C${P(hx + 60, C[1] - 20)} ${P(C[0] - 40, C[1] - 90)} ${P(C[0] - 200, C[1] - 190)}L${P(120, -300)}" stroke="${chrome}" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M${P(330, -250)}L${P(60, -330)}" stroke="#aeb4bc" stroke-width="54" stroke-linecap="round"/><path d="M${P(300, -230)}L${P(110, -290)}" stroke="#2b2e33" stroke-width="14" stroke-dasharray="14 10"/>`,
    long: `<path d="M${P(hx + 30, hy + 60)}C${P(hx + 80, C[1] + 80)} ${P(C[0] - 100, C[1] + 150)} ${P(-40, 110)}" stroke="${chrome}" stroke-width="36" fill="none" stroke-linecap="round"/><path d="M${P(hx - 120, hy + 40)}C${P(hx - 60, C[1] + 40)} ${P(C[0] - 120, C[1] + 100)} ${P(-80, 60)}" stroke="#b1b7be" stroke-width="34" fill="none" stroke-linecap="round"/>`,
    adv: `<path d="M${P(hx + 30, hy + 40)}C${P(hx + 50, C[1] + 100)} ${P(C[0] - 120, C[1] + 120)} ${P(C[0] - 240, C[1])}L${P(220, -220)}" stroke="#666" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${P(330, -170)}L${P(80, -250)}" stroke="#3a3e46" stroke-width="78" stroke-linecap="round"/>`,
    side: `<path d="M${P(hx + 20, hy + 60)}C${P(hx + 40, C[1] + 120)} ${P(C[0] - 120, C[1] + 140)} ${P(C[0] - 230, C[1] + 60)}" stroke="#555" stroke-width="30" fill="none"/><path d="M${P(380, -20)}L${P(140, -170)}" stroke="#3a3e46" stroke-width="84" stroke-linecap="round"/>`,
  }[g.exh] || '';
  // swingarm + shocks
  const piv = [wb * .37, C[1] - 40];
  out.push(ln([0, 0], piv, frameC, 38));
  if (g.shock === 'twin') { out.push(ln([90, -30], [250, seatY + 60], '#3a3e46', 30), ln([95, -40], [235, seatY + 110], '#d0391f', 12, 'stroke-dasharray="10 9"')); }
  else out.push(ln([piv[0] - 90, piv[1] - 20], [piv[0] - 30, seatY + 120], '#d0391f', 22));
  // frame
  const tankBot = seatY + 80;
  out.push(ln(Hb, [C[0] + 170, C[1] - 40], frameC, 30)); // down tube
  out.push(ln([C[0] + 170, C[1] - 40], [C[0] + 120, C[1] + 110], frameC, 26), ln([C[0] + 120, C[1] + 110], [piv[0] - 20, C[1] + 70], frameC, 26), ln([piv[0] - 20, C[1] + 70], piv, frameC, 26));
  out.push(ln([Ht[0] - 30, Ht[1] + 60], [sf - 20, tankBot], frameC, 30), ln([sf - 20, tankBot], piv, frameC, 28), ln([sf - 20, tankBot], [120, seatY + 50], frameC, 22));
  // engine
  out.push(engineSVG(g));
  // rear fender / tail
  const fen = {
    deep: `<path d="M${P(-rr - 40, 40)}A${rr + 50} ${rr + 50} 0 0 1 ${P(220, -rr + 30)}" stroke="${col}" stroke-width="44" fill="none"/>`,
    short: `<path d="M${P(-rr * .55, -rr * .95)}A${rr + 45} ${rr + 45} 0 0 1 ${P(200, -rr - 10)}" stroke="#1d1f23" stroke-width="28" fill="none"/>`,
    hug: `<path d="M${P(-60, -rr - 40)}L${P(-260, seatY - 10)}" stroke="#1d1f23" stroke-width="22" stroke-linecap="round"/>`,
    high: `<path d="M${P(-rr * .5, -rr - 40)}L${P(200, -rr - 60)}" stroke="#1d1f23" stroke-width="22" stroke-linecap="round"/>`,
    beak: `<path d="M${P(-rr * .5, -rr - 60)}L${P(200, -rr - 70)}" stroke="#1d1f23" stroke-width="22" stroke-linecap="round"/>`,
  }[g.guard] || '';
  out.push(fen);
  // side panel
  out.push(`<path d="M${P(sf - 260, seatY + 70)}L${P(sf - 30, seatY + 70)}L${P(sf - 60, seatY + 230)}L${P(sf - 250, seatY + 210)}Z" fill="${['classic', 'cruiser', 'cafe', 'scrambler'].includes(st) ? col : '#2b2e33'}" stroke="#141414" stroke-width="6"/>`);
  // seat
  const sr = { saddle: -40, bench: -60, step: -170, hump: 60, flat: -40, low: 60, tall: -60, sport: -180, king: -120 }[g.seat] ?? -60;
  const seat = {
    saddle: `<path d="M${P(sf + 10, seatY + 18)}C${P(sf - 80, seatY - 30)} ${P(sf - 260, seatY - 40)} ${P(sf - 330, seatY + 10)}L${P(sf - 300, seatY + 45)}L${P(sf, seatY + 48)}Z" fill="#3b2418"/><path d="M${P(sf - 330, seatY + 10)}L${P(sf - 300, seatY + 110)}M${P(sf - 260, seatY + 40)}L${P(sf - 240, seatY + 110)}" stroke="${chrome}" stroke-width="12"/><path d="M${P(sf - 380, seatY + 30)}Q${P(sf - 470, seatY)} ${P(sf - 600, seatY + 40)}L${P(sf - 590, seatY + 70)}L${P(sf - 380, seatY + 66)}Z" fill="#3b2418"/>`,
    bench: `<path d="M${P(sf + 30, seatY + 20)}Q${P(sf - 40, seatY - 22)} ${P(sf - 200, seatY - 20)}L${P(sr, seatY - 10)}Q${P(sr - 30, seatY + 10)} ${P(sr - 20, seatY + 46)}L${P(sf + 20, seatY + 50)}Z" fill="#1c1c1c"/>`,
    step: `<path d="M${P(sf + 40, seatY + 20)}Q${P(sf - 40, seatY - 20)} ${P(sf - 220, seatY - 10)}L${P(sf - 260, seatY - 60)}L${P(sr - 60, seatY - 70)}L${P(sr - 90, seatY - 30)}L${P(sf + 30, seatY + 50)}Z" fill="#1c1c1c"/>`,
    hump: `<path d="M${P(sf + 20, seatY + 10)}Q${P(sf - 100, seatY - 20)} ${P(sf - 300, seatY - 10)}Q${P(sf - 380, seatY - 120)} ${P(sf - 520, seatY - 60)}L${P(sf - 530, seatY + 40)}L${P(sf + 10, seatY + 45)}Z" fill="${col}"/><path d="M${P(sf + 20, seatY + 10)}Q${P(sf - 100, seatY - 20)} ${P(sf - 300, seatY - 10)}L${P(sf - 300, seatY + 30)}L${P(sf + 10, seatY + 40)}Z" fill="#2a1c14"/>`,
    flat: `<path d="M${P(sf + 30, seatY + 10)}L${P(sf - 520, seatY - 10)}L${P(sf - 530, seatY + 35)}L${P(sf + 20, seatY + 46)}Z" fill="#3b2418"/><path d="M${P(sf - 40, seatY + 15)}L${P(sf - 500, seatY + 2)}" stroke="#5a3a28" stroke-width="5" stroke-dasharray="20 14"/>`,
    low: `<path d="M${P(sf + 40, seatY + 10)}Q${P(sf - 120, seatY + 40)} ${P(sf - 260, seatY - 20)}Q${P(sf - 330, seatY - 60)} ${P(sf - 400, seatY - 20)}L${P(sf - 380, seatY + 50)}L${P(sf + 20, seatY + 60)}Z" fill="#1c1c1c"/>`,
    tall: `<path d="M${P(sf + 40, seatY + 10)}L${P(sf - 260, seatY - 10)}L${P(sf - 320, seatY - 40)}L${P(sf - 560, seatY - 50)}L${P(sf - 560, seatY)}L${P(sf + 30, seatY + 50)}Z" fill="#1c1c1c"/><rect x="${sf - 640}" y="${seatY - 70}" width="220" height="22" rx="8" fill="#3a3e46"/>`,
    sport: `<path d="M${P(sf + 40, seatY + 30)}Q${P(sf - 40, seatY + 5)} ${P(sf - 200, seatY + 5)}L${P(sf - 300, seatY - 60)}L${P(sf - 560, seatY - 120)}L${P(sf - 570, seatY - 80)}L${P(sf + 30, seatY + 60)}Z" fill="#1c1c1c"/><path d="M${P(sf - 240, seatY - 10)}L${P(sf - 600, seatY - 110)}L${P(sf - 560, seatY + 30)}Z" fill="${col}"/>`,
    king: `<path d="M${P(sf + 40, seatY + 10)}Q${P(sf - 140, seatY + 10)} ${P(sf - 260, seatY - 30)}Q${P(sf - 420, seatY - 60)} ${P(sf - 520, seatY - 40)}L${P(sf - 580, seatY - 170)}L${P(sf - 640, seatY - 170)}L${P(sf - 620, seatY + 40)}L${P(sf + 30, seatY + 55)}Z" fill="#1c1c1c"/>`,
  }[g.seat] || '';
  // tourer luggage
  if (st === 'tourer') out.push(`<rect x="-300" y="${seatY + 40}" width="420" height="260" rx="40" fill="${col}" stroke="#141414" stroke-width="8"/><rect x="${sf - 760}" y="${seatY - 220}" width="300" height="200" rx="40" fill="${col}" stroke="#141414" stroke-width="8"/>`);
  if (st === 'adventure') out.push(`<path d="M${P(-140, seatY - 40)}L${P(sf - 560, seatY - 40)}" stroke="#2b2e33" stroke-width="20"/>`);
  out.push(seat);
  // tank
  const T1 = [Ht[0] - 40, Ht[1] + 40], T2 = [sf + 10, seatY + 8], T3 = [sf + 20, tankBot + 40], T4 = [Hb[0] - 60, Hb[1] + 10];
  const tk = {
    tear: `M${P(...T1)}C${P(T1[0] - 90, T1[1] - 70)} ${P(T2[0] + 160, T2[1] - 80)} ${P(...T2)}L${P(...T3)}C${P(T3[0] + 160, T3[1] + 40)} ${P(T4[0] - 120, T4[1] + 30)} ${P(...T4)}Z`,
    comm: `M${P(...T1)}L${P(T2[0] + 60, T2[1] - 30)}L${P(...T2)}L${P(T3[0] + 40, T3[1])}L${P(T4[0] - 100, T4[1] + 60)}L${P(...T4)}Z`,
    muscle: `M${P(T1[0], T1[1] - 20)}L${P(T1[0] - 160, T1[1] - 70)}L${P(T2[0] + 40, T2[1] - 40)}L${P(...T2)}L${P(T3[0] + 40, T3[1] - 10)}L${P(T4[0] - 60, T4[1] + 40)}L${P(...T4)}Z`,
    long: `M${P(T1[0] - 10, T1[1] - 10)}C${P(T1[0] - 120, T1[1] - 60)} ${P(T2[0] + 120, T2[1] - 50)} ${P(T2[0] - 10, T2[1])}L${P(T3[0], T3[1] - 30)}C${P(T3[0] + 200, T3[1])} ${P(T4[0] - 100, T4[1] + 10)} ${P(...T4)}Z`,
    cruise: `M${P(T1[0] - 30, T1[1] + 10)}C${P(T1[0] - 140, T1[1] - 60)} ${P(T2[0] + 180, T2[1] - 70)} ${P(...T2)}L${P(T3[0] + 10, T3[1] - 20)}C${P(T3[0] + 200, T3[1] + 10)} ${P(T4[0] - 160, T4[1] + 20)} ${P(T4[0], T4[1] + 20)}Z`,
    adv: `M${P(T1[0] + 10, T1[1] - 40)}L${P(T1[0] - 200, T1[1] - 90)}L${P(T2[0] + 20, T2[1] - 30)}L${P(...T2)}L${P(T3[0] + 60, T3[1] + 40)}L${P(T4[0] - 40, T4[1] + 120)}L${P(T4[0] + 20, T4[1] + 30)}Z`,
    sport: `M${P(T1[0], T1[1] - 10)}L${P(T1[0] - 150, T1[1] - 60)}L${P(T2[0] + 30, T2[1] - 20)}L${P(...T2)}L${P(T3[0] + 60, T3[1])}L${P(...T4)}Z`,
    tour: `M${P(T1[0], T1[1])}L${P(T1[0] - 170, T1[1] - 60)}L${P(T2[0] + 30, T2[1] - 20)}L${P(...T2)}L${P(T3[0] + 60, T3[1])}L${P(...T4)}Z`,
  }[g.tank];
  out.push(`<path d="${tk}" fill="${col}" stroke="#141414" stroke-width="7" stroke-linejoin="round"/>`);
  if (g.tank === 'tear' || g.tank === 'long' || g.tank === 'cruise') out.push(`<path d="M${P(T1[0] - 50, T1[1] - 10)}C${P(T1[0] - 120, T1[1] - 40)} ${P(T2[0] + 160, T2[1] - 30)} ${P(T2[0] + 20, T2[1] + 30)}" stroke="${acc}" stroke-width="7" fill="none"/><ellipse cx="${(T1[0] + T2[0]) / 2 + 20}" cy="${(T1[1] + T3[1]) / 2 + 6}" rx="70" ry="34" fill="${acc}" opacity=".9"/>`);
  else out.push(`<path d="M${P(T4[0] - 40, T4[1] + 5)}L${P(T2[0] + 50, T3[1] - 30)}" stroke="${acc}" stroke-width="16"/>`);
  // forks
  const mid = [lerp(Hb[0], F[0], .45), lerp(Hb[1], F[1], .45)];
  if (g.fork === 'usd') out.push(ln(Ht, mid, '#d4a24c', 50), ln(mid, F, '#c9ced6', 28));
  else out.push(ln(Ht, mid, chrome, 30), ln(mid, F, '#2b2e33', 44));
  out.push(ln([Ht[0] - 20, Ht[1] + 10], [Ht[0] + 50, Ht[1] + 30], '#2b2e33', 30), ln([Hb[0] - 20, Hb[1]], [Hb[0] + 50, Hb[1] + 20], '#2b2e33', 30));
  // front fender
  const ff = {
    deep: `<path d="M${P(F[0] - fr - 30, F[1] + 30)}A${fr + 45} ${fr + 45} 0 0 1 ${P(F[0] + fr * .8, F[1] - fr * .55)}" stroke="${col}" stroke-width="40" fill="none"/>`,
    short: `<path d="M${P(F[0] - fr * .7, F[1] - fr * .85)}A${fr + 40} ${fr + 40} 0 0 1 ${P(F[0] + fr * .55, F[1] - fr * .9)}" stroke="#1d1f23" stroke-width="26" fill="none"/>`,
    hug: `<path d="M${P(F[0] - fr * .6, F[1] - fr * .9)}A${fr + 30} ${fr + 30} 0 0 1 ${P(F[0] + fr * .6, F[1] - fr * .85)}" stroke="#1d1f23" stroke-width="24" fill="none"/>`,
    high: `<path d="M${P(F[0] - 160, Hb[1] + 120)}L${P(F[0] + 190, Hb[1] + 70)}" stroke="#1d1f23" stroke-width="22" stroke-linecap="round"/>`,
    beak: `<path d="M${P(Hb[0] + 30, Hb[1] + 40)}L${P(Hb[0] + 330, Hb[1] + 170)}L${P(Hb[0] + 40, Hb[1] + 120)}Z" fill="${acc}"/><path d="M${P(F[0] - fr * .6, F[1] - fr * .95)}A${fr + 30} ${fr + 30} 0 0 1 ${P(F[0] + fr * .55, F[1] - fr * .9)}" stroke="#1d1f23" stroke-width="22" fill="none"/>`,
  }[g.guard] || '';
  // handlebar
  const G = g.G; out.push(ln([Ht[0], Ht[1]], [Ht[0] + 10, Ht[1] - 40], '#2b2e33', 22));
  const bar = `<path d="M${P(Ht[0] + 10, Ht[1] - 40)}Q${P((Ht[0] + G[0]) / 2 + 20, G[1] - 10)} ${P(...G)}" stroke="#2b2e33" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="${G[0]}" cy="${G[1]}" r="18" fill="#141414"/>`;
  // lamp / fairing
  const L = [Ht[0] + 80, Ht[1] + 70];
  const lamp = {
    round: `<path d="M${P(Ht[0] + 10, Ht[1] + 50)}L${P(L[0], L[1])}" stroke="${chrome}" stroke-width="16"/><circle cx="${L[0]}" cy="${L[1]}" r="88" fill="${chrome}" stroke="#141414" stroke-width="7"/><circle cx="${L[0] + 14}" cy="${L[1]}" r="62" fill="#fff6d0" class="hl"/>`,
    small: `<circle cx="${L[0] - 10}" cy="${L[1]}" r="66" fill="#2b2e33" stroke="#141414" stroke-width="6"/><circle cx="${L[0]}" cy="${L[1]}" r="46" fill="#fff6d0" class="hl"/>`,
    comm: `<path d="M${P(Ht[0] - 10, Ht[1] - 20)}L${P(Ht[0] + 150, Ht[1] + 30)}L${P(Ht[0] + 140, Ht[1] + 150)}L${P(Ht[0] + 10, Ht[1] + 150)}Z" fill="${col}" stroke="#141414" stroke-width="6"/><path d="M${P(Ht[0] + 135, Ht[1] + 50)}L${P(Ht[0] + 130, Ht[1] + 130)}" stroke="#fff6d0" stroke-width="20" class="hl"/>`,
    beak: `<path d="M${P(Ht[0] - 30, Ht[1] - 10)}L${P(Ht[0] + 60, Ht[1] - 260)}L${P(Ht[0] + 120, Ht[1] - 240)}L${P(Ht[0] + 130, Ht[1] + 20)}Z" fill="#b7d4dc" opacity=".55" stroke="#141414" stroke-width="5"/><path d="M${P(Ht[0] - 20, Ht[1] - 20)}L${P(Ht[0] + 150, Ht[1] + 20)}L${P(Ht[0] + 130, Ht[1] + 160)}L${P(Ht[0] - 10, Ht[1] + 140)}Z" fill="${acc}" stroke="#141414" stroke-width="6"/><circle cx="${Ht[0] + 110}" cy="${Ht[1] + 80}" r="48" fill="#fff6d0" class="hl"/>`,
    fair: `<path d="M${P(Ht[0] - 60, Ht[1] - 100)}L${P(Ht[0] + 60, Ht[1] - 170)}L${P(Ht[0] + 240, Ht[1] + 100)}L${P(Ht[0] + 120, Ht[1] + 220)}L${P(C[0] + 220, C[1] + 60)}L${P(C[0] - 60, C[1] + 70)}L${P(C[0] - 40, seatY + 60)}L${P(sf, seatY + 40)}Z" fill="${col}" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><path d="M${P(Ht[0] - 60, Ht[1] - 100)}L${P(Ht[0] + 60, Ht[1] - 170)}L${P(Ht[0] + 100, Ht[1] - 100)}Z" fill="#9ec3cf" opacity=".8"/><path d="M${P(Ht[0] + 150, Ht[1] + 60)}L${P(Ht[0] + 215, Ht[1] + 110)}" stroke="#fff6d0" stroke-width="22" stroke-linecap="round" class="hl"/><path d="M${P(C[0] - 20, C[1] - 40)}L${P(C[0] + 200, C[1] - 10)}" stroke="${acc}" stroke-width="18"/>`,
    tour: `<path d="M${P(Ht[0] - 120, Ht[1] - 80)}L${P(Ht[0] + 20, Ht[1] - 330)}L${P(Ht[0] + 110, Ht[1] - 300)}L${P(Ht[0] + 220, Ht[1] + 80)}L${P(Ht[0] + 110, Ht[1] + 240)}L${P(C[0] + 160, C[1] - 40)}L${P(sf + 20, seatY + 60)}Z" fill="${col}" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><path d="M${P(Ht[0] - 40, Ht[1] - 120)}L${P(Ht[0] + 20, Ht[1] - 330)}L${P(Ht[0] + 110, Ht[1] - 300)}L${P(Ht[0] + 70, Ht[1] - 120)}Z" fill="#9ec3cf" opacity=".75"/><path d="M${P(Ht[0] + 160, Ht[1] + 60)}L${P(Ht[0] + 205, Ht[1] + 110)}" stroke="#fff6d0" stroke-width="24" stroke-linecap="round" class="hl"/>`,
  }[g.lamp] || '';
  const back = `<g>${ex}${rearW}</g>`;
  const rider = o.rider ? riderSVG(g, o.rider === true ? {} : o.rider) : { far: '', near: '' };
  return `<g class="moto">${back}${rider.far}${out.join('')}${frontW}${ff}${lamp}${rider.near}${bar}</g>`;
}
function engineSVG(g) {
  const [cx, cy] = g.C, fin = (x, y, w, h, n, ang) => { let s = `<g transform="rotate(${ang} ${x} ${y + h})"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="10" fill="#8a9097" stroke="#2b2e33" stroke-width="5"/>`; for (let i = 1; i < n; i++) s += `<path d="M${x - w / 2 - 16} ${y + i * h / n}h${w + 32}" stroke="#a9afb6" stroke-width="10"/>`; return s + `<rect x="${x - w / 2 + 10}" y="${y - 30}" width="${w - 20}" height="40" rx="8" fill="#6c727a"/></g>`; };
  const cc = `<path d="M${cx - 190} ${cy - 70}Q${cx - 200} ${cy + 100} ${cx - 120} ${cy + 110}L${cx + 140} ${cy + 110}Q${cx + 190} ${cy + 40} ${cx + 160} ${cy - 80}Z" fill="#7b8189" stroke="#2b2e33" stroke-width="6"/><circle cx="${cx - 90}" cy="${cy + 20}" r="62" fill="#9aa0a8" stroke="#2b2e33" stroke-width="5"/>`;
  const top = g.seatY + 120;
  switch (g.eng) {
    case 'single': return cc + fin(cx + 50, top + 20, 150, cy - 90 - top - 20, 7, 12);
    case 'small': return `<path d="M${cx - 160} ${cy - 50}Q${cx - 170} ${cy + 90} ${cx - 100} ${cy + 95}L${cx + 120} ${cy + 95}Q${cx + 160} ${cy + 30} ${cx + 130} ${cy - 60}Z" fill="#7b8189" stroke="#2b2e33" stroke-width="6"/>` + fin(cx + 60, top + 70, 120, cy - 70 - top - 70, 6, 35);
    case 'liquid': return cc + fin(cx + 40, top + 30, 150, cy - 90 - top - 30, 3, 10) + `<rect x="${cx + 150}" y="${top + 10}" width="60" height="230" rx="10" fill="#2b2e33"/><path d="M${cx + 160} ${top + 30}v190M${cx + 180} ${top + 30}v190M${cx + 200} ${top + 30}v190" stroke="#555" stroke-width="5"/>`;
    case 'twin': return cc + fin(cx + 30, top + 10, 210, cy - 90 - top - 10, 8, 8);
    case 'vtwin': return cc + fin(cx - 70, top + 40, 130, cy - 70 - top - 40, 7, -24) + fin(cx + 100, top + 40, 130, cy - 70 - top - 40, 7, 24);
    case 'four': return cc + fin(cx + 60, top + 40, 200, cy - 90 - top - 40, 4, 30);
    default: return cc;
  }
}
function scooterSVG(g, col, acc, o) {
  const { rr, fr, wb, F, Ht, seatY } = g;
  return `<g class="moto">${wheelSVG(0, 0, rr, { tw: 70 })}<path d="M${P(-260, -60)}Q${P(-280, seatY + 40)} ${P(-60, seatY + 50)}L${P(520, seatY + 70)}Q${P(560, 60)} ${P(640, 90)}L${P(F[0] - 260, 100)}Q${P(F[0] - 160, -200)} ${P(Ht[0] - 40, Ht[1] + 60)}L${P(Ht[0] + 70, Ht[1] + 90)}Q${P(F[0] - 60, -150)} ${P(F[0] - 90, 0)}L${P(F[0] - 330, 150)}L${P(80, 150)}Q${P(-60, 140)} ${P(-140, 40)}Z" fill="${col}" stroke="#141414" stroke-width="8"/><path d="M${P(-120, seatY - 10)}Q${P(150, seatY - 50)} ${P(480, seatY + 10)}L${P(470, seatY + 60)}L${P(-110, seatY + 50)}Z" fill="#3b2418"/>${ln([Ht[0] + 20, Ht[1] + 60], F, '#2b2e33', 34)}${wheelSVG(F[0], F[1], fr, { tw: 70 })}<path d="M${P(F[0] - 80, F[1] - fr - 20)}A${fr + 30} ${fr + 30} 0 0 1 ${P(F[0] + fr * .7, F[1] - fr * .75)}" stroke="${col}" stroke-width="30" fill="none"/><path d="M${P(Ht[0] - 140, Ht[1] - 40)}L${P(Ht[0] + 80, Ht[1] - 30)}L${P(Ht[0] + 60, Ht[1] + 50)}L${P(Ht[0] - 120, Ht[1] + 40)}Z" fill="${acc}" stroke="#141414" stroke-width="6"/><circle cx="${Ht[0] + 40}" cy="${Ht[1] + 10}" r="34" fill="#fff6d0" class="hl"/></g>`;
}
function riderSVG(g, o = {}) {
  const jersey = o.jersey || '#2d3a4a', helmet = o.helmet || '#d0391f', skin = '#b98563', pants = o.pants || '#25272b';
  const H = g.hip, lean = (o.lean ?? g.lean) * Math.PI / 180, ankle = [g.peg[0] + 30, g.peg[1] - 50];
  const K = knee(H, ankle, 450, 450, g.st === 'cruiser' ? -1 : -1);
  let S = [H[0] + 470 * Math.sin(lean), H[1] - 470 * Math.cos(lean)];
  // pull shoulder towards bars if out of reach
  const reach = Math.hypot(g.G[0] - S[0], g.G[1] - S[1]); if (reach > 610) { const k = (reach - 600) / reach; S = [lerp(S[0], g.G[0], k), lerp(S[1], g.G[1], k)]; }
  const E = knee(S, g.G, 300, 300, 1);
  const hd = [S[0] + 60 + 40 * Math.sin(lean), S[1] - 135];
  const leg = (dx, c) => `${ln(H.map((v, i) => v + (i ? 0 : dx)), K, c, 120)}${ln(K, ankle, c, 96)}<path d="M${P(ankle[0] - 40, ankle[1] - 10)}l140 20l-10 60l-140 -10z" fill="#141414"/>`;
  const far = `<g opacity=".72">${leg(0, '#1b1c1f')}</g>`;
  const near = `<g>${leg(0, pants)}${ln(H, S, jersey, 175)}${ln(S, E, jersey, 92)}${ln(E, g.G, jersey, 80)}<circle cx="${g.G[0]}" cy="${g.G[1]}" r="38" fill="#141414"/><circle cx="${hd[0]}" cy="${hd[1]}" r="128" fill="${helmet}" stroke="#141414" stroke-width="8"/><path d="M${P(hd[0] + 20, hd[1] - 40)}a110 110 0 0 1 110 70l-10 50h-100z" fill="#1d2735"/></g>`;
  return { far, near };
}

/* ── Engine audio (shared) ── */
const Audio = (() => {
  let ctx = null, master = null, muted = store.get('lrn-moto-mute', false); const bursts = {};
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .55;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination); return ctx;
  }
  function burst(f0) { // decaying thump buffer
    const k = Math.round(f0); if (bursts[k]) return bursts[k];
    const sr = ctx.sampleRate, n = Math.floor(sr * .11), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let lp = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, env = Math.exp(-t / .022) * (1 - Math.exp(-t / .0015)); lp += ((Math.random() * 2 - 1) - lp) * .25; d[i] = env * (Math.sin(6.283 * f0 * t) * .75 + Math.sin(6.283 * f0 * 2.03 * t) * .2 + lp * .6); }
    return (bursts[k] = b);
  }
  class Engine {
    constructor(offs, f0 = 62) { this.offs = offs; this.f0 = f0; this.rpm = 1000; this.on = false; this.next = 0; this.t = null; this.cyc = 0; }
    start() { if (!init()) return; this.out = ctx.createBiquadFilter(); this.out.type = 'lowpass'; this.out.frequency.value = 1100; this.out.Q.value = 2;
      const ws = ctx.createWaveShaper(), cur = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cur[i] = Math.tanh(2.2 * x); } ws.curve = cur;
      this.g = ctx.createGain(); this.g.gain.value = 0; this.out.connect(ws); ws.connect(this.g); this.g.connect(master); this.g.gain.setTargetAtTime(.9, ctx.currentTime, .05);
      this.on = true; this.next = ctx.currentTime + .05; this.t = setInterval(() => this.pump(), 20); }
    pump() { if (!this.on) return; const T = 120 / this.rpm; while (this.next < ctx.currentTime + .12) {
        for (const o of this.offs) { const s = ctx.createBufferSource(); s.buffer = burst(this.f0 + (this.rpm - 1000) / 120); const gg = ctx.createGain(); gg.gain.value = .55 + Math.random() * .25 - (this.rpm > 6000 ? .2 : 0); s.connect(gg); gg.connect(this.out); s.start(this.next + o / 720 * T); }
        this.out.frequency.setTargetAtTime(700 + this.rpm * .35, ctx.currentTime, .05); this.next += T; this.cyc++; } }
    stop() { this.on = false; clearInterval(this.t); if (this.g) { this.g.gain.setTargetAtTime(0, ctx.currentTime, .08); const g = this.g; setTimeout(() => g.disconnect(), 600); } }
  }
  function crank(dur = .7) { if (!init()) return; const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; d[i] = (Math.sin(6.283 * 38 * t) > .4 ? .5 : -.1) * Math.exp(-((t - dur / 2) ** 2) / .08) * (.6 + Math.random() * .4); } const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; s.connect(f); f.connect(master); s.start(); }
  function setMute(m) { muted = m; store.set('lrn-moto-mute', m); if (master) master.gain.setTargetAtTime(m ? 0 : .55, ctx.currentTime, .05); }
  return { init, Engine, crank, setMute, get muted() { return muted; }, get ctx() { return ctx; } };
})();

/* ── Hero: the garage ── */
(() => {
  const svg = $('#garage'); if (!svg) return;
  const sc = .31, bx = 790, by = 712 - STY.classic.rr * sc; // bike transform
  const pegs = [...Array(14)].map((_, i) => `<circle cx="${160 + (i % 7) * 46}" cy="${210 + Math.floor(i / 7) * 46}" r="4" fill="#0c0d0f"/>`).join('');
  const tools = `<g fill="#3a3e46" opacity=".9"><rect x="180" y="190" width="14" height="120" rx="6"/><circle cx="187" cy="186" r="20" fill="none" stroke="#3a3e46" stroke-width="10"/><rect x="250" y="200" width="12" height="110" rx="5"/><path d="M236 196h40v16h-40z"/><rect x="320" y="195" width="16" height="90" rx="6"/><circle cx="328" cy="300" r="16"/><path d="M380 200l40 0l-8 100l-24 0z"/><rect x="440" y="196" width="10" height="120" rx="4"/></g>`;
  svg.innerHTML = `<defs><radialGradient id="bulb" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset=".4" stop-color="#ffb000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17181b"/><stop offset="1" stop-color="#22242a"/></linearGradient><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26282d"/><stop offset="1" stop-color="#0d0e10"/></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient><pattern id="brick" width="120" height="50" patternUnits="userSpaceOnUse"><path d="M0 0h120M0 25h120M60 0v25M0 25v25M120 25v25" stroke="#000" stroke-opacity=".28" stroke-width="2"/></pattern></defs>
    <rect width="1600" height="900" fill="url(#wall)"/><rect width="1600" height="700" fill="url(#brick)"/>
    <rect x="140" y="170" width="340" height="170" rx="6" fill="#2c2f35" stroke="#0c0d0f" stroke-width="3"/>${pegs}${tools}
    <g opacity=".85"><rect x="1240" y="520" width="300" height="20" fill="#3a2a1d"/><rect x="1260" y="540" width="16" height="170" fill="#2a1d14"/><rect x="1500" y="540" width="16" height="170" fill="#2a1d14"/><rect x="1300" y="470" width="70" height="50" rx="6" fill="#8c1c13"/><rect x="1390" y="490" width="110" height="30" rx="4" fill="#3a3e46"/></g>
    <text x="1230" y="300" font-family="Yellowtail" font-size="64" fill="#d4a24c" opacity=".22" transform="rotate(-6 1230 300)">Made like a gun</text>
    <rect y="700" width="1600" height="200" fill="url(#floor)"/><path d="M0 700H1600" stroke="#000" stroke-width="3" opacity=".6"/>
    <ellipse cx="${bx + 695 * sc}" cy="716" rx="${560 * sc * 1.4}" ry="34" fill="#000" opacity=".55"/>
    <path id="beamp" d="M${bx + 1500 * sc} ${by + 40} L1600 380 L1600 760 Z" fill="url(#beam)" opacity="0"/>
    <path d="M800 0 L800 90" stroke="#111" stroke-width="3"/><circle cx="800" cy="104" r="16" fill="#ffe3a3" id="bulbc"/><path d="M800 104 L260 900 L1340 900 Z" fill="url(#bulb)" id="cone"/>
    <g id="puffs"></g>
    <g id="hbike" transform="translate(${bx} ${by}) scale(${sc})"><g id="hbike-in">${moto('classic', { col: '#7d1810' })}</g></g>`;
  // tach
  const tt = $('#tach-ticks'), toXY = (r, v) => { const a = (-120 + v / 8 * 240) * Math.PI / 180; return [100 + r * Math.sin(a), 104 - r * Math.cos(a)]; };
  let ts = ''; for (let v = 0; v <= 8; v++) { const [x1, y1] = toXY(82, v), [x2, y2] = toXY(70, v), [x3, y3] = toXY(56, v); ts += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v >= 6 ? '#ff4b2b' : '#c9ced6'}" stroke-width="3"/><text x="${x3}" y="${y3 + 4}" text-anchor="middle" font-family="Chivo Mono" font-size="11" fill="${v >= 6 ? '#ff4b2b' : '#9aa0a8'}">${v}</text>`; }
  tt.innerHTML = ts;
  const needle = $('#tach-n'), rpmEl = $('#tach-rpm'), ign = $('#ign'), rev = $('#rev'), beam = $('#beamp'), hb = $('#hbike-in'), puffs = $('#puffs');
  let eng = null, on = false, rpm = 0, target = 0, held = false, raf = 0, last = 0, puffT = 0;
  const hls = () => $$('.hl', hb);
  function loop(t) { const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    target = on ? (held ? 6000 : 1000 + Math.sin(t / 300) * 40) : 0;
    rpm += (target - rpm) * (target > rpm ? 3.2 : 1.6) * dt; if (rpm < 5 && !on) rpm = 0;
    needle.style.transform = `rotate(${-120 + clamp(rpm / 8000, 0, 1) * 240}deg)`; rpmEl.textContent = fmt(Math.round(rpm / 10) * 10);
    if (eng) eng.rpm = Math.max(600, rpm);
    if (on && t - puffT > 120000 / Math.max(rpm, 600) * (held ? 2 : 1)) { puffT = t; const p = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); const px = bx - 40 * sc - 30, py = by + 60 * sc; p.setAttribute('cx', px); p.setAttribute('cy', py); p.setAttribute('r', 8); p.setAttribute('fill', '#cfd3d8'); p.setAttribute('opacity', .35); puffs.appendChild(p);
      p.animate([{ transform: 'translate(0,0) scale(1)', opacity: .35 }, { transform: `translate(${-80 - rpm / 60}px,-${30 + Math.random() * 30}px) scale(4)`, opacity: 0 }], { duration: 1400, easing: 'ease-out' }).onfinish = () => p.remove(); }
    if (on || rpm > 0) raf = requestAnimationFrame(loop); else raf = 0; }
  function setOn(v) { on = v; ign.classList.toggle('run', v); ign.querySelector('span').textContent = v ? 'Stop' : 'Start'; rev.disabled = !v; beam.style.transition = 'opacity .4s'; beam.style.opacity = v ? 1 : 0; hb.classList.toggle('bike-shake', v && !reduce); hls().forEach(h => h.setAttribute('fill', v ? '#fffbe6' : '#fff6d0'));
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
  ign.addEventListener('click', () => {
    if (on) { setOn(false); eng && eng.stop(); eng = null; return; }
    Audio.init(); Audio.crank(.6); ign.disabled = true;
    setTimeout(() => { ign.disabled = false; eng = new Audio.Engine([0], 58); eng.rpm = 1000; eng.start(); setOn(true); rpm = 1400; }, 650);
  });
  const down = e => { if (!on) return; e.preventDefault && e.preventDefault(); held = true; rev.classList.add('on'); }, up = () => { held = false; rev.classList.remove('on'); };
  rev.addEventListener('pointerdown', down); addEventListener('pointerup', up); rev.addEventListener('pointerleave', up);
  addEventListener('keydown', e => { if ((e.key === 'r' || e.key === 'R') && !e.repeat && on && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) down(e); });
  addEventListener('keyup', e => { if (e.key === 'r' || e.key === 'R') up(); });
  vis($('#top'), v => { if (!v && on) { setOn(false); eng && eng.stop(); eng = null; } });
  needle.style.transform = 'rotate(-120deg)';
})();

/* ── Chrome: mute, cluster, route, reveals, lightbox, credits ── */
(() => {
  const mute = $('#mute'); mute.setAttribute('aria-pressed', Audio.muted); mute.addEventListener('click', () => { const m = !Audio.muted; Audio.setMute(m); mute.setAttribute('aria-pressed', m); });
  const mast = $('#mast'), cl = $('#cluster'), route = $('#route'), list = $('#route-list');
  // cluster ticks
  const T = $('#cl-ticks'); let s = ''; for (let i = 0; i <= 10; i++) { const a = (-120 + i * 24) * Math.PI / 180; s += `<line x1="${60 + 48 * Math.sin(a)}" y1="${60 - 48 * Math.cos(a)}" x2="${60 + 41 * Math.sin(a)}" y2="${60 - 41 * Math.cos(a)}" stroke="${i > 8 ? '#ff4b2b' : '#c9ced6'}" stroke-width="${i % 2 ? 1.5 : 3}"/>`; } T.innerHTML = s;
  const fuel = $('#cl-fuel'), needle = $('#cl-needle'), gearEl = $('#cl-gear'), lbl = $('#cl-lbl');
  const secs = $$('[data-ch]'); const ord = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  let n = 0; list.innerHTML = secs.map((x, i) => { const isP = x.classList.contains('part'); if (!isP && x.id !== 'ch-open') n++; return `<li class="${isP ? 'part' : ''}" data-i="${i}"><a href="#${x.id}"><span>${isP ? x.dataset.gear : x.id === 'ch-open' ? 'N' : String(n).padStart(2, '0')}</span>${x.dataset.ch}</a></li>`; }).join('');
  const lis = $$('li', list);
  cl.addEventListener('click', () => { const o = !route.classList.contains('open'); route.classList.toggle('open', o); cl.setAttribute('aria-expanded', o); });
  $('#route-x').addEventListener('click', () => { route.classList.remove('open'); cl.setAttribute('aria-expanded', false); });
  list.addEventListener('click', e => { if (e.target.closest('a')) { route.classList.remove('open'); } });
  let curGear = null, ticking = false;
  function onScroll() { ticking = false; const y = scrollY, H = document.documentElement.scrollHeight - innerHeight, p = clamp(y / H, 0, 1);
    mast.classList.toggle('solid', y > innerHeight * .7); cl.classList.toggle('on', y > innerHeight * .8);
    needle.style.transform = `rotate(${-120 + p * 216}deg)`;
    const f = 1 - p, a0 = 140 * Math.PI / 180, a1 = a0 + f * 80 * Math.PI / 180; fuel.setAttribute('d', `M${60 + 34 * Math.cos(a0)} ${60 + 34 * Math.sin(a0)} A34 34 0 0 1 ${60 + 34 * Math.cos(a1)} ${60 + 34 * Math.sin(a1)}`);
    let ci = 0; secs.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * .4) ci = i; });
    lis.forEach((l, i) => { l.classList.toggle('done', i < ci); l.classList.toggle('cur', i === ci); });
    const gr = y < innerHeight * .8 ? 'N' : secs[ci].dataset.gear;
    if (gr !== curGear) { const prev = curGear; curGear = gr; gearEl.textContent = gr; gearEl.className = gr === 'N' ? 'n' : 'g';
      lbl.textContent = gr === 'N' ? 'neutral' : ord[gr - 1] + ' gear'; if (prev !== null && gr !== 'N' && +gr > +(prev === 'N' ? 0 : prev)) toast(`Shifted into ${ord[gr - 1]} · ${secs.find(x => x.dataset.gear === gr && x.classList.contains('part'))?.dataset.ch.split('· ')[1] || ''}`); }
    if (p > .985 && !onScroll.done) { onScroll.done = true; toast('Fuel on reserve. You made it to the end. Ride safe!'); }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  // reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.fig,.photo,.spot,.plate,.note,.pull').forEach(el => { el.classList.add('rv'); io.observe(el); });
  // lightbox
  const lb = $('#lb'), lbi = $('img', lb);
  document.addEventListener('click', e => { const im = e.target.closest('.photo img,.spot img'); if (im) { lbi.src = im.src; lbi.alt = im.alt; lb.hidden = false; } });
  lb.addEventListener('click', () => lb.hidden = true); addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
  // credits
  const C = {"reitwagen":"Daimler Reitwagen.JPG","hildebrand":"Hildebrand & Wolfmuller UMMC Museum.jpg","brough":"Paris Motorshow2018 Brough Superior SS100 noBG 02.jpg","bulletold":"Royal Enfield Bullet 350 1955.JPG","supercub":"Honda super cub, 1st Gen. 1958, Left side.jpg","cb750":"Honda CB 750 Four.jpg","rx100":"Yamaha RX100 genuine.jpg","yezdi":"Yezdi D 250 Classic.JPG","rajdoot":"Rajdoot Motorcycle.jpg","splendor":"Hero Honda Splendor 2007.jpg","pulsar":"Red Bajaj Pulsar outside hotel in Goa.jpg","classic":"Royal Enfield Classic 350 (2017 Model Year).jpg","hunter":"Hunter 350 side view India Model.png","himalayan":"Royal-Enfield-Himalayan-450.jpg","interceptor":"Royal Enfield Interceptor 650 Jinonice A.jpg","xsr":"Yamaha XSR155 '26 (1).jpg","monster":"Monster 900 - 1993.jpg","gs":"BMW R1200GS K50 2013.jpg","busa":"Hayabusa.jpg","sportster":"Harley-Davidson Sportster XL883 2007.JPG","bonnie":"Triumph Bonneville T120 (1970) - 8962027645.jpg","ninja":"Kawasaki Ninja ZX-10RR 2026.jpg","duke":"Moscow, KTM Duke 390 motorcycle September 2024 04.jpg","khardung":"West To North Motorcycle Rally-2016.jpg","poderosa":"La Poderosa Museo Che Guevara.jpg","speed400":"Triumph Speed 400.jpg","x440":"Harley-Davidson X440T.jpg","goldwing":"Honda Gold Wing GL 1800 (SC79 - 2018).jpg","cafe":"Ryca CS-1.jpg","panigale":"Ducati Panigale V4 R (3).jpg","jawa":"Jawa 42 bike - Classic Legends.jpg","cb350":"Honda CB350 H’ness 350.jpg","apache":"TVS Apache RTR 200 4v.png","r15":"2014 Yamaha YZF-R15.JPG","fatboy":"Harley Davidson Fat Boy 2018 FLFBS.jpg","part1":"Brough Superior SS100 (46273041254).jpg","part2":"Moto Guzzi Stornello Sport 125 engine cutaway.jpg","part3":"Cycle and motorcycle repairer at Saligao- Goa 2019.jpg","part4":"Triumph Bonneville T120 (1967) - 14314240307.jpg","part5":"Royal Enfield Classic 350 - Gran Via - Madrid 01.jpg","part6":"Royalenfield Himalaya.jpg"};
  const used = new Set($$('img[src^="img/"]').map(i => i.getAttribute('src').slice(4, -4)).concat($$('[style*="img/part"]').map(s => s.getAttribute('style').match(/img\/(part\d)/)[1])));
  const W = { ronin: ['TVS Ronin, Midnight Blue (press image)', 'TVS Motor Company, via Hindustan Times Auto', 'https://auto.hindustantimes.com/'] };
  const cr = $('#credits'); if (cr) cr.innerHTML = Object.entries(C).filter(([k]) => used.has(k)).map(([k, f]) => `<li><b>${k}</b>: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}" rel="noopener">${f}</a>, Wikimedia Commons (see file page for author and licence)</li>`).join('') + Object.entries(W).filter(([k]) => used.has(k)).map(([k, w]) => `<li><b>${k}</b>: ${w[0]}, ${w[1]}. Used for personal, non-commercial reference.</li>`).join('');
})();

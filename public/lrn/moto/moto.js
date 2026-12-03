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
const OUT = '#141414';
const rp = (o, a, x, y) => { const c = Math.cos(a), s = Math.sin(a); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
const pts = a => a.map((p, i) => (i ? 'L' : 'M') + P(p[0], p[1])).join('');
function band(cx, cy, r1, r2, a0, a1) { // annular sector, degrees clockwise (y down), a1 > a0
  const p = (r, a) => P(cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)), lg = a1 - a0 > 180 ? 1 : 0;
  return `M${p(r2, a0)}A${r2} ${r2} 0 ${lg} 1 ${p(r2, a1)}L${p(r1, a1)}A${r1} ${r1} 0 ${lg} 0 ${p(r1, a0)}Z`;
}
function limb(a, b, w1, w2, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<path d="M${P(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2)}L${P(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2)}L${P(b[0] - nx * w2 / 2, b[1] - ny * w2 / 2)}L${P(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2)}Z" fill="${fill}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(w1 / 2).toFixed(1)}" fill="${fill}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2).toFixed(1)}" fill="${fill}"/>`;
}
const limbO = (a, b, w1, w2, fill, o = 13) => limb(a, b, w1 + o, w2 + o, OUT) + limb(a, b, w1, w2, fill);
const tube = (d, c, w, o = 10) => `<path d="${d}" stroke="${OUT}" stroke-width="${w + o}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill, sw = 7) => `<path d="${d}" fill="${fill}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`;
function spring(a, b, n, amp, c, w = 9) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; let d = `M${P(a[0], a[1])}`; for (let i = 1; i <= n * 2; i++) { const t = i / (n * 2 + 1), s = i % 2 ? amp : -amp; d += `L${P(a[0] + dx * t + nx * s, a[1] + dy * t + ny * s)}`; } d += `L${P(b[0], b[1])}`; return `<path d="${d}" stroke="${OUT}" stroke-width="${w + 6}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`; }

function wheelSVG(cx, cy, r, o = {}) {
  const tw = o.tw || r * .25, rim = r - tw; let s = '<g class="whl">';
  if (o.knob) for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, x = cx + (r - 4) * Math.cos(a), y = cy + (r - 4) * Math.sin(a); s += `<rect x="${(x - 12).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="24" height="20" rx="4" fill="${OUT}" transform="rotate(${(a * 57.3).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  s += `<circle cx="${cx}" cy="${cy}" r="${(r - tw / 2).toFixed(1)}" fill="none" stroke="#1b1b1b" stroke-width="${tw.toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r - tw * .45).toFixed(1)}" fill="none" stroke="#2e2e2e" stroke-width="${(tw * .22).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="${OUT}" stroke-width="6"/>`;
  if (o.spoke) {
    let d = ''; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, b = a + (i % 2 ? .42 : -.42); d += `M${P(cx + 52 * Math.cos(b), cy + 52 * Math.sin(b))}L${P(cx + (rim - 8) * Math.cos(a), cy + (rim - 8) * Math.sin(a))}`; }
    s += `<path d="${d}" stroke="#d6dadf" stroke-width="3.4"/><circle cx="${cx}" cy="${cy}" r="${rim.toFixed(1)}" fill="none" stroke="#c6cbd1" stroke-width="17"/><circle cx="${cx}" cy="${cy}" r="${(rim - 9).toFixed(1)}" fill="none" stroke="#7d838b" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${(rim + 9).toFixed(1)}" fill="none" stroke="${OUT}" stroke-width="3"/>`;
  } else {
    const wc = o.wc || '#24272c'; s += `<circle cx="${cx}" cy="${cy}" r="${rim.toFixed(1)}" fill="none" stroke="${wc}" stroke-width="20"/>`;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 - 1.57; const q = (rr, aa) => P(cx + rr * Math.cos(aa), cy + rr * Math.sin(aa)); s += `<path d="M${q(44, a - .34)}L${q(rim - 6, a - .07)}L${q(rim - 6, a + .07)}L${q(44, a + .34)}Z" fill="${wc}"/>`; }
    s += `<circle cx="${cx}" cy="${cy}" r="${(rim - 10).toFixed(1)}" fill="none" stroke="#4a4f57" stroke-width="3"/>`;
  }
  if (o.disc) { s += `<circle cx="${cx}" cy="${cy}" r="${(r * .47).toFixed(1)}" fill="none" stroke="#a7adb4" stroke-width="22"/><circle cx="${cx}" cy="${cy}" r="${(r * .47 + 11).toFixed(1)}" fill="none" stroke="#6c727a" stroke-width="2.5"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += `<circle cx="${(cx + r * .47 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * .47 * Math.sin(a)).toFixed(1)}" r="4.5" fill="#5a5f66"/>`; } }
  else if (o.spoke) s += `<circle cx="${cx}" cy="${cy}" r="72" fill="#aab0b7" stroke="${OUT}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="48" fill="#888e96"/>`;
  return s + `<circle cx="${cx}" cy="${cy}" r="28" fill="#5d6269" stroke="#222" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="10" fill="#c9ced6"/></g>`;
}

function engineSVG(g) {
  const [cx, cy] = g.C, tankB = g.seatY + 140; let s = '';
  s += shape(`M${P(cx - 210, cy - 70)}Q${P(cx - 240, cy + 105)} ${P(cx - 120, cy + 120)}L${P(cx + 115, cy + 120)}Q${P(cx + 198, cy + 108)} ${P(cx + 192, cy + 10)}Q${P(cx + 186, cy - 78)} ${P(cx + 100, cy - 92)}L${P(cx - 150, cy - 96)}Q${P(cx - 205, cy - 92)} ${P(cx - 210, cy - 70)}Z`, '#7d838b');
  const cyl = (B, tilt, w, fins) => {
    const a = tilt * Math.PI / 180, h = Math.max(150, (B[1] - tankB) / Math.cos(a)), bh = h - 104, x = B[0] - w / 2, y = B[1];
    let q = `<g transform="rotate(${tilt} ${B[0].toFixed(1)} ${B[1].toFixed(1)})"><rect x="${x.toFixed(1)}" y="${(y - bh).toFixed(1)}" width="${w}" height="${bh.toFixed(1)}" fill="#8d939a" stroke="${OUT}" stroke-width="6"/>`;
    if (fins) { const n = Math.max(3, Math.round(bh / 25)); for (let i = 0; i < n; i++) q += `<rect x="${(x - 16).toFixed(1)}" y="${(y - bh + 7 + i * bh / n).toFixed(1)}" width="${w + 32}" height="11" rx="5" fill="#b5bbc2" stroke="#3a3e46" stroke-width="2.5"/>`; }
    else q += `<path d="M${P(x, y - bh * .4)}h${w}M${P(x, y - bh * .75)}h${w}" stroke="#5f656d" stroke-width="4"/>`;
    q += `<rect x="${(x - 20).toFixed(1)}" y="${(y - bh - 72).toFixed(1)}" width="${w + 40}" height="76" rx="14" fill="#9ea4ab" stroke="${OUT}" stroke-width="6"/>${fins ? `<path d="M${P(x - 20, y - bh - 46)}h${w + 40}M${P(x - 20, y - bh - 22)}h${w + 40}" stroke="#6c727a" stroke-width="4"/>` : ''}<rect x="${(x + 6).toFixed(1)}" y="${(y - bh - 106).toFixed(1)}" width="${w - 12}" height="40" rx="17" fill="#c4c9cf" stroke="${OUT}" stroke-width="6"/></g>`;
    return { q, port: rp(B, a, w / 2 + 4, -bh - 30), back: rp(B, a, -w / 2 - 4, -bh - 30) };
  };
  const covers = `<circle cx="${cx - 70}" cy="${cy + 15}" r="76" fill="#a5abb2" stroke="${OUT}" stroke-width="5"/><circle cx="${cx - 70}" cy="${cy + 15}" r="50" fill="none" stroke="#d0d4d9" stroke-width="6"/><circle cx="${cx - 92}" cy="${cy - 8}" r="14" fill="#d0d4d9" opacity=".6"/><circle cx="${cx + 112}" cy="${cy + 32}" r="44" fill="#979da5" stroke="${OUT}" stroke-width="5"/>`;
  let c, port, port2;
  switch (g.eng) {
    case 'small': c = cyl([cx + 60, cy - 84], 30, 118, 1); break;
    case 'twin': c = cyl([cx + 30, cy - 92], 6, 210, 1); break;
    case 'liquid': c = cyl([cx + 40, cy - 92], 10, 150, 0); break;
    case 'four': c = cyl([cx + 50, cy - 92], 30, 200, 0); break;
    case 'vtwin': { const r = cyl([cx - 55, cy - 92], -26, 124, 1), f = cyl([cx + 75, cy - 92], 26, 124, 1); s += r.q + f.q; port = f.port; port2 = r.back; break; }
    default: c = cyl([cx + 40, cy - 92], 8, 150, 1);
  }
  if (c) { s += c.q; port = c.port; port2 = c.back; }
  if (g.eng === 'single' || g.eng === 'twin') s += `<rect x="${(port2[0] - 46).toFixed(1)}" y="${(port2[1] + 6).toFixed(1)}" width="56" height="44" rx="12" fill="#3a3e46" stroke="${OUT}" stroke-width="5"/>`; // carb / throttle body
  s += covers;
  if (g.eng === 'liquid' || g.eng === 'four') { const t = g.seatY + 150, x0 = cx + 210; s += shape(`M${P(x0, t)}L${P(x0 + 90, t + 24)}L${P(x0 + 64, cy - 56)}L${P(x0 - 22, cy - 66)}Z`, '#26292e', 6) + `<path d="${[1, 2, 3, 4, 5, 6].map(i => { const k = i / 7; return `M${P(x0 - 22 * k + 4, t + (cy - 66 - t) * k)}L${P(x0 + 90 - 26 * k - 4, t + 24 + (cy - 56 - t - 24) * k)}`; }).join('')}" stroke="#4a4f57" stroke-width="4"/>`; }
  return { s, port, port2 };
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
  if (g.scooter) return scooterSVG(g, col, acc, o);
  const frameC = st === 'roadster' ? '#b8322a' : '#1d1f23', chrome = '#d3d7dc', dark = '#2b2e33', S = [], add = x => S.push(x);
  const piv = [wb * .36, C[1] - 55];
  const tailX = { saddle: -190, bench: -230, step: -250, hump: sf - 560, flat: -175, low: -200, tall: -250, sport: -210, king: -320 }[g.seat] ?? -200;
  const Bk = [sf - 20, seatY + 100], Tail = [tailX + 50, seatY + 72];
  const rearW = wheelSVG(0, 0, rr, { spoke: g.spoke, knob: g.knob, disc: !g.spoke, tw: st === 'cruiser' ? 96 : null });
  const fDisc = !(st === 'commuter');
  const frontW = wheelSVG(F[0], F[1], fr, { spoke: g.spoke, knob: g.knob, disc: fDisc, tw: st === 'adventure' ? 66 : st === 'cruiser' ? 90 : null });
  // chain, sprocket, swingarm
  const fsp = [piv[0] + 50, piv[1] + 20];
  add(`<circle cx="0" cy="0" r="100" fill="#4a4f57" stroke="${OUT}" stroke-width="5"/><circle cx="0" cy="0" r="106" fill="none" stroke="#3a3e46" stroke-width="12" stroke-dasharray="9 7"/>`);
  add(`<path d="M${P(0, -106)}L${P(fsp[0], fsp[1] - 40)}M${P(0, 106)}L${P(fsp[0], fsp[1] + 40)}" stroke="${OUT}" stroke-width="16"/><path d="M${P(0, -106)}L${P(fsp[0], fsp[1] - 40)}M${P(0, 106)}L${P(fsp[0], fsp[1] + 40)}" stroke="#6c727a" stroke-width="9" stroke-dasharray="10 5"/>`);
  add(limbO(piv, [0, 0], 60, 44, g.shock === 'mono' ? '#3a3e46' : dark));
  add(`<rect x="-34" y="-20" width="68" height="40" rx="8" fill="#8a9097" stroke="${OUT}" stroke-width="5"/>`);
  // rear fender
  const fen = { deep: shape(band(0, 0, rr + 16, rr + 62, 160, 300), col, 6) + tube(pts([[-rr * .55, -rr * .45], [-rr * .82, -rr * .66]]), chrome, 12, 6),
    short: shape(band(0, 0, rr + 14, rr + 44, 205, 290), dark, 6), high: shape(band(0, 0, rr + 18, rr + 48, 210, 292), dark, 6),
    hug: shape(band(0, 0, rr + 10, rr + 34, 235, 300), dark, 6), beak: shape(band(0, 0, rr + 16, rr + 46, 212, 292), dark, 6) }[g.guard] || '';
  add(fen);
  if (g.guard === 'hug' || g.guard === 'beak' || g.guard === 'short' || g.guard === 'high') { const pl = [tailX - 30, seatY + 200]; add(tube(pts([[Tail[0] - 10, Tail[1] + 10], pl]), dark, 16, 6) + `<rect x="${(pl[0] - 70).toFixed(1)}" y="${(pl[1] - 10).toFixed(1)}" width="120" height="70" rx="8" fill="#f2efe6" stroke="${OUT}" stroke-width="5" transform="rotate(-12 ${pl[0].toFixed(1)} ${pl[1].toFixed(1)})"/>`); }
  // frame
  const Df = [C[0] + 205, C[1] - 30], Cr1 = [C[0] + 150, C[1] + 140], Cr2 = [piv[0] + 10, C[1] + 140];
  add(tube(pts([Bk, Tail]) + pts([[piv[0] - 30, piv[1] - 50], [Tail[0] + 210, Tail[1] + 12]]), frameC, 20, 8));
  add(tube(pts([[Ht[0] - 10, Ht[1] + 38], Bk, piv]), frameC, 28, 8));
  add(tube(pts([[Hb[0] - 6, Hb[1] + 4], Df, Cr1, Cr2, piv]), frameC, 26, 8));
  add(tube(pts([Hb, Ht]), frameC, 54, 8));
  // engine + exhaust
  const E = engineSVG(g); add(E.s);
  const pp = E.port, hdr = d => tube(d, chrome, 30, 10) + `<path d="${d}" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round" transform="translate(-4 -7)"/>`;
  const can = (a, b, w1, w2, c = chrome, tip = '#3a3e46') => limbO(a, b, w1, w2, c) + `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2 - 8).toFixed(1)}" fill="${tip}"/>` + limb([lerp(a[0], b[0], .08), lerp(a[1], b[1], .08) - w1 * .22], [lerp(a[0], b[0], .9), lerp(a[1], b[1], .9) - w2 * .22], 7, 7, 'rgba(255,255,255,.5)');
  const under = [C[0] + 40, C[1] + 168], ex = {
    pea: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 90, pp[1] + 90)} ${P(C[0] + 230, C[1] + 150)} ${P(under[0], under[1])}L${P(C[0] - 160, C[1] + 152)}`) + can([C[0] - 160, C[1] + 152], [-160, 40], 46, 64),
    pea2: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 90, pp[1] + 90)} ${P(C[0] + 230, C[1] + 150)} ${P(under[0], under[1])}L${P(C[0] - 160, C[1] + 152)}`) + can([C[0] - 160, C[1] + 152], [-130, 50], 44, 58) + can([C[0] - 200, C[1] + 90], [-110, -20], 40, 54),
    comm: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 60, pp[1] + 110)} ${P(C[0] + 160, C[1] + 160)} ${P(under[0], under[1])}L${P(C[0] - 150, C[1] + 145)}`) + can([C[0] - 150, C[1] + 145], [40, -10], 66, 72, '#2b2e33', '#141414') + limb([C[0] - 200, C[1] + 110], [140, 40], 30, 30, '#b9bec5'),
    stub: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 50, pp[1] + 110)} ${P(C[0] + 150, C[1] + 170)} ${P(under[0], under[1])}`) + can([C[0] + 20, C[1] + 168], [C[0] - 250, C[1] + 120], 92, 100, '#2b2e33', '#141414'),
    high: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 70, pp[1] + 150)} ${P(C[0] + 90, C[1] - 40)} ${P(C[0] - 60, C[1] - 76)}L${P(piv[0] - 30, C[1] - 112)}`) + can([piv[0] - 30, C[1] - 112], [-60, seatY + 225], 64, 70) + `${limb([lerp(piv[0] - 30, -60, .12), lerp(C[1] - 112, seatY + 225, .12) - 6], [lerp(piv[0] - 30, -60, .55), lerp(C[1] - 112, seatY + 225, .55) - 6], 40, 44, '#2b2e33')}`,
    long: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 80, pp[1] + 120)} ${P(C[0] + 120, C[1] + 170)} ${P(C[0] - 40, C[1] + 160)}L${P(-90, 110)}`) + hdr(`M${P(E.port2[0], E.port2[1])}C${P(E.port2[0] - 60, E.port2[1] + 120)} ${P(C[0] - 100, C[1] + 100)} ${P(C[0] - 200, C[1] + 100)}L${P(-130, 50)}`) + `<circle cx="-90" cy="110" r="14" fill="#3a3e46"/><circle cx="-130" cy="50" r="14" fill="#3a3e46"/>`,
    adv: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 60, pp[1] + 130)} ${P(C[0] + 160, C[1] + 170)} ${P(under[0], under[1])}L${P(C[0] - 170, C[1] + 130)}L${P(piv[0] - 60, C[1] + 30)}L${P(piv[0] - 150, seatY + 270)}`) + can([piv[0] - 150, seatY + 270], [-30, seatY + 205], 76, 82, '#3a3e46', '#141414'),
    side: hdr(`M${P(pp[0], pp[1])}C${P(pp[0] + 50, pp[1] + 130)} ${P(C[0] + 160, C[1] + 170)} ${P(under[0], under[1])}L${P(C[0] - 200, C[1] + 110)}`) + can([C[0] - 180, C[1] + 112], [C[0] - 430, C[1] + 20], 84, 92, '#3a3e46', '#141414'),
  }[g.exh] || '';
  add(ex);
  // shocks
  const springC = st === 'classic' || st === 'cafe' || st === 'cruiser' ? chrome : st === 'scrambler' ? acc : '#d0391f';
  if (g.shock === 'twin') { const L = [55, -55], U = [Math.max(170, piv[0] * .42), seatY + 112], M = [lerp(L[0], U[0], .38), lerp(L[1], U[1], .38)]; add(limbO(L, M, 40, 36, dark) + spring(M, [lerp(L[0], U[0], .92), lerp(L[1], U[1], .92)], 5, 24, springC) + limbO([lerp(L[0], U[0], .9), lerp(L[1], U[1], .9)], U, 34, 30, dark)); }
  else { const a = [piv[0] - 40, piv[1] - 70], b = [piv[0] - 140, seatY + 190]; add(limbO(a, b, 34, 30, dark) + spring([lerp(a[0], b[0], .15), lerp(a[1], b[1], .15)], [lerp(a[0], b[0], .8), lerp(a[1], b[1], .8)], 4, 20, '#d0391f')); }
  // side panel
  const sideCol = ['classic', 'cruiser', 'cafe', 'scrambler'].includes(st) ? col : '#2b2e33';
  add(shape(`M${P(sf - 30, seatY + 80)}L${P(sf - 250, seatY + 78)}Q${P(sf - 290, seatY + 150)} ${P(sf - 245, seatY + 224)}L${P(sf - 62, seatY + 230)}Q${P(sf - 18, seatY + 160)} ${P(sf - 30, seatY + 80)}Z`, sideCol, 6) + (st === 'classic' || st === 'cafe' ? `<ellipse cx="${sf - 150}" cy="${seatY + 155}" rx="46" ry="28" fill="none" stroke="${acc}" stroke-width="6"/>` : ''));
  // tourer luggage
  if (st === 'tourer') add(shape(`M${P(-310, seatY + 70)}h430a40 40 0 0 1 40 40v180a40 40 0 0 1 -40 40h-430a40 40 0 0 1 -40 -40v-180a40 40 0 0 1 40 -40z`, col) + shape(`M${P(sf - 800, seatY - 150)}h280a40 40 0 0 1 40 40v110a30 30 0 0 1 -30 30h-300a30 30 0 0 1 -30 -30v-110a40 40 0 0 1 40 -40z`, col) + tube(pts([[sf - 840, seatY + 40], [sf - 500, seatY + 40]]), '#3a3e46', 14, 6) + `<path d="M${P(-300, seatY + 150)}h420" stroke="${acc}" stroke-width="8"/>`);
  if (st === 'adventure') add(tube(pts([[Tail[0] + 120, seatY - 10], [tailX - 40, seatY - 10]]), dark, 22, 8));
  // seat
  const brown = '#4a2c1c', blk = '#232323';
  const seat = {
    saddle: shape(`M${P(sf + 22, seatY + 34)}C${P(sf - 40, seatY - 30)} ${P(sf - 230, seatY - 42)} ${P(sf - 300, seatY + 4)}Q${P(sf - 315, seatY + 42)} ${P(sf - 272, seatY + 50)}L${P(sf + 10, seatY + 56)}Z`, brown) + spring([sf - 262, seatY + 50], [sf - 250, seatY + 106], 3, 14, chrome, 6) + tube(pts([[sf - 320, seatY + 80], [tailX + 10, seatY + 62]]), chrome, 12, 6) + shape(`M${P(sf - 345, seatY + 46)}Q${P(sf - 420, seatY + 8)} ${P(sf - 545, seatY + 24)}Q${P(sf - 575, seatY + 48)} ${P(sf - 548, seatY + 70)}L${P(sf - 350, seatY + 74)}Z`, brown) + `<path d="M${P(sf - 10, seatY + 30)}C${P(sf - 60, seatY - 8)} ${P(sf - 220, seatY - 18)} ${P(sf - 280, seatY + 14)}" stroke="#6b4430" stroke-width="5" stroke-dasharray="14 10" fill="none"/>`,
    bench: shape(`M${P(sf + 34, seatY + 44)}Q${P(sf - 20, seatY - 12)} ${P(sf - 190, seatY - 16)}L${P(tailX + 40, seatY - 6)}Q${P(tailX, seatY + 4)} ${P(tailX + 8, seatY + 48)}L${P(sf + 20, seatY + 62)}Z`, blk),
    step: shape(`M${P(sf - 220, seatY + 70)}L${P(sf - 270, seatY - 20)}L${P(tailX - 10, seatY - 60)}L${P(tailX + 50, seatY + 40)}Z`, col) + shape(`M${P(sf + 40, seatY + 44)}Q${P(sf - 30, seatY - 4)} ${P(sf - 200, seatY)}L${P(sf - 245, seatY - 42)}L${P(tailX + 70, seatY - 62)}L${P(tailX + 80, seatY - 30)}L${P(sf - 210, seatY + 40)}L${P(sf + 30, seatY + 62)}Z`, blk),
    hump: shape(`M${P(sf - 290, seatY + 64)}L${P(sf - 300, seatY - 4)}Q${P(sf - 380, seatY - 120)} ${P(sf - 520, seatY - 60)}Q${P(sf - 572, seatY - 20)} ${P(sf - 562, seatY + 64)}Z`, col) + `<path d="M${P(sf - 315, seatY - 30)}Q${P(sf - 390, seatY - 105)} ${P(sf - 515, seatY - 48)}" stroke="${acc}" stroke-width="10" fill="none"/>` + shape(`M${P(sf + 32, seatY + 40)}Q${P(sf - 60, seatY - 12)} ${P(sf - 300, seatY - 2)}L${P(sf - 300, seatY + 62)}L${P(sf + 20, seatY + 62)}Z`, brown),
    flat: shape(`M${P(sf + 34, seatY + 22)}L${P(tailX, seatY + 6)}Q${P(tailX - 22, seatY + 32)} ${P(tailX + 2, seatY + 58)}L${P(sf + 22, seatY + 62)}Z`, brown) + `<path d="${[1, 2, 3, 4, 5, 6, 7].map(i => { const x = lerp(sf, tailX, i / 8); return `M${P(x, seatY + 14 + i * 2)}v40`; }).join('')}" stroke="#6b4430" stroke-width="5"/>`,
    low: shape(`M${P(sf + 44, seatY + 34)}Q${P(sf - 120, seatY + 66)} ${P(sf - 260, seatY - 8)}Q${P(sf - 330, seatY - 64)} ${P(sf - 410, seatY - 24)}Q${P(sf - 432, seatY + 22)} ${P(sf - 400, seatY + 60)}L${P(sf + 22, seatY + 74)}Z`, blk),
    tall: shape(`M${P(sf + 44, seatY + 34)}L${P(sf - 250, seatY + 6)}L${P(sf - 300, seatY - 42)}L${P(tailX + 40, seatY - 52)}L${P(tailX + 40, seatY + 12)}L${P(sf + 30, seatY + 64)}Z`, blk),
    sport: shape(`M${P(sf - 140, seatY + 90)}L${P(sf - 290, seatY - 20)}L${P(tailX - 30, seatY - 165)}L${P(tailX + 10, seatY - 120)}L${P(tailX + 120, seatY + 10)}Z`, col) + `<path d="M${P(sf - 250, seatY + 20)}L${P(tailX + 30, seatY - 110)}" stroke="${acc}" stroke-width="12"/>` + shape(`M${P(sf + 44, seatY + 44)}Q${P(sf - 40, seatY + 12)} ${P(sf - 200, seatY + 12)}L${P(sf - 300, seatY - 44)}L${P(tailX + 20, seatY - 150)}L${P(tailX + 40, seatY - 124)}L${P(sf - 170, seatY + 60)}Z`, blk),
    king: shape(`M${P(sf + 44, seatY + 14)}Q${P(sf - 140, seatY + 16)} ${P(sf - 260, seatY - 26)}Q${P(sf - 420, seatY - 60)} ${P(sf - 520, seatY - 40)}L${P(sf - 580, seatY - 170)}L${P(sf - 640, seatY - 170)}L${P(sf - 620, seatY + 44)}L${P(sf + 30, seatY + 60)}Z`, blk),
  }[g.seat] || '';
  add(seat);
  add(`<rect x="${tailX - 26}" y="${(g.seat === 'sport' ? seatY - 150 : g.seat === 'step' ? seatY - 50 : seatY + 40)}" width="44" height="30" rx="8" fill="#d0391f" stroke="${OUT}" stroke-width="5"/>`);
  // tank
  const Ft = [Ht[0] - 20, Ht[1] + 34], Rt = [sf + 25, seatY + 12], Rb = [sf + 18, seatY + 105], Fb = [Hb[0] - 50, Hb[1] + 15];
  const curvy = `M${P(...Ft)}C${P(Ft[0] - 80, Ft[1] - 72)} ${P(Rt[0] + 170, Rt[1] - 92)} ${P(...Rt)}C${P(Rt[0] - 22, Rt[1] + 30)} ${P(Rb[0] - 14, Rb[1] - 30)} ${P(...Rb)}C${P(Rb[0] + 170, Rb[1] + 28)} ${P(Fb[0] - 120, Fb[1] + 30)} ${P(...Fb)}C${P(Fb[0] + 30, Fb[1] - 30)} ${P(Ft[0] + 20, Ft[1] + 30)} ${P(...Ft)}Z`;
  const tk = {
    tear: curvy, cruise: curvy,
    long: `M${P(...Ft)}C${P(Ft[0] - 90, Ft[1] - 50)} ${P(Rt[0] + 140, Rt[1] - 64)} ${P(Rt[0] - 10, Rt[1] + 4)}C${P(Rt[0] - 30, Rt[1] + 34)} ${P(Rb[0] - 20, Rb[1] - 34)} ${P(Rb[0] - 6, Rb[1] - 10)}C${P(Rb[0] + 200, Rb[1] + 6)} ${P(Fb[0] - 100, Fb[1] + 20)} ${P(...Fb)}C${P(Fb[0] + 30, Fb[1] - 30)} ${P(Ft[0] + 20, Ft[1] + 30)} ${P(...Ft)}Z`,
    comm: pts([Ft, [Ft[0] - 60, Ft[1] - 52], [Rt[0] + 90, Rt[1] - 42], Rt, Rb, [Fb[0] - 60, Fb[1] + 48], Fb]) + 'Z',
    muscle: pts([Ft, [Ft[0] - 30, Ft[1] - 62], [Rt[0] + 120, Rt[1] - 62], Rt, Rb, [Fb[0] - 40, Fb[1] + 22], Fb]) + 'Z',
    adv: pts([Ft, [Ft[0] - 80, Ft[1] - 82], [Rt[0] + 60, Rt[1] - 52], Rt, Rb, Fb]) + 'Z',
    sport: pts([Ft, [Ft[0] - 60, Ft[1] - 52], [Rt[0] + 60, Rt[1] - 32], Rt, Rb, Fb]) + 'Z',
    tour: pts([Ft, [Ft[0] - 60, Ft[1] - 52], [Rt[0] + 60, Rt[1] - 32], Rt, Rb, Fb]) + 'Z',
  }[g.tank];
  if (g.tank === 'comm') add(shape(pts([[Fb[0] + 10, Fb[1] - 6], [Fb[0] + 14, Fb[1] + 170], [Fb[0] - 150, Fb[1] + 150], [Rb[0] + 150, Rb[1] + 8]]) + 'Z', col, 6));
  if (g.tank === 'muscle') add(shape(pts([[Fb[0] + 20, Fb[1] - 10], [Fb[0] + 30, Fb[1] + 190], [Fb[0] - 170, Fb[1] + 150], [Fb[0] - 120, Fb[1] + 20]]) + 'Z', acc, 6));
  if (g.tank === 'adv') add(shape(pts([[Fb[0] + 30, Fb[1] - 20], [Fb[0] + 40, Fb[1] + 230], [Fb[0] - 230, Fb[1] + 200], [Rb[0] + 80, Rb[1] + 20]]) + 'Z', acc, 6));
  add(shape(tk, col));
  if (['tear', 'long', 'cruise'].includes(g.tank)) add(`<path d="M${P(Ft[0] - 36, Ft[1] + 8)}C${P(Ft[0] - 100, Ft[1] - 40)} ${P(Rt[0] + 150, Rt[1] - 62)} ${P(Rt[0] + 12, Rt[1] + 24)}" stroke="${acc}" stroke-width="6" fill="none"/><ellipse cx="${((Ft[0] + Rt[0]) / 2 + 20).toFixed(1)}" cy="${((Ft[1] + Rb[1]) / 2 + 4).toFixed(1)}" rx="62" ry="28" fill="${acc}" stroke="${OUT}" stroke-width="4"/><ellipse cx="${((Ft[0] + Rt[0]) / 2 + 20).toFixed(1)}" cy="${((Ft[1] + Rb[1]) / 2 + 4).toFixed(1)}" rx="40" ry="12" fill="none" stroke="${OUT}" stroke-width="3" opacity=".5"/>`);
  else add(`<path d="M${P(Fb[0] - 30, Fb[1] - 16)}L${P(Rt[0] + 40, Rb[1] - 34)}" stroke="${acc}" stroke-width="16"/>`);
  if (st === 'classic') add(`<rect x="${(Rb[0] + 14).toFixed(1)}" y="${(Rb[1] - 70).toFixed(1)}" width="70" height="50" rx="14" fill="#2a2a2a" stroke="${OUT}" stroke-width="4"/>`);
  add(`<path d="M${P(Ft[0] - 30, Ft[1] - 14)}C${P(Ft[0] - 90, Ft[1] - 56)} ${P(Rt[0] + 190, Rt[1] - 72)} ${P(Rt[0] + 70, Rt[1] - 34)}" stroke="#fff" stroke-width="12" opacity=".22" fill="none" stroke-linecap="round"/>`);
  // footpeg + gear lever
  const peg = g.peg; add(limbO([peg[0] - 40, peg[1]], [peg[0] + 30, peg[1]], 26, 26, '#2b2e33') + tube(pts([[peg[0] + 20, peg[1] - 10], [peg[0] + 160, peg[1] - 34]]), '#3a3e46', 12, 6));
  // front: fender, forks, lamp, bars
  const ffen = { deep: shape(band(F[0], F[1], fr + 14, fr + 54, 200, 382), col, 6) + tube(pts([[F[0] - fr * .2, F[1] - fr * .55], [F[0] + fr * .35, F[1] - fr * .9]]), chrome, 9, 5),
    short: shape(band(F[0], F[1], fr + 12, fr + 40, 215, 330), dark, 6), hug: shape(band(F[0], F[1], fr + 10, fr + 36, 220, 320), dark, 6),
    high: shape(band(F[0], F[1], fr + 12, fr + 40, 215, 330), acc === '#17181b' ? '#2b2e33' : acc, 6), beak: shape(band(F[0], F[1], fr + 12, fr + 38, 222, 322), dark, 6) }[g.guard] || '';
  const mid = [lerp(Hb[0], F[0], .42), lerp(Hb[1], F[1], .42)]; let fork = '';
  if (g.fork === 'usd') fork = limbO(Ht, mid, 52, 48, '#c99a3a') + limbO(mid, F, 30, 30, '#dfe2e6');
  else fork = limbO(Ht, mid, 32, 32, '#dfe2e6') + limbO(mid, F, 46, 42, st === 'classic' ? '#2b2e33' : '#3a3e46');
  if (st === 'classic') fork += limbO(Ht, [lerp(Ht[0], F[0], .33), lerp(Ht[1], F[1], .33)], 62, 60, col);
  fork += limbO([Ht[0] - 30, Ht[1] + 4], [Ht[0] + 46, Ht[1] + 22], 28, 28, dark) + limbO([Hb[0] - 30, Hb[1] - 4], [Hb[0] + 46, Hb[1] + 14], 30, 30, dark);
  if (fDisc) { const a = -2.6, c = [F[0] + fr * .47 * Math.cos(a), F[1] + fr * .47 * Math.sin(a)]; fork += `<rect x="${(c[0] - 26).toFixed(1)}" y="${(c[1] - 46).toFixed(1)}" width="52" height="92" rx="16" fill="${st === 'sport' || st === 'roadster' ? '#c99a3a' : '#3a3e46'}" stroke="${OUT}" stroke-width="5" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})"/>`; }
  const L = [Ht[0] + 86, Ht[1] + 76];
  const lamp = {
    round: tube(pts([[Ht[0] + 6, Ht[1] + 56], L]), chrome, 14, 6) + `<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="92" fill="${chrome}" stroke="${OUT}" stroke-width="7"/><circle cx="${(L[0] + 16).toFixed(1)}" cy="${L[1].toFixed(1)}" r="66" fill="#fff6d0" stroke="#b8a76a" stroke-width="4" class="hl"/><path d="M${P(L[0] - 10, L[1] - 40)}a52 52 0 0 1 50 -10" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>`,
    small: `<circle cx="${(L[0] - 10).toFixed(1)}" cy="${L[1].toFixed(1)}" r="70" fill="#2b2e33" stroke="${OUT}" stroke-width="6"/><circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="48" fill="#fff6d0" class="hl"/><path d="M${P(L[0] - 26, L[1] - 6)}h52" stroke="#c9b97a" stroke-width="6"/>`,
    comm: shape(pts([[Ht[0] - 10, Ht[1] - 24], [Ht[0] + 150, Ht[1] + 28], [Ht[0] + 140, Ht[1] + 152], [Ht[0] + 10, Ht[1] + 152]]) + 'Z', col, 6) + `<path d="M${P(Ht[0] + 132, Ht[1] + 52)}L${P(Ht[0] + 126, Ht[1] + 132)}" stroke="#fff6d0" stroke-width="22" stroke-linecap="round" class="hl"/>`,
    beak: shape(pts([[Hb[0] + 40, Hb[1] + 50], [Hb[0] + 360, Hb[1] + 190], [Hb[0] + 330, Hb[1] + 220], [Hb[0] + 50, Hb[1] + 150]]) + 'Z', col, 6) + `<path d="M${P(Ht[0] - 40, Ht[1] - 16)}L${P(Ht[0] + 2, Ht[1] - 262)}L${P(Ht[0] + 128, Ht[1] - 236)}L${P(Ht[0] + 150, Ht[1] + 14)}Z" fill="#b7d4dc" opacity=".55" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M${P(Ht[0] + 20, Ht[1] - 200)}L${P(Ht[0] + 60, Ht[1] - 40)}" stroke="#fff" stroke-width="10" opacity=".5" stroke-linecap="round"/>` + shape(pts([[Ht[0] - 20, Ht[1] - 20], [Ht[0] + 150, Ht[1] + 20], [Ht[0] + 130, Ht[1] + 160], [Ht[0] - 10, Ht[1] + 140]]) + 'Z', acc, 6) + `<circle cx="${Ht[0] + 104}" cy="${Ht[1] + 80}" r="46" fill="#fff6d0" stroke="${OUT}" stroke-width="5" class="hl"/>`,
    fair: shape(pts([[Ht[0] - 50, Ht[1] - 90], [Ht[0] + 60, Ht[1] - 165], [Ht[0] + 255, Ht[1] + 105], [Ht[0] + 150, Ht[1] + 215], [C[0] + 250, C[1] - 10], [C[0] + 120, C[1] + 120], [C[0] - 80, C[1] + 120], [C[0] - 40, C[1] + 20], [C[0] + 40, seatY + 190], [sf + 30, seatY + 80]]) + 'Z', col) + `<path d="M${P(C[0] + 210, C[1] - 150)}L${P(C[0] + 90, C[1] + 20)}L${P(C[0] - 30, C[1] + 30)}" stroke="${OUT}" stroke-width="5" fill="none" opacity=".55"/>` + `<path d="M${P(Ht[0] - 50, Ht[1] - 90)}L${P(Ht[0] + 60, Ht[1] - 165)}L${P(Ht[0] + 110, Ht[1] - 92)}L${P(Ht[0] + 10, Ht[1] - 46)}Z" fill="#9ec3cf" opacity=".9" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M${P(Ht[0] + 150, Ht[1] + 56)}L${P(Ht[0] + 222, Ht[1] + 108)}" stroke="#fff6d0" stroke-width="24" stroke-linecap="round" class="hl"/><path d="M${P(C[0] + 236, C[1] + 10)}L${P(C[0] - 50, C[1] + 96)}" stroke="${acc}" stroke-width="18"/><path d="M${P(Ht[0] + 200, Ht[1] + 150)}L${P(C[0] + 200, C[1] - 170)}L${P(C[0] + 60, seatY + 200)}" stroke="${acc}" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="M${P(Ht[0] + 20, Ht[1] + 60)}L${P(C[0] + 100, seatY + 230)}" stroke="#fff" stroke-width="12" opacity=".22" stroke-linecap="round"/>`,
    tour: `<path d="M${P(Ht[0] - 85, Ht[1] - 110)}L${P(Ht[0] - 30, Ht[1] - 370)}L${P(Ht[0] + 90, Ht[1] - 350)}L${P(Ht[0] + 125, Ht[1] - 110)}Z" fill="#9ec3cf" opacity=".75" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>` + shape(pts([[Ht[0] - 90, Ht[1] - 120], [Ht[0] + 120, Ht[1] - 120], [Ht[0] + 240, Ht[1] + 90], [Ht[0] + 150, Ht[1] + 230], [Hb[0] + 10, Hb[1] + 290], [C[0] + 170, C[1] - 110], [C[0] + 70, seatY + 230], [sf + 30, seatY + 100], [sf + 20, seatY + 20], [Ht[0] - 160, Ht[1] - 20]]) + 'Z', col) + `<path d="M${P(Ht[0] + 165, Ht[1] + 60)}L${P(Ht[0] + 215, Ht[1] + 115)}" stroke="#fff6d0" stroke-width="26" stroke-linecap="round" class="hl"/><path d="M${P(Ht[0] + 180, Ht[1] + 170)}L${P(C[0] + 160, C[1] - 160)}" stroke="${acc}" stroke-width="12"/><path d="M${P(Ht[0] - 60, Ht[1] - 80)}L${P(sf + 60, seatY + 50)}" stroke="#fff" stroke-width="12" opacity=".2" stroke-linecap="round"/>`,
  }[g.lamp] || '';
  const ind = ['round', 'small', 'comm'].includes(g.lamp) ? `<ellipse cx="${(L[0] - 82).toFixed(1)}" cy="${(L[1] + 46).toFixed(1)}" rx="24" ry="16" fill="#f0a020" stroke="${OUT}" stroke-width="4"/>` : '';
  const speedo = ['classic', 'cafe', 'scrambler'].includes(st) ? `<circle cx="${(Ht[0] + 14).toFixed(1)}" cy="${(Ht[1] - 34).toFixed(1)}" r="42" fill="#1d1f23" stroke="${OUT}" stroke-width="5"/><circle cx="${(Ht[0] + 14).toFixed(1)}" cy="${(Ht[1] - 34).toFixed(1)}" r="29" fill="#f4ecdb"/><path d="M${P(Ht[0] + 14, Ht[1] - 34)}l16 -16" stroke="#d0391f" stroke-width="5" stroke-linecap="round"/>` : '';
  const G = g.G, barTop = [Ht[0] + 6, Ht[1] - 46];
  let bar = tube(pts([[Ht[0], Ht[1]], barTop]), dark, 22, 8) + tube(`M${P(...barTop)}Q${P((barTop[0] + G[0]) / 2 + 20, Math.min(barTop[1], G[1]) - 14)} ${P(...G)}`, '#3a3e46', 20, 8);
  bar += limbO([G[0] + 26, G[1] + 8], [G[0] - 26, G[1] - 6], 34, 34, '#141414', 6) + tube(pts([[G[0] + 30, G[1] + 4], [G[0] + 120, G[1] + 40]]), '#b9bec5', 8, 5);
  if (['classic', 'commuter', 'scrambler', 'cruiser', 'adventure', 'roadster'].includes(st)) { const m = [G[0] + 34, G[1] - 112]; bar += tube(pts([[G[0] + 46, G[1] - 6], m]), '#3a3e46', 9, 5) + `<ellipse cx="${m[0].toFixed(1)}" cy="${(m[1] - 10).toFixed(1)}" rx="32" ry="24" fill="#3a3e46" stroke="${OUT}" stroke-width="5"/><ellipse cx="${(m[0] + 4).toFixed(1)}" cy="${(m[1] - 12).toFixed(1)}" rx="20" ry="13" fill="#9ec3cf" opacity=".7"/>`; }
  const rider = o.rider ? riderSVG(g, o.rider === true ? {} : o.rider) : { far: '', near: '' };
  return `<g class="moto"><g>${rearW}</g>${rider.far}${S.join('')}${frontW}${ffen}${fork}${lamp}${ind}${speedo}${rider.near}${bar}</g>`;
}
function scooterSVG(g, col, acc, o) {
  const { rr, fr, F, Ht, seatY } = g;
  const gs = Object.assign({}, g, { hip: [200, seatY - 34], G: [Ht[0] - 60, Ht[1] + 10], peg: [700, 36] });
  const rd = o.rider ? riderSVG(gs, o.rider === true ? {} : o.rider) : { far: '', near: '' };
  const body = shape(`M${P(-250, -20)}Q${P(-305, seatY + 80)} ${P(-60, seatY + 60)}L${P(450, seatY + 70)}C${P(570, seatY + 80)} ${P(610, -170)} ${P(560, 34)}L${P(100, 80)}Q${P(-170, 92)} ${P(-250, -20)}Z`, col, 8);
  const floor = shape(pts([[470, 30], [980, 30], [1010, 92], [460, 100]]) + 'Z', '#2b2e33', 6);
  const apron = shape(`M${P(880, 40)}Q${P(920, -280)} ${P(Ht[0] - 80, Ht[1] + 150)}L${P(Ht[0] + 50, Ht[1] + 96)}Q${P(Ht[0] + 240, -200)} ${P(1110, 64)}Z`, col, 7);
  const gloss = `<path d="M${P(-220, -40)}Q${P(-250, seatY + 110)} ${P(-40, seatY + 100)}" stroke="#fff" stroke-width="16" opacity=".28" fill="none" stroke-linecap="round"/><path d="M${P(950, -60)}Q${P(980, -300)} ${P(Ht[0] - 40, Ht[1] + 170)}" stroke="#fff" stroke-width="12" opacity=".3" fill="none" stroke-linecap="round"/>`;
  const head = shape(pts([[Ht[0] - 120, Ht[1] - 30], [Ht[0] + 90, Ht[1] - 24], [Ht[0] + 70, Ht[1] + 56], [Ht[0] - 100, Ht[1] + 46]]) + 'Z', col, 6) + `<circle cx="${(Ht[0] + 46).toFixed(1)}" cy="${(Ht[1] + 14).toFixed(1)}" r="34" fill="#fff6d0" stroke="${OUT}" stroke-width="5" class="hl"/>` + tube(pts([[Ht[0] - 40, Ht[1] - 34], [Ht[0] - 120, Ht[1] - 20]]), '#3a3e46', 18, 8);
  const seat = shape(`M${P(-130, seatY - 4)}Q${P(150, seatY - 52)} ${P(470, seatY + 12)}L${P(462, seatY + 62)}L${P(-118, seatY + 54)}Z`, '#4a2c1c', 6);
  return `<g class="moto">${wheelSVG(0, 0, rr, { tw: 66 })}${rd.far}${limbO(Ht, F, 36, 30, '#2b2e33')}${wheelSVG(F[0], F[1], fr, { tw: 66, disc: 1 })}${shape(band(F[0], F[1], fr + 12, fr + 44, 210, 335), col, 6)}${body}${floor}${apron}${gloss}${seat}<rect x="-262" y="${seatY + 80}" width="40" height="30" rx="8" fill="#d0391f" stroke="${OUT}" stroke-width="5"/>${rd.near}${head}</g>`;
}
function riderSVG(g, o = {}) {
  const jersey = o.jersey || '#2d3a4a', helmet = o.helmet || '#d0391f', pants = o.pants || '#25272b';
  const H = g.hip, lean = (o.lean ?? g.lean) * Math.PI / 180, ankle = [g.peg[0] + 10, g.peg[1] - 64];
  const K = knee(H, ankle, 445, 440, -1);
  let S = [H[0] + 440 * Math.sin(lean), H[1] - 440 * Math.cos(lean)];
  const reach = Math.hypot(g.G[0] - S[0], g.G[1] - S[1]); if (reach > 590) { const k = (reach - 580) / reach; S = [lerp(S[0], g.G[0], k), lerp(S[1], g.G[1], k)]; }
  const El = knee(S, g.G, 300, 290, 1);
  const ax = [S[0] - H[0], S[1] - H[1]], aL = Math.hypot(...ax), u = [ax[0] / aL, ax[1] / aL], n = [-u[1], u[0]];
  const hd = [S[0] + u[0] * 150 + 34, S[1] + u[1] * 150 - 10];
  const boot = a => shape(`M${P(a[0] - 52, a[1] - 46)}L${P(a[0] + 36, a[1] - 46)}L${P(a[0] + 66, a[1] + 14)}L${P(a[0] + 130, a[1] + 30)}Q${P(a[0] + 140, a[1] + 66)} ${P(a[0] + 100, a[1] + 68)}L${P(a[0] - 56, a[1] + 68)}Z`, '#151515', 6);
  const leg = c => limbO(H, K, 150, 118, c) + limbO(K, ankle, 116, 90, c) + boot(ankle);
  const far = `<g transform="translate(-16 -12)" opacity=".85">${leg('#1a1b1e')}</g>`;
  const q = (p, a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b];
  const torso = shape(`M${P(...q(H, -20, 98))}L${P(...q(S, -40, 128))}Q${P(...q(S, 66, 112))} ${P(...q(S, 44, 0))}Q${P(...q(S, 66, -112))} ${P(...q(S, -40, -128))}L${P(...q(H, -20, -98))}Q${P(...q(H, -100, 0))} ${P(...q(H, -20, 98))}Z`, jersey) + `<path d="M${P(...q(H, 10, -40))}L${P(...q(S, -20, -60))}" stroke="#fff" stroke-width="10" opacity=".14" stroke-linecap="round"/>`;
  const arm = limbO(S, El, 86, 72, jersey) + limbO(El, g.G, 70, 58, jersey) + `<circle cx="${g.G[0].toFixed(1)}" cy="${g.G[1].toFixed(1)}" r="40" fill="#1a1a1a" stroke="${OUT}" stroke-width="6"/>`;
  const fx = hd[0] + 128 * .95, hel = `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="130" fill="${helmet}" stroke="${OUT}" stroke-width="8"/><path d="M${P(hd[0] + 6, hd[1] - 46)}Q${P(hd[0] + 120, hd[1] - 70)} ${P(fx + 4, hd[1] - 6)}L${P(fx - 8, hd[1] + 42)}Q${P(hd[0] + 60, hd[1] + 40)} ${P(hd[0] + 2, hd[1] + 26)}Z" fill="#1d2735" stroke="${OUT}" stroke-width="6"/><path d="M${P(hd[0] + 60, hd[1] - 38)}Q${P(hd[0] + 100, hd[1] - 46)} ${P(hd[0] + 118, hd[1] - 22)}" stroke="#fff" stroke-width="8" opacity=".45" fill="none" stroke-linecap="round"/><path d="M${P(hd[0] - 110, hd[1] - 40)}A118 118 0 0 1 ${P(hd[0] + 20, hd[1] - 120)}" stroke="#fff" stroke-width="12" opacity=".25" fill="none" stroke-linecap="round"/><path d="M${P(hd[0] - 126, hd[1] + 10)}Q${P(hd[0] - 40, hd[1] + 40)} ${P(hd[0] + 40, hd[1] + 116)}" stroke="#f4ecdb" stroke-width="10" fill="none" opacity=".8"/>`;
  const neck = limbO(S, [S[0] + u[0] * 70 + 10, S[1] + u[1] * 70], 70, 64, '#1e1f22', 8);
  return { far, near: `<g>${leg(pants)}${neck}${torso}${hel}${arm}</g>` };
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
  const sc = .285, bx = 790, by = 712 - STY.classic.rr * sc; // bike transform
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
  const fitHero = () => { const m = innerWidth < 820; svg.setAttribute('viewBox', m ? '600 0 960 760' : '0 0 1600 900'); svg.setAttribute('preserveAspectRatio', m ? 'xMidYMax meet' : 'xMidYMax slice'); };
  fitHero(); addEventListener('resize', fitHero);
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

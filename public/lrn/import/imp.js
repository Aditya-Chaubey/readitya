/* lrn · No.46 · Made in China, Sold in India
 * imp.js: helpers, chrome, the cost model, Neha's manifest (signature), the hero harbour, figs 1–9.
 * impfigs.js holds figs 10–19 and the quiz (helpers via window.__imp).
 */
(() => {
'use strict';

/* ════ basics ════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Indian number formatting: ₹1,23,456 · lakh · crore
const inr = v => { const n = Math.round(Math.abs(v)); return (v < 0 ? '−' : '') + '₹' + n.toLocaleString('en-IN'); };
const lakh = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e7 ? s + '₹' + (a / 1e7).toFixed(2) + ' crore' : a >= 1e5 ? s + '₹' + (a / 1e5).toFixed(a >= 1e6 ? 1 : 2).replace(/\.?0+$/, '') + ' lakh' : s + inr(a); };

/* ════ theme ════ */
const C = { bg: '#1a2a36', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.18)', ax: '#a9bccb', ink: '#eef3f6', mute: '#6e8596', box: '#ff7a2f', teal: '#2bc4b0', yel: '#ffd23f', red: '#ef4b45', sky: '#7cb8ea', line: '#2f4556', night: '#121d26', paper: '#f3ead9' };
const F = { ui: '"Saira", system-ui, sans-serif', mono: '"Spline Sans Mono", ui-monospace, monospace', disp: '"Saira Stencil One", "Saira", sans-serif', hand: '"Coming Soon", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ the shared cost model (Neha's pickleball sets; also drives figs 12–15) ════ */
const FX = 95;
function landed({ fob = 6.8, qty = 500, frt = .73, bcd = 20, fx = FX } = {}) {
  const f = fob * fx, fr = frt * fx, cif = f + fr, b = cif * bcd / 100, s = b * .1, qc = 32750 / qty, bank = .01 * f, clr = 25000 / qty, lab = 10, iec = 500 / qty;
  return { f, fr, cif, b, s, qc, bank, clr, lab, iec, tot: f + fr + b + s + qc + bank + clr + lab + iec, igst: (cif + b + s) * .05 };
}
function order({ price, gst, land, ref, close, ship, pack, ret, ads }) {
  const ex = price / (1 + gst), fee = price * ref + close, adv = price * ads, retc = ret * (2 * ship + .25 * land);
  return { ex, gstAmt: price - ex, fee, ship, pack, adv, retc, land, profit: ex - land - fee - ship - pack - adv - retc };
}
const NEHA = landed();
const PAD = { price: 1999, gst: .05, land: NEHA.tot, ref: .10, close: 30, ship: 70, pack: 20, ret: .08, ads: .15 };
const PADO = order(PAD);

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : Math.max(w * ah / aw, opt.min || 0)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });
if (document.fonts) document.fonts.ready.then(() => figs.forEach(o => o.draw && o.draw()));

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .4) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(18,29,38,.92)', size = 12) { c.font = fnt(600, size); const w = c.measureText(txt).width; const lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 2, w + 12, size + 9, 4) : c.rect(lx - 6, y - size - 2, w + 12, size + 9); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function segs(id, fn) { const el = $('#' + id); const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
function slider(id, fmt, fn) { const r = $('#r-' + id), o = $('#o-' + id); const up = () => { o.textContent = fmt(+r.value); fn && fn(+r.value); }; r.addEventListener('input', up); o.textContent = fmt(+r.value); return () => +r.value; }
let toastT; function toast(msg, ms = 3600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));

/* ════ signature: Neha's cargo manifest ════ */
const mf = $('#manifest'), mfTab = $('#mf-tab'), mfBody = $('#mf-body');
const MF = [
  ['fob', 'Factory price (FOB $6.80)', NEHA.f],
  ['iec', 'IEC registration, shared', NEHA.iec],
  ['duty', 'Basic duty + surcharge', NEHA.b + NEHA.s],
  ['qc', 'Samples + inspection', NEHA.qc],
  ['bank', 'Bank and FX charges', NEHA.bank],
  ['freight', 'Sea freight (LCL) + insurance', NEHA.fr],
  ['clear', 'Clearance, truck, labels', NEHA.clr + NEHA.lab],
  ['landed', 'Landed cost', 0, 'sum'],
  ['price', 'Sells on Amazon, excl. GST', PADO.ex, 'pos'],
  ['sale', 'Fees, shipping, ads, returns', -(PADO.fee + PADO.ship + PADO.pack + PADO.adv + PADO.retc)],
];
const reached = new Set(); const costEls = $$('[data-cost]');
function mfRender(fresh) {
  const lines = []; let run = 0, last = '';
  MF.forEach(([k, name, v, cls]) => {
    if (!reached.has(k)) return;
    if (k === 'landed') { lines.push(`<li class="sum${fresh === k ? ' new' : ''}"><span>${name}</span><b>${inr(run)}</b></li>`); last = 'landed cost'; return; }
    if (k === 'price') { lines.push(`<li class="pos${fresh === k ? ' new' : ''}"><span>${name}</span><b>${inr(v)}</b></li>`); run = v - run; last = 'margin before costs'; return; }
    if (k === 'sale') { run += v; lines.push(`<li class="${fresh === k ? 'new' : ''}"><span>${name}</span><b>${inr(v)}</b></li><li class="sum pos"><span>Neha keeps, per set</span><b>${inr(run)}</b></li>`); last = 'profit per set'; return; }
    run += v; last = name.toLowerCase();
    lines.push(`<li class="${fresh === k ? 'new' : ''}"><span>${name}</span><b>${k === 'fob' ? '' : '+'}${inr(v)}</b></li>`);
  });
  $('#mf-lines').innerHTML = lines.join('');
  $('#mf-total').textContent = inr(run);
  $('#mf-last').textContent = reached.size ? last : 'open the box';
  $('.mf-k', mfTab).textContent = reached.has('sale') ? 'Manifest · profit per set' : reached.has('price') ? 'Manifest · margin per set' : 'Manifest · cost per set';
  $('#mf-foot').textContent = reached.has('sale') ? 'Round numbers; see Figs. 12 and 15 to change them.' : 'More lines appear as the story goes on.';
}
mfTab.addEventListener('click', () => { const o = mfBody.hidden; mfBody.hidden = !o; mfTab.setAttribute('aria-expanded', String(o)); });
function mfScroll() {
  const show = scrollY > hero.offsetHeight * .8; mf.hidden = !show;
  let fresh = null;
  costEls.forEach(el => { const k = el.dataset.cost; if (reached.has(k)) return; if (el.getBoundingClientRect().top < innerHeight * .55) { reached.add(k); fresh = k; } });
  if (fresh) { // keep order consistent: reaching a later line implies the earlier ones
    const idx = MF.findIndex(m => m[0] === fresh); MF.slice(0, idx).forEach(m => reached.add(m[0]));
    mfRender(fresh); if (!RM) { mfTab.classList.remove('bump'); void mfTab.offsetWidth; mfTab.classList.add('bump'); }
  }
}
mfRender();

let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); mfScroll(); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .callout, .prose > ul, .prose > ol, ol.order, ol.plan > li').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; const cap = img.closest('figure').querySelector('figcaption'); $('p', lb).textContent = cap ? cap.textContent.replace('Tap to enlarge', '').trim() : ''; lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: a quay crane loading a ship; point to choose where the next box goes ════ */
(function heroHarbour() {
  const cv = $('#herocanvas'), c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, px = -1;
  const COLS = [C.box, C.teal, C.sky, C.red, C.yel, '#8f9ba6', '#e0e6ea'];
  const r = seeded(46); let stacks = [], NC = 0, bw = 30, bh = 14, sea = 0, shipX0 = 0, shipX1 = 0, deck = 0, quayX = 0, maxH = 5;
  const stars = Array.from({ length: 90 }, () => [r(), r() * .5, r()]);
  // crane state
  let tx = 0, phase = 0, pt = 0, carry = null, target = 0, hook = 0;
  function layout() {
    const sm = W < 760; sea = H * (sm ? .22 : .41); bw = clamp(W * (sm ? .052 : .03), 16, 34); bh = bw * .42; maxH = sm ? 4 : 6;
    shipX0 = W * (sm ? .26 : .38); shipX1 = W * (sm ? .98 : .97); deck = sea - bh * .4;
    NC = Math.max(6, Math.floor((shipX1 - shipX0 - bw * 2.4) / (bw + 2)));
    quayX = W * (sm ? .08 : .2);
    const rr2 = seeded(7); stacks = Array.from({ length: NC }, (_, i) => Array.from({ length: Math.floor(rr2() * (maxH - 1)) + (i % 5 === 0 ? 0 : 1) }, () => COLS[Math.floor(rr2() * COLS.length)]));
    tx = quayX; phase = 0; pt = 0; carry = null; hook = 0;
  }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); layout(); }
  size(); addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); px = e.clientX - b.left; });
  hero.addEventListener('pointerleave', () => { px = -1; });
  const colX = i => shipX0 + bw * 1.2 + i * (bw + 2);
  function boxDraw(x, y, col) { c.fillStyle = col; c.fillRect(x, y, bw, bh); c.fillStyle = 'rgba(0,0,0,.16)'; for (let k = 3; k < bw - 2; k += 4) c.fillRect(x + k, y + 1, 1.5, bh - 2); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, bw - 1, bh - 1); }
  function pickTarget() {
    let best = -1, bd = 1e9;
    const want = px >= 0 ? px : colX(Math.floor(r() * NC));
    stacks.forEach((s, i) => { if (s.length >= maxH) return; const d = Math.abs(colX(i) + bw / 2 - want); if (d < bd) { bd = d; best = i; } });
    if (best < 0) { stacks.forEach(s => s.splice(0, Math.max(0, s.length - 1 - Math.floor(r() * 2)))); best = 0; }
    return best;
  }
  function frame(t, dt) {
    if (!W) return; c.clearRect(0, 0, W, H);
    // sky glow + stars
    const g = c.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, 'rgba(11,20,27,0)'); g.addColorStop(1, 'rgba(255,122,47,.10)'); c.fillStyle = g; c.fillRect(0, 0, W, sea);
    stars.forEach(([x, y, p]) => { c.fillStyle = `rgba(238,243,246,${.25 + .35 * Math.sin(t * 1.3 + p * 9) ** 2})`; c.fillRect(x * W, y * sea, 1.4, 1.4); });
    // distant city lights (the Indian shore)
    c.fillStyle = 'rgba(255,210,63,.35)'; for (let i = 0; i < 60; i++) { const x = (i * 97.3 % W), h = 2 + (i * 13 % 7); c.fillRect(x, sea - h - 1, 1.6, 1.6); }
    // sea
    const sg = c.createLinearGradient(0, sea, 0, H); sg.addColorStop(0, '#16303f'); sg.addColorStop(1, '#0b141b'); c.fillStyle = sg; c.fillRect(0, sea, W, H - sea);
    c.strokeStyle = 'rgba(124,184,234,.12)'; c.lineWidth = 1;
    for (let k = 0; k < 9; k++) { const y = sea + 8 + k * k * 4.5; if (y > H) break; c.beginPath(); for (let x = 0; x <= W; x += 14) { const yy = y + Math.sin(x * .02 + t * (1 + k * .15) + k) * (1 + k * .4); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    // ship hull
    const bob = Math.sin(t * .9) * 1.2, hullH = bh * 2.4;
    c.fillStyle = '#0d171f'; c.beginPath(); c.moveTo(shipX0, deck + bob); c.lineTo(shipX1, deck + bob); c.lineTo(shipX1 - hullH * .4, deck + hullH + bob); c.lineTo(shipX0 + hullH * .9, deck + hullH + bob); c.closePath(); c.fill();
    c.fillStyle = C.red; c.fillRect(shipX0 + hullH * .7, deck + hullH * .78 + bob, shipX1 - shipX0 - hullH * 1.1, hullH * .22);
    c.fillStyle = '#d9e2e8'; c.fillRect(shipX1 - bw * 1.4, deck - bh * 3.2 + bob, bw * 1.1, bh * 3.2); // bridge
    c.fillStyle = C.yel; for (let k = 0; k < 3; k++) c.fillRect(shipX1 - bw * 1.25 + k * bw * .32, deck - bh * 2.8 + bob, bw * .2, bh * .35);
    // stacks
    stacks.forEach((s, i) => s.forEach((col, j) => boxDraw(colX(i), deck - (j + 1) * (bh + 1) + bob, col)));
    // quay
    c.fillStyle = '#1b2c38'; c.fillRect(0, sea - 2, shipX0 - bw * .3, bh * 1.2);
    // crane
    const top = deck - (maxH + 3.2) * (bh + 1), legL = quayX - bw * 1.6, legR = quayX + bw * .6, boomEnd = shipX1 - bw * .5;
    c.strokeStyle = '#ffb07a'; c.lineWidth = 3; c.beginPath(); c.moveTo(legL, sea + bh * .9); c.lineTo(legL + bw * .3, top); c.moveTo(legR, sea + bh * .9); c.lineTo(legR - bw * .3, top); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(legL - bw * 1.4, top); c.lineTo(boomEnd, top); c.stroke();
    c.lineWidth = 1.2; c.beginPath(); for (let x = legL; x < boomEnd - 10; x += bw * 1.1) { c.moveTo(x, top); c.lineTo(x + bw * .55, top - bh * 1.8); c.lineTo(x + bw * 1.1, top); } c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(legL + bw * .2, top - bh * 3); c.lineTo(boomEnd, top); c.moveTo(legL + bw * .2, top - bh * 3); c.lineTo(legL - bw * 1.4, top); c.stroke();
    // crane cycle: 0 go to quay, 1 lower, 2 lift, 3 travel, 4 lower, 5 release+lift
    const sp = Math.max(160, W * .3); const hookTop = top + bh * .6;
    const quayY = sea - bh - 2;
    const stackTopY = i => deck - (stacks[i].length + 1) * (bh + 1) + bob;
    pt += dt;
    if (phase === 0) { tx += clamp(quayX - tx, -sp * dt, sp * dt); hook += (0 - hook) * Math.min(1, dt * 6); if (Math.abs(quayX - tx) < 1) { phase = 1; pt = 0; } }
    else if (phase === 1) { hook = lerp(hook, 1, Math.min(1, dt * 4)); if (hook > .98) { carry = COLS[Math.floor(r() * COLS.length)]; phase = 2; pt = 0; } }
    else if (phase === 2) { hook = lerp(hook, 0, Math.min(1, dt * 4)); if (hook < .03) { target = pickTarget(); phase = 3; pt = 0; } }
    else if (phase === 3) { const gx = colX(target); tx += clamp(gx - tx, -sp * dt, sp * dt); if (px >= 0 && pt > .15) { const nt = pickTarget(); if (nt !== target) target = nt; } if (Math.abs(gx - tx) < 1) { phase = 4; pt = 0; } }
    else if (phase === 4) { hook = lerp(hook, 1, Math.min(1, dt * 4)); if (hook > .98) { stacks[target].push(carry); carry = null; phase = 5; } }
    else if (phase === 5) { hook = lerp(hook, 0, Math.min(1, dt * 5)); if (hook < .03) { phase = 0; } }
    const downY = phase <= 2 ? quayY : (target >= 0 && stacks[target] ? stackTopY(target) + (carry ? 0 : bh + 1) : quayY);
    const boxY = lerp(hookTop + 6, downY, hook);
    c.fillStyle = '#ffb07a'; c.fillRect(tx - 4, top - 2, bw + 8, 6); // trolley
    c.strokeStyle = 'rgba(238,243,246,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(tx + bw * .25, top + 4); c.lineTo(tx + bw * .25, boxY - 3); c.moveTo(tx + bw * .75, top + 4); c.lineTo(tx + bw * .75, boxY - 3); c.stroke();
    c.fillStyle = C.yel; c.fillRect(tx - 1, boxY - 4, bw + 2, 3); // spreader
    if (carry) boxDraw(tx, boxY, carry);
    if (phase <= 1 && !carry) boxDraw(quayX, quayY, '#556572');
    // pointer hint
    if (px < 0 && W > 760) { c.font = fnt(400, 15, F.hand); c.fillStyle = 'rgba(255,210,63,.6)'; c.textAlign = 'right'; c.fillText('point at the ship to choose where the next box goes ↓', shipX1 - bw, top - bh * 3.6); }
  }
  for (let i = 0; i < 30; i++) frame(i / 60, 1 / 60);
  if (!RM) loop(hero, frame); else frame(0, 0);
})();

/* ════ FIG 1 · India–China trade ════ */
(function figTrade() {
  const o = mk('tradecv', { mh: 320 }); const { c } = o;
  const D = [['FY19', 70.3, 16.7], ['FY20', 65.3, 16.6], ['FY21', 65.2, 21.2], ['FY22', 94.6, 21.3], ['FY23', 98.5, 15.3], ['FY24', 101.7, 16.7], ['FY25', 113.5, 14.3], ['FY26', 131.6, 19.5]];
  let mode = 'both', hi = 7, k = 0;
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 40 : 56, R = 14, T = 30, B = 34, ymax = 140, Y = v => H - B - (H - T - B) * v / ymax, cw = (W - L - R) / D.length;
    c.font = fnt(500, 11, F.mono); c.textAlign = 'right';
    for (let v = 0; v <= ymax; v += 20) { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(W - R, Y(v)); c.stroke(); c.fillStyle = C.ax; c.fillText('$' + v + (v ? 'bn' : ''), L - 6, Y(v) + 4); }
    D.forEach(([y, im, ex], i) => {
      const x = L + i * cw, bwid = cw * (sm ? .36 : .3), on = i === hi;
      const t = clamp(k * 1.6 - i * .08, 0, 1), e = ease(t);
      if (mode === 'both') {
        c.fillStyle = on ? C.box : 'rgba(255,122,47,.6)'; c.fillRect(x + cw / 2 - bwid - 2, Y(im * e), bwid, Y(0) - Y(im * e));
        c.fillStyle = on ? C.teal : 'rgba(43,196,176,.6)'; c.fillRect(x + cw / 2 + 2, Y(ex * e), bwid, Y(0) - Y(ex * e));
      } else {
        const g = (im - ex) * e; c.fillStyle = on ? C.red : 'rgba(239,75,69,.55)'; c.fillRect(x + cw * .2, Y(g), cw * .6, Y(0) - Y(g));
        if (!sm || on) { c.fillStyle = C.ink; c.font = fnt(700, 12, F.mono); c.textAlign = 'center'; c.fillText(Math.round(g), x + cw / 2, Y(g) - 6); }
      }
      c.fillStyle = on ? C.yel : C.ax; c.font = fnt(on ? 700 : 500, sm ? 10.5 : 12); c.textAlign = 'center'; c.fillText(sm ? y.slice(2) : y, x + cw / 2, H - B + 18);
    });
    if (mode === 'both') { label(c, 'imports', L + 8, T - 4, C.box); label(c, 'exports', L + 80, T - 4, C.teal); }
    else label(c, 'trade deficit (imports − exports)', L + 8, T - 4, C.red);
    const [y, im, ex] = D[hi];
    $('#trade-read').innerHTML = mode === 'both' ? `<b>${y}:</b> India bought <b>$${im}bn</b> from China and sold it <b>$${ex}bn</b>. For every $1 of exports, about <b>$${(im / ex).toFixed(1)}</b> of imports.` : `<b>${y}:</b> a deficit of <b>$${(im - ex).toFixed(1)}bn</b>. Since FY19 it has grown by <b>${Math.round(((im - ex) / (70.3 - 16.7) - 1) * 100)}%</b>${hi === 0 ? ' (this is the base year)' : ''}.`;
  };
  function pick(e) { const b = o.cv.getBoundingClientRect(), L = o.sm ? 40 : 56, cw = (o.W - L - 14) / D.length; const i = Math.floor((e.clientX - b.left - L) / cw); if (i >= 0 && i < D.length && i !== hi) { hi = i; o.draw(); } }
  o.cv.addEventListener('pointermove', pick); o.cv.addEventListener('pointerdown', pick);
  segs('trade-seg', v => { mode = v; o.draw(); });
  o.draw(); once(o.cv, () => tween(1200, t => { k = t; o.draw(); }));
})();

/* ════ FIG 2 · what paperwork does my product need? ════ */
(function figRules() {
  const box = $('#rules');
  const CH = [
    ['base', 'IEC + GST', 'Every commercial importer.'],
    ['qco', 'BIS licence (QCO)', 'Product must meet a compulsory Indian Standard, factory licensed by BIS.'],
    ['crs', 'BIS registration (CRS)', 'Electronics: each model tested in an approved lab and registered.'],
    ['wpc', 'WPC approval', 'Anything with Bluetooth, Wi-Fi or another radio.'],
    ['lm', 'Legal Metrology labels', 'Importer, origin, MRP, quantity, date and consumer-care details on the pack.'],
    ['epr', 'Plastic EPR', 'Registration with CPCB for plastic packaging.'],
    ['ew', 'E-waste / battery EPR', 'Obligations for electronics and batteries.'],
    ['oth', 'Another regulator', 'Cosmetics (CDSCO), food (FSSAI), medical devices and others.'],
  ];
  // need / maybe / no per check, plus a note
  const P = {
    'Pickleball set 🏓': [{ lm: 1, epr: 1 }, 'Sports goods with no electronics: just the basics, labels and EPR for the plastic packaging. A sensible first import.'],
    'Bluetooth speaker 🔊': [{ crs: 1, wpc: 1, lm: 1, epr: 1, ew: 1 }, 'The heaviest list here: BIS registration for the model, radio approval, e-waste and battery rules. Usually not a first product.'],
    'Power bank 🔋': [{ crs: 1, lm: 1, epr: 1, ew: 1 }, 'Power banks are on the BIS registration list; batteries bring their own EPR duties.'],
    "Kids' toy 🧸": [{ qco: 1, lm: 1, epr: 1 }, 'Toys need a BIS licence (ISI mark) for the factory, and pay 70% basic duty. Electronic toys can need more.'],
    'LED string lights ✨': [{ crs: 1, lm: 1, epr: 1, ew: 2 }, 'Lighting chains are on the BIS registration list. Very seasonal, and very crowded at Diwali.'],
    'Pressure cooker 🍲': [{ qco: 1, lm: 1, epr: 1 }, 'Covered by a Quality Control Order: the factory needs a BIS licence.'],
    'Phone cover 📱': [{ lm: 1, epr: 1 }, 'Easy on paper, but one of the most crowded categories on every marketplace.'],
    'Steel bottle 🥤': [{ qco: 2, lm: 1, epr: 1 }, 'Some kitchen and food-contact goods have come under QCOs in recent years. Check the current list for your exact product.'],
    'Pet harness 🐕': [{ lm: 1, epr: 1 }, 'Pet accessories (not food) are lightly regulated.'],
    'Lipstick 💄': [{ lm: 1, epr: 1, oth: 1 }, 'Imported cosmetics need registration with the drugs regulator, CDSCO, before they can be sold.'],
  };
  const keys = Object.keys(P); let cur = keys[0];
  box.innerHTML = `<div class="rl-pick">${keys.map(k => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="rl-grid">${CH.map(([id, h, p]) => `<div class="rl-c" data-id="${id}"><h4>${h}<span class="st"></span></h4><p>${p}</p></div>`).join('')}</div>`;
  function draw() {
    $$('.rl-pick button', box).forEach(b => b.classList.toggle('on', b.dataset.k === cur));
    const [m, note] = P[cur]; let cnt = 0;
    $$('.rl-c', box).forEach(el => { const id = el.dataset.id, v = id === 'base' ? 3 : (m[id] || 0); el.className = 'rl-c ' + (v === 3 ? 'base' : v === 1 ? 'need' : v === 2 ? 'maybe' : 'no'); $('.st', el).textContent = v === 3 ? 'always' : v === 1 ? 'needed' : v === 2 ? 'check' : 'not usually'; if (v === 1 || v === 2) cnt++; });
    $('#rules-read').innerHTML = `<b>${esc(cur.replace(/\s\S+$/, ''))}:</b> <b>${cnt}</b> item${cnt === 1 ? '' : 's'} beyond IEC and GST. ${esc(note)}`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.rl-pick button'); if (b) { cur = b.dataset.k; draw(); } });
  draw();
})();

/* ════ FIG 3 · the duty stack ════ */
(function figDuty() {
  const o = mk('dutycv', { mh: 260 }); const { c } = o; let ig = 5, k = 1;
  const gc = slider('cif', v => lakh(v)), gb = slider('bcd', v => v + '%', () => o.draw());
  $('#r-cif').addEventListener('input', () => o.draw());
  segs('igst-seg', v => { ig = +v; o.draw(); });
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const v = gc(), b = v * gb() / 100, s = b * .1, i = (v + b + s) * ig / 100, tot = v + b + s + i;
    const L = 16, R = 16, top = sm ? 20 : 70, bh = sm ? 64 : 80, X = x => L + (W - L - R) * x / (v * 1.85);
    const parts = [['Value (CIF)', v, '#556572', C.ink], ['Basic duty', b, C.box, C.box], ['Surcharge', s, C.yel, C.yel], ['IGST (credit back)', i, 'rgba(124,184,234,.45)', C.sky]];
    let x0 = 0;
    parts.forEach(([n, a, col, tc], j) => {
      const xa = X(x0), xb = X(x0 + a * k); c.fillStyle = col; c.fillRect(xa, top, Math.max(0, xb - xa), bh);
      if (j === 3) { c.save(); c.beginPath(); c.rect(xa, top, xb - xa, bh); c.clip(); c.strokeStyle = 'rgba(255,255,255,.2)'; for (let z = xa - bh; z < xb; z += 8) { c.beginPath(); c.moveTo(z, top + bh); c.lineTo(z + bh, top); c.stroke(); } c.restore(); }
      if (sm) { const ly = top + bh + 24 + j * 20; c.fillStyle = col; c.fillRect(L, ly - 10, 12, 12); c.font = fnt(600, 12.5); c.fillStyle = tc; c.textAlign = 'left'; c.fillText(n, L + 20, ly); c.font = fnt(600, 12.5, F.mono); c.textAlign = 'right'; c.fillText(lakh(a), W - R, ly); x0 += a; return; }
      const up = j % 2 === 1; c.font = fnt(600, sm ? 11 : 12); c.fillStyle = tc; c.textAlign = 'left';
      const lx = Math.min(xa + 2, W - (sm ? 110 : 150));
      if (a > 0) { c.fillText(n, lx, up ? top - 26 : top + bh + 18); c.font = fnt(600, sm ? 11 : 12.5, F.mono); c.fillText(lakh(a), lx, up ? top - 10 : top + bh + 34); c.strokeStyle = tc; c.globalAlpha = .5; c.beginPath(); c.moveTo(xa + 1, up ? top - 6 : top + bh); c.lineTo(xa + 1, up ? top : top + bh + 6); c.stroke(); c.globalAlpha = 1; }
      x0 += a;
    });
    c.strokeStyle = C.ink; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(v + b + s), top - 4); c.lineTo(X(v + b + s), top + bh + 4); c.stroke(); c.setLineDash([]); c.lineWidth = 1;
    const cost = (b + s) / v * 100;
    $('#duty-read').innerHTML = `On ${lakh(v)} of goods: basic duty <b>${lakh(b)}</b> + surcharge <b>${lakh(s)}</b> = a real cost of <b>${cost.toFixed(1)}%</b>. IGST of <b>${lakh(i)}</b> is paid too, so you need <b>${lakh(b + s + i)}</b> in cash at the port, but <span class="g">the IGST comes back</span> as input credit if you're GST-registered.`;
  };
  o.draw();
})();

/* ════ FIG 4 · a buyer's map of China ════ */
(function figMap() {
  const box = $('#map');
  const PJ = (lon, lat) => [(lon - 107.5) / 16.5 * 460 + 20, (34.5 - lat) / 15 * 400 + 20];
  const COAST = [[108.6, 21.6], [109.7, 21.4], [110.2, 20.3], [110.6, 20.2], [110.5, 21.2], [111.6, 21.6], [112.9, 21.9], [113.6, 22.2], [114.3, 22.3], [115.4, 22.7], [116.5, 22.9], [117.4, 23.6], [118.2, 24.4], [118.9, 24.9], [119.6, 25.4], [119.6, 26.3], [120.2, 26.9], [120.7, 27.6], [121.2, 28.2], [121.9, 29.1], [121.8, 29.9], [121.0, 30.4], [121.9, 30.9], [121.7, 31.7], [121.0, 32.4], [120.8, 33.3], [120.3, 34.5]];
  const CITY = [
    ['Yiwu', 120.07, 29.31, 'r', 'Small commodities', 'The world\'s biggest small-goods market: over 75,000 shops selling gifts, toys, stationery, décor, festival goods, hair accessories, kitchenware.', ['Mixed containers from many suppliers', 'Low minimums, cash-and-carry culture', 'Many Indian agents based here']],
    ['Guangzhou', 113.26, 23.13, 't', 'Canton Fair · wholesale', 'Home of the Canton Fair each April and October, and of huge wholesale districts for clothing, leather, beauty and lighting.', ['Best city for a first buying trip', 'Fair phases: electronics, home, then consumer goods', 'Agents and freight forwarders everywhere']],
    ['Shenzhen', 114.06, 22.54, 'r', 'Electronics', 'Huaqiangbei\'s malls sell every component and gadget; the factories around the city make most of the world\'s consumer electronics.', ['Earbuds, chargers, smart gadgets, LEDs', 'Watch out for BIS, WPC and fakes', 'Ports at Yantian and Shekou']],
    ['Foshan', 112.6, 23.3, 'l', 'Furniture · ceramics', 'Kilometres of furniture showrooms (Lecong) and tile and sanitaryware makers. Bulky goods: freight matters more than price.', ['Hotel, café and office furniture', 'Tiles, taps, kitchen fittings', 'Usually a full container']],
    ['Guzhen', 113.3, 22.3, 'l', 'Lighting', 'A town in Zhongshan that calls itself the lighting capital of China: chandeliers, LED fittings, festive lights.', ['Décor and commercial lighting', 'Electrical items need BIS checks']],
    ['Shantou', 116.68, 23.35, 'r', 'Toys', 'The Chenghai district is China\'s toy town: thousands of makers of plastic, remote-control and educational toys.', ['Indian rules make toys hard now', 'Factory must hold a BIS licence']],
    ['Jinjiang', 118.58, 24.78, 'r', 'Shoes · sportswear', 'In Fujian, home to big sportswear brands and hundreds of shoe and sports-goods factories.', ['Sports shoes, apparel, bags', 'Footwear has its own BIS rules in India; check them']],
    ['Ningbo', 121.55, 29.87, 'r', 'Port · appliances', 'One of the world\'s busiest container ports, and a cluster for small appliances, stationery and tools.', ['Yiwu\'s goods usually sail from here', 'Kitchen and home appliances']],
    ['Shanghai', 121.47, 31.23, 'r', 'Port · trading', 'The busiest container port in the world, with trading companies for almost anything made in the Yangtze delta.', ['Frequent direct sailings to India', 'Textiles, machinery, consumer goods']],
    ['Danyang', 119.57, 32.0, 'l', 'Eyewear', 'Makes a large share of the world\'s spectacle frames and lenses, sold from a dedicated glasses market.', ['Frames, sunglasses, lenses', 'Medical-device rules can apply to lenses']],
  ];
  const land = 'M' + PJ(107.5, 34.5).join(',') + ' ' + COAST.map(p => 'L' + PJ(...p).join(',')).join(' ') + ' L' + PJ(107.5, 34.5).join(',') + 'Z';
  const tw = [[120.1, 23.0], [120.7, 22.0], [121.0, 22.6], [121.9, 24.6], [121.5, 25.3], [121.0, 25.0], [120.2, 23.8]].map(p => PJ(...p).join(',')).join(' ');
  const hn = [[108.6, 19.2], [109.6, 18.2], [110.6, 18.6], [111.0, 19.7], [110.4, 20.1], [109.2, 19.9]].map(p => PJ(...p).join(',')).join(' ');
  const [ax, ay] = PJ(111.6, 20.9);
  box.innerHTML = `<svg viewBox="0 0 500 470" role="img" aria-label="Map of eastern China with sourcing cities">
    <path d="${land}" fill="#2d475b" stroke="#4d6f88" stroke-width="1.5"/><polygon points="${tw}" fill="#2d475b" stroke="#4d6f88"/><polygon points="${hn}" fill="#2d475b" stroke="#4d6f88"/>
    <text x="70" y="70" fill="#6e8596" font-family="Saira" font-size="13" font-weight="700" letter-spacing="3">CHINA</text>
    <text x="400" y="380" fill="#3d5a70" font-family="Saira" font-size="12" font-style="italic">East &amp; South China Sea</text>
    <path d="M${ax},${ay} q -30 40 -90 62" stroke="#ff7a2f" stroke-width="2" fill="none" stroke-dasharray="5 4" marker-end="url(#ah)"/>
    <defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ff7a2f"/></marker></defs>
    <text x="${ax - 100}" y="${ay + 80}" fill="#ff7a2f" font-family="Saira" font-size="12" font-weight="700">to India, about 3 weeks by sea</text>
    ${CITY.map(([n, lo, la, al], i) => { const [x, y] = PJ(lo, la); return `<g class="city" data-i="${i}" tabindex="0" role="button" aria-label="${n}"><circle class="pulse" cx="${x}" cy="${y}" r="6"/><circle class="dot" cx="${x}" cy="${y}" r="6"/><circle cx="${x}" cy="${y}" r="16" fill="transparent"/><text x="${al === 'r' ? x + 10 : al === 't' ? x : x - 10}" y="${al === 't' ? y - 11 : y + 4}" text-anchor="${al === 'r' ? 'start' : al === 't' ? 'middle' : 'end'}">${n}</text></g>`; }).join('')}
  </svg><div class="map-card" id="map-card"></div>`;
  function show(i) {
    $$('.city', box).forEach(g => g.classList.toggle('on', +g.dataset.i === i));
    const [n, , , , tag, p, li] = CITY[i];
    $('#map-card').innerHTML = `<h4>${n}</h4><p class="tag">${tag}</p><p>${esc(p)}</p><ul>${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    $('#map-read').innerHTML = `<b>${n}</b> · ${tag}. ${i === 0 ? 'Most first-time buyers who travel start here or at the Canton Fair.' : 'Tap another city to compare.'}`;
  }
  box.addEventListener('click', e => { const g = e.target.closest('.city'); if (g) show(+g.dataset.i); });
  box.addEventListener('keydown', e => { const g = e.target.closest('.city'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.i); } });
  show(0);
})();

/* ════ FIG 5 · AQL inspection OC curve ════ */
(function figAql() {
  const o = mk('aqlcv', { mh: 300 }); const { c } = o; const N = 500, n = 50, Ac = 3;
  const lnC = (a, b) => { let s = 0; for (let i = 0; i < b; i++) s += Math.log(a - i) - Math.log(i + 1); return s; };
  function pAcc(p) { const D = Math.round(N * p); let s = 0; for (let d = 0; d <= Ac; d++) { if (d > D || n - d > N - D) continue; s += Math.exp(lnC(D, d) + lnC(N - D, n - d) - lnC(N, n)); } return clamp(s, 0, 1); }
  const curve = Array.from({ length: 201 }, (_, i) => pAcc(i / 1000));
  let last = null, seed = 4601;
  const gd = slider('def', v => v + '%', () => { last = null; o.draw(); });
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 42 : 56, R = 16, T = 20, B = 40, X = p => L + (W - L - R) * p / .2, Y = v => T + (H - T - B) * (1 - v);
    c.font = fnt(500, 11, F.mono);
    for (let v = 0; v <= 1; v += .25) { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(W - R, Y(v)); c.stroke(); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText(Math.round(v * 100) + '%', L - 6, Y(v) + 4); }
    for (let p = 0; p <= .2001; p += .04) { c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(Math.round(p * 100) + '%', X(p), H - B + 16); }
    c.fillStyle = C.ax; c.font = fnt(600, 12); c.fillText('true share of defective sets in the lot', (L + W - R) / 2, H - 6);
    // zones
    c.fillStyle = 'rgba(43,196,176,.08)'; c.fillRect(X(0), T, X(.025) - X(0), H - T - B);
    c.fillStyle = 'rgba(239,75,69,.08)'; c.fillRect(X(.1), T, X(.2) - X(.1), H - T - B);
    c.strokeStyle = C.yel; c.lineWidth = 3; c.beginPath(); curve.forEach((v, i) => { const x = X(i / 1000), y = Y(v); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.lineWidth = 1;
    const p = gd() / 100, pa = pAcc(p);
    c.strokeStyle = C.ink; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(p), Y(0)); c.lineTo(X(p), Y(pa)); c.lineTo(L, Y(pa)); c.stroke(); c.setLineDash([]);
    c.fillStyle = C.box; c.beginPath(); c.arc(X(p), Y(pa), 7, 0, 7); c.fill();
    label(c, 'chance the lot passes', L + 8, T + 16, C.yel);
    if (!sm) { label(c, 'good lots', X(.002), H - B - 10, C.teal); label(c, 'bad lots', X(.19), H - B - 10, C.red, 'right'); }
    if (last) { const ok = last.d <= Ac; label(c, `sample: ${last.d} defective of 50 → ${ok ? 'PASS' : 'FAIL'}`, X(p) + (X(p) > W * .6 ? -12 : 12), Y(pa) - 14, ok ? C.teal : C.red, X(p) > W * .6 ? 'right' : 'left'); }
    $('#aql-read').innerHTML = `With <b>${gd()}%</b> of the lot defective (${Math.round(N * p)} of 500 sets), the inspection passes it <b>${Math.round(pa * 100)}%</b> of the time. ${p <= .025 ? '<span class="g">Good lots almost always pass.</span>' : p >= .1 ? '<span class="r">Bad lots are almost always caught.</span>' : 'In this middle zone, it is close to luck.'}${last ? ` Your sample found <b>${last.d}</b> defective: ${last.d <= Ac ? '<span class="g">accept</span>' : '<span class="r">reject</span>'}.` : ''}`;
  };
  $('#aql-run').addEventListener('click', () => { const r = seeded(seed++); const D = Math.round(N * gd() / 100); const lot = Array.from({ length: N }, (_, i) => i < D); const s = shuffle(lot, r).slice(0, n); last = { d: s.filter(Boolean).length }; o.draw(); });
  o.draw();
})();

/* ════ FIG 6 · money at risk ════ */
(function figPay() {
  const o = mk('paycv', { mh: 280 }); const { c } = o; let mode = 'tt';
  const EV = [[0, 'Deposit'], [4, 'Inspection'], [5, 'Ships'], [8, 'Arrives'], [9, 'In your godown']];
  // paid share (line) and unprotected share (fill) over weeks 0–9
  const M = {
    adv: { paid: w => 1, risk: w => 1, txt: 'You pay everything up front. Until the goods are in your hands, <b>100%</b> of the money depends on the supplier being honest and careful. Fine for samples, risky for real orders.' },
    tt: { paid: w => w < 4 ? .3 : 1, risk: w => w < 4 ? .3 : .55, txt: 'Only <b>30%</b> is at risk during production. The balance goes after your inspection, so the risk after that is mostly transit and hidden defects, shown lighter. The usual first-order deal.' },
    ta: { paid: w => w < 4 ? .3 : 1, risk: w => w < 4 ? .15 : .35, txt: 'Same payments as 30/70, but made through Alibaba: if the goods are late or don\'t match the written order, you can <b>file a claim</b> (generally within 30 days of delivery). Protection, not a guarantee.' },
    lc: { paid: w => w < 5 ? 0 : 1, risk: w => w < 5 ? 0 : .2, txt: 'Your bank pays only when the supplier presents shipping documents that match the LC, such as an inspection certificate. <b>Nothing</b> leaves before shipment. Safest, but slow and costly for small orders.' },
  };
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 14 : 22, R = 18, T = 26, B = 60, X = w => L + (W - L - R) * w / 9.5, Y = v => T + (H - T - B) * (1 - v), m = M[mode];
    c.strokeStyle = C.grid; [0, .5, 1].forEach(v => { c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(W - R, Y(v)); c.stroke(); });
    // risk fill
    c.fillStyle = 'rgba(239,75,69,.35)'; c.beginPath(); c.moveTo(X(0), Y(0)); for (let w = 0; w <= 9; w += .02) c.lineTo(X(w), Y(m.risk(w))); c.lineTo(X(9), Y(0)); c.closePath(); c.fill();
    // paid line
    c.strokeStyle = C.yel; c.lineWidth = 3; c.beginPath(); for (let w = 0; w <= 9; w += .02) { const x = X(w), y = Y(m.paid(w)); w ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.lineWidth = 1;
    label(c, 'paid to supplier', X(9) - 4, Y(m.paid(8.9)) - 8, C.yel, 'right');
    label(c, 'money at risk', X(.15), Y(Math.max(.08, m.risk(.2))) + (m.risk(.2) > .5 ? 22 : -8), C.red);
    EV.forEach(([w, t], i) => { const x = X(w); c.strokeStyle = C.grid2; c.beginPath(); c.moveTo(x, Y(0)); c.lineTo(x, Y(0) + 8); c.stroke(); c.fillStyle = C.ax; c.font = fnt(600, sm ? 10 : 12); c.textAlign = i === 0 ? 'left' : i === EV.length - 1 ? 'right' : 'center'; c.fillText(sm ? t.split(' ')[0] : t, x, Y(0) + 22); c.font = fnt(500, 10.5, F.mono); c.fillText('wk ' + w, x, Y(0) + 38); });
    $('#pay-read').innerHTML = m.txt;
  };
  segs('pay-seg', v => { mode = v; o.draw(); }); o.draw();
})();

/* ════ FIG 7 · red flag or fine? ════ */
(function figScam() {
  const box = $('#scam');
  const Q = [
    ['Email from your supplier: "Our bank account has changed due to an audit. Please pay the balance to the new account below."', 1, 'Classic bank-switch fraud. Phone the supplier on a number you already had, and never pay a new account on an email alone.'],
    ['The supplier offers a live video walk around their production line.', 0, 'A good sign. Many traders can\'t do this; real factories usually can.'],
    ['The price is 40% below every other quote for the same specification.', 1, 'Either the materials are different, the quantity is short, or the deal isn\'t real. Ask exactly why it\'s cheaper.'],
    ['They ask for 30% deposit and 70% after your inspection.', 0, 'Standard, fair terms for a first order.'],
    ['The bank account is in a different company\'s name from the one on the contract.', 1, 'Pay only to the company you contract with. A different name means a middleman at best, and a fraud at worst.'],
    ['They want you to pay their "agent" in India in cash, to save on bank fees.', 1, 'Unofficial payments break foreign-exchange rules and leave you with no record and no protection.'],
    ['The business licence lists manufacturing, and the address is in an industrial zone.', 0, 'Consistent with a real factory. You can ask an agent or a verification service to check it.'],
    ['"We can ship DDP and declare a low value, so you pay almost no duty."', 1, 'Under-declaring is illegal and the consequences fall on the importer: seized goods, penalties and a flagged IEC.'],
  ];
  const r = seeded(77); const order = shuffle(Q.map((_, i) => i), r); let i = 0, score = 0; const res = [];
  function draw() {
    if (i >= Q.length) { box.innerHTML = `<div class="so-card"><small>Done</small>You spotted <b>${score} of ${Q.length}</b>. ${score >= 7 ? 'Sharp eyes.' : 'The red flags above are the ones that cost importers the most. Worth remembering.'}</div><div class="so-dots">${res.map(x => `<span class="${x ? 'r' : 'w'}"></span>`).join('')}</div><button type="button" class="btn ghost" data-a="again">Sort them again</button>`; $('#scam-read').innerHTML = `<b>${score}/${Q.length}</b> correct.`; return; }
    const q = Q[order[i]];
    box.innerHTML = `<div class="so-card"><small>Situation ${i + 1} of ${Q.length}</small>${esc(q[0])}</div><div class="so-btns"><button type="button" class="so-red" data-v="1">🚩 Red flag</button><button type="button" class="so-ok" data-v="0">✓ Fine</button></div><p class="so-why"></p><div class="so-dots">${Q.map((_, k) => `<span class="${k < res.length ? (res[k] ? 'r' : 'w') : ''}"></span>`).join('')}</div>`;
    $('#scam-read').innerHTML = `Score so far: <b>${score}</b>.`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'again') { i = 0; score = 0; res.length = 0; draw(); return; }
    if (b.dataset.a === 'next') { i++; draw(); return; }
    const q = Q[order[i]], ok = +b.dataset.v === q[1]; if (ok) score++; res.push(ok);
    $$('.so-btns button', box).forEach(x => { x.disabled = true; if (+x.dataset.v === q[1]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
    $('.so-why', box).innerHTML = `${ok ? '<b class="g">Right.</b> ' : '<b class="r">Not quite.</b> '}${esc(q[2])} <button type="button" class="btn ghost" data-a="next" style="margin:8px 0 0">${i + 1 < Q.length ? 'Next →' : 'See score'}</button>`;
  });
  draw();
})();

/* ════ FIG 8 · Incoterms ════ */
(function figInco() {
  const o = mk('incocv', { mh: 300 }); const { c } = o; let mode = 'fob';
  const LEG = ['Factory', 'Export customs', 'China port', 'Sea freight', 'Insurance', 'India port', 'Import duty', 'Your godown'];
  const ICON = ['🏭', '📑', '⚓', '🚢', '🛡', '⚓', '🧾', '📦'];
  const M = { exw: [0, 0, 'You pay for everything from the factory door, including Chinese export clearance. Cheapest quote, most work: only sensible with an agent in China.'], fob: [3, 3, 'The seller gets the goods onto the ship. You pay freight, insurance and everything in India, and risk passes when the goods are on board. The small importer\'s favourite.'], cif: [5, 3, 'The seller pays freight and minimum insurance to the Indian port, but risk still passes when the goods are loaded in China. Convenient, but watch for high charges at the Indian end.'], ddp: [8, 8, 'The seller handles everything, even Indian duty. Sounds easy; in practice, someone else is declaring your goods to Indian customs, often at a suspiciously low value.'] };
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const [paid, risk, txt] = M[mode], L = 14, R = 14, n = LEG.length;
    if (!sm) {
      const cw = (W - L - R) / n, y = H * .42;
      LEG.forEach((t, i) => { const x = L + i * cw, sel = i < paid; rr(c, x + 3, y - 34, cw - 6, 68, 6); c.fillStyle = sel ? 'rgba(255,210,63,.18)' : 'rgba(43,196,176,.18)'; c.fill(); c.strokeStyle = sel ? C.yel : C.teal; c.lineWidth = 2; c.stroke(); c.lineWidth = 1;
        c.font = '22px system-ui'; c.textAlign = 'center'; c.fillStyle = C.ink; c.fillText(ICON[i], x + cw / 2, y + 2); c.font = fnt(600, 11.5); c.fillStyle = C.ink; c.fillText(t, x + cw / 2, y + 24); });
      const rx = L + risk * cw; c.strokeStyle = C.red; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, y - 56); c.lineTo(rx, y + 52); c.stroke(); c.lineWidth = 1;
      label(c, 'risk passes to you', rx, y - 62, C.red, risk > 6 ? 'right' : 'center');
      label(c, 'seller pays', L + 4, y + 76, C.yel); label(c, 'you pay', W - R - 4, y + 76, C.teal, 'right');
    } else {
      const rh = (H - 20) / n, x = 14;
      LEG.forEach((t, i) => { const y = 10 + i * rh, sel = i < paid; rr(c, x, y + 2, W - 28, rh - 4, 5); c.fillStyle = sel ? 'rgba(255,210,63,.18)' : 'rgba(43,196,176,.18)'; c.fill(); c.font = '15px system-ui'; c.textAlign = 'left'; c.fillStyle = C.ink; c.fillText(ICON[i] + '  ' + t, x + 10, y + rh / 2 + 5); c.font = fnt(700, 11, F.mono); c.textAlign = 'right'; c.fillStyle = sel ? C.yel : C.teal; c.fillText(sel ? 'SELLER' : 'YOU', W - 24, y + rh / 2 + 4); });
      const ry = 10 + risk * rh; c.strokeStyle = C.red; c.lineWidth = 3; c.beginPath(); c.moveTo(6, ry); c.lineTo(W - 6, ry); c.stroke(); c.lineWidth = 1; label(c, 'risk passes', W / 2, ry + 5, C.red, 'center');
    }
    $('#inco-read').innerHTML = `<b>${mode.toUpperCase()}:</b> ${txt}`;
  };
  segs('inco-seg', v => { mode = v; o.draw(); }); o.draw();
})();

/* ════ FIG 9 · courier, air, LCL or FCL ════ */
(function figMode() {
  const o = mk('modecv', { mh: 300 }); const { c } = o;
  // illustrative 2026 ballparks, USD, door/origin to Indian port; density 167 kg per CBM (air volumetric 1:6000)
  const M = [
    ['Courier', C.red, v => v * 167 * 6.0, '5–8 days', v => v <= 1.2],
    ['Air freight', C.box, v => 150 + v * 167 * 3.4, '7–12 days', v => v <= 6],
    ['Sea, shared (LCL)', C.teal, v => 180 + 50 * Math.max(1, v) + 20, '4–6 weeks', v => v <= 15],
    ['Sea, 20-ft box', C.sky, v => 1500 + 20, '3–5 weeks', v => v <= 28],
    ['Sea, 40-ft box', C.yel, v => 2600 + 20, '3–5 weeks', v => v <= 58],
  ];
  const gv = slider('cbm', v => v.toFixed(1) + ' CBM', () => o.draw());
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const v = gv(), L = sm ? 108 : 150, R = sm ? 70 : 150, T = 16, rh = (H - T - 30) / M.length;
    const vals = M.map(m => m[4](v) ? m[2](v) * FX : null), max = Math.max(...vals.filter(x => x != null)) * 1.05;
    const best = vals.reduce((b, x, i) => x != null && (b < 0 || x < vals[b]) ? i : b, -1);
    M.forEach(([n, col, , tt, fits], i) => {
      const y = T + i * rh, x0 = L, bwid = (W - L - R) * ((vals[i] || 0) / max);
      c.font = fnt(i === best ? 800 : 600, sm ? 11.5 : 13.5); c.textAlign = 'right'; c.fillStyle = i === best ? C.yel : C.ink; c.fillText(n, L - 10, y + rh / 2 + 1);
      c.font = fnt(500, 10.5, F.mono); c.fillStyle = C.ax; c.fillText(tt, L - 10, y + rh / 2 + 15);
      if (vals[i] == null) { c.font = fnt(500, 12); c.textAlign = 'left'; c.fillStyle = C.mute; c.fillText(i === 0 ? 'too big for courier' : 'too big, needs a bigger mode', L + 6, y + rh / 2 + 5); return; }
      rr(c, x0, y + rh * .2, Math.max(2, bwid), rh * .55, 3); c.fillStyle = col; c.globalAlpha = i === best ? 1 : .55; c.fill(); c.globalAlpha = 1;
      c.font = fnt(700, sm ? 11 : 12.5, F.mono); c.textAlign = 'left'; c.fillStyle = C.ink; c.fillText(lakh(vals[i]) + (sm ? '' : `  · ${inr(vals[i] / (v * 152))}/set`), x0 + bwid + 8, y + rh / 2 + 5);
    });
    const units = Math.round(v * 152); // Neha's cartons: 10 sets per 0.0658 CBM
    $('#mode-read').innerHTML = `At <b>${v.toFixed(1)} CBM</b> (about ${units.toLocaleString('en-IN')} pickleball sets), the cheapest option is <b>${M[best][0]}</b>, roughly <b>${lakh(vals[best])}</b> or <b>${inr(vals[best] / units)}</b> a set. ${v < 1 ? 'Below about one cubic metre, air or courier can be cheaper than sea once fixed charges are counted.' : v > 14 && v < 28 ? 'Around 15 CBM and above, a whole 20-foot box usually beats sharing one.' : ''} Local charges in India come on top.`;
  };
  o.draw();
})();

window.__imp = { $, $$, RM, esc, clamp, lerp, ease, seeded, shuffle, inr, lakh, C, F, fnt, mk, loop, once, tween, label, segs, slider, toast, rr, FX, landed, order, NEHA, PAD, PADO };
})();

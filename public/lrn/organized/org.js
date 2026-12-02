/* lrn · No.30 · Squared Away */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - t, 3);
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function once(el, fn, th = .4) { if (!el) return; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
const C = { ink: '#141414', ink2: '#46463f', mute: '#8b8a83', grid: '#ebe7dc', red: '#e63b2e', cobalt: '#2350d8', yellow: '#ffd23f', mint: '#2f9e6e', amber: '#d98a00', paper: '#f3f0e8' };
const F = { d: 'Geist, system-ui, sans-serif', m: '"Geist Mono", ui-monospace, monospace', h: '"Nanum Pen Script", cursive' };
const fnt = (w, s, f = F.d) => `${w} ${s}px ${f}`;
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id); if (!cv) return null; const c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : w * ah / aw), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); layoutHero(); }, 160); });
const toastEl = $('#toast'); let toastT;
function toast(html) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }

/* ════ object library (top-down flat-lay drawings) ════ */
const ring = (cx, cy, r, ri) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${cx - ri} ${cy}a${ri} ${ri} 0 1 0 ${2 * ri} 0a${ri} ${ri} 0 1 0 ${-2 * ri} 0Z`;
const OBJ = {
  keys: [130, 64, `<path fill-rule="evenodd" fill="#cfd3d7" d="${ring(22, 32, 17, 12)}"/><path fill-rule="evenodd" fill="#d9a62e" d="${ring(50, 22, 13, 4)}"/><path fill="#d9a62e" d="M60 18h60a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-8v6h-5v-6h-6v8h-6v-8H60z"/><path fill-rule="evenodd" fill="#c4c8cc" d="${ring(46, 45, 11, 3.5)}"/><path fill="#c4c8cc" d="M54 41h50a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-8v5h-4v-5h-5v6h-5v-6H54z"/>`],
  wallet: [110, 82, `<rect width="110" height="82" rx="9" fill="#6b3e26"/><rect x="6" y="6" width="98" height="70" rx="6" fill="none" stroke="#a0673f" stroke-width="1.6" stroke-dasharray="4 3"/><rect x="54" y="0" width="3" height="82" fill="#55301c"/><rect x="70" y="30" width="40" height="22" rx="4" fill="#7d4a2f"/><circle cx="80" cy="41" r="3" fill="#c9a26a"/>`],
  phone: [72, 146, `<rect width="72" height="146" rx="13" fill="#151515"/><rect x="5" y="6" width="62" height="134" rx="9" fill="#1f3346"/><rect x="5" y="6" width="62" height="134" rx="9" fill="url(#gl)" opacity=".5"/><rect x="27" y="11" width="18" height="5" rx="2.5" fill="#000"/><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fa0c8"/><stop offset=".6" stop-color="#1f3346" stop-opacity="0"/></linearGradient></defs>`],
  watch: [58, 160, `<rect x="16" y="0" width="26" height="160" rx="6" fill="#4a3424"/><g fill="#2e2016"><rect x="27" y="10" width="4" height="4" rx="2"/><rect x="27" y="20" width="4" height="4" rx="2"/><rect x="27" y="30" width="4" height="4" rx="2"/></g><circle cx="29" cy="80" r="28" fill="#c9ccd0"/><circle cx="29" cy="80" r="23" fill="#f5f1e6"/><rect x="55" y="76" width="5" height="8" rx="1.5" fill="#b3b7bb"/><g stroke="#141414" stroke-linecap="round"><path stroke-width="2.4" d="M29 80V65"/><path stroke-width="1.8" d="M29 80l11 6"/><path stroke-width="1" stroke="#e63b2e" d="M29 80l-8 14"/></g><g fill="#141414"><rect x="28" y="59" width="2" height="4"/><rect x="28" y="97" width="2" height="4"/><rect x="8" y="79" width="4" height="2"/><rect x="46" y="79" width="4" height="2"/></g>`],
  pen: [18, 176, `<rect x="3" y="0" width="12" height="120" rx="6" fill="#1f2a44"/><rect x="7" y="6" width="4" height="46" rx="2" fill="#cfd2d6"/><rect x="3" y="112" width="12" height="8" fill="#c9a227"/><path d="M4 120h10l-1 34-4 22-4-22z" fill="#1f2a44"/><path d="M6 152h6l-3 24z" fill="#d6b04a"/>`],
  notebook: [124, 166, `<rect width="124" height="166" rx="7" fill="#2350d8"/><rect width="12" height="166" rx="5" fill="#1a3fae"/><rect x="100" y="0" width="7" height="166" fill="#141414"/><rect x="30" y="34" width="54" height="24" rx="2" fill="#f3f0e8" opacity=".9"/><rect x="36" y="42" width="34" height="3" fill="#2350d8" opacity=".6"/><rect x="36" y="49" width="22" height="3" fill="#2350d8" opacity=".6"/>`],
  glasses: [150, 52, `<g fill="#1b1b1b"><rect x="4" y="8" width="60" height="40" rx="16"/><rect x="86" y="8" width="60" height="40" rx="16"/><path d="M62 18q13-10 26 0v5q-13-8-26 0z"/><rect x="0" y="12" width="8" height="5" rx="2"/><rect x="142" y="12" width="8" height="5" rx="2"/></g><g fill="#fff" opacity=".18"><rect x="12" y="14" width="22" height="7" rx="3.5"/><rect x="94" y="14" width="22" height="7" rx="3.5"/></g>`],
  earbuds: [62, 52, `<rect width="62" height="52" rx="20" fill="#f6f6f3"/><path d="M2 20h58" stroke="#d5d5d0" stroke-width="1.5"/><circle cx="31" cy="34" r="2.4" fill="#2f9e6e"/>`],
  coin: [38, 38, `<circle cx="19" cy="19" r="19" fill="#c99a2e"/><circle cx="19" cy="19" r="15" fill="#d9ad3f" stroke="#b5871f" stroke-width="1"/><text x="19" y="25" text-anchor="middle" font-family="Geist,sans-serif" font-weight="800" font-size="17" fill="#9a7114">₹</text>`],
  coin2: [34, 34, `<circle cx="17" cy="17" r="17" fill="#b4b8bc"/><circle cx="17" cy="17" r="13" fill="#c9cdd1" stroke="#9fa3a7" stroke-width="1"/><text x="17" y="22.5" text-anchor="middle" font-family="Geist,sans-serif" font-weight="800" font-size="14" fill="#7d8185">₹</text>`],
  sticky: [86, 86, `<rect width="86" height="86" fill="#ffd23f"/><path d="M60 86l26-26v26z" fill="#e8b81f"/><text x="9" y="30" font-family="'Nanum Pen Script',cursive" font-size="22" fill="#141414">call mum!</text><text x="9" y="52" font-family="'Nanum Pen Script',cursive" font-size="19" fill="#141414">pay BESCOM</text><path d="M9 56h56" stroke="#e63b2e" stroke-width="1.5"/>`],
  receipt: [74, 150, `<path d="M0 0h74v140l-6 10-6-10-6 10-6-10-6 10-6-10-6 10-6-10-6 10-6-10-6 10-6-10-6 10z" fill="#fbfaf6"/><g fill="#c9c4b6"><rect x="16" y="12" width="42" height="5"/><rect x="10" y="30" width="36" height="3"/><rect x="52" y="30" width="12" height="3"/><rect x="10" y="40" width="30" height="3"/><rect x="52" y="40" width="12" height="3"/><rect x="10" y="50" width="40" height="3"/><rect x="52" y="50" width="12" height="3"/><rect x="10" y="60" width="26" height="3"/><rect x="52" y="60" width="12" height="3"/></g><rect x="10" y="78" width="54" height="1.5" fill="#141414"/><rect x="10" y="86" width="26" height="5" fill="#141414"/><rect x="48" y="86" width="16" height="5" fill="#141414"/><g fill="#141414"><rect x="12" y="106" width="2" height="18"/><rect x="16" y="106" width="1" height="18"/><rect x="19" y="106" width="3" height="18"/><rect x="24" y="106" width="1" height="18"/><rect x="27" y="106" width="2" height="18"/><rect x="32" y="106" width="1" height="18"/><rect x="35" y="106" width="3" height="18"/><rect x="40" y="106" width="1" height="18"/><rect x="43" y="106" width="2" height="18"/><rect x="48" y="106" width="1" height="18"/><rect x="51" y="106" width="3" height="18"/><rect x="56" y="106" width="2" height="18"/><rect x="60" y="106" width="1" height="18"/></g>`],
  cup: [104, 104, `<circle cx="52" cy="52" r="50" fill="#f2efe8" stroke="#d6d2c8" stroke-width="1.5"/><rect x="82" y="45" width="20" height="14" rx="7" fill="#fbfaf6" stroke="#d6d2c8" stroke-width="1.5"/><circle cx="52" cy="52" r="33" fill="#fbfaf6" stroke="#d6d2c8" stroke-width="1.5"/><circle cx="52" cy="52" r="27" fill="#6b4226"/><path d="M38 46a16 16 0 0 1 14-10" stroke="#c89a6a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`],
  passport: [92, 128, `<rect width="92" height="128" rx="6" fill="#6d1f2a"/><circle cx="46" cy="56" r="17" fill="none" stroke="#d9b24c" stroke-width="2"/><circle cx="46" cy="56" r="8" fill="none" stroke="#d9b24c" stroke-width="1.5"/><path d="M46 39v34M29 56h34" stroke="#d9b24c" stroke-width="1"/><text x="46" y="98" text-anchor="middle" font-family="'Geist Mono',monospace" font-size="9.5" letter-spacing="1.6" fill="#d9b24c">PASSPORT</text><rect x="38" y="108" width="16" height="10" rx="2" fill="none" stroke="#d9b24c" stroke-width="1.2"/>`],
  idcard: [96, 60, `<rect width="96" height="60" rx="6" fill="#fff" stroke="#d9d4c7"/><rect width="96" height="14" rx="6" fill="#e63b2e"/><rect y="8" width="96" height="6" fill="#e63b2e"/><rect x="8" y="20" width="24" height="30" rx="2" fill="#cfd8e6"/><circle cx="20" cy="31" r="6" fill="#8fa3c2"/><path d="M10 50q10-14 20 0z" fill="#8fa3c2"/><g fill="#c9c4b6"><rect x="40" y="24" width="44" height="4"/><rect x="40" y="33" width="34" height="3"/><rect x="40" y="41" width="26" height="3"/></g>`],
  pencil: [14, 156, `<rect x="1" y="0" width="12" height="14" rx="3" fill="#ff8fa8"/><rect x="1" y="12" width="12" height="10" fill="#c3c7cb"/><rect x="1" y="22" width="12" height="108" fill="#f2c230"/><rect x="5" y="22" width="4" height="108" fill="#e3b11f"/><path d="M1 130h12l-6 22z" fill="#e7c9a0"/><path d="M5 145h4l-2 9z" fill="#2b2b2b"/>`],
  clip: [22, 56, `<path d="M15 14v32a5 5 0 0 1-10 0V9a7 7 0 0 1 14 0v38a9 9 0 0 1-18 0V20" fill="none" stroke="#b8bcc0" stroke-width="2.6" stroke-linecap="round"/>`],
  binder: [44, 40, `<path d="M4 18h36l-4 22H8z" fill="#1b1b1b"/><path d="M12 18V6a10 6 0 0 1 20 0v12" fill="none" stroke="#c4c8cc" stroke-width="2.6"/><path d="M16 18V8a6 4 0 0 1 12 0v10" fill="none" stroke="#c4c8cc" stroke-width="2.6"/>`],
  cable: [76, 76, `<g fill="none" stroke="#f4f4f1" stroke-width="4"><circle cx="38" cy="38" r="30"/><circle cx="38" cy="38" r="23"/><circle cx="38" cy="38" r="16"/></g><rect x="60" y="30" width="16" height="16" rx="3" fill="#f4f4f1"/><rect x="64" y="35" width="8" height="6" rx="1" fill="#c9c9c4"/>`]
};
const svgOf = (k, extra = '') => { const [w, h, s] = OBJ[k]; return `<svg viewBox="0 0 ${w} ${h}" ${extra}>${s}</svg>`; };

/* ════ hero: knolling ════ */
const hero = $('#hero'), mat = $('#mat'), knollBtn = $('#knoll-btn');
const ROWS = [['notebook', 'passport', 'phone', 'receipt', 'watch', 'pen', 'pencil'], ['glasses', 'keys', 'wallet', 'cup', 'sticky'], ['idcard', 'earbuds', 'cable', 'coin', 'coin', 'coin2', 'clip', 'clip', 'binder']];
const items = [];
ROWS.flat().forEach((k, i) => { const el = document.createElement('div'); el.className = 'obj'; el.innerHTML = svgOf(k); mat.appendChild(el); items.push({ k, el, i, w: OBJ[k][0], h: OBJ[k][1], x: 0, y: 0, r: 0 }); });
let K = 1, heroSq = false, tidyPos = [], messPos = [];
function regions() {
  const W = hero.clientWidth, H = hero.clientHeight, inH = $('.hero-in').offsetHeight;
  if (W < 900) return { tidy: { x: 24, y: 76, w: W - 48, h: Math.max(150, H - inH - 110) }, mess: { x: 10, y: 66, w: W - 20, h: Math.max(170, H - inH - 70) } };
  const x0 = Math.max(W * .52, 820); return { tidy: { x: x0, y: 160, w: W - x0 - 50, h: H - 300 }, mess: { x: W * .45, y: 150, w: W * .55 - 30, h: H - 260 } };
}
function layoutHero() {
  const R = regions(), gx = 22, gy = 30;
  const rowW = ROWS.map(r => r.reduce((s, k) => s + OBJ[k][0], 0) + gx * (r.length - 1)), rowH = ROWS.map(r => Math.max(...r.map(k => OBJ[k][1])));
  const totW = Math.max(...rowW), totH = rowH.reduce((a, b) => a + b, 0) + gy * (ROWS.length - 1);
  K = clamp(Math.min(R.tidy.w / totW, R.tidy.h / totH), .3, 1.35);
  items.forEach(o => { o.el.style.width = o.w * K + 'px'; o.el.style.height = o.h * K + 'px'; });
  tidyPos = []; let y = R.tidy.y + (R.tidy.h - totH * K) / 2, idx = 0;
  ROWS.forEach((row, ri) => { let x = R.tidy.x + (R.tidy.w - rowW[ri] * K) / 2; row.forEach(k => { const [w, h] = OBJ[k]; tidyPos[idx++] = { x, y: y + (rowH[ri] - h) * K / 2, r: 0 }; x += (w + gx) * K; }); y += (rowH[ri] + gy) * K; });
  const rnd = seeded(30); messPos = items.map(o => { const w = o.w * K, h = o.h * K; return { x: R.mess.x + rnd() * Math.max(10, R.mess.w - w), y: R.mess.y + rnd() * Math.max(10, R.mess.h - h), r: (rnd() - .5) * 150 }; });
  mat.classList.add('no-t'); applyHero(false); void mat.offsetWidth; requestAnimationFrame(() => mat.classList.remove('no-t'));
}
function applyHero(stagger = true) { const P = heroSq ? tidyPos : messPos; items.forEach((o, i) => { const p = P[i]; o.x = p.x; o.y = p.y; o.r = p.r; o.el.style.transitionDelay = stagger && !RM ? (heroSq ? i * 34 : (items.length - i) * 14) + 'ms' : '0ms'; o.el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`; }); }
function setSq(v) { heroSq = v; hero.classList.toggle('sq', v); knollBtn.textContent = v ? 'Mess it up' : 'Square it away'; applyHero(true); }
// title letters
['t1', 't2'].forEach((id, j) => { const el = $('#' + id), r = seeded(7 + j); el.innerHTML = [...el.textContent].map(ch => `<span class="l" style="--r:${((r() - .5) * 30).toFixed(1)}deg;--dy:${((r() - .5) * .22).toFixed(2)}em;--dx:${((r() - .5) * .08).toFixed(2)}em">${ch}</span>`).join(''); });
layoutHero();
knollBtn.addEventListener('click', () => setSq(!heroSq));
setTimeout(() => setSq(true), RM ? 0 : 900);
// drag
let drag = null;
items.forEach((o, i) => o.el.addEventListener('pointerdown', e => { e.preventDefault(); o.el.setPointerCapture(e.pointerId); drag = { o, i, sx: e.clientX - o.x, sy: e.clientY - o.y }; o.el.classList.add('drag'); o.el.style.transitionDelay = '0ms'; }));
addEventListener('pointermove', e => { if (!drag) return; const { o } = drag; o.x = e.clientX - drag.sx; o.y = e.clientY - drag.sy; o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`; });
addEventListener('pointerup', () => { if (!drag) return; const { o, i } = drag; o.el.classList.remove('drag'); messPos = items.map(p => ({ x: p.x, y: p.y, r: p.r })); messPos[i] = { x: o.x, y: o.y, r: o.r + (heroSq ? (Math.random() - .5) * 40 : 0) }; drag = null; if (heroSq) { heroSq = false; hero.classList.remove('sq'); knollBtn.textContent = 'Square it away'; applyHero(false); } });

/* ════ chrome: reading list, mast, reveal ════ */
const mast = $('#mast'), prog = $('#progress'), todo = $('#todo'), tocBtn = $('#toc-btn');
const secs = $$('section[data-ch], section.part'); const chs = secs.filter(s => s.dataset.ch);
const tick = '<svg viewBox="0 0 22 20"><path d="M3 10l5 6L19 3"/></svg>';
$('#todo-list').innerHTML = secs.map(s => s.classList.contains('part') ? `<li class="tpart"><a href="#${s.id}">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a></li>` : `<li data-id="${s.id}"><a href="#${s.id}"><span class="bx">${tick}</span><span class="tx">${esc(s.dataset.ch)}</span></a></li>`).join('');
const lis = $$('#todo-list li[data-id]'); const done = new Set(); let primed = false;
tocBtn.addEventListener('click', e => { e.stopPropagation(); const o = !todo.classList.contains('open'); todo.classList.toggle('open', o); tocBtn.setAttribute('aria-expanded', String(o)); });
$$('#todo-list a').forEach(a => a.addEventListener('click', () => { todo.classList.remove('open'); tocBtn.setAttribute('aria-expanded', 'false'); }));
document.addEventListener('click', e => { if (todo.classList.contains('open') && !todo.contains(e.target)) { todo.classList.remove('open'); tocBtn.setAttribute('aria-expanded', 'false'); } });
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 70);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  todo.classList.toggle('show', y > hh * .8);
  const mid = innerHeight * .45; let cur = -1; const newly = [];
  chs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < mid) cur = i; if (!done.has(s.id) && r.bottom < innerHeight * .55) { done.add(s.id); newly.push(s); } });
  lis.forEach((li, i) => { li.classList.toggle('done', done.has(li.dataset.id)); li.classList.toggle('cur', i === cur && !done.has(li.dataset.id)); });
  $('#todo-n').textContent = `${done.size}/${chs.length}`; $('#mast-count').textContent = `✓ ${done.size}/${chs.length}`;
  if (primed && newly.length) { const left = chs.length - done.size; toast(`<i>✓</i>${newly.length > 1 ? newly.length + ' items ticked off.' : '“' + esc(newly[0].dataset.ch) + '” done.'} ${left ? left + ' to go.' : 'List complete. Squared away.'}`); }
  $$('section.part').forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) p.querySelector('.part-bg').style.setProperty('--py', (r.top * -.12).toFixed(1) + 'px'); });
}
addEventListener('scroll', onScroll, { passive: true }); onScroll(); setTimeout(() => primed = true, 600);
$$('.prose > p, .prose > h3, .prose > ul, .photo, .pcard, .fig, .callout, .rules li, .quad-key, .cards3 li, .admin-rules > div, .kabir, .pull, .card1, .focus').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .02 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable').forEach(f => f.addEventListener('click', () => { const im = $('img', f); $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = $('figcaption', f)?.textContent.replace('Tap to enlarge', '').trim() || ''; lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true); addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; todo.classList.remove('open'); } });

/* ════ FIG 01 · mind sweep ════ */
(() => {
  const G = { Work: ['Reply to an email I keep avoiding', 'Finish a report or project', 'Ask for feedback or a raise', 'Update my CV'], Money: ['Pay a bill', 'Sort out taxes', 'Cancel a subscription', 'Start investing'], Home: ['Fix something broken', 'Buy groceries or supplies', 'Declutter a room', 'Call the landlord'], Health: ['Book a doctor or dentist', 'Start exercising', 'Fix my sleep'], People: ['Call my parents', 'Reply to a friend', 'Buy a gift', 'RSVP to something'], Admin: ['Renew a document', 'Update insurance nominees', 'Back up my phone'], Someday: ['Plan a trip', 'Learn a skill', 'Read that book'] };
  const box = $('#sweep-chips'), svg = $('#sweep-svg'), cnt = $('#sweep-count'), rd = $('#sweep-read');
  box.innerHTML = Object.entries(G).map(([g, L]) => `<div class="sweep-grp"><p>${g}</p><div class="chips">${L.map(t => `<button type="button" class="chip">${t}</button>`).join('')}</div></div>`).join('');
  svg.innerHTML = `<path d="M108 14C58 14 26 50 26 98c0 26 9 44 24 58v66h82v-30h24c10 0 16-7 16-15v-22l14-5c5-2 6-6 3-10l-16-25C173 59 152 14 108 14z" fill="#f3f0e8" stroke="#141414" stroke-width="3"/><g id="bubs"></g><g transform="translate(150 196)"><rect width="56" height="40" rx="3" fill="#2350d8"/><rect x="44" width="5" height="40" fill="#141414"/><text x="22" y="26" text-anchor="middle" font-family="Geist Mono" font-size="12" fill="#fff" id="nb-n">0</text></g>`;
  const bubs = $('#bubs', svg), cols = ['#e63b2e', '#2350d8', '#ffd23f', '#2f9e6e', '#ff9eb5', '#9cc9ff'];
  let onPaper = 0; const rnd = seeded(11);
  function upd() { const on = $$('.chip.on', box); cnt.textContent = `${on.length} open loop${on.length === 1 ? '' : 's'}`; rd.innerHTML = on.length ? (on.length < 8 ? `${on.length} things your brain is quietly guarding. Even a few loops leak attention.` : on.length < 16 ? `<b>${on.length} open loops.</b> That's a full juggling act, with a working memory that holds about four things at once.` : `<b>${on.length} open loops.</b> No wonder it's hard to focus. Kabir, when he tried this, tapped 23.`) : (onPaper ? `Your head is empty. ${onPaper} things are on paper, where they'll wait patiently until you're ready.` : 'Kabir, when he tried this, tapped 23.'); }
  box.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; b.classList.toggle('on');
    if (b.classList.contains('on')) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 48, cx = 100 + Math.cos(a) * d, cy = 92 + Math.sin(a) * d * .8, r = 9 + rnd() * 9; const g = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); g.setAttribute('cx', cx); g.setAttribute('cy', cy); g.setAttribute('r', r); g.setAttribute('fill', cols[Math.floor(rnd() * 6)]); g.setAttribute('class', 'bub'); g.setAttribute('stroke', '#141414'); g.setAttribute('stroke-width', '1.5'); g.style.transformOrigin = `${cx}px ${cy}px`; g.style.transform = 'scale(0)'; b._bub = g; bubs.appendChild(g); requestAnimationFrame(() => requestAnimationFrame(() => g.style.transform = 'scale(1)')); }
    else if (b._bub) { b._bub.remove(); b._bub = null; }
    upd(); });
  $('#sweep-go').addEventListener('click', () => { const on = $$('.chip.on', box); if (!on.length) { rd.innerHTML = 'Tap a few things first. Be honest.'; return; } on.forEach((b, i) => { const g = b._bub; if (g) { const cx = +g.getAttribute('cx'), cy = +g.getAttribute('cy'); g.style.transitionDelay = i * 40 + 'ms'; g.style.transform = `translate(${178 - cx}px,${216 - cy}px) scale(.2)`; g.style.opacity = '0'; setTimeout(() => g.remove(), 1200 + i * 40); } b.classList.remove('on'); b._bub = null; }); onPaper += on.length; $('#nb-n', svg).textContent = onPaper; upd(); });
  $('#sweep-reset').addEventListener('click', () => { $$('.chip', box).forEach(b => { b.classList.remove('on'); b._bub = null; }); bubs.innerHTML = ''; onPaper = 0; $('#nb-n', svg).textContent = 0; upd(); });
})();

/* ════ FIG 02 · inboxes ════ */
(() => {
  const L = ['Work email', 'Personal email', 'An old email account', 'WhatsApp messages to myself', 'A notes app', 'A second notes app', 'Sticky notes', 'A paper notebook', 'Backs of receipts', 'Screenshots folder', 'Open browser tabs', 'Calendar', 'Voice memos', 'Slack / Teams "saved"', 'A pile of paper', 'My memory'];
  const box = $('#inbox-chips'), rd = $('#inbox-read');
  box.innerHTML = L.map(t => `<button type="button" class="chip">${t}</button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; b.classList.toggle('on'); const on = $$('.chip.on', box).map(x => x.textContent), n = on.length;
    let s = !n ? '' : n <= 4 ? `<b>${n} inbox${n > 1 ? 'es' : ''}.</b> Manageable, as long as you empty each one on a rhythm.` : n <= 7 ? `<b>${n} inboxes.</b> Choose the three or four you'll keep, and route everything else into them.` : `<b>${n} inboxes.</b> Kabir had 11. Things are almost certainly falling through the cracks between them.`;
    if (on.includes('My memory')) s += ' And "my memory" isn\'t an inbox. It\'s a leaky bucket.'; if (on.includes('Open browser tabs')) s += ' (Tabs are to-dos wearing a disguise.)'; rd.innerHTML = s; });
})();

/* ════ FIG 03 · next actions ════ */
(() => {
  const N = [['Taxes', 'File my ITR before 31 July', 'Email HR to ask for my Form 16'], ['Car', 'Get the car serviced', 'Call the service centre and book a Saturday slot'], ['Mum bday', 'Make Mum\'s birthday lovely', 'Add it to my calendar with a reminder a week before'], ['Gym', 'Run 5 km without stopping', 'Pack my gym bag tonight and put it by the door'], ['Flat stuff', 'Get the leaky bathroom tap fixed', 'WhatsApp the landlord a photo of the tap'], ['Deck', 'Send the Q3 deck to my manager', 'Open last quarter\'s deck and copy the outline into a new file']];
  $('#next-grid').innerHTML = N.map(([q, p, a]) => `<button type="button" class="nx"><span class="h">Kabir wrote</span><span class="q">${q}</span><span class="a"><i>Project</i>${p}<i>Next action</i><b>${a}</b></span></button>`).join('');
  $('#next-grid').addEventListener('click', e => { const b = e.target.closest('.nx'); if (b) b.classList.toggle('on'); });
  const V = ['call', 'email', 'text', 'whatsapp', 'message', 'ring', 'buy', 'order', 'book', 'pay', 'write', 'draft', 'read', 'send', 'open', 'download', 'print', 'ask', 'put', 'pack', 'move', 'clean', 'wash', 'fill', 'submit', 'upload', 'cancel', 'renew', 'list', 'find', 'return', 'reply', 'meet', 'measure', 'sign', 'scan', 'file', 'delete', 'install', 'search', 'google', 'look up', 'add', 'set', 'charge', 'drop', 'pick up', 'collect', 'visit', 'go to', 'walk', 'run', 'cook', 'unsubscribe', 'transfer', 'post', 'block', 'schedule', 'calculate', 'compare', 'take', 'bring', 'tell', 'invite', 'rsvp', 'outline', 'sketch', 'photograph', 'photo', 'note', 'jot', 'phone', 'check'];
  const VAGUE = ['sort out', 'sort', 'deal with', 'handle', 'look into', 'figure out', 'work on', 'plan', 'organize', 'organise', 'manage', 'think about', 'start', 'do', 'finish', 'get', 'try', 'improve', 'be', 'fix'];
  const rd = $('#next-read');
  function check() { const t = $('#next-in').value.trim().toLowerCase().replace(/[.!]+$/, ''); if (!t) { rd.innerHTML = 'Type something first.'; return; }
    const words = t.split(/\s+/), v = VAGUE.find(x => t === x || t.startsWith(x + ' ')), ok = V.find(x => t.startsWith(x + ' ') || t === x);
    if (words.length === 1 && !ok) rd.innerHTML = `<b>"${esc(t)}" is a topic, not a task.</b> Your brain will flinch every time it reads it. Ask: what's the very first physical thing I'd do? Try starting with a verb like Call, Email, Buy or Open.`;
    else if (v) rd.innerHTML = `<b>"${esc(v)}" is a fog word.</b> It hides the real work. Ask: if I sat down right now, what would my hands actually do first? e.g. "Call ___ to ask about ___" or "Open ___ and list ___".`;
    else if (ok && words.length > 14) rd.innerHTML = `Starts with a real verb, good. But it's long, so it may be a project hiding several steps. Write the project down, then pull out just the first step.`;
    else if (ok) rd.innerHTML = `<b>✓ That's a real next action.</b> It starts with a verb you can picture yourself doing. Your brain won't flinch at this one.`;
    else rd.innerHTML = `Hmm. Does it start with something your hands can do? Try rephrasing it to begin with a physical verb: Call, Email, Write, Buy, Book, Open…`; }
  $('#next-check').addEventListener('click', check); $('#next-in').addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
})();

/* ════ FIG 04 · process the inbox ════ */
(() => {
  const svg = $('#flow');
  const NODES = { q1: [260, 34, 'Actionable?', 1], trash: [92, 112, 'Trash'], some: [92, 166, 'Someday/maybe'], ref: [92, 220, 'Reference'], q2: [360, 118, 'Under 2 minutes?', 1], do: [492, 168, 'Do it now'], q3: [360, 208, 'Mine to do?', 1], del: [492, 262, 'Delegate'], q4: [300, 298, 'Specific date?', 1], cal: [220, 392, 'Calendar'], next: [390, 392, 'Next actions'] };
  const PATHS = { pt: 'M185 34H22V112H32', ps: 'M185 34H22V166H32', pr: 'M185 34H22V220H32', p12: 'M260 52V80H360V100', p2d: 'M435 118H492V151', p23: 'M360 136V190', p3d: 'M435 208H492V245', p34: 'M360 226V258H300V280', p4c: 'M300 316V350H220V374', p4n: 'M300 316V350H390V374' };
  svg.innerHTML = Object.entries(PATHS).map(([k, d]) => `<path id="fp-${k}" d="${d}"/>`).join('') + Object.entries(NODES).map(([k, [x, y, t, q]]) => { const w = q ? 150 : 122, h = q ? 36 : 34; return `<g class="nd ${q ? 'q' : 'end'}" id="fn-${k}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${q ? 18 : 3}"/><text x="${x}" y="${y + 1}">${t}</text></g>`; }).join('') + `<text class="lb" x="150" y="28">no</text><text class="lb" x="266" y="72">yes</text><text class="lb" x="440" y="110">yes</text><text class="lb" x="366" y="168">no</text><text class="lb" x="441" y="202">not mine</text><text class="lb" x="366" y="250">yes</text><text class="lb" x="226" y="344">yes</text><text class="lb" x="370" y="344">no</text>`;
  const ROUTE = { trash: ['q1', 'pt', 'trash'], some: ['q1', 'ps', 'some'], ref: ['q1', 'pr', 'ref'], do: ['q1', 'p12', 'q2', 'p2d', 'do'], del: ['q1', 'p12', 'q2', 'p23', 'q3', 'p3d', 'del'], cal: ['q1', 'p12', 'q2', 'p23', 'q3', 'p34', 'q4', 'p4c', 'cal'], next: ['q1', 'p12', 'q2', 'p23', 'q3', 'p34', 'q4', 'p4n', 'next'] };
  const OPTS = [['trash', 'Trash'], ['some', 'Someday/maybe'], ['ref', 'Reference'], ['do', 'Do it now'], ['del', 'Delegate'], ['cal', 'Calendar'], ['next', 'Next actions']];
  const Q = [['BESCOM bill, due on the 12th. Paying online takes 90 seconds.', 'do', 'Under two minutes. Pay it now, and it\'s gone from your life forever.'], ['A link to a 40-minute video essay a friend sent.', 'some', 'Not a commitment. Park it on someday/maybe, or trash it. Honestly, trashing is allowed.'], ['Your newly signed rent agreement.', 'ref', 'Nothing to do, but you\'ll need to find it one day. File it in reference: Home.'], ['Cousin\'s wedding invitation, 14 February.', 'cal', 'It has a date, so it goes in the calendar, with a reminder two weeks before to book tickets.'], ['You need your Form 16 from HR to file taxes.', 'del', 'Someone else has to act. Send the request now, and note it on a "waiting for" list so it doesn\'t vanish.'], ['A flyer for a pizza place you\'ve never ordered from.', 'trash', 'Trash. Not every piece of paper deserves a home.'], ['Idea: learn to make proper biryani.', 'some', 'A lovely idea, not a commitment yet. Someday/maybe keeps it safe without nagging you.'], ['The bathroom tap is leaking and needs a plumber.', 'next', 'Takes more than two minutes, it\'s yours, and there\'s no fixed date. Write the next action, "WhatsApp landlord a photo of the tap," on your next-actions list.']];
  let qi = 0, score = 0, answered = false;
  const lit = keys => { $$('.lit', svg).forEach(e => e.classList.remove('lit')); keys.forEach(k => (svg.querySelector('#fn-' + k) || svg.querySelector('#fp-' + k))?.classList.add('lit')); };
  function show() { answered = false; $('#sort-k').textContent = `Item ${qi + 1} of ${Q.length}`; $('#sort-item').textContent = Q[qi][0]; $('#sort-fb').textContent = ''; $('#sort-opts').innerHTML = OPTS.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join(''); lit(['q1']); }
  $('#sort-opts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.next) { qi++; if (qi < Q.length) show(); else { $('#sort-card').innerHTML = `<p class="sort-item">Inbox: empty.</p><p class="sort-fb">Every item is now in a box you trust. That took a few minutes, and Kabir's head got eight things lighter.</p><div class="btns"><button type="button" class="btn ghost" id="sort-again">Do it again</button></div>`; $('#sort-read').innerHTML = `You routed <b>${score} of ${Q.length}</b> the way David Allen would. (Close calls are fine: what matters is that every item gets a decision.)`; $('#sort-again').addEventListener('click', () => location.reload()); } return; }
    if (answered) return; answered = true; const [, ans, fb] = Q[qi], right = b.dataset.k === ans; if (right) score++;
    b.classList.add(right ? 'right' : 'wrong'); if (!right) $(`[data-k="${ans}"]`, $('#sort-opts')).classList.add('right');
    $('#sort-fb').innerHTML = (right ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + fb; lit(ROUTE[ans]);
    const nb = document.createElement('button'); nb.type = 'button'; nb.dataset.next = 1; nb.textContent = qi < Q.length - 1 ? 'Next item →' : 'Finish →'; nb.style.cssText = 'grid-column:1/-1;background:#141414;color:#fff'; $('#sort-opts').appendChild(nb); });
  show();
})();

/* ════ FIG 05 · areas wheel ════ */
(() => {
  const A = ['Health', 'Work', 'Money', 'Home', 'People', 'Mind', 'Fun'], vals = [3, 3, 3, 3, 3, 3, 3];
  const TIP = { Health: '"I move for 30 minutes on five days a week, and get a check-up every year."', Work: '"Every Friday afternoon, I write next week\'s three most important outcomes."', Money: '"Bills and savings are automated; I look at my accounts on the 1st of each month."', Home: '"Ten-minute reset every night. Launch pad by the door. Admin hour monthly."', People: '"I call my parents every Sunday, and every birthday that matters is in my calendar."', Mind: '"I read 20 pages a day and always have one learning project going."', Fun: '"One evening a week is protected for something I love, with no screens."' };
  const sl = $('#wheel-sl'), svg = $('#wheel-svg');
  sl.innerHTML = A.map((a, i) => `<label class="wsl">${a}<input type="range" min="1" max="5" step="1" value="3" data-i="${i}"><output>3</output></label>`).join('');
  const cx = 180, cy = 180, R = 120, pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; return [cx + Math.cos(a) * R * v / 5, cy + Math.sin(a) * R * v / 5]; };
  function draw() {
    let s = ''; for (let l = 1; l <= 5; l++) s += `<polygon points="${A.map((_, i) => pt(i, l).join(',')).join(' ')}" fill="none" stroke="${l === 5 ? '#141414' : '#e2ddd0'}" stroke-width="${l === 5 ? 1.5 : 1}"/>`;
    A.forEach((a, i) => { const [x, y] = pt(i, 5), [lx, ly] = pt(i, 6.15); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#e2ddd0"/><text x="${lx}" y="${ly + 4}" text-anchor="middle">${a}</text>`; });
    const mn = Math.min(...vals);
    s += `<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="rgba(255,210,63,.55)" stroke="#141414" stroke-width="2.5" stroke-linejoin="round"/>`;
    vals.forEach((v, i) => { const [x, y] = pt(i, v); s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${v === mn ? '#e63b2e' : '#141414'}"/>`; });
    svg.innerHTML = s;
    const lows = A.filter((_, i) => vals[i] === mn), lo = lows[0], hi = Math.max(...vals);
    $('#wheel-read').innerHTML = hi === mn ? `Perfectly even at ${mn}. ${mn >= 4 ? 'Impressive, or very generous.' : 'Pick the area that would make the biggest difference to the others (often Health or Home).'}` : `Your lowest: <b>${lows.join(', ')}</b>. Don't set a goal; set a standard you'll maintain. For ${lo}, something like ${TIP[lo]}`;
  }
  sl.addEventListener('input', e => { const i = +e.target.dataset.i; vals[i] = +e.target.value; e.target.nextElementSibling.textContent = vals[i]; draw(); });
  draw();
})();

/* ════ FIG 06 · Eisenhower ════ */
(() => {
  const T = [['Client deck due tomorrow, 10 a.m.', 1], ['Electricity disconnection notice', 1], ['Book the annual health check-up', 2], ['Gym, three evenings this week', 2], ['Call Nani; it\'s been a month', 2], ['Colleague wants "quick help" with slide formatting', 3], ['Group chat buzzing about weekend plans', 3], ['A status meeting you\'re cc\'d on', 3], ['Rearranging phone apps by colour', 4], ['Scrolling reels in bed', 4]];
  const box = $('#mx-tasks'), grid = $('#mx-grid'); let sel = null; const place = {};
  function render() { box.innerHTML = T.map(([t], i) => `<button type="button" class="mx-t${sel === i ? ' sel' : ''}${place[i] ? ' placed' : ''}" data-i="${i}">${t}</button>`).join(''); $$('.mx-q', grid).forEach(q => { $$('.pl', q).forEach(p => p.remove()); }); Object.entries(place).forEach(([i, q]) => { const d = document.createElement('span'); d.className = 'pl'; d.dataset.i = i; d.textContent = T[i][0]; $(`.mx-q[data-q="${q}"]`, grid).appendChild(d); }); }
  box.addEventListener('click', e => { const b = e.target.closest('.mx-t'); if (!b) return; const i = +b.dataset.i; sel = sel === i ? null : i; render(); });
  grid.addEventListener('click', e => { const q = e.target.closest('.mx-q'); if (!q) return; const p = e.target.closest('.pl'); if (p && sel === null) { delete place[p.dataset.i]; render(); return; } if (sel === null) { const nx = T.findIndex((_, i) => !place[i]); if (nx < 0) return; sel = nx; } place[sel] = +q.dataset.q; const nx = T.findIndex((_, i) => !place[i]); sel = nx < 0 ? null : nx; render(); });
  $('#mx-check').addEventListener('click', () => { const n = Object.keys(place).length; if (n < T.length) { $('#mx-read').innerHTML = `Place all ten first (${n} so far). Tip: tap a task, then a box.`; return; } let ok = 0; $$('.pl', grid).forEach(p => { const r = T[p.dataset.i][1] === place[p.dataset.i]; if (r) ok++; p.classList.add(r ? 'ok' : 'no'); }); const missed2 = T.map((t, i) => [t, i]).filter(([t, i]) => t[1] === 2 && place[i] !== 2).length; $('#mx-read').innerHTML = `<b>${ok} of 10</b> match the usual answer. ${missed2 ? 'The ones people most often get wrong are the Box 2 items (the check-up, the gym, calling Nani): nobody will ever chase you about them, so they feel optional. They aren\'t.' : 'You spotted all the Box 2 items, the quiet important ones. That\'s the whole skill.'} And the "quick help" request? It feels urgent because a person is waiting, but it isn\'t yours to carry.`; });
  $('#mx-reset').addEventListener('click', () => { for (const k in place) delete place[k]; sel = 0; $('#mx-read').innerHTML = ''; render(); });
  sel = 0; render();
})();

/* ════ FIG 07 · thesis students ════ */
(() => {
  const o = mk('thesis', { mh: 300 }); if (!o) return; const D = [['Best case', 27.4, C.mute], ['Their prediction', 33.9, C.cobalt], ['Worst case', 48.6, C.amber], ['What actually happened', 55.5, C.red]]; let p = 0;
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 14 : 200, X1 = W - (sm ? 40 : 70), top = 26, rh = (H - top - 36) / 4, sx = v => X0 + (X1 - X0) * v / 60;
    c.font = fnt(500, 11, F.m); c.textAlign = 'center'; for (let v = 0; v <= 60; v += 10) { const x = sx(v); c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(x, top - 8); c.lineTo(x, H - 30); c.stroke(); c.fillStyle = C.mute; c.fillText(v + (v === 60 ? ' days' : ''), x, H - 12); }
    D.forEach(([l, v, col], i) => { const y = top + i * rh, bh = Math.min(sm ? 22 : 38, rh * .55), by = sm ? y + rh * .42 : y + (rh - bh) / 2, t = clamp(p * 1.6 - i * .25, 0, 1), w = (sx(v) - X0) * ease(t);
      c.fillStyle = C.ink; c.font = fnt(700, sm ? 13 : 15); c.textAlign = 'left'; if (sm) c.fillText(l, X0, by - 6); else { c.textAlign = 'right'; c.fillText(l, X0 - 14, by + bh / 2 + 5); }
      c.fillStyle = col; c.fillRect(X0, by, w, bh); if (t > .9) { c.fillStyle = C.ink; c.font = fnt(800, sm ? 13 : 15, F.m); c.textAlign = 'left'; c.fillText(v.toFixed(1), X0 + w + 8, by + bh / 2 + 5); } });
    if (p >= 1) { const x = sx(48.6), y0 = top + 2 * rh + rh * .5, y1 = top + 3 * rh + rh * .5; c.setLineDash([4, 4]); c.strokeStyle = C.ink; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1 + 4); c.stroke(); c.setLineDash([]); c.font = fnt(400, sm ? 20 : 24, F.h); c.fillStyle = C.red; c.textAlign = 'right'; c.fillText('even worst case was too rosy →', x - 8, y1 - (sm ? 22 : 14)); } };
  const play = () => tween(1800, t => { p = t; o.draw(); }); $('#thesis-play').addEventListener('click', play); once(o.cv, play); o.draw();
})();

/* ════ FIG 08 · multiplier ════ */
(() => {
  const box = $('#mult'), D = [['Clean the kitchen', 1, 1.5], ['Write a report', 3, 5], ['Renew my licence', 2, 4]];
  box.innerHTML = `<div class="mrow hd"><span>Task</span><span>Guessed</span><span>Actual</span></div>` + D.map(([t, e, a]) => `<div class="mrow"><input type="text" value="${t}" maxlength="40"><input type="number" min="0.1" step="0.5" value="${e}"><input type="number" min="0.1" step="0.5" value="${a}"></div>`).join('');
  function calc() { const rows = $$('.mrow:not(.hd)', box).map(r => $$('input[type=number]', r).map(i => +i.value)).filter(([e, a]) => e > 0 && a > 0); if (!rows.length) return; const m = rows.reduce((s, [e, a]) => s + a, 0) / rows.reduce((s, [e]) => s + e, 0), est = +$('#mult-est').value || 0, plan = est * m;
    const f = v => (Math.round(v * 2) / 2).toString().replace(/\.0$/, ''); $('#mult-read').innerHTML = m < .95 ? `Your multiplier is <b>×${m.toFixed(2)}</b>. You're a rare under-estimator, or you picked your best days. Try three more ordinary tasks.` : `Your multiplier is <b>×${m.toFixed(1)}</b>. Your gut says ${f(est)} hours, so plan for about <b>${f(plan)} hours</b>, and put a checkpoint halfway, at ${f(plan / 2)}. ${m > 1.6 ? 'Like the thesis students, your imagination is an optimist.' : 'That\'s a fairly well-calibrated gut. Keep the buffer anyway.'}`; }
  box.addEventListener('input', calc); $('#mult-est').addEventListener('input', calc); calc();
})();

/* ════ FIG 09 · 168 hours ════ */
(() => {
  const S = [['Sleep', 35, 63, 49, '#2350d8'], ['Work', 20, 70, 45, '#141414'], ['Commute', 0, 20, 8, '#8b8a83'], ['Meals, bath', 7, 28, 14, '#ff9eb5'], ['Chores', 0, 21, 7, '#9cc9ff'], ['Exercise', 0, 14, 3, '#2f9e6e'], ['People', 0, 30, 8, '#e63b2e']];
  const g = $('#wk-grid'), sl = $('#wk-sl'); g.innerHTML = '<i></i>'.repeat(168); const cells = $$('i', g);
  sl.innerHTML = S.map(([n, a, b, v, c], i) => `<label class="wks"><s style="background:${c}"></s>${n}<input type="range" min="${a}" max="${b}" value="${v}" data-i="${i}"><output>${v}h</output></label>`).join('') + `<label class="wks"><s style="background:#ffd23f;border:1px solid #c9a21a"></s><b>Free</b><span></span><output id="wk-free"></output></label>`;
  function upd() { const v = $$('input', sl).map(i => +i.value); let k = 0; S.forEach(([, , , , c], i) => { for (let j = 0; j < v[i] && k < 168; j++) cells[k++].style.background = c; }); const used = v.reduce((a, b) => a + b, 0), free = 168 - used; for (; k < 168; k++) cells[k].style.background = '#ffd23f';
    $$('output', sl).forEach((o, i) => { if (i < S.length) o.textContent = v[i] + 'h'; }); $('#wk-free').textContent = free + 'h';
    $('#wk-read').innerHTML = free < 0 ? `<b>You're ${-free} hours over.</b> This week doesn't exist. Something has to give, and it's usually sleep, which makes everything else worse.` : free < 12 ? `<b>${free} free hours</b>, under two a day. Your week is full. Before adding anything new, decide what it replaces.` : `<b>${free} free hours</b> a week, about ${Math.round(free / 7 * 10) / 10} a day. Where do they go now? Even a third of that is enough for a side project and a phone-free evening or two.`; }
  sl.addEventListener('input', upd); upd();
})();

/* ════ FIG 10 · tomorrow's card ════ */
(() => {
  const K = 'lrn-org-tomorrow'; let st = store.get(K, null); const now = new Date();
  if (!st) st = { made: now.toDateString(), items: [] };
  const target = new Date(st.made); target.setDate(target.getDate() + 1);
  const isToday = target.toDateString() === now.toDateString();
  $('#tm-date').textContent = (isToday ? 'Today · ' : target < now && !isToday ? 'Old list · ' : 'Tomorrow · ') + target.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  const list = $('#tm-list'); const save = () => store.set(K, st);
  function render() { list.innerHTML = st.items.length ? st.items.map((it, i) => `<li class="${it.done ? 'done' : ''}"><button type="button" class="ck" data-a="ck" data-i="${i}" aria-label="Done"></button><span class="tt">${esc(it.t)}</span><span class="ctl"><button type="button" class="frog${it.frog ? ' on' : ''}" data-a="frog" data-i="${i}" title="Mark as the frog">🐸</button><button type="button" data-a="up" data-i="${i}" title="Move up">↑</button><button type="button" data-a="dn" data-i="${i}" title="Move down">↓</button><button type="button" data-a="x" data-i="${i}" title="Remove">×</button></span></li>`).join('') : `<span class="empty">Empty. <button type="button" class="btn ghost" id="tm-eg" style="font-size:12px;padding:5px 10px;vertical-align:middle">Load Kabir's card</button></span>`;
    $('#tm-eg')?.addEventListener('click', () => { st.items = [{ t: 'Finish Q3 deck, slides 4–9', frog: true }, { t: 'Email HR for Form 16' }, { t: 'Book plumber for tap' }, { t: 'Call Mum after lunch' }]; save(); render(); });
    $('#tm-in').disabled = $('#tm-btn').disabled = st.items.length >= 6; $('#tm-in').placeholder = st.items.length >= 6 ? 'Six is the limit. Choose!' : 'Add a task (start with a verb)…'; }
  list.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.dataset.i, a = b.dataset.a, L = st.items;
    if (a === 'ck') L[i].done = !L[i].done; else if (a === 'frog') L.forEach((x, j) => x.frog = j === i ? !x.frog : false); else if (a === 'up' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]]; else if (a === 'dn' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]]; else if (a === 'x') L.splice(i, 1);
    if (L.length && L.every(x => x.done)) toast('<i>✓</i>Card cleared. Write tomorrow\'s tonight.'); save(); render(); });
  const add = () => { const v = $('#tm-in').value.trim(); if (!v || st.items.length >= 6) return; if (!st.items.length) st.made = new Date().toDateString(); st.items.push({ t: v }); $('#tm-in').value = ''; save(); render(); };
  $('#tm-btn').addEventListener('click', add); $('#tm-in').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  render();
})();

/* ════ FIG 11 · where are my keys? ════ */
(() => {
  const stage = $('#keys-stage'), cover = $('#keys-cover'), go = $('#keys-go'); let round = 0, t0 = 0, times = [];
  const kinds = ['wallet', 'phone', 'watch', 'pen', 'notebook', 'glasses', 'earbuds', 'coin', 'coin2', 'sticky', 'receipt', 'cup', 'passport', 'idcard', 'pencil', 'clip', 'binder', 'cable'];
  function clear() { $$('.ki, .pad, .keys-flash', stage).forEach(e => e.remove()); }
  function put(k, x, y, r, s, z, isKey) { const d = document.createElement('div'); d.className = 'ki'; const [w, h] = OBJ[k]; d.style.cssText = `width:${w * s}px;height:${h * s}px;transform:translate(${x}px,${y}px) rotate(${r}deg);z-index:${z}`; d.innerHTML = svgOf(k); if (isKey) d.dataset.key = 1; stage.appendChild(d); return d; }
  function messy() { clear(); const W = stage.clientWidth, H = stage.clientHeight, s = W < 620 ? .5 : .62, rnd = seeded(Date.now() % 9999 + 3); const n = W < 620 ? 34 : 54;
    const kx = 30 + rnd() * (W - 120), ky = 40 + rnd() * (H - 110); put('keys', kx, ky, (rnd() - .5) * 200, s, 5, true);
    for (let i = 0; i < n; i++) { const k = kinds[Math.floor(rnd() * kinds.length)], [w, h] = OBJ[k]; let x = rnd() * (W - w * s), y = rnd() * (H - h * s); if (i < 4) { x = kx + (rnd() - .3) * 60; y = ky + (rnd() - .5) * 40; } put(k, x, y, (rnd() - .5) * 300, s, i < 4 ? 3 : 2 + Math.floor(rnd() * 8), false); }
    // make sure keys peek out above a couple of items
    $('[data-key]', stage).style.zIndex = 6; }
  function tidy() { clear(); stage.classList.add('tidy'); const W = stage.clientWidth, H = stage.clientHeight, s = W < 620 ? .5 : .62, padW = W < 620 ? 120 : 190;
    const pad = document.createElement('div'); pad.className = 'pad'; pad.style.cssText = `left:16px;top:44px;width:${padW}px;height:${H - 70}px`; pad.innerHTML = '<span>Launch pad</span>'; stage.appendChild(pad);
    put('keys', 30, 66, 0, s, 3, true); put('wallet', 30, 66 + 64 * s + 16, 0, s, 3); put('idcard', 30, 66 + (64 + 82) * s + 32, 0, s, 3);
    let x = padW + 40, y = 30, rowH = 0; kinds.filter(k => !['wallet', 'idcard'].includes(k)).forEach(k => { const [w, h] = OBJ[k]; if (x + w * s > W - 14) { x = padW + 40; y += rowH + 18; rowH = 0; } put(k, x, y, 0, s, 2); x += w * s + 18; rowH = Math.max(rowH, h * s); }); }
  stage.addEventListener('click', e => { const k = e.target.closest('.ki'); if (!k || !t0) return; if (!k.dataset.key) { k.animate([{ transform: k.style.transform + ' scale(1)' }, { transform: k.style.transform + ' scale(.9)' }, { transform: k.style.transform + ' scale(1)' }], { duration: 200 }); return; }
    const t = (performance.now() - t0) / 1000; t0 = 0; times.push(t); const f = document.createElement('div'); f.className = 'keys-flash'; f.textContent = t.toFixed(1) + ' s'; stage.appendChild(f);
    setTimeout(() => { cover.hidden = false; if (round === 1) { go.textContent = 'Start round two'; $('#keys-read').innerHTML = `Round one: <b>${t.toFixed(1)} seconds</b>. Now let's try Kabir's new flat.`; } else { const [a, b] = times; go.textContent = 'Play again'; $('#keys-read').innerHTML = `Old flat: <b>${a.toFixed(1)} s</b>. New flat: <b>${b.toFixed(1)} s</b>. ${a > b ? `That's ${(a / Math.max(b, .1)).toFixed(0)}× faster, and you didn't even have to remember anything. The bowl remembered for you.` : 'You were quick both times, but in real life the messy room also has drawers, pockets and laundry baskets.'} Now imagine doing round one every single morning.`; round = 0; times = []; } }, 900); });
  go.addEventListener('click', () => { cover.hidden = true; round++; stage.classList.remove('tidy'); if (round === 1) messy(); else tidy(); t0 = performance.now(); });
})();

/* ════ FIG 12 · files ════ */
(() => {
  const F0 = [['scan0003.pdf', '14 Mar 2026', '2026-03-14_home_rent-agreement.pdf'], ['IMG_4032.jpg', '02 Jan 2026', '2026-01-02_id_passport-photo-page.jpg'], ['final_FINAL_v2 (1).pdf', '07 Nov 2026', '2026-11-07_work_q3-deck-v2.pdf'], ['Document (3).docx', '18 Sep 2025', '2025-09-18_work_offer-letter.docx'], ['download.pdf', '30 Jun 2026', '2026-06-30_money_form-16-fy25-26.pdf'], ['WhatsApp Image 2026-08-21.jpeg', '21 Aug 2026', '2026-08-21_car_insurance-renewal.jpeg'], ['bill.pdf', '05 Oct 2026', '2026-10-05_home_bescom-bill-sep.pdf'], ['stuff.xlsx', '12 Apr 2026', '2026-04-12_money_budget.xlsx'], ['Untitled.png', '25 Jul 2025', '2025-07-25_health_blood-test-results.png']];
  const ul = $('#files-list'); let renamed = false;
  const render = L => { ul.innerHTML = L.map(([n, d, nn]) => `<li${renamed ? ' class="new"' : ''}><span class="ic"></span><span class="nm">${esc(renamed ? nn : n)}</span><span class="dt">${d}</span></li>`).join(''); };
  render(F0);
  $('#files-go').addEventListener('click', () => { if (renamed) { renamed = false; render(F0); $('#files-go').textContent = 'Rename everything'; return; }
    const lisA = $$('li', ul); lisA.forEach((li, i) => { setTimeout(() => { $('.nm', li).textContent = F0[i][2]; li.classList.add('new'); }, i * 110); });
    setTimeout(() => { const first = lisA.map(li => li.getBoundingClientRect().top); const order = F0.map((f, i) => i).sort((a, b) => F0[a][2] < F0[b][2] ? -1 : 1); order.forEach(i => ul.appendChild(lisA[i])); lisA.forEach((li, i) => { const dy = first[i] - li.getBoundingClientRect().top; li.style.transition = 'none'; li.style.transform = `translateY(${dy}px)`; }); requestAnimationFrame(() => requestAnimationFrame(() => lisA.forEach(li => { li.style.transition = ''; li.style.transform = ''; }))); renamed = true; $('#files-go').textContent = 'Undo'; }, F0.length * 110 + 300); });
  const d = $('#fm-date'), c = $('#fm-cat'), t = $('#fm-desc'); d.value = new Date().toISOString().slice(0, 10);
  const up = () => { const s = (t.value || 'rent agreement indiranagar').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); $('#fm-out').textContent = `${d.value || 'YYYY-MM-DD'}_${c.value}_${s}.pdf`; };
  [d, c, t].forEach(e => e.addEventListener('input', up)); up();
})();

/* ════ FIG 13 · admin audit ════ */
(() => {
  const G = [['IDs & documents', ['PAN linked with Aadhaar', 'Aadhaar, PAN and licence in DigiLocker', 'Passport has 6+ months left (expiry in calendar)', 'Scans of every ID in one cloud folder']], ['Money', ['Credit card on autopay, full amount', 'Utility bills on auto-debit', 'Nominees updated: bank, EPF, funds, insurance', 'Health insurance beyond my employer\'s', 'ITR deadline in my calendar', 'An emergency fund set aside']], ['Home & vehicle', ['Rent agreement filed (paper and scan)', 'Warranties and bills in one folder', 'Vehicle insurance and PUC dates in calendar', 'Spare key with someone I trust']], ['Health & people', ['Annual check-up booked', 'Emergency contact on my lock screen', 'Family birthdays in calendar with reminders', '"If something happens to me" note written']], ['Digital', ['Using a password manager', 'Two-factor on email and bank', 'Phone backs up automatically', 'Important files backed up 3-2-1']]];
  const K = 'lrn-org-admin', st = store.get(K, {}), box = $('#admin-cols'); let n = 0;
  box.innerHTML = G.map(([h, L]) => `<div class="ag"><h4>${h}<small></small></h4>${L.map(t => { const id = 'a' + (n++); return `<label><input type="checkbox" data-id="${id}"${st[id] ? ' checked' : ''}><span>${t}</span></label>`; }).join('')}</div>`).join('');
  function upd() { const all = $$('input', box), on = all.filter(i => i.checked).length, p = on / all.length; $('#admin-arc').style.strokeDashoffset = 314.16 * (1 - p); $('#admin-pct').textContent = Math.round(p * 100) + '%'; $$('.ag', box).forEach(g => { const i = $$('input', g); $('small', g).textContent = `${i.filter(x => x.checked).length}/${i.length}`; }); }
  box.addEventListener('change', e => { st[e.target.dataset.id] = e.target.checked; store.set(K, st); upd(); }); upd();
})();

/* ════ FIG 14 · stall doctor ════ */
(() => {
  const S = [['Boring', 'It\'s dull. Mind-numbing.', 'Boredom', 'Your brain is avoiding tedium, so make the tedium smaller and shinier.', ['Timebox it: 15 minutes, timer on, then stop if you want.', 'Bundle it with something you like: a podcast, music, chai.', 'Turn it into a race: how many can you clear before the timer rings?', 'Do it at your low-energy time; it doesn\'t need your best brain.']], ['Frustrating', 'It keeps going wrong.', 'Frustration', 'You\'re avoiding the feeling of hitting a wall again.', ['Name it: "I\'m frustrated." Naming a feeling takes some of its sting away.', 'Break it into smaller chunks with a clear win at the end of each.', 'Stop at a good point, Hemingway-style, so restarting is easy.', 'Ask for help earlier than feels comfortable.']], ['Difficult', 'I\'m not sure I can do it.', 'Anxiety', 'The task feels like a test you might fail, so not starting protects you from the verdict.', ['Shrink the first step until it\'s almost silly: "open the file and write the title."', 'Commit to ten minutes only. Starting is the hard part; continuing usually follows.', 'Schedule it for your peak-energy hours.', 'Lower the bar for draft one. Make it bad on purpose.']], ['Ambiguous', 'I don\'t know exactly what\'s wanted.', 'Confusion', 'You can\'t do a fog. Your brain refuses fuzzy tasks.', ['Write the next action, with a verb (Chapter 3).', 'Ask whoever gave you the task one clarifying question.', 'Define "done" in one sentence before you begin.']], ['Unstructured', 'No clear steps or order.', 'Overwhelm', 'Without a path, every possible step competes at once.', ['Outline the steps on paper, even roughly.', 'Turn the outline into a checklist and tick as you go.', 'Set mini-deadlines for each chunk and put them in the calendar.']], ['Unrewarding', 'No fun, no payoff for ages.', 'Low reward', 'The pay-off is far away, and your brain heavily discounts the future.', ['Add an immediate reward after each session.', 'Track a streak where you can see it.', 'Do it with someone, or tell someone you\'re doing it.']], ['Meaningless', 'Why does this even matter?', 'Resentment', 'Part of you thinks it shouldn\'t be your job, or shouldn\'t exist.', ['Connect it to something you value with "so that": "I\'ll file this so that I sleep easy in July."', 'If it genuinely doesn\'t matter, delegate it or drop it. That\'s Box 4.', 'If it\'s someone else\'s urgency, say so, kindly.']]];
  const box = $('#stall-opts'), rx = $('#stall-rx');
  box.innerHTML = S.map(([n, s], i) => `<button type="button" data-i="${i}">${n}<small>${s}</small></button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach(x => x.classList.toggle('on', x === b)); const [n, , f, ex, L] = S[b.dataset.i];
    rx.innerHTML = `<div class="anim"><h4>Diagnosis: ${f}</h4><p>${ex}</p><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul><p style="margin-top:12px;font-size:14px;color:#8b8a83">General prescription: forgive yourself for delaying, then do the smallest possible first step within the next five minutes.</p></div>`; });
})();

/* ════ FIG 15 · WOOP ════ */
(() => {
  const K = 'lrn-org-woop', L = store.get(K, []); const ids = ['w-w', 'w-o', 'w-ob', 'w-if', 'w-then'];
  const val = id => $('#' + id).value.trim() || $('#' + id).placeholder;
  const sent = () => `If ${val('w-if')}, then I will ${val('w-then')}.`;
  function upd() { $('#woop-sent').textContent = sent(); }
  function list() { $('#woop-list').innerHTML = L.map((p, i) => `<li><b>${esc(p.w)}</b><br>${esc(p.s)}<button type="button" data-i="${i}" aria-label="Delete">×</button></li>`).join(''); }
  ids.forEach(id => $('#' + id).addEventListener('input', upd));
  $('#woop-save').addEventListener('click', () => { L.unshift({ w: val('w-w'), s: sent() }); L.splice(8); store.set(K, L); list(); toast('<i>✓</i>Plan saved. The cue will do the deciding.'); });
  $('#woop-list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L.splice(+b.dataset.i, 1); store.set(K, L); list(); });
  upd(); list();
})();

/* ════ FIG 16 · habit curve ════ */
(() => {
  const o = mk('habit', { mh: 320 }); if (!o) return; const T = { easy: [22, 'Glass of water with lunch'], mid: [66, '10-minute walk after dinner'], hard: [160, '50 sit-ups after morning coffee'] };
  let cur = 'easy', miss = [], p = 0; const DAYS = 120;
  const auto = (key, d) => { const k = 3 / T[key][0]; let prog = 0; for (let i = 1; i <= d; i++) if (key !== cur || !miss.includes(i)) prog++; return 100 * (1 - Math.exp(-k * prog)); };
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 34 : 54, X1 = W - 18, Y0 = H - 34, Y1 = 22, sx = d => X0 + (X1 - X0) * d / DAYS, sy = v => Y0 - (Y0 - Y1) * v / 100;
    c.font = fnt(500, 11, F.m); c.fillStyle = C.mute; c.textAlign = 'right'; [0, 50, 100].forEach(v => { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(X0, sy(v)); c.lineTo(X1, sy(v)); c.stroke(); c.fillText(v ? v + '%' : '0', X0 - 6, sy(v) + 4); });
    c.textAlign = 'center'; for (let d = 0; d <= DAYS; d += 20) c.fillText(d + (d === DAYS ? ' days' : ''), sx(d), H - 12);
    [[21, '21-day myth', C.mute], [66, 'median: 66 days', C.ink]].forEach(([d, l, col]) => { c.setLineDash([4, 4]); c.strokeStyle = col; c.beginPath(); c.moveTo(sx(d), Y1); c.lineTo(sx(d), Y0); c.stroke(); c.setLineDash([]); c.fillStyle = col; c.font = fnt(600, 11, F.m); c.textAlign = 'left'; c.fillText(l, sx(d) + 5, Y1 + 10); });
    Object.keys(T).forEach(key => { if (key === cur) return; c.strokeStyle = '#d9d4c7'; c.lineWidth = 2; c.beginPath(); for (let d = 0; d <= DAYS; d++) { const x = sx(d), y = sy(auto(key, d)); d ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
    const end = Math.round(DAYS * p); c.strokeStyle = C.red; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); for (let d = 0; d <= end; d++) { const x = sx(d), y = sy(auto(cur, d)); d ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    miss.forEach(m => { if (m <= end) { c.fillStyle = C.ink; c.font = fnt(800, 13, F.m); c.textAlign = 'center'; c.fillText('×', sx(m), sy(auto(cur, m)) - 8); } });
    c.font = fnt(400, sm ? 20 : 24, F.h); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText('automaticity', X0 + 6, Y1 + 34); };
  const play = () => tween(1500, t => { p = t; o.draw(); });
  const read = () => { const d95 = (() => { for (let d = 1; d < 400; d++) if (auto(cur, d) >= 95) return d; })(); $('#habit-read').innerHTML = `<b>${T[cur][1]}:</b> close to fully automatic around day ${d95}.${miss.length ? ` You skipped ${miss.length} day${miss.length > 1 ? 's' : ''}, which pushed it back by just ${miss.length} day${miss.length > 1 ? 's' : ''}. Barely a dent. It\'s the second miss in a row that starts a new pattern.` : ' Try skipping a day.'}`; };
  segs('habit-seg', v => { cur = v; miss = []; play(); read(); });
  $('#habit-miss').addEventListener('click', () => { const nx = [12, 27, 41, 58, 73, 90].find(d => !miss.includes(d)); if (nx) miss.push(nx); p = 1; o.draw(); read(); });
  $('#habit-reset').addEventListener('click', () => { miss = []; play(); read(); });
  once(o.cv, play); o.draw(); read();
  function segs(id, fn) { const bs = $$('#' + id + ' button'); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); }
})();

/* ════ FIG 17 · point and call ════ */
(() => {
  const ALL = [['Keys', 'Keys!'], ['Wallet', 'Wallet!'], ['Phone', 'Phone!'], ['Office ID', 'ID card!'], ['Gas off', 'Gas, off!'], ['Lights & fans off', 'Lights off!'], ['Windows shut', 'Windows!'], ['Iron off', 'Iron off!'], ['Geyser off', 'Geyser off!'], ['Charger', 'Charger!'], ['Earphones', 'Earphones!'], ['Laptop', 'Laptop!'], ['Water bottle', 'Bottle!'], ['Umbrella', 'Umbrella!'], ['Door locked', 'Locked!']];
  const K = 'lrn-org-door', on = new Set(store.get(K, [0, 1, 2, 3, 4, 5, 14])); const chips = $('#pt-chips'), ol = $('#pt-list'); let step = -1, t0 = 0;
  function render() { chips.innerHTML = ALL.map(([n], i) => `<button type="button" class="chip${on.has(i) ? ' on' : ''}" data-i="${i}">${n}</button>`).join(''); ol.innerHTML = [...on].sort((a, b) => a - b).map(i => `<li data-i="${i}"><span class="hand">👉</span>${ALL[i][0]}<span class="say">${ALL[i][1]}</span></li>`).join(''); step = -1; $('#pt-go').textContent = 'Start the check'; }
  chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); store.set(K, [...on]); render(); });
  const lis = () => $$('li', ol);
  function advance() { const L = lis(); if (step >= 0 && L[step]) { L[step].classList.remove('now'); L[step].classList.add('ok'); } step++; if (step < L.length) { L[step].classList.add('now'); $('#pt-go').textContent = `Point & call: "${ALL[+L[step].dataset.i][1]}"`; } else { $('#pt-go').textContent = 'Run it again'; toast(`<i>✓</i>All ${L.length} checked in ${((performance.now() - t0) / 1000).toFixed(0)} s. Out the door, nothing forgotten.`); step = -2; } }
  $('#pt-go').addEventListener('click', () => { if (step === -2) { render(); } if (step === -1) { if (!lis().length) return; t0 = performance.now(); lis().forEach(l => l.classList.remove('ok', 'now')); } advance(); });
  ol.addEventListener('click', e => { const li = e.target.closest('li'); if (li && li.classList.contains('now')) advance(); });
  render();
  const o = mk('pt-chart', { mh: 420 }); if (!o) return; let p = 0;
  const P = [['Japanese rail study, errors per 100 actions', [['Just doing it', 2.38], ['Point and call', .38]], 3, v => v.toFixed(2)], ['WHO checklist, deaths after surgery', [['Before', 1.5], ['After', .8]], 2, v => v.toFixed(1) + '%'], ['WHO checklist, complications', [['Before', 11], ['After', 7]], 12, v => v + '%']];
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const n = 3, pw = sm ? W : W / n, ph = sm ? H / n : H;
    P.forEach(([t, bars, mx, f], i) => { const x0 = sm ? 0 : i * pw + (i ? 14 : 0), y0 = sm ? i * ph : 0, w = pw - (sm ? 0 : 28); c.fillStyle = C.ink; c.font = fnt(700, 13); c.textAlign = 'left'; c.fillText(t, x0, y0 + 18);
      bars.forEach(([l, v], j) => { const by = y0 + 34 + j * (sm ? 44 : 58), bw = (w - 110) * v / mx * ease(clamp(p * 1.4 - j * .3, 0, 1)); c.fillStyle = C.mute; c.font = fnt(500, 12); c.fillText(l, x0, by + 12); c.fillStyle = j ? C.mint : C.red; c.fillRect(x0, by + 18, bw, sm ? 16 : 22); c.fillStyle = C.ink; c.font = fnt(700, 13, F.m); c.fillText(f(v), x0 + bw + 8, by + (sm ? 31 : 34)); }); }); };
  once(o.cv, () => tween(1400, t => { p = t; o.draw(); })); o.draw();
})();

/* ════ FIG 18 · switching tax ════ */
(() => {
  const g = $('#sw-grid'), L = 'ABCDEFGH'.split(''), N = '12345678'.split(''); let seq = [], at = 0, t0 = 0, raf, round = 0, errs = 0; const res = [];
  const tiles = [...L, ...N].sort(() => Math.random() - .5);
  g.innerHTML = tiles.map(t => `<button type="button" class="${/\d/.test(t) ? 'n' : ''}" data-t="${t}">${t}</button>`).join('');
  const tick = () => { $('#sw-time').textContent = ((performance.now() - t0) / 1000).toFixed(1) + ' s'; raf = requestAnimationFrame(tick); };
  function start() { round = round >= 2 ? 1 : round + 1; if (round === 1) res.length = 0; seq = round === 1 ? [...L, ...N] : L.flatMap((l, i) => [l, N[i]]); at = 0; errs = 0; $$('button', g).forEach(b => b.classList.remove('hit')); g.classList.add('live'); $('#sw-task').textContent = round === 1 ? 'Round one: A B C D E F G H, then 1 2 3 4 5 6 7 8' : 'Round two: A 1 B 2 C 3 D 4 E 5 F 6 G 7 H 8'; $('#sw-go').disabled = true; t0 = performance.now(); tick(); }
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !g.classList.contains('live') || b.classList.contains('hit')) return; if (b.dataset.t === seq[at]) { b.classList.add('hit'); at++; if (at === seq.length) { cancelAnimationFrame(raf); const t = (performance.now() - t0) / 1000; res.push([t, errs]); g.classList.remove('live'); $('#sw-go').disabled = false;
    if (round === 1) { $('#sw-go').textContent = 'Start round two'; $('#sw-read').innerHTML = `Round one: <b>${t.toFixed(1)} s</b>${errs ? `, ${errs} slip${errs > 1 ? 's' : ''}` : ''}. Same tiles next, but now you switch every tap.`; } else { const [[a, ea], [b2, eb]] = res, pc = Math.round((b2 / a - 1) * 100); $('#sw-go').textContent = 'Try again'; $('#sw-read').innerHTML = `One thing at a time: <b>${a.toFixed(1)} s</b>${ea ? ` (${ea} slips)` : ''}. Switching: <b>${b2.toFixed(1)} s</b>${eb ? ` (${eb} slips)` : ''}. ${pc > 0 ? `That's <b>${pc}% slower</b> for exactly the same work. That's the switching tax.` : 'You beat the tax this time, on a tiny task. On real work, where each "switch" means reloading a whole problem, nobody does.'}`; } } } else { errs++; b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); } });
  $('#sw-go').addEventListener('click', start);
})();

/* ════ focus timer ════ */
(() => {
  let left = 1500, iv = null; const arc = $('#focus-arc'), tx = $('#focus-t'), base = document.title;
  const show = () => { tx.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; arc.style.strokeDashoffset = 226.2 * (1 - left / 1500); };
  $('#focus-go').addEventListener('click', () => { if (iv) { clearInterval(iv); iv = null; $('#focus-go').textContent = 'Resume'; document.title = base; return; } $('#focus-go').textContent = 'Pause'; iv = setInterval(() => { left--; show(); document.title = `🍅 ${tx.textContent} · Squared Away`; if (left <= 0) { clearInterval(iv); iv = null; left = 1500; show(); document.title = base; $('#focus-go').textContent = 'Start 25 minutes'; toast('<i>✓</i>Pomodoro done. Take five minutes, away from the screen.'); } }, 1000); });
  $('#focus-stop').addEventListener('click', () => { clearInterval(iv); iv = null; left = 1500; show(); document.title = base; $('#focus-go').textContent = 'Start 25 minutes'; });
  show();
})();

/* ════ FIG 19 · weekly review ════ */
(() => {
  const S = [['Get clear', '10 minutes', ['Empty every inbox to zero (email, notes app, paper tray)', 'Quick mind sweep: anything new rattling around?', 'Clear the Downloads folder and desktop']], ['Get current', '15–20 minutes', ['Scan last week\'s calendar for loose ends', 'Look at the next two weeks: anything to prepare?', 'Go through next actions: tick, update, delete', 'Every project has a next action?', 'Check the "waiting for" list; chase if needed']], ['Get creative', '10 minutes', ['Glance at someday/maybe: promote anything?', 'Choose next week\'s big rocks and block them in', 'One small improvement to the system']]];
  const wk = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-' + (1 + Math.round(((d - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7)); })();
  const K = 'lrn-org-review', saved = store.get(K, {}), st = saved.wk === wk ? saved : { wk, d: {} }; let n = 0; const box = $('#rv-cols');
  box.innerHTML = S.map(([h, t, L]) => `<div class="rvc"><h4>${h}</h4><p class="t">${t}</p><div class="ag">${L.map(x => { const id = 'r' + (n++); return `<label><input type="checkbox" data-id="${id}"${st.d[id] ? ' checked' : ''}><span>${x}</span></label>`; }).join('')}</div></div>`).join('');
  const upd = () => { const a = $$('input', box), k = a.filter(i => i.checked).length; $('#rv-read').innerHTML = k === a.length ? '<b>Review complete.</b> Your system is trustworthy again for another week. Your brain can let go.' : `${k} of ${a.length} done this week. Thirty to sixty minutes, once a week, is the whole maintenance cost.`; };
  box.addEventListener('change', e => { st.d[e.target.dataset.id] = e.target.checked; store.set(K, st); upd(); }); upd();
})();

/* ════ FIG 20 · 30 days ════ */
(() => {
  const W = [['Week 1 · Clear the head', ['Do a 15-minute mind sweep on paper', 'Pick one capture tool; put it on your home screen', 'Count your inboxes; cut them to 3–5', 'Process every inbox with the decision tree', 'Rewrite your to-do list as next actions', 'Put every dated thing in your calendar', 'Rest. Enjoy the quiet head.']], ['Week 2 · Plan', ['Rate your seven areas; set one standard', 'Measure your time multiplier', 'Do your first weekly review (30 min)', 'Block next week\'s big rocks', 'Write tomorrow\'s card tonight (keep it up)', 'Unsubscribe from ten newsletters', 'Rest.']], ['Week 3 · Space', ['Set up the launch pad by the door', 'Tidy one category, Kondo-style (start with cables)', 'Do the ten-minute reset before bed', 'Rename and file your 20 most important documents', 'Set up a password manager', 'Turn on automatic phone backup', 'Put two bills on auto-debit']], ['Week 4 · Follow through', ['Write three if–then plans', 'Stack one tiny habit onto an old one', 'Write your door checklist; point and call', 'Turn off every non-human notification', 'Two pomodoros on your frog', 'Admin hour: tick five items from the audit', 'Weekly review number four', 'Run a pre-mortem on your new system', 'Print the one-page card']]];
  const K = 'lrn-org-30', st = store.get(K, {}), box = $('#plan'); let d = 0;
  box.innerHTML = W.map(([h, L]) => `<h4>${h}</h4>` + L.map(t => { d++; return `<label><input type="checkbox" data-d="${d}"${st[d] ? ' checked' : ''}><small>D${String(d).padStart(2, '0')}</small><span>${t}</span></label>`; }).join('')).join('');
  const upd = () => { const k = $$('input', box).filter(i => i.checked).length; $('#plan-read').innerHTML = k === 30 ? '<b>All thirty.</b> You are, officially, squared away. Now: the weekly review keeps it that way.' : k ? `<b>${k} of 30</b> done. One a day. If you miss one, never miss two.` : 'Start with day one tonight: fifteen minutes and a pen.'; };
  box.addEventListener('change', e => { st[e.target.dataset.d] = e.target.checked; store.set(K, st); upd(); }); upd();
  $('#print-card').addEventListener('click', () => print());
})();

/* ════ credits ════ */
(() => {
  const CM = ['BenFranklinDuplessis.jpg', 'Libro di pittura - Codici di Leonardo.jpg', 'Getting Things Done Cover David Allen Igor Mann Ivanov i Ferber Publishers (cropped David Allen).jpg', 'Richard Feynman 1988.png', 'Dwight D. Eisenhower, official photo portrait, May 29, 1959.jpg', 'Sydney Opera House Under Construction in the mid-1960s 03.jpg', 'William H McRaven.JPG', 'Barack Obama with artistic gymnastic McKayla Maroney (Obama cropped).jpg', 'ErnestHemingway.jpg', 'Boeing Model 299 crash fire (060710-F-1234S-001).jpg', 'Odakyu Conductor.jpg', 'Pomodoro Technique.jpg', 'Eisenhower d-day.jpg', 'B-17 cockpit.jpg'];
  const WEB = [['Johnny Cash\'s to-do list', 'via AnOther Magazine', 'https://www.anothermag.com/'], ['Luhmann\'s Zettelkasten', 'via Sloww', 'https://www.sloww.co/'], ['Franklin\'s daily scheme', 'via shawnblanc.net', 'https://shawnblanc.net/'], ['Mise en place', 'Sun Basket', 'https://sunbasket.com/'], ['Desk (Part One)', 'Pexels', 'https://www.pexels.com/photo/5208834/'], ['Notebooks (Part Two)', 'Wirecutter / The New York Times', 'https://www.nytimes.com/wirecutter/'], ['Knolled stationery (Part Three)', 'Dwell', 'https://www.dwell.com/'], ['"How to Knoll"', 'Tom Sachs studio, via Improvised Life', 'https://improvisedlife.com/']];
  $('#credits').innerHTML = 'From Wikimedia Commons (public domain or Creative Commons; see each file page for author and licence): ' + CM.map(t => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(t.replace(/ /g, '_'))}">${esc(t.replace(/\.(jpe?g|png)$/i, ''))}</a>`).join(' · ') + '. Other images belong to their owners and are used here for personal, non-commercial study: ' + WEB.map(([a, b, u]) => `${esc(a)} (<a href="${u}">${esc(b)}</a>)`).join(' · ') + '.';
})();
})();

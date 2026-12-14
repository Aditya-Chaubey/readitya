/* lrn · No.41 · Made of Switches — helpers, chrome, hero, build sheet, figures 1–10.
 * Figures 11–20 and the quiz live in cwfigs.js and use the helpers exposed on window.__cw. */
(() => {
'use strict';

/* ════ basics ════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const bin = (v, n = 8) => (v >>> 0).toString(2).padStart(n, '0').slice(-n);
const hex = (v, n = 2) => v.toString(16).toUpperCase().padStart(n, '0');

/* ════ theme ════ */
const C = { bg: '#12110d', panel: '#1c1a14', grid: 'rgba(255,176,0,.07)', ink: '#f6f1e4', mute: 'rgba(246,241,228,.55)', dim: '#3a362b', hi: '#ffb000', hi2: '#ffcf5a', lo: '#57534a', copper: '#d9773a', blue: '#3d8bff', green: '#36c275', red: '#ff4a3d', violet: '#a98bff', edge: '#8a8473' };
const F = { ui: '"Hanken Grotesk", system-ui, sans-serif', mono: '"Spline Sans Mono", ui-monospace, monospace', disp: '"Schibsted Grotesk", system-ui, sans-serif', hand: '"Indie Flower", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;
const HI = C.hi, LO = C.lo;
const sig = v => v ? HI : LO;

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : Math.max(w * ah / aw, opt.min || 0)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ canvas drawing ════ */
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(18,17,13,.92)', size = 12) { c.font = fnt(600, size); const w = c.measureText(txt).width; const lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 1, w + 12, size + 9, 5) : c.rect(lx - 6, y - size - 1, w + 12, size + 9); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
function togBtn(el, v, lbl) { el.classList.toggle('on', !!v); el.innerHTML = (v ? 1 : 0) + (lbl != null ? `<small>${lbl}</small>` : ''); el.setAttribute('aria-pressed', String(!!v)); }

/* ════ SVG: gates, wires, circuits ════ */
function gateGeom(type, x, y, w, h) {
  const t = type.replace(/^N(?=AND|OR)/, '').replace('XNOR', 'XOR');
  const bub = /^N(AND|OR)|NOT|XNOR/.test(type);
  const g = { bub, ox: x + w + (bub ? 12 : 0), oy: y + h / 2, ia: [x, y + h * .28], ib: [x, y + h * .72], i1: [x, y + h / 2] };
  if (t === 'AND') g.d = `M${x} ${y}H${x + w - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w - h / 2} ${y + h}H${x}Z`;
  else if (t === 'OR' || t === 'XOR') { g.d = `M${x} ${y}Q${x + w * .55} ${y} ${x + w} ${y + h / 2}Q${x + w * .55} ${y + h} ${x} ${y + h}Q${x + w * .28} ${y + h / 2} ${x} ${y}Z`; g.ia[0] = g.ib[0] = x + w * .11; if (t === 'XOR') { g.d2 = `M${x - 10} ${y + h}Q${x - 10 + w * .28} ${y + h / 2} ${x - 10} ${y}`; g.ia[0] = g.ib[0] = x - 10 + w * .11; } }
  else if (t === 'NOT') g.d = `M${x} ${y}L${x + w} ${y + h / 2}L${x} ${y + h}Z`;
  return g;
}
function gateSVG(type, x, y, w, h, out, txt) {
  const g = gateGeom(type, x, y, w, h), st = out ? HI : C.edge, fill = out ? 'rgba(255,176,0,.15)' : '#1c1a14';
  let s = `<path d="${g.d}" fill="${fill}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (g.d2) s += `<path d="${g.d2}" fill="none" stroke="${st}" stroke-width="2.5"/>`;
  if (g.bub) s += `<circle cx="${x + w + 6}" cy="${y + h / 2}" r="5.5" fill="${fill}" stroke="${st}" stroke-width="2.5"/>`;
  if (txt) s += `<text x="${x + (type === 'NOT' ? w * .36 : w * .44)}" y="${y + h / 2 + 4}" text-anchor="middle" font-family='${F.mono}' font-size="${type === 'NOT' ? 10 : 11.5}" font-weight="700" fill="${out ? C.hi2 : C.mute}">${txt}</text>`;
  return s;
}
function wireSVG(pts, v, w = 4) { return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${sig(v)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${v ? ' class="flow"' : ''}/>`; }
function route(a, b, mx) { if (Math.abs(a[1] - b[1]) < .5) return [a, b]; const m = mx ?? (b[0] - 18); return [a, [m, a[1]], [m, b[1]], b]; }
const LOGIC = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => a ^ 1, NAND: (a, b) => (a & b) ^ 1, NOR: (a, b) => (a | b) ^ 1, XOR: (a, b) => a ^ b, XNOR: (a, b) => (a ^ b) ^ 1 };
/* circuit = { ins:{A:[x,y]}, gates:[{id,type,x,y,w,h,src:[..],mx:[..],txt}], outs:[{name,src,x,y,mx}] } */
function evalCirc(cir, iv) { const v = { ...iv }; cir.gates.forEach(g => { const a = v[g.src[0]], b = v[g.src[1] ?? g.src[0]]; v[g.id] = LOGIC[g.type](a, b); }); return v; }
function drawCirc(svg, cir, iv) {
  const v = evalCirc(cir, iv), G = {}; cir.gates.forEach(g => G[g.id] = gateGeom(g.type, g.x, g.y, g.w || 92, g.h || 62));
  const srcPt = s => cir.ins[s] ? cir.ins[s] : [G[s].ox, G[s].oy];
  let w = '', gs = '', nodes = '';
  cir.gates.forEach(g => {
    const gg = G[g.id], tgts = g.type === 'NOT' && g.src.length === 1 ? [gg.i1] : [gg.ia, gg.ib];
    tgts.forEach((tp, k) => { const s = g.src[k] ?? g.src[0]; w += wireSVG(route(srcPt(s), tp, g.mx && g.mx[k]), v[s]); });
    gs += gateSVG(g.type, g.x, g.y, g.w || 92, g.h || 62, v[g.id], g.txt ?? g.type);
  });
  (cir.outs || []).forEach(o => { const p = srcPt(o.src); w += wireSVG(route(p, [o.x - 22, o.y], o.mx), v[o.src]); nodes += lamp(o.x, o.y, v[o.src], o.name); });
  Object.entries(cir.ins).forEach(([k, p]) => { nodes += `<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="${v[k] ? HI : '#1c1a14'}" stroke="${v[k] ? HI : C.edge}" stroke-width="2.5"/><text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" font-family='${F.mono}' font-size="14" font-weight="700" fill="${v[k] ? C.bg : C.ink}">${k}</text><text x="${p[0] - 24}" y="${p[1] + 5}" text-anchor="end" font-family='${F.mono}' font-size="13" fill="${C.mute}">${v[k]}</text>`; });
  svg.innerHTML = w + gs + nodes;
  return v;
}
function lamp(x, y, on, name) { return `${on ? `<circle cx="${x}" cy="${y}" r="34" fill="url(#glow)" opacity=".9"/>` : ''}<circle cx="${x}" cy="${y}" r="20" fill="${on ? C.hi2 : '#24211a'}" stroke="${on ? HI : C.edge}" stroke-width="2.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family='${F.mono}' font-size="14" font-weight="700" fill="${on ? C.bg : C.mute}">${on ? 1 : 0}</text>${name ? `<text x="${x}" y="${y + 40}" text-anchor="middle" font-family='${F.ui}' font-size="13" font-weight="700" fill="${C.ink}">${name}</text>` : ''}`; }
const GLOW = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient></defs>`;
function svgSet(svg, inner) { svg.innerHTML = GLOW + inner; }

/* ════ chrome: contents menu, masthead, progress, reveals, lightbox, videos ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); build.check(); }
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .vid, .duo figure, .formula').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
$$('.vid-in').forEach(v => $('button', v).addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0`; f.title = $('.vt', v).textContent; f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true; v.innerHTML = ''; v.appendChild(f); }));

/* ════ the block diagram of Chhotu (shared by the build sheet and figure 14) ════ */
const BLK = {
  clk: { x: 70, y: 30, w: 320, h: 62, t: 'Clock', part: 7 }, flags: { x: 610, y: 30, w: 320, h: 62, t: 'Flags · Z C', part: 5 },
  pc: { x: 70, y: 120, w: 320, h: 62, t: 'Program counter', part: 9 }, a: { x: 610, y: 120, w: 320, h: 62, t: 'Register A', part: 7 },
  mar: { x: 70, y: 210, w: 320, h: 62, t: 'Memory address reg.', part: 8 }, alu: { x: 610, y: 210, w: 320, h: 62, t: 'ALU  (A + B, A − B)', part: 5 },
  ram: { x: 70, y: 300, w: 320, h: 62, t: 'RAM · 16 bytes', part: 8 }, b: { x: 610, y: 300, w: 320, h: 62, t: 'Register B', part: 7 },
  ir: { x: 70, y: 390, w: 320, h: 62, t: 'Instruction register', part: 10 }, out: { x: 610, y: 390, w: 320, h: 62, t: 'Output display', part: 10 },
  ctl: { x: 70, y: 480, w: 860, h: 62, t: 'Control unit', part: 10 }
};
const SIGS = ['HLT', 'MI', 'RI', 'RO', 'IO', 'II', 'AI', 'AO', 'ΣO', 'SU', 'BI', 'OI', 'CE', 'CO', 'J', 'FI'];
function drawBlocks(svg, o = {}) {
  const lit = o.lit || (() => true), vals = o.vals || {}, act = o.act || [], from = o.from, to = o.to || [], busv = o.bus;
  const busOn = from != null;
  let s = `<rect x="470" y="20" width="60" height="445" rx="10" fill="${busOn ? 'rgba(255,176,0,.22)' : '#17150f'}" stroke="${busOn ? HI : (lit({ part: 9 }) ? C.edge : C.dim)}" stroke-width="2"/>`;
  for (let i = 0; i < 8; i++) s += `<line x1="${478 + i * 6.3}" y1="26" x2="${478 + i * 6.3}" y2="459" stroke="${busOn ? HI : '#2e2a21'}" stroke-width="1.6" opacity="${busOn ? .75 : 1}"/>`;
  s += `<text x="500" y="14" text-anchor="middle" font-family='${F.mono}' font-size="12" font-weight="700" fill="${C.mute}">BUS</text>`;
  if (busv != null && busOn) s += `<rect x="452" y="226" width="96" height="30" rx="6" fill="${C.bg}" stroke="${HI}"/><text x="500" y="246" text-anchor="middle" font-family='${F.mono}' font-size="14" font-weight="700" fill="${C.hi2}">${busv}</text>`;
  Object.entries(BLK).forEach(([k, b]) => {
    const on = lit(b), isF = k === from, isT = to.includes(k);
    const st = isF ? HI : isT ? C.blue : on ? C.edge : C.dim, fill = isF ? 'rgba(255,176,0,.16)' : isT ? 'rgba(61,139,255,.16)' : on ? '#1f1d17' : '#15140f';
    if (k !== 'ctl' && k !== 'clk' && k !== 'flags') { const left = b.x < 470, x1 = left ? b.x + b.w : 530, x2 = left ? 470 : b.x; s += `<line x1="${x1}" y1="${b.y + b.h / 2}" x2="${x2}" y2="${b.y + b.h / 2}" stroke="${isF || isT ? (isF ? HI : C.blue) : on ? C.edge : C.dim}" stroke-width="${isF || isT ? 5 : 2.5}"/>`; if (isF || isT) { const ax = left ? (isF ? x2 - 2 : x1 + 2) : (isF ? x1 + 2 : x2 - 2), dir = (left ? 1 : -1) * (isF ? 1 : -1); s += `<path d="M${ax} ${b.y + b.h / 2}l${-10 * dir} -7v14z" fill="${isF ? HI : C.blue}"/>`; } }
    s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9" fill="${fill}" stroke="${st}" stroke-width="2"/>`;
    s += `<text x="${b.x + 16}" y="${b.y + 26}" font-family='${F.ui}' font-size="16" font-weight="800" fill="${on ? C.ink : '#5a564a'}">${b.t}</text>`;
    if (k === 'ctl') { SIGS.forEach((g, i) => { const on2 = act.includes(g), x = b.x + 16 + i * 52.5; s += `<rect x="${x}" y="${b.y + 34}" width="46" height="20" rx="4" fill="${on2 ? HI : '#24211a'}"/><text x="${x + 23}" y="${b.y + 49}" text-anchor="middle" font-family='${F.mono}' font-size="11.5" font-weight="700" fill="${on2 ? C.bg : (on ? C.mute : '#4a463b')}">${g}</text>`; }); }
    else if (vals[k] != null) s += `<text x="${b.x + b.w - 16}" y="${b.y + 26}" text-anchor="end" font-family='${F.mono}' font-size="15" font-weight="700" fill="${C.hi2}">${vals[k]}</text>`;
    if (k === 'ctl') {} else if (o.sub && o.sub[k]) s += `<text x="${b.x + 16}" y="${b.y + 48}" font-family='${F.mono}' font-size="12" fill="${C.mute}">${o.sub[k]}</text>`;
  });
  svg.innerHTML = s;
}

/* ════ signature: Chhotu's build sheet ════ */
const PARTS = [
  ['Switches', 'A switch flipped by electricity, so one switch can drive another.'],
  ['Binary wiring', 'Eight wires side by side carry one byte, 0 to 255.'],
  ['Transistors', 'Silicon switches with no moving parts, billions per chip.'],
  ['Logic gates', 'AND, OR, NOT, NAND: rules made of switches.'],
  ['Adder', 'Full adders in a row add two 8-bit numbers.'],
  ['ALU + flags', 'Add, subtract and logic, plus Zero and Carry flags.'],
  ['Memory cell', 'Two gates in a loop hold one bit.'],
  ['Clock + registers', 'A ticking crystal; registers A and B grab values on the tick.'],
  ['RAM', '16 bytes, found by a 4-bit address and a decoder.'],
  ['Bus + program counter', 'Shared wires, and a counter that points at the next instruction.'],
  ['Control unit + output', 'Decodes each instruction into control lines; shows A on a display.'],
  ['First program', 'Machine code in memory, written in assembly.']
];
const build = (() => {
  const btn = $('#build-btn'), chip = $('#build-chip'), cnt = $('#build-count'), toast = $('#build-toast'), dlg = $('#build'), list = $('#build-list'), svg = $('#buildsvg');
  const got = new Set(); let tt;
  chip.innerHTML = PARTS.map(() => '<i></i>').join('');
  const secs = $$('section[data-part]');
  function render() {
    $$('i', chip).forEach((el, i) => el.classList.toggle('on', got.has(i)));
    cnt.textContent = `${got.size} of ${PARTS.length} parts`;
    list.innerHTML = PARTS.map((p, i) => `<li class="${got.has(i) ? 'got' : 'todo'}"><b>${String(i + 1).padStart(2, '0')} · ${p[0]}</b>${p[1]}</li>`).join('');
    drawBlocks(svg, { lit: b => got.has(b.part), sub: { clk: got.has(7) ? 'ticks every step' : '', ram: got.has(8) ? '4 address bits → 16 rows' : '', ctl: '' } });
  }
  function add(i) { if (got.has(i)) return; got.add(i); render(); if (innerWidth > 0) { $('span', toast).textContent = `${PARTS[i][0]}: ${PARTS[i][1]}`; toast.classList.add('on'); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), innerWidth < 760 ? 2000 : 3200); } }
  function check() {
    const y = scrollY, hh = hero.offsetHeight; btn.classList.toggle('show', y > hh * .9);
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) add(+s.dataset.part); });
    if (got.has(11) && !got.has(10)) add(10);
  }
  btn.addEventListener('click', () => { render(); dlg.hidden = false; });
  $('#build-x').addEventListener('click', () => dlg.hidden = true);
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.hidden = true; });
  render();
  return { check, add, got };
})();
addEventListener('scroll', onScroll, { passive: true }); onScroll();
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); $('#build').hidden = true; } });

/* ════ hero: a circuit board with signals racing along its traces ════ */
(() => {
  const cv = $('#herocanvas'); if (!cv) return; const c = cv.getContext('2d'); let W = 0, H = 0, traces = [], chips = [], pulses = [], mx = -999, my = -999, lastMove = 0;
  function gen() {
    const r = seeded(41), g = 28; traces = []; chips = [];
    const nc = Math.round(W / 300) + 2;
    for (let i = 0; i < nc; i++) chips.push({ x: Math.round((W * .42 + r() * W * .55) / g) * g, y: Math.round((40 + r() * (H - 120)) / g) * g, w: g * (3 + Math.floor(r() * 3)), h: g * (2 + Math.floor(r() * 2)) });
    const nt = Math.round(W * H / 9000);
    for (let i = 0; i < nt; i++) {
      let x = Math.round(r() * W / g) * g, y = Math.round(r() * H / g) * g; const pts = [[x, y]]; let dir = Math.floor(r() * 4); const len = 4 + Math.floor(r() * 12);
      for (let k = 0; k < len; k++) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][dir]; const st = 1 + Math.floor(r() * 4); x += d[0] * g * st; y += d[1] * g * st; pts.push([x, y]); if (r() < .45) dir = (dir + (r() < .5 ? 1 : 3)) % 4; }
      let L = 0; for (let k = 1; k < pts.length; k++) L += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
      traces.push({ pts, L, w: r() < .2 ? 2.4 : 1.4 });
    }
  }
  function at(tr, d) { let acc = 0; for (let k = 1; k < tr.pts.length; k++) { const a = tr.pts[k - 1], b = tr.pts[k], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (acc + l >= d) { const t = (d - acc) / l; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; } acc += l; } return tr.pts[tr.pts.length - 1]; }
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); gen(); }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  let spawnT = 0;
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    // pointer: when idle, a ghost probe wanders
    let px = mx, py = my; if (performance.now() - lastMove > 2500) { px = W * (.62 + .25 * Math.sin(t * .23)); py = H * (.45 + .3 * Math.sin(t * .31 + 1)); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    traces.forEach(tr => { c.strokeStyle = 'rgba(217,119,58,.22)'; c.lineWidth = tr.w; c.beginPath(); tr.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); const e = tr.pts[tr.pts.length - 1]; c.fillStyle = 'rgba(217,119,58,.35)'; c.beginPath(); c.arc(tr.pts[0][0], tr.pts[0][1], 3, 0, TAU); c.arc(e[0], e[1], 3, 0, TAU); c.fill(); });
    chips.forEach(ch => { c.fillStyle = '#0b0a08'; c.strokeStyle = 'rgba(246,241,228,.12)'; c.lineWidth = 1; rr(c, ch.x, ch.y, ch.w, ch.h, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(200,190,170,.35)'; for (let x = ch.x + 8; x < ch.x + ch.w - 4; x += 10) { c.fillRect(x, ch.y - 5, 4, 5); c.fillRect(x, ch.y + ch.h, 4, 5); } c.fillStyle = 'rgba(246,241,228,.18)'; c.beginPath(); c.arc(ch.x + 9, ch.y + 9, 3, 0, TAU); c.fill(); });
    // spawn pulses: near the probe more often
    spawnT -= dt; if (spawnT <= 0 && traces.length) { spawnT = .05; let best = null, bd = 1e9; for (let k = 0; k < 6; k++) { const tr = traces[Math.floor(Math.random() * traces.length)]; const d = Math.hypot(tr.pts[0][0] - px, tr.pts[0][1] - py); if (d < bd) { bd = d; best = tr; } } if (pulses.length < 70) pulses.push({ tr: best, d: 0, v: 160 + Math.random() * 220, near: bd < 260 }); }
    pulses = pulses.filter(p => p.d < p.tr.L);
    pulses.forEach(p => { p.d += p.v * dt; const col = p.near ? '255,176,0' : '217,119,58'; for (let k = 0; k < 8; k++) { const q = at(p.tr, Math.max(0, p.d - k * 7)); c.fillStyle = `rgba(${col},${(1 - k / 8) * (p.near ? .95 : .55)})`; c.beginPath(); c.arc(q[0], q[1], (p.near ? 3.2 : 2.4) * (1 - k / 12), 0, TAU); c.fill(); } });
    if (px > -900) { const gr = c.createRadialGradient(px, py, 0, px, py, 160); gr.addColorStop(0, 'rgba(255,176,0,.12)'); gr.addColorStop(1, 'rgba(255,176,0,0)'); c.fillStyle = gr; c.fillRect(px - 160, py - 160, 320, 320); }
  }
  loop(hero, (t, dt) => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t, RM ? 0 : dt); }); draw(0, 0);
  // the eight-LED counter
  const leds = $('#hero-leds'), num = $('#hero-num'); if (leds) { leds.innerHTML = '<i></i>'.repeat(8); let v = 0, acc = 0; const show = () => { $$('i', leds).forEach((el, i) => el.classList.toggle('on', (v >> (7 - i)) & 1)); num.textContent = v; }; show(); loop(leds, (t, dt) => { acc += dt; if (acc > .35) { acc = 0; v = (v + 1) & 255; show(); } }); }
})();

/* ════ FIG 1: relay ════ */
(() => {
  const svg = $('#relaysvg'), btn = $('#relay-tog'), rd = $('#relay-read'); if (!svg) return;
  let mode = 'one', pressed = 0, en = [0, 0, 0], ang = [-10, -10, -10], timers = [];
  const stages = () => mode === 'chain' ? 3 : 1;
  const nc = () => mode === 'not';
  function closed(i) { return nc() ? !en[i] : !!en[i]; }
  function propagate() {
    timers.forEach(clearTimeout); timers = [];
    const N = stages(); let inp = pressed;
    for (let i = 0; i < N; i++) { const v = inp; timers.push(setTimeout(() => { en[i] = v; }, RM ? 0 : i * 260)); inp = (nc() ? !v : v) ? 1 : 0; }
  }
  function draw() {
    const N = stages(), W0 = N === 3 ? 210 : 0, X0 = N === 3 ? 170 : 300; let s = '';
    const top = 56, gnd = 296, sigY = 138;
    // rails
    const lastX = X0 + (N - 1) * W0 + 130, bulbX = lastX + (N === 3 ? 100 : 150);
    s += `<line x1="40" y1="${top}" x2="${bulbX + 40}" y2="${top}" stroke="${C.copper}" stroke-width="3"/><line x1="40" y1="${gnd}" x2="${bulbX + 40}" y2="${gnd}" stroke="${C.edge}" stroke-width="3"/>`;
    s += `<text x="${bulbX + 50}" y="${top + 5}" font-family='${F.mono}' font-size="15" font-weight="700" fill="${C.copper}">+</text><text x="${bulbX + 50}" y="${gnd + 5}" font-family='${F.mono}' font-size="15" font-weight="700" fill="${C.edge}">−</text>`;
    // battery
    s += `<line x1="40" y1="${top}" x2="40" y2="160" stroke="${C.copper}" stroke-width="3"/><line x1="40" y1="194" x2="40" y2="${gnd}" stroke="${C.edge}" stroke-width="3"/>`;
    for (let k = 0; k < 2; k++) s += `<line x1="24" y1="${160 + k * 18}" x2="56" y2="${160 + k * 18}" stroke="${C.ink}" stroke-width="3"/><line x1="31" y1="${168 + k * 18}" x2="49" y2="${168 + k * 18}" stroke="${C.ink}" stroke-width="5"/>`;
    s += `<text x="64" y="186" font-family='${F.ui}' font-size="12" fill="${C.mute}">battery</text>`;
    // push switch at x=110
    const bx = 110, inOn = pressed;
    s += wireSVG([[bx, top], [bx, 84]], 1, 3) + `<circle cx="${bx}" cy="88" r="4" fill="${C.ink}"/><circle cx="${bx}" cy="118" r="4" fill="${C.ink}"/>`;
    s += `<line x1="${bx}" y1="88" x2="${inOn ? bx : bx + 22}" y2="${inOn ? 118 : 112}" stroke="${inOn ? HI : C.ink}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<text x="${bx - 14}" y="106" text-anchor="end" font-family='${F.ui}' font-size="12.5" font-weight="700" fill="${C.ink}">your</text><text x="${bx - 14}" y="121" text-anchor="end" font-family='${F.ui}' font-size="12.5" font-weight="700" fill="${C.ink}">finger</text>`;
    let srcX = bx, srcY = 118, srcOn = inOn;
    for (let i = 0; i < N; i++) {
      const x0 = X0 + i * W0, cx = x0 + 70, on = en[i];
      // wire from previous source to coil top
      s += wireSVG([[srcX, srcY], [srcX, sigY], [cx, sigY], [cx, 172]], srcOn, 3);
      // coil (iron core + copper turns)
      s += `<rect x="${cx - 18}" y="172" width="36" height="76" rx="4" fill="#3a352b" stroke="${on ? HI : C.edge}" stroke-width="2"/>`;
      for (let k = 0; k < 9; k++) s += `<line x1="${cx - 21}" y1="${178 + k * 8}" x2="${cx + 21}" y2="${182 + k * 8}" stroke="${on ? HI : C.copper}" stroke-width="3"/>`;
      if (on) s += `<ellipse cx="${cx}" cy="168" rx="34" ry="10" fill="none" stroke="${HI}" stroke-width="1.5" stroke-dasharray="3 4" opacity=".8"/>`;
      s += wireSVG([[cx, 248], [cx, gnd]], on, 3);
      s += `<text x="${cx + 28}" y="236" font-family='${F.ui}' font-size="12" fill="${C.mute}">coil ${N > 1 ? i + 1 : ''}</text>`;
      // arm: pivot on + rail, swings down onto contact when pulled
      const px = x0 + 14, py = 112, L = 112, a = ang[i] * Math.PI / 180, tx = px + L * Math.cos(a), ty = py + L * Math.sin(a);
      const isClosed = closed(i);
      s += wireSVG([[px, top], [px, py]], 1, 3);
      const cAng = (nc() ? -10 : 12) * Math.PI / 180, ctx = px + L * Math.cos(cAng), cty = py + L * Math.sin(cAng);
      s += `<line x1="${px}" y1="${py}" x2="${tx}" y2="${ty}" stroke="${isClosed ? HI : C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="5" fill="${C.ink}"/>`;
      s += `<rect x="${ctx - 3}" y="${cty + (nc() ? -12 : 2)}" width="18" height="8" rx="2" fill="${isClosed ? HI : C.edge}"/>`;
      s += `<text x="${px + 30}" y="${py - 22}" font-family='${F.ui}' font-size="12" fill="${C.mute}">${nc() ? 'arm rests ON the contact' : 'springy arm'}</text>`;
      srcX = ctx + 12; srcY = cty + (nc() ? -12 : 10); srcOn = isClosed ? 1 : 0;
    }
    // bulb
    const lit = srcOn;
    s += wireSVG([[srcX, srcY], [srcX, sigY + 10], [bulbX, sigY + 10], [bulbX, 178]], lit, 3);
    if (lit) s += `<circle cx="${bulbX}" cy="206" r="62" fill="url(#glow)"/>`;
    s += `<circle cx="${bulbX}" cy="206" r="26" fill="${lit ? C.hi2 : '#24211a'}" stroke="${lit ? HI : C.edge}" stroke-width="3"/><path d="M${bulbX - 10} 210l6 -10 4 10 4 -10 6 10" fill="none" stroke="${lit ? C.bg : C.edge}" stroke-width="2"/>`;
    s += wireSVG([[bulbX, 232], [bulbX, gnd]], lit, 3);
    s += `<text x="${bulbX}" y="${gnd - 12}" text-anchor="middle" font-family='${F.ui}' font-size="12.5" font-weight="700" fill="${C.ink}">lamp</text>`;
    svgSet(svg, s);
    const lampOn = !!lit;
    rd.innerHTML = mode === 'one' ? (pressed ? `Current flows through the coil, it becomes a magnet and pulls the arm down. The lamp's circuit is closed: <b>lamp ON</b>. Your finger never touched the lamp's circuit.` : `Nothing flows through the coil, so the spring holds the arm up. <b>Lamp OFF.</b> Press the switch.`)
      : mode === 'chain' ? (pressed ? `Relay 1 closes, which energises coil 2, which closes relay 2, which energises coil 3… <b>Each switch's output is the next one's input.</b> That chaining is the whole basis of computing.` : `Three relays wired output-to-input. Press the switch and watch the signal hop along the chain, one click at a time.`)
      : (pressed ? `Energising the coil pulls the arm <i>away</i> from its contact, so the <b>lamp goes OFF</b> when the input is ON. An upside-down switch: this is a NOT.` : `This relay's arm rests on the contact, so with no input the <b>lamp is ON</b>. Input 0 gives output 1.`);
    if (lampOn !== draw.prev) draw.prev = lampOn;
  }
  loop(svg, (t, dt) => { let moving = false; for (let i = 0; i < 3; i++) { const tg = en[i] ? 12 : -10; if (Math.abs(ang[i] - tg) > .2) { ang[i] += (tg - ang[i]) * Math.min(1, dt * 18); moving = true; } else ang[i] = tg; } if (moving || draw.dirty) { draw(); draw.dirty = false; } });
  btn.addEventListener('click', () => { pressed ^= 1; btn.textContent = pressed ? 'Release the switch' : 'Press the switch'; btn.classList.toggle('on', !!pressed); propagate(); draw.dirty = true; setTimeout(() => draw.dirty = true, 280); setTimeout(() => draw.dirty = true, 560); setTimeout(() => draw.dirty = true, 840); });
  segs('relay-mode', v => { mode = v; pressed = 0; en = [0, 0, 0]; ang = [-10, -10, -10]; btn.textContent = 'Press the switch'; btn.classList.remove('on'); timers.forEach(clearTimeout); draw(); });
  draw();
})();

/* ════ FIG 2: bits ════ */
(() => {
  const row = $('#bits'), rd = $('#bits-read'); if (!row) return; let v = 0, note = '';
  row.innerHTML = Array.from({ length: 8 }, (_, i) => `<button type="button" class="tog" data-i="${7 - i}" aria-label="bit worth ${1 << (7 - i)}"></button>`).join('');
  const bs_ = $$('button', row);
  function show() {
    bs_.forEach(b => { const i = +b.dataset.i, on = (v >> i) & 1; b.classList.toggle('on', !!on); b.innerHTML = `${on}<small>${1 << i}</small>`; });
    $('#b-dec').textContent = v; $('#b-hex').textContent = hex(v);
    const parts = []; for (let i = 7; i >= 0; i--) if ((v >> i) & 1) parts.push(1 << i);
    $('#b-sum').textContent = parts.length ? parts.join(' + ') + (parts.length > 1 ? ' = ' + v : '') : '0';
    $('#b-chr').textContent = v >= 33 && v <= 126 ? String.fromCharCode(v) : v === 32 ? '␣' : '–';
    rd.innerHTML = note || (v === 42 ? `<b>42</b> is 32 + 8 + 2, so it's <code>${bin(v)}</code>. As a letter it's "*". Same eight switches, different meaning, depending on who reads them.` : v === 255 ? `All eight on: <b>255</b>, the biggest number a byte can hold. Now press +1.` : v === 0 ? `All off is zero. Each switch is worth double the one to its right: <b>1, 2, 4 … 128</b>.` : `<code>${bin(v)}</code> = <b>${v}</b>. ${v >= 65 && v <= 90 ? `In the ASCII table, ${v} is the capital letter <b>${String.fromCharCode(v)}</b>.` : `Eight switches give 2⁸ = 256 possible patterns.`}`);
    note = '';
  }
  bs_.forEach(b => b.addEventListener('click', () => { v ^= 1 << +b.dataset.i; show(); }));
  $('#b-inc').addEventListener('click', () => { if (v === 255) note = `255 + 1 needs a ninth switch we don't have. The 1 falls off the left end and the byte <b>wraps round to 0</b>: overflow, like an odometer rolling over.`; v = (v + 1) & 255; show(); });
  $('#b-dbl').addEventListener('click', () => { const lost = v & 128; note = lost ? `Shifting left doubled the number but pushed the top bit off the end: ${v} × 2 = ${v * 2} doesn't fit, so we're left with <b>${(v * 2) & 255}</b>.` : `Every bit slid one place left, so the number <b>doubled</b> (${v} → ${v * 2}). Like adding a zero in decimal.`; v = (v * 2) & 255; show(); });
  $('#b-max').addEventListener('click', () => { v = 255; show(); });
  $('#b-clr').addEventListener('click', () => { v = 0; show(); });
  show();
})();

/* ════ FIG 3: encodings ════ */
(() => {
  const inp = $('#enc-in'), out = $('#enc-out'), rd = $('#enc-read'); if (!inp) return;
  const te = new TextEncoder();
  function text() {
    const chars = Array.from(inp.value); let total = 0;
    out.innerHTML = chars.map(ch => { const cp = ch.codePointAt(0), by = [...te.encode(ch)]; total += by.length; return `<div class="enc-ch"><b>${ch === ' ' ? '␣' : esc(ch)}</b><span>${cp} · U+${cp.toString(16).toUpperCase().padStart(4, '0')}</span>${by.map(x => `<i>${bin(x)}</i>`).join('')}</div>`; }).join('') || '<span class="lbl">Type something…</span>';
    const multi = chars.some(ch => te.encode(ch).length > 1);
    rd.innerHTML = `${chars.length} character${chars.length === 1 ? '' : 's'} stored as <b>${total} byte${total === 1 ? '' : 's'}</b> (${total * 8} switches). ${multi ? `Characters outside English take 2–4 bytes each in UTF-8; Devanagari letters take three.` : `Each English character fits in one byte, using the old ASCII numbers.`}`;
  }
  inp.addEventListener('input', text); text();
  const pix = $('#pix'), pb = $('#pixbytes');
  let rows = [0b00111100, 0b01000010, 0b10100101, 0b10000001, 0b10100101, 0b10011001, 0b01000010, 0b00111100];
  pix.innerHTML = Array.from({ length: 64 }, (_, i) => `<button type="button" data-i="${i}" aria-label="pixel ${i % 8 + 1}, row ${(i >> 3) + 1}"></button>`).join('');
  const cells = $$('button', pix);
  function pic() { cells.forEach((b, i) => b.classList.toggle('on', !!((rows[i >> 3] >> (7 - (i & 7))) & 1))); pb.innerHTML = rows.map((r, i) => `row ${i + 1}: <b>${bin(r)}</b> = ${String(r).padStart(3, ' ')} = ${hex(r)}`).join('<br>'); const ones = rows.reduce((a, r) => a + bin(r).split('1').length - 1, 0); rd.innerHTML = `This picture is just <b>8 bytes</b>: ${rows.map(r => hex(r)).join(' ')}. ${ones} pixels are on. A colour photo works the same way, with three bytes (red, green, blue) for every pixel instead of one bit.`; }
  cells.forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; rows[i >> 3] ^= 1 << (7 - (i & 7)); pic(); }));
  $('#pix-clr').addEventListener('click', () => { rows = rows.map(() => 0); pic(); });
  $('#pix-inv').addEventListener('click', () => { rows = rows.map(r => r ^ 255); pic(); });
  segs('enc-mode', v => { $('#enc-text').hidden = v !== 'text'; $('#enc-pic').hidden = v !== 'pic'; v === 'text' ? text() : pic(); });
})();

/* ════ FIG 4: MOSFET ════ */
(() => {
  const o = mk('moscv', { mh: 360 }), rg = $('#r-gate'), rd = $('#mos-read'); if (!rg) return;
  const VT = .7, r = seeded(7); const parts = Array.from({ length: 160 }, () => ({ u: r(), v: r(), s: .6 + r() * .8 }));
  let flow = 0;
  function frame(t, dt) {
    const { c, W, H, sm } = o, V = +rg.value; $('#o-gate').textContent = V.toFixed(2) + ' V';
    const on = V > VT, I = on ? Math.min(1, ((V - VT) / 2) ** 2 * 2.2) : 0; flow += I * dt * 0.35;
    c.clearRect(0, 0, W, H);
    const X0 = W * .06, X1 = W * .94, ox = W / 2, top = H * (sm ? .36 : .33), oxH = 9, sub = H * .9;
    const sx0 = X0, sx1 = X0 + (X1 - X0) * .3, dx0 = X0 + (X1 - X0) * .7, dx1 = X1, wellH = H * .2;
    // substrate
    c.fillStyle = '#2a2433'; c.fillRect(X0, top, X1 - X0, sub - top);
    c.fillStyle = 'rgba(169,139,255,.12)'; for (let i = 0; i < 70; i++) { const p = parts[i]; c.beginPath(); c.arc(X0 + p.u * (X1 - X0), top + 40 + p.v * (sub - top - 50), 2.2, 0, TAU); c.fill(); }
    // wells
    [[sx0, sx1, 'SOURCE'], [dx0, dx1, 'DRAIN']].forEach(([a, b, n]) => { c.fillStyle = '#183049'; rr(c, a, top, b - a, wellH, [0, 0, 18, 18]); c.fill(); c.font = fnt(700, sm ? 10 : 12, F.mono); c.fillStyle = 'rgba(127,178,255,.85)'; c.textAlign = 'center'; c.fillText('n-type', (a + b) / 2, top + wellH - 10); });
    c.font = fnt(700, sm ? 10 : 12, F.mono); c.fillStyle = 'rgba(169,139,255,.8)'; c.textAlign = 'center'; c.fillText('p-type silicon', ox, sub - 12);
    // oxide + gate
    const gx0 = sx1 - 10, gx1 = dx0 + 10;
    c.fillStyle = 'rgba(220,235,255,.5)'; c.fillRect(gx0, top - oxH, gx1 - gx0, oxH);
    c.fillStyle = V > 0 ? `rgb(${120 + V * 40},${100 + V * 25},60)` : '#6b6656'; rr(c, gx0, top - oxH - 34, gx1 - gx0, 34, 4); c.fill();
    c.fillStyle = C.bg; c.font = fnt(800, sm ? 12 : 14, F.ui); c.fillText('GATE', ox, top - oxH - 12);
    if (!sm) { c.fillStyle = C.mute; c.font = fnt(500, 11.5, F.mono); c.textAlign = 'center'; c.fillText('the gate sits on a layer of glass (oxide) only a few atoms thick', ox, sub - 34); }
    // + charges on the gate
    if (V > .05) { c.fillStyle = C.hi2; c.font = fnt(800, 13, F.mono); const k = Math.round(V * 4); for (let i = 0; i < k; i++) c.fillText('+', gx0 + (i + .5) * (gx1 - gx0) / k, top - oxH - 38); }
    // terminals
    const termY = top - oxH - 34 - (sm ? 34 : 44);
    [[(sx0 + sx1) / 2 - 20, 'S · 0 V'], [(dx0 + dx1) / 2 + 20, 'D · +V'], [ox, `G · ${V.toFixed(1)} V`]].forEach(([x, t2], i) => { c.strokeStyle = i === 2 ? C.copper : C.edge; c.lineWidth = 3; c.beginPath(); c.moveTo(x, i === 2 ? top - oxH - 34 : top); c.lineTo(x, termY + 8); c.stroke(); label(c, t2, x, termY, i === 2 ? C.hi2 : C.ink, 'center'); });
    // channel electrons
    const chY = top + 4, dens = clamp((V - .25) / (VT + .4 - .25), 0, 1);
    if (dens > 0) { c.fillStyle = `rgba(255,176,0,${on ? .22 : .08})`; c.fillRect(sx1 - 6, top, dx0 - sx1 + 12, 8 + dens * 6); }
    // electrons in wells
    parts.forEach((p, i) => {
      if (i < 70) return; const inS = i < 115; const a = inS ? sx0 : dx0, b = inS ? sx1 : dx1;
      c.fillStyle = C.hi; c.beginPath(); c.arc(a + 10 + p.u * (b - a - 20), top + 8 + p.v * (wellH - 26), 2.6, 0, TAU); c.fill();
    });
    // electrons gathering/moving in channel
    const nCh = Math.round(dens * 26);
    for (let i = 0; i < nCh; i++) { const p = parts[i]; let u = on ? ((p.u + flow * p.s) % 1) : p.u; const x = sx1 - 4 + u * (dx0 - sx1 + 8), y = chY + p.v * (4 + dens * 6); c.fillStyle = C.hi; c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); }
    // current meter
    const mx = ox, my = top + wellH + (sm ? 40 : 54);
    label(c, on ? `current flowing · ${Math.round(I * 100)}%` : 'no current', mx, my, on ? C.hi2 : C.mute, 'center', on ? 'rgba(255,176,0,.18)' : 'rgba(255,255,255,.06)', sm ? 12 : 13);
    if (!sm) { c.textAlign = 'left'; c.fillStyle = C.mute; c.font = fnt(500, 12, F.mono); c.fillText('electrons →', sx1 + 8, top + 34); }
    rd.innerHTML = V < .25 ? `Gate at ${V.toFixed(2)} V. The p-type silicon between source and drain has no free electrons to carry current: the switch is <b>OFF (0)</b>.` : !on ? `Electrons are being drawn towards the gate, but there aren't yet enough to join source and drain. Still <b>OFF</b>, until the threshold of about ${VT} V.` : `Above the threshold a thin channel of electrons connects source to drain and current flows. The switch is <b>ON (1)</b>. Lower the voltage and the channel vanishes.`;
  }
  o.draw = () => frame(0, 0);
  loop(o.cv, frame); rg.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 5: gate playground ════ */
(() => {
  const svg = $('#gatesvg'), tt = $('#gate-tt'), rd = $('#gate-read'), ba = $('#g-a'), bb = $('#g-b'); if (!svg) return;
  let g = 'AND', A = 0, B = 0;
  const DESC = { AND: 'Both switches in a row (series): current needs A <b>and</b> B closed.', OR: 'Switches side by side (parallel): either path will do, A <b>or</b> B.', NOT: 'A "normally closed" switch: pressing it breaks the circuit. Input 1 gives output 0.', NAND: 'Two normally closed switches in parallel: the lamp goes off only if <b>both</b> are pressed.', NOR: 'Two normally closed switches in series: any press breaks the circuit.', XOR: 'This is the two-way switch on a staircase light: flipping <b>either</b> switch changes the lamp.' };
  function sw(x1, y, x2, closed, ncLbl, on) { const st = on ? HI : C.ink; return `<circle cx="${x1}" cy="${y}" r="4" fill="${C.ink}"/><circle cx="${x2}" cy="${y}" r="4" fill="${C.ink}"/><line x1="${x1}" y1="${y}" x2="${closed ? x2 : x2 - 6}" y2="${closed ? y : y - 20}" stroke="${closed ? st : C.ink}" stroke-width="4" stroke-linecap="round"/>${ncLbl ? `<text x="${(x1 + x2) / 2}" y="${y + 20}" text-anchor="middle" font-family='${F.mono}' font-size="10" fill="${C.mute}">${ncLbl}</text>` : ''}`; }
  function draw() {
    const one = g === 'NOT', out = one ? LOGIC.NOT(A) : LOGIC[g](A, B);
    let s = '';
    // left: symbol
    const gx = 120, gy = 106, gw = 110, gh = 80, geo = gateGeom(g, gx, gy, gw, gh);
    if (one) s += wireSVG([[40, geo.i1[1]], geo.i1], A); else { s += wireSVG([[40, geo.ia[1]], geo.ia], A) + wireSVG([[40, geo.ib[1]], geo.ib], B); }
    s += wireSVG([[geo.ox, geo.oy], [272, geo.oy]], out) + gateSVG(g, gx, gy, gw, gh, out, g);
    s += `<text x="26" y="${(one ? geo.i1[1] : geo.ia[1]) + 5}" text-anchor="end" font-family='${F.mono}' font-size="14" font-weight="700" fill="${C.ink}">A</text>${one ? '' : `<text x="26" y="${geo.ib[1] + 5}" text-anchor="end" font-family='${F.mono}' font-size="14" font-weight="700" fill="${C.ink}">B</text>`}`;
    s += lamp(294, geo.oy, out, 'out');
    s += `<line x1="330" y1="20" x2="330" y2="280" stroke="${C.dim}" stroke-dasharray="4 6"/>`;
    // right: switches + lamp loop
    const L = 362, R = 610, T = 70, Bt = 250, ly = 160;
    const live = out ? 1 : 0;
    let w = '';
    if (g === 'AND' || g === 'NOR') { const nc = g === 'NOR'; w += wireSVG([[L, T], [400, T]], live, 3) + sw(400, T, 450, nc ? !A : !!A, nc ? 'A (NC)' : 'A', live) + wireSVG([[450, T], [490, T]], live, 3) + sw(490, T, 540, nc ? !B : !!B, nc ? 'B (NC)' : 'B', live) + wireSVG([[540, T], [R, T], [R, ly - 22]], live, 3); }
    else if (g === 'OR' || g === 'NAND') { const nc = g === 'NAND', ca = nc ? !A : !!A, cb = nc ? !B : !!B; w += wireSVG([[L, T], [430, T]], live, 3) + wireSVG([[430, T], [430, T + 64], [450, T + 64]], live && cb, 3) + sw(450, T, 500, ca, nc ? 'A (NC)' : 'A', ca && live) + sw(450, T + 64, 500, cb, nc ? 'B (NC)' : 'B', cb && live) + wireSVG([[500, T], [540, T]], ca && live, 3) + wireSVG([[500, T + 64], [540, T + 64], [540, T]], cb && live, 3) + wireSVG([[540, T], [R, T], [R, ly - 22]], live, 3); }
    else if (g === 'NOT') { w += wireSVG([[L, T], [450, T]], live, 3) + sw(450, T, 510, !A, 'A (NC)', live) + wireSVG([[510, T], [R, T], [R, ly - 22]], live, 3); }
    else { // XOR staircase
      const aU = !A, bU = !!B; const yU = T, yD = T + 64;
      w += wireSVG([[L, T + 32], [420, T + 32]], live, 3) + `<circle cx="420" cy="${T + 32}" r="4" fill="${C.ink}"/><circle cx="462" cy="${yU}" r="4" fill="${C.ink}"/><circle cx="462" cy="${yD}" r="4" fill="${C.ink}"/><line x1="420" y1="${T + 32}" x2="458" y2="${aU ? yU + 2 : yD - 2}" stroke="${live ? HI : C.ink}" stroke-width="4" stroke-linecap="round"/>`;
      w += wireSVG([[462, yU], [530, yU]], live && aU, 3) + wireSVG([[462, yD], [530, yD]], live && !aU, 3);
      w += `<circle cx="530" cy="${yU}" r="4" fill="${C.ink}"/><circle cx="530" cy="${yD}" r="4" fill="${C.ink}"/><circle cx="572" cy="${T + 32}" r="4" fill="${C.ink}"/><line x1="572" y1="${T + 32}" x2="534" y2="${bU ? yU + 2 : yD - 2}" stroke="${live ? HI : C.ink}" stroke-width="4" stroke-linecap="round"/>`;
      w += wireSVG([[572, T + 32], [R, T + 32], [R, ly - 22]], live, 3) + `<text x="441" y="${T + 92}" text-anchor="middle" font-family='${F.mono}' font-size="10" fill="${C.mute}">A</text><text x="551" y="${T + 92}" text-anchor="middle" font-family='${F.mono}' font-size="10" fill="${C.mute}">B</text>`;
    }
    w += wireSVG([[R, ly + 22], [R, Bt], [L, Bt], [L, 196]], live, 3) + wireSVG([[L, 162], [L, T]], live, 3);
    w += `<line x1="${L - 14}" y1="166" x2="${L + 14}" y2="166" stroke="${C.ink}" stroke-width="3"/><line x1="${L - 8}" y1="176" x2="${L + 8}" y2="176" stroke="${C.ink}" stroke-width="5"/><line x1="${L - 14}" y1="186" x2="${L + 14}" y2="186" stroke="${C.ink}" stroke-width="3"/><line x1="${L - 8}" y1="196" x2="${L + 8}" y2="196" stroke="${C.ink}" stroke-width="5"/>`;
    w += lamp(R, ly, out, '');
    w += `<text x="${(L + R) / 2}" y="285" text-anchor="middle" font-family='${F.ui}' font-size="12.5" fill="${C.mute}">the same rule, built from switches</text>`;
    svgSet(svg, s + w);
    const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    tt.innerHTML = `<tr><th>A</th>${one ? '' : '<th>B</th>'}<th>${g}</th></tr>` + rows.map(r2 => { const o2 = one ? LOGIC.NOT(r2[0]) : LOGIC[g](r2[0], r2[1]); const hit = r2[0] === A && (one || r2[1] === B); return `<tr class="${hit ? 'hit' : ''}">${r2.map(x => `<td class="${x ? 'one' : ''}">${x}</td>`).join('')}<td class="${o2 ? 'one' : ''}">${o2}</td></tr>`; }).join('');
    bb.style.visibility = one ? 'hidden' : 'visible';
    rd.innerHTML = `${g}: ${one ? `A = ${A}` : `A = ${A}, B = ${B}`} → <b>${out}</b>. ${DESC[g]}`;
  }
  ba.addEventListener('click', () => { A ^= 1; togBtn(ba, A, 'A'); draw(); }); bb.addEventListener('click', () => { B ^= 1; togBtn(bb, B, 'B'); draw(); });
  segs('gate-pick', v => { g = v; draw(); });
  togBtn(ba, 0, 'A'); togBtn(bb, 0, 'B'); draw();
})();

/* ════ FIG 6: everything from NAND ════ */
(() => {
  const svg = $('#nandsvg'), rd = $('#nand-read'), ba = $('#n-a'), bb = $('#n-b'); if (!svg) return;
  let pick = 'NOT', A = 0, B = 0;
  const N = 'NAND';
  const CIRC = {
    NOT: { ins: { A: [90, 165] }, gates: [{ id: 'g1', type: N, x: 380, y: 134, src: ['A', 'A'], mx: [330, 330], txt: 'NAND' }], outs: [{ name: 'NOT A', src: 'g1', x: 740, y: 165 }], f: (a) => a ^ 1, say: 'Both NAND inputs are joined, so it sees "A and A". If A is 1, both are 1 and NAND outputs 0. A NOT gate from one NAND.' },
    AND: { ins: { A: [90, 120], B: [90, 210] }, gates: [{ id: 'g1', type: N, x: 300, y: 134, src: ['A', 'B'], txt: 'NAND' }, { id: 'g2', type: N, x: 540, y: 134, src: ['g1', 'g1'], mx: [500, 500], txt: 'NAND' }], outs: [{ name: 'A AND B', src: 'g2', x: 820, y: 165 }], f: (a, b) => a & b, say: 'The first NAND gives "not (A and B)". The second, wired as a NOT, flips it back: A AND B.' },
    OR: { ins: { A: [90, 100], B: [90, 230] }, gates: [{ id: 'g1', type: N, x: 260, y: 69, src: ['A', 'A'], mx: [220, 220], txt: 'NAND' }, { id: 'g2', type: N, x: 260, y: 199, src: ['B', 'B'], mx: [220, 220], txt: 'NAND' }, { id: 'g3', type: N, x: 540, y: 134, src: ['g1', 'g2'], mx: [480, 480], txt: 'NAND' }], outs: [{ name: 'A OR B', src: 'g3', x: 820, y: 165 }], f: (a, b) => a | b, say: 'Flip each input, then NAND them. "Not (not A and not B)" is the same as A OR B: that\'s De Morgan\'s law, in wires.' },
    XOR: { ins: { A: [70, 112], B: [70, 228] }, gates: [{ id: 'g1', type: N, x: 270, y: 139, src: ['A', 'B'], mx: [240, 220], txt: 'NAND' }, { id: 'g2', type: N, x: 500, y: 73, src: ['A', 'g1'], mx: [470, 440], txt: 'NAND' }, { id: 'g3', type: N, x: 500, y: 205, src: ['g1', 'B'], mx: [440, 460], txt: 'NAND' }, { id: 'g4', type: N, x: 700, y: 139, src: ['g2', 'g3'], mx: [660, 660], txt: 'NAND' }], outs: [{ name: 'A XOR B', src: 'g4', x: 900, y: 170 }], f: (a, b) => a ^ b, say: 'Four NANDs in a diamond. The middle NAND\'s output is shared by both arms; the last NAND combines them. Output is 1 only when A and B differ.' }
  };
  function draw() { const cir = CIRC[pick]; const v = drawCirc(svg, cir, { A, B }); svg.insertAdjacentHTML('afterbegin', GLOW); const out = v[cir.outs[0].src]; bb.style.visibility = pick === 'NOT' ? 'hidden' : 'visible'; rd.innerHTML = `${cir.outs[0].name}${pick === 'NOT' ? ` with A = ${A}` : ` with A = ${A}, B = ${B}`} → <b>${out}</b>. ${cir.say} <b>${cir.gates.length} NAND gate${cir.gates.length > 1 ? 's' : ''}</b>, ${cir.gates.length * 4} transistors.`; }
  ba.addEventListener('click', () => { A ^= 1; togBtn(ba, A, 'A'); draw(); }); bb.addEventListener('click', () => { B ^= 1; togBtn(bb, B, 'B'); draw(); });
  segs('nand-pick', v => { pick = v; draw(); });
  togBtn(ba, 0, 'A'); togBtn(bb, 0, 'B'); draw();
})();

/* ════ FIG 7: full adder ════ */
(() => {
  const svg = $('#fasvg'), rd = $('#fa-read'), ba = $('#fa-a'), bb = $('#fa-b'), bc = $('#fa-c'); if (!svg) return;
  let A = 0, B = 0, Ci = 0;
  const cir = { ins: { A: [70, 70], B: [70, 130], Cin: [70, 250] },
    gates: [
      { id: 'x1', type: 'XOR', x: 230, y: 69, src: ['A', 'B'], mx: [180, 196], txt: 'XOR' },
      { id: 'x2', type: 'XOR', x: 520, y: 69, src: ['x1', 'Cin'], mx: [430, 470], txt: 'XOR' },
      { id: 'a1', type: 'AND', x: 380, y: 248, src: ['A', 'B'], mx: [150, 165], txt: 'AND' },
      { id: 'a2', type: 'AND', x: 520, y: 170, src: ['x1', 'Cin'], mx: [430, 470], txt: 'AND' },
      { id: 'o1', type: 'OR', x: 700, y: 218, src: ['a2', 'a1'], mx: [660, 660], txt: 'OR' }
    ],
    outs: [{ name: 'Sum', src: 'x2', x: 880, y: 100 }, { name: 'Carry out', src: 'o1', x: 880, y: 249 }] };
  function draw() { const v = drawCirc(svg, cir, { A, B, Cin: Ci }); svg.insertAdjacentHTML('afterbegin', GLOW); const s = v.x2, co = v.o1, tot = A + B + Ci; rd.innerHTML = `${A} + ${B} + ${Ci} = <b>${tot}</b>, which in binary is <b>${co}${s}</b>: Sum = ${s}, Carry out = ${co}. ${tot === 3 ? 'All three on: 1 + 1 + 1 = 3 = binary 11.' : tot === 2 ? 'Two ones make binary 10: write 0, carry 1.' : ''}`; }
  ba.addEventListener('click', () => { A ^= 1; togBtn(ba, A, 'A'); draw(); }); bb.addEventListener('click', () => { B ^= 1; togBtn(bb, B, 'B'); draw(); }); bc.addEventListener('click', () => { Ci ^= 1; togBtn(bc, Ci, 'Carry in'); draw(); });
  togBtn(ba, 0, 'A'); togBtn(bb, 0, 'B'); togBtn(bc, 0, 'Carry in'); draw();
})();

/* ════ FIG 8: ripple-carry adder ════ */
(() => {
  const o = mk('rpcv', { mh: 400 }), rd = $('#rp-read'); if (!$('#rp-go')) return;
  let A = 7, B = 1, stage = 4, hits = [];
  function calc() { const out = []; let c = 0; for (let i = 0; i < 4; i++) { const a = (A >> i) & 1, b = (B >> i) & 1, s = a ^ b ^ c, co = (a & b) | (a & c) | (b & c); out.push({ a, b, ci: c, s, co }); c = co; } return out; }
  o.draw = () => {
    const { c, W, H, sm } = o, st = calc(); hits = []; c.clearRect(0, 0, W, H);
    const pad = sm ? 14 : 40, bw = (W - pad * 2 - (sm ? 40 : 90)) / 4, gap = sm ? 10 : 22, x0 = pad + (sm ? 40 : 90);
    const yA = sm ? 40 : 46, yB = yA + (sm ? 46 : 50), yBox = yB + (sm ? 46 : 56), bh = sm ? 74 : 82, yS = yBox + bh + (sm ? 54 : 60);
    c.font = fnt(700, sm ? 11 : 13, F.mono); c.fillStyle = C.mute; c.textAlign = 'left';
    c.fillText('A', pad, yA + 5); c.fillText('B', pad, yB + 5); c.fillText('SUM', pad, yS + 5);
    for (let i = 0; i < 4; i++) {
      const col = 3 - i, x = x0 + col * bw + gap / 2, w = bw - gap, cx = x + w / 2, s = st[i], done = i < stage;
      { const jx = cx - (sm ? 24 : 30); c.strokeStyle = sig(s.a); c.lineWidth = 3; c.beginPath(); c.moveTo(cx, yA); c.lineTo(cx, yA + (sm ? 22 : 26)); c.lineTo(jx, yA + (sm ? 22 : 26)); c.lineTo(jx, yBox); c.stroke(); c.strokeStyle = sig(s.b); c.beginPath(); c.moveTo(cx, yB); c.lineTo(cx, yBox); c.stroke(); }
      // bit discs for A and B
      [[yA, s.a, 'A', i], [yB, s.b, 'B', i]].forEach(([y, v, k]) => { const r = sm ? 15 : 18; c.fillStyle = v ? HI : '#24211a'; c.strokeStyle = v ? HI : C.edge; c.lineWidth = 2; c.beginPath(); c.arc(cx, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = v ? C.bg : C.ink; c.font = fnt(700, sm ? 13 : 15, F.mono); c.textAlign = 'center'; c.fillText(v, cx, y + 5); hits.push({ x: cx, y, r: r + 6, k, i }); });
      // box
      c.fillStyle = done ? 'rgba(255,176,0,.12)' : i === stage ? 'rgba(61,139,255,.14)' : '#1c1a14'; c.strokeStyle = done ? HI : i === stage ? C.blue : C.edge; c.lineWidth = 2; rr(c, x, yBox, w, bh, 8); c.fill(); c.stroke();
      c.fillStyle = C.ink; c.font = fnt(800, sm ? 11 : 14, F.ui); c.textAlign = 'center'; c.fillText(sm ? 'adder' : 'full adder', cx, yBox + 24);
      c.font = fnt(500, sm ? 10 : 12, F.mono); c.fillStyle = C.mute; c.fillText(sm ? `×${1 << i}` : `bit ${i} · worth ${1 << i}`, cx, yBox + (sm ? 42 : 46));
      if (done) { c.fillStyle = C.hi2; c.fillText(sm ? `→ ${s.co}${s.s}` : `${s.a}+${s.b}+${s.ci} = ${s.co}${s.s}`, cx, yBox + (sm ? 60 : 68)); }
      // sum out
      const sv = done ? s.s : null; c.strokeStyle = sv ? HI : LO; c.beginPath(); c.moveTo(cx, yBox + bh); c.lineTo(cx, yS - 18); c.stroke();
      c.fillStyle = sv ? HI : '#24211a'; c.strokeStyle = sv == null ? C.dim : sv ? HI : C.edge; c.beginPath(); c.arc(cx, yS, sm ? 15 : 18, 0, TAU); c.fill(); c.stroke(); c.fillStyle = sv ? C.bg : C.ink; c.font = fnt(700, sm ? 13 : 15, F.mono); c.fillText(sv == null ? '?' : sv, cx, yS + 5);
      // carry arrow to the left
      const cyy = yBox + bh / 2 + (sm ? 14 : 18), carryKnown = done, cv = carryKnown ? s.co : 0; const xl = x - gap, xr = x;
      c.strokeStyle = cv ? HI : LO; c.lineWidth = 3; c.beginPath(); c.moveTo(xr, cyy); c.lineTo(xl + 2, cyy); c.stroke(); c.fillStyle = cv ? HI : LO; c.beginPath(); c.moveTo(xl - 2, cyy); c.lineTo(xl + 7, cyy - 5); c.lineTo(xl + 7, cyy + 5); c.fill();
      if (col === 0) { c.fillStyle = cv ? C.hi2 : C.mute; c.font = fnt(700, sm ? 10 : 12, F.mono); c.textAlign = 'right'; c.fillText(sm ? `C=${carryKnown ? cv : '?'}` : `carry out ${carryKnown ? cv : '?'}`, xl - 6, cyy + 4); }
    }
    const sum = st.reduce((a, s, i) => a + (s.s << i), 0), co = st[3].co;
    if (!sm) { c.textAlign = 'right'; c.font = fnt(700, 18, F.mono); c.fillStyle = C.ink; c.fillText(`${A} + ${B}`, W - pad, yA + 6); } if (stage >= 4 && !sm) { c.fillStyle = co ? C.red : C.hi2; c.fillText(co ? `= ${sum} (+16 lost!)` : `= ${sum}`, W - pad, yS + 6); }
    const ripples = st.filter(s => s.co).length;
    rd.innerHTML = stage < 4 ? `Adder ${stage} is working… it can't finish until the carry from the adder on its right arrives.` : co ? `${A} + ${B} = ${A + B}, but that needs five bits. Four adders give <b>${sum}</b> and a carry out of 1 with nowhere to go: <b>overflow</b>. (Chhotu's real adder has eight bits, so it overflows past 255.)` : `${A} + ${B} = <b>${sum}</b>, binary ${bin(sum, 4)}. ${ripples ? `The carry rippled through <b>${ripples}</b> adder${ripples > 1 ? 's' : ''}, each waiting for the one before.` : 'No carries this time, so every adder could finish at once.'} Click the A and B bits to change the numbers.`;
  };
  o.cv.addEventListener('click', e => { const [x, y] = o.pt(e); const h = hits.find(h2 => Math.hypot(h2.x - x, h2.y - y) < h2.r); if (!h) return; if (h.k === 'A') A ^= 1 << h.i; else B ^= 1 << h.i; stage = 4; o.draw(); });
  o.cv.style.cursor = 'pointer';
  function go() { stage = 0; o.draw(); let k = 0; const step = () => { k++; stage = k; o.draw(); if (k < 4) setTimeout(step, RM ? 0 : 650); }; setTimeout(step, RM ? 0 : 650); }
  $('#rp-go').addEventListener('click', go);
  $('#rp-rand').addEventListener('click', () => { A = 1 + Math.floor(Math.random() * 15); B = 1 + Math.floor(Math.random() * 15); go(); });
  o.draw(); once(o.cv, go);
})();

/* ════ FIG 9: two's complement wheel ════ */
(() => {
  const o = mk('twcv', { mh: 560, min: 400 }), rg = $('#r-tw'), rd = $('#tw-read'); if (!rg) return;
  let sel = 5, negSteps = null, hits = [], lastEdge = '';
  const sgn = v => v >= 8 ? v - 16 : v;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); hits = [];
    const cx = sm ? W / 2 : W * .3, cy = sm ? Math.min(W / 2, 230) + 6 : H / 2, R = sm ? Math.min(W / 2 - 48, 170) : Math.min(H / 2 - 58, 170);
    c.strokeStyle = C.dim; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    // edges
    const angOf = i => -Math.PI / 2 + i / 16 * TAU;
    const edge = (i, col, txt) => { const a = (angOf(i) + angOf(i - 1)) / 2 + (i === 0 ? Math.PI : 0); const a2 = i === 0 ? -Math.PI / 2 - TAU / 32 : a; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(cx + Math.cos(a2) * (R - 34), cy + Math.sin(a2) * (R - 34)); c.lineTo(cx + Math.cos(a2) * (R + 30), cy + Math.sin(a2) * (R + 30)); c.stroke(); c.setLineDash([]); return a2; };
    edge(0, C.blue); edge(8, C.red);
    for (let i = 0; i < 16; i++) {
      const a = angOf(i), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === sel, r = sm ? 19 : 22;
      c.fillStyle = on ? HI : i >= 8 ? '#2a1d1b' : '#1f1d17'; c.strokeStyle = on ? HI : i >= 8 ? '#6a3a33' : C.edge; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = on ? C.bg : C.ink; c.font = fnt(700, sm ? 9.5 : 11, F.mono); c.textAlign = 'center'; c.fillText(bin(i, 4), x, y + 4);
      const ix = cx + Math.cos(a) * (R - (sm ? 40 : 46)), iy = cy + Math.sin(a) * (R - (sm ? 40 : 46));
      c.font = fnt(600, sm ? 10 : 12, F.mono); c.fillStyle = on ? C.hi2 : C.mute; c.fillText(i, ix, iy + 4);
      const ox = cx + Math.cos(a) * (R + (sm ? 38 : 44)), oy = cy + Math.sin(a) * (R + (sm ? 38 : 44));
      c.font = fnt(700, sm ? 11 : 13, F.mono); c.fillStyle = on ? C.hi2 : sgn(i) < 0 ? '#ff8a7f' : C.ink; c.fillText(sgn(i) > 0 ? '+' + sgn(i) : sgn(i), ox, oy + 4);
      hits.push({ x, y, r: r + 4, i });
    }
    c.font = fnt(600, sm ? 10 : 11.5, F.ui); c.fillStyle = C.mute; c.textAlign = 'center'; c.fillText('inside: unsigned', cx, cy - 8); c.fillText('outside: signed', cx, cy + 10);
    // info panel
    const px = sm ? 16 : W * .6, py = sm ? cy + R + 70 : 60;
    c.textAlign = 'left'; c.fillStyle = C.mute; c.font = fnt(700, 12, F.mono); c.fillText('PATTERN', px, py);
    c.fillStyle = C.hi; c.font = fnt(700, sm ? 30 : 40, F.mono); c.fillText(bin(sel, 4), px, py + (sm ? 36 : 46));
    c.fillStyle = C.ink; c.font = fnt(600, sm ? 14 : 16, F.ui); c.fillText(`unsigned: ${sel}`, px, py + (sm ? 64 : 82)); c.fillText(`signed: ${sgn(sel)}`, px, py + (sm ? 86 : 108));
    if (negSteps) { c.fillStyle = C.mute; c.font = fnt(700, 12, F.mono); c.fillText('NEGATE', px, py + (sm ? 116 : 148)); c.font = fnt(600, sm ? 13 : 15, F.mono); negSteps.forEach((t, k) => { c.fillStyle = k === negSteps.length - 1 ? C.hi2 : C.ink; c.fillText(t, px, py + (sm ? 138 : 174) + k * (sm ? 20 : 24)); }); }
    else if (!sm) { c.fillStyle = C.mute; c.font = fnt(500, 13, F.ui); ['Blue line: unsigned wraps (15 → 0).', 'Red line: signed overflow (+7 → −8).', 'Leftmost bit 1 = negative.'].forEach((t, k) => c.fillText(t, px, py + 160 + k * 22)); }
    $('#o-tw').textContent = bin(sel, 4);
  };
  function say(extra) { rd.innerHTML = extra || `<code>${bin(sel, 4)}</code> is <b>${sel}</b> if you read it unsigned, or <b>${sgn(sel)}</b> in two's complement. ${sel >= 8 ? 'Its leftmost bit is 1, so as a signed number it is negative.' : 'Its leftmost bit is 0, so it is the same either way.'}`; }
  o.cv.addEventListener('click', e => { const [x, y] = o.pt(e); const h = hits.find(h2 => Math.hypot(h2.x - x, h2.y - y) < h2.r); if (!h) return; sel = h.i; rg.value = sel; negSteps = null; o.draw(); say(); });
  o.cv.style.cursor = 'pointer';
  rg.addEventListener('input', () => { sel = +rg.value; negSteps = null; o.draw(); say(); });
  $('#tw-inc').addEventListener('click', () => { const old = sel; sel = (sel + 1) & 15; rg.value = sel; negSteps = null; o.draw(); say(old === 15 ? `15 + 1 rolled over to <b>0000</b>: the unsigned number wrapped, with a carry out. But in signed terms that's −1 + 1 = <b>0</b>, which is exactly right. That's the beauty of two's complement.` : old === 7 ? `+7 + 1 = <b>−8</b>?! The pattern 0111 became 1000. Unsigned that's a fine 8, but as a signed number it's overflow: <b>the biggest positive number wrapped to the most negative.</b> This is what broke Ariane 5.` : undefined); });
  $('#tw-neg').addEventListener('click', () => { const f = (~sel) & 15, n2 = (f + 1) & 15; negSteps = [`${bin(sel, 4)}  (${sgn(sel)})`, `${bin(f, 4)}  flip every bit`, `${bin(n2, 4)}  add 1 → ${sgn(n2)}`]; const was = sel; sel = n2; rg.value = sel; o.draw(); say(was === 8 ? `Negating −8 gives −8 again: +8 doesn't exist in 4 signed bits. Every two's-complement size has one lonely number like this.` : `Flip every bit, add 1: ${sgn(was)} became <b>${sgn(n2)}</b>. So the computer can subtract using only NOT gates and its adder: A − B = A + (flipped B) + 1.`); });
  o.draw(); say();
})();

/* ════ FIG 10: ALU ════ */
(() => {
  const o = mk('alucv', { mh: 460, min: 420 }), ra = $('#alu-a'), rb = $('#alu-b'), rd = $('#alu-read'); if (!ra) return;
  let op = 'ADD';
  const OPS = ['ADD', 'SUB', 'AND', 'OR', 'XOR'];
  function res(k, a, b) { if (k === 'ADD') { const r = a + b; return { r: r & 255, c: r > 255 ? 1 : 0 }; } if (k === 'SUB') { const r = a + ((~b) & 255) + 1; return { r: r & 255, c: r > 255 ? 1 : 0 }; } if (k === 'AND') return { r: a & b, c: 0 }; if (k === 'OR') return { r: a | b, c: 0 }; return { r: a ^ b, c: 0 }; }
  function bits(c, v, x, y, cell, col) { for (let i = 0; i < 8; i++) { const on = (v >> (7 - i)) & 1; c.fillStyle = on ? col : '#24211a'; rr(c, x + i * cell, y, cell - 3, cell - 3, 3); c.fill(); } }
  o.draw = () => {
    const { c, W, H, sm } = o, a = +ra.value, b = +rb.value; $('#o-alu-a').textContent = a; $('#o-alu-b').textContent = b; c.clearRect(0, 0, W, H);
    const cell = sm ? 11 : 14, pad = sm ? 10 : 24;
    // inputs
    c.font = fnt(700, 12, F.mono); c.textAlign = 'left';
    const inY = sm ? 22 : 26;
    [[a, 'A', pad], [b, 'B', sm ? W / 2 + 4 : W * .3]].forEach(([v, n, x]) => { c.fillStyle = C.mute; c.fillText(`${n} = ${v}`, x, inY); bits(c, v, x, inY + 8, cell, C.hi); });
    // op boxes
    const by = sm ? 74 : 92, bw = (W - pad * 2 - 4 * (sm ? 6 : 14)) / 5, bh = sm ? 92 : 100;
    const muxY = by + bh + (sm ? 40 : 46), muxW = sm ? W * .7 : W * .5, muxX = (W - muxW) / 2, muxH = sm ? 34 : 40;
    OPS.forEach((k, i) => {
      const x = pad + i * (bw + (sm ? 6 : 14)), r2 = res(k, a, b), on = k === op;
      c.strokeStyle = C.dim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + bw / 2, by - 8); c.lineTo(x + bw / 2, by); c.stroke();
      c.fillStyle = on ? 'rgba(255,176,0,.14)' : '#1c1a14'; c.strokeStyle = on ? HI : C.edge; c.lineWidth = on ? 2.5 : 1.5; rr(c, x, by, bw, bh, 8); c.fill(); c.stroke();
      c.fillStyle = on ? C.hi2 : C.ink; c.font = fnt(800, sm ? 12 : 15, F.ui); c.textAlign = 'center'; c.fillText(k === 'ADD' ? 'Adder' : k === 'SUB' ? (sm ? 'Sub' : 'Subtract') : k + (sm ? '' : ' gates'), x + bw / 2, by + (sm ? 18 : 24));
      c.font = fnt(700, sm ? 15 : 20, F.mono); c.fillStyle = on ? C.hi : C.mute; c.fillText(r2.r, x + bw / 2, by + (sm ? 44 : 54));
      c.font = fnt(500, sm ? 8.5 : 11, F.mono); c.fillStyle = C.mute; c.fillText(sm ? hex(r2.r) : bin(r2.r), x + bw / 2, by + (sm ? 62 : 76));
      if (r2.c && !sm) { c.fillStyle = on ? C.red : 'rgba(255,74,61,.5)'; c.fillText('carry 1', x + bw / 2, by + 92); }
      c.strokeStyle = on ? HI : LO; c.lineWidth = on ? 4 : 2; c.beginPath(); c.moveTo(x + bw / 2, by + bh); c.lineTo(x + bw / 2, by + bh + 14); c.lineTo(clamp(x + bw / 2, muxX + 20, muxX + muxW - 20), muxY); c.stroke();
    });
    // mux
    c.fillStyle = '#1f1d17'; c.strokeStyle = C.blue; c.lineWidth = 2; c.beginPath(); c.moveTo(muxX, muxY); c.lineTo(muxX + muxW, muxY); c.lineTo(muxX + muxW - 26, muxY + muxH); c.lineTo(muxX + 26, muxY + muxH); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7fb2ff'; c.font = fnt(700, sm ? 11 : 13, F.mono); c.textAlign = 'center'; c.fillText(`selector · op code ${op} = ${bin(OPS.indexOf(op) + 1, 3)}`, W / 2, muxY + muxH / 2 + 5);
    // output
    const R = res(op, a, b), oy = muxY + muxH + (sm ? 26 : 30);
    c.strokeStyle = HI; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2, muxY + muxH); c.lineTo(W / 2, oy); c.stroke();
    const ox = W / 2 - cell * 4; bits(c, R.r, ox, oy, cell + 2, C.hi);
    c.fillStyle = C.hi2; c.font = fnt(700, sm ? 18 : 22, F.mono); c.textAlign = 'left'; c.fillText(`= ${R.r}`, ox + (cell + 2) * 8 + 12, oy + cell);
    // flags
    const Z = R.r === 0 ? 1 : 0, N = R.r >> 7 & 1, fy = oy + (sm ? 46 : 50);
    [['Z', Z, 'zero'], ['C', R.c, 'carry'], ['N', N, 'negative']].forEach(([f, v, n], i) => { const x = W / 2 - (sm ? 130 : 170) + i * (sm ? 92 : 120); c.fillStyle = v ? C.red : '#2a1d1b'; c.beginPath(); c.arc(x, fy, sm ? 8 : 10, 0, TAU); c.fill(); c.fillStyle = v ? C.ink : C.mute; c.font = fnt(700, sm ? 11 : 13, F.mono); c.textAlign = 'left'; c.fillText(`${f} ${n}`, x + 16, fy + 5); });
    const sw = op === 'SUB' ? `${a} − ${b}` : op === 'ADD' ? `${a} + ${b}` : `${a} ${op} ${b}`;
    rd.innerHTML = `${sw} → <b>${R.r}</b>. ${op === 'ADD' && R.c ? `The true answer, ${a + b}, needs nine bits, so the <b>Carry flag</b> is set and the byte wrapped.` : op === 'SUB' && !R.c ? `B is bigger than A, so the result went below zero and wrapped to ${R.r} (which is ${R.r - 256} in two's complement). Carry = 0 means "borrowed".` : op === 'SUB' ? `Subtraction is done as A + (flipped B) + 1; Carry = 1 here means no borrow was needed.` : op === 'AND' ? 'AND keeps only the bits that are 1 in both numbers. Programs use it to pick out ("mask") particular bits.' : op === 'OR' ? 'OR turns on every bit that is on in either number.' : 'XOR marks the bits where the numbers differ. XOR a number with itself and you always get 0.'} ${Z ? 'The result is zero, so the <b>Zero flag</b> is on.' : ''} All five circuits computed an answer; the selector passed one.`;
  };
  [ra, rb].forEach(r2 => r2.addEventListener('input', o.draw));
  segs('alu-op', v => { op = v; o.draw(); });
  o.draw();
})();

/* expose helpers for cwfigs.js */
window.__cw = { $, $$, RM, clamp, lerp, TAU, esc, seeded, bin, hex, C, F, fnt, HI, LO, sig, mk, loop, once, tween, label, rr, segs, togBtn, gateGeom, gateSVG, wireSVG, route, LOGIC, drawCirc, lamp, GLOW, svgSet, drawBlocks, BLK, build };
})();

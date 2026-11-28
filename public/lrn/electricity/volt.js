/* lrn · No.23 · The Spark */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const fmtN = n => Math.round(n).toLocaleString('en-IN');
function fmtW(w) { if (w >= 1e9) return (w / 1e9).toFixed(w >= 1e10 ? 0 : 1) + ' GW'; if (w >= 1e6) return (w / 1e6).toFixed(w >= 1e7 ? 0 : 1) + ' MW'; if (w >= 1e3) return (w / 1e3).toFixed(w >= 1e4 ? 0 : 1) + ' kW'; return Math.round(w) + ' W'; }

/* canvas helpers + one animation loop for visible figures */
function mk(id) {
  const cv = document.getElementById(id); const W = +cv.getAttribute('width'), H = +cv.getAttribute('height');
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  return { cv, c, W, H, pt };
}
const loops = [];
const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '120px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); return o; }
let lastT = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const t = now / 1000; for (const o of loops) if (o.vis) o.fn(t, dt); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
function arrow(c, x1, y1, x2, y2, col, w = 3, head = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .45) * head, y2 - Math.sin(a - .45) * head); c.lineTo(x2 - Math.cos(a + .45) * head, y2 - Math.sin(a + .45) * head); c.closePath(); c.fill();
}
function glowDot(c, x, y, r, col, blur = 10) { c.save(); c.shadowColor = col; c.shadowBlur = blur; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress'), pulse = $('#pulse'), meter = $('#meter'), yNum = $('#year-num'), yPlace = $('#year-place');
const secs = $$('section[data-year]');
const tocItems = $$('section[data-ch], .part');
const label = s => s.classList.contains('part') ? $('h2', s).textContent : s.dataset.ch;
const toc = $('#toc'), tocBtn = $('#toc-btn'), trace = $('#trace');
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc(label(s))}</a>` : `<a href="#${s.id}"><small>${esc(s.dataset.year)}</small>${esc(s.dataset.ch)}</a>`).join('');
trace.innerHTML = '<span class="fill" id="trace-fill"></span>' + tocItems.map(s => `<a href="#${s.id}" class="${s.classList.contains('part') ? 'tp' : ''}"><i></i><span>${esc(label(s))}</span></a>`).join('');
const tocLinks = $$('a', toc), traceLinks = $$('a', trace), traceFill = $('#trace-fill');
const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
let lastY = 0, curYear = '';
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight, p = h > 0 ? y / h : 0;
  prog.style.width = (p * 100) + '%'; pulse.style.left = (p * 100) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  meter.classList.toggle('show', y > hh * .7); trace.classList.toggle('show', y > hh * .7);
  if (innerWidth < 1260) { const r = meter.getBoundingClientRect(); const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); meter.classList.toggle('dim', !!(under && under.closest('.fig, .tcount, .quiz-wrap, .units, .photo, .pcard'))); } else meter.classList.remove('dim');
  const mid = innerHeight * .45; let cur = null;
  secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = s; });
  if (cur && cur.dataset.year !== curYear) { curYear = cur.dataset.year; yNum.textContent = curYear; yPlace.innerHTML = cur.dataset.place; yNum.classList.remove('flip'); void yNum.offsetWidth; yNum.classList.add('flip'); }
  let ci = -1;
  tocItems.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < mid) ci = i; });
  tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  traceLinks.forEach((a, i) => { a.classList.toggle('cur', i === ci); a.classList.toggle('done', i < ci); });
  if (ci >= 0 && traceLinks[ci]) traceFill.style.height = (traceLinks[ci].offsetTop + 6) + 'px'; else traceFill.style.height = '0';
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .callout, .rules > div, .trio > div, .gallery-2').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv, .tcount').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ HERO: plasma orb ════ */
(() => {
  const cv = $('#spark'), c = cv.getContext('2d'); let W, H, dpr, ox, oy, R;
  function rs() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); const wide = W > 760; ox = W * (wide ? .72 : .5); oy = H * (wide ? .4 : .27); R = Math.min(W, H) * (wide ? .085 : .11); }
  rs(); addEventListener('resize', rs);
  let px = 0, py = 0, pAt = -9;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; pAt = performance.now() / 1000; });
  const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: .004 + Math.random() * .01, a: Math.random() * TAU }));
  let bolts = [], acc = 0;
  function bolt(x1, y1, x2, y2, d, out) {
    if (d < 7) { out.push([x2, y2]); return; }
    const mx = (x1 + x2) / 2 + (Math.random() - .5) * d * .55, my = (y1 + y2) / 2 + (Math.random() - .5) * d * .55;
    bolt(x1, y1, mx, my, d / 2, out); bolt(mx, my, x2, y2, d / 2, out);
  }
  function make(x1, y1, x2, y2, life, w) { const pts = [[x1, y1]]; bolt(x1, y1, x2, y2, Math.hypot(x2 - x1, y2 - y1), pts); bolts.push({ pts, life, max: life, w }); if (Math.random() < .35 && pts.length > 6) { const k = pts[Math.floor(pts.length * (.3 + Math.random() * .4))]; const a = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - .5) * 1.6, L = Math.hypot(x2 - x1, y2 - y1) * .3; const b = [[k[0], k[1]]]; bolt(k[0], k[1], k[0] + Math.cos(a) * L, k[1] + Math.sin(a) * L, L, b); bolts.push({ pts: b, life: life * .7, max: life * .7, w: w * .6 }); } }
  function stroke(pts, alpha, w) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = `rgba(86,224,255,${.07 * alpha})`; c.lineWidth = 14 * w; c.stroke();
    c.strokeStyle = `rgba(140,200,255,${.35 * alpha})`; c.lineWidth = 4 * w; c.stroke();
    c.strokeStyle = `rgba(255,255,255,${.95 * alpha})`; c.lineWidth = 1.3 * w; c.stroke();
  }
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(86,224,255,.28)';
    for (const d of dots) { d.a += (Math.random() - .5) * .3; d.x = (d.x + Math.cos(d.a) * d.v * dt + 1) % 1; d.y = (d.y + Math.sin(d.a) * d.v * dt + 1) % 1; c.beginPath(); c.arc(d.x * W, d.y * H, 1.4, 0, TAU); c.fill(); }
    acc += dt;
    const active = t - pAt < 2.2, dist = Math.hypot(px - ox, py - oy);
    if (acc > .07) { acc = 0;
      if (active && dist > R * 1.2 && dist < Math.max(W, H) * .8) { const a = Math.atan2(py - oy, px - ox); make(ox + Math.cos(a) * R * .3, oy + Math.sin(a) * R * .3, px, py, .16 + Math.random() * .1, 1.15); if (Math.random() < .5) make(ox + Math.cos(a) * R * .3, oy + Math.sin(a) * R * .3, px + (Math.random() - .5) * 30, py + (Math.random() - .5) * 30, .12, .7); }
      const n = active ? 2 : 4;
      for (let i = 0; i < n; i++) { const a = Math.random() * TAU, L = R * (1.6 + Math.random() * 2.2); make(ox + Math.cos(a) * R * .25, oy + Math.sin(a) * R * .25, ox + Math.cos(a) * L, oy + Math.sin(a) * L, .14 + Math.random() * .12, .75); }
    }
    c.globalCompositeOperation = 'lighter';
    bolts = bolts.filter(b => (b.life -= dt) > 0); for (const b of bolts) stroke(b.pts, b.life / b.max, b.w);
    c.globalCompositeOperation = 'source-over';
    const g = c.createRadialGradient(ox, oy, 0, ox, oy, R * 1.4); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(160,220,255,.7)'); g.addColorStop(.6, 'rgba(86,160,255,.18)'); g.addColorStop(1, 'rgba(86,160,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(ox, oy, R * 1.4, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,230,255,.14)'; c.lineWidth = 2; c.beginPath(); c.arc(ox, oy, R * 4, 0, TAU); c.stroke();
  }
  if (RM) { draw(0, .1); return; }
  const o = loop(hero, draw);
})();

/* ════ FIG 1: zoom into a wire ════ */
(() => {
  const { c, W, H } = mk('zoom'); const r = $('#r-zoom'), out = $('#o-zoom'), rd = $('#zoom-read');
  const rnd = seeded(11);
  const off = document.createElement('canvas'); off.width = 250; off.height = 130; const oc = off.getContext('2d');
  (() => { const S = Array.from({ length: 46 }, () => [rnd() * 250, rnd() * 130, 0.75 + rnd() * .5]); const img = oc.createImageData(250, 130); const owner = new Int16Array(250 * 130);
    for (let y = 0; y < 130; y++) for (let x = 0; x < 250; x++) { let b = 0, bd = 1e9; S.forEach((s, i) => { const d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); owner[y * 250 + x] = b; }
    for (let y = 0; y < 130; y++) for (let x = 0; x < 250; x++) { const i = y * 250 + x, b = owner[i], edge = (x > 0 && owner[i - 1] !== b) || (y > 0 && owner[i - 250] !== b); const k = S[b][2] * (edge ? .55 : 1) * (0.94 + rnd() * .08);
      img.data[i * 4] = clamp(196 * k, 0, 255); img.data[i * 4 + 1] = clamp(108 * k, 0, 255); img.data[i * 4 + 2] = clamp(58 * k, 0, 255); img.data[i * 4 + 3] = 255; }
    oc.putImageData(img, 0, 0); })();
  const els = Array.from({ length: 70 }, () => ({ x: rnd() * W, y: rnd() * H, a: rnd() * TAU, s: 120 + rnd() * 120 }));
  const shells = [[2, 34], [8, 74], [18, 128], [1, 210]];
  const stages = [
    (t) => { c.fillStyle = '#0d1322'; c.fillRect(0, 0, W, H);
      const g = c.createLinearGradient(0, 200, 0, 320); g.addColorStop(0, '#f05a3a'); g.addColorStop(.5, '#c63a22'); g.addColorStop(1, '#7c2010');
      c.fillStyle = g; c.beginPath(); c.roundRect(60, 200, 580, 120, 60); c.fill();
      const cg = c.createLinearGradient(0, 228, 0, 292); cg.addColorStop(0, '#f6b27a'); cg.addColorStop(.45, '#d8803f'); cg.addColorStop(1, '#7a3c14');
      c.fillStyle = cg; c.beginPath(); c.roundRect(600, 228, 260, 64, 10); c.fill();
      c.strokeStyle = 'rgba(80,30,5,.45)'; c.lineWidth = 1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(610, 234 + i * 8.5); c.lineTo(856, 234 + i * 8.5); c.stroke(); }
      c.setLineDash([6, 6]); c.strokeStyle = '#56e0ff'; c.lineWidth = 2; c.beginPath(); c.arc(790, 260, 46, 0, TAU); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#aab3c8'; c.font = '600 18px Space Grotesk'; c.fillText('PVC insulation', 250, 180); c.fillText('copper core', 660, 210);
      c.fillStyle = '#56e0ff'; c.font = '500 15px JetBrains Mono'; c.fillText('zoom in here', 742, 334); },
    (t) => { c.imageSmoothingEnabled = true; c.drawImage(off, 0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 0, W, H);
      c.setLineDash([6, 6]); c.strokeStyle = '#0b0f1a'; c.lineWidth = 2.5; c.beginPath(); c.arc(520, 250, 40, 0, TAU); c.stroke(); c.setLineDash([]); },
    (t, dt) => { c.fillStyle = '#10182a'; c.fillRect(0, 0, W, H);
      for (let y = 40; y < H; y += 72) for (let x = 40 + ((y / 72) % 2) * 36; x < W; x += 72) { const jx = Math.sin(t * 9 + x * .7 + y) * 2.4, jy = Math.cos(t * 8 + x + y * .3) * 2.4; const g = c.createRadialGradient(x + jx - 6, y + jy - 6, 2, x + jx, y + jy, 22); g.addColorStop(0, '#f6b27a'); g.addColorStop(1, '#8a4419'); c.fillStyle = g; c.beginPath(); c.arc(x + jx, y + jy, 21, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 18px JetBrains Mono'; c.textAlign = 'center'; c.fillText('+', x + jx, y + jy + 6); }
      c.textAlign = 'left';
      for (const e of els) { e.a += (Math.random() - .5) * .9; e.x += Math.cos(e.a) * e.s * (dt || .016); e.y += Math.sin(e.a) * e.s * (dt || .016); e.x = (e.x + W) % W; e.y = (e.y + H) % H; glowDot(c, e.x, e.y, 4.5, '#56e0ff', 12); } },
    (t) => { c.fillStyle = '#0a0e18'; c.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2;
      shells.forEach(([n, rr], si) => { c.strokeStyle = si === 3 ? 'rgba(255,216,74,.5)' : 'rgba(86,224,255,.16)'; c.setLineDash(si === 3 ? [5, 7] : []); c.lineWidth = si === 3 ? 1.5 : 10; c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke(); c.setLineDash([]);
        for (let k = 0; k < n; k++) { const a = t * (1.6 - si * .35) * (si % 2 ? -1 : 1) + k / n * TAU; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * .98; si === 3 ? glowDot(c, x, y, 7, '#ffd84a', 18) : glowDot(c, x, y, 3.5, '#56e0ff', 8); } });
      glowDot(c, cx, cy, 3, '#ff7a4a', 14);
      c.fillStyle = '#e7ecf7'; c.font = '500 15px Space Grotesk';
      c.fillText('nucleus: 29 protons, ~35 neutrons', cx + 18, cy - 8); c.strokeStyle = 'rgba(231,236,247,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + 5, cy - 3); c.lineTo(cx + 16, cy - 10); c.stroke();
      c.fillStyle = '#ffd84a'; c.fillText('the loose outer electron', cx + 150, cy - 170); c.fillText('(this is the one that joins the "sea")', cx + 150, cy - 150); }
  ];
  const T = ['A copper wire about 1.4 mm thick, the kind inside your walls, wrapped in plastic insulation. It looks solid and smooth.',
    '<b>×1,000:</b> polished copper is a patchwork of tiny crystals called grains, each a few hundredths of a millimetre across.',
    '<b>×10 million:</b> inside each grain, copper atoms sit in neat rows about a quarter of a nanometre apart, jiggling with heat. Each has given up one electron to a shared "sea" of free electrons (blue) that roam through the whole metal. These are the electrons that carry current.',
    '<b>×100 million:</b> a single copper atom. 29 electrons swarm around a nucleus so small that if the atom were a cricket stadium, the nucleus would be a pea on the pitch. The lone outer electron is held so loosely that in a metal it wanders off to join the sea.'];
  let lastK = -1;
  function draw(t, dt) {
    const s = +r.value; const k = Math.min(2, Math.floor(s)), f = s >= 3 ? 1 : s - k;
    c.clearRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.scale(1 + f * 2.5, 1 + f * 2.5); c.translate(-W / 2, -H / 2); c.globalAlpha = 1 - f; stages[k](t, dt); c.restore();
    if (f > 0) { c.save(); c.translate(W / 2, H / 2); const sc = .35 + .65 * f; c.scale(sc, sc); c.translate(-W / 2, -H / 2); c.globalAlpha = f; stages[k + 1](t, dt); c.restore(); }
    c.globalAlpha = 1;
    const mag = s < 1 ? 10 ** (3 * s) : s < 2 ? 10 ** (3 + 4 * (s - 1)) : 10 ** (7 + (s - 2));
    out.textContent = '×' + fmtN(mag);
    const nk = Math.round(s); if (nk !== lastK) { lastK = nk; rd.innerHTML = T[nk]; }
  }
  r.addEventListener('input', () => draw(performance.now() / 1000, 0));
  draw(0, 0); loop($('#fig-zoom'), draw);
})();

/* ════ FIG 2: rub a balloon ════ */
(() => {
  const { cv, c, W, H, pt } = mk('rub'); const rd = $('#rub-read');
  const wool = { x: 50, y: 150, w: 330, h: 220 };
  const pairs = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) pairs.push({ x: wool.x + 40 + i * 50, y: wool.y + 36 + j * 50, has: true });
  const rnd = seeded(5);
  const slots = Array.from({ length: 24 }, () => { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * .78; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  const B = { x: 560, y: 190, rx: 78, ry: 96 }; const home = { x: 560, y: 190 };
  let q = 0, drag = null, moved = 0, hops = [], auto = 0;
  const scraps = Array.from({ length: 14 }, (_, i) => ({ x0: 640 + i * 22 + (i % 3) * 4, x: 0, y: 0, vx: 0, vy: 0, a: rnd() * 1.4 - .7, stuck: null })); const ground = 430;
  scraps.forEach(s => { s.x = s.x0; s.y = ground; });
  const over = () => B.x - B.rx < wool.x + wool.w && B.x + B.rx > wool.x && B.y + B.ry > wool.y && B.y - B.ry < wool.y + wool.h;
  function transfer() { const p = pairs.find(p => p.has); if (!p) return; p.has = false; hops.push({ x: p.x + 12, y: p.y, t: 0, slot: q }); q++; }
  function moveB(nx, ny) { const d = Math.hypot(nx - B.x, ny - B.y); B.x = clamp(nx, 90, W - 90); B.y = clamp(ny, 100, H - 110); if (over()) { moved += d; while (moved > 38) { moved -= 38; transfer(); } } }
  cv.addEventListener('pointerdown', e => { const [x, y] = pt(e); if (((x - B.x) / B.rx) ** 2 + ((y - B.y) / B.ry) ** 2 < 1.3) { drag = [x - B.x, y - B.y]; cv.setPointerCapture(e.pointerId); auto = 0; } });
  cv.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e); moveB(x - drag[0], y - drag[1]); });
  cv.addEventListener('pointerup', () => drag = null);
  $('#rub-btn').addEventListener('click', () => { auto = 2.2; });
  $('#rub-reset').addEventListener('click', () => { q = 0; hops = []; pairs.forEach(p => p.has = true); scraps.forEach(s => s.stuck = null); B.x = home.x; B.y = home.y; text(); });
  let lastTxt = '';
  function text() {
    const n = scraps.filter(s => s.stuck).length;
    const s = q === 0 ? 'Neutral: the balloon and the wool each have equal numbers of + and −, so neither pulls on anything. Drag the balloon across the wool.' :
      `<b>${q} electrons</b> have hopped from the wool to the balloon (each sign here stands for billions). The balloon is now <b>−${q}</b> and the wool <b>+${q}</b>. Nothing was created; charge just moved. ${n ? `<b>${n} scrap${n > 1 ? 's' : ''}</b> of paper ${n > 1 ? 'have' : 'has'} jumped up and stuck.` : 'Now hold the balloon over the paper scraps.'}`;
    if (s !== lastTxt) { rd.innerHTML = s; lastTxt = s; }
  }
  const scrap = s => { c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.fillStyle = '#fff'; c.strokeStyle = '#b9b2a4'; c.lineWidth = 1; c.fillRect(-7, -4, 14, 8); c.strokeRect(-7, -4, 14, 8); c.restore(); };
  function draw(t, dt) {
    if (auto > 0) { auto -= dt; const cx = wool.x + wool.w / 2, cy = wool.y + wool.h / 2 - 10; if (auto > 1.9) moveB(lerp(B.x, cx, .25), lerp(B.y, cy, .25)); else if (auto > .5) moveB(cx + Math.sin(t * 14) * 80, cy + Math.cos(t * 9) * 12); else moveB(lerp(B.x, home.x, .15), lerp(B.y, home.y, .15)); }
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#efe3cf'; c.beginPath(); c.roundRect(wool.x, wool.y, wool.w, wool.h, 18); c.fill();
    c.strokeStyle = 'rgba(160,130,90,.35)'; c.lineWidth = 2; for (let y = wool.y + 14; y < wool.y + wool.h - 6; y += 14) { c.beginPath(); for (let x = wool.x + 10; x < wool.x + wool.w - 10; x += 14) c.arc(x + 7, y, 7, Math.PI, 0); c.stroke(); }
    c.fillStyle = '#8a6d4a'; c.font = '600 15px Space Grotesk'; c.fillText('WOOL', wool.x + 12, wool.y + wool.h + 22);
    c.font = '700 20px JetBrains Mono'; c.textAlign = 'center';
    for (const p of pairs) { c.fillStyle = '#d9442b'; c.fillText('+', p.x - 10, p.y + 7); if (p.has) { c.fillStyle = '#2b7fc4'; c.fillText('−', p.x + 12, p.y + 7); } }
    for (const s of scraps) {
      if (s.stuck) { s.x = B.x + s.stuck[0]; s.y = B.y + s.stuck[1]; }
      else { const dx = B.x - s.x, dy = (B.y + B.ry * .7) - s.y, d = Math.max(30, Math.hypot(dx, dy)); const a = q * 2.4e6 / (d * d); s.vx += a * (dx / d) * dt * .6; s.vy += (a * (dy / d) + 900) * dt; s.vx *= .96; s.vy *= .98; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y >= ground) { s.y = ground; s.vy = Math.min(0, s.vy); s.vx *= .7; s.x += (s.x0 - s.x) * .02; }
        if (q > 0 && (((s.x - B.x) / B.rx) ** 2 + ((s.y - B.y) / B.ry) ** 2) < 1.08) { const a2 = Math.atan2(s.y - B.y, s.x - B.x); s.stuck = [Math.cos(a2) * B.rx * 1.03, Math.sin(a2) * B.ry * 1.03]; } }
      if (!s.stuck) scrap(s);
    }
    c.fillStyle = '#7d7f88'; c.font = '600 13px Space Grotesk'; c.fillText('paper scraps', 790, 455);
    c.strokeStyle = '#7d7f88'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(B.x, B.y + B.ry); c.bezierCurveTo(B.x - 18, B.y + B.ry + 40, B.x + 18, B.y + B.ry + 70, B.x, B.y + B.ry + 110); c.stroke();
    const g = c.createRadialGradient(B.x - 26, B.y - 34, 8, B.x, B.y, B.ry * 1.1); g.addColorStop(0, '#ff9a8a'); g.addColorStop(1, '#c4302b');
    c.fillStyle = g; c.beginPath(); c.ellipse(B.x, B.y, B.rx, B.ry, 0, 0, TAU); c.fill();
    c.fillStyle = '#a3241f'; c.beginPath(); c.moveTo(B.x - 8, B.y + B.ry + 8); c.lineTo(B.x + 8, B.y + B.ry + 8); c.lineTo(B.x, B.y + B.ry - 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(B.x - 30, B.y - 44, 12, 20, -.5, 0, TAU); c.fill();
    const settled = q - hops.length;
    c.fillStyle = '#fff'; c.font = '700 19px JetBrains Mono';
    for (let i = 0; i < settled; i++) { const [sx, sy] = slots[i]; c.fillText('−', B.x + sx * B.rx, B.y + sy * B.ry + 6); }
    hops = hops.filter(h => { h.t += dt * 2.2; const [sx, sy] = slots[h.slot]; const tx = B.x + sx * B.rx, ty = B.y + sy * B.ry; if (h.t >= 1) return false; const x = lerp(h.x, tx, h.t), y = lerp(h.y, ty, h.t) - Math.sin(h.t * Math.PI) * 40; glowDot(c, x, y, 5, '#56e0ff', 12); return true; });
    scraps.forEach(s => s.stuck && scrap(s));
    c.textAlign = 'left';
    if (!q && !drag && auto <= 0) { c.fillStyle = '#c4632b'; c.font = '600 14px Space Grotesk'; c.fillText('drag me ↔', B.x - 34, B.y - B.ry - 12); }
    text();
  }
  loop($('#fig-rub'), draw); text();
})();

/* ════ FIG 3: conductors ════ */
(() => {
  const { c, W, H } = mk('cond'); const rd = $('#cond-read');
  const M = {
    copper: { D: 600, col: '#c87a46', w: 8, free: true, t: '<b>Copper:</b> the charge spreads along the whole wire almost instantly, and the paper at the far end jumps. Metals are full of free electrons.' },
    water: { D: 30, col: '#8aa6bf', w: 5, free: true, t: '<b>Damp thread:</b> water with dissolved salts carries charge, more slowly than metal, but well enough for Gray to send it hundreds of feet.' },
    body: { D: 140, col: '#e2a48a', w: 22, free: true, t: '<b>The human body:</b> mostly salty water, so a good conductor. That\'s why Gray\'s flying boy could attract paper with his hands, and why shocks are dangerous.' },
    silk: { D: 0, col: '#f2efe6', w: 6, free: false, t: '<b>Silk:</b> nothing moves. Every electron is bound to its own atom, so the charge stays at the point you touched. Gray used silk to hang up his conductors so the charge couldn\'t escape.' },
    glass: { D: 0, col: '#bfe2ee', w: 10, free: false, t: '<b>Glass:</b> an insulator too. That\'s exactly why a rubbed glass rod keeps its charge.' }
  };
  let m = 'copper', N = 40, q = new Float32Array(N), touching = 0, tube = 0, done = false;
  const xs = i => 120 + i * (790 / (N - 1));
  const rnd = seeded(3); const fe = Array.from({ length: 50 }, () => ({ x: 120 + rnd() * 790, y: 150 + (rnd() - .5) * 8, v: (rnd() - .5) * 60 }));
  let paperY = 0;
  function reset() { q.fill(0); touching = 0; tube = 0; done = false; paperY = 0; rd.innerHTML = 'Pick a material, then touch the charged glass tube to the left end.'; }
  $$('#fig-cond .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-cond .seg').forEach(x => x.classList.toggle('on', x === b)); m = b.dataset.m; reset(); }));
  $('#cond-go').addEventListener('click', () => { reset(); touching = 1; });
  function draw(t, dt) {
    const P = M[m];
    if (touching) { tube = Math.min(1, tube + dt * 3); if (tube >= 1) { q[0] = 1; const steps = Math.max(1, Math.ceil(P.D * dt / .4)); const k = P.D * dt / steps; for (let s = 0; s < steps; s++) { const n = q.slice(); for (let i = 1; i < N - 1; i++) n[i] = q[i] + k * (q[i - 1] - 2 * q[i] + q[i + 1]); n[N - 1] = q[N - 1] + k * (q[N - 2] - q[N - 1]); n[0] = 1; q.set(n); } if (!done && (q[N - 1] > .3 || (!P.free && tube >= 1))) { done = true; rd.innerHTML = P.t; } } }
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#7d7f88'; c.font = '500 13px Space Grotesk'; c.fillText('silk support', 60, 98); c.fillText('silk support', 860, 98);
    c.strokeStyle = '#e8e2d2'; c.lineWidth = 3; [[110, 60], [910, 60]].forEach(([x]) => { c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 150); c.stroke(); });
    c.strokeStyle = P.col; c.lineWidth = P.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(110, 150); c.lineTo(910, 150); c.stroke();
    if (m === 'silk' || m === 'glass') { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = P.w + 2; c.beginPath(); c.moveTo(110, 150); c.lineTo(910, 150); c.stroke(); c.strokeStyle = P.col; c.lineWidth = P.w; c.stroke(); }
    for (let i = 0; i < N; i++) { const v = q[i]; if (v > .02) { c.fillStyle = `rgba(217,68,43,${Math.min(1, v * 1.2)})`; c.font = '700 16px JetBrains Mono'; c.textAlign = 'center'; c.fillText('+', xs(i), 132 - (i % 2) * 2); c.save(); c.globalAlpha = v * .5; glowDot(c, xs(i), 150, 6, '#ffb04a', 16); c.restore(); } }
    c.textAlign = 'left';
    if (P.free) { for (const e of fe) { const drift = touching && tube >= 1 ? -90 * (1 - q[Math.round((e.x - 120) / 790 * (N - 1))] || 0) : 0; e.x += (e.v + drift) * dt; e.v += (Math.random() - .5) * 40; e.v = clamp(e.v, -80, 80); if (e.x < 118) e.x = 905; if (e.x > 910) e.x = 120; glowDot(c, e.x, e.y + Math.sin(t * 6 + e.x) * 2, 2.6, '#2b7fc4', 6); } }
    const tx = lerp(-160, 0, tube);
    c.save(); c.translate(tx, 0); c.fillStyle = 'rgba(191,226,238,.9)'; c.strokeStyle = '#8fbccc'; c.lineWidth = 2; c.beginPath(); c.roundRect(-30, 132, 140, 22, 11); c.fill(); c.stroke(); c.fillStyle = '#d9442b'; c.font = '700 13px JetBrains Mono'; for (let i = 0; i < 5; i++) c.fillText('+', -18 + i * 24, 148); c.restore(); if (tube > .5) { c.fillStyle = '#3b4050'; c.font = '500 13px Space Grotesk'; c.fillText('rubbed glass tube', 8, 182); }
    const lift = q[N - 1] > .3 ? 1 : 0; paperY = lerp(paperY, lift, .1);
    c.save(); c.translate(925, 260 - paperY * 90); c.rotate(paperY * -.4); c.fillStyle = '#fff'; c.strokeStyle = '#b9b2a4'; c.fillRect(-12, -6, 24, 12); c.strokeRect(-12, -6, 24, 12); c.restore();
    c.fillStyle = '#7d7f88'; c.font = '500 13px Space Grotesk'; c.fillText('paper', 905, 290);
  }
  reset(); loop($('#fig-cond'), draw);
})();

/* ════ FIG 4: Leyden jar & monks ════ */
(() => {
  const svg = $('#jar'), monks = $('#monks'), meterI = $('#jar-meter'), rd = $('#jar-read'), zap = $('#jar-zap');
  let q = 0;
  const monk = `<svg viewBox="0 0 30 46"><circle cx="15" cy="8" r="6" fill="#d9b48f"/><path d="M15 3a7 7 0 0 0-7 7v3h14v-3a7 7 0 0 0-7-7z" fill="#4a3a2a"/><path d="M5 46 L8 18 Q15 13 22 18 L25 46Z" fill="#6b5a45"/><path d="M0 24 L8 22 M22 22 L30 24" stroke="#6b5a45" stroke-width="4" stroke-linecap="round"/></svg>`;
  monks.innerHTML = monk.repeat(28);
  const ms = $$('svg', monks);
  function drawJar(flash) {
    let g = `<defs><linearGradient id="jg" x1="0" x2="1"><stop offset="0" stop-color="#dfe9ee"/><stop offset=".5" stop-color="#f7fbfc"/><stop offset="1" stop-color="#cddbe2"/></linearGradient></defs>`;
    g += `<rect x="40" y="96" width="140" height="190" rx="14" fill="url(#jg)" stroke="#8fa9b5" stroke-width="2"/>`;
    g += `<rect x="40" y="170" width="140" height="116" rx="12" fill="#b9c0c7" stroke="#7d868f"/><rect x="54" y="176" width="112" height="100" rx="8" fill="#9aa3ad" opacity=".9"/>`;
    g += `<rect x="58" y="86" width="104" height="14" rx="4" fill="#8a6d4a"/><line x1="110" y1="34" x2="110" y2="250" stroke="#7d7f88" stroke-width="5"/><circle cx="110" cy="26" r="16" fill="#c4c9cf" stroke="#7d7f88" stroke-width="2"/>`;
    const n = Math.round(q * 2.4);
    for (let i = 0; i < n; i++) { const x = 70 + (i % 4) * 26, y = 196 + Math.floor(i / 4) * 16; g += `<text x="${x}" y="${y}" font-family="JetBrains Mono" font-weight="700" font-size="15" fill="#1e5fa0">−</text>`; }
    for (let i = 0; i < n; i++) { const left = i % 2 === 0, k = Math.floor(i / 2); g += `<text x="${left ? 27 : 184}" y="${184 + k * 13}" font-family="JetBrains Mono" font-weight="700" font-size="13" fill="#d9442b">+</text>`; }
    g += `<text x="110" y="304" text-anchor="middle" font-family="Space Grotesk" font-size="12" fill="#7d7f88">inner foil (−) · outer foil (+)</text>`;
    if (flash) g += `<path d="M110 10 L96 -10 L120 -4 L104 -30" stroke="#ffd84a" stroke-width="4" fill="none"/>`;
    svg.innerHTML = g;
  }
  function upd() { meterI.style.width = (q * 10) + '%'; zap.disabled = q < 2; drawJar(); rd.innerHTML = q === 0 ? 'The jar is empty.' : q < 2 ? 'A little charge. Keep cranking.' : q < 10 ? `Charge building up: <b>${q * 10}%</b>. Electrons pile onto the inner foil, pushing electrons off the outer foil. The glass keeps them apart.` : '<b>Full.</b> The jar is holding all the charge the glass can withstand. Any path between the foils will now get a serious jolt.'; }
  $('#jar-charge').addEventListener('click', () => { q = Math.min(10, q + 1); upd(); });
  zap.addEventListener('click', () => {
    const h = 4 + q * 1.4; drawJar(true); const n = ms.length;
    ms.forEach((m, i) => setTimeout(() => { m.style.transform = `translateY(${-h}px) rotate(${i % 2 ? 5 : -5}deg)`; setTimeout(() => m.style.transform = '', 220); }, RM ? 0 : i * 9));
    rd.innerHTML = `Bang. All ${n} monks jumped at what looked like the same instant${q >= 8 ? ', and a full jar made them jump high' : ''}. Nollet could see no delay from the first to the last: the push travels along the line almost instantly.`;
    q = 0; meterI.style.width = '0'; zap.disabled = true; setTimeout(() => drawJar(), 260);
  });
  upd();
})();

/* ════ FIG 5: Coulomb ════ */
(() => {
  const { cv, c, W, H, pt } = mk('coul'); const rd = $('#coul-read');
  const P = [{ x: 350, y: 210, q: 1 }, { x: 650, y: 210, q: -1 }]; let drag = -1;
  $$('#fig-coul .seg[data-a]').forEach(b => b.addEventListener('click', () => { $$('#fig-coul .seg[data-a]').forEach(x => x.classList.toggle('on', x === b)); P[0].q = +b.dataset.a; draw(); }));
  $$('#fig-coul .seg[data-b]').forEach(b => b.addEventListener('click', () => { $$('#fig-coul .seg[data-b]').forEach(x => x.classList.toggle('on', x === b)); P[1].q = +b.dataset.b; draw(); }));
  cv.addEventListener('pointerdown', e => { const [x, y] = pt(e); drag = P.findIndex(p => Math.hypot(p.x - x, p.y - y) < 40); if (drag >= 0) cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag < 0) return; const [x, y] = pt(e); const o = P[drag], other = P[1 - drag]; o.x = clamp(x, 40, W - 40); o.y = clamp(y, 40, H - 40); const d = Math.hypot(o.x - other.x, o.y - other.y); if (d < 70) { const a = Math.atan2(o.y - other.y, o.x - other.x); o.x = other.x + Math.cos(a) * 70; o.y = other.y + Math.sin(a) * 70; } draw(); });
  cv.addEventListener('pointerup', () => drag = -1);
  function draw() {
    c.clearRect(0, 0, W, H);
    for (let y = 20; y < H; y += 36) for (let x = 20; x < W; x += 36) {
      let ex = 0, ey = 0; let near = false; for (const p of P) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy; if (r2 < 900) near = true; const r3 = Math.pow(r2, 1.5); ex += p.q * dx / r3; ey += p.q * dy / r3; }
      if (near) continue; const m = Math.hypot(ex, ey); const a = Math.atan2(ey, ex); const al = clamp(Math.log10(m * 1e5 + 1) / 2.2, .08, .9);
      c.strokeStyle = `rgba(43,127,196,${al})`; c.lineWidth = 1.6; const L = 11; c.beginPath(); c.moveTo(x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2); c.lineTo(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2); c.stroke();
      c.fillStyle = `rgba(43,127,196,${al})`; c.beginPath(); c.arc(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, 1.8, 0, TAU); c.fill();
    }
    const [A, B] = P; const d = Math.hypot(B.x - A.x, B.y - A.y), dcm = d / 50, F = (6 / dcm) ** 2; const rep = A.q * B.q > 0; const ang = Math.atan2(B.y - A.y, B.x - A.x);
    const L = clamp(F * 70, 14, 240), dir = rep ? -1 : 1;
    arrow(c, A.x + Math.cos(ang) * 30 * dir, A.y + Math.sin(ang) * 30 * dir, A.x + Math.cos(ang) * (30 + L) * dir, A.y + Math.sin(ang) * (30 + L) * dir, '#c4632b', 5, 16);
    arrow(c, B.x - Math.cos(ang) * 30 * dir, B.y - Math.sin(ang) * 30 * dir, B.x - Math.cos(ang) * (30 + L) * dir, B.y - Math.sin(ang) * (30 + L) * dir, '#c4632b', 5, 16);
    for (const p of P) { const col = p.q > 0 ? '#d9442b' : '#2b7fc4'; c.save(); c.shadowColor = col; c.shadowBlur = 18; c.fillStyle = col; c.beginPath(); c.arc(p.x, p.y, 26, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#fff'; c.font = '700 28px JetBrains Mono'; c.textAlign = 'center'; c.fillText(p.q > 0 ? '+' : '−', p.x, p.y + 9); }
    c.textAlign = 'left';
    rd.innerHTML = `<b>${rep ? 'Repel' : 'Attract'}.</b> Distance ${dcm.toFixed(1)} cm, force <b>${F.toFixed(2)}×</b> its strength at 6 cm. Halve the distance and the force becomes ${(4 * F).toFixed(2)}×; double it and it falls to ${(F / 4).toFixed(2)}×. The faint arrows show the electric field: the push a third charge would feel at each point.`;
  }
  draw(); addEventListener('resize', draw);
})();

/* ════ FIG 6: voltaic pile ════ */
(() => {
  const svg = $('#pile'), r = $('#r-pile'), out = $('#o-pile'), vb = $('#pile-v'), sc = $('#pile-scale'), rd = $('#pile-read');
  const S = [[1, 'A sour tang on the tongue (Volta\'s coin test)'], [1.5, 'An AA battery'], [3, 'Enough to light a small LED'], [12, 'A car battery'], [30, 'You feel it through wet fingers'], [50, 'A real jolt up the arms, like Volta\'s bigger piles']];
  sc.innerHTML = S.map(([v, t]) => `<div data-v="${v}"><i></i>${v} V · ${t}</div>`).join('');
  function draw() {
    const n = +r.value, V = n; out.textContent = n + (n === 1 ? ' pair' : ' pairs'); vb.textContent = '≈' + V;
    const per = Math.min(30, 330 / n), base = 392; let g = '';
    g += `<rect x="30" y="${base}" width="200" height="12" rx="3" fill="#8a6d4a"/>`;
    for (let i = 0; i < n; i++) { const y = base - (i + 1) * per; g += `<rect x="50" y="${y + per * .62}" width="160" height="${per * .38}" fill="#9aa3ad" stroke="#6e7780" stroke-width="${per > 6 ? .8 : 0}"/><rect x="50" y="${y + per * .24}" width="160" height="${per * .38}" fill="#c87a46" stroke="#8a4c25" stroke-width="${per > 6 ? .8 : 0}"/><rect x="52" y="${y}" width="156" height="${per * .24}" fill="#e8dcc0"/>`; }
    const top = base - n * per;
    const on = V >= 3, glow = clamp((V - 2) / 40, 0, 1);
    g += `<path d="M210 ${top + 4} H238 V250" stroke="#c4632b" stroke-width="3" fill="none"/><path d="M238 296 V${base + 6} H210" stroke="#c4632b" stroke-width="3" fill="none"/>`;
    g += `<circle cx="238" cy="273" r="${12 + glow * 22}" fill="rgba(255,216,74,${on ? .25 + glow * .5 : 0})"/><circle cx="238" cy="273" r="13" fill="${on ? '#ffe680' : '#f2efe6'}" stroke="#7d7f88" stroke-width="2"/><path d="M233 273 q5 -8 10 0" stroke="${on ? '#c4632b' : '#9aa3ad'}" stroke-width="2" fill="none"/>`;
    if (n <= 5) { const y = base - per; g += `<text x="6" y="${y + per * .85}" font-family="Space Grotesk" font-size="11" fill="#6e7780">zinc</text><text x="0" y="${y + per * .48}" font-family="Space Grotesk" font-size="11" fill="#8a4c25">copper</text><text x="2" y="${y + per * .18}" font-family="Space Grotesk" font-size="10" fill="#8a6d4a">wet card</text>`; }
    svg.innerHTML = g;
    $$('div', sc).forEach(d => d.classList.toggle('on', V >= +d.dataset.v));
    const hit = S.filter(s => V >= s[0]).pop();
    rd.innerHTML = n === 1 ? 'One zinc–copper pair with salty card between: about one volt. Volta could taste it, but you couldn\'t feel it with dry fingers.' : `<b>${n} pairs ≈ ${V} volts.</b> ${hit ? hit[1] + '.' : ''} Volta\'s first piles had dozens of pairs; Humphry Davy later built a battery of 2,000 plates.`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 7: Ohm's law ════ */
(() => {
  const { c, W, H } = mk('ohm'); const rv = $('#r-v'), rr = $('#r-r'), ov = $('#o-v'), or = $('#o-r'), rd = $('#ohm-read');
  let view = 'wire', off = 0, wheel = 0;
  $$('#fig-ohm .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-ohm .seg').forEach(x => x.classList.toggle('on', x === b)); view = b.dataset.view; }));
  const L = 160, Rt = 840, T = 90, Bo = 360; const per = 2 * (Rt - L) + 2 * (Bo - T);
  function at(s) { s = ((s % per) + per) % per; const w = Rt - L, h = Bo - T; if (s < h) return [L, Bo - s]; s -= h; if (s < w) return [L + s, T]; s -= w; if (s < h) return [Rt, T + s]; s -= h; return [Rt - s, Bo]; }
  function text() { const V = +rv.value, R = +rr.value, I = V / R, P = V * I; ov.textContent = V + ' V'; or.textContent = R + ' Ω';
    rd.innerHTML = `<b>I = V ÷ R = ${V} ÷ ${R} = ${I.toFixed(2)} A.</b> Power P = V × I = <b>${P.toFixed(1)} W</b>. ${I > 8 ? 'A big current: the wires would get hot.' : I < .3 ? 'A trickle: high resistance chokes the flow.' : ''}`; }
  rv.addEventListener('input', text); rr.addEventListener('input', text); text();
  function draw(t, dt) {
    const V = +rv.value, R = +rr.value, I = V / R, P = V * I; const sp = Math.min(700, I * 26); off += sp * dt; wheel += I * 1.2 * dt;
    c.clearRect(0, 0, W, H); const bright = clamp(Math.sqrt(P) / 22, 0, 1);
    if (view === 'wire') {
      c.strokeStyle = '#c4632b'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeRect(L, T, Rt - L, Bo - T);
      c.fillStyle = '#0b0f1a'; c.fillRect(L - 40, 170, 80, 110); c.strokeStyle = '#56e0ff'; c.lineWidth = 2; c.strokeRect(L - 40, 170, 80, 110);
      c.fillStyle = '#56e0ff'; c.font = '700 22px JetBrains Mono'; c.textAlign = 'center'; c.fillText(V + 'V', L, 232); c.font = '600 14px JetBrains Mono'; c.fillText('+', L, 188); c.fillText('−', L, 274);
      c.fillStyle = '#0b0f1a'; c.fillRect(400, T - 26, 200, 52); const zz = Math.round(4 + R / 2); c.strokeStyle = '#d6d0ff'; c.lineWidth = 2 + 6 / Math.sqrt(R); c.beginPath(); c.moveTo(400, T); for (let i = 0; i <= zz; i++) c.lineTo(400 + (i + .5) * 200 / (zz + 1), T + (i % 2 ? -18 : 18)); c.lineTo(600, T); c.stroke();
      c.fillStyle = '#d6d0ff'; c.font = '600 15px Space Grotesk'; c.fillText(`resistor ${R} Ω`, 500, T - 36);
      c.save(); c.shadowColor = '#ffd84a'; c.shadowBlur = 60 * bright; c.fillStyle = `rgba(255,${200 + 40 * bright},${80 + 120 * bright},${.15 + .85 * bright})`; c.beginPath(); c.arc(Rt, 225, 36, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = '#e7ecf7'; c.lineWidth = 2; c.beginPath(); c.arc(Rt, 225, 36, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(Rt - 14, 240); c.quadraticCurveTo(Rt - 7, 205, Rt, 230); c.quadraticCurveTo(Rt + 7, 205, Rt + 14, 240); c.stroke();
      c.fillStyle = '#e7ecf7'; c.font = '600 15px Space Grotesk'; c.fillText(`bulb ${P.toFixed(1)} W`, Rt, 290);
      c.textAlign = 'left';
      const N = 44; for (let i = 0; i < N; i++) { const [x, y] = at(i / N * per - off); if (x > L - 42 && x < L + 42 && y > 168 && y < 282) continue; glowDot(c, x, y, 4, '#56e0ff', 10); }
      c.fillStyle = '#aab3c8'; c.font = '500 13px Space Grotesk'; c.fillText('electrons leave the − terminal and return to +', 250, Bo + 46);
    } else {
      const lvl = V / 24 * 230; c.fillStyle = '#1c2540'; c.fillRect(60, 120, 120, 250); c.fillStyle = '#2b7fc4'; c.fillRect(60, 370 - lvl, 120, lvl);
      c.fillStyle = '#e7ecf7'; c.font = '600 14px Space Grotesk'; c.textAlign = 'center'; c.fillText('water tank', 120, 110); c.fillText('height = voltage', 120, 395);
      const pw = 30, narrow = clamp(30 / Math.sqrt(R / 2), 5, 30);
      c.fillStyle = '#3b4050'; c.fillRect(180, 120, 260, pw); c.fillRect(560, 120, 260, pw); c.fillRect(800, 120, pw, 230); c.fillRect(180, 340, 650, pw);
      c.beginPath(); c.moveTo(440, 120); c.lineTo(470, 135 - narrow / 2); c.lineTo(530, 135 - narrow / 2); c.lineTo(560, 120); c.lineTo(560, 150); c.lineTo(530, 135 + narrow / 2); c.lineTo(470, 135 + narrow / 2); c.lineTo(440, 150); c.closePath(); c.fill();
      c.fillStyle = '#d6d0ff'; c.fillText('narrow pipe = resistance', 500, 100);
      const path = s => { s = ((s % 1230) + 1230) % 1230; if (s < 620) return [180 + s, 135]; s -= 620; if (s < 210) return [815, 135 + s]; s -= 210; return [815 - s, 355]; };
      for (let i = 0; i < 40; i++) { const [x, y] = path(i / 40 * 1230 + off * .8); if (x > 820) continue; glowDot(c, x, y, 3.5, '#9fd8ff', 6); }
      c.save(); c.translate(815, 245); c.rotate(wheel); c.strokeStyle = '#ffd84a'; c.lineWidth = 4; for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.stroke(); } c.restore();
      c.save(); c.shadowColor = '#ffd84a'; c.shadowBlur = 30 * bright; c.strokeStyle = '#ffd84a'; c.lineWidth = 3; c.beginPath(); c.arc(815, 245, 50, 0, TAU); c.stroke(); c.restore();
      c.fillStyle = '#e7ecf7'; c.fillText('waterwheel does work = power', 690, 320); c.fillText('flow rate = current', 500, 400);
      c.textAlign = 'left';
    }
  }
  loop($('#fig-ohm'), draw);
})();

/* ════ FIG 8: drift race ════ */
(() => {
  const { c, W, H } = mk('drift'); const r = $('#r-amp'), out = $('#o-amp'), rd = $('#drift-read');
  let on = false, sig = 0, crept = 0, onAt = 0; const rnd = seeded(8);
  const els = Array.from({ length: 34 }, () => ({ x: 70 + rnd() * 860, y: 200 + rnd() * 70, vx: 0, vy: 0 })); const hero = { x: 120, y: 236, tr: [] };
  const vmm = () => +r.value / 20.426;
  function fmtT(s) { if (s < 120) return Math.round(s) + ' seconds'; if (s < 7200) return Math.round(s / 60) + ' minutes'; if (s < 172800) return (s / 3600).toFixed(1) + ' hours'; return (s / 86400).toFixed(1) + ' days'; }
  function text() { const I = +r.value, v = vmm(); out.textContent = I.toFixed(1) + ' A';
    rd.innerHTML = `At ${I.toFixed(1)} A${I < .6 ? ' (an LED bulb draws well under an amp)' : I > 9 ? ' (a heater or a geyser)' : ''}, the electrons drift at about <b>${v < .1 ? v.toFixed(3) : v.toFixed(2)} mm per second</b>. Crossing the 3 m to the bulb would take one of them <b>${fmtT(3000 / v)}</b>. The signal gets there in about <b>10 nanoseconds</b>. (And with AC, the electrons never get there at all: they just jiggle back and forth.)`; }
  r.addEventListener('input', text); text();
  $('#drift-go').addEventListener('click', () => { on = !on; sig = 0; crept = 0; hero.x = 120; hero.tr = []; onAt = performance.now() / 1000; $('#drift-go').textContent = on ? 'Switch off' : 'Flip the switch'; });
  function draw(t, dt) {
    c.clearRect(0, 0, W, H); if (on) { sig = Math.min(1, sig + dt / .9); crept += vmm() * dt; }
    c.strokeStyle = '#c4632b'; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 70); c.lineTo(920, 70); c.stroke();
    c.fillStyle = '#3b4050'; c.fillRect(46, 50, 34, 40); c.fillStyle = on ? '#3f9b6b' : '#7d7f88'; c.fillRect(52, on ? 56 : 70, 22, 14);
    const lit = on && sig >= 1; c.save(); if (lit) { c.shadowColor = '#ffd84a'; c.shadowBlur = 40; } c.fillStyle = lit ? '#ffe680' : '#f2efe6'; c.beginPath(); c.arc(944, 70, 22, 0, TAU); c.fill(); c.restore(); c.strokeStyle = '#7d7f88'; c.lineWidth = 2; c.beginPath(); c.arc(944, 70, 22, 0, TAU); c.stroke();
    if (on && sig < 1) { const x = lerp(80, 920, sig); const g = c.createLinearGradient(x - 120, 0, x + 6, 0); g.addColorStop(0, 'rgba(86,224,255,0)'); g.addColorStop(1, 'rgba(86,224,255,.9)'); c.fillStyle = g; c.fillRect(x - 120, 60, 126, 20); glowDot(c, x, 70, 7, '#56e0ff', 18); }
    if (on) { const ex = 80 + crept / 3000 * 840; glowDot(c, ex, 70, 5, '#ffd84a', 10); c.fillStyle = '#7d7f88'; c.font = '500 13px JetBrains Mono'; c.fillText(`electron has crept ${crept < 1 ? crept.toFixed(4) : crept.toFixed(2)} mm`, 90, 112); }
    c.fillStyle = '#3b4050'; c.font = '600 13px Space Grotesk'; c.fillText('switch', 40, 40); c.fillText('bulb', 926, 40); c.textAlign = 'center'; c.fillText('3 metres', 500, 54); c.textAlign = 'left';
    if (on && sig < 1) { c.fillStyle = '#2b7fc4'; c.font = '500 12px Space Grotesk'; c.fillText('signal (slowed down 100 million times so you can see it)', 520, 112); }
    c.fillStyle = '#fbf3e8'; c.fillRect(70, 186, 860, 96); c.strokeStyle = '#d9cfbb'; c.strokeRect(70, 186, 860, 96);
    c.fillStyle = '#7d7f88'; c.font = '600 12px JetBrains Mono'; c.fillText('MAGNIFIED, REAL TIME: ONE MILLIMETRE OF THE SAME WIRE', 70, 178);
    const drift = on ? vmm() * 860 : 0;
    for (const e of els) { e.vx += (Math.random() - .5) * 2400 * dt; e.vy += (Math.random() - .5) * 2400 * dt; e.vx *= .9; e.vy *= .9; e.x += (e.vx + drift) * dt; e.y += e.vy * dt; if (e.x > 928) e.x = 72; if (e.x < 72) e.x = 928; e.y = clamp(e.y, 192, 276); glowDot(c, e.x, e.y, 3, '#2b7fc4', 5); }
    hero.x += (Math.random() - .5) * 7 + drift * dt; hero.y = clamp(hero.y + (Math.random() - .5) * 7, 196, 272); if (hero.x > 928) { hero.x = 72; hero.tr = []; } if (hero.x < 72) hero.x = 72;
    hero.tr.push([hero.x, hero.y]); if (hero.tr.length > 80) hero.tr.shift();
    c.strokeStyle = 'rgba(196,99,43,.55)'; c.lineWidth = 1.5; c.beginPath(); hero.tr.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); glowDot(c, hero.x, hero.y, 5.5, '#ffd84a', 12);
  }
  loop($('#fig-drift'), draw);
})();

/* ════ FIG 9: Ørsted ════ */
(() => {
  const { c, W, H } = mk('oer'); const rd = $('#oer-read'), btn = $('#oer-btn');
  let I = 0, dir = 1; const cx = 500, cy = 230;
  const C = []; [[8, 120], [12, 210]].forEach(([n, r]) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + (n === 12 ? TAU / 24 : 0); C.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, ang: -Math.PI / 2, v: 0 }); } });
  [[90, 70], [910, 70], [90, 390], [910, 390]].forEach(([x, y]) => C.push({ x, y, ang: -Math.PI / 2, v: 0 }));
  btn.addEventListener('click', () => { I = I ? 0 : 1; btn.textContent = I ? 'Switch current off' : 'Switch current on'; text(); });
  $('#oer-rev').addEventListener('click', () => { dir *= -1; if (!I) { I = 1; btn.textContent = 'Switch current off'; } text(); });
  function text() { rd.innerHTML = !I ? 'No current: every compass points north, toward the Earth\'s magnetic pole.' : `Current flowing <b>${dir > 0 ? 'out of the screen, toward you' : 'into the screen, away from you'}</b>. The needles swing to point <b>around</b> the wire, ${dir > 0 ? 'anticlockwise' : 'clockwise'}, tracing circles. Close to the wire, the current\'s field overwhelms the Earth\'s; far away, the Earth still has a say.`; }
  function draw(t, dt) {
    c.clearRect(0, 0, W, H);
    if (I) { c.lineWidth = 1.5; [70, 120, 165, 210, 260].forEach((r, i) => { c.strokeStyle = `rgba(86,224,255,${.35 - i * .05})`; c.setLineDash([10, 12]); c.lineDashOffset = -t * 40 * dir * (140 / r); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }); c.setLineDash([]); }
    for (const k of C) {
      let bx = 0, by = -1; if (I) { const dx = k.x - cx, dy = k.y - cy, r = Math.hypot(dx, dy); const B = 720 / r; bx += -dy / r * B * dir * -1; by += dx / r * B * dir * -1; }
      const target = Math.atan2(by, bx); let d = target - k.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); k.v += d * 40 * dt; k.v *= Math.pow(.02, dt); k.ang += k.v * dt * 10;
      c.fillStyle = '#e7ecf7'; c.beginPath(); c.arc(k.x, k.y, 28, 0, TAU); c.fill(); c.strokeStyle = '#7d868f'; c.lineWidth = 2; c.stroke();
      c.save(); c.translate(k.x, k.y); c.rotate(k.ang); c.fillStyle = '#d9442b'; c.beginPath(); c.moveTo(24, 0); c.lineTo(0, -5); c.lineTo(0, 5); c.fill(); c.fillStyle = '#3b4050'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(0, -5); c.lineTo(0, 5); c.fill(); c.restore();
      c.fillStyle = '#0b0f1a'; c.beginPath(); c.arc(k.x, k.y, 3, 0, TAU); c.fill();
    }
    c.save(); if (I) { c.shadowColor = '#ffd84a'; c.shadowBlur = 24; } c.fillStyle = '#c4632b'; c.beginPath(); c.arc(cx, cy, 22, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 3; if (I && dir > 0) { c.beginPath(); c.arc(cx, cy, 5, 0, TAU); c.fill(); } else if (I) { c.beginPath(); c.moveTo(cx - 9, cy - 9); c.lineTo(cx + 9, cy + 9); c.moveTo(cx + 9, cy - 9); c.lineTo(cx - 9, cy + 9); c.stroke(); }
    c.fillStyle = '#aab3c8'; c.font = '600 13px Space Grotesk'; c.fillText('N ↑ (Earth\'s field)', 20, 24); c.textAlign = 'center'; c.fillText('wire', cx, cy + 44); c.textAlign = 'left';
  }
  loop($('#fig-oersted'), draw);
})();

/* ════ FIG 10: induction ════ */
(() => {
  const { cv, c, W, H, pt } = mk('ind'); const rt = $('#r-turns'), ot = $('#o-turns'), rd = $('#ind-read');
  const cx = 560, cy = 160; let mx = 220, prevPhi = null, needle = 0, drag = null, auto = 0; const hist = new Array(330).fill(0);
  const f = dx => 1 / Math.pow(1 + (dx / 110) ** 2, 1.5);
  rt.addEventListener('input', () => ot.textContent = rt.value);
  cv.addEventListener('pointerdown', e => { const [x, y] = pt(e); if (y < 300) { drag = x - mx; cv.setPointerCapture(e.pointerId); auto = 0; } });
  cv.addEventListener('pointermove', e => { if (drag === null) return; const [x] = pt(e); mx = clamp(x - drag, 90, 930); });
  cv.addEventListener('pointerup', () => drag = null);
  $('#ind-auto').addEventListener('click', () => auto = 3.5);
  let lastMsg = '';
  function draw(t, dt) {
    if (auto > 0) { auto -= dt; mx = cx - 120 + Math.sin((3.5 - auto) * 4) * 230; }
    const n = +rt.value; const phi = n * f(mx - cx); let emf = 0; if (prevPhi !== null && dt > 0) emf = -(phi - prevPhi) / dt; prevPhi = phi;
    needle = lerp(needle, clamp(emf / 45, -1, 1), .35); hist.push(needle); hist.shift();
    c.clearRect(0, 0, W, H); const glow = Math.abs(needle);
    const x0 = cx - 90, x1 = cx + 90, ry = 66;
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n); c.strokeStyle = 'rgba(196,99,43,.45)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, cy, 16, ry, 0, Math.PI / 2, Math.PI * 1.5); c.stroke(); }
    c.save(); c.translate(mx, cy); const g = c.createLinearGradient(-100, 0, 100, 0); g.addColorStop(0, '#2b7fc4'); g.addColorStop(.5, '#2b7fc4'); g.addColorStop(.5, '#d9442b'); g.addColorStop(1, '#d9442b'); c.fillStyle = g; c.beginPath(); c.roundRect(-100, -24, 200, 48, 6); c.fill(); c.fillStyle = '#fff'; c.font = '700 22px JetBrains Mono'; c.textAlign = 'center'; c.fillText('S', -70, 8); c.fillText('N', 70, 8); c.restore();
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n); c.save(); if (glow > .05) { c.shadowColor = '#ffd84a'; c.shadowBlur = 18 * glow; } c.strokeStyle = glow > .05 ? `rgb(${lerp(224, 255, glow)},${lerp(138, 230, glow)},${lerp(79, 120, glow)})` : '#e08a4f'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, cy, 16, ry, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); c.restore(); }
    c.strokeStyle = '#e08a4f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, cy + ry); c.lineTo(x0, 300); c.lineTo(790, 300); c.moveTo(x1, cy + ry); c.lineTo(x1, 280); c.lineTo(790, 280); c.stroke();
    if (glow > .05) { c.setLineDash([8, 10]); c.lineDashOffset = -t * 120 * Math.sign(needle); c.strokeStyle = '#ffd84a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 300); c.lineTo(790, 300); c.stroke(); c.setLineDash([]); }
    const gx = 870, gy = 330; c.fillStyle = '#e7ecf7'; c.beginPath(); c.arc(gx, gy, 78, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = '#7d868f'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#3b4050'; c.lineWidth = 1.5; for (let k = -5; k <= 5; k++) { const a = -Math.PI / 2 + k * .12; c.beginPath(); c.moveTo(gx + Math.cos(a) * 62, gy + Math.sin(a) * 62); c.lineTo(gx + Math.cos(a) * (k % 5 ? 70 : 74), gy + Math.sin(a) * (k % 5 ? 70 : 74)); c.stroke(); }
    const na = -Math.PI / 2 + needle * .6; c.strokeStyle = '#d9442b'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(na) * 66, gy + Math.sin(na) * 66); c.stroke(); c.fillStyle = '#0b0f1a'; c.font = '600 12px Space Grotesk'; c.textAlign = 'center'; c.fillText('galvanometer', gx, gy + 20); c.textAlign = 'left';
    c.strokeStyle = 'rgba(86,224,255,.15)'; c.lineWidth = 1; c.beginPath(); c.moveTo(40, 395); c.lineTo(700, 395); c.stroke();
    c.strokeStyle = '#56e0ff'; c.lineWidth = 2; c.beginPath(); hist.forEach((v, i) => { const x = 40 + i * 2, y = 395 - v * 50; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    c.fillStyle = '#aab3c8'; c.font = '600 12px JetBrains Mono'; c.fillText('CURRENT IN THE COIL', 40, 345);
    if (drag === null && auto <= 0 && Math.abs(mx - 220) < 1) { c.fillStyle = '#ffd84a'; c.font = '600 14px Space Grotesk'; c.fillText('drag the magnet ↔', mx - 60, cy - 40); }
    const growing = needle < 0;
    const msg = glow > .06 ? `<b>Current!</b> The magnetism inside the coil is ${growing ? 'growing' : 'shrinking'}, so the needle swings ${needle > 0 ? 'right' : 'left'}. Reverse the motion and the current reverses. Faster movement, or more turns of wire, means a bigger current.` : 'Hold the magnet still and nothing happens, however strong it is. Only change makes current.';
    if (msg !== lastMsg && (glow > .06 || hist.slice(-20).every(v => Math.abs(v) < .06))) { rd.innerHTML = msg; lastMsg = msg; }
  }
  loop($('#fig-ind'), draw);
})();

/* ════ FIG 11: EM spectrum ════ */
(() => {
  const { c, W, H } = mk('wave'); const r = $('#r-freq'), out = $('#o-freq'), rd = $('#wave-read'), sp = $('#spectrum');
  const B = [['Radio', 9, 'Radio waves: AM and FM radio, TV, mobile signals. The waves Hertz made were about a metre long.'], ['Micro', 11.5, 'Microwaves: Wi-Fi, mobile data, radar and microwave ovens.'], ['Infrared', 14.6, 'Infrared: the warmth you feel from a fire or the Sun, and the signal from your TV remote.'], ['Light', 14.9, 'Visible light: the thin sliver our eyes evolved to see, from red to violet. It\'s electricity and magnetism, rippling.'], ['UV', 16.5, 'Ultraviolet: causes sunburn. Invisible to us, but bees can see it.'], ['X-ray', 19, 'X-rays: short enough to pass through soft tissue but not bone.'], ['Gamma', 22, 'Gamma rays: from radioactive atoms, lightning and exploding stars.']];
  const lf = v => 6 + v * 14 / 6;
  let prev = 6; sp.innerHTML = B.map(([n, hi], i) => { const w = Math.max(hi - prev, .9); prev = hi; return `<span style="flex:${w} 1 0;background:hsl(${210 - i * 18},40%,${22 + i * 3}%)" class="${n === 'Light' ? 'vis' : ''}">${n}</span>`; }).join('');
  const segs = $$('span', sp);
  function band(v) { const L = lf(v); return B.findIndex(b => L < b[1]); }
  function fmtF(L) { const f = 10 ** L; const u = [['EHz', 1e18], ['PHz', 1e15], ['THz', 1e12], ['GHz', 1e9], ['MHz', 1e6], ['kHz', 1e3]]; for (const [n, d] of u) if (f >= d) return (f / d).toPrecision(3) + ' ' + n; return f.toFixed(0) + ' Hz'; }
  function fmtL(L) { const l = 3e8 / 10 ** L; const u = [['m', 1], ['cm', 1e-2], ['mm', 1e-3], ['µm', 1e-6], ['nm', 1e-9], ['pm', 1e-12]]; for (const [n, d] of u) if (l >= d) return (l / d).toPrecision(3) + ' ' + n; return (l / 1e-15).toPrecision(3) + ' fm'; }
  let lastB = -1, ph = 0;
  function text() { const v = +r.value, L = lf(v), b = band(v); out.textContent = fmtF(L); if (b !== lastB) { lastB = b; segs.forEach((s, i) => s.classList.toggle('on', i === b)); } rd.innerHTML = `<b>${fmtF(L)}</b>, wavelength <b>${fmtL(L)}</b>. ${B[b][2]}`; }
  r.addEventListener('input', text); text();
  function draw(t, dt) {
    const v = +r.value, L = lf(v), b = band(v); const lam = 420 / Math.pow(1.55, v); ph += TAU * 160 / lam * dt;
    let col = '#56e0ff'; if (b === 3) { const fr = clamp((L - 14.6) / .3, 0, 1); col = `hsl(${fr * 270},95%,60%)`; }
    c.clearRect(0, 0, W, H); const ay = 200, A = 90;
    c.strokeStyle = 'rgba(231,236,247,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(60, ay); c.lineTo(980, ay); c.stroke();
    for (let x = 110; x < 980; x += 9) { const e = Math.sin((x - 90) * TAU / lam - ph) * A * Math.exp(-(x - 90) / 2400); c.strokeStyle = `rgba(196,99,43,.55)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, ay); c.lineTo(x + e * .45, ay + e * .32); c.stroke(); }
    c.save(); c.shadowColor = col; c.shadowBlur = 12; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); for (let x = 90; x < 980; x += 3) { const e = Math.sin((x - 90) * TAU / lam - ph) * A * Math.exp(-(x - 90) / 2400); x === 90 ? c.moveTo(x, ay - e) : c.lineTo(x, ay - e); } c.stroke(); c.restore();
    c.strokeStyle = col; c.globalAlpha = .45; c.lineWidth = 1.2; for (let x = 110; x < 980; x += 9) { const e = Math.sin((x - 90) * TAU / lam - ph) * A * Math.exp(-(x - 90) / 2400); c.beginPath(); c.moveTo(x, ay); c.lineTo(x, ay - e); c.stroke(); } c.globalAlpha = 1;
    const sy = ay - Math.sin(-ph) * 50; glowDot(c, 70, sy, 12, '#ffd84a', 20); c.fillStyle = '#0b0f1a'; c.font = '700 16px JetBrains Mono'; c.textAlign = 'center'; c.fillText('−', 70, sy + 5); c.textAlign = 'left';
    c.fillStyle = col; c.font = '600 13px Space Grotesk'; c.fillText('electric field', 830, 60); c.fillStyle = '#e08a4f'; c.fillText('magnetic field', 830, 80); c.fillStyle = '#aab3c8'; c.fillText('shaking charge', 30, 350);
  }
  loop($('#fig-wave'), draw);
})();

/* ════ FIG 12: generator ════ */
(() => {
  const { c, W, H } = mk('gen'); const r = $('#r-rpm'), out = $('#o-rpm'), rd = $('#gen-read');
  let mode = 'ac', th = 0; const hist = new Array(400).fill(0); const elx = Array.from({ length: 22 }, (_, i) => 560 + i * 19); let dcoff = 0;
  const T = { ac: 'Slip rings: each end of the coil always touches the same brush, so the output flips direction every half turn. <b>Alternating current.</b> The electrons in the wire just jiggle back and forth.', dc: 'Commutator: a split ring swaps the coil\'s connections every half turn, so the output always pushes the same way. It still pulses, but never reverses: <b>direct current</b>. Electrons creep steadily along.' };
  $$('#fig-gen .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-gen .seg').forEach(x => x.classList.toggle('on', x === b)); mode = b.dataset.g; rd.innerHTML = T[mode]; }));
  rd.innerHTML = T.ac;
  function lab() { out.textContent = (+r.value * 1.5).toFixed(2) + ' turns/s (the real grid: 50)'; } r.addEventListener('input', lab); lab();
  function draw(t, dt) {
    const rps = +r.value * 1.5; th += rps * TAU * dt; const s = Math.sin(th); const V = mode === 'ac' ? s : Math.abs(s);
    hist.push(V); hist.shift();
    c.clearRect(0, 0, W, H);
    const mg = (x, col, txt) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, 80, 80, 240, 8); c.fill(); c.fillStyle = '#fff'; c.font = '700 30px JetBrains Mono'; c.textAlign = 'center'; c.fillText(txt, x + 40, 212); };
    mg(60, '#d9442b', 'N'); mg(400, '#2b7fc4', 'S'); c.textAlign = 'left';
    c.strokeStyle = 'rgba(231,236,247,.12)'; c.lineWidth = 1; for (let y = 100; y <= 300; y += 25) { c.beginPath(); c.moveTo(140, y); c.lineTo(400, y); c.stroke(); }
    const cx = 270, hw = 92 * Math.cos(th); const front = Math.sin(th) > 0;
    c.lineWidth = 7; c.lineJoin = 'round'; const k = .5 + .5 * Math.abs(Math.cos(th));
    c.strokeStyle = `rgba(224,138,79,${.5 + .5 * k})`; c.beginPath(); c.moveTo(cx - hw, 120); c.lineTo(cx + hw, 120); c.lineTo(cx + hw, 280); c.lineTo(cx - hw, 280); c.closePath(); c.stroke();
    c.save(); c.shadowColor = '#ffd84a'; c.shadowBlur = 18 * Math.abs(s); c.strokeStyle = `rgba(255,216,74,${Math.abs(s)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - hw, 120); c.lineTo(cx - hw, 280); c.moveTo(cx + hw, 120); c.lineTo(cx + hw, 280); c.stroke(); c.restore();
    c.strokeStyle = '#7d868f'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, 280); c.lineTo(cx, 360); c.stroke();
    if (mode === 'ac') { c.fillStyle = '#c4c9cf'; c.fillRect(cx - 30, 340, 60, 12); c.fillRect(cx - 30, 362, 60, 12); c.fillStyle = '#e08a4f'; c.fillRect(cx + 30, 342, 30, 8); c.fillRect(cx + 30, 364, 30, 8); c.fillStyle = '#aab3c8'; c.font = '500 12px Space Grotesk'; c.fillText('two slip rings + brushes', cx - 70, 400); }
    else { c.save(); c.translate(cx, 357); c.fillStyle = '#c4c9cf'; const gap = Math.cos(th) * 30; c.fillRect(-30, -12, 30 + gap - 2, 24); c.fillStyle = '#a7aeb6'; c.fillRect(gap + 2, -12, 28 - gap, 24); c.restore(); c.fillStyle = '#e08a4f'; c.fillRect(cx + 30, 350, 30, 14); c.fillRect(cx - 60, 350, 30, 14); c.fillStyle = '#aab3c8'; c.font = '500 12px Space Grotesk'; c.fillText('split-ring commutator', cx - 60, 400); }
    c.strokeStyle = '#e08a4f'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 60, 360); c.lineTo(540, 360); c.lineTo(540, 300); c.stroke();
    const X0 = 540, X1 = 960, Y0 = 60, Y1 = 300, my = (Y0 + Y1) / 2;
    c.fillStyle = '#081019'; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.strokeStyle = 'rgba(86,224,255,.12)'; c.lineWidth = 1; for (let x = X0; x <= X1; x += 42) { c.beginPath(); c.moveTo(x, Y0); c.lineTo(x, Y1); c.stroke(); } for (let y = Y0; y <= Y1; y += 30) { c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); }
    c.strokeStyle = 'rgba(231,236,247,.4)'; c.beginPath(); c.moveTo(X0, my); c.lineTo(X1, my); c.stroke();
    c.save(); c.shadowColor = '#56e0ff'; c.shadowBlur = 10; c.strokeStyle = '#56e0ff'; c.lineWidth = 2.5; c.beginPath(); hist.forEach((v, i) => { const x = X0 + i * (X1 - X0) / hist.length, y = my - v * 100; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.restore();
    c.fillStyle = '#aab3c8'; c.font = '600 12px JetBrains Mono'; c.fillText('+', X0 + 6, Y0 + 16); c.fillText('−', X0 + 6, Y1 - 6); c.fillText('VOLTAGE OUT', X1 - 100, Y0 - 10);
    c.strokeStyle = '#c4632b'; c.lineWidth = 10; c.beginPath(); c.moveTo(X0, 400); c.lineTo(X1, 400); c.stroke();
    if (mode === 'dc') dcoff += V * rps * 60 * dt;
    elx.forEach((x0, i) => { const x = mode === 'ac' ? x0 + Math.sin(th) * 12 : X0 + ((x0 - X0 + dcoff) % (X1 - X0)); glowDot(c, x, 400, 3.5, '#56e0ff', 8); });
    c.fillStyle = '#aab3c8'; c.font = '600 12px JetBrains Mono'; c.fillText('ELECTRONS IN THE WIRE', X0, 432);
  }
  loop($('#fig-gen'), draw);
})();

/* ════ FIG 13: transmission losses ════ */
(() => {
  const svg = $('#loss'), r = $('#r-kv'), out = $('#o-kv'), nums = $('#loss-nums'), rd = $('#loss-read');
  const KV = [0.23, 11, 33, 132, 220, 400, 765], P = 1e8, R = 10;
  const T = ['At household voltage, 100 MW would need about 435,000 amps. The losses would be thousands of times more than the power you\'re sending: the line would simply melt. This is why Edison\'s 110-volt DC couldn\'t reach beyond about a mile.', 'Still hopeless: the power lost as heat would be more than the power sent.', 'Now some power arrives, but about nine-tenths is wasted heating the wires.', 'Much better: about 6% lost.', 'About 2% lost.', 'Less than 1% lost. India\'s main inter-state lines run at 400 kV and 765 kV.', 'Under 0.2% lost. Raising the voltage ten times cuts the losses a hundred times.'];
  function draw() {
    const k = +r.value, V = KV[k] * 1000, I = P / V, loss = I * I * R, imp = loss >= P, del = imp ? 0 : P - loss, frac = imp ? 1 : loss / P;
    out.textContent = V < 1000 ? '230 V' : KV[k] + ' kV';
    const hot = frac; const lc = `rgb(${Math.round(lerp(120, 255, hot))},${Math.round(lerp(130, 80, hot))},${Math.round(lerp(150, 30, hot))})`;
    let g = `<defs><filter id="gl"><feGaussianBlur stdDeviation="${2 + hot * 5}"/></filter></defs>`;
    g += `<rect x="20" y="130" width="90" height="90" fill="#3b4050"/><rect x="70" y="80" width="18" height="50" fill="#5a6070"/><path d="M79 76 q-10 -18 6 -30 q14 -10 4 -26" stroke="#c9ccd3" stroke-width="7" fill="none" opacity=".6"/><text x="65" y="240" text-anchor="middle" font-family="Space Grotesk" font-size="13" font-weight="600" fill="#3b4050">power station</text><text x="65" y="256" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="#7d7f88">sends 100 MW</text>`;
    const tf = (x, lbl) => `<rect x="${x}" y="140" width="44" height="70" rx="6" fill="#7d868f"/><path d="M${x + 10} 150 v50 M${x + 22} 150 v50 M${x + 34} 150 v50" stroke="#c4632b" stroke-width="3"/><text x="${x + 22}" y="230" text-anchor="middle" font-family="Space Grotesk" font-size="11" fill="#7d7f88">${lbl}</text>`;
    g += tf(130, 'step up') + tf(720, 'step down');
    [270, 450, 630].forEach(x => g += `<path d="M${x - 22} 230 L${x} 90 L${x + 22} 230 M${x - 14} 180 h28 M${x - 8} 130 h16 M${x - 30} 102 h60" stroke="#7d868f" stroke-width="3" fill="none"/>`);
    const line = 'M174 150 Q222 140 270 102 Q360 150 450 102 Q540 150 630 102 Q676 140 720 150';
    if (hot > .01) g += `<path d="${line}" stroke="rgba(255,90,30,${.3 + .5 * hot})" stroke-width="${6 + hot * 14}" fill="none" filter="url(#gl)"/>`;
    g += `<path d="${line}" stroke="${lc}" stroke-width="${3 + hot * 3}" fill="none"/>`;
    if (hot > .02) for (let i = 0; i < Math.round(hot * 10); i++) { const x = 220 + i * 46; g += `<path d="M${x} 82 q6 -8 0 -16 q-6 -8 0 -16" stroke="rgba(217,68,43,${.25 + hot * .5})" stroke-width="2.5" fill="none"/>`; }
    const lit = del / P; let win = 0;
    [[780, 120, 40, 100], [826, 90, 36, 130], [866, 140, 30, 80]].forEach(([x, y, w, h]) => { g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a3146"/>`; for (let yy = y + 10; yy < y + h - 8; yy += 16) for (let xx = x + 6; xx < x + w - 6; xx += 12) { win++; const on = ((win * 37) % 100) / 100 < lit; g += `<rect x="${xx}" y="${yy}" width="6" height="8" fill="${on ? '#ffd84a' : '#4a5168'}"/>`; } });
    g += `<text x="830" y="240" text-anchor="middle" font-family="Space Grotesk" font-size="13" font-weight="600" fill="#3b4050">city</text><text x="447" y="250" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#7d7f88">100 km line · 10 Ω</text>`;
    svg.innerHTML = g;
    nums.innerHTML = `<div><span>Current</span><b>${fmtN(I)} A</b></div><div><span>Lost as heat</span><b style="color:${hot > .2 ? '#d9442b' : 'inherit'}">${imp ? 'everything' : fmtW(loss)}</b></div><div><span>Delivered</span><b>${imp ? '0' : fmtW(del)}</b></div><div><span>Share lost</span><b>${imp ? '100%+' : (frac * 100).toFixed(frac < .01 ? 2 : 1) + '%'}</b></div>`;
    rd.innerHTML = T[k];
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 14: grid journey ════ */
(() => {
  const svg = $('#grid'), stepsEl = $('#grid-steps'), rd = $('#grid-read');
  const S = [
    [70, 'Generator', '11–25 kV', 21e3, 'A turbine, driven by steam, water or wind, spins a giant electromagnet inside coils of copper. By Faraday\'s law, out comes three-phase AC at typically 11 to 25 kV, at exactly 50 hertz.'],
    [200, 'Step-up transformer', '→ 400 kV', 4e5, 'Right outside the station, transformers raise the voltage to 400,000 volts or more, cutting the current so the long journey wastes little energy.'],
    [370, 'Transmission lines', '400–765 kV', 4e5, 'Steel towers carry the power hundreds of kilometres. The wires are bare aluminium with a steel core, insulated only by air, which is why they hang from long strings of insulators.'],
    [540, 'Grid substation', '→ 220/132 kV', 1.32e5, 'Near a city, a substation steps the voltage down and splits the power among regional lines.'],
    [680, 'Distribution substation', '→ 33/11 kV', 1.1e4, 'Smaller substations step it down again, to 33 or 11 kV, for the lines that run along streets and out to villages.'],
    [820, 'Pole transformer', '→ 415/230 V', 230, 'A transformer on a pole, or in a green box on the pavement, makes the final step: 415 V between the three phases, 230 V to your home.'],
    [940, 'Your home', '230 V · 50 Hz', 230, 'Through the meter, past the circuit breakers, along the wiring in your walls and into the socket. The whole journey takes a few thousandths of a second.']
  ];
  let cur = 0, px = 70, target = 70;
  stepsEl.innerHTML = S.map((s, i) => `<button type="button" data-i="${i}"><i>${i + 1}</i>${s[1]}</button>`).join('');
  const btns = $$('button', stepsEl);
  btns.forEach(b => b.addEventListener('click', () => go(+b.dataset.i)));
  const vy = v => 120 - Math.log10(v) / Math.log10(8e5) * 95;
  function icons() {
    let g = '';
    g += `<line x1="40" y1="240" x2="980" y2="240" stroke="#c9cfd8" stroke-width="2"/>`;
    g += `<path d="M70 ${vy(S[0][3])} ${S.map(s => `H${s[0]} V${vy(s[3])}`).join(' ')} H980" stroke="#c4632b" stroke-width="2.5" fill="none" stroke-dasharray="1 0"/>`;
    S.forEach((s, i) => { const last = i === S.length - 1; g += `<text x="${last ? 985 : s[0] + 6}" y="${vy(s[3]) + (last ? 16 : -7)}" text-anchor="${last ? 'end' : 'start'}" font-family="JetBrains Mono" font-size="11" fill="#c4632b">${s[2]}</text>`; });
    g += `<text x="40" y="22" font-family="JetBrains Mono" font-size="11" fill="#7d7f88">VOLTAGE (LOG SCALE)</text>`;
    g += `<path d="M70 190 L200 190 Q285 168 330 160 Q370 175 410 160 Q455 178 540 190 L680 200 L820 205 L940 215" stroke="#7d868f" stroke-width="2" fill="none" id="gwire"/>`;
    g += `<g data-s="0"><circle cx="70" cy="210" r="26" fill="#3b4050"/><path d="M70 210 l0 -18 M70 210 l16 9 M70 210 l-16 9" stroke="#ffd84a" stroke-width="4" stroke-linecap="round"/></g>`;
    const tf = (x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-20" y="-18" width="40" height="44" rx="5" fill="#7d868f"/><path d="M-10 -12v32M0 -12v32M10 -12v32" stroke="#c4632b" stroke-width="3"/></g>`;
    g += `<g data-s="1">${tf(200, 212)}</g>`;
    g += `<g data-s="2">${[330, 410].map(x => `<path d="M${x - 16} 240 L${x} 150 L${x + 16} 240 M${x - 24} 162 h48 M${x - 10} 200 h20" stroke="#5a6070" stroke-width="3" fill="none"/>`).join('')}</g>`;
    g += `<g data-s="3"><rect x="505" y="198" width="70" height="42" fill="none" stroke="#9aa3ad" stroke-dasharray="3 3"/>${tf(527, 218, .7)}${tf(555, 218, .7)}</g>`;
    g += `<g data-s="4">${tf(680, 218, .85)}</g>`;
    g += `<g data-s="5"><line x1="820" y1="240" x2="820" y2="185" stroke="#8a6d4a" stroke-width="6"/><rect x="826" y="196" width="18" height="24" rx="4" fill="#7d868f"/></g>`;
    g += `<g data-s="6"><path d="M910 240 V208 L940 186 L970 208 V240Z" fill="#e7d2b4" stroke="#8a6d4a" stroke-width="2"/><rect x="932" y="218" width="14" height="22" fill="#8a6d4a"/><rect x="950" y="208" width="12" height="10" fill="#ffd84a" class="gwin"/></g>`;
    S.forEach(s => g += `<text x="${s[0]}" y="268" text-anchor="middle" font-family="Space Grotesk" font-size="11.5" font-weight="600" fill="#3b4050">${s[1].replace('transformer', 'transf.').replace('substation', 'subst.')}</text>`);
    g += `<circle id="gpulse" cx="70" cy="190" r="8" fill="#ffd84a" stroke="#fff" stroke-width="2"/>`;
    svg.innerHTML = g;
  }
  icons(); const pulseEl = $('#gpulse', svg), wire = $('#gwire', svg), wl = wire.getTotalLength();
  function go(i) { cur = i; target = S[i][0]; btns.forEach((b, j) => b.classList.toggle('on', j === i)); $$('g[data-s]', svg).forEach(g => { const k = +g.dataset.s; g.style.opacity = k <= i ? 1 : .35; g.style.filter = k === i ? 'drop-shadow(0 0 6px #ffd84a)' : ''; }); rd.innerHTML = `<b>${i + 1}. ${S[i][1]} · ${S[i][2]}.</b> ${S[i][4]}`; }
  function posAt(x) { let lo = 0, hi = wl; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (wire.getPointAtLength(m).x < x) lo = m; else hi = m; } return wire.getPointAtLength(lo); }
  go(0);
  loop($('#fig-grid'), (t, dt) => { if (Math.abs(px - target) > .5) { px = lerp(px, target, Math.min(1, dt * 4)); const p = posAt(px); pulseEl.setAttribute('cx', p.x); pulseEl.setAttribute('cy', p.y); } });
})();

/* ════ FIG 15: shock ════ */
(() => {
  const svg = $('#shock'), r = $('#r-volt'), out = $('#o-volt'), mA = $('#mA'), dose = $('#dose'), rd = $('#shock-read');
  const V = [[1.5, '1.5 V · AA battery'], [12, '12 V · car battery'], [50, '50 V'], [120, '120 V · US socket'], [230, '230 V · Indian socket'], [11000, '11 kV · street line']];
  const RS = { dry: 50000, damp: 5000, wet: 1000 }; let skin = 'dry';
  const D = [[0, 1, 'Not felt', '#7d7f88'], [1, 5, 'Tingle', '#3f9b6b'], [5, 10, 'Painful, but you can let go', '#b8862b'], [10, 30, 'Muscles clamp: you can\'t let go', '#e08a2f'], [30, 100, 'Breathing fails; the heart may fibrillate', '#d9442b'], [100, 1000, 'Heart fibrillation likely: often fatal', '#a3201b'], [1000, Infinity, 'Severe burns, cardiac arrest', '#5c0d0a']];
  dose.innerHTML = D.map(d => `<div style="--c:${d[3]}"><b>${d[1] === Infinity ? '> 1 A' : d[0] + '–' + d[1] + ' mA'}</b>${d[2]}</div>`).join('');
  $$('#fig-shock .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-shock .seg').forEach(x => x.classList.toggle('on', x === b)); skin = b.dataset.skin; draw(); }));
  function draw() {
    const [v, lbl] = V[+r.value]; out.textContent = lbl; let R = RS[skin]; if (v <= 50) R *= 3; if (v > 1000) R = 1000; const i = v / R * 1000;
    mA.innerHTML = (i < 1 ? i.toFixed(2) : i < 100 ? i.toFixed(1) : fmtN(i)) + '<small>milliamps</small>';
    const di = D.findIndex(d => i >= d[0] && i < d[1]); $$('div', dose).forEach((d, k) => d.classList.toggle('on', k === di));
    const w = clamp(Math.log10(i + 1) * 3, .6, 12), col = D[di][3], sp = clamp(1.2 - Math.log10(i + 1) * .3, .15, 1.2);
    svg.innerHTML = `<style>.cur{stroke-dasharray:6 10;animation:dsh ${sp}s linear infinite}@keyframes dsh{to{stroke-dashoffset:-16}}</style>
      <line x1="0" y1="30" x2="150" y2="30" stroke="#c4632b" stroke-width="6"/><text x="6" y="20" font-family="Space Grotesk" font-size="12" font-weight="600" fill="#c4632b">live wire: ${lbl.split(' · ')[0]}</text>
      <rect x="0" y="336" width="240" height="24" fill="#c9b99a"/><text x="160" y="352" font-family="Space Grotesk" font-size="11" fill="#5a4a30">ground (0 V)</text>
      <circle cx="120" cy="96" r="22" fill="#e2b48f"/><path d="M96 130 Q120 118 144 130 L150 230 L90 230Z" fill="#2b7fc4"/><path d="M98 134 L70 90 L120 32" stroke="#e2b48f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M142 134 L166 196" stroke="#e2b48f" stroke-width="13" stroke-linecap="round"/>
      <path d="M100 228 L94 334 M140 228 L146 334" stroke="#3b4050" stroke-width="16" stroke-linecap="round"/>
      ${i >= 1 ? `<path class="cur" d="M120 34 L72 90 L104 140 L118 228 L96 334 M118 228 L144 334" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>` : ''}
      ${skin === 'wet' ? '<path d="M70 352 q8 -8 16 0 q8 -8 16 0" stroke="#2b7fc4" stroke-width="2" fill="none"/><path d="M130 352 q8 -8 16 0 q8 -8 16 0" stroke="#2b7fc4" stroke-width="2" fill="none"/>' : ''}`;
    rd.innerHTML = `${lbl.split(' · ')[0]} across a body with ${skin === 'dry' ? 'dry skin' : skin === 'damp' ? 'sweaty skin' : 'wet skin and bare feet'} (roughly ${fmtN(R)} Ω) drives about <b>${i < 1 ? i.toFixed(2) : fmtN(i)} mA</b>: ${D[di][2].toLowerCase()}. ${i >= 30 ? 'An RCD (residual-current device) would cut the power within about 30 milliseconds.' : v <= 50 ? 'Low voltages can\'t push much current through skin, which is why batteries are safe to handle.' : ''}`;
  }
  r.addEventListener('input', draw); draw();
})();

/* ════ FIG 16: logic gates + transistor count ════ */
(() => {
  const svg = $('#gate'), A = $('#in-a'), Bb = $('#in-b'), rd = $('#gate-read');
  let a = 0, b = 0, mode = 'and';
  $$('#fig-gate .seg').forEach(x => x.addEventListener('click', () => { $$('#fig-gate .seg').forEach(y => y.classList.toggle('on', y === x)); mode = x.dataset.gate; draw(); }));
  A.addEventListener('click', () => { a ^= 1; draw(); }); Bb.addEventListener('click', () => { b ^= 1; draw(); });
  const tr = (x, y, on, lab) => `<g transform="translate(${x} ${y})"><rect x="-38" y="-26" width="76" height="52" rx="8" fill="#131a2c" stroke="${on ? '#ffd84a' : '#3b4a6a'}" stroke-width="2"/><rect x="-6" y="-26" width="12" height="52" fill="${on ? '#ffd84a' : '#26304a'}" ${on ? 'filter="url(#gg)"' : ''}/><text x="0" y="44" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#aab3c8">${lab}</text></g>`;
  function draw() {
    const out = mode === 'and' ? (a && b) : (a || b); A.textContent = 'Input A: ' + a; Bb.textContent = 'Input B: ' + b; A.setAttribute('aria-pressed', String(!!a)); Bb.setAttribute('aria-pressed', String(!!b));
    const flow = out ? 'stroke="#ffd84a" stroke-dasharray="8 10" class="flw"' : 'stroke="#3b4a6a"';
    let g = `<defs><filter id="gg"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><style>.flw{animation:fl .5s linear infinite}@keyframes fl{to{stroke-dashoffset:-18}}</style>`;
    g += `<line x1="250" y1="34" x2="650" y2="34" stroke="#d9442b" stroke-width="4"/><text x="660" y="39" font-family="JetBrains Mono" font-size="13" fill="#d9442b">+ supply</text>`;
    g += `<line x1="250" y1="300" x2="650" y2="300" stroke="#56e0ff" stroke-width="3"/><text x="660" y="305" font-family="JetBrains Mono" font-size="13" fill="#56e0ff">ground</text>`;
    if (mode === 'and') {
      g += `<path d="M450 34 V74" ${flow} stroke-width="4" fill="none"/><path d="M450 126 V164" ${flow} stroke-width="4" fill="none"/><path d="M450 216 V246" ${flow} stroke-width="4" fill="none"/><path d="M450 286 V300" ${flow} stroke-width="4" fill="none"/>`;
      g += tr(450, 100, a, '') + tr(450, 190, b, '');
      g += `<path d="M300 100 H412" stroke="${a ? '#ffd84a' : '#3b4a6a'}" stroke-width="3"/><text x="292" y="105" text-anchor="end" font-family="Space Grotesk" font-weight="600" font-size="15" fill="#e7ecf7">A = ${a}</text>`;
      g += `<path d="M600 190 H488" stroke="${b ? '#ffd84a' : '#3b4a6a'}" stroke-width="3"/><text x="608" y="195" font-family="Space Grotesk" font-weight="600" font-size="15" fill="#e7ecf7">B = ${b}</text>`;
    } else {
      g += `<path d="M450 34 V54 H340 V74 M450 54 H560 V74" ${flow.replace('stroke="#ffd84a"', a || b ? 'stroke="#ffd84a"' : 'stroke="#3b4a6a"')} stroke-width="4" fill="none"/>`;
      const fa = a ? 'stroke="#ffd84a" stroke-dasharray="8 10" class="flw"' : 'stroke="#3b4a6a"', fb = b ? 'stroke="#ffd84a" stroke-dasharray="8 10" class="flw"' : 'stroke="#3b4a6a"';
      g += `<path d="M340 126 V226 H450" ${fa} stroke-width="4" fill="none"/><path d="M560 126 V226 H450" ${fb} stroke-width="4" fill="none"/><path d="M450 226 V246 M450 286 V300" ${flow} stroke-width="4" fill="none"/>`;
      g += tr(340, 100, a, '') + tr(560, 100, b, '');
      g += `<path d="M200 100 H302" stroke="${a ? '#ffd84a' : '#3b4a6a'}" stroke-width="3"/><text x="192" y="105" text-anchor="end" font-family="Space Grotesk" font-weight="600" font-size="15" fill="#e7ecf7">A = ${a}</text>`;
      g += `<path d="M700 100 H598" stroke="${b ? '#ffd84a' : '#3b4a6a'}" stroke-width="3"/><text x="708" y="105" font-family="Space Grotesk" font-weight="600" font-size="15" fill="#e7ecf7">B = ${b}</text>`;
    }
    g += `<circle cx="450" cy="266" r="20" fill="${out ? '#ffe680' : '#26304a'}" stroke="#aab3c8" stroke-width="2" ${out ? 'filter="url(#gg)"' : ''}/><text x="480" y="271" font-family="Space Grotesk" font-weight="600" font-size="14" fill="${out ? '#ffd84a' : '#7d7f88'}">lamp = ${out ? 1 : 0}</text>`;
    svg.innerHTML = g;
    const name = mode === 'and' ? 'AND' : 'OR';
    const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => { const o = mode === 'and' ? x & y : x | y; const cur = x === a && y === b; return `<span style="${cur ? 'color:#ffd84a;font-weight:600' : 'opacity:.6'}">${x}${y}→${o}</span>`; }).join(' · ');
    rd.innerHTML = `<b>${name} gate:</b> ${mode === 'and' ? 'in series, current needs <em>both</em> switches on.' : 'side by side, current can take <em>either</em> path.'} Truth table (A B → lamp): ${rows}`;
  }
  draw();
  const TC = [['Intel 4004', 1971, 2300], ['Intel 8086', 1978, 29000], ['Intel Pentium', 1993, 3.1e6], ['Pentium 4', 2000, 4.2e7], ['Apple A7', 2013, 1e9], ['Apple M1', 2020, 1.6e10], ['Nvidia B200', 2024, 2.08e11]];
  const mx = Math.log10(2.08e11);
  const lbl = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 0) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : fmtN(n);
  $('#tcount').innerHTML = `<h4>Transistors on a single chip</h4><p class="sub">Each bar is on a logarithmic scale: every step to the right is ten times more.</p>` + TC.map(([n, y, c]) => `<div class="tc-row"><span>${n} <small style="color:#8f99b0">${y}</small></span><div class="bar"><i style="--w:${(Math.log10(c) / mx * 100).toFixed(1)}%"></i></div><b>${lbl(c)}</b></div>`).join('');
})();

/* ════ FIG 17: generation mix ════ */
(() => {
  const C = [['Coal', '#2f2f33'], ['Gas', '#b06a3b'], ['Other fossil', '#8a8c94'], ['Nuclear', '#7a5bc4'], ['Hydro', '#2b7fc4'], ['Wind', '#3fb6d9'], ['Solar', '#f2b705'], ['Bioenergy', '#3f9b6b']];
  const D = { 2000: [38.5, 17.6, 8.7, 16.8, 17.1, .2, 0, 1.1], 2015: [39.3, 22.4, 4.8, 10.6, 16.1, 3.5, 1.1, 2.2], 2025: [33, 21.8, 2.7, 8.9, 14, 8.5, 8.7, 2.4] };
  const S = { 2000: 'Fossil fuels made about two-thirds of the world\'s electricity. Wind and solar together were a rounding error.', 2015: 'Coal near its peak. Wind and solar together still under 5%.', 2025: 'Renewables (hydro, wind, solar and bioenergy) reach about <b>34%</b>, passing coal for the first time in about a century. Solar alone is now nearly 9%.' };
  const box = $('#mix'); box.innerHTML = `<div class="mix-bar">${C.map(([n, c]) => `<span style="background:${c}" title="${n}"></span>`).join('')}</div><div class="mix-key">${C.map(([n, c]) => `<span><i style="background:${c}"></i>${n} <b></b></span>`).join('')}</div><p class="mix-sum"></p>`;
  const bars = $$('.mix-bar span', box), keys = $$('.mix-key b', box), sum = $('.mix-sum', box);
  function show(y) { D[y].forEach((v, i) => { bars[i].style.flexBasis = v + '%'; bars[i].textContent = v >= 6 ? Math.round(v) + '%' : ''; keys[i].textContent = v.toFixed(1) + '%'; }); const fos = D[y][0] + D[y][1] + D[y][2]; sum.innerHTML = `<b>${y}:</b> fossil fuels ${Math.round(fos)}%. ${S[y]}`; }
  $$('#fig-mix .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-mix .seg').forEach(x => x.classList.toggle('on', x === b)); show(b.dataset.y); }));
  show(2000); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { setTimeout(() => show(2025), 300); o.disconnect(); } }, { threshold: .5 }).observe(box);
})();

/* ════ FIG 18: bill ════ */
(() => {
  const A = [['💡', 'LED bulb', 9, 6], ['🌀', 'Ceiling fan', 70, 10], ['🧊', 'Fridge (cycles on and off)', 50, 24], ['📺', 'TV', 100, 3], ['💻', 'Laptop', 60, 6], ['📱', 'Phone charging', 15, 2], ['❄️', 'Air conditioner (1.5 ton)', 1500, 6], ['🚿', 'Geyser', 2000, .5], ['👕', 'Washing machine', 500, 1]];
  const box = $('#bill');
  box.innerHTML = A.map(([ic, n, w, h], i) => `<div class="bill-row"><span class="ic" aria-hidden="true">${ic}</span><span>${n}<small>${w >= 1000 ? (w / 1000) + ' kW' : w + ' W'}</small></span><output id="bh${i}">${h} h/day</output><input type="range" min="0" max="24" step="0.5" value="${h}" data-i="${i}" aria-label="Hours per day for ${n}"><b id="bc${i}"></b></div>`).join('') +
    `<div class="bill-tot"><label>₹ per unit <input type="number" id="bill-p" value="8" min="1" max="30" step="0.5"></label><div><span>Units per month</span><b id="bill-u"></b></div><div><span>Bill per month</span><b id="bill-r"></b></div></div>`;
  const ins = $$('input[type=range]', box), price = $('#bill-p');
  function calc() { const p = +price.value || 8; let tu = 0; ins.forEach((inp, i) => { const h = +inp.value; A[i][3] = h; const u = A[i][2] * h * 30 / 1000; tu += u; $('#bh' + i).textContent = h + ' h/day'; $('#bc' + i).textContent = '₹' + fmtN(u * p); }); $('#bill-u').textContent = fmtN(tu) + ' kWh'; $('#bill-r').textContent = '₹' + fmtN(tu * p); }
  ins.forEach(i => i.addEventListener('input', calc)); price.addEventListener('input', calc); calc();
})();

/* ════ quiz ════ */
(() => {
  const Q = [
    ['You rub a balloon on a wool jumper and the balloon becomes negatively charged. Why?', ['It gained electrons from the wool', 'It lost protons to the wool', 'Rubbing created new charge', 'It gained protons'], 0, 'Electrons are light and loosely held, so they move. Protons stay locked in their nuclei, and charge is never created, only moved.'],
    ['In a wire carrying a steady current, how fast do the electrons travel along it?', ['Close to the speed of light', 'About the speed of sound', 'Slower than a snail', 'They don\'t move at all'], 2, 'A fraction of a millimetre per second. It\'s the push, a wave in the electric field, that travels near light speed.'],
    ['Who first saw an electric current move a compass needle?', ['Michael Faraday', 'Hans Christian Ørsted', 'Alessandro Volta', 'Benjamin Franklin'], 1, 'Ørsted, during a lecture in Copenhagen in 1820. It was the first proof that electricity and magnetism are linked.'],
    ['How does a power station generator make electricity?', ['It releases electrons stored in coal', 'A changing magnetic field pushes electrons in coils of wire', 'It charges giant Leyden jars', 'A chemical reaction, as in a battery'], 1, 'Faraday\'s induction: spin a magnet near coils (or coils near a magnet) and the changing field drives current.'],
    ['Why does the grid send power at hundreds of thousands of volts?', ['Electrons travel faster at high voltage', 'High voltage is safer', 'Higher voltage means less current, and far smaller heat losses', 'Transformers only work at high voltage'], 2, 'Losses go with current squared. Ten times the voltage means a tenth of the current and a hundredth of the losses.'],
    ['Why won\'t a transformer work with steady DC?', ['DC is too weak', 'Only a changing current makes a changing magnetic field', 'DC flows the wrong way', 'Transformers are made for 50 Hz only'], 1, 'Induction needs change. Steady DC makes a steady field, which induces nothing in the second coil.'],
    ['Why can a bird sit safely on a single live power line?', ['Feathers are good insulators', 'Both feet are at the same voltage, so no current flows through it', 'Birds have very high resistance', 'Power lines carry very little current'], 1, 'Current needs a voltage difference. Touch a second wire or the pole, and there is one.'],
    ['What is a transistor, at heart?', ['A tiny battery', 'A switch flipped by electricity', 'A miniature light bulb', 'A small magnet'], 1, 'A voltage on the gate opens or closes a channel. Billions of these switches, wired into logic gates, make a computer.']
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function show() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} of ${Q.length}. ${score >= 7 ? 'Faraday would be proud.' : score >= 5 ? 'Solid. A few sparks of confusion left.' : 'Worth another read: the story makes more sense the second time.'}</p><button type="button" class="qz-next" id="qz-again">Try again</button>`; $('#qz-again').onclick = () => { i = 0; score = 0; show(); }; return; }
    const [q, opts, ans, why] = Q[i];
    box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>${score} right</span></div><p class="qz-q">${esc(q)}</p><div class="qz-opts">${opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="qz-why"></div>`;
    $$('.qz-opts button', box).forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k; $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add('right'); });
      if (k === ans) score++; else b.classList.add('wrong');
      $('.qz-top span:last-child', box).textContent = score + ' right';
      $('#qz-why').innerHTML = `<p class="qz-why">${k === ans ? '✓ ' : '✗ '}${esc(why)}</p><button type="button" class="qz-next">${i < Q.length - 1 ? 'Next →' : 'See score'}</button>`;
      $('.qz-next', box).onclick = () => { i++; show(); };
    }));
  }
  show();
})();

/* ════ units ════ */
$('#units').innerHTML = [
  ['V', 'Volt', 'Alessandro Volta', 'The push, or energy per charge. A battery cell gives 1.5 V; your socket 230 V.'],
  ['A', 'Ampere', 'André-Marie Ampère', 'Current: one coulomb of charge passing each second.'],
  ['Ω', 'Ohm', 'Georg Simon Ohm', 'Resistance: how hard it is to push current through something.'],
  ['C', 'Coulomb', 'Charles-Augustin de Coulomb', 'Charge: about 6.24 billion billion electrons\' worth.'],
  ['W', 'Watt', 'James Watt', 'Power: one joule of energy per second. Volts × amps.'],
  ['F', 'Farad', 'Michael Faraday', 'Capacitance: how much charge something like a Leyden jar stores per volt.'],
  ['H', 'Henry', 'Joseph Henry', 'Inductance: how strongly a coil resists changes in current.'],
  ['Hz', 'Hertz', 'Heinrich Hertz', 'Frequency: cycles per second. The Indian grid runs at 50 Hz.'],
  ['T', 'Tesla', 'Nikola Tesla', 'Magnetic field strength. An MRI scanner is about 1.5 to 3 T.'],
  ['J', 'Joule', 'James Prescott Joule', 'Energy. A kilowatt-hour on your bill is 3.6 million joules.'],
  ['Wb', 'Weber', 'Wilhelm Weber', 'Magnetic flux, the amount of field passing through a loop.'],
  ['S', 'Siemens', 'Werner von Siemens', 'Conductance, the opposite of resistance. Siemens built early dynamos.']
].map(([s, n, w, d]) => `<div class="unit"><span class="sy">${s}</span><h4>${n}</h4><p class="who">${w}</p><p>${d}</p></div>`).join('');

onScroll();
})();

/* lrn · No.19 · Everything Jiggles */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2000); };
/* run a rAF loop only while element is on screen */
function whenVisible(el, fn) {
  let vis = false, raf = 0, last = 0;
  const loop = t => { if (!vis) { raf = 0; return; } const dt = Math.min(50, t - (last || t)); last = t; fn(t, dt); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !raf) { last = 0; raf = requestAnimationFrame(loop); } }, { rootMargin: '100px' }).observe(el);
}
function fitCanvas(c) { const r = Math.min(devicePixelRatio || 1, 2); const w = c.width, h = c.height; c.width = w * r; c.height = h * r; const x = c.getContext('2d'); x.scale(r, r); return { x, w, h }; }

/* ════ chapter tiles, nav, reveals ════ */
const chapters = $$('section[data-ch]');
chapters.forEach(s => {
  const [n, sym, name] = s.dataset.tile.split('|');
  const tile = $('.tile', s);
  if (tile) tile.innerHTML = `<span class="t-n">${n}</span><span class="t-s">${sym}</span><span class="t-name">${name}</span><svg class="t-orbit" viewBox="0 0 202 222" aria-hidden="true"><ellipse cx="101" cy="111" rx="98" ry="40" transform="rotate(-24 101 111)"/><circle r="5"><animateMotion dur="${4 + (+n % 3)}s" repeatCount="indefinite" path="M3,111 a98,40 0 1,0 196,0 a98,40 0 1,0 -196,0" rotate="0"/></circle></svg>`;
  const orb = tile && $('.t-orbit circle', tile); if (orb) orb.parentNode.querySelector('animateMotion').parentNode.setAttribute('transform', 'rotate(-24 101 111)');
});
const menu = $('#chap-menu'), nav = $('#atom-nav'), anFill = $('#an-fill'), anLabel = $('#an-label'), anE = $('#an-e');
menu.innerHTML = chapters.map(s => { const [n, sym] = s.dataset.tile.split('|'); return `<a href="#${s.id}"><i><small>${n}</small>${sym}</i>${esc(s.dataset.ch)}</a>`; }).join('');
const menuLinks = $$('a', menu);
nav.addEventListener('click', () => { const o = menu.hidden; menu.hidden = !o; nav.setAttribute('aria-expanded', o); });
menuLinks.forEach(a => a.addEventListener('click', () => { menu.hidden = true; nav.setAttribute('aria-expanded', false); }));
document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !nav.contains(e.target)) { menu.hidden = true; nav.setAttribute('aria-expanded', false); } });
let anA = 0; (function spinE() { anA += .05; anE.setAttribute('cx', 32 + Math.cos(anA) * 18); anE.setAttribute('cy', 32 + Math.sin(anA) * 7); requestAnimationFrame(spinE); })();
const mast = $('#mast'), prog = $('#progress'), hero = $('#hero');
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  const p = y / h; prog.style.width = (p * 100).toFixed(2) + '%';
  anFill.style.strokeDashoffset = 170 * (1 - p);
  mast.classList.toggle('solid', y > hh * .7);
  mast.classList.toggle('hide', y > hh && y > lastY + 4); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  nav.classList.toggle('show', y > hh * .6);
  let cur = -1;
  chapters.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .4) { menuLinks[i].classList.add('read'); if (r.bottom > innerHeight * .4) cur = i; } });
  menuLinks.forEach((a, i) => a.classList.toggle('cur', i === cur));
  if (cur >= 0) anLabel.textContent = chapters[cur].dataset.ch;
  const under = chapters.find(s => { const r = s.getBoundingClientRect(); return r.top <= 30 && r.bottom >= 30; });
  mast.classList.toggle('on-paper', !!under && under.classList.contains('paper') && mast.classList.contains('solid'));
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .fig, .count, .myst, .hand-big').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .06 });
$$('.rv, .ch-head, .the-sentence, .mass').forEach(el => io.observe(el));
$$('.mysteries, .counts').forEach(g => $$(':scope > *', g).forEach((c, i) => c.style.transitionDelay = (i % 3) * .08 + 's'));
$$('.myst').forEach(b => b.addEventListener('click', () => b.classList.toggle('open')));

/* ════ HERO: magnify a drop of water ════ */
(() => {
  const c = $('#hero-cv'); let x, W, H, DPR = Math.min(devicePixelRatio || 1, 2);
  function size() { W = c.offsetWidth; H = c.offsetHeight; c.width = W * DPR; c.height = H * DPR; x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); }
  size(); addEventListener('resize', size);
  const mol = []; for (let i = 0; i < 900; i++) mol.push({ u: Math.random(), v: Math.random(), a: Math.random() * 6.28, va: (Math.random() - .5) * .08, ph: Math.random() * 6.28, sp: .6 + Math.random() * .8 });
  const motes = []; for (let i = 0; i < 70; i++) motes.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, s: Math.random() * .3 + .05 });
  let mx = -1, my = -1, hasMouse = false, auto = 0;
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; hasMouse = true; $('#hero-hint').classList.add('gone'); });
  c.addEventListener('pointerleave', () => hasMouse = false);
  function drop() { const mob = W < 860; const R = mob ? Math.min(W * .34, 150) : Math.min(H * .28, W * .16); return { cx: mob ? W * .62 : W * .76, cy: mob ? H * .8 : H * .54, R }; }
  function dropPath(d) { const { cx, cy, R } = d; x.beginPath(); x.moveTo(cx, cy - R * 1.75); x.bezierCurveTo(cx + R * .25, cy - R * 1.1, cx + R, cy - R * .55, cx + R, cy + R * .1); x.arc(cx, cy + R * .1, R, 0, Math.PI); x.bezierCurveTo(cx - R, cy - R * .55, cx - R * .25, cy - R * 1.1, cx, cy - R * 1.75); x.closePath(); }
  function drawMol(px, py, a, s, alpha) {
    x.globalAlpha = alpha;
    const hx = Math.cos(a), hy = Math.sin(a), ang = 0.91; // half of 104.5°
    for (const k of [-1, 1]) { const b = a + ang * k; x.beginPath(); x.arc(px + Math.cos(b) * s * 1.05, py + Math.sin(b) * s * 1.05, s * .58, 0, 6.28); x.fillStyle = '#e9ecff'; x.fill(); }
    const g = x.createRadialGradient(px - s * .3, py - s * .3, 1, px, py, s); g.addColorStop(0, '#ff9aa3'); g.addColorStop(1, '#e8414f');
    x.beginPath(); x.arc(px, py, s, 0, 6.28); x.fillStyle = g; x.fill(); x.globalAlpha = 1;
  }
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(hero);
  function frame(t) {
    if (vis) {
      x.clearRect(0, 0, W, H);
      motes.forEach(m => { m.y -= m.s / H * 3; if (m.y < 0) m.y = 1; x.globalAlpha = .5; x.beginPath(); x.arc(m.x * W, m.y * H, m.r, 0, 6.28); x.fillStyle = '#aab8ff'; x.fill(); }); x.globalAlpha = 1;
      const d = drop();
      // glow
      const gl = x.createRadialGradient(d.cx, d.cy, d.R * .2, d.cx, d.cy, d.R * 2.4); gl.addColorStop(0, 'rgba(79,209,255,.22)'); gl.addColorStop(1, 'rgba(79,209,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
      // drop body
      dropPath(d); const bg = x.createLinearGradient(d.cx - d.R, d.cy - d.R * 1.7, d.cx + d.R, d.cy + d.R); bg.addColorStop(0, 'rgba(160,230,255,.55)'); bg.addColorStop(.5, 'rgba(60,150,230,.35)'); bg.addColorStop(1, 'rgba(30,60,160,.55)'); x.fillStyle = bg; x.fill();
      x.strokeStyle = 'rgba(200,240,255,.55)'; x.lineWidth = 1.5; x.stroke();
      x.beginPath(); x.ellipse(d.cx - d.R * .42, d.cy - d.R * .35, d.R * .14, d.R * .32, -.5, 0, 6.28); x.fillStyle = 'rgba(255,255,255,.55)'; x.fill();
      x.beginPath(); x.ellipse(d.cx + d.R * .5, d.cy + d.R * .55, d.R * .1, d.R * .05, -.4, 0, 6.28); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill();
      // lens position
      let lx, ly;
      if (hasMouse) { lx = mx; ly = my; } else { auto += .006; lx = d.cx + Math.cos(auto) * d.R * .45; ly = d.cy + Math.sin(auto * 1.3) * d.R * .4; }
      const LR = Math.max(70, d.R * .62);
      x.save(); x.beginPath(); x.arc(lx, ly, LR, 0, 6.28); x.clip();
      x.fillStyle = '#050816'; x.fillRect(lx - LR, ly - LR, LR * 2, LR * 2);
      // molecules in lens: only those inside the drop
      x.save(); dropPath(d); x.clip();
      const bx = d.cx - d.R * 1.2, by = d.cy - d.R * 1.9, bw = d.R * 2.4, bh = d.R * 3.1;
      const mag = 2.4, s = Math.max(5, d.R * .042);
      mol.forEach((m, i) => {
        m.a += m.va; m.u += Math.sin(t / 900 * m.sp + m.ph) * .0004; m.v += Math.cos(t / 1100 * m.sp + m.ph) * .0004;
        const jx = Math.sin(t / 70 * m.sp + i) * .9, jy = Math.cos(t / 83 * m.sp + i * 2) * .9;
        const ox = bx + m.u * bw, oy = by + m.v * bh;
        const px = lx + (ox - lx) * mag + jx * mag, py = ly + (oy - ly) * mag + jy * mag;
        if (Math.hypot(px - lx, py - ly) < LR + s * 3) drawMol(px, py, m.a, s * mag * .55, 1);
      });
      x.restore(); x.restore();
      // lens rim
      x.beginPath(); x.arc(lx, ly, LR, 0, 6.28); x.strokeStyle = 'rgba(233,236,255,.85)'; x.lineWidth = 3; x.stroke();
      x.beginPath(); x.arc(lx, ly, LR + 6, 0, 6.28); x.strokeStyle = 'rgba(79,209,255,.35)'; x.lineWidth = 8; x.stroke();
      x.save(); x.translate(lx, ly); x.rotate(.78); x.fillStyle = '#2a3060'; x.fillRect(LR + 8, -9, LR * .9, 18); x.fillStyle = '#4fd1ff'; x.fillRect(LR + 8, -9, 10, 18); x.restore();
      x.font = '700 22px Caveat, cursive'; x.fillStyle = '#ffcc4d'; x.fillText('× 1,000,000,000', lx - LR * .62, ly - LR - 16);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ════ FIG 1: the jiggle box (Lennard-Jones MD) ════ */
(() => {
  const c = $('#jig'); const { x, w: W, h: H } = fitCanvas(c);
  const S = 20, BW = W / S, BH = H / S; // box in sigma units
  const N = 96, P = [];
  const cols = 12; for (let i = 0; i < N; i++) { const r = Math.floor(i / cols), q = i % cols; P.push({ x: 9 + q * 1.12 + (r % 2) * .56, y: BH - 1 - r * .97, vx: 0, vy: 0, ax: 0, ay: 0 }); }
  const rh = $('#r-heat');
  let T0 = .05;
  const phaseEl = $('#phase'), pn = $('#phase-name'), pnote = $('#phase-note');
  function setHeat() {
    const v = +rh.value;
    T0 = v < 30 ? lerp(.02, .3, v / 30) : v < 62 ? lerp(.42, .56, (v - 30) / 32) : lerp(1.0, 3.0, (v - 62) / 38);
    const ph = v < 30 ? 'Solid' : v < 62 ? 'Liquid' : 'Gas';
    pn.textContent = ph; phaseEl.className = 'phase ' + ph.toLowerCase();
    pnote.textContent = ph === 'Solid' ? 'Locked in place, each one trembling in a cage of neighbours.' : ph === 'Liquid' ? 'Free to tumble past each other, but still clinging together.' : 'Flying apart, bouncing off the walls and each other.';
    $('#o-heat').textContent = ph === 'Solid' ? (v < 12 ? 'cold' : 'cool') : ph === 'Liquid' ? 'warm' : (v > 85 ? 'very hot' : 'hot');
    $('#thermo-i').style.width = Math.max(4, v) + '%';
  }
  rh.addEventListener('input', setHeat); setHeat();
  const dt = .005, g = .12, rc2 = 6.25;
  function forces() {
    for (const p of P) { p.ax = 0; p.ay = g; }
    for (let i = 0; i < N; i++) { const a = P[i]; for (let j = i + 1; j < N; j++) { const b = P[j]; let dx = a.x - b.x, dy = a.y - b.y; const r2 = dx * dx + dy * dy; if (r2 > rc2) continue; const r2c = Math.max(r2, .64); const i2 = 1 / r2c, i6 = i2 * i2 * i2; const f = 24 * i2 * i6 * (2 * i6 - 1); a.ax += f * dx; a.ay += f * dy; b.ax -= f * dx; b.ay -= f * dy; } }
  }
  forces();
  function step() {
    for (const p of P) { p.vx += .5 * dt * p.ax; p.vy += .5 * dt * p.ay; p.x += dt * p.vx; p.y += dt * p.vy;
      if (p.x < .5) { p.x = .5; p.vx = Math.abs(p.vx); } if (p.x > BW - .5) { p.x = BW - .5; p.vx = -Math.abs(p.vx); }
      if (p.y < .5) { p.y = .5; p.vy = Math.abs(p.vy); } if (p.y > BH - .5) { p.y = BH - .5; p.vy = -Math.abs(p.vy); } }
    forces();
    let ke = 0; for (const p of P) { p.vx += .5 * dt * p.ax; p.vy += .5 * dt * p.ay; ke += p.vx * p.vx + p.vy * p.vy; }
    const T = ke / (2 * N); const lam = Math.sqrt(1 + .04 * (T0 / Math.max(T, 1e-4) - 1)); for (const p of P) { p.vx *= lam; p.vy *= lam; }
  }
  whenVisible(c, () => {
    for (let k = 0; k < 8; k++) step();
    x.clearRect(0, 0, W, H);
    for (const p of P) {
      const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 3.2);
      const col = sp < .5 ? `hsl(${lerp(195, 260, sp * 2)},95%,62%)` : `hsl(${lerp(260, 355, (sp - .5) * 2)},95%,64%)`;
      const px = p.x * S, py = p.y * S;
      x.beginPath(); x.arc(px, py, S * .75, 0, 6.28); x.fillStyle = col.replace('hsl', 'hsla').replace(')', ',.18)'); x.fill();
      x.beginPath(); x.arc(px, py, S * .45, 0, 6.28); x.fillStyle = col; x.fill();
      x.beginPath(); x.arc(px - 2, py - 2, S * .14, 0, 6.28); x.fillStyle = 'rgba(255,255,255,.7)'; x.fill();
    }
  });
  // force curve
  const svg = $('#lj'); const X0 = 30, X1 = 250, Y0 = 85;
  let d = ''; for (let r = .93; r <= 3; r += .01) { const f = 24 * (2 * Math.pow(r, -13) - Math.pow(r, -7)); const px = X0 + (r - .9) / 2.1 * (X1 - X0), py = Y0 - clamp(f, -2.6, 6) * 12; d += (d ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1); }
  svg.innerHTML = `<rect x="${X0}" y="10" width="${X1 - X0}" height="${Y0 - 10}" fill="rgba(255,95,109,.06)"/><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="60" fill="rgba(79,209,255,.06)"/>
  <line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#4a5288"/><path d="${d}" fill="none" stroke="#ffcc4d" stroke-width="2.5"/>
  <text x="${X1 - 4}" y="24" text-anchor="end" font-family="Manrope" font-weight="700" font-size="11" fill="#ff8a95">push apart ↑</text><text x="${X1 - 4}" y="${Y0 + 52}" text-anchor="end" font-family="Manrope" font-weight="700" font-size="11" fill="#7fdcff">pull together ↓</text>
  <text x="${X1}" y="${Y0 + 76}" text-anchor="end" font-family="Manrope" font-size="11" fill="#7d83a3">distance between atoms →</text>`;
})();

/* ════ FIG 2: Brownian motion with real collisions ════ */
(() => {
  const c = $('#brown'); const { x, w: W, h: H } = fitCanvas(c);
  const G = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 22, m: 60 };
  const M = []; for (let i = 0; i < 420; i++) { const a = Math.random() * 6.28, s = 2.2 + Math.random() * 2; M.push({ x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s, hit: 0 }); }
  let trail = [{ x: G.x, y: G.y }], reveal = false;
  const btn = $('#brown-reveal');
  btn.addEventListener('click', () => { reveal = !reveal; btn.setAttribute('aria-pressed', reveal); btn.textContent = reveal ? 'Hide the molecules' : 'Reveal the molecules'; });
  $('#brown-trail').addEventListener('click', () => trail = [{ x: G.x, y: G.y }]);
  whenVisible(c, () => {
    for (const m of M) {
      m.x += m.vx; m.y += m.vy;
      if (m.x < 0 || m.x > W) { m.vx *= -1; m.x = clamp(m.x, 0, W); } if (m.y < 0 || m.y > H) { m.vy *= -1; m.y = clamp(m.y, 0, H); }
      const dx = m.x - G.x, dy = m.y - G.y, d = Math.hypot(dx, dy);
      if (d < G.r + 2) { const nx = dx / d, ny = dy / d; const rv = (m.vx - G.vx) * nx + (m.vy - G.vy) * ny; if (rv < 0) { const j = -2 * rv / (1 + 1 / G.m); m.vx += j * nx; m.vy += j * ny; G.vx -= j * nx / G.m; G.vy -= j * ny / G.m; m.hit = 10; } m.x = G.x + nx * (G.r + 2.2); m.y = G.y + ny * (G.r + 2.2); }
      if (m.hit) m.hit--;
    }
    G.x += G.vx; G.y += G.vy; G.vx *= .985; G.vy *= .985;
    if (G.x < 60 || G.x > W - 60) G.vx -= (G.x - W / 2) * .0004; if (G.y < 50 || G.y > H - 50) G.vy -= (G.y - H / 2) * .0004;
    const lt = trail[trail.length - 1]; if (Math.hypot(lt.x - G.x, lt.y - G.y) > 2) { trail.push({ x: G.x, y: G.y }); if (trail.length > 900) trail.shift(); }
    x.clearRect(0, 0, W, H);
    x.strokeStyle = 'rgba(214,69,47,.55)'; x.lineWidth = 1.6; x.beginPath(); trail.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke();
    for (const m of M) { if (!reveal && !m.hit) continue; x.beginPath(); x.arc(m.x, m.y, m.hit && !reveal ? 2.6 : 2.2, 0, 6.28); x.fillStyle = m.hit ? '#d6452f' : 'rgba(30,80,140,.55)'; x.fill(); }
    const gg = x.createRadialGradient(G.x - 7, G.y - 7, 3, G.x, G.y, G.r); gg.addColorStop(0, '#ffe9a0'); gg.addColorStop(1, '#e0a020');
    x.beginPath(); x.arc(G.x, G.y, G.r, 0, 6.28); x.fillStyle = gg; x.fill(); x.strokeStyle = '#7a5410'; x.lineWidth = 1.5; x.stroke();
  });
})();

/* ════ FIG 3: zoom ladder ════ */
(() => {
  const C = (inner, bg = '#05060e') => `<svg viewBox="-200 -150 400 300" preserveAspectRatio="xMidYMid slice" data-bg="${bg}">${inner}</svg>`;
  const L = [
    ['1 m', 'You', 'Roughly the height of a child, or the reach of your arms.', C(`<circle cx="0" cy="-90" r="22" fill="#ffd8b0"/><path d="M-30 -60 Q0 -70 30 -60 L36 40 L20 40 L14 140 L-14 140 L-20 40 L-36 40 Z" fill="#4fd1ff"/>`, '#14183a')],
    ['10 cm', 'A hand', 'About the width of your palm.', C(`<path d="M-60 120 L-60 0 Q-62 -30 -48 -32 Q-36 -32 -36 -6 L-36 -70 Q-36 -90 -22 -90 Q-8 -90 -8 -70 L-8 -90 Q-8 -110 6 -110 Q20 -110 20 -90 L20 -76 Q20 -96 34 -96 Q48 -96 48 -76 L48 -40 Q48 -58 60 -58 Q74 -58 72 -30 L66 60 Q60 120 30 140 Z" fill="#ffd8b0" stroke="#c99a70" stroke-width="3"/>`, '#14183a')],
    ['1 cm', 'A fingertip', 'Look closely and you see ridges: your fingerprint.', C(Array.from({ length: 14 }, (_, i) => `<ellipse cx="0" cy="10" rx="${20 + i * 13}" ry="${28 + i * 15}" fill="none" stroke="#c99a70" stroke-width="5"/>`).join(''), '#ffd8b0')],
    ['1 mm', 'A grain of sugar', 'A tiny crystal, sharp-edged and clear.', C(`<path d="M-70 -40 L10 -80 L80 -40 L80 50 L0 90 L-70 50Z" fill="#f5f7ff" stroke="#9aa6c4" stroke-width="3"/><path d="M-70 -40 L0 0 L80 -40 M0 0 L0 90" stroke="#9aa6c4" stroke-width="3" fill="none"/>`, '#222842')],
    ['100 µm', 'A human hair', 'One hair is about this wide. Its surface is covered in overlapping scales.', C(`<rect x="-260" y="-70" width="520" height="140" fill="#3b2a1a"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-240 + i * 44} -70 q24 70 0 140" fill="none" stroke="#6b4a2a" stroke-width="4"/>`).join('')}`, '#1d2140')],
    ['10 µm', 'A blood cell', 'Red blood cells, about 8 micrometres across. You have around 25 trillion.', C(`${[[-70, -30], [60, 20], [-10, 70], [90, -70]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="58" ry="50" fill="#c0283a"/><ellipse cx="${a}" cy="${b}" rx="28" ry="22" fill="#8e1626"/>`).join('')}`, '#2a0d14')],
    ['1 µm', 'A bacterium', 'A single E. coli: one or two micrometres long.', C(`<rect x="-110" y="-38" width="220" height="76" rx="38" fill="#5be3a4"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${110} ${-20 + i * 6} q40 ${i * 8 - 20} 80 ${i * 5}" stroke="#5be3a4" stroke-width="2" fill="none"/>`).join('')}`, '#061a12')],
    ['100 nm', 'A virus', 'A flu virus is about a tenth of a micrometre. You can\'t see it with a normal light microscope.', C(`<circle r="70" fill="#a78bfa"/>${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.28; return `<line x1="${Math.cos(a) * 70}" y1="${Math.sin(a) * 70}" x2="${Math.cos(a) * 95}" y2="${Math.sin(a) * 95}" stroke="#d6c8ff" stroke-width="5"/><circle cx="${Math.cos(a) * 98}" cy="${Math.sin(a) * 98}" r="7" fill="#d6c8ff"/>`; }).join('')}`, '#120c26')],
    ['10 nm', 'Proteins and DNA', 'The machinery of life. The DNA double helix is 2 nanometres wide.', C(`${Array.from({ length: 40 }, (_, i) => { const y = -180 + i * 9, a = Math.sin(i * .35) * 60; return `<circle cx="${a}" cy="${y}" r="6" fill="#4fd1ff"/><circle cx="${-a}" cy="${y}" r="6" fill="#ff5f6d"/>${i % 2 ? `<line x1="${a}" y1="${y}" x2="${-a}" y2="${y}" stroke="#ffffff55" stroke-width="2"/>` : ''}`; }).join('')}`, '#05060e')],
    ['1 nm', 'A molecule', 'A sugar molecule: a ring of carbon and oxygen atoms with hydrogens around the edge.', C(`${Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.28; return `<line x1="0" y1="0" x2="${Math.cos(a) * 70}" y2="${Math.sin(a) * 70}" stroke="#ffffff22"/><circle cx="${Math.cos(a) * 70}" cy="${Math.sin(a) * 70}" r="22" fill="${i ? '#555c80' : '#ff5f6d'}"/><circle cx="${Math.cos(a) * 115}" cy="${Math.sin(a) * 115}" r="12" fill="#e9ecff"/>`; }).join('')}`, '#05060e')],
    ['0.1 nm', 'An atom', 'One carbon atom. What you\'re seeing is the electron cloud. Everything else is inside.', C(`<defs><radialGradient id="zc"><stop offset="0" stop-color="#4fd1ff" stop-opacity=".9"/><stop offset=".7" stop-color="#4fd1ff" stop-opacity=".25"/><stop offset="1" stop-color="#4fd1ff" stop-opacity="0"/></radialGradient></defs><circle r="130" fill="url(#zc)"/>`, '#05060e')],
    ['10 pm', 'Inside the cloud', 'We\'re inside the atom now. Still nothing but electron cloud. The nucleus is in the middle somewhere, far too small to see.', C(`<defs><radialGradient id="zc2"><stop offset="0" stop-color="#4fd1ff" stop-opacity=".35"/><stop offset="1" stop-color="#4fd1ff" stop-opacity=".12"/></radialGradient></defs><circle r="420" fill="url(#zc2)"/><circle r="1.2" fill="#ff5f6d"/>`, '#05060e')],
    ['1 pm', 'Still empty', 'Keep going. Still cloud. The dot in the middle is the nucleus, and it\'s still tiny.', C(`<circle r="420" fill="#4fd1ff22"/><circle r="4" fill="#ff5f6d"/>`, '#05060e')],
    ['100 fm', 'Getting close', 'There it is, the nucleus, a hundred thousand times smaller than the atom.', C(`<circle r="420" fill="#4fd1ff1a"/><circle r="18" fill="#ff5f6d"/><circle r="30" fill="#ff5f6d22"/>`, '#05060e')],
    ['10 fm', 'The nucleus', 'Six protons and six neutrons, packed tight. This tiny lump holds 99.97% of the atom\'s mass.', C(`${[[-22, -18, 1], [20, -22, 0], [0, 4, 1], [-30, 20, 0], [28, 18, 1], [2, 38, 0], [-8, -44, 0], [40, -2, 1], [-42, -4, 1], [18, 50, 1], [-20, 52, 0], [44, 40, 0]].map(([a, b, p]) => `<circle cx="${a * 1.6}" cy="${b * 1.6}" r="30" fill="${p ? '#ff5f6d' : '#9aa6c4'}" stroke="#05060e" stroke-width="2"/>`).join('')}`, '#05060e')],
    ['1 fm', 'A proton', 'One proton: three quarks, bound by gluons, rattling around at nearly the speed of light.', C(`<circle r="130" fill="#ff5f6d22" stroke="#ff5f6d" stroke-width="2"/><path d="M-50 -30 q20 -20 40 0 t40 0 M-40 40 q10 -30 40 -50 M50 20 q-30 20 -60 10" stroke="#ffcc4d" stroke-width="3" fill="none"/><circle cx="-55" cy="-30" r="20" fill="#ff4d4d"/><circle cx="45" cy="-30" r="20" fill="#4dff88"/><circle cx="-5" cy="45" r="20" fill="#4d8dff"/>`, '#05060e')],
    ['?', 'The bottom?', 'Quarks and electrons have no measurable size at all, as far as anyone can tell. Is there anything smaller? Nobody knows.', C(`<circle r="5" fill="#fff"/><text y="70" text-anchor="middle" font-family="Syne" font-weight="800" font-size="60" fill="#ffffff22">?</text>`, '#05060e')]
  ];
  const stage = $('#zoom-stage'), r = $('#r-zoom');
  stage.innerHTML = L.map((l, i) => `<div class="z-layer" data-i="${i}">${l[3]}</div>`).join('') + `<span class="z-size" id="z-size"></span><div class="z-cap"><b id="z-name"></b><span id="z-desc"></span></div>`;
  const layers = $$('.z-layer', stage);
  $('#zoom-scale').innerHTML = '<span>you</span><span>hair</span><span>virus</span><span>atom</span><span>nucleus</span><span>?</span>';
  function upd() {
    const v = +r.value / 100 * (L.length - 1), i = Math.floor(v), f = v - i;
    layers.forEach((el, k) => {
      if (k === i) { el.style.opacity = 1 - clamp((f - .55) / .45, 0, 1); el.style.transform = `scale(${Math.pow(10, f)})`; }
      else if (k === i + 1) { el.style.opacity = clamp((f - .45) / .55, 0, 1); el.style.transform = `scale(${Math.pow(10, f - 1)})`; }
      else el.style.opacity = 0;
    });
    const k = f > .5 && i + 1 < L.length ? i + 1 : i;
    $('#z-size').textContent = L[k][0]; stage.style.background = (L[k][3].match(/data-bg="([^"]+)"/) || [])[1]; $('#z-name').textContent = L[k][1]; $('#z-desc').textContent = L[k][2];
  }
  r.addEventListener('input', upd); upd();
  // counts icons
  const ill = { cup: `<svg viewBox="0 0 100 90"><path d="M20 20h50l-6 60H26z" fill="none" stroke="#4fd1ff" stroke-width="3"/><path d="M23 38h44l-4 40H27z" fill="#4fd1ff44"/><path d="M70 30q18 0 14 18t-16 10" fill="none" stroke="#4fd1ff" stroke-width="3"/></svg>`, breath: `<svg viewBox="0 0 100 90"><path d="M10 45q20-18 40 0t40 0M15 60q18-14 35 0t35 0M20 30q15-12 30 0t30 0" fill="none" stroke="#a78bfa" stroke-width="3" stroke-linecap="round"/></svg>`, body: `<svg viewBox="0 0 100 90"><circle cx="50" cy="16" r="10" fill="#ff5f6d"/><path d="M34 30h32l-4 30h-6l-2 28h-8l-2-28h-6z" fill="#ff5f6d"/></svg>` };
  $$('.c-ill').forEach(e => e.innerHTML = ill[e.dataset.ill]);
})();

/* ════ FIG 4: Rutherford ════ */
(() => {
  const c = $('#ruth'); const { x, w: W, h: H } = fitCanvas(c);
  let mode = 'pudding'; const st = { fired: 0, thru: 0, big: 0, back: 0 };
  const nuclei = []; for (let col = 0; col < 3; col++) for (let row = 0; row < 9; row++) nuclei.push({ x: 420 + col * 30, y: 30 + row * 46 + (col % 2) * 23 });
  const A = [];
  $$('#fig-ruth .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-ruth .seg').forEach(s => s.classList.toggle('on', s === b)); mode = b.dataset.m; Object.keys(st).forEach(k => st[k] = 0); A.length = 0; }));
  const out = { fired: $('#r-fired'), thru: $('#r-thru'), big: $('#r-big'), back: $('#r-back') };
  let tick = 0;
  whenVisible(c, () => {
    tick++;
    if (tick % 4 === 0) { A.push({ x: 20, y: 30 + Math.random() * (H - 60), vx: 4.2, vy: 0, tr: [], done: false }); st.fired++; }
    x.fillStyle = 'rgba(7,9,23,.35)'; x.fillRect(0, 0, W, H);
    // foil + atoms
    x.fillStyle = 'rgba(255,204,77,.05)'; x.fillRect(400, 0, 100, H);
    for (const n of nuclei) {
      if (mode === 'pudding') { const g = x.createRadialGradient(n.x, n.y, 2, n.x, n.y, 24); g.addColorStop(0, 'rgba(255,204,77,.45)'); g.addColorStop(1, 'rgba(255,204,77,.08)'); x.fillStyle = g; x.beginPath(); x.arc(n.x, n.y, 24, 0, 6.28); x.fill(); for (let k = 0; k < 4; k++) { x.fillStyle = '#4fd1ff'; x.beginPath(); x.arc(n.x + Math.cos(k * 1.6 + n.y) * 12, n.y + Math.sin(k * 1.6 + n.x) * 12, 1.8, 0, 6.28); x.fill(); } }
      else { x.strokeStyle = 'rgba(79,209,255,.12)'; x.beginPath(); x.arc(n.x, n.y, 22, 0, 6.28); x.stroke(); x.fillStyle = '#ffcc4d'; x.beginPath(); x.arc(n.x, n.y, 2.4, 0, 6.28); x.fill(); }
    }
    // source
    x.fillStyle = '#5c6890'; x.fillRect(0, H / 2 - 30, 14, 60); x.font = '700 18px Caveat'; x.fillStyle = '#ffcc4d'; x.fillText('radium source', 18, H / 2 - 38);
    for (const a of A) {
      if (a.done) continue;
      for (let s = 0; s < 3; s++) {
        if (mode === 'nucleus') { for (const n of nuclei) { const dx = a.x - n.x, dy = a.y - n.y, d2 = dx * dx + dy * dy; if (d2 < 484) { const d = Math.sqrt(Math.max(d2, 4)); const f = 12 / (d * d * d); a.vx += dx * f / 3; a.vy += dy * f / 3; } } }
        else if (a.x > 400 && a.x < 500 && Math.random() < .02) a.vy += (Math.random() - .5) * .15;
        a.x += a.vx / 3; a.y += a.vy / 3;
      }
      a.tr.push([a.x, a.y]); if (a.tr.length > 40) a.tr.shift();
      x.strokeStyle = 'rgba(255,95,109,.5)'; x.lineWidth = 1.5; x.beginPath(); a.tr.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      x.fillStyle = '#ff5f6d'; x.beginPath(); x.arc(a.x, a.y, 3, 0, 6.28); x.fill();
      if (a.x > W + 5 || a.x < -5 || a.y < -5 || a.y > H + 5) { a.done = true; const ang = Math.abs(Math.atan2(a.vy, a.vx)) * 180 / Math.PI; if (ang < 20) st.thru++; else if (ang < 90) st.big++; else st.back++; }
    }
    while (A.length && A[0].done) A.shift();
    for (const k in out) out[k].textContent = st[k];
  });
})();

/* ════ FIG 5: scale model ════ */
(() => {
  const opts = [
    { obj: 'peppercorn', nd: '2 mm', ad: '200 m', place: 'a cricket stadium', note: 'The peppercorn sits on the centre of the pitch. The electrons are out among the top rows of seats, and everything between is cloud.' },
    { obj: 'football', nd: '22 cm', ad: '22 km', place: 'a whole city', note: 'Put a football in the middle of a city and the atom\'s edge runs through the suburbs 11 km away in every direction.' },
    { obj: 'hot-air balloon', nd: '20 m', ad: '2,000 km', place: 'most of India', note: 'Park the balloon in Nagpur, near the middle of India, and the electron cloud stretches roughly a thousand kilometres to each side.' }
  ];
  const st = $('#scale-stage'), rd = $('#scale-read'); let anim;
  function show(i) {
    const o = opts[i]; cancelAnimationFrame(anim);
    const t0 = performance.now();
    const icons = ['<circle r="10" fill="#3a2a1a"/><circle cx="-3" cy="-3" r="3" fill="#7a5a3a"/>', '<circle r="12" fill="#fff" stroke="#151829" stroke-width="2"/><path d="M-4 -4 l8 0 l3 6 l-7 5 l-7 -5z" fill="#151829"/>', '<path d="M0 -14 a12 12 0 1 1 -0.1 0z" fill="#ff5f6d"/><path d="M-5 9 L-3 15 L3 15 L5 9" stroke="#151829" fill="none"/><rect x="-3" y="15" width="6" height="4" fill="#7a5a3a"/>'];
    function f(t) {
      const k = clamp((t - t0) / 2400, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const R = lerp(30, 150, e), objS = lerp(4, .25, e);
      st.innerHTML = `<svg viewBox="-400 -170 800 340" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="sc"><stop offset="0" stop-color="#4fd1ff" stop-opacity=".05"/><stop offset=".85" stop-color="#4fd1ff" stop-opacity=".25"/><stop offset="1" stop-color="#4fd1ff" stop-opacity="0"/></radialGradient></defs>
      <circle r="${R * 1.05}" fill="url(#sc)"/><circle r="${R}" fill="none" stroke="#4fd1ff" stroke-width="1.5" stroke-dasharray="4 6"/>
      ${[0, 1, 2].map(j => { const a = t / 900 + j * 2.1; return `<circle cx="${Math.cos(a) * R * .95}" cy="${Math.sin(a) * R * .95}" r="4" fill="#4fd1ff"/>`; }).join('')}
      <g transform="scale(${objS})">${icons[i]}</g>
      <text x="0" y="${-R - 12}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#d6452f">edge of the atom: ${o.ad} across</text>
      <text x="${R + 20}" y="6" font-family="Caveat" font-weight="700" font-size="22" fill="#151829">${e > .6 ? '← the ' + o.obj + ' is in here' : ''}</text>
      <text x="-380" y="150" font-family="Manrope" font-weight="700" font-size="14" fill="#454a66">${o.obj} (${o.nd}) · atom ≈ ${o.place}</text></svg>`;
      if (k < 1 || true) anim = requestAnimationFrame(f);
    }
    anim = requestAnimationFrame(f);
    rd.innerHTML = `Nucleus = <b>${o.obj}</b>, so the atom is about <b>${o.ad}</b> across: ${o.place}. ${o.note}`;
  }
  $$('#fig-scale .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-scale .seg').forEach(s => s.classList.toggle('on', s === b)); show(+b.dataset.n); }));
  new IntersectionObserver(e => { if (e[0].isIntersecting) show(0); else cancelAnimationFrame(anim); }).observe(st);
})();

/* ════ FIG 6: humanity compressed ════ */
(() => {
  const r = $('#r-people'), sc = $('#cube-scene'), rd = $('#cube-read');
  sc.innerHTML = '<div class="cube">' + '<i></i>'.repeat(6) + '</div>';
  const cube = $('.cube', sc);
  const fmtN = n => n >= 1e9 ? (n / 1e9).toFixed(n < 1e10 ? 1 : 0).replace('.0', '') + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(0) + ' million' : n >= 1e3 ? Math.round(n / 1e3) + ' thousand' : Math.round(n).toLocaleString();
  function upd() {
    const n = Math.pow(10, +r.value / 100 * Math.log10(8e9));
    const vol = n * 62 / 2.3e17 * 1e6; // cm³
    const side = Math.cbrt(vol);
    cube.style.setProperty('--s', Math.max(3, 90 * Math.cbrt(n / 8e9)) + 'px');
    $('#o-people').textContent = fmtN(n);
    const cmp = vol < 1e-6 ? 'smaller than a speck of dust' : vol < 1e-3 ? 'about a speck of dust' : vol < .01 ? 'about a grain of sand' : vol < .2 ? 'about a grain of rice' : vol < 1 ? 'about a pea' : 'about a sugar cube';
    const mass = n * 62;
    rd.innerHTML = `<b>${vol < .001 ? vol.toExponential(1).replace('e', ' × 10^') : vol.toFixed(vol < 1 ? 3 : 1)} cm³</b>${cmp}, weighing ${mass >= 1e9 ? (mass / 1e9).toFixed(0) + ' million tonnes' : mass >= 1e3 ? Math.round(mass / 1e3).toLocaleString() + ' tonnes' : Math.round(mass) + ' kg'}.`;
  }
  r.addEventListener('input', upd); upd();
})();

/* ════ element data ════ */
const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NAME = 'Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson'.split(' ');
function pos(z) { // [row, col] 1-based, f-block in rows 9/10
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  const P = [[3, 10, 2], [11, 18, 3], [19, 36, 4], [37, 54, 5], [55, 86, 6], [87, 118, 7]];
  for (const [a, b, row] of P) if (z >= a && z <= b) {
    const i = z - a;
    if (row <= 3) return [row, i < 2 ? i + 1 : i + 11];
    if (row <= 5) return [row, i + 1];
    if (i < 2) return [row, i + 1];
    if (i <= 16) return [row + 3, i + 1]; // f-block La..Lu / Ac..Lr → cols 3..17
    return [row, i - 14 + 1];
  }
}
const FAM = { alkali: [3, 11, 19, 37, 55, 87], earth: [4, 12, 20, 38, 56, 88], metalloid: [5, 14, 32, 33, 51, 52], nonmetal: [1, 6, 7, 8, 15, 16, 34], halogen: [9, 17, 35, 53, 85, 117], noble: [2, 10, 18, 36, 54, 86, 118], post: [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116] };
function family(z) { for (const k in FAM) if (FAM[k].includes(z)) return k; if (z >= 57 && z <= 71) return 'lanth'; if (z >= 89 && z <= 103) return 'actin'; return 'trans'; }
const FAMC = { alkali: ['#ff7a7a', 'Alkali metals', 'One lonely outer electron they badly want to lose. Soft, shiny and violently reactive.'], earth: ['#ffb36b', 'Alkaline earth metals', 'Two outer electrons to give away. Reactive, but less wild than their neighbours.'], trans: ['#ffd86b', 'Transition metals', 'The workhorse metals. Their outer electrons sit in the d orbitals, which gives them strength, colour and magnetism.'], post: ['#9be0a0', 'Other metals', 'Softer, weaker metals like aluminium, tin and lead.'], metalloid: ['#6fe0cf', 'Metalloids', 'Half metal, half not. Silicon here is the heart of every computer chip.'], nonmetal: ['#7cc4ff', 'Reactive non-metals', 'The elements of life: hydrogen, carbon, nitrogen, oxygen, phosphorus, sulfur.'], halogen: ['#b49bff', 'Halogens', 'One electron short of a full shell, and desperate to grab one. Fierce reactors.'], noble: ['#ff9be0', 'Noble gases', 'Full outer shells: nothing to give, nothing to take. They barely react with anything.'], lanth: ['#d2c3a0', 'Lanthanides', 'The “rare earths”: in your phone\'s magnets, screens and speakers.'], actin: ['#e0a0a0', 'Actinides', 'All radioactive. Uranium and plutonium live here.'] };
const GAS = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86], LIQ = [35, 80];
function state(z) { return z > 100 ? 'unknown' : GAS.includes(z) ? 'gas' : LIQ.includes(z) ? 'liquid' : 'solid'; }
function shells(e) { // aufbau, grouped by n
  const sub = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]];
  const s = []; for (const [n, cap] of sub) { if (e <= 0) break; const k = Math.min(cap, e); s[n - 1] = (s[n - 1] || 0) + k; e -= k; }
  return Array.from(s, v => v || 0);
}
function valence(z) { const [, col] = pos(z); if (z === 2) return 2; if (col === 1 || col === 2) return col; if (col >= 13 && (z < 57 || z > 71) && (z < 89 || z > 103)) return col - 10; return null; }
const NOTE = { 1: 'The simplest atom: one proton, one electron. About 62% of the atoms in your body are hydrogen, and nearly three-quarters of the ordinary matter in the universe.', 2: 'So aloof it was discovered in the Sun before it was found on Earth.', 6: 'Can bond to four other atoms at once and form endless chains and rings. That\'s why it\'s the backbone of life.', 7: 'Makes up 78% of the air you breathe.', 8: 'The most common element in your body by weight, and in the Earth\'s crust.', 10: 'Glows orange-red in a sign and does nothing else. A full shell, perfectly content.', 11: 'One spare electron. Drop it in water and it fizzes and can catch fire.', 14: 'Sand, glass, and every computer chip.', 17: 'One electron short. A poison gas on its own; table salt when paired with sodium.', 20: 'Your bones and teeth.', 26: 'The end of the line for fusion in stars. Also what makes your blood red.', 29: 'Turns flames blue-green.', 47: 'Conducts electricity better than any other element.', 79: 'Its colour comes from Einstein: relativity changes how its inner electrons move, which shifts the light it absorbs toward blue, leaving it yellow.', 80: 'A metal that is liquid at room temperature.', 82: 'The heaviest truly stable element.', 92: 'The heaviest element found in large amounts in nature. Its nucleus can split.', 118: 'The heaviest element ever made: a few atoms, each lasting under a millisecond.' };
const ORIGIN = { bb: ['#ffd86b', 'Big Bang', 'Made in the first few minutes of the universe, 13.8 billion years ago.'], cr: ['#ff9be0', 'Cosmic rays', 'Chipped off bigger atoms by high-speed cosmic rays smashing through space.'], low: ['#7cc4ff', 'Dying small stars', 'Made in stars like the Sun near the end of their lives, and puffed out into space.'], big: ['#ff7a7a', 'Exploding big stars', 'Forged inside massive stars and blasted out when they explode as supernovae.'], wd: ['#9be0a0', 'Exploding white dwarfs', 'Made when a dead white dwarf star blows itself apart.'], ns: ['#b49bff', 'Merging neutron stars', 'Forged in the collision of two neutron stars, the most violent events since the Big Bang.'], decay: ['#c9c3b8', 'Radioactive decay', 'Exist only briefly, made as heavier radioactive atoms break down.'], human: ['#555c80', 'Made by humans', 'Never found in nature in useful amounts; made in reactors and accelerators.'] };
function origin(z) {
  if (z <= 2) return 'bb'; if (z === 3) return 'cr'; if (z <= 5) return 'cr'; if (z <= 7) return 'low';
  if (z <= 24) return 'big'; if (z <= 28) return 'wd'; if (z <= 37) return 'big';
  const s = [38, 39, 40, 41, 42, 48, 49, 50, 56, 57, 58, 59, 60, 72, 73, 74, 80, 81, 82, 83];
  const r = [44, 45, 46, 47, 51, 52, 53, 54, 55, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 75, 76, 77, 78, 79, 90, 92];
  if (s.includes(z)) return 'low'; if (r.includes(z)) return 'ns'; if (z === 43 || z === 61) return 'human';
  if (z <= 91) return 'decay'; return 'human';
}
function bohrSVG(e, size = 200) {
  const sh = shells(e), n = sh.length; const R0 = 22, step = (size / 2 - R0 - 6) / Math.max(1, n);
  let g = `<svg viewBox="${-size / 2} ${-size / 2} ${size} ${size}"><circle r="${R0 - 6}" fill="#ff5f6d"/>`;
  sh.forEach((c, i) => { const R = R0 + step * (i + .7); g += `<circle r="${R}" fill="none" stroke="#4fd1ff44"/><g><animateTransform attributeName="transform" type="rotate" from="0" to="${i % 2 ? -360 : 360}" dur="${8 + i * 4}s" repeatCount="indefinite"/>`; for (let k = 0; k < c; k++) { const a = k / c * 6.28; g += `<circle cx="${(Math.cos(a) * R).toFixed(1)}" cy="${(Math.sin(a) * R).toFixed(1)}" r="${c > 18 ? 2.2 : 3.4}" fill="#4fd1ff"/>`; } g += '</g>'; });
  return g + '</svg>';
}

/* ════ FIG 7: build an atom ════ */
(() => {
  const STABLE = { 1: [0, 1], 2: [1, 2], 3: [3, 4], 4: [5], 5: [5, 6], 6: [6, 7], 7: [7, 8], 8: [8, 9, 10], 9: [10], 10: [10, 11, 12], 11: [12], 12: [12, 13, 14], 13: [14], 14: [14, 15, 16], 15: [16], 16: [16, 17, 18, 20], 17: [18, 20], 18: [18, 20, 22], 19: [20, 22], 20: [20, 22, 23, 24, 26, 28] };
  const SPECIAL = { '1-1': 'Ordinary hydrogen, also called protium.', '1-2': 'Deuterium, “heavy hydrogen.” Water made with it is called heavy water.', '1-3': 'Tritium: radioactive, half-life 12.3 years. Used in glowing watch dials.', '6-6': 'Carbon-12, the most common carbon, and the standard for atomic weights.', '6-8': 'Carbon-14: radioactive, half-life 5,730 years. The clock behind radiocarbon dating.', '2-2': 'Helium-4: the second most common atom in the universe. An alpha particle is just this nucleus.', '8-8': 'Oxygen-16, the kind you\'re breathing.', '26-30': 'Iron-56, one of the most tightly bound nuclei of all.' };
  const S = { p: 1, n: 0, e: 1 };
  const svg = $('#build-svg'), tile = $('#b-tile'), facts = $('#b-facts');
  // nucleon packing positions (golden spiral)
  const spots = []; for (let i = 0; i < 100; i++) { const r = 7.2 * Math.sqrt(i), a = i * 2.39996; spots.push([r * Math.cos(a), r * Math.sin(a)]); }
  function render(pop) {
    const z = S.p, A = S.p + S.n, ch = S.p - S.e;
    let nuc = []; let pi = 0, ni = 0; for (let i = 0; i < A; i++) { const isP = (pi / Math.max(1, S.p)) <= (ni / Math.max(1, S.n)) ? pi < S.p : ni >= S.n; nuc.push(isP); isP ? pi++ : ni++; }
    const sh = shells(S.e);
    let g = `<defs><radialGradient id="bp"><stop offset="0" stop-color="#ffb0b7"/><stop offset="1" stop-color="#e83a4a"/></radialGradient><radialGradient id="bn"><stop offset="0" stop-color="#dfe5f5"/><stop offset="1" stop-color="#7c88aa"/></radialGradient></defs>`;
    sh.forEach((c, i) => { const R = 62 + i * 40; g += `<circle cx="210" cy="210" r="${R}" fill="none" stroke="#4fd1ff33" stroke-dasharray="3 5"/><g><animateTransform attributeName="transform" type="rotate" from="0 210 210" to="${i % 2 ? -360 : 360} 210 210" dur="${7 + i * 3}s" repeatCount="indefinite"/>`; for (let k = 0; k < c; k++) { const a = k / c * 6.28; g += `<circle cx="${(210 + Math.cos(a) * R).toFixed(1)}" cy="${(210 + Math.sin(a) * R).toFixed(1)}" r="6" fill="#4fd1ff" style="filter:drop-shadow(0 0 4px #4fd1ff)"/>`; } g += '</g>'; });
    g += `<g>${nuc.map((p, i) => `<circle cx="${210 + spots[i][0]}" cy="${210 + spots[i][1]}" r="7.5" fill="url(#${p ? 'bp' : 'bn'})" stroke="#0a0c18" stroke-width="1"/>`).reverse().join('')}<animateTransform attributeName="transform" type="translate" values="0 0;.6 -.4;-.5 .5;0 0" dur=".4s" repeatCount="indefinite"/></g>`;
    svg.innerHTML = g;
    tile.innerHTML = `<span class="bn">${z}</span><span class="bs">${SYM[z - 1]}</span><span class="bnm">${NAME[z - 1]}</span><span class="bm">mass ${A}</span>`;
    tile.style.borderColor = FAMC[family(z)][0];
    if (pop) { tile.classList.remove('pop'); void tile.offsetWidth; tile.classList.add('pop'); }
    const L = [];
    L.push([`<b>${NAME[z - 1]}-${A}</b>: ${z} proton${z > 1 ? 's' : ''} make it ${NAME[z - 1].toLowerCase()}, whatever else you change.`, '']);
    const key = z + '-' + S.n; if (SPECIAL[key]) L.push([SPECIAL[key], '']);
    let stable; if (z <= 20) stable = STABLE[z].includes(S.n); else { const nst = z + .0062 * z * z; stable = Math.abs(S.n - nst) <= 1 + z / 25; }
    if (A === 1 && z === 1) stable = true;
    L.push(stable ? [z <= 20 ? 'Stable nucleus. It will last forever.' : 'Near the “valley of stability” (rough guide for heavy atoms).', 'good'] : [S.n < z * .8 && z > 1 ? 'Too few neutrons: the protons\' repulsion wins and this nucleus would quickly decay.' : 'Unstable: the wrong mix of neutrons and protons. This nucleus would decay.', 'warn']);
    L.push(ch === 0 ? ['Neutral: electrons balance protons.', ''] : [`Charge ${ch > 0 ? '+' : '−'}${Math.abs(ch)}: an ${ch > 0 ? 'positive' : 'negative'} ion (${ch > 0 ? 'lost' : 'gained'} ${Math.abs(ch)} electron${Math.abs(ch) > 1 ? 's' : ''}).`, '']);
    const outer = sh[sh.length - 1] || 0; if (S.e) L.push([`Outer shell holds ${outer} electron${outer === 1 ? '' : 's'}. ${[2, 10, 18, 36].includes(S.e) ? 'Full shells: chemically content, like a noble gas.' : ''}`, '']);
    facts.innerHTML = L.map(([t, c]) => `<li class="${c}">${t}</li>`).join('');
    $('#b-p').textContent = S.p; $('#b-n').textContent = S.n; $('#b-e').textContent = S.e;
  }
  $$('.b-row button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k, d = +b.dataset.d; const old = S.p;
    S[k] = k === 'p' ? clamp(S.p + d, 1, 36) : k === 'n' ? clamp(S.n + d, 0, 50) : clamp(S.e + d, 0, Math.min(40, S.p + 3));
    if (S.e > S.p + 3) S.e = S.p + 3;
    render(S.p !== old);
  }));
  $$('.b-quick button').forEach(b => b.addEventListener('click', () => { const [p, n, e] = b.dataset.q.split(',').map(Number); Object.assign(S, { p, n, e }); render(true); }));
  render();
})();

/* ════ FIG 8: strong vs electric ════ */
(() => {
  const svg = $('#strong'), r = $('#r-dist'), rd = $('#strong-read');
  const Fe = d => 230 / (d * d);
  const Fs = d => { const a = 9000 * Math.exp(-d / .45); const core = d < .7 ? 3000 * (Math.pow(.7 / d, 6) - 1) : 0; return a - core; }; // + = attraction
  function upd() {
    const d = lerp(.45, 4, +r.value / 100);
    $('#o-dist').textContent = d.toFixed(1) + ' fm';
    const e = Fe(d), s = Fs(d), net = s - e;
    const sep = 60 + d * 55, cx = 320;
    const len = v => clamp(Math.log10(Math.abs(v) + 1) * 34, 0, 120);
    const pA = cx - sep / 2, pB = cx + sep / 2;
    const glow = s > 0 && d < 2.6 ? Math.min(1, s / 800) : 0;
    svg.innerHTML = `<defs><marker id="ar1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff5f6d"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffcc4d"/></marker><radialGradient id="sp"><stop offset="0" stop-color="#ffb0b7"/><stop offset="1" stop-color="#e83a4a"/></radialGradient></defs>
      ${glow ? `<path d="M${pA} 130 Q${cx} ${130 - 30 * glow} ${pB} 130 M${pA} 130 Q${cx} ${130 + 30 * glow} ${pB} 130" stroke="#ffcc4d" stroke-opacity="${glow}" stroke-width="3" fill="none" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" from="0" to="22" dur=".6s" repeatCount="indefinite"/></path>` : ''}
      <line x1="${pA - 30}" y1="100" x2="${pA - 30 - len(e)}" y2="100" stroke="#ff5f6d" stroke-width="5" marker-end="url(#ar1)"/><line x1="${pB + 30}" y1="100" x2="${pB + 30 + len(e)}" y2="100" stroke="#ff5f6d" stroke-width="5" marker-end="url(#ar1)"/>
      ${s > 0 ? `<line x1="${pA - 30 - len(s) * .0 - 0}" y1="162" x2="${pA - 30 + Math.min(len(s), sep / 2 - 10) * 0 + 0}" y2="162" stroke="none"/><line x1="${pA - 70 - len(s)}" y1="162" x2="${pA - 34}" y2="162" stroke="#ffcc4d" stroke-width="5" marker-end="url(#ar2)"/><line x1="${pB + 70 + len(s)}" y1="162" x2="${pB + 34}" y2="162" stroke="#ffcc4d" stroke-width="5" marker-end="url(#ar2)"/>` : `<line x1="${pA - 30}" y1="162" x2="${pA - 30 - len(-s)}" y2="162" stroke="#ffcc4d" stroke-width="5" marker-end="url(#ar2)"/><line x1="${pB + 30}" y1="162" x2="${pB + 30 + len(-s)}" y2="162" stroke="#ffcc4d" stroke-width="5" marker-end="url(#ar2)"/>`}
      <circle cx="${pA}" cy="130" r="26" fill="url(#sp)"/><circle cx="${pB}" cy="130" r="26" fill="url(#sp)"/><text x="${pA}" y="138" text-anchor="middle" font-family="Syne" font-weight="800" font-size="22" fill="#fff">+</text><text x="${pB}" y="138" text-anchor="middle" font-family="Syne" font-weight="800" font-size="22" fill="#fff">+</text>
      <text x="20" y="40" font-family="Manrope" font-weight="700" font-size="14" fill="#ff8a95">electric push: ${Math.round(e)} N</text>
      <text x="20" y="62" font-family="Manrope" font-weight="700" font-size="14" fill="#ffcc4d">strong force: ${s > 0 ? 'pull ' + Math.round(s) : 'push ' + Math.round(-s)} N</text>
      <rect x="20" y="230" width="600" height="44" rx="12" fill="${net > 0 ? 'rgba(255,204,77,.12)' : 'rgba(255,95,109,.12)'}"/>
      <text x="320" y="258" text-anchor="middle" font-family="Syne" font-weight="800" font-size="18" fill="${net > 0 ? '#ffcc4d' : '#ff8a95'}">${d < .7 ? 'Too close: a hard repulsive core keeps them apart' : net > 0 ? 'The strong force wins: they stick' : 'The electric push wins: they fly apart'}</text>`;
    rd.innerHTML = d < .7 ? 'Even the strong force has a limit: squeeze nucleons too close and it turns repulsive. That\'s why nuclei don\'t collapse into a point.' : net > 0 ? `At <b>${d.toFixed(1)} fm</b> the strong force is ${(s / e).toFixed(0)}× stronger than the electric push. Like touching magnets, it only works up close.` : `At <b>${d.toFixed(1)} fm</b> the strong force has faded to almost nothing, and the electric repulsion takes over. Step back just a couple of proton-widths and the glue is gone.`;
  }
  r.addEventListener('input', upd); upd();
})();

/* ════ FIG 9: proton mass ════ */
(() => {
  const el = $('#proton-ill');
  el.innerHTML = `<svg viewBox="0 0 400 220"><defs><radialGradient id="pg"><stop offset="0" stop-color="#a78bfa" stop-opacity=".35"/><stop offset="1" stop-color="#4fd1ff" stop-opacity=".05"/></radialGradient></defs><circle cx="200" cy="110" r="100" fill="url(#pg)" stroke="#a78bfa88" stroke-width="2"/><g id="gl"></g><g id="qk"></g><text x="320" y="40" font-family="Caveat" font-weight="700" font-size="22" fill="#ffcc4d">the quarks: tiny</text><text x="300" y="200" font-family="Caveat" font-weight="700" font-size="22" fill="#4fd1ff">the motion + glue: everything else</text></svg>`;
  const qk = $('#qk', el), gl = $('#gl', el);
  const Q = [{ c: '#ff4d4d', l: 'u', ph: 0 }, { c: '#4dff88', l: 'u', ph: 2 }, { c: '#4d8dff', l: 'd', ph: 4 }];
  whenVisible(el, t => {
    const P = Q.map((q, i) => [200 + Math.cos(t / 260 + q.ph) * 55 + Math.sin(t / 97 + i) * 18, 110 + Math.sin(t / 310 + q.ph * 1.3) * 50 + Math.cos(t / 83 + i) * 14]);
    qk.innerHTML = P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${Q[i].c}"/><text x="${p[0]}" y="${p[1] + 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#0a0c18">${Q[i].l}</text>`).join('');
    gl.innerHTML = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => { const [x1, y1] = P[a], [x2, y2] = P[b]; let d = `M${x1} ${y1}`; for (let k = 1; k <= 12; k++) { const f = k / 12, mx = lerp(x1, x2, f), my = lerp(y1, y2, f), nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1, w = Math.sin(k * 1.6 + t / 60) * 6; d += ` L${(mx + nx / L * w).toFixed(1)} ${(my + ny / L * w).toFixed(1)}`; } return `<path d="${d}" stroke="#ffcc4d" stroke-width="2" fill="none" opacity=".8"/>`; }).join('');
  });
})();

/* ════ FIG 10: squeeze hydrogen ════ */
(() => {
  const c = $('#sq-cv'); const { x, w: W, h: H } = fitCanvas(c);
  const plot = $('#sq-plot'), rr = $('#r-r'), rd = $('#sq-read');
  const K = 3.81, U = 14.4; // eV·Å², eV·Å
  const rOf = v => lerp(.15, 2, v / 100);
  const X0 = 50, X1 = 420, Ymid = 140, ys = 4; // eV → px
  const sx = r => X0 + (r - .15) / 1.85 * (X1 - X0), sy = E => clamp(Ymid - E * ys, 8, 272);
  let pk = '', pp = '', pt = ''; for (let r = .15; r <= 2.001; r += .01) { const ke = K / (r * r), pe = -U / r; pk += (pk ? 'L' : 'M') + sx(r).toFixed(1) + ' ' + sy(ke).toFixed(1); pp += (pp ? 'L' : 'M') + sx(r).toFixed(1) + ' ' + sy(pe).toFixed(1); pt += (pt ? 'L' : 'M') + sx(r).toFixed(1) + ' ' + sy(ke + pe).toFixed(1); }
  let R = .53;
  function upd() {
    R = rOf(+rr.value); $('#o-r').textContent = R.toFixed(2) + ' Å';
    const ke = K / (R * R), pe = -U / R, tot = ke + pe;
    plot.innerHTML = `<line x1="${X0}" x2="${X1}" y1="${Ymid}" y2="${Ymid}" stroke="#4a5288"/><line x1="${X0}" x2="${X0}" y1="8" y2="272" stroke="#4a5288"/>
      <path d="${pk}" fill="none" stroke="#ff5f6d" stroke-width="2.2"/><path d="${pp}" fill="none" stroke="#4fd1ff" stroke-width="2.2"/><path d="${pt}" fill="none" stroke="#ffcc4d" stroke-width="3.5"/>
      <line x1="${sx(.529)}" x2="${sx(.529)}" y1="8" y2="272" stroke="#5be3a4" stroke-dasharray="4 4" opacity=".6"/><text x="${sx(.529) + 4}" y="268" font-family="Manrope" font-size="11" fill="#5be3a4">real hydrogen</text>
      <circle cx="${sx(R)}" cy="${sy(tot)}" r="7" fill="#ffcc4d" stroke="#0a0c18" stroke-width="2"/>
      <text x="${X1}" y="26" text-anchor="end" font-family="Manrope" font-weight="700" font-size="12" fill="#ff8a95">jiggle energy (uncertainty)</text>
      <text x="${X1}" y="250" text-anchor="end" font-family="Manrope" font-weight="700" font-size="12" fill="#7fdcff">electric energy (attraction)</text>
      <text x="${X1}" y="${sy(-6.8) - 8}" text-anchor="end" font-family="Manrope" font-weight="800" font-size="12" fill="#ffcc4d">total</text>
      <text x="${X0 - 6}" y="16" text-anchor="end" font-family="JetBrains Mono" font-size="10" fill="#7d83a3">+E</text><text x="${X0 - 6}" y="270" text-anchor="end" font-family="JetBrains Mono" font-size="10" fill="#7d83a3">−E</text>
      <text x="${X1}" y="${Ymid - 6}" text-anchor="end" font-family="Manrope" font-size="11" fill="#7d83a3">bigger atom →</text>`;
    rd.innerHTML = Math.abs(R - .53) < .06 ? `<b>Total energy ${tot.toFixed(1)} eV: the lowest possible.</b> Right here, at the real size of hydrogen, the atom is happiest. Squeeze it and the jiggle costs too much; let it swell and it loses the electric attraction.`
      : R < .53 ? `Squeezed to ${R.toFixed(2)} Å: the electron's jiggle energy is <b>${ke.toFixed(0)} eV</b>. The total (${tot.toFixed(1)} eV) is higher than at the balance point, so the atom pushes back out.`
      : `Swollen to ${R.toFixed(2)} Å: the electron is lazy but too far from the proton. Total ${tot.toFixed(1)} eV, worse than the balance point, so it's pulled back in.`;
  }
  rr.addEventListener('input', upd); upd();
  const dots = Array.from({ length: 160 }, () => ({ a: Math.random() * 6.28, r: Math.random(), v: Math.random() * 6.28 }));
  whenVisible(c, (t) => {
    x.clearRect(0, 0, W, H);
    const pr = 30 + R * 70; const speed = .02 / (R * R);
    const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, pr * 1.3); g.addColorStop(0, 'rgba(79,209,255,.35)'); g.addColorStop(1, 'rgba(79,209,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(W / 2, H / 2, pr * 1.3, 0, 6.28); x.fill();
    dots.forEach(d => { d.a += (Math.random() - .5) * speed * 6; d.v += speed * 3; const rr2 = Math.sqrt(-Math.log(1 - d.r * .95)) * pr * .55 * (1 + .08 * Math.sin(d.v)); x.fillStyle = 'rgba(160,230,255,.75)'; x.beginPath(); x.arc(W / 2 + Math.cos(d.a) * rr2, H / 2 + Math.sin(d.a) * rr2, 1.6, 0, 6.28); x.fill(); });
    x.fillStyle = '#ff5f6d'; x.beginPath(); x.arc(W / 2, H / 2, 6, 0, 6.28); x.fill();
    x.font = '700 18px Caveat'; x.fillStyle = '#ffcc4d'; x.fillText(R < .4 ? 'squeezed: jiggling furiously!' : R > .9 ? 'loose and lazy' : 'just right', 14, 26);
  });
})();

/* ════ FIG 11: waves on a ring ════ */
(() => {
  const svg = $('#ringwave'), r = $('#r-wn'), rd = $('#ring-read');
  const R0 = 120; let t0 = 0;
  whenVisible(svg, (t) => {
    const n = +r.value / 100; $('#o-wn').textContent = n.toFixed(2);
    const K = 6; let re = 0, im = 0; for (let k = 0; k < K; k++) { re += Math.cos(2 * Math.PI * n * k); im += Math.sin(2 * Math.PI * n * k); }
    const amp = Math.hypot(re, im) / K;
    const fits = amp > .985;
    let ghosts = '';
    for (let k = 0; k < 3 && !fits; k++) { let d = ''; for (let i = 0; i <= 180; i++) { const th = i / 180 * 2 * Math.PI; const y = 18 * Math.cos(n * (th + 2 * Math.PI * k) - t / 300); const rr = R0 + y; d += (i ? 'L' : 'M') + (200 + Math.cos(th - Math.PI / 2) * rr).toFixed(1) + ' ' + (200 + Math.sin(th - Math.PI / 2) * rr).toFixed(1); } ghosts += `<path d="${d}" fill="none" stroke="#a78bfa" stroke-width="1.2" opacity=".35"/>`; }
    let d = ''; for (let i = 0; i <= 360; i++) { const th = i / 360 * 2 * Math.PI; const y = 22 * amp * Math.cos(n * th - t / 300); const rr = R0 + y; d += (i ? 'L' : 'M') + (200 + Math.cos(th - Math.PI / 2) * rr).toFixed(1) + ' ' + (200 + Math.sin(th - Math.PI / 2) * rr).toFixed(1); }
    svg.innerHTML = `<circle cx="200" cy="200" r="${R0}" fill="none" stroke="#15182922" stroke-dasharray="3 5"/>${ghosts}<path d="${d}" fill="none" stroke="${fits ? '#d6452f' : '#7d83a3'}" stroke-width="${fits ? 4 : 2.5}"/><circle cx="200" cy="200" r="10" fill="#ff5f6d"/>${fits ? `<text x="200" y="40" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="28" fill="#d6452f">it fits! allowed ✓</text>` : `<text x="200" y="40" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="26" fill="#7d83a3">doesn't close: cancels itself</text>`}`;
    rd.innerHTML = fits ? `<b>${Math.round(n)} whole wave${Math.round(n) > 1 ? 's' : ''}</b> fit around: the wave meets itself perfectly and keeps reinforcing. This is an allowed state, with its own energy.` : `<b>${n.toFixed(2)} waves</b> don't fit. Each trip round lands out of step with the last (the faint lines), and they wash each other out. Not allowed.`;
  });
})();

/* ════ FIG 12: orbital clouds ════ */
(() => {
  const c = $('#orb'); const { x, w: W, h: H } = fitCanvas(c);
  const F = {
    '1s': [(X, Y, Z, r) => Math.exp(-r), 5, 'The simplest orbital: a fuzzy ball, densest at the centre. Hydrogen\'s electron lives here when it\'s calm.'],
    '2s': [(X, Y, Z, r) => (2 - r) * Math.exp(-r / 2), 14, 'A ball with a ball inside it. See the empty shell between? The wave has a “node” there: a place the electron is never found.'],
    '2p': [(X, Y, Z, r) => Z * Math.exp(-r / 2), 13, 'A dumbbell. Two lobes with opposite signs of the wave (the colours), and a flat plane between where the electron never is. There are three of these, pointing along x, y and z.'],
    '3p': [(X, Y, Z, r) => Z * (6 - r) * Math.exp(-r / 3), 22, 'A bigger dumbbell, with an extra node tucked inside each lobe.'],
    '3d': [(X, Y, Z, r) => X * Y * Math.exp(-r / 3), 22, 'A four-leaf clover. d orbitals like this are why transition metals like copper and iron are coloured and magnetic.'],
    '3dz': [(X, Y, Z, r) => (3 * Z * Z - r * r) * Math.exp(-r / 3), 24, 'The strangest one: a dumbbell threaded through a doughnut.']
  };
  let pts = [], key = '1s', rotY = .6, rotX = .35, drag = null, auto = true;
  function sample(k) {
    const [f, L] = F[k]; let max = 0; for (let i = 0; i < 20000; i++) { const X = (Math.random() * 2 - 1) * L, Y = (Math.random() * 2 - 1) * L, Z = (Math.random() * 2 - 1) * L; const v = f(X, Y, Z, Math.hypot(X, Y, Z)); max = Math.max(max, v * v); }
    pts = []; let tries = 0; while (pts.length < 5000 && tries < 600000) { tries++; const X = (Math.random() * 2 - 1) * L, Y = (Math.random() * 2 - 1) * L, Z = (Math.random() * 2 - 1) * L; const v = f(X, Y, Z, Math.hypot(X, Y, Z)); if (Math.random() * max < v * v) pts.push([X / L, Y / L, Z / L, v > 0]); }
    $('#orb-read').textContent = F[k][2];
  }
  $$('#fig-orb .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-orb .seg').forEach(s => s.classList.toggle('on', s === b)); key = b.dataset.o; sample(key); }));
  c.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; auto = false; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!drag) return; rotY += (e.clientX - drag[0]) * .01; rotX += (e.clientY - drag[1]) * .01; drag = [e.clientX, e.clientY]; });
  c.addEventListener('pointerup', () => { drag = null; setTimeout(() => auto = true, 2500); });
  sample(key);
  whenVisible(c, () => {
    if (auto) rotY += .006;
    x.fillStyle = 'rgba(7,9,23,1)'; x.fillRect(0, 0, W, H);
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx2 = Math.cos(rotX), sx2 = Math.sin(rotX), S = Math.min(W, H) * .46;
    x.globalCompositeOperation = 'lighter';
    for (const [X, Y, Z, pos] of pts) {
      const x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy; const y1 = Y * cx2 - z1 * sx2, z2 = Y * sx2 + z1 * cx2;
      const pp = 1 / (1.8 - z2 * .4); const px = W / 2 + x1 * S * pp, py = H / 2 - y1 * S * pp;
      x.fillStyle = pos ? `rgba(79,209,255,${.25 + .25 * pp})` : `rgba(255,95,109,${.25 + .25 * pp})`;
      x.fillRect(px, py, 1.8, 1.8);
    }
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, H / 2, 2.5, 0, 6.28); x.fill();
    x.font = '700 18px Caveat'; x.fillStyle = '#ffcc4d'; x.fillText('drag to turn it', 14, H - 14);
  });
})();

/* ════ FIG 13 & 18: periodic tables ════ */
function buildTable(gridEl, cardEl, legendEl, getColor, legendItems, cardFn) {
  let html = '';
  for (let z = 1; z <= 118; z++) { const [row, col] = pos(z); html += `<button type="button" class="el" data-z="${z}" style="grid-row:${row >= 8 ? row + 1 : row};grid-column:${col}" aria-label="${NAME[z - 1]}"><span class="z">${z}</span><span class="sy">${SYM[z - 1]}</span></button>`; }
  html += `<div class="gap" style="grid-row:8"></div>`;
  gridEl.innerHTML = html;
  const els = $$('.el', gridEl);
  function paint() { els.forEach(b => b.style.background = getColor(+b.dataset.z)); legendEl.innerHTML = legendItems().map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join(''); }
  function pick(z) { els.forEach(b => b.classList.toggle('sel', +b.dataset.z === z)); cardEl.innerHTML = cardFn(z); }
  els.forEach(b => { b.addEventListener('click', () => pick(+b.dataset.z)); b.addEventListener('mouseenter', () => matchMedia('(pointer:fine)').matches && pick(+b.dataset.z)); });
  paint();
  return { paint, pick };
}
(() => {
  let mode = 'family';
  const OUTC = ['#333a66', '#ff7a7a', '#ffb36b', '#ffd86b', '#9be0a0', '#6fe0cf', '#7cc4ff', '#b49bff', '#ff9be0'];
  const STC = { solid: '#9aa6c4', liquid: '#4fd1ff', gas: '#ff9be0', unknown: '#2a3060' };
  const col = z => mode === 'family' ? FAMC[family(z)][0] : mode === 'outer' ? (valence(z) ? OUTC[valence(z)] : '#3a4070') : STC[state(z)];
  const leg = () => mode === 'family' ? Object.values(FAMC).map(v => [v[0], v[1]]) : mode === 'outer' ? [1, 2, 3, 4, 5, 6, 7, 8].map(n => [OUTC[n], n + ' outer']).concat([['#3a4070', 'it\'s complicated (d/f block)']]) : [[STC.solid, 'Solid'], [STC.liquid, 'Liquid'], [STC.gas, 'Gas'], [STC.unknown, 'Unknown (too short-lived)']];
  const card = z => { const f = FAMC[family(z)], sh = shells(z), v = valence(z); return `<span class="pc-tag" style="background:${f[0]}">${f[1]}</span><h4>${NAME[z - 1]}</h4><div class="pc-meta">${z} protons · shells ${sh.join(' · ')}${v ? ' · ' + v + ' outer' : ''} · ${state(z)} at room temp</div>${bohrSVG(z)}<p>${NOTE[z] || f[2]}</p>`; };
  const T = buildTable($('#pt'), $('#pt-card'), $('#pt-legend'), col, leg, card);
  $$('#fig-table .pt-modes .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-table .pt-modes .seg').forEach(s => s.classList.toggle('on', s === b)); mode = b.dataset.mode; T.paint(); }));
  T.pick(11);
  const O = buildTable($('#pt-origin'), $('#pt-origin-card'), $('#origin-legend'), z => ORIGIN[origin(z)][0], () => Object.values(ORIGIN).map(v => [v[0], v[1]]), z => { const o = ORIGIN[origin(z)]; return `<span class="pc-tag" style="background:${o[0]}">${o[1]}</span><h4>${NAME[z - 1]}</h4><div class="pc-meta">element ${z}</div><p>${o[2]}</p>${NOTE[z] ? `<p>${NOTE[z]}</p>` : ''}`; });
  O.pick(79);
})();

/* ════ FIG 14: bonding ════ */
(() => {
  const svg = $('#bond'), rd = $('#bond-read'); let which = 'nacl', t0 = performance.now();
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const txt = { nacl: 'Sodium (2·8·1) hands its single outer electron to chlorine (2·8·7). Now both have full shells. Sodium becomes +, chlorine becomes −, and opposite charges cling: salt.', h2: 'Each hydrogen has one electron and wants two. So they share: both electrons settle in the space between the nuclei, and both nuclei are pulled toward that shared pair. That\'s a covalent bond.', h2o: 'Oxygen needs two more electrons; each hydrogen needs one. They share pairs. Oxygen pulls the shared electrons closer to itself, so its end goes slightly negative (δ−) and the hydrogens slightly positive (δ+). The molecule is bent, at about 104.5°.' };
  function atomRing(cx, cy, R, n, rot, col = '#4fd1ff') { let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#4fd1ff33"/>`; for (let k = 0; k < n; k++) { const a = rot + k / n * 6.28; g += `<circle cx="${cx + Math.cos(a) * R}" cy="${cy + Math.sin(a) * R}" r="5" fill="${col}"/>`; } return g; }
  whenVisible(svg, (now) => {
    const t = (now - t0) / 1000, rot = now / 1500;
    let g = '';
    if (which === 'nacl') {
      const k1 = ease(seg(t, .8, 2.4)), k2 = ease(seg(t, 2.6, 4));
      const naX = lerp(230, 330, k2), clX = lerp(570, 450, k2);
      const naR = lerp(90, 72, k1), clR = lerp(84, 92, k1);
      g += `<circle cx="${naX}" cy="180" r="18" fill="#ff5f6d"/><text x="${naX}" y="186" text-anchor="middle" font-family="Syne" font-weight="800" font-size="14" fill="#fff">Na</text>` + atomRing(naX, 180, 36, 2, rot) + atomRing(naX, 180, 58, 8, -rot * .7);
      if (k1 < 1) g += atomRing(naX, 180, naR, 0, 0);
      g += `<circle cx="${clX}" cy="180" r="18" fill="#9be0a0"/><text x="${clX}" y="186" text-anchor="middle" font-family="Syne" font-weight="800" font-size="14" fill="#0a0c18">Cl</text>` + atomRing(clX, 180, 34, 2, rot) + atomRing(clX, 180, 56, 8, rot * .6) + atomRing(clX, 180, 80, 7, -rot * .5);
      const ex = lerp(naX + 90, clX - 80, k1), ey = 180 - Math.sin(k1 * Math.PI) * 90;
      g += `<circle cx="${ex}" cy="${ey}" r="7" fill="#ffcc4d" style="filter:drop-shadow(0 0 6px #ffcc4d)"/>`;
      if (k1 >= 1) g += `<text x="${naX}" y="${180 - 80}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="30" fill="#ff8a95" opacity="${k2 > 0 ? 1 : .8}">+</text><text x="${clX}" y="${180 - 100}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="34" fill="#9be0a0">−</text>`;
      if (k2 >= 1) g += `<text x="400" y="330" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="30" fill="#ffcc4d">Na⁺ Cl⁻ : table salt</text>`;
    } else if (which === 'h2') {
      const k = ease(seg(t, .6, 2.6));
      const a = lerp(220, 360, k), b = lerp(580, 440, k);
      const cloud = (cx, rx) => `<ellipse cx="${cx}" cy="180" rx="${rx}" ry="${lerp(70, 62, k)}" fill="#4fd1ff22" stroke="#4fd1ff44"/>`;
      g += k < 1 ? cloud(a, 70) + cloud(b, 70) : `<ellipse cx="400" cy="180" rx="130" ry="64" fill="#4fd1ff2a" stroke="#4fd1ff66"/>`;
      g += `<circle cx="${a}" cy="180" r="14" fill="#ff5f6d"/><circle cx="${b}" cy="180" r="14" fill="#ff5f6d"/>`;
      const e1 = k < 1 ? [a + Math.cos(rot * 3) * 45, 180 + Math.sin(rot * 3) * 45] : [400 + Math.cos(rot * 2) * 12, 180 + Math.sin(rot * 2) * 30];
      const e2 = k < 1 ? [b + Math.cos(-rot * 3) * 45, 180 + Math.sin(-rot * 3) * 45] : [400 - Math.cos(rot * 2) * 12, 180 - Math.sin(rot * 2) * 30];
      g += `<circle cx="${e1[0]}" cy="${e1[1]}" r="7" fill="#ffcc4d"/><circle cx="${e2[0]}" cy="${e2[1]}" r="7" fill="#4fd1ff"/>`;
      if (k >= 1) g += `<text x="400" y="320" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="30" fill="#ffcc4d">a shared pair holds them together</text>`;
    } else {
      const k = ease(seg(t, .6, 2.6)), k2 = seg(t, 2.8, 3.6);
      const ang = 52.25 * Math.PI / 180, L = lerp(220, 105, k);
      const ox = 400, oy = 130;
      const h1 = [ox - Math.sin(ang) * L, oy + Math.cos(ang) * L], h2 = [ox + Math.sin(ang) * L, oy + Math.cos(ang) * L];
      g += `<ellipse cx="${ox}" cy="${oy + 40 * k}" rx="${lerp(80, 130, k)}" ry="${lerp(80, 110, k)}" fill="#4fd1ff18" stroke="#4fd1ff44"/>`;
      g += `<circle cx="${ox}" cy="${oy}" r="26" fill="#ff5f6d"/><text x="${ox}" y="${oy + 6}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="16" fill="#fff">O</text>`;
      [h1, h2].forEach(h => g += `<circle cx="${h[0]}" cy="${h[1]}" r="16" fill="#e9ecff"/><text x="${h[0]}" y="${h[1] + 5}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="13" fill="#0a0c18">H</text>`);
      if (k >= 1) { [h1, h2].forEach(h => { const mx = lerp(ox, h[0], .45), my = lerp(oy, h[1], .45); g += `<circle cx="${mx - 5}" cy="${my}" r="5" fill="#ffcc4d"/><circle cx="${mx + 5}" cy="${my}" r="5" fill="#ffcc4d"/>`; });
        g += `<path d="M${ox - 40} ${oy + 52} A60 60 0 0 0 ${ox + 40} ${oy + 52}" stroke="#ffcc4d" fill="none" stroke-dasharray="3 4"/><text x="${ox}" y="${oy + 100}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#ffcc4d">104.5°</text>`;
        g += `<text x="${ox}" y="${oy - 40}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="22" fill="#7fdcff" opacity="${k2}">δ−</text>`; [h1, h2].forEach(h => g += `<text x="${h[0]}" y="${h[1] + 46}" text-anchor="middle" font-family="Syne" font-weight="800" font-size="20" fill="#ff8a95" opacity="${k2}">δ+</text>`); }
    }
    svg.innerHTML = g;
  });
  function go(b) { which = b; t0 = performance.now(); rd.textContent = txt[b]; }
  $$('#fig-bond .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-bond .seg').forEach(s => s.classList.toggle('on', s === b)); go(b.dataset.b); }));
  $('#bond-replay').addEventListener('click', () => go(which));
  go('nacl');
  new IntersectionObserver(e => { if (e[0].isIntersecting) t0 = performance.now(); }, { threshold: .6 }).observe(svg);
})();

/* ════ FIG 15: hydrogen ladder ════ */
function wl2rgb(w) { let r = 0, g = 0, b = 0; if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else r = 1; const f = w < 420 ? .3 + .7 * (w - 380) / 40 : w > 700 ? .3 + .7 * (780 - w) / 80 : 1; return `rgb(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)})`; }
(() => {
  const svg = $('#ladder'), spec = $('#spectrum'), rd = $('#lad-read');
  const E = n => -13.6 / (n * n); const sy = e => 30 + (e + 14.2) / 14.2 * -1 * -320; // map -14.2..0 → 30+... we'll compute differently
  const Y = e => 350 - 310 * (1 - Math.sqrt(-e / 13.6)); // stretched so the upper rungs stay readable
  const lines = { 3: 656, 4: 486, 5: 434, 6: 410 };
  let eN = 2, anim = null;
  function draw(ex, ey, photon) {
    let g = '';
    for (let n = 1; n <= 6; n++) { const y = Y(E(n)); g += `<g class="rung" data-n="${n}"><rect x="40" y="${y - 12}" width="280" height="24" fill="transparent"/><line x1="70" x2="300" y1="${y}" y2="${y}" stroke="${n === 2 ? '#a78bfa' : '#5c6890'}" stroke-width="${n === 2 ? 3 : 2}"/><text x="60" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono" font-size="${n > 4 ? 9 : 12}" fill="#9aa6c4">n=${n}</text>${n <= 4 ? `<text x="310" y="${y + 4}" font-family="JetBrains Mono" font-size="11" fill="#7d83a3">${E(n).toFixed(2)} eV</text>` : ''}</g>`; }
    g += `<text x="185" y="40" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="20" fill="#ffcc4d">upper rungs crowd together (spacing stretched)</text>`;
    if (photon) g += photon;
    g += `<circle cx="${ex}" cy="${ey}" r="9" fill="#4fd1ff" style="filter:drop-shadow(0 0 8px #4fd1ff)"/>`;
    svg.innerHTML = g;
    $$('.rung', svg).forEach(r => r.addEventListener('click', () => jump(+r.dataset.n)));
  }
  function jump(n) {
    if (anim) return;
    const from = eN, t0 = performance.now(); const target = n;
    const down = n === 2 ? 1 : 2; if (n === 1) { toast('Already at the bottom rung.'); return; }
    const y0 = Y(E(from)), y1 = Y(E(target)), y2 = Y(E(down));
    function f(t) {
      const k = (t - t0) / 1600; let ey, ph = '';
      if (k < .35) ey = lerp(y0, y1, k / .35);
      else if (k < .55) ey = y1;
      else if (k < .8) { ey = lerp(y1, y2, (k - .55) / .25); }
      else ey = y2;
      if (k > .55) { const w = target === 2 ? 122 : lines[target]; const colr = target === 2 ? '#c9b8ff' : wl2rgb(w); const px = lerp(185, 420, clamp((k - .55) / .45, 0, 1)); let d = `M185 ${(y1 + y2) / 2}`; for (let i = 0; i < 30; i++) { const xx = 185 + i / 29 * (px - 185); d += ` L${xx.toFixed(1)} ${((y1 + y2) / 2 + Math.sin(i * 1.4) * 8).toFixed(1)}`; } ph = `<path d="${d}" stroke="${colr}" stroke-width="3" fill="none" style="filter:drop-shadow(0 0 6px ${colr})"/>`; }
      draw(185, ey, ph);
      if (k < 1) anim = requestAnimationFrame(f);
      else { anim = null; eN = down; emit(target); }
    }
    anim = requestAnimationFrame(f);
  }
  function emit(n) {
    if (n === 2) { rd.innerHTML = 'Rung 2 to rung 1 is a big drop: 10.2 eV. That photon is ultraviolet (122 nm), invisible to your eyes. The electron is now at the bottom; click a high rung to kick it up again.'; return; }
    const w = lines[n], c = wl2rgb(w);
    if (![...spec.children].some(i => i.dataset && i.dataset.w == w)) { const i = document.createElement('i'); i.dataset.w = w; i.style.left = ((w - 380) / 340 * 100) + '%'; i.style.background = c; i.style.color = c; spec.appendChild(i); }
    const name = { 3: 'red', 4: 'cyan-blue', 5: 'blue-violet', 6: 'violet' }[n];
    rd.innerHTML = `Rung ${n} → rung 2: the electron drops ${(E(n) - E(2)).toFixed(2)} eV and out flies a <b style="color:${c}">${name}</b> photon at ${w} nm. ${spec.querySelectorAll('i').length === 4 ? 'That\'s all four of hydrogen\'s visible colours. The red one is why glowing hydrogen clouds in space look pink.' : 'Try the other rungs.'}`;
  }
  draw(185, Y(E(2)));
})();

/* ════ FIG 16: fireworks ════ */
(() => {
  const c = $('#fw'); const { x, w: W, h: H } = fitCanvas(c);
  const EL = [['Strontium', '#ff2f2f', 'red'], ['Lithium', '#ff3d7f', 'crimson'], ['Calcium', '#ff8a2a', 'orange'], ['Sodium', '#ffc81a', 'yellow'], ['Barium', '#7dff4a', 'green'], ['Copper', '#2f7bff', 'blue'], ['Potassium', '#c08cff', 'lilac']];
  const ui = $('#flame-ui');
  ui.innerHTML = EL.map((e, i) => `<button type="button" data-i="${i}" style="--c:${e[1]}"><i></i>${e[0]} · ${e[2]}</button>`).join('');
  const parts = [], rockets = [];
  function launch(i, xpos) { const e = EL[i]; rockets.push({ x: xpos ?? (100 + Math.random() * (W - 200)), y: H, vy: -(6.5 + Math.random() * 1.5), c: e[1], name: e[0], ty: 70 + Math.random() * 100 }); }
  $$('button', ui).forEach(b => b.addEventListener('click', () => launch(+b.dataset.i)));
  let tick = 0;
  whenVisible(c, () => {
    tick++; if (tick % 70 === 0) launch(Math.floor(Math.random() * EL.length));
    x.fillStyle = 'rgba(5,6,15,.22)'; x.fillRect(0, 0, W, H);
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y += r.vy; r.vy += .07; x.fillStyle = '#fff3c0'; x.fillRect(r.x - 1, r.y, 2, 6);
      if (r.vy >= -1 || r.y < r.ty) { for (let k = 0; k < 90; k++) { const a = Math.random() * 6.28, s = Math.random() * 4.2 + .6; parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: r.c }); } parts.push({ label: r.name, x: r.x, y: r.y, l: 1.6, c: r.c }); rockets.splice(i, 1); } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= .012; if (p.l <= 0) { parts.splice(i, 1); continue; }
      if (p.label) { x.globalAlpha = Math.min(1, p.l); x.font = '700 22px Caveat'; x.fillStyle = p.c; x.textAlign = 'center'; x.fillText(p.label, p.x, p.y - 8); x.textAlign = 'start'; x.globalAlpha = 1; continue; }
      p.vx *= .985; p.vy = p.vy * .985 + .045; p.x += p.vx; p.y += p.vy; x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 6.28); x.fill(); x.globalAlpha = 1; }
  });
})();

/* ════ FIG 17: touch ════ */
(() => {
  const svg = $('#touch'), r = $('#r-push'), rd = $('#touch-read');
  function upd() {
    const v = +r.value / 100, gap = lerp(330, 150, v); // distance between nuclei
    const overlap = clamp((260 - gap) / 110, 0, 1);
    const F = Math.exp(overlap * 6) - 1;
    const sq = 1 - overlap * .22;
    const a = 400 - gap / 2, b = 400 + gap / 2;
    $('#o-push').textContent = v < .3 ? 'gentle' : v < .7 ? 'firm' : 'as hard as you can';
    svg.innerHTML = `<defs><radialGradient id="tc"><stop offset="0" stop-color="#4fd1ff" stop-opacity=".55"/><stop offset=".75" stop-color="#4fd1ff" stop-opacity=".15"/><stop offset="1" stop-color="#4fd1ff" stop-opacity="0"/></radialGradient><radialGradient id="tc2"><stop offset="0" stop-color="#a78bfa" stop-opacity=".55"/><stop offset=".75" stop-color="#a78bfa" stop-opacity=".15"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient><marker id="ta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d6452f"/></marker></defs>
      <text x="${a}" y="40" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#151829">an atom in your finger</text><text x="${b}" y="40" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#151829">an atom in the table</text>
      <ellipse cx="${a}" cy="170" rx="${130 * sq}" ry="${130 / sq * .9}" fill="url(#tc)"/><ellipse cx="${b}" cy="170" rx="${130 * sq}" ry="${130 / sq * .9}" fill="url(#tc2)"/>
      <circle cx="${a}" cy="170" r="6" fill="#ff5f6d"/><circle cx="${b}" cy="170" r="6" fill="#ff5f6d"/>
      ${overlap > 0 ? `<rect x="${b - 130 * sq}" y="80" width="${Math.max(0, (a + 130 * sq) - (b - 130 * sq))}" height="180" fill="#d6452f" opacity="${overlap * .25}"/>` : ''}
      ${F > .05 ? `<line x1="${a - 140}" y1="170" x2="${a - 140 - Math.min(120, F * 3)}" y2="170" stroke="#d6452f" stroke-width="5" marker-end="url(#ta)"/><line x1="${b + 140}" y1="170" x2="${b + 140 + Math.min(120, F * 3)}" y2="170" stroke="#d6452f" stroke-width="5" marker-end="url(#ta)"/>` : ''}
      <text x="400" y="300" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="14" fill="#454a66">pushback: ${F < .05 ? 'none yet' : '█'.repeat(Math.min(30, Math.ceil(Math.log2(F + 1) * 4)))}</text>`;
    rd.innerHTML = overlap === 0 ? 'Far apart: the atoms don\'t notice each other. Push.' : overlap < .5 ? 'The outer clouds start to overlap, and the <b>pushback climbs fast</b>: negative clouds repel, and Pauli forbids the electrons from crowding into the same states.' : 'Even pushing as hard as you can, the clouds barely squash. The repulsion grows so steeply that <b>your finger stops, while the nuclei are still far apart</b>. That\'s what “touching” is.';
  }
  r.addEventListener('input', upd); upd();
})();

/* ════ FIG 19: body waffle ════ */
(() => {
  const C = { O: '#ff5f6d', C: '#555c80', H: '#4fd1ff', N: '#a78bfa', Ca: '#ffcc4d', P: '#5be3a4', other: '#c9c3b8' };
  const D = { mass: [['O', 'Oxygen', 65], ['C', 'Carbon', 18], ['H', 'Hydrogen', 10], ['N', 'Nitrogen', 3], ['Ca', 'Calcium', 2], ['P', 'Phosphorus', 1], ['other', 'Everything else', 1]], count: [['H', 'Hydrogen', 62], ['O', 'Oxygen', 24], ['C', 'Carbon', 12], ['N', 'Nitrogen', 1], ['other', 'Everything else', 1]] };
  const w = $('#waffle'); w.innerHTML = '<i></i>'.repeat(100); const cells = $$('i', w);
  function set(v) {
    const arr = []; D[v].forEach(([k, , n]) => { for (let i = 0; i < n; i++) arr.push(C[k]); });
    cells.forEach((c, i) => { setTimeout(() => { c.style.background = arr[i]; c.style.transform = 'scale(1.15)'; setTimeout(() => c.style.transform = '', 200); }, i * 8); });
    $('#body-legend').innerHTML = D[v].map(([k, n, p]) => `<li><i style="background:${C[k]}"></i>${n}<b>${p}%</b></li>`).join('');
    $('#body-read').textContent = v === 'mass' ? 'By weight you\'re mostly oxygen, because you\'re mostly water and oxygen is the heavy part of each water molecule.' : 'By count you\'re mostly hydrogen: almost two out of every three atoms in you. Each one is light, so they add little weight.';
  }
  $$('#fig-body .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-body .seg').forEach(s => s.classList.toggle('on', s === b)); set(b.dataset.v); }));
  set('mass');
})();

/* ════ FIG 20: decay ════ */
(() => {
  const ISO = { c14: [5730, 'years', 'carbon-14', 'Radiocarbon dating works out to about 50,000 years, after which too little is left to measure.'], i131: [8.02, 'days', 'iodine-131', 'Used in medicine to treat thyroid problems precisely because it\'s gone within weeks.'], u238: [4.47e9, 'years', 'uranium-238', 'About half the uranium-238 that the Earth was born with is still here.'] };
  let iso = 'c14', running = false, timer;
  const box = $('#dec-atoms'), plot = $('#dec-plot'), rd = $('#dec-read');
  box.innerHTML = '<i></i>'.repeat(400); const at = $$('i', box);
  let alive, hist, step;
  const fmt = (v, u) => v >= 1e9 ? (v / 1e9).toFixed(1) + ' billion ' + u : v >= 1e6 ? (v / 1e6).toFixed(1) + ' million ' + u : Math.round(v).toLocaleString() + ' ' + u;
  function reset() { clearInterval(timer); running = false; $('#dec-go').textContent = '▶ Start the clock'; alive = at.map(() => true); at.forEach(a => a.className = ''); hist = [400]; step = 0; drawPlot(); rd.innerHTML = `400 atoms of ${ISO[iso][2]}. Half-life: <b>${fmt(ISO[iso][0], ISO[iso][1])}</b>. Which will go first? There's no way to know.`; }
  function drawPlot() {
    const X0 = 40, X1 = 390, Y0 = 230, Y1 = 20, maxS = 120;
    const sx = s => X0 + s / maxS * (X1 - X0), sy = n => Y0 - n / 400 * (Y0 - Y1);
    let th = ''; for (let s = 0; s <= maxS; s++) th += (s ? 'L' : 'M') + sx(s).toFixed(1) + ' ' + sy(400 * Math.pow(.5, s / 20)).toFixed(1);
    const act = hist.map((n, s) => (s ? 'L' : 'M') + sx(s).toFixed(1) + ' ' + sy(n).toFixed(1)).join('');
    plot.innerHTML = `${[1, 2, 3, 4, 5, 6].map(k => `<line x1="${sx(k * 20)}" x2="${sx(k * 20)}" y1="${Y1}" y2="${Y0}" stroke="#15182915"/><text x="${sx(k * 20)}" y="${Y0 + 16}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#454a66">${k}</text>`).join('')}
      <line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="#151829"/><line x1="${X0}" x2="${X0}" y1="${Y1}" y2="${Y0}" stroke="#151829"/>
      ${[400, 200, 100, 50].map(n => `<text x="${X0 - 6}" y="${sy(n) + 4}" text-anchor="end" font-family="JetBrains Mono" font-size="10" fill="#454a66">${n}</text>`).join('')}
      <path d="${th}" fill="none" stroke="#151829" stroke-dasharray="4 4" opacity=".5"/><path d="${act}" fill="none" stroke="#d6452f" stroke-width="3"/>
      <text x="${X1}" y="${Y0 + 34}" text-anchor="end" font-family="Manrope" font-size="11" fill="#454a66">half-lives →</text>`;
  }
  function tick() {
    const p = 1 - Math.pow(.5, 1 / 20);
    alive.forEach((a, i) => { if (a && Math.random() < p) { alive[i] = false; at[i].className = 'flash'; setTimeout(() => at[i].className = 'd', 250); } });
    step++; const n = alive.filter(Boolean).length; hist.push(n); drawPlot();
    const hl = step / 20;
    rd.innerHTML = `After <b>${fmt(hl * ISO[iso][0], ISO[iso][1])}</b> (${hl.toFixed(1)} half-lives): <b>${n}</b> left. Predicted: ${Math.round(400 * Math.pow(.5, hl))}. ${hl >= 6 ? ISO[iso][3] : ''}`;
    if (step >= 120 || n === 0) { clearInterval(timer); running = false; $('#dec-go').textContent = '↻ Run again'; }
  }
  $('#dec-go').addEventListener('click', () => { if (running) return; if (step >= 120 || step > 0) reset(); running = true; $('#dec-go').textContent = '⏸ Running…'; timer = setInterval(tick, RM ? 30 : 90); });
  $$('#fig-decay [data-iso]').forEach(b => b.addEventListener('click', () => { $$('#fig-decay [data-iso]').forEach(s => s.classList.toggle('on', s === b)); iso = b.dataset.iso; reset(); }));
  reset();
})();

/* ════ truths ════ */
(() => {
  const T = [
    ['Everything is made of atoms, and they never stop jiggling.', 'Ice, air, stars and you: about ninety natural kinds of atom, always in motion. Heat is just how hard they jiggle.', 'ch-jiggle'],
    ['Atoms attract a little at a distance and push back hard up close.', 'That one rule explains solids, liquids, gases, surface tension and why water won\'t compress.', 'ch-jiggle'],
    ['Atoms are absurdly small and absurdly numerous.', 'A cup of water holds more molecules than there are cups of water in all the oceans.', 'ch-small'],
    ['Almost all of an atom\'s mass is in a tiny nucleus at the centre.', 'If the atom were a stadium, the nucleus would be a peppercorn weighing more than everything else combined.', 'ch-empty'],
    ['The number of protons IS the element.', 'Six is carbon, seventy-nine is gold. Nothing else decides it.', 'ch-nucleus'],
    ['Most of your weight is energy.', 'Quarks provide about 1% of a proton\'s mass; the rest is the energy of their motion and the gluon fields. E = mc².', 'ch-nucleus'],
    ['Electrons are not little planets.', 'They are waves that can only take certain shapes and energies. That\'s what “quantum” means.', 'ch-electron'],
    ['Atoms are stable because you can\'t squeeze an electron.', 'Confine it and it jiggles harder. The balance between that and the electric pull sets the size of every atom.', 'ch-electron'],
    ['Chemistry is just the outer electrons.', 'Atoms give, take and share outer electrons to fill their shells. That\'s every bond, every reaction, every meal.', 'ch-bonds'],
    ['Colour is electrons jumping between rungs.', 'Each element has its own ladder and its own fingerprint of light. That\'s how we know what stars are made of.', 'ch-light'],
    ['You have never really touched anything.', 'Touch is electron clouds refusing to overlap: electric repulsion plus Pauli\'s exclusion principle.', 'ch-touch'],
    ['You are made of old stars, and your atoms are borrowed.', 'Hydrogen from the Big Bang, carbon and oxygen from stars, gold from colliding neutron stars, all recycled endlessly.', 'ch-stars']
  ];
  $('#truths').innerHTML = T.map(([b, s, id]) => `<li><button type="button"><b>${b}</b><span>${s} <a href="#${id}">Revisit →</a></span></button></li>`).join('');
  $$('#truths button').forEach(b => b.addEventListener('click', e => { if (e.target.tagName !== 'A') b.classList.toggle('open'); }));
  $('#end-atom').innerHTML = `<svg viewBox="-150 -110 300 220" aria-hidden="true"><g fill="none" stroke="#4fd1ff55" stroke-width="1.5"><ellipse rx="120" ry="40"/><ellipse rx="120" ry="40" transform="rotate(60)"/><ellipse rx="120" ry="40" transform="rotate(-60)"/></g>${[0, 60, -60].map((r, i) => `<g transform="rotate(${r})"><circle r="6" fill="#4fd1ff" style="filter:drop-shadow(0 0 6px #4fd1ff)"><animateMotion dur="${2.4 + i * .5}s" repeatCount="indefinite" path="M-120,0 a120,40 0 1,0 240,0 a120,40 0 1,0 -240,0"/></circle></g>`).join('')}<circle r="14" fill="#ff5f6d"/><circle cx="-5" cy="-4" r="7" fill="#9aa6c4"/><circle cx="5" cy="4" r="7" fill="#ff5f6d"/></svg>`;
})();

onScroll();
})();

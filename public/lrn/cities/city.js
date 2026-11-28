/* lrn · No.21 · The Shape of a City */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-IN');
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ════ mast, progress, metro ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress'), metro = $('#metro');
const stations = $$('[data-st], .part');
metro.innerHTML = '<span class="fill"></span>' + stations.map(s => `<a href="#${s.id}" class="${s.classList.contains('part') ? 'stn-part' : ''}"><i></i><span>${esc(s.dataset.st || $('.part-n', s).textContent + ': ' + $('h2', s).textContent)}</span></a>`).join('');
const stLinks = $$('a', metro), fill = $('.fill', metro);
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight;
  prog.style.width = (y / h * 100) + '%';
  mast.classList.toggle('solid', y > hh - 80);
  mast.classList.toggle('hide', y > hh && y > lastY + 4); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  metro.classList.toggle('show', y > hh * .7);
  let cur = -1; const mid = innerHeight * .4;
  stations.forEach((s, i) => { const r = s.getBoundingClientRect(); const passed = r.top < mid; stLinks[i].classList.toggle('passed', passed); if (passed && r.bottom > mid) cur = i; if (passed) cur = Math.max(cur, i); });
  stLinks.forEach((a, i) => a.classList.toggle('cur', i === cur));
  if (cur >= 0) fill.style.height = (stLinks[cur].offsetTop + 10) + 'px';
}
addEventListener('scroll', onScroll, { passive: true });
$$('.prose > p, .prose > h3, .photo, .fig, .patterns article, .steps li, .facts, .vs-head, .lessons li').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
$$('.rv, .dens, .lanes').forEach(el => io.observe(el));

/* lightbox */
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('img', lb).alt = img.alt; $('p', lb).textContent = img.closest('figure').querySelector('figcaption')?.textContent.replace('Tap to enlarge', '') || ''; lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

/* ════ HERO ════ */
(() => {
  const imgs = $$('.hero-slides img'), labs = $$('#hero-cities span'); let i = 0;
  if (!RM) setInterval(() => { imgs[i].classList.remove('on'); labs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); labs[i].classList.add('on'); }, 5500);
  const svg = $('#hero-lines'); const rnd = seeded(11); let d = [];
  for (let k = 0; k < 9; k++) d.push(`M${-50 + k * 150 + rnd() * 40} -20 L${-120 + k * 150 + rnd() * 60} 820`);
  for (let k = 0; k < 7; k++) d.push(`M-20 ${40 + k * 120 + rnd() * 30} L1220 ${10 + k * 120 + rnd() * 40}`);
  svg.innerHTML = d.map((p, k) => `<path d="${p}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="animation:draw 3.5s ${0.4 + k * .08}s cubic-bezier(.3,.7,.2,1) forwards"/>`).join('');
  const st = document.createElement('style'); st.textContent = '@keyframes draw{to{stroke-dashoffset:0}}'; document.head.appendChild(st);
})();

/* ════ FIG 1: street network lab ════ */
(() => {
  const svg = $('#net'), stats = $('#net-stats'); const W = 520, H = 420, MPX = 2.5; // metres per px
  function grid() { const N = [], E = []; const cols = 9, rows = 7, sx = 60, sy = 60, ox = 20, oy = 30; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { N.push([ox + c * sx, oy + r * sy]); const i = r * cols + c; if (c) E.push([i - 1, i]); if (r) E.push([i - cols, i]); } return { N, E, home: [45, 215], shop: [470, 120] }; }
  function organic() {
    const rnd = seeded(7); const N = [], E = []; const cols = 8, rows = 7, sx = 66, sy = 60, ox = 22, oy = 26;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) N.push([ox + c * sx + (rnd() - .5) * 44, oy + r * sy + (rnd() - .5) * 40]);
    const id = (r, c) => r * cols + c; const cand = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (c) cand.push([id(r, c - 1), id(r, c)]); if (r) cand.push([id(r - 1, c), id(r, c)]); if (r && c && rnd() < .25) cand.push([id(r - 1, c - 1), id(r, c)]); if (r && c < cols - 1 && rnd() < .15) cand.push([id(r - 1, c + 1), id(r, c)]); }
    // spanning tree first (guarantees connectivity), then add ~55% of the rest
    const par = N.map((_, i) => i); const f = x => par[x] === x ? x : (par[x] = f(par[x]));
    cand.sort(() => rnd() - .5);
    const rest = []; for (const e of cand) { const a = f(e[0]), b = f(e[1]); if (a !== b) { par[a] = b; E.push(e); } else rest.push(e); }
    rest.forEach(e => { if (rnd() < .5) E.push(e); });
    return { N, E, home: [45, 215], shop: [470, 120] };
  }
  function radial() {
    const N = [[260, 210]], E = []; const rings = [55, 110, 165, 220], sp = 12;
    rings.forEach((R, ri) => { for (let k = 0; k < sp; k++) { const a = k / sp * Math.PI * 2 + (ri % 2 ? 0 : 0); N.push([260 + Math.cos(a) * R * 1.12, 210 + Math.sin(a) * R * .86]); } });
    const id = (ri, k) => 1 + ri * sp + ((k + sp) % sp);
    for (let ri = 0; ri < rings.length; ri++) for (let k = 0; k < sp; k++) { E.push([id(ri, k), id(ri, k + 1)]); if (ri === 0) { if (k % 2 === 0) E.push([0, id(0, k)]); } else E.push([id(ri - 1, k), id(ri, k)]); }
    return { N, E, home: [45, 215], shop: [470, 120] };
  }
  function culdesac() {
    const N = [], E = []; const add = (x, y) => (N.push([x, y]), N.length - 1); const link = (a, b) => E.push([a, b]);
    const loop = [[25, 25], [260, 25], [495, 25], [495, 210], [495, 395], [260, 395], [25, 395], [25, 210]].map(p => add(...p));
    loop.forEach((n, i) => link(n, loop[(i + 1) % loop.length]));
    function branch(start, pts, sub) { let prev = start; const ids = pts.map(p => { const n = add(...p); link(prev, n); prev = n; return n; }); sub.forEach(([at, list]) => { let pv = ids[at]; list.forEach(p => { const n = add(...p); link(pv, n); pv = n; }); }); return ids; }
    branch(loop[7], [[95, 210], [150, 180], [190, 140]], [[0, [[95, 270], [70, 300]]], [1, [[150, 110], [120, 80]]], [1, [[180, 230], [200, 270]]], [2, [[240, 150]]]]);
    branch(loop[1], [[260, 90], [300, 130], [320, 175]], [[0, [[210, 80]]], [1, [[350, 100], [380, 80]]], [2, [[290, 205]]]]);
    branch(loop[3], [[430, 210], [390, 170], [370, 120]], [[0, [[430, 270], [450, 310]]], [1, [[400, 240]]], [2, [[420, 100]]]]);
    branch(loop[5], [[260, 335], [310, 300], [340, 255]], [[0, [[210, 330], [170, 320]]], [1, [[360, 330]]], [2, [[380, 250]]]]);
    return { N, E, home: [70, 300], shop: [380, 80] };
  }
  const MAKERS = { grid, organic, radial, culdesac };
  let G, shopP = null, pat = 'grid';
  const nearest = (p) => { let b = 0, bd = 1e9; G.N.forEach((n, i) => { const d = Math.hypot(n[0] - p[0], n[1] - p[1]); if (d < bd) { bd = d; b = i; } }); return b; };
  function dijkstra(s, t) {
    const n = G.N.length, adj = G.N.map(() => []); G.E.forEach(([a, b]) => { const w = Math.hypot(G.N[a][0] - G.N[b][0], G.N[a][1] - G.N[b][1]); adj[a].push([b, w]); adj[b].push([a, w]); });
    const dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false); dist[s] = 0;
    for (let k = 0; k < n; k++) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || dist[u] === Infinity) break; done[u] = true; for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }
    const path = []; for (let v = t; v >= 0; v = prev[v]) path.unshift(v); return { d: dist[t], path };
  }
  function render() {
    G = MAKERS[pat](); const sp = shopP || G.shop;
    const h = nearest(G.home), s = nearest(sp); const r = dijkstra(h, s);
    const deg = G.N.map(() => 0); G.E.forEach(([a, b]) => { deg[a]++; deg[b]++; });
    const inter = deg.filter(d => d >= 3).length, dead = deg.filter(d => d === 1).length;
    const areaKm2 = (W * MPX / 1000) * (H * MPX / 1000);
    const blocksFill = pat === 'culdesac' ? '#e3dccb' : '#e7e1d3';
    const roadW = e => pat === 'culdesac' && G.E.indexOf(e) < 8 ? 9 : pat === 'radial' && (e[0] === 0) ? 7 : 5;
    let g = `<rect width="${W}" height="${H}" fill="${blocksFill}"/>`;
    g += G.E.map(e => `<line x1="${G.N[e[0]][0]}" y1="${G.N[e[0]][1]}" x2="${G.N[e[1]][0]}" y2="${G.N[e[1]][1]}" stroke="#fff" stroke-width="${roadW(e) + 3}" stroke-linecap="round"/>`).join('');
    g += G.E.map(e => `<line x1="${G.N[e[0]][0]}" y1="${G.N[e[0]][1]}" x2="${G.N[e[1]][0]}" y2="${G.N[e[1]][1]}" stroke="#cfc6b2" stroke-width="${roadW(e) - 1}" stroke-linecap="round"/>`).join('');
    if (pat === 'culdesac') g += G.N.map((n, i) => deg[i] === 1 ? `<circle cx="${n[0]}" cy="${n[1]}" r="9" fill="#cfc6b2" stroke="#fff" stroke-width="3"/>` : '').join('');
    const pts = r.path.map(i => G.N[i].join(',')).join(' ');
    const [hx, hy] = G.N[h], [sx2, sy2] = G.N[s];
    g += `<line x1="${hx}" y1="${hy}" x2="${sx2}" y2="${sy2}" stroke="#1d2733" stroke-width="1.5" stroke-dasharray="5 5" opacity=".5"/>`;
    g += `<polyline points="${pts}" fill="none" stroke="#e4572e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="${RM ? .01 : 1.2}s" fill="freeze"/></polyline>`;
    g += `<g transform="translate(${hx} ${hy})"><circle r="11" fill="#1d2733"/><path d="M-6 2 L0 -5 L6 2 V7 H-6Z" fill="#fff"/></g>`;
    g += `<g transform="translate(${sx2} ${sy2})"><circle r="11" fill="#e4572e"/><rect x="-5.5" y="-4" width="11" height="9" rx="1.5" fill="#fff"/><rect x="-6.5" y="-6" width="13" height="3" fill="#fff"/></g>`;
    g += `<text x="10" y="${H - 10}" font-family="IBM Plex Mono" font-size="11" fill="#6a6f78">0 —— 250 m</text><line x1="10" x2="${10 + 250 / MPX}" y1="${H - 22}" y2="${H - 22}" stroke="#6a6f78" stroke-width="2"/>`;
    svg.innerHTML = g;
    const straight = Math.hypot(hx - sx2, hy - sy2) * MPX, walk = r.d * MPX, ratio = walk / straight;
    stats.innerHTML = `<div class="stat"><span>Walking route</span><b>${fmt(walk)} m</b><small>${Math.round(walk / 80)} min on foot · straight line ${fmt(straight)} m</small></div>
      <div class="stat"><span>Detour factor</span><b>${ratio.toFixed(2)}×</b><small>${ratio < 1.25 ? 'direct' : ratio < 1.6 ? 'some detour' : 'long way round'}</small></div>
      <div class="stat"><span>Intersections per km²</span><b>${fmt(inter / areaKm2)}</b><small>${dead ? dead + ' dead ends' : 'no dead ends'}</small></div>
      <p class="net-verdict">${{ grid: 'Many short blocks, many equal routes: traffic spreads out, and walking is direct.', organic: 'Irregular but well connected. Routes wiggle, yet there are plenty of choices and few dead ends.', radial: 'Great for reaching the centre and for grand views; trips between spokes must go around the rings.', culdesac: 'Quiet streets, but nearly every trip must climb out to the arterial ring and back in again.' }[pat]}</p>`;
  }
  $$('#fig-streets .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-streets .seg').forEach(x => x.classList.toggle('on', x === b)); pat = b.dataset.p; shopP = null; render(); }));
  svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(); shopP = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; render(); });
  render();
})();

/* ════ FIG 2: zoning ════ */
(() => {
  const svg = $('#zone'); const N = 12, C = 40, KM_PER_CELL = .4;
  const COL = { res: ['#f2c14e', 'Homes'], shop: ['#e4572e', 'Shops & cafés'], work: ['#8e7dbe', 'Offices & jobs'], school: ['#2a9d8f', 'School & clinic'], park: ['#5f9a4a', 'Park'], road: ['#9aa0a8', 'Highway'] };
  $('#zone-legend').innerHTML = Object.values(COL).map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
  function plan(mode) {
    const m = Array.from({ length: N }, () => Array(N).fill('res'));
    if (mode === 'sep') {
      for (let r = 0; r < N; r++) { m[r][8] = 'road'; }
      for (let r = 0; r < 4; r++) for (let c = 9; c < 12; c++) m[r][c] = 'shop';
      for (let r = 4; r < 12; r++) for (let c = 9; c < 12; c++) m[r][c] = 'work';
      for (let r = 10; r < 12; r++) for (let c = 0; c < 3; c++) m[r][c] = 'school';
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) m[r][c] = 'park';
    } else {
      const put = (r, c, k) => m[r][c] = k;
      [[2, 2], [2, 8], [5, 5], [8, 2], [8, 9], [5, 10], [10, 6], [1, 5]].forEach(([r, c]) => put(r, c, 'shop'));
      [[3, 5], [6, 8], [9, 4], [4, 1], [7, 10], [10, 9]].forEach(([r, c]) => put(r, c, 'work'));
      [[6, 3], [3, 9]].forEach(([r, c]) => put(r, c, 'school'));
      [[5, 6], [4, 6], [9, 7], [1, 1]].forEach(([r, c]) => put(r, c, 'park'));
    }
    return m;
  }
  const HOME = [5, 4];
  function draw(mode) {
    const m = plan(mode); let g = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = m[r][c]; g += `<rect x="${c * C + 1.5}" y="${r * C + 1.5}" width="${C - 3}" height="${C - 3}" rx="3" fill="${COL[k][0]}" opacity="${k === 'res' ? .55 : .95}"/>`; }
    const hx = HOME[1] * C + C / 2, hy = HOME[0] * C + C / 2, R = 1.2 / KM_PER_CELL * C;
    g += `<circle cx="${hx}" cy="${hy}" r="${R}" fill="rgba(29,39,51,.08)" stroke="#1d2733" stroke-width="2" stroke-dasharray="6 5"/><text x="${hx}" y="${hy - R - 6}" text-anchor="middle" font-family="Inter Tight" font-weight="700" font-size="12" fill="#1d2733">15-minute walk</text>`;
    g += `<g transform="translate(${hx} ${hy})"><circle r="12" fill="#1d2733"/><path d="M-6 2 L0 -5 L6 2 V7 H-6Z" fill="#fff"/></g>`;
    svg.innerHTML = g;
    const need = [['shop', 'Groceries'], ['school', 'School'], ['park', 'Park'], ['work', 'Job'], ['shop', 'Café'], ['school', 'Doctor']];
    const near = k => { let b = 1e9; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (m[r][c] === k) b = Math.min(b, (Math.abs(r - HOME[0]) + Math.abs(c - HOME[1])) * KM_PER_CELL * 1.0); return b; };
    let ok = 0;
    $('#errands').innerHTML = need.map(([k, l]) => { let d = near(k); if (mode === 'sep' && (k === 'shop' || k === 'work')) d += .8; const mins = Math.round(d / 4.8 * 60); const walk = mins <= 15; if (walk) ok++; return `<li class="${walk ? 'ok' : 'far'}"><i style="width:12px;height:12px;border-radius:3px;background:${COL[k][0]}"></i>${l}<b>${d.toFixed(1)} km · ${walk ? mins + ' min walk' : 'drive'}</b></li>`; }).join('');
    $('#zone-read').innerHTML = mode === 'sep' ? `<b>${ok} of 6</b> daily needs are walkable. Everything else means getting in a car, and crossing the highway that separates the homes from the shops and jobs.` : `<b>${ok} of 6</b> daily needs are within a 15-minute walk. Same number of homes, shops and jobs, just mixed together.`;
  }
  $$('#fig-zone .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-zone .seg').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.z); }));
  draw('sep');
})();

/* ════ FIG 3: FAR machine ════ */
(() => {
  const svg = $('#far'), rf = $('#r-far'), rc = $('#r-cov'), out = $('#far-out');
  const PLOT = 40; // metres square
  const COS = Math.cos(Math.PI / 6), SIN = Math.sin(Math.PI / 6);
  function draw() {
    const far = +rf.value / 10; let cov = +rc.value / 100;
    let floors = far / cov; if (floors < 1) { cov = far; floors = 1; }
    floors = Math.max(1, Math.round(floors * 10) / 10);
    const fl = Math.ceil(floors), H = fl * 3.2;
    const side = Math.sqrt(cov) * PLOT, off = (PLOT - side) / 2;
    const maxH = 3.2 * 50; const sc = Math.min(5.2, 300 / (PLOT * SIN * 2 + H));
    const ox = 280, oy = 330;
    const P = (x, y, z) => [ox + (x - y) * COS * sc, oy + ((x + y) * SIN - z) * sc - PLOT * SIN * sc];
    const poly = pts => pts.map(p => p.join(',')).join(' ');
    let g = '';
    // street & plot
    g += `<polygon points="${poly([P(-14, -6, 0), P(PLOT + 6, -6, 0), P(PLOT + 6, PLOT + 14, 0), P(-14, PLOT + 14, 0)])}" fill="#d9d1bf"/>`;
    g += `<polygon points="${poly([P(0, 0, 0), P(PLOT, 0, 0), P(PLOT, PLOT, 0), P(0, PLOT, 0)])}" fill="#b9d3a3" stroke="#5f9a4a" stroke-width="1.5"/>`;
    const a = off, b = off + side;
    // building faces
    const top = [P(a, a, H), P(b, a, H), P(b, b, H), P(a, b, H)];
    const left = [P(a, b, 0), P(b, b, 0), P(b, b, H), P(a, b, H)];
    const right = [P(b, a, 0), P(b, b, 0), P(b, b, H), P(b, a, H)];
    g += `<polygon points="${poly(left)}" fill="#e9dcc0" stroke="#1d2733" stroke-width="1"/><polygon points="${poly(right)}" fill="#cdbb98" stroke="#1d2733" stroke-width="1"/>`;
    // floor lines
    const step = fl > 40 ? 5 : fl > 15 ? 2 : 1;
    for (let k = step; k < fl; k += step) { const z = k * 3.2; g += `<polyline points="${poly([P(a, b, z), P(b, b, z), P(b, a, z)])}" fill="none" stroke="#1d2733" stroke-opacity=".25" stroke-width="1"/>`; }
    g += `<polygon points="${poly(top)}" fill="#f6efe0" stroke="#1d2733" stroke-width="1"/>`;
    // person for scale
    const pp = P(PLOT + 3, PLOT + 6, 0); const ph = 1.8 * sc;
    g += `<g transform="translate(${pp[0]} ${pp[1]})"><circle cx="0" cy="${-ph}" r="${Math.max(1.6, ph * .14)}" fill="#e4572e"/><line x1="0" y1="${-ph * .85}" x2="0" y2="0" stroke="#e4572e" stroke-width="${Math.max(1.2, ph * .12)}"/></g>`;
    g += `<text x="16" y="24" font-family="IBM Plex Mono" font-size="12" fill="#4a5361">plot 40 × 40 m = 1,600 m²</text>`;
    svg.innerHTML = g;
    $('#o-far').textContent = far.toFixed(far < 1 ? 2 : 1); $('#o-cov').textContent = Math.round(cov * 100) + '%';
    out.innerHTML = `<b>${fl} floor${fl > 1 ? 's' : ''} · ${Math.round(H)} m tall</b>${fmt(far * 1600)} m² of floor space on a 1,600 m² plot, covering ${Math.round(cov * 100)}% of it. ${fl > 12 ? 'A tower: above Paris\'s 37 m limit.' : fl >= 5 && cov >= .6 ? 'Mid-rise, wall to wall: the Parisian recipe for density without towers.' : fl <= 2 ? 'Low-rise: lots of land, not much floor space.' : ''}`;
  }
  rf.addEventListener('input', draw); rc.addEventListener('input', draw);
  $$('.far-ex button').forEach(b => b.addEventListener('click', () => { const [f, c] = b.dataset.f.split(',').map(Number); rf.value = Math.round(f * 10); rc.value = c; draw(); }));
  draw();
})();

/* ════ FIG 4: density ════ */
(() => {
  const D = [['Manhattan', 28.5], ['Mumbai', 20.7], ['Paris', 20.4], ['Tokyo (23 wards)', 15.5], ['Delhi', 11.3], ['Chandigarh', 9.3], ['London', 5.7], ['Houston', 1.4]];
  $('#dens').innerHTML = D.map(([n, v]) => `<div class="d-row"><span>${n}</span><div class="ppl">${Array.from({ length: Math.round(v) }, (_, i) => `<i style="transition-delay:${i * 25}ms"></i>`).join('')}</div><b>${fmt(v * 1000)}/km²</b></div>`).join('');
})();

/* ════ FIG 5: lanes ════ */
(() => {
  const L = [['Private cars', '1–2 people per car', 600, 1600, '#9aa0a8'], ['Mixed traffic with frequent buses', '', 1000, 2800, '#c9a96b'], ['Dedicated bus lane', '', 4000, 8000, '#e4572e'], ['Light rail (4-car trains)', '', 10000, 15000, '#2a9d8f'], ['Dedicated transitway', 'up to', 15000, 25000, '#1d2733']];
  $('#lanes').innerHTML = L.map(([n, s, lo, hi, c]) => `<div class="lane"><span class="ln">${n}${s ? `<small>${s}</small>` : ''}</span><div class="bar"><i style="--w:${hi / 25000 * 100}%;background:${c}"></i><b style="${hi / 25000 > .9 ? 'color:#fff' : ''}">${fmt(lo)}–${fmt(hi)} people/hour</b></div></div>`).join('');
})();

/* ════ FIG 6: space for sixty ════ */
(() => {
  const svg = $('#space'); const S = 6; // px per metre
  function draw(m) {
    let g = `<rect x="0" y="40" width="760" height="${4 * 3.5 * S}" fill="#5b6470"/>`;
    for (let k = 1; k < 4; k++) g += `<line x1="0" x2="760" y1="${40 + k * 3.5 * S}" y2="${40 + k * 3.5 * S}" stroke="#fff" stroke-width="2" stroke-dasharray="${k === 2 ? '0' : '14 12'}" opacity=".8"/>`;
    g += `<rect x="0" y="${40 + 14 * S}" width="760" height="18" fill="#cfc6b2"/>`;
    let area = 0, label = '';
    if (m === 'car') {
      const n = 50; let i = 0;
      for (let lane = 0; lane < 4; lane++) for (let k = 0; k < 13 && i < n; k++, i++) { const x = 16 + k * 6 * S, y = 40 + lane * 3.5 * S + (3.5 - 1.8) / 2 * S; g += `<rect x="${x}" y="${y}" width="${4.5 * S}" height="${1.8 * S}" rx="4" fill="${['#e4572e', '#f2c14e', '#4a8cc4', '#e9e2d1', '#8e7dbe'][i % 5]}" style="animation:pop .4s ${i * 12}ms both"/><circle cx="${x + 2.6 * S}" cy="${y + .9 * S}" r="3" fill="#1d2733"/>`; }
      area = 50 * 6 * 3.5; label = '50 cars · about 1,000 m² of road, before parking';
    } else if (m === 'bus') {
      g += `<rect x="16" y="${40 + 3.5 * S + .5 * S}" width="${12 * S}" height="${2.5 * S}" rx="6" fill="#e4572e" style="animation:pop .4s both"/>`;
      for (let k = 0; k < 60; k++) g += `<circle cx="${22 + (k % 15) * 4.6}" cy="${40 + 3.5 * S + .5 * S + 4 + Math.floor(k / 15) * 3.4}" r="1.4" fill="#fff"/>`;
      area = 12 * 3.5 + 8; label = '1 bus · about 50 m² of road';
    } else {
      let i = 0; for (let row = 0; row < 10; row++) for (let k = 0; k < 6; k++, i++) { const x = 16 + row * 2 * S, y = 40 + 3.5 * S * 2 + .4 * S + k * 1.1 * S; g += `<g style="animation:pop .3s ${i * 10}ms both"><rect x="${x}" y="${y}" width="${1.8 * S}" height="${.4 * S}" rx="1" fill="#2a9d8f"/><circle cx="${x + .9 * S}" cy="${y + .2 * S}" r="2.4" fill="#1d2733"/></g>`; }
      area = 20 * 7; label = '60 bikes · about 140 m² of road';
    }
    g += `<text x="16" y="26" font-family="Inter Tight" font-weight="700" font-size="16" fill="#1d2733">${label}</text><text x="744" y="26" text-anchor="end" font-family="IBM Plex Mono" font-size="12" fill="#4a5361">0 — 20 m</text><line x1="${744 - 20 * S}" x2="744" y1="32" y2="32" stroke="#4a5361" stroke-width="2"/>`;
    g += `<text x="744" y="${40 + 14 * S + 13}" text-anchor="end" font-family="IBM Plex Mono" font-size="11" fill="#4a5361">four 3.5 m lanes</text>`;
    svg.innerHTML = g;
  }
  const st = document.createElement('style'); st.textContent = '@keyframes pop{from{opacity:0;transform:translateY(-6px)}}'; document.head.appendChild(st);
  $$('#fig-space .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-space .seg').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.m); }));
  draw('car');
})();

/* ════ FIG 7: street section ════ */
(() => {
  const svg = $('#section'), rd = $('#section-read');
  const T = {
    bld: ['Buildings', 'The street wall. Their height relative to the street width shapes how a street feels: about 1:1 to 1:2 feels comfortably enclosed.'],
    walk: ['Pavement / sidewalk', 'Usually 2–5 m wide. Space for walking, sitting, trees, lamps, bins and café tables. Also the lid over many of the utilities.'],
    tree: ['Street trees', 'Shade, cooler air, rainwater absorption. Their roots compete with pipes for underground space, so planners give them dedicated pits.'],
    bike: ['Bike lane', 'A protected lane, separated from traffic by a kerb or parked cars, carries far more people per metre than a car lane.'],
    road: ['Carriageway', 'Traffic lanes, typically 3–3.5 m each. The camber slopes rainwater to gutters at the edges.'],
    water: ['Water main', 'Pressurised drinking water, usually 1–1.5 m down, below the frost line. Small pipes branch off to each building.'],
    sewer: ['Sewer', 'The deepest pipe in most streets: wastewater flows by gravity, so sewers must keep sloping downhill all the way to the treatment plant.'],
    storm: ['Storm drain', 'Carries rainwater from the gutters. Many old cities (London, Paris, Old Delhi) combine it with the sewer, which overflows in heavy rain.'],
    gas: ['Gas main', 'Piped gas for cooking and heating, kept shallow and away from electric cables.'],
    power: ['Electricity ducts', 'Power cables in protective ducts, often in a shared trench with telecoms.'],
    fibre: ['Telecom & fibre', 'Phone, cable and fibre-optic lines. The newest, smallest and most often dug-up layer.'],
    metro: ['Metro tunnel', 'Deep below everything else. Tunnel-boring machines can pass under buildings, but stations must be dug from the surface or carved out underground.']
  };
  let g = `<rect x="0" y="0" width="900" height="200" fill="#dfe9f2"/>`;
  g += `<g class="hit" data-k="bld"><rect x="0" y="40" width="110" height="160" fill="#cdbb98"/><rect x="790" y="20" width="110" height="180" fill="#cdbb98"/>${[60, 100, 140].map(y => `<rect x="20" y="${y}" width="22" height="22" fill="#8fb3d1"/><rect x="62" y="${y}" width="22" height="22" fill="#8fb3d1"/><rect x="812" y="${y - 20}" width="22" height="22" fill="#8fb3d1"/><rect x="852" y="${y - 20}" width="22" height="22" fill="#8fb3d1"/>`).join('')}</g>`;
  g += `<rect x="0" y="200" width="900" height="280" fill="#a58b6a"/><rect x="0" y="200" width="900" height="280" fill="url(#soil)" opacity=".25"/>`;
  g += `<defs><pattern id="soil" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="#5a4630"/><circle cx="9" cy="8" r="1" fill="#5a4630"/></pattern></defs>`;
  g += `<g class="hit" data-k="walk"><rect x="110" y="192" width="120" height="12" fill="#cfc6b2"/><rect x="670" y="192" width="120" height="12" fill="#cfc6b2"/></g>`;
  g += `<g class="hit" data-k="tree">${[170, 730].map(x => `<rect x="${x - 3}" y="140" width="6" height="54" fill="#6b4f33"/><circle cx="${x}" cy="125" r="34" fill="#5f9a4a"/><circle cx="${x - 18}" cy="138" r="20" fill="#6fae57"/><path d="M${x} 204 q-20 25 -34 30 M${x} 204 q18 22 30 28 M${x} 204 v34" stroke="#6b4f33" stroke-width="3" fill="none"/>`).join('')}</g>`;
  g += `<g class="hit" data-k="bike"><rect x="230" y="196" width="60" height="8" fill="#2a9d8f"/><rect x="610" y="196" width="60" height="8" fill="#2a9d8f"/><text x="260" y="186" text-anchor="middle" font-size="18">🚲</text></g>`;
  g += `<g class="hit" data-k="road"><rect x="290" y="198" width="320" height="8" fill="#4b5563"/><line x1="450" x2="450" y1="198" y2="206" stroke="#f2c14e" stroke-width="3"/><rect x="330" y="176" width="44" height="20" rx="5" fill="#e4572e"/><rect x="510" y="172" width="70" height="24" rx="4" fill="#4a8cc4"/></g>`;
  g += `<g class="hit" data-k="fibre"><rect x="140" y="222" width="70" height="12" rx="3" fill="#f39c3d"/><rect x="690" y="222" width="70" height="12" rx="3" fill="#f39c3d"/></g>`;
  g += `<g class="hit" data-k="power"><circle cx="250" cy="240" r="8" fill="#d43d3d"/><circle cx="270" cy="240" r="8" fill="#d43d3d"/><circle cx="630" cy="240" r="8" fill="#d43d3d"/><circle cx="650" cy="240" r="8" fill="#d43d3d"/></g>`;
  g += `<g class="hit" data-k="gas"><circle cx="330" cy="246" r="9" fill="#f2c14e" stroke="#1d2733"/></g>`;
  g += `<g class="hit" data-k="water"><circle cx="560" cy="262" r="15" fill="#4a8cc4" stroke="#1d2733"/></g>`;
  g += `<g class="hit" data-k="storm"><circle cx="400" cy="282" r="20" fill="#7c97a8" stroke="#1d2733"/></g>`;
  g += `<g class="hit" data-k="sewer"><circle cx="470" cy="318" r="30" fill="#7a5a3c" stroke="#1d2733" stroke-width="2"/></g>`;
  g += `<g class="hit" data-k="metro"><rect x="330" y="390" width="240" height="70" rx="35" fill="#3a3f47"/><rect x="360" y="410" width="180" height="30" rx="6" fill="#d9d4c7"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${372 + k * 34}" y="416" width="22" height="12" fill="#8fb3d1"/>`).join('')}</g>`;
  g += `<text x="890" y="470" text-anchor="end" font-family="IBM Plex Mono" font-size="11" fill="#f3eee3">not to scale</text>`;
  svg.innerHTML = g;
  $$('.hit', svg).forEach(h => { const show = () => { $$('.hit', svg).forEach(x => x.classList.toggle('on', x === h)); const [t, d] = T[h.dataset.k]; rd.innerHTML = `<b>${t}.</b> ${d}`; }; h.addEventListener('mouseenter', show); h.addEventListener('click', show); });
})();

/* ════ FIG 8: Haussmann building ════ */
(() => {
  const svg = $('#hb'), list = $('#hb-list');
  const F = [
    ['roof', 'Mansard roof & attic', 'Grey zinc at a 45° slope, with dormer windows. Under it: the <i>chambres de bonne</i>, tiny servants\' rooms.', 40, 80],
    ['f5', '5th floor', 'A second continuous balcony, mostly for looks: it ties the façade together along the whole street.', 120, 50],
    ['f4', '3rd & 4th floors', 'Middle-class apartments. Simpler windows, individual balconies or none.', 170, 100],
    ['noble', '2nd floor: the étage noble', 'The grandest apartment, with the tallest ceilings and a continuous wrought-iron balcony. Before lifts, the best floor was low but above the street noise.', 270, 60],
    ['entresol', 'Entresol (mezzanine)', 'A low floor above the shops, often used by the shopkeepers to live or store goods.', 330, 40],
    ['ground', 'Ground floor', 'Shops and the grand carriage entrance, faced with heavy rusticated stone.', 370, 70]
  ];
  let g = `<rect x="0" y="0" width="420" height="520" fill="#dfe9f2"/>`;
  // building body
  g += `<path d="M60 120 L60 440 L360 440 L360 120 Z" fill="#efe3c8" stroke="#1d2733" stroke-width="1.5"/>`;
  g += `<path data-f="roof" class="fl" d="M60 120 L90 40 L330 40 L360 120 Z" fill="#7d8691" stroke="#1d2733" stroke-width="1.5"/>`;
  for (let k = 0; k < 4; k++) g += `<rect x="${110 + k * 60}" y="62" width="26" height="34" fill="#d9e3ec" stroke="#1d2733"/><path d="M${106 + k * 60} 64 L${123 + k * 60} 50 L${140 + k * 60} 64" fill="#7d8691" stroke="#1d2733"/>`;
  const win = (y, h, bal) => { let s = ''; for (let k = 0; k < 5; k++) s += `<rect x="${80 + k * 56}" y="${y}" width="30" height="${h}" fill="#9db7cc" stroke="#1d2733" stroke-width="1"/>`; if (bal === 'cont') s += `<rect x="66" y="${y + h - 2}" width="288" height="8" fill="none" stroke="#1d2733" stroke-width="2"/><line x1="66" x2="354" y1="${y + h + 2}" y2="${y + h + 2}" stroke="#1d2733" stroke-width="1" stroke-dasharray="2 3"/>`; return s; };
  g += `<g class="fl" data-f="f5">${win(128, 34, 'cont')}<rect x="60" y="120" width="300" height="50" fill="transparent"/></g>`;
  g += `<g class="fl" data-f="f4">${win(180, 34)}${win(226, 34)}<rect x="60" y="170" width="300" height="100" fill="transparent"/></g>`;
  g += `<g class="fl" data-f="noble">${win(276, 42, 'cont')}<rect x="60" y="270" width="300" height="60" fill="transparent"/></g>`;
  g += `<line x1="56" x2="364" y1="120" y2="120" stroke="#1d2733" stroke-width="4"/>`;
  g += `<g class="fl" data-f="entresol">${win(334, 22)}<rect x="60" y="330" width="300" height="40" fill="transparent"/></g>`;
  g += `<g class="fl" data-f="ground"><rect x="60" y="370" width="300" height="70" fill="#e2d2ae"/>${[0, 1, 2, 3, 4, 5, 6].map(k => `<line x1="60" x2="360" y1="${378 + k * 9}" y2="${378 + k * 9}" stroke="#1d2733" stroke-opacity=".2"/>`).join('')}<rect x="76" y="384" width="62" height="56" fill="#4a5361"/><rect x="180" y="380" width="60" height="60" rx="30" fill="#6b4f33"/><rect x="282" y="384" width="62" height="56" fill="#4a5361"/></g>`;
  g += `<rect x="0" y="440" width="420" height="80" fill="#cfc6b2"/><text x="210" y="480" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" fill="#4a5361">boulevard</text>`;
  svg.innerHTML = g;
  list.innerHTML = F.map(([k, t, d]) => `<li data-f="${k}"><b>${t}</b>${d}</li>`).join('');
  function hl(k) { $$('.fl', svg).forEach(e => e.style.filter = e.dataset.f === k ? 'drop-shadow(0 0 0 #e4572e) brightness(1.08)' : ''); $$('.fl', svg).forEach(e => e.style.outline = ''); $$('li', list).forEach(li => li.classList.toggle('on', li.dataset.f === k));
    const old = $('#hb-mark', svg); old && old.remove(); const f = F.find(x => x[0] === k); svg.insertAdjacentHTML('beforeend', `<rect id="hb-mark" x="54" y="${f[3]}" width="312" height="${f[4]}" fill="rgba(228,87,46,.18)" stroke="#e4572e" stroke-width="3" pointer-events="none"/>`); }
  $$('li', list).forEach(li => { li.addEventListener('mouseenter', () => hl(li.dataset.f)); li.addEventListener('click', () => hl(li.dataset.f)); });
  $$('.fl', svg).forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('mouseenter', () => hl(e.dataset.f)); e.addEventListener('click', () => hl(e.dataset.f)); });
  hl('noble');
})();

/* ════ FIG 9: 1916 setback ════ */
(() => {
  const svg = $('#setback'), rsw = $('#r-sw'), rfl = $('#r-fl'), rd = $('#sb-read'); let rule = '1916';
  function draw() {
    const W = +rsw.value ? 100 : 60, floors = +rfl.value, FH = 12; // ft
    $('#o-sw').textContent = W === 100 ? '100 ft (avenue)' : '60 ft (side street)'; $('#o-fl').textContent = floors;
    const LOT = 200, wallH = 2 * W, slope = wallH / (W / 2); // envelope from street centre
    const total = floors * FH;
    const scale = Math.min(1.25, 380 / Math.max(total + 40, 520));
    const SX = Math.max(30, (560 - (W + LOT) * scale) / 2 - 40), X0 = SX + W * scale, Y0 = 410; // building line at X0, ground Y0
    const sx = ft => X0 + ft * scale, sy = ft => Y0 - ft * scale;
    let g = `<rect x="0" y="${Y0}" width="560" height="30" fill="#b7ad97"/>`;
    g += `<rect x="${SX}" y="${Y0 - 2}" width="${W * scale}" height="6" fill="#5b6470"/><text x="${SX + W * scale}" y="${Y0 + 16}" text-anchor="end" font-family="IBM Plex Mono" font-size="10" fill="#1d2733">street ${W} ft ←</text>`;
    g += `<rect x="${sx(0)}" y="${Y0}" width="${LOT * scale}" height="4" fill="#1d2733"/><text x="${sx(0) + 4}" y="${Y0 + 26}" font-family="IBM Plex Mono" font-size="10" fill="#1d2733">→ lot 200 ft</text>`;
    let floorArea = 0; let maxH = 0;
    const towerA = 50, towerB = 150;
    for (let k = 0; k < floors; k++) {
      const h = k * FH; let a = 0, b = LOT;
      if (rule === '1916' && h + FH > wallH) { const off = (h + FH - wallH) / slope; a = Math.max(a, off); if (a > towerA) { a = towerA; b = towerB; } }
      if (b <= a) break;
      floorArea += (b - a); maxH = h + FH;
      g += `<rect x="${sx(a)}" y="${sy(h + FH)}" width="${(b - a) * scale}" height="${FH * scale}" fill="${rule === '1916' ? '#e9dcc0' : '#cdbb98'}" stroke="#1d2733" stroke-width=".5"/>`;
    }
    if (rule === '1916') {
      const cx = SX + W / 2 * scale; const hTop = Math.max(total, wallH) + 80;
      g += `<line x1="${cx}" y1="${Y0}" x2="${cx + (hTop / slope) * scale}" y2="${sy(hTop)}" stroke="#e4572e" stroke-width="2" stroke-dasharray="7 5"/>`;
      g += `<line x1="${sx(towerA)}" y1="${sy(wallH + towerA * slope)}" x2="${sx(towerA)}" y2="${Math.max(10, sy(hTop))}" stroke="#2a9d8f" stroke-width="2" stroke-dasharray="4 4"/><line x1="${sx(towerB)}" y1="${sy(wallH + towerA * slope)}" x2="${sx(towerB)}" y2="${Math.max(10, sy(hTop))}" stroke="#2a9d8f" stroke-width="2" stroke-dasharray="4 4"/>`;
      g += `<text x="${cx + 6}" y="${sy(wallH * .6)}" font-family="Inter Tight" font-weight="700" font-size="12" fill="#e4572e" transform="rotate(${-Math.atan(slope) * 180 / Math.PI} ${cx + 6} ${sy(wallH * .6)})">sky exposure plane</text>`;
      g += `<text x="${sx(towerB) + 6}" y="${Math.max(24, sy(Math.min(total, 900)) + 14)}" font-family="Inter Tight" font-weight="700" font-size="12" fill="#2a9d8f">tower zone: ¼ of lot, no limit</text>`;
    }
    // sun
    g += `<circle cx="40" cy="40" r="16" fill="#f2c14e"/>`;
    const sunReach = rule === '1916' ? 'Sunlight still reaches the street most of the day.' : 'The street sits in shadow for most of the day.';
    svg.innerHTML = g;
    rd.innerHTML = rule === '1916' ? `Your building: <b>${Math.round(maxH / FH)} floors, ${Math.round(maxH)} ft</b>. Street wall up to ${wallH} ft (twice the street width), then it must step back inside the red line, until only the tower over a quarter of the lot keeps rising. ${sunReach}` : `The Equitable approach: <b>${floors} floors</b> straight up from the lot line, ${fmt(floors * FH)} ft high, with no setbacks. ${sunReach}`;
  }
  $$('#fig-setback .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-setback .seg').forEach(x => x.classList.toggle('on', x === b)); rule = b.dataset.r; draw(); }));
  rsw.addEventListener('input', draw); rfl.addEventListener('input', draw); draw();
})();

/* ════ FIG 10: Japan vs US ════ */
(() => {
  const ICON = {
    house: '<path d="M8 24 L24 10 L40 24 V40 H8Z" fill="#f2c14e" stroke="#1d2733" stroke-width="2"/><rect x="20" y="28" width="8" height="12" fill="#1d2733"/>',
    duplex: '<path d="M4 24 L16 13 L28 24 V40 H4Z M20 24 L32 13 L44 24 V40 H20Z" fill="#f2c14e" stroke="#1d2733" stroke-width="2"/>',
    apt: '<rect x="12" y="8" width="24" height="32" fill="#cdbb98" stroke="#1d2733" stroke-width="2"/>' + [12, 20, 28].map(y => `<rect x="16" y="${y}" width="5" height="5" fill="#1d2733"/><rect x="27" y="${y}" width="5" height="5" fill="#1d2733"/>`).join(''),
    shop: '<rect x="8" y="18" width="32" height="22" fill="#fff" stroke="#1d2733" stroke-width="2"/><path d="M6 18 L10 10 H38 L42 18Z" fill="#e4572e" stroke="#1d2733" stroke-width="2"/><rect x="20" y="28" width="8" height="12" fill="#1d2733"/>',
    cafe: '<path d="M12 18 H32 V30 a8 8 0 0 1 -8 8 H20 a8 8 0 0 1 -8 -8Z" fill="#fff" stroke="#1d2733" stroke-width="2"/><path d="M32 21 h4 a4 4 0 0 1 0 8 h-4" fill="none" stroke="#1d2733" stroke-width="2"/><path d="M18 8 q2 4 0 7 M24 8 q2 4 0 7" stroke="#8a8f98" stroke-width="2" fill="none"/>',
    office: '<rect x="10" y="14" width="28" height="20" rx="2" fill="#8e7dbe" stroke="#1d2733" stroke-width="2"/><rect x="18" y="34" width="12" height="4" fill="#1d2733"/>',
    clinic: '<rect x="8" y="12" width="32" height="28" fill="#fff" stroke="#1d2733" stroke-width="2"/><path d="M21 18 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6Z" fill="#e4572e"/>',
    school: '<path d="M6 20 L24 10 L42 20 V40 H6Z" fill="#2a9d8f" stroke="#1d2733" stroke-width="2"/><rect x="20" y="28" width="8" height="12" fill="#fff"/>',
    workshop: '<rect x="8" y="18" width="32" height="22" fill="#cdbb98" stroke="#1d2733" stroke-width="2"/><path d="M8 18 L16 10 L24 18 L32 10 L40 18" fill="none" stroke="#1d2733" stroke-width="2"/><circle cx="24" cy="30" r="5" fill="none" stroke="#1d2733" stroke-width="2"/>',
    adu: '<path d="M6 26 L18 16 L30 26 V40 H6Z" fill="#f2c14e" stroke="#1d2733" stroke-width="2"/><path d="M30 32 L37 26 L44 32 V40 H30Z" fill="#f6dc94" stroke="#1d2733" stroke-width="2"/>'
  };
  const ITEMS = [['house', 'Detached house', 'yes', 'yes'], ['adu', 'Granny flat', 'limited', 'yes'], ['duplex', 'Duplex', 'no', 'yes'], ['apt', 'Small apartment building', 'no', 'yes'], ['shop', 'Corner shop', 'no', 'yes'], ['cafe', 'Café in a home', 'no', 'yes'], ['office', 'Home office / studio', 'limited', 'yes'], ['workshop', 'Small craft workshop', 'no', 'yes'], ['clinic', 'Clinic', 'no', 'yes'], ['school', 'School', 'conditional', 'yes']];
  const box = $('#jp-grid');
  function draw(sys) {
    box.innerHTML = ITEMS.map(([k, n, us, jp]) => { const v = sys === 'us' ? us : jp; const ok = v === 'yes'; return `<div class="jp-item ${ok ? 'yes' : v === 'no' ? 'no' : ''}"><svg viewBox="0 0 48 48">${ICON[k]}</svg>${n}<small>${v === 'yes' ? '✓ allowed' : v === 'no' ? '✗ not allowed' : v === 'limited' ? '~ restricted' : '~ special permit'}</small></div>`; }).join('');
  }
  $$('#fig-japan .seg').forEach(b => b.addEventListener('click', () => { $$('#fig-japan .seg').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.j); }));
  draw('us');
})();

/* ════ live maps ════ */
const TILES = {
  map: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', 'Tiles © Esri, HERE, Garmin, © OpenStreetMap contributors and the GIS user community'],
  sat: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', 'Imagery © Esri, Maxar, Earthstar Geographics and the GIS user community']
};
function layer(kind) { return L.tileLayer(TILES[kind][0], { attribution: TILES[kind][1], maxZoom: 19 }); }
const TOURS = {
  paris: [
    [48.8546, 2.3477, 15, 'Île de la Cité', 'The island where Paris began as Roman Lutetia. Notre-Dame sits at its eastern end. Haussmann cleared most of the medieval lanes here.'],
    [48.8738, 2.2950, 16, 'The Étoile', 'Twelve avenues meeting at the Arc de Triomphe. Switch to satellite to see the star and the uniform blocks between the spokes.'],
    [48.8678, 2.3335, 16, 'Avenue de l\'Opéra', 'A classic Haussmann cut: a straight avenue sliced diagonally through older blocks to frame the Opéra Garnier at its end.'],
    [48.8590, 2.3600, 17, 'Le Marais', 'One of the few districts Haussmann mostly spared. Compare its crooked medieval lanes with the boulevards nearby.'],
    [48.8700, 2.3020, 14, 'The historical axis', 'From the Louvre through the Tuileries and up the Champs-Élysées to the Arc, and on to La Défense on the horizon.'],
    [48.8920, 2.2400, 15, 'La Défense', 'The business district where Paris put its towers, just beyond the city limit, at the end of the axis.'],
    [48.8790, 2.2840, 15, 'The Périphérique', 'The ring motorway at Porte Maillot: the hard edge between Paris proper and its suburbs.']
  ],
  nyc: [
    [40.7075, -74.0110, 16, 'Lower Manhattan', 'Before the grid: the crooked colonial streets around Wall Street, laid out long before 1811.'],
    [40.7540, -73.9840, 14, 'The grid', 'Avenues running north–south, streets east–west. Long thin blocks, all the same, as far as the eye can see.'],
    [40.7411, -73.9897, 17, 'Broadway & the Flatiron', 'Broadway slices diagonally across the grid, leaving triangles like this one at Madison Square.'],
    [40.7330, -74.0030, 16, 'Greenwich Village', 'An older street pattern at an angle to the grid, the neighbourhood Jane Jacobs defended.'],
    [40.7812, -73.9665, 13, 'Central Park', '843 acres set aside in 1857, a rectangle cut out of the grid.'],
    [40.7480, -74.0048, 16, 'The High Line', 'An elevated freight railway turned into a linear park along the west side.'],
    [40.7061, -73.9969, 15, 'Brooklyn Bridge', 'Opened in 1883; the arteries over the East River helped make Brooklyn and Manhattan one city.']
  ],
  tokyo: [
    [35.6852, 139.7528, 14, 'Imperial Palace', 'The site of Edo Castle, still ringed by its moats at the heart of the city.'],
    [35.6812, 139.7400, 12, 'The Yamanote loop', 'Zoom out: the loop line encircles central Tokyo, with major hubs like Shinjuku, Shibuya, Ikebukuro and Tokyo Station on it.'],
    [35.6896, 139.7006, 16, 'Shinjuku', 'The busiest station in the world, with skyscrapers on the west side and a dense entertainment district to the east.'],
    [35.6595, 139.7005, 17, 'Shibuya', 'The scramble crossing and a rail-company hub rebuilt with new towers above the station.'],
    [35.5975, 139.6672, 16, 'Den-en-chōfu', 'A railway-company garden suburb from the 1920s: streets fan out from the station in semicircles.'],
    [35.7085, 139.6650, 17, 'Residential Nakano', 'A typical Tokyo neighbourhood: narrow lanes, small houses and apartments, shops near the station.']
  ]
};
function initTour(fig) {
  const key = fig.dataset.tour, stops = TOURS[key]; const el = $('.map', fig), txt = $('.stop-text', fig), sbox = $('.stops', fig);
  const map = L.map(el, { zoomControl: true, scrollWheelZoom: false }).setView([stops[0][0], stops[0][1]], stops[0][2]);
  let cur = layer('map').addTo(map);
  const pinIcon = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  const mk = L.marker([stops[0][0], stops[0][1]], { icon: pinIcon }).addTo(map);
  sbox.innerHTML = stops.map((s, i) => `<button type="button" data-i="${i}"><i>${i + 1}</i>${s[3]}</button>`).join('');
  function go(i) { const s = stops[i]; $$('button', sbox).forEach((b, k) => b.classList.toggle('on', k === i)); map.flyTo([s[0], s[1]], s[2], { duration: RM ? 0 : 1.6 }); mk.setLatLng([s[0], s[1]]); txt.innerHTML = `<b>${i + 1}. ${s[3]}.</b> ${s[4]}`; }
  $$('button', sbox).forEach(b => b.addEventListener('click', () => go(+b.dataset.i)));
  $$('.layer-toggle .seg', fig).forEach(b => b.addEventListener('click', () => { $$('.layer-toggle .seg', fig).forEach(x => x.classList.toggle('on', x === b)); map.removeLayer(cur); cur = layer(b.dataset.l).addTo(map); }));
  el.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });
  go(0);
  setTimeout(() => map.invalidateSize(), 200);
}
function initTwin(fig) {
  const A = [28.6528, 77.2335], B = [30.7337, 76.7725], Z = 16;
  const mA = L.map('twin-a', { zoomControl: false, scrollWheelZoom: false, zoomSnap: 1 }).setView(A, Z);
  const mB = L.map('twin-b', { zoomControl: false, scrollWheelZoom: false, zoomSnap: 1 }).setView(B, Z);
  let kind = 'sat'; let lA = layer(kind).addTo(mA), lB = layer(kind).addTo(mB);
  const sq = c => { const dLat = 250 / 111320, dLng = 250 / (111320 * Math.cos(c[0] * Math.PI / 180)); return [[c[0] - dLat, c[1] - dLng], [c[0] + dLat, c[1] + dLng]]; };
  L.rectangle(sq(A), { color: '#fff', weight: 2, fill: false, dashArray: '6 5' }).addTo(mA);
  L.rectangle(sq(B), { color: '#fff', weight: 2, fill: false, dashArray: '6 5' }).addTo(mB);
  let syncing = false;
  const sync = (from, to) => from.on('zoomend', () => { if (syncing) return; syncing = true; to.setZoom(from.getZoom()); syncing = false; });
  sync(mA, mB); sync(mB, mA);
  $$('[data-zz]', fig).forEach(b => b.addEventListener('click', () => { const z = clamp(mA.getZoom() + +b.dataset.zz, 13, 18); mA.setZoom(z); mB.setZoom(z); }));
  $$('.layer-toggle .seg', fig).forEach(b => b.addEventListener('click', () => { $$('.layer-toggle .seg', fig).forEach(x => x.classList.toggle('on', x === b)); kind = b.dataset.l; mA.removeLayer(lA); mB.removeLayer(lB); lA = layer(kind).addTo(mA); lB = layer(kind).addTo(mB); }));
  setTimeout(() => { mA.invalidateSize(); mB.invalidateSize(); }, 200);
}
function whenLeaflet(fn) { if (window.L) fn(); else setTimeout(() => whenLeaflet(fn), 150); }
const mapIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; mapIO.unobserve(e.target); whenLeaflet(() => { try { e.target.id === 'twin' ? initTwin(e.target) : initTour(e.target); } catch (err) { console.error(err); } }); }), { rootMargin: '300px' });
$$('[data-tour], #twin').forEach(f => mapIO.observe(f));

/* ════ compare & lessons ════ */
$('#compare').innerHTML = [['', 'Shahjahanabad (1639)', 'Chandigarh (1951)'], ['Who planned it', 'The emperor\'s court; then three centuries of residents', 'Le Corbusier\'s team for a new democratic state'], ['Big idea', 'A city around a palace, a mosque and a grand market street', 'A machine for living: sectors, roads and a civic “head”'], ['Street pattern', 'Grand avenues, then branching organic lanes and gated mohallas', 'A rectangular grid of sectors with a strict 7-level road hierarchy'], ['Land use', 'Thoroughly mixed: homes, workshops, shops and worship together', 'Separated: residential sectors, a commercial centre, an industrial area, a capitol'], ['Density', 'Extremely high, buildings wall to wall', 'Low to moderate, with generous green space'], ['Getting around', 'On foot, rickshaw, cart; cars struggle', 'Designed around the car and wide roads'], ['Climate design', 'Shaded lanes, inward-facing courtyard havelis', 'Brise-soleil sun-breakers, deep verandas, tree-lined avenues'], ['Infrastructure', 'Retrofitted, overstretched, hard to upgrade', 'Planned in from the start, comparatively excellent'], ['Weakness', 'Congestion, fire risk, crumbling heritage, poor services', 'Car dependence, rigidity, growth pushed to the periphery']].map((r, i) => `<div class="cmp-row${i === 0 ? ' h' : ''}"><div class="k">${r[0]}</div><div class="o">${r[1]}</div><div class="n">${r[2]}</div></div>`).join('');
$('#lessons').innerHTML = [['Plan the skeleton early.', 'Streets, transit lines, water, sewers and parks are cheap to reserve before a city grows and ruinously expensive after.'], ['Connect the streets.', 'Small blocks and many intersections beat cul-de-sacs for walking, traffic and street life.'], ['Mix uses.', 'Let homes, shops, schools and jobs sit near each other. Strict separation forces everyone into cars.'], ['Density is about form, not towers.', 'Paris is denser than most skyscraper cities. Wall-to-wall mid-rise can house a lot of people beautifully.'], ['Move people, not cars.', 'A bus lane carries five times more people than a car lane. Build transit first and let the city grow around it.'], ['Respect the underground.', 'Pipes, drains and cables decide what a city can become. Infrastructure is planning.'], ['Set aside green space before it\'s gone.', 'Central Park could never be bought today.'], ['Work with property, not against it.', 'Haussmann needed an emperor; Tokyo\'s land readjustment let owners share the gains.'], ['Let the city change.', 'Rigid plans freeze cities; flexible rules like Japan\'s let them keep building and stay affordable.'], ['Give people a voice, but not a veto on the future.', 'Jane Jacobs was right to fight the highways. Cities still need to let newcomers in.']].map(([b, s]) => `<li><b>${b}</b>${s}</li>`).join('');

onScroll();
})();

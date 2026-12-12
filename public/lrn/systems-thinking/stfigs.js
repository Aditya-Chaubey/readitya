/* lrn · No.38 · Hidden Wiring — figures 10–17 and the quiz (helpers from st.js via window.__st) */
(() => {
'use strict';
const S = window.__st; if (!S) return;
const { $, $$, RM, esc, clamp, lerp, TAU, num, seeded, C, F, fnt, mk, ptr, loop, once, tween, grid, ticks, label, xt, dashed, line, rr, pill, curveArrow, loopBadge, segs } = S;

/* ════ FIG 10: the phantom jam (optimal-velocity model on a 230 m ring) ════ */
(() => {
  const o = mk('ringcv', { mh: 560 }); if (!o) return; const rg = $('#r-cars'), rd = $('#ring-read');
  const L = 230, VMAX = 8.33, A = 1.0, WD = 3; let cars = [], hist = [], acc = 0, simT = 0, braked = false, minV = VMAX;
  let HC = 10.45;
  const V = h => VMAX * (Math.tanh((h - HC) / WD) + Math.tanh(HC / WD)) / (1 + Math.tanh(HC / WD));
  function reset() { const N = +rg.value; cars = []; for (let i = 0; i < N; i++) { const x = i * L / N; cars.push({ x, v: V(L / N) }); } hist = []; simT = 0; braked = false; minV = VMAX; }
  rg.addEventListener('input', () => { reset(); read(); });
  $('#ring-reset').addEventListener('click', () => { reset(); read(); });
  $('#ring-brake').addEventListener('click', () => { if (cars.length) { cars[0].v *= .25; braked = true; minV = VMAX; } });
  once($('#fig-ring'), () => setTimeout(() => { if (!braked) { cars[0].v *= .25; braked = true; } }, 1800));
  function step(h) { const N = cars.length, acc2 = []; for (let i = 0; i < N; i++) { const nx = cars[(i + 1) % N]; let gap = nx.x - cars[i].x; if (gap <= 0) gap += L; acc2.push(A * (V(gap) - cars[i].v)); } for (let i = 0; i < N; i++) { cars[i].v = Math.max(0, cars[i].v + acc2[i] * h); cars[i].x = (cars[i].x + cars[i].v * h) % L; } simT += h; }
  function read() { $('#o-cars').textContent = rg.value + ' cars'; const N = +rg.value, gap = L / N, stable = N <= 17;
    const vs = cars.map(c => c.v), mn = Math.min(...vs); if (braked) minV = Math.min(minV, mn);
    rd.innerHTML = !braked ? `${N} cars, one every <b>${gap.toFixed(1)} m</b>, all cruising at ${Math.round(vs[0] * 3.6)} km/h. Smooth, for now. Press <em>tap the brakes</em>.` :
      stable ? `With ${N} cars there's room to absorb the hesitation: the slowdown fades as it passes back. Slowest car now: <b>${Math.round(mn * 3.6)} km/h</b>. Add cars until the ripple stops fading.` :
      `With ${N} cars, one small hesitation has grown into a <b>stop-and-go wave</b>. Slowest car now: <b>${Math.round(mn * 3.6)} km/h</b>. In the right-hand chart the jam (red) drifts backwards against the traffic. Nobody caused it, and it doesn't go away.`; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const cx = sm ? W / 2 : W * .27, cy = sm ? H * .26 : H / 2, R = sm ? Math.min(W * .36, H * .21) : Math.min(W * .21, H * .4);
    c.strokeStyle = '#2a3050'; c.lineWidth = 26; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); dashed(c, 0, 0, 0, 0, C.grid);
    c.setLineDash([6, 8]); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.setLineDash([]);
    const col = v => v < 1.2 ? C.pink : v < 4 ? C.r : v < 6.5 ? C.gold : C.b;
    cars.forEach((car, i) => { const a = car.x / L * TAU - Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.fillStyle = col(car.v); rr(c, -5, -8, 10, 16, 3); c.fill(); if (i === 0) { c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(); } c.restore(); });
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('230 m RING', cx, cy - 6); c.fillText('→ driving direction', cx, cy + 12);
    // time-space diagram
    const X0 = sm ? 30 : W * .54, X1 = W - 16, Y1 = sm ? H * .54 : 30, Y0 = H - 30;
    c.fillStyle = '#0b0e1a'; c.fillRect(X0, Y1, X1 - X0, Y0 - Y1);
    const n = hist.length; hist.forEach((row, k) => { const y = Y0 - (n - 1 - k) * (Y0 - Y1) / 300; row.forEach(([x, v]) => { c.fillStyle = col(v); c.fillRect(X0 + x / L * (X1 - X0) - 1.5, y - 1, 3, 2); }); });
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('POSITION ON RING →', X0, Y0 + 18); c.save(); c.translate(X0 - 8, Y1 + 4); c.rotate(-Math.PI / 2); c.textAlign = 'right'; c.fillText('← TIME (now at bottom)', 0, 0); c.restore();
  };
  loop($('#fig-ring'), (t, dt) => { const sub = 6, h = Math.min(.05, dt) * 3 / sub; for (let s = 0; s < sub; s++) step(h); acc += dt; if (acc > .06) { acc = 0; hist.push(cars.map(c => [c.x, c.v])); if (hist.length > 300) hist.shift(); read(); } o.draw(); });
  reset(); read(); o.draw();
})();

/* ════ FIG 11: pay for tails ════ */
(() => {
  const o = mk('bntcv', { mh: 400 }); if (!o) return; const rg = $('#r-bounty'), rd = $('#bnt-read'); let res = null, shown = 25;
  function sim(b) { let R = 10000, Fm = 0, paid = 0; const out = [{ R, tails: 0, farm: 0 }]; for (let m = 0; m < 24; m++) { const ct = R * Math.min(.45, .03 * b); R -= ct * (1 - .45); const target = b > 3 ? (b - 3) * 1200 : 0; Fm += .25 * (target - Fm); R += Fm * .35; R += R * .06 * (1 - R / 14000); paid += (ct + Fm) * b; out.push({ R, tails: ct + Fm, farm: Fm, paid }); } return out; }
  function run(anim) { res = sim(+rg.value); if (anim) tween(3000, t => { shown = Math.round(t * 25); o.draw(); }); else { shown = 25; o.draw(); } }
  rg.addEventListener('input', () => run(false)); $('#bnt-play').addEventListener('click', () => run(true)); once($('#fig-bounty'), () => run(true));
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const b = +rg.value; $('#o-bounty').textContent = b + (b === 1 ? ' cent' : ' cents'); if (!res) res = sim(b);
    const max = 20000, X0 = sm ? 48 : 64, X1 = W - (sm ? 16 : 110), Y1 = 30, Y0 = H - 34, sx = m => X0 + m / 24 * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    grid(c, X0, X1, [0, 5000, 10000, 15000, 20000], sy, v => v ? (v / 1000) + 'k' : '0');
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('RATS IN THE CITY · TAILS PAID FOR PER MONTH', X0, Y1 - 12); c.textAlign = 'center'; for (let m = 0; m <= 24; m += 6) xt(c, 'month ' + m, sx(m), X0, X1, Y0 + 18);
    const d = res.slice(0, Math.max(1, shown)), bw = (X1 - X0) / 25 * .55;
    d.forEach((p, m) => { if (!m) return; c.fillStyle = 'rgba(255,209,102,.6)'; c.fillRect(sx(m) - bw / 2, sy(Math.min(max, p.tails)), bw, Y0 - sy(Math.min(max, p.tails))); c.fillStyle = 'rgba(239,111,154,.75)'; c.fillRect(sx(m) - bw / 2, sy(Math.min(max, p.farm)), bw, Y0 - sy(Math.min(max, p.farm))); });
    dashed(c, X0, sy(10000), X1, sy(10000), 'rgba(255,255,255,.3)'); line(c, d.map((p, m) => [sx(m), sy(p.R)]), C.r, 3.5);
    if (!sm) { label(c, 'rats', X1 + 10, sy(res[24].R) + 4, C.r); label(c, 'tails paid', X1 + 10, Math.min(Y0 - 30, sy(Math.min(max, res[24].tails)) + 4), C.gold); if (res[24].farm > 500) label(c, 'from farms', X1 + 10, Math.min(Y0 - 6, sy(res[24].farm) + 24), C.pink); }
    else { label(c, 'rats', X0 + 8, Y1 + 8, C.r); label(c, 'tails', X0 + 58, Y1 + 8, C.gold); label(c, 'farmed', X0 + 112, Y1 + 8, C.pink); }
    const fin = res[24], ch = Math.round((fin.R / 10000 - 1) * 100), paid = fin.paid || 0;
    rd.innerHTML = shown < 25 ? `Month ${Math.max(0, shown - 1)}: <b>${num(d[d.length - 1].R)}</b> rats.` :
      b === 0 ? `No bounty: the rats breed freely and rise <b>${ch}%</b> in two years.` :
      b <= 3 ? `A ${b}-cent bounty: rat farming doesn't pay, so every tail is a city rat. Rats change by <b>${ch}%</b>, for <b>${num(paid)} cents</b> in bounties. (Some caught rats are still released tailless to breed.)` :
      `A ${b}-cent bounty makes breeding rats profitable. After a few months, farms supply most of the tails, and escapes refill the city: rats change by <b>${ch > 0 ? '+' : ''}${ch}%</b> while the city pays for <b>${num(res.slice(1).reduce((s, p) => s + p.tails, 0))} tails</b>. ${ch > -20 ? 'A bigger bounty bought a worse result than a small one.' : ''}`;
  };
  o.draw();
})();

/* ════ FIG 12: Braess's paradox ════ */
(() => {
  const o = mk('brcv', { mh: 420 }); if (!o) return; const cb = $('#c-short'), rg = $('#r-drv'), rd = $('#br-read'); let tAnim = 0, dots = [];
  const rnd = seeded(7); for (let i = 0; i < 70; i++) dots.push({ p: rnd(), r: rnd() });
  function eq(N, sc) { if (!sc) return { x: N / 2, y: N / 2, z: 0, t: N / 200 + 45 }; if (N <= 4500) return { x: 0, y: 0, z: N, t: 2 * N / 100 }; const z = 9000 - N; return { x: (N - z) / 2, y: (N - z) / 2, z, t: (N + z) / 200 + 45 }; }
  cb.addEventListener('change', () => o.draw()); rg.addEventListener('input', () => o.draw());
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const N = +rg.value, sc = cb.checked, e = eq(N, sc), e0 = eq(N, false); $('#o-drv').textContent = num(N);
    const hx = sm ? 34 : W * .12, ox = sm ? W - 34 : W * .7, mx = (hx + ox) / 2, ty = sm ? 50 : 60, by = H - (sm ? 50 : 60), my = (ty + by) / 2;
    const Hn = [hx, my], On = [ox, my], An = [mx, ty], Bn = [mx, by];
    const flowA = e.x + e.z, flowB = e.y + e.z;
    const seg = (p, q, flow, txt, wide) => { c.strokeStyle = wide ? '#59617e' : C.r; c.lineWidth = 4 + flow / 4500 * 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); label(c, txt, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 5, wide ? C.ink : C.gold, 'center'); };
    seg(Hn, An, flowA, (flowA / 100).toFixed(0) + ' min', false); seg(An, On, e.x, '45 min', true); seg(Hn, Bn, e.y, '45 min', true); seg(Bn, On, flowB, (flowB / 100).toFixed(0) + ' min', false);
    if (sc) { c.strokeStyle = C.b; c.lineWidth = 4 + e.z / 4500 * 14; c.beginPath(); c.moveTo(An[0], An[1]); c.lineTo(Bn[0], Bn[1]); c.stroke(); label(c, 'shortcut · 0 min', An[0] + 10, my + 4, C.b, 'left'); }
    else dashed(c, An[0], An[1] + 18, Bn[0], Bn[1] - 18, 'rgba(46,196,182,.4)', 2, [6, 8]);
    // dots
    tAnim += .004; dots.forEach(d => { const routes = sc ? (e.z >= N - 1 ? ['z'] : ['x', 'y', 'z']) : ['x', 'y']; const rt = routes[Math.floor(d.r * routes.length)]; const path = rt === 'x' ? [Hn, An, On] : rt === 'y' ? [Hn, Bn, On] : [Hn, An, Bn, On]; const k = path.length - 1, p = (d.p + tAnim) % 1, si = Math.min(k - 1, Math.floor(p * k)), f = p * k - si; const P = path[si], Q = path[si + 1]; c.fillStyle = C.ink; c.globalAlpha = .75; c.beginPath(); c.arc(lerp(P[0], Q[0], f), lerp(P[1], Q[1], f), 2.6, 0, TAU); c.fill(); c.globalAlpha = 1; });
    [[Hn, 'Home'], [On, 'Office'], [An, 'A'], [Bn, 'B']].forEach(([p, t]) => pill(c, t, p[0], p[1], { size: 13 }));
    if (!sm) { const bx = W * .78, bw = W * .2 - 10; c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('TRIP TIME, EVERY DRIVER', bx, 70);
      const bar = (y, v, col, t) => { c.fillStyle = col; rr(c, bx, y, bw * v / 90, 26, 5); c.fill(); c.fillStyle = C.ink; c.font = fnt(800, 15, F.disp); c.fillText(Math.round(v) + ' min', bx + 6, y + 19); c.font = fnt(500, 12); c.fillStyle = C.ax; c.fillText(t, bx, y - 6); };
      bar(110, e0.t, '#59617e', 'without shortcut'); if (sc) bar(180, e.t, e.t > e0.t ? C.pink : C.b, 'with shortcut'); }
    rd.innerHTML = !sc ? `Drivers split evenly between the two routes: everyone takes <b>${Math.round(e0.t)} minutes</b>. Now open the shortcut.` :
      e.t > e0.t ? `With the shortcut, every driver's fastest route is Home → A → B → Office, so everyone crowds onto both narrow roads. Everyone now takes <b>${Math.round(e.t)} minutes</b>, ${Math.round(e.t - e0.t)} minutes <em>worse</em> than before, and nobody can do better by switching back. A new road made everyone slower.` :
      `With only ${num(N)} drivers the shortcut genuinely helps: <b>${Math.round(e.t)} minutes</b> instead of ${Math.round(e0.t)}. The paradox only bites above 3,000 drivers, when the narrow roads get crowded. Slide the drivers up.`;
  };
  loop($('#fig-braess'), () => o.draw());
  o.draw();
})();

/* ════ FIG 13: the overtime trap ════ */
(() => {
  const o = mk('otcv', { mh: 400 }); if (!o) return; const rg = $('#r-hrs'), rd = $('#ot-read');
  function sim(h) { let B = 120, Fg = 0; const out = [{ B, Fg }]; for (let w = 0; w < 26; w++) { const fs = Math.max(0, (h - 40) / 30); Fg += (fs - Fg) / 5; const p = .18 * (1 - .45 * Fg), e = .05 + .3 * Fg, op = 6 * h * p; B = Math.max(0, B + 40 - op * (1 - e)); out.push({ B, Fg }); } return out; }
  rg.addEventListener('input', () => o.draw());
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const h = +rg.value; $('#o-hrs').textContent = h + ' h'; const d = sim(h), base = sim(40);
    const max = Math.max(160, ...d.map(p => p.B)), X0 = sm ? 44 : 60, X1 = W - (sm ? 16 : 110), Y1 = 30, Y0 = H - 34, sx = w => X0 + w / 26 * (X1 - X0), sy = v => Y0 - v / max * (Y0 - Y1);
    grid(c, X0, X1, ticks(0, max, 4), sy, v => v);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('BACKLOG (requests waiting)', X0, Y1 - 12); c.textAlign = 'center'; for (let w = 0; w <= 26; w += 4) xt(c, 'wk ' + w, sx(w), X0, X1, Y0 + 18);
    c.fillStyle = 'rgba(239,111,154,.18)'; d.forEach((p, w) => { const fh = p.Fg * (Y0 - Y1) * .35; c.fillRect(sx(w) - (X1 - X0) / 60, Y0 - fh, (X1 - X0) / 30, fh); });
    c.globalAlpha = .55; line(c, base.map((p, w) => [sx(w), sy(p.B)]), C.b, 2.5); c.globalAlpha = 1;
    line(c, d.map((p, w) => [sx(w), sy(p.B)]), C.r, 3.5);
    if (!sm) { label(c, h + ' h/week', X1 + 10, sy(d[26].B) + 4, C.r); label(c, '40 h/week', X1 + 10, sy(base[26].B) + (Math.abs(sy(base[26].B) - sy(d[26].B)) < 22 ? 26 : 4), C.b); label(c, 'fatigue', X0 + 8, Y0 - 10, C.pink); }
    const low = d.reduce((m, p, w) => p.B < m.B ? { B: p.B, w } : m, { B: 999, w: 0 }), end = d[26].B;
    rd.innerHTML = h <= 40 ? `At 40 hours the team clears slightly more than arrives: the backlog falls slowly to <b>${Math.round(end)}</b> by week 26. Boring, and it works.` :
      end > 120 ? `${h} hours a week works at first: the backlog drops to <b>${Math.round(low.B)} by week ${low.w}</b>. Then fatigue catches up, productivity falls and rework grows, and by week 26 the backlog is <b>${Math.round(end)}</b>, worse than where it started. The fix failed, after a delay.` :
      `${h} hours: the backlog dips to ${Math.round(low.B)} by week ${low.w} and ends at <b>${Math.round(end)}</b>. ${end < base[26].B ? 'A small, sustainable push. Notice that adding more hours past this point makes the end result worse, not better.' : 'Fatigue has already eaten the gain; the plain 40-hour week ends lower.'}`;
  };
  o.draw();
})();

/* ════ FIG 14: success to the successful ════ */
(() => {
  const o = mk('urncv', { mh: 380 }); if (!o) return; const rd = $('#urn-read'); let rule = 'rich', path = [], hist = null, rnd = seeded(1103), shown = 101;
  function run1(r) { let k = 1, m = 1; const p = [.5]; for (let i = 0; i < 100; i++) { const pk = rule === 'rich' ? k / (k + m) : .5; if (r() < pk) k++; else m++; p.push((k - 1) / (k + m - 2 || 1)); } return { p, k: k - 1 }; }
  function go() { path = run1(rnd).p; hist = null; tween(2200, t => { shown = Math.max(2, Math.round(t * 101)); o.draw(); }); }
  segs('urn-rule', v => { rule = v; rnd = seeded(v === 'rich' ? 1103 : 77); go(); });
  $('#urn-run').addEventListener('click', go);
  $('#urn-many').addEventListener('click', () => { const r = Math.random; hist = Array(10).fill(0); let lop = 0; for (let i = 0; i < 200; i++) { const res = run1(r); const k = res.k; hist[Math.min(9, Math.floor(k / 10))]++; if (k >= 70 || k <= 30) lop++; } hist.lop = lop; o.draw(); });
  path = run1(seeded(1103)).p;
  once($('#fig-urn'), go);
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    if (hist) { const X0 = sm ? 40 : 60, X1 = W - 20, Y1 = 34, Y0 = H - 40, mx = Math.max(...hist, 10), bw = (X1 - X0) / 10;
      grid(c, X0, X1, ticks(0, mx, 4), v => Y0 - v / mx * (Y0 - Y1), v => v); c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText("200 RUNS: HOW MANY OF 100 PROJECTS KABIR WON", X0, Y1 - 14);
      hist.forEach((v, i) => { c.fillStyle = i <= 2 || i >= 7 ? C.r : C.b; rr(c, X0 + i * bw + 3, Y0 - v / mx * (Y0 - Y1), bw - 6, v / mx * (Y0 - Y1), 4); c.fill(); c.fillStyle = C.ax; c.font = fnt(500, 11, F.mono); c.textAlign = 'center'; c.fillText(i * 10 + '–' + (i * 10 + 9), X0 + i * bw + bw / 2, Y0 + 18); });
      rd.innerHTML = rule === 'rich' ? `In <b>${hist.lop} of 200</b> runs, one analyst ended up with 70 or more of the 100 projects, although both started identical. Under "rich get richer" every final split is about equally likely: luck in the first few projects decides the rest.` : `In <b>${hist.lop} of 200</b> runs did anyone get 70 or more. With a fair coin for every project, results cluster tightly around 50–50.`; return; }
    const X0 = sm ? 44 : 60, X1 = W - (sm ? 16 : 110), Y1 = 30, Y0 = H - 34, sx = i => X0 + i / 100 * (X1 - X0), sy = v => Y0 - v * (Y0 - Y1);
    grid(c, X0, X1, [0, .25, .5, .75, 1], sy, v => Math.round(v * 100) + '%'); c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText("KABIR'S SHARE OF PROJECTS WON SO FAR", X0, Y1 - 12); c.textAlign = 'center'; for (let i = 0; i <= 100; i += 25) xt(c, 'project ' + i, sx(i), X0, X1, Y0 + 18);
    const d = path.slice(0, shown); c.fillStyle = 'rgba(255,138,61,.16)'; c.beginPath(); c.moveTo(sx(0), sy(0)); d.forEach((v, i) => c.lineTo(sx(i), sy(v))); c.lineTo(sx(d.length - 1), sy(0)); c.fill();
    dashed(c, X0, sy(.5), X1, sy(.5), 'rgba(255,255,255,.3)'); line(c, d.map((v, i) => [sx(i), sy(v)]), C.r, 3.5);
    const fin = d[d.length - 1], kw = Math.round(fin * 100);
    if (!sm && shown >= 101) { label(c, 'Kabir ' + kw, X1 + 10, sy(fin) + 4, C.r); label(c, 'Meera ' + (100 - kw), X1 + 10, sy(fin) + (fin > .5 ? 30 : -22), C.b); }
    if (shown >= 101) rd.innerHTML = rule === 'rich' ? `Kabir won <b>${kw}</b> of 100 projects and Meera <b>${100 - kw}</b>, with identical talent. The early lead came from luck, then fed itself. Run it again: sometimes Meera wins big. Press <em>Run 200 times</em> to see the spread.` : `With a fair coin, Kabir won <b>${kw}</b> and Meera <b>${100 - kw}</b>. Early luck evens out because winning doesn't change the odds.`;
  };
  o.draw();
})();

/* ════ FIG 15: name that trap ════ */
(() => {
  const box = $('#arch'); if (!box) return;
  const OPTS = ['Fixes that fail', 'Shifting the burden', 'Limits to growth', 'Tragedy of the commons', 'Success to the successful', 'Escalation', 'Eroding goals'];
  const ITEMS = [
    ['Before the monsoon, the city fills potholes with loose tar. The patches wash out, and by August the roads are worse than before.', 0, 'Fixes that fail: quick relief, then the side effect (washed-out patches, bigger holes) makes the problem worse, which calls for more patching.'],
    ['One Kota coaching centre advertises 12-hour study days. A rival advertises 14, and parents feel they must pay for both.', 5, 'Escalation: each side reacts to the other\'s move with a bigger one. Two reinforcing loops lock together.'],
    ['Antibiotics are handed out for every viral fever. Patients feel better, resistance builds, and the slow work on sanitation and diagnosis keeps slipping.', 1, 'Shifting the burden: the quick fix crowds out the fundamental solution, and the system grows dependent on it.'],
    ['A dosa stall booms by word of mouth, until the queue gets so long that new customers stop bothering.', 2, 'Limits to growth: a reinforcing loop (word of mouth) runs into a balancing one (the queue, capacity).'],
    ['Villages upstream each dig more borewells in a dry year, and the river everyone downstream depends on shrinks.', 3, 'Tragedy of the commons: private gain from each well, shared cost to the whole basin, and the feedback arrives late and far away.'],
    ['The top-ranked school attracts the best teachers and the most donations, so it stays top-ranked.', 4, 'Success to the successful: the early winner gets more of the shared resource that produces winning.'],
    ['A delivery app keeps missing its 30-minute promise, so it quietly changes the promise to 45 minutes.', 6, 'Eroding goals: when the gap between goal and performance hurts, lowering the goal is the easiest balancing move.'],
    ['Two telecom companies cut prices to win customers. Each cut is matched, until both are losing money on every plan.', 5, 'Escalation again: a price war, where each side\'s "defence" is the other side\'s threat.'],
  ];
  let right = 0, done = 0;
  box.innerHTML = ITEMS.map((it, i) => `<div class="sitem" data-i="${i}"><p>${esc(it[0])}</p><div class="opts arch-opts">${OPTS.map((op, j) => `<button type="button" data-v="${j}">${esc(op)}</button>`).join('')}</div><p class="why">${esc(it[2])}</p></div>`).join('');
  $$('.sitem', box).forEach(el => $$('button', el).forEach(b => b.addEventListener('click', () => {
    if (el.classList.contains('ok') || el.classList.contains('no')) return; const it = ITEMS[+el.dataset.i], ok = +b.dataset.v === it[1];
    b.classList.add('pick'); el.classList.add(ok ? 'ok' : 'no'); $$('button', el).forEach(x => { x.disabled = true; if (+x.dataset.v === it[1]) x.style.borderColor = C.b; }); done++; if (ok) right++;
    $('#arch-read').innerHTML = done < ITEMS.length ? `<b>${right} of ${done}</b> so far.` : `<b>${right} of ${ITEMS.length}</b>. ${right >= 6 ? 'You can see the wiring now.' : 'These overlap in real life; the habit that matters is asking which loop is doing the damage.'}`;
  })));
})();

/* ════ FIG 16: where would you push? ════ */
(() => {
  const list = $('#lev-list'), lad = $('#ladder'), wrap = $('#lev'), rd = $('#lev-read'); if (!list) return;
  const LADDER = ['Constants, parameters, numbers', 'Buffers relative to flows', 'Physical stock-and-flow structure', 'Lengths of delays', 'Strength of balancing loops', 'Gain of reinforcing loops', 'Information flows', 'Rules: incentives, punishments', 'Power to self-organise', 'Goals of the system', 'Paradigm or mindset', 'Power to transcend paradigms'];
  const PROPS = [
    ['Raise the fine for jumping signals from ₹500 to ₹1,000', 12], ['Add two more lanes on Hosur Road', 10], ['Keep more spare buses in reserve for rush hour', 11],
    ['Re-time the signals every 3 months instead of every few years', 9], ['Put more traffic police at the junction', 8],
    ['Show live car-vs-metro travel times at every on-ramp and in the maps app', 6], ['A peak-hour congestion charge, with the money going to buses', 5],
    ['Let neighbourhood committees redesign their own streets and feeder buses', 4], ["Change the city's transport goal from 'move vehicles' to 'move people'", 3], ["Shift the belief that 'every successful family needs a car'", 2],
  ];
  let pick = new Set();
  function render() { list.innerHTML = PROPS.map((p, i) => `<button type="button" data-i="${i}" class="${pick.has(i) ? 'pick' : ''}"><i>${pick.has(i) ? [...pick].indexOf(i) + 1 : ''}</i><span>${esc(p[0])}</span><span class="lvl">#${p[1]}</span></button>`).join('');
    lad.innerHTML = LADDER.map((t, i) => `<li data-n="${12 - i}"><b>${12 - i}</b>${esc(t)}</li>`).reverse().join('');
    $$('button', list).forEach(b => b.addEventListener('click', () => { if (wrap.classList.contains('done')) return; const i = +b.dataset.i; if (pick.has(i)) pick.delete(i); else if (pick.size < 3) pick.add(i); render(); rd.innerHTML = pick.size < 3 ? `Pick ${3 - pick.size} more.` : 'Now reveal the ladder.'; })); }
  $('#lev-show').addEventListener('click', () => { if (pick.size < 3) { rd.innerHTML = `Pick ${3 - pick.size} more first.`; return; } wrap.classList.add('done');
    const lv = [...pick].map(i => PROPS[i][1]); $$('li', lad).forEach(li => { const nn = +li.dataset.n; if (lv.includes(nn)) li.classList.add('hit'); else if (PROPS.some(p => p[1] === nn)) li.classList.add('hit2'); });
    const avg = lv.reduce((s, v) => s + v, 0) / 3, top = lv.filter(v => v <= 5).length;
    rd.innerHTML = `Your three sit at levels <b>${lv.sort((a, b) => a - b).join(', ')}</b> (1 is most powerful). ${top === 3 ? 'All three are high-leverage: information, rules, self-organisation, goals or paradigm. They are also the hardest to win.' : top ? `${top} of your three are high on the ladder. ` : 'All three are low-leverage changes to numbers and hardware: easy to argue for, rarely transformative. '}The congestion charge is a fascinating case: it looks like a number, but it works by adding information drivers never had, the cost they impose on others.`; });
  $('#lev-reset').addEventListener('click', () => { pick = new Set(); wrap.classList.remove('done'); render(); rd.innerHTML = 'Pick three.'; });
  render();
})();

/* ════ FIG 17: map your own system ════ */
(() => {
  const o = mk('mapcv', { mh: 520 }); if (!o) return; const rd = $('#map-read'), KEY = 'lrn-systems-thinking-map';
  const PRESETS = {
    traffic: { n: [['Road capacity', .2, .25], ['Travel time', .5, .14], ['Car trips', .8, .32], ['Congestion', .62, .62], ['Pressure to build roads', .24, .7], ['Metro riders', .86, .82]], l: [[0, 1, '−'], [1, 2, '−'], [2, 3, '+'], [3, 1, '+'], [3, 4, '+'], [4, 0, '+'], [1, 5, '+'], [5, 2, '−']] },
    team: { n: [['Backlog', .2, .45], ['Pressure', .42, .14], ['Hours worked', .74, .2], ['Work done', .56, .52], ['Fatigue', .86, .6], ['Errors & rework', .5, .86]], l: [[0, 1, '+'], [1, 2, '+'], [2, 3, '+'], [3, 0, '−'], [2, 4, '+'], [4, 3, '−'], [4, 5, '+'], [5, 0, '+']] },
    water: { n: [['Aquifer level', .22, .5], ['Borewell yield', .5, .18], ['Water pumped', .5, .82], ['Drilling deeper', .82, .4], ['Tanker purchases', .84, .8], ['Recharge pits', .14, .14]], l: [[0, 1, '+'], [1, 2, '+'], [2, 0, '−'], [1, 3, '−'], [3, 2, '+'], [1, 4, '−'], [5, 0, '+']] },
    blank: { n: [], l: [] },
  };
  let M = { n: [], l: [] }, sel = -1, drag = -1, moved = false, down = null, linkMids = [], loopsFound = [];
  function load(k) { const p = PRESETS[k]; M = { n: p.n.map(([t, x, y]) => ({ t, x, y })), l: p.l.map(([a, b, s]) => ({ a, b, s })) }; sel = -1; save(); o.draw && o.draw(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { } }
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.n) M = s; else load('team'); } catch (e) { load('team'); }
  segs('map-pre', v => load(v));
  function findLoops() { const n = M.n.length, adj = Array.from({ length: n }, () => []); M.l.forEach((l, i) => adj[l.a].push([l.b, i])); const out = [], seen = new Set();
    for (let s = 0; s < n; s++) { const st = [[s, [s], []]]; while (st.length) { const [v, path, edges] = st.pop(); for (const [w, ei] of adj[v]) { if (w === s) { const key = [...path].sort().join(','); const sig = key + '|' + edges.concat(ei).sort().join(','); if (!seen.has(sig) && Math.min(...path) === s) { seen.add(sig); out.push({ nodes: path.slice(), edges: edges.concat(ei) }); } } else if (!path.includes(w) && w > s && path.length < 8) st.push([w, path.concat(w), edges.concat(ei)]); } } if (out.length > 30) break; }
    return out.map(lp => ({ ...lp, kind: lp.edges.filter(e => M.l[e].s === '−').length % 2 ? 'B' : 'R' })); }
  function P(i) { const { W, H } = o; return [M.n[i].x * W, M.n[i].y * H]; }
  function hitNode(p) { const { c } = o; c.font = fnt(700, o.sm ? 12 : 14); for (let i = M.n.length - 1; i >= 0; i--) { const [x, y] = P(i), w = c.measureText(M.n[i].t).width / 2 + 12; if (Math.abs(p.x - x) < w && Math.abs(p.y - y) < 16) return i; } return -1; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x < W; x += 24) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += 24) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    loopsFound = findLoops(); const inR = new Set(), inB = new Set(); loopsFound.forEach(lp => lp.edges.forEach(e => (lp.kind === 'R' ? inR : inB).add(e)));
    linkMids = M.l.map((l, i) => { const [x0, y0] = P(l.a), [x1, y1] = P(l.b); const rev = M.l.some(m => m.a === l.b && m.b === l.a); const col = inR.has(i) ? C.r : inB.has(i) ? C.b : '#8a93ad'; return curveArrow(c, x0, y0, x1, y1, rev ? 30 : 18, col, l.s, { w: 3, sr: sm ? 10 : 12, ss: sm ? 13 : 16, t0: .2, t1: .8 }).mid; });
    M.n.forEach((nd, i) => { const [x, y] = P(i); pill(c, nd.t, x, y, { size: sm ? 12 : 14, ring: sel === i ? C.gold : null }); });
    const cnt = { R: 0, B: 0 }; loopsFound.slice(0, 8).forEach(lp => { cnt[lp.kind]++; const cx = lp.nodes.reduce((s, i) => s + P(i)[0], 0) / lp.nodes.length, cy = lp.nodes.reduce((s, i) => s + P(i)[1], 0) / lp.nodes.length; loopBadge(c, cx + (cnt[lp.kind] - 1) * 6, cy + (lp.kind === 'R' ? -14 : 14), lp.kind, cnt[lp.kind], sm ? 13 : 16); });
    if (!M.n.length) { c.font = fnt(400, sm ? 18 : 22, F.hand); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('Add a variable below to start your map', W / 2, H / 2); }
    const rc = { R: 0, B: 0 }; rd.innerHTML = !M.n.length ? 'An empty board. Add two or three variables, then link them.' : !loopsFound.length ? `${M.n.length} variables, ${M.l.length} links, and <b>no loops yet</b>. A loop needs arrows that lead back to where they started.` :
      `<b>${loopsFound.length} loop${loopsFound.length > 1 ? 's' : ''} found</b>: ` + loopsFound.slice(0, 6).map(lp => { rc[lp.kind]++; return `<span class="${lp.kind === 'R' ? 'r' : 'bb'}">${lp.kind}${rc[lp.kind]}</span> ${esc(lp.nodes.map(i => M.n[i].t).join(' → '))} → ${esc(M.n[lp.nodes[0]].t)}`; }).join('; ') + (sel >= 0 ? `. <b>${esc(M.n[sel].t)}</b> is selected: tap another variable to link to it.` : '.');
  };
  o.cv.addEventListener('pointerdown', e => { const p = ptr(o, e); down = p; moved = false; drag = hitNode(p); if (drag >= 0) o.cv.setPointerCapture(e.pointerId); });
  o.cv.addEventListener('pointermove', e => { if (drag < 0 || !down) return; const p = ptr(o, e); if (Math.hypot(p.x - down.x, p.y - down.y) > 5) moved = true; if (moved) { M.n[drag].x = clamp(p.x / o.W, .06, .94); M.n[drag].y = clamp(p.y / o.H, .06, .94); o.draw(); } });
  o.cv.addEventListener('pointerup', e => { const p = ptr(o, e); if (drag >= 0 && moved) { drag = -1; save(); return; }
    const hit = hitNode(p);
    if (hit >= 0) { if (sel >= 0 && sel !== hit) { const ex = M.l.find(l => l.a === sel && l.b === hit); if (ex) ex.s = ex.s === '+' ? '−' : '+'; else M.l.push({ a: sel, b: hit, s: '+' }); sel = -1; } else sel = sel === hit ? -1 : hit; save(); o.draw(); drag = -1; return; }
    let bi = -1, bd = 22; linkMids.forEach((m, i) => { const d = Math.hypot(m[0] - p.x, m[1] - p.y); if (d < bd) { bd = d; bi = i; } });
    if (bi >= 0) { const l = M.l[bi]; if (l.s === '+') l.s = '−'; else M.l.splice(bi, 1); save(); } else sel = -1; drag = -1; o.draw(); });
  function add() { const inp = $('#map-name'), t = inp.value.trim(); if (!t || M.n.length >= 14) return; const k = M.n.length; M.n.push({ t, x: .2 + (k * .23) % .6, y: .2 + ((k * .37) % .6) }); inp.value = ''; save(); o.draw(); }
  $('#map-add').addEventListener('click', add); $('#map-name').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  $('#map-del').addEventListener('click', () => { if (sel < 0) { rd.innerHTML = 'Tap a variable first, then delete it.'; return; } M.l = M.l.filter(l => l.a !== sel && l.b !== sel).map(l => ({ a: l.a > sel ? l.a - 1 : l.a, b: l.b > sel ? l.b - 1 : l.b, s: l.s })); M.n.splice(sel, 1); sel = -1; save(); o.draw(); });
  o.draw();
})();

/* ════ the quiz ════ */
(() => {
  const box = $('#quiz'); if (!box) return;
  const Q = [
    ["A city reservoir's inflow falls from 900 to 700 million litres a day. The outflow stays at 600. What happens to the stored water?", ['It starts falling', 'It keeps rising, just more slowly', 'It stays the same'], 1, 'The stock changes by inflow minus outflow. 700 − 600 is still +100 a day, so the level keeps rising.'],
    ['You count the minus signs around a causal loop and find three. The loop is…', ['Reinforcing', 'Impossible to tell', 'Balancing'], 2, 'An odd number of minus signs means a change comes back reversed, so the loop corrects itself.'],
    ['Why does the impatient bather swing between scalding and freezing?', ['A delay between action and effect, plus over-correcting', 'The heater is faulty', 'Hot water runs out faster than cold'], 0, 'Each move responds to water that left the tap seconds ago. Delays in balancing loops cause oscillation.'],
    ['On day 29 the lily covers half the pond. What is the lesson?', ['Lilies are slow growers', 'Exponential growth looks small until the last doubling or two', 'Ponds have no carrying capacity'], 1, 'With doubling, the last step is as big as everything before it. Day 29 to day 30 is the whole second half of the pond.'],
    ['Which ingredients turn an S-curve into overshoot and collapse?', ['Faster growth alone', 'A bigger carrying capacity', 'A delay in feedback plus a limit that erodes when exceeded'], 2, 'The St Matthew reindeer and the Grand Banks cod had both: late warnings and a resource that could be destroyed.'],
    ['A new flyover cuts travel time. Three years later the jam is back. The best name for this is…', ['Induced demand', 'The bullwhip effect', 'Success to the successful'], 0, 'Faster trips attract more trips until travel time is back near where it started. Duranton and Turner found driving rises almost in proportion to lanes built.'],
    ["In Donella Meadows' ladder, which of these usually has the most leverage?", ["Changing the system's goal", 'Changing a tax rate', 'Adding physical capacity'], 0, 'Goals sit near the top (level 3). Numbers like taxes are at the bottom (12), and physical structure is low (10).'],
    ['Which story of a bounty backfiring is actually documented?', ['Delhi’s cobras', 'Hanoi’s rat tails, 1902', 'Both are equally well documented'], 1, 'The historian Michael Vann documented the Hanoi rat bounty. The Delhi cobra tale has never been traced to a source.'],
  ];
  let score = 0, ans = 0;
  box.innerHTML = Q.map((q, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${esc(q[0])}</p><div class="opts">${q[1].map((op, j) => `<button type="button" data-j="${j}">${esc(op)}</button>`).join('')}</div><p class="why">${esc(q[3])}</p></div>`).join('') + '<p class="qz-score" id="qz-score"></p>';
  $$('.qz', box).forEach(el => $$('button', el).forEach(b => b.addEventListener('click', () => {
    if (el.classList.contains('done')) return; const q = Q[+el.dataset.i], j = +b.dataset.j; el.classList.add('done'); ans++;
    $$('button', el).forEach(x => { x.disabled = true; if (+x.dataset.j === q[2]) x.classList.add('right'); }); if (j === q[2]) score++; else b.classList.add('wrong');
    $('#qz-score').textContent = ans === Q.length ? `${score} / ${Q.length}. ${score >= 7 ? 'You think in loops now.' : score >= 5 ? 'Solid. Skim the chapters you missed.' : 'Worth a second pass through Part One.'}` : `${score} / ${ans}`;
  })));
})();
})();

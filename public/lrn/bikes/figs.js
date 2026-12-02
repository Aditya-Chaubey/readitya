/* lrn · No.31 · Bike Lore — the 22 figures (uses helpers from bike.js) */
'use strict';
const BIKEVB = '-420 -760 1820 1150'; // fits any modern bike drawn at mm scale (ground at y≈rw)
const svgBike = (t, extra = '', vb = null) => { const g = BIKES[t]; vb = vb || `${Math.round(g.F[0] / 2 - 1000)} -817 2000 1264`; return `<svg viewBox="${vb}" aria-hidden="true"><line x1="-700" x2="1900" y1="${g.rw}" y2="${g.rw}" stroke="#cfc6b2" stroke-width="10"/>${bike(t)}${extra}</svg>`; };

/* ── Fig 1 · evolution ── */
(() => {
  const svg = $('#evo-svg'); if (!svg) return;
  const D = [
    ['1817', 'The running machine', 'Karl Drais, Mannheim. Wood, iron tyres, no pedals: you pushed the ground with your feet. About 13 km/h.', 'drais'],
    ['1867', 'The boneshaker', 'Pedals bolted to the front hub. One turn of the legs, one turn of the wheel. Iron tyres on cobbles: hence the name.', 'bone'],
    ['1880', 'The penny-farthing', 'To go faster, the front wheel grew as tall as the rider\'s legs allowed. Fast, elegant, and prone to "headers".', 'penny'],
    ['1885', 'The Rover safety', 'J. K. Starley, Coventry. Equal wheels, chain drive to the back, rider low and behind the front axle. The modern bicycle is born.', 'rover'],
    ['1890s', 'The boom bike', 'Diamond frame, Dunlop\'s air tyres, ball bearings. Millions are sold; women ride off in bloomers.', 'boom'],
    ['1950s', 'The Indian roadster', 'Hero, Atlas, Hercules: black, heavy, rod brakes, chain guard, carrier and bell. The milkman\'s bike, and your father\'s.', 'roadster'],
    ['1970s', 'The steel racer', 'Thin lugged steel tubes, ten gears, shifters on the down tube, toe clips. Merckx\'s era.', 'steel'],
    ['1981', 'The mountain bike', 'Marin County hippies\' "clunkers" go into mass production with the Specialized Stumpjumper. Fat tyres, flat bars, low gears.', 'mtb81'],
    ['2010s', 'Carbon and aero', 'Moulded carbon frames, deep wheels, electronic shifting and disc brakes. Under 7 kg.', 'aero'],
    ['2020s', 'Gravel and e-bikes', 'Wide tyres for any road, and motors that help you up the hill. The bicycle splits into a dozen tribes.', 'gravel'],
  ];
  const r = $('#evo-r'), info = $('#evo-info'), ticks = $('#evo-ticks');
  ticks.innerHTML = D.map((d, i) => `<button type="button" data-i="${i}">${d[0]}</button>`).join('');
  const S = .26, GY = 425;
  let cur = null;
  function show(i) {
    const d = D[i]; const early = ['drais', 'bone', 'penny'].includes(d[3]);
    const inner = early ? earlySVG(d[3]) : bike(d[3]);
    const gr = early ? EARLY_GROUND[d[3]] : BIKES[d[3]].rw;
    const w = early ? (d[3] === 'penny' ? 1525 : d[3] === 'bone' ? 1744 : 1660) : BIKES[d[3]].F[0] + 2 * BIKES[d[3]].rw;
    const x0 = early ? (d[3] === 'penny' ? 200 : d[3] === 'bone' ? 300 : 330) : BIKES[d[3]].rw;
    const tx = 500 - (w / 2 - x0) * S, ty = GY - gr * S;
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'evo-g'); g.style.opacity = 0;
    g.innerHTML = `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${S})">${inner}</g>`;
    svg.appendChild(g); requestAnimationFrame(() => requestAnimationFrame(() => g.style.opacity = 1));
    if (cur) { const old = cur; old.style.opacity = 0; setTimeout(() => old.remove(), 400); }
    cur = g;
    info.innerHTML = `<span class="yr">${d[0]}</span><span class="nm">${d[1]}</span><p>${d[2]}</p>`;
    $$('button', ticks).forEach((b, j) => b.classList.toggle('on', j === i));
  }
  svg.innerHTML = `<line x1="0" x2="1000" y1="${GY}" y2="${GY}" stroke="#a89c82" stroke-width="3"/><g opacity=".5">${[...Array(6)].map((_, i) => `<line x1="${60 + i * 52}" x2="${60 + i * 52}" y1="${GY + 6}" y2="${GY + 16}" stroke="#7a6f58" stroke-width="2"/>`).join('')}<text x="60" y="${GY + 34}" font-size="12" fill="#7a6f58" font-family="Martian Mono">0</text><text x="${60 + 5 * 52}" y="${GY + 34}" font-size="12" fill="#7a6f58" font-family="Martian Mono" text-anchor="middle">1 m</text></g>`;
  r.addEventListener('input', () => show(+r.value));
  ticks.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { r.value = b.dataset.i; show(+b.dataset.i); } });
  show(0);
})();

/* ── Fig 2 · penny-farthing ── */
(() => {
  const svg = $('#penny-svg'); if (!svg) return;
  const r = $('#pn-r'), out = $('#pn-out'); let anim = null;
  const GY = 348, PX = 3.4; // px per inch
  function draw(D, tip = 0, roll = 0) {
    const R = D / 2 * PX, cx = 330 + roll, cy = GY - R, rr = 9 * PX, rx = cx - R - rr * .3 - 30, ry = GY - rr;
    const seat = [cx - 18, cy - R - 6], hub = [cx, cy];
    const inseam = D / 2 + 6.5; // inches needed
    const legL = 32 * PX, reach = Math.hypot(0, seat[1] - (cy + 5.5 * PX)) <= legL + 4;
    const ang = 1.2 + roll / R;
    const ped = [cx + 5.5 * PX * Math.cos(ang), cy + 5.5 * PX * Math.sin(ang)];
    const hip = [seat[0], seat[1] - 8];
    const kn = reach ? knee(hip, ped, legL / 2, legL / 2, 1) : [hip[0] + 12, (hip[1] + ped[1]) / 2];
    const ankle = reach ? ped : [hip[0] + 8, hip[1] + legL];
    const sh = [hip[0] + 30, hip[1] - 78], hd = [sh[0] + 14, sh[1] - 26];
    const spokes = [...Array(24)].map((_, i) => { const a = i / 24 * 6.283 + roll / R; return `<line x1="${cx}" y1="${cy}" x2="${cx + R * Math.cos(a)}" y2="${cy + R * Math.sin(a)}" stroke="#9a9a9a" stroke-width="1.2"/>`; }).join('');
    const body = `<g stroke-linecap="round" fill="none"><path d="M${hip[0]} ${hip[1]} L${kn[0]} ${kn[1]} L${ankle[0]} ${ankle[1]}" stroke="#2c2c2c" stroke-width="9"/><path d="M${hip[0]} ${hip[1]} L${sh[0]} ${sh[1]}" stroke="#7a1f1f" stroke-width="16"/><path d="M${sh[0]} ${sh[1]} L${cx + 26} ${cy - R - 20}" stroke="#7a1f1f" stroke-width="7"/><circle cx="${hd[0]}" cy="${hd[1]}" r="11" fill="#e0b48c" stroke="none"/><path d="M${hd[0] - 13} ${hd[1] - 8} h26 v-8 h-20z" fill="#222" stroke="none"/></g>`;
    svg.innerHTML = `<line x1="0" x2="640" y1="${GY}" y2="${GY}" stroke="#7a6f58" stroke-width="2"/>${anim ? `<path d="M${410} ${GY} q 12 14 24 0" fill="#7a6f58"/>` : ''}
      <g transform="rotate(${tip} ${cx + R * .05} ${GY})">
      <circle cx="${rx}" cy="${ry}" r="${rr}" fill="none" stroke="#1f1f1f" stroke-width="5"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#1f1f1f" stroke-width="6"/>${spokes}<circle cx="${cx}" cy="${cy}" r="6" fill="#333"/>
      <path d="M${rx} ${ry} Q ${cx - R * .9} ${cy - R * .8} ${cx - 10} ${cy - R - 2}" stroke="#2a2a2a" stroke-width="6" fill="none"/>
      <path d="M${cx} ${cy} L ${cx - 8} ${cy - R - 10}" stroke="#2a2a2a" stroke-width="6"/><path d="M${cx + 30} ${cy - R - 20} h-50" stroke="#2a2a2a" stroke-width="4"/>
      <rect x="${seat[0] - 16}" y="${seat[1] - 4}" width="30" height="7" rx="3" fill="#3a2316"/>
      <line x1="${cx}" y1="${cy}" x2="${ped[0]}" y2="${ped[1]}" stroke="#333" stroke-width="4"/>${body}</g>`;
    const kmh = Math.PI * D * .0254 * 75 / 60 * 3.6;
    const h = D * .0254 + .5, x = .2, g = x / h;
    out.innerHTML = `<div class="ro"><b>${kmh.toFixed(1)}</b><span>km/h at 75 rpm</span></div><div class="ro ${inseam > 33 ? 'bad' : ''}"><b>${Math.round(inseam * 2.54)} cm</b><span>inseam needed (${inseam.toFixed(0)}")</span></div><div class="ro bad"><b>${g.toFixed(2)} g</b><span>braking that tips you over</span></div><div class="ro"><b>0.57 g</b><span>same, modern bike</span></div>`;
    if (!reach) out.firstChild.insertAdjacentHTML('afterend', '');
  }
  const D = () => +r.value;
  r.addEventListener('input', () => { if (anim) return; $('#pn-d').textContent = r.value; draw(D()); });
  $('#pn-hit').addEventListener('click', () => {
    if (anim) return; let t = 0; const d = D(); const R = d / 2 * 3.4; const start = performance.now();
    anim = true;
    const step = now => { t = (now - start) / 1000; let roll, tip = 0;
      if (t < .8) roll = -140 + t * 175; else { roll = 0; tip = Math.min(105, (t - .8) ** 2 * 260); }
      draw(d, tip, roll);
      if (t < 2.2) requestAnimationFrame(step); else { anim = null; svg.insertAdjacentHTML('beforeend', `<text x="320" y="90" text-anchor="middle" font-family="Permanent Marker" font-size="40" fill="#e3262f" transform="rotate(-6 320 90)">HEADER!</text>`); setTimeout(() => draw(D()), 1600); } };
    requestAnimationFrame(step);
  });
  draw(D());
})();

/* ── Fig 3 · samosa engine ── */
(() => {
  const box = $('#sm-bars'); if (!box) return;
  const F = [['Samosa', 260], ['Vada pav', 290], ['Banana', 105], ['Masala dosa', 390], ['Cutting chai', 70], ['Gulab jamun ×2', 300]];
  const M = [['Bicycle', 18, 'me'], ['Walking', 55], ['Running', 80], ['Scooter (50 km/L)', 160], ['Car alone (15 km/L)', 533]];
  function draw(i) {
    const kc = F[i][1], mx = kc / 18;
    box.innerHTML = M.map(([n, c, me]) => { const km = kc / c; return `<div class="bar ${me || ''}"><span>${n}</span><span class="tr"><span class="fl" data-w="${(km / mx * 100).toFixed(2)}"></span></span><span class="vl">${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km'}</span></div>`; }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.fl', box).forEach(f => f.style.width = Math.max(.6, +f.dataset.w) + '%')));
    $('#sm-note').innerHTML = `One ${F[i][0].toLowerCase()} (about ${kc} kcal) moves you <b>${(kc / 18).toFixed(1)} km</b> on a bicycle, three times as far as on foot, and about thirty times as far as a car burns its way. Assumptions: bicycle ≈18 kcal/km at an easy 18–20 km/h, walking ≈55, running ≈80, petrol ≈8,000 kcal per litre. The car figure counts the whole car's fuel, which is the honest comparison when you're the only one in it.`;
  }
  chips($('#sm-food'), F.map(f => f[0]), 0, draw);
  once($('#fig-samosa'), () => draw(0)); box.innerHTML = '';
})();

/* ── Fig 4 · the ghost rider (Whipple benchmark bicycle, Meijaard et al. 2007) ── */
(() => {
  const svg = $('#bal-svg'); if (!svg) return;
  const M = [[80.81722, 2.31941332208709], [2.31941332208709, 0.29784188199686]], C1 = [[0, 33.86641391492494], [-0.85035641456978, 1.68540397397560]],
    K0 = [[-80.95, -2.59951685249872], [-2.59951685249872, -0.80329488458618]], K2 = [[0, 76.59734589573222], [0, 2.65431523794604]], g = 9.81;
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0], Mi = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]];
  const acc = (q, qd, v) => { const f = [0, 1].map(i => -(v * (C1[i][0] * qd[0] + C1[i][1] * qd[1]) + (g * K0[i][0] + v * v * K2[i][0]) * q[0] + (g * K0[i][1] + v * v * K2[i][1]) * q[1])); return [Mi[0][0] * f[0] + Mi[0][1] * f[1], Mi[1][0] * f[0] + Mi[1][1] * f[1]]; };
  function rk(s, v, dt) { const f = x => { const a = acc([x[0], x[1]], [x[2], x[3]], v); return [x[2], x[3], a[0], a[1]]; };
    const k1 = f(s), k2 = f(s.map((x, i) => x + dt / 2 * k1[i])), k3 = f(s.map((x, i) => x + dt / 2 * k2[i])), k4 = f(s.map((x, i) => x + dt * k3[i]));
    return s.map((x, i) => x + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
  const cv = mk('#bal-cv', 260, 210), rng = $('#bal-r'), vd = $('#bal-v');
  let st = [0, 0, 0, 0], t = 0, hist = [], run = false, fell = 0, v = 5, fallA = 0;
  const T = 8;
  function drawBike(phi, del) {
    const a = clamp(phi, -1.57, 1.57), cx = 150, gy = 250;
    const d = clamp(del, -1.2, 1.2), bw = 70 * Math.cos(d), bo = 26 * Math.sin(d);
    svg.innerHTML = `<line x1="20" x2="280" y1="${gy}" y2="${gy}" stroke="#555" stroke-width="2"/>
      <g transform="rotate(${(a * 180 / Math.PI).toFixed(2)} ${cx} ${gy})">
        <rect x="${cx - 7}" y="${gy - 130}" width="14" height="130" rx="7" fill="#1d1d1d"/>
        <rect x="${cx - 4}" y="${gy - 200}" width="8" height="80" fill="#7fd0c3"/>
        <path d="M${cx - 26} ${gy - 196} h52" stroke="#111" stroke-width="12" stroke-linecap="round"/>
        <g transform="translate(0 ${bo.toFixed(1)})"><path d="M${cx - bw} ${gy - 214} L${cx + bw} ${gy - 214}" stroke="#ffd400" stroke-width="8" stroke-linecap="round"/><circle cx="${cx - bw}" cy="${gy - 214}" r="7" fill="#111"/><circle cx="${cx + bw}" cy="${gy - 214}" r="7" fill="#111"/></g>
        <line x1="${cx}" y1="${gy - 210}" x2="${cx}" y2="${gy - 194}" stroke="#7fd0c3" stroke-width="8"/>
      </g>
      <text x="16" y="24" fill="#b9b6ad" font-size="12" font-family="Martian Mono">lean ${(phi * 57.3).toFixed(0)}°</text>
      <text x="16" y="42" fill="#ffd400" font-size="12" font-family="Martian Mono">steer ${(del * 57.3).toFixed(0)}°</text>
      <text x="284" y="24" fill="#8a867c" font-size="11" font-family="Martian Mono" text-anchor="end">seen from behind</text>`;
  }
  cv.draw = () => { const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H); const pad = 34, x = tt => pad + tt / T * (W - pad - 12), y = a => H / 2 - clamp(a, -.6, .6) / .6 * (H / 2 - 18);
    ctx.strokeStyle = '#30343a'; ctx.lineWidth = 1; for (const a of [-.4, -.2, 0, .2, .4]) { ctx.beginPath(); ctx.moveTo(pad, y(a)); ctx.lineTo(W - 12, y(a)); ctx.stroke(); }
    ctx.fillStyle = '#8a867c'; ctx.font = '10px Martian Mono'; ctx.fillText('+20°', 2, y(.35) + 4); ctx.fillText('−20°', 2, y(-.35) + 4); ctx.fillText('0', 18, y(0) + 4); for (let s = 0; s <= T; s += 2) ctx.fillText(s + 's', x(s) - 6, H - 4);
    for (const [k, col] of [[0, '#7fd0c3'], [1, '#ffd400']]) { ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath(); hist.forEach((h, i) => { const p = [x(h[0]), y(h[k + 1])]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke(); }
    ctx.fillStyle = '#7fd0c3'; ctx.fillText('— lean', W - 120, 14); ctx.fillStyle = '#ffd400'; ctx.fillText('— steer', W - 64, 14); };
  let last = 0;
  function loop(now) {
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (fell) { fallA += (Math.sign(fell) * 1.57 - fallA) * Math.min(1, dt * 6); drawBike(fallA, st[1]); if (Math.abs(fallA) < 1.55) requestAnimationFrame(loop); else run = false; return; }
    for (let i = 0; i < 8; i++) { st = rk(st, v, dt / 8); }
    t += dt; hist.push([t, st[0], st[1]]);
    drawBike(st[0], st[1]); cv.draw();
    if (Math.abs(st[0]) > 1.0) { fell = Math.sign(st[0]); fallA = st[0]; vd.textContent = 'Fell over'; vd.style.color = '#ff8a8a'; requestAnimationFrame(loop); return; }
    if (t < T) requestAnimationFrame(loop);
    else { run = false; const a = Math.abs(st[0]); if (a < .02) { vd.textContent = 'Balanced itself'; vd.style.color = '#6fe3a0'; } else { vd.textContent = 'Leaning over, slowly'; vd.style.color = '#ffd400'; } }
  }
  function push() { st = [0, 0, .5, 0]; t = 0; hist = [[0, 0, 0]]; fell = 0; vd.textContent = ''; if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } }
  function setV() { v = +rng.value; $('#bal-s').textContent = v.toFixed(1); $('#bal-k').textContent = Math.round(v * 3.6); }
  rng.addEventListener('input', setV); rng.addEventListener('change', push);
  $('#bal-push').addEventListener('click', push);
  setV(); drawBike(0, 0); cv.draw(); once($('#fig-balance'), push, .5);
})();

/* ── Fig 5 · anatomy ── */
const ANA = [
  ['Frame', [520, -470], 'The skeleton: top tube, down tube and seat tube make the front triangle; chainstays and seatstays make the rear one. Its size (and shape) decides whether the bike fits you.', 'Frame size is printed on the seat tube or in the spec sheet, in cm or S/M/L.'],
  ['Fork', [905, -180], 'Holds the front wheel and steers it. Its forward curve (the rake) helps make the steering calm and stable. Carbon forks soak up road buzz.', 'Suspension forks on cheap bikes are mostly weight. A rigid fork is better than a bad sprung one.'],
  ['Head tube & headset', [822, -420], 'The short tube the fork turns inside, on two bearings called the headset.', 'Hold the front brake and rock the bike: a knock means a loose headset.'],
  ['Stem', [845, -540], 'Clamps the handlebar to the fork. Its length and angle set how far you reach.', 'Stretched out? A shorter stem is the cheapest fit fix there is.'],
  ['Handlebar', [990, -440], 'Drop bars give you three positions: the tops, the hoods and the drops, low and fast. Flat bars give one upright position.', 'Most road riding happens on the hoods.'],
  ['Brake / shift levers', [945, -510], 'On a road bike, one lever on each side brakes and shifts: push the whole lever sideways to shift.', 'Called "brifters" by people who like ugly words.'],
  ['Saddle', [200, -665], 'Narrower and firmer than you\'d think. A wide squishy saddle feels nice for five minutes and terrible for two hours.', 'Comfort comes from padded shorts and correct height, not a sofa on a stick.'],
  ['Seatpost', [235, -520], 'Slides up and down in the seat tube to set saddle height. There\'s a minimum-insertion mark: never go above it.', 'Mark your correct height with a strip of tape.'],
  ['Bottom bracket & cranks', [410, 70], 'The bearing the cranks spin on, at the bottom of the frame. Cranks are typically 165 to 175 mm long.', 'A click on every pedal stroke often lives here.'],
  ['Chainrings', [490, 0], 'The toothed rings at the front, usually two on a road bike (e.g. 50 and 34 teeth) or one on a modern gravel or mountain bike.', 'Big ring for speed, small ring for hills.'],
  ['Chain', [200, 120], 'About 110 links of steel that need to be clean and lightly oiled. It wears out and must be replaced every few thousand km.', 'See chapter 20 for the chain-wear test.'],
  ['Front derailleur', [330, -40], 'Shoves the chain between the front chainrings.', 'If it rubs in some gears, a small trim click usually fixes it.'],
  ['Rear derailleur', [36, 150], 'Shifts the chain across the cassette, and its spring-loaded arm takes up the slack chain.', 'It hangs low and gets bent in falls. Lay the bike down on its left side.'],
  ['Cassette', [-40, -40], 'The stack of sprockets on the rear wheel, from about 11 teeth (fast) to 30 or more (climbing).', 'Bigger cog = easier gear.'],
  ['Hub & spokes', [990, 120], 'The hub spins on bearings at the centre; the spokes hold the rim in tension, the hub hangs from them.', 'A wheel that wobbles needs "truing": tightening some spokes and loosening others.'],
  ['Rim & tyre', [990, 320], 'Tyre size is written on the sidewall, e.g. 700×28c. Recommended pressure is printed there too.', 'Pump tyres every week. Soft tyres are slow and puncture more.'],
  ['Disc brakes', [895, -30], 'A caliper squeezes a steel rotor at the hub. Works far better in the wet than rim brakes.', 'Never touch the rotor with oily fingers: contaminated pads squeal and don\'t stop.'],
  ['Pedals', [582, 70], 'Flat pedals for normal shoes, or "clipless" pedals you clip into with cleated shoes.', 'Clipless pedals: you will fall over at a traffic light once. Everyone does.'],
];
(() => {
  const svg = $('#ana-svg'); if (!svg) return;
  svg.setAttribute('viewBox', '-400 -780 1800 1150');
  let cur = 0;
  svg.innerHTML = `<line x1="-400" x2="1400" y1="336" y2="336" stroke="#cfc6b2" stroke-width="8"/>${bike('road', { crank: .0 })}<g id="ana-hot">${ANA.map((a, i) => `<g class="hot" data-i="${i}" tabindex="0" role="button" aria-label="${a[0]}"><circle cx="${a[1][0]}" cy="${a[1][1]}" r="26"/><text x="${a[1][0]}" y="${a[1][1]}">${i + 1}</text></g>`).join('')}</g>`;
  const card = $('#ana-card');
  function show(i) { cur = (i + ANA.length) % ANA.length; const a = ANA[cur]; card.innerHTML = `<p class="n">Part ${cur + 1} of ${ANA.length}</p><h4>${a[0]}</h4><p>${a[2]}</p><p class="tip">${a[3]}</p>`; $$('.hot', svg).forEach((h, j) => h.classList.toggle('on', j === cur)); }
  svg.addEventListener('click', e => { const h = e.target.closest('.hot'); if (h) show(+h.dataset.i); });
  svg.addEventListener('keydown', e => { const h = e.target.closest('.hot'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+h.dataset.i); } });
  $('#ana-next').addEventListener('click', () => show(cur + 1)); $('#ana-prev').addEventListener('click', () => show(cur - 1));
  show(0);
})();

/* ── Fig 6 · gear lab ── */
(() => {
  const svg = $('#gear-svg'); if (!svg) return;
  const fr = $('#gr-fr'), rr = $('#gr-rr'), cr = $('#gr-cr'), out = $('#gr-out');
  let ca = 0, wa = 0, running = false, visible = false, last = 0;
  const cx1 = 175, cx2 = 470, cy = 150, k = 2.35;
  function teeth(n, r) { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.283; s += `<line x1="${(r - 4) * Math.cos(a)}" y1="${(r - 4) * Math.sin(a)}" x2="${(r + 6) * Math.cos(a)}" y2="${(r + 6) * Math.sin(a)}" stroke="#c8ccd2" stroke-width="5"/>`; } return s; }
  function tang(r1, r2) { const d = cx2 - cx1, kk = (r1 - r2) / d, sn = Math.sqrt(1 - kk * kk); return [[kk, -sn], [kk, sn]].map(([c, s]) => `<line x1="${cx1 + r1 * c}" y1="${cy + r1 * s}" x2="${cx2 + r2 * c}" y2="${cy + r2 * s}" stroke="#ffd400" stroke-width="7" stroke-dasharray="9 5" class="chainl"/>`).join(''); }
  function build() {
    const F = +fr.value, R = +rr.value, r1 = F * k, r2 = R * k;
    svg.innerHTML = `<circle cx="${cx2}" cy="${cy}" r="135" fill="none" stroke="#3a3e45" stroke-width="16"/><g id="g-wheel" transform="translate(${cx2} ${cy})">${[...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return `<line x1="0" y1="0" x2="${128 * Math.cos(a)}" y2="${128 * Math.sin(a)}" stroke="#3a3e45" stroke-width="2"/>`; }).join('')}<circle r="128" fill="none" stroke="#7fd0c3" stroke-width="3" stroke-dasharray="20 785"/></g>
      ${tang(r1, r2)}
      <g id="g-ring" transform="translate(${cx1} ${cy})"><circle r="${r1}" fill="#2b2e33" stroke="#8b9198" stroke-width="6"/>${teeth(F, r1)}<line x1="0" y1="0" x2="0" y2="${-r1 * .15 - 95}" stroke="#d8dadd" stroke-width="16" stroke-linecap="round"/><rect x="-24" y="${-r1 * .15 - 108}" width="48" height="20" rx="5" fill="#ffd400"/></g>
      <g id="g-cog" transform="translate(${cx2} ${cy})"><circle r="${r2}" fill="#2b2e33" stroke="#8b9198" stroke-width="5"/>${teeth(R, r2)}<circle r="10" fill="#666"/></g>
      <text x="${cx1}" y="290" text-anchor="middle" fill="#b9b6ad" font-size="13" font-family="Martian Mono">${F}T chainring</text><text x="${cx2}" y="${cy + 160 > 296 ? 296 : cy + 160}" text-anchor="middle" fill="#b9b6ad" font-size="13" font-family="Martian Mono">${R}T cog + wheel</text>
      <text x="600" y="28" text-anchor="end" fill="#ffd400" font-size="15" font-weight="800" font-family="Barlow">wheel turns per pedal turn: ${(F / R).toFixed(2)}</text>`;
    const ratio = F / R, dev = ratio * 2.105, cad = +cr.value, kmh = dev * cad * 60 / 1000, gi = ratio * 26.6;
    const use = ratio < 1.3 ? 'steep climbing gear' : ratio < 2.2 ? 'hills and headwinds' : ratio < 3.2 ? 'cruising on the flat' : ratio < 4.2 ? 'fast flats and descents' : 'sprinting downhill';
    out.innerHTML = `<div class="ro hl"><b>${kmh.toFixed(1)}</b><span>km/h at ${cad} rpm</span></div><div class="ro"><b>${dev.toFixed(2)} m</b><span>road per pedal turn</span></div><div class="ro"><b>${Math.round(gi)}"</b><span>gear inches = penny wheel</span></div><div class="ro"><b style="font-size:20px;line-height:1.2">${use}</b><span>what it's for</span></div>`;
    $('#gr-f').textContent = F; $('#gr-r').textContent = R; $('#gr-c').textContent = cad;
  }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; const F = +fr.value, R = +rr.value, cad = +cr.value * .5;
    ca += cad / 60 * 6.283 * dt; wa = ca * F / R;
    const a = $('#g-ring', svg), c = $('#g-cog', svg), w = $('#g-wheel', svg);
    if (a) { a.setAttribute('transform', `translate(${cx1} ${cy}) rotate(${ca * 57.3})`); c.setAttribute('transform', `translate(${cx2} ${cy}) rotate(${wa * 57.3})`); w.setAttribute('transform', `translate(${cx2} ${cy}) rotate(${wa * 57.3})`); $$('.chainl', svg).forEach(l => l.setAttribute('stroke-dashoffset', (-ca * F * k).toFixed(1))); }
    if (visible) requestAnimationFrame(loop); else running = false; }
  [fr, rr, cr].forEach(x => x.addEventListener('input', build));
  vis($('#fig-gears'), v => { visible = v; if (v && !running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } });
  build();
})();

/* shared physics */
function speedFor(P, m, grade, CdA, Crr) { const th = Math.atan(grade / 100), Pw = P * .97; const need = v => v * (.5 * 1.2 * CdA * v * v + Crr * m * 9.81 * Math.cos(th) + m * 9.81 * Math.sin(th));
  let lo = 0, hi = 30; if (need(hi) < Pw) return hi; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; need(mid) > Pw ? hi = mid : lo = mid; } return (lo + hi) / 2; }

/* ── Fig 7 · power meter ── */
(() => {
  const vEl = $('#w-v'); if (!vEl) return;
  const POS = [['Upright', .55], ['Hoods', .40], ['Drops', .32], ['Aero tuck', .25]], TY = [['Smooth tarmac', .004], ['Rough Indian road', .0075], ['Gravel tyres', .009], ['Knobbly MTB', .013]];
  let pi = 1, ti = 1;
  const pr = $('#w-pr'), mr = $('#w-mr'), gr = $('#w-gr');
  function calc() {
    const P = +pr.value, m = +mr.value, gd = +gr.value, CdA = POS[pi][1], Crr = TY[ti][1];
    $('#w-p').textContent = P; $('#w-m').textContent = m; $('#w-g').textContent = gd;
    const v = speedFor(P, m, gd, CdA, Crr), th = Math.atan(gd / 100);
    vEl.textContent = (v * 3.6).toFixed(1);
    const air = .5 * 1.2 * CdA * v ** 3, roll = Crr * m * 9.81 * Math.cos(th) * v, grav = Math.max(0, m * 9.81 * Math.sin(th) * v), drv = P * .03, tot = air + roll + grav + drv;
    const seg = (x, c, l) => `<span class="${c}" style="flex-grow:${(x / tot * 100).toFixed(2)}">${x / tot > .1 ? l + ' ' + Math.round(x / tot * 100) + '%' : ''}</span>`;
    $('#w-split').innerHTML = seg(air, 'sa', 'Air') + seg(grav, 'sg', 'Gravity') + seg(roll, 'sr', 'Tyres') + seg(drv, 'sd', '');
    const vLight = speedFor(P, m - 5, gd, CdA, Crr), vLow = speedFor(P, m, gd, Math.max(.25, CdA - .08), Crr), vTyre = speedFor(P, m, gd, CdA, .004);
    const dL = (vLight - v) * 3.6, dA = (vLow - v) * 3.6, dT = (vTyre - v) * 3.6;
    let tip = `Here, losing <b>5 kg</b> buys you <b>+${dL.toFixed(1)} km/h</b>; ${pi < 3 ? `getting <b>lower</b> buys <b>+${dA.toFixed(1)} km/h</b>` : `you're already as low as it gets`}${ti ? `; smooth fast tyres would add <b>+${dT.toFixed(1)}</b>` : ''}.`;
    tip += gd >= 4 ? ' On a climb like this, weight is king and air barely matters.' : gd < 0 ? ' Downhill, gravity is pushing you; air is almost all of your resistance.' : ' On the flat, the air is your real enemy.';
    $('#w-tip').innerHTML = tip;
  }
  chips($('#w-pos'), POS.map(p => p[0]), pi, i => { pi = i; calc(); }); chips($('#w-tyre'), TY.map(p => p[0]), ti, i => { ti = i; calc(); });
  [pr, mr, gr].forEach(x => x.addEventListener('input', calc)); calc();
})();

/* ── Fig 8 · tribes ── */
const TRIBES = [
  ['road', 'Road', 'Speed on tarmac, long rides, group rides, the Tour de France fantasy.', 'Bad roads, potholes, carrying stuff, dirt.', '₹45,000 – ₹2 lakh+', 'You want to go far and fast on good roads, and ride with a club.'],
  ['gravel', 'Gravel', 'Almost everything: broken roads, dirt tracks, long rides, light touring.', 'Pure racing speed on smooth roads, proper mountain trails.', '₹55,000 – ₹2 lakh', 'You want one bike for real Indian roads. Many riders\' best answer.'],
  ['hardtail', 'Hardtail MTB', 'Trails, hills, rough ground; also tough city bikes.', 'Long road rides: knobbly tyres and a sprung fork are slow on tarmac.', '₹35,000 – ₹1 lakh', 'You have real trails nearby (the Sahyadris, the Aravallis, the Nilgiris).'],
  ['fullsus', 'Full-suspension', 'Steep, rocky, technical descents at speed.', 'Roads, your wallet, and weekly maintenance.', '₹1.5 lakh – ₹5 lakh', 'You already ride trails and want to go faster down them.'],
  ['hybrid', 'Hybrid', 'Commuting, fitness, errands, first bikes. Comfortable and upright.', 'Fast group rides; one hand position on long rides.', '₹15,000 – ₹50,000', 'You want to start riding without changing your life.'],
  ['folding', 'Folding', 'Mixed commutes with a metro or train, small flats, offices.', 'Long distances, rough roads; small wheels feel twitchy.', '₹25,000 – ₹2.5 lakh', 'Storage or the last mile is your problem.'],
  ['touring', 'Touring', 'Carrying luggage for days: Manali to Leh, coast to coast.', 'Being light or quick.', '₹60,000 – ₹1.5 lakh', 'You dream in panniers and campsites.'],
  ['fixie', 'Fixie', 'Simplicity, style, velodromes, city riding with strong knees.', 'Hills, beginners, and anyone who likes stopping. Fit a front brake!', '₹15,000 – ₹40,000', 'You want the purest, lowest-maintenance bike there is.'],
  ['bmx', 'BMX', 'Tricks, pump tracks, skate parks, being twelve again.', 'Going anywhere far. You\'ll stand the whole way.', '₹15,000 – ₹45,000', 'You want to play, not travel.'],
  ['ebike', 'E-bike', 'Commutes without sweat, hilly cities, getting back into cycling.', 'Light weight, and it\'s not a workout if you turn it up.', '₹30,000 – ₹1 lakh+', 'Hills or distance would otherwise stop you riding.'],
];
(() => {
  const box = $('#tribes'); if (!box) return;
  box.innerHTML = TRIBES.map((t, i) => `<button type="button" class="tribe" data-i="${i}" aria-pressed="${i === 0}">${svgBike(t[0])}<span>${t[1]}</span></button>`).join('');
  const card = $('#tribe-card');
  const show = i => { const t = TRIBES[i]; card.innerHTML = `<h4>${t[1]}<small>${t[4]}</small></h4><div><b>Great for</b>${t[2]}</div><div><b>Bad at</b>${t[3]}</div><div><b>Pick it if</b>${t[5]}</div>`; $$('.tribe', box).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  box.addEventListener('click', e => { const b = e.target.closest('.tribe'); if (b) show(+b.dataset.i); });
  show(0);
})();

/* ── Fig 9 · bike finder ── */
(() => {
  const box = $('#finder'); if (!box) return;
  const Q = [
    ['Where will you ride most?', [['City streets and the commute', { hybrid: 2, folding: 1, ebike: 1 }], ['Open roads, long weekend rides', { road: 2, gravel: 1 }], ['Bad roads, dirt and a bit of everything', { gravel: 3, hardtail: 1 }], ['Proper off-road trails and hills', { hardtail: 2, fullsus: 1 }]]],
    ['Why do you want a bike?', [['Fitness and getting out of the house', { hybrid: 1, road: 1, gravel: 1 }], ['Speed, and riding with a group', { road: 3 }], ['Adventure and exploring', { gravel: 2, hardtail: 1, touring: 2 }], ['Getting around without the traffic', { hybrid: 2, folding: 1, ebike: 2 }]]],
    ['What\'s your budget for the bike itself?', [['Under ₹30,000', { hybrid: 2, fixie: 1 }], ['₹30,000 to ₹70,000', { hardtail: 1, road: 1, gravel: 1, hybrid: 1, ebike: 1 }], ['₹70,000 to ₹1.5 lakh', { road: 1, gravel: 1, touring: 1 }], ['More than that', { fullsus: 2, road: 1, gravel: 1 }]]],
    ['Be honest: your fitness, and your hills?', [['Unfit, and it\'s hilly round here', { ebike: 3, hybrid: 1 }], ['Unfit, but it\'s mostly flat', { hybrid: 2 }], ['Reasonably fit', { road: 1, gravel: 1, hardtail: 1 }], ['Fit, and impatient', { road: 2, fullsus: 1 }]]],
    ['Where does it live, and how does it travel?', [['A small flat, or with me on the metro', { folding: 4 }], ['Parking downstairs, ridden from home', { road: 1, hybrid: 1, gravel: 1 }], ['Loaded with luggage on long trips', { touring: 3, gravel: 1 }], ['In the car, driven to trails', { hardtail: 2, fullsus: 2 }]]],
  ];
  let q = 0, sc = {};
  function render() {
    if (q < Q.length) { box.innerHTML = `<p class="qn">Question ${q + 1} of ${Q.length}</p><p class="q">${Q[q][0]}</p><div class="opts">${Q[q][1].map((o, i) => `<button type="button" class="opt" data-i="${i}">${o[0]}</button>`).join('')}</div>`; return; }
    const rank = Object.entries(sc).sort((a, b) => b[1] - a[1]); const best = TRIBES.find(t => t[0] === rank[0][0]), alt = TRIBES.find(t => t[0] === (rank[1] || rank[0])[0]);
    box.innerHTML = `<div class="res"><div>${svgBike(best[0])}</div><div><p class="pick">Your first proper bike</p><h4>${best[1]}</h4><p>${best[5]} ${best[2]}</p><p><b>Rough price:</b> ${best[4]}.</p><p class="alt">Close second: <b>${alt[1]}</b>. Whatever you pick, get the size right and test-ride it first.</p><button type="button" class="btn ghost" id="fi-again">Start again</button></div></div>`;
    $('#fi-again').addEventListener('click', () => { q = 0; sc = {}; render(); });
  }
  box.addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; Object.entries(Q[q][1][+b.dataset.i][1]).forEach(([k, v]) => sc[k] = (sc[k] || 0) + v); q++; render(); });
  render();
})();

/* ── Fig 10 · fit lab ── */
(() => {
  const svg = $('#fit-svg'); if (!svg) return;
  const ir = $('#fit-ir'), sr = $('#fit-sr'); let cr = 0, visible = false, running = false, last = 0;
  svg.setAttribute('viewBox', '-380 -1440 1800 1820');
  function geom() {
    const I = +ir.value, SH = +sr.value * 10; const base = BIKES.road; const u = [-.284, -.959];
    const S = add(base.BB, u, SH); const ST = add(base.BB, u, Math.min(530, SH - 120));
    return { g: { ...base, S, ST, col: '#e3262f' }, I, L: 5.4 * I };
  }
  function angleAt(geo) { const { g, L } = geo; const hip = add(g.S, [25, -45]); const dir = nrm(sub(g.BB, hip)); const p = add(g.BB, dir, 172); const ank = add(p, [-62, -66]); const d = len(sub(ank, hip));
    if (d >= 2 * L - 1) return { flex: 0, over: true, hip, ank, p }; const inner = Math.acos(clamp((2 * L * L - d * d) / (2 * L * L), -1, 1)); return { flex: 180 - inner * 57.3, hip, ank, p }; }
  function draw() {
    const geo = geom(), { g, L } = geo, A = angleAt(geo);
    const r = riderSVG(g, cr, { L1: L, L2: L, jersey: '#ffd400', helmet: '#7fd0c3', sh: add(g.S, [330, -440]) });
    const k = knee(A.hip, A.ank, L, L, 1);
    const col = A.over || A.flex < 25 ? '#ff6b6b' : A.flex > 35 ? '#5b93f0' : '#6fe3a0';
    const a1 = Math.atan2(A.hip[1] - k[1], A.hip[0] - k[0]), a2 = Math.atan2(A.ank[1] - k[1], A.ank[0] - k[0]);
    svg.innerHTML = `<line x1="-380" x2="1420" y1="336" y2="336" stroke="#3c4148" stroke-width="8"/>${bike(g, { crank: cr })}<g opacity=".92">${r.s}</g>
      <g opacity=".95"><path d="M${P(A.hip)} L${P(k)} L${P(A.ank)}" stroke="${col}" stroke-width="16" fill="none" stroke-dasharray="30 18" stroke-linecap="round"/>
      <path d="M${P(add(k, [130 * Math.cos(a1), 130 * Math.sin(a1)]))} A130 130 0 0 ${a2 > a1 ? 1 : 0} ${P(add(k, [130 * Math.cos(a2), 130 * Math.sin(a2)]))}" stroke="${col}" stroke-width="10" fill="none"/>
      <text x="${k[0] + 150}" y="${k[1] + 20}" font-size="90" font-weight="800" fill="${col}" font-family="Barlow Condensed">${A.over ? 'can\'t reach' : Math.round(A.flex) + '°'}</text></g>
      <text x="-360" y="-1360" font-size="60" fill="#b9b6ad" font-family="Martian Mono">knee bend at the bottom of the stroke</text>`;
    const m = $('#fit-m'); m.style.left = clamp((A.over ? 5 : (A.flex - 10) / 40 * 100), 2, 98) + '%';
    // marker scale: 10°→0%, 25°→37.5, 35°→62.5, 50°→100
    const v = $('#fit-v');
    if (A.over) v.innerHTML = '<b>Too high.</b> Your foot can\'t reach the pedal without your hips rocking side to side. Lower it.';
    else if (A.flex < 25) v.innerHTML = `<b>A bit high</b> (${Math.round(A.flex)}°). Your leg is nearly straight; expect the backs of your knees to complain.`;
    else if (A.flex > 35) v.innerHTML = `<b>Too low</b> (${Math.round(A.flex)}°). Classic beginner setting: weak pedalling and sore knees in front. Raise it.`;
    else v.innerHTML = `<b>Sweet spot</b> (${Math.round(A.flex)}°). Now ride it for a week and fine-tune by a few millimetres.`;
  }
  // note: CSS gauge thirds are 10–23°, 23–37°, 37–50°; close enough to the 25–35° advice for a visual
  function setI() { const I = +ir.value, lm = (I * .883).toFixed(1); $('#fit-i').textContent = I; $('#fit-l').textContent = lm; sr.value = lm; $('#fit-s').textContent = (+sr.value).toFixed(1); draw(); }
  ir.addEventListener('input', setI); sr.addEventListener('input', () => { $('#fit-s').textContent = (+sr.value).toFixed(1); draw(); });
  $('#fit-reset').addEventListener('click', setI);
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; cr += dt * 2.2; draw(); if (visible) requestAnimationFrame(loop); else running = false; }
  vis($('#fig-fit'), v => { visible = v; if (v && !running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } });
  setI();
})();

/* ── Fig 11 · kit bag ── */
(() => {
  const box = $('#kit'); if (!box) return;
  const K = [['Helmet', 'certified, fits snugly', 3000, 's'], ['Front and rear lights', 'rechargeable, flashing rear', 2500, 's'], ['Padded bib shorts', 'no underwear underneath', 2500, 'e'], ['Spare tube, levers, mini pump', 'in a saddle bag', 1500, 'e'], ['Floor pump with gauge', 'for home', 2000, 'e'], ['Bottle and cage', '', 600, 'e'], ['Gloves', 'padding + palm protection in a fall', 800, 'c'], ['Cycling glasses', 'grit, bugs, sun', 1200, 'c'], ['Lock', 'for the chai stop', 1500, 'c'], ['Jersey with back pockets', '', 2000, 'c'], ['Clipless pedals and shoes', 'month three, not week one', 9000, 'l'], ['GPS bike computer', 'your phone works for now', 14000, 'l'], ['Matching team kit', 'pro-team replica', 8000, 'l'], ['Aero carbon wheels', 'bless you', 60000, 'l']];
  box.innerHTML = K.map((k, i) => `<label><input type="checkbox" data-i="${i}"><span>${k[0]}${k[1] ? `<small>${k[1]}</small>` : ''}</span><span class="pr">₹${fmt(k[2])}</span></label>`).join('');
  const sum = $('#kit-sum'), B = 15000;
  function calc() {
    const on = $$('input', box).filter(x => x.checked).map(x => K[+x.dataset.i]); const tot = on.reduce((a, k) => a + k[2], 0);
    const has = c => on.filter(k => k[3] === c).length; const safe = has('s') === 2, ess = has('e'), toys = has('l');
    let msg;
    if (!on.length) msg = 'Your bag is empty. Start with the two things that keep you alive.';
    else if (!safe) msg = '<b>Stop.</b> Helmet and lights come before anything else. Non-negotiable.';
    else if (tot > B) msg = `<b>Over budget by ₹${fmt(tot - B)}.</b> ${toys ? 'The toys can wait: clipless pedals in month three, the rest when you\'ve ridden 2,000 km.' : 'Trim the comfort items for now.'}`;
    else if (ess < 4) msg = `<b>Safe, not self-sufficient.</b> Add the ${['shorts', 'roadside repair kit', 'floor pump', 'bottle'].filter((_, j) => !on.includes(K[2 + j])).join(', ')} so a puncture or a hot morning doesn't end the ride.`;
    else if (toys) msg = '<b>Grade A-minus.</b> Everything important is in the bag, and you\'ve treated yourself. Fair enough.';
    else msg = `<b>Grade A.</b> Safe, self-sufficient and comfortable, with ₹${fmt(B - tot)} left for chai stops. This is exactly the right bag.`;
    sum.innerHTML = `<span class="tot ${tot > B ? 'over' : ''}">₹${fmt(tot)}</span><p>${msg}</p><div class="kit-meter ${tot > B ? 'over' : ''}"><i style="width:${Math.min(100, tot / B * 100)}%"></i></div>`;
  }
  box.addEventListener('change', calc); calc();
})();

/* ── Fig 12 · emergency stop ── */
(() => {
  const svg = $('#brk-svg'); if (!svg) return;
  const MODES = [['Rear brake only', 'rear'], ['Front only, grabbed', 'grab'], ['Both, gently 50/50', 'even'], ['Both, more front, squeezed', 'good']];
  let mi = 3, anim = null; const sr = $('#brk-sr'), out = $('#brk-out');
  const g = 9.81, L = 1.0, a = .6, b = .4, h = 1.05, mu = .8, OB = 12, RT = .6, X0 = 70, PX = 54;
  const decel = m => m === 'rear' ? mu * g * a / (L + mu * h) : m === 'even' ? mu * g * a / (L / 2 + mu * h) : m === 'good' ? .5 * g : 9.0;
  const flipD = g * a / h;
  function scene(x, tip = 0, skid = 0, txt = '') {
    const s = .062; const bx = X0 + x * PX - 400 * s, gy = 170;
    svg.innerHTML = `<rect x="0" y="${gy}" width="900" height="50" fill="#232528"/><line x1="0" x2="900" y1="${gy + 30}" y2="${gy + 30}" stroke="#f0d34a" stroke-width="4" stroke-dasharray="30 24"/>
      ${skid ? `<line x1="${X0 + skid[0] * PX}" x2="${X0 + skid[1] * PX}" y1="${gy - 1}" y2="${gy - 1}" stroke="#000" stroke-width="5" opacity=".7"/>` : ''}
      ${[0, 2, 4, 6, 8, 10, 12, 14].map(m => `<line x1="${X0 + m * PX}" x2="${X0 + m * PX}" y1="${gy + 2}" y2="${gy + 10}" stroke="#777"/><text x="${X0 + m * PX}" y="${gy + 46}" fill="#8a867c" font-size="11" font-family="Martian Mono" text-anchor="middle">${m} m</text>`).join('')}
      <g transform="translate(${X0 + OB * PX} ${gy})"><circle cx="0" cy="-74" r="11" fill="#e7a978"/><path d="M0 -62 L0 -30 M0 -30 L-9 0 M0 -30 L9 0 M0 -55 L-14 -38 M0 -55 L14 -40" stroke="#ff8fb0" stroke-width="7" stroke-linecap="round"/><path d="M-12 -82 q12 -14 24 0" fill="#3a2a1a"/></g>
      <g transform="rotate(${tip} ${bx + (990 + 336) * s} ${gy})"><g transform="translate(${bx.toFixed(1)} ${gy - 336 * s}) scale(${s})">${bike('road', { crank: x * 2 })}${riderSVG(BIKES.road, x * 2, { helmet: '#e3262f' }).s}</g></g>
      ${txt ? `<text x="450" y="54" text-anchor="middle" font-family="Permanent Marker" font-size="34" fill="${txt[1]}">${txt[0]}</text>` : ''}`;
  }
  function result() {
    const v = +sr.value / 3.6, m = MODES[mi][1], react = v * RT; let d = decel(m), flips = d > flipD;
    const brake = flips ? 0 : v * v / (2 * d), tot = react + brake, hit = flips || tot > OB;
    return { v, m, react, d, flips, brake, tot, hit };
  }
  function readout(r) {
    out.innerHTML = `<div class="ro"><b>${r.react.toFixed(1)} m</b><span>before you react (0.6 s)</span></div><div class="ro"><b>${r.flips ? '—' : r.brake.toFixed(1) + ' m'}</b><span>braking distance</span></div><div class="ro"><b>${r.flips ? 'over the bars' : (r.d / g).toFixed(2) + ' g'}</b><span>deceleration</span></div><div class="ro ${r.hit ? 'bad' : 'good'}"><b>${r.flips ? 'Crash' : r.hit ? 'Too late' : 'Stopped'}</b><span>${r.flips ? 'front wheel locked you up' : r.hit ? `needed ${r.tot.toFixed(1)} m of the 12` : `${(OB - r.tot).toFixed(1)} m to spare`}</span></div>`;
  }
  function go() {
    if (anim) cancelAnimationFrame(anim); const r = result(); readout(r); const t0 = performance.now(), tR = RT, tB = r.flips ? .25 : r.v / r.d;
    const step = now => { const t = (now - t0) / 1000 * .8; let x, tip = 0, skid = 0, txt = '';
      if (t < tR) x = r.v * t; else if (r.flips) { const tt = t - tR; x = r.react + r.v * Math.min(tt, .15); tip = Math.min(95, tt * tt * 520); txt = tt > .5 ? ['OVER THE BARS', '#ff6b6b'] : ''; }
      else { const tt = Math.min(t - tR, tB); x = r.react + r.v * tt - .5 * r.d * tt * tt; if (r.m === 'rear') skid = [r.react, x]; }
      const end = r.flips ? t > tR + 1.2 : t > tR + tB + .4;
      if (!r.flips && x > OB - .4 && r.hit) { x = OB - .4; txt = ['TOO LATE', '#ff6b6b']; }
      if (end && !txt) txt = r.hit ? ['TOO LATE', '#ff6b6b'] : [r.m === 'rear' ? 'SKIDDED, BUT…' : 'STOPPED!', r.hit ? '#ff6b6b' : '#6fe3a0'];
      scene(x, tip, skid, end ? txt : (r.flips ? txt : ''));
      if (!end) anim = requestAnimationFrame(step); else anim = null; };
    anim = requestAnimationFrame(step);
  }
  chips($('#brk-mode'), MODES.map(m => m[0]), mi, i => { mi = i; readout(result()); scene(0); });
  sr.addEventListener('input', () => { $('#brk-s').textContent = sr.value; readout(result()); });
  $('#brk-go').addEventListener('click', go);
  scene(0); readout(result());
})();

/* ── Fig 13 · hand signals ── */
(() => {
  const box = $('#signals'); if (!box) return;
  // rider from behind: arms as [shoulderSide, angle] poses
  const fig = (L, R, extra = '') => { const arm = (side, pose) => { const sx = 100 + side * 26, sy = 70; const P2 = { down: [sx + side * 10, sy + 50, sx + side * 12, sy + 78], bar: [sx + side * 14, sy + 34, sx + side * 18, sy + 66], out: [sx + side * 40, sy + 2, sx + side * 76, sy + 2], outdown: [sx + side * 40, sy + 14, sx + side * 70, sy + 30], up: [sx + side * 22, sy - 26, sx + side * 24, sy - 60], point: [sx + side * 30, sy + 34, sx + side * 50, sy + 70], back: [sx + side * 6, sy + 40, sx - side * 22, sy + 58], wiggle: [sx + side * 36, sy + 22, sx + side * 62, sy + 44] }[pose];
      return `<path d="M${sx} ${sy} L${P2[0]} ${P2[1]} L${P2[2]} ${P2[3]}" stroke="#ffd400" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${P2[2]}" cy="${P2[3]}" r="7" fill="#c8906a"/>`; };
    return `<svg viewBox="0 0 200 175" aria-hidden="true"><ellipse cx="100" cy="168" rx="60" ry="5" fill="#ddd3bf"/><rect x="94" y="110" width="12" height="58" rx="6" fill="#1d1d1d"/><path d="M76 70 h48 l-6 46 h-36z" fill="#ffd400" stroke="#111" stroke-width="3"/><rect x="80" y="112" width="40" height="22" rx="8" fill="#111"/><circle cx="100" cy="50" r="17" fill="#c8906a"/><path d="M82 48 q18 -30 36 0 z" fill="#e3262f" stroke="#111" stroke-width="2.5"/><rect x="95" y="120" width="10" height="12" rx="2" fill="#e3262f"/>${arm(-1, L)}${arm(1, R)}${extra}</svg>`; };
  const S = [
    ['Turning right', fig('bar', 'out'), 'Right arm straight out, well before the turn. In India this is the dangerous one: you\'re crossing traffic. Look back first, signal early, then move.'],
    ['Turning left', fig('out', 'bar'), 'Left arm straight out. Turning left on a left-hand-drive road is simpler, but watch for buses and autos cutting in on your left.'],
    ['Slowing down', fig('bar', 'outdown', '<path d="M182 18 v14 M176 26 l6 6 l6 -6" stroke="#e3262f" stroke-width="3" fill="none"/>'), 'Right arm out, palm down, moving up and down. The same signal Indian drivers learn for slowing, and it works.'],
    ['Stopping', fig('bar', 'up'), 'Hand raised, palm forward, or an open palm behind your back in a group. Call "Stopping!" too.'],
    ['Pothole!', fig('point', 'bar', '<ellipse cx="44" cy="160" rx="16" ry="5" fill="#111"/>'), 'Point straight down at it, on the side where it is, and hold the point until you pass. The riders behind you are trusting you.'],
    ['Gravel or rough road', fig('wiggle', 'bar', '<g fill="#8a867c"><circle cx="30" cy="160" r="3"/><circle cx="42" cy="163" r="2"/><circle cx="52" cy="158" r="3"/></g>'), 'Palm down, fingers wiggling, hand low on the side of the hazard. Means: loose stuff, steady hands, no sudden braking.'],
    ['Obstacle: move right', fig('back', 'bar'), 'Hand behind your back, pointing right: a parked car, a cow, a pedestrian is coming up on the left. Everyone shifts over.'],
    ['Single file', fig('bar', 'up', '<path d="M126 16 l-12 0 M126 16 l-5 -5 M126 16 l-5 5" stroke="#111" stroke-width="2.5"/>'), 'Arm raised, waving behind you, or the call "Single file!" or "Car back!" when traffic comes up behind the group.'],
  ];
  box.innerHTML = S.map((s, i) => `<button type="button" class="sig" aria-label="${s[0]}: tap to flip"><span class="sig-in"><span class="sig-f">${s[1]}<span>${s[0]}</span></span><span class="sig-b"><b>${s[0]}</b>${s[2]}</span></span></button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.sig'); if (b) b.classList.toggle('flip'); });
})();

/* ── Fig 14 · paceline ── */
(() => {
  const svg = $('#draft-svg'); if (!svg) return;
  const nr = $('#dr-nr'), pr = $('#dr-pr'), out = $('#dr-out');
  const FR = [1, .64, .56, .53, .52]; const fr = k => k === 0 ? 0.97 : FR[Math.min(k, 4)];
  let order = [], phase = 0, visible = false, running = false, last = 0;
  const COLS = ['#ffd400', '#7fd0c3', '#ff8fb0', '#5b93f0', '#ff7a2f', '#13a05c', '#e3262f', '#b39dff', '#f1ede3', '#c9a54a'];
  function calc() {
    const n = +nr.value, P = +pr.value; $('#dr-n').textContent = n; $('#dr-p').textContent = P;
    const avg = n === 1 ? 1 : [...Array(n)].reduce((a, _, k) => a + fr(k), 0) / n;
    const solo = speedFor(P, 80, 0, .32, .005), grp = speedFor(P, 80, 0, .32 * avg, .005);
    out.innerHTML = `<div class="ro"><b>${(solo * 3.6).toFixed(1)}</b><span>km/h riding alone</span></div><div class="ro hl"><b>${(grp * 3.6).toFixed(1)}</b><span>km/h as a group of ${n}</span></div><div class="ro good"><b>${n === 1 ? '0%' : '−' + Math.round((1 - avg) * 100) + '%'}</b><span>average air drag per rider</span></div><div class="ro"><b>${Math.floor(100 / (grp * 3.6))}h ${Math.round((100 / (grp * 3.6) % 1) * 60)}m</b><span>for 100 km (vs ${Math.floor(100 / (solo * 3.6))}h ${Math.round((100 / (solo * 3.6) % 1) * 60)}m solo)</span></div>`;
    if (order.length !== n) { order = [...Array(n).keys()]; phase = 0; }
    draw();
  }
  function draw() {
    const n = order.length, gap = 86, x0 = 820, gy = 150, s = .05;
    let h = `<rect x="0" y="${gy + 4}" width="900" height="46" fill="#232528"/>`;
    for (let i = 0; i < 9; i++) { const x = ((i * 130 - phase * 300) % 1170 + 1170) % 1170 - 130; h += `<line x1="${x}" x2="${x + 50}" y1="${gy + 32}" y2="${gy + 32}" stroke="#f0d34a" stroke-width="4"/>`; }
    for (let i = 0; i < 7; i++) { const y = 20 + i * 15, x = ((i * 211 - phase * 900) % 1000 + 1000) % 1000; h += `<line x1="${x}" x2="${x + 60}" y1="${y}" y2="${y}" stroke="#4a4f57" stroke-width="2" stroke-linecap="round"/>`; }
    const p = phase % 1, peel = p < .25 ? 0 : clamp((p - .25) / .6, 0, 1);
    order.forEach((r, k) => { let x = x0 - k * gap, y = gy; if (k === 0 && n > 1 && peel > 0) { x = x0 - peel * (n - 1) * gap; y = gy - 34 * Math.sin(Math.min(1, peel * 3) * Math.PI / 2) * (peel < .9 ? 1 : (1 - peel) * 10); }
      else if (n > 1 && peel > 0) x = x0 - k * gap + gap * Math.min(1, peel * 1.3);
      const eff = k === 0 && peel === 0 ? 1 : fr(Math.max(1, k - (peel > 0 ? 1 : 0)));
      h += `<g transform="translate(${(x - 1300 * s).toFixed(1)} ${(y - 336 * s - 4).toFixed(1)}) scale(${s})">${bike({ ...BIKES.road, col: COLS[r % 10] }, { crank: phase * 40 + r })}${riderSVG(BIKES.road, phase * 40 + r, { jersey: COLS[r % 10], helmet: '#fff' }).s}</g><rect x="${x - 64}" y="${gy + 14}" width="${(eff * 56).toFixed(1)}" height="6" rx="3" fill="${eff > .9 ? '#ff6b6b' : '#6fe3a0'}"/>`; });
    h += `<text x="14" y="${gy + 40}" fill="#b9b6ad" font-size="11" font-family="Martian Mono">bars = air each rider is fighting</text><text x="886" y="24" fill="#b9b6ad" font-size="12" font-family="Martian Mono" text-anchor="end">wind →</text>`;
    svg.innerHTML = h;
  }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; const before = Math.floor(phase); phase += dt / 3.2; if (Math.floor(phase) !== before && order.length > 1) order.push(order.shift()); draw(); if (visible) requestAnimationFrame(loop); else running = false; }
  [nr, pr].forEach(x => x.addEventListener('input', calc));
  vis($('#fig-draft'), v => { visible = v; if (v && !running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } });
  calc();
})();

/* ── Fig 15 · fuel planner ── */
(() => {
  const out = $('#fu-out'); if (!out) return;
  const hr = $('#fu-hr'), er = $('#fu-er'), tr = $('#fu-tr'), EF = ['easy', 'steady', 'hard'];
  const FOOD = [['🍌', 'banana', 27], ['🥔', 'boiled potato with salt', 30], ['🍪', 'small pack glucose biscuits', 38], ['🟫', 'chikki bar', 18], ['🌴', 'two dates', 30], ['🍋', '500 ml sweet nimbu pani', 30]];
  function calc() {
    const h = +hr.value, e = +er.value, T = +tr.value; $('#fu-h').textContent = h; $('#fu-e').textContent = EF[e]; $('#fu-t').textContent = T;
    const rate = h < 1 ? 0 : h <= 2.5 ? [30, 45, 60][e] : [50, 70, 85][e];
    const eatH = Math.max(0, h - .5), carbs = Math.round(rate * eatH);
    const fl = clamp(450 + (T - 20) * 25 + e * 80, 350, 1100), fluid = Math.round(fl * h / 50) * 50, bottles = Math.ceil(fluid / 750);
    let left = carbs; const pick = []; let i = 0; const seq = [0, 2, 1, 3, 4, 0, 5, 2];
    while (left > 8 && pick.length < 30) { const f = FOOD[seq[i % seq.length]]; pick.push(f); left -= f[2]; i++; }
    const cnt = {}; pick.forEach(f => cnt[f[1]] = (cnt[f[1]] || 0) + 1);
    const salty = T >= 28 || h >= 3;
    out.innerHTML = `<div class="ro hl"><b>${carbs} g</b><span>carbs to eat (${rate} g/hour)</span></div><div class="ro"><b>${(fluid / 1000).toFixed(1)} L</b><span>to drink (${bottles} bottle${bottles > 1 ? 's' : ''} of 750 ml)</span></div><div class="ro ${salty ? 'bad' : ''}"><b>${salty ? 'Yes' : 'Optional'}</b><span>add salt / electrolytes</span></div>
      <div class="fuel-plan"><h4>${rate ? 'In your pockets' : 'Just water'}</h4>${rate ? `<ul>${Object.entries(cnt).map(([n, c]) => `<li><i>${FOOD.find(f => f[1] === n)[0]}</i>${c} × ${n}</li>`).join('')}</ul>` : ''}
      <p>${rate ? `Start eating after about 30 minutes, then a little every 20–30 minutes. Don't wait until you're hungry: by then the bonk is already coming.` : 'Under an hour, a bottle of water is enough. Eat a normal meal afterwards.'} ${h >= 3 ? 'For a ride this long, plan a café stop: poha or idli with chai (roughly 50–70 g of carbs) refuels you and the group.' : ''} ${T >= 32 ? 'In this heat, start early and refill at every chance; ORS or coconut water beat plain water.' : ''}</p></div>`;
  }
  [hr, er, tr].forEach(x => x.addEventListener('input', calc)); calc();
})();

/* ── Fig 16 · pre-ride check ── */
(() => {
  const svg = $('#abc-svg'); if (!svg) return;
  svg.setAttribute('viewBox', '-400 -780 1800 1150');
  const C = [['A · Air', [990, 300], 'Squeeze both tyres, or check with the gauge. Road tyres usually want 60–90 psi, wider tyres less: the range is printed on the sidewall.'], ['B · Brakes', [945, -510], 'Squeeze each lever: it should bite firmly long before it touches the bar. Roll the bike and test each brake.'], ['C · Chain', [200, 120], 'Clean, quiet and lightly oiled? No rust, no stiff links. Spin the cranks backwards and watch it run.'], ['Cranks', [410, 70], 'Grab a crank and push it sideways. No knocking, no wobble.'], ['Quick releases', [0, 0], 'Wheel levers or thru-axles closed tight, front and back. A loose front wheel is the one failure you never want.'], ['Headset', [822, -420], 'Hold the front brake and rock the bike forward and back. Feel a clunk? The headset is loose.'], ['Drop test', [520, -470], 'Lift the bike 10 cm and drop it. Anything that rattles is loose: bottle cage, light, saddle bag.']];
  const done = new Set();
  svg.innerHTML = `<line x1="-400" x2="1400" y1="336" y2="336" stroke="#cfc6b2" stroke-width="8"/>${bike('road')}${C.map((c, i) => `<g class="hot pulse" data-i="${i}" tabindex="0" role="button" aria-label="${c[0]}"><circle cx="${c[1][0]}" cy="${c[1][1]}" r="30"/><text x="${c[1][0]}" y="${c[1][1]}">${c[0][0] === 'A' || c[0][0] === 'B' || c[0][0] === 'C' && c[0][1] === ' ' ? c[0][0] : '✓'}</text></g>`).join('')}`;
  const list = $('#abc-list');
  function render(open) { list.innerHTML = C.map((c, i) => `<button type="button" class="abc-item ${done.has(i) ? 'ok' : ''}" data-i="${i}"><b>${c[0]}</b>${done.has(i) || i === open ? c[2] : 'Tap to check'}</button>`).join('') + (done.size === C.length ? '<p class="abc-done">Cleared to roll!</p>' : ''); }
  function tick(i) { const was = done.size; done.add(i); const h = $(`.hot[data-i="${i}"]`, svg); h.classList.remove('pulse'); h.classList.add('on'); render(i); if (done.size === C.length && was < C.length) toast('Pre-ride check done. Cleared to roll.'); }
  svg.addEventListener('click', e => { const h = e.target.closest('.hot'); if (h) tick(+h.dataset.i); });
  svg.addEventListener('keydown', e => { const h = e.target.closest('.hot'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tick(+h.dataset.i); } });
  list.addEventListener('click', e => { const b = e.target.closest('.abc-item'); if (b) tick(+b.dataset.i); });
  render(-1);
})();

/* ── Fig 17 · fix a flat ── */
(() => {
  const box = $('#flat'); if (!box) return;
  const wheel = (o = '') => `<svg viewBox="0 0 300 260" aria-hidden="true"><circle cx="150" cy="130" r="100" fill="none" stroke="#1d1d1d" stroke-width="20"/><circle cx="150" cy="130" r="86" fill="none" stroke="#a7adb5" stroke-width="6"/>${[...Array(16)].map((_, i) => { const a = i / 16 * 6.283; return `<line x1="150" y1="130" x2="${150 + 83 * Math.cos(a)}" y2="${130 + 83 * Math.sin(a)}" stroke="#c4c9cf" stroke-width="1.5"/>`; }).join('')}<circle cx="150" cy="130" r="10" fill="#3a3d42"/>${o}</svg>`;
  const S = [
    ['Get safe', 'Get right off the road, somewhere you can be seen. Flip the bike upside down on its saddle and bars, or lean it against a wall, drive side up.', `<svg viewBox="0 0 300 260" aria-hidden="true"><rect x="0" y="190" width="300" height="70" fill="#232528"/><rect x="0" y="186" width="300" height="6" fill="#d8d3c6"/><path d="M60 180 l40 -60 l40 60z" fill="#ff7a2f" stroke="#111" stroke-width="3"/><rect x="74" y="160" width="52" height="8" fill="#fff"/><path d="M200 70 l30 0 M215 55 l0 30" stroke="#13a05c" stroke-width="10" stroke-linecap="round"/><circle cx="215" cy="70" r="34" fill="none" stroke="#13a05c" stroke-width="5"/></svg>`],
    ['Wheel out', 'Shift to the smallest rear cog. Open the rim-brake quick release if you have one. Open the wheel\'s lever or thru-axle, and lift the wheel out (for the rear, pull the derailleur back gently).', wheel('<path d="M150 130 L150 10" stroke="#e3262f" stroke-width="8" stroke-linecap="round"/><path d="M135 30 L150 8 L165 30" stroke="#e3262f" stroke-width="8" fill="none" stroke-linecap="round"/>')],
    ['Tyre off', 'Let all the air out. Push the tyre\'s edge (the bead) into the centre of the rim all the way round to give yourself slack. Hook a tyre lever under the bead opposite the valve, pull it over the rim, then run a second lever around.', wheel('<path d="M150 26 l-30 -40" stroke="#ffd400" stroke-width="14" stroke-linecap="round"/><path d="M190 36 l20 -40" stroke="#ffd400" stroke-width="14" stroke-linecap="round"/>')],
    ['Tube out', 'Pull the tube out all the way round, then push the valve out through the rim last.', wheel('<path d="M70 200 q -60 40 -40 -40 q 10 -50 50 -70" stroke="#2b2e33" stroke-width="12" fill="none"/><rect x="40" y="190" width="10" height="28" fill="#c9a54a"/>')],
    ['Find the culprit', 'The step everyone skips. Carefully run your fingers round the inside of the tyre and check the outside for thorns, glass or tyre wire. Pump the old tube up and listen for the hiss: it tells you where to look.', wheel('<circle cx="236" cy="150" r="32" fill="none" stroke="#e3262f" stroke-width="5"/><path d="M258 172 l26 26" stroke="#e3262f" stroke-width="8" stroke-linecap="round"/><path d="M236 138 l4 22" stroke="#111" stroke-width="4"/>')],
    ['New tube in', 'Put just enough air in the new tube to give it shape. Push the valve through the rim hole first, then tuck the tube up inside the tyre all the way round.', wheel('<circle cx="150" cy="130" r="94" fill="none" stroke="#7fd0c3" stroke-width="6" stroke-dasharray="14 8"/><rect x="145" y="210" width="10" height="34" fill="#c9a54a"/>')],
    ['Tyre on', 'Starting opposite the valve, push the bead back over the rim with your thumbs, working both ways round, finishing at the valve. The last bit is tight: push the bead into the rim centre for slack. Check no tube is pinched under the bead.', wheel('<path d="M110 40 q 40 -18 80 0" stroke="#ffd400" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="104" cy="44" r="12" fill="#c8906a"/><circle cx="196" cy="44" r="12" fill="#c8906a"/>')],
    ['Pump, refit, check', 'Pump to pressure, checking the line on the tyre sits evenly above the rim. Wheel back in, lever or axle tight, brake closed. Spin the wheel, squeeze the brake. Done. Time yourself next time.', wheel('<path d="M245 60 v-40 h18 v40" fill="#3a3d42"/><path d="M254 20 v-12" stroke="#111" stroke-width="4"/><path d="M110 245 l16 10 l30 -30" stroke="#13a05c" stroke-width="10" fill="none" stroke-linecap="round"/>')],
  ];
  let i = 0;
  function render() { const s = S[i]; box.innerHTML = `<div>${s[2]}</div><div><p class="st">Step ${i + 1} of ${S.length}</p><h4>${s[0]}</h4><p>${s[1]}</p><div class="pips">${S.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="nav"><button type="button" class="btn ghost" data-d="-1" ${i ? '' : 'disabled'}>← Back</button><button type="button" class="btn" data-d="1">${i < S.length - 1 ? 'Next step →' : 'Start again'}</button></div></div>`; }
  box.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d; if (d > 0 && i === S.length - 1) { i = 0; toast('Puncture fixed. Back on the road.'); } else i = clamp(i + d, 0, S.length - 1); render(); });
  render();
})();

/* ── Fig 18 · bike doctor (with synthesised noises) ── */
(() => {
  const box = $('#noise'); if (!box) return;
  const N = [
    ['Click every pedal stroke', 'click', 'Pedals, cleats or bottom bracket', 'Start simple: tighten and grease the pedal threads, check the cleat bolts. If it persists, the bottom bracket bearings may need a shop.'],
    ['Creak when you stand up', 'creak', 'Something under load: seatpost, stem, handlebar or bottom bracket', 'Creaks travel through the frame, so they\'re hard to find. Clean and re-grease the seatpost, check stem and bar bolts (with a torque wrench on carbon).'],
    ['Tick once per wheel turn', 'tick', 'Something touching the wheel', 'A spoke reflector, a thorn in the tyre, a brake pad brushing a wobbly rim or a bent disc rotor. Spin the wheel slowly and watch.'],
    ['Squeal when braking', 'squeal', 'Contaminated or glazed brake pads', 'Disc brakes squeal when oil gets on the rotor (chain lube, fingers). Clean the rotor with isopropyl alcohol; badly contaminated pads must be replaced.'],
    ['Grinding as you pedal', 'grind', 'Dirty drivetrain, or worn bearings', 'Clean and lube the chain first; grit is the usual culprit. If the grinding is in the wheel hub or bottom bracket, get them serviced.'],
    ['Rattle over bumps', 'rattle', 'Something loose', 'Bottle cage bolts, a light, a saddle bag, the cable inside the frame. Do the drop test from Fig. 16.'],
    ['Chain jumps or clatters in some gears', 'skip', 'Gears out of adjustment, or a worn chain and cassette', 'Usually a quarter-turn of the barrel adjuster fixes it. If it skips under hard pedalling, check chain wear: a worn chain skips on worn cogs.'],
    ['Squeaky chirping chain', 'chirp', 'Dry chain', 'The easiest fix in cycling: clean it, one drop of lube per roller, wipe off the excess.'],
  ];
  let ac = null;
  function play(kind) {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ac.currentTime + .02, out = ac.createGain(); out.gain.value = .35; out.connect(ac.destination);
    const noise = (t, d, f, q = 1, v = 1) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2); const s = ac.createBufferSource(); s.buffer = b; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const g = ac.createGain(); g.gain.value = v; s.connect(bp).connect(g).connect(out); s.start(t); };
    const tone = (t, d, f, type = 'sine', v = .3, f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
    if (kind === 'click') for (let i = 0; i < 5; i++) noise(t0 + i * .7, .03, 2500, 2, 2);
    if (kind === 'tick') for (let i = 0; i < 9; i++) noise(t0 + i * .33, .015, 5000, 3, 2);
    if (kind === 'creak') for (let i = 0; i < 3; i++) tone(t0 + i * 1.1, .45, 180, 'sawtooth', .12, 120);
    if (kind === 'squeal') { tone(t0, 1.6, 2350, 'sine', .18, 2500); tone(t0 + .1, 1.4, 4700, 'sine', .05); }
    if (kind === 'grind') noise(t0, 2.2, 900, .7, 1.4);
    if (kind === 'rattle') for (let i = 0; i < 14; i++) noise(t0 + i * .13 + Math.random() * .05, .04, 1500 + Math.random() * 1500, 1.5, 1.5);
    if (kind === 'skip') for (let i = 0; i < 4; i++) { noise(t0 + i * .55, .08, 1200, 1, 2.5); noise(t0 + i * .55 + .07, .05, 3000, 1, 1.5); }
    if (kind === 'chirp') for (let i = 0; i < 6; i++) tone(t0 + i * .35, .08, 3600, 'sine', .15, 4200);
  }
  let cur = 0;
  function render() { const n = N[cur]; box.innerHTML = `<p class="nq">What are you hearing?</p><div class="chips" role="radiogroup" aria-label="Symptom">${N.map((x, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === cur}" data-i="${i}">${x[0]}</button>`).join('')}</div><div class="dx"><button type="button" class="play" aria-label="Play an imitation of the noise">▶</button><h4>${n[2]}</h4><p>${n[0]}.</p><p class="fix">${n[3]}</p></div>`; }
  box.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { cur = +c.dataset.i; render(); return; } if (e.target.closest('.play')) play(N[cur][1]); });
  render();
})();

/* ── Fig 19 · chain wear ── */
(() => {
  const svg = $('#chain-svg'); if (!svg) return;
  const kr = $('#ch-kr'), care = $('#ch-care'), out = $('#ch-out');
  function draw() {
    const km = +kr.value, rate = care.checked ? .5 / 4500 : .5 / 1800, el = Math.min(1.2, km * rate); $('#ch-k').textContent = fmt(km);
    const L = 600, x0 = 50, ext = L * el / 100 * 10, pitch = (L + ext) / 12;
    let s = `<rect x="${x0 - 10}" y="104" width="${L + 60}" height="46" fill="#f3e3a2" stroke="#111" stroke-width="2"/>`;
    for (let i = 0; i <= 12; i++) { const x = x0 + i * L / 12; s += `<line x1="${x}" x2="${x}" y1="104" y2="${i % 6 ? 120 : 132}" stroke="#111" stroke-width="2"/>`; if (i % 3 === 0) s += `<text x="${x}" y="146" text-anchor="middle" font-size="11" font-family="Martian Mono">${i}"</text>`; }
    s += `<line x1="${x0 + L}" x2="${x0 + L}" y1="20" y2="104" stroke="#e3262f" stroke-width="2" stroke-dasharray="4 3"/><text x="${x0 + L - 6}" y="16" text-anchor="end" font-size="11" fill="#e3262f" font-family="Martian Mono">new chain ends here</text>`;
    for (let i = 0; i < 12; i++) { const x = x0 + i * pitch; const outer = i % 2 === 0; s += `<rect x="${x - 4}" y="${outer ? 50 : 54}" width="${pitch + 8}" height="${outer ? 34 : 26}" rx="${outer ? 17 : 13}" fill="${outer ? '#8b9198' : '#5d6269'}" stroke="#2b2e33" stroke-width="2"/>`; }
    for (let i = 0; i <= 12; i++) { const x = x0 + i * pitch; s += `<circle cx="${x}" cy="67" r="9" fill="#c8ccd2" stroke="#2b2e33" stroke-width="2"/>`; }
    s += `<text x="${x0}" y="34" font-size="11" fill="#8a867c" font-family="Martian Mono">stretch exaggerated 10× so you can see it</text>`;
    svg.innerHTML = s;
    const mm = 304.8 * el / 100, st = el < .5 ? ['Fine', 'good', 'Keep riding. Check again in a month.'] : el < .75 ? ['Replace chain', 'bad', 'Replace the chain now: ₹1,500–3,000. Your cassette is still fine.'] : ['Too late', 'bad', 'The worn chain has worn the cassette (and maybe chainrings): ₹8,000–15,000 for the lot.'];
    out.innerHTML = `<div class="ro"><b>${el.toFixed(2)}%</b><span>elongation</span></div><div class="ro"><b>+${mm.toFixed(1)} mm</b><span>over 12 inches</span></div><div class="ro ${st[1]}"><b>${st[0]}</b><span>verdict (replace at 0.5%)</span></div><div class="ro" style="grid-column:span 1"><b style="font-size:16px;line-height:1.3">${st[2]}</b><span>cost</span></div>`;
  }
  kr.addEventListener('input', draw); care.addEventListener('change', draw); draw();
})();

/* ── Fig 20 · phrasebook + quiz ── */
(() => {
  const box = $('#lingo'); if (!box) return;
  const W = [['Bonk', 'noun/verb', 'Running out of stored sugar mid-ride. Sudden weakness, shaky hands, foggy head. Cure: eat. Prevention: eat earlier.'], ['Chamois', 'say "shammy"', 'The pad in cycling shorts. Worn with nothing underneath. Yes, really.'], ['Peloton', 'French', 'The main pack in a race. From the French for a little ball, or a platoon.'], ['Domestique', 'French: servant', 'A team rider who works for the leader: fetching bottles, shielding him from wind, giving up his wheel.'], ['Bidon', 'French', 'Water bottle. Saying "bidon" instead of "bottle" is how you show you\'ve been riding a while.'], ['Musette', 'French', 'A cotton bag of food handed up to riders at a race feed zone. Now a fashionable souvenir.'], ['Wheel-sucker', 'insult', 'Someone who sits in your draft all ride and never takes a turn at the front.'], ['Half-wheeling', 'crime', 'Riding half a wheel ahead of your partner, nudging the pace up. Friendships have ended over it.'], ['KOM / QOM', 'King/Queen of the Mountain', 'Fastest time up a climb on Strava. In races, the best climber, who wears the polka-dot jersey.'], ['Lanterne rouge', 'French: red lantern', 'The last rider overall in the Tour de France, after the red lamp on the last carriage of a train. Oddly honourable.'], ['Broom wagon', 'voiture balai', 'The van that follows a race to sweep up riders who abandon. It used to carry an actual broom.'], ['Gruppetto', 'Italian: little group', 'Sprinters and big men who ride the mountains together, just fast enough to beat the time cut.'], ['Hors catégorie', 'French: beyond category', 'A climb so hard it doesn\'t fit the 1–4 scale. HC. Alpe d\'Huez, Mont Ventoux.'], ['Granny gear', 'affectionate', 'Your easiest gear. Using it on a steep climb is not weakness; it\'s intelligence.'], ['N+1', 'Velominati Rule #12', 'The correct number of bikes to own, where N is the number you currently own.'], ['MAMIL', 'middle-aged man in Lycra', 'Coined in 2010, in the OED by 2015. Possibly you, soon. Wear it with pride.'], ['Fred', 'gentle mockery', 'A rider with the most expensive kit and no idea how to ride in a group. Everyone is a Fred once.'], ['Echelon', 'tactic', 'A diagonal paceline that forms in a crosswind, each rider sheltering beside the next.'], ['Flamme rouge', 'French: red flame', 'The red flag over the road marking 1 km to go in a race stage.'], ['Café stop', 'ritual', 'The mid-ride refuel. In India: chai, poha, vada pav. Often the real purpose of the ride.']];
  box.innerHTML = W.map(w => `<button type="button" class="lw" aria-label="${w[0]}: tap to flip"><span class="lw-in"><span class="lw-f"><b>${w[0]}</b><small>${w[1]}</small></span><span class="lw-b">${w[2]}</span></span></button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.lw'); if (b) b.classList.toggle('flip'); });
  const qb = $('#lquiz'); let qs = [], qi = 0, score = 0;
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  function start() { qs = shuffle(W).slice(0, 6); qi = 0; score = 0; ask(); }
  function ask() {
    if (qi >= qs.length) { const v = score === 6 ? 'Domestique material. Welcome to the club.' : score >= 4 ? 'Solid. You\'ll survive the café stop.' : 'Fred status. Flip some more cards and try again.'; qb.innerHTML = `<p class="score">${score}/6</p><p>${v}</p><button type="button" class="btn" id="lq-again">Try again</button>`; $('#lq-again').addEventListener('click', start); return; }
    const w = qs[qi], opts = shuffle([w, ...shuffle(W.filter(x => x !== w)).slice(0, 3)]);
    qb.innerHTML = `<p class="qn">Café-stop quiz · ${qi + 1} of 6</p><p class="q">"${w[2].split('.')[0]}." What's the word?</p><div class="opts">${opts.map(o => `<button type="button" class="opt" data-w="${o[0]}">${o[0]}</button>`).join('')}</div>`;
    $$('.opt', qb).forEach(b => b.addEventListener('click', () => { const ok = b.dataset.w === w[0]; if (ok) score++; $$('.opt', qb).forEach(x => { x.disabled = true; if (x.dataset.w === w[0]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); setTimeout(() => { qi++; ask(); }, 900); }));
  }
  start();
})();

/* ── Fig 21 · the hour ── */
(() => {
  const box = $('#hour'); if (!box) return;
  const yr = $('#hr-yr');
  const L = [['Karl Drais', '1817, running machine (est.)', 13], ['Henri Desgrange', '1893, first official record', 35.325], ['Eddy Merckx', '1972, Mexico City', 49.431], ['Vittoria Bussi', '2023, women\'s record', 50.267], ['Filippo Ganna', '2022, men\'s record', 56.792]];
  function draw() {
    const y = +yr.value; $('#hr-y').textContent = y;
    const all = [...L, ['You', 'your best hour', y, 1]].sort((a, b) => a[2] - b[2]);
    box.innerHTML = all.map(r => `<div class="hb ${r[3] ? 'you' : ''}"><span class="nm">${r[0]}<small>${r[1]}</small></span><span class="tr"><span class="fl" style="width:${(r[2] / 60 * 100).toFixed(1)}%"></span></span><span class="vl">${r[2].toFixed(r[2] % 1 ? (r[3] ? 1 : 3) : 0)} km</span></div>`).join('') +
      `<p class="hour-note">${y < 13 ? 'Karl Drais, on a wooden running machine with no pedals, would beat you. Time to ride.' : y < 25 ? 'A very respectable hour for a new rider on Indian roads. Most club riders sit between 25 and 32.' : y < 35.3 ? `You'd have beaten Drais by ${(y - 13).toFixed(0)} km. Desgrange's 1893 record is next.` : y < 49.4 ? `You'd have held the world hour record in the 1890s. Seriously fast.` : 'Either you\'re a professional, or you\'re lying. Merckx called his 49.431 the hardest ride of his life.'}</p>`;
  }
  yr.addEventListener('input', draw); draw();
})();

/* ── Fig 22 · training plan ── */
(() => {
  const box = $('#plan'); if (!box) return;
  const P = [['30 min easy', '30 min easy', '15 km'], ['40 min easy', '40 min easy', '20 km'], ['45 min, 3 × 3 min brisk', '45 min easy', '25 km'], ['45 min easy', '45 min, include a hill', '30 km: try a group ride'], ['60 min easy', '45 min hill repeats', '40 km'], ['30 min easy (rest week)', '45 min easy', '30 km'], ['60 min, 4 × 4 min brisk', '60 min hills', '50 km'], ['60 min steady', '60 min easy', '65 km, practise eating'], ['75 min easy', '45 min easy', '80 km'], ['45 min easy', '30 min spin, legs fresh', '100 km. Your century!']];
  const KEY = 'lrn-bike-plan'; let st = store.get(KEY, {});
  function render() {
    const total = P.length * 3, n = Object.values(st).filter(Boolean).length;
    box.innerHTML = `<div class="plan-top"><b>${n}/${total}</b><div class="plan-bar"><i style="width:${n / total * 100}%"></i></div><button type="button" class="btn ghost" id="pl-reset">Reset</button></div><div class="plan-grid">${P.map((w, i) => { const full = w.every((_, j) => st[i + '-' + j]); return `<div class="wk ${full ? 'full' : ''}"><h5>Week ${i + 1}<small>${['', '', '', '', '', '', '', '', '', ''][i]}${i === 5 ? 'recover' : i === 9 ? 'race week' : ''}</small></h5>${w.map((r, j) => `<label><input type="checkbox" data-k="${i}-${j}" ${st[i + '-' + j] ? 'checked' : ''}><span>${j === 2 ? '<b>Long:</b> ' : ''}${r}</span></label>`).join('')}</div>`; }).join('')}</div>`;
    $('#pl-reset').addEventListener('click', () => { if (confirm('Clear your ticks?')) { st = {}; store.set(KEY, st); render(); } });
  }
  box.addEventListener('change', e => { const c = e.target.closest('input[data-k]'); if (!c) return; st[c.dataset.k] = c.checked; store.set(KEY, st); const wk = +c.dataset.k.split('-')[0]; render();
    if (c.checked && P[wk].every((_, j) => st[wk + '-' + j])) toast(wk === 9 ? 'Century done. You\'re a cyclist now.' : `Week ${wk + 1} done. Allez!`); });
  render();
})();

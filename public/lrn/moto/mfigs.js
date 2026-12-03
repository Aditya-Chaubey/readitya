/* lrn · No.32 · Moto Lore — figures */
'use strict';
/* shared bike data: price = approx Delhi ex-showroom, ₹ lakh, late 2025 (after GST 2.0) */
const TRIBE = { com: 'Commuter', ret: 'Retro & classic', nak: 'Roadster / naked', cru: 'Cruiser', adv: 'Adventure', spo: 'Sport', tou: 'Touring' };
const TCOL = { com: '#6d665a', ret: '#8c1c13', nak: '#1f7a7f', cru: '#17181b', adv: '#d4a24c', spo: '#d0391f', tou: '#4b6cb7' };
const BK = [
  ['splendor', 'Hero Splendor+', 'com', .74, '₹0.74 L', 97, 8, 8.05, 112, 785, 65, 'IN', 'The commuter that moves India. Unkillable, frugal, simple.'],
  ['shine', 'Honda Shine 125', 'com', .8, '₹0.8 L', 124, 10.7, 11, 113, 791, 55, 'IN', 'Calm, refined 125 for daily runs with a little highway in them.'],
  ['raider', 'TVS Raider 125', 'com', .85, '₹0.85 L', 125, 11.4, 11.2, 123, 780, 52, 'IN', 'The young, sharp-looking 125 with a lively engine.'],
  ['pulsar', 'Bajaj Pulsar 150', 'nak', 1.0, '₹1.0 L', 149, 14, 13.25, 150, 785, 45, 'IN', 'The 2001 bike that made performance affordable. Still a solid first fun bike.'],
  ['apache', 'TVS Apache RTR 160 4V', 'nak', 1.15, '~₹1.1–1.2 L', 160, 17.5, 14.7, 145, 790, 42, 'IN', 'Sharp handling and a racing-bred engine for about a lakh.'],
  ['ronin', 'TVS Ronin', 'ret', 1.42, '₹1.25–1.59 L', 226, 20.4, 19.93, 159, 795, 40, 'IN', 'Light, low, friendly, well-equipped. Happiest below 100 km/h.'],
  ['xsr', 'Yamaha XSR155', 'ret', 1.5, '₹1.50 L', 155, 18.4, 14.2, 137, 810, 42, 'IN', 'R15 engine with VVA in a 1970s look. Loves revs, light as a feather.'],
  ['r15', 'Yamaha R15', 'spo', 1.7, '~₹1.7 L', 155, 18.4, 14.2, 141, 815, 40, 'IN', 'The faired sporty twin of the XSR. Every 19-year-old\'s poster.'],
  ['hunter', 'Royal Enfield Hunter 350', 'ret', 1.52, '₹1.38–1.67 L', 349, 20.5, 27, 181, 790, 36, 'IN', 'The lightest RE 350, alloy wheels, best in the city.'],
  ['bullet', 'Royal Enfield Bullet 350', 'ret', 1.8, '₹1.62–2.0 L', 349, 20.5, 27, 195, 805, 35, 'IN', 'The oldest name in motorcycling, hand-painted pinstripes.'],
  ['classic', 'Royal Enfield Classic 350', 'ret', 1.98, '₹1.81–2.15 L', 349, 20.5, 27, 195, 805, 35, 'IN', 'The bike that saved Royal Enfield. Thump, presence, feeling.'],
  ['meteor', 'Royal Enfield Meteor 350', 'cru', 2.0, '~₹1.9–2.1 L', 349, 20.5, 27, 191, 765, 35, 'IN', 'The J-series engine in a feet-forward cruiser for long highway days.'],
  ['cb350', 'Honda CB350 H\'ness', 'ret', 1.9, '~₹1.9 L', 348, 21, 30, 181, 800, 38, 'IN', 'Honda\'s smoother, silkier answer to the Classic.'],
  ['jawa', 'Jawa 42', 'ret', 1.6, '~₹1.6 L', 294, 27, 26.8, 182, 790, 32, 'IN', 'The Mysore name revived, punchy liquid-cooled 294cc engine.'],
  ['t4', 'Triumph Speed T4', 'ret', 1.93, '~₹1.9 L', 398, 31, 36, 180, 806, 32, 'IN', 'A 400cc Triumph tuned for easy torque, for RE money.'],
  ['speed400', 'Triumph Speed 400', 'nak', 2.34, '~₹2.3–2.5 L', 398, 40, 37.5, 176, 790, 30, 'IN', 'Reset expectations in 2023: quality, 40 PS, British badge.'],
  ['x440', 'Harley-Davidson X440', 'ret', 2.6, '₹2.4–2.8 L', 440, 27, 38, 191, 805, 32, 'IN', 'Harley\'s first India-made bike. Torquey, calm, chunky.'],
  ['guerrilla', 'Royal Enfield Guerrilla 450', 'nak', 2.65, '~₹2.6 L', 452, 40, 40, 185, 780, 30, 'IN', 'Sherpa 450 engine in a lighter, sharper city roadster.'],
  ['himalayan', 'Royal Enfield Himalayan 450', 'adv', 3.12, '₹3.05–3.19 L', 452, 40, 40, 196, 825, 30, 'IN', '21-inch front, 230 mm clearance, the Ladakh bike.'],
  ['duke', 'KTM 390 Duke', 'nak', 2.97, '~₹3.0 L', 399, 46, 39, 168, 800, 28, 'IN', 'The hooligan. Quick, light, electronics galore. A lot for a first bike.'],
  ['interceptor', 'Royal Enfield Interceptor 650', 'ret', 3.45, '~₹3.3–3.6 L', 648, 47, 52, 218, 804, 25, 'IN', 'A smooth 270° parallel twin, the cheapest proper twin anywhere.'],
  ['gt650', 'Royal Enfield Continental GT 650', 'ret', 3.65, '~₹3.5–3.8 L', 648, 47, 52, 214, 793, 25, 'IN', 'The café-racer brother of the Interceptor, low bars.'],
  ['bonnie', 'Triumph Bonneville T120', 'ret', 12.5, '~₹12 L+', 1200, 80, 105, 236, 790, 20, 'W', 'The British classic everything else imitates.'],
  ['monster', 'Ducati Monster', 'nak', 13.5, '~₹13 L+', 937, 111, 93, 188, 820, 18, 'W', 'The 1993 naked icon, still all attitude.'],
  ['busa', 'Suzuki Hayabusa', 'spo', 17, '~₹17 L', 1340, 190, 150, 266, 800, 15, 'W', 'The falcon. About 300 km/h, a cult in India.'],
  ['zx10r', 'Kawasaki Ninja ZX-10R', 'spo', 19, '~₹19 L', 998, 203, 114.9, 207, 835, 15, 'W', 'A race bike with number plates.'],
  ['gs', 'BMW R 1300 GS', 'adv', 22, '₹20 L+', 1300, 145, 149, 237, 850, 18, 'W', 'The king of adventure bikes, flat-twin boxer.'],
  ['fatboy', 'Harley-Davidson Fat Boy', 'cru', 26, '₹25 L+', 1868, 94, 155, 317, 675, 17, 'W', '1,868cc of V-twin torque. Terminator 2.'],
  ['panigale', 'Ducati Panigale V4', 'spo', 31, '₹30 L+', 1103, 216, 120.9, 198, 850, 13, 'W', 'Italian superbike, over 200 PS.'],
  ['goldwing', 'Honda Gold Wing', 'tou', 40, '~₹40 L', 1833, 126, 170, 390, 745, 16, 'W', 'Flat-six sofa with airbags and a reverse gear.'],
].map(a => ({ id: a[0], name: a[1], tribe: a[2], price: a[3], ptxt: a[4], cc: a[5], ps: a[6], nm: a[7], kg: a[8], seat: a[9], kmpl: a[10], world: a[11] === 'W', note: a[12] }));
const bk = id => BK.find(b => b.id === id);

/* ── Fig 1 · history rail ── */
(() => {
  const box = $('#rail'); if (!box) return;
  const R = [
    ['1885', 'Daimler Reitwagen', 'Cannstatt, Germany', 'reitwagen', 'The test bench', 'Built to test an engine, not to sell. Wooden frame, iron tyres, outrigger wheels, about 11 km/h.'],
    ['1894', 'Hildebrand & Wolfmüller', 'Munich, Germany', 'hildebrand', 'The first "Motorrad"', 'The first motorcycle sold to the public, and the origin of the German word. 1,489cc, no clutch, no gearbox.'],
    ['1924', 'Brough Superior SS100', 'Nottingham, England', 'brough', 'Rolls-Royce of bikes', 'Each one guaranteed to have done 100 mph. T. E. Lawrence owned a string of them, and his crash led to helmet research.'],
    ['1932', 'Royal Enfield Bullet', 'Redditch → Madras', 'bulletold', 'The longest run', 'Launched in England, chosen by the Indian Army in 1952, built in Madras from 1955, and still on sale.'],
    ['1958', 'Honda Super Cub', 'Japan', 'supercub', '100 million and counting', 'Step-through, automatic clutch, one-handed. The most-produced motor vehicle ever made.'],
    ['1962', 'Escorts Rajdoot', 'Faridabad, India', 'rajdoot', 'India\'s workhorse', 'A Polish design built in India. The bike of milkmen and farmers for three decades.'],
    ['1969', 'Honda CB750 Four', 'Japan', 'cb750', 'The first superbike', 'Four cylinders, electric start, a front disc brake and 200 km/h. It ended Britain\'s reign.'],
    ['1985', 'Yamaha RX100', 'Faridabad, India', 'rx100', 'The legend', 'A 98cc two-stroke that embarrassed bigger bikes. Discontinued 1996, still the most wanted used bike in India.'],
    ['1993', 'Ducati Monster', 'Bologna, Italy', 'monster', 'The first naked', 'No fairing, engine on show, red tank. It created a whole tribe.'],
    ['1994', 'Hero Honda Splendor', 'Gurgaon, India', 'splendor', 'World\'s best-seller', '97cc, 80 km/l, never breaks. It became the best-selling motorcycle in the world.'],
    ['1999', 'Suzuki Hayabusa', 'Japan', 'busa', 'The falcon', 'About 300 km/h. So fast the makers agreed to cap their bikes at 299 km/h.'],
    ['2018', 'RE Interceptor 650', 'Chennai, India', 'interceptor', 'The world takes notice', 'A smooth parallel twin for about ₹2.5 lakh at launch. Royal Enfield goes global.'],
  ];
  box.innerHTML = R.map(r => `<button type="button" class="rc" aria-label="${r[0]} ${r[1]}: tap to flip"><span class="rc-in"><span class="rc-f"><img src="img/${r[3]}.jpg" alt="" loading="lazy"><span class="yr">${r[0]}</span><span class="nm">${r[1]}</span><span class="wh">${r[2]}</span></span><span class="rc-b"><b>${r[4]}</b>${r[5]}</span></span></button>`).join('');
  box.addEventListener('click', e => { const c = e.target.closest('.rc'); if (c) c.classList.toggle('flip'); });
  const rng = $('#rail-r'); const sync = () => { const m = box.scrollWidth - box.clientWidth; rng.value = m ? box.scrollLeft / m * 100 : 0; };
  box.addEventListener('scroll', sync, { passive: true });
  rng.addEventListener('input', () => { box.scrollLeft = (box.scrollWidth - box.clientWidth) * rng.value / 100; });
  $('#rail-l').addEventListener('click', () => box.scrollBy({ left: -250, behavior: 'smooth' }));
  $('#rail-rt').addEventListener('click', () => box.scrollBy({ left: 250, behavior: 'smooth' }));
})();

/* ── Fig 2 · four-stroke ── */
(() => {
  const svg = $('#stroke-svg'); if (!svg) return;
  const r = $('#st-r'), two = $('#st-two'); let ang = 0, play = null;
  const T4 = [['Suck', 'Intake: the piston falls and the inlet valve is open, so it sucks in a mist of air and petrol.'], ['Squeeze', 'Compression: both valves shut, the piston rises and squeezes the mixture into a tiny space.'], ['Bang', 'Power: the spark plug fires, the mixture burns, and the pressure slams the piston down. The only stroke that does work.'], ['Blow', 'Exhaust: the exhaust valve opens and the rising piston pushes the burnt gas out of the pipe.']];
  const T2 = [['Bang + blow', 'Two-stroke, downstroke: the spark has fired and the piston is driven down. Near the bottom it uncovers the exhaust port and then the transfer port; fresh mixture rushes in and pushes the burnt gas out (some fresh fuel escapes too).'], ['Suck + squeeze', 'Two-stroke, upstroke: the piston rises, covers the ports and squeezes the new charge, while sucking fresh mixture into the crankcase below. Then bang, every single turn.']];
  function draw() {
    const isTwo = two.checked, a = ang % (isTwo ? 360 : 720), th = a * Math.PI / 180, cr = 48, L = 150, ccx = 210, ccy = 420;
    const yOff = cr * Math.cos(th) + Math.sqrt(L * L - (cr * Math.sin(th)) ** 2), py = ccy - yOff, pinX = ccx + cr * Math.sin(th), pinY = ccy - cr * Math.cos(th);
    const top = 120, pTop = py - 70; let ph, gas = '#7ab8d9', gasO = .35, spark = false, iv = 0, xv = 0;
    if (!isTwo) { ph = Math.floor(a / 180); const f = (a % 180) / 180;
      if (ph === 0) { iv = Math.sin(f * Math.PI); gas = '#7ab8d9'; gasO = .3; } else if (ph === 1) { gas = '#5f9fc8'; gasO = .35 + f * .35; } else if (ph === 2) { gas = f < .5 ? '#ff8a2b' : '#c96a3a'; gasO = .85 - f * .5; spark = f < .1; } else { xv = Math.sin(f * Math.PI); gas = '#7d7f84'; gasO = .55 - f * .35; }
    } else { ph = a < 180 ? 0 : 1; const f = (a % 180) / 180; gas = ph === 0 ? (f < .55 ? '#ff8a2b' : '#7ab8d9') : '#5f9fc8'; gasO = ph === 0 ? .7 - f * .3 : .35 + f * .4; spark = ph === 0 && f < .08; }
    const T = isTwo ? T2 : T4; $('#st-name').textContent = T[ph][0]; $('#st-txt').textContent = T[ph][1]; $('#st-a').textContent = Math.round(a);
    $$('.stroke-bar span').forEach((s, i) => { s.style.display = isTwo ? (i < 2 ? '' : 'none') : ''; s.textContent = isTwo ? ['Down: bang + blow', 'Up: suck + squeeze'][i] || '' : ['Suck', 'Squeeze', 'Bang', 'Blow'][i]; });
    $('.stroke-bar').style.gridTemplateColumns = isTwo ? '1fr 1fr' : 'repeat(4,1fr)'; $('#st-mark').style.left = (a / (isTwo ? 360 : 720) * 100) + '%';
    const valve = (x, open, c) => `<g transform="translate(0 ${open * 22})"><path d="M${x} ${top - 70}V${top - 6}" stroke="#9aa0a8" stroke-width="7"/><path d="M${x - 22} ${top - 4}h44l-8 -8h-28z" fill="${c}"/></g>`;
    svg.innerHTML = `<rect x="0" y="0" width="420" height="520" fill="none"/>
      ${isTwo ? '' : `<path d="M60 ${top - 46}H150" stroke="#5f9fc8" stroke-width="26" opacity=".5"/><path d="M270 ${top - 46}H370" stroke="#7d7f84" stroke-width="26" opacity=".5"/><text x="64" y="${top - 64}" fill="#8fb9d6" font-family="Chivo Mono" font-size="12">AIR + FUEL IN</text><text x="282" y="${top - 64}" fill="#a3a6ab" font-family="Chivo Mono" font-size="12">EXHAUST</text>`}
      <rect x="120" y="${top - 40}" width="180" height="40" fill="#4a4f57"/>
      <rect x="${140}" y="${top}" width="140" height="${py - top}" fill="${gas}" opacity="${gasO}"/>
      <path d="M134 ${top}V340M286 ${top}V340" stroke="#c9ced6" stroke-width="12"/>
      ${isTwo ? `<rect x="280" y="250" width="40" height="34" fill="#7d7f84" opacity=".6"/><rect x="100" y="270" width="40" height="30" fill="#7ab8d9" opacity=".6"/><text x="300" y="242" fill="#a3a6ab" font-family="Chivo Mono" font-size="11" text-anchor="middle">EXH</text><text x="120" y="262" fill="#8fb9d6" font-family="Chivo Mono" font-size="11" text-anchor="middle">TRANSFER</text>` : valve(175, iv, '#5f9fc8') + valve(245, xv, '#9aa0a8')}
      <rect x="203" y="${top - 64}" width="14" height="40" fill="#e9e3d4"/><path d="M210 ${top - 24}v18" stroke="#ccc" stroke-width="4"/>
      ${spark ? `<circle cx="210" cy="${top + 4}" r="26" fill="#fff3a0" opacity=".9"/><path d="M200 ${top}l10 10l-6 4l14 14" stroke="#fff" stroke-width="3" fill="none"/>` : ''}
      <rect x="142" y="${pTop}" width="136" height="70" rx="6" fill="#b9bec5" stroke="#4a4f57" stroke-width="4"/><path d="M142 ${pTop + 14}h136M142 ${pTop + 26}h136" stroke="#6c727a" stroke-width="3"/>
      <line x1="210" y1="${py - 30}" x2="${pinX}" y2="${pinY}" stroke="#8a9097" stroke-width="20" stroke-linecap="round"/>
      <circle cx="${ccx}" cy="${ccy}" r="76" fill="none" stroke="#3a3e46" stroke-width="16"/><circle cx="${ccx}" cy="${ccy}" r="${cr + 16}" fill="#2a2d33"/><line x1="${ccx}" y1="${ccy}" x2="${pinX}" y2="${pinY}" stroke="#d4a24c" stroke-width="22" stroke-linecap="round"/><circle cx="${pinX}" cy="${pinY}" r="10" fill="#141414"/><circle cx="${ccx}" cy="${ccy}" r="10" fill="#c9ced6"/>
      <text x="210" y="510" text-anchor="middle" fill="#8a8f97" font-family="Chivo Mono" font-size="12">CRANKSHAFT</text>`;
  }
  r.addEventListener('input', () => { ang = +r.value; draw(); });
  two.addEventListener('change', () => { r.max = two.checked ? 359 : 719; ang = 0; r.value = 0; draw(); });
  $('#st-play').addEventListener('click', e => { if (play) { cancelAnimationFrame(play); play = null; e.target.textContent = 'Play'; return; } e.target.textContent = 'Pause'; let last = 0;
    const step = t => { if (last) ang = (ang + (t - last) * .09) % (two.checked ? 360 : 720); last = t; r.value = Math.floor(ang); draw(); play = requestAnimationFrame(step); }; play = requestAnimationFrame(step); });
  vis($('#fig-stroke'), v => { if (!v && play) { cancelAnimationFrame(play); play = null; $('#st-play').textContent = 'Play'; } });
  draw();
})();

/* ── Fig 3 · displacement ── */
(() => {
  const svg = $('#cc-svg'); if (!svg) return;
  const PRE = [['Classic 350', 72, 85.8, 1], ['XSR155 / R15', 58, 58.7, 1], ['Himalayan 450', 84, 81.5, 1], ['KTM 390', 89, 60, 1], ['Interceptor 650', 78, 67.8, 2], ['Hayabusa', 81, 65, 4]];
  const br = $('#cc-br'), sr = $('#cc-sr'), nr = $('#cc-nr');
  chips($('#cc-pre'), PRE.map(p => p[0]), 0, i => { br.value = PRE[i][1]; sr.value = PRE[i][2]; nr.value = PRE[i][3]; draw(); });
  function draw() {
    const b = +br.value, s = +sr.value, n = +nr.value, per = Math.PI / 4 * b * b * s / 1000, cc = per * n, ratio = s / b;
    $('#cc-b').textContent = b; $('#cc-s').textContent = s.toFixed(1); $('#cc-n').textContent = n;
    const gap = 16, k = Math.min(2.4, (400 - gap * (n - 1)) / (n * b), 200 / s), w = b * k, h = s * k, tot = n * w + (n - 1) * gap, x0 = (520 - tot) / 2; let o = '';
    for (let i = 0; i < n; i++) { const x = x0 + i * (w + gap), y = 40;
      o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7ab8d9" opacity=".45"/><path d="M${x} ${y - 10}V${y + h + 50}M${x + w} ${y - 10}V${y + h + 50}" stroke="#17181b" stroke-width="5"/><rect x="${x + 3}" y="${y + h}" width="${w - 6}" height="34" rx="4" fill="#b9bec5" stroke="#17181b" stroke-width="3"/>`; }
    o += `<path d="M${x0} 26h${b * k}" stroke="#8c1c13" stroke-width="2"/><text x="${x0 + b * k / 2}" y="20" text-anchor="middle" font-family="Chivo Mono" font-size="12" fill="#8c1c13">bore ${b} mm</text>`;
    o += `<path d="M${x0 - 12} 40v${h}" stroke="#8c1c13" stroke-width="2"/><text x="${x0 - 18}" y="${40 + h / 2}" text-anchor="end" font-family="Chivo Mono" font-size="12" fill="#8c1c13">stroke</text><text x="${x0 - 18}" y="${56 + h / 2}" text-anchor="end" font-family="Chivo Mono" font-size="12" fill="#8c1c13">${s.toFixed(1)}</text>`;
    svg.innerHTML = o;
    const kind = ratio > 1.1 ? 'Long-stroke: pulls low down, thumps' : ratio < .9 ? 'Short-stroke: loves to rev' : 'Square: a bit of both';
    $('#cc-out').innerHTML = `<div class="ro hl"><b>${fmt(Math.round(cc))} cc</b><span>total displacement</span></div><div class="ro"><b>${(cc / 330).toFixed(1)}</b><span>cans of Coke (330 ml) per suck</span></div><div class="ro"><b>${ratio.toFixed(2)}</b><span>stroke ÷ bore · ${kind}</span></div><div class="ro ${cc > 350.5 ? 'bad' : 'good'}"><b>${cc > 350.5 ? '40%' : '18%'}</b><span>GST in India (350cc line)</span></div>`;
  }
  [br, sr, nr].forEach(x => x.addEventListener('input', draw)); draw();
})();

/* ── Fig 4 · sound lab ── */
(() => {
  const svg = $('#snd-svg'); if (!svg) return;
  const E = [
    ['Single · RE 350', [0], 58, 'One bang every two turns of the crank, then silence: the thump. At idle you can count them. Royal Enfield 350s, the Himalayan, the KTM 390, nearly every Indian commuter.'],
    ['Twin 360° · old Bonneville', [0, 360], 62, 'Two cylinders that rise together and fire alternately, evenly spaced: it sounds like a single running twice as fast. The classic British twin sound.'],
    ['Twin 270° · Interceptor 650', [0, 270], 62, 'Uneven gaps (270°, then 450°). Bang-bang... pause... bang-bang. It gives a parallel twin the lumpy rhythm and feel of a V-twin. The Interceptor 650, Triumph\'s modern twins, many new middleweights.'],
    ['Twin 180° · sporty twins', [0, 180], 64, 'Two bangs close together, then a long gap: a buzzy, rorty sound. Many Japanese parallel twins use it because it revs freely.'],
    ['V-twin 45° · Harley', [0, 405], 52, 'Very uneven: 405°, then 315°. That\'s the famous "potato-potato" idle. Harley-Davidson has even tried to trademark the sound.'],
    ['Inline-four · superbike', [0, 180, 360, 540], 70, 'A bang every half turn, perfectly even. At low revs it hums; at 12,000 rpm it blends into a scream. Superbikes, the Hayabusa, the CB750.'],
  ];
  let cur = 0, eng = null; const r = $('#snd-r');
  chips($('#snd-pick'), E.map(e => e[0]), 0, i => { cur = i; if (eng) { eng.offs = E[i][1]; eng.f0 = E[i][2]; } draw(); });
  function draw() { const e = E[cur], rpm = +r.value; let o = '';
    for (let d = 0; d <= 720; d += 90) o += `<line x1="${d}" y1="0" x2="${d}" y2="150" stroke="#2a2d33" stroke-width="1"/><text x="${Math.min(d + 3, 690)}" y="146" fill="#5d636b" font-family="Chivo Mono" font-size="10">${d}°</text>`;
    let pth = 'M0 80'; for (let x = 0; x <= 720; x += 3) { let v = 0; e[1].forEach(off => { let dd = ((x - off) % 720 + 720) % 720; v += Math.exp(-dd / 40) * Math.sin(dd / 9); }); pth += ` L${x} ${80 - v * 45}`; }
    o += `<path d="${pth}" stroke="#d4a24c" stroke-width="2" fill="none" opacity=".8"/>`;
    e[1].forEach((off, i) => { o += `<rect x="${off - 3}" y="12" width="6" height="40" rx="3" fill="#ff4b2b"/><text x="${off + 8}" y="28" fill="#ffb000" font-family="Chivo Mono" font-size="12">BANG ${i + 1}</text>`; });
    svg.innerHTML = o; $('#snd-rpm').textContent = fmt(rpm); $('#snd-txt').textContent = e[3];
    const bps = rpm / 120 * e[1].length;
    $('#snd-out').innerHTML = `<div class="ro hl"><b>${bps.toFixed(0)}</b><span>bangs per second</span></div><div class="ro"><b>${e[1].length}</b><span>bangs per 2 crank turns</span></div><div class="ro"><b>${bps > 20 ? 'a hum or howl' : 'separate thumps'}</b><span>what your ear hears</span></div>`;
    if (eng) eng.rpm = rpm; }
  r.addEventListener('input', draw);
  $('#snd-play').addEventListener('click', e => { if (eng) { eng.stop(); eng = null; e.target.textContent = 'Play'; return; } eng = new Audio.Engine(E[cur][1], E[cur][2]); eng.rpm = +r.value; eng.start(); e.target.textContent = 'Stop'; });
  vis($('#fig-sound'), v => { if (!v && eng) { eng.stop(); eng = null; $('#snd-play').textContent = 'Play'; } });
  draw();
})();

/* ── Fig 5 · torque & power curves ── */
(() => {
  const cv = $('#cv-c'); if (!cv) return;
  const B = [['Classic 350', 20.5, 6100, 27, 4000, 6500, '#8c1c13'], ['TVS Ronin', 20.4, 7750, 19.93, 3750, 9000, '#1f7a7f'], ['XSR155', 18.4, 10000, 14.2, 7500, 11000, '#4b6cb7'], ['Himalayan 450', 40, 8000, 40, 5500, 9000, '#d4a24c'], ['Interceptor 650', 47, 7250, 52, 5150, 7500, '#17181b'], ['KTM 390 Duke', 46, 8500, 39, 6500, 10500, '#ff7a1a'], ['Hayabusa', 190, 9700, 150, 7000, 11000, '#7a3fbf']];
  let sel = [0, 2]; const r = $('#cv-r');
  const model = b => { const [, Pp, rP, Tp, rT, red] = b, D = red - rT, xP = (rP - rT) / D, k = 1 / (xP * xP + 2 * xP * rP / D);
    const T = rpm => rpm <= rT ? Tp * (.6 + .4 * Math.sin(Math.PI / 2 * clamp((rpm - 1000) / (rT - 1000), 0, 1))) : Tp * Math.max(.2, 1 - k * ((rpm - rT) / D) ** 2);
    const c = Pp / (T(rP) * rP); return { T, P: rpm => T(rpm) * rpm * c, red }; };
  chips($('#cv-pick'), B.map(b => b[0]), sel, s => { sel = s.slice(-2); $$('#cv-pick .chip').forEach((x, i) => x.setAttribute('aria-pressed', sel.includes(i))); C.draw(); }, true);
  const C = mk(cv, 340, 280);
  C.draw = () => { const { ctx, W, H } = C, m = { l: 46, r: 46, t: 16, b: 34 }, pw = W - m.l - m.r, ph = H - m.t - m.b; ctx.clearRect(0, 0, W, H);
    if (!sel.length) { ctx.fillStyle = '#6d665a'; ctx.font = '600 14px Chivo'; ctx.fillText('Pick a bike above.', m.l, m.t + 30); return; }
    const maxR = Math.max(...sel.map(i => B[i][5])) + 500, maxT = Math.max(...sel.map(i => B[i][3])) * 1.15, maxP = Math.max(...sel.map(i => B[i][1])) * 1.15;
    const X = v => m.l + v / maxR * pw, YT = v => m.t + ph - v / maxT * ph, YP = v => m.t + ph - v / maxP * ph;
    ctx.strokeStyle = '#e1d8c4'; ctx.lineWidth = 1; ctx.font = '600 10.5px "Chivo Mono"'; ctx.fillStyle = '#6d665a';
    for (let v = 0; v <= maxR; v += 2000) { ctx.beginPath(); ctx.moveTo(X(v), m.t); ctx.lineTo(X(v), m.t + ph); ctx.stroke(); ctx.textAlign = 'center'; ctx.fillText(v / 1000 + 'k', X(v), H - 16); }
    ctx.fillText('rpm', m.l + pw / 2, H - 3);
    for (let i = 0; i <= 4; i++) { const y = m.t + ph * i / 4; ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(Math.round(maxT * (1 - i / 4)), m.l - 6, y + 4); ctx.textAlign = 'left'; ctx.fillText(Math.round(maxP * (1 - i / 4)), m.l + pw + 6, y + 4); }
    ctx.save(); ctx.translate(12, m.t + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('torque, Nm (dashed)', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(W - 8, m.t + ph / 2); ctx.rotate(Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('power, PS (solid)', 0, 0); ctx.restore();
    sel.forEach(i => { const b = B[i], md = model(b); ctx.strokeStyle = b[6]; ctx.lineWidth = 3;
      ctx.setLineDash([]); ctx.beginPath(); for (let v = 1000; v <= b[5]; v += 50) { v === 1000 ? ctx.moveTo(X(v), YP(md.P(v))) : ctx.lineTo(X(v), YP(md.P(v))); } ctx.stroke();
      ctx.setLineDash([7, 5]); ctx.beginPath(); for (let v = 1000; v <= b[5]; v += 50) { v === 1000 ? ctx.moveTo(X(v), YT(md.T(v))) : ctx.lineTo(X(v), YT(md.T(v))); } ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ff4b2b'; ctx.globalAlpha = .12; ctx.fillRect(X(b[5]), m.t, 6, ph); ctx.globalAlpha = 1;
      ctx.fillStyle = b[6]; ctx.font = '700 12px Chivo'; ctx.textAlign = 'right'; ctx.fillText(b[0], X(b[5]) - 4, YP(md.P(b[5])) - 8); });
    const rv = +r.value; ctx.strokeStyle = '#17181b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(rv), m.t); ctx.lineTo(X(rv), m.t + ph); ctx.stroke();
    $('#cv-rpm').textContent = fmt(rv);
    $('#cv-out').innerHTML = sel.map(i => { const b = B[i], md = model(b), over = rv > b[5]; return `<div class="ro ${over ? 'bad' : ''}"><b>${over ? 'past redline' : md.T(rv).toFixed(1) + ' Nm'}</b><span>${b[0]} · ${over ? 'limiter cuts in at ' + fmt(b[5]) : md.P(rv).toFixed(1) + ' PS at this rpm'}</span></div>`; }).join('');
  };
  r.addEventListener('input', () => C.draw());
})();

/* ── Fig 6 · gearbox ── */
(() => {
  const svg = $('#gx-svg'); if (!svg) return;
  const R = [17.5, 11.2, 8.4, 7.0, 6.2], k = 2.07 * .06; let g = 1; const r = $('#gx-r');
  const kmh = (rpm, gi) => rpm * k / R[gi - 1];
  function draw() { const rpm = +r.value; $('#gx-rpm').textContent = fmt(rpm);
    // lever pattern: 1 at bottom, N, 2..5 above
    const pos = ['1', 'N', '2', '3', '4', '5'], yOf = i => 220 - i * 36; let o = `<text x="60" y="24" text-anchor="middle" font-family="Chivo Mono" font-size="11" fill="#8a8f97">LEVER</text><path d="M60 40V230" stroke="#3a3e46" stroke-width="8" stroke-linecap="round"/>`;
    const gi = g === 0 ? 1 : g === 1 ? 0 : g; // index into pos
    pos.forEach((p, i) => { const on = (g === 0 && p === 'N') || p === String(g); o += `<circle cx="60" cy="${yOf(i)}" r="15" fill="${on ? (p === 'N' ? '#3fbf6a' : '#d4a24c') : '#1b1d21'}" stroke="#555" stroke-width="2"/><text x="60" y="${yOf(i) + 5}" text-anchor="middle" font-family="Chivo Mono" font-weight="700" font-size="14" fill="${on ? '#121315' : '#ccc'}">${p}</text>`; });
    o += `<text x="90" y="${yOf(0) + 5}" font-family="Chivo Mono" font-size="10" fill="#8a8f97">press down</text><text x="90" y="${yOf(5) + 5}" font-family="Chivo Mono" font-size="10" fill="#8a8f97">lift up</text>`;
    // speed bars
    const X = v => 200 + v / 130 * 420;
    for (let v = 0; v <= 120; v += 20) o += `<line x1="${X(v)}" y1="30" x2="${X(v)}" y2="232" stroke="#2a2d33"/><text x="${X(v)}" y="250" text-anchor="middle" font-family="Chivo Mono" font-size="10" fill="#6d737a">${v}</text>`;
    o += `<text x="620" y="250" text-anchor="end" font-family="Chivo Mono" font-size="10" fill="#6d737a">km/h</text>`;
    R.forEach((_, i) => { const y = 200 - i * 36, a = kmh(1000, i + 1), b = kmh(6500, i + 1), on = g === i + 1; o += `<rect x="${X(a)}" y="${y}" width="${X(b) - X(a)}" height="22" rx="5" fill="${on ? '#d4a24c' : '#2c2f35'}"/><text x="${X(a) - 8}" y="${y + 16}" text-anchor="end" font-family="Chivo Mono" font-size="12" fill="${on ? '#f0c46a' : '#8a8f97'}">${i + 1}</text>`; if (on) { const v = kmh(rpm, g); o += `<circle cx="${X(v)}" cy="${y + 11}" r="9" fill="#ff4b2b" stroke="#fff" stroke-width="2"/>`; } });
    svg.innerHTML = o;
    const v = g ? kmh(rpm, g) : 0, push = g ? R[g - 1] / R[4] : 0;
    $('#gx-out').innerHTML = `<div class="ro hl"><b>${g ? g : 'N'}</b><span>gear</span></div><div class="ro"><b>${g ? v.toFixed(0) : '—'} ${g ? 'km/h' : ''}</b><span>${g ? 'road speed at ' + fmt(rpm) + ' rpm' : 'neutral: engine free'}</span></div><div class="ro"><b>${g ? push.toFixed(1) + '×' : '0'}</b><span>push at the wheel vs top gear</span></div>`; }
  const shift = d => { const seq = [1, 0, 2, 3, 4, 5]; let i = seq.indexOf(g); i = clamp(i + d, 0, 5); g = seq[i]; draw(); };
  $('#gx-up').addEventListener('click', () => shift(1)); $('#gx-dn').addEventListener('click', () => shift(-1));
  $('#fig-gears').tabIndex = 0; $('#fig-gears').addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); shift(1); } if (e.key === 'ArrowDown') { e.preventDefault(); shift(-1); } });
  r.addEventListener('input', draw); draw();
})();

/* ── Fig 7 · anatomy ── */
(() => {
  const svg = $('#ana-svg'); if (!svg) return;
  const g = geo('classic'), { F, Hb, Ht, C, seatY, sf, rr } = g;
  const A = [
    ['Fuel tank', [ (Ht[0] + sf) / 2, seatY - 10 ], 'Holds 10 to 20 litres. You grip it with your knees, which steadies you more than your hands do.', 'The Classic 350 holds 13 litres: roughly 400 km between fills.'],
    ['Engine', [C[0] + 25, C[1] - 65], 'The heart. On a Classic it\'s a single cylinder; the round case on the side hides the crankshaft and the clutch.', 'Air-oil cooled 349cc, 20.2 bhp.'],
    ['Cylinder & fins', [C[0] + 60, seatY + 230], 'The cylinder sits on top of the crankcase. The fins are a radiator cast into the metal, cooled by the wind.', 'Liquid-cooled bikes have a smooth cylinder and a radiator up front instead.'],
    ['Exhaust', [200, 70], 'Carries burnt gas out the back, through a silencer. It shapes the sound and, with the catalytic converter, cleans the gas up.', 'Loud aftermarket pipes are illegal in India and annoy everyone.'],
    ['Frame', [sf - 20, seatY + 100], 'The steel skeleton everything bolts to. Its shape decides how stiff, light and stable the bike is.', 'Spec sheets call it a "twin downtube" or "spine" or "trellis" frame.'],
    ['Front forks', [lerp(Hb[0], F[0], .5), lerp(Hb[1], F[1], .5)], 'Two sliding tubes holding the front wheel, with springs and oil inside. They steer and soak up bumps.', 'Upside-down (USD) forks have the fat part on top.'],
    ['Swingarm', [g.wb * .2, C[1] - 70], 'The arm that holds the rear wheel and pivots up and down behind the engine.', 'The chain runs along it.'],
    ['Rear shocks', [170, seatY + 120], 'Spring-and-damper units that control the swingarm. Twin shocks on each side here; many bikes use one hidden monoshock.', 'Adjust the preload when carrying a passenger.'],
    ['Front disc brake', [F[0] + rr * .3, F[1] - 40], 'A steel disc squeezed by a caliper. The front brake does about 70% of your stopping.', 'ABS sensors read a toothed ring near the disc.'],
    ['Chain & sprockets', [80, -20], 'Carries power from the gearbox to the back wheel, like a bicycle chain. Clean and lube it every 500 km.', 'Some bikes use a belt or a shaft instead.'],
    ['Spoked wheel', [-150, 130], 'Thin steel spokes laced to a rim: classic, tough, easy to repair after a pothole. Usually needs tubes.', 'Alloy wheels are cast in one piece and run tubeless.'],
    ['Tyre', [-rr + 10, 0], 'Two credit-card-sized contact patches do all the work. The code on the side gives size and ratings.', 'Classic 350 rear: 120/80-18.'],
    ['Headlamp', [Ht[0] + 90, Ht[1] + 70], 'Always on in India since 2017 (it has no off switch), so other drivers see you.', 'LED on many new bikes.'],
    ['Handlebar & levers', [g.G[0], g.G[1]], 'Right grip: throttle and front brake lever. Left: clutch lever, horn, indicators, light switches.', 'Pulled-back bars like these mean an upright, relaxed posture.'],
    ['Footpegs & gear lever', [g.peg[0] + 40, g.peg[1] - 10], 'You stand on these over bumps. Left foot: gear lever, one down, four up. Right foot: rear brake.', 'Peg position sets your knee angle.'],
    ['Seat', [sf - 170, seatY - 30], 'Its height (805 mm here) decides whether your feet reach the ground. A sprung solo saddle on the Classic.', 'The pillion seat behind is for your passenger.'],
    ['Mudguards', [-rr * .8, -rr + 40], 'Keep the water and muck from the wheels off you and the bike. Deep, painted guards are a classic-bike signature.', 'Sporty bikes have short, tucked-in ones.'],
    ['Side panel', [sf - 150, seatY + 150], 'Covers the battery, air filter and electrics. The Bullet\'s is a tool box.', 'Your bike\'s chassis number is stamped nearby.'],
  ];
  svg.innerHTML = `<line x1="-430" x2="1750" y1="${rr}" y2="${rr}" stroke="#b9ad92" stroke-width="10"/>${moto('classic')}` + A.map((a, i) => `<g class="hs" data-i="${i}" tabindex="0" role="button" aria-label="${a[0]}"><circle class="d" cx="${a[1][0]}" cy="${a[1][1]}" r="54" fill="#f0c46a" stroke="#141414" stroke-width="8"/><text x="${a[1][0]}" y="${a[1][1] + 19}" text-anchor="middle" font-family="Chivo" font-weight="900" font-size="54" fill="#141414">${i + 1}</text></g>`).join('');
  let cur = 0; const card = $('#ana-card');
  const show = i => { cur = (i + A.length) % A.length; const a = A[cur]; $$('.hs', svg).forEach((h, j) => h.classList.toggle('on', j === cur)); card.innerHTML = `<span class="k">Part ${cur + 1} of ${A.length}</span><h4>${a[0]}</h4><p>${a[2]}</p><p class="ex">${a[3]}</p>`; };
  svg.addEventListener('click', e => { const h = e.target.closest('.hs'); if (h) show(+h.dataset.i); });
  svg.addEventListener('keydown', e => { const h = e.target.closest('.hs'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+h.dataset.i); } });
  $('#ana-prev').addEventListener('click', () => show(cur - 1)); $('#ana-next').addEventListener('click', () => show(cur + 1));
  show(0);
})();

/* ── Fig 8 · suspension ── */
(() => {
  const cv = $('#sp-c'); if (!cv) return;
  const kr = $('#sp-kr'), cr = $('#sp-cr'), vr = $('#sp-vr'); let res = null, anim = 0, prog = 1;
  const C = mk(cv, 300, 250);
  const road = x => (x > 4 && x < 5.4) ? .1 * (1 - Math.cos((x - 4) / 1.4 * 2 * Math.PI)) / 2 : 0;
  function sim() { const f = .8 + kr.value / 100 * 2.4, z = .03 + cr.value / 100 * 1.2, v = vr.value / 3.6, m = 130, k = m * (2 * Math.PI * f) ** 2, c = 2 * z * Math.sqrt(k * m);
    let x = 0, xd = 0, t = 0, dt = .001, pts = [], amax = 0, bott = false, top = 0; const L = 12;
    while (v * t < L) { const s = v * t, y = road(s), yd = (road(s + v * dt) - y) / dt; let a = (-k * (x - y) - c * (xd - yd)) / m;
      if (y - x > .12) { bott = true; a += (-(4 * k) * (x - y + .12)) / m; }
      xd += a * dt; x += xd * dt; t += dt; amax = Math.max(amax, Math.abs(a)); top = Math.max(top, x); if (Math.round(t / dt) % 10 === 0) pts.push([s, y, x]); }
    // settle: count oscillations after the bump
    let cross = 0; for (let i = 1; i < pts.length; i++) if (pts[i][0] > 5.6 && (pts[i][2] > .004) !== (pts[i - 1][2] > .004)) cross++;
    return { pts, amax, bott, top, cross, f, z }; }
  C.draw = () => { const { ctx, W, H } = C; ctx.clearRect(0, 0, W, H); if (!res) res = sim();
    const X = s => 30 + s / 12 * (W - 60), Y = h => H * .72 - h * (H * 2.6), n = Math.max(1, Math.floor(res.pts.length * prog)), p = res.pts[n - 1];
    ctx.fillStyle = '#26282d'; ctx.beginPath(); ctx.moveTo(0, H); for (let s = 0; s <= 12; s += .05) ctx.lineTo(X(s), Y(road(s))); ctx.lineTo(W, H); ctx.fill();
    ctx.strokeStyle = '#ffd400'; ctx.setLineDash([16, 14]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, Y(0) + 26); ctx.lineTo(W, Y(0) + 26); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#d4a24c'; ctx.lineWidth = 3; ctx.beginPath(); res.pts.slice(0, n).forEach((q, i) => { const yy = Y(q[2]) - 70; i ? ctx.lineTo(X(q[0]), yy) : ctx.moveTo(X(q[0]), yy); }); ctx.stroke();
    ctx.fillStyle = '#8a8f97'; ctx.font = '600 11px "Chivo Mono"'; ctx.fillText('your seat (height exaggerated)', 10, Y(0) - 96);
    // bike icon
    const bx = X(p[0]), wy = Y(p[1]), by = Y(p[2]) - 70;
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, wy - 14); ctx.lineTo(bx, by + 14); ctx.stroke();
    ctx.fillStyle = '#141414'; ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, wy - 14, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8c1c13'; ctx.fillRect(bx - 26, by - 8, 52, 16); ctx.fillStyle = '#f0c46a'; ctx.beginPath(); ctx.arc(bx, by - 22, 11, 0, 7); ctx.fill();
  };
  function verdict() { const r = res; let v; if (r.bott) v = 'Bottomed out! The spring ran out of travel and the bump hit you through the frame. Stiffer spring or more preload.'; else if (r.z < .2) v = `Boing. Too little damping: the bike keeps bouncing (${r.cross} wobbles after the bump), like a worn-out shock.`; else if (r.z > .85) v = 'Harsh. So much damping that the suspension can\'t move fast enough; the bump comes straight through.'; else if (r.f > 2.4) v = 'Stiff and jiggly. Fine on a racetrack, tiring on Indian roads.'; else if (r.f < 1.1) v = 'Soft and wallowy. Comfortable at first, but it floats and sags with a passenger.'; else v = 'Just right: it rises gently and settles in about one movement. That\'s good suspension.';
    $('#sp-out').textContent = `${v} Peak jolt: ${(r.amax / 9.81).toFixed(2)} g.`; }
  const labels = () => { const f = .8 + kr.value / 100 * 2.4, z = .03 + cr.value / 100 * 1.2; $('#sp-k').textContent = f < 1.2 ? 'Soft' : f < 2.2 ? 'Medium' : 'Hard'; $('#sp-c-l').textContent = z < .2 ? 'Bouncy' : z < .8 ? 'Good' : 'Stiff'; $('#sp-v').textContent = vr.value; };
  [kr, cr, vr].forEach(x => x.addEventListener('input', () => { labels(); res = sim(); prog = 1; C.draw(); verdict(); }));
  $('#sp-go').addEventListener('click', () => { res = sim(); prog = 0; cancelAnimationFrame(anim); const t0 = performance.now(), dur = 12 / (vr.value / 3.6) * 1000 * .6;
    const step = t => { prog = Math.min(1, (t - t0) / dur); C.draw(); if (prog < 1) anim = requestAnimationFrame(step); else verdict(); }; anim = requestAnimationFrame(step); });
  labels(); res = sim(); C.draw(); verdict();
})();

/* ── Fig 9 · brakes ── */
(() => {
  const cv = $('#br-c'); if (!cv) return;
  const M = [['Rear brake only', .35, .25, 0], ['Panic grab, no ABS', .9, .6, 1], ['Both brakes, trained, no ABS', .75, .45, 0], ['Both + dual-channel ABS', .85, .55, 0]];
  let mode = 3, run = null; const sr = $('#br-sr'), wet = $('#br-wet');
  chips($('#br-mode'), M.map(m => m[0]), 3, i => { mode = i; calc(); C.draw(0); });
  const C = mk(cv, 190, 170);
  function calc() { const v = sr.value / 3.6, m = M[mode], w = wet.checked; let a = (w ? m[2] : m[1]) * 9.81, crash = false;
    if (m[3]) { crash = true; a = (w ? .35 : .55) * 9.81; } // locked front wheel slides, then you fall
    const react = v * 1, brake = v * v / (2 * a), total = react + brake, hit = total > 30, vi = hit ? Math.sqrt(Math.max(0, v * v - 2 * a * Math.max(0, 30 - react))) * 3.6 : 0;
    $('#br-s').textContent = sr.value;
    $('#br-out').innerHTML = `<div class="ro"><b>${react.toFixed(1)} m</b><span>travelled before you react (1 s)</span></div><div class="ro"><b>${brake.toFixed(1)} m</b><span>braking distance</span></div><div class="ro ${hit || crash ? 'bad' : 'good'}"><b>${crash ? 'Front locked' : hit ? 'Hit at ' + vi.toFixed(0) + ' km/h' : 'Stopped'}</b><span>${crash ? 'the front tyre skids and the bike goes down' : hit ? 'you reach the cow still moving' : (30 - total).toFixed(1) + ' m to spare'}</span></div>`;
    return { v, a, react, total, crash, hit }; }
  C.draw = (t = 0, s = null) => { const { ctx, W, H } = C; ctx.clearRect(0, 0, W, H); const X = d => 30 + d / 45 * (W - 60), gy = H * .66;
    ctx.fillStyle = '#26282d'; ctx.fillRect(0, gy, W, H - gy); ctx.strokeStyle = '#ffd400'; ctx.setLineDash([18, 14]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, gy + 30); ctx.lineTo(W, gy + 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#8a8f97'; ctx.font = '600 10px "Chivo Mono"'; for (let d = 0; d <= 45; d += 5) { ctx.fillText(d + 'm', X(d) - 8, H - 6); }
    // cow
    const cx = X(30); ctx.fillStyle = '#f4ecdb'; ctx.fillRect(cx, gy - 34, 46, 24); ctx.fillStyle = '#17181b'; ctx.fillRect(cx + 8, gy - 30, 12, 10); ctx.fillStyle = '#f4ecdb'; ctx.fillRect(cx + 40, gy - 44, 16, 16); ctx.fillRect(cx + 4, gy - 10, 6, 10); ctx.fillRect(cx + 36, gy - 10, 6, 10);
    ctx.fillStyle = '#d0391f'; ctx.fillRect(X(30) - 2, gy - 60, 3, 60);
    const d = s ? s.d : 0, fall = s && s.fall ? Math.min(1, s.fall) : 0, bx = X(d);
    ctx.save(); ctx.translate(bx, gy); ctx.rotate(-fall * 1.3);
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 3; ctx.fillStyle = '#141414'; [[-18, -11], [18, -11]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = '#8c1c13'; ctx.fillRect(-16, -30, 34, 12); ctx.fillStyle = '#2d3a4a'; ctx.fillRect(-10, -54, 12, 26); ctx.fillStyle = '#d0391f'; ctx.beginPath(); ctx.arc(-2, -60, 9, 0, 7); ctx.fill(); ctx.restore();
    if (s && s.skid) { ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(s.skid), gy); ctx.lineTo(bx + 18, gy); ctx.stroke(); }
    if (s && s.react) { ctx.fillStyle = '#ffb000'; ctx.font = '700 12px Chivo'; ctx.fillText(s.react, Math.min(bx + 20, W - 140), gy - 70); } };
  $('#br-go').addEventListener('click', () => { cancelAnimationFrame(run); const r = calc(), t0 = performance.now(); const tStop = 1 + r.v / r.a;
    const step = now => { const t = (now - t0) / 1000 * .8; let d, s = {};
      if (t < 1) { d = r.v * t; s.react = 'reacting...'; } else { const tb = Math.min(t - 1, r.v / r.a); d = r.react + r.v * tb - r.a * tb * tb / 2; s.react = r.crash ? 'front wheel locks!' : 'braking'; if (r.crash || mode === 0) s.skid = r.react; if (r.crash) s.fall = (t - 1) * 1.2; }
      s.d = Math.min(d, 44); C.draw(t, s); if (t < tStop + .4 && !(d >= 30.5 && r.hit && t > 1)) run = requestAnimationFrame(step); else if (r.hit) toast('Ouch. Brake earlier, harder, with the front, and keep your distance.'); };
    run = requestAnimationFrame(step); });
  [sr, wet].forEach(x => x.addEventListener('input', () => { calc(); C.draw(0); }));
  calc();
})();

/* ── Fig 10 · tyre code ── */
(() => {
  const inp = $('#ty-code'); if (!inp) return;
  const LI = { 45: 165, 46: 170, 47: 175, 48: 180, 49: 185, 50: 190, 51: 195, 52: 200, 53: 206, 54: 212, 55: 218, 56: 224, 57: 230, 58: 236, 59: 243, 60: 250, 61: 257, 62: 265, 63: 272, 64: 280, 65: 290, 66: 300, 67: 307, 68: 315, 69: 325, 70: 335, 71: 345, 72: 355, 73: 365, 74: 375, 75: 387, 76: 400, 77: 412, 78: 425 };
  const SI = { J: 100, K: 110, L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300 };
  const PRE = [['Classic 350 rear', '120/80-18 62P'], ['Classic 350 front', '100/90-19 57P'], ['R15 / XSR155 rear', '140/70R17 66H'], ['Adventure 21" front', '90/90-21 54T'], ['Hayabusa rear', '190/50ZR17 73W']];
  chips($('#ty-pre'), PRE.map(p => p[0]), 0, i => { inp.value = PRE[i][1]; go(); });
  function go() { const m = inp.value.trim().toUpperCase().replace(/\s+/g, ' ').match(/^(\d{2,3})\/(\d{2,3}) ?(-|R|ZR|B)? ?(\d{2}) ?(?:M\/C ?)?(\d{2})? ?([A-Z])? ?(TL|TT)?$/);
    const err = $('#ty-err'); if (!m) { err.textContent = 'Try the format 120/80-18 62P'; return; } err.textContent = '';
    const [, w, ar, con, rim, li, si] = m, wd = +w, h = wd * ar / 100, dia = +rim * 25.4 + 2 * h;
    const cons = con === 'R' || con === 'ZR' ? ['R', 'Radial: the cords inside run straight across, at 90° to the direction of travel. Flexible sidewall, better grip and less heat at speed. Standard on sporty and modern bikes.'] : con === 'B' ? ['B', 'Bias-belted: cross-ply with an extra belt under the tread.'] : ['–', 'Bias-ply (a dash means "cross-ply"): the cords inside run diagonally, crossing each other. Tough sidewalls, cheap, fine for classics and commuters.'];
    const parts = [[w, `<em>Width:</em> ${wd} mm across the tyre, sidewall to sidewall. Fatter rear tyres give more grip and look; they also make steering slower.`], [ar, `<em>Aspect ratio:</em> the sidewall is ${ar}% of the width, so ${h.toFixed(0)} mm tall. Low numbers (50, 55) are sporty and stiff; high ones (80, 90) are cushy and tall.`], [cons[0] + (con === 'ZR' ? 'Z' : ''), `<em>Construction:</em> ${cons[1]}${con === 'ZR' ? ' The Z marks a tyre rated beyond 240 km/h.' : ''}`], [rim, `<em>Rim size:</em> fits a ${rim}-inch wheel. Overall the tyre is about ${(dia / 10).toFixed(0)} cm tall. Bigger rims (19, 21) roll over potholes; 17 is the sporty standard.`]];
    if (li) parts.push([li, `<em>Load index:</em> ${li} means each tyre can carry up to ${LI[li] ? LI[li] + ' kg' : 'its rated load'}. Never fit a lower number than your bike's manual says.`]);
    if (si) parts.push([si, `<em>Speed rating:</em> ${si} means safe up to ${SI[si] ? SI[si] + ' km/h' : 'its rated speed'} when properly inflated and loaded.`]);
    $('#ty-parts').innerHTML = parts.map(p => `<div class="tp"><b>${p[0]}</b><span>${p[1]}</span></div>`).join('');
    const k = 360 / Math.max(dia, 600), R = dia / 2 * k, r0 = +rim * 25.4 / 2 * k;
    $('#ty-svg').innerHTML = `<circle cx="200" cy="200" r="${R - h * k / 2}" fill="none" stroke="#17181b" stroke-width="${h * k}"/><circle cx="200" cy="200" r="${r0}" fill="none" stroke="#9aa0a8" stroke-width="10"/><circle cx="200" cy="200" r="22" fill="#5d6269"/><path d="M200 ${200 - r0}V${200 - R}" stroke="#d4a24c" stroke-width="3"/><text x="208" y="${200 - (R + r0) / 2 + 4}" font-family="Chivo Mono" font-size="13" font-weight="700" fill="#d4a24c">${h.toFixed(0)} mm</text><text x="200" y="${200 + 6}" text-anchor="middle" font-family="Chivo Mono" font-size="13" fill="#fff">${rim}"</text><text x="200" y="395" text-anchor="middle" font-family="Chivo Mono" font-size="12" fill="#6d665a">overall ≈ ${(dia / 10).toFixed(0)} cm</text>`; }
  inp.addEventListener('input', go); go();
})();

/* ── Fig 11 · spec sheet ── */
(() => {
  const box = $('#spec'); if (!box) return;
  const S = [
    ['Engine type', 'Single-cylinder, 4-stroke, SOHC, air-oil cooled', 'One cylinder doing <em>suck, squeeze, bang, blow</em>. SOHC means a single camshaft above the cylinder opening the valves (DOHC, two camshafts, revs higher). Air-oil cooled: fins plus a small oil cooler, no radiator.'],
    ['Displacement', '349cc', 'The volume the piston sweeps: 349 ml, a bit over a can of Coke. Just under the 350cc line, so 18% GST.'],
    ['Bore × stroke', '72 × 85.8 mm', 'Narrow and tall: a <em>long-stroke</em> engine. It pulls from low revs and thumps, and doesn\'t like to rev high.'],
    ['Fuel system', 'Electronic fuel injection', 'A computer squirts the right amount of petrol. Starts first time, works at altitude, meets BS6. Old Bullets had a carburettor.'],
    ['Max power', '20.2 bhp @ 6,100 rpm', 'Peak power, reached quite low in the rev range. Decides top speed (about 115–120 km/h) and highway overtakes.'],
    ['Max torque', '27 Nm @ 4,000 rpm', 'The shove, and it peaks at just 4,000 rpm. That\'s why you can ride a Classic lazily in a high gear.'],
    ['Gearbox', '5-speed, constant mesh', 'Five gears, one down, four up. "Constant mesh" means the gears are always engaged and little collars lock the one you choose, as on almost every bike.'],
    ['Clutch', 'Wet, multi-plate', 'A stack of friction plates bathed in engine oil. Squeeze the lever and they separate. Smooth and durable.'],
    ['Starting', 'Electric self-start', 'Press a button. The kick lever, the Bullet\'s old ritual, is gone from the new J-series bikes.'],
    ['Frame', 'Twin downtube spine frame', 'Two tubes run down in front of the engine from the steering head, plus a strong backbone above. Stiffer and steadier than the old single-downtube frame.'],
    ['Front suspension', '41 mm telescopic fork, 130 mm travel', 'Conventional (not USD) forks with 41 mm thick tubes. The wheel can move 130 mm: fine for roads, not for rough trails.'],
    ['Rear suspension', 'Twin tube emulsion shocks, 6-step preload', 'Two shock absorbers; you can turn a collar to add preload in six steps when carrying a passenger.'],
    ['Front brake', '300 mm disc, twin-piston floating caliper', 'A big disc squeezed by a caliper with two pistons. "Floating" lets the caliper self-centre for even pad wear.'],
    ['Rear brake', '270 mm disc (drum on base)', 'The cheapest variants use a drum at the back. Disc is better.'],
    ['ABS', 'Dual-channel (single on base)', 'Dual-channel watches both wheels; single-channel only the front. Pay for dual if you can.'],
    ['Tyres', 'F 100/90-19 · R 120/80-18', 'Tall, narrow, bias-ply tyres on big rims: comfortable over potholes, stable, but less grip in hard corners than wide radials.'],
    ['Wheels', 'Spoked (alloy on some variants)', 'Spoked wheels use tubes; the alloy-wheel versions run tubeless and are easier to live with.'],
    ['Fuel tank', '13 litres', 'At about 35 km/l, roughly 400 km before you need a pump.'],
    ['Kerb weight', '195 kg', 'Ready to ride with fuel and oil. Heavy. You\'ll feel it pushing it around a parking lot, not on the open road.'],
    ['Seat height', '805 mm', 'Most riders above about 5\'6" can put both feet down. Check against your inseam.'],
    ['Ground clearance', '170 mm', 'Enough for most Indian speed breakers, even two-up.'],
    ['Wheelbase', '1,390 mm', 'On the long side: stable at speed, a little slow to change direction in traffic.'],
    ['Emission norm', 'BS6 Phase 2 (OBD2)', 'India\'s current pollution standard. The bike monitors its own exhaust and lights a warning if something goes wrong.'],
  ];
  const seen = new Set();
  box.innerHTML = S.map((s, i) => `<button type="button" class="sr" data-i="${i}" aria-expanded="false"><span class="sr-h"><i>${i + 1}</i><span>${s[0]}</span><b>${s[1]}</b></span><span class="sr-x">${s[2]}</span></button>`).join('');
  const score = () => { $('#spec-score').innerHTML = `${seen.size} of ${S.length} lines read <i style="width:${seen.size / S.length * 160}px"></i>`; if (seen.size === S.length) toast('You can read a spec sheet now. Your friends are in trouble.'); };
  box.addEventListener('click', e => { const b = e.target.closest('.sr'); if (!b) return; const o = !b.classList.contains('open'); b.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o && !seen.has(b.dataset.i)) { seen.add(b.dataset.i); b.classList.add('seen'); b.querySelector('i').textContent = '✓'; score(); } });
  score();
})();

/* ── Fig 12 · tribes ── */
(() => {
  const box = $('#tribes'); if (!box) return;
  const T = [
    ['commuter', 'Commuter', 'the daily runner', 'Mileage, low cost, carrying a family to work and back for a decade.', 'Highways at speed, excitement, long trips two-up.', 'Upright, relaxed, small seat.', 'Hero Splendor, Honda Shine, TVS Raider, Bajaj Platina', 'Honda Super Cub'],
    ['classic', 'Classic / retro', 'the old soul', 'Relaxed riding at 70–100 km/h, looking good, feeling something.', 'Weight in traffic, hard cornering, rough trails.', 'Upright, hands pulled back, chest open.', 'RE Classic 350, Bullet 350, Honda CB350, Jawa 42, Yamaha XSR155', 'Triumph Bonneville, Kawasaki W800'],
    ['roadster', 'Roadster / naked', 'the all-rounder', 'City and weekend fun, quick direction changes, a bit of everything.', 'Wind at highway speed: no fairing to hide behind.', 'Upright with a slight lean forward, wide flat bar.', 'TVS Ronin, RE Hunter 350, Triumph Speed 400, KTM 390 Duke, Bajaj Pulsar', 'Ducati Monster, Yamaha MT-09'],
    ['cafe', 'Café racer', 'the 1960s rocker', 'Style, short blasts on twisty roads, looking fast standing still.', 'Wrists and back in traffic; passengers.', 'Leaning forward onto low clip-on bars, feet back.', 'RE Continental GT 650', 'Triumph Thruxton, Honda CB1000R'],
    ['scrambler', 'Scrambler', 'the dirt-road dandy', 'Light trails, broken roads, laid-back style with high pipes.', 'Long highways (the wind and the knobbly tyres hum).', 'Upright, wide bars, flat bench seat.', 'RE Scram 440, Yezdi Scrambler, Ronin (sort of)', 'Ducati Scrambler, Triumph Scrambler 400 X'],
    ['cruiser', 'Cruiser', 'the armchair', 'Straight highways, slow and loud, low seat for short riders.', 'Corners, ground clearance, weight.', 'Feet forward, leaning back, arms reaching up and out.', 'RE Meteor 350, RE Super Meteor 650, Bajaj Avenger', 'Harley-Davidson Fat Boy, Indian Chief'],
    ['adventure', 'Adventure', 'the long-legged explorer', 'Any road or none: Ladakh, Spiti, broken highways, luggage, months on the road.', 'Short riders (tall seats), tight city traffic.', 'Tall, upright, standing on the pegs over rough stuff.', 'RE Himalayan 450, KTM 390 Adventure, Hero Xpulse 200', 'BMW R 1300 GS, KTM 1290 Super Adventure'],
    ['sport', 'Sportbike', 'the racer', 'Racetracks and smooth winding roads; speed, precision.', 'Comfort, traffic, passengers, Indian speed breakers.', 'Crouched over the tank, wrists low, feet high and back.', 'Yamaha R15, KTM RC 390, Kawasaki Ninja 300', 'Suzuki Hayabusa, Ducati Panigale V4'],
    ['tourer', 'Tourer', 'the long-haul sofa', 'Thousands of kilometres two-up with luggage, in comfort.', 'Weight, price, parking, city lanes.', 'Upright, plush, wind-protected behind a big fairing.', 'Rare in India; adventure bikes take the role', 'Honda Gold Wing, BMW K 1600 GT'],
    ['scooter', 'Scooter', 'the city slipper', 'Short city trips, no gears, storage under the seat, step-through.', 'Highways, bad roads, carrying weight far.', 'Upright, feet flat on a floorboard.', 'Honda Activa, TVS Jupiter, Ather 450', 'Vespa, Honda PCX'],
  ];
  const vb = s => { const g = geo(s); return `${Math.round(g.wb / 2 - 1050)} -1250 2100 1640`; };
  box.innerHTML = T.map((t, i) => `<button type="button" class="tribe" aria-pressed="${i === 1}" data-i="${i}"><svg viewBox="${vb(t[0])}" aria-hidden="true"><line x1="-800" x2="2400" y1="${STY[t[0]].rr}" y2="${STY[t[0]].rr}" stroke="#c9bd9f" stroke-width="12"/>${moto(t[0], { rider: { jersey: '#2d3a4a' } })}</svg><span>${t[1]}</span></button>`).join('');
  $$('svg', box).forEach(sv => { let x0 = 1e9, y1 = -1e9, x1 = -1e9; [...sv.children].forEach(c => { if (c.tagName === 'line') return; const b = c.getBBox(); x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); }); if (x1 > x0) sv.setAttribute('viewBox', `${Math.round((x0 + x1) / 2 - 1160)} ${Math.round(y1 + 60 - 1720)} 2320 1720`); });
  const card = $('#tribe-card');
  const show = i => { const t = T[i], lean = STY[t[0]].lean; $$('.tribe', box).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    card.innerHTML = `<h4>${t[1]}<small>${t[2]}</small></h4><div><p class="mini-h">Good at</p><p>${t[3]}</p></div><div><p class="mini-h">Bad at</p><p>${t[4]}</p></div><div><p class="mini-h">How you sit</p><p>${t[5]}</p><div class="post">lean <i style="width:${Math.max(6, (lean + 10) * 2)}px"></i> ${lean < 0 ? 'leaning back' : lean > 30 ? 'crouched' : lean > 12 ? 'slight lean' : 'upright'}</div></div><p class="ex"><b>In India:</b> ${t[6]}. <b>Icons abroad:</b> ${t[7]}.</p>`; };
  box.addEventListener('click', e => { const b = e.target.closest('.tribe'); if (b) show(+b.dataset.i); });
  show(1);
})();

/* ── Fig 13 · seat height ── */
(() => {
  const svg = $('#se-svg'); if (!svg) return;
  const hr = $('#se-hr'), ir = $('#se-ir'), list = $('#se-list'); let sel = 'classic';
  const bikes = BK.slice().sort((a, b) => a.seat - b.seat);
  const st = (ins, seat) => { const d = ins * 10 + 20 - seat; return d >= 30 ? ['f', 'Both feet flat'] : d >= 0 ? ['b', 'Balls of feet'] : d >= -40 ? ['t', 'Tiptoes'] : ['x', 'One foot only']; }; // +20 mm: the seat sinks under you
  function draw() { const ins = +ir.value, b = bk(sel); $('#se-h').textContent = hr.value; $('#se-i').textContent = ins;
    list.innerHTML = bikes.map(x => { const s = st(ins, x.seat); return `<button type="button" class="se-r ${x.id === sel ? 'on' : ''}" data-id="${x.id}">${x.name}<span>${x.seat} mm</span><em class="${s[0]}">${s[1]}</em></button>`; }).join('');
    const k = .15, gy = 292, sty = { com: 'commuter', ret: 'classic', nak: 'roadster', cru: 'cruiser', adv: 'adventure', spo: 'sport', tou: 'tourer' }[b.tribe] || 'classic';
    const gg = geo(sty, { sh: b.seat }), X = 190 - gg.hip[0] * k, Y0 = gy - gg.rr * k, M = p => [X + p[0] * k, Y0 + p[1] * k];
    const seatY = gy - b.seat * k, legL = (ins * 10 + 20) * k, reach = legL - b.seat * k, s = st(ins, b.seat);
    const hip = M(gg.hip), footY = Math.min(gy, hip[1] + legL), dx = Math.sqrt(Math.max(0, legL * legL - (footY - hip[1]) ** 2)) * .35;
    const knee = [hip[0] + 14 + dx * .4, hip[1] + (footY - hip[1]) * .5], foot = [hip[0] + 6 + dx, footY - 3];
    const lean = Math.max(-6, Math.min(30, gg.lean)) * Math.PI / 180, S = [hip[0] + 66 * Math.sin(lean), hip[1] - 66 * Math.cos(lean)], Gm = M(gg.G), El = knee2(S, Gm), hd = [S[0] + 8, S[1] - 26];
    function knee2(a, c) { const d = Math.hypot(c[0] - a[0], c[1] - a[1]), L = 45, m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], h = Math.sqrt(Math.max(0, L * L - d * d / 4)); return [m[0] + (c[1] - a[1]) / d * h * -1 * -1, m[1] + (a[0] - c[0]) / d * h * -1 * -1]; }
    svg.innerHTML = `<rect x="0" y="${gy}" width="400" height="30" fill="#c9bd9f"/><path d="M0 ${gy}H400" stroke="#a89b7c" stroke-width="2"/>
      <g transform="translate(${X.toFixed(1)} ${Y0.toFixed(1)}) scale(${k})">${moto(sty, { g: { sh: b.seat } })}</g>
      <path d="M34 ${gy}V${seatY}M26 ${gy}h16M26 ${seatY}h16" stroke="#6d665a" stroke-width="2"/><path d="M42 ${seatY}H${(hip[0] - 30).toFixed(1)}" stroke="#6d665a" stroke-width="1.5" stroke-dasharray="4 4"/><text x="12" y="${(seatY - 9).toFixed(1)}" font-family="Chivo Mono" font-size="12" font-weight="700" fill="#17181b" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${b.seat} mm</text>
      ${limbO(hip, knee, 16, 13, '#25272b', 5)}${limbO(knee, foot, 13, 11, '#25272b', 5)}<path d="M${(foot[0] - 6).toFixed(1)} ${(footY - 4).toFixed(1)}l${s[0] === 'f' ? 24 : 20} ${s[0] === 'f' ? 0 : 6}" stroke="#141414" stroke-width="9" stroke-linecap="round" ${s[0] === 'f' ? '' : `transform="rotate(${s[0] === 'b' ? 18 : 40} ${foot[0].toFixed(1)} ${footY.toFixed(1)})"`}/>
      ${limbO(hip, S, 30, 34, '#2d3a4a', 5)}${limbO(S, El, 12, 11, '#2d3a4a', 4)}${limbO(El, Gm, 11, 9, '#2d3a4a', 4)}<circle cx="${Gm[0].toFixed(1)}" cy="${Gm[1].toFixed(1)}" r="6" fill="#1a1a1a"/><circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="19" fill="#d0391f" stroke="#141414" stroke-width="3"/><path d="M${(hd[0] + 1).toFixed(1)} ${(hd[1] - 9).toFixed(1)}h13a6 6 0 0 1 0 13h-13z" fill="#1d2735"/>
      ${reach < 0 ? `<path d="M${(foot[0] + 4).toFixed(1)} ${footY.toFixed(1)}V${gy}" stroke="#d0391f" stroke-width="3" stroke-dasharray="5 4"/><text x="${(foot[0] + 12).toFixed(1)}" y="${((footY + gy) / 2 + 4).toFixed(1)}" font-family="Chivo Mono" font-size="12" font-weight="700" fill="#d0391f" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${Math.round(-reach / k / 10)} cm short</text>` : ''}
      <text x="12" y="22" font-family="Chivo" font-weight="800" font-size="15" fill="#17181b">${b.name}</text><text x="12" y="42" font-family="Chivo Mono" font-size="12" fill="${s[0] === 'f' ? '#1c8a45' : s[0] === 'x' ? '#d0391f' : '#6b4c00'}">${s[1]}</text>`; }
  hr.addEventListener('input', () => { ir.value = Math.round(hr.value * .47); draw(); }); ir.addEventListener('input', draw);
  list.addEventListener('click', e => { const r = e.target.closest('.se-r'); if (r) { sel = r.dataset.id; draw(); } });
  draw();
})();

/* ── Fig 14 · garage chart ── */
(() => {
  const cv = $('#gg-c'); if (!cv) return;
  const keys = Object.keys(TRIBE); let on = keys.map((_, i) => i), pick = 'classic'; let pts = [];
  chips($('#gg-f'), keys.map(k => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${TCOL[k]};box-shadow:0 0 0 1.5px #f4ecdb;margin-right:6px"></span>${TRIBE[k]}`), on, s => { on = s; C.draw(); }, true);
  const C = mk(cv, 430, 380);
  C.draw = () => { const { ctx, W, H } = C, m = { l: 48, r: 16, t: 14, b: 40 }, pw = W - m.l - m.r, ph = H - m.t - m.b; ctx.clearRect(0, 0, W, H);
    const X = p => m.l + (Math.log(p) - Math.log(.6)) / (Math.log(48) - Math.log(.6)) * pw, Y = v => m.t + ph - (Math.log(v) - Math.log(6)) / (Math.log(260) - Math.log(6)) * ph;
    ctx.font = '600 10.5px "Chivo Mono"'; ctx.fillStyle = '#6d665a'; ctx.strokeStyle = '#ece4d2'; ctx.lineWidth = 1;
    [.75, 1, 1.5, 2, 3, 5, 10, 20, 40].forEach(p => { ctx.beginPath(); ctx.moveTo(X(p), m.t); ctx.lineTo(X(p), m.t + ph); ctx.stroke(); ctx.textAlign = 'center'; ctx.fillText('₹' + p + 'L', X(p), H - 22); });
    ctx.fillText('price (ex-showroom, log scale)', m.l + pw / 2, H - 6);
    [10, 20, 50, 100, 200].forEach(v => { ctx.beginPath(); ctx.moveTo(m.l, Y(v)); ctx.lineTo(m.l + pw, Y(v)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(v, m.l - 6, Y(v) + 4); });
    ctx.save(); ctx.translate(12, m.t + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('power, PS (log)', 0, 0); ctx.restore();
    pts = []; const labs = [];
    BK.forEach(b => { if (!on.includes(keys.indexOf(b.tribe))) return; const x = X(b.price), y = Y(b.ps), sel = b.id === pick; pts.push([x, y, b.id]);
      ctx.beginPath(); ctx.arc(x, y, sel ? 9 : 6.5, 0, 7); if (b.cc <= 350) { ctx.fillStyle = TCOL[b.tribe]; ctx.fill(); } else { ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = TCOL[b.tribe]; ctx.stroke(); }
      if (sel) { ctx.lineWidth = 2; ctx.strokeStyle = '#17181b'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.stroke(); }
      if (sel || ['splendor', 'classic', 'xsr', 'ronin', 'himalayan', 'interceptor', 'busa', 'goldwing', 'panigale', 'duke'].includes(b.id)) { labs.push([x, y, b.name.replace('Royal Enfield', 'RE').replace('Harley-Davidson', 'H-D').replace('Suzuki ', '').replace('Ducati ', ''), sel]); } });
    const boxes = pts.map(p => [p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]); labs.sort((a, b) => b[3] - a[3]).forEach(([x, y, t, sel]) => { ctx.font = (sel ? '800 ' : '600 ') + '11px Chivo'; const w = ctx.measureText(t).width, h = 12;
      for (const [dx, dy] of [[11, -6], [11, 14], [-11 - w, -6], [-11 - w, 14], [-w / 2, -14], [-w / 2, 24]]) { const bx = [x + dx, y + dy - h + 2, x + dx + w, y + dy + 2]; if (bx[0] < m.l || bx[2] > W - 2 || boxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) continue; boxes.push(bx); ctx.fillStyle = '#17181b'; ctx.textAlign = 'left'; ctx.fillText(t, x + dx, y + dy); break; } });
    ctx.fillStyle = '#6d665a'; ctx.textAlign = 'left'; ctx.font = '600 10.5px "Chivo Mono"'; ctx.fillText('● filled = up to 350cc (18% GST)   ○ ring = above 350cc (40%)', m.l + 6, m.t + 12);
    const b = bk(pick); $('#gg-card').innerHTML = `<h4>${b.name}<small>${TRIBE[b.tribe]}</small></h4><dl><dt>Price</dt><dd>${b.ptxt}</dd><dt>Engine</dt><dd>${fmt(b.cc)}cc</dd><dt>Power</dt><dd>${b.ps} PS</dd><dt>Torque</dt><dd>${b.nm} Nm</dd><dt>Weight</dt><dd>${b.kg} kg</dd><dt>PS/tonne*</dt><dd>${Math.round(b.ps / (b.kg + 75) * 1000)}</dd><dt>Seat</dt><dd>${b.seat} mm</dd></dl><p>${b.note}<br><small style="color:#6d665a">*with a 75 kg rider. Prices are rough late-2025 Delhi ex-showroom figures.</small></p>`; };
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 30; pts.forEach(p => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = p[2]; } }); if (best) { pick = best; C.draw(); } });
})();

/* ── Fig 15 · finder ── */
(() => {
  const box = $('#finder'); if (!box) return;
  const Q = [
    ['What can you spend (ex-showroom)?', [['Under ₹1 lakh', 'Commuters and first fun bikes', 'b1'], ['₹1–2 lakh', 'The sweet spot', 'b2'], ['₹2–4 lakh', 'Big singles and twins', 'b3'], ['Money is no object', 'Dream wall, please', 'b4']]],
    ['Where will you ride most?', [['City traffic', 'Daily commute, short hops', 'city'], ['Highways and weekend trips', '100–300 km days', 'hwy'], ['Broken roads and mountains', 'Spiti, Ladakh, bad monsoons', 'rough'], ['Twisty roads for fun', 'Ghats, Sunday mornings', 'fun']]],
    ['What should it feel like?', [['Slow, deep thump', 'Relaxed, old-school', 'thump'], ['Light and friendly', 'Easy, no fuss', 'light'], ['Revvy and sharp', 'Wring it out', 'revvy'], ['Smooth and strong', 'Effortless power', 'smooth']]],
    ['How tall are you?', [['Under 5\'5" (165 cm)', '', 'short'], ['5\'5" to 5\'10"', '', 'mid'], ['Over 5\'10" (178 cm)', '', 'tall']]],
    ['Will you often carry a passenger?', [['Yes, often', 'Partner, friend, family', 'pil'], ['Rarely or never', 'Mostly solo', 'solo']]],
  ];
  const TAG = { splendor: 'city light', shine: 'city light', raider: 'city light revvy', pulsar: 'city fun', apache: 'fun revvy city', ronin: 'city light', xsr: 'revvy light fun city', r15: 'revvy fun', hunter: 'city thump', bullet: 'thump hwy pil', classic: 'thump hwy pil', meteor: 'hwy thump pil', cb350: 'smooth hwy pil thump', jawa: 'smooth', t4: 'smooth city', speed400: 'fun smooth hwy', x440: 'thump hwy', guerrilla: 'fun city', himalayan: 'rough hwy pil', duke: 'fun revvy', interceptor: 'smooth hwy pil', gt650: 'smooth fun', bonnie: 'smooth hwy pil', monster: 'fun smooth', busa: 'smooth hwy', zx10r: 'revvy fun', gs: 'rough hwy smooth pil', fatboy: 'thump hwy', panigale: 'revvy fun', goldwing: 'smooth hwy pil' };
  const WHY = { city: 'easy in traffic', hwy: 'happy on the highway', rough: 'built for bad roads', fun: 'fun in corners', thump: 'has the thump', light: 'light and friendly', revvy: 'loves to rev', smooth: 'smooth and strong', pil: 'good with a passenger' };
  let ans = [];
  function score(b) { const [bud, where, feel, ht, pil] = ans, t = TAG[b.id] || ''; let s = 0;
    const band = { b1: [0, 1.15], b2: [1, 2.1], b3: [2, 4], b4: [4, 99] }[bud]; if (b.price < band[0] - .1 || b.price > band[1] + .15) return -99; if (b.price < band[0] || b.price > band[1]) s -= 1;
    if (t.includes(where)) s += 3; if (t.includes(feel)) s += 3; if (pil === 'pil' && t.includes('pil')) s += 1.5; if (pil === 'pil' && b.id === 'xsr') s -= 2;
    const lim = { short: 790, mid: 815, tall: 900 }[ht]; if (b.seat > lim) s -= (b.seat - lim) / 15; if (ht === 'tall' && b.kg < 125) s -= 1;
    if (where === 'city' && b.kg > 210) s -= 1.5; return s; }
  function render() {
    if (ans.length < Q.length) { const [q, os] = Q[ans.length]; box.innerHTML = `<p class="qn">Question ${ans.length + 1} of ${Q.length}</p><p class="q">${q}</p><div class="opts">${os.map(o => `<button type="button" class="opt" data-v="${o[2]}">${o[0]}${o[1] ? `<small>${o[1]}</small>` : ''}</button>`).join('')}</div>`; return; }
    const r = BK.map(b => [b, score(b)]).filter(x => x[1] > -50).sort((a, b) => b[1] - a[1]).slice(0, 3);
    box.innerHTML = `<div class="res">${r.map(([b], i) => { const t = (TAG[b.id] || '').split(' ').filter(x => ans.includes(x)).map(x => WHY[x]); return `<div class="res-c ${i ? '' : 'top'}"><span class="rk">${i ? 'Also try' : 'Your best match'}</span><h4>${b.name}</h4><p>${b.note}</p><p>${t.length ? 'Why: ' + t.join(', ') + '.' : 'A good all-round fit for your answers.'}</p><span class="pr">${b.ptxt} · seat ${b.seat} mm</span></div>`; }).join('')}</div><div class="ctl-row"><button type="button" class="btn ghost" id="fi-again">Start again</button><span style="font:400 14px var(--ui);color:#a9a294">Then test-ride all three. Your body will tell you more than any chart.</span></div>`;
  }
  box.addEventListener('click', e => { const o = e.target.closest('.opt'); if (o) { ans.push(o.dataset.v); render(); } if (e.target.id === 'fi-again') { ans = []; render(); } });
  render();
})();

/* ── Fig 16 · cost ── */
(() => {
  const sel = $('#co-b'); if (!sel) return;
  const list = BK.filter(b => b.price < 5); sel.innerHTML = list.map(b => `<option value="${b.id}" ${b.id === 'classic' ? 'selected' : ''}>${b.name}</option>`).join('');
  const kr = $('#co-kr'), dr = $('#co-dr'), yr = $('#co-yr');
  function draw() { const b = bk(sel.value), km = +kr.value, dp = +dr.value, y = +yr.value; $('#co-km').textContent = fmt(km); $('#co-dp').textContent = dp; $('#co-y').textContent = y;
    const onroad = b.price * 1e5 * 1.15, loan = onroad * (1 - dp / 100), r = .11 / 12, n = y * 12, emi = loan > 0 ? loan * r * (1 + r) ** n / ((1 + r) ** n - 1) : 0;
    const fuel = km / b.kmpl * 105, ins = (1200 + b.price * 1e5 * .02) / 12, svcPerKm = b.cc < 130 ? .35 : b.cc < 360 ? .6 : b.cc < 700 ? 1.0 : 2.5, tyrePerKm = b.cc < 130 ? .25 : b.cc < 360 ? .5 : b.cc < 700 ? .9 : 2, upkeep = km * (svcPerKm + tyrePerKm);
    const rows = [['Loan EMI', emi, '#8c1c13'], ['Petrol', fuel, '#d4a24c'], ['Insurance', ins, '#1f7a7f'], ['Service & tyres', upkeep, '#4b6cb7']], mx = Math.max(...rows.map(r => r[1]), 1), tot = rows.reduce((s, r) => s + r[1], 0);
    $('#co-bars').innerHTML = rows.map(r => `<div class="co-bar"><span>${r[0]}</span><span class="tr"><span class="fl" style="width:${r[1] / mx * 100}%;background:${r[2]}"></span></span><span class="vl">₹${fmt(Math.round(r[1] / 10) * 10)}</span></div>`).join('');
    $('#co-tot').innerHTML = `<b>₹${fmt(Math.round(tot / 100) * 100)}</b><span>per month, roughly</span><p>On-road price ≈ ₹${(onroad / 1e5).toFixed(2)} lakh. Petrol works out to ₹${(105 / b.kmpl).toFixed(1)} per km at about ${b.kmpl} km/l. ${emi ? `After ${y} year${y > 1 ? 's' : ''} the EMI ends and it costs ₹${fmt(Math.round((tot - emi) / 100) * 100)} a month.` : ''}</p>`; }
  [sel, kr, dr, yr].forEach(x => x.addEventListener('input', draw)); draw();
})();

/* ── Fig 17 · kit ── */
(() => {
  const box = $('#kit'); if (!box) return;
  const K = [
    ['ff', 'Full-face helmet', 'ISI + ECE 22.06, snug fit', 5000, 'p'], ['hf', 'Cheap half-face helmet', 'ISI only, no chin bar', 1200, 'x'], ['jk', 'Riding jacket', 'CE armour at shoulders, elbows', 6000, 'p'], ['gl', 'Riding gloves', 'palm sliders, knuckle armour', 1500, 'p'],
    ['bt', 'Riding boots', 'cover the ankle', 5000, 'p'], ['kn', 'Knee guards', 'strap-on, CE rated', 1200, 'p'], ['pt', 'Riding trousers', 'armoured, abrasion-resistant', 5000, 'p'], ['bp', 'Back protector', 'CE level 1 insert', 2500, 'p'],
    ['rn', 'Rain suit', 'for the monsoon', 1500, 'c'], ['bl', 'Balaclava', 'sweat and hygiene', 300, 'c'], ['tb', 'Tank bag', 'phone, wallet, snacks', 2000, 'c'], ['ic', 'Bluetooth intercom', 'talk and navigate', 4000, 't'], ['ac', 'Action camera', 'for the vlogs', 15000, 't'],
  ];
  box.innerHTML = K.map(k => `<label><input type="checkbox" value="${k[0]}"><span>${k[1]}<small>${k[2]}</small></span><span class="pr">₹${fmt(k[3])}</span></label>`).join('');
  function draw() { const on = $$('input:checked', box).map(i => i.value), has = x => on.includes(x), tot = K.filter(k => has(k[0])).reduce((s, k) => s + k[3], 0);
    const skin = '#c08a64', jk = has('jk'), pc = has('pt') ? '#2b2e33' : has('rn') ? '#3a5d8f' : '#4a6fa5', tc = jk ? '#8c1c13' : has('rn') ? '#f0c419' : '#e8e2d4', hc = has('gl') ? '#1a1a1a' : skin;
    const k = [];
    k.push(`<ellipse cx="110" cy="336" rx="70" ry="9" fill="#000" opacity=".12"/>`);
    k.push(limbO([94, 196], [90, 314], 34, 28, pc, 8), limbO([126, 196], [130, 314], 34, 28, pc, 8));
    if (has('pt')) k.push(`<path d="M92 214v40M128 214v40" stroke="#4a4f57" stroke-width="4"/>`);
    if (has('kn')) k.push(`<rect x="74" y="244" width="30" height="40" rx="10" fill="#1d1f23" stroke="${OUT}" stroke-width="3"/><rect x="116" y="244" width="30" height="40" rx="10" fill="#1d1f23" stroke="${OUT}" stroke-width="3"/><path d="M80 256h18M80 266h18M122 256h18M122 266h18" stroke="#4a4f57" stroke-width="3"/>`);
    if (has('bt')) k.push(`<path d="M72 288h34v34q0 10 -10 10h-34q-6 0 -4 -8l14 -8z" fill="#151515" stroke="${OUT}" stroke-width="3"/><path d="M148 288h-34v34q0 10 10 10h34q6 0 4 -8l-14 -8z" fill="#151515" stroke="${OUT}" stroke-width="3"/><path d="M76 300h28M116 300h28" stroke="#3a3e46" stroke-width="3"/>`);
    else k.push(`<path d="M76 316h26q4 16 -4 16h-30q-6 0 -2 -8z" fill="#f4f4f4" stroke="${OUT}" stroke-width="3"/><path d="M144 316h-26q-4 16 4 16h30q6 0 2 -8z" fill="#f4f4f4" stroke="${OUT}" stroke-width="3"/>`);
    k.push(limbO([80, 118], [62, 196], 26, 22, tc, 8), limbO([140, 118], [158, 196], 26, 22, tc, 8));
    if (jk) k.push(`<circle cx="72" cy="158" r="9" fill="#1d1f23"/><circle cx="148" cy="158" r="9" fill="#1d1f23"/>`);
    k.push(`<circle cx="60" cy="206" r="13" fill="${hc}" stroke="${OUT}" stroke-width="3"/><circle cx="160" cy="206" r="13" fill="${hc}" stroke="${OUT}" stroke-width="3"/>`);
    k.push(`<rect x="100" y="94" width="20" height="22" fill="${skin}" stroke="${OUT}" stroke-width="3"/>`);
    k.push(shape('M76 112Q110 100 144 112L152 202Q110 214 68 202Z', tc, 4));
    if (jk) k.push(`<path d="M110 108V204" stroke="#5a0f0a" stroke-width="3"/><path d="M74 112q8 -6 18 -4l-2 18q-10 2 -18 -2z M146 112q-8 -6 -18 -4l2 18q10 2 18 -2z" fill="#1d1f23"/><path d="M82 150h18M120 150h18" stroke="#f0c46a" stroke-width="3"/>`);
    else if (has('rn')) k.push(`<path d="M110 108V204" stroke="#9a7c0a" stroke-width="3"/>`);
    else k.push(`<path d="M98 108q12 10 24 0" stroke="#bdb4a2" stroke-width="3" fill="none"/>`);
    if (has('bp')) k.push(`<rect x="96" y="120" width="28" height="72" rx="8" fill="none" stroke="#d4a24c" stroke-width="3" stroke-dasharray="6 4"/>`);
    const helmet = has('ff') ? 'ff' : has('hf') ? 'hf' : '';
    if (helmet === 'ff') k.push(`<circle cx="110" cy="70" r="36" fill="#d0391f" stroke="${OUT}" stroke-width="4"/><path d="M84 62q26 -12 52 0v18q-26 8 -52 0z" fill="#1d2735" stroke="${OUT}" stroke-width="3"/><path d="M90 60q10 -4 20 -4" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/><path d="M92 92q18 10 36 0" stroke="${OUT}" stroke-width="3" fill="none"/><path d="M80 48q30 -26 60 0" stroke="#fff" stroke-width="4" opacity=".3" fill="none"/>`);
    else if (helmet === 'hf') k.push(`<circle cx="110" cy="76" r="24" fill="${skin}" stroke="${OUT}" stroke-width="3"/><circle cx="102" cy="76" r="2.5" fill="${OUT}"/><circle cx="118" cy="76" r="2.5" fill="${OUT}"/><path d="M104 88q6 4 12 0" stroke="${OUT}" stroke-width="2.5" fill="none"/><path d="M80 70a30 32 0 0 1 60 0z" fill="#f0c46a" stroke="${OUT}" stroke-width="4"/><path d="M84 70l-4 18M136 70l4 18" stroke="${OUT}" stroke-width="3"/>`);
    else k.push(`<circle cx="110" cy="74" r="26" fill="${skin}" stroke="${OUT}" stroke-width="3"/><path d="M84 70q4 -30 30 -28q24 2 22 26q-10 -14 -28 -14q-14 0 -24 16z" fill="#2a1d14"/><circle cx="102" cy="78" r="2.5" fill="${OUT}"/><circle cx="118" cy="78" r="2.5" fill="${OUT}"/><path d="M104 90q6 4 12 0" stroke="${OUT}" stroke-width="2.5" fill="none"/>`);
    if (has('bl') && helmet === 'ff') k.push(`<path d="M94 96h32" stroke="#222" stroke-width="6"/>`);
    if (has('ic')) k.push(`<rect x="66" y="64" width="12" height="18" rx="4" fill="#141414"/>`);
    if (has('ac')) k.push(`<rect x="102" y="26" width="16" height="12" rx="3" fill="#141414"/><circle cx="110" cy="32" r="3" fill="#6a8fb0"/>`);
    if (has('tb')) k.push(`<rect x="150" y="300" width="56" height="32" rx="8" fill="#2b2e33" stroke="${OUT}" stroke-width="3"/><path d="M156 310h44" stroke="#4a4f57" stroke-width="3"/>`);
    $('#kit-svg').innerHTML = k.join('');
    let grade, cls = ''; const core = ['jk', 'gl'].every(has) && helmet === 'ff';
    if (!helmet) grade = 'No helmet. That\'s illegal in India and the single biggest risk you can take. Start there.';
    else if (helmet === 'hf') grade = 'A half-face helmet leaves your chin and face exposed, where a big share of crash impacts land. Go full-face.';
    else if (!core) grade = 'Good helmet. Now add a jacket with armour and gloves: your shoulders, elbows and hands hit first.';
    else if (!has('bt') && !has('kn')) grade = 'Solid core kit. Boots or knee guards next: ankles and knees are the usual broken bits.';
    else grade = 'Properly kitted. ATGATT! Anything else is comfort or toys.';
    if ((has('ac') || has('ic')) && !core) grade += ' (Skip the gadgets until the protection is sorted.)';
    if (tot > 20000) { cls = 'over'; grade += ` You're ₹${fmt(tot - 20000)} over budget.`; }
    $('#kit-sum').innerHTML = `<b class="${cls}">₹${fmt(tot)}</b><p>${grade}</p>`; }
  box.addEventListener('change', draw); draw();
})();

/* ── Fig 18 · lingo + quiz ── */
(() => {
  const box = $('#lingo'); if (!box) return;
  const W = [
    ['Thump', 'The slow, round beat of a big single-cylinder engine. The Royal Enfield sound.'], ['Torquey', 'Pulls hard from low revs. You don\'t need to change down to overtake.'], ['Revvy', 'Loves high rpm and makes its power near the top. Rewards wringing it out.'], ['Redline', 'The maximum safe engine speed, marked red on the tachometer.'],
    ['Pillion', 'Your passenger, and the seat they sit on.'], ['ATGATT', 'All The Gear, All The Time. Helmet, jacket, gloves, boots, every ride.'], ['Squid', 'A reckless rider in shorts and slippers, usually doing wheelies in traffic. Don\'t be one.'], ['Chicken strips', 'The unused strip at the edges of a tyre, showing how little you lean. Riders tease each other about them.'],
    ['Countersteering', 'Push the right bar to go right. How every bike actually turns above walking pace.'], ['Engine braking', 'Slowing down by closing the throttle or changing down, letting the engine hold you back.'], ['Wheelie / stoppie', 'Front wheel in the air when accelerating; rear wheel in the air when braking. Leave both to stunt riders.'], ['Naked', 'A bike with no fairing; the engine is on show. Also called a roadster or streetfighter.'],
    ['Fairing', 'The plastic body around the front of a sport or touring bike that pushes the wind around you.'], ['Ride-by-wire', 'An electronic throttle: the grip sends a signal to a computer instead of pulling a cable.'], ['Quickshifter', 'Lets you change gear without the clutch by cutting the engine for a split second.'], ['Vibes', 'Vibrations through the bars, pegs and seat. "Buzzy at 100" means vibes at highway speed.'],
    ['Highside', 'The scary crash: the rear tyre slides, suddenly grips, and throws you over the top.'], ['Iron Butt', 'Riding very long distances, like 1,600 km in 24 hours, as a challenge.'], ['Ride-out', 'A group ride, usually early Sunday morning, ending at a dhaba or a chai stall.'], ['Breaking in', 'The first 500–1,000 km on a new engine, ridden gently with varied revs.'],
  ];
  box.innerHTML = W.map(w => `<button type="button" class="lw" aria-label="${w[0]}: tap to flip"><span class="lw-in"><span class="lw-f"><b${w[0].length > 11 ? ' class="sm"' : ''}>${w[0]}</b></span><span class="lw-b">${w[1]}</span></span></button>`).join('');
  box.addEventListener('click', e => { const c = e.target.closest('.lw'); if (c) c.classList.toggle('flip'); });
  const Q = [['"It pulls in fifth from 40 km/h without complaining."', 'Torquey', ['Revvy', 'Torquey', 'Squid', 'Redline']], ['Your passenger.', 'Pillion', ['Pillion', 'Fairing', 'Highside', 'Naked']], ['The engine size, the volume the pistons sweep.', 'Displacement (cc)', ['Torque', 'Displacement (cc)', 'Wheelbase', 'Preload']], ['To turn right at 60 km/h, you briefly push the...', 'Right handlebar', ['Left handlebar', 'Right handlebar', 'Rear brake', 'Gear lever']], ['Stops a wheel locking when you panic-brake.', 'ABS', ['CBS', 'ABS', 'USD', 'VVA']], ['The tyre code 120/80-18: what is "18"?', 'Rim size in inches', ['Width in cm', 'Load index', 'Rim size in inches', 'Speed rating']]];
  const qb = $('#quiz'); let i = 0, sc = 0;
  function render() { if (i >= Q.length) { qb.innerHTML = `<p class="qk">Result</p><p class="qq">${sc} out of ${Q.length}. ${sc === Q.length ? 'Welcome to the chai stop.' : sc >= 4 ? 'You can hold your own on a ride-out.' : 'Flip a few more cards and try again.'}</p><button type="button" class="btn" id="qz-again">Again</button>`; return; }
    const q = Q[i]; qb.innerHTML = `<p class="qk">Chai-stop quiz · ${i + 1} of ${Q.length}</p><p class="qq">${q[0]}</p><div class="qo">${q[2].map(o => `<button type="button">${o}</button>`).join('')}</div>`; }
  qb.addEventListener('click', e => { if (e.target.id === 'qz-again') { i = 0; sc = 0; render(); return; } const b = e.target.closest('.qo button'); if (!b || qb.dataset.lock) return; const ok = b.textContent === Q[i][1]; if (ok) sc++; b.classList.add(ok ? 'ok' : 'no'); if (!ok) $$('.qo button', qb).find(x => x.textContent === Q[i][1]).classList.add('ok'); qb.dataset.lock = 1; setTimeout(() => { delete qb.dataset.lock; i++; render(); }, 900); });
  render();
})();

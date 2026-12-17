/* lrn · No.48 · Green Forest: figures 9–17 and the quiz. Helpers come from gf.js (window.GF). */
(() => {
'use strict';
const { $, $$, RM, esc, clamp, lerp, TAU, ease, seeded, store, pal, F, fnt, MEN, mk, loop, once, tween, label, segs, grove } = window.GF;

/* ════ FIG 9: the craft curve ════ */
(() => {
  const o = mk('craftcv', { mh: 320 }), r1 = $('#r-craft'), r2 = $('#r-days'), rd = $('#craft-read'); if (!r1) return;
  // illustrative: effective practice = hours × retention (gaps between sessions leak skill); mild plateaus every ~500 effective hours
  const ret = d => 1 - .075 * (7 - d);
  const skill = h => { const P = 220, e = h - .32 * P * Math.sin(TAU * h / P) / TAU; return 100 * (1 - Math.exp(-e / 640)); };
  const curve = (hpd, d) => { const perYear = hpd * d * 52 * ret(d); const pts = []; for (let i = 0; i <= 120; i++) { const y = i / 120 * 5; pts.push([y, skill(perYear * y)]); } return pts; };
  const yearsTo = (pts, lvl) => { const p = pts.find(q => q[1] >= lvl); return p ? p[0] : null; };
  const fy = y => y == null ? 'more than 5 years' : y < 1 ? Math.max(1, Math.round(y * 12)) + ' months' : (Math.round(y * 10) / 10) + ' years';
  let anim = 1;
  o.draw = () => {
    const { c, W, H, sm } = o, P = o.P = pal(o.cv), hpd = +r1.value, d = +r2.value;
    $('#o-craft').textContent = (hpd < 1 ? Math.round(hpd * 60) + ' min' : hpd + ' h'); $('#o-days').textContent = d + '/7';
    c.clearRect(0, 0, W, H);
    const X0 = sm ? 36 : 52, X1 = W - 18, Y0 = H - 34, Y1 = 18, sx = y => X0 + y / 5 * (X1 - X0), sy = v => Y0 - v / 100 * (Y0 - Y1);
    const LV = [[50, 'competent'], [75, 'really good'], [88, 'top of your team']];
    LV.forEach(([v, n]) => { c.strokeStyle = P.grid2; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(X0, sy(v)); c.lineTo(X1, sy(v)); c.stroke(); c.setLineDash([]); c.font = fnt(600, 11.5); c.fillStyle = P.mute; c.textAlign = 'left'; c.fillText(n, X0 + 8, sy(v) - 6); });
    c.strokeStyle = P.grid2; c.beginPath(); c.moveTo(X0, Y1); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
    c.font = fnt(500, 11, F.mono); c.fillStyle = P.mute; c.textAlign = 'center'; for (let y = 0; y <= 5; y++) c.fillText(y ? 'year ' + y : 'now', clamp(sx(y), X0 + 16, X1 - 22), H - 12);
    c.save(); c.translate(14, (Y0 + Y1) / 2); c.rotate(-Math.PI / 2); c.fillText('skill (illustrative)', 0, 0); c.restore();
    const cmp = curve(4, 1), mine = curve(hpd, d), n = Math.round(120 * anim);
    c.strokeStyle = P.c; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); cmp.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(sx(p[0]), sy(p[1])) : c.moveTo(sx(p[0]), sy(p[1]))); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.a; c.lineWidth = 3.5; c.beginPath(); mine.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(sx(p[0]), sy(p[1])) : c.moveTo(sx(p[0]), sy(p[1]))); c.stroke(); c.lineWidth = 1;
    if (anim >= 1) { const e1 = mine[120], e2 = cmp[120]; const close = Math.abs(e1[1] - e2[1]) < 7; label(c, 'you: ' + Math.round(e1[1]), sx(5), sy(e1[1]) + (close && e1[1] < e2[1] ? 18 : -12), P.a, 'right'); label(c, '4 h, once a week: ' + Math.round(e2[1]), sx(5), sy(e2[1]) + (close && e2[1] <= e1[1] ? 18 : -12), P.c, 'right'); }
    const wk = hpd * d, y75 = yearsTo(mine, 75), c75 = yearsTo(cmp, 75);
    rd.innerHTML = `${fmtH(hpd)} on ${d} days a week is <b>${Math.round(wk * 10) / 10} hours a week</b>. In this model you reach "really good" in <b>${fy(y75)}</b>, against ${fy(c75)} for one 4-hour weekend session (the dashed line, same-ish total time, more forgetting in between). ${hpd <= 1 && d >= 5 ? 'Small and daily is the Fu Shize way: unglamorous, unstoppable.' : hpd >= 3 ? 'Big doses work if you can sustain them; most people can\'t past a few months.' : ''}`;
  };
  const fmtH = h => h < 1 ? Math.round(h * 60) + ' minutes' : h === 1 ? 'One hour' : h + ' hours';
  [r1, r2].forEach(r => r.addEventListener('input', () => { anim = 1; o.draw(); }));
  once(o.cv, () => { anim = 0; tween(1600, t => { anim = t; o.draw(); }); });
  o.draw();
})();

/* ════ FIG 10: phases of opening up ════ */
(() => {
  const cv = $('#mooncv'), rg = $('#r-moon'), txt = $('#moon-txt'), rd = $('#moon-read'); if (!cv) return;
  const c = cv.getContext('2d'); const S = [
    ['Stranger', .06, ['Your name, your work in one line', 'Light opinions: food, cricket, the weather in Bengaluru', 'Curiosity about them'], ['Family problems, money, exes, fears']],
    ['Acquaintance', .25, ['What you\'re into and why', 'Where you grew up, a funny story', 'Mild frustrations ("this week\'s been long")'], ['Deep worries, anything you\'d regret them repeating']],
    ['Colleague / classmate', .45, ['Your goals and what you\'re learning', 'A real but bounded struggle ("I\'m nervous about this review")', 'A little of your family and life'], ['Complaints about other colleagues, private health or money details']],
    ['Friend', .72, ['What actually scares you', 'Family mess, in outline', 'Asking for help, and offering it'], ['Very little: just match the pace they share at']],
    ['Partner / closest people', .96, ['The old wounds and why you are how you are', 'Money, plans, fears for the future', 'The parts you\'re not proud of'], ['Nothing is off-limits, but some things are better said calmly, not at 2 a.m. mid-fight']]
  ];
  let cur = 0, shown = 0;
  function moon(f) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 300; cv.width = W * dpr; cv.height = W * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = pal(cv), cx = W / 2, cy = W / 2, R = W * .38; c.clearRect(0, 0, W, W);
    const g = c.createRadialGradient(cx, cy, R * .8, cx, cy, R * 1.5); g.addColorStop(0, `rgba(255,213,107,${.25 * f})`); g.addColorStop(1, 'rgba(255,213,107,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    c.fillStyle = '#23264f'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    // lit part: right side lit, terminator ellipse; f = illuminated fraction 0..1
    const k = 1 - 2 * f; // +1 new, -1 full
    c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = k > 0 ? '#23264f' : '#fff4cf'; c.beginPath(); c.ellipse(cx, cy, Math.max(.5, Math.abs(k) * R), R, 0, 0, TAU); c.fill();
    const r = seeded(5); c.fillStyle = 'rgba(180,170,140,.25)'; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * R * .75, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; c.beginPath(); c.arc(x, y, 4 + r() * 12, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  }
  function draw() {
    const s = S[cur]; $('#o-moon').textContent = s[0];
    txt.innerHTML = `<h4>${s[0]}</h4><b style="font:700 12px var(--mono);text-transform:uppercase;letter-spacing:.08em">Fits here</b><ul>${s[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><b class="no" style="font:700 12px var(--mono);text-transform:uppercase;letter-spacing:.08em">Can wait</b><ul>${s[3].map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    rd.innerHTML = `About <b>${Math.round(s[1] * 100)}%</b> lit. ${cur < 2 ? 'Early on, share lightly and stay curious; the goal is to be pleasant and real, not fully known.' : cur < 4 ? 'This is where most closed-off men stall. Match their sharing, one notch at a time.' : 'Full moon. It still took every phase before it to get here safely.'}`;
    const from = shown, to = s[1]; tween(500, t => { shown = lerp(from, to, ease(t)); moon(shown); });
  }
  rg.addEventListener('input', () => { cur = +rg.value; draw(); });
  addEventListener('resize', () => moon(shown));
  draw();
})();

/* ════ FIG 11: peel the tangerine ════ */
(() => {
  const svg = $('#tang'), card = $('#tang-card'), rd = $('#tang-read'); if (!svg) return;
  const H = [
    ['Save her the best piece', 'As a boy, he brings Ae-sun fish from his own family\'s table when no one at home is feeding her properly.', 'Notice who isn\'t eating well this week (a flatmate, a parent, a junior) and cook or order for them.'],
    ['Turn up, daily', 'His love is not an event. It is decades of being there in the ordinary hours.', 'Pick one person and one fixed daily touchpoint: the 9 p.m. call, the morning chai, the walk.'],
    ['Quit what hurts the family', 'He endures an abusive captain on a squid boat for the money, and leaves when Ae-sun tells him the price is too high.', 'Name one thing you tolerate "for the family" that is actually costing them you. Make a plan to change it.'],
    ['Put their names on it', 'His boat is named Geum Eun Dong, after his three children.', 'Build something with your people in mind: a savings goal labelled for your sister\'s fees, a trip fund for your parents.'],
    ['Bet on their education', 'The family sells their house so their daughter can study in Tokyo.', 'Pay for one course, book or exam fee for someone younger than you.'],
    ['Back her dream like yours', 'Ae-sun wanted to be a poet. Late in life, she publishes.', 'Ask the person you love what they wanted to be at 12. Then help them take one step.'],
    ['Choose the family you\'re making', 'When elders pushed their daughter toward the hard diving life Ae-sun had escaped, the couple moved out.', 'Respect your elders, and still protect your partner and children from pressure, kindly and clearly.'],
    ['Grieve together', 'They lose a child. They carry it as two, not each alone.', 'When something hurts your family, sit with them in it. Don\'t vanish into work.'],
    ['Do the unglamorous work', 'Athlete, deckhand, fisherman, restaurant owner. Nothing beneath him if it feeds them.', 'Do one chore at home that you usually leave for your mother or partner, every week, without being asked.'],
    ['Feed broken hearts', 'One of Netflix\'s own clips is simply food for a heartbroken daughter.', 'When someone you love is sad, skip the speech. Show up with their favourite thing to eat.']
  ];
  const N = H.length, R = 118, open = new Set(store.get('tang', []));
  let s = `<defs><radialGradient id="tg" cx="40%" cy="35%"><stop offset="0" stop-color="#ffc067"/><stop offset=".7" stop-color="#ff9a2e"/><stop offset="1" stop-color="#e5730f"/></radialGradient><radialGradient id="pith" cx="50%" cy="50%"><stop offset="0" stop-color="#fff7e6"/><stop offset="1" stop-color="#ffe2b0"/></radialGradient></defs>`;
  s += `<circle r="${R + 22}" fill="url(#tg)" id="peel" opacity="1"/>`;
  for (let i = 0; i < N; i++) {
    const a0 = i / N * TAU - Math.PI / 2 + .02, a1 = (i + 1) / N * TAU - Math.PI / 2 - .02, am = (a0 + a1) / 2;
    const p = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    s += `<g class="seg" data-i="${i}" data-a="${am}" role="button" tabindex="0" aria-label="${esc(H[i][0])}"><path d="M ${p(a0, 8)} L ${p(a0, R)} A ${R} ${R} 0 0 1 ${p(a1, R)} L ${p(a1, 8)} Z" fill="#ffab3d" stroke="#fff3dc" stroke-width="3"/><path d="M ${p(am - .12, 30)} Q ${p(am, R * .7)} ${p(am + .12, 30)}" fill="none" stroke="#ffd59a" stroke-width="2" opacity=".7"/><text x="${(Math.cos(am) * R * .66).toFixed(1)}" y="${(Math.sin(am) * R * .66 + 5).toFixed(1)}" text-anchor="middle" font-family="Victor Mono,monospace" font-weight="700" font-size="14" fill="#7a3a06">${i + 1}</text></g>`;
  }
  s += `<circle r="10" fill="url(#pith)"/><path d="M0 -${R + 20} q 10 -22 34 -26 q -8 18 -34 26" fill="#4f9a3a"/>`;
  svg.innerHTML = s;
  const peel = $('#peel', svg);
  function show(i) {
    const h = H[i]; card.innerHTML = `<span style="font:700 12px var(--mono);color:var(--figmute);letter-spacing:.1em">SEGMENT ${i + 1} OF ${N}</span><h4>${esc(h[0])}</h4><p>${esc(h[1])}</p><p class="try">try: ${esc(h[2])}</p>`;
    rd.innerHTML = `<b>${open.size} of ${N}</b> segments peeled.${open.size === N ? ' That\'s the whole fruit: ten small habits, none of them dramatic, held for a lifetime.' : ''}`;
  }
  function place() { $$('.seg', svg).forEach(g => { const i = +g.dataset.i, a = +g.dataset.a, on = open.has(i); g.style.transform = on ? `translate(${Math.cos(a) * 26}px,${Math.sin(a) * 26}px)` : ''; g.style.opacity = on ? '.88' : '1'; }); peel.setAttribute('opacity', open.size ? Math.max(0, 1 - open.size / 2).toFixed(2) : '1'); }
  $$('.seg', svg).forEach(g => { const go = () => { const i = +g.dataset.i; open.add(i); store.set('tang', [...open]); place(); show(i); }; g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  place();
  card.innerHTML = `<h4>A tangerine, ten segments</h4><p>Tap any segment. The peel comes off as you go.</p>`;
  rd.innerHTML = open.size ? `<b>${open.size} of ${N}</b> segments peeled.` : 'Nothing peeled yet.';
})();

/* ════ FIG 12: seventy years on Jeju ════ */
(() => {
  const tl = $('#tl'), body = $('#tl-body'); if (!tl) return;
  const S = [
    ['Childhood', 'The fish', 'Born around 1950 on a poor Jeju island, Gwan-sik loves Ae-sun from boyhood. While she is neglected at home, he quietly brings her fish from his own family\'s table.', 'Love starts as noticing who is hungry.', false],
    ['Youth', 'The athlete', 'He is a gifted young athlete with a promising future in sport, and he gives that path up. The life he chooses is smaller, harder, and built around her.', 'Choosing someone sometimes costs a dream. Choose with your eyes open, and don\'t charge them for it later.', false],
    ['Early marriage', 'The bad boat', 'To earn for the family he works on a squid-fishing boat under a captain who abuses him. He endures it, until Ae-sun urges him to quit, and he does.', 'Providing includes protecting yourself. A broken man can\'t carry anyone.', false],
    ['Their own boat', 'Gold, silver, bronze', 'Ae-sun\'s grandmother buys him a boat of his own. He names it Geum Eun Dong, after Geum-myeong, Eun-myeong and Dong-myeong.', 'Whatever you build, build it with their names on it.', false],
    ['Loss', 'Two of three', 'The family loses one of their three children. The show does not let either parent carry it alone.', 'In grief, stay in the room.', false],
    ['The daughter', 'The house', 'To pay for Geum-myeong\'s exchange study at the University of Tokyo, the couple sell their house. She grows up to found her own company and narrates the whole story.', 'Spend on what compounds: their education, their confidence.', false],
    ['Later years', 'The restaurant', 'The fisherman becomes a restaurant owner with Ae-sun. Not glamorous, often hard, done together.', 'Reinvent your work as many times as the family needs.', false],
    ['The end', 'A poet, finally', 'Gwan-sik dies in the final episode. Ae-sun, who began publishing poems in her sixties, releases a collection in her seventies titled with the Jeju words for "you\'ve worked so hard", and teaches poetry to elderly people.', 'A good man\'s life keeps working after he\'s gone, in the people he made room for.', true]
  ];
  tl.innerHTML = S.map((s, i) => `<button type="button" data-i="${i}">${esc(s[0])}</button>`).join('');
  function show(i) {
    $$('button', tl).forEach((b, k) => b.classList.toggle('on', k === i)); const s = S[i];
    body.innerHTML = `<div><h4>${esc(s[1])}</h4><p${s[4] ? ' class="spoil"' : ''}>${s[4] ? '<span class="spoil-tag">spoiler · tap</span>' : ''}${esc(s[2])}</p></div><div><p class="tl-lesson">${esc(s[3])}</p><div class="row"><button type="button" class="btn" id="tl-prev" ${i ? '' : 'disabled'}>← Earlier</button><button type="button" class="btn pri" id="tl-next" ${i < S.length - 1 ? '' : 'disabled'}>Later →</button></div></div>`;
    $('.spoil', body)?.addEventListener('click', e => e.currentTarget.classList.add('open'));
    $('#tl-prev').addEventListener('click', () => show(Math.max(0, i - 1))); $('#tl-next').addEventListener('click', () => show(Math.min(S.length - 1, i + 1)));
  }
  $$('button', tl).forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
  show(0);
})();

/* ════ FIG 13: the rings ════ */
(() => {
  const svg = $('#rings'), txt = $('#rings-txt'); if (!svg) return;
  const R = [
    ['You', 'Body, craft, money, rest', { s: 'Runs a bar and a team. Has a life that doesn\'t revolve around anyone.', j: 'Works relentlessly; neglects his own worth. The one ring he gets wrong.', f: 'Brilliant at his craft; has to learn not to hide inside it.', g: 'Rarely puts himself first. His lesson for us is the opposite: refill the cup.' }, 'One deep block on your craft, three workouts, one evening with nothing scheduled.'],
    ['Partner', 'The person you choose', { s: 'Teases her, protects her, waits for her, never makes his help a debt.', j: 'Clear about what he wants once he chooses; steady, warm, on time.', f: 'Learns to let her in instead of keeping her at a polite distance.', g: 'Seventy years of turning up: food, work, standing beside her, backing her dream.' }, 'Ask one real question a day and listen to the whole answer.'],
    ['Family', 'Parents, siblings, the elders', { s: 'Bickers with his younger sister constantly, and is unmistakably on her side.', j: 'Pays for a father whose past he has every reason to resent.', f: 'His wounds are partly family wounds; his arc is about not letting them close him forever.', g: 'Builds the family around a simple rule: they come first.' }, 'Turn the 9 p.m. "sab theek" call into ten real minutes.'],
    ['Friends', 'The people you chose before her', { s: 'Co-owns a business with his school and college friends. Loyal, mocking, there.', j: 'Easy roommate, shares the load, takes teasing well.', f: 'Few friends, deep ones.', g: 'Shows up for neighbours and fellow fishermen in hard years.' }, 'Message the friend who has gone quiet. Not "hi", an actual plan.'],
    ['Work', 'Bosses, peers, juniors', { s: 'Leads a team at a games company: demanding, funny, fair.', j: 'Reliable under pressure; does the job without making his struggle everyone\'s problem.', f: 'Respected for competence; says less, delivers more.', g: 'Works hard under bad bosses, then has the courage to leave one.' }, 'Under-promise one deadline and beat it. Credit a junior in public.'],
    ['Strangers', 'Waiters, guards, drivers, the internet', { s: 'His sharpness is for equals; he doesn\'t punch down.', j: 'Polite and easy with everyone.', f: 'Reserved, but never rude.', g: 'Kind in the plain way of village life: help first, ask later.' }, 'Learn the name of one person who serves you every day, and use it.']
  ];
  const COLS = ['#9be15d', '#ff8a7a', '#ffd166', '#7cc6ff', '#c7b2ff', '#8ea996'];
  let s = ''; for (let i = R.length - 1; i >= 0; i--) { const r = 22 + i * 22; s += `<circle class="ring" data-i="${i}" r="${r}" fill="${COLS[i]}" fill-opacity="${i ? .16 : .55}" stroke="${COLS[i]}" stroke-width="2"/>`; }
  for (let i = 0; i < R.length; i++) s += `<text x="0" y="${i ? -(22 + i * 22) + 15 : 4}" text-anchor="middle" font-family="Onest,sans-serif" font-size="${i ? 10.5 : 11}" font-weight="700" fill="#e7f3df" pointer-events="none">${R[i][0]}</text>`;
  svg.innerHTML = s;
  function show(i) {
    $$('.ring', svg).forEach(c => { const k = +c.dataset.i; c.setAttribute('fill-opacity', k === i ? .6 : k ? .12 : .3); });
    const r = R[i];
    txt.innerHTML = `<h4 style="font:900 28px/1.1 var(--disp);margin:0 0 4px;color:${COLS[i]}">${r[0]}</h4><p style="margin:0 0 10px;color:var(--figmute);font:500 14px var(--ui)">${r[1]}</p><table><tbody>${['s', 'j', 'f', 'g'].map(k => `<tr><th style="color:${MEN[k].col}">${MEN[k].short}</th><td>${esc(r[2][k])}</td></tr>`).join('')}<tr><th class="you">You, this week</th><td class="you">${esc(r[3])}</td></tr></tbody></table>`;
  }
  $$('.ring', svg).forEach(c => c.addEventListener('click', () => show(+c.dataset.i)));
  show(1);
})();

/* ════ FIG 14: the humour map ════ */
(() => {
  const el = $('#heat'), rd = $('#heat-read'); if (!el) return;
  const COLS = ['Strangers', 'Work', 'Friends', 'Partner', 'Crisis'];
  const D = {
    s: [[2, 'Dry, a little aloof; jokes are short and sparing.'], [3, 'Sharp banter with his team; keeps it fair.'], [5, 'Non-stop mockery with his friends. Affection, in their dialect.'], [4, 'Teases her constantly, and stops the second she\'s hurting.'], [0, 'No jokes. Just there.']],
    j: [[2, 'Friendly, easy, smiles a lot.'], [2, 'Pleasant, not the class clown.'], [4, 'Playful, takes teasing well, gives some back.'], [4, 'Flirty, gentle teasing with a smile.'], [1, 'Maybe one soft line to break the tension. Then quiet.']],
    f: [[0, 'Barely speaks. Polite.'], [1, 'Bone-dry, easily missed.'], [2, 'Deadpan with the few he trusts.'], [2, 'Rare, dry, all the more effective for it.'], [0, 'Calm and practical.']],
    g: [[1, 'Shy. Warm smile instead of a joke.'], [1, 'Gets on with it.'], [2, 'Easy laughter with friends and neighbours.'], [2, 'Humour as tenderness: small, private.'], [0, 'Steady. Food, presence, no words wasted.']]
  };
  let me = store.get('heat', [2, 2, 3, 3, 0]), cur = null;
  const col = v => { const t = v / 5; return `rgb(${Math.round(lerp(40, 155, t))},${Math.round(lerp(60, 225, t))},${Math.round(lerp(55, 93, t))})`; };
  function render() {
    let h = `<div></div>${COLS.map((c, i) => `<div class="h"><span class="lg">${c}</span><span class="sh">${['Strangr', 'Work', 'Friends', 'Partner', 'Crisis'][i]}</span></div>`).join('')}`;
    ['s', 'j', 'f', 'g'].forEach(k => { h += `<div class="rh" style="color:${MEN[k].col}">${MEN[k].short}</div>` + D[k].map((d, i) => `<button type="button" data-k="${k}" data-i="${i}" style="background:${col(d[0])}" aria-label="${MEN[k].short}, ${COLS[i]}: ${d[0]} of 5">${d[0]}</button>`).join(''); });
    h += `<div class="rh" style="color:#fff">You</div>` + me.map((v, i) => `<button type="button" data-k="me" data-i="${i}" style="background:${col(v)};outline:2px dashed #ffffff66" aria-label="You, ${COLS[i]}: ${v} of 5, click to change">${v}</button>`).join('');
    el.innerHTML = h;
    $$('button', el).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k, i = +b.dataset.i;
      if (k === 'me') { me[i] = (me[i] + 1) % 6; store.set('heat', me); cur = 'me' + i; render(); read('me', i); return; }
      cur = k + i; render(); read(k, i);
    }));
    if (cur) $$('button', el).find(b => b.dataset.k + b.dataset.i === cur)?.classList.add('on');
  }
  function read(k, i) {
    if (k === 'me') { const v = me[i]; const avg = ['s', 'j', 'f', 'g'].reduce((s, m) => s + D[m][i][0], 0) / 4; rd.innerHTML = `You set <b>${COLS[i]}</b> to <b>${v}</b>; the four men average <b>${avg.toFixed(1)}</b> there. ${i === 4 && v > 1 ? 'In a crisis all four go almost silent. Jokes can wait.' : v - avg > 2 ? 'Well above them: check that your humour is landing as warmth here, not noise.' : avg - v > 2 ? 'Well below: a little more lightness here would make you easier to be around.' : 'Close to the forest.'}`; return; }
    rd.innerHTML = `<b style="color:${MEN[k].col}">${MEN[k].name}</b> · ${COLS[i]} · <b>${D[k][i][0]}/5</b>. ${esc(D[k][i][1])}`;
  }
  render();
})();

/* ════ FIG 15: pick your season ════ */
(() => {
  const el = $('#fit'); if (!el) return;
  const PAL = {
    frost: [['#1c1f26', 'charcoal'], ['#3b4452', 'slate'], ['#e9eef3', 'ice white'], ['#8a6a50', 'tan suede']],
    summer: [['#f6f1e7', 'off-white'], ['#a9c9e6', 'sky blue'], ['#c9b59a', 'stone'], ['#33465e', 'denim']],
    moon: [['#101219', 'black'], ['#4a4f5c', 'graphite'], ['#c7c9cf', 'silver grey'], ['#1f2b44', 'midnight']],
    tang: [['#f4ede2', 'cream'], ['#6b7a4f', 'olive'], ['#a4572a', 'rust'], ['#2d4a5a', 'sea blue']]
  };
  const D = {
    frost: {
      office: [['Top', 'Fine-knit black or charcoal polo, or a crisp white shirt'], ['Bottom', 'Slim charcoal trousers, cropped to just touch the shoe'], ['Layer', 'Unstructured slate blazer for client days'], ['Shoes', 'Black leather derbies or minimal white leather sneakers'], ['Detail', 'One good steel watch; nothing else'], 'Severe, clean, a bit unapproachable, which makes the warm moments land.'],
      date: [['Top', 'Black crew-neck tee, very well fitted'], ['Bottom', 'Dark grey or black straight jeans'], ['Layer', 'Overshirt in charcoal (a jacket only if it\'s actually cold)'], ['Shoes', 'Tan suede chelseas or clean white sneakers'], ['Detail', 'A light woody scent, applied twice, not five times'], 'Looks effortless, reads as "has his life together".'],
      weekend: [['Top', 'Grey marl hoodie or a heavy white tee'], ['Bottom', 'Black joggers that taper, or relaxed chinos'], ['Layer', 'Bomber in slate, for evenings'], ['Shoes', 'All-white or all-black sneakers, cleaned'], ['Detail', 'Cap only if your hair needs a day off'], 'The off-duty bar-owner look: relaxed but never sloppy.'],
      family: [['Top', 'Charcoal or black kurta with a mandarin collar'], ['Bottom', 'Ivory churidar or slim trousers'], ['Layer', 'Slate Nehru jacket for the evening function'], ['Shoes', 'Black or tan mojaris, or loafers'], ['Detail', 'Silver or steel; skip the heavy gold'], 'Monochrome at an Indian wedding instantly looks expensive.']
    },
    summer: {
      office: [['Top', 'Pale blue or white oxford shirt, sleeves rolled once'], ['Bottom', 'Stone chinos'], ['Layer', 'Navy knit cardigan or a light cotton blazer'], ['Shoes', 'White leather sneakers or brown loafers'], ['Detail', 'Canvas or leather strap watch; a backpack that isn\'t falling apart'], 'Approachable, fresh, the colleague everyone asks for help.'],
      date: [['Top', 'White tee under an open light-blue shirt'], ['Bottom', 'Mid-wash straight jeans'], ['Layer', 'None needed in Indian weather; a light cardigan for AC rooms'], ['Shoes', 'Clean canvas sneakers'], ['Detail', 'Fresh haircut, neat nails: summer boy energy is grooming'], 'Soft colours read as kind and safe; that\'s the Hidden Love appeal.'],
      weekend: [['Top', 'Oversized white or pastel tee'], ['Bottom', 'Denim or stone shorts above the knee, or loose chinos'], ['Layer', 'Short-sleeve camp-collar shirt, open'], ['Shoes', 'Basketball sneakers or slides for the court'], ['Detail', 'A cap, sunscreen, water bottle: very Duan Jiaxu at the court'], 'Sporty and sunny. Keep the whites actually white.'],
      family: [['Top', 'Sky-blue or off-white cotton-silk kurta'], ['Bottom', 'White pyjama or churidar'], ['Layer', 'Light beige or stone bandhgala for the main function'], ['Shoes', 'Tan kolhapuris or mojaris'], ['Detail', 'One subtle bracelet'], 'Pastels at a day wedding: every aunty approves.']
    },
    moon: {
      office: [['Top', 'Black or graphite merino tee, or a dark band-collar shirt'], ['Bottom', 'Black tapered trousers'], ['Layer', 'Minimal zip jacket or a dark overshirt'], ['Shoes', 'Black minimalist sneakers'], ['Detail', 'A good laptop bag and nothing on it'], 'Tech-minimal. Your work is the loud part.'],
      date: [['Top', 'Midnight-navy knit polo'], ['Bottom', 'Black jeans'], ['Layer', 'Dark single-breasted jacket, no tie'], ['Shoes', 'Black leather chelseas'], ['Detail', 'Silver ring or a clean steel watch'], 'Quiet, sharp, a little mysterious, as long as you also talk.'],
      weekend: [['Top', 'Grey tee, maybe with one small technical detail'], ['Bottom', 'Cargo or utility trousers in black or olive-grey'], ['Layer', 'Light shell jacket for the drone field'], ['Shoes', 'Trail runners'], ['Detail', 'A sling bag that holds exactly what you need'], 'Functional, built for doing things, never trying too hard.'],
      family: [['Top', 'Black or midnight kurta, very plain'], ['Bottom', 'Black or charcoal churidar'], ['Layer', 'Silver-grey Nehru jacket'], ['Shoes', 'Black juttis or loafers'], ['Detail', 'One silver accent, like a brooch on the jacket'], 'Night palette at a night wedding: the quietest man in the room, noticed.']
    },
    tang: {
      office: [['Top', 'Cream or white cotton shirt, tucked'], ['Bottom', 'Olive or brown chinos'], ['Layer', 'Navy or rust knit for cold offices'], ['Shoes', 'Brown leather derbies'], ['Detail', 'A canvas-and-leather belt; a watch with a leather strap'], 'Warm, honest, slightly old-school. Trustworthy in a meeting.'],
      date: [['Top', 'Rust or terracotta linen shirt'], ['Bottom', 'Cream or stone trousers'], ['Layer', 'None. Linen does the work.'], ['Shoes', 'Brown loafers'], ['Detail', 'Bring something: flowers, or her favourite snack, Gwan-sik style'], 'Earthy colours, soft fabrics: reads warm before you say a word.'],
      weekend: [['Top', 'Striped Breton tee or a plain cream tee'], ['Bottom', 'Olive shorts or relaxed work trousers'], ['Layer', 'Work jacket or chore coat in sea blue'], ['Shoes', 'Canvas sneakers or leather sandals'], ['Detail', 'A cloth tote, for the market run you\'re about to do'], 'Practical seaside workwear. You look like a man who fixes things.'],
      family: [['Top', 'Cream or mustard cotton-silk kurta'], ['Bottom', 'Off-white churidar or dhoti pants'], ['Layer', 'Rust or bottle-green Nehru jacket'], ['Shoes', 'Tan juttis'], ['Detail', 'Arrive early, help set up: that is the outfit'], 'Festive and warm, and the elders will love you.']
    }
  };
  const gm = segs('fit-man', draw), go = segs('fit-occ', draw);
  function draw() {
    const m = gm(), oc = go(), d = D[m][oc], p = PAL[m];
    el.innerHTML = `<div><div class="swatches">${p.map(([c, n]) => { const light = parseInt(c.slice(1, 3), 16) > 150; return `<i style="background:${c};color:${light ? '#222' : '#eee'}">${n}</i>`; }).join('')}</div><p class="why">${esc(d[5])}</p></div><ul>${d.slice(0, 5).map(([k, v]) => `<li><b>${k}</b>${esc(v)}</li>`).join('')}</ul>`;
  }
  draw();
})();

/* ════ FIG 16: build a green-forest day ════ */
(() => {
  const el = $('#day'), rd = $('#day-read'); if (!el) return;
  const o = mk('daycv', { mh: 120, min: 110 });
  const SL = [
    ['Morning', [['f', 'self', 60, 'Deep block on your craft before email'], ['j', 'self', 40, 'Run or basketball, then a real breakfast'], ['g', 'people', 30, 'Make chai for the house, eat together'], ['s', 'self', 20, 'Plan the day; pick one thing to over-deliver on']]],
    ['Workday', [['f', 'self', 480, 'Ship one hard thing; say less, show the prototype'], ['s', 'people', 480, 'Lead well: credit someone, unblock someone'], ['j', 'self', 480, 'Keep every small promise you make today'], ['g', 'people', 480, 'Help a colleague carry something heavy']]],
    ['Lunch', [['s', 'people', 45, 'Lunch with the team, roast included'], ['g', 'people', 45, 'Call your mother or father on the walk'], ['f', 'self', 30, 'Read 20 pages in your field'], ['j', 'self', 30, 'Eat properly, walk ten minutes, no phone']]],
    ['Evening', [['g', 'people', 90, 'Cook dinner for whoever is home'], ['s', 'people', 120, 'Friends: the bar, the court, the dhaba'], ['f', 'self', 90, 'Second craft block or the course you keep postponing'], ['j', 'self', 60, 'Gym or a long walk']]],
    ['Night', [['s', 'people', 15, 'Check on someone who went quiet'], ['j', 'self', 15, 'Write tomorrow\'s three promises'], ['f', 'self', 20, 'Done log: one line on what you shipped and learned'], ['g', 'people', 20, 'Ten real minutes with your partner or family, phones down']]]
  ];
  let pick = store.get('day', [0, 0, 1, 0, 0]);
  el.innerHTML = SL.map(([n, opts], si) => `<div class="slot"><b>${n}</b><div class="opts">${opts.map((op, oi) => `<button type="button" data-s="${si}" data-o="${oi}" style="border-left:4px solid ${MEN[op[0]].col}">${esc(op[3])}<small>${MEN[op[0]].short} · ${op[1] === 'self' ? 'your life' : 'your people'} · ${op[2] >= 60 ? op[2] / 60 + ' h' : op[2] + ' min'}</small></button>`).join('')}</div></div>`).join('');
  function draw() {
    $$('.opts button', el).forEach(b => b.classList.toggle('on', pick[+b.dataset.s] === +b.dataset.o));
    const ch = SL.map(([, opts], si) => opts[pick[si]]);
    const self = ch.filter(c => c[1] === 'self').reduce((s, c) => s + (c[2] === 480 ? 0 : c[2]), 0), ppl = ch.filter(c => c[1] === 'people').reduce((s, c) => s + (c[2] === 480 ? 0 : c[2]), 0);
    const men = new Set(ch.map(c => c[0]));
    const { c, W, H, sm } = o; const P = pal(o.cv); c.clearRect(0, 0, W, H);
    const tot = ch.reduce((s, x) => s + x[2], 0); let x = 0; const y = 26, h = H - 52;
    ch.forEach((cc, i) => { const w = cc[2] / tot * W; c.fillStyle = MEN[cc[0]].col; c.globalAlpha = cc[1] === 'self' ? 1 : .55; c.fillRect(x + 1, y, Math.max(2, w - 2), h); c.globalAlpha = 1; c.font = fnt(700, 11, F.mono); c.fillStyle = P.mute; c.textAlign = 'left'; if (w > 60) c.fillText(SL[i][0], x + 4, y - 8); x += w; });
    c.font = fnt(600, 11.5); c.fillStyle = P.mute; c.textAlign = 'left'; c.fillText('solid = your own life · faded = your people', 0, H - 8);
    const bal = self && ppl ? Math.min(self, ppl) / Math.max(self, ppl) : 0;
    rd.innerHTML = `Outside work hours: <b>${fm(self)}</b> on your own life, <b>${fm(ppl)}</b> on your people, borrowing from <b>${men.size} of 4</b> men. ${bal > .6 ? 'Balanced: both ledgers grow today.' : self > ppl ? 'Tilted toward yourself. One people habit would balance it.' : 'Tilted toward others. Protect one block that is only yours.'}`;
  }
  const fm = m => m >= 60 ? (Math.round(m / 6) / 10) + ' h' : m + ' min';
  $$('.opts button', el).forEach(b => b.addEventListener('click', () => { pick[+b.dataset.s] = +b.dataset.o; store.set('day', pick); draw(); }));
  o.draw = draw; draw();
})();

/* ════ FIG 17: thirty days to green ════ */
(() => {
  const el = $('#days'), rd = $('#days-read'); if (!el) return;
  const D = [
    ['s', 'Do one helpful thing for someone without mentioning it. Ever.'], ['j', 'Write down every promise you make today. Keep all of them.'], ['f', 'One 60-minute deep block on your craft, phone in another room.'], ['g', 'Cook or buy a meal for someone at home.'],
    ['s', 'Tease a friend about something they\'re proud of, never something they\'re ashamed of.'], ['j', 'Be early to everything today. Five minutes, every time.'], ['f', 'Start a "done log": one line on what you shipped or learned.'], ['g', 'Call a parent or grandparent and ask one real question.'],
    ['s', 'Plan something with your friends instead of waiting to be invited.'], ['j', 'Tell one trusted person about a load you\'ve been carrying alone.'], ['f', 'Teach someone one thing you know well.'], ['g', 'Do a chore at home you usually leave to someone else.'],
    ['s', 'Remember a small detail someone told you last week, and act on it.'], ['j', 'Help a junior or younger cousin with something, patiently.'], ['f', 'Share one notch more than usual with a friend (phases, not floods).'], ['g', 'Ask someone you love what they wanted to be at 12.'],
    ['s', 'When someone is hurting today, drop every joke and just be there.'], ['j', 'Under-promise a deadline and beat it.'], ['f', 'Ninety minutes on the hardest part of your craft.'], ['g', 'Learn the name of someone who serves you daily. Use it.'],
    ['s', 'Fix your wardrobe basics: iron, wipe shoes, toss the curled collars.'], ['j', 'Move your body for 45 minutes, whatever you like.'], ['f', 'Ship something small and imperfect.'], ['g', 'Put money aside for someone else\'s goal (a fee, a trip, a gift).'],
    ['s', 'Message the friend who has gone quiet, with an actual plan.'], ['j', 'Apologise for one specific thing, without "but".'], ['f', 'Answer the door: say yes to one invitation you\'d normally dodge.'], ['g', 'Sit with someone through a hard conversation, without fixing.'],
    ['s', 'Say one warm thing out loud, without disguising it as a joke.'], ['g', 'Write a short note to someone who shaped you, and send it.']
  ];
  let on = new Set(grove.days());
  el.innerHTML = D.map(([m, t], i) => `<button type="button" class="dcell" data-d="${i + 1}" style="border-top:3px solid ${MEN[m].col}"><b>DAY ${i + 1} · ${MEN[m].short.toUpperCase()}</b>${esc(t)}</button>`).join('');
  function draw() { $$('.dcell', el).forEach(b => b.classList.toggle('on', on.has(+b.dataset.d))); const n = on.size; rd.innerHTML = n ? `<b>${n} of 30</b> days done, <b>${n}</b> tree${n > 1 ? 's' : ''} in your forest. ${n >= 23 ? 'That\'s more than Vihaan managed.' : n >= 10 ? 'Halfway habits start to feel like you, not a performance.' : 'Don\'t restart if you miss one; just continue.'}` : 'Nothing ticked yet. Start with day 1 tonight.'; }
  $$('.dcell', el).forEach(b => b.addEventListener('click', () => { const d = +b.dataset.d; on.has(d) ? on.delete(d) : on.add(d); grove.setDays([...on].sort((a, b) => a - b)); draw(); }));
  document.addEventListener('grove-reset', () => { on = new Set(); draw(); });
  draw();
})();

/* ════ epilogue: pledge + print ════ */
$('#pledge')?.addEventListener('click', () => grove.pledge());
$('#print')?.addEventListener('click', () => {
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><title>Green Forest card</title><style>body{font:15px/1.5 Georgia,serif;max-width:640px;margin:40px auto;color:#1b2620}h1{font:900 34px Georgia;margin:0 0 4px}p{color:#5d6a60}ol{padding-left:22px}li{margin:0 0 10px}b{display:block}</style><h1>Green Forest</h1><p>The whole guide on one card · lrn No. 48</p><ol>${$$('#plan li').map(li => `<li>${li.innerHTML}</li>`).join('')}</ol>`);
  w.document.close(); w.focus(); w.print();
});

/* ════ FIG 18: quiz ════ */
(() => {
  const el = $('#quiz'), sc = $('#qz-score'); if (!el) return;
  const Q = [
    ['What did the 2017 "Batman effect" study find?', ['Children who dressed as Batman were happier', 'Children who pretended to be a hard-working character stuck at a boring task longest', 'Adults who watch superhero films exercise more', 'Pretending had no measurable effect'], 1, 'Impersonating an exemplar beat both first- and third-person thinking, probably by giving the children distance from their own impulses.'],
    ['According to Lockwood and Kunda (1997), when does a "superstar" role model inspire rather than deflate you?', ['When they are very famous', 'When their success feels attainable for you', 'When they are the same age', 'Always'], 1, 'Relevant stars inspire when you can see a path to similar success; out-of-reach ones make people feel worse. That\'s why this guide breaks everything into small habits.'],
    ['What happened to the "power pose" hormone findings?', ['Confirmed many times', 'Larger replications found no hormone effect, and a co-author disowned it', 'Only work for men', 'Work only in the morning'], 1, 'Dana Carney said in 2016 she no longer believed the effects were real. Practise behaviours, don\'t pose.'],
    ['Sang Yan\'s teasing works because…', ['He teases everyone equally hard', 'He teases pride and quirks, never wounds, and his actions are warm', 'Women like rude men', 'He never actually helps'], 1, 'Cold words plus warm actions. Without the actions, it\'s just frost.'],
    ['What is Duan Jiaxu\'s heavy load in Hidden Love?', ['A failing startup', 'Paying for his comatose father\'s hospital care while studying', 'A secret second family', 'A gambling debt'], 1, 'He works part-time through university to pay for his father\'s care, and keeps his manners and warmth while doing it.'],
    ['In the trust model (Fig. 8), why does one broken promise matter so much?', ['It resets trust to zero', 'A broken promise costs far more than a kept one earns, so recovery takes many days', 'It doesn\'t matter', 'Trust only goes up'], 1, 'Trust is built in drops and lost in buckets: the asymmetry is the whole lesson.'],
    ['What did Anders Ericsson say about the "10,000-hour rule"?', ['He invented it as a law', 'He objected: 10,000 was an average for top violinists, and what counts is deliberate practice', 'He said 1,000 hours is enough', 'He never studied practice'], 1, 'Gladwell popularised the number; Ericsson stressed focused, feedback-driven practice over raw hours.'],
    ['Which of these is most "green forest" in Gwan-sik\'s spirit?', ['A surprise ₹50,000 gift once a year', 'Saving someone the best piece, every ordinary day', 'Posting couple photos every week', 'Never needing anything from anyone'], 1, 'Love in verbs, daily. The fish, not the fireworks.']
  ];
  let right = 0, done = 0;
  el.innerHTML = Q.map((q, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${esc(q[0])}</p><div class="opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="ex">${esc(q[3])}</p></div>`).join('');
  $$('.qz', el).forEach(box => $$('button', box).forEach(b => b.addEventListener('click', () => {
    if (box.classList.contains('done')) return; const q = Q[+box.dataset.i], k = +b.dataset.k;
    box.classList.add('done'); $$('button', box)[q[2]].classList.add('right'); if (k !== q[2]) b.classList.add('wrong'); else right++; done++;
    sc.textContent = `${right} of ${done} right` + (done === Q.length ? (right >= 7 ? ' · green forest' : right >= 5 ? ' · well on the way' : ' · worth a second read') : '');
  })));
})();

})();

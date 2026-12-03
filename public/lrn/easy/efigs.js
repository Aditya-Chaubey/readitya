/* lrn · No.33 · Easy Does It — figures */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function miniFace(cx, cy, r, mood) { // mood -1 angry .. 1 happy
  const col = mood < -.4 ? '#e07a5f' : mood < .2 ? '#f2c38b' : '#f6d59b', m = mood;
  const brow = m < -.3 ? `<path d="M${cx - r * .55} ${cy - r * .42}l${r * .35} ${r * .14}M${cx + r * .55} ${cy - r * .42}l${-r * .35} ${r * .14}" stroke="${OUT}" stroke-width="${r * .1}" stroke-linecap="round"/>` : '';
  const eyes = m > .5 ? `<path d="M${cx - r * .5} ${cy - r * .08}q${r * .17} ${-r * .2} ${r * .34} 0M${cx + r * .16} ${cy - r * .08}q${r * .17} ${-r * .2} ${r * .34} 0" stroke="${OUT}" stroke-width="${r * .1}" fill="none" stroke-linecap="round"/>` : `<circle cx="${cx - r * .32}" cy="${cy - r * .1}" r="${r * .09}" fill="${OUT}"/><circle cx="${cx + r * .32}" cy="${cy - r * .1}" r="${r * .09}" fill="${OUT}"/>`;
  const mouth = `<path d="M${cx - r * .38} ${cy + r * .35}q${r * .38} ${m * r * .45} ${r * .76} 0" stroke="${OUT}" stroke-width="${r * .1}" fill="none" stroke-linecap="round"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="${OUT}" stroke-width="${r * .1}"/>${brow}${eyes}${mouth}`;
}

/* Fig 1 — easy map */
(function quad() {
  const QS = [['Small things (traffic, slow Wi-Fi) ruin my mood.', 'c', -1], ['When someone criticises me, I snap back or sulk.', 'c', -1], ['I can sit with a problem without spiralling.', 'c', 1], ['People would describe me as steady.', 'c', 1], ["I'm usually the one suggesting plans.", 'f', 1], ['I can laugh at myself easily.', 'f', 1], ['I do silly things even when people are watching.', 'f', 1], ['My friends would call me a bit too serious.', 'f', -1]];
  const ans = QS.map(() => null), box = $('#quad-qs'), svg = $('#quad-svg');
  box.innerHTML = QS.map((q, i) => `<div class="quad-q"><p>${q[0]}</p><div class="opts" data-i="${i}"><button data-v="0">Rarely</button><button data-v="1">Sometimes</button><button data-v="2">Often</button></div></div>`).join('');
  const Q = [['The Wall', 30, 34, 'start'], ['The Easy Man', 370, 34, 'end'], ['The Worrier', 30, 376, 'start'], ['The Live Wire', 370, 376, 'end']];
  svg.innerHTML = `<rect x="10" y="10" width="190" height="190" rx="14" fill="#dceaf0"/><rect x="200" y="10" width="190" height="190" rx="14" fill="#fbd7a6"/><rect x="10" y="200" width="190" height="190" rx="14" fill="#ece0ee"/><rect x="200" y="200" width="190" height="190" rx="14" fill="#f7d3cc"/>
  <rect x="10" y="10" width="380" height="380" rx="14" fill="none" stroke="${OUT}" stroke-width="3"/><path d="M200 10V390M10 200H390" stroke="${OUT}" stroke-width="2" stroke-dasharray="6 6"/>
  ${Q.map(q => `<text x="${q[1]}" y="${q[2]}" text-anchor="${q[3]}" font-family="Shrikhand" font-size="21" fill="#133c40">${q[0]}</text>`).join('')}
  <text x="200" y="406" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#6f665a">more fun →</text><text x="0" y="200" font-family="DM Mono" font-size="11" fill="#6f665a" transform="rotate(-90 0 200)" text-anchor="middle">calmer →</text>
  <g id="quad-dot"><circle r="22" fill="#ef7d3c" opacity=".25"/><circle r="12" fill="#ef7d3c" stroke="${OUT}" stroke-width="3"/><text y="-20" text-anchor="middle" font-family="Shadows Into Light Two" font-size="20" fill="${OUT}">you</text></g>`;
  const R = { 'The Easy Man': "Calm and fun. People relax around you and have a good time. Keep reading for the fine-tuning, and the boyfriend chapters.", 'The Wall': "Steady and reliable, but maybe a little closed. You're great in a crisis and a bit quiet at a party. Part three is your chapter.", 'The Live Wire': "Great company when things go well, but small things can tip you over. Part two is where your biggest wins are.", 'The Worrier': "Things get under your skin and it's hard to let go and play. Good news: you have the most room to grow, and the first habits are the easiest." };
  let cur = [200, 200], tw = 0;
  function tween(X, Y) { const a = cur.slice(), t0 = performance.now(); clearInterval(tw); tw = setInterval(() => { const p = Math.min(1, (performance.now() - t0) / 500), e = 1 - Math.pow(1 - p, 3); cur = [lerp(a[0], X, e), lerp(a[1], Y, e)]; $("#quad-dot").setAttribute("transform", `translate(${cur[0].toFixed(1)} ${cur[1].toFixed(1)})`); if (p >= 1) clearInterval(tw); }, 16); }
  function upd() {
    let c = 0, f = 0, nc = 0, nf = 0; QS.forEach((q, i) => { const v = ans[i] ?? 1, s = q[2] > 0 ? v : 2 - v; if (q[1] === 'c') { c += s; nc++; } else { f += s; nf++; } });
    const cx = c / (nc * 2), fx = f / (nf * 2), X = 30 + fx * 340, Y = 370 - cx * 340;
    tween(X, Y);
    const name = cx >= .5 ? (fx >= .5 ? 'The Easy Man' : 'The Wall') : (fx >= .5 ? 'The Live Wire' : 'The Worrier'), n = ans.filter(a => a !== null).length;
    $('#quad-read').innerHTML = n ? `<b>${name}</b><br>${R[name]}${n < 8 ? ` <span class="muted">(${8 - n} to go)</span>` : ''}` : '<span class="muted">Answer a few to place your dot.</span>';
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const o = b.parentElement, i = +o.dataset.i; ans[i] = +b.dataset.v; $$('button', o).forEach(x => x.classList.toggle('on', x === b)); upd(); });
  upd();
})();

/* Fig 2 — faces of cool */
(function icons() {
  const C = [['itutu', 'Itutu', 'Yoruba ideal', 'Calm and warm', 'Among the Yoruba, a cool person keeps composure in danger, and is generous and playful too. Coolness was never cold.', 'composure + play'],
    ['castiglione', 'Castiglione', '1528 · Italy', 'Hide the effort', 'His courtier practised everything, then made it look effortless. Sprezzatura: do the work, just don\'t make people watch you sweat.', 'effortless, not lazy'],
    ['lester', 'Lester Young', 'late 1930s · jazz', 'Play it soft', 'In an era of loud horns he played relaxed and behind the beat. "I\'m cool" meant: I\'m keeping it together.', 'quiet confidence'],
    ['miles', 'Miles Davis', 'Birth of the Cool', 'Leave space', 'Famous for the notes he didn\'t play. Silence and space made every note count. Same goes for conversation.', 'use the pause'],
    ['mcqueen', 'Steve McQueen', '1960s · "King of Cool"', 'Say less', 'Played men who said little, never begged and seemed amused by danger. Less talking, more presence.', 'unhurried'],
    ['devanand', 'Dev Anand', '1950s–90s · Hindi film', 'Evergreen charm', 'Forty years of tilted heads and easy grins. Charm that looked like he was having the most fun in the room.', 'enjoy yourself'],
    ['dhoni', 'MS Dhoni', '2011 · "Captain Cool"', 'Same face, any score', 'Looked identical needing one run or forty. In the 2011 final he walked in when it was hardest and finished with a six.', 'steady under pressure'],
    ['keanu', 'Keanu Reeves', 'today', 'Kind is cool', 'Unbothered by fame and famously decent to crew and strangers. The modern proof that cool and kind go together.', 'warmth, no ego']];
  $('#icons').innerHTML = C.map(c => `<button class="icon" aria-label="${c[1]}"><span class="in"><span class="fr"><img src="img/${c[0]}.jpg" alt="${c[1]}" loading="lazy"><span><b>${c[1]}</b><small>${c[2]}</small></span></span><span class="bk"><b>${c[3]}</b><span>${c[4]}</span><i>${c[5]}</i></span></span></button>`).join('');
  $('#icons').addEventListener('click', e => { const b = e.target.closest('.icon'); if (b) b.classList.toggle('flip'); });
})();

/* Fig 3 — room */
(function room() {
  const cv = $('#room-cv'), fit = mk(cv, 380, 340); let G = fit(), mode = 'thermo', run = false, P = [], sid;
  function init() {
    const { W, H } = G; P = []; const n = W < 620 ? 26 : 38;
    for (let i = 0; i < n; i++) { let x, y, ok; do { x = 30 + Math.random() * (W - 60); y = 30 + Math.random() * (H - 60); ok = Math.hypot(x - W / 2, y - H / 2) > 60 && P.every(p => Math.hypot(p.x - x, p.y - y) > 34); } while (!ok); P.push({ x, y, ox: x, oy: y, a: .05 + Math.random() * .1, ph: Math.random() * 6 }); }
    sid = { x: W / 2, y: H / 2, a: .05, sid: true };
  }
  init();
  seg($('#room-mode'), v => { mode = v; P.forEach(p => p.a = .05 + Math.random() * .1); sid.a = .05; });
  $('#room-stir').addEventListener('click', () => { shuffle(P).slice(0, 3).forEach(p => p.a = 1); });
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 30; P.forEach(p => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }); if (best) best.a = 1; });
  const col = a => { const t = clamp(a, 0, 1); const c1 = [143, 179, 154], c2 = [239, 125, 60], c3 = [208, 71, 47]; const m = t < .5 ? c1.map((v, i) => lerp(v, c2[i], t * 2)) : c2.map((v, i) => lerp(v, c3[i], (t - .5) * 2)); return `rgb(${m.map(Math.round).join(',')})`; };
  function face(c, p, r) {
    c.fillStyle = col(p.a); c.strokeStyle = '#f3eadb'; c.lineWidth = 2.5; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#26221d'; c.beginPath(); c.arc(p.x - r * .33, p.y - r * .12, r * .1, 0, 7); c.arc(p.x + r * .33, p.y - r * .12, r * .1, 0, 7); c.fill();
    c.strokeStyle = '#26221d'; c.lineWidth = Math.max(1.5, r * .1); c.beginPath(); const m = .6 - p.a * 1.4; c.moveTo(p.x - r * .38, p.y + r * .32); c.quadraticCurveTo(p.x, p.y + r * .32 + m * r * .5, p.x + r * .38, p.y + r * .32); c.stroke();
  }
  function step() {
    const all = P.concat([sid]), sc = Math.sqrt(G.W * G.H / 342000), R = 120 * sc, SR = (mode === 'stat' ? 240 : 170) * sc, SW = mode === 'stat' ? 16 : 8;
    P.forEach(p => { let s = 0, w = 0; all.forEach(q => { if (q === p) return; const d = Math.hypot(q.x - p.x, q.y - p.y), rr = q.sid ? SR : R; if (d < rr) { const k = (q.sid ? SW : 1) * (1 - d / rr); s += q.a * k; w += k; } }); const inf = w ? s / w : p.a; p.na = clamp(p.a + .04 * (inf - p.a) + (p.a > .45 ? .004 : -.002) + (inf > .25 ? .02 * inf : 0), .02, 1); });
    P.forEach(p => p.a = p.na);
    if (mode === 'thermo') { let m = 0, c = 0; P.forEach(q => { if (Math.hypot(q.x - sid.x, q.y - sid.y) < 170 * sc) { m += q.a; c++; } }); const tgt = c ? Math.min(1, m / c * 1.6) : sid.a; sid.a += (Math.max(tgt, sid.a * .995) - sid.a) * .06; } else sid.a += (.03 - sid.a) * .2;
    sid.a = clamp(sid.a, .02, 1); G.SR = SR;
  }
  function draw(t) {
    const { c, W, H } = G; c.fillStyle = '#0d2b2e'; c.fillRect(0, 0, W, H);
    c.fillStyle = mode === 'stat' ? 'rgba(143,179,154,.12)' : `rgba(239,125,60,${(.06 + sid.a * .15).toFixed(2)})`; c.beginPath(); c.arc(sid.x, sid.y, G.SR || 150, 0, 7); c.fill();
    P.forEach(p => { const j = p.a * 3; p.x = p.ox + Math.sin(t / 900 + p.ph) * 4 + (Math.random() - .5) * j; p.y = p.oy + Math.cos(t / 1100 + p.ph) * 4 + (Math.random() - .5) * j; face(c, p, W < 620 ? 11 : 13); });
    face(c, sid, 20); c.fillStyle = '#f4b942'; c.font = '600 12px DM Mono'; c.textAlign = 'center'; c.fillText(mode === 'stat' ? 'SID · thermostat' : 'SID · thermometer', sid.x, sid.y + 36);
    const avg = P.reduce((s, p) => s + p.a, 0) / P.length; $('#room-read').textContent = `Room temperature: ${Math.round(avg * 100)}° · Sid: ${Math.round(sid.a * 100)}°`;
  }
  function loop(t) { if (!run) return; step(); step(); draw(t); requestAnimationFrame(loop); }
  vis(cv, v => { if (v && !run) { run = true; requestAnimationFrame(loop); } else if (!v) run = false; });
  addEventListener('resize', () => { G = fit(); init(); });
})();

/* Fig 4 — bottle, blow, breathe */
(function bottle() {
  const cv = $('#bt-cv'), fit = mk(cv, 260, 240); let G = fit(), ev = 0, mode = 'breathe', anim = 0;
  const S = [
    { bottle: ['"No worries!"', 'Then he quietly sulks for a week and is short with his friend the next time they meet.'], blow: ['"Seriously? You ALWAYS do this. Forget it."', 'His friend gets defensive. Now they\'re arguing about who is worse, and the plan is the least of it.'], breathe: ['"Bummer, I was looking forward to it. Sunday instead?"', 'Honest, light, done. If it keeps happening, he\'ll have a calm word later.'] },
    { bottle: ['He laughs along, then goes quiet all evening. "What\'s wrong?" "Nothing."', 'She can tell something is off and feels uneasy, but she has nothing to fix.'], blow: ['"Wow. Thanks for humiliating me in front of everyone."', 'Now the whole table is awkward, and she\'s embarrassed and angry.'], breathe: ['Later, alone: "That joke about my driving stung a bit in front of everyone. Keep those for just us?"', 'She apologises, probably didn\'t realise. It takes thirty seconds.'] },
    { bottle: ['He says nothing, and complains about her to everyone else for months.', 'Resentment builds, and his reputation for gossip grows faster than his career.'], blow: ['He replies-all to the email, calling her out.', 'Everyone remembers the reply-all, not the stolen slides.'], breathe: ['"Hey, the deck went out under your name. I did slides 4 to 9. Can we fix that before the review?"', 'Calm and specific. Hard to argue with, easy to fix.'] }
  ];
  const curves = {
    bottle: { me: t => 70 - t * .1 + Math.sin(t / 5) * 4, them: t => 15 + Math.min(30, t * .9) + 18 / (1 + Math.exp(-(t - 48) / 1.5)) },
    blow: { me: t => t < 3 ? 70 + t * 9 : 60 + 12 * Math.sin(t / 9) + 6 / (1 + Math.exp(-(t - 30) / 3)), them: t => t < 2 ? 15 + t * 30 : 82 - t * .3 },
    breathe: { me: t => 22 + 48 * Math.exp(-t / 7), them: t => 10 + 22 * Math.exp(-Math.pow((t - 4) / 5, 2)) }
  };
  function draw(prog = 1) {
    const { c, W, H } = G, L = 36, R = W - 14, T = 10, B = H - 50; c.clearRect(0, 0, W, H);
    c.fillStyle = '#fff'; c.strokeStyle = '#26221d'; c.lineWidth = 2; c.beginPath(); c.roundRect(L, T, R - L, B - T, 10); c.fill(); c.stroke();
    c.font = '500 11px DM Mono'; c.fillStyle = '#6f665a'; c.textAlign = 'center';
    [0, 15, 30, 45, 60].forEach(m => { const x = L + (R - L) * m / 60; c.fillText(m + 'm', x, B + 16); });
    c.save(); c.translate(12, (T + B) / 2); c.rotate(-Math.PI / 2); c.fillText('tension', 0, 0); c.restore();
    const f = curves[mode], line = (fn, col, dash) => { c.strokeStyle = col; c.lineWidth = 3.5; c.setLineDash(dash); c.beginPath(); for (let m = 0; m <= 60 * prog; m += .5) { const x = L + (R - L) * m / 60, y = B - (B - T) * clamp(fn(m), 0, 100) / 100; m ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); };
    line(f.them, '#6b4a6e', [7, 5]); line(f.me, '#ef7d3c', []);
    c.textAlign = 'left'; c.font = '700 12px Albert Sans'; c.fillStyle = '#ef7d3c'; c.fillRect(L, H - 14, 18, 3.5); c.fillText('inside Sid', L + 24, H - 9); c.fillStyle = '#6b4a6e'; c.fillRect(L + 104, H - 14, 6, 3.5); c.fillRect(L + 114, H - 14, 6, 3.5); c.fillText('the other person', L + 128, H - 9);
  }
  function show() { const s = S[ev][mode]; $('#bt-say').innerHTML = `<span class="tag" style="background:${mode === 'breathe' ? '#8fb39a' : mode === 'blow' ? '#e3867d' : '#dceaf0'}">${mode === 'breathe' ? 'cool' : mode === 'blow' ? 'outburst' : 'fake chill'}</span><p class="q">${s[0]}</p><p>${s[1]}</p>`; cancelAnimationFrame(anim); const t0 = performance.now(); const go = t => { const p = Math.min(1, (t - t0) / 1100); draw(p); if (p < 1) anim = requestAnimationFrame(go); }; anim = requestAnimationFrame(go); setTimeout(() => draw(1), 1300); }
  $('#bt-ev').addEventListener('change', e => { ev = +e.target.value; show(); });
  seg($('#bt-mode'), v => { mode = v; show(); });
  once(cv, show); addEventListener('resize', () => { G = fit(); draw(1); });
  draw(0);
})();

/* Fig 5 — volume knob */
(function dial() {
  const EM = { anger: ['Anger', ["You ALWAYS do this! Unbelievable!", "Oh, great. Brilliant. Thanks a lot.", "I'm annoyed about this, and I'd like to sort it out."]], jealousy: ['Jealousy', ["Who is he? Why is he texting you?!", "Have fun with your 'friend', I guess.", "I noticed I felt a bit jealous earlier. Silly, maybe, but I'd rather say it."]], hurt: ['Hurt', ["Fine. Clearly I don't matter to you.", "No, it's fine. Whatever.", "That stung a bit, honestly. Can we talk about it?"]], anxiety: ['Anxiety', ["Why haven't you replied? Are we okay? Hello??", "...k. (checks phone 40 times)", "I'm a bit anxious about tomorrow. Could use a pep talk."]], joy: ['Excitement', ["WE GOT THE FLAT!!! I'M SO HAPPY!!!", "Yeah, it's good news, I guess.", "We got the flat. I'm really happy."]] };
  let em = 'anger';
  $('#dl-em').innerHTML = Object.entries(EM).map(([k, v]) => `<button data-v="${k}" class="${k === em ? 'on' : ''}">${v[0]}</button>`).join('');
  seg($('#dl-em'), v => { em = v; upd(); });
  const svg = $('#dl-svg');
  function upd() {
    const inn = +$('#dl-in').value, out = +$('#dl-out').value; $('#dl-inv').textContent = inn + '/10'; $('#dl-outv').textContent = out + '%';
    const ang = -180 + out * 1.8, r = 90, cx = 120, cy = 128, nx = cx + Math.cos(ang * Math.PI / 180) * 70, ny = cy + Math.sin(ang * Math.PI / 180) * 70;
    const arc = (a0, a1, col) => { const p = a => [cx + Math.cos(a * Math.PI / 180) * r, cy + Math.sin(a * Math.PI / 180) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${col}" stroke-width="22" fill="none"/>`; };
    svg.innerHTML = `${arc(-180, -135, '#8fb39a')}${arc(-135, -63, '#f4b942')}${arc(-63, 0, '#d0472f')}<path d="M${cx - r - 11} ${cy}A${r + 11} ${r + 11} 0 0 1 ${cx + r + 11} ${cy}M${cx - r + 11} ${cy}A${r - 11} ${r - 11} 0 0 1 ${cx + r - 11} ${cy}" stroke="${OUT}" stroke-width="2.5" fill="none"/>
    <text x="${cx - r - 4}" y="${cy + 18}" font-family="DM Mono" font-size="10" fill="#6f665a">clean</text><text x="${cx}" y="${cy - r - 18}" text-anchor="middle" font-family="DM Mono" font-size="10" fill="#6f665a">leaky</text><text x="${cx + r + 4}" y="${cy + 18}" text-anchor="end" font-family="DM Mono" font-size="10" fill="#6f665a">outburst</text>
    <path d="M${cx} ${cy}L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="13" fill="#133c40" stroke="${OUT}" stroke-width="3"/>`;
    const lvl = out >= 65 ? 0 : out >= 25 ? 1 : 2, line = EM[em][1][lvl];
    let note;
    if (em === 'joy') note = lvl === 0 ? 'Unfiltered excitement is allowed. This is the one feeling you can turn all the way up.' : lvl === 1 ? 'Playing it down to seem cool just makes you look bored. Let it show.' : 'Fine, but honestly? Turn this one up.';
    else if (lvl === 0) note = inn >= 7 ? 'The feeling at full volume, aimed at a person. They will defend themselves, not hear you.' : "That's a big reaction for a small feeling. Was something else going on?";
    else if (lvl === 1) note = 'Leaky: the feeling comes out sideways as sarcasm or sulking. People feel it but can\'t respond to it.';
    else note = inn >= 7 ? 'Same feeling, said cleanly. Honest, specific, about you, not an attack. Very hard to argue with.' : 'Small feeling, small words. Sometimes you can just let it pass, too.';
    $('#dl-say').innerHTML = `<p class="q">"${line}"</p><small>${note}</small>`;
  }
  ['dl-in', 'dl-out'].forEach(id => $('#' + id).addEventListener('input', upd)); upd();
})();

/* Fig 6 — the space */
(function gap() {
  const svg = $('#gap-svg'), S = [[0, .5, 'Jolt', '#d0472f'], [.5, 2, 'Story: "he thinks I\'m invisible"', '#ef7d3c'], [2, 5, 'Thinking brain catches up', '#f4b942'], [5, 10, 'The wave has passed', '#8fb39a']];
  function upd() {
    const s = +$('#gap-s').value; $('#gap-v').textContent = s + ' s'; const X = t => 20 + t * 66;
    svg.innerHTML = S.map(([a, b, l, c], i) => `<rect x="${X(a)}" y="40" width="${X(b) - X(a)}" height="30" fill="${c}" opacity="${s >= a ? 1 : .35}"/><text x="${(X(a) + X(b)) / 2}" y="${i % 2 ? 98 : 28}" text-anchor="middle" font-family="Albert Sans" font-weight="700" font-size="${i === 1 ? 11.5 : 12.5}" fill="#26221d">${l}</text>`).join('') + `<rect x="20" y="40" width="660" height="30" fill="none" stroke="${OUT}" stroke-width="2.5"/>${[0, 2, 4, 6, 8, 10].map(t => `<text x="${X(t)}" y="114" text-anchor="middle" font-family="DM Mono" font-size="10" fill="#6f665a">${t}s</text>`).join('')}<path d="M${X(s)} 36V76" stroke="${OUT}" stroke-width="4"/><circle cx="${X(s)}" cy="80" r="7" fill="#133c40" stroke="${OUT}" stroke-width="2.5"/>`;
    const R = s < .5 ? [-1, '"Oi! There\'s a QUEUE, genius!"', 'Pure reflex. The man in front gets defensive and now it\'s a scene.'] : s < 2.5 ? [-.5, '"Excuse me. There\'s a queue."', 'Correct, but sharp. Fair enough, though the edge in his voice lingers.'] : s < 6 ? [.3, '"Hey, I think the queue starts back there."', 'Friendly, clear. Usually the guy just says "oh, sorry" and moves.'] : [.9, 'Decides it\'s thirty seconds, lets it go, and chats to the person behind him.', 'The wave passed. Sometimes the coolest response is no response at all.'];
    $('#gap-out').innerHTML = `<svg class="face" viewBox="0 0 60 60">${miniFace(30, 30, 26, R[0])}</svg><p>${R[1]}<small>${R[2]}</small></p>`;
  }
  $('#gap-s').addEventListener('input', upd); upd();
})();

/* Fig 7 — other reasons */
(function other() {
  const C = [['She replied "k".', 'She\'s annoyed with me.', ['She\'s driving or in a meeting', 'That\'s just how she texts', 'Phone on 3%', 'She meant "okay, sounds good"']],
    ['A friend didn\'t laugh at your joke.', 'He thinks I\'m not funny.', ['Didn\'t hear it', 'Distracted by his own day', 'Laughed inside; he\'s a quiet guy', 'Thinking about his reply']],
    ['Boss sent: "See me."', "I'm in trouble.", ['She wants a favour', 'It\'s good news', 'Between meetings, typing fast', 'She writes everything like that']],
    ['The waiter was rude.', 'He has a problem with me.', ['Eleven-hour shift', 'Just got shouted at by the kitchen', 'Bad news from home', 'Not rude, just exhausted']],
    ['A friend hasn\'t replied in 2 days.', "He's ignoring me.", ['Overwhelmed this week', 'Saw it, meant to reply, forgot', 'Taking a break from his phone', 'Going through something']],
    ['A stranger stared at you on the train.', 'Something\'s wrong with me.', ['Zoning out, not seeing you', 'You look like someone he knows', 'Thinking about lunch', 'Admiring your shirt']]];
  const flipped = new Set();
  $('#other').innerHTML = C.map((c, i) => `<button class="oc" data-i="${i}"><span class="in"><span class="fr"><b>${c[0]}</b><span>Old Sid's story: ${c[1]}</span></span><span class="bk"><b class="om">Or maybe...</b><ul>${c[2].map(x => `<li>${x}</li>`).join('')}</ul></span></span></button>`).join('');
  const rd = () => $('#other-read').textContent = flipped.size ? `${flipped.size} of 6 flipped · ${flipped.size * 4} other stories, every one as likely as the scary one.` : 'Tap a card.';
  $('#other').addEventListener('click', e => { const b = e.target.closest('.oc'); if (!b) return; b.classList.toggle('flip'); flipped.add(b.dataset.i); rd(); }); rd();
})();

/* Fig 8 — body */
(function body() {
  const svg = $('#body-svg'); let jt = 0, raf = 0;
  const v = id => +$('#' + id).value;
  function figure(sp, fd, po, fa, jx, jy, ph) {
    const cx = 150, sk = SKIN, shirt = '#7fb6c9', pants = '#2f3a4a';
    const fold = Math.max(0, (35 - po) / 35), puff = Math.max(0, (po - 65) / 35);
    const shW = 64 - fold * 12 + puff * 10, shY = 132 + fold * 10 - puff * 4, hy = 78 + fold * 12 - puff * 6, tilt = fold * 8 - puff * 4;
    const s = [];
    s.push(`<ellipse cx="${cx}" cy="364" rx="${70 + puff * 16}" ry="8" fill="#000" opacity=".12"/>`);
    // legs (one-piece trousers)
    const st = 20 + puff * 18 - fold * 6;
    s.push(shape(`M${P(cx - 42 - puff * 4, 240)}L${P(cx - st - 17, 338)}L${P(cx - st + 12, 340)}L${P(cx, 268)}L${P(cx + st - 12, 340)}L${P(cx + st + 17, 338)}L${P(cx + 42 + puff * 4, 240)}Z`, pants, 4));
    s.push(`<path d="M${P(cx - st - 2, 300)}l2 34M${P(cx + st + 2, 300)}l-2 34" stroke="#ffffff22" stroke-width="5" stroke-linecap="round"/>`);
    s.push(shape(`M${P(cx - st - 22, 352)}q0 -14 14 -14h22q6 0 6 8v8q0 4 -6 4h-32q-4 0 -4 -6z`, '#26221d', 3), shape(`M${P(cx + st + 22, 352)}q0 -14 -14 -14h-22q-6 0 -6 8v8q0 4 6 4h32q4 0 4 -6z`, '#26221d', 3));
    if (fd > 60) { const k = Math.sin(ph * 2.2) * 4; s.push(`<path d="M${cx + st + 28} ${344 + k}l10 -4M${cx + st + 30} ${352 + k}l12 0" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/>`); }
    // torso
    const wx = 40 + puff * 6;
    s.push(shape(`M${P(cx - shW + 6, shY - 4)}Q${P(cx, shY - 12)} ${P(cx + shW - 6, shY - 4)}Q${P(cx + shW + 4, shY + 2)} ${P(cx + shW + 2, shY + 20)}L${P(cx + wx + 2, 236)}Q${P(cx, 246)} ${P(cx - wx - 2, 236)}L${P(cx - shW - 2, shY + 20)}Q${P(cx - shW - 4, shY + 2)} ${P(cx - shW + 6, shY - 4)}Z`, shirt, 4));
    s.push(`<path d="M${P(cx - wx, 238)}Q${P(cx, 248)} ${P(cx + wx, 238)}" stroke="#3b2a22" stroke-width="7" fill="none"/><rect x="${cx - 7}" y="236" width="14" height="10" rx="2" fill="#d4a24c" stroke="${OUT}" stroke-width="2"/>`);
    s.push(`<path d="M${cx - 12} ${shY - 6}L${cx} ${shY + 16}L${cx + 12} ${shY - 6}" fill="${sk}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M${P(cx - shW + 22, shY + 40)}q4 50 2 80M${P(cx + shW - 22, shY + 40)}q-4 50 -2 80" stroke="#00000018" stroke-width="7" fill="none" stroke-linecap="round"/>`);
    // arms
    const Ls = [cx - shW + 6, shY + 8], Rs = [cx + shW - 6, shY + 8];
    if (fold > .3) { // crossed arms
      s.push(limbO(Ls, [cx - shW - 2, shY + 66], 26, 22, shirt, 5), limbO(Rs, [cx + shW + 2, shY + 66], 26, 22, shirt, 5));
      s.push(limbO([cx - shW - 2, shY + 66], [cx + 30, shY + 52], 21, 19, sk, 5), limbO([cx + shW + 2, shY + 68], [cx - 30, shY + 58], 21, 19, sk, 5));
      s.push(shape(`M${P(cx - shW - 14, shY + 54)}l26 -2l2 24l-26 4z`, shirt, 3), shape(`M${P(cx + shW + 14, shY + 56)}l-26 -2l-2 24l26 4z`, shirt, 3));
      s.push(`<circle cx="${cx + 34}" cy="${shY + 51}" r="10" fill="${sk}" stroke="${OUT}" stroke-width="3"/><circle cx="${cx - 34}" cy="${shY + 58}" r="10" fill="${sk}" stroke="${OUT}" stroke-width="3"/>`);
    } else if (puff > .3) { // hands on hips
      const eL = [cx - shW - 30, shY + 62], eR = [cx + shW + 30, shY + 62];
      s.push(limbO(Ls, eL, 26, 22, shirt, 5), limbO(Rs, eR, 26, 22, shirt, 5), limbO(eL, [cx - wx - 2, 230], 21, 18, sk, 5), limbO(eR, [cx + wx + 2, 230], 21, 18, sk, 5));
      s.push(`<ellipse cx="${cx - wx - 2}" cy="230" rx="10" ry="12" fill="${sk}" stroke="${OUT}" stroke-width="3"/><ellipse cx="${cx + wx + 2}" cy="230" rx="10" ry="12" fill="${sk}" stroke="${OUT}" stroke-width="3"/>`);
    } else {
      const sw = Math.sin(ph * 3) * fd * .06, eL = [cx - shW - 10, shY + 64], hL = [cx - shW - 6 + sw, 262];
      s.push(limbO(Ls, eL, 26, 22, shirt, 5), limbO(eL, hL, 20, 17, sk, 5));
      let hR;
      if (fd > 60) { const eR = [cx + shW + 26, shY + 26]; hR = [cx + 28, hy + 44]; s.push(limbO(Rs, eR, 26, 22, shirt, 5), limbO(eR, hR, 20, 17, sk, 5)); }
      else { const eR = [cx + shW + 10, shY + 64]; hR = [cx + shW + 6 - sw, 262]; s.push(limbO(Rs, eR, 26, 22, shirt, 5), limbO(eR, hR, 20, 17, sk, 5)); }
      s.push(`<ellipse cx="${hL[0]}" cy="${hL[1] + 2}" rx="10" ry="12" fill="${sk}" stroke="${OUT}" stroke-width="3"/><ellipse cx="${hR[0]}" cy="${hR[1] + 2}" rx="10" ry="12" fill="${sk}" stroke="${OUT}" stroke-width="3"/>`);
    }
    // neck & head
    s.push(`<rect x="${cx - 10}" y="${hy + 34}" width="20" height="${shY - hy - 30}" fill="${sk}" stroke="${OUT}" stroke-width="3"/>`);
    s.push(`<g transform="rotate(${tilt} ${cx} ${hy})">`);
    s.push(`<ellipse cx="${cx}" cy="${hy}" rx="34" ry="39" fill="${sk}" stroke="${OUT}" stroke-width="4"/>`);
    s.push(`<path d="M${cx - 36} ${hy - 4}q-4 -34 24 -44q32 -8 46 10q10 14 4 34q-4 -18 -20 -24q-14 12 -38 10q-10 4 -16 14z" fill="${HAIR}" stroke="${OUT}" stroke-width="3"/>`);
    s.push(`<path d="M${cx - 28} ${hy + 14}q2 26 28 28q26 -2 28 -28q-4 14 -12 16q-16 -6 -32 0q-8 -2 -12 -16z" fill="${HAIR}" opacity=".85"/>`);
    const f = fa / 100, eyeY = hy - 2;
    s.push(f > .55 ? `<path d="M${cx - 18} ${eyeY}q6 -6 12 0M${cx + 6} ${eyeY}q6 -6 12 0" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<circle cx="${cx - 12}" cy="${eyeY}" r="3.2" fill="${OUT}"/><circle cx="${cx + 12}" cy="${eyeY}" r="3.2" fill="${OUT}"/>`);
    s.push(f < .35 ? `<path d="M${cx - 20} ${eyeY - 12}l12 4M${cx + 20} ${eyeY - 12}l-12 4" stroke="${HAIR}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M${cx - 20} ${eyeY - 12}q6 -4 12 -2M${cx + 8} ${eyeY - 14}q6 -2 12 2" stroke="${HAIR}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
    s.push(`<path d="M${cx - 10} ${hy + 18}q10 ${(f - .4) * 16} 20 0" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    if (f > .55) s.push(`<ellipse cx="${cx - 20}" cy="${hy + 10}" rx="6" ry="3.5" fill="#e3867d" opacity=".5"/><ellipse cx="${cx + 20}" cy="${hy + 10}" rx="6" ry="3.5" fill="#e3867d" opacity=".5"/>`);
    if (sp > 65) s.push(`<path d="M${cx + 40} ${hy - 30}q6 -4 4 -12M${cx - 42} ${hy - 26}q-6 -4 -4 -12" stroke="${OUT}" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M${cx + 30} ${hy - 6}q4 8 0 12q-4 -4 0 -12z" fill="#7fb6c9" stroke="${OUT}" stroke-width="1.5"/>`);
    s.push(`</g>`);
    return `<g transform="translate(${jx.toFixed(1)} ${jy.toFixed(1)})">${s.join('')}</g>`;
  }
  function verdict(sp, fd, po, fa) {
    const sc = (100 - sp) * .28 + (100 - fd) * .28 + (100 - Math.abs(po - 50) * 2) * .22 + fa * .22;
    let t = sc > 74 ? ['Easy', 'Looks like he owns the place, in a nice way. You\'d happily sit next to him.'] : sc > 54 ? ['Fine', 'Seems alright. Probably a nice guy, maybe a little on guard.'] : sc > 34 ? ['On edge', 'Something is bothering him. You might keep your distance.'] : ['Nervous wreck', 'Is he okay? You start feeling anxious just watching him.'];
    const notes = []; if (po > 72) notes.push('The puffed-up chest reads as trying too hard.'); if (po < 28) notes.push('Folded in, he looks like he wants to disappear.'); if (fd > 60) notes.push('The neck-rubbing and foot-tapping give it away.'); if (sp > 65) notes.push('Everything is too quick.');
    return `<b>${t[0]}</b>${t[1]}${notes.length ? ' ' + notes.join(' ') : ''}`;
  }
  function frame(t) {
    const sp = v('bd-speed'), fd = v('bd-fidget'), po = v('bd-post'), fa = v('bd-face'), amp = sp / 100 * 2.2, ph = t / (900 - sp * 6);
    svg.innerHTML = figure(sp, fd, po, fa, Math.sin(ph * 5.3) * amp, Math.cos(ph * 4.1) * amp * .6, ph);
    raf = requestAnimationFrame(frame);
  }
  const upd = () => { $('#bd-read').innerHTML = verdict(v('bd-speed'), v('bd-fidget'), v('bd-post'), v('bd-face')); svg.innerHTML = figure(v('bd-speed'), v('bd-fidget'), v('bd-post'), v('bd-face'), 0, 0, 0); };
  $$('.body-ctl input').forEach(i => i.addEventListener('input', upd)); upd();
  vis(svg, on => { cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame); else svg.innerHTML = figure(v('bd-speed'), v('bd-fidget'), v('bd-post'), v('bd-face'), 0, 0, 0); });
  svg.innerHTML = figure(v('bd-speed'), v('bd-fidget'), v('bd-post'), v('bd-face'), 0, 0, 0);
})();

/* Fig 9 — talk speed */
(function pace() {
  const T = ["So basically I was at this café right and the guy asks my name for the coffee and I say Sid and he writes, like, Sad? On the cup? Which, honestly, fair? Haha. Anyway.", "So I'm at this café. | The guy asks my name for the coffee. | I say, Sid. || He writes... | Sad. || Honestly? | Fair."];
  const wpm = [270, 150];
  T.forEach((t, i) => { $('#pace-' + i).innerHTML = t.split(' ').map(w => w === '|' ? '<i class="pz" data-p="1"></i>' : w === '||' ? '<i class="pz" data-p="2"></i>' : `<span>${w}</span> `).join(''); });
  const timers = [[], []];
  $('#fig-pace').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || b.tagName !== 'BUTTON') return; const i = +b.dataset.p, box = $('#pace-' + i);
    timers[i].forEach(clearTimeout); timers[i] = []; $$('span,.pz', box).forEach(s => s.classList.remove('on'));
    let t = 0; const per = 60000 / wpm[i];
    $$('span,.pz', box).forEach(el => { if (el.classList.contains('pz')) { t += el.dataset.p === '2' ? 900 : 450; timers[i].push(setTimeout(() => el.classList.add('on'), t - 300)); } else { timers[i].push(setTimeout(() => el.classList.add('on'), t)); t += per; } });
  });
})();

/* Fig 10 — funny zone */
(function bv() {
  const D = [[.06, .92, '"So, do you come here often?"', 'Totally safe, zero surprise. Not offensive, just forgettable.', 'boring'],
    [.4, .8, '"Full disclosure, this casual look took me an hour."', 'A small, harmless violation aimed at himself. Makes him human, and she laughs.', 'funny'],
    [.66, .84, '"This menu has fourteen kinds of fusion and I\'m scared of all of them."', 'Mocking a situation they\'re both in. Shared absurdity is the easiest laugh there is.', 'funny'],
    [.52, .7, '"Rapid fire: chai or coffee? Mountains or beach? Choose carefully, this decides everything."', 'Playful mock-seriousness. A game, not a joke, and very safe.', 'funny'],
    [.76, .6, '"You eat like a man who\'s been told the restaurant is closing."', 'Teasing her about something she just did, with a smile. Lands if the vibe is good.', 'funny'],
    [.7, .34, '"Your ex sounds like a clown."', 'Risky. He doesn\'t know how she feels about it yet. Could land, could make her defensive.', 'risky'],
    [.66, .2, '"Wow, you actually look like your photos!"', 'Meant as a compliment, heard as "I expected you to look worse".', 'ouch'],
    [.94, .06, 'A joke about her weight.', 'All violation, nothing benign. Never funny, and the date is over.', 'ouch']];
  const svg = $('#bv-svg'), X = v => 60 + v * 440, Y = b => 340 - b * 310;
  svg.innerHTML = `<rect x="60" y="30" width="440" height="310" rx="12" fill="#fff" stroke="${OUT}" stroke-width="2.5"/>
  <path d="M${X(.3)} ${Y(1)}L${X(1)} ${Y(1)}L${X(1)} ${Y(.62)}Q${X(.8)} ${Y(.4)} ${X(.62)} ${Y(.48)}Q${X(.42)} ${Y(.58)} ${X(.3)} ${Y(.72)}Z" fill="#f4b942" fill-opacity=".35" stroke="#b97f12" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="${X(.98)}" y="${Y(.93)}" text-anchor="end" font-family="Shrikhand" font-size="26" fill="#b97f12">the funny zone</text>
  <text class="lbl" x="${X(.08)}" y="${Y(.55)}" font-family="DM Mono" font-size="14" fill="#6f665a">boring</text><text class="lbl" x="${X(.58)}" y="${Y(.1)}" text-anchor="end" font-family="DM Mono" font-size="14" fill="#6f665a">offensive →</text>
  <text class="lbl" x="280" y="368" text-anchor="middle" font-family="DM Mono" font-size="13" fill="#26221d">how much it breaks a rule →</text><text class="lbl" x="30" y="185" text-anchor="middle" font-family="DM Mono" font-size="13" fill="#26221d" transform="rotate(-90 30 185)">how safe it feels →</text>
  ${D.map((d, i) => `<g class="dot" data-i="${i}"><circle cx="${X(d[0])}" cy="${Y(d[1])}" r="16" fill="${d[4] === 'funny' ? '#8fb39a' : d[4] === 'boring' ? '#dceaf0' : d[4] === 'risky' ? '#f4b942' : '#e3867d'}" stroke="${OUT}" stroke-width="2.5"/><text x="${X(d[0])}" y="${Y(d[1]) + 5}" text-anchor="middle" font-family="Albert Sans" font-weight="800" font-size="14" fill="${OUT}" pointer-events="none">${i + 1}</text></g>`).join('')}`;
  svg.addEventListener('click', e => { const g = e.target.closest('.dot'); if (!g) return; const d = D[+g.dataset.i]; $$('.dot circle', svg).forEach(c => c.setAttribute('stroke-width', 2.5)); $('circle', g).setAttribute('stroke-width', 5); $('#bv-say').innerHTML = `<p class="q">${d[2]}</p><p><b>${{ funny: 'Lands.', boring: 'Boring.', risky: 'Risky.', ouch: 'Ouch.' }[d[4]]}</b> ${d[3]}</p>`; });
})();

/* Fig 11 — four kinds of funny */
(function sort() {
  const L = [['"Remember when we got lost in Lonavala and ended up at a stranger\'s wedding?"', 'aff', 'A shared story that bonds the group.'], ['"Okay, everyone describe their week as a movie title."', 'aff', 'A little game that pulls everyone in.'], ['"Our waiter is clearly having the best day of anyone here."', 'aff', 'Warm observation, nobody is the target.'],
    ['"Flight delayed four hours. Great, more time to judge everyone\'s luggage."', 'enh', 'Finding the funny side of his own bad luck.'], ['"Failed my driving test. The cone and I are no longer on speaking terms."', 'enh', 'Laughing at the situation, not at himself as a person.'], ['"My code broke in production. Somewhere, a senior developer is smiling."', 'enh', 'Turning stress into a wry joke.'],
    ['"Nice shirt. Did you lose a bet?"', 'agg', 'A put-down dressed as a joke.'], ['"Wow, you finally said something smart."', 'agg', 'Sarcasm with a target.'], ['"Relax, it was a joke. Why are you so sensitive?"', 'agg', 'Blaming the other person for being hurt.'],
    ['"I\'m such an idiot, I ruin everything, haha."', 'def', 'Running himself down. Once is fine, constantly is sad.'], ['"Don\'t worry, nobody would date me either."', 'def', 'Fishing for reassurance through a joke.'], ['"I\'m basically a walking disaster. It\'s my brand."', 'def', 'Making his own worst view of himself the joke.']];
  const N = { aff: 'Affiliative', enh: 'Self-enhancing', agg: 'Aggressive', def: 'Self-defeating' };
  let q = shuffle(L), i = 0, score = 0;
  const box = $('#sort');
  function render() {
    if (i >= q.length) { box.innerHTML = `<div class="sort-card"><p class="q">${score} out of ${q.length}.</p><p class="sort-fb">${score >= 10 ? 'You have a very good ear for this.' : score >= 7 ? 'Solid. The self-enhancing and self-defeating ones are the trickiest to tell apart.' : 'Tricky, right? The difference is often whether someone ends up smaller.'}</p><button class="btn" id="sort-again">Again</button></div>`; $('#sort-again').onclick = () => { q = shuffle(L); i = 0; score = 0; render(); }; return; }
    box.innerHTML = `<div class="sort-card"><div class="sort-top"><span>${i + 1} / ${q.length}</span><span>score ${score}</span></div><p class="q">${q[i][0]}</p><div class="sort-btns">${Object.entries(N).map(([k, v]) => `<button class="${k}" data-k="${k}">${v}</button>`).join('')}</div><div class="sort-fb"></div></div>`;
    $('.sort-btns', box).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || box.dataset.lock) return; box.dataset.lock = 1; const ok = b.dataset.k === q[i][1]; if (ok) score++; $('.sort-fb', box).innerHTML = `<b>${ok ? 'Yes,' : 'Actually,'} ${N[q[i][1]].toLowerCase()}.</b> ${q[i][2]}`; setTimeout(() => { delete box.dataset.lock; i++; render(); }, ok ? 1600 : 2600); });
  }
  render();
})();

/* Fig 12 — tease or ouch */
(function tease() {
  const L = [['Second date, at a restaurant', '"Paneer tikka again? You\'re the most adventurous woman alive."', 1, 'About a choice, exaggerated, said with a grin. Classic good tease.'],
    ['She laughs at something', '"Your laugh is so loud. Kind of embarrassing."', 0, 'About who she is, not what she did, and not exaggerated. That\'s just criticism.'],
    ['She parallel parks perfectly', '"One go? Okay, I\'m officially intimidated."', 1, 'A compliment disguised as a tease. Very hard to get wrong.'],
    ['Talking about her work', '"You\'re not like other girls, you\'re actually smart."', 0, 'A backhanded compliment that insults every other woman, and her by implication.'],
    ['She wins an argument about a movie', '"Fine, you win. Mainly because you\'re terrifying."', 1, 'Playfully conceding. Exaggerated and warm.'],
    ['She looks tired', '"You\'d look prettier if you smiled more."', 0, 'Unsolicited comment on her looks. Nobody has ever enjoyed hearing this.'],
    ['She shows you her playlist', '"I need to report this playlist to the authorities."', 1, 'Teasing taste, not the person. Obviously not serious.'],
    ['At dinner', '"Wow, you eat a lot for a girl."', 0, 'About her body. Never tease about bodies.'],
    ['Meeting her family', '"Your sister seems like the fun one."', 0, 'Compares her to family. Pokes at a possible insecurity.'],
    ['She picked a terrible movie', '"You\'re banned from choosing the movie until 2027."', 1, 'Exaggerated, about a choice, and an inside joke in the making.']];
  let q = shuffle(L), i = 0, res = [];
  const box = $('#tease');
  function render() {
    const prog = `<div class="prog">${q.map((_, k) => `<i class="${res[k] === undefined ? '' : res[k] ? 'g' : 'b'}"></i>`).join('')}</div>`;
    if (i >= q.length) { const s = res.filter(Boolean).length; box.innerHTML = `<div class="tease-card">${prog}<p class="q">${s} of ${q.length} right.</p><p class="tease-fb">The pattern: good teases poke at <b>choices</b>, are <b>obviously exaggerated</b>, and are often secretly compliments. Ouches poke at <b>bodies, looks, family or identity</b>.</p><button class="btn" id="ts-again">Again</button></div>`; $('#ts-again').onclick = () => { q = shuffle(L); i = 0; res = []; render(); }; return; }
    box.innerHTML = `<div class="tease-card">${prog}<p class="ctx">${q[i][0]}</p><p class="q">${q[i][1]}</p><div class="tease-btns"><button class="ok" data-v="1">She laughs</button><button class="no" data-v="0">She winces</button></div><div class="tease-fb"></div></div>`;
    $('.tease-btns', box).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || box.dataset.lock) return; box.dataset.lock = 1; const ok = +b.dataset.v === q[i][2]; res[i] = ok; $('.tease-fb', box).innerHTML = `<b>${q[i][2] ? 'Tease.' : 'Ouch.'}</b> ${q[i][3]}`; setTimeout(() => { delete box.dataset.lock; i++; render(); }, 2300); });
  }
  render();
})();

/* Fig 13 — idea machine */
(function fun() {
  const I = [
    ['friends', 0, 'hi', 'Sunrise walk on Marine Drive, then cutting chai at the first stall that\'s open.', 'Free, a little epic, and nobody\'s phone comes out.'],
    ['friends', 0, 'lo', 'Board-game night at yours. Everyone brings one snack and one terrible game.', 'Low effort, high laughs. The terrible games are the best part.'],
    ['friends', 0, 'hi', 'Be tourists in your own city: take the train to a station none of you has ever got off at, and explore.', 'Novelty for the price of a ticket.'],
    ['friends', 1, 'hi', 'Cricket in the park. Losing team buys the vada pav.', 'Competition plus food: the oldest recipe for a good Sunday.'],
    ['friends', 1, 'lo', 'Cook-off: everyone makes one dish under ₹200. Secret ballot for the winner.', 'Everyone has a job, and the bad dishes are the funny ones.'],
    ['friends', 1, 'hi', 'Find an open mic night. Draw lots for who has to sign up.', 'Mild terror, maximum stories.'],
    ['friends', 2, 'hi', 'A monsoon trek near Lonavala, sorted in one group chat by tonight.', 'Muddy, wet, and the photo you\'ll all still talk about in ten years.'],
    ['friends', 2, 'lo', 'Rent a farmhouse for a night: one pool, one playlist, zero agenda.', 'Doing nothing together is a plan too.'],
    ['date', 0, 'hi', 'Walk somewhere with a view at sunset and invent backstories for the people walking past.', 'Free, playful, and you learn how her mind works.'],
    ['date', 0, 'lo', 'Bookshop browse: ten minutes to find the book the other person should read next.', 'Low pressure, lots to talk about.'],
    ['date', 1, 'hi', 'Street-food crawl: three stalls, you each pick one, and rate them like serious judges.', 'Moving around keeps nerves down and conversation up.'],
    ['date', 1, 'lo', 'A café with board games. Losing to her at Jenga is great for your image.', 'Built-in things to laugh about.'],
    ['date', 1, 'hi', 'Go-karting or bowling. Friendly trash talk encouraged.', 'A bit of competition gets everyone laughing.'],
    ['date', 2, 'hi', 'A pottery or cooking class together.', 'Being bad at something new, side by side, is weirdly bonding.'],
    ['date', 2, 'lo', 'Dinner somewhere lovely, then dessert at a second place.', 'Two venues makes one evening feel like an adventure.'],
    ['her', 0, 'lo', 'Blanket fort and the worst-rated movie you can find. Rate it out of ten at the end, very seriously.', 'Play is how couples stay friends.'],
    ['her', 0, 'hi', 'Recreate your first date, but swap who plans each part.', 'Nostalgia plus a twist.'],
    ['her', 0, 'lo', 'Cook a cuisine neither of you has tried, using only what\'s in the kitchen.', 'Guaranteed chaos, guaranteed laughs.'],
    ['her', 1, 'hi', 'Pick a random neighbourhood, take a cab there and explore with no plan.', 'Couples who do new things together report feeling closer.'],
    ['her', 1, 'lo', 'Karaoke at home with a cheap mic. Duets are compulsory.', 'Nobody can be cool while singing badly, which is the point.'],
    ['her', 1, 'hi', 'Learn a dance from a YouTube video in one evening. Perform it for nobody.', 'Silly, physical, close.'],
    ['her', 2, 'hi', 'Book a surprise overnight trip and only tell her what to pack.', 'Effort, mystery and a story for years.'],
    ['her', 2, 'lo', 'A long, slow brunch at the place she keeps mentioning, with nowhere to be after.', 'You were listening. That\'s the gift.']];
  const who = seg($('#fn-who'), () => {}), bud = seg($('#fn-bud'), () => {}), en = seg($('#fn-en'), () => {});
  let last = -1;
  $('#fn-go').addEventListener('click', () => {
    const w = who(), b = +bud(), e = en();
    let pool = I.map((x, k) => k).filter(k => I[k][0] === w && I[k][1] === b && I[k][2] === e);
    if (pool.length < 2) pool = I.map((x, k) => k).filter(k => I[k][0] === w && Math.abs(I[k][1] - b) <= 1);
    pool = pool.filter(k => k !== last); const k = pool[Math.floor(Math.random() * pool.length)]; last = k;
    const backups = I.map((x, j) => j).filter(j => I[j][0] === w && I[j][1] <= b && j !== k); const bk = I[backups[Math.floor(Math.random() * backups.length)]];
    const card = $('#fn-card'); card.classList.remove('spin'); void card.offsetWidth; card.classList.add('spin');
    card.innerHTML = `<p class="fn-idea">${I[k][3]}</p><p class="fn-why">${I[k][4]}</p>`;
    $('#fn-plan').textContent = `Plan B, held loosely: ${bk[3].replace(/\.$/, '')}.`;
  });
})();

/* Fig 14 — traits */
(function traits() {
  const T = [['Kind and understanding', 'calm', 'Patient when she\'s had a bad day. Nice to waiters. Remembers what matters to her. Very hard to do while rattled.'], ['Intelligent', 'other', 'Curious and thoughtful. Not a quiz champion, just someone who thinks and is interesting to talk to.'], ['Exciting personality', 'fun', 'Suggests things, tells good stories, makes ordinary days feel less ordinary. The fun half, exactly.'], ['Healthy', 'other', 'Looks after himself: sleeps, moves, eats something green now and then.'], ['Easygoing', 'calm', 'Doesn\'t make a drama of small things. Plans change and he\'s still smiling. Literally the title of this piece.'], ['Physically attractive', 'other', 'It mattered, but sat mid-list for women. Grooming, posture and a relaxed face do a lot here.'], ['Creative and artistic', 'fun', 'Has ideas, makes things, notices beauty.'], ['Good earning capacity', 'other', 'Women weighted it more than men did, but it still sat below kindness, intelligence and personality.'], ['College graduate', 'other', ''], ['Wants children', 'other', ''], ['Good heredity', 'other', ''], ['Good family background', 'other', ''], ['Religious', 'other', '']];
  const C = { calm: '#8fb39a', fun: '#ef7d3c', other: '#cfc5b3' }, L = { calm: 'calm half', fun: 'fun half', other: '' };
  $('#traits').innerHTML = T.map((t, i) => `<button class="tr" data-i="${i}"><span class="rk">${i + 1}</span><span class="bar" style="--w:0%;--c:${C[t[1]]}"><span>${t[0]}</span><em>${L[t[1]]}</em></span>${t[2] ? `<span class="more">${t[2]}</span>` : ''}</button>`).join('');
  once($('#traits'), () => $$('#traits .bar').forEach((b, i) => setTimeout(() => b.style.setProperty('--w', (100 - i * 6.5) + '%'), i * 60)));
  $('#traits').addEventListener('click', e => { const b = e.target.closest('.tr'); if (b && $('.more', b)) b.classList.toggle('open'); });
})();

/* Fig 15 — texting */
(function text() {
  const N = {
    s: { her: [], opts: [['Hey Tara! Sid, from Ishaan\'s birthday. You were right about the cake, it was criminal. Good to meet you :)', 12, 10, 'a1'], ['hey', -2, -8, 'a2'], ['Hi Tara, hope you don\'t mind me texting, I got your number from Ishaan, hope that\'s okay, I just really enjoyed talking to you and wanted to say hi, no pressure to reply at all!!', -18, -6, 'a3']] },
    a1: { gap: '4 hours later', her: ['Haha it really was. Great to meet you too! Sorry, crazy day'], next: 'b' },
    a2: { gap: '6 hours later', her: ['hey :)'], next: 'b' },
    a3: { gap: '5 hours later', her: ['Haha of course it\'s fine! Nice to meet you too'], next: 'b' },
    b: { her: [], opts: [['No worries! Hope the day got better. Hey, there\'s a small jazz night in Bandra on Thursday. Want to come?', 14, 16, 'c1'], ['4 hours?? I thought you were ignoring me lol', -20, -14, 'c2'], ['np. so wyd', -2, -6, 'c3']] },
    c1: { gap: '20 minutes later', her: ['Ooh I love jazz. Thursday works!'], next: 'd1' },
    c2: { gap: '3 hours later', her: ['Haha... no, just busy'], next: 'd2' },
    c3: { gap: '2 hours later', her: ['not much, just home'], next: 'd2' },
    d1: { her: [], opts: [['Great. 8 pm at the café by the station. I\'ll be the one in the questionable hat.', 12, 14, 'e1'], ['Amazing!!! Can\'t wait!!! What do you drink? Should I book? Are you SURE Thursday is okay??', -16, -8, 'e2'], ['cool', -2, -4, 'e3']] },
    d2: { her: [], opts: [['Fair, I\'m just home too. Anyway, I\'m going to a little jazz night Thursday. Come along if you\'re free.', 16, 14, 'e4'], ['?', -12, -10, 'e5'], ['(Send nothing for now.)', 6, 0, 'e6']] },
    e1: { gap: '5 minutes later', her: ['Haha deal. See you Thursday!'], end: 'They\'re going on a date. Warm, direct, light, and he didn\'t over-explain once.' },
    e2: { gap: '1 hour later', her: ['Haha yes it\'s fine! Let\'s just see on the day'], end: 'She\'s still coming, probably. But the excitement-overload made it feel like a big deal, and big deals are scary.' },
    e3: { gap: '', her: ['...'], end: 'The plan is vague. Without a time or place, a "yes" often quietly turns into nothing.' },
    e4: { gap: '30 minutes later', her: ['Oh nice, actually that sounds fun. What time?'], end: 'Recovered beautifully. A real plan, no pressure, no sulking about the slow reply.' },
    e5: { gap: '', her: ['(read 9:42 pm)'], end: 'Double-texting "?" after a short reply reads as needy. She\'s gone quiet.' },
    e6: { gap: 'next day', her: ['Btw what was that jazz place you mentioned at the party?'], end: 'Letting it breathe worked. Not every silence needs filling. She came back on her own.' }
  };
  let easy = 50, int = 50; const log = $('#ph-log'), opts = $('#ph-opts');
  const add = (cls, t) => { log.insertAdjacentHTML('beforeend', `<div class="msg ${cls}">${t}</div>`); log.scrollTop = log.scrollHeight; };
  const meters = () => { $('#m-easy').style.width = easy + '%'; $('#m-easy').style.background = easy > 60 ? '#8fb39a' : easy > 35 ? '#f4b942' : '#d0472f'; $('#m-int').style.width = int + '%'; $('#m-int').style.background = int > 60 ? '#e3867d' : int > 35 ? '#f4b942' : '#cfc5b3'; };
  function go(id) {
    const n = N[id]; opts.innerHTML = '';
    const after = () => { if (n.end) { $('#ph-read').textContent = n.end; $('#ph-st').textContent = 'last seen recently'; return; } if (n.next) return go(n.next); opts.innerHTML = n.opts.map((o, k) => `<button data-k="${k}">${o[0]}</button>`).join(''); };
    let t = 0; if (n.gap) { setTimeout(() => add('sys', n.gap), 300); t = 900; $('#ph-st').textContent = 'typing...'; }
    n.her.forEach((h, k) => setTimeout(() => { add('her', h); $('#ph-st').textContent = 'online'; }, t + k * 700));
    setTimeout(after, t + n.her.length * 700 + 200);
    opts.onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = n.opts[+b.dataset.k]; if (!o[0].startsWith('(')) add('me', o[0]); else add('sys', 'Sid puts the phone down'); easy = clamp(easy + o[1], 4, 100); int = clamp(int + o[2], 4, 100); meters(); opts.innerHTML = ''; go(o[3]); };
  }
  function reset() { log.innerHTML = '<div class="msg sys">Saturday, 11:40 am</div>'; easy = 50; int = 50; meters(); $('#ph-read').textContent = ''; go('s'); }
  $('#ph-reset').addEventListener('click', reset); reset();
})();

/* Fig 16 — attachment */
(function attach() {
  const svg = $('#att-svg'); let ax = .25, ay = .25; // ax avoidance, ay anxiety
  const Q = [['I worry my partner doesn\'t really love me.', 'y'], ['If they don\'t reply for hours, I imagine reasons.', 'y'], ['I need a lot of reassurance.', 'y'], ['I get uneasy when someone gets very close.', 'x'], ['I prefer not to depend on anyone.', 'x'], ['When things get emotional, I want to leave the room.', 'x']];
  const A = Q.map(() => null);
  $('#att-qs').innerHTML = Q.map((q, i) => `<div class="att-q"><span>${q[0]}</span><span class="yn" data-i="${i}"><button data-v="1">Yes</button><button data-v="0">No</button></span></div>`).join('');
  const R = { secure: ['Secure', 'Texts when he has something to say, not to check you still like him.', 'Stays in the room, stays warm, says what he feels.', 'Close and independent at the same time.', 'You\'re already there. Your steadiness rubs off on the people you love.'], anxious: ['Anxious', 'Watches for the reply. "Seen" with no answer can ruin an afternoon.', 'Protests loudly to get closeness back, then apologises.', 'Intense and devoted, and often worried it won\'t last.', 'Assume the boring reason. Build a life full enough that one text can\'t sink it.'], avoidant: ['Avoidant', 'Slow to reply, and keeps it short. Feels crowded by too many messages.', 'Shuts down, goes quiet or leaves.', 'Loyal, but keeps a door half shut. Partners feel locked out.', 'Practise saying one feeling out loud a day. Stay in the room for ten more minutes.'], fearful: ['Fearful', 'Hot and cold: wants closeness, then pulls back when he gets it.', 'Swings between clinging and walking out.', 'Wants love and doesn\'t quite trust it.', 'Go slowly, pick a steady partner, and consider a good therapist. This is very changeable.'] };
  function draw() {
    const X = 20 + ax * 360, Y = 380 - ay * 360, k = ay < .5 ? (ax < .5 ? 'secure' : 'avoidant') : (ax < .5 ? 'anxious' : 'fearful');
    svg.innerHTML = `<rect x="20" y="20" width="180" height="180" fill="#f7d3cc"/><rect x="200" y="20" width="180" height="180" fill="#ece0ee"/><rect x="20" y="200" width="180" height="180" fill="#d8eadf"/><rect x="200" y="200" width="180" height="180" fill="#dceaf0"/><rect x="20" y="20" width="360" height="360" rx="4" fill="none" stroke="${OUT}" stroke-width="3"/><path d="M200 20V380M20 200H380" stroke="${OUT}" stroke-width="2" stroke-dasharray="6 6"/>
    <text x="34" y="46" font-family="Shrikhand" font-size="20" fill="#133c40">Anxious</text><text x="366" y="46" text-anchor="end" font-family="Shrikhand" font-size="20" fill="#133c40">Fearful</text><text x="34" y="368" font-family="Shrikhand" font-size="20" fill="#133c40">Secure</text><text x="366" y="368" text-anchor="end" font-family="Shrikhand" font-size="20" fill="#133c40">Avoidant</text>
    <text x="200" y="398" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#6f665a">avoids closeness →</text><text x="10" y="200" text-anchor="middle" font-family="DM Mono" font-size="11" fill="#6f665a" transform="rotate(-90 10 200)">worries about losing them →</text>
    <circle cx="110" cy="302" r="40" fill="none" stroke="#133c40" stroke-width="2" stroke-dasharray="4 4"/><text x="110" y="250" text-anchor="middle" font-family="Shadows Into Light Two" font-size="16" fill="#133c40">the easy corner</text>
    <g style="cursor:grab"><circle cx="${X}" cy="${Y}" r="26" fill="#ef7d3c" opacity=".25"/><circle cx="${X}" cy="${Y}" r="14" fill="#ef7d3c" stroke="${OUT}" stroke-width="3"/></g>`;
    const r = R[k]; $('#att-read').innerHTML = `<b>${r[0]}</b><dl><dt>Texting</dt><dd>${r[1]}</dd><dt>Fights</dt><dd>${r[2]}</dd><dt>Love</dt><dd>${r[3]}</dd><dt>Easy move</dt><dd>${r[4]}</dd></dl>`;
  }
  let drag = false;
  const pos = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 400; ax = clamp((x - 20) / 360, 0, 1); ay = clamp((380 - y) / 360, 0, 1); draw(); };
  svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); pos(e); });
  svg.addEventListener('pointermove', e => { if (drag) pos(e); });
  svg.addEventListener('pointerup', () => drag = false);
  $('#att-qs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const o = b.parentElement, i = +o.dataset.i; A[i] = +b.dataset.v; $$('button', o).forEach(x => x.classList.toggle('on', x === b)); const ys = A.filter((a, j) => Q[j][1] === 'y' && a !== null), xs = A.filter((a, j) => Q[j][1] === 'x' && a !== null); if (ys.length) ay = .12 + ys.reduce((s, a) => s + a, 0) / 3 * .8; if (xs.length) ax = .12 + xs.reduce((s, a) => s + a, 0) / 3 * .8; draw(); });
  draw();
})();

/* Fig 17 — five scenes */
(function scenes() {
  const S = [['Meher comes home from work, drops her bag and says, "Don\'t talk to me right now."', [['"What did I do?"', 22, 'Makes her bad day about you. Now she has to manage your feelings too.'], ['"Got it. I\'ll make chai. I\'m here when you want to talk."', -12, 'Perfect. Not personal, not pushy, and warm. She\'ll probably talk in twenty minutes.'], ['Go quiet and sulk in the other room.', 16, 'Cold. When she comes out she\'ll find a second problem waiting for her.']]],
    ['She\'s out with her friends. You texted at 9. It\'s now midnight, no reply.', [['Send "??" and then "Hello??"', 22, 'Anxious pings feel like being monitored. She\'s having fun, not plotting.'], ['Text her friend to check where she is.', 30, 'Now her friends think you\'re controlling. That one will come up again.'], ['Assume she\'s having fun and go to sleep. Morning: "How was the night?"', -12, 'Trusting, relaxed, interested. That\'s exactly the boyfriend her friends will approve of.']]],
    ['At dinner she mentions she ran into her ex and they got a quick coffee to catch up.', [['"Why would you have coffee with HIM?"', 24, 'Accusing before asking. She\'ll feel judged for being honest, and be less honest next time.'], ['Notice a flicker of jealousy, breathe, and ask: "Oh, how\'s he doing? Was it weird?"', -8, 'Curious, not suspicious. If something genuinely bothers you, you can raise it calmly later.'], ['"Cool." Then go cold for the rest of the evening.', 18, 'Fake chill. She\'ll feel the chill and not know what to do with it.']]],
    ['You booked a table for 8. At 7:55 she texts: "Running 30 min late, sorry!!"', [['"Seriously? I booked this a week ago."', 14, 'True, but now she arrives stressed and guilty, and the evening starts on the back foot.'], ['"No stress. I\'ll grab a drink at the bar. Text me when you\'re close."', -12, 'Easy. The plan bent, nothing broke. If she\'s late every time, that\'s a separate calm chat.'], ['Cancel the booking. "Forget it."', 32, 'Punishing a small thing with a big reaction. The plan wasn\'t the point; she was.']]],
    ['She\'s upset: "You always check your phone when I\'m talking."', [['"I do not. You\'re on yours all the time too."', 24, 'Defend and counter-attack. Now it\'s a debate about who\'s worse.'], ['Breathe. "You\'re right, I do that. Sorry. Phone\'s going in the drawer."', -16, 'Owning it without a "but" is the most disarming thing a man can do.'], ['"Okay, okay. Whatever." Keep scrolling.', 30, 'Dismissive. Contempt is the most corrosive thing in a relationship.']]]];
  let i = 0, temp = 30, cur = []; const svg = $('#sc-svg');
  function thermo() { const h = 20 + temp * 2.2, col = temp > 70 ? '#d0472f' : temp > 45 ? '#ef7d3c' : temp > 25 ? '#f4b942' : '#8fb39a'; svg.innerHTML = `<rect x="26" y="10" width="28" height="250" rx="14" fill="#fff8ea" stroke="#f3eadb" stroke-width="3"/><rect x="33" y="${252 - h}" width="14" height="${h}" rx="7" fill="${col}" style="transition:all .6s"/><circle cx="40" cy="268" r="24" fill="${col}" stroke="#f3eadb" stroke-width="3"/>`; $('#sc-tv').textContent = temp > 70 ? 'Boiling' : temp > 45 ? 'Tense' : temp > 25 ? 'Calm' : 'Cosy'; }
  function render() {
    thermo();
    if (i >= S.length) { $('#sc-n').textContent = 'The end of the week'; $('#sc-t').textContent = temp <= 25 ? 'Cosy. Five wobbles, zero fights. That\'s what a steady boyfriend feels like to live with.' : temp <= 45 ? 'Calm, mostly. A couple of moments got warm, but nothing a good conversation can\'t fix.' : 'It got heated. Every one of these was a small thing that turned into a big one. Try again, picking the boring, warm option.'; $('#sc-opts').innerHTML = ''; $('#sc-fb').innerHTML = '<button class="btn" id="sc-again">Replay the week</button>'; $('#sc-again').onclick = () => { i = 0; temp = 30; render(); }; return; }
    $('#sc-n').textContent = `Scene ${i + 1} of ${S.length}`; $('#sc-t').textContent = S[i][0]; $('#sc-fb').innerHTML = '';
    cur = shuffle(S[i][1]); $('#sc-opts').innerHTML = cur.map((o, k) => `<button data-k="${k}">${o[0]}</button>`).join('');
  }
  $('#sc-opts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const o = cur[+b.dataset.k]; $('#sc-opts button').forEach(x => { x.disabled = true; x.classList.toggle('pick', x === b); }); temp = clamp(temp + o[1], 0, 100); thermo(); $('#sc-fb').innerHTML = `${o[2]}<br><button class="btn sm" id="sc-next">${i < S.length - 1 ? 'Next scene →' : 'See the week'}</button>`; $('#sc-next').onclick = () => { i++; render(); }; });
  render();
})();

/* Fig 18 — thirty days */
(function plan() {
  const W = [['Calm', '#133c40', ['One long breath out before answering any message today.', 'Notice one moment you got rattled. Name the feeling.', 'Walk 20% slower, all day.', 'Count to five before replying in one tense chat or meeting.', 'Assume the boring reason for one annoying thing.', 'Save one angry message as a draft. Never send it.', 'Five minutes, no phone. Just look around.']],
    ['Fun', '#ef7d3c', ['Suggest one plan to a friend.', 'Laugh out loud at one of your own mistakes.', 'Turn a boring chore into a game.', 'Tell a story with one pause before the punchline.', 'Try something you\'re bad at, in public.', 'Say yes to an invite you\'d normally skip.', 'Invent a backstory for a stranger, with a friend.']],
    ['People', '#6b4a6e', ['Ask a follow-up question and really listen to the answer.', 'Give someone a specific compliment.', 'Let someone else have the last word.', 'When someone\'s rude, give them the circumstances story.', 'Text an old friend first.', 'Talk 20% slower in one conversation.', 'Let a silence sit. Don\'t fill it.', 'Notice who sets the temperature in a room today.']],
    ['Love', '#d0472f', ['Say the warm thing out loud.', 'Give her space without asking for updates.', 'When she\'s upset, listen before fixing.', 'Suggest something new to do together.', 'Raise something small that bothered you, calmly, once.', 'Apologise for one thing without a "but".', 'Plan a date and hold it loosely.', 'Look back: what\'s easier now than thirty days ago?']]];
  const done = new Set(store.get('lrn-easy-plan', [])); let n = 0;
  $('#plan').innerHTML = W.map(w => `<div class="wk" style="--c:${w[1]}"><h4>${w[0]}</h4>${w[2].map(t => { n++; return `<label class="dy ${done.has(n) ? 'done' : ''}"><input type="checkbox" data-d="${n}" ${done.has(n) ? 'checked' : ''}><b>${n}</b><span>${t}</span></label>`; }).join('')}</div>`).join('');
  const upd = () => { $('#plan-bar').style.width = (done.size / 30 * 100) + '%'; $('#plan-bar').style.background = '#ef7d3c'; $('#plan-read').textContent = done.size === 30 ? '30 / 30. Easy does it.' : `${done.size} / 30 reps`; };
  $('#plan').addEventListener('change', e => { const c = e.target; if (!c.dataset.d) return; const d = +c.dataset.d; c.checked ? done.add(d) : done.delete(d); c.closest('.dy').classList.toggle('done', c.checked); store.set('lrn-easy-plan', [...done]); upd(); if (c.checked && [7, 14, 22, 30].includes(d)) toast(d === 30 ? 'Thirty days. You\'re the easy guy now.' : 'Week done. Nice and easy.'); });
  $('#plan-reset').addEventListener('click', () => { done.clear(); store.set('lrn-easy-plan', []); $$('#plan input').forEach(c => { c.checked = false; c.closest('.dy').classList.remove('done'); }); upd(); });
  upd();
})();

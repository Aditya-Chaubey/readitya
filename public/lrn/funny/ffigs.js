/* lrn · No.34 · Tight Five — figures */

/* Fig 1 — what kind of funny are you */
(function quiz() {
  const box = $('#quiz'); if (!box) return;
  const ST = {
    obs: ['The Observer', 'You notice what\'s odd about everyday life. That is the backbone of stand-up comedy.', 'Keep a notebook of annoyances, and get specific: brand names, times, places.', 'Don\'t just complain. Add a twist or an exaggeration.'],
    abs: ['The Absurdist', 'Your mind goes to strange, wonderful places and takes everyone with it.', 'Escalation and "yes, and". Take a silly idea and keep going.', 'Ground it in something real first, or people get lost.'],
    dry: ['The Deadpan', 'You say funny things with a straight face. Understatement is your weapon.', 'The pause, and the flat delivery. Let them catch up.', 'Make sure the warmth shows, or people may think you mean it.'],
    story: ['The Storyteller', 'You turn ordinary events into epics, with voices.', 'Cut the boring bits, act out the characters, end on the funny word.', 'Watch the length. If you hear "and then", trim.'],
    word: ['The Wordsmith', 'You play with language: reframes, inversions and puns.', 'Wit lenses, and Wilde-style inversions of familiar phrases.', 'Puns get groans. Use sparingly, and own the groan.'],
    play: ['The Playful One', 'You\'re silly, physical and you set the mood. People relax around you.', 'Games, impressions, teasing, and the dare nobody else would take.', 'Read the room. Not every room wants a dance-off.']
  };
  const Q = [
    ['Your friend\'s flight is delayed four hours. You text:', [['obs', 'Airports: the only place a ₹400 sandwich feels reasonable.'], ['abs', 'Use the time. Start a small business at gate 12.'], ['dry', 'Great news. You\'ll have time to read a novel. Possibly write one.'], ['story', 'Remind me to tell you about the time I was stuck in Patna for two days.'], ['word', 'Sounds like a plane-ly terrible day.'], ['play', '(Sends a voice note narrating it like a cricket commentator.)']]],
    ['At a party, you\'re most likely to be found…', [['obs', 'In a corner, noticing everything that\'s weird about this party.'], ['abs', 'Inventing an elaborate secret life for the host\'s cat.'], ['dry', 'Saying something so straight-faced that nobody\'s sure you\'re joking.'], ['story', 'Halfway through a story, with a small crowd.'], ['word', 'Groaning at a pun you just made.'], ['play', 'Starting the dance-off nobody asked for.']]],
    ['Which compliment would you love most?', [['obs', '"You notice things nobody else does."'], ['abs', '"Your brain is a strange and wonderful place."'], ['dry', '"I never know when you\'re serious, and I love it."'], ['story', '"Nobody tells a story like you."'], ['word', '"You\'re so quick with words."'], ['play', '"Everything\'s more fun when you\'re around."']]],
    ['Your favourite kind of comedy:', [['obs', 'Stand-up about everyday life.'], ['abs', 'Surreal sketches where nothing makes sense.'], ['dry', 'Deadpan sitcoms with long awkward pauses.'], ['story', 'Long, winding, true stories.'], ['word', 'Sharp writing and clever wordplay.'], ['play', 'Slapstick and silly physical bits.']]],
    ['The projector dies in the middle of a meeting. You:', [['obs', 'Mutter "every single Monday" and get a laugh from the person next to you.'], ['abs', 'Offer to present the slides as interpretive dance.'], ['dry', 'Say "Well. That went well." in a flat voice.'], ['story', 'Turn it into the best story of the week, later.'], ['word', '"Looks like this meeting was projected to fail."'], ['play', 'Act out the slides, with sound effects.']]],
    ['How do you usually make your friends laugh?', [['obs', 'Pointing out the funny thing we all saw.'], ['abs', 'Saying the most ridiculous thing in my head.'], ['dry', 'Understatement. Massive understatement.'], ['story', 'Retelling what happened, with voices.'], ['word', 'Puns, wordplay and rhymes.'], ['play', 'Silly faces, impressions and teasing.']]]
  ];
  let i = 0, sc = {};
  const saved = store.get('lrn-funny-quiz', null);
  function badge(k) {
    const col = { obs: '#2aa7b4', abs: '#9b6bd6', dry: '#6c8a9a', story: '#e2508b', word: '#f2b134', play: '#2f8f5b' }[k];
    return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="${col}" stroke="${OUT}" stroke-width="6"/><circle cx="100" cy="100" r="72" fill="none" stroke="#fff6e6" stroke-width="3" stroke-dasharray="6 7"/><g transform="translate(100 92)"><circle r="22" cy="-18" fill="#c9ccd6" stroke="${OUT}" stroke-width="5"/><path d="M-10 -26h20M-11 -16h22" stroke="${OUT}" stroke-width="2" opacity=".5"/><path d="M-5 4h10l-2 26h-6z" fill="#3b3b44" stroke="${OUT}" stroke-width="4"/></g><text x="100" y="160" text-anchor="middle" font-family="Yellowtail" font-size="${Math.min(30, 230 / ST[k][0].replace("The ", "").length).toFixed(0)}" fill="#fff6e6" stroke="${OUT}" stroke-width="3" paint-order="stroke">${ST[k][0].replace("The ", "")}</text></svg>`;
  }
  function result(s) {
    const tot = Object.values(s).reduce((a, b) => a + b, 0) || 1;
    const order = Object.keys(ST).sort((a, b) => (s[b] || 0) - (s[a] || 0)), k = order[0], d = ST[k];
    box.innerHTML = `<div class="qres">${badge(k)}<div><p class="read">You're mostly</p><h4>${d[0]}</h4><p>${d[1]}</p><p><b>Lean into:</b> ${d[2]}</p><p><b>Watch for:</b> ${d[3]}</p></div></div><div class="qbars">${order.map(x => `<div><span>${ST[x][0].replace('The ', '')}</span><div class="bar"><i style="width:${Math.round((s[x] || 0) / tot * 100)}%"></i></div></div>`).join('')}</div><p class="muted">Most funny people are a blend. Your second style is ${ST[order[1]][0].toLowerCase().replace('the ', 'the ')}.</p><button class="btn alt sm" id="qz-re">Take it again</button>`;
    $('#qz-re').onclick = () => { i = 0; sc = {}; store.set('lrn-funny-quiz', null); render(); };
  }
  function render() {
    if (i >= Q.length) { store.set('lrn-funny-quiz', sc); return result(sc); }
    const [q, os] = Q[i];
    box.innerHTML = `<div class="prog">${Q.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><p class="q">${q}</p><div class="opts">${shuffle(os).map(o => `<button class="chip" data-k="${o[0]}">${o[1]}</button>`).join('')}</div>`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.opts .chip'); if (!b) return; sc[b.dataset.k] = (sc[b.dataset.k] || 0) + 1; i++; render(); });
  if (saved) result(saved); else render();
})();

/* Fig 2 — hall of wits */
(function hall() {
  const box = $('#hall'); if (!box) return;
  const birbal = `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><rect width="200" height="200" fill="#f3d9a4"/><circle cx="100" cy="118" r="60" fill="#c98a5e" stroke="${OUT}" stroke-width="5"/><path d="M40 98q0 -70 60 -72q62 2 60 72q-20 -24 -60 -26q-40 2 -60 26z" fill="#e2508b" stroke="${OUT}" stroke-width="5"/><path d="M56 70q44 -26 88 0M50 86q50 -26 100 0" stroke="${OUT}" stroke-width="3" fill="none" opacity=".5"/><circle cx="100" cy="44" r="10" fill="#f2b134" stroke="${OUT}" stroke-width="4"/><path d="M100 34q8 -26 22 -30" stroke="${OUT}" stroke-width="4" fill="none"/><path d="M76 118q8 -6 16 0M108 118q8 -6 16 0" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M70 146q15 -10 30 0q15 -10 30 0q-6 10 -30 6q-24 4 -30 -6z" fill="#2a1b13"/><path d="M88 158q12 8 24 0" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 200q4 -30 60 -30q56 0 60 30z" fill="#f6efe1" stroke="${OUT}" stroke-width="5"/></svg>`;
  const C = [
    ['Birbal', '16th c. · Akbar\'s court', null, birbal, 'The sideways answer', 'In one famous tale, Akbar draws a line and asks his courtiers to make it shorter without touching it. Birbal draws a longer line beside it.', 'When someone sets a trap question, answer the frame, not the question.'],
    ['Commedia dell\'arte', '16th–18th c. · Italy', 'img/callot.jpg', null, 'The lazzo', 'A rehearsed comic bit dropped into an improvised scene. In the classic "lazzo of the fly", Arlecchino catches an imaginary fly and eats it with relish.', 'Have two or three reliable bits (a story, an impression) you can drop in anywhere.'],
    ['Oscar Wilde', '1854–1900 · Ireland', 'img/wilde.jpg', null, 'Inversion', '"I can resist everything except temptation." Take a familiar idea and turn it inside out.', 'Flip a proverb: "Early to bed, early to rise, makes a man miss all the good gossip."'],
    ['Mark Twain', '1835–1910 · USA', 'img/twain.jpg', null, 'Deadpan', 'Tell it gravely, he said, as if you don\'t even suspect it\'s funny. The straight face is the joke.', 'Deliver your funniest line in your most boring voice. Then stop.'],
    ['Groucho Marx', '1890–1977 · USA', 'img/groucho.jpg', null, 'Misdirection', '"One morning I shot an elephant in my pajamas. How he got into my pajamas I\'ll never know."', 'Build a sentence with two readings, then reveal the one nobody chose.'],
    ['Charlie Chaplin', '1889–1977 · England', 'img/chaplin.jpg', null, 'Act it out', 'In <i>The Gold Rush</i> (1925), starving, he boils his boot and eats it like a fine dinner, twirling the laces like spaghetti.', 'A face or a gesture is often funnier than the sentence. Act out the people in your stories.'],
    ['P. G. Wodehouse', '1881–1975 · England', 'img/wodehouse.jpg', null, 'The absurd simile', 'Comparisons so precise and silly they become the joke. In his spirit: "He had the look of a man who had been told the cricket was off but the wedding was on."', 'Compare small troubles to grand tragedies, and grand events to small ones.'],
    ['The Algonquin wits', '1919–1929 · New York', 'img/algonquin.gif', null, 'The live quip', 'Dorothy Parker, it was said, answered her door with "What fresh hell is this?" The Round Table ran on lines made from what had just happened.', 'The funniest line is usually about the last ten seconds. Stay present.']
  ];
  box.innerHTML = C.map((c, i) => `<button class="hc" aria-label="${c[0]}: tap to flip"><span class="in"><span class="fa"><span class="pic" ${c[2] ? `style="background-image:url('${c[2]}')"` : ''}>${c[3] || ''}</span><span class="nm">${c[0]}<small>${c[1]}</small></span></span><span class="bk"><span class="mv">${c[4]}</span><span class="ex">${c[5]}</span><span class="use"><b>Try it:</b> ${c[6]}</span></span></span></button>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('.hc'); if (b) b.classList.toggle('flip'); });
})();

/* Fig 3 — spot the laugh */
(function spot() {
  const box = $('#spot'); if (!box) return;
  const W = { R: ['Rohan', '#f2b134'], K: ['Kabir', '#2aa7b4'], N: ['Neha', '#e2508b'], D: ['Dev', '#8fd1a3'] };
  const L = [['K', 'Bhaiya, two cutting chai. One with less sugar.', 0], ['N', 'Less sugar? Since when are you healthy?', 1], ['K', 'Since Tuesday.', 1], ['D', 'Okay, but did anyone actually finish the report?', 0], ['R', 'I finished it. I\'m not proud of it.', 1], ['D', 'Why do accountants make good comedians? Because they always know the bottom line.', 0], ['N', 'Dev. No.', 1], ['R', 'Same time tomorrow?', 0], ['K', 'Are you sure? You said that last week and went home at four.', 1], ['D', 'I\'ll see you guys later.', 1]];
  box.innerHTML = L.map((l, i) => `<button class="sp" data-i="${i}"><span class="who" style="background:${W[l[0]][1]}">${l[0]}</span><span><b>${W[l[0]][0]}:</b> ${l[1]}</span><span class="tag">tap if laugh</span></button>`).join('');
  let done = false;
  box.addEventListener('click', e => { const b = e.target.closest('.sp'); if (!b || done) return; b.classList.toggle('on'); b.querySelector('.tag').textContent = b.classList.contains('on') ? 'laugh!' : 'tap if laugh'; });
  $('#spot-go').addEventListener('click', () => {
    if (done) { done = false; $$('.sp', box).forEach(b => { b.className = 'sp'; b.querySelector('.tag').textContent = 'tap if laugh'; }); $('#spot-go').textContent = 'Reveal'; $('#spot-read').textContent = ''; return; }
    done = true; let right = 0;
    $$('.sp', box).forEach((b, i) => { const g = b.classList.contains('on'), a = L[i][2]; if (g === !!a) right++; b.classList.add(a ? 'laugh' : 'x', g === !!a ? 'hit' : 'miss'); b.querySelector('.tag').textContent = a ? 'got a laugh' : 'no laugh'; });
    $('#spot-read').innerHTML = `${right} of ${L.length} right. Six lines got laughs, and almost none of them were jokes. The one real joke, Dev's, got a groan; the laugh came from Neha's "Dev. No." That's Provine's finding in miniature.`;
    $('#spot-go').textContent = 'Try again';
  });
})();

/* Fig 4 — two tracks */
(function tracks() {
  const box = $('#tracks'); if (!box) return;
  const J = [
    ['The elephant', [['One morning I shot an elephant', 'a hunting story'], ['in my pajamas.', 'I wore the pajamas'], ['How he got into my pajamas', 'switch'], ['I\'ll never know.', 'the elephant wore them']]],
    ['The eyebrows', [['I told my wife she was drawing her eyebrows too high.', 'a comment on make-up'], ['She looked', 'she reacted…'], ['surprised.', 'switch'], ['(Because of the eyebrows.)', 'her face is stuck that way']]],
    ['The doctor', [['My doctor told me I had to stop eating sweets after dinner.', 'a health story'], ['So I listened.', 'he cut down'], ['Now I have them', 'switch'], ['before dinner.', 'he obeyed the words, not the meaning']]]
  ];
  box.innerHTML = `<div class="tr-tabs seg" id="tr-tabs">${J.map((j, i) => `<button data-v="${i}" class="${i ? '' : 'on'}">${j[0]}</button>`).join('')}</div><p class="tr-line" id="tr-line"></p><svg id="tr-svg" viewBox="0 0 640 250"></svg><div class="ctl-row"><button class="btn" id="tr-next">Next beat →</button><button class="btn alt sm" id="tr-re">Start over</button></div>`;
  const svg = $('#tr-svg');
  let j = 0, k = 0;
  function draw() {
    const beats = J[j][1], sw = beats.findIndex(b => b[1] === 'switch');
    const X = n => 50 + n * 540 / (beats.length - 1), TOP = 84, BOT = 184;
    const onBottom = k >= sw;
    let s = `<text class="hd2" x="20" y="20" font-weight="800" font-size="13" style="fill:var(--muted)">WHAT YOU ASSUME</text><text class="hd2" x="20" y="${BOT + 58}" font-weight="800" font-size="13" style="fill:var(--muted)">WHAT WAS REALLY GOING ON</text>`;
    s += `<path d="M30 ${TOP}H${X(sw) - 10}" stroke-width="8" stroke-linecap="round" style="stroke:var(--cyan)"/><path d="M${X(sw) - 10} ${TOP}H610" stroke-width="8" stroke-dasharray="4 12" stroke-linecap="round" style="stroke:var(--cyan)" opacity=".4"/>`;
    s += `<path d="M30 ${BOT}H610" stroke-width="8" stroke-linecap="round" style="stroke:var(--pink)" opacity="${onBottom ? 1 : .25}"/>`;
    s += `<path d="M${X(sw - 1) + 20} ${TOP}C${X(sw)} ${TOP} ${X(sw) - 40} ${BOT} ${X(sw) + 10} ${BOT}" stroke-width="5" fill="none" stroke-dasharray="7 6" style="stroke:var(--mustard)" opacity="${onBottom ? 1 : .35}"/>`;
    beats.forEach((b, n) => { if (b[1] === 'switch') { s += `<g transform="translate(${X(n) - 14} ${(TOP + BOT) / 2})"><circle r="22" style="fill:var(--mustard)" stroke="${OUT}" stroke-width="3"/><text y="7" text-anchor="middle" font-weight="800" font-size="20" fill="#1e1a24">!</text></g>`; return; }
      const y = n < sw ? TOP : BOT; s += `<circle cx="${X(n)}" cy="${y}" r="9" style="fill:var(--paper)" stroke-width="4" stroke="${n <= k ? OUT : '#8884'}"/>`; if (n <= k) s += `<text x="${X(n) + (n === 0 ? -14 : n === beats.length - 1 ? 14 : 0)}" y="${y + (n < sw ? -18 : 32)}" text-anchor="${n === 0 ? "start" : n === beats.length - 1 ? "end" : "middle"}" class="bl ${n === k ? "cur" : ""}" font-size="13" font-weight="700" style="fill:var(--ink)">${b[1]}</text>`; });
    const mx = k < sw ? X(k) : k === sw ? X(sw) - 14 : X(k), my = k < sw ? TOP : k === sw ? (TOP + BOT) / 2 - 34 : BOT;
    s += `<g transform="translate(${mx} ${my})"><circle r="16" style="fill:var(--pink)" stroke="${OUT}" stroke-width="4"/><circle r="5" cx="-4" cy="-4" fill="#fff"/></g>`;
    svg.innerHTML = s;
    $('#tr-line').innerHTML = beats.slice(0, k + 1).map((b, n) => n === k ? `<mark style="background:var(--mustard);color:#1e1a24;border-radius:4px;padding:0 3px">${b[0]}</mark>` : b[0]).join(' ');
    $('#tr-next').disabled = k >= beats.length - 1; $('#tr-next').style.opacity = k >= beats.length - 1 ? .4 : 1;
  }
  $('#tr-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#tr-tabs button').forEach(x => x.classList.toggle('on', x === b)); j = +b.dataset.v; k = 0; draw(); });
  $('#tr-next').onclick = () => { if (k < J[j][1].length - 1) { k++; draw(); } };
  $('#tr-re').onclick = () => { k = 0; draw(); };
  draw();
})();

/* Fig 5 — punch-up desk */
(function punch() {
  const box = $('#punch'); if (!box) return;
  const T = {
    '000': 'So basically, I went to the gym yesterday, and honestly, I\'m going to be honest with you, I mostly just sat in the <mark>car park</mark> because I didn\'t feel like going in. It was kind of funny.',
    '100': 'I went to the gym yesterday. I mostly sat in the <mark>car park</mark> because I didn\'t feel like going in.',
    '010': 'So basically, I went to the gym yesterday, and honestly, I\'m going to be honest with you, I didn\'t feel like going in, so I mostly just sat in the… <mark>car park</mark>.',
    '001': 'So basically, I went to the gym yesterday, and honestly, I\'m going to be honest with you, I mostly sat in the <mark>car park</mark> for forty minutes eating a samosa because I didn\'t feel like going in. It was kind of funny.',
    '110': 'I went to the gym yesterday. Well. The <mark>car park</mark>.',
    '101': 'I went to the gym yesterday. I sat in the <mark>car park</mark> for forty minutes eating a samosa, because I didn\'t feel like going in.',
    '011': 'So basically, I went to the gym yesterday, and honestly, I\'m going to be honest with you, I didn\'t feel like going in, so I spent forty minutes in the car park. Eating a <mark>samosa</mark>.',
    '111': 'I went to the gym yesterday. Well. The car park. Forty minutes. With a <mark>samosa</mark>.'
  };
  const E = [['Cut the filler', 34, 'Every extra word gives the listener time to get ahead of you.'], ['Funny word last', 36, 'Now the laugh has a clean place to land: the full stop.'], ['Add a specific', 22, 'A samosa is a picture. "Didn\'t feel like going in" isn\'t.']];
  let st = [0, 0, 0];
  box.innerHTML = `<p class="p-line" id="p-line"></p><div class="p-edits">${E.map((e, i) => `<button class="chip" data-i="${i}">${e[0]}</button>`).join('')}</div><div class="p-meter"><span>Punch</span><div class="bar"><i id="p-bar"></i></div><span id="p-n"></span></div><p class="fb" id="p-fb">Tap an edit. You can stack them.</p>`;
  function upd(last) {
    const key = st.join(''); $('#p-line').innerHTML = T[key];
    const sc = 8 + st.reduce((a, v, i) => a + v * E[i][1], 0); $('#p-bar').style.width = sc + '%'; $('#p-n').textContent = sc;
    $$('.p-edits .chip', box).forEach((b, i) => b.classList.toggle('on', !!st[i]));
    if (last != null) $('#p-fb').innerHTML = st[last] ? `<b>${E[last][0]}:</b> ${E[last][2]}` : `Undone. ${key === '000' ? 'Back to the flabby original.' : ''}`;
    if (key === '111') $('#p-fb').innerHTML = '<b>All three.</b> From 41 words to 14, and the samosa lands last. Cutting and moving words often helps more than adding cleverness.';
  }
  box.addEventListener('click', e => { const b = e.target.closest('.p-edits .chip'); if (!b) return; const i = +b.dataset.i; st[i] = st[i] ? 0 : 1; upd(i); });
  upd();
})();

/* Fig 6 — rule of three */
(function three() {
  const box = $('#three'); if (!box) return;
  const L = [
    ['Things I need before I can function in the morning:', 'coffee', 'ten minutes of silence', [['a formal apology from my alarm clock', 2, 'Belongs in the list (it\'s about mornings) but breaks the pattern. Big laugh.'], ['breakfast', 0, 'Fits the pattern too well. No break, no laugh.'], ['a giraffe', 1, 'Breaks the pattern, but has no connection to anything. Just odd.']]],
    ['My mother has three settings:', 'cheerful', 'worried', [['"Have you eaten?"', 2, 'A "setting" that\'s really one question. True of mothers everywhere, so everyone recognises it.'], ['tired', 0, 'Too sensible. The pattern continues instead of breaking.'], ['purple', 1, 'Random. Surprising, but there\'s nothing to "get".']]],
    ['A good relationship needs trust, communication and', '', '', [['one person who knows where the TV remote is', 2, 'The pattern is lofty values; the break is the very real, very small truth.'], ['respect', 0, 'Correct, and completely unfunny.'], ['a submarine', 1, 'Surprise with no resolution. The listener can\'t make it make sense.']]],
    ['To survive in Pune you need patience, a good scooter and', '', '', [['the ability to argue with an auto driver in two languages', 2, 'Specific, local, slightly too honest. The pattern breaks but the list still makes sense.'], ['a helmet', 0, 'Sensible. The pattern holds, so nothing happens.'], ['a pet owl', 1, 'A bit funny for its randomness, then gone.']]]
  ];
  let i = 0;
  function render() {
    const l = L[i];
    const head = l[1] ? `${l[0]} <span>${l[1]}</span>, <span>${l[2]}</span>, and <span class="blank" id="th-b">?</span>` : `${l[0]} <span class="blank" id="th-b">?</span>`;
    box.innerHTML = `<p class="read">List ${i + 1} of ${L.length}</p><p class="th-q">${head}</p><div class="th-opts">${shuffle(l[3]).map(o => `<button class="chip" data-v="${o[1]}" data-w="${o[2].replace(/"/g, '&quot;')}">${o[0]}</button>`).join('')}</div><div class="fb" id="th-fb">Pick the third item.</div><div class="ctl-row"><button class="btn sm" id="th-n">Next list →</button></div>`;
    $('#th-n').onclick = () => { i = (i + 1) % L.length; render(); };
  }
  box.addEventListener('click', e => { const b = e.target.closest('.th-opts .chip'); if (!b) return; const v = +b.dataset.v; $$('.th-opts .chip', box).forEach(x => { x.classList.remove('good', 'bad', 'on'); }); b.classList.add(v === 2 ? 'good' : v === 1 ? 'on' : 'bad'); $('#th-b').textContent = b.textContent; $('#th-fb').innerHTML = `<b>${['Silence.', 'A puzzled chuckle.', 'Big laugh.'][v]}</b> ${b.dataset.w}`; });
  render();
})();

/* Fig 7 — specificity × exaggeration */
(function dials() {
  const box = $('#dials'); if (!box) return;
  const T = [
    ['My uncle is a bad driver.', 'My uncle is a really, really bad driver.', 'My uncle is the worst driver in the world.', 'My uncle drives so badly that the road has filed a complaint.'],
    ['My uncle drives his old car too slowly.', 'My uncle drives his old car so slowly that cyclists overtake him.', 'My uncle drives so slowly that pedestrians overtake him. Waving.', 'My uncle drives so slowly that the trees overtake him.'],
    ['My uncle drives a 2004 Maruti 800 at twenty kilometres an hour on the highway.', 'My uncle drives a 2004 Maruti 800 at twenty on the highway, indicator ticking since Lonavala.', 'My uncle drives his 2004 Maruti 800 so slowly that a sabziwala overtook him. With his cart. Uphill.', 'My uncle\'s Maruti 800 is so slow his parking tickets arrive before he does.'],
    ['Chintu Mama drives a white 2004 Maruti 800 with one working wiper and a Kishore Kumar cassette stuck in the player, at exactly twenty on the Expressway.', 'Chintu Mama drives his white 2004 Maruti 800, one working wiper, Kishore Kumar stuck in the cassette player, at twenty on the Expressway, indicator on since Lonavala.', 'Chintu Mama\'s white 2004 Maruti 800 has one working wiper, a Kishore Kumar cassette stuck in it since 2006, and last week on the Expressway a sabziwala overtook him. With his cart.', 'Chintu Mama\'s Maruti 800 is so slow that by the time he reached Lonavala, his Kishore Kumar cassette had become vintage.']
  ];
  const S = [[1, 2, 3, 4], [2, 4, 5, 6], [3, 6, 9, 8], [4, 7, 9, 6]];
  const R = ['Not a joke yet.', 'A complaint.', 'A complaint, with feeling.', 'Getting there.', 'A smile.', 'A chuckle.', 'A laugh.', 'A good laugh.', 'Big laugh.', 'Big laugh.'];
  box.innerHTML = `<div class="dials-grid"><div><label class="sl">Specificity <input type="range" min="0" max="3" value="0" id="dl-s"></label><label class="sl">Exaggeration <input type="range" min="0" max="3" value="0" id="dl-e"></label><svg id="dl-map" viewBox="0 0 260 260"></svg></div><div><p class="dl-line" id="dl-line"></p><p class="dl-rate" id="dl-rate"></p></div></div>`;
  const map = $('#dl-map');
  function upd() {
    const s = +$('#dl-s').value, e = +$('#dl-e').value;
    $('#dl-line').textContent = '"' + T[s][e] + '"';
    $('#dl-rate').innerHTML = `Funniness ${S[s][e]}/10 · ${R[S[s][e]]}`;
    let m = `<text x="130" y="254" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--muted)">specificity →</text><text x="12" y="120" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--muted)" transform="rotate(-90 12 120)">exaggeration →</text>`;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const v = S[a][b] / 9; m += `<rect x="${28 + a * 56}" y="${178 - b * 56}" width="52" height="52" rx="8" fill="hsl(${330 - v * 40} ${50 + v * 40}% ${78 - v * 26}%)" stroke="${a === s && b === e ? OUT : 'none'}" stroke-width="4"/><text x="${54 + a * 56}" y="${210 - b * 56}" text-anchor="middle" font-weight="800" font-size="16" fill="#1e1a24">${S[a][b]}</text>`; }
    map.innerHTML = m;
  }
  $('#dl-s').oninput = upd; $('#dl-e').oninput = upd;
  map.addEventListener('click', ev => { const r = map.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 260, y = (ev.clientY - r.top) / r.height * 260; const a = Math.floor((x - 28) / 56), b = 3 - Math.floor((y - 66) / 56); if (a >= 0 && a < 4 && b >= 0 && b < 4) { $('#dl-s').value = a; $('#dl-e').value = b; upd(); } });
  upd();
})();

/* Fig 8 — the pause */
(function pause() {
  const box = $('#pause'); if (!box) return;
  const J = ['I asked my grandmother the secret to sixty years of marriage. She thought about it for a long time, and then she said:', '"Two TVs."'];
  box.innerHTML = `<p class="pa-joke"><span>${J[0]}</span> <span class="pl" id="pa-pl" style="opacity:.25">${J[1]}</span></p><label class="sl">Pause before the punchline: <b id="pa-v">0.8 s</b><input type="range" min="0" max="30" value="8" id="pa-r"></label><svg id="pa-svg" viewBox="0 0 640 170"></svg><div class="ctl-row"><button class="btn" id="pa-go">▶ Play</button><span class="read" id="pa-read"></span></div>`;
  const svg = $('#pa-svg'), f = p => Math.exp(-Math.pow((p - .85) / .6, 2)) * (p < .25 ? .35 + p * 2 : 1);
  function draw(p) {
    const X = t => 30 + t / 3 * 580; let path = '';
    for (let t = 0; t <= 3.001; t += .05) path += `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${(130 - f(t) * 100).toFixed(1)}`;
    const y = 130 - f(p) * 100;
    svg.innerHTML = `<path d="M30 130H610" style="stroke:var(--rule)" stroke-width="2"/><path d="${path}" fill="none" style="stroke:var(--pink)" stroke-width="4"/><path d="${path}L610 130L30 130Z" style="fill:var(--pink)" opacity=".12"/>${[[.1, 'rushed'], [.85, 'sweet spot'], [2.4, 'awkward']].map(([t, l]) => `<text x="${X(t)}" y="152" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--muted)">${l}</text>`).join('')}<path d="M${X(p)} 130V${y}" style="stroke:var(--ink)" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${X(p)}" cy="${y}" r="10" style="fill:var(--mustard)" stroke="${OUT}" stroke-width="3"/><text x="30" y="18" font-size="12" font-weight="700" style="fill:var(--muted)">LAUGH (illustrative)</text>`;
    $('#pa-read').textContent = f(p) > .85 ? 'That\'s the beat. Lets the setup land, then breaks it.' : p < .4 ? 'Rushed: the punchline tramples the setup.' : p > 1.7 ? 'Too long: people wonder if you\'ve forgotten the ending.' : 'Close. A touch ' + (p < .85 ? 'more.' : 'less.');
  }
  const val = () => +$('#pa-r').value / 10;
  $('#pa-r').oninput = () => { $('#pa-v').textContent = val().toFixed(1) + ' s'; draw(val()); };
  let playing = false;
  $('#pa-go').onclick = () => {
    if (playing) return; playing = true; const p = val(), pl = $('#pa-pl'); pl.style.opacity = .25;
    const reveal = () => { pl.style.opacity = 1; setTimeout(() => { playing = false; }, 1200); };
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u1 = new SpeechSynthesisUtterance(J[0].replace(':', '.')), u2 = new SpeechSynthesisUtterance('Two TVs.');
      u1.rate = 1.02; u2.rate = .95;
      u1.onend = () => setTimeout(() => { reveal(); speechSynthesis.speak(u2); }, p * 1000);
      u1.onerror = () => setTimeout(reveal, p * 1000);
      speechSynthesis.speak(u1);
      setTimeout(() => { if (playing && pl.style.opacity != 1) reveal(); }, 12000 + p * 1000);
    } else setTimeout(reveal, 2500 + p * 1000);
  };
  draw(val());
})();

/* Fig 9 — Chintu Mama board */
(function mamaBoard() {
  const box = $('#mama-board'); if (!box) return;
  const fig = $('#fig-mama');
  function render() {
    const figY = fig.getBoundingClientRect().top + scrollY;
    const els = $$('.mama');
    box.innerHTML = els.map(el => { const n = +el.dataset.m, got = mamaGot.has(n), later = el.getBoundingClientRect().top + scrollY > figY && !got; return `<button class="mb ${got ? 'got' : ''} ${later ? 'later' : ''}" data-n="${n}"><span class="n">${n}</span>${got ? 'Spotted' : later ? 'Still to come…' : 'Missed! Find it'}</button>`; }).join('') + '';
    const before = els.filter(el => el.getBoundingClientRect().top + scrollY < figY).length;
    const gotBefore = els.filter(el => el.getBoundingClientRect().top + scrollY < figY && mamaGot.has(+el.dataset.m)).length;
    let sum = $('#mama-sum'); if (!sum) { sum = document.createElement('p'); sum.id = 'mama-sum'; sum.className = 'mama-sum'; box.after(sum); }
    sum.textContent = gotBefore === before ? `You spotted all ${before} so far. Sharp eyes. He isn't finished.` : `You spotted ${gotBefore} of the ${before} so far. Tap a missed one to jump to it. (He isn't finished.)`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.mb'); if (!b || b.classList.contains('later') || b.classList.contains('got')) return; const el = $(`.mama[data-m="${b.dataset.n}"]`); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); });
  document.addEventListener('mamaupd', render);
  once(fig, render, .1); addEventListener('resize', render);
})();

/* Fig 10 — wit lenses */
(function lens() {
  const box = $('#lens'); if (!box) return;
  const K = ['Understatement', 'Overstatement', 'Take it literally', 'The wrong expert', 'Mock-formal', 'The analogy'];
  const S = [
    ['Picnic in the rain', 'It\'s pouring on the day of your friend\'s outdoor birthday picnic.', ['"Bit of a drizzle. Might need a hat."', '"Never in history has a picnic been so cruelly betrayed by the sky."', 'Friend: "Well, this has rained on our parade." You: "We don\'t have a parade. We have eleven soggy sandwiches."', 'As a cricket commentator: "And rain stops play here at the park, with the samosas three for none."', '"Ladies and gentlemen, due to circumstances beyond our control, the picnic has been relocated to under that one tree."', '"This picnic is a Bollywood song now. Everyone\'s soaking wet and someone\'s about to start dancing."']],
    ['The rice crime', 'Your flatmate left one single grain of rice in the cooker and called it leftovers.', ['"Ah. Dinner for one. Very small one."', '"I have witnessed a crime. I will never be the same."', 'Flatmate: "There\'s food in the cooker!" You: "There\'s *a* food in the cooker."', 'As a wildlife presenter: "Here we see the male flatmate, marking his territory with a single grain of rice."', '"I accept your generous gift and will be eating it in instalments."', '"That cooker has the energy of my bank account on the 29th."']],
    ['The two-letter boss', 'You sent your boss a long, careful email. He replied: "ok".', ['"Lot to unpack there."', '"He\'s clearly moved. I think he\'s crying."', 'Colleague: "Did he get back to you?" You: "He got back to me with exactly two letters. One of them was K."', 'As a news anchor: "Breaking: after four hours of silence, the boss has issued a two-letter statement. Experts are divided."', '"I acknowledge receipt of your \'ok\' and will be having it framed."', '"Emailing him is like dropping a coin into a well. You just hear \'ok\' at the bottom."']],
    ['Too punctual', 'You arrive at a party exactly on time. You\'re the only one there.', ['"Very exclusive party."', '"I\'ve discovered a party with no humans. History will remember me."', 'Host: "Make yourself at home!" You: "Great. I\'ll be in bed by ten."', 'As a cricket commentator: "And he walks out to bat alone, stands completely empty, the host still in the shower."', '"Allow me to formally declare this party open."', '"It\'s like being first on the dance floor, except the dance floor is the whole house."']]
  ];
  let s = 0;
  box.innerHTML = `<div class="ln-sit seg" id="ln-sit">${S.map((x, i) => `<button data-v="${i}" class="${i ? '' : 'on'}">${x[0]}</button>`).join('')}</div><p class="ln-said" id="ln-said"></p><div class="ln-grid" id="ln-grid"></div><div class="ctl-row"><button class="btn alt sm" id="ln-all">Show all six</button></div>`;
  function render() { $('#ln-said').textContent = 'The situation: ' + S[s][1]; $('#ln-grid').innerHTML = K.map((k, i) => `<button class="ln"><span class="k">${k}</span><span class="h">tap to reveal</span><span class="t">${S[s][2][i]}</span></button>`).join(''); }
  $('#ln-sit').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#ln-sit button').forEach(x => x.classList.toggle('on', x === b)); s = +b.dataset.v; render(); });
  $('#ln-grid').addEventListener('click', e => { const b = e.target.closest('.ln'); if (b) b.classList.add('open'); });
  $('#ln-all').onclick = () => $$('.ln', box).forEach(b => b.classList.add('open'));
  render();
})();

/* Fig 11 — yes, and */
(function yesand() {
  const box = $('#yesand'); if (!box) return;
  const S = [
    ['Rohan, I think the office coffee machine is in love with me. It gave me extra foam today.', ['Machines don\'t have feelings, Neha.', 'Ha, maybe. Anyway, did you see the email?', 'I knew it. Yesterday it gave me decaf. It\'s jealous.']],
    ['Jealous?! Should I talk to it? Set some boundaries?', ['I\'m not doing this.', 'Sure, but it\'s just a machine.', 'Take it out somewhere neutral. Maybe the kettle in accounts.']],
    ['The kettle! The kettle has been giving me looks for weeks.', ['Kettles don\'t have eyes.', 'Yeah, but we should get back to work.', 'So it\'s a love triangle. HR is going to need a whiteboard.']],
    ['Okay, but if it ends badly, who gets custody of the sugar sachets?', ['There\'s no custody. It\'s sugar.', 'Lol okay. Lunch?', 'The microwave decides. It\'s been here longest. It\'s seen things.']]
  ];
  const WHY = ['<b>Blocked.</b> The scene dies on the spot. Neha shrugs and goes back to her desk.', '<b>Yes, but.</b> Polite, but you\'ve stepped out of the game. Neha tries once more…', '<b>Yes, and!</b> You accepted her idea and added to it. The scene grows.'];
  let i = 0, energy = 1, log = [];
  function render() {
    const end = i >= S.length;
    box.innerHTML = `<div class="split"><div><div class="chat" id="ya-chat">${log.join('')}</div><div class="ch-opts">${end ? '' : shuffle(S[i][1].map((t, k) => [t, k])).map(([t, k]) => `<button class="chip" data-k="${k}">${t}</button>`).join('')}</div></div><div><div class="meter2"><span>Scene energy</span><div class="bar m"><i style="width:${energy / 5 * 100}%"></i></div></div><p class="fb" id="ya-fb">${end ? (energy >= 5 ? '<b>Neha:</b> "I\'m crying. Best Monday ever." Four yes-ands: a scene built from nothing, and neither of you told a single joke.' : 'Scene over. Try it again and say "yes, and" every time.') : 'Pick Rohan\'s reply.'}</p>${end || log.length > 1 ? '<button class="btn alt sm" id="ya-re">Start over</button>' : ''}</div></div>`;
    const c = $('#ya-chat'); c.scrollTop = c.scrollHeight;
    const re = $('#ya-re'); if (re) re.onclick = () => { i = 0; energy = 1; log = [msg(S[0][0], 'them')]; render(); };
  }
  const msg = (t, w) => `<div class="msg ${w}">${t}</div>`;
  box.addEventListener('click', e => {
    const b = e.target.closest('.ch-opts .chip'); if (!b) return; const k = +b.dataset.k;
    log.push(msg(b.textContent, 'me'));
    if (k === 0) { log.push(msg('Neha goes quiet and opens her laptop.', 'note')); i = S.length; energy = Math.max(0, energy - 1); render(); $('#ya-fb').innerHTML = WHY[0]; return; }
    if (k === 2) energy++;
    i++; if (i < S.length) log.push(msg(S[i][0], 'them'));
    render(); if (i < S.length) $('#ya-fb').innerHTML = WHY[k];
  });
  log = [msg(S[0][0], 'them')]; render();
})();

/* Fig 12 — banter rally */
(function banter() {
  const box = $('#banter'); if (!box) return;
  const S = [
    ['You\'re seven minutes late. I\'ve already judged you.', [['d', 'Traffic was terrible, there was an accident near the signal, and then parking…'], ['s', 'At least I\'m not wearing that jacket.'], ['a', 'Seven? I was aiming for fashionably late. I overshot into rude.'], ['w', 'I was outside for five of those, working up the courage.']]],
    ['You ordered the paneer? Bold. Very brave. Very original.', [['d', 'Paneer is actually really versatile. Good source of protein.'], ['s', 'Well, not everyone can be as boring as you.'], ['a', 'I live on the edge. Next week I might even try the dal.'], ['w', 'I panicked. You were looking at me while I ordered.']]],
    ['I bet you\'re the kind of guy who has a spreadsheet for his spreadsheets.', [['d', 'Spreadsheets are really useful, actually. I\'m a CA, it\'s my job.'], ['s', 'And I bet you can\'t read one.'], ['a', 'Two spreadsheets. And a pivot table for my feelings.'], ['w', 'Guilty. You\'re currently in a column called "going very well".']]],
    ['Okay, you\'re funnier than your texts. Your texts are very… formal.', [['d', 'I just think proper grammar matters in written communication.'], ['s', 'Your texts are mostly emojis, so.'], ['a', '"Dear Ira, I hope this message finds you well. Kind regards, Rohan."'], ['w', 'I rewrite each one for twenty minutes. Clearly it\'s not working.']]],
    ['Fine. You can pick the dessert. Don\'t mess this up.', [['d', 'What if you don\'t like what I pick?'], ['s', 'I\'ll get the cheapest one. You seem expensive.'], ['a', 'No pressure. Just our entire future riding on a gulab jamun.'], ['w', 'Two spoons, one gulab jamun. I\'ve thought about this.']]]
  ];
  const WHY = { d: 'Defending turns play into an apology. She served a joke and got a report back. Ball\'s dead.', s: 'Ouch. That\'s a smash: it "wins" the point and ends the fun. A tease about her became an insult.', a: 'Agree and amplify. You took her tease and made it bigger. Easy for her to hit back.', w: 'Sincere with a wink: honest, warm and still playful. She\'s smiling.' };
  let i = 0, best = store.get('lrn-funny-rally', 0);
  box.innerHTML = `<svg id="ba-svg" viewBox="0 0 640 150"></svg><div class="chat" id="ba-chat" style="max-height:220px"></div><div class="ch-opts" id="ba-opts"></div><p class="fb" id="ba-fb">Ira serves. Keep the ball in play.</p><p class="read" id="ba-score"></p>`;
  const svg = $('#ba-svg');
  function table(ballX, ballY, dead) {
    svg.innerHTML = `<path d="M60 112L580 112L540 82L100 82Z" style="fill:var(--teal)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M320 82V112M80 97H560" stroke="#fff" stroke-width="2.5" opacity=".7"/><path d="M320 60V112" stroke="${OUT}" stroke-width="4"/><rect x="316" y="58" width="8" height="30" fill="#fff6e6" stroke="${OUT}" stroke-width="2.5"/><path d="M90 112v30M550 112v30" stroke="${OUT}" stroke-width="6"/><text x="70" y="50" font-weight="800" font-size="20" style="fill:var(--pink)">Ira</text><text x="570" y="50" text-anchor="end" font-weight="800" font-size="20" style="fill:var(--mustard)">Rohan</text><g id="ball" transform="translate(${ballX} ${ballY})"><circle r="10" fill="${dead ? '#cfcfcf' : '#fff'}" stroke="${OUT}" stroke-width="3"/></g>`;
  }
  function fly(fromX, toX, cb) { let t = 0; const id = setInterval(() => { t += .07; const x = fromX + (toX - fromX) * Math.min(t, 1), y = 76 - Math.sin(Math.min(t, 1) * Math.PI) * 54; svg.querySelector('#ball').setAttribute('transform', `translate(${x} ${y})`); if (t >= 1) { clearInterval(id); cb && cb(); } }, 16); }
  function drop(x) { let t = 0; const id = setInterval(() => { t += .06; svg.querySelector('#ball').setAttribute('transform', `translate(${x + t * 40} ${76 + t * t * 80})`); if (t >= 1) clearInterval(id); }, 16); }
  const chat = $('#ba-chat'), msg = (t, w) => { chat.insertAdjacentHTML('beforeend', `<div class="msg ${w}">${t}</div>`); chat.scrollTop = chat.scrollHeight; };
  function serve() {
    const [t, os] = S[i]; msg(t, 'them'); table(110, 76); fly(110, 520);
    $('#ba-opts').innerHTML = shuffle(os).map(o => `<button class="chip" data-k="${o[0]}">${o[1]}</button>`).join('');
    $('#ba-score').textContent = `Rally: ${i} · Best: ${best}`;
  }
  $('#ba-opts').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k; msg(b.textContent, 'me'); $('#ba-opts').innerHTML = '';
    $('#ba-fb').innerHTML = `<b>${{ d: 'Defensive.', s: 'Smash.', a: 'Nice return.', w: 'Nice return.' }[k]}</b> ${WHY[k]}`;
    if (k === 'd' || k === 's') { drop(520); if (i > best) { best = i; store.set('lrn-funny-rally', best); } $('#ba-score').textContent = `Rally ended at ${i}. Best: ${best}`; $('#ba-opts').innerHTML = `<button class="btn sm" id="ba-re">Serve again</button>`; $('#ba-re').onclick = restart; return; }
    fly(520, 110, () => { i++; if (i >= S.length) { best = Math.max(best, i); store.set('lrn-funny-rally', best); msg('Okay, fine. You can pick the next place too.', 'them'); $('#ba-score').textContent = `Rally of ${i}! The full set. Best: ${best}`; $('#ba-opts').innerHTML = `<button class="btn sm" id="ba-re">Play again</button>`; $('#ba-re').onclick = restart; } else setTimeout(serve, 500); });
  });
  function restart() { i = 0; chat.innerHTML = ''; $('#ba-fb').textContent = 'Ira serves. Keep the ball in play.'; serve(); }
  once(box, serve, .2); table(110, 76);
})();

/* Fig 13 — room map */
(function roommap() {
  const box = $('#roommap'); if (!box) return;
  const C = ['Observational', 'Self-deprecating', 'Teasing', 'Dark humour', 'Puns'];
  const R = [
    ['Office meeting', [['g', 'Safe and bonding: the AC, the projector, the eternal Monday.'], ['g', 'Likeable, if it\'s about small things, not your competence.'], ['m', 'Only with peers you know well. Never down the hierarchy.'], ['r', 'Too risky. You don\'t know what anyone is going through.'], ['m', 'Groans are fine in the team chat. Less so with a client.']]],
    ['Wedding speech', [['g', 'Stories about the couple\'s quirks land best.'], ['g', 'A little, to warm up. It\'s their day, not yours.'], ['m', 'Gently roasting the groom is tradition. No exes, no secrets.'], ['r', 'Not at a wedding. Ever.'], ['m', 'One pun is charming. Three is a hostage situation.']]],
    ['First date', [['g', 'The best choice: you\'re both experiencing the same place.'], ['m', 'A little shows confidence. A lot sounds like you need reassurance.'], ['m', 'Tease choices, lightly, once you sense she\'s playful.'], ['r', 'Too soon. You don\'t know her history.'], ['m', 'Depends on whether she groans fondly or for real.']]],
    ['Friends\' group chat', [['g', 'The bread and butter of a good group chat.'], ['g', 'Friends love it. Keep it fun, not a cry for help.'], ['g', 'Old friends can take a roast. Know who\'s having a rough week.'], ['m', 'With the right friends, yes. Know your audience exactly.'], ['g', 'Group chats were invented for terrible puns.']]],
    ['A friend shares bad news', [['r', 'Not now. Listen first.'], ['m', 'Can ease tension, but only once they\'re ready to lighten up.'], ['r', 'No.'], ['m', 'Only if they joke first. Then follow their lead, gently.'], ['r', 'Absolutely not.']]]
  ];
  const SYM = { g: '✓', m: '~', r: '✗' };
  box.innerHTML = `<div class="rm"><div></div>${C.map(c => `<div class="hd">${c}</div>`).join('')}${R.map((r, i) => `<div class="rh">${r[0]}</div>${r[1].map((c, j) => `<button class="${c[0]}" data-i="${i}" data-j="${j}" aria-label="${r[0]}, ${C[j]}">${SYM[c[0]]}</button>`).join('')}`).join('')}</div><div class="rm-key"><span><i style="background:#8fd1a3"></i>Usually lands</span><span><i style="background:#f6d27a"></i>Depends</span><span><i style="background:#f29a8f"></i>Usually a mistake</span></div><p class="fb" id="rm-fb">Tap a square.</p>`;
  box.addEventListener('click', e => { const b = e.target.closest('.rm button'); if (!b) return; $$('.rm button', box).forEach(x => x.classList.toggle('on', x === b)); const r = R[+b.dataset.i], c = r[1][+b.dataset.j]; $('#rm-fb').innerHTML = `<b>${r[0]} × ${C[+b.dataset.j]}:</b> ${c[1]}`; });
})();

/* Fig 14 — charming or try-hard */
(function sorter() {
  const box = $('#sorter'); if (!box) return;
  const D = [
    ['Laughs genuinely at her joke, then adds to it.', 1, 'Building on her humour makes her feel funny. That\'s the most attractive move there is.'],
    ['Turns everything into a bit, even when she\'s being serious.', 0, 'Humour as a shield. She starts wondering if there\'s anyone behind the jokes.'],
    ['Makes fun of himself for getting lost on the way.', 1, 'Light self-deprecation about a small thing reads as confidence.'],
    ['Brings up a funny moment from their first date.', 1, 'A callback says "I remember, and we have a history now".'],
    ['Tells a joke he memorised from a reel.', 0, 'Pre-packaged, and she\'s probably seen it. Observational beats prepared.'],
    ['Teases her about her looks to "keep her on her toes".', 0, 'That\'s not teasing, it\'s a put-down with an alibi. Tease choices, never bodies.'],
    ['Jokes about the terrible music in the café.', 1, 'Observational and shared: you\'re both in on it.'],
    ['Explains why his joke was funny when she doesn\'t laugh.', 0, 'Let it go. Explaining a joke kills it twice.'],
    ['Lets her have the funniest line of the night.', 1, 'He\'s playing, not competing. She\'ll remember having fun.'],
    ['Keeps topping her stories with a better one.', 0, 'One-upping turns a conversation into a contest, and she\'s losing it.']
  ];
  let q, i, res;
  function start() { q = shuffle(D); i = 0; res = []; render(); }
  function render() {
    if (i >= q.length) { const n = res.filter(Boolean).length; box.innerHTML = `<div class="so-card">${n} of ${q.length} sorted right.</div><p class="fb">The pattern: charming humour is <b>shared</b> (observational, callbacks, building on hers) and <b>secure</b> (light self-mockery, letting her win). Try-hard humour is <b>competitive</b> or <b>defensive</b>.</p><div class="so-btns"><button class="btn" id="so-re">Again</button></div>`; $('#so-re').onclick = start; return; }
    box.innerHTML = `<p class="read">Card ${i + 1} of ${q.length}</p><div class="so-card">${q[i][0]}</div><div class="so-btns"><button class="btn" data-v="1">Charming</button><button class="btn alt" data-v="0">Try-hard</button></div><div class="fb" id="so-fb">&nbsp;</div><div class="so-tally">${q.map((_, k) => `<i class="${res[k] === undefined ? '' : res[k] ? 'g' : 'b'}"></i>`).join('')}</div>`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.so-btns .btn[data-v]'); if (!b || res[i] !== undefined) return; const ok = +b.dataset.v === q[i][1]; res[i] = ok; $('#so-fb').innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${q[i][2]}`; $$('.so-tally i', box)[i].className = ok ? 'g' : 'b'; setTimeout(() => { i++; render(); }, 2200); });
  start();
})();

/* Fig 15 — top it or build it */
(function build() {
  const box = $('#build'); if (!box) return;
  const S = [
    ['So my manager decided our team needed "Fun Fridays".', [['t', 'Ha! At my office we had a whole team-building trip to Lonavala, and…'], ['b', 'Oh no. Mandatory fun. The scariest kind of fun.'], ['l', 'Oh no. What happened?']]],
    ['First Friday: trust falls. In a conference room. Next to a glass table.', [['t', 'That\'s nothing. Our HR made us do karaoke.'], ['b', 'So really, the trust was in the furniture.'], ['l', '(laughs) No. Tell me nobody fell.']]],
    ['Nobody fell. But Mehta from finance refused, on principle, and sat on the table instead.', [['t', 'We have a guy like that. He once…'], ['b', 'Mehta is a hero. Mehta trusts no one. Mehta is the table\'s only real friend.'], ['l', '(laughs out loud) I love Mehta already.']]],
    ['Anyway, Fun Fridays are cancelled, and Mehta is now a legend.', [['t', 'Our office legend is way better, let me tell you…'], ['b', 'Next date, we\'re raising a glass to Mehta.'], ['l', 'That\'s the best office story I\'ve heard in ages.']]]
  ];
  const FX = { t: [1, -2, 'Topping. You took the stage from her. She trails off.'], b: [2, 2, 'Building. You added to her story and handed it back. She\'s laughing.'], l: [0, 2, 'Laughing and asking. Being a great audience makes her feel funny.'] };
  let i, fu, fn, log;
  const msg = (t, w) => `<div class="msg ${w}">${t}</div>`;
  function start() { i = 0; fu = 3; fn = 3; log = [msg(S[0][0], 'them')]; render(); }
  function render(note) {
    const end = i >= S.length;
    box.innerHTML = `<div class="split"><div><div class="chat" id="bd-chat">${log.join('')}</div><div class="ch-opts">${end ? '' : shuffle(S[i][1]).map(o => `<button class="chip" data-k="${o[0]}">${o[1]}</button>`).join('')}</div></div><div><div class="meter2"><span>He seems funny</span><div class="bar c"><i style="width:${fu * 10}%"></i></div></div><div class="meter2"><span>She's having fun</span><div class="bar g"><i style="width:${fn * 10}%"></i></div></div><p class="fb">${note || 'Ira is telling a story. Pick Rohan\'s responses.'}</p>${end ? `<p class="fb"><b>${fn >= 9 ? 'She\'s glowing.' : fn >= 6 ? 'Good date.' : 'She seemed a bit flat by the end.'}</b> Notice that "laughing and asking" barely moves how funny he seems, but lifts her fun as much as a great line. You don't have to be the funny one to be fun.</p><button class="btn alt sm" id="bd-re">Start over</button>` : ''}</div></div>`;
    const c = $('#bd-chat'); c.scrollTop = c.scrollHeight;
    const re = $('#bd-re'); if (re) re.onclick = start;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.ch-opts .chip'); if (!b) return; const k = b.dataset.k, f = FX[k]; fu = clamp(fu + f[0], 0, 10); fn = clamp(fn + f[1], 0, 10); log.push(msg(b.textContent, 'me')); i++; if (i < S.length) log.push(msg(S[i][0], 'them')); render(`<b>${f[2].split('.')[0]}.</b>${f[2].slice(f[2].indexOf('.') + 1)}`); });
  start();
})();

/* Fig 16 — funny gym + notebook */
(function gym() {
  const box = $('#gym'); if (!box) return;
  const W = [
    ['Week one · Notice', ['Write down three things that annoyed you today.', 'Find one secretly absurd thing on your commute.', 'Watch 20 minutes of stand-up. Spot every setup.', 'Describe your lunch like a food critic (in your head).', 'Notice who laughs most in your group, and at what.', 'Write a rule-of-three about your job.', 'Retell one funny moment from the week to a friend.']],
    ['Week two · Play', ['Answer one question today through a wit lens.', '"Yes, and" every silly idea someone has today.', 'Narrate something boring like a nature documentary.', 'Make one callback to something funny from earlier in the week.', 'Laugh out loud at someone else\'s joke. Mean it.', 'Tease a close friend about a choice, not a trait.', 'Do one mildly silly thing in public.']],
    ['Week three · Perform', ['Tell your best story to someone new. Then cut it by a third.', 'Write five different punchlines for one setup.', 'Put the funny word last in a text you send.', 'Pause one beat before a punchline.', 'Let someone else have the best line of the night.', 'Go to an open mic or an improv show.', 'Write your tight five: five minutes of your best observations.']]
  ];
  const done = new Set(store.get('lrn-funny-gym', []));
  let d = 0;
  box.innerHTML = W.map(w => `<div class="gym-wk"><h4>${w[0]}</h4><ul>${w[1].map(t => { d++; return `<li><label><input type="checkbox" data-d="${d}" ${done.has(d) ? 'checked' : ''}><span class="d">${String(d).padStart(2, '0')}</span><span>${t}</span></label></li>`; }).join('')}</ul></div>`).join('') + `<p class="gym-sum" id="gym-sum"></p>`;
  const sum = () => { const n = done.size; $('#gym-sum').textContent = `${n} of 21 done${n === 21 ? '. That\'s your tight five. Book the open mic.' : n >= 14 ? '. Nearly there.' : n >= 7 ? '. A week of funny. Keep going.' : '.'}`; };
  box.addEventListener('change', e => { const c = e.target; if (!c.dataset.d) return; const n = +c.dataset.d; c.checked ? done.add(n) : done.delete(n); store.set('lrn-funny-gym', [...done]); sum(); if (c.checked) toast(n === 21 ? 'Tight five complete!' : `Drill ${n} done`); });
  sum();
  const nb = $('#notebook'); if (!nb) return;
  const PR = ['What did someone say today that they didn\'t realise was funny?', 'What small thing annoyed you more than it should have?', 'What would a wildlife presenter say about your office?', 'Which family member would make the best sitcom character, and why?', 'What\'s the most absurd rule you follow every day?', 'What does your city do that no other city does?'];
  let notes = store.get('lrn-funny-notes', []);
  nb.innerHTML = `<h4>Funny notebook</h4><p class="nb-p" id="nb-p"></p><div class="nb-in"><input id="nb-t" maxlength="200" placeholder="Write an observation…" aria-label="New observation"><button class="btn sm" id="nb-add">Add</button></div><ul class="nb-list" id="nb-list"></ul>`;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const draw = () => { $('#nb-list').innerHTML = notes.map((n, i) => `<li><span>${esc(n)}</span><button data-i="${i}" aria-label="Delete">×</button></li>`).join(''); };
  $('#nb-p').textContent = 'Prompt: ' + PR[Math.floor(Math.random() * PR.length)];
  const add = () => { const v = $('#nb-t').value.trim(); if (!v) return; notes.unshift(v); notes = notes.slice(0, 40); store.set('lrn-funny-notes', notes); $('#nb-t').value = ''; draw(); };
  $('#nb-add').onclick = add; $('#nb-t').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  $('#nb-list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; notes.splice(+b.dataset.i, 1); store.set('lrn-funny-notes', notes); draw(); });
  draw();
})();

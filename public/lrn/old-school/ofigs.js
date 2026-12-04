/* lrn · No.35 · Old School — the twelve plates */

/* Plate 1 · timeline */
(function timeline() {
  const el = $('#tl'); if (!el) return;
  const T = [
    ['c. 1350', 'The knight\'s code', 'Geoffroi de Charny\'s <i>Book of Chivalry</i>: prowess in battle, but also generosity, courtesy and protecting the weak. "He who does more is worth more."', 'Doing more than the minimum. Protecting people weaker than you.', 'Violence as the measure of a man, and honour that needed blood.'],
    ['1528', 'The all-rounder', 'Castiglione\'s <i>Book of the Courtier</i>: the ideal gentleman fights, writes, plays music and speaks well, and makes it all look easy.', 'Breadth. Being good at more than one thing.', 'Performing for the powerful. Polish for its own sake.'],
    ['1857', 'Fair play', '<i>Tom Brown\'s School Days</i> and the Victorian gentleman: sport, duty, standing up to bullies, the stiff upper lip.', 'Fairness, and standing up for the smaller boy.', 'The stiff upper lip at any cost. Boys sent away and told not to cry.'],
    ['1899', 'The strenuous life', 'Theodore Roosevelt praises effort, hardship and being "in the arena". He was also a voracious reader and a serious naturalist.', 'Effort. Getting in the arena instead of criticising from the stands.', 'The swagger of empire, and toughness as a show.'],
    ['1910', '"If—"', 'Kipling\'s poem becomes the classic man\'s creed: keep your head, keep your word, meet triumph and disaster just the same.', 'Composure under pressure. Keeping your word.', 'The idea that feeling nothing is the goal.'],
    ['1941–45', 'The war generation', 'Millions of men fight and come home expected to provide and say nothing. James Stewart flies twenty combat missions and barely speaks of them.', 'Duty, modesty, competence under fire.', 'Silence that turned into untreated trauma and drink.'],
    ['1946', 'George Bailey', '<i>It\'s a Wonderful Life</i>: a man gives up his dreams to keep his town\'s Building and Loan alive for ordinary families.', 'Usefulness. Putting your community first.', 'Hiding despair until he\'s on a bridge.'],
    ['1954', 'The Marlboro Man', 'A Chicago ad agency invents the lone cowboy to sell cigarettes. He becomes the century\'s great image of rugged masculinity.', 'Self-reliance.', 'The loneliness, the image over the substance, and the cigarettes. Several men who played him later died of smoking-related illnesses.'],
    ['1956', 'The grey flannel suit', 'Gregory Peck in <i>The Man in the Gray Flannel Suit</i>: the commuter provider, loyal to the company and hollowed out by it.', 'Providing reliably.', 'The father who\'s never home.'],
    ['1975', 'Jai and Veeru', '<i>Sholay</i>: two friends with nothing but each other. Jai says little and gives everything.', 'Loyalty. Friendship as a promise.', 'Veeru\'s courtship on the water tank. Do not try this.'],
    ['1985', 'MacGyver', 'A hero who refuses to carry a gun and wins with science, a pocketknife and duct tape.', 'Resourcefulness. Brains over force.', 'Very little. Maybe the mullet.'],
    ['2005', 'Dean Winchester', '<i>Supernatural</i> revives the classic man (flannel, muscle car, rock and loyalty) and shows his damage honestly for fifteen seasons.', 'Competence, protectiveness, humour under pressure.', '"I\'m fine." The whiskey. Carrying it all alone.'],
    ['2020', 'Ted Lasso', 'A coach who wins people over with kindness, remembers everyone\'s name, and goes to therapy on screen.', 'Kindness as a strategy. Asking for help.', 'Hiding panic behind jokes, until he doesn\'t.']
  ];
  el.innerHTML = `<div class="tl-track" role="tablist">${T.map((t, i) => `<button class="tl-dot" role="tab" data-i="${i}"><i></i><span>${t[0]}</span></button>`).join('')}</div><div class="tl-card" id="tl-card" aria-live="polite"></div>`;
  const show = i => { const t = T[i]; $$('.tl-dot', el).forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i); }); $('#tl-card').innerHTML = `<div><span class="yr">${t[0]}</span><h4>${t[1]}</h4></div><p style="margin:0">${t[2]}</p><div class="kd"><div class="k"><b class="good">Worth keeping</b>${t[3]}</div><div class="d"><b class="bad">Leave behind</b>${t[4]}</div></div>`; };
  el.addEventListener('click', e => { const d = e.target.closest('.tl-dot'); if (d) show(+d.dataset.i); });
  show(0);
})();

/* Plate 2 · strength × gentleness */
(function quad() {
  const el = $('#qd'); if (!el) return;
  const Q = {
    tr: ['The steady man', 'People feel: admiration and trust', 'Capable and kind. People call him when things go wrong, and feel safe once he arrives. This is the target: the gentle part makes the strong part safe to rely on.', 'Atticus Finch, Coach Taylor, Samwise, Dean at his best.'],
    tl: ['The hard man', 'People feel: respect, wariness, sometimes envy', 'Gets things done, but people brace themselves around him. Respected at work, lonely at home. Usually he needs warmth, not more muscle.', 'Don Draper, early Jim Hopper, Gaston on a good day.'],
    br: ['The nice guy', 'People feel: affection, but not reliance', 'Pleasant and well-meaning, but not the one anyone calls in a crisis. Liked, not leaned on. Usually he needs skills and nerve, not more niceness.', 'Lovable sidekicks everywhere. Think Jerry in <i>Parks and Recreation</i>.'],
    bl: ['The absent man', 'People feel: indifference', 'Neither useful nor warm, often because he has checked out rather than because he\'s bad. Both halves can be built from here, one skill and one kindness at a time.', 'The father in many a film who\'s just… not there.']
  };
  el.innerHTML = `<div class="qd"><svg id="qd-svg" viewBox="0 0 320 320" aria-label="A square pad. Horizontal axis is gentleness, vertical axis is strength. Drag the dot."><rect x="30" y="10" width="280" height="280" rx="8" fill="#fbf7ef" stroke="#c4b598" stroke-width="2"/><rect x="170" y="10" width="140" height="140" fill="#e9efe0" rx="0"/><path d="M170 10V290M30 150H310" stroke="#c4b598" stroke-width="2" stroke-dasharray="5 5"/>
    <text x="240" y="34" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="15" fill="#3f4a2c">Steady man</text><text x="100" y="34" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="15" fill="#6b665d">Hard man</text><text x="240" y="280" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="15" fill="#6b665d">Nice guy</text><text x="100" y="280" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="15" fill="#6b665d">Absent man</text>
    <text x="170" y="312" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#6b665d">GENTLENESS →</text><text x="16" y="150" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#6b665d" transform="rotate(-90 16 150)">STRENGTH →</text>
    <circle id="qd-dot" cx="110" cy="70" r="14" fill="#e3a23b" stroke="#16181b" stroke-width="3"/></svg><div class="qd-out" id="qd-out" aria-live="polite"></div></div>`;
  const svg = $('#qd-svg'), dot = $('#qd-dot');
  const set = (x, y) => {
    x = clamp(x, 34, 306); y = clamp(y, 14, 286); dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    const g = Math.round((x - 30) / 280 * 100), s = Math.round((290 - y) / 280 * 100), k = (s >= 50 ? 't' : 'b') + (g >= 50 ? 'r' : 'l'), q = Q[k];
    $('#qd-out').innerHTML = `<h4>${q[0]}</h4><p class="feel">${q[1]}</p><span class="small mono">Strength ${s}</span><div class="meter"><i style="width:${s}%"></i></div><span class="small mono">Gentleness ${g}</span><div class="meter g"><i style="width:${g}%"></i></div><p style="font-size:15.5px">${q[2]}</p><p class="ex">On screen: ${q[3]}</p>`;
  };
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 320]; };
  let drag = false;
  svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); set(...pt(e)); });
  svg.addEventListener('pointermove', e => drag && set(...pt(e)));
  svg.addEventListener('pointerup', () => drag = false);
  set(110, 70);
})();

/* Plate 3 · the screen men */
(function gallery() {
  const el = $('#gal'); if (!el) return;
  const st = `fill="none" stroke="#e3a23b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const IC = {
    car: `<path d="M2 17v-4l3 -1l3 -4h8l4 4l3 1v4z" ${st}/><circle cx="7" cy="17" r="2.2" ${st}/><circle cx="18" cy="17" r="2.2" ${st}/>`,
    book: `<path d="M4 4h7q1 0 1 1v15q0 -1 -1 -1H4zM20 4h-7q-1 0 -1 1v15q0 -1 1 -1h7z" ${st}/>`,
    sword: `<path d="M18 3l3 0l0 3l-11 11l-3 -3zM5 14l5 5M3 21l3 -3" ${st}/>`,
    cup: `<path d="M4 9h12v5a5 5 0 0 1 -5 5h-2a5 5 0 0 1 -5 -5zM16 10h2a2 2 0 0 1 0 5h-2M8 3q1 2 0 4M12 3q1 2 0 4" ${st}/>`,
    whistle: `<circle cx="9" cy="14" r="5" ${st}/><path d="M12 10l9 -3v5l-7 2M5 6l-2 -2" ${st}/>`,
    wrench: `<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1 -3 -3l9 -9a4 4 0 0 0 -2 -2z" ${st}/>`,
    glove: `<path d="M7 20v-6q-3 -1 -3 -5q0 -5 5 -5h4q5 0 5 5v5q0 2 -2 2v4z" ${st}/>`,
    axe: `<path d="M6 21l9 -14M12 5q4 -3 8 1q-2 5 -6 5z" ${st}/>`,
    bulb: `<path d="M9 18h6M10 21h4M8 14q-3 -3 -2 -7q2 -4 6 -4t6 4q1 4 -2 7q-1 1 -1 3H9q0 -2 -1 -3z" ${st}/>`,
    stick: `<path d="M8 3l4 14q1 3 4 3h4M4 20h4" ${st}/>`,
    bat: `<path d="M17 3l3 3l-10 11l-3 -3zM7 14l-4 6l1 1l6 -4" ${st}/><circle cx="18" cy="18" r="2" ${st}/>`,
    harmonica: `<rect x="3" y="9" width="18" height="7" rx="1.5" ${st}/><path d="M7 11v3M10 11v3M13 11v3M16 11v3" ${st}/>`,
    hat: `<path d="M3 16q9 4 18 0M6 15q0 -8 6 -8t6 8M9 11h6" ${st}/>`,
    clip: `<path d="M9 18V7a3 3 0 0 1 6 0v10a5 5 0 0 1 -10 0V8" ${st}/>`,
    helmet: `<path d="M5 18v-6a7 7 0 0 1 14 0v6zM5 13h14M12 13v5" ${st}/>`,
    house: `<path d="M3 11l9 -7l9 7M6 9v11h12V9M10 20v-5h4v5" ${st}/>`,
    star: `<path d="M12 3l2.6 5.6l6 .7l-4.5 4.1l1.2 6l-5.3 -3l-5.3 3l1.2 -6l-4.5 -4.1l6 -.7z" ${st}/>`,
    heart: `<path d="M12 20s-8 -5 -8 -11a4 4 0 0 1 8 -1a4 4 0 0 1 8 1c0 6 -8 11 -8 11z" ${st}/>`,
    leaf: `<path d="M5 19q-1 -12 14 -14q1 13 -14 14zM5 19l8 -8" ${st}/>`,
    shield: `<path d="M12 3l8 3v6q0 6 -8 9q-8 -3 -8 -9V6z" ${st}/>`,
    warn: `<path d="M12 3l10 18H2zM12 10v5M12 18v.5" fill="none" stroke="#ff8a6a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  const G = [
    ['Dean Winchester', 'Supernatural · 2005–20 · Jensen Ackles', 'car', 'protector fixer friend', 'Keeps his own car running, cooks for his family, and turns up for his brother every single time.', 'The whiskey and the "I\'m fine". He carries grief alone for fifteen seasons.'],
    ['Bobby Singer', 'Supernatural · Jim Beaver', 'book', 'mentor scholar father', 'A salvage yard outside and a library inside. Becomes the father the boys needed: "Family don\'t end with blood."', 'Drinking alone in an empty house.'],
    ['Atticus Finch', 'To Kill a Mockingbird · 1962 · Gregory Peck', 'book', 'father scholar protector', 'Courage is doing right when you expect to lose. Reads to his kids nightly. A crack shot who never mentions it.', 'Remember he\'s fiction. Harper Lee\'s later <i>Go Set a Watchman</i> paints him far less kindly.'],
    ['George Bailey', 'It\'s a Wonderful Life · 1946 · James Stewart', 'house', 'father protector', 'Stays and serves his town; lends to families the banker won\'t.', 'Hiding his despair until he\'s standing on a bridge.'],
    ['Aragorn', 'The Lord of the Rings · 2001–03 · Viggo Mortensen', 'sword', 'protector mentor', 'Humble before he\'s crowned, and a healer as much as a fighter.', 'Brooding for three films before taking the job.'],
    ['Samwise Gamgee', 'The Lord of the Rings · Sean Astin', 'leaf', 'friend fixer', 'Carries his friend when he can\'t walk. Cooks, gardens, goes home, marries Rosie and raises thirteen children.', 'Calling himself "just Sam". He was never just anything.'],
    ['Jean-Luc Picard', 'Star Trek: The Next Generation · 1987–94 · Patrick Stewart', 'cup', 'scholar mentor', 'Shakespeare, archaeology and diplomacy before force. Lets his officers disagree with him.', 'Keeping everyone at arm\'s length.'],
    ['Uncle Iroh', 'Avatar: The Last Airbender · 2005–08 · voiced by Mako', 'cup', 'mentor father', 'Patience, tea, and endless second chances for a nephew who keeps failing.', 'The years he spent as a conquering general before grief changed him.'],
    ['Coach Eric Taylor', 'Friday Night Lights · 2006–11 · Kyle Chandler', 'whistle', 'mentor father', 'Holds boys to a high standard and drives them home when they have nowhere else to go. A real partnership with Tami.', 'The sideline temper.'],
    ['Jim Hopper', 'Stranger Things · 2016–25 · David Harbour', 'shield', 'protector father', 'A burnt-out police chief who takes in a lost kid and learns to be a dad.', 'The yelling and slammed doors. He finally says it properly in a letter.'],
    ['Din Djarin', 'The Mandalorian · 2019– · Pedro Pascal', 'helmet', 'protector', 'A hard man who gives up everything to protect a child.', 'The rigid rule-following. He grows when he learns to bend.'],
    ['Ted Lasso', 'Ted Lasso · 2020–23 · Jason Sudeikis', 'whistle', 'mentor friend', 'Kindness as a strategy. Remembers everyone\'s name. Goes to therapy.', 'Hiding panic attacks behind jokes.'],
    ['Indiana Jones', 'Raiders of the Lost Ark · 1981 · Harrison Ford', 'hat', 'scholar fixer', 'A professor who can also look after himself.', 'Treating people as carelessly as he treats tombs.'],
    ['MacGyver', 'MacGyver · 1985–92 · Richard Dean Anderson', 'clip', 'fixer scholar', 'Science and a Swiss Army knife instead of a gun.', 'Defusing bombs with chewing gum. Please don\'t.'],
    ['Rocky Balboa', 'Rocky · 1976 · Sylvester Stallone', 'glove', 'protector friend', 'Gentle with Adrian, keeps pet turtles, and only wants to go the distance.', 'Taking punches to the head as a lifestyle.'],
    ['Luke Danes', 'Gilmore Girls · 2000–07 · Scott Patterson', 'wrench', 'fixer friend', 'Fixes everything in town and turns up with food. Builds Lorelai a wedding chuppah overnight, for her wedding to someone else.', 'Not saying how he feels for years.'],
    ['Ron Swanson', 'Parks and Recreation · 2009–15 · Nick Offerman', 'axe', 'fixer mentor', 'Woodwork, honesty, and quiet loyalty to the people he mentors.', 'Refusing all help, and all salad.'],
    ['Mohan Bhargava', 'Swades · 2004 · Shah Rukh Khan', 'bulb', 'scholar fixer', 'A NASA engineer who comes home and builds the village its own hydro-electric plant.', 'Lecturing the elders. He learns to listen first.'],
    ['Kabir Khan', 'Chak De! India · 2007 · Shah Rukh Khan', 'stick', 'mentor', 'Quiet dignity after being called a traitor. Builds a team out of rivals.', 'The bootcamp moments that are more about him than them.'],
    ['Bhuvan', 'Lagaan · 2001 · Aamir Khan', 'bat', 'protector mentor', 'Leads his village and picks Kachra for the team over everyone\'s prejudice.', 'Betting the whole village\'s tax on one cricket match.'],
    ['Jai', 'Sholay · 1975 · Amitabh Bachchan', 'harmonica', 'friend protector', 'Few words, total loyalty, a harmonica at dusk.', 'The double-headed coin. Some secrets aren\'t kind.'],
    ['Andy Dufresne', 'The Shawshank Redemption · 1994 · Tim Robbins', 'book', 'scholar mentor', 'Builds a prison library one letter at a time and teaches younger men for their exams.', 'Very little, though you may not want to copy his exit.'],
    ['Don Draper', 'Mad Men · 2007–15 · Jon Hamm', 'warn', 'warn', 'The suit and the work ethic. That\'s it.', 'The lies, the drinking and the absent father: the classic image with nothing inside.'],
    ['Kabir Singh', 'Kabir Singh · 2019 · Shahid Kapoor', 'warn', 'warn', 'Talent, and that\'s about all.', 'Rage, possessiveness and violence sold as passion. Intensity is not love.']
  ];
  const F = [['all', 'All'], ['protector', 'Protector'], ['fixer', 'Fixer'], ['scholar', 'Scholar'], ['mentor', 'Mentor'], ['father', 'Father'], ['friend', 'Friend'], ['warn', 'Warnings']];
  el.innerHTML = `<div class="chips" role="group" aria-label="Filter">${F.map((f, i) => `<button class="chip${i ? '' : ' on'}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div><div class="gal" id="gal-g"></div>`;
  const draw = f => { $('#gal-g').innerHTML = G.filter(g => f === 'all' ? true : g[3].split(' ').includes(f)).map(g => `<article class="gc${g[3] === 'warn' ? ' warn' : ''}"><div class="gc-h"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[g[2]]}</svg><div><b>${g[0]}</b><small>${g[1]}</small></div></div><p class="bo"><em>${g[3] === 'warn' ? 'Borrow' : 'Borrow'}</em>${g[4]}</p><p class="le"><em>Leave</em>${g[5]}</p><span class="tags">${g[3] === 'warn' ? 'cautionary tale' : g[3].split(' ').join(' · ')}</span></article>`).join(''); };
  el.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; $$('.chip', el).forEach(x => x.classList.toggle('on', x === c)); draw(c.dataset.f); });
  draw('all');
})();

/* Plate 4 · the useful man's checklist */
(function skills() {
  const el = $('#sk'); if (!el) return;
  const C = [
    ['Home', [['Reset a tripped MCB and know which switch is which', 1, 'Label your distribution board this weekend.'], ['Fix a dripping tap', 2, 'Usually a ₹20 washer and fifteen minutes. Turn the water off first.'], ['Use a drill and put up a shelf that stays up', 2, 'Learn wall plugs (rawl plugs) and a spirit level.'], ['Clear a blocked drain without chemicals', 1, 'A plunger, a drain snake and some patience.'], ['Hang a picture straight', 1, 'Measure, mark, level, then drill.']]],
    ['Road', [['Change a car tyre', 1, 'Plate 5, then do it once in your own driveway.'], ['Jump-start a car', 1, 'Red to dead, red to good, black to good, black to bare metal.'], ['Check oil, coolant and tyre pressure', 1, 'Five minutes, once a month.'], ['Drive a manual car well', 3, 'Ten hours with a patient friend.'], ['Fix a bicycle puncture', 2, 'Tyre levers, a patch kit and a bucket of water.']]],
    ['Kitchen', [['Cook five dishes without a recipe', 2, 'Plate 6. One new dish a week.'], ['Make perfect rice and dal', 1, 'The pressure cooker is your friend: learn the whistles.'], ['Keep a knife sharp', 1, 'A ₹300 whetstone and a YouTube video.'], ['Host dinner for six', 3, 'Cook one thing you know well and buy the dessert.']]],
    ['Care', [['Do CPR', 2, 'Take a half-day class. It may be the most important afternoon of your life.'], ['Deal with burns, cuts and choking', 1, 'Plate 7, then a first-aid course.'], ['Sit with someone who is grieving', 2, 'Turn up, say little, listen, and bring food.'], ['Hold a baby confidently', 1, 'Support the head, and hold it close.']]],
    ['Money', [['Keep a monthly budget', 1, 'Track one month of spending. Just one.'], ['Have an emergency fund', 2, 'Plate 12.'], ['File your own income tax return', 2, 'The e-filing portal is far easier than it looks.'], ['Read a contract before signing', 1, 'Read the parts about money, notice and penalties first.']]],
    ['Body & mind', [['Swim', 3, 'Never too late. Six lessons at a local pool.'], ['Run 5 km', 2, 'A couch-to-5k plan takes about nine weeks.'], ['Lift heavy things without hurting your back', 1, 'Bend your knees, keep it close, don\'t twist.'], ['Speak to a room without panicking', 3, 'Volunteer for the next small presentation.'], ['Write a clear, kind letter', 1, 'Short sentences. Say the important thing first.']]],
    ['People', [['Give a toast at a wedding or a farewell', 2, 'Two minutes, one story, raise your glass.'], ['Apologise properly, with no "but"', 1, 'Name what you did, say sorry, say what you\'ll do differently.'], ['Remember names', 1, 'Repeat the name once when you\'re introduced.'], ['Write a condolence note', 1, 'Say you\'re sorry, share one memory, offer one specific help.']]]
  ];
  const all = []; C.forEach((c, ci) => c[1].forEach((it, ii) => all.push({ id: `${ci}-${ii}`, cat: c[0], t: it[0], d: it[1], tip: it[2] })));
  const have = new Set(store.get('lrn-os-skills', []));
  el.innerHTML = `<div class="sk">${C.map((c, ci) => `<div class="sk-cat"><h5>${c[0]} <span id="skc-${ci}"></span></h5><div class="sk-bar"><i id="skb-${ci}"></i></div>${c[1].map((it, ii) => `<label><input type="checkbox" data-id="${ci}-${ii}" ${have.has(`${ci}-${ii}`) ? 'checked' : ''}><span>${it[0]}</span></label>`).join('')}</div>`).join('')}</div><div class="sk-next" id="sk-next" aria-live="polite"></div>`;
  const upd = () => {
    C.forEach((c, ci) => { const n = c[1].filter((_, ii) => have.has(`${ci}-${ii}`)).length; $(`#skc-${ci}`).textContent = `${n}/${c[1].length}`; $(`#skb-${ci}`).style.width = `${n / c[1].length * 100}%`; });
    const left = all.filter(a => !have.has(a.id)).sort((a, b) => a.d - b.d || a.id.localeCompare(b.id));
    const pick = []; const cats = new Set(); for (const a of left) { if (pick.length >= 3) break; if (!cats.has(a.cat)) { pick.push(a); cats.add(a.cat); } } for (const a of left) { if (pick.length >= 3) break; if (!pick.includes(a)) pick.push(a); }
    $('#sk-next').innerHTML = left.length ? `<b>You can do ${have.size} of ${all.length}. Learn these three next</b><ol>${pick.map(p => `<li>${p.t} <span>· ${p.tip}</span></li>`).join('')}</ol>` : `<b>All ${all.length}</b>You are, officially, the man people call. Now teach someone else.`;
  };
  el.addEventListener('change', e => { const c = e.target.closest('input'); if (!c) return; c.checked ? have.add(c.dataset.id) : have.delete(c.dataset.id); store.set('lrn-os-skills', [...have]); upd(); });
  upd();
})();

/* Plate 5 · change the tyre */
(function tyre() {
  const el = $('#ty'); if (!el) return;
  const S = [
    ['Pull over somewhere flat and safe; hazards on, handbrake on, in gear', 'Not yet: you\'re still on the road. Get off it, somewhere flat, with the handbrake on first. Everything else depends on the car not moving.'],
    ['Put out the warning triangle and get everyone out of the car', 'Before you start work, make sure other drivers can see you and nobody\'s sitting in a car that\'s about to be jacked up.'],
    ['Take out the spare, the jack and the wheel brace', 'You\'ll want the tools and spare beside you before you touch the wheel.'],
    ['Loosen each wheel nut half a turn, with the tyre still on the ground', '…'],
    ['Jack the car up at the jacking point until the tyre clears the ground', 'If you jack first, the wheel just spins when you try to undo the nuts. Loosen them while the tyre is on the ground.'],
    ['Take the nuts off and pull the flat wheel away', 'The car has to be up before the wheel can come off.'],
    ['Fit the spare and screw the nuts on by hand', 'The flat has to come off first.'],
    ['Lower the car back to the ground', 'Get the spare on and the nuts started by hand before lowering.'],
    ['Tighten the nuts fully in a star pattern', 'Tighten fully only once the car is back on the ground, or the wheel spins. A star pattern seats the wheel evenly.'],
    ['Check the spare\'s pressure and get the puncture fixed soon', 'That\'s the last step. Most spares are meant for short distances only.']
  ];
  S[3][1] = 'Before loosening, make sure the car is secure and the tools are out.';
  const order = shuffle(S.map((_, i) => i));
  let step = 0;
  el.innerHTML = `<div class="ty"><div><svg id="ty-svg" viewBox="0 0 300 200" aria-hidden="true"></svg><div class="fb" id="ty-fb" aria-live="polite"><b>Step 1 of 10</b>What comes first?</div><p style="margin-top:10px"><button class="btn ghost" id="ty-re" type="button">Shuffle and restart</button></p></div><div class="ty-pool" id="ty-pool">${order.map(i => `<button data-i="${i}" type="button">${S[i][0]}</button>`).join('')}</div></div>`;
  const draw = () => {
    const up = step >= 5 && step < 8 ? 18 : 0, off = step === 6, spare = step >= 7, loose = step >= 4 && step < 9, tri = step >= 2;
    const wheel = (cx, cy, flat) => `<g><path d="M${cx - 34} ${cy + (flat ? 30 : 34)}q34 ${flat ? 8 : 0} 68 0" fill="none"/><circle cx="${cx}" cy="${cy}" r="34" fill="#16181b"/><circle cx="${cx}" cy="${cy}" r="20" fill="#c9ced3" stroke="#16181b" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => { const r = a * Math.PI / 180; return `<circle cx="${(cx + Math.cos(r) * 11).toFixed(1)}" cy="${(cy + Math.sin(r) * 11).toFixed(1)}" r="${loose ? 3.4 : 2.6}" fill="${loose ? '#e3a23b' : '#55613d'}"/>`; }).join('')}</g>`;
    $('#ty-svg').innerHTML = `<rect width="300" height="200" fill="#e9e1d1"/><path d="M0 170h300" stroke="#8d7f66" stroke-width="3"/>
      <g transform="translate(0 ${-up})"><path d="M30 120q0 -14 14 -16l40 -4l30 -34q6 -6 16 -6h80q10 0 16 8l20 30l26 4q14 2 14 18v18H30z" fill="#1d2226" stroke="#16181b" stroke-width="3"/><path d="M128 74h46v28h-56z" fill="#3f5a70"/><path d="M182 74h30l18 28h-48z" fill="#3f5a70"/>
      ${off ? '' : wheel(90, 136, step < 7 && !spare)}${wheel(232, 136, false)}</g>
      ${step >= 5 && step < 8 ? `<path d="M74 170v-${16 + up}h22v${16 + up}" fill="#b2412e" stroke="#16181b" stroke-width="2"/>` : ''}
      ${off ? `<g transform="translate(20 0)"><circle cx="30" cy="150" r="20" fill="#16181b"/><circle cx="30" cy="150" r="10" fill="#c9ced3"/></g>` : ''}
      ${tri ? `<path d="M270 168l14 -26l14 26z" fill="none" stroke="#b2412e" stroke-width="4"/>` : ''}
      ${step >= 1 ? `<circle cx="20" cy="30" r="6" fill="#e3a23b"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle><circle cx="280" cy="30" r="6" fill="#e3a23b"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle>` : ''}
      <text x="150" y="194" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="10" fill="#6b665d">${step === 10 ? 'DONE · BACK ON THE ROAD' : `STEP ${step + 1} OF 10`}</text>`;
  };
  $('#ty-pool').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('done')) return; const i = +b.dataset.i;
    if (i === step) {
      b.classList.add('done'); b.dataset.n = step + 1; b.disabled = true; step++;
      const pool = $('#ty-pool'), done = $$('button.done', pool); done.forEach(d => pool.appendChild(d)); $$('button:not(.done)', pool).forEach(d => pool.appendChild(d));
      $('#ty-fb').innerHTML = step === 10 ? `<b class="good">Done in the right order</b>Twelve minutes on a real road, the first time. Gurnam would approve. Now do it once in daylight with your own car.` : `<b class="good">Right · step ${step + 1} of 10 next</b>${step === 4 ? 'Exactly. Loosen while the tyre still grips the road. This is the step most people get wrong.' : 'Good. What comes next?'}`;
      draw();
    } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('#ty-fb').innerHTML = `<b class="bad">Not yet</b>${S[i][1]}`; }
  });
  $('#ty-re').addEventListener('click', () => { const pool = $('#ty-pool'); step = 0; pool.innerHTML = shuffle(S.map((_, i) => i)).map(i => `<button data-i="${i}" type="button">${S[i][0]}</button>`).join(''); $('#ty-fb').innerHTML = '<b>Step 1 of 10</b>What comes first?'; draw(); });
  draw();
})();

/* Plate 6 · the pantry */
(function pantry() {
  const el = $('#pan'); if (!el) return;
  const ING = ['Eggs', 'Onion', 'Tomato', 'Green chilli', 'Garlic', 'Ginger', 'Rice', 'Toor dal', 'Poha', 'Pasta', 'Chicken', 'Potatoes', 'Bread', 'Curd'];
  const R = [
    ['Masala omelette', '10 min', ['Eggs', 'Onion', 'Green chilli'], ['Beat 2–3 eggs with salt and a pinch of turmeric.', 'Chop half an onion, a chilli, and coriander if you have it; stir in.', 'Heat oil in a pan on medium, pour, and tilt to spread.', 'When the edges set, fold or flip. Serve with toast.']],
    ['Egg bhurji and toast', '15 min', ['Eggs', 'Onion', 'Tomato', 'Green chilli', 'Bread'], ['Fry chopped onion and chilli in oil until soft.', 'Add chopped tomato, salt, turmeric and chilli powder; cook until mushy.', 'Crack in the eggs and stir gently on low heat until just set.', 'Finish with garam masala. Pile onto buttered toast.']],
    ['Dal tadka and rice', '35 min', ['Toor dal', 'Rice', 'Onion', 'Tomato', 'Garlic'], ['Pressure-cook 1 cup washed dal with turmeric, salt and 3 cups water (3–4 whistles).', 'Cook rice separately: 1 cup rice to 2 cups water, lid on, low heat, 12 minutes.', 'For the tadka: heat ghee, add cumin, then garlic, onion and tomato until soft.', 'Pour the tadka into the dal, simmer 5 minutes, and serve over rice.']],
    ['Khichdi with curd', '30 min', ['Rice', 'Toor dal', 'Ginger', 'Curd'], ['Wash half a cup each of rice and dal together.', 'In the cooker, heat ghee, add cumin and grated ginger.', 'Add rice, dal, turmeric, salt and 4 cups water; 4 whistles.', 'Stir in a spoon of ghee. Serve with curd. The food of every Indian sick day, and many good ones.']],
    ['Kanda poha', '20 min', ['Poha', 'Onion', 'Potatoes', 'Green chilli'], ['Rinse 2 cups thick poha in a sieve; let it soften for 5 minutes.', 'Fry mustard seeds, curry leaves if you have them, chilli and diced potato until the potato is tender.', 'Add onion, then turmeric and salt.', 'Fold in the poha, cover for 2 minutes, finish with lemon.']],
    ['Aglio e olio', '15 min', ['Pasta', 'Garlic', 'Green chilli'], ['Boil pasta in well-salted water.', 'Gently fry lots of sliced garlic and chilli in plenty of oil until golden, not brown.', 'Toss in the drained pasta with a splash of the pasta water.', 'Season. Cheese if you have it. Done.']],
    ['Home-style chicken curry', '50 min', ['Chicken', 'Onion', 'Tomato', 'Garlic', 'Ginger', 'Curd'], ['Marinate chicken in curd, salt, turmeric and chilli for 20 minutes.', 'Fry 2 sliced onions until deep golden, then add ginger-garlic paste.', 'Add tomato and spices; cook until the oil separates.', 'Add the chicken, cook covered on low for 25 minutes, then finish with garam masala.']],
    ['Jeera aloo', '25 min', ['Potatoes', 'Green chilli', 'Ginger'], ['Boil and cube 3 potatoes.', 'Heat oil, add plenty of cumin until it crackles, then ginger and chilli.', 'Add the potatoes, turmeric, salt and chilli powder.', 'Fry until crisp at the edges. Lemon and coriander on top.']],
    ['Curd rice', '10 min', ['Rice', 'Curd', 'Green chilli', 'Ginger'], ['Mash a bowl of cooked rice with cold curd and a little milk or water.', 'Temper mustard seeds, chilli and ginger in oil.', 'Pour over the rice and add salt.', 'Eat cold on a hot day.']],
    ['Bombay masala toast', '15 min', ['Bread', 'Eggs', 'Onion', 'Green chilli'], ['Beat eggs with salt, chopped onion and chilli.', 'Dip bread slices in the egg on both sides.', 'Fry in a hot buttered pan until golden.', 'Ketchup is traditional. Nobody is judging.']]
  ];
  const on = new Set(store.get('lrn-os-pantry', ['Onion', 'Tomato', 'Rice', 'Toor dal', 'Green chilli', 'Garlic']));
  let open = -1;
  el.innerHTML = `<div class="pan-ing" id="pan-ing">${ING.map(i => `<button type="button" data-g="${i}" aria-pressed="false">${i}</button>`).join('')}</div><p class="small mono" id="pan-sum"></p><div class="pan-rec" id="pan-rec"></div><div class="pan-how" id="pan-how" aria-live="polite"></div>`;
  const upd = () => {
    $$('#pan-ing button').forEach(b => { b.classList.toggle('on', on.has(b.dataset.g)); b.setAttribute('aria-pressed', on.has(b.dataset.g)); });
    const can = R.filter(r => r[2].every(g => on.has(g))).length;
    $('#pan-sum').textContent = `You can cook ${can} of ${R.length} dishes right now.`;
    $('#pan-rec').innerHTML = R.map((r, i) => { const miss = r[2].filter(g => !on.has(g)); return `<button type="button" data-r="${i}" class="${miss.length ? 'lock' : 'ok'}"><b>${r[0]}</b>${r[1]} · ${miss.length ? `<span class="miss">need ${miss.join(', ')}</span>` : 'you can make this'}</button>`; }).join('');
    $('#pan-how').innerHTML = open < 0 ? '' : `<div class="fb"><b>${R[open][0]} · ${R[open][1]}</b><ol>${R[open][3].map(s => `<li>${s}</li>`).join('')}</ol></div>`;
  };
  el.addEventListener('click', e => {
    const g = e.target.closest('[data-g]'), r = e.target.closest('[data-r]');
    if (g) { on.has(g.dataset.g) ? on.delete(g.dataset.g) : on.add(g.dataset.g); store.set('lrn-os-pantry', [...on]); upd(); }
    if (r) { open = +r.dataset.r === open ? -1 : +r.dataset.r; upd(); }
  });
  upd();
})();

/* shared: multiple-choice runner for plates 7 and 9 */
function quizRunner(el, Q, opts) {
  let i = 0; const res = [];
  const render = () => {
    if (i >= Q.length) { el.innerHTML = opts.end(res); el.querySelector('.again')?.addEventListener('click', () => { i = 0; res.length = 0; render(); }); return; }
    const q = Q[i], order = shuffle(q.o.map((_, k) => k));
    el.innerHTML = `<div class="fa-top"><span class="small mono">${opts.label} ${i + 1} of ${Q.length}</span><span class="fa-dots">${Q.map((_, k) => `<i class="${k < res.length ? (res[k] ? 'ok' : 'no') : ''}${k === i ? ' cur' : ''}"></i>`).join('')}</span></div><p class="fa-q">${q.q}</p><div class="opts">${order.map(k => `<button type="button" data-k="${k}">${q.o[k][0]}</button>`).join('')}</div><div id="${el.id}-fb" aria-live="polite"></div>`;
    el.querySelector('.opts').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k, o = q.o[k], best = q.o.findIndex(x => x[1] === 2);
      $$('.opts button', el).forEach(x => { x.disabled = true; const kk = +x.dataset.k; if (kk === best) x.classList.add('right'); else if (kk === k) x.classList.add('wrong'); });
      res.push(o[1] === 2);
      $(`#${el.id}-fb`).innerHTML = `<div class="fb"><b class="${o[1] === 2 ? 'good' : o[1] === 1 ? 'meh' : 'bad'}">${o[1] === 2 ? 'Yes' : o[1] === 1 ? 'Close, but not quite' : 'No'}</b>${o[2]}${opts.extra ? opts.extra(o) : ''}${q.why ? `<p class="small" style="margin:8px 0 0">${q.why}</p>` : ''}</div><p style="margin:10px 0 0"><button class="btn" type="button" id="${el.id}-nx">${i === Q.length - 1 ? 'See how you did' : 'Next →'}</button></p>`;
      $(`#${el.id}-nx`).addEventListener('click', () => { i++; render(); });
    });
  };
  render();
}

/* Plate 7 · first aid */
(function firstAid() {
  const el = $('#fa'); if (!el) return;
  const Q = [
    { q: 'Your flatmate grabs a hot kadhai handle and burns his palm. What first?', o: [['Hold it under cool running water for 20 minutes', 2, 'Cooling for a full 20 minutes stops the burn going deeper and eases the pain. Then cover loosely with cling film or a clean non-fluffy cloth.'], ['Put ice on it', 0, 'Ice can damage the skin further. Cool running tap water, not ice.'], ['Rub on butter or toothpaste', 0, 'Kitchen remedies trap heat and risk infection. Water only.']], why: 'Get medical help for burns larger than his palm, on the face, hands or genitals, or any burn that looks white or charred.' },
    { q: 'A knife slips and a deep cut on someone\'s forearm is bleeding heavily.', o: [['Press firmly on it with a clean cloth and keep pressing', 2, 'Firm, direct pressure is what stops bleeding. Don\'t keep lifting to look. If blood soaks through, add more cloth on top and keep pressing. Raise the arm if you can, and call 112 if the bleeding is severe.'], ['Wash it under the tap first to see how deep it is', 1, 'Cleaning comes later. With heavy bleeding, pressure comes first.'], ['Tie a tight tourniquet above the cut straight away', 0, 'Tourniquets are a last resort for life-threatening limb bleeding that pressure can\'t control. Start with pressure.']] },
    { q: 'At dinner, an uncle clutches his throat. He can\'t speak, cough or breathe.', o: [['Give up to five firm back blows, then up to five abdominal thrusts; repeat; call 112', 2, 'Lean him forward and strike between the shoulder blades with the heel of your hand. If that fails, stand behind him, fist above the navel, and pull sharply in and up. Alternate, and call for help.'], ['Give him water to wash it down', 0, 'If he can\'t breathe, he can\'t swallow. Water can make it worse.'], ['Encourage him to keep trying to cough', 1, 'Right if he can cough: coughing is the best way out. But he can\'t, so you need to act.']] },
    { q: 'A man collapses at the gym. He\'s unresponsive and not breathing normally.', o: [['Call 112, then push hard and fast in the centre of his chest, 100–120 times a minute', 2, 'Hands-only CPR keeps blood flowing to the brain until help or a defibrillator (AED) arrives. Press about 5–6 cm deep and let the chest come back up. Ask someone to find an AED. Don\'t stop until help takes over.'], ['Put him in the recovery position and wait', 0, 'The recovery position is for someone unconscious who is breathing normally. Not breathing means CPR.'], ['Splash water on his face and wait for him to come round', 0, 'Every minute without CPR cuts his chances. Start compressions.']] },
    { q: 'Your nephew has a nosebleed.', o: [['Sit him down, lean him forward, and pinch the soft part of his nose for 10–15 minutes', 2, 'Leaning forward stops blood running down the throat. Pinch the soft part, below the bone, and don\'t let go to check. Get help if it lasts more than about 20 minutes.'], ['Tilt his head back', 0, 'The classic mistake: blood runs down the throat and can make him sick.'], ['Stuff cotton up his nose', 1, 'It may help a little, but pressure works better and pulling the cotton out can restart it.']] },
    { q: 'Your father\'s face suddenly droops on one side and his speech is slurred.', o: [['Call 112 straight away: it may be a stroke', 2, 'Think <b>FAST</b>: Face drooping, Arm weakness, Speech difficulty, Time to call. Every minute matters, because treatment works best in the first few hours. Note the time the symptoms started.'], ['Let him lie down and rest, and see if it passes', 0, 'Waiting costs brain tissue. Even if the symptoms pass, it may be a warning stroke that needs urgent care.'], ['Give him an aspirin and wait', 1, 'Don\'t give medicines before he\'s assessed: some strokes are bleeds, where aspirin is harmful. Call first.']] }
  ];
  quizRunner(el, Q, { label: 'Card', end: r => { const n = r.filter(Boolean).length; return `<div class="fb" style="margin:0"><b>${n} of ${Q.length}</b>${n === Q.length ? 'Perfect. Now go and make it real: book a CPR class this month.' : 'Good start. The cards you missed are exactly why a real class is worth half a day.'} Save <b>112</b> (national emergency) and <b>108</b> (ambulance, most states) in your phone.</div><p style="margin-top:10px"><button class="btn ghost again" type="button">Try again</button></p>`; } });
})();

/* Plate 8 · old rules, new reasons */
(function rules() {
  const el = $('#rl'); if (!el) return;
  const R = [
    ['Hold the door open for a woman', 'u', 'Hold it for <i>whoever</i> is behind you, man or woman, old or young. The kindness stays; the gender rule goes.'],
    ['Stand up when someone enters the room', 'k', 'For elders, guests and anyone arriving, standing to greet them is a lovely, cheap sign of respect. Indians already know this one.'],
    ['The man always pays on a date', 'u', 'A good modern default: whoever did the inviting offers to pay. Offer gracefully, don\'t insist, and say yes if she wants to pay next time.'],
    ['Walk on the street side of the pavement', 'k', 'Harmless and quietly protective, and it works just as well with your mother, your kids or a friend.'],
    ['Big boys don\'t cry', 'r', 'Retire it permanently. Crying is a normal human response, and men who can\'t show feelings pay for it in their health and their relationships.'],
    ['The man is the sole provider and decides the money', 'u', 'Provide means <i>contribute and be steady</i>, not rule. Most households now earn together, and decide together.'],
    ['A firm handshake and eye contact', 'k', 'Still one of the best first impressions there is. Read the room: a namaste, or a nod to someone who prefers not to shake hands, is just as respectful.'],
    ['Order for your date at a restaurant', 'r', 'She can read a menu. Recommending a dish you love is charming; choosing for her isn\'t.'],
    ['Offer your seat on a bus or train', 'u', 'Offer it to whoever needs it most: elderly, pregnant, injured, carrying a baby. Not to someone just because she\'s a woman.'],
    ['Write a thank-you note', 'k', 'Bring it back. A handwritten note after a dinner, a favour or an interview is rare enough now to be memorable.']
  ];
  const L = { k: ['Keep', 'good'], u: ['Update', 'meh'], r: ['Retire', 'bad'] };
  const pick = store.get('lrn-os-rules', {});
  el.innerHTML = `<div class="rl">${R.map((r, i) => `<div class="rl-row" data-i="${i}"><h5>${r[0]}</h5><div class="rl-b">${['k', 'u', 'r'].map(c => `<button type="button" class="${c}" data-c="${c}">${L[c][0]}</button>`).join('')}</div><div class="rl-v" id="rlv-${i}" aria-live="polite"></div></div>`).join('')}</div><p class="fb" id="rl-sum" style="display:none"></p>`;
  const upd = () => {
    R.forEach((r, i) => { const p = pick[i]; $$(`.rl-row[data-i="${i}"] .rl-b button`, el).forEach(b => b.classList.toggle('on', b.dataset.c === p)); $(`#rlv-${i}`).innerHTML = p ? `<b class="${L[r[1]][1]}">Guide says: ${L[r[1]][0]}</b>${p === r[1] ? '<span class="good">(you agree)</span> ' : ''}${r[2]}` : ''; });
    const n = Object.keys(pick).length, agree = R.filter((r, i) => pick[i] === r[1]).length;
    const s = $('#rl-sum'); s.style.display = n === R.length ? 'block' : 'none'; s.innerHTML = `<b>You agreed with the guide on ${agree} of ${R.length}</b>The test for any rule: does it make someone else more comfortable, or does it make me look in charge?`;
  };
  el.addEventListener('click', e => { const b = e.target.closest('.rl-b button'); if (!b) return; pick[b.closest('.rl-row').dataset.i] = b.dataset.c; store.set('lrn-os-rules', pick); upd(); });
  upd();
})();

/* Plate 9 · moments that count */
(function moments() {
  const el = $('#sc'); if (!el) return;
  const Q = [
    { q: 'Over chai, your oldest friend tells you he was laid off this morning.', o: [['Ask how he\'s doing, really listen, and offer one practical thing later', 2, 'Listening first tells him he matters more than the problem. Then "Want me to look over your CV this weekend?" is the strong part.', [70, 90]], ['Send him ten job links that evening', 1, 'Helpful, and well meant, but it skips the part where he feels heard.', [70, 30]], ['Crack a joke to lighten the mood and change the subject', 0, 'Humour has its place, but now it tells him the subject is too heavy for you.', [10, 30]]] },
    { q: 'On a crowded bus, a man keeps pressing up against a young woman, who looks frozen.', o: [['Step in between and talk to her ("Hey, there\'s a seat here"), and alert the conductor', 2, 'Distract and delegate: you break the situation without a fight, give her a way out, and bring in authority. Check on her afterwards.', [85, 85]], ['Grab him by the collar and shout', 1, 'Brave, but it can escalate fast, puts her at the centre of a scene, and may get someone hurt. Strength is best pointed carefully.', [90, 20]], ['Look away; it\'s not your business', 0, 'This is how harassment survives. The five Ds give you options that don\'t need a fight.', [0, 10]]] },
    { q: 'Your partner comes home after an awful day and starts telling you about it.', o: [['Ask: "Do you want ideas, or do you want me to just listen?"', 2, 'It\'s the most useful question in a relationship. Most of the time the answer is "just listen", and now you know.', [60, 95]], ['Tell her exactly what she should say to her boss tomorrow', 1, 'Fixing is love in a toolbox, but unrequested fixes can feel like you\'re not hearing her.', [70, 35]], ['Keep half-watching the match and say "that sucks"', 0, 'Present in body only. She\'ll notice.', [5, 10]]] },
    { q: 'Your six-year-old nephew falls off his bike and starts crying.', o: [['Kneel down, check he\'s okay, give him a hug, then help him back on', 2, 'Comfort, then courage. He learns that being hurt is allowed and that you get back on anyway. That\'s the whole old-school lesson, done gently.', [75, 95]], ['"Boys don\'t cry. Get up."', 0, 'It teaches him to hide pain, not to handle it. The bike lesson can wait two minutes.', [40, 0]], ['Put the bike away; it\'s too dangerous', 1, 'Kind, but it teaches him that falling means stopping.', [10, 70]]] },
    { q: 'Your team\'s project slips, and your boss starts blaming the junior who did most of the work.', o: [['Speak up: "That was my call. Here\'s how we\'ll fix it."', 2, 'Taking the heat for your team is old-school leadership at its finest. People remember the man who stood in front of them.', [90, 80]], ['Stay quiet; it\'s not worth the risk', 0, 'Safe for you, costly for him, and everyone learns what you\'re worth in a pinch.', [5, 10]], ['Defend him later, in private, to the boss', 1, 'Better than nothing, but the junior needed you in the room.', [45, 60]]] },
    { q: 'At a traffic signal, a man gets out of his car and starts shouting at you over a scrape.', o: [['Stay in control, keep your voice low, exchange details or step away', 2, 'Lowering the temperature is the strongest move. You have nothing to prove to a stranger, and everyone goes home safe.', [85, 75]], ['Get out and give it right back to him, louder', 0, 'This is how scrapes become hospital visits. Pride isn\'t worth it.', [40, 0]], ['Apologise for everything, even what wasn\'t your fault', 1, 'Calm, but don\'t give up your dignity, or your insurance claim. Be polite and firm.', [20, 70]]] }
  ];
  quizRunner(el, Q, {
    label: 'Moment',
    extra: o => `<div class="sc-m"><span>Strength</span><div class="meter"><i style="width:${o[3][0]}%"></i></div><span>Gentleness</span><div class="meter g"><i style="width:${o[3][1]}%"></i></div></div>`,
    end: r => { const n = r.filter(Boolean).length; return `<div class="fb" style="margin:0"><b>${n} of ${Q.length} steady-man answers</b>Notice the pattern in the best answers: they use strength <i>and</i> gentleness at once. The other answers usually max out one and drop the other, which is exactly what the old model did.</div><p style="margin-top:10px"><button class="btn ghost again" type="button">Try again</button></p>`; }
  });
})();

/* Plate 10 · friendship recession + three to call */
(function friends() {
  const el = $('#fr'); if (!el) return;
  const D = { none: ['Men with no close friends', 3, 15], six: ['Men with six or more close friends', 55, 27] };
  let k = 'none';
  const saved = store.get('lrn-os-friends', [{ n: '', a: 'Call' }, { n: '', a: 'Chai' }, { n: '', a: 'Do something' }]);
  const A = ['Call', 'Chai', 'Do something', 'Write'];
  el.innerHTML = `<div class="chips"><button class="chip on" data-k="none">No close friends</button><button class="chip" data-k="six">Six or more</button></div><svg id="fr-svg" viewBox="0 0 400 210" aria-label="Bar chart comparing 1990 and 2021"></svg><p class="small" style="margin:4px 0 0">US men. Source: Survey Center on American Life, May 2021, compared with a 1990 Gallup poll.</p>
    <h4 style="font:700 20px/1.2 var(--disp);margin:20px 0 4px">Your three</h4><p class="small" style="margin:0">Three people you'd like to be closer to. Names stay on this device.</p>
    <div class="fr-in">${saved.map((f, i) => `<div><input type="text" maxlength="30" placeholder="Friend ${i + 1}" data-i="${i}" value="${(f.n || '').replace(/"/g, '&quot;')}" aria-label="Friend ${i + 1}"><select data-i="${i}" aria-label="What to do">${A.map(a => `<option ${a === f.a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>`).join('')}</div><div class="fr-plan" id="fr-plan" aria-live="polite"></div>`;
  const chart = () => {
    const d = D[k], max = 60, bh = v => v / max * 150;
    $('#fr-svg').innerHTML = `<text x="200" y="18" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="16" fill="#1d1f22">${d[0]}</text><path d="M40 180H360" stroke="#c4b598" stroke-width="2"/>
      ${[[1990, d[1], 110, '#8d969e'], [2021, d[2], 250, '#b2412e']].map(([y, v, x, c]) => `<rect x="${x}" y="${180 - bh(v)}" width="70" height="${bh(v)}" rx="4" fill="${c}"><animate attributeName="height" from="0" to="${bh(v)}" dur=".5s"/><animate attributeName="y" from="180" to="${180 - bh(v)}" dur=".5s"/></rect><text x="${x + 35}" y="${172 - bh(v)}" text-anchor="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="22" fill="#1d1f22">${v}%</text><text x="${x + 35}" y="200" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" fill="#6b665d">${y}</text>`).join('')}`;
  };
  const plan = () => {
    const P2 = { 'Call': 'call this week, just to talk', 'Chai': 'meet for chai or coffee this month', 'Do something': 'plan something side by side: a trek, a match, a project', 'Write': 'send a proper message, not a forward' };
    const f = saved.filter(x => x.n.trim());
    $('#fr-plan').innerHTML = f.length ? `<div class="fb"><b>The plan</b>${f.map(x => `${x.n.trim().replace(/</g, '&lt;')}: ${P2[x.a]}.`).join('<br>')}<br><span class="small">Put the first one in your calendar now. Friendships rarely end with a fight. Usually they just drift.</span></div>` : '';
  };
  el.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; k = c.dataset.k; $$('.chip', el).forEach(x => x.classList.toggle('on', x === c)); chart(); });
  el.addEventListener('input', e => { const t = e.target; if (t.dataset.i == null) return; const f = saved[+t.dataset.i]; if (t.tagName === 'INPUT') f.n = t.value; else f.a = t.value; store.set('lrn-os-friends', saved); plan(); });
  chart(); plan();
})();

/* Plate 11 · the shelf */
(function shelf() {
  const el = $('#sh'); if (!el) return;
  const B = [
    ['Meditations', 'Marcus Aurelius · c. 170s', '#55613d', 'An emperor\'s private notes to himself on staying decent while holding enormous power. Read a page at a time.'],
    ['To Kill a Mockingbird', 'Harper Lee · 1960', '#b2412e', 'Atticus on the page: quieter and stranger than the film. A book about courage seen through a child\'s eyes.'],
    ['The Old Man and the Sea', 'Ernest Hemingway · 1952', '#3f5a70', 'A short novel about an old fisherman, a great fish and dignity in defeat. You can read it in one evening.'],
    ['Wings of Fire', 'A. P. J. Abdul Kalam · 1999', '#c4821f', 'A ferry owner\'s son from Rameswaram becomes India\'s missile man and later its president. Proof that education is the great lever.'],
    ['Man\'s Search for Meaning', 'Viktor Frankl · 1946', '#2a2f33', 'A psychiatrist survives Auschwitz and asks what keeps people going. The answer: a reason, and someone to live for.'],
    ['The Lord of the Rings', 'J. R. R. Tolkien · 1954–55', '#6b4f35', 'Aragorn, Sam, Faramir: a whole gallery of strong, gentle men. Tolkien served in the trenches of the Somme.'],
    ['Endurance', 'Alfred Lansing · 1959', '#8d969e', 'Shackleton\'s ship is crushed by Antarctic ice and he brings all 28 men home. The best leadership book ever written by accident.'],
    ['Zen and the Art of Motorcycle Maintenance', 'Robert Pirsig · 1974', '#a8322d', 'A road trip and a meditation on caring about quality, in a bike engine or anywhere else.'],
    ['Malgudi Days', 'R. K. Narayan · 1943', '#e3a23b', 'Gentle, funny short stories about ordinary people in a small South Indian town. A masterclass in noticing.'],
    ['How to Win Friends and Influence People', 'Dale Carnegie · 1936', '#3f4a2c', 'Ignore the slick title. It\'s about remembering names, listening and making people feel important, which is old-school courtesy, systematised.'],
    ['Shop Class as Soulcraft', 'Matthew B. Crawford · 2009', '#4e3624', 'A philosopher quits a think tank to fix motorcycles and argues that working with your hands is thinking.'],
    ['The Road', 'Cormac McCarthy · 2006', '#1d1f22', 'A father and son walk through a ruined world. A brutal, beautiful book about what a father is for.']
  ];
  const W = [34, 30, 26, 32, 28, 40, 30, 38, 28, 36, 30, 26], H = [150, 136, 120, 142, 130, 160, 126, 148, 118, 152, 134, 124];
  let x = 18; const spines = B.map((b, i) => { const w = W[i], h = H[i], s = { i, x, w, h }; x += w + 3; return s; });
  const total = x + 15;
  el.innerHTML = `<svg id="sh-svg" viewBox="0 0 ${total} 210" role="list"><rect x="0" y="186" width="${total}" height="16" fill="#7a5638"/><rect x="0" y="200" width="${total}" height="6" fill="#4e3624"/>${spines.map(s => `<g class="bk" data-i="${s.i}" role="listitem" tabindex="0" aria-label="${B[s.i][0]}"><rect x="${s.x}" y="${186 - s.h}" width="${s.w}" height="${s.h}" rx="3" fill="${B[s.i][2]}" stroke="#16181b" stroke-width="2"/><path d="M${s.x + 3} ${196 - s.h}h${s.w - 6}M${s.x + 3} ${176}h${s.w - 6}" stroke="#f4ead8" stroke-width="1.5" opacity=".6"/><text x="${s.x + s.w / 2}" y="${186 - s.h / 2}" transform="rotate(-90 ${s.x + s.w / 2} ${186 - s.h / 2})" text-anchor="middle" dominant-baseline="middle" font-family="Zilla Slab,serif" font-weight="700" font-size="${Math.min(12, s.w * .36)}" fill="#f4ead8">${B[s.i][0].length > 22 ? B[s.i][0].slice(0, 20) + '…' : B[s.i][0]}</text></g>`).join('')}</svg><div class="sh-card" id="sh-card" aria-live="polite"></div>`;
  const show = i => { $$('#sh-svg .bk').forEach(g => g.classList.toggle('on', +g.dataset.i === i)); const b = B[i]; $('#sh-card').innerHTML = `<h4>${b[0]}</h4><p class="by">${b[1]}</p><p style="margin:0">${b[3]}</p>`; };
  $('#sh-svg').addEventListener('click', e => { const g = e.target.closest('.bk'); if (g) show(+g.dataset.i); });
  $('#sh-svg').addEventListener('keydown', e => { const g = e.target.closest('.bk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.i); } });
  show(0);
})();

/* Plate 12 · emergency fund */
(function fund() {
  const el = $('#ef'); if (!el) return;
  const s = store.get('lrn-os-fund', { exp: 40000, job: 6, have: 50000, save: 10000 });
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  el.innerHTML = `<div class="ef"><div>
    <label>Essential monthly expenses (rent, EMIs, food, bills)<input type="number" min="0" step="1000" id="ef-exp" value="${s.exp}"></label>
    <label>Your income is…<select id="ef-job"><option value="3">Very stable (government, two earners)</option><option value="6">Salaried, private sector</option><option value="9">Irregular (freelance, business, commission)</option></select></label>
    <label>Saved for emergencies already<input type="number" min="0" step="1000" id="ef-have" value="${s.have}"></label>
    <label>You can set aside each month<input type="number" min="0" step="500" id="ef-save" value="${s.save}"></label>
  </div><div><svg id="ef-svg" viewBox="0 0 240 150" aria-hidden="true"></svg><div class="ef-out" id="ef-out" aria-live="polite"></div></div></div>`;
  $('#ef-job').value = String(s.job);
  const upd = () => {
    const exp = Math.max(0, +$('#ef-exp').value || 0), job = +$('#ef-job').value, have = Math.max(0, +$('#ef-have').value || 0), save = Math.max(0, +$('#ef-save').value || 0);
    store.set('lrn-os-fund', { exp, job, have, save });
    const target = exp * job, p = target ? clamp(have / target, 0, 1) : 0, gap = Math.max(0, target - have), months = save ? Math.ceil(gap / save) : Infinity, cover = exp ? have / exp : 0;
    const a = Math.PI * (1 - p), nx = 120 + Math.cos(a) * 82, ny = 128 - Math.sin(a) * 82;
    $('#ef-svg').innerHTML = `<path d="M30 128A90 90 0 0 1 210 128" fill="none" stroke="#d9cdb6" stroke-width="18" stroke-linecap="round"/><path d="M30 128A90 90 0 0 1 210 128" fill="none" stroke="${p >= 1 ? '#55613d' : p > .5 ? '#e3a23b' : '#b2412e'}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${(p * 283).toFixed(1)} 400"/><text x="22" y="146" font-family="IBM Plex Mono,monospace" font-size="11" fill="#6b665d">E</text><text x="210" y="146" font-family="IBM Plex Mono,monospace" font-size="11" fill="#6b665d">F</text><path d="M120 128L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="#16181b" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="128" r="8" fill="#16181b"/>`;
    $('#ef-out').innerHTML = `<b>${inr(target)}</b>your target: ${job} months of essentials<br>You'd last <b style="display:inline;font-size:20px">${cover.toFixed(1)} months</b> on what you have now.<br>${gap === 0 ? '<span class="good">Cushion full. Keep it topped up, and invest the rest.</span>' : months === Infinity ? 'Set aside even a little each month and it adds up.' : `At ${inr(save)} a month, you'll be there in <b style="display:inline;font-size:20px">${months} month${months === 1 ? '' : 's'}</b>.`}`;
  };
  el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
})();

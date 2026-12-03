/* lrn · No.34 · Tight Five — core: helpers, theme, art kit, hero, chrome, Chintu Mama */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
function once(el, fn, th = .25) { if (!el) return; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const P = (x, y) => `${(+x).toFixed(1)} ${(+y).toFixed(1)}`;
const OUT = '#1a1620';
const V = v => `style="fill:var(--${v})"`;
function limb(a, b, w1, w2, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<path d="M${P(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2)}L${P(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2)}L${P(b[0] - nx * w2 / 2, b[1] - ny * w2 / 2)}L${P(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2)}Z" fill="${fill}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(w1 / 2).toFixed(1)}" fill="${fill}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2).toFixed(1)}" fill="${fill}"/>`;
}
const limbO = (a, b, w1, w2, fill, o = 7) => limb(a, b, w1 + o, w2 + o, OUT) + limb(a, b, w1, w2, fill);
const shape = (d, fill, sw = 5, ex = '') => `<path d="${d}" fill="${fill}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }

/* ── theme: house lights ── */
(function theme() {
  const btn = $('#theme'), lbl = $('#sw-lbl'), root = document.documentElement;
  const sync = () => { const d = root.dataset.theme === 'dark'; lbl.textContent = d ? 'Lights up' : 'Lights down'; btn.setAttribute('aria-pressed', d); };
  sync();
  btn.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('lrn-funny-theme', root.dataset.theme); sync(); toast(root.dataset.theme === 'dark' ? 'Lights down. Late show.' : 'House lights up. Matinee.'); document.dispatchEvent(new Event('themechange')); });
})();

/* ── Rohan: front view, standing, handheld mic ── */
const SKIN = '#a8714f', HAIR = '#1f1612', SHIRT = '#3f72b8', SHIRT_D = '#2d5a99', PANTS = '#2a2733';
function rohanFace(st) {
  // origin = head centre. st: talk | smile | grin | wince | blink
  const lens = `<circle cx="-30" cy="-2" r="22" fill="#ffffff22" stroke="${OUT}" stroke-width="5"/><circle cx="30" cy="-2" r="22" fill="#ffffff22" stroke="${OUT}" stroke-width="5"/><path d="M-8 -4q8 -6 16 0" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M-52 -6l-22 -4M52 -6l22 -4" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>`;
  const eyes = {
    talk: `<circle cx="-29" cy="0" r="6" fill="${OUT}"/><circle cx="31" cy="0" r="6" fill="${OUT}"/><circle cx="-27" cy="-2" r="2" fill="#fff"/><circle cx="33" cy="-2" r="2" fill="#fff"/>`,
    smile: `<path d="M-40 2q11 -11 22 0M20 2q11 -11 22 0" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    grin: `<path d="M-40 4q11 -13 22 0M20 4q11 -13 22 0" stroke="${OUT}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
    blink: `<path d="M-40 0h22M20 0h22" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>`,
    wince: `<path d="M-40 -6l18 7l-18 6M40 -6l-18 7l18 6" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  }[st];
  const brows = st === 'wince' ? `<path d="M-48 -34l30 8M48 -34l-30 8" stroke="${HAIR}" stroke-width="8" stroke-linecap="round"/>`
    : st === 'grin' ? `<path d="M-48 -36q15 -10 30 -2M18 -38q15 -8 30 2" stroke="${HAIR}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    : `<path d="M-48 -32q15 -6 30 -1M18 -33q15 -5 30 1" stroke="${HAIR}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const mouth = st === 'grin' ? `<path d="M-30 38q30 4 60 0q-4 30 -30 30q-26 0 -30 -30z" fill="#7a1f1a" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-24 40q24 4 48 0v8q-24 4 -48 0z" fill="#fff"/><path d="M-12 60q12 -8 24 0" fill="#e86b6b"/>`
    : st === 'talk' ? `<path d="M-16 40q16 -4 32 0q-2 18 -16 18q-14 0 -16 -18z" fill="#7a1f1a" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
    : st === 'wince' ? `<path d="M-26 46h52v14h-52z" fill="#fff" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-13 46v14M0 46v14M13 46v14" stroke="${OUT}" stroke-width="3"/>`
    : `<path d="M-24 40q24 18 48 0" stroke="${OUT}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  const sweat = st === 'wince' ? `<path d="M64 -40q10 16 0 24q-10 -8 0 -24z" fill="#9fdcff" stroke="${OUT}" stroke-width="3"/>` : '';
  return `${brows}${eyes}${lens}<path d="M0 6q-10 18 -2 22q6 2 12 -1" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".75"/>${mouth}${sweat}`;
}
function rohanArm(cx, sh, pose) {
  // free arm (screen right). returns svg
  const S = [cx + 104, sh + 26];
  const P2 = { idle: [[cx + 138, sh + 150], [cx + 128, sh + 262]], gesture: [[cx + 190, sh + 118], [cx + 280, sh + 70]], shrug: [[cx + 186, sh + 96], [cx + 236, sh - 6]], point: [[cx + 170, sh + 80], [cx + 270, sh + 6]] }[pose] || [[cx + 138, sh + 150], [cx + 128, sh + 262]];
  const [E, H] = P2;
  let s = limbO(S, E, 66, 56, SHIRT);
  s += limbO([E[0] - (E[0] - S[0]) * .02, E[1]], H, 42, 36, SKIN);
  s += limbO(S, [S[0] + (E[0] - S[0]) * .5, S[1] + (E[1] - S[1]) * .5], 72, 62, SHIRT); // sleeve
  s += `<path d="M${P(S[0] + (E[0] - S[0]) * .5 - 30, S[1] + (E[1] - S[1]) * .5)}l60 0" stroke="${SHIRT_D}" stroke-width="0"/>`;
  // hand
  if (pose === 'idle') s += `<ellipse cx="${H[0]}" cy="${H[1] + 8}" rx="24" ry="28" fill="${SKIN}" stroke="${OUT}" stroke-width="5"/>`;
  else if (pose === 'point') s += `<circle cx="${H[0]}" cy="${H[1]}" r="24" fill="${SKIN}" stroke="${OUT}" stroke-width="5"/>${limbO([H[0] + 8, H[1] - 8], [H[0] + 40, H[1] - 36], 13, 11, SKIN, 6)}`;
  else s += `<path d="M${P(H[0] - 26, H[1] + 6)}q-4 -30 22 -34q10 -18 22 -4q14 -10 20 6q14 -2 12 14q4 16 -14 28q-30 14 -54 4q-10 -6 -8 -14z" fill="${SKIN}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  return s;
}
function rohanSVG(cx, hy, o = {}) {
  const sh = hy + 128, wy = sh + 232, s = [];
  // legs (one piece trousers) + shoes
  s.push(shape(`M${P(cx - 92, wy - 10)}L${P(cx - 100, wy + 230)}L${P(cx - 20, wy + 230)}L${P(cx, wy + 60)}L${P(cx + 20, wy + 230)}L${P(cx + 100, wy + 230)}L${P(cx + 92, wy - 10)}Z`, PANTS, 6));
  s.push(`<path d="M${P(cx, wy + 60)}V${wy + 8}" stroke="#ffffff22" stroke-width="4"/>`);
  s.push(shape(`M${P(cx - 108, wy + 222)}q-26 30 6 40h70q10 -14 -2 -40z`, '#f4efe6', 5), shape(`M${P(cx + 108, wy + 222)}q26 30 -6 40h-70q-10 -14 2 -40z`, '#f4efe6', 5));
  s.push(`<path d="M${P(cx - 128, wy + 254)}h80M${P(cx + 128, wy + 254)}h-80" stroke="${OUT}" stroke-width="3"/>`);
  // torso
  s.push(`<g class="r-body">`);
  s.push(shape(`M${P(cx - 26, hy + 64)}L${P(cx - 28, sh + 16)}L${P(cx + 28, sh + 16)}L${P(cx + 26, hy + 64)}Z`, SKIN, 5));
  s.push(shape(`M${P(cx - 118, sh + 34)}Q${P(cx - 126, sh - 2)} ${P(cx - 84, sh - 8)}L${P(cx - 34, sh - 14)}L${P(cx, sh + 40)}L${P(cx + 34, sh - 14)}L${P(cx + 84, sh - 8)}Q${P(cx + 126, sh - 2)} ${P(cx + 118, sh + 34)}L${P(cx + 100, wy + 12)}L${P(cx - 100, wy + 12)}Z`, SHIRT, 6));
  s.push(shape(`M${P(cx - 34, sh - 14)}L${P(cx - 54, sh + 24)}L${P(cx - 10, sh + 30)}L${P(cx, sh + 40)}Z`, SHIRT_D, 4), shape(`M${P(cx + 34, sh - 14)}L${P(cx + 54, sh + 24)}L${P(cx + 10, sh + 30)}L${P(cx, sh + 40)}Z`, SHIRT_D, 4));
  s.push(`<path d="M${P(cx, sh + 40)}V${wy + 8}" stroke="${OUT}" stroke-width="3" opacity=".5"/>${[90, 150].map(d => `<circle cx="${cx}" cy="${sh + d}" r="5" fill="#f4efe6" stroke="${OUT}" stroke-width="2.5"/>`).join('')}`);
  s.push(`<path d="M${P(cx - 64, sh + 60)}l-6 120M${P(cx + 66, sh + 70)}l4 110" stroke="#00000026" stroke-width="10" stroke-linecap="round"/>`);
  s.push(shape(`M${P(cx + 34, sh + 64)}h34v26h-34z`, SHIRT_D, 3.5)); // pocket
  s.push(`<rect x="${cx - 100}" y="${wy + 2}" width="200" height="18" rx="5" fill="#3a2a22" stroke="${OUT}" stroke-width="4"/><rect x="${cx - 14}" y="${wy + 1}" width="28" height="20" rx="4" fill="#d9b25a" stroke="${OUT}" stroke-width="3.5"/>`);
  s.push(`</g>`);
  // mic arm (screen left): shoulder -> elbow -> hand at chin
  const MS = [cx - 104, sh + 26], ME = [cx - 132, sh + 128], MH = [cx - 78, hy + 140];
  s.push(limbO(MS, ME, 66, 56, SHIRT), limbO(ME, MH, 42, 36, SKIN), limbO(MS, [MS[0] + (ME[0] - MS[0]) * .55, MS[1] + (ME[1] - MS[1]) * .55], 72, 62, SHIRT));
  // free arm
  s.push(`<g id="r-arm">${rohanArm(cx, sh, o.pose || 'idle')}</g>`);
  // head
  s.push(`<g id="r-head">`);
  s.push(`<circle cx="${cx - 74}" cy="${hy + 8}" r="16" fill="${SKIN}" stroke="${OUT}" stroke-width="5"/><circle cx="${cx + 74}" cy="${hy + 8}" r="16" fill="${SKIN}" stroke="${OUT}" stroke-width="5"/>`);
  s.push(`<ellipse cx="${cx}" cy="${hy}" rx="74" ry="84" fill="${SKIN}" stroke="${OUT}" stroke-width="6"/>`);
  // hair: quiff
  s.push(`<path d="M${P(cx - 76, hy - 8)}q-14 -60 30 -90q20 -26 62 -22q52 -6 66 34q18 30 0 78q-6 -40 -30 -54q-34 18 -82 10q-30 6 -46 44z" fill="${HAIR}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`);
  s.push(`<path d="M${P(cx - 20, hy - 104)}q34 -14 58 4M${P(cx - 50, hy - 76)}q20 -14 44 -10" stroke="#4a362b" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  s.push(`<path d="M${P(cx - 74, hy + 4)}q2 -20 8 -30M${P(cx + 74, hy + 4)}q-2 -20 -8 -30" stroke="${HAIR}" stroke-width="10" stroke-linecap="round"/>`);
  s.push(`<g id="r-face" transform="translate(${cx} ${hy + 8})">${rohanFace(o.face || 'smile')}</g>`);
  s.push(`<g opacity=".3"><ellipse cx="${cx - 46}" cy="${hy + 44}" rx="13" ry="7" fill="#e3667d"/><ellipse cx="${cx + 46}" cy="${hy + 44}" rx="13" ry="7" fill="#e3667d"/></g>`);
  s.push(`</g>`);
  // handheld mic
  s.push(`<g id="r-mic"><path d="M${P(MH[0] - 6, MH[1] + 18)}L${P(MH[0] + 20, MH[1] - 44)}" stroke="${OUT}" stroke-width="22" stroke-linecap="round"/><path d="M${P(MH[0] - 6, MH[1] + 18)}L${P(MH[0] + 20, MH[1] - 44)}" stroke="#3b3b44" stroke-width="13" stroke-linecap="round"/><circle cx="${MH[0] + 24}" cy="${MH[1] - 56}" r="19" fill="#b9bcc6" stroke="${OUT}" stroke-width="5"/><path d="M${P(MH[0] + 10, MH[1] - 62)}h28M${P(MH[0] + 9, MH[1] - 52)}h30M${P(MH[0] + 24, MH[1] - 74)}v36" stroke="${OUT}" stroke-width="2" opacity=".5"/></g>`);
  // fingers over mic
  s.push(`<ellipse cx="${MH[0]}" cy="${MH[1]}" rx="24" ry="22" fill="${SKIN}" stroke="${OUT}" stroke-width="5"/><path d="M${P(MH[0] - 10, MH[1] - 16)}q12 4 22 0M${P(MH[0] - 12, MH[1] - 4)}q14 4 26 0" stroke="${OUT}" stroke-width="3" fill="none" opacity=".6"/>`);
  return s.join('');
}

/* ── Hero: the club ── */
const HERO_BITS = [
  ['My landlord only ever texts me two things. "Rent?" and…', [['"Good morning" images at 5 a.m.', 1, 'Relatable, but it\'s the answer everybody expects.'], ['"Rent??"', 2, 'The same word with one extra question mark. Tiny change, huge laugh: the pattern was the setup.'], ['"I am feeling very disappointed in the youth of today, please call me when free."', 0, 'Too long. By the time the funny part arrives, the room has wandered off.']]],
  ['My dad has been "five minutes away" since…', [['…he left home this morning.', 1, 'Fair exaggeration, but believable. Believable gets a chuckle.'], ['…1998.', 2, 'Clearly impossible, very specific, and the funny word comes last.'], ['…a long time. He\'s always late. It\'s really annoying.', 0, 'That\'s a complaint, not a joke. No twist, no laugh.']]],
  ['I tried meditation. Twenty minutes of silence, eyes closed, focusing on my breath, until I finally reached a state of…', [['…peace.', 0, 'The setup promised a twist and then didn\'t deliver one.'], ['…ordering biryani.', 2, 'The second track: he wasn\'t meditating at all. Safe surprise, makes sense instantly.'], ['…sleep.', 1, 'A bit funny, but half the room guessed it first.']]],
  ['I\'m at the age where my body makes noises. Yesterday I bent down to tie my shoe and my knee…', [['…hurt a bit.', 0, 'True, not funny. No picture, no surprise.'], ['…asked me what my plan was.', 1, 'Cute, but a little vague.'], ['…went off like a pressure cooker on its third whistle.', 2, 'Specific, vivid and very Indian. Everyone can hear it.']]],
  ['Online dating is hard. My profile says I\'m "adventurous", but the most dangerous thing I\'ve done this year is…', [['…skydiving in Goa.', 0, 'Wait, that IS adventurous. No contradiction, so no joke.'], ['…eat at a new restaurant.', 1, 'Right idea, but generic. Funny needs a picture.'], ['…hit "reply all" on an office email.', 2, 'Specific, relatable, and the punch lands on the last word.']]],
  ['My uncle Chintu sends forty forwards a day. So I told him, "Mama, you don\'t have to forward everything." He said…', [['"Okay, beta."', 0, 'Realistic. Also a dead end.'], ['"Who told you this?"', 1, 'A small laugh for the suspicious uncle energy.'], ['"Forwarding this conversation to the family group."', 2, 'He does exactly the thing, about the thing. Remember Chintu Mama. He\'ll be back.']]]
];
(function hero() {
  const svg = $('#hero-svg'); if (!svg) return;
  const CX = 1130, HY = 300, FLOOR = 640, EDGE = 800;
  const b = [];
  b.push(`<defs><pattern id="brk" width="90" height="44" patternUnits="userSpaceOnUse"><rect width="90" height="44" ${V('h-wall')}/><path d="M0 44h90M0 22h90M45 0v22M0 22v22M90 22v22" style="stroke:var(--h-line)" stroke-width="3" fill="none"/></pattern>
    <radialGradient id="spotg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".05"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".28"/></linearGradient>
    <radialGradient id="houseg" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff2c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></radialGradient>
    <filter id="neon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="curg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--h-cur-d)"/><stop offset=".5" style="stop-color:var(--h-cur)"/><stop offset="1" style="stop-color:var(--h-cur-d)"/></linearGradient></defs>`);
  b.push(`<rect x="-1200" y="0" width="4000" height="900" fill="url(#brk)"/>`);
  // house light wash (light mode)
  b.push(`<g style="opacity:var(--h-house);transition:opacity .6s"><ellipse cx="800" cy="0" rx="1300" ry="700" fill="url(#houseg)"/>${[260, 800, 1340].map(x => `<path d="M${x} 0v60" stroke="${OUT}" stroke-width="4"/><path d="M${x - 46} 100q46 -64 92 0z" fill="#2c4f4a" stroke="${OUT}" stroke-width="5"/><ellipse cx="${x}" cy="102" rx="22" ry="10" style="fill:var(--h-lamp)"/>`).join('')}</g>`);
  // poster
  b.push(`<g transform="translate(760 210) rotate(-3)"><rect x="-90" y="-120" width="180" height="250" rx="6" fill="#f3e6c8" stroke="${OUT}" stroke-width="5"/><rect x="-74" y="-104" width="148" height="80" fill="#d23c3c" stroke="${OUT}" stroke-width="3"/><text x="0" y="-52" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="40" fill="#fff6e6">OPEN</text><text x="0" y="22" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="52" fill="#1e1a24">MIC</text><text x="0" y="60" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="16" fill="#1e1a24">EVERY TUESDAY</text><text x="0" y="100" text-anchor="middle" font-family="Yellowtail" font-size="28" fill="#b5482f">bring a friend</text><circle cx="0" cy="-112" r="6" fill="#c23" stroke="${OUT}" stroke-width="2"/></g>`);
  // neon sign
  b.push(`<g transform="translate(1400 190) rotate(-4) scale(.85)"><rect x="-150" y="-100" width="300" height="180" rx="22" style="fill:var(--h-sign)" stroke="${OUT}" stroke-width="5"/><g style="opacity:var(--h-glow);transition:opacity .6s" filter="url(#neon)"><text x="0" y="40" text-anchor="middle" font-family="Yellowtail" font-size="140" fill="#ff5fa8">ha!</text></g><text x="0" y="40" text-anchor="middle" font-family="Yellowtail" font-size="140" style="fill:var(--h-sign-t);transition:fill .6s" stroke="${OUT}" stroke-width="1.5" id="sign-t">ha!</text>${[[-130, -110], [130, -110]].map(([x, y]) => `<path d="M${x} ${y}v-120" stroke="${OUT}" stroke-width="3"/>`).join('')}</g>`);
  // curtains + valance
  const cur = (x0, w, flip) => { let d = ''; const n = 7; for (let i = 0; i < n; i++) { const x = x0 + i * w / n; d += `<path d="M${x} 0h${w / n}v${EDGE}q-${w / n / 2} 24 -${w / n} 0z" fill="url(#curg)" stroke="${OUT}" stroke-width="3"/>`; } return d; };
  b.push(cur(-1200, 1340, 0), cur(1500, 1300, 1));
  b.push(`<path d="M-1200 0h4000v70" style="fill:var(--h-cur-d)"/>`);
  let val = 'M-1200 0H2800V54'; for (let x = 2800; x > -1200; x -= 100) val += `Q${x - 50} 104 ${x - 100} 54`; b.push(`<path d="${val}Z" style="fill:var(--h-cur)" stroke="${OUT}" stroke-width="4"/>`);
  b.push(`<path d="M-1200 22H2800" style="stroke:var(--mustard)" stroke-width="5" opacity=".8"/>`);
  // stage floor
  b.push(`<path d="M-1200 ${FLOOR}H2800V${EDGE}H-1200Z" ${V('h-stage')}/>`);
  let planks = ''; for (let i = -12; i <= 28; i++) { const x = i * 100; planks += `<path d="M${x + (x - 800) * .05} ${FLOOR}L${x + (x - 800) * .3} ${EDGE}" style="stroke:var(--h-edge)" stroke-width="2.5" opacity=".5"/>`; } b.push(planks);
  b.push(`<rect x="-1200" y="${EDGE}" width="4000" height="34" ${V('h-edge')}/>`);
  let bulbs = ''; for (let x = -1180; x < 2800; x += 70) bulbs += `<circle cx="${x}" cy="${EDGE + 17}" r="8" fill="#ffe08a" stroke="${OUT}" stroke-width="2.5" class="mq" style="animation-delay:${((x / 70) % 3) * .4}s"/>`; b.push(bulbs);
  b.push(`<rect x="-1200" y="${EDGE + 34}" width="4000" height="80" ${V('h-aud2')}/>`);
  // spotlight
  b.push(`<g style="opacity:var(--h-spot);transition:opacity .6s" pointer-events="none"><path id="cone" d="M${CX + 120} -20L${CX + 190} -20L${CX + 290} ${EDGE - 40}L${CX - 290} ${EDGE - 40}Z" fill="url(#cone)"/><ellipse id="spotpool" cx="${CX}" cy="${EDGE - 50}" rx="300" ry="54" fill="url(#spotg)"/></g>`);
  // stool with water
  const sx = CX - 300;
  b.push(`<g><path d="M${sx - 40} ${FLOOR + 10}L${sx - 56} ${EDGE - 30}M${sx + 40} ${FLOOR + 10}L${sx + 56} ${EDGE - 30}M${sx} ${FLOOR + 12}V${EDGE - 34}" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/><path d="M${sx - 40} ${FLOOR + 10}L${sx - 56} ${EDGE - 30}M${sx + 40} ${FLOOR + 10}L${sx + 56} ${EDGE - 30}M${sx} ${FLOOR + 12}V${EDGE - 34}" stroke="#6b4a3a" stroke-width="6" stroke-linecap="round"/><path d="M${sx - 48} ${FLOOR + 86}h96" stroke="${OUT}" stroke-width="8"/><ellipse cx="${sx}" cy="${FLOOR + 4}" rx="62" ry="16" fill="#8a5a42" stroke="${OUT}" stroke-width="5"/><path d="M${sx - 10} ${FLOOR - 66}h22l4 66h-30z" fill="#bfe6f2" fill-opacity=".8" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><rect x="${sx - 8}" y="${FLOOR - 80}" width="18" height="14" rx="3" fill="#2a7ab8" stroke="${OUT}" stroke-width="3"/></g>`);
  // mic stand (mic is in his hand)
  const mx = CX + 230;
  b.push(`<g><path d="M${mx} ${EDGE - 40}V${HY + 210}" stroke="${OUT}" stroke-width="12"/><path d="M${mx} ${EDGE - 40}V${HY + 210}" stroke="#55555f" stroke-width="6"/><path d="M${mx - 50} ${EDGE - 36}h100" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/><path d="M${mx} ${HY + 214}l-16 -24h32z" fill="#55555f" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/></g>`);
  // Rohan
  b.push(`<g id="rohan">${rohanSVG(CX, HY, { pose: 'idle', face: 'smile' })}</g>`);
  // fx + audience
  b.push(`<g id="hfx"></g>`);
  const heads = [[-260, 0, 'bun'], [-110, 14, 'curly'], [40, -6, 'short'], [190, 10, 'long'], [340, -2, 'cap'], [500, 12, 'short'], [660, 0, 'curly'], [830, 16, 'long'], [990, 4, 'bun'], [1150, 14, 'short'], [1310, 0, 'cap'], [1470, 10, 'curly'], [1630, 2, 'long'], [1790, 14, 'short']];
  const head = (x, dy, h, i) => { const y = 830 + dy; let hair = ''; if (h === 'bun') hair = `<circle cx="${x + 6}" cy="${y - 92}" r="22"/>`; if (h === 'curly') hair = [-40, -14, 14, 40].map(d => `<circle cx="${x + d}" cy="${y - 70 + Math.abs(d) / 3}" r="24"/>`).join(''); if (h === 'long') hair = `<path d="M${x - 52} ${y - 40}q0 -50 52 -52q52 2 52 52v70h-104z"/>`; if (h === 'cap') hair = `<path d="M${x - 50} ${y - 54}q50 -50 100 0zM${x + 30} ${y - 60}h52v12h-52z"/>`; return `<g class="aud" style="animation-delay:${(i % 4) * .07}s" ${V(i % 3 ? 'h-aud' : 'h-aud2')}><path d="M${x - 110} 920q4 -96 110 -100q106 4 110 100z"/><ellipse cx="${x}" cy="${y - 44}" rx="50" ry="56"/>${hair}</g>`; };
  b.push(`<g id="aud" style="filter:drop-shadow(0 -2px 0 #ffffff14)">${heads.map((h, i) => head(h[0], h[1], h[2], i)).join('')}</g>`);
  b.push(`<g id="hbub"></g>`);
  svg.innerHTML = b.join('');
  const st = document.createElement('style');
  st.textContent = `.mq{animation:mq 1.2s steps(2) infinite}@keyframes mq{50%{fill:#b3863a}}#rohan .r-body{transform-origin:${CX}px 900px;animation:br 4s ease-in-out infinite}@keyframes br{50%{transform:scale(1.008,1.012)}}.aud{transform-box:fill-box;transform-origin:50% 100%}.aud.lol{animation:lol .28s ease-in-out 6 alternate}.aud.heh{animation:lol .35s ease-in-out 2 alternate}@keyframes lol{to{transform:translateY(-16px) rotate(-3deg)}}.ha{animation:ha 1.8s ease-out forwards}@keyframes ha{0%{opacity:0;transform:translateY(0) scale(.6)}15%{opacity:1;transform:translateY(-10px) scale(1)}100%{opacity:0;transform:translateY(-150px) scale(1.1)}}#rohan.bob{animation:rb .5s ease 2}@keyframes rb{50%{transform:translateY(6px)}}`;
  document.head.appendChild(st);

  // Always show the whole scene height (valance to audience) and widen sideways to fill the box.
  // Desktop: Rohan sits right of centre so the copy has the left side. Narrow: he's centred.
  const fit = () => {
    const r = svg.getBoundingClientRect(), ar = Math.max(.5, (r.width || innerWidth) / (r.height || innerHeight));
    const narrow = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)').matches;
    let h = 900, w = h * ar;
    if (w > 3900) { w = 3900; h = w / ar; }
    let x = CX - w * (narrow ? .5 : ar > 1.9 ? .64 : .68);
    x = Math.max(-1200, Math.min(x, 2800 - w));
    svg.setAttribute('viewBox', `${x.toFixed(0)} ${(900 - h).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`); svg.setAttribute('preserveAspectRatio', 'xMidYMin slice');
  };
  fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(svg);

  // Warm-up mode: the punchline game swaps in for the hero copy
  const ctl = $('#hero-ctl'), heroEl = $('#hero');
  const warm = on => { heroEl.classList.toggle('playing', on); ctl.hidden = !on; if (on) ctl.querySelector('button')?.focus({ preventScroll: true }); else $('#warm').focus({ preventScroll: true }); };
  $('#warm').addEventListener('click', () => warm(true));
  $('#ctl-x').addEventListener('click', () => warm(false));

  const face = $('#r-face'), arm = $('#r-arm'), fx = $('#hfx'), bub = $('#hbub'), ro = $('#rohan');
  const setFace = f => face.innerHTML = rohanFace(f);
  const setArm = p => arm.innerHTML = rohanArm(CX, HY + 128, p);
  let busy = false;
  (function blink() { if (!busy) { setFace('blink'); setTimeout(() => !busy && setFace('smile'), 140); } setTimeout(blink, 2800 + Math.random() * 2600); })();

  let i = 0, score = [];
  const opts = $('#hero-opts'), lbl = $('#hero-setup-n');
  function render() {
    const [setup, os] = HERO_BITS[i];
    lbl.textContent = `Bit ${i + 1} of ${HERO_BITS.length} · pick the punchline:`;
    opts.innerHTML = `<div class="cue"><b>Rohan</b>${setup}</div>` + shuffle(os).map(o => `<button data-v="${o[1]}" data-why="${o[2].replace(/"/g, '&quot;')}">${o[0]}</button>`).join('');
    setFace('talk'); setTimeout(() => !busy && setFace('smile'), 900);
  }
  function bubble(x, y, t, size, col) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ha'); g.innerHTML = `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="4" paint-order="stroke">${t}</text>`; bub.appendChild(g); setTimeout(() => g.remove(), 1900); }
  function react(v) {
    busy = true; fx.innerHTML = '';
    const auds = $$('.aud', svg);
    if (v === 2) {
      setFace('grin'); setArm('gesture'); ro.classList.add('bob');
      auds.forEach(a => { a.classList.remove('lol', 'heh'); void a.getBBox(); a.classList.add('lol'); });
      ['HA!', 'HAHA', 'HA!', 'LOL', 'HA'].forEach((t, k) => setTimeout(() => bubble(80 + Math.random() * 1500, 760 - Math.random() * 60, t, 52 + Math.random() * 26, ['#ffd25a', '#ff6fae', '#5fe1e6'][k % 3]), k * 220));
    } else if (v === 1) {
      setFace('smile'); setArm('point');
      auds.forEach((a, k) => { a.classList.remove('lol', 'heh'); if (k % 3 === 0) { void a.getBBox(); a.classList.add('heh'); } });
      bubble(500, 760, 'heh', 44, '#ffd25a'); setTimeout(() => bubble(1300, 760, 'heh heh', 40, '#5fe1e6'), 300);
    } else {
      setFace('wince'); setArm('shrug');
      fx.innerHTML = `<g transform="translate(${CX - 470} ${EDGE - 26})"><path d="M-22 0q22 -22 48 -6q10 6 -4 12q-24 6 -44 -6z" fill="#4c7a3a" stroke="${OUT}" stroke-width="4"/><path d="M-8 -8l-18 -30M8 -8l10 -34M22 -2l26 10M-16 4l-22 14" stroke="${OUT}" stroke-width="3" fill="none"/><circle cx="20" cy="-6" r="3" fill="${OUT}"/></g>`;
      bubble(CX - 470, EDGE - 70, 'chirp', 34, '#c8f08f'); setTimeout(() => bubble(CX - 420, EDGE - 110, 'chirp', 30, '#c8f08f'), 600); setTimeout(() => bubble(240, 770, '*cough*', 34, '#fff6e6'), 1000);
    }
    setTimeout(() => { busy = false; ro.classList.remove('bob'); setArm('idle'); setFace('smile'); fx.innerHTML = ''; }, 2600);
  }
  opts.addEventListener('click', e => {
    const bt = e.target.closest('button'); if (!bt) return;
    if (bt.classList.contains('next')) { i = (i + 1) % HERO_BITS.length; if (i === 0) score = []; render(); return; }
    if (opts.querySelector('.picked')) return;
    const v = +bt.dataset.v; score[i] = v; react(v); opts.closest('.hero-ctl').classList.add('played');
    $$('button', opts).forEach(x => x.style.display = 'none');
    opts.querySelector('.cue').insertAdjacentHTML('beforeend', ` <span style="color:#b5482f;font-weight:800">${bt.textContent}</span>`);
    const verdict = ['Crickets.', 'A chuckle.', 'Big laugh!'][v];
    const done = i === HERO_BITS.length - 1;
    const tot = score.filter(x => x === 2).length;
    if (done) lbl.textContent = `Set over · ${tot} big laughs out of ${HERO_BITS.length}. ${tot >= 5 ? 'A tight five!' : tot >= 3 ? 'Not bad for a first open mic.' : 'Every comic bombs at first.'}`;
    opts.insertAdjacentHTML('beforeend', `<div class="cue"><b>${verdict}</b>${bt.dataset.why}</div><button class="next">${done ? 'Do the set again ↺' : 'Next bit →'}</button>`);
  });
  render();
})();

/* ── Chrome: masthead, mic progress, drawer, toasts ── */
(function chrome() {
  const mast = $('.mast'), hero = $('#hero'), mic = $('#micbtn'), drawer = $('#drawer'), list = $('#dr-list'), chLbl = $('#mast-ch'), pc = $('#mic-pc');
  document.body.classList.add('hero-on');
  $('#mic-svg').innerHTML = `<defs><clipPath id="mclip"><circle cx="32" cy="22" r="13"/></clipPath></defs><path d="M32 38v12M22 54h20" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/><path d="M28 34h8l-1 8h-6z" fill="#3b3b44" stroke="${OUT}" stroke-width="2.5"/><circle cx="32" cy="22" r="13" fill="#c9ccd6"/><rect id="mic-fill" x="16" y="36" width="32" height="0" fill="#ff6fae" clip-path="url(#mclip)"/><circle cx="32" cy="22" r="13" fill="none" stroke="${OUT}" stroke-width="3"/><path d="M22 18h20M21 24h22M32 9v26" stroke="${OUT}" stroke-width="1.3" opacity=".45" clip-path="url(#mclip)"/>`;
  const secs = $$('section[data-ch]'), parts = $$('.part');
  let html = ''; const items = [];
  $$('section[data-ch], .part').forEach(el => { if (el.classList.contains('part')) { html += `<li class="pt">${el.querySelector('.pn').textContent}: ${el.querySelector('.pt').textContent}</li>`; } else { html += `<li data-id="${el.id}"><a href="#${el.id}">${el.dataset.ch}</a></li>`; } });
  list.innerHTML = html;
  const seen = new Set(store.get('lrn-funny-seen', []));
  const toasted = new Set();
  function upd() {
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    const pastHero = y > hero.offsetHeight - 80;
    mast.classList.toggle('solid', y > 40); document.body.classList.toggle('hero-on', !pastHero);
    mic.classList.toggle('on', pastHero);
    const p = clamp(y / H, 0, 1); pc.textContent = Math.round(p * 100) + '%';
    const f = $('#mic-fill'); f.setAttribute('y', 36 - p * 27); f.setAttribute('height', p * 27);
    let cur = null; for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .4) cur = s;
    if (cur) { chLbl.textContent = cur.dataset.ch; if (!seen.has(cur.id)) { seen.add(cur.id); store.set('lrn-funny-seen', [...seen]); } }
    $$('li[data-id]', list).forEach(li => { li.classList.toggle('seen', seen.has(li.dataset.id) && (!cur || li.dataset.id !== cur.id)); li.classList.toggle('now', cur && li.dataset.id === cur.id); });
    for (const pt of parts) { const r = pt.getBoundingClientRect(); if (r.top < innerHeight * .6 && r.bottom > 0 && !toasted.has(pt.id)) { toasted.add(pt.id); toast(`${pt.querySelector('.pn').textContent}: ${pt.querySelector('.pt').textContent}`); } }
  }
  let t; addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(upd, 40); }, { passive: true }); addEventListener('resize', upd); upd();
  mic.addEventListener('click', () => { drawer.classList.remove('top'); drawer.hidden = !drawer.hidden; if (!drawer.hidden) document.dispatchEvent(new Event('mamaupd')); });
  $('#mast-toc').addEventListener('click', () => { drawer.classList.add('top'); drawer.hidden = !drawer.hidden; if (!drawer.hidden) document.dispatchEvent(new Event('mamaupd')); });
  $('#dr-x').addEventListener('click', () => drawer.hidden = true);
  list.addEventListener('click', e => { if (e.target.closest('a')) drawer.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') drawer.hidden = true; });
})();

/* ── Chintu Mama, the running gag ── */
const MAMA = [
  ['Good morning ji!! Drinking warm water at exactly 4:44 a.m. adds 7 years to life. NASA has confirmed. Forward to 10 people.', -3],
  ['Laughter is the best medicine. But if you are laughing for no reason, please see a doctor. Hahaha very nice. Pls fwd.', 2.5],
  ['VERY IMPORTANT!!! From tomorrow, every message will cost ₹5. Forward this to 15 people to keep your account free.', -2],
  ['Good morning. Monday is a gift. That is why it is called the PRESENT. Have a blessed day. 🌞', 3],
  ['Rohan beta, Neha says you are doing comedy now. Very proud. I have given your number to Sharma uncle. He also wants to do comedy.', -2.5],
  ['Good night. Sweet dreams. Please forward this article to 10 people or you will not laugh for 7 years. 😂😂', 2]
];
const mamaGot = new Set(store.get('lrn-funny-mama', []));
(function mama() {
  const ico = `<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill="#e9b07c" stroke="${OUT}" stroke-width="2"/><path d="M5 12q2 -10 10 -10q9 0 10 10q-4 -5 -10 -5q-6 0 -10 5z" fill="#ddd" stroke="${OUT}" stroke-width="1.5"/><circle cx="10.5" cy="15" r="3.6" fill="none" stroke="${OUT}" stroke-width="1.6"/><circle cx="19.5" cy="15" r="3.6" fill="none" stroke="${OUT}" stroke-width="1.6"/><path d="M9 21q6 3 12 0" stroke="${OUT}" stroke-width="1.8" fill="none"/><path d="M8 20q7 -3 14 0" stroke="#555" stroke-width="2.4" fill="none"/></svg>`;
  $$('.mama').forEach(el => {
    const n = +el.dataset.m, [t, r] = MAMA[n - 1];
    el.style.setProperty('--r', r + 'deg');
    el.setAttribute('aria-label', `Forward from Chintu Mama, number ${n}. Tap to mark as spotted.`);
    el.innerHTML = `<span class="mh">${ico}<span>Chintu Mama<small>Family group · ${['5:02 am', '6:14 am', '6:40 am', '7:01 am', '11:47 pm', '11:59 pm'][n - 1]}</small></span></span><span class="fw">↪ Forwarded many times</span><span class="mt">${t}</span>`;
    if (mamaGot.has(n)) el.classList.add('got');
    el.addEventListener('click', () => { if (!mamaGot.has(n)) { mamaGot.add(n); store.set('lrn-funny-mama', [...mamaGot]); el.classList.add('got'); toast(n >= 5 ? 'Callback! Chintu Mama returns.' : `Chintu Mama spotted (${mamaGot.size} of 6)`); document.dispatchEvent(new Event('mamaupd')); } });
  });
  const dm = $('#dr-mama');
  const upd = () => { if (dm) dm.textContent = `Chintu Mama forwards spotted: ${mamaGot.size} of 6`; };
  document.addEventListener('mamaupd', upd); upd();
})();

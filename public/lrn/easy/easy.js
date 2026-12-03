/* lrn · No.33 · Easy Does It — core: helpers, art kit, hero, lava lamp, chrome */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
function once(el, fn, th = .25) { if (!el) return; new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function vis(el, fn) { if (!el) return; new IntersectionObserver(es => fn(es[0].isIntersecting), { threshold: .05 }).observe(el); }
/* responsive canvas: logical width = clientWidth, height h (or hm under 620px) */
function mk(cv, h, hm) {
  const fit = () => { const W = cv.clientWidth || 600, H = (W < 620 && hm) ? hm : h, d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return { c, W, H }; };
  return fit;
}
function seg(box, cb) { box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v, b); }); return () => $('button.on', box)?.dataset.v; }
const P = (x, y) => `${(+x).toFixed(1)} ${(+y).toFixed(1)}`;
const OUT = '#26221d';
function limb(a, b, w1, w2, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<path d="M${P(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2)}L${P(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2)}L${P(b[0] - nx * w2 / 2, b[1] - ny * w2 / 2)}L${P(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2)}Z" fill="${fill}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(w1 / 2).toFixed(1)}" fill="${fill}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2).toFixed(1)}" fill="${fill}"/>`;
}
const limbO = (a, b, w1, w2, fill, o = 7) => limb(a, b, w1 + o, w2 + o, OUT) + limb(a, b, w1, w2, fill);
const shape = (d, fill, sw = 5, ex = '') => `<path d="${d}" fill="${fill}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }

/* ── Sid, front view, waist up (used by hero; reusable) ── */
const SKIN = '#b9784f', SKIN_RED = '#d8553f', HAIR = '#2a1b13';
function sidFace(st) {
  // st: calm | blink | old | exhale | smile
  const eyes = {
    calm: `<path d="M-38 -6q12 -9 24 0M14 -6q12 -9 24 0" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-36 -4q10 5 20 0M16 -4q10 5 20 0" stroke="${OUT}" stroke-width="2.5" fill="none" opacity=".5"/>`,
    smile: `<path d="M-38 -2q12 -12 24 0M14 -2q12 -12 24 0" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    blink: `<path d="M-38 -3h24M14 -3h24" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>`,
    exhale: `<path d="M-38 -3q12 6 24 0M14 -3q12 6 24 0" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    old: `<circle cx="-26" cy="-2" r="10" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="26" cy="-2" r="10" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="-24" cy="0" r="4.5" fill="${OUT}"/><circle cx="24" cy="0" r="4.5" fill="${OUT}"/>`
  }[st];
  const brows = st === 'old' ? `<path d="M-42 -26L-12 -16M42 -26L12 -16" stroke="${HAIR}" stroke-width="8" stroke-linecap="round"/>` : `<path d="M-42 -24q14 -8 28 -2M14 -26q14 -6 28 2" stroke="${HAIR}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const mouth = st === 'old' ? `<path d="M-22 40q22 -14 44 0q-4 18 -22 18q-18 0 -22 -18z" fill="#6b1f17" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M-16 42h32" stroke="#fff" stroke-width="5"/>`
    : st === 'exhale' ? `<ellipse cx="4" cy="44" rx="8" ry="6" fill="#6b1f17" stroke="${OUT}" stroke-width="4"/>`
    : st === 'smile' ? `<path d="M-24 34q24 22 48 0q-6 16 -24 16q-18 0 -24 -16z" fill="#fff" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="M-20 38q20 14 40 0" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `${brows}${eyes}<path d="M2 4q-8 16 -2 20q6 2 10 0" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>${mouth}`;
}
function sidSVG(cx, top, o = {}) {
  // head centre at (cx, top); wall top ~ top+340
  const hy = top, sh = hy + 140, wy = hy + 340, shirt = o.shirt || '#e9a93b', col = o.collar || '#d18f25';
  const s = [];
  // neck + torso
  s.push(`<g class="sid-body">`);
  s.push(shape(`M${P(cx - 30, hy + 60)}L${P(cx - 32, sh + 20)}L${P(cx + 32, sh + 20)}L${P(cx + 30, hy + 60)}Z`, SKIN, 5, 'class="skin"'));
  s.push(shape(`M${P(cx - 150, sh + 30)}Q${P(cx - 160, sh - 4)} ${P(cx - 110, sh - 10)}L${P(cx - 40, sh - 18)}L${P(cx, sh + 50)}L${P(cx + 40, sh - 18)}L${P(cx + 110, sh - 10)}Q${P(cx + 160, sh - 4)} ${P(cx + 150, sh + 30)}L${P(cx + 128, wy + 20)}L${P(cx - 128, wy + 20)}Z`, shirt, 6));
  s.push(shape(`M${P(cx - 40, sh - 18)}L${P(cx - 64, sh + 30)}L${P(cx - 12, sh + 38)}L${P(cx, sh + 50)}Z`, col, 4));
  s.push(shape(`M${P(cx + 40, sh - 18)}L${P(cx + 64, sh + 30)}L${P(cx + 12, sh + 38)}L${P(cx, sh + 50)}Z`, col, 4));
  s.push(`<path d="M${P(cx, sh + 50)}V${wy + 10}" stroke="${OUT}" stroke-width="3" opacity=".45"/><circle cx="${cx}" cy="${sh + 100}" r="5" fill="#fff6e0" stroke="${OUT}" stroke-width="2.5"/><circle cx="${cx}" cy="${sh + 160}" r="5" fill="#fff6e0" stroke="${OUT}" stroke-width="2.5"/>`);
  s.push(`<path d="M${P(cx - 70, sh + 80)}q-8 60 4 110M${P(cx + 74, sh + 84)}q8 50 -2 100" stroke="#00000022" stroke-width="10" fill="none" stroke-linecap="round"/>`);
  s.push(`<g id="sid-stain" opacity="0"><path d="M${P(cx + 20, sh + 70)}q30 -10 40 14q16 4 8 26q8 24 -18 26q-12 18 -30 4q-24 4 -22 -20q-14 -18 6 -30z" fill="#8a5a2b" opacity=".75"/><circle cx="${cx + 84}" cy="${sh + 130}" r="6" fill="#8a5a2b" opacity=".7"/></g>`);
  s.push(`</g>`);
  const ay = wy - 30;
  // arms: upper arms down to elbows on the wall, forearms along wall
  const eL = [cx - 190, ay - 6], eR = [cx + 190, ay - 6];
  s.push(limbO([cx - 128, sh + 26], eL, 74, 62, shirt));
  s.push(limbO([cx + 128, sh + 26], eR, 74, 62, shirt));
  s.push(`<path d="M${P(cx - 150, sh + 70)}q-16 50 -30 90M${P(cx + 150, sh + 70)}q16 50 30 90" stroke="#00000022" stroke-width="8" fill="none" stroke-linecap="round"/>`);
  // sleeves rolled
  s.push(limbO([eL[0] + 6, ay - 8], [cx - 120, ay - 4], 50, 46, SKIN).replace(/fill="#b9784f"/g, 'fill="#b9784f" class="skin"'));
  s.push(limbO([eR[0] - 6, ay - 8], [cx + 120, ay - 4], 50, 46, SKIN).replace(/fill="#b9784f"/g, 'fill="#b9784f" class="skin"'));
  s.push(shape(`M${P(eL[0] - 30, ay - 40)}l52 -4l6 56l-52 6z`, col, 4), shape(`M${P(eR[0] + 30, ay - 40)}l-52 -4l-6 56l52 6z`, col, 4));
  s.push(`<ellipse cx="${cx - 112}" cy="${ay - 4}" rx="30" ry="24" fill="${SKIN}" stroke="${OUT}" stroke-width="5" class="skin"/>`);
  // chai glass in right hand
  s.push(`<g id="sid-chai"><path d="M${P(cx + 96, ay - 70)}l40 0l-6 62l-28 0z" fill="#fff8e8" fill-opacity=".55" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M${P(cx + 99, ay - 50)}l34 0l-4 40l-26 0z" fill="#b5702f"/><path d="M${P(cx + 102, ay - 64)}l3 50" stroke="#fff" stroke-width="3" opacity=".7"/><path id="sid-steam" d="M${P(cx + 108, ay - 84)}q-8 -14 2 -26q10 -12 0 -26M${P(cx + 124, ay - 84)}q-8 -14 2 -26" stroke="#fff8e8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`);
  s.push(`<ellipse cx="${cx + 114}" cy="${ay - 6}" rx="32" ry="24" fill="${SKIN}" stroke="${OUT}" stroke-width="5" class="skin"/>`);
  // head
  s.push(`<g id="sid-head"><g id="sid-shake">`);
  s.push(`<circle cx="${cx - 76}" cy="${hy + 6}" r="16" fill="${SKIN}" stroke="${OUT}" stroke-width="5" class="skin"/><circle cx="${cx + 76}" cy="${hy + 6}" r="16" fill="${SKIN}" stroke="${OUT}" stroke-width="5" class="skin"/>`);
  s.push(`<ellipse cx="${cx}" cy="${hy}" rx="76" ry="86" fill="${SKIN}" stroke="${OUT}" stroke-width="6" class="skin"/>`);
  s.push(`<path d="M${P(cx - 60, hy + 30)}q4 58 60 62q56 -4 60 -62q-6 30 -24 36q-36 -14 -72 0q-18 -6 -24 -36z" fill="${HAIR}" opacity=".85"/>`);
  s.push(`<path d="M${P(cx - 80, hy - 4)}q-10 -72 52 -96q66 -18 98 20q22 26 12 74q-8 -40 -40 -52q-30 26 -86 22q-20 6 -36 32z" fill="${HAIR}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`);
  s.push(`<path d="M${P(cx - 40, hy - 76)}q40 -20 80 -4" stroke="#5a3e2c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`);
  // sunglasses pushed up
  s.push(`<g><path d="M${P(cx - 64, hy - 64)}q30 -12 60 -4q-4 22 -30 22q-26 0 -30 -18zM${P(cx + 4, hy - 68)}q30 -8 60 4q-4 18 -30 18q-26 0 -30 -22z" fill="#1d2735" stroke="${OUT}" stroke-width="4"/><path d="M${P(cx - 4, hy - 66)}h8" stroke="${OUT}" stroke-width="4"/><path d="M${P(cx - 52, hy - 62)}l14 -4M${P(cx + 16, hy - 64)}l14 0" stroke="#fff" stroke-width="3" opacity=".6"/></g>`);
  s.push(`<g id="sid-face" transform="translate(${cx} ${hy + 6})">${sidFace('calm')}</g>`);
  s.push(`<g id="sid-blush" opacity=".35"><ellipse cx="${cx - 46}" cy="${hy + 34}" rx="13" ry="7" fill="#e3867d"/><ellipse cx="${cx + 46}" cy="${hy + 34}" rx="13" ry="7" fill="#e3867d"/></g>`);
  s.push(`</g></g>`);
  return s.join('');
}

/* ── Hero ── */
(function hero() {
  const svg = $('#hero-svg'); if (!svg) return;
  const CX = 1120, TOP = 360, WY = TOP + 340;
  const b = [];
  b.push(`<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e98a55"/><stop offset=".45" stop-color="#f4b35f"/><stop offset=".75" stop-color="#fbd38a"/><stop offset="1" stop-color="#fde6b0"/></linearGradient><radialGradient id="hsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4cf"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a"/></radialGradient><radialGradient id="hglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c0" stop-opacity=".8"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></radialGradient><pattern id="brick" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 40h80M0 20h80M40 0v20M0 20v20M80 20v20" stroke="#a9502f" stroke-width="2.5" opacity=".45"/></pattern></defs>`);
  b.push(`<rect x="-1200" width="4000" height="900" fill="url(#hsky)"/>`);
  b.push(`<circle cx="640" cy="560" r="330" fill="url(#hglow)"/><circle cx="640" cy="580" r="120" fill="url(#hsun)"/>`);
  // clouds
  b.push(`<g fill="#fff3d6" opacity=".55"><path d="M180 250q20 -40 70 -30q30 -30 70 0q50 -6 50 30z"/><path d="M1240 180q16 -30 56 -24q26 -26 60 0q40 -4 40 24z"/><path d="M820 300q14 -24 44 -18q22 -20 48 0q32 -4 32 18z"/></g>`);
  // birds
  b.push(`<g stroke="#5b3a2e" stroke-width="4" fill="none" stroke-linecap="round" id="birds"><path d="M760 360q12 -10 24 0q12 -10 24 0"/><path d="M820 330q9 -8 18 0q9 -8 18 0"/><path d="M700 400q8 -7 16 0q8 -7 16 0"/></g>`);
  // far skyline (plum) and near skyline (rose-brown)
  const far = [[0, 560], [60, 560], [60, 500], [120, 500], [120, 470], [170, 470], [170, 530], [230, 530], [230, 440], [260, 420], [290, 440], [290, 520], [380, 520], [380, 480], [440, 480], [440, 540], [520, 540], [520, 600], [760, 600], [760, 520], [820, 520], [820, 450], [870, 450], [870, 500], [960, 500], [960, 420], [1010, 420], [1010, 470], [1100, 470], [1100, 520], [1180, 520], [1180, 400], [1240, 400], [1240, 460], [1330, 460], [1330, 510], [1420, 510], [1420, 440], [1480, 440], [1480, 530], [1600, 530], [1600, 720], [0, 720]];
  const farD = far.map(p => p.join(' ')).join('L'); b.push([-1600, 0, 1600].map(dx => `<path transform="translate(${dx} 0)" d="M${farD}Z" fill="#c9756b" opacity=".75"/>`).join(''));
  const near = [[0, 640], [90, 640], [90, 570], [110, 570], [110, 550], [150, 550], [150, 570], [200, 570], [200, 610], [300, 610], [300, 560], [330, 540], [360, 560], [360, 620], [470, 620], [470, 590], [560, 590], [560, 640], [700, 640], [700, 600], [800, 600], [800, 560], [820, 560], [820, 545], [860, 545], [860, 560], [900, 560], [900, 620], [1010, 620], [1010, 580], [1090, 580], [1090, 630], [1240, 630], [1240, 570], [1270, 570], [1270, 555], [1310, 555], [1310, 570], [1350, 570], [1350, 610], [1460, 610], [1460, 580], [1600, 580], [1600, 720], [0, 720]];
  const nearD = near.map(p => p.join(' ')).join('L'); b.push([-1600, 0, 1600].map(dx => `<path transform="translate(${dx} 0)" d="M${nearD}Z" fill="#8f4a4a"/>`).join(''));
  // windows twinkle
  let win = ''; for (let i = 0; i < 120; i++) { const x = (i * 97 + 31) % 4000 - 1200, y = 600 + (i * 53) % 90; win += `<rect x="${x}" y="${y}" width="9" height="12" rx="1.5" fill="#ffd37a" opacity="${(.35 + (i % 4) * .15).toFixed(2)}" class="${i % 5 ? '' : 'tw'}"/>`; }
  b.push(`<g>${win}</g>`);
  // palms
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#6e3a3f"><path d="M-6 0q10 -120 4 -230l8 0q10 110 -2 230z"/><path d="M0 -230q-60 -20 -110 20q50 -40 110 -10zM0 -230q60 -24 116 14q-56 -34 -110 -4zM0 -232q-30 -50 -90 -60q56 20 84 64zM0 -232q34 -50 96 -56q-58 18 -88 60zM0 -230q-10 -60 0 -100q4 50 6 100z"/></g>`;
  b.push(palm(-420, 620, .8), palm(160, 640, .9), palm(1500, 610, .75), palm(2150, 630, .85));
  // string lights
  let bulbs = ''; for (let i = -18; i <= 36; i++) { const t = i / 18, x = -20 + t * 1640, y = 70 + Math.abs(Math.sin(t * Math.PI)) * 90 + Math.sin(t * Math.PI * 4) * 14; bulbs += `<path d="M${x.toFixed(0)} ${(y - 4).toFixed(0)}v10" stroke="#3b2a22" stroke-width="3"/><circle cx="${x.toFixed(0)}" cy="${(y + 14).toFixed(0)}" r="9" fill="#fff1b8" stroke="#3b2a22" stroke-width="2.5" class="bulb" style="animation-delay:${(i * .37 % 2).toFixed(2)}s"/>`; }
  let wire = 'M-1660 70'; for (let i = -35; i <= 72; i++) { const t = i / 36, x = -20 + t * 1640, y = 70 + Math.abs(Math.sin(t * Math.PI)) * 90 + Math.sin(t * Math.PI * 4) * 14; wire += `L${x.toFixed(0)} ${(y - 4).toFixed(0)}`; }
  b.push(`<path d="${wire}" stroke="#3b2a22" stroke-width="3" fill="none"/>${bulbs}`);
  // thermometer (Sid's temperature)
  b.push(`<g id="thermo" transform="translate(1380 420)"><rect x="-22" y="-10" width="44" height="236" rx="22" fill="#fff8ea" stroke="${OUT}" stroke-width="5"/><rect id="th-fill" x="-11" y="150" width="22" height="60" rx="11" fill="#8fb39a"/><circle cx="0" cy="226" r="30" fill="#8fb39a" stroke="${OUT}" stroke-width="5" id="th-bulb"/><path d="M14 30h8M14 70h8M14 110h8M14 150h8" stroke="${OUT}" stroke-width="3"/><text x="0" y="-26" text-anchor="middle" font-family="DM Mono" font-size="20" font-weight="500" fill="#3a1f12">Sid °</text></g>`);
  // Sid
  b.push(`<g id="sid">${sidSVG(CX, TOP)}</g>`);
  // wall
  b.push(`<rect x="-1200" y="${WY}" width="4000" height="${900 - WY + 10}" fill="#c96a46"/><rect x="-1200" y="${WY}" width="4000" height="${900 - WY + 10}" fill="url(#brick)"/><rect x="-1200" y="${WY - 18}" width="4000" height="34" rx="6" fill="#e48d5f" stroke="${OUT}" stroke-width="5"/>`);
  // plant pot on wall
  b.push(`<g transform="translate(1500 ${WY - 18})"><path d="M-46 0l8 -70h76l8 70z" fill="#a8452a" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><rect x="-46" y="-80" width="92" height="16" rx="5" fill="#c4583a" stroke="${OUT}" stroke-width="5"/><g fill="#6f9a6b" stroke="${OUT}" stroke-width="4"><path d="M0 -84q-50 -40 -60 -110q40 30 60 110z"/><path d="M0 -84q40 -60 30 -140q-40 50 -30 140z"/><path d="M0 -84q50 -20 80 -80q-60 10 -80 80z"/></g></g>`);
  // overlay layers
  b.push(`<g id="hfx"></g><g id="hcard" opacity="0"></g><g id="hbub" opacity="0"></g>`);
  svg.innerHTML = b.join('');
  const st = document.createElement('style');
  st.textContent = `.bulb{animation:gl 2.6s ease-in-out infinite alternate}@keyframes gl{from{fill:#fff1b8}to{fill:#ffd36a}}.tw{animation:tw 3s steps(2) infinite}@keyframes tw{50%{opacity:.15}}#birds{animation:fly 30s linear infinite}@keyframes fly{from{transform:translate(-300px,0)}to{transform:translate(900px,-120px)}}.sid-shake{animation:shk .12s linear 6}@keyframes shk{25%{transform:translate(-5px,2px)}75%{transform:translate(5px,-2px)}}#sid .sid-body{transform-origin:${CX}px ${WY}px;animation:br 4.5s ease-in-out infinite}@keyframes br{50%{transform:scale(1.012,1.018)}}#sid #sid-steam{animation:stm 3s ease-in-out infinite}@keyframes stm{50%{transform:translateY(-8px);opacity:.3}}.skin{transition:fill .5s}#th-fill{transition:y .7s cubic-bezier(.3,1.3,.5,1),height .7s cubic-bezier(.3,1.3,.5,1),fill .5s}#th-bulb{transition:fill .5s}#hcard,#hbub{transition:opacity .3s}.puff{animation:puff 1.4s ease-out forwards}@keyframes puff{to{transform:translate(var(--x),-120px) scale(1.8);opacity:0}}.rdrop{animation:dr .7s linear infinite}@keyframes dr{to{transform:translateY(900px)}}`;
  document.head.appendChild(st);

  const fitHero = () => {
    if (innerWidth < 820) { svg.setAttribute('viewBox', '750 150 760 570'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return; }
    // always keep Sid whole: show at least y 120..900 (string lights to wall), widen sideways on wide screens
    const r = svg.getBoundingClientRect(), ar = (r.width || innerWidth) / (r.height || innerHeight);
    const h = Math.min(900, Math.max(780, 1600 / ar)), w = h * ar;
    let x = 800 - w / 2; if (w < 1600) x = Math.min(x, 1560 - w);
    svg.setAttribute('viewBox', `${x.toFixed(0)} ${(900 - h).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  };
  fitHero(); addEventListener('resize', fitHero);

  const face = $('#sid-face'), skins = () => $$('#sid .skin'), fx = $('#hfx'), card = $('#hcard'), bub = $('#hbub');
  let mode = 'easy', busy = false, temp = 15, blinkT;
  const setFace = s => face.innerHTML = sidFace(s);
  const setSkin = c => skins().forEach(e => e.style.fill = c);
  const setTemp = t => { temp = t; const h = 30 + t * 1.7, col = t > 70 ? '#d0472f' : t > 40 ? '#ef7d3c' : '#8fb39a'; const f = $('#th-fill'); f.setAttribute('y', 210 - h); f.setAttribute('height', h); f.style.fill = col; $('#th-bulb').style.fill = col; };
  setTemp(15);
  function blink() { if (!busy) { setFace('blink'); setTimeout(() => !busy && setFace('calm'), 140); } blinkT = setTimeout(blink, 2600 + Math.random() * 3000); }
  blinkT = setTimeout(blink, 2000);

  const EV = {
    boss: { card: ['Manager · now', 'Call me. Now.'], old: "Now?! It's 7 pm! Do they think I don't have a life?!", easy: 'Sure, give me five.', after: '(It was about a typo.)' },
    honk: { card: ['Downstairs', 'HONK HONK HOOOONK'], old: 'MOVE! Are you blind?! Unbelievable!', easy: "Mumbai's orchestra, tuning up.", after: '' },
    spill: { card: ['Gravity', 'Chai, meet shirt.'], old: 'Are you KIDDING me? My good shirt!', easy: "Well. It's a chai-coloured shirt now.", after: '' },
    talk: { card: ['Meher', 'We need to talk.'], old: "What did I do?! What's wrong? Just tell me!", easy: 'Sure. Now, or over dinner?', after: '(She wanted to plan a trip.)' },
    ex: { card: ['Instagram', 'Her ex liked her photo.'], old: 'Why is HE liking your photos?!', easy: "Good taste. It's a great photo.", after: '' },
    rain: { card: ['Weather', 'Rain. Plans cancelled.'], old: 'Great. Perfect. The whole evening is ruined.', easy: 'Rain plan: Maggi, chai, bad movie.', after: '' }
  };
  function showCard(t) {
    card.innerHTML = `<g transform="translate(1150 170)"><rect x="0" y="0" width="300" height="86" rx="18" fill="#fff8ea" stroke="${OUT}" stroke-width="5"/><rect x="16" y="18" width="30" height="30" rx="8" fill="#133c40"/><text x="58" y="36" font-family="DM Mono" font-size="17" fill="#6f665a">${t[0]}</text><text x="18" y="70" font-family="Albert Sans" font-weight="800" font-size="23" fill="${OUT}">${t[1]}</text></g>`;
    card.setAttribute('opacity', 1);
  }
  function wrap(t, n) { const w = t.split(' '), L = []; let cur = ''; w.forEach(x => { if ((cur + ' ' + x).trim().length > n) { L.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) L.push(cur.trim()); return L; }
  function say(t, angry) {
    const L = wrap(t, 22), h = 30 + L.length * 32, x = 800, y = 300 - h;
    bub.innerHTML = `<g><path d="M${x} ${y}h250a20 20 0 0 1 20 20v${h - 40}a20 20 0 0 1 -20 20h-20l30 36l-66 -36h-194a20 20 0 0 1 -20 -20v-${h - 40}a20 20 0 0 1 20 -20z" fill="${angry ? '#ffe1d8' : '#fff8ea'}" stroke="${angry ? '#d0472f' : OUT}" stroke-width="5" stroke-linejoin="round"/>${L.map((l, i) => `<text x="${x + 135}" y="${y + 42 + i * 32}" text-anchor="middle" font-family="${angry ? 'Albert Sans' : 'Shadows Into Light Two'}" font-weight="${angry ? 800 : 400}" font-size="${angry ? 24 : 29}" fill="${angry ? '#9b2a17' : '#26221d'}">${l}</text>`).join('')}</g>`;
    bub.setAttribute('opacity', 1);
  }
  function puffs(n, col, x, y) { for (let i = 0; i < n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x + (Math.random() - .5) * 60); c.setAttribute('cy', y); c.setAttribute('r', 14 + Math.random() * 12); c.setAttribute('fill', col); c.setAttribute('class', 'puff'); c.style.setProperty('--x', ((Math.random() - .5) * 120).toFixed(0) + 'px'); c.style.animationDelay = (i * .12) + 's'; c.style.transformBox = 'fill-box'; fx.appendChild(c); setTimeout(() => c.remove(), 2200); } }
  function prop(e) {
    if (e === 'honk') { fx.insertAdjacentHTML('beforeend', `<g class="tmp"><text x="560" y="560" font-family="Shrikhand" font-size="64" fill="#fff8ea" stroke="${OUT}" stroke-width="3" transform="rotate(-8 560 560)">HONK!</text><text x="620" y="660" font-family="Shrikhand" font-size="44" fill="#fff8ea" stroke="${OUT}" stroke-width="3" transform="rotate(6 620 660)">honk</text></g>`); }
    if (e === 'spill') { $('#sid-chai').setAttribute('transform', `rotate(-28 ${CX + 116} ${WY - 10})`); $('#sid-stain').setAttribute('opacity', 1); }
    if (e === 'rain') { let d = ''; for (let i = 0; i < 70; i++) { const x = (i * 131) % 1600, y = -100 - (i * 67) % 900; d += `<path d="M${x} ${y}l-8 30" stroke="#5c84a8" stroke-width="4" stroke-linecap="round" class="rdrop" style="animation-delay:${(i % 10) * .07}s"/>`; } fx.insertAdjacentHTML('beforeend', `<g class="tmp"><rect width="1600" height="900" fill="#4a5f78" opacity=".25"/>${d}</g>`); }
  }
  function clearProps() { $$('.tmp', fx).forEach(e => e.remove()); $('#sid-chai').removeAttribute('transform'); $('#sid-stain').setAttribute('opacity', 0); }
  function run(e) {
    if (busy) return; busy = true; clearProps(); const ev = EV[e];
    bub.setAttribute('opacity', 0); showCard(ev.card); prop(e);
    setFace(mode === 'old' ? 'old' : 'calm');
    setTimeout(() => {
      if (mode === 'old') {
        setTemp(96); setSkin(SKIN_RED); $('#sid-shake').classList.remove('sid-shake'); void $('#sid-shake').getBBox(); $('#sid-shake').classList.add('sid-shake');
        puffs(7, '#ffffffcc', CX, TOP - 100); say(ev.old, true);
        setTimeout(() => { setTemp(70); }, 2400);
        setTimeout(() => { setSkin(SKIN); setFace('calm'); setTemp(55); card.setAttribute('opacity', 0); bub.setAttribute('opacity', 0); busy = false; }, 4200);
      } else {
        setTemp(42); setFace('exhale'); puffs(3, '#fff8eaaa', CX + 4, TOP + 40);
        setTimeout(() => { setTemp(24); setFace('smile'); say(ev.easy, false); }, 900);
        if (ev.after) setTimeout(() => say(ev.after, false), 3000);
        setTimeout(() => { setTemp(15); setFace('calm'); card.setAttribute('opacity', 0); bub.setAttribute('opacity', 0); busy = false; }, ev.after ? 5200 : 4000);
      }
    }, 700);
  }
  $('#chaos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) run(b.dataset.e); });
  $('.mode').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; mode = b.dataset.m; $$('.mode button').forEach(x => x.classList.toggle('on', x === b)); setTemp(mode === 'old' ? 55 : 15); toast(mode === 'old' ? 'Old Sid: fun until something goes wrong.' : 'Easy Sid: feels it, lets it pass.'); });
})();

/* ── Chrome: masthead, lava lamp, drawer ── */
(function chrome() {
  const mast = $('.mast'), hero = $('#hero'), secs = $$('section.ch[data-ch]'), parts = $$('.part'), lamp = $('#lamp'), drawer = $('#drawer'), list = $('#dr-list');
  const seen = new Set(store.get('lrn-easy-seen', []));
  list.innerHTML = secs.map((s, i) => `<li data-i="${i}"><a href="#${s.id}"><i></i>${s.dataset.ch}</a></li>`).join('');
  // lamp svg
  const blobs = [[30, 92, 9, '6s', '0px', '-46px'], [24, 84, 6, '8s', '-6px', '-38px'], [36, 96, 7, '7s', '0px', '-54px'], [28, 70, 5, '9s', '4px', '-26px'], [34, 88, 5, '5.5s', '-2px', '-44px']];
  $('#lamp-svg').innerHTML = `<defs><clipPath id="lg"><path d="M18 20Q14 60 10 92Q30 100 50 92Q46 60 42 20Q30 14 18 20Z"/></clipPath><linearGradient id="lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c770"/><stop offset="1" stop-color="#ef7d3c"/></linearGradient><filter id="goo"><feGaussianBlur stdDeviation="2.4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7"/></filter></defs>
  <path d="M20 2h20l2 18H18z" fill="#3b4a4f" stroke="${OUT}" stroke-width="2.5"/>
  <path d="M18 20Q14 60 10 92Q30 100 50 92Q46 60 42 20Q30 14 18 20Z" fill="url(#lq)" stroke="${OUT}" stroke-width="2.5"/>
  <g clip-path="url(#lg)"><g filter="url(#goo)" fill="#c2415f"><rect id="wax" x="0" y="80" width="60" height="30"/>${blobs.map(([x, y, r, d, a, bb]) => `<circle class="blob" cx="${x}" cy="${y}" r="${r}" style="--d:${d};--a:${a};--b:${bb}"/>`).join('')}</g><path d="M20 26Q17 56 15 80" stroke="#fff" stroke-width="2.5" opacity=".5" fill="none"/></g>
  <path d="M10 92Q30 100 50 92L56 114Q30 122 4 114Z" fill="#3b4a4f" stroke="${OUT}" stroke-width="2.5"/>`;
  const wax = $('#wax');
  let lastPart = -1, ticking = false;
  function upd() {
    ticking = false; const y = scrollY, H = document.documentElement.scrollHeight - innerHeight, p = clamp(y / H, 0, 1);
    mast.classList.toggle('solid', y > hero.offsetHeight - 60); lamp.classList.toggle('show', y > hero.offsetHeight * .6);
    wax.setAttribute('y', 92 - p * 74);
    let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    if (y > hero.offsetHeight * .5) { $('#mast-ch').textContent = secs[cur].dataset.ch; seen.add(cur); }
    $$('li', list).forEach((li, i) => { li.classList.toggle('seen', seen.has(i)); li.classList.toggle('cur', i === cur); });
    let pi = -1; parts.forEach((pt, i) => { if (pt.getBoundingClientRect().top < innerHeight * .5) pi = i; });
    if (pi > lastPart) { if (lastPart >= -1 && pi >= 0) toast(`${$('.pn', parts[pi]).textContent}: ${$('.pt', parts[pi]).textContent}`); lastPart = pi; }
    store.set('lrn-easy-seen', [...seen]);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; setTimeout(upd, 50); } }, { passive: true });
  lastPart = (() => { let pi = -1; parts.forEach((pt, i) => { if (pt.getBoundingClientRect().top < innerHeight * .5) pi = i; }); return pi; })();
  upd();
  lamp.addEventListener('click', () => { drawer.hidden = !drawer.hidden; });
  $('#dr-x').addEventListener('click', () => drawer.hidden = true);
  list.addEventListener('click', e => { if (e.target.closest('a')) drawer.hidden = true; });
})();

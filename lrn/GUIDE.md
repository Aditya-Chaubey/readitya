# How to make an lrn article

The house style and process for **lrn** ("long readable notes", a play on *learn*): the long, interactive explainers at `/lrn` on this site. Every session that makes or rebuilds an lrn story follows this guide.

The bar is [The Pudding](https://pudding.cool): one subject, explained so well and so visually that a smart non-expert finishes it understanding the topic properly, and enjoyed the ride. Few pieces, each extremely well produced.

**Starter files:** `lrn/kit/skeleton.html` (page structure) and `lrn/kit/helpers.js` (the JS helpers every story uses). **Image tool:** `scripts/lrn-images.mjs`. **Listing:** `src/data/lrn.ts`. **Covers:** `public/lrn/_covers/`.

---

## 1. Hard rules

1. **Never commit, stage or push.** The owner manages git. Don't `git add` anything, even by accident (if you do, undo it with `git restore --staged`). When a request implies a rewrite, deleted old files stay recoverable from git; say which commit.
2. **Never commit or reference-bundle `public/lrn/off-duty/`** (it holds copyrighted images the owner chose to keep local).
3. **Casefiles are separate.** Never read `casefiles/_private/` or reuse case material (the owner plays those games). An lrn article *about* mysteries uses freshly invented examples.
4. **Facts are checked.** Search before stating anything specific (dates, numbers, quotes, laws, prices). What you can't verify is either cut or clearly hedged ("reportedly", "the figure is folklore more than audit").
5. **lrn is always lowercase**, and watch letter-spacing: tight tracking makes "lrn" read as "lm".
6. **Every story page is `noindex`** (`<meta name="robots" content="noindex">`).
7. **Thick headings.** The owner finds thin display type hard to read (Bodoni, DM Serif Display 400, Cormorant were all called out). Use sturdy faces: slab serifs, 700–900 weights, soft heavy serifs.

---

## 2. The process (keep a task list with these steps)

1. **Brainstorm** the questions real people ask about the topic, pick an angle, a framing device, and an outline (§3).
2. **Research** and verify every fact you'll use (§4).
3. **Find real pictures** (§6).
4. **Write the story** in `index.html` (§5).
5. **Design and build** the theme, hero, signature device and 12–20 interactives (§7, §8).
6. **Verify in the browser** on desktop and mobile, fix what you find, repeat (§10).
7. **List it**: cover SVG, `src/data/lrn.ts` entry, memory note (§9).

Give the user short progress updates while working ("Research is done; now picking photos"). Long silent stretches are not wanted.

---

## 3. Brainstorm: angle, device, outline

- **List the questions people actually ask** (what is it, why does it matter, how does it work, what goes wrong, what should I do, what's the history, who's good at it and why). The article answers them in a sensible order.
- **Check the registry (§12) for overlap.** If a topic touches an existing story (character, calm, gentleman…), choose a different angle and say so.
- **Pick a framing device.** The best pieces follow one fictional composite through the whole article, with real numbers: Karan's expiry-day trade (F&O), Meera the home baker (business), Asha vs Ravi (investing). Say plainly that they're fictional ("Meera is fictional, but her numbers aren't"). Other devices that worked: a mystery hidden in the article with evidence tags to collect (mystery-game), a corner "account balance" that changes per chapter (business), a year meter (electricity), a floating breathing orb (calm).
- **India first.** Readers are mostly in India: Indian names, ₹ with lakh/crore, Indian rules, Indian examples next to global ones (Lijjat, Nirma, Dhoni, SEBI, Tele-MANAS). Global history is welcome.
- **Outline:** a prologue, **4–5 Parts** (each with a full-bleed photo divider), **12–15 numbered chapters**, an epilogue. Typical arc: what it is / how it works → history and the big stories → what goes wrong and why → what actually works → how to start or a toolkit. Plan where each interactive goes before writing.

---

## 4. Research

- Use web search (standard mode first). Verify each specific claim; batch several searches per turn.
- Prefer primary or authoritative sources (regulators, studies, official reports, museums), then good journalism.
- **Date your numbers** ("in FY26", "as of June 2026") and note when sources disagree.
- **Flag famous myths and misattributions** inside the story; readers love them: the Einstein compound-interest quote, "Failure is not an option" (a screenwriter's line), the Frankl "space between stimulus and response" quote.
- Keep a sources list as you go; it becomes the Sources section.
- For anything involving money, health or law, add a short disclaimer and, for mental health, a helpline (India: Tele-MANAS 14416).

---

## 5. Writing style

**Length and shape.** About 7,000–11,000 words. Prologue → Parts → chapters → epilogue → sources. Each chapter is 400–900 words plus its figure.

**Voice.** Warm, clear, confident, second person where natural. Write for a curious, intelligent reader with no background. Short paragraphs (2–5 sentences), mostly short sentences, plain words. Explain every term the first time, usually in a `<dl class="terms">` card grid. Be opinionated where the evidence supports it ("Meera stays at home.").

**Every chapter opens with a story:** a real person, a date, a place, something happening ("In April 1841, a Philadelphia magazine published…", "On the afternoon of 15 January 2009…"). Then the idea. Then the figure. Then what it means for the reader.

**Recurring furniture** (all in the skeleton):
- `p.dropcap` for each chapter's first paragraph.
- `.split` / `.split.rev`: a portrait card (`.pcard`) beside text, for people.
- `dl.terms`: definition/option cards. `ol.order`: numbered steps. `ul.ticks`: short bullet lists. `.ideas`: brainstorm grids.
- `.callout`: one-line asides (the fictional-character note, a helpline).
- `.formula`: one big key idea or equation in a box.
- `.story-card`: a photo plus a self-contained historical episode.
- `blockquote.quote`: at most one short quote per chapter, under ~15 words for copyrighted text.

**Epilogue:** return to the opening character or image, then "the whole guide on one card": an `ol.plan` of 8–10 bold rules with one line each. Then a quiz (8 questions with explanations) or a final tool (printable card, planner, accusation…).

**Avoid:** listicle tone, filler intros, hype, unverified stats, em-dash-heavy prose (prefer commas, colons and full stops), walls of bullets, jargon left undefined, quoting long copyrighted passages.

---

## 6. Pictures

Real photographs and archival images make these pages. Aim for **15–25 images** per story: portraits of the people in the chapters, historic photos and documents, places, objects, and atmospheric photos for the Part dividers.

**Wikimedia Commons, with the repo script** (it works in `.lrn-work/<slug>/`, gitignored):

```powershell
node scripts/lrn-images.mjs search <slug> queries.json      # [["key","search words"], …]
node scripts/lrn-images.mjs sheet <slug>                    # numbered contact sheets
# look at .lrn-work/<slug>/sheet0.jpg … with the Read tool; write pick.json {"name": 12, …}
node scripts/lrn-images.mjs download <slug> --wide hudson,lake
node scripts/lrn-images.mjs credits <slug>                  # after the HTML is written
```

- **Look at every pick** on the contact sheet; index mix-ups happen. The sheet labels show the original width: anything under ~600 px is only good for a small portrait card; find a bigger file (search again with different words).
- `download` prints each file's size, licence and Commons description: use the description to write accurate captions (e.g. "the so-called Pseudo-Seneca", "a replica of the Apollo 13 'mailbox'").
- Crop scans with borders using sharp (`extract`).
- `credits` fixes every `<img>` width/height to the real file and fills `<p id="credits">` with linked Commons titles. It lists unused files: delete them.
- **Copyrighted web images** (brand photos, magazine shots) only when the owner has agreed for that story; credit each one by hand in the credits line. Unsplash/Pexels photos are fine with credit.
- Every image gets real **alt text** (what's in the picture) and a **caption that adds information**, not just a label. Zoomable images end the caption with `<span class="zoom-hint">Tap to enlarge</span>`.
- Code-drawn illustrations (SVG/canvas) are welcome for things photos can't show (mechanisms, diagrams, characters), but don't replace real photos of real people and places with drawings. The owner once rejected code-drawn clothing in favour of photos.

---

## 7. Design

**Every story has its own identity.** It's a standalone page, not the site theme. Derive the look from a metaphor in the subject:

| Story | Metaphor | Look |
|---|---|---|
| investing-101 | passbook | ruled ledger paper, red margin, night-terminal charts |
| fno | trading terminal | cream body, near-black figures, call-green / put-red |
| start-a-business | shopfront + chalkboard | kraft paper, chalkboard figures in wooden frames, neon OPEN sign |
| mystery-game | case file | manila paper, evidence-board figures with tape, red string |
| calm | still water at night | misty blues, soft rounded panels, moonlit lake hero |
| negotiate | diplomat's table | green felt, brass, ivory |

**Palette:** a paper/background colour, a dark colour for figures or night sections, and 3–5 accents. Check the registry (§12) and don't reuse a combination.

**Type:** 3–4 Google Fonts: a sturdy display face (700–900), a readable body serif at ~18.5–20 px, a UI sans for controls and captions, a mono for numbers. Optionally one handwriting face for annotations. Don't reuse another story's exact combination.

**Page structure** (classes from the skeleton, styled per story):
- `.mast`: fixed masthead with the lrn mark, the short title (fades in after the hero) and a **Contents** button opening `nav.toc` (built automatically from `section[data-ch]` and `.part`).
- `.progress`: a thin reading-progress bar at the very top.
- `.hero`: full-viewport opening with a **signature interactive canvas or SVG** behind the title (plasma orb, streaming candles, torch-lit corkboard, rippling lake, neon sign…). Respond to the pointer, animate gently when idle, and keep the title readable with a gradient.
- `.sheet` / `.sheet.alt`: alternating chapter backgrounds. `.sheet.night` for the epilogue.
- `.part`: full-bleed photo divider with "Part One" kicker and a huge title.
- `.fig`: the interactive figure panel, usually in the story's dark colour.
- `.sources`, `.foot`.

**One signature device** beyond the hero, persistent or recurring, tied to the topic: collectible cards, an evidence bag, a ledger, a breathing orb, a year meter, a tool pegboard. It makes the piece feel designed, not templated.

**Motion:** scroll reveals (`.rv` → `.in`), smooth tweens, nothing janky. Respect `prefers-reduced-motion`. Animations run only while visible.

**Mobile is first-class:** grids collapse with `minmax(0,1fr)`, canvases get a minimum height, labels shorten or wrap, the hero still fits, floating widgets don't cover the text (hide or only flash them under 760 px).

---

## 8. Interactives

**12–20 per story**, each making exactly **one** point the text needs. A figure has: `.fig-head` (number + title), `.fig-intro` (what to do, what to notice), the canvas/controls, and a `.read` line that updates with a one- or two-sentence plain-English reading with the key number in bold.

**Kinds that work** (mix them; don't make 15 sliders-and-a-line-chart):
- **Calculators and simulators** with sliders: compounding, break-even, cash flow, caffeine half-life, three-clue probability.
- **Explorable charts:** drag across the chart to set a value (payoff diagrams, pricing curves, Yerkes–Dodson).
- **Animated sequences** with play buttons: 90 seconds of the stress response, 30 days of option decay, a latency race.
- **Step-through timelines:** Flight 1549, Indian F&O history, Hudson moments with a lesson per step.
- **Sorters and quizzes:** good vs bad interview questions, dichotomy of control, red flag or fine.
- **Mini-games and dialogues:** an angry-neighbour conversation with a thermometer, a 1-minute noting game, a solvable mini-mystery.
- **Builders and generators:** a pitch slot machine, cipher workshop, lock designer, party planner, strategy shelf.
- **Personal tools** worth keeping: printable cards, run sheets, checklists (save state in `localStorage` with a key like `lrn-<slug>-<thing>`).
- **Guided practices:** breathing pacers, grounding, muscle relaxation.

**Engineering rules** (enforced by `lrn/kit/helpers.js`):
- Vanilla JS inside one IIFE; no libraries or build step. Big stories may split figures into a second file (`figs.js`).
- Canvas through `mk(id, {mh})`: responsive, retina-sharp, redraws on resize; draw in `o.W × o.H`, branch on `o.sm` for phones (fewer ticks, shorter labels, stacked legends).
- One shared animation loop: `loop(el, fn)` only runs while `el` is visible; `once()` auto-plays a demo once; `tween()` for one-offs.
- Labels sit on solid pills (`label()`), flip alignment near edges, and never collide. Edge tick labels use `xt()`.
- **Simulations must tell the story on first load.** Use `seeded()` randomness and tune parameters **in Node first** so the default run shows the lesson (e.g. the option-seller blow-up, the overfitting backtest, the panic-sell path). "Run again" can then show real variety. Check edge cases: a slider step that can't reach ₹999 (use `min="499" step="25"`), negative outputs, zero divisions.
- Models are labelled as illustrative where they are. Use real data where it exists, rounded and sourced.

---

## 9. Files, listing and cover

```
public/lrn/<slug>/
  index.html        # from lrn/kit/skeleton.html
  <short>.css       # e.g. calm.css, biz.css, case.css
  <short>.js        # from lrn/kit/helpers.js (+ optional <x>figs.js)
  img/              # .jpg, ~1100 px (1800 px for wide/part images), recompressed by the script
public/lrn/_covers/<slug>.svg   # 800×500 SVG cover in the story's palette
```

- **Number:** the next `No.` after the highest in the registry (also in the memory note). It appears in the hero kicker (`lrn · No. 36 · Topic`).
- **Listing:** add an entry at the **top** of `STORIES` in `src/data/lrn.ts`:
  `slug, title ('Main Title: Subtitle'), deck (one long sentence), topic, date ('YYYY-MM-DD', today), minutes, interactives, cover, bg (hero/dark colour), fg (light text colour), accent`.
  Reuse an existing topic when it fits: AI, Body & mind, Character, Cities, Games, Hobbies, Life Skills, Machine learning, Mathematics, Mind, Money, Computing, Objects & design, Physics, Politics & History, Style & manners.
- **Cover:** a hand-written SVG echoing the hero (moonlit lake, neon sign, corkboard…), no web fonts (fall back to system fonts) and no external images.
- **Byline:** "By Aditya Chaubey · Month YYYY · NN min · NN interactives".
- **Memory:** append a one-paragraph note about the story to the lrn memory file (`lrn-section.md`) and update the "latest No." line in `MEMORY.md`, if this environment has that memory.

---

## 10. Verify in the browser

Start a static server on `public/` (this repo's `.claude/launch.json` has one called **casefiles** on port 5520; without it run `npx --yes http-server@14.1.1 public -p 5520 -c-1` in the background) and open `http://localhost:5520/lrn/<slug>/`. `astro dev` also serves `/lrn/<slug>/index.html`.

Check, and fix, then check again:
1. **No console errors.** No horizontal scroll (`document.documentElement.scrollWidth === clientWidth`). No broken images (load them eagerly, then test `naturalWidth`).
2. **Every figure, one by one:** take a screenshot, click/drag through its controls, read its `.read` text for sense. Look for overlapping labels, clipped axis text, curves running off the chart, wrong colours, impossible numbers.
3. **Mobile at 375 × 812** (`resize_window` preset mobile, then reload): hero fit, masthead buttons, every canvas, legends, floating widgets. Reset to desktop afterwards.
4. **Facts against the text:** the numbers a figure shows must match the prose ("fourteen cakes", not "thirteen").

**Hidden-pane tricks:** when the browser pane is hidden, `requestAnimationFrame` never fires and CSS transitions stall. Before testing animations run `window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 16)`; inject `.rv{opacity:1!important;transform:none!important;transition:none!important}` to see revealed content; set `document.documentElement.style.scrollBehavior='auto'` and scroll with `scrollTo` (smooth scrolling makes `scrollIntoView` a no-op). If screenshots come back cropped, set `document.documentElement.style.zoom = .79` while inspecting (but don't test canvas clicks while zoomed). Pass `tabId` explicitly: file previews can steal the active tab.

**Bugs these checks have caught before:** a random path that contradicted the lesson; a seesaw tilting the wrong way; labels on top of each other; a toast peeking from the bottom; a checkbox read as the element instead of `.checked`; a summary claiming "each lost one leg" when two lost two; a sample graph that leaked a spoiler from the blueprint below it; a floating widget covering paragraphs on phones.

---

## 11. Report back

End with a clear, plain message: what was built and where (`/lrn/<slug>/`), the story's structure part by part, the list of interactives, anything distinctive (signature device), what you fixed during checking, which claims are hedged and why, the new files (`public/lrn/<slug>/`, the cover, the `lrn.ts` entry), and **"Nothing is committed."**

---

## 12. Registry of existing stories

Use this to choose a new number, avoid topic overlap, and pick a palette and type pairing nobody has used. Add your story's row when you finish.

| Date | Slug | Title | Topic | Hero bg / accent | Fonts |
|---|---|---|---|---|---|
| 2026-11-20 | `off-duty` | Off Duty: The Quiet Art of Looking Expensive in Casual Clothes | Style & manners | `#0f0f0e` / `#f0a77f` | Archivo, Newsreader |
| 2026-11-20 | `gentleman` | Well Suited: How to Dress Like a Modern Gentleman | Style & manners | `#5c1421` / `#e3c48d` | Fraunces, Manrope, Source Serif 4 |
| 2026-11-20 | `poker` | All In: A Friendly Guide to Poker | Games | `#0f4a35` / `#f0b93a` | Abril Fatface, Literata, Space Mono |
| 2026-11-20 | `watches` | The Machine on Your Wrist | Objects & design | `#0a0c0f` / `#c9a96e` | DM Serif Display, DM Mono, Newsreader |
| 2026-11-20 | `decision-trees` | The Tree That Asks Questions | Machine learning | `#12382a` / `#d4912a` | Fraunces, IBM Plex Mono, Source Serif 4 |
| 2026-11-20 | `ai-agents` | What Are AI Agents? | AI | `#11382e` / `#f3c969` | self-hosted |
| 2026-11-20 | `linear-algebra` | Linear Algebra | Mathematics | `#18194e` / `#fb7044` | self-hosted |
| 2026-11-21 | `healthy-masculinity` | A Good Man: What It Takes in the Modern World | Style & manners | `#252b22` / `#edbc98` | self-hosted (Newsreader, Archivo) |
| 2026-11-21 | `memory-palace` | The Memory Palace: How to Remember Almost Anything | Body & mind | `#14223b` / `#d6a84f` | Gloock, Crimson Pro, Manrope, IBM Plex Mono |
| 2026-11-21 | `sleep` | Lights Out: A Field Guide to Sleep | Body & mind | `#0a0d24` / `#ffd978` | Fraunces, Newsreader, Nunito, DM Mono |
| 2026-11-21 | `money` | Slow Rich: Money Basics for Your Twenties | Money | `#0b120f` / `#3ddc97` | Unbounded, Source Serif 4, Space Grotesk, JetBrains Mono |
| 2026-11-21 | `conversation` | Good Company: The Art of Conversation for Men | Style & manners | `#1a1116` / `#f0b764` | DM Serif Display, Figtree, Literata |
| 2026-11-22 | `chess` | The Long Game: Chess for Adults | Games | `#1a120c` / `#c9a25a` | Playfair Display, Newsreader, IBM Plex Mono |
| 2026-11-22 | `patrick-jane` | The Jane Method: How to Be Patrick Jane | Body & mind | `#141a26` / `#d9a441` | Fraunces, Source Serif 4, Caveat, Courier Prime |
| 2026-11-22 | `hobbies` | Off the Clock: Hobbies That Make a Man Interesting | Style & manners | `#1a1714` / `#ff6b35` | Bricolage Grotesque, Instrument Serif, Spectral, Space Mono |
| 2026-11-22 | `boyfriend` | Devoted: How a Gentleman Loves | Style & manners | `#1b1116` / `#e88a9b` | Cormorant Garamond, Lora, Outfit, DM Mono |
| 2026-11-23 | `agentic-ai` | The Agentic Playbook: How to Make Real Use of AI Agents | AI | `#f6f3ec` / `#ff5a36` | Manrope, Literata, JetBrains Mono |
| 2026-11-28 | `systems` | Who Rules, Who Owns: Democracy, Capitalism, Socialism, Communism and More, Explained | Politics & History | `#17140f` / `#f0c870` | Abril Fatface, IBM Plex Mono, IBM Plex Sans, Source Serif 4 |
| 2026-11-28 | `cities` | The Shape of a City: How Cities Are Actually Planned | Cities | `#141b24` / `#e4572e` | Big Shoulders Display, IBM Plex Mono, Inter Tight, Spectral |
| 2026-11-28 | `think` | Clear Head: How to Think Clearly (and Catch Your Brain Lying) | Mind | `#fff8ec` / `#ff4f3a` | Gochi Hand, Newsreader, Rubik, Space Mono |
| 2026-11-28 | `atoms` | Everything Jiggles: A Curious Person's Guide to Atoms | Physics | `#0a0c18` / `#4fd1ff` | Caveat, JetBrains Mono, Manrope, Source Serif 4, Syne |
| 2026-11-28 | `character` | The Mark: How to Become a Man of Character | Character | `#110e0b` / `#ecc06e` | Alegreya, Cinzel, Familjen Grotesk, IBM Plex Mono, Playfair Display |
| 2026-11-29 | `electricity` | The Spark: How Electricity Works, from Amber to the Grid | Physics | `#0b0f1a` / `#ffd84a` | Fraunces, Crimson Pro, Space Grotesk, JetBrains Mono |
| 2026-11-30 | `mystery-game` | Whodunnit at Home: How to Make a Mystery Game | Games | `#191613` / `#d9483b` | Alfa Slab One, Libre Baskerville, Reenie Beanie, Special Elite, Work Sans |
| 2026-11-30 | `start-a-business` | Open for Business: How to Start a Business From Scratch | Money | `#1d2b26` / `#f0b429` | Unbounded, Literata, Instrument Sans, DM Mono, Kalam |
| 2026-11-30 | `fno` | The Other Side of the Trade: F&O, Explained | Money | `#0e1014` / `#ff5a1f` | Archivo, IBM Plex Mono, Source Serif 4 |
| 2026-11-30 | `negotiate` | Across the Table: How to Negotiate Anything | Life Skills | `#14382c` / `#c9a24a` | Merriweather, EB Garamond, Outfit, DM Mono |
| 2026-11-30 | `investing-101` | The Patient Rupee: Investing 101 | Money | `#102433` / `#f4c26b` | DM Serif Display, Lora, Plus Jakarta Sans, Roboto Mono |
| 2026-12-01 | `calm` | Still Water: How to Be Calm in Any Situation | Body & mind | `#1d3340` / `#8fd3d1` | Fraunces (SOFT), Lora, Nunito Sans, DM Mono |
| 2026-12-02 | `bikes` | Bike Lore: A Grown Man's Introduction to the Bicycle | Hobbies | `#1c1e21` / `#ffd400` | Barlow Condensed, Barlow, Bitter, Martian Mono, Permanent Marker |
| 2026-12-02 | `organized` | Squared Away: How to Be an Organized Man | Life Skills | `#2c5e4c` / `#ffd23f` | Geist, Geist Mono, Nanum Pen Script, Newsreader |
| 2026-12-03 | `funny` | Tight Five: How to Be Funny, Witty and Fun to Be Around | Character | `#13101a` / `#ff6fae` | Bricolage Grotesque, Yellowtail, Literata, Space Mono |
| 2026-12-03 | `easy` | Easy Does It: How to Be a Calm, Fun Man | Character | `#133c40` / `#f4b942` | Shrikhand, Albert Sans, Source Serif 4, DM Mono, Shadows Into Light Two |
| 2026-12-03 | `moto` | Moto Lore: A Grown Man's Guide to Motorcycles | Hobbies | `#121315` / `#d4a24c` | Bowlby One, Chivo, Chivo Mono, Zilla Slab, Yellowtail |
| 2026-12-05 | `old-school` | Old School: How to Be a Classic Man in Modern Times | Character | `#14171a` / `#e3a23b` | Zilla Slab, Source Serif 4, IBM Plex Mono, Permanent Marker |
| 2026-12-05 | `out-there` | Out There: How to Be More Social When You're Not an Extrovert | Life Skills | `#221a3d` / `#ffb81c` | Overpass, Overpass Mono, Gelasio, Patrick Hand |
| 2026-12-05 | `home-movies` | Home Movies: How to Shoot Cinematic Retro Videos on an Old Camcorder | Hobbies | `#17121c` / `#ff4d3d` | Bungee, Covered By Your Grace, Karla, PT Serif, VT323 |
| 2026-12-12 | `systems-thinking` | Hidden Wiring: How to Think in Systems | Mind | `#15192b` / `#ff8a3d` | Epilogue, Vollkorn, Public Sans, Red Hat Mono, Architects Daughter |
| 2026-12-12 | `calendar` | Blocked Out: How to Plan a Calendar You'll Actually Keep | Life Skills | `#221915` / `#ff6b4a` | Gabarito, Petrona, Figtree, Azeret Mono, Caveat Brush |
| 2026-12-12 | `persuasion` | The Persuasion Machine: How Ads, Brands and Apps Get Inside Your Head | Mind | `#16131f` / `#ff2e88` | Anton, Brygada 1918, Sora, Fragment Mono, Shantell Sans |
| 2026-12-12 | `computer` | Made of Switches: How a Computer Works, from One Switch to a Machine You Could Build | Computing | `#12110d` / `#ffb000` | Schibsted Grotesk, Roboto Serif, Hanken Grotesk, Spline Sans Mono, Indie Flower |
| 2026-12-14 | `newsletter` | Dear Reader: How to Start a Newsletter People Read (and Pay For) | Money | `#151b33` / `#e8412c` | Roboto Slab, Libre Caslon Text, Mukta, Courier Prime, Kalam |
| 2026-12-14 | `korean` | From Hangeul to Hoesik: How to Learn Korean from Zero (for Free) | Languages | `#0e1f1d` / `#ff7a45` | Black Han Sans, Gowun Batang, IBM Plex Sans KR, Nanum Gothic Coding, Gaegu |
| 2026-12-14 | `mandarin` | Ni Hao, Mandarin: How to Learn Chinese from Zero (for Free) | Languages | `#1e0d0b` / `#f0b43c` | Dela Gothic One, Noto Serif SC, Noto Sans SC, Source Code Pro, Ma Shan Zheng |
| 2026-12-14 | `sing` | Find Your Voice: How to Sing Better (Yes, Even You) | Hobbies | `#240a1e` / `#3fe0b5` | Bagel Fat One, Andada Pro, DM Sans, Sono, Gloria Hallelujah |
| 2026-12-14 | `import` | Made in China, Sold in India: How to Build an Import Business | Money | `#121d26` / `#ff7a2f` | Saira Stencil One, Saira, Noticia Text, Spline Sans Mono, Coming Soon |
| 2026-12-17 | `agent-engineer` | The Agent Engineer: Building AI Agents from First Principles to the Enterprise | AI | `#07040f` / `#ff2bd6` (eight per-part themes) | Rubik Mono One, Ultra, Chakra Petch, Oxanium, Bitter, Kalam, Archivo Black, Inter Tight, Source Serif 4, JetBrains Mono |
| 2026-12-17 | `green-flag` | Green Forest: How to Be Like Sang Yan, Duan Jiaxu, Fu Shize and Gwan-sik | Character | `#0f2219` / `#9be15d` (five per-part themes) | Fraunces, Besley, Onest, Victor Mono, Nothing You Could Do, ZCOOL XiaoWei, Gowun Batang |

Kicker numbers run to **No. 48** (green-flag) at the time of writing; the next story is No. 49.

---

## 13. What the owner has liked and disliked

- **Liked:** real photos and real stories; Indian context; a fictional composite carrying real numbers; many genuinely different interactives; a clever signature device; honest, evidence-led takes, including "most people lose money at this"; printable takeaways; thorough brainstorm lists when asked to "brainstorm a lot".
- **Disliked:** thin headings; code-drawn art where photos belong; generic templates; janky or overlapping visuals; long silences without progress updates.
- **"Rewrite X with the current process"** means: keep the slug and URL, rebuild everything to this guide, update the `lrn.ts` entry (date, minutes, interactives, cover), and note that old files are recoverable from git.

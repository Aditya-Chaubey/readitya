# 05 — Game development

> **Status (2026-11-28):** built. Engine = `public/casefiles/js/engine.js` (views, state, crypto flow), `render.js` (evidence renderers), `crypto.js`. Case data shape: see a case source in `_private/<slug>/source/` (act bundles with people/places/evidence/interviews/actions/tests/records/timed/hints). Build: `node scripts/casefiles-build.mjs <slug>`; check: `node scripts/casefiles-check.mjs <slug>`. Bundles are `act2.json`/`act3.json`/`reveal.json` (AES-GCM, key wrapped per accepted answer).

## 1. Principles

- **Browser only, static hosting.** The site is Astro on GitHub Pages; the game is a standalone app in
  `public/casefiles/`, like the existing `public/cipher/` app. No server, no accounts.
- **Vanilla JS, no build step,** as ES modules. Light dependencies only where they clearly pay off
  (e.g. three.js for an optional 3D scene, loaded only by cases that use it).
- **One engine, many cases.** Cases are data and assets; the engine never contains case-specific logic.
  If a case needs a new mechanic, add it to the engine as a reusable module.
- **Desktop first, phone playable.** The board and documents need space; on phones, panels stack.
- **Works offline after first load** (service worker), saves progress locally.

## 2. File layout

```
public/casefiles/
├── index.html              case library (cards for each case, progress)
├── play.html               the game shell; loads a case by ?case=<slug>
├── css/                    engine styles (desk, documents, board)
├── js/
│   ├── main.js             boot, routing, load case
│   ├── state.js            save/load, progress, settings
│   ├── crypto.js           hashing and act decryption (§7)
│   ├── modules/            one file per player-facing module (§4)
│   └── lib/                small vendored libraries, if any
├── sw.js, manifest.webmanifest
└── cases/<slug>/
    ├── case.json           public metadata, Act 1 content, hashed answers, encrypted later acts
    ├── act2.enc, act3.enc  encrypted act bundles (JSON inside)
    └── assets/             images, audio, video, 3D, fonts specific to the case
```

Add a link from the main site to `/casefiles/` (as was done for `/cipher` and `/lrn`).

## 3. Case data format

Everything the player can see is data. Sketch (field names may evolve; keep this file in sync):

```jsonc
{
  "slug": "harbour-lights",
  "title": "...", "tagline": "...", "estimatedMinutes": 150,
  "briefing": { "html": "..." },
  "people":   [{ "id": "P01", "name": "...", "role": "...", "portrait": "assets/p01.webp",
                 "observations": ["..."], "interview": "I01" }],
  "places":   [{ "id": "L01", "name": "...", "address": "...", "scene": "S01" }],
  "directory":[{ "keys": ["14 quay street", "harbour cafe"], "opens": "L03", "costsTime": 1 }],
  "scenes":   [{ "id": "S01", "views": [{ "image": "...", "hotspots": [{ "shape": [...], "reveals": "E07" }] }] }],
  "evidence": [{ "id": "E07", "title": "...", "type": "document|phone|record|audio|video|photo|object|lab",
                 "render": "doc-receipt", "data": { }, "tags": [] }],
  "interviews":[{ "id": "I01", "default": "...",
                 "topics": [{ "keys": ["P03", "boat"], "say": "...", "unlocks": ["E12"] }],
                 "confront": [{ "evidence": "E07", "say": "...", "unlocks": ["topic:alibi-2"] }] }],
  "lab": { "tokens": 4, "tests": [{ "id": "T01", "on": "E05", "kind": "fingerprints", "result": "E31" }] },
  "checkpoints": [{ "id": "C1", "prompt": "...", "fields": [{ "kind": "time|person|evidence[]|text" }],
                    "answerHash": "...", "salt": "...", "unlocksAct": 2 }],
  "final": { "questions": [...], "groups": [...], "attempts": 3 },
  "hints": { "C1": ["nudge", "direction", "answer"] }   // in the encrypted bundle or hashed-gated
}
```

Notes:
- IDs are stable. Evidence IDs match the bible exactly.
- `evidence.tags` must **never** encode role (key/herring). Role lives only in the private bible.
- The order of evidence in data must not leak importance; the engine sorts by discovery time or title.
- Long documents may be separate HTML fragments in `assets/docs/`, loaded on demand.

## 4. Player-facing modules

| Module | What it does | Notes |
|---|---|---|
| **Desk / case hub** | Home screen: briefing, people, places, evidence count, acts | Feels like an investigator's desk |
| **Scene viewer** | Pre-rendered views with hotspots; zoom; optional UV-light mode (alternate render) | Hotspots never glow or highlight; cursor change only on hover, can be turned off in settings for extra difficulty |
| **3D scene (optional)** | three.js walk/orbit of a GLB scene with clickable objects | Lazy-loaded; scene viewer remains the fallback |
| **Directory** | Text box: type a name/address/phone number found in evidence to visit it | Fuzzy match on normalised keys; unknown input gets a neutral "no listing" |
| **Evidence archive** | Every found item; search; filter by type; open full view | No importance markers |
| **Document renderers** | Templates: letter, email, receipt, bank statement, report, form, newspaper, chat log | Built in HTML/CSS for crisp, exact clue details |
| **Phone** | Lock screen (passcode), messages, calls, photos (with EXIF panel), maps history, notes, apps | Must feel like a real phone UI without copying a specific brand's design |
| **Computer** | Inbox, browser history, files (incl. "recently deleted") | Same principle |
| **Media player** | Audio with waveform and optional spectrogram; video with frame-step, timestamp overlay, speed | For voicemails, calls, CCTV |
| **Interviews** | Pick a person; type or drag topics/evidence; transcript log | Portrait plus optional voice audio per line |
| **Lab** | Spend tokens on tests; results arrive as new evidence | |
| **Board** | Free canvas: drag evidence/people cards, string links, sticky notes | Saved per case |
| **Timeline** | Player-built timeline of events with time ranges; attach evidence | Purely the player's own tool, never auto-filled |
| **Checkpoint / Final report** | Forms with typed/selected fields and evidence citations | Batch verification (guide 04 §4) |
| **Reveal** | Timeline replay of the truth, found/missed evidence, epilogue, rating | Content is in the final encrypted bundle |
| **Settings** | Hints on/off, hotspot cursor on/off, text size, audio, reset case | |

## 5. Visual and interaction design

- **Aesthetic:** a modern investigator's desk: manila folders, evidence bags, printouts, a corkboard, a phone and laptop on the desk.
  Fonts already in the repo suit this (Special Elite, Courier Prime for documents; Permanent Marker for board notes).
- **Documents look like documents,** with realistic layouts, letterheads, stamps, folds and paper textures (CSS/SVG),
  but all text stays real, selectable HTML so it's crisp and accessible.
- **Restraint:** subtle grain and lighting, with snappy transitions (View Transitions API where supported). No cluttered skeuomorphism that slows reading.
- **Audio:** quiet ambient bed per location, paper/click sounds, off by default on first load until the player interacts.
- **Accessibility:** keyboard navigable, good contrast, adjustable text size, captions/transcripts for every audio and video clip
  (transcripts are evidence too, so keep them faithful).

## 6. Save system

- `localStorage` (or IndexedDB for board data) keyed by case slug and a save version.
- Save: discovered evidence, visited places, interview topics asked, lab tokens, board, timeline, checkpoint results,
  the act keys unlocked (§7), score events, settings.
- Autosave on every change; export/import save as a file (lets the owner move between devices).

## 7. Spoiler protection

The repo and the deployed files are public, so the game must not contain readable answers.

- **Answers are hashed.** For each checkpoint/final group: normalise the player's input (lowercase, trim, collapse spaces,
  strip punctuation, map aliases to canonical IDs, sort citation sets), join fields in a fixed order, then
  `SHA-256(salt + normalised)`. Compare with `answerHash`. Each accepted variant gets its own hash.
- **Later acts are encrypted.** Act 2 and Act 3 bundles (and the reveal) are AES-GCM encrypted. The key is derived with
  PBKDF2 (or similar, via Web Crypto) from the **correct normalised checkpoint answer**. On a correct answer the engine
  derives the key, decrypts the next bundle and stores the key in the save. Because multiple variants may be accepted,
  store the bundle key wrapped once per accepted variant.
- **Citation flexibility vs hashing:** if many citation combinations are valid, don't hash citations together with the answer.
  Instead verify the answer by hash (which unlocks the bundle), then check citations against the valid-route list *inside*
  the decrypted bundle.
- **Build script:** `scripts/casefiles-build.mjs` (to be written) reads the private source
  `_private/<slug>/source/` (full case data with plain answers), and emits the public `case.json` and `.enc` files.
  Private source never goes into `public/`.
- **Spoiler scan** before commit (guide 08 §6).

This stops casual peeking and searching the source. It doesn't stop a determined cracker, and that's fine.

## 8. Performance and size

- GitHub Pages limits: 100 MB per file, about 1 GB per site. Budget **≤ 60 MB per case**.
- Images: WebP or AVIF, max 2560 px on the long side for scenes, 1024 px for portraits; responsive `srcset` where useful.
- Audio: Opus/WebM or AAC/M4A, mono for voices, 64–96 kbps.
- Video: short clips (≤ 30 s), H.264 MP4 at 720p or lower (CCTV should look low-fi anyway), with a poster image.
- 3D: GLB with Draco or Meshopt compression and baked lighting; ≤ 10 MB per scene.
- Load act assets lazily; prefetch the next scene in the background.

## 9. Automated solvability check

`scripts/casefiles-check.mjs` (to be written) reads the private source and proof map and verifies:
- every evidence ID in the proof map exists and is reachable (scene, directory, interview, lab, act unlock) before the question that uses it,
- every required deduction has ≥2 independent routes, with exceptions listed explicitly,
- no checkpoint depends on content it unlocks,
- every herring has an explanation item that is reachable,
- every directory key and interview unlock points to something real; no orphan evidence,
- all asset paths exist; all accepted-answer hashes verify against the plain answers.

Run it after every content change. It must pass before playtesting.

## 10. Development order

1. Engine shell, state, evidence archive, document renderers, directory, and interviews, tested with a tiny 15-minute **tutorial case**.
2. Checkpoints, hashing, encryption, build script, check script.
3. Phone and computer modules, media player, lab.
4. Scene viewer, board, timeline, reveal.
5. Optional 3D scene module.
6. Then the first full case's content.

The tutorial case teaches the interface by using it (no tooltips explaining strategy) and shares no content with real cases.

## 11. Testing the engine

- Use the built-in browser preview to click through flows; check the console for errors.
- Test on a phone-size viewport.
- Test save/load, export/import, and a full playthrough of the tutorial after every engine change.
- Test hash normalisation with tricky inputs (capitals, extra spaces, aliases, 24h vs 12h times).

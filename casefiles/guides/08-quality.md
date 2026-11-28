# 08 — Quality, playtesting and release

"The best possible game" comes from relentless checking. This guide is the final gate.

## 1. The quality pillars

1. **Fair:** solvable from evidence alone; every deduction provable (guide 02 §6).
2. **Hard but not frustrating:** stuck moments come from insight, never missing information (guide 04).
3. **Alive:** characters with voices and secrets, evidence you handle, clicks that recontextualise (guide 03).
4. **Real:** researched details, believable documents, consistent art (guides 01, 06).
5. **Polished:** no bugs, no typos, fast, works on phone, never loses progress (guide 05).

## 2. Consistency pass (Showrunner)

Read every player-facing item in timeline order, checking against the bible:
- [ ] Every time, date, name, address, phone number, amount and spelling matches across all items.
- [ ] Day-of-week matches date; sunrise/sunset and weather match the date and place.
- [ ] Devices and logs agree with each other, or disagree only where the bible says so (clock drift, a lie).
- [ ] Characters' statements match their bible version, lies included, and their tells are consistent.
- [ ] No item accidentally contradicts the truth (an unintended clue).
- [ ] Texture items don't accidentally imply something.

## 3. Automated checks

- [ ] `casefiles-check` passes (guide 05 §9).
- [ ] Every answer variant in the bible verifies against its hash; tricky inputs normalise correctly.
- [ ] Each act decrypts with the correct answer and fails with near-misses.
- [ ] All asset paths load; no 404s in the network log.

## 4. Blind agent playtest

Per guide 04 §7. Record in `playtest-report.md`:
- deductions reached, routes used, where stuck, time/steps taken, any unintended shortcut, any moment it "guessed".
- **Pass criteria:** solves the case (perhaps with struggle), uses only proof-map routes, reports no genuine contradictions.

## 5. Human playtest (owner)

Only after §2–§4 pass. The owner plays unspoiled. Afterwards, collect (spoiler-free questions first):
time per act, hints used, the hardest moment, anything that felt unfair, the best moment, bugs.
Then make changes, re-run §3, and re-run the blind test if the logic changed.

## 6. Spoiler scan (before every commit)

- [ ] `git status` shows nothing from `casefiles/_private/`.
- [ ] `public/casefiles/cases/<slug>/` contains no plain-text answers: search it for culprit names next to words like
  "killer", "culprit", "solution", "answer", "guilty", for exact final-answer strings, and for hint text outside encrypted bundles.
- [ ] Filenames, evidence IDs, tags, CSS classes and HTML comments carry no role or meaning ("key", "herring", "alibi-breaker").
- [ ] Image files carry no generation-prompt metadata.
- [ ] Commit message is spoiler-free.

## 7. Technical QA

- [ ] Full playthrough in desktop browser, no console errors.
- [ ] Phone-size viewport: everything reachable and readable.
- [ ] Save, reload, export, import, and reset all work; progress survives a refresh mid-act.
- [ ] Case under the size budget (≤ 60 MB); first screen interactive quickly on a normal connection.
- [ ] Keyboard navigation, text size setting, captions and transcripts.
- [ ] Offline after first load (service worker) for the case being played.
- [ ] `npm run build` succeeds for the main site; the `/casefiles/` link works on the deployed site.

## 8. Release

1. Final spoiler scan.
2. Add the case card to `public/casefiles/index.html` (spoiler-free tagline, estimated time, difficulty).
3. Commit (spoiler-free message) and push. Deployment runs via GitHub Actions to GitHub Pages.
4. Check the live site.
5. Write a final handoff note and mark the case as released in `_private/<slug>/bible.md`.

## 9. After release

- Collect feedback; log changes in the bible change log.
- If logic changes, re-run the automated checks and blind playtest.
- Never change the solution of a released case without bumping the save version (old saves would hold stale act keys).

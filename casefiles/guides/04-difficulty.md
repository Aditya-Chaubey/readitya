# 04 — Difficulty: hard, fair, never frustrating

The goal: a sharp first-time player finishes in **2–3 hours**, feels stretched, and believes every step was fair.
Difficulty should come from **thinking**, not from hunting pixels, guessing what the author wants, or tedium.

## 1. Good difficulty versus bad difficulty

| Good (keep) | Bad (remove) |
|---|---|
| Connecting facts across 2–3 sources | Facts that need 4+ hops of inference |
| Noticing a detail hiding in plain sight | Details too small to see, or hidden behind a random click |
| Distinguishing a meaningful lie from an innocent one | Two equally valid explanations |
| Choosing which lead to follow with limited lab requests | Dead ends with no information at all |
| Committing to a theory and testing it | Brute-forceable answers |
| Spotting a contradiction between documents | Contradictions caused by author errors |

**Rule of thumb:** if a playtester gets stuck, ask "did they lack information, or lack the insight?" Lacking insight is fine.
Lacking information means the case is broken.

## 2. The difficulty budget for 2–3 hours

| Element | Target |
|---|---|
| Suspects | 5–7 |
| Evidence items | 45–70 (≈35% texture/noise) |
| Locations / scenes | 3–5 |
| Interviewable characters | 6–10, each with 8–20 topics |
| Required deductions | 10–14 |
| Single-route deductions | ≤ 2 |
| Max inference depth | 3 (most at 1–2) |
| Meaningful red herrings | 3–5 |
| Checkpoints | 2, plus the final report |
| Lab requests | 3–5 tokens for ~8–10 possible tests |
| Reading load | ≤ 25,000 words of player-facing text in total |

If the reading load is over budget, cut texture first, never key or support evidence.

## 3. Levers for tuning

To make it **harder:**
- move a key fact from a prominent document into a less obvious one (still findable),
- remove a second route (but keep ≥2 for most deductions),
- add a plausible herring,
- make the interview topic needed to unlock evidence something the player must notice rather than something handed over.

To make it **easier:**
- add a support route,
- make an observable detail more visible (bigger, earlier, mentioned in passing by a character),
- let a character voice a relevant question without answering it ("I always wondered why he kept that receipt"),
- reorder so the player meets the explaining evidence soon after the puzzling one.

Never make it easier by highlighting evidence or by telling the player what to look at in the UI.

## 4. Anti-brute-force design

- **No choice lists for answers.** Checkpoints and final report use typed entities or picks from the full
  discovered list (all people, all evidence, all places), never a short menu that gives away candidates.
- **Batch verification** (as in *Return of the Obra Dinn*): confirm correctness only for whole groups
  (e.g. "who + how + when all correct"), never field by field.
- **Limited attempts:** checkpoints allow wrong answers but each one costs score; the final report allows 3 submissions.
- **Accepted answers are normalised** (case, spacing, punctuation, common aliases and spellings) so a correct
  player isn't failed on typing. List every accepted alias in the bible.
- **Required citations:** for key claims, the player must also attach the evidence that proves it.
  Accept any evidence that is on a valid route in the proof map.

## 5. Hints (optional, off by default)

The player can turn hints on in settings. They cost score and come in three tiers per *open question* (not per clue):

1. **Nudge:** points to the area ("Who had access to the building after 9?").
2. **Direction:** points to the type of evidence ("Access is logged somewhere").
3. **Answer:** names the evidence and the deduction.

Write hints for every required deduction in the bible. Hints never appear unless requested.

## 6. Scoring and rating

- **Accuracy (main):** correct deductions at checkpoints and in the final report, including citations.
- **Efficiency:** how many directory visits and lab requests were used against the ideal route, Consulting Detective style.
- **Penalties:** wrong checkpoint submissions, hints used.
- **Rank:** e.g. *Constable → Sergeant → Inspector → Chief Inspector → Consulting Detective*.
  Calibrate so a strong first-time player lands at Inspector or above, and the top rank needs a near-ideal route.

Show the breakdown on the results screen. Scores are only for fun; no leaderboards are needed.

## 7. Calibrating with playtests

### Blind agent playtest (every case, before the human sees it)
- Use a fresh agent, ideally a **different model** from the author, given access **only** to `public/casefiles/cases/<slug>/`
  (or the running game) and the player instructions. No `_private/`.
- Ask it to solve the case step by step, logging each deduction with the evidence it used, and where it got stuck.
- **Targets:** it should solve most required deductions with effort, get stuck in at least two places but recover on its own,
  and it must not reach the answer through a route the proof map doesn't contain (that suggests an unintended shortcut).
- Fix any deduction it reaches *too* easily (a single obvious document gives it away) or not at all (check fairness first).
- Run it twice with different models if you can. Record everything in `playtest-report.md`.

### Automated checks (guide 05 §9)
- Reachability and two-route checks must pass after every content change.

### Human playtest (the owner)
- Only after the blind playtest passes. Collect: time per act, where they got stuck, hints used, what felt unfair, favourite moment.
- Interpret with the targets: ~40–60 min per act, at least one "stuck" moment per act that resolved within ~15 minutes.

## 8. Frustration safety valves

Even with hints off:
- The board and timeline tools reduce memory load; players shouldn't need paper (but can use it).
- A searchable evidence archive and a full interview transcript log.
- Re-readable everything: no evidence disappears once found.
- Clear feedback on *what kind* of thing a checkpoint wants (e.g. "a time and two pieces of evidence"), never what the answer is.
- Autosave constantly; progress should never be lost.

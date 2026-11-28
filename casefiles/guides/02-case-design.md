# 02 — Drafting the case

The method in one line: **write the truth first, let the evidence fall out of it, then prove the case is solvable.**
Never start from "what would be a cool clue". Clues invented first feel planted; traces of a real timeline feel discovered.

All of this goes in `_private/<slug>/bible.md` (template: `templates/case-bible.md`).

## 1. The premise (pitch level, spoiler-free)

One paragraph the owner can read: who died (or what happened), where, when, and why it's puzzling.
The puzzle should be visible from the first minute: "locked room", "four people had the key",
"died at a party no one admits leaving", "the victim's phone sent messages after death".

Good premises have **a contradiction at the centre**: something that seems impossible or obviously true but isn't.

## 2. The truth

Write what really happened, in prose, as if the case were already solved. Then structure it.

### 2.1 The crime
- Culprit(s), method, motive, opportunity, and the **cover-up**: what they did afterwards to mislead.
- The cover-up is where most clues come from. A crime with no cover-up is a short case.
- The culprit must be **on stage early** (met, interviewed or named in Act 1), likeable or at least not obviously sinister.

### 2.2 Master timeline
A minute-by-minute (around the crime) or hour-by-hour (around it) table covering **every character**,
including where they were, what they did, who saw them, what they touched, and what devices logged.

```
| Time  | Victim | Suspect A | Suspect B | ... | Devices / systems |
```

Rules:
- No gaps for any character in the critical window. "At home, alone" is allowed but must be a choice.
- Every action leaves (or deliberately avoids leaving) traces. List them.
- Double-check physical feasibility: travel times, door access, how long the method takes.

### 2.3 Everyone's secrets
Every suspect gets **at least one secret unrelated to the murder** that makes them lie or behave suspiciously:
an affair, debt, a minor crime, a job interview elsewhere, protecting someone, embarrassment.
This is what makes suspects interesting and creates fair red herrings. Each secret must be **discoverable and explainable**,
so the player can clear that suspect by uncovering the innocent truth.

## 3. Characters

For each named character (guide 03 §3 covers making them vivid):

- Name, age, role, relationship to victim (aim for distinct names: different first letters, different syllable counts).
- What they want, what they fear, what they're hiding, and how they speak (vocabulary, rhythm, a verbal habit).
- Their version of events (what they *say* happened), and exactly where it departs from the truth and why.
- Observable details (Sherlock-style): things a careful look at their portrait, belongings or messages reveals.
- What breaks their story: which evidence, presented to them, makes them change their account.

Cast size for a 2–3 hour case: **5–7 suspects** plus 3–6 supporting characters (witnesses, officers, experts).

## 4. Evidence

Generate evidence by walking the master timeline and asking at each step, "what trace did this leave?"
Then add the **noise**: ordinary life produces lots of documents that mean nothing.

For each item in the bible's evidence table:

| Field | Notes |
|---|---|
| ID | `E##`, stable forever (renaming breaks the proof map) |
| Title | What the player sees ("Receipt — Harbour Café") |
| Type | scene object, document, phone item, record, audio, video, photo, statement, lab result |
| Where/how found | Scene hotspot, directory visit, interview topic, lab request, act unlock |
| Content | Full text or exact visual description |
| Role | **key** (needed for a required deduction), **support** (second route), **herring** (points wrong, but has an innocent explanation), **texture** (realism only) |
| Truth link | Which timeline row produced it |
| Clue-critical details | Exact details a deduction depends on: these must be built in code or placed precisely (guide 06 §2) |

Target mix for a 2–3 hour case: **45–70 evidence items**, roughly 30% key, 20% support, 15% herring, 35% texture.

## 5. Deductions

List every **required deduction**: a statement the player must establish to solve the case.
Write each as a clear claim: "D04: The victim was dead before 22:10."

For each deduction record:
- the evidence that supports it (the routes; see §6),
- the reasoning chain in plain words (premises → conclusion),
- inference depth: how many steps from raw evidence (keep most at 1–2, never more than 3),
- which checkpoint or final-report question tests it.

A 2–3 hour case typically has **10–14 required deductions** and a few optional ones (bonus points, flavour).

## 6. The proof map (solvability)

Use `templates/proof-map.md`. It's a graph: evidence → deductions → conclusions.

Rules:
1. **Two routes:** every required deduction can be reached by at least two independent evidence routes,
   except at most two deductions that are deliberately single-route "aha" moments (and those must be clearly visible evidence).
2. **No outside knowledge** beyond what an educated adult knows, unless the case provides it in-world
   (a reference leaflet, an expert interview).
3. **No mind-reading:** the player never has to guess the author's intent. If two explanations fit the evidence equally,
   the case is broken. Add evidence or remove ambiguity.
4. **Reachability:** every key evidence item can be found before the question that needs it.
   Things unlocked by a checkpoint can't be needed for that same checkpoint.
5. **Herrings resolve:** every red herring has its innocent explanation available somewhere in the case.
6. **Culprit uniqueness:** for each non-culprit suspect, list the evidence that rules them out.

The Engineer encodes the proof map in a machine-checkable form (guide 05 §9) so it can be re-verified after every change.

## 7. Acts and checkpoints

Split the case into **3 acts**, separated by **2 checkpoints**, plus the **final report**:

| Part | Player time | Purpose |
|---|---|---|
| Act 1 | 40–60 min | Scene, first interviews, establish the puzzle and the cast |
| Checkpoint 1 | — | File a deduction (e.g. establish time of death or that it was murder) to unlock Act 2 |
| Act 2 | 50–70 min | New locations, records, the mid-case development that reframes things |
| Checkpoint 2 | — | File a deduction that narrows the field (e.g. warrant for a specific search) |
| Act 3 | 30–50 min | Final evidence, confrontations, everything falls into place |
| Final report | 10–20 min | Who, how, when, why, plus cited evidence |

Each checkpoint asks **one or two questions answered by typed or selected entities, plus cited evidence**.
Design checkpoint questions so they can't be guessed: no yes/no, no 1-in-3 choices.

## 8. Interviews

Interviews are topic-based. The player types or selects topics (names, places, objects, evidence) they have discovered.
For each character write:
- a **default response** for unknown topics, in character ("Never heard of it."),
- responses to every relevant topic, written as their *version*, lies included,
- **confrontations:** when the player presents a specific evidence item, the line that changes, and what new topic or evidence it unlocks,
- **tells** for Mentalist-style reads: small textual or vocal cues when lying (over-precision, deflection, a habitual phrase).
  Tells must be consistent per character so attentive players can learn them.

## 9. Review before moving on

Before stage 4 (guide 00), reread the bible as a hostile critic:
- Could the culprit simply have not done the thing that gives them away? If so, give them a reason.
- Does any innocent suspect's behaviour make sense *only* if they're guilty? Fix it.
- Is there a simpler explanation of the evidence than the true solution? If yes, the player will find it and be "wrong" unfairly.
- Is the motive strong enough that a reasonable person would believe it?

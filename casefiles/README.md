# Casefiles — authoring workspace

This folder holds everything needed to **create** mystery cases for readitya.com/casefiles.
It is **not deployed**. The playable game lives in `public/casefiles/`.

If you are an AI agent (Claude, Codex/GPT, Gemini/Antigravity, or any other), read this file,
then [`AGENTS.md`](AGENTS.md), then the guide(s) for your task. Do not skip the hard rules.

## What we are making

Long-form, modern-day, fair-play crime mysteries that run in the browser. Each case:

- takes **2–3 hours** for a sharp first-time player,
- never holds the player's hand: no objective markers, no "this clue is important" highlighting,
- is **fully solvable** from the evidence alone, with every key deduction provable,
- is rich in playable evidence types: crime-scene views, phones, inboxes, records, interviews, audio, CCTV.

Inspirations (for feel, never for copying): *Sherlock*, *The Mentalist*, *Return of the Obra Dinn*,
*The Case of the Golden Idol*, *Her Story*, *Sherlock Holmes: Consulting Detective* (board game).

Two series:
- **Originals:** fictional cases written from scratch.
- **Cold Files:** solved historical real cases, rebuilt from public-domain records (see guide 01).

## Folder map

```
casefiles/
├── README.md              ← you are here
├── AGENTS.md              ← hard rules for every agent (also read by Codex / Antigravity)
├── CLAUDE.md / GEMINI.md  ← pointers to AGENTS.md for tools that look for those names
├── squad.md               ← the recurring detective squad (cast, roles, voices, rules)
├── guides/
│   ├── 00-workflow.md         end-to-end pipeline, roles, multi-agent handoffs
│   ├── 01-research.md         how to research (original and real cases)
│   ├── 02-case-design.md      drafting the case: truth-first method, bible, proof map
│   ├── 03-engagement.md       making it interesting and keeping it engaging
│   ├── 04-difficulty.md       calibrating difficulty for 2–3 hours, hints, scoring
│   ├── 05-game-development.md engine, data format, UI modules, spoiler protection
│   ├── 06-assets.md           making images, 3D, audio, video, documents
│   ├── 07-tools.md            which tool for which job, setup notes
│   └── 08-quality.md          playtesting, QA checklist, release
├── templates/
│   ├── case-bible.md          the private master document for a case
│   ├── proof-map.md           deduction → evidence graph
│   ├── asset-manifest.md      every asset, its owner and status
│   ├── prompt-pack.md         spoiler-free prompts handed to image/video agents
│   ├── handoff.md             note one agent leaves for the next
│   └── playtest-report.md     blind-playtest and human-playtest results
└── _private/              ← GITIGNORED. Case bibles, solutions, proof maps. Never commit.
    └── <case-slug>/
```

Deployed game (built by guide 05):

```
public/casefiles/
├── index.html, engine js/css     the reusable engine
└── cases/<case-slug>/            one folder per case: case data, documents, assets
```

## Reading order by task

| Your task | Read |
|---|---|
| Starting a new case from nothing | 00 → 01 → 02 → 03 → 04, plus `squad.md` |
| Writing any squad dialogue | `squad.md` §1 and §7 |
| Building or changing the engine | 00 → 05 |
| Generating images / video / audio only | AGENTS.md → 06 → 07 → the case's `prompt-pack.md` |
| Building a scene in Blender | 06 → 07 |
| Playtesting / QA | 04 → 08 |

## The person this is for

The site owner is **also the player**. They must be able to play every case unspoiled.
That single fact drives most of the rules in `AGENTS.md`.

# 00 — Workflow: from idea to playable case

A case is built in seven stages. Each stage has an owner role, inputs, outputs, and a gate that must pass
before the next stage starts. Roles are not tied to a specific model; the table at the end suggests defaults.

## The pipeline

| # | Stage | Output | Gate |
|---|---|---|---|
| 1 | **Research** | `_private/<slug>/research.md` | Enough grounded detail to write convincing evidence (guide 01) |
| 2 | **Truth** | Bible §1–§5: what really happened, minute by minute, for everyone | Timeline has no gaps or contradictions |
| 3 | **Evidence & proof** | Bible §6 evidence list + `proof-map.md` | Every required deduction has ≥2 independent routes (guide 02 §6) |
| 4 | **Experience** | Bible §7–§9: acts, checkpoints, interviews, pacing | Passes the engagement checklist (guide 03 §8) and difficulty budget (guide 04 §2) |
| 5 | **Content build** | Case data + documents in `public/casefiles/cases/<slug>/` with placeholder art | Case runs end-to-end in the engine; automated solvability check passes |
| 6 | **Assets** | Final images, 3D renders, audio, video; `asset-manifest.md` all ✅ | Asset QA (guide 06 §9) |
| 7 | **Playtest & polish** | `playtest-report.md` (blind agent + human) | Release checklist (guide 08) |

Stages 1–4 are pure writing and happen before any code or art. **Do not start building or generating art
until the proof map passes.** Fixing a broken mystery after the art is done is very expensive.

## Roles

| Role | Does | Sees the solution? |
|---|---|---|
| **Showrunner** | Owns the case. Writes truth, evidence, proof map, acts. Keeps the bible coherent. Writes the prompt pack. | Yes |
| **Engineer** | Builds/extends the engine, imports the case data, wires puzzles, hashing, encryption. | Yes (needs answers to hash) |
| **Scene builder** | Builds crime-scene and location scenes in Blender; renders views; exports 3D if used. | Only the scene spec (positions of objects), not the solution |
| **Artist** | Generates portraits, location plates, photos-as-evidence backgrounds, video. | **No.** Works from `prompt-pack.md` only |
| **Voice/sound** | Generates interview voices, voicemails, ambience. | Only the script lines they voice |
| **Blind tester** | Plays the case from player-visible content only and tries to solve it. | **No.** Must be a fresh agent with no access to `_private/` |
| **Owner** | The human. Approves direction, plays the final case. | **No** (unless they ask) |

One agent may hold several roles (often Claude = Showrunner + Engineer + Scene builder). The Artist and Blind
tester roles must never be given solution material.

## Suggested defaults for a multi-agent setup

| Role | Good default | Why |
|---|---|---|
| Showrunner, Engineer | Claude (Claude Code) | Long-context writing, coherent logic, repo + Blender MCP access |
| Scene builder | Claude via Blender MCP | Precise object placement is scriptable |
| Artist (stills) | GPT (ChatGPT Images / gpt-image via Codex) or Gemini (Antigravity / Nano Banana / Imagen) | Strong photoreal stills and reference-based editing |
| Artist (video) | Google Flow / Veo (via Gemini) | Short atmospheric clips |
| Voice/sound | ElevenLabs (MCP connector) | Distinct voices, SFX, ambience |
| Blind tester | A *different* model or a fresh Claude subagent restricted to `public/casefiles/cases/<slug>/` | Independent eyes catch leaps the author can't see |

Any capable model can take any role if it follows the guides.

## Handoffs between agents

Agents often work in different tools and cannot see each other's chats. The files are the only shared memory.

1. **Before you start:** read `AGENTS.md`, the latest note in `_private/<slug>/handoffs/`, and `asset-manifest.md`.
2. **While you work:** stay in your lane; update the manifest as you go.
3. **When you stop:** write a handoff note (`templates/handoff.md`), even if you finished.

### Handing off to an image/video agent (e.g. Codex/GPT or Gemini/Antigravity)

The Showrunner prepares, in `_private/<slug>/`:

- `prompt-pack.md`: one entry per asset, with ID, purpose (spoiler-free), exact prompt, negative notes,
  aspect ratio, reference images to attach, output file name and destination.
- `refs/`: character reference sheets and style references to attach.

Then the owner opens the artist tool **in this repo folder** (so it can read `AGENTS.md`) and says something like:
> Read `casefiles/AGENTS.md` and `casefiles/guides/06-assets.md`, then generate the assets marked `todo`
> in `casefiles/_private/<slug>/prompt-pack.md`. Save raw outputs to `art-src/`, update the manifest,
> and leave a handoff note.

If the artist tool can't write files (e.g. the ChatGPT app), the owner downloads the images into
`_private/<slug>/art-src/incoming/` and the Showrunner processes them.

### Handing back

The Showrunner (or Engineer) then: reviews each image against the prompt-pack entry, composites any clue-critical
overlays (guide 06 §2), optimises (guide 06 §8), places the asset in `public/casefiles/cases/<slug>/assets/`,
and marks it ✅ in the manifest. Rejected images are marked ❌ with a reason, and the entry goes back to `todo`.

## Working with the owner

- Ask for decisions only where taste matters: setting, tone, art style, case premise *at the pitch level*.
- Pitch premises spoiler-free: the victim, setting, and hook, never the solution.
- Show progress through spoiler-free screenshots of UI, not of evidence content.
- The owner can always say "surprise me". Then you make the call and keep going.

## Stage timing (rough, for planning)

For one 2–3 hour case: research and truth take ~20% of the effort, evidence and proof ~25%, experience ~10%,
content build ~20%, assets ~15%, playtest and polish ~10%. If stage 3 feels rushed, the case will feel unfair.

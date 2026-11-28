# Prompt pack — `<slug>`

> For image/video agents (GPT/Codex, Gemini/Antigravity, ChatGPT, Flow…). This file is **spoiler-free by design**:
> it describes what is visible, never what it means. You don't need any other case file. Read `casefiles/AGENTS.md`
> and `casefiles/guides/06-assets.md` first.

## Global style line (prepend to every prompt)
> Photorealistic contemporary photograph, natural lighting, slightly desaturated documentary look, realistic skin texture,
> no text, no logos, no watermarks.

## Global avoid list
Readable text or numbers, brand logos, real celebrities or public figures, extra people, gore, stylised/illustrated looks,
cinematic lens flares.

## Characters (identity lines, use verbatim)
| ID | Identity line | Reference sheet |
|---|---|---|
| P01 | <age, build, face, hair, skin tone, features, usual clothing> | refs/P01-sheet.webp (generate first) |

---

## Entries

### A001 — P01 reference sheet
- **Output:** `art-src/A001/` → pick as `A001-pick.png`
- **Purpose:** character reference for all later images
- **Prompt:** <style line> + "Character reference sheet of <identity line>. Front view, three-quarter view, profile view,
  neutral expression, plain light-grey background, even studio lighting, full head and shoulders, same clothing in all views."
- **Aspect / size:** 16:9, ≥ 2048 px wide
- **Attach:** none
- **Overlays later:** none
- **Status:** todo

### A00X — <name>
- **Output:**
- **Purpose:** (spoiler-free)
- **Prompt:**
- **Avoid (extra):**
- **Aspect / size:**
- **Attach:** refs/…
- **Overlays later:** (neutral description, e.g. "keep the table surface in the lower third empty and in focus")
- **Status:** todo

# 07 — Tools

Which tool for which job, how to set it up, and the gotchas. Tools change fast. If something here is outdated,
verify with the tool's current docs and update this file.

## 1. Tool map

| Job | Primary | Alternatives | Notes |
|---|---|---|---|
| Writing the case, engine code, data | Claude (Claude Code) | Codex/GPT, Gemini/Antigravity | Whoever writes must follow guides 02–05 |
| Web research | Agent web search + page reading | Any | Guide 01 |
| 3D scenes, renders, CCTV animation | **Blender** + **Blender MCP** (`mcp-for-blender`) | Manual Blender | Installed for this project |
| Free 3D assets, HDRIs, textures | **Poly Haven** (via Blender MCP toggle) | Poly Pizza (some CC-BY: attribution needed) | CC0, no key |
| Unusual 3D props | Meshy or Tripo (via Blender MCP, or Meshy's own MCP) | Hyper3D Rodin, Hunyuan3D | Paid; output needs cleanup |
| Portraits, photos, location plates | **ChatGPT Images / gpt-image** (via ChatGPT app or Codex) | **Gemini image models** (via Gemini app or Antigravity), image-generation MCP servers | Always reference-based for characters (guide 06 §4) |
| Writing prompts for ChatGPT Images | The owner's `chatgpt-cinematic-reference-image` skill (Claude) | Prompt pack template | Character sheets, location plates, props |
| Atmospheric video | **Google Flow** (Veo) | Other video models | Owner has the `flow-cinematic-prompt` skill (Claude) |
| Voices, SFX, ambience | **ElevenLabs** (official hosted MCP connector) | CC0 libraries for SFX | Paid credits |
| Image processing (resize, convert, composite, strip metadata) | Scripts (e.g. `sharp` via Node, or ImageMagick/ffmpeg if installed) | Blender compositor | Keep scripts in `scripts/` |
| Audio/video processing | ffmpeg | — | Install if not present |
| Engine in the browser | Vanilla JS; three.js for optional 3D | — | Guide 05 |
| Previewing and testing | Claude's built-in browser preview + `npm run dev` | Any browser | Guide 08 |
| Blind playtest | A fresh agent of a different model | Fresh Claude subagent | Guide 04 §7 |

**Not used:** Unreal Engine. It no longer targets the browser, and streaming it needs paid GPU servers.
Blender renders give equal quality for a static site.

## 2. Blender MCP

- **Status here:** Blender 5.3 installed; add-on `blender_mcp.py` installed; `uv` installed; project config in `/.mcp.json`
  (server `blender`, telemetry disabled).
- **Each session:** open Blender → press N in the 3D viewport → **MCP for Blender** tab → tick Poly Haven → start the server.
  Then start the agent session (it must have loaded `.mcp.json`; approve the `blender` server if asked).
- **Only one client** may connect to Blender at a time (don't connect Claude and Codex simultaneously).
- **Safety:** MCP can run arbitrary Python in Blender, so save the `.blend` first. Keep remote access off (localhost only).
  For extra safety set `BLENDER_MCP_SAFE_MODE=1` in the config `env` (blocks file/network/process access from scripts).
- **Known issues:** Blender freezes briefly during Poly Haven downloads (use 1k/2k textures); complex requests can time out,
  so break work into small steps; glTF export through MCP may time out, so export with headless Blender from the command line instead
  (`blender -b file.blend --python export_script.py`).
- **Other agents:** Codex and Antigravity can use the same server if configured in their own MCP settings
  (`uvx mcp-for-blender`), one client at a time.

## 3. Image generation

### Via ChatGPT (manual, no extra cost beyond the owner's plan)
1. Claude writes the prompt pack (optionally using the `chatgpt-cinematic-reference-image` skill for reference sheets).
2. The owner pastes prompts and attaches refs in ChatGPT, then downloads results into `_private/<slug>/art-src/incoming/` named by asset ID.
3. Claude reviews, composites and optimises.

### Via Codex / GPT (file-writing agent)
- Open Codex in this repo so it reads `casefiles/AGENTS.md`. Ask it to process `todo` entries in the prompt pack (guide 06 §6).
- Requires whatever image capability the owner's Codex/OpenAI setup provides; per-image API costs may apply.

### Via Gemini / Antigravity
- Open Antigravity in this repo (it can read `AGENTS.md` / `GEMINI.md`). Same instructions as Codex.
- Gemini's image models are strong at **editing with references**, which is useful for keeping characters consistent across evidence photos.

### Via an image-generation MCP server (optional, Claude generates directly)
- Several community MCP servers wrap OpenAI, Gemini, fal.ai or Replicate image models. They need an API key in an env var
  (never commit keys; use `.env`, already gitignored). Choose one that supports reference/edit mode.

### Tips that apply to all image models
- Put the style line first, identity line second, scene and camera third.
- Ask for **no text, no logos, no watermarks**.
- Specify the aspect ratio. Generate multiple candidates.
- For consistency, always attach the character reference sheet.
- Hands, jewellery, screens and small print are weak spots. Keep them out of focus or composite them.

## 4. Video (Google Flow / Veo)

- Only for atmosphere: a local news segment, establishing shots of a location, B-roll in the reveal.
- Never for clue-critical footage (use Blender for CCTV).
- Keep clips ≤ 10–20 s; compress to 720p MP4; add burned-in captions or a transcript.
- The owner's `flow-cinematic-prompt` skill turns a scene description into a structured Flow prompt.

## 5. ElevenLabs

- Connect the official hosted MCP server in Claude: Settings → Connectors → add custom connector
  (`https://api.elevenlabs.io/v1/mcp`), then sign in with OAuth and approve Text to Speech (and Sound Effects if needed).
- Generation spends the owner's ElevenLabs credits, so estimate before batch runs (count lines × average length) and confirm with the owner.
- One voice per character, recorded in the manifest. Save raw outputs to `art-src/audio/`, finals to the case's `assets/audio/`.

## 6. Processing toolkit

Prefer Node scripts (Node is installed) so every agent can run them:
- `sharp` for resize/convert/composite/strip metadata (add as a devDependency when first needed).
- `ffmpeg` for audio/video (install via winget if missing: `winget install Gyan.FFmpeg`).
- Put reusable scripts in `scripts/casefiles-*.mjs` and document each one at the top of the file.

## 7. Secrets and keys

- API keys go in `.env` (gitignored) or the tool's own credential store, never in `.mcp.json`, guides or case files.
- Never paste keys into chat logs that get saved into handoff notes.

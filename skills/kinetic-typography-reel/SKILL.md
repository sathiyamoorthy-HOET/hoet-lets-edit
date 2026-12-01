---
name: kinetic-typography-reel
description: >-
  Build dark-indigo / violet "AI-explainer" kinetic-typography videos and their
  frame boards from a VO script (plus optional talking-head footage). Use this skill
  whenever the user wants a motion-graphics reel, animated kinetic captions/text,
  an AI-startup-style explainer video, a storyboard / frame board for a script,
  number counters or glowing stats, glassy feature cards, or serif+grotesque
  "lockup" text — and whenever they reference this violet style, ask to match it,
  or want to turn a script into an animated MP4. Also trigger for restyling
  individual beats (slide-up gradient words, count-up numbers, stepping cards) in
  this look. The pipeline is generation-free (no paid AI credits): hand-authored
  HTML/CSS animated by a deterministic render(t) function, captured with headless
  Chromium, encoded with ffmpeg.
---

# Kinetic-Typography Reel

A repeatable pipeline for turning a voiceover script (and optional talking-head
footage) into a kinetic-typography video in a specific dark-indigo / violet style:
grotesque × Didone-serif pairing, one violet accent, glowing number counters,
glassy cards, and marker/gradient highlights. It uses **no** paid generation —
everything is HTML/CSS + a deterministic `render(t)` engine + Playwright capture +
ffmpeg.

## When to reach for the bundled files

- `references/style-system.md` — the full design token set, type pairing, component
  catalog, and entrance-animation types. **Read this first** for any styling work.
- `assets/video_engine_template.html` — the animation engine scaffold. Copy it,
  replace the demo scenes, and edit the `SC` timeline. It already implements every
  entrance type. This is the heart of the skill.
- `scripts/capture.py` — deterministic frame capture (chunked to avoid timeouts).
- `scripts/encode.sh` — ffmpeg encode + audio mux.

## The 5-step pipeline

1. **Lock the look — frame board (approval gate).**
   Author each beat as a static 16:9 panel and show them for approval before any
   motion. This is cheap and prevents re-rendering. Use the same CSS classes as the
   engine template so the approved look transfers exactly. When useful, offer 2–3
   *variations per beat* (e.g. number-hero vs serif-lockup vs card/split) and let
   the user pick per frame.

2. **Map the script to beats.**
   Split the VO into beats; give each a scene id and a `[t0, t1]` time window that
   sums to the audio duration. Timings are estimates unless you have a word-level
   transcript — say so, and invite the user to nudge specific beats.

3. **Build the engine — copy `assets/video_engine_template.html`.**
   One full-bleed `#stage` (1920×1080) holds all scenes. A single deterministic
   function drives everything:

   ```js
   render(t)   // given time t (seconds), sets opacity/transform/text for every element
   ```

   Determinism is the whole point — it makes frame capture exact and repeatable.
   Each animated element gets `class="a"` plus data attributes:
   `data-t` (entrance type), `data-d` (delay s), `data-dur` (duration s).
   Entrance types: `rise`, `scale`, `slideup` (masked word reveal), `wipe`,
   `draw` (scaleX for lines/underlines), `count` (number counts to `data-target`,
   with optional `data-prefix`/`data-suffix`/`data-locale`). Sequential card
   highlighting (e.g. stepping through a list) is handled per-scene in `render` —
   see the `s_cards` example in the template.

4. **Capture frames deterministically.**
   `python scripts/capture.py <video.html> <out_dir> <start> <end> [fps] [w] [h]`.
   Run in chunks of ~300–400 frames to stay within execution limits. For a fast
   preview, capture at 1280×720; for final delivery, 1920×1080.

5. **Encode + mux the VO.**
   `bash scripts/encode.sh <frames_dir> <audio_or_video_src> <out.mp4> [fps]`.
   Uses H.264 / yuv420p / faststart and maps the source's audio track.

## Style in one line

Dark-indigo gradient (or near-black) + faint grid → one violet accent (#7C4DFF
family) → white text → **Manrope 800 (grotesque)** × **Playfair Display italic
(Didone)** pairing → violet marker/gradient highlights → glassy cards + glowing
counters. Full tokens in `references/style-system.md`.

## Working habits that matter

- **Approve the board before animating.** Motion is the expensive step; lock
  typography, color, and layout first.
- **Load fonts before capturing** (`await document.fonts.ready`) or text renders
  in a fallback face.
- **Masked `slideup`** needs bottom padding on the `.mask` wrapper so descenders
  (g, p) aren't clipped at rest — already handled in the template's CSS.
- **Only re-render what changed.** If you edit scenes that occupy 0–18s, re-capture
  only those frames and reuse the rest before re-encoding.
- **State the timing caveat.** Beat windows are by-ear unless aligned to a
  transcript; ask the user to point at any beat that lands early/late.
- **Vertical Reels:** set `#stage` to 1080×1920 and re-check safe zones; `cqw`
  units rescale type automatically with stage width.

## Output

A frame board (HTML) for approval, then an MP4 (H.264 + the source VO). Deliver the
editable `video_engine_template.html`-derived file too, so timing/wording stays
adjustable.

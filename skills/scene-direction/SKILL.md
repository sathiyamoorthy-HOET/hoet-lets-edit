---
description: Plan After Effects scenes from the voice-over — layer setups, camera movements, storytelling beats, scene composition and 3D typography — as a scene plan and layer specs for the editor.
user-invocable: false
---

Use this when a video needs designed motion scenes (images, type and graphics in a 3D/2.5D space) rather than plain cutaways. Claude plans; the editor builds in After Effects. Do not build in After Effects yourself (editor decision, 1 Dec 2026).

1. **Timed voice-over first.** Use the run's SRT or transcript (Premiere export, or Whisper as fallback; see the captions skill).
2. **Scene plan.** Run `scene-plan --project PATH --input TRANSCRIPT --fps FPS --out .hoet/runs/ID/scene-plan.md`. It merges or splits sentences into scenes of about 1.5–5 s, tags each beat (hook, stat, question, contrast, list, statement, cta) and suggests a camera move (CM-xx), layer setup (LS-xx) and 3D type treatment (T3-xx). Treat the suggestions as a first pass: change any scene where the content calls for something else.
3. **Write each scene's spec** in the run folder, using the codes from:
   - [camera-moves.md](references/camera-moves.md) — CM-01…12: when to use, frames at 30 fps, easing, the 3D-camera route and the 2.5D null-rig route.
   - [layer-setups.md](references/layer-setups.md) — the HOET comp structure, depth planes, naming, and LS-01…06.
   - [typography-3d.md](references/typography-3d.md) — T3-01…05 and readability rules for type in 3D.
   - [story-composition.md](references/story-composition.md) — beats, timing to the voice-over, energy, continuity and framing.
4. **Apply the editor's picks** from the style page: palette, Primary/Highlight fonts, icon (ICO), graphics (GFX), button (BTN), supers (SUP), backgrounds (BG), showcase/list/stack styles. Keep text inside the safe zone (safe-zones skill).
5. **Hand off** the plan and specs; the editor builds and reviews in After Effects. For depth and easing craft, the Higgsfield After Effects skills `ae-depth-space` and `ae-animation-principles` go deeper.

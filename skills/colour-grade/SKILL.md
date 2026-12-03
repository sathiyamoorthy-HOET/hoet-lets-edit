---
description: Automatically colour-correct and grade the talking-head and B-roll clips in the HOET sequence (Lumetri in Premiere), including iPhone HDR to Rec.709.
user-invocable: false
---

Runs inside the hands-off build: no questions, no approval. It's a correction plus a light house look, never a creative restyle. The approved colour theme is for graphics; don't tint the footage to match it. All grading is Lumetri Color on the timeline clips (editable by the editor).

1. **Measure what Premiere shows, not the file.** For each clip on the timeline (main camera clip and every placed B-roll), `export_frame` the sequence at 2–3 times inside the clip into the run folder, then measure each PNG:
   `ffmpeg -i FRAME.png -vf "format=yuv420p,signalstats,metadata=print" -f null -` → `YAVG` (brightness, 0–255), `YMAX`, `SATAVG`, `UAVG`/`VAVG` (cast; 128 = neutral). Average per clip.
   Measuring the rendered frame includes Premiere's own HDR tone-mapping and colour management, so the numbers match what the viewer sees. Use `ffprobe … color_transfer` only to know whether a clip is HDR.
2. **HDR check.** For `arib-std-b67` (HLG, iPhone HDR) or `smpte2084` (PQ) clips, look at the measured frame first: Premiere 27 tone-maps HLG into a Rec.709 sequence automatically (office test, 3 Dec 2026: iPhone HLG clip measured YAVG 111, natural). Only if it reads washed out (`YMAX` < 200 and `YAVG` > 140) or clipped (`YMAX` 255 over large areas) set the clip's colour space override to Rec.709 / turn on Auto Tone Map Media, then re-measure.
3. **Pick the reference:** the main speaker's best-exposed clip (YAVG closest to 110–120). Every other clip is matched to it.
4. **Lumetri Color per clip** (`apply_effect` "Lumetri Color", then `set_effect_property` by name). Lumetri takes real units (Exposure in stops, sliders −100…100, Saturation/Vibrance in %); no 0–1 conversion. Names that appear twice (Saturation, Contrast, Temperature, Tint) set the Basic Correction one.
   - **Exposure:** measured +0.1 Exposure ≈ +2 YAVG on Rec.709 office footage (not more). Aim within ±6 of the reference (110–120 for a lone clip); clamp −1.5…+1.5. When Exposure goes above +0.8, add Highlights −15 to −25 so bright windows/backgrounds don't clip.
   - **Contrast/Blacks:** if `YMIN` > 25 (washed out) add Contrast +5 to +15 and Blacks −5 to −15.
   - **White balance:** if `UAVG` or `VAVG` is more than 4 from 128, nudge Temperature/Tint the opposite way (±5–15). Within 4 → leave it.
   - **Saturation:** match the reference's `SATAVG` within ±1.5 (office talking heads read 8–10 in signalstats units). +12 % Saturation ≈ +1 SATAVG; clamp 90–130. Skin must stay natural, never orange.
   - **House look:** Vibrance +8 on every clip. A HOET LUT in MediaVault Templates (`*.cube`) takes priority via `apply_lut` at 60–80% intensity.
5. **Check:** re-export the same frames and re-measure. Pass when each clip's `YAVG` is within ±6 and `SATAVG` within ±1.5 of the reference, and no new clipping. Otherwise adjust once more (max 3 passes). If a setting can't be applied through the bridge, note the clip and the intended values in the handoff and carry on.

Record every clip's before/after numbers and applied values in `.hoet/runs/ID/grade.json` and summarise them in one line in the handoff.

Office test, 3 Dec 2026 (Premiere 27.0): Solo 1.m4v (Rec.709) 86 → 106 YAVG, SAT 5.6 → 8.3 with Exposure +1.1, Highlights −20, Saturation 125, Vibrance +8; matched to iPhone HLG IMG_6909 (111, SAT 9.1, Vibrance +8 only).

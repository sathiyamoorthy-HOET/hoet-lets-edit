---
description: Automatically colour-correct and grade the talking-head and B-roll clips in the HOET sequence (Lumetri in Premiere), including iPhone HDR to Rec.709.
user-invocable: false
---

Runs inside the hands-off build: no questions, no approval. It's a correction plus a light house look, never a creative restyle. The approved colour theme is for graphics; don't tint the footage to match it.

1. **Measure each source clip** (the main camera clip and every placed B-roll) with FFmpeg, 5 frames spread through the clip:
   - `ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer,color_primaries,color_space -of json CLIP`
   - `ffmpeg -i CLIP -vf "select='not(mod(n,INTERVAL))',signalstats,metadata=print" -frames:v 5 -f null -` → read `YAVG` (brightness, 0–255), `YMIN`/`YMAX`, `SATAVG`, `UAVG`/`VAVG` (colour cast; 128 = neutral).
2. **HDR first.** If `color_transfer` is `arib-std-b67` (HLG, iPhone HDR) or `smpte2084` (PQ): set the sequence to Rec.709 SDR and apply Lumetri's HDR→SDR conversion (or Premiere's auto tone-map on the clip) before anything else. Re-measure after it.
3. **Lumetri Basic Correction per clip** (`apply_effect` Lumetri Color, then `set_effect_property`), small steps only:
   - Exposure: aim `YAVG` ≈ 110–125 for faces. Each +0.1 exposure ≈ +6 YAVG; clamp to ±1.0.
   - Contrast/Highlights/Shadows: if `YMAX` > 245 pull Highlights −10 to −30; if `YMIN` > 25 (washed out) add Contrast +5 to +15 and Blacks −5 to −15.
   - White balance: if `UAVG`/`VAVG` differ from 128 by more than 4, nudge Temperature/Tint the opposite way (±5–15).
   - Saturation: aim `SATAVG` ≈ 30–45; clamp the Saturation slider to 90–115. Keep skin natural, never orange.
   - House look: Vibrance +5 to +10, a gentle S-curve if a LUT isn't specified. A HOET LUT in MediaVault Templates (`*.cube`) takes priority via `apply_lut` at 60–80% intensity.
4. **Match B-roll to the main clip:** bring each B-roll clip's `YAVG` and `SATAVG` within ±10 of the graded main clip.
5. **Check:** `export_frame` one frame per clip after grading, re-run `signalstats`, and confirm the numbers landed in range. If a setting can't be applied through the bridge, note the clip and the intended values in the handoff and carry on.

Record every clip's before/after numbers and applied values in `.hoet/runs/ID/grade.json` and summarise them in one line in the handoff.

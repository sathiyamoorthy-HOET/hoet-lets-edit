---
description: Generate Premiere safe-zone guides and check caption and graphic placement across the full timeline.
user-invocable: false
---

Run `safe-zone-guide --project PATH --run ID --out GUIDE.png`. Optionally supply sequence `--width` and `--height`. Import the transparent guide at 100% scale on a guide track. Disable that track for the editor's manual export.

After assembly, list every visible caption, super, logo and graphic with sequence-pixel bounds in a project-local JSON file using [checklist.md](checklist.md). Run `safe-zone-check --project PATH --run ID --input INVENTORY.json --captions APPROVED.srt`. Omit `--captions` for sequences without captions. A failed or incomplete check blocks a pass. Fix placements and recheck. For ads, also compare the graphics against the actual Ads Manager placement preview.

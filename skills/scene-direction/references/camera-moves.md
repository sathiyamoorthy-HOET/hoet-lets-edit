# Camera moves (CM)

Frames are at 30 fps. "Influence" is the Graph Editor temporal-ease influence (Easy Ease = 33%; cinematic camera moves use 70–90%).
Every move has two routes:
- **3D camera:** a two-node camera parented to the rig nulls in [layer-setups.md](layer-setups.md) (`CAM_TRACK` moves, `CAM_ORBIT` rotates). Turn on motion blur for fast moves (shutter 180°, 16 samples).
- **2.5D null rig** (no camera, e.g. the Higgsfield bridge): planes parented to nulls that move at different rates. far 0.2×, mid 0.5×, subject 1×, foreground 1.4× (see `ae-depth-space`).

| Code | Move | Use it for | 3D camera | 2.5D null rig | Length | Easing |
| --- | --- | --- | --- | --- | --- | --- |
| CM-01 | Slow push-in | A stat, a key line, the CTA: builds focus | `CAM_TRACK` Z forward 150–250 px across the whole scene | Master null scale 100 → 106% | whole scene (60–150 f) | in 0%, out 80% (settles at the end) |
| CM-02 | Pull-out reveal | A question, revealing context or "the bigger picture" | Start 300 px close, pull back 400 px | Scale 112 → 100% | 45–75 f | 75 / 75 |
| CM-03 | Parallax drift | Plain statements: keeps a still scene alive | `CAM_TRACK` X +60…100 px | Null ladder X shift: far 0.2×, near 1.4× | whole scene | linear middle, 20% ends |
| CM-04 | Truck (lateral) | Contrast: this side vs that side, before/after | X move about 0.6 × comp width between two halves | Slide the world null by one half-width | 18–24 f | 85 / 85, motion blur on |
| CM-05 | Orbit arc | Hero object, product, logo, a "look around" | `CAM_ORBIT` (at the subject's Z) Y rotation 0 → 20° (max 35°) | Fake with null ladder X + slight scale | 60–90 f | 70 / 70 |
| CM-06 | Crash zoom | The hook, a shock number, a punchline | Z forward 500–700 px, overshoot 2 f then settle | Scale 100 → 135% with 2 f overshoot | 8–12 f | in 90% / out 10% (fast arrive) |
| CM-07 | Whip pan (transition) | Fast scene change at high energy | Y rotation or X move about 1.5 × width; cut at the middle frame into a scene whipping the same way | Same on the world null | 6–10 f | 90 / 90, motion blur on |
| CM-08 | Z fly-through | Lists, steps, timelines | Travel through planes spaced 800 px in Z; stop at each (hold 15–20 f) | Scale-and-fade each plane past the viewer | 20–30 f per stop | 75 / 75 per stop |
| CM-09 | Rack focus | Long scenes; shifting attention from A to B | Depth of field on; Focus Distance from subject A to B (expression below) | Animate blur levels between planes | 12–18 f | 60 / 60 |
| CM-10 | Crane / pedestal | Openers, rising "growth" ideas | Y 200–400 px with X rotation about 5° | Vertical null ladder | 45–90 f | 70 / 70 |
| CM-11 | Dolly zoom | One dramatic realisation (use rarely) | Camera back while Zoom increases to hold the subject's size | Not possible in 2.5D; use CM-01 | 60–90 f | 50 / 50 |
| CM-12 | Handheld drift | Adds life under any slow move; documentary feel | `wiggle()` on a null above the camera rig | `wiggle()` on the master null | always | expression |

## Expressions

- Handheld drift (CM-12), on a null above `CAM_TRACK`: Position `wiggle(0.6, 6)`; Rotation `wiggle(0.4, 0.4)`.
- Focus on a layer (CM-09), on the camera's Focus Distance: `t = thisComp.layer("SUBJECT"); length(t.toWorld(t.anchorPoint), toWorld([0, 0, 0]));`
- Slider-driven push, on `CAM_TRACK` Position: `p = value; p + [0, 0, effect("Push")("Slider")];`, then keyframe only the slider.

## Rules

- One main move per scene. Add CM-12 under it if the scene feels static, never a second big move.
- Start a move 2–4 frames before the word it supports, so the move lands on the stressed syllable.
- Match direction across cuts: if one scene exits right, the next enters moving right.
- Fast moves (CM-04, CM-06, CM-07) need motion blur; slow moves don't.
- Keep text readable: no camera angle beyond 35° on a text plane, and never blur the text the voice-over is saying.

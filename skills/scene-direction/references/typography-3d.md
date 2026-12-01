# Typography in 3D layers (T3)

The fonts are the editor's picks: **Primary** for most words, **Highlight** for key words, titles and numbers. Colours come from the approved palette.

| Code | Treatment | How in After Effects | Use with |
| --- | --- | --- | --- |
| T3-01 | Camera-facing 3D title | 3D text layer at Z −150, Y rotation 0°. With an orbiting camera, set Layer > Transform > Auto-Orient > Towards Camera so it stays readable. | CM-01, CM-03 |
| T3-02 | Z-cascade per character | Animate > Enable Per-character 3D; add an animator with Position Z 600 → 0 and Opacity 0 → 100, Range Selector Offset 0 → 100% over 15–24 f, ease 75/75. Each letter flies in from depth. | Hook (CM-06) |
| T3-03 | Two depths, two tones | Connector words (Primary) at Z +100, about 60% opacity; the key word (Highlight, accent colour) at Z −200. The camera move separates them by parallax. | Contrast (CM-04) |
| T3-04 | Counter on a 3D card | The card is a 3D shape layer in the GFX style; the number is text parented to the card. Source Text expression: `Math.round(thisComp.layer("CTRL").effect("Count")("Slider")).toLocaleString()`. Keyframe the slider with ease. | Stat (CM-01) |
| T3-05 | Items on Z planes | One text layer per list item, each on its own LS-05 plane, revealed as the camera arrives (opacity 0 → 100 over 8 f). | Lists (CM-08) |

## Extrusion

With After Effects' **Advanced 3D** renderer (Composition Settings > 3D Renderer), text and shape layers can be extruded: Geometry Options > Extrusion Depth 20–60 px, Bevel Depth 2–4 px. Add one Environment light, or one Point plus one Ambient light, so the sides read. Use extrusion for hero words and numbers only; body text stays flat.

## Readability rules

- Text faces the camera within 35°. Turn the layer or use Auto-Orient if the camera orbits.
- Never put depth-of-field blur on the line being spoken.
- Minimum size at rest: about 56 px cap height on 9:16 and 40 px on 16:9.
- Keep all text inside the safe zone (Meta + YouTube) when the camera move settles, not only on the first frame.
- One Highlight word per scene; everything else in Primary. Never use emoji; icons follow the ICO style.

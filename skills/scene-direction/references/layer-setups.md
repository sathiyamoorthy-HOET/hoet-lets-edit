# Layer setups (LS)

## HOET comp structure

- `MAIN` (1080×1920 for 9:16, 1920×1080 for 16:9; 30 fps) holds the voice-over, music and one precomp per scene: `S01_hook`, `S02_stat`… Scene precomps are cut to the scene plan's frames.
- Inside each scene precomp, top to bottom:

| Layer | Name | Z (3D) | Notes |
| --- | --- | --- | --- |
| Controls | `CTRL` | – | Null with Slider/Color/Checkbox controls the editor tweaks (push amount, accent colour, toggles). |
| Camera | `CAM` | – | Two-node camera, 35 mm preset; parented to `CAM_TRACK`. |
| Camera rig | `CAM_TRACK` → `CAM_ORBIT` | 0 | `CAM_TRACK` moves (truck/push/crane); `CAM_ORBIT` sits at the subject's Z and rotates (orbit). |
| Effects | `FX_grain`, `FX_vignette` | – | Adjustment layers (Add Grain, CC Vignette). Built-in effects only. |
| Type | `TYPE_*` | −150 | Closest to the camera so it never sits behind the subject. |
| Foreground | `FG_*` | −300 to −600 | Out-of-focus shapes or particles crossing the frame add depth. |
| Subject | `SUBJECT` | 0 | Cut-out person or product, image card, phone. Soft drop shadow. |
| Mid | `MID_*` | +600 | Supporting images, cards, icons (ICO style). |
| Background | `BG` | +1500 | The picked BG style. Scale it up so it still fills the frame (below). |

- **Scale for depth:** a layer pushed back in Z looks smaller. To keep its size, scale it by `(Z + zoom) / zoom × 100%`. With the 35 mm camera in a 1080-wide comp, zoom is about 1050 px, so BG at Z +1500 needs about 243%.
- **Naming and labels:** type = yellow, camera and rig = red, subject = blue, BG = grey. Name every layer; no "Shape Layer 3".
- **Edit-friendly:** link moves to `CTRL` sliders, and keep keyframes sparse (two per move, plus overshoot only where the move needs it).

## Setups

| Code | Setup | Planes (front → back) | Pairs with |
| --- | --- | --- | --- |
| LS-01 | Three-plane parallax | TYPE −150 · SUBJECT 0 · MID +600 · BG +1500 | CM-03, CM-02 |
| LS-02 | Hero word | One big key word (Highlight font) at −150 over a soft BG; small connector words at 0 | CM-06 then CM-03 |
| LS-03 | Stat hero | Number on a 3D card (GFX style) at 0, label under it, BG +1500, a glow shape at +300 behind the card | CM-01 |
| LS-04 | Split world | Two halves side by side across 2× comp width (left = before/"not", right = after/"instead"), each its own SUBJECT and TYPE | CM-04 |
| LS-05 | Z-stacked list | One plane per item at Z 0, +800, +1600…; each has a card, icon (ICO) and label | CM-08 |
| LS-06 | CTA end card | Button (BTN style) at −150, logo at 0, BG +1500; keep a 5-second outro slot. The editor writes the CTA. | CM-01 |

Images become depth: cut the subject out of its background (the `object-separation` skill or AI background removal), put the cut-out on SUBJECT and the clean plate on BG.

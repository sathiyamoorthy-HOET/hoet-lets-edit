# Style System — dark-indigo / violet AI-explainer

Read this before any styling work. All values are used verbatim by
`assets/video_engine_template.html`.

## Color tokens

| Token | Value | Use |
|---|---|---|
| bg gradient (dark) | `radial-gradient(120% 90% at 50% 42%, #241d52 0%, #12102e 45%, #08060f 100%)` | default scene background |
| bg gradient (black) | `radial-gradient(90% 80% at 50% 46%, #0c0a16 0%, #050409 52%, #000 100%)` | text-only "card" beats |
| violet accent | `#7c4dff` | primary accent |
| violet glow | `#8b80e8` | glowing numbers/text |
| violet solid | `#6a5bd6` | marker-highlight fill |
| gradient punch | `linear-gradient(100deg,#5b4fd1 0%,#8b80e8 34%,#c9c2ff 66%,#f3f0ff 100%)` | hero words (violet→light, L→R) |
| white | `#ffffff` | primary text |
| muted | `#9aa0b5` | sub-labels, kickers |
| card line | `rgba(255,255,255,.14)` | glass card borders |

A faint square grid (`background-size:5.2cqw`, ~9% opacity, radial-masked) sits over
the dark background only. Never over the black background.

## Typography

- **Grotesque punch:** Manrope 800, tight tracking (`letter-spacing:-.02em`). Used
  for numbers, all-caps punch words, and card titles.
- **Didone serif:** Playfair Display *italic*. Used for the "soft/premium" lead and
  tail words in a lockup, and elegant sublines.
- **Wordmark serif:** Fraunces (only if a product wordmark is needed).
- **Signature move:** within one phrase, pair the two voices so the eye lands on the
  key word — serif-italic lead / grotesque punch / serif-italic tail. Optionally pour
  the gradient into the punch word.

## Sizing

Type is sized in **container query units (`cqw`)**, i.e. a percentage of the stage
width, so the same values scale across 16:9 / 9:16 and any render resolution. The
stage sets `container-type: inline-size`.

Rough scale (of stage width): hero number 15–26cqw · gradient punch 10–13cqw ·
serif lead ~5cqw · serif tail ~6.4cqw · kicker 1.7cqw · body 2.8–3cqw.

## Component catalog

- **Number hero** — kicker + huge glowing number + serif subline. Number usually
  `count`s up.
- **Serif lockup** — serif lead / gradient punch (masked `slideup`) / serif tail.
  The core signature beat. Works centered or right-aligned.
- **Twin stats** — two glowing numbers with letter-spaced uppercase labels.
- **Glass cards** — frosted rounded cards (title + sub). Stagger their entrance.
- **Stepping cards** — a grid of glass cards where the "lit" card advances over time
  (bright border + gradient title vs dimmed). Great for lists/sequences.
- **Split** — big number/name on the left, a serif line or violet-dot list on the
  right, divided by a hairline.
- **Marker highlight** — `hl-soft`: translucent violet box behind a word.
- **Node / connection** — nodes joined by a `draw`n dashed line; good for "connect
  X to Y" end-locks.

## Entrance animation types (set via `data-t`)

| type | effect | good for |
|---|---|---|
| `rise` | fade + translateY up 30px | default for lines, list rows, chips |
| `scale` | fade + scale 0.82→1 | numbers, cards, chips, nodes |
| `slideup` | masked: word rises from behind a clip | gradient punch / hero words |
| `wipe` | clip-path reveal L→R | alt reveal for highlighted words |
| `draw` | scaleX 0→1 (origin left) | underlines, connector lines |
| `count` | number counts to `data-target` | any stat/number (add `data-prefix`, `data-suffix`, `data-locale`) |

Sequential highlighting (stepping cards) is not an element type — it's computed
per-scene inside `render(t)` from the scene-local time. See the template.

## Don'ts

- Don't mix more than one accent hue; the violet is the only color.
- Don't put the grid over the black background.
- Don't let a `nowrap` punch word overflow the frame — size it so it fits, or widen
  its lane.
- Don't animate every glyph; animate at the line/word/card level for a clean read.
- Keep highlights and glows subtle; the darkness does the work.

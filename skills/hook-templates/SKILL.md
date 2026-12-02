---
name: hook-templates
description: Render HOET's Remotion hook templates (opening hooks, teasers, flowcharts, metric charts, CTA outros, cut-out character collages, search-bar promos) as MP4s in the run's approved colours and font, for the editor to place in the timeline. Use when a recipe needs an opening hook, teaser, CTA/outro or promo graphic, or the editor asks for a hook/intro/outro animation.
---

# Hook templates

Ready-made animated hooks, rendered locally with Remotion (no AI credits). The source is in `remotion/`; the helper installs and renders in `~/.hoet/hook-templates` (first run needs internet for `npm ci`, about 1 minute).

| Template | Use for | Editor fields (props JSON) |
|---|---|---|
| `IntroHook` | Opening question/claim | `kicker`, `headline`, `highlight` (one word from the headline) |
| `TextHook` | Teaser, fast punch lines | `lines` (1–5 short lines; last one is accent) |
| `Flowchart2Step` | Cause → effect, step → result | `title`, `from`, `to`, `via` |
| `MetricChart` | A result or statistic | `label`, `value` (number), `suffix`, `bars` (2–8 numbers) |
| `CtaOutro` | End card / CTA | `brandName`, `logoFile`, `message`, `button` |
| `CutoutCollage` | Personal, poster-style opener | `stripText`, `headlineTop`, `headlineBig`, `footer`, `person`, `cards` (≤3) |
| `SearchBarPromo` | Free-resource / comment-to-get offer | `number`, `numberLabel`, `cardLabel`, `offer`, `query`, `brandName`, `logoFile` |

Image fields (`person`, `cards`, `logoFile`) are paths relative to the project folder. `person` must be a transparent PNG cut-out; if the editor has none, leave it empty (silhouette placeholder) and ask for one, or route the cut-out through [optional production capabilities](../production-extensions.md) (`object-separation` / Higgsfield background removal, budget confirmed first).

## Steps (at `build`, after approvals)

1. Pick the template from the recipe's hook/CTA need and the approved motion style. Write the exact on-screen text from the transcript/brief into a project-local JSON, e.g. `.hoet/runs/ID/hook-intro.json`: `{ "headline": "Why does the sky look blue?", "highlight": "blue?", "kicker": "CLASS 10 • PHYSICS" }`. Glossary spelling applies (`glossary-fix`).
2. Check a frame first: `hook-render --project PATH --run ID --template IntroHook --input .hoet/runs/ID/hook-intro.json --still 60`. Open the PNG for the editor.
3. Render: same command without `--still`. Output: `.hoet/runs/ID/hooks/<Template>-<n>.mp4` plus the exact props used. Nothing is overwritten; each render takes the next number.
4. Hand off the MP4 path. The editor (or the Premiere MCP bridge, after their Yes) places it at the hook/outro position; keep it inside the safe zone check.

Colours and font come from the run automatically: approved palette `[main, accent, text]` → background/accent/text, highlight font → titles. Props in the JSON override them. The size follows the intake ratio (9:16, 16:9, 1:1, 4:5); pass `--ratio` to override.

To browse and tweak live, the editor can run `npm run studio` in `~/.hoet/hook-templates` (opens http://localhost:3000). Adding a template: add a file in `remotion/src/templates/`, one line in `remotion/src/Root.tsx`, one line in `templates` in `scripts/helpers/hook-templates.mjs`, and a row above.

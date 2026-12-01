---
description: Record the mandatory palette and three style approvals before full production.
user-invocable: false
---

**Open the run folder for review.** Proposals, samples and references are saved in `<project>/.hoet/runs/<ID>/`, which Finder hides. Whenever you save something there for the editor to look at, open it for them: `open "RUN_DIR"` on macOS, `explorer "RUN_DIR"` on Windows. Say "I've opened the review folder", don't just print the path.

## Colour theme

Use the intake's fonts, the caption style chosen from the sample page and any references. There is no brand palette yet: propose the colours from the clip (and the reference, if any). Save the proposal as `colour-proposal-1.json` in the run directory with `colours` (list of #RRGGBB) and `sample` (sample location or reference). Show the theme as one line per colour: nearest emoji swatch, hex code, plain name and role, e.g.

> 🟦 `#1E3A8A` Deep blue · main
> 🟧 `#F97316` Orange · accent
> ⬜ `#FFFFFF` White · text

Pick the swatch by nearest hue: 🟥 red/pink, 🟧 orange, 🟨 yellow/gold, 🟩 green/teal, 🟦 blue/cyan, 🟪 purple/violet, 🟫 brown/beige, ⬛ black/very dark, ⬜ white/very light. Swatches are approximate; the hex code is the exact colour.

Then ask with `AskUserQuestion` (header `Colours`): "Approve this colour theme?" with options **Yes – approve** and **No – I'll choose the colours**. End the turn.

- **Yes:** record it with `approve --project PATH --run ID --stage colours --proposal FILE --reply 'Approve colour theme'`. The Yes click is the editor's explicit approval.
- **No:** ask with `AskUserQuestion` (header `Your colours`): "Which colour theme should I use?" with options **Brand palette**, **I'll type hex codes**, **I'll send a reference image**. Build the next proposal from that answer, save it as the next numbered file (`colour-proposal-2.json`), and ask Yes/No again.

On resume, use the saved pending proposal.

## Styles

With the approved palette, save `styles-proposal-1.json` with the `super`, `caption` and `motionGraphics` keys, each holding `description` and `sample`. Show one sample or reference per style, at most one frame per visual reference, and open the run folder. Then ask with one `AskUserQuestion` call holding three questions (headers `Caption`, `Super`, `Motion`): "Approve the caption style?" and so on, each with options **Approve** and **Decline – change it**. End the turn.

- **All three approved:** record with `approve --project PATH --run ID --stage styles --proposal FILE --reply 'Approve all three styles'`.
- **Any declined:** for each declined style, ask in one plain message what to change, or let them send a reference. Revise only those samples, save the next numbered proposal, keep the approved ones unchanged, and ask Approve/Decline again only for the revised styles. Record once all three are approved.

Proceed when the recorded stage is `build`. An approved palette or style revision requires a fresh run. Picks, timing, placement and spelling do not need additional approval.

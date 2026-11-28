---
description: Record the mandatory palette and three style approvals before full production.
user-invocable: false
---

Use the project's requested fonts, colours and reference materials. Save the shown swatch as `colour-proposal-1.json` in the run directory with `colours` (list of #RRGGBB) and `sample` (sample location or reference). Show the sample, ask the editor to choose “Approve colour theme” or request revisions, then end the turn. On resume, use the saved pending proposal. Increment the filename only after an actual revision. Record explicit acceptance with `approve --project PATH --run ID --stage colours --proposal FILE --reply 'Approve colour theme'`.

With the approved palette, save `styles-proposal-1.json` with the `super`, `caption` and `motionGraphics` keys, each holding `description` and `sample`. Show one sample or reference per style and at most one frame per visual reference. Invite revisions or “Approve all three styles”, then end the turn. On resume, reuse the pending proposal and ask only about outstanding styles. Increment the filename when a sample changes. Record with `approve --project PATH --run ID --stage styles --proposal FILE --reply 'Approve all three styles'` only after the editor explicitly accepts all the shown samples.

Proceed when the recorded stage is `build`. An approved palette or style revision requires a fresh run. Picks, timing, placement and spelling do not need additional approval.

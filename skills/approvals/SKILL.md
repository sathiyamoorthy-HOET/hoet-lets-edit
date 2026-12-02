---
description: Record the mandatory palette and three style approvals before full production.
user-invocable: false
---

**Open the run folder for review.** Proposals, samples and references are saved in `<project>/.hoet/runs/<ID>/`, which Finder hides. Whenever you save something there for the editor to look at, open it for them: `open "RUN_DIR"` on macOS, `explorer "RUN_DIR"` on Windows. Say "I've opened the review folder", don't just print the path.

## Picks from the style-sample page = approval

When the editor pasted a `HOET picks:` line, that is their approval. Record both stages straight away:

1. Save `colour-proposal-1.json` with `colours` = the picked palette's three hex codes (from the `PAL-…` entry in the `styles` list printed by `style-samples`, or the `PAL-#hex,#hex,#hex` codes) and `sample` = the style-sample page path. Mono grey `PAL-G` if no palette was ticked. Run `approve --project PATH --run ID --stage colours --proposal FILE --reply 'Approve colour theme'`.
2. Save `styles-proposal-1.json` with `caption`, `super` and `motionGraphics`, each `description` = the picked codes and names, `sample` = the style-sample page path. Run `approve --project PATH --run ID --stage styles --proposal FILE --reply 'Approve all three styles'`.

Tell the editor in one line which picks were locked in.

**No picks line yet** (new run, or resuming a run stuck at the colour or style step, even with a saved pending proposal): never ask an approval question, never propose colours from the clip, never ask for hex codes, a brand palette or a reference image. Open the style-sample page (`style-samples --kind all …`, see [intake form](../intake/form.md) Round 3), say “I've opened the style samples. Tick what you like, press Copy picks and paste the line here.”, and end the turn. The pasted line is the only approval path.

**Changing picks later:** the editor pastes a new picks line; an approved palette or style revision needs a fresh run (`begin --new`).

Proceed when the recorded stage is `build`. An approved palette or style revision requires a fresh run. Picks, timing, placement and spelling do not need additional approval.

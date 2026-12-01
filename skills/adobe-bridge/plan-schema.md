# Adobe plan source schema

Write this file inside the current project's `.hoet/runs/<run-id>/` folder. The helper adds explicit approval records, project path, run ID, brand and video type. Claude applies `premiereGraphics` through the Premiere MCP bridge and `afterEffects` through the After Effects MCP bridge. Neither is applied without those approval records.

```json
{
  "schemaVersion": 1,
  "composition": {
    "width": 1080,
    "height": 1920,
    "frameRate": 30,
    "durationSeconds": 30
  },
  "premiereGraphics": [
    {
      "templatePath": "/absolute/MediaVault/Templates/HOET Title.mogrt",
      "atSeconds": 1.2,
      "videoTrackIndex": 0,
      "textParameters": { "Title": "Approved wording" }
    }
  ],
  "afterEffects": {
    "name": "Approved opener",
    "titles": [
      {
        "text": "Approved wording",
        "atSeconds": 0,
        "durationSeconds": 4,
        "position": "center",
        "color": "#FFFFFF",
        "fontSize": 76
      }
    ]
  }
}
```

`premiereGraphics` and `afterEffects.titles` may be empty when the other host owns the graphics. At least one item across both lists is required. Supported title positions are `top`, `center`, and `lower-third`. Colors must be from the approved project palette. The helper rejects templates outside the configured MediaVault, non-MOGRT files, aspect-ratio mismatch, and placements beyond the composition duration. After Effects creates a new editable composition and short opacity/position reveal for each title. It does not render or export.

Create the final plan with:

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" adobe-plan --project PROJECT_PATH --run RUN_ID --input .hoet/runs/RUN_ID/adobe-plan-source.json
```

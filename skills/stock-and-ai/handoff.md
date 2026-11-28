# Stock and generated assets

For a finished stock download, run `stock-receive --project PATH --run ID --input DOWNLOAD --tag KEYWORD`. Repeat `--tag` for project keywords. Add `indian footage verified` only when provenance supports it. The mover preserves existing files and returns a project-local receipt. When MediaVault has filed and tagged the clip, run `stock-finish --project PATH --run ID --receipt RECEIPT`. It verifies the filed asset, appends project keywords, and returns its link path. If filing or metadata is pending, report the receipt once and wait for MediaVault or the editor to confirm a change before checking again. Leave duplicates where they are.

The Adobe Envato and Storyblocks panels are editor-operated. A connector is for search and shortlisting only. If the connector is unavailable, report the query for the editor to run in the service.

For the editor-provided 30-second, 1080p rate reference:

| Model | Credits per 30 seconds at 1080p |
| --- | ---: |
| MAGI-2 | 72 |
| Seedance 2.5 | 410 |

Use MAGI-2 as the lower-credit choice when it meets the brief. Seedance 2.5 costs 338 more credits (about 5.7× the MAGI-2 amount); choose it when its result is specifically needed for the shot and the editor approves the higher cost. These are the editor's supplied rates for this generation service, not universal model pricing. Check the live quote for the selected duration, resolution, account, and generation settings before submission because service credit rates can change.

For other durations and resolutions, use the lowest-credit available model that meets the brief; the existing house default is 720p, or 1080p for Aditya Kachave videos. DraftDeck and Higgsfield use the same generation service. Keep each prompt in the project's AI Prompts folder. Link the eligible Higgsfield sync result from MediaVault. For a finished, project-specific DraftDeck download, use `ai-move --project PATH --run ID --kind draftdeck --input DOWNLOAD` until the DraftDeck sync is available. Confirm the source belongs to this project using the existing project context. For other known project AI downloads left in Desktop or Downloads, use `--kind stray` to move them into AI Prompts without a second prompt. Leave duplicates in place.

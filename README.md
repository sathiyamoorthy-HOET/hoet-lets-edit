# HOET /lets-edit

HOET's Claude Code plugin for editors using Premiere Pro and After Effects 2027 on macOS or Windows.

## Local validation

Install Node.js 22+ and use Claude Code 2.1.295 or later. From this folder, run these commands in a terminal.

```sh
claude plugin validate --strict .
claude --plugin-dir . --settings ./settings/permissions.json
```

Run `/hoet-lets-edit:hoet-setup` and then `/hoet-lets-edit:lets-edit`. Run `/hoet-lets-edit:add-term` to add a spelling variant. Claude Code namespaces installed plugin commands. Keep the permissions file active for editor sessions. The plugin also runs a no-delete hook for common shell and deletion-tool calls.

The editor confirms Premiere settings and provides the mounted MediaVault path and selected Google Fonts. The workflow gathers the edit brief and records approval of the palette, followed by the super, native caption and motion-graphics samples. Setup saves machine-specific preferences to `~/.hoet/config.json`. The project run and approval records stay inside the chosen project.

## Step 3 review

`/hoet-lets-edit:lets-edit` resumes a saved run in the chosen folder. To reopen a specific run, include `--run ID`. Use `--new` to start a separate revision. Once the mandatory approvals are saved, the command prepares a Premiere handoff with a safe-zone guide and, when a timed transcript is available, an SRT and the approved caption track style. Reopening a prepared run returns the same handoff, then follows the matching video-type recipe.

## Step 4 captions and safe zones

- The [caption handoff](skills/captions/premiere.md) covers timed SRT, local Whisper, and import into a native Premiere caption track. The helper returns the approved look and script-specific style name for the editor to save in Premiere.
- The [safe-zone checklist](skills/safe-zones/checklist.md) covers transparent PNG overlays, geometry checks, and checking the observed cue inventory against the imported SRT. Enter the actual visible bounds measured in Premiere. Placements with no specified HOET margin use a 10% title-safe fallback.

The plugin includes shared skills for native captions, supers, motion graphics, MediaVault, stock and AI, and safe zones. It includes a type-specific recipe for ads, Shorts/Reels, long-form, podcasts, testimonials, teasers, and other work. These recipes produce plans and project-local handoffs; they do not claim to modify a Premiere timeline. Premiere track import and template edits are editor actions unless a Premiere integration is installed and verified.

## Step 5 MediaVault

- The [MediaVault handoff](skills/stock-and-ai/handoff.md) covers linked picks, no-clobber moves into `_Drop Here`, filing receipts and project keywords. The picker expects an `indian footage verified` editor tag for automatic B-roll picks.

SMJ MediaVault 1.2.9 was used as a test library because HOET MediaVault was unavailable in this environment. Treat it as test configuration only. The office HOET library and Windows remain pending deployment verification. All recipe types are included. The optional step 6 real-video pilot was not run.

## Private distribution and rollout

The plugin and marketplace manifest are ready for the private repository. Complete these owner-controlled release steps when credentials and editor machines are available:

1. Create the private GitHub repository and push this folder, preserving `.claude-plugin/marketplace.json` at its repository location.
2. Add a read-only deploy key to the repository and configure it on each editor machine. Editors do not need GitHub accounts.
3. Have editors add the marketplace with `/plugin marketplace add <repo>` and install with `/plugin install hoet-lets-edit@hoet-editors`.
4. Enable marketplace auto-updates in Claude Code's Marketplaces tab. Third-party marketplace auto-update starts disabled.
5. Pilot with 3–4 editors on Premiere Pro 2027, resolve their setup issues, then roll out to the team.

The private GitHub repository, deploy key, and editor rollout require the owner's GitHub and team access, so this local build does not claim those steps are complete. [Claude Code marketplace updates](https://code.claude.com/docs/en/plugins/install#keep-plugins-updated)

## Recipe selection

`/lets-edit` selects the recipe from the saved intake and reads only that recipe. All recipes use the shared approval gate and prepared handoff. The ad variants use `skills/recipes/ads.md`; Short/Reel, Long-form, Podcast, Testimonial, Teaser, and Other use their matching files in `skills/recipes/`.

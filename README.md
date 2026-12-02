# HOET editor plugin

HOET's Claude Code plugin for editors using Premiere Pro and After Effects 2027 on macOS or Windows.

## Local validation

Install Node.js 22+ and use Claude Code 2.1.295 or later. From this folder, run these commands in a terminal.

```sh
claude plugin validate --strict .
claude --plugin-dir . --settings ./settings/permissions.json
```

Run `/hoet:setup` and then `/hoet:edit`. Run `/hoet:term` to add a spelling variant. Claude Code namespaces plugin commands by plugin name. Keep the permissions file active for editor sessions. The plugin also runs a no-delete hook for common shell and deletion-tool calls.

The editor confirms Premiere settings and provides the mounted MediaVault path and selected Google Fonts. Setup also reports whether optional FFmpeg, whisper-cli and a local Whisper model are available. This lets the workflow identify missing tools before a recipe depends on them. A reviewed transcript/SRT can be used without local Whisper. Setup saves machine-specific preferences to `~/.hoet/config.json`. The project run and approval records stay inside the chosen project.

The [prerequisite inventory](skills/setup/prerequisites.md) separates automatic local checks from editor-confirmed and session-dependent integrations. Missing optional tools are surfaced with a fallback before they are needed.

The HOET [hook templates](skills/hook-templates/SKILL.md) render animated hooks, CTA end cards and promos with Remotion in the run's approved colours (`hook-render`). Six motion skills are bundled (motion-design, motion-broll, kinetic-typography-reel, storyboard-creation, isom-motion, ae-editable-project); sources and licences are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

The [optional production capabilities map](skills/production-extensions.md) routes requests for Manim, faceless Shorts, object separation, sound design, external Premiere MCP, and Resolve scripting without assuming those tools are installed or bundling third-party repositories.

## Step 3 review

`/hoet:edit` resumes a saved run in the chosen folder. To reopen a specific run, include `--run ID`. Use `--new` to start a separate revision. Once the mandatory approvals are saved, the command prepares a Premiere handoff with a safe-zone guide and, when a timed transcript is available, an SRT and the approved caption track style. Reopening a prepared run returns the same handoff, then follows the matching video-type recipe.

## Step 4 captions and safe zones

- The [caption handoff](skills/captions/premiere.md) covers timed SRT, local Whisper, and import into a native Premiere caption track. The helper returns the approved look and script-specific style name for the editor to save in Premiere.
- The [safe-zone checklist](skills/safe-zones/checklist.md) covers transparent PNG overlays, geometry checks, and checking the observed cue inventory against the imported SRT. Enter the actual visible bounds measured in Premiere. Placements with no specified HOET margin use a 10% title-safe fallback.

The plugin includes shared skills for native captions, supers, motion graphics, MediaVault, stock and AI, and safe zones. It includes a type-specific recipe for ads, Shorts/Reels, long-form, podcasts, testimonials, teasers, and other work. Approved Premiere MOGRTs are inserted through the Premiere Pro MCP bridge, and editable After Effects title compositions are created through the After Effects MCP bridge, both from project-local approved plans. Every Adobe project change needs the editor's explicit confirmation; editors review and save projects manually.

## Adobe integrations

There are no HOET Adobe panels. Premiere Pro is driven through the Premiere Pro MCP bridge (`premiere-pro` server). After Effects is driven through the Higgsfield bridge's `ae_*` tools; the editor opens the Higgsfield panel in After Effects and presses Connect. Both apply only the approved plan from the `adobe-plan` helper, after the editor confirms. Production MOGRTs stay in MediaVault Templates.

## Step 5 MediaVault

- The [MediaVault handoff](skills/stock-and-ai/handoff.md) covers linked picks, no-clobber moves into `_Drop Here`, filing receipts and project keywords. The picker expects an `indian footage verified` editor tag for automatic B-roll picks.

SMJ MediaVault 1.2.9 was used as a test library because HOET MediaVault was unavailable in this environment. Treat it as test configuration only. The office HOET library and Windows remain pending deployment verification. All recipe types are included. The optional step 6 real-video pilot was not run.

## Private distribution and rollout

The plugin and marketplace manifest are ready for the private repository. Complete these owner-controlled release steps when credentials and editor machines are available:

1. Create the private GitHub repository and push this folder, preserving `.claude-plugin/marketplace.json` at its repository location.
2. Add a read-only deploy key to the repository and configure it on each editor machine. Editors do not need GitHub accounts.
3. Have editors add the marketplace with `/plugin marketplace add <repo>` and install with `/plugin install hoet@hoet-editors`.
4. Enable marketplace auto-updates in Claude Code's Marketplaces tab. Third-party marketplace auto-update starts disabled.
5. Pilot with 3–4 editors on Premiere Pro 2027, resolve their setup issues, then roll out to the team.

The private GitHub repository, deploy key, and editor rollout require the owner's GitHub and team access, so this local build does not claim those steps are complete. [Claude Code marketplace updates](https://code.claude.com/docs/en/plugins/install#keep-plugins-updated)

## Recipe selection

`/hoet:edit` selects the recipe from the saved intake and reads only that recipe. All recipes use the shared approval gate and prepared handoff. The ad variants use `skills/recipes/ads.md`; Short/Reel, Long-form, Podcast, Testimonial, Teaser, and Other use their matching files in `skills/recipes/`.

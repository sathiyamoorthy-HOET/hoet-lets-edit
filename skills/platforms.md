# Editing platforms

The intake's `platform` is the primary editing app for the run; it defaults to `premiere-pro`. After Effects and Photoshop are always available as secondary apps, used only when a step needs them; they are never asked for in the intake. When After Effects is the primary platform, Premiere Pro and Photoshop are the secondary apps. Wherever a recipe or skill says "Premiere", read it as the chosen primary platform and use that platform's route below. Every route still respects HOET's approvals, MediaVault linking and editor review.

## Primary platform

| `platform` | How Claude works with it | Captions | Graphics |
| --- | --- | --- | --- |
| `premiere-pro` | Premiere Pro MCP bridge (`premiere-pro` server). Call `verify_premiere_connection` first and stop with its `nextStep` if it fails. | Import the caption SRT as a native Subtitle track (see `captions/premiere.md`). | MediaVault `.mogrt` via `premiereGraphics` in the Adobe plan. |
| `final-cut-pro` | `fcpxml` MCP server working on FCPXML. The editor exports the project or timeline as FCPXML (File → Export XML), Claude edits that file with the `fcpxml` tools, and the editor imports the result as a new project. Never overwrite the editor's export; write a new file in the run folder. | File → Import → Captions, using the SRT. | After Effects renders (see below) placed as connected clips, or the editor's own Motion titles. Leave `premiereGraphics` empty. |
| `after-effects` | Higgsfield `higgs_bridge` `ae_*` tools. Call `get_host_status` first; if After Effects is not connected, ask the editor to open the Higgsfield panel and press Connect. Load `ae_get_skill('ae-clean-rig')` before any change. Create the edit comp at the intake ratio and duration (`ae_create_composition`), bring footage in by local path (`ae_import_image` with `path`, which takes video too), and cut with `ae_split_layer` / `ae_trim_layer`. | After Effects has no subtitle track: build each SRT cue as a text layer (`ae_add_text_layer`) timed with `ae_trim_layer`, in the approved font and palette, inside the safe zone. | Native: titles and motion graphics go straight into the edit comp. Leave `premiereGraphics` empty; use the Adobe plan's `afterEffects` section. |
| `davinci-resolve` | No live bridge. Build the timeline with the `fcpxml` tools, then `export_resolve_xml`. The editor imports it in Resolve (File → Import → Timeline). Otherwise give manual steps. | Import the SRT into the Media Pool and drag it onto a subtitle track. | After Effects renders, or the editor's Fusion titles. Leave `premiereGraphics` empty. |

If the platform's route is unavailable, give the editor manual steps for that app and pause. Never claim a change was made without the bridge's result or the editor's confirmation.

## Secondary apps (always available)

| App | Use it for | Route |
| --- | --- | --- |
| After Effects | Motion graphics, animated titles, logo reveals, editable comps | Higgsfield `higgs_bridge` `ae_*` tools. Call `get_host_status` first; if After Effects is not connected, ask the editor to open the Higgsfield panel and press Connect. Load `ae_get_skill('ae-clean-rig')` before any change. On Premiere, apply titles through the Adobe plan's `afterEffects` section. On Final Cut Pro or Resolve, the editor renders the comp (ProRes 4444 with alpha) into the project folder and it's placed as a connected clip or overlay. |
| Photoshop | Thumbnails, stills, cutouts, image cleanup, poster frames | No bridge. Give a precise spec: canvas size from the intake ratio, approved palette and font, layer list, and export format and path in the project folder. The editor builds it in Photoshop. |

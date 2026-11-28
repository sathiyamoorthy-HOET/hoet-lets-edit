# HOET Adobe UXP panels

This folder contains source for two host-specific panels. Premiere Pro inserts MOGRTs from the configured MediaVault path into the active sequence and sets named text controls where Premiere exposes them. After Effects creates a new editable composition in the current project and animates approved title layers with short opacity and position reveals. Neither panel exports, removes items, or copies source media.

## Build and install

Install Adobe UXP Developer Tool and the matching Adobe 2027 applications. Open each extension folder (`premiere/` and `after-effects/`) in UXP Developer Tool and load the matching host plugin. Production packaging creates a separate `.ccx` for each Adobe host. Install both extensions on each editor's machine. The Claude Code plugin is installed separately from the private GitHub marketplace.

1. Run `/hoet-lets-edit:hoet-setup` and save the correct HOET MediaVault path and fonts.
2. Finish intake and both approval gates in `/hoet-lets-edit:lets-edit`.
3. Prepare the `adobe-plan-source.json` file using [the schema](../skills/adobe-uxp/plan-schema.md), then run the `adobe-plan` helper. Only approved MOGRT paths from MediaVault are accepted.
4. Open the matching project in Premiere or After Effects, open the HOET panel, choose the output plan, review its summary, and explicitly confirm the operation.
5. Review the applied graphics, captions, typography, timing, and safe zones in Adobe. Save the project manually.

The HOET setup command records whether each editor has these separate UXP panels installed. If a panel is missing, the editor can still follow the documented manual Premiere/After Effects workflow; a maintainer must package and distribute the `.ccx` before it can be installed.

The UXP panels require Premiere Pro 27.0+ or After Effects 27.0+. They allow panel startup through 27.x, but block project changes after major/minor updates beyond the compatibility matrix. Update instructions are in [`skills/adobe-uxp/compatibility.md`](../skills/adobe-uxp/compatibility.md).

## Current scope and limits

- Premiere plan operations only insert MOGRTs into the active sequence and apply matching editable text controls. The native SRT caption import/style path remains documented as a manual Premiere step.
- After Effects generates new editable title compositions. It does not modify an existing composition, render, or export.
- The Premiere and After Effects panel source is an implementation preview. No new Premiere/After Effects runtime verification or Windows validation was run for this addition.
- AE UXP support and API details are evolving. Read Adobe's current [Premiere UXP docs](https://developer.adobe.com/premiere-pro/uxp/) and [After Effects UXP docs](https://developer.adobe.com/after-effects/uxp/) when preparing releases.

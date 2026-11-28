# Adobe updates and compatibility

The Premiere and After Effects extensions each have their own UXP manifest and version. `adobe-uxp/compatibility.json` is the shared support matrix. The panels read the Adobe host version at startup and disable project mutations outside the declared supported major/minor. The manifests admit 27.x so a newer host can open the panel and show the update notice.

Run `/hoet-lets-edit:adobe-compat-review` after an Adobe major/minor release or a relevant UXP API change to prepare the source update. This is a maintainer workflow, not an automatic Adobe updater: the Adobe extension packages must be reviewed, tested in the host applications, repackaged, and distributed separately from the Claude Code plugin.

When Adobe releases a major or minor host update, or changes a relevant UXP API:

1. Review the official Premiere/After Effects UXP changelog and the minimum-version tags for every API used.
2. Update the host adapter and that host's manifest when APIs or compatibility require it.
3. Verify on Premiere Pro and After Effects for macOS and Windows, then update `supportedMinorThrough` and the matrix. Before packaging, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" adobe-compat-check` to confirm the manifests and runtime guards agree with the matrix.
4. Bump the affected Adobe UXP extension version and the Claude plugin version, document release notes, package one `.ccx` per Adobe host with UXP Developer Tool, and distribute both packages with the Claude plugin release.

Compatibility is pinned to the last deliberately supported minor version. A new Adobe version does not automatically prove that the integration is compatible. The Adobe UXP APIs and After Effects host are evolving, so treat the current source as an implementation preview until host QA is complete.

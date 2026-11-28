---
description: Review Adobe Premiere Pro and After Effects updates for HOET UXP compatibility.
disable-model-invocation: true
---

Review and prepare a HOET Adobe UXP compatibility update. Read `${CLAUDE_PLUGIN_ROOT}/skills/adobe-uxp/compatibility.md`, `adobe-uxp/compatibility.json`, both host manifests and both panel adapters first. Use current official Adobe Premiere Pro and After Effects UXP documentation and changelogs as primary sources. Identify the installed/released Adobe host versions the maintainer wants to support; do not infer that a new host is compatible just because the panel opens.

Compare every Adobe API used by the two adapters against the current official API docs, including its minimum host version and any changed behavior. Summarize the changes and affected files, then update the relevant adapter, manifest ranges, runtime compatibility guards, shared compatibility matrix, and extension/plugin versions. Keep the panels' explicit editor confirmation, project-scope check, idempotency protections, no-delete behavior, and manual-save/review steps. Never advance the supported version or remove the mutation gate solely to make the warning disappear.

Do not claim a release is compatible until the maintainer has loaded and exercised the affected panel in the target Premiere Pro and After Effects versions on macOS and Windows. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" adobe-compat-check` as a source consistency check after edits. Record any host verification still outstanding in `adobe-uxp/compatibility.json` and the release notes. Package one `.ccx` per host using UXP Developer Tool and distribute those packages separately from the Claude Code plugin update. Adobe releases do not automatically patch or publish these extensions.

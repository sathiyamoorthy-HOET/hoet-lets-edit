---
description: Check Git, fonts, the MediaVault path and Premiere Pro 2027 settings.
disable-model-invocation: true
---

Use the existing setup result when called from /hoet-lets-edit:lets-edit. For a standalone invocation, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" setup-check` once. Node.js 22 or newer is required. Relay the Git check and its platform-specific fix if Git is unavailable. On macOS, prompt the editor to run `xcode-select --install`.

Ask for the missing fields in one reply. Use the suggested MediaVault path as an example, then save the editor's actual path. Ask for one or more Google Fonts used by the editor. Have them check Premiere Pro 2027 in About, enable Automatic transcription on import, and enable the South Asian and Middle Eastern text engine in Preferences → Type for Indic rendering. For each project, check its Ingest Settings and turn Copy media on ingest off. Only record settings the editor confirms. The Node helper checks the font inventory; confirm Google Fonts membership using the official catalogue at https://fonts.google.com/. Advise the editor to install any missing families and restart Premiere if needed.

Save the confirmed answers with `node "${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs" setup-save --library ABSOLUTE_PATH --font FAMILY --premiere-2027 --auto-transcribe --south-asian-text`. Repeat `--font` for each supplied family. Omit fields the editor has not confirmed. Use the returned result without running another check. A missing or unreachable required path pauses the workflow until the editor supplies a new value or remounts it. Ask again when they start a new edit.

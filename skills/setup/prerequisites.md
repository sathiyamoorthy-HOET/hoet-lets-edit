# Editor prerequisites and integrations

Run the setup check before starting a new edit. Separate items the helper can inspect on this machine from integrations that need the editor's confirmation. Do not report an item as available just because its instructions or files are in this repository.

| Capability | How availability is known | If unavailable |
| --- | --- | --- |
| Node.js 22+ | Reported by the running helper | Resolve before using helper commands |
| Git (optional) | `setup-check` probes `git --version` | Only needed for GitHub marketplace install/updates; mention the platform-specific fix, never block on it |
| HOET MediaVault | The configured path and `.broll-meta` are checked | Ask the editor to mount/select the correct library; use no automatic library picks while unavailable |
| Approved fonts | Installed-font inventory compared with configured project families | `setup-save --font` / `install-fonts` auto-install missing Google Fonts families; restart Premiere afterwards. Non-Google families: choose an approved installed font |
| FFmpeg | `setup-check` probes `ffmpeg -version` | Required for Whisper transcription; give the install step (`brew install ffmpeg` / `winget install ffmpeg`) |
| whisper.cpp CLI | `setup-check` probes `whisper-cli --help` | Required for transcription; give the install step (`brew install whisper-cpp`; Windows: whisper.cpp release zip on PATH) |
| Whisper model | Saved path, else the default `~/.hoet/models/ggml-small.bin` | Downloaded automatically on first transcription; no editor action |
| Premiere Pro MCP bridge | Live: `verify_premiere_connection` in the current session | Required (local only, never the Higgsfield bridge). Not installed: run `install-premiere-mcp` (approved automatic install, default C:\Tools\premiere-pro-mcp / ~/Tools/premiere-pro-mcp). Otherwise relay its `nextStep` |
| After Effects scripting | Live: `ae-run` with a one-line script returning `app.version` | Ask the editor to open After Effects, close any dialog and tick Allow Scripts to Write Files and Access Network; otherwise give manual After Effects steps |
| Stock, media generation, or other Claude connectors | Availability depends on connectors enabled in the current Claude session | Check only when the selected recipe needs the service; name the missing integration and offer the approved fallback |

Before a recipe invokes an optional capability, compare it with this inventory. If its status is `not-confirmed` or stale, ask the editor when it's needed. Adobe bridges are detected live each session; nothing about them is saved in setup. Never install software, Adobe extensions, or remote connectors (Google Fonts via the helper and the Premiere MCP via `install-premiere-mcp` are the approved exceptions) without the editor/maintainer's own installation process.

# Editor prerequisites and integrations

Run the setup check before starting a new edit. Separate items the helper can inspect on this machine from integrations that need the editor's confirmation. Do not report an item as available just because its instructions or files are in this repository.

| Capability | How availability is known | If unavailable |
| --- | --- | --- |
| Node.js 22+ | Reported by the running helper | Resolve before using helper commands |
| Git | `setup-check` probes `git --version` | Give the platform-specific install guidance |
| HOET MediaVault | The configured path and `.broll-meta` are checked | Ask the editor to mount/select the correct library; use no automatic library picks while unavailable |
| Approved fonts | Installed-font inventory compared with configured project families | Identify missing families; install/restart Premiere or choose an approved installed font |
| FFmpeg | `setup-check` probes `ffmpeg -version` | Needed for local Whisper transcription; accept a reviewed transcript/SRT instead |
| whisper.cpp CLI | `setup-check` probes `whisper-cli --help` | Needed for local Whisper transcription; accept a reviewed transcript/SRT instead |
| Whisper model | Configured local model path is checked | Needed only for local transcription; ask for a valid local multilingual model or use a reviewed transcript/SRT |
| HOET Premiere / After Effects UXP panels | Last status explicitly confirmed by the editor in setup; this cannot be reliably inferred from the Claude plugin | If absent, use Adobe's manual workflow and tell the maintainer the `.ccx` package is missing |
| Stock, media generation, or other Claude connectors | Availability depends on connectors enabled in the current Claude session | Check only when the selected recipe needs the service; name the missing integration and offer the approved fallback |

Before a recipe invokes an optional capability, compare it with this inventory. If its status is `not-confirmed` or stale, ask the editor when it's needed. Record Adobe panel status with `setup-save --adobe-panels both|premiere|after-effects|none|unknown`. These saved statuses are a machine setup record, not live detection. Reconfirm them after an extension install or update. Never install software, Adobe extensions, fonts, or remote connectors without the editor/maintainer's own installation process.

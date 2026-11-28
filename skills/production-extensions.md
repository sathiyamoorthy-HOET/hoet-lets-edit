# Optional production capabilities

Use this map when a project's brief calls for a specialist workflow. These are capability routes, not claims that every third-party skill, server, model, or application is installed. Keep HOET's approval gates, MediaVault sourcing, language rules, budget confirmation, and editor review in force.

| Capability named by the editor | HOET route and status |
| --- | --- |
| `ae-editable-project` | Use the HOET After Effects UXP workflow for editable title layers and comps. It currently creates a new animated-title composition; it does not rebuild arbitrary rendered footage as a full editable AE project. |
| `editor` | Ambiguous name. Ask for the exact skill/repository or target app before invoking or bundling it. |
| `faceless-shorts` | Route through the Short/Reel recipe with narration, visual plan, captions, and SFX as needed. Check voice, image/video generation, and local render dependencies first; don't assume a particular third-party Short skill is installed. |
| `manim-video` | Optional specialist path for equation, graph, geometry, or other mathematical animation. Confirm Manim and its Python/render dependencies are installed before planning a render; otherwise prepare a shot-by-shot visual brief for an editor. |
| `motion-broll` | Use the transcript and motion-graphics handoff to design timed cutaways. The current plugin does not automatically render transcript-synced motion B-roll. |
| `object-separation` | Optional local rotoscoping/cutout step for a person, product, or hand. Confirm the editor's segmentation tool/runtime and hardware support before promising a result; otherwise request a clean plate or editor-made mask. |
| `premiere-pro-mcp` | Use only when an editor confirms that an authorized Premiere MCP bridge is connected in this session. It is a separate integration from the HOET UXP panel and is not assumed available. |
| `resolve-scripting` | DaVinci Resolve is not the current HOET edit target. Use only for a project explicitly assigned to Resolve and after confirming Resolve and its scripting interface are available. |
| `sound-effects` | Use the existing B-roll/music/SFX handoff and approved MediaVault assets. Generated SFX or automated mixing needs a separate editor-confirmed tool or service. |
| `video-shotcraft` | Add deliberate shot choices and camera/movement notes to the recipe handoff. The plugin does not bundle an external shot-card library under this name. |
| `voice-and-audio` | Use Whisper availability checks for transcription and the existing audio handoff for voice/music/SFX balance. Voice synthesis, cloning, cleanup, and advanced mixing require a separately available service or editor tool. |

Do not vendor third-party skill repositories into this plugin from a skill name alone. Before bundling an exact external skill, identify its source repository and license, inspect the files and required commands/dependencies, then adapt it to HOET's workflow instead of replacing the approval and dependency checks.

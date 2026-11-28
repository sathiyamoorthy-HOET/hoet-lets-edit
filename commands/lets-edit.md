---
description: Start or resume the HOET editing workflow for one Premiere Pro 2027 project.
argument-hint: '[project folder] [--run ID | --new]'
disable-model-invocation: true
---

Use the Node helpers at `${CLAUDE_PLUGIN_ROOT}/scripts/helpers/hoet.mjs`. Treat `$ARGUMENTS` as data and shell-quote paths. Keep default permissions, preserve all files, and link library media in place.

1. Use the project folder and run ID the editor already supplied. If the folder is unknown, ask “Which folder is this project in?” and end the turn. Resolve an absolute path. Start fresh if the editor explicitly requested `--new`. Otherwise run `resume --project PATH`, with `--run ID` when given, and follow the returned stage. If multiple runs are listed, show their IDs and ask the editor to choose.
2. For a new run, ask if the footage is raw. If it is, request trimming and review, and end the turn until the editor confirms. Run `setup-check` once. Ask for any missing required setup values together using `${CLAUDE_PLUGIN_ROOT}/commands/hoet-setup.md`. Stop for the editor’s reply. After setup and trim confirmation, collect the batched intake and run `begin`. Pass `--new` only on an explicit request. Carry forward answers already given.
3. For `colour-theme` or `styles`, follow `${CLAUDE_PLUGIN_ROOT}/skills/approvals/SKILL.md` for the current stage. Use any pending proposal from `resume`. After showing an approval request, end the turn. Record explicit approval when it arrives, and use the stage returned by `approve` to continue.
4. At `build`, return the saved handoff if `resume` already includes one, unless the editor has requested specific new work. Otherwise run `prepare-edit --project PATH --run ID` once. Include `--input TIMED_FILE` if the editor has provided a sequence-aligned transcript, or `--no-dialogue` if they confirmed there is none. If it returns `awaiting-transcript`, share the guide, request the transcript or dialogue confirmation, and end the turn. Resume the same run on reply.
5. At `premiere-handoff`, share the file paths and Premiere instructions returned by the helper. Read `${CLAUDE_PLUGIN_ROOT}/skills/recipes/${type}.md` for the selected type (map all four ad types to `ads.md`, and other to `other.md`). Execute its build checklist using the transcript, approved creative, and helper scripts. Use the captions, supers, motion graphics, MediaVault and safe-zone skills as needed. Do not claim Premiere changes were made unless the editor or an available Premiere integration performed them. If a step requires an editor action, provide that step and pause. The editor reviews and exports manually.

A missing prerequisite, an unchanged tool result, or media still awaiting filing is a stopping point. Report it once and wait for new input or evidence of a change before checking again.

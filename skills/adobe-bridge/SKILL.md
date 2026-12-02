---
name: adobe-bridge
description: Prepare an approved, project-bound plan and apply it through the Premiere MCP bridge and direct After Effects scripting.
---

Use only after `/hoet:edit` has recorded both required approvals. Create a project-local JSON plan source using the exact approved text, palette, font, selected MediaVault MOGRT paths, timing, and composition dimensions. Template paths must be from the configured MediaVault Templates category. Do not copy template or media files. Run the `adobe-plan` helper to attach the saved approval records and validate the project/run scope. Apply `premiereGraphics` through the Premiere Pro MCP bridge (`premiere-pro` server; call `verify_premiere_connection` first and stop with its `nextStep` if it fails), without asking for confirmation (the two style approvals already cover it), using only the template paths and text in the plan. Apply `afterEffects` titles through direct ExtendScript, no bridge panel: write a project-local `.jsx` and run it with `ae-run --script FILE.jsx`; it returns the script's last value, so end each script with a short status string. Never ask the editor to connect the Higgsfield panel (build editable text/shape layers, one precomp per title), creating a new editable composition with the plan's titles, palette and font. Before changing either app, confirm the open project matches the plan's `projectRoot`. Save the Premiere project with `save_project` when done; the editor reviews the finished sequence and exports.

Read the [plan schema](plan-schema.md) when writing a source file.

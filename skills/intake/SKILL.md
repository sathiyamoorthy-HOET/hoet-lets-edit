---
description: Collect the complete editing brief in a single form after the footage is ready.
user-invocable: false
---

Send [form.md](form.md) as one message. Let the editor answer with option names and short values. Ask for any missing required values together. Treat a missing optional reference as skipped. Validate chosen fonts via `check-fonts --font FAMILY` (repeat the flag) and check the families against Google Fonts. Then write the form answers as JSON under the project folder and use `begin --project PATH --intake FILE` with the schema in [form.md](form.md). Keep the returned run ID and directory. Ask about aspect ratio and the caption options every time.

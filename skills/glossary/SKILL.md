---
description: Apply HOET spelling and rupee formatting to transcripts, captions and screen text.
user-invocable: false
---

Read `${CLAUDE_PLUGIN_ROOT}/glossary/terms.csv` before writing on-screen text. Run `glossary-fix --project PATH --input FILE --out NEW_FILE` for project-local text files or SRT; omit `--out` to preview the result. The caption builder also loads the same glossary. The helper merges local editor additions and formats `Rs. 999`, `999/-` and `rupees 999` as `₹999`. Recheck any text after applying a caption case conversion so exact brand casing survives.

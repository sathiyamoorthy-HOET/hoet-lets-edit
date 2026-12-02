---
description: Use HOET's bundled brand/app logo PNGs whenever content mentions a tool, platform or company (AI tools, social apps, OS, NASA/ISRO).
user-invocable: false
---

Bundled logos live in `${CLAUDE_PLUGIN_ROOT}/assets/logos/<name>.png` (kebab-case, e.g. `chatgpt.png`, `google-gemini.png`, `youtube.png`, `x-com.png`). When a script, caption, super, B-roll or motion beat names a brand, run `ls "${CLAUDE_PLUGIN_ROOT}/assets/logos"` and use the matching file before searching stock, press kits or Simple Icons. Copy it into the project folder (e.g. `motion/inputs/` or `public/logos/`) rather than linking the plugin path, so the project survives plugin updates. Never recolour, distort or redraw a bundled logo. If no file matches, fall back to the brand's official press kit and tell the editor which logo was missing.

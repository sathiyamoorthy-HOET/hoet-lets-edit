# HOET edit brief

Reply to this form once. Use “skip” for optional references and “none” where appropriate for CTA, highlights or emoji.

| Field | Options or answer |
| --- | --- |
| Video type | Ad: new, re-edit, motion graphic or hook change / Short or Reel / Long-form / Podcast / Testimonial / Teaser / Other |
| Brand or channel | be10X / Aditya Kachave / Aditya Goenka / Other |
| Aspect ratio | 9:16 / 16:9 / 1:1 / 4:5 |
| Language | English / Hindi / Telugu / Kannada / Malayalam / Tamil / Hinglish / Tanglish / Kanglish / Tenglish |
| Script | Roman / Native. Choose Roman for English and code-mixed languages. |
| Duration, source files and CTA | Duration in seconds, paths under this project folder, intended call to action |
| Placement | For an ad, include placement and whether a disclaimer is required. For a site-only 9:16 video, specify HOET site. |
| Google Fonts and colours | Font families and desired palette or references |
| Captions | Style, case (as spoken / sentence / uppercase / lowercase), highlighting, emoji, and any split-screen position or protected phrases |
| Optional references | Caption style, super style, motion-graphics style and B-roll style. Each may be a screenshot, video, template, link or skip. |
| Project settings | Confirm Copy media on ingest is off and only you are editing this project file. |

Save the answers to a new project-local JSON file, then pass it to `begin`. Use these fields:

- `type` is one of `ad-new`, `ad-re-edit`, `ad-motion-graphic`, `ad-hook-change`, `short-reel`, `long-form`, `podcast`, `testimonial`, `teaser`, `other`.
- `brand`, `ratio`, `language`, `script`, `cta`, `colours` are strings. Use `Roman` or `Native` exactly.
- `durationSeconds` is a number. `sources` and `fonts` are lists of strings. `footage` is `already-trimmed` or `trimmed-and-reviewed`.
- `ingestCopyOff` and `soleEditor` are booleans confirmed by the editor.
- `captions` contains `style`, `case`, `highlight` and `emoji`. Case values are `as-spoken`, `sentence`, `upper`, `lower`.
- `captions.protectedPhrases` can list names or word pairs to keep together. `disclaimer` is a boolean. `placement` can be `meta` or `hoet-site`.
- `references` can contain `caption`, `super`, `motionGraphics` and `broll` as strings. Omit skipped references.

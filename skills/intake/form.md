# HOET edit brief

Ask with the `AskUserQuestion` tool, in three rounds. Every question gets real options plus a last option labelled `Not sure – use suggestion`, so every question is optional. `Other` is added automatically for typed answers, so never add it yourself.

Write for a busy editor, not an engineer:
- **Labels** are 1–4 plain words (“Short or Reel”, not “short-reel”).
- **Descriptions** say what the choice means for the edit in one short sentence. No file specs, bitrates or pixel sizes.
- **Mark the suggested option** (always the first one). Use ` (From clip)` for things measured from the file (ratio, spoken language), ` (From reference)` for things read from the editor's reference, and ` (Suggested)` for anything else you inferred. Add the reason in plain words at the start of its description, e.g. “Your clip is vertical.”
- **The last option** is `Not sure – use suggestion`, with the description “I'll go with <suggested option>.”

## Not asked (fixed by HOET)

Don't ask these; `begin` fills them in:
- One editor per project. Media linked in place: just remind in one line, “Keep Copy media on ingest off in Premiere's Ingest Settings.”
- Brand: not asked yet (brand guidelines will be added later). Fill `brand` only when the clip or file name clearly names one, e.g. Aditya Kachave (this keeps their 1080p AI rule); otherwise leave it out.
- Script: always Roman, English (Latin) fonts only.
- Placement and disclaimer: every video fits both the Meta and YouTube safe zones. The editor adds any disclaimer and the CTA by hand.
- Colours: proposed from the clip at the approval gate (no brand palette yet).
- Caption case: as spoken (house default). Highlight: you choose key words from the footage. Emoji: never; use icons.
- Duration: no target. Set `durationSeconds` to the measured clip length.

## Round 1: Setup

| Header | Question | Options |
| --- | --- | --- |
| Platform | Which app will you edit in? | Premiere Pro (Recommended) · After Effects · Final Cut Pro · Not sure – use suggestion. Use Other for DaVinci Resolve. |
| Video type | What are you making? | Ad · Short or Reel · Long-form video · Not sure – use suggestion. Podcast, testimonial and teaser go through Other. |
| Ratio | Which aspect ratio? | Detected ratio plus the two likeliest of 9:16 / 16:9 / 1:1 / 4:5 · Not sure – use suggestion |
| References | Any style references to send? (multiSelect) | Caption · Super · Motion graphics · B-roll. Selecting nothing skips them all. |

Pre-select the platform from the clip's folder when it holds a `.prproj`, `.fcpbundle`/`.fcpxml`, `.aep` or `.drp`, and mark it (From clip).

**References:** for each one chosen, ask in one plain message for the screenshot, video, template or link, and end the turn. Read one frame per visual reference. Use what you see to pre-select the matching options in Rounds 2 and 3 (mark them `(From reference)`), so the editor only has to approve.

## Round 2: Speech and fonts

Fonts are named **Primary** (main usage: most caption and body text; CLI `--body`) and **Highlight** (highlighted key words, titles, numbers; CLI `--heading`). First pick 5 highlight fonts and 5 primary fonts from Google Fonts. Montserrat is always H1 (house font); the body fonts pair with it, all Latin, suited to the video's content and mood (from the speech sample, video type and any reference). Put the best match first in each group. Run:

`style-samples --project PATH --kind fonts --text "LINE" --heading F1 … --heading F5 --body F1 … --body F5`

`LINE` is a real line from the speech sample, at most 20 characters. The helper opens the sample page in the browser; say “I've opened the font samples.” Then ask:

| Header | Question | Options |
| --- | --- | --- |
| Language | What language is spoken? | Detected language (From clip), then its two closest neighbours, e.g. Tanglish / Tamil / English · Not sure – use suggestion |
| Retakes | Should I remove repeated lines and retakes? | Yes – find and cut them · No – footage is already clean · Not sure – use suggestion. Suggest Yes when the speech sample repeats a line. |
| Highlight font | Which highlight font for key words and titles (H1–H5 on the sample page)? | H1–H4 as `H1 · Font name` · Not sure – use suggestion. Description: “Type H5 in Other to pick the fifth.” |
| Primary font | Which primary font for most text (P1–P5)? | P1–P4 as `P1 · Font name` · Not sure – use suggestion. Description: “Type P5 in Other to pick the fifth.” |

Language is the spoken language; it sets transcription and caption spelling, not the font.

## Round 3: Captions, supers and motion graphics

One animated sample page with all sections (captions, supers, icon style, graphics style, button style, backgrounds, motion graphics), using the chosen primary font (most text) and highlight font (key words, titles). Pick one real line from the speech sample (up to 20 characters) and its key word, with the key word in the middle. Run it once, then say “I've opened the style samples.”

`style-samples --project PATH --kind all --clip MAIN_CLIP --ratio RATIO --heading HEADING_FONT --body BODY_FONT --text "LINE" --key "KEY" --items "A,B,C"`

`--items` lists what the script mentions that could be shown as cards (tools, brands, companies, features, steps), up to 8, comma-separated, e.g. `LinkedIn,Naukri,ChatGPT`. It sets how many flip and orbit cards appear and their labels. Omit it when the script names nothing (3 placeholder cards). In the build, each card uses the real logo file, an icon or an image, as the picked style shows.

The page opens in 9:16 view with the Mono grey theme by default; pass `--ratio` to open another view. Every collection has 11, 22 or 33 options so rows stay full.

`--kind captions`, `supers` or `motion` still open a single section when the editor wants to look again at just one. Supers sit below the speaker's face and above the captions.

The page has a heading-font and body-font picker at the top, each with a style picker next to it (the font's real styles, e.g. Thin…Black and italics), that restyles it live. The font lists are the editor's own installed English fonts (Fonts folder + Adobe Fonts; no trial/demo/personal-use or non-Latin fonts), cached in `~/.hoet/local-fonts.json`; pass `--refresh-fonts` after installing fonts. The 20 popular Google Fonts are only the fallback when none are found; if the editor names a different pair, update `fonts` and install them with `install-fonts`. Each grabs one frame of the editor's talking-head clip (needs FFmpeg; without it the cards use a plain background).
- **Captions (1–22):** one-line, simple captions with at most one background (never a box, pill, ring or marker per word). The active word is shown by colour, glow or brightness, or each word arrives as it is spoken (instantly at full opacity, pop, rise from the bottom, fade, slide, blur); also a centred typewriter (letters type in and the line grows from the centre, pushing typed text left), typewriter line, underline sweep, karaoke fill, dark or glass bar.
- **Supers (1–55):** one per look; words appear one by one in spoken order, synced to the voice-over (the build times each word from the transcript's word timings). The arrangement (stack, key first, inline, left stack, big key) is not a choice: pick it per super from its words (each sample card cycles through them). Looks, style ref Envato After Effects text templates: clean, soft glow, neon tube, neon outline, gradient fill, chromatic blur, liquid glass card, glass pill, chrome, light sweep.
- **Icon style (ICO-01…11, single choice):** one style for every icon in the video: line, bold line, filled, duotone, glass tile, neon line, circle badge, solid tile, gradient tile, ring outline, sticker. Never emoji.
- **Graphics style (GFX-01…11, single choice):** one design for every motion graphic — charts, stats, callouts, labels, name tags, quote cards and progress bars, which all match the chosen design (icons have their own choice): minimal line, bold flat bars, glass card, neon line, gradient bars, 3D bars, pictogram dots, blueprint grid, paper card, horizontal pills, donut rings. Add charts in the edit only when the script has numbers to show, always in this style.
- **Button style (BTN-01…11, single choice):** one look for every button or CTA: solid, outline, glass, gradient pill, 3D press, neon outline, arrow circle, white + arrow, text link, shine sweep, sticker. The editor writes the CTA text.
- **Motion graphics:** background BG1–BG22 (solid, linear, radial glow, mesh, aurora, horizon arc, grid, dot grid, perspective grid, blueprint, liquid glass panels, grain; animated: flowing waves, soft blobs, rising particles, pulse rings, light beam, starfield, light sweep, dot wave, glow corners, orbiting glows) with palettes A–H or the editor's own three colours (colour pickers on the page). Showcase motions SH-01…33 (style ref Jitter Orbit templates): flip cards first, one card per `--items` entry (SH-01…11: images, icons, logos, grid, vertical, column, cascade, reveal), then orbiting cards (around a title, phone or labels; wheel, double, vertical), 3D cylinder and step carousels, deck shuffle, fan, spiral, marquees and showreel columns, grid wave, tunnel zoom, photo drop. No blur effects (editor dropped them). Also, 11 each (style refs Jitter Bold Color List, Stacked Cards): lists LI-01…11 (one row per `--items` entry: colour bars, swatch row, numbered, pills, checks, side tabs, ranked bars, tags, timeline, overlap cards, glass arrow rows), stacked cards ST-01…11 (cards build up one by one, one per `--items` entry, shown like the showcase cards with a picture and a label: shuffle, fan, cascade, peel, tilt, polaroid, swipe, 3D depth, spread to row, slide up, rotating).

Every card has a code (CAP-01…22, SUP-01…55, ICO-01…11 (single choice), GFX-01…11 (single choice), BTN-01…11 (single choice), BG-01…22, SH-01…33, LI-01…11, ST-01…11, one palette PAL-A…V (22 themes in a scrolling row) or PAL-#hex,#hex,#hex (single choice; Mono grey PAL-G is the default), fonts FONT-Primary+Highlight, e.g. FONT-Poppins+Montserrat). Each preview has a tick box on its top-right corner; ticking (several per category allowed) builds the picks line, and the Copy picks button copies it, e.g. `HOET picks: CAP-04, CAP-07 · SUP-12 · FONT-Anton+Inter`. Several codes in one category mean the editor wants those options mixed in the video; ask which goes where only if it isn't obvious; the `styles` list printed by `style-samples` maps each code to its name. Each category shows full rows (at least 8 cards) with a Show all button. Tell the editor: “Tick the ones you like, press Copy picks and paste the line here.” Pasted codes answer those questions directly: record them and ask only what is still missing.

Otherwise ask one `AskUserQuestion` call with three questions (options use the codes, e.g. `CAP-04 · Active word colour`):

| Header | Question | Options |
| --- | --- | --- |
| Captions | Which caption style (1–14)? | Your three best matches as `4 · Active word colour` · Not sure – use suggestion. Description: “Type any number 1–14 in Other.” |
| Supers | Which super style (1–50)? | Your three best matches as `17 · Neon tube · Key first` · Not sure – use suggestion. Description: “Type any number 1–50 in Other.” |
| MG plain | Motion graphics without images: background, palette and style? | Three combos as `BG4 · C · M9` · Not sure – use suggestion. Description: “Type e.g. BG7 · B · M4, or your hex codes, in Other.” |

With a reference, the closest option comes first, marked (From reference). Protected phrases (names to keep together): pre-fill from names in the speech sample and mention them in the Captions description; the editor corrects them through `Other`. In the build, you choose one key word per caption from the footage. The palette picked here seeds the colour proposal at the approval gate.

## Intake JSON

Save the answers to a new project-local JSON file, then pass it to `begin`. Fields:

- `type`: `short-reel`, `long-form`, `podcast`, `testimonial`, `teaser`, `other`, or `ad-new` for any ad.
- `platform`: `premiere-pro`, `after-effects`, `final-cut-pro` or `davinci-resolve` (Not sure → `premiere-pro`). Route the edit with [platforms](../platforms.md).
- `ratio`, `language` are strings. `durationSeconds` is the measured clip length.
- `sources` is the list of clip paths. `fonts` is `[primaryFont, highlightFont]` (installed by `install-fonts` when missing).
- `footage` is `already-trimmed` (Retakes: No) or `trimmed-and-reviewed` (Retakes: Yes). `trimRetakes` is a boolean from the Retakes answer.
- `captions.style` is the chosen caption name, e.g. `Active word colour`. `captions.protectedPhrases` can list names or word pairs to keep together.
- `picks` records the editor's pasted codes, each mapped to its name with the `styles` list from `style-samples`:
  `{ "captions": ["CAP-04"], "supers": ["SUP-12"], "icon": "ICO-05", "graphics": "GFX-03", "button": "BTN-02", "backgrounds": ["BG-13"], "showcase": ["SH-01"], "lists": ["LI-11"], "stacks": ["ST-04"], "palette": "PAL-G" or ["#hex", "#hex", "#hex"], "fonts": { "primary": "Poppins", "highlight": "Montserrat" }, "items": ["LinkedIn", "Naukri"] }`.
  Icon, graphics, button and palette are single choices; the others may list several (mix them in the video). `items` are the things the script mentions, used for flip cards, lists and stacked cards.
- `references` can contain `caption`, `super`, `motionGraphics` and `broll` as strings. Omit skipped references.
- Optional: `brand` (only when clearly named in the clip).

---
name: supers
description: Build supers in After Effects as editable MOGRTs with a big key word, fitted to the safe zone, and place them in Premiere.
---

Use the approved palette, font, style proposal, and transcript. Supers are graphics, never caption text. Keep each super to two lines, emphasize only key words, place it at the top or bottom of the safe zone, and keep it clear of captions and other graphics. Avoid repeating words shown in the caption in the same frame. **Key word (required):** every super has one main key word or phrase, the thing the viewer must remember: a price (₹9), number or stat (11 hours, 14), time or result (2pm), or the emotional word (dread). The `ae-supers` helper sets it on its own line about 1.9× bigger, in the highlight font and accent colour; the other words stay in the primary font in white. Keep supers short (≤ 6 words) so the key reads first.

**Placement from the footage (required):** never over a face. `ae-supers` detects faces in the source clip at each super's in, middle and out (macOS Vision, built in) and puts the super in the larger free band of the safe zone above the head or below the chin, keeping the bottom of the zone for captions. It scales the super to fit that band and the zone width, and fails if anything ends outside the safe zone (ads keep the bottom 40% clear). If faces can't be detected (Windows), look at each super's frame yourself and set `"band": [top, bottom]` in px. Pass `footage`/`footageOffset` in `supers.json` when the sequence doesn't start at source 0.

**No caption repeats:** a super must add something the caption doesn't say at that moment. `ae-supers` warns when a super repeats its overlapping caption; reword it (key word plus a short label, e.g. "₹9 / for 3 hours") rather than copying the spoken line.

**Check:** after placing, `export_frame` the Premiere sequence at each super's middle, overlay the safe-zone guide and look: no text on a face, everything inside the zone, nothing under captions. Act on every `warnings` entry before saving.

**Output:** ONE template per project, `Graphics/Templates/<brand> Super.mogrt`, built in the approved fonts, colours and look. Fields: `Line 1`, `Key`, `Line 2` (a single space leaves a line empty). Options: `Centre Y`, `Max height`, `Scale %`, `Key size %`, `Seconds per word`, `Text colour`, `Key colour`. Its expressions stack the lines, fit the block inside the safe-zone width and `Max height`, and reveal the words in spoken order; the intro and fade-out are protected, so any clip length works. Every super on V2 is an instance of this template with its own field values. Never export a MOGRT per title. Never render supers to video. Never claim a graphic was inserted unless a verified Premiere integration did so.

Follow [the supers handoff](handoff.md) for the editor checklist.

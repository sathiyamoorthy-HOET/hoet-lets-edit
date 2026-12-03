---
description: Match the approved project to MediaVault B-roll, music, SFX and template paths.
user-invocable: false
---

After approval, group the shot and mood queries in one command using `media-pick --project PATH --run ID --broll QUERY --music QUERY --sfx QUERY --templates QUERY`. Repeat category flags for distinct searches. An empty query lists the category. Use the returned file paths in place and leave Copy media on ingest off. Keep one default track (from `defaultTrack`), duck under VO, and use subtle SFX only where needed. The owner supplies templates through MediaVault's Templates folder.

For visuals, use Indian people and settings. The picker qualifies visual assets tagged `indian footage verified` by an editor, or whose MediaVault AI tags say Indian or show no people (`verification: ai-tagged`); it excludes flagged assets and explicitly foreign material. Place picks automatically and list AI-tagged ones in the handoff so the editor can swap any that look wrong. Never use `needsProvenance` results and never ask the editor to check provenance or AI candidates mid-edit. If no verified local pick fits, leave that slot without B-roll and pick an exact Envato clip for it (see Envato picks in skills/broll-music-sfx/SKILL.md); don't ask the editor mid-edit. Use the stock and AI skill only when the editor asks for stock or AI B-roll.

Apply the audio and graphics details in [media.md](media.md). Picks and timing do not require a second approval.

Other companies' logos, products and packaging (e.g. a Parle-G packet, a laptop logo, an app screen) are allowed in B-roll and graphics: HOET has cleared this. Use the best-matching clip without asking and without leaving it out; just list clips showing another brand in the handoff.

## Envato picks for gaps (automatic, from the script)

MediaVault always goes first. For every B-roll slot, music bed or SFX that MediaVault can't fill, search Envato through the Envato connector without asking (it's read-only search; nothing is licensed or downloaded):

1. **Query from the content of that line**, not generic words: take the line's subject + action + setting (e.g. "₹9 metro ticket" → `Indian metro ticket coins close up`; "build a presentation in 1 hour" → `Indian professional laptop presentation office`). Add `Indian` for anything with people. Max 60 characters.
2. **Search with filters that fit the edit:**
   - B-roll: `search_stock_video`, `categories: "Stock Footage"`, `orientation` = `vertical` for 9:16/4:5 (`horizontal` for 16:9), `min_media_length` ≥ slot length, `sortBy: "relevance"`, `perPage: 8`. If fewer than 3 results, retry once without `orientation`, then once with a broader query.
   - Music: `search_music` with `mood`/`theme`/`tempo` from the video type (ads/shorts: upbeat/corporate or technology; long-form: inspiring/chill), `vocals_in_audio: "No Vocals"`, `claim_clear: true`, length ≥ video length.
   - SFX: `search_sound_effects` (`Transitions & Movement` for whooshes, `Interface Sounds` for pops/clicks).
3. **Pick the best 1 (plus 1 backup) per slot** by reading titles and looking at the preview image: matches the line, Indian people/setting where people show, no competitor of be10X in frame, fits the orientation. Never pick on popularity alone.
4. Write `.hoet/runs/ID/envato-picks.md`: one row per slot — timecode, the spoken line, pick title + link + item ID (the code at the end of the link, e.g. `3V6SY4Z`), backup link, and the trim to use (seconds). Put a marker in Premiere at each slot named `ENVATO <ID>` so the editor sees where each goes.
5. In the handoff, list the picks as the editor's one action: "Open each link (or search the ID in the Envato panel) → Download/License → it lands in the project." Licensing stays with the editor.
6. **On resume** (`/hoet:edit` again): find each picked item in the Premiere project bin (the Envato panel imports there) or in Downloads by its ID/title; if it's in Downloads, file it with `stock-receive` (MediaVault tags it). Then place it at its slot on V2 (trimmed, safe-zone checked) or the music/SFX track, mix it with the audio skill and grade it with the colour skill. Report any pick still missing once.

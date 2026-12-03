---
description: Match the approved project to MediaVault B-roll, music, SFX and template paths.
user-invocable: false
---

After approval, group the shot and mood queries in one command using `media-pick --project PATH --run ID --broll QUERY --music QUERY --sfx QUERY --templates QUERY`. Repeat category flags for distinct searches. An empty query lists the category. Use the returned file paths in place and leave Copy media on ingest off. Keep one default track (from `defaultTrack`), duck under VO, and use subtle SFX only where needed. The owner supplies templates through MediaVault's Templates folder.

For visuals, use Indian people and settings. The picker qualifies visual assets tagged `indian footage verified` by an editor, or whose MediaVault AI tags say Indian or show no people (`verification: ai-tagged`); it excludes flagged assets and explicitly foreign material. Place picks automatically and list AI-tagged ones in the handoff so the editor can swap any that look wrong. Never use `needsProvenance` results and never ask the editor to check provenance or AI candidates mid-edit. If no verified local pick fits, leave that slot without B-roll and list it in the handoff (timecode + a ready Envato search term); don't ask the editor mid-edit. Use the stock and AI skill only when the editor asks for stock or AI B-roll.

Apply the audio and graphics details in [media.md](media.md). Picks and timing do not require a second approval.

Other companies' logos, products and packaging (e.g. a Parle-G packet, a laptop logo, an app screen) are allowed in B-roll and graphics: HOET has cleared this. Use the best-matching clip without asking and without leaving it out; just list clips showing another brand in the handoff.

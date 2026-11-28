# Timeline inventory

Create JSON with `width`, `height`, actual `durationMs`, `complete` and `elements`. Use sequence pixels with the origin at top left. Each visible element has `id`, `kind` (`caption`, `super`, `logo` or `graphic`), `x`, `y`, `width`, `height`, `startMs` and `endMs`. For captions and supers include the visible `text`. Use multiple entries for moving elements, with a swept bounding box over each relevant interval. Set `complete` to true after checking all tracks. Review centring, split-screen clearance and super placement against the guide.

Choose `endScreenSeconds` between 5 and 20 for YouTube sequences of at least 25 s. The helper reserves 5 s when unspecified. Use `endScreen: true` for a graphic intended only for that interval.

The Meta/HOET ad profile uses 14% top, 35% bottom and 6% sides. Set `disclaimer: true` in the intake for the 40% ad bottom margin. For other 9:16 work, the site baseline applies unless `placement` is `meta` or the project is a Short/Reel. Set `placement: "hoet-site"` for a site-only Short/Reel. The YouTube 16:9 profile uses a conservative rectangle inside the Google horizontal overlay. Ratios and placements without a specific HOET profile use a 10% title margin per edge.

The check covers the supplied timeline inventory. Measure actual visible bounds in Premiere, including outline, translation, and the full motion of each element.

Supply the exact SRT imported into Premiere as `--captions` to ensure the inventory covers every visible cue. Use one inventory entry per caption cue. For a moving caption, record its swept bounding box across that cue. Include the sequence `fps` as a number to allow up to one frame of rounding in the start and end times. The check allows one millisecond when `fps` is omitted.

[Meta Reels ad guidance](https://business-auth.facebook.com/business/ads-guide/update/video/instagram-reels/outcome-sales?locale=en_GB) · [Google safe-zone PDF](https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf) · [YouTube end screens](https://support.google.com/youtube/answer/6388789)

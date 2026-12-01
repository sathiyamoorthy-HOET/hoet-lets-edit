#!/usr/bin/env bash
# Encode captured PNG frames to an MP4 and mux the voiceover from a source clip.
#
# Usage:
#   bash encode.sh <frames_dir> <audio_src> <out.mp4> [fps]
#
#   frames_dir : directory of zero-padded PNGs (00000.png ...)
#   audio_src  : any media file whose audio track is the VO (e.g. the source .mp4)
#   out.mp4    : output path
#   fps        : frames per second (default 24, must match capture fps)
#
# Produces H.264 / yuv420p / faststart video with AAC audio, trimmed to the
# shorter of the two streams.
set -euo pipefail
FRAMES="$1"; AUDIO="$2"; OUT="$3"; FPS="${4:-24}"

ffmpeg -y -framerate "$FPS" -i "$FRAMES/%05d.png" -i "$AUDIO" \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"

echo "wrote $OUT"

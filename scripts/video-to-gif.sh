#!/usr/bin/env bash
# Converts the hero recording made by tests/media/capture.spec.ts into README-ready
# formats. Called by `npm run media` after Playwright finishes.
#
#   docs/media/hero.webm  →  docs/media/hero.gif  (README hero, < 5 MB target)
#                         →  docs/media/hero.mp4  (HD version; drag it into a GitHub
#                                                  issue/PR/release editor to get an
#                                                  inline video player URL)
set -euo pipefail

cd "$(dirname "$0")/.."
SRC=docs/media/hero.webm
GIF=docs/media/hero.gif
MP4=docs/media/hero.mp4

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "✖ ffmpeg not found — install it (apt install ffmpeg / brew install ffmpeg) to build $GIF." >&2
  exit 1
fi
if [[ ! -f "$SRC" ]]; then
  echo "✖ $SRC not found — run the media spec first (npm run media)." >&2
  exit 1
fi

# Playwright starts recording on a blank page; skip the first half-second.
TRIM=(-ss 0.5)

# Two-pass palette: far better colours (and a smaller file) than ffmpeg's default
# 256-colour GIF quantisation for a mostly-flat UI.
FILTERS="fps=10,scale=960:-1:flags=lanczos"
ffmpeg -loglevel error -y "${TRIM[@]}" -i "$SRC" \
  -vf "$FILTERS,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  "$GIF"

ffmpeg -loglevel error -y "${TRIM[@]}" -i "$SRC" \
  -c:v libx264 -pix_fmt yuv420p -crf 23 -preset slow -movflags +faststart -an "$MP4"

rm -f "$SRC"

size() { du -h "$1" | cut -f1; }
echo "✔ $GIF ($(size "$GIF")) and $MP4 ($(size "$MP4"))"
GIF_BYTES=$(wc -c <"$GIF")
if (( GIF_BYTES > 5 * 1024 * 1024 )); then
  echo "⚠ $GIF is over 5 MB — consider shortening the recording or lowering fps/width." >&2
fi

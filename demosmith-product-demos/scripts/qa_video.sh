#!/usr/bin/env bash
# qa_video.sh — frame-level QA of a finished Demosmith MP4.
#
# Samples frames, builds contact sheets to look at, and OCR-greps one frame per
# second for refusal, error, off-story and action-narration text.
# Requires ffmpeg; OCR needs tesseract (skipped with a note if missing).
#
# Usage: bash qa_video.sh demo.mp4 OUT_DIR ["extra|terms|regex"]
# Do not add words from always-visible chrome (sidebar labels): every frame would
# match. Add off-story names instead, e.g. a wrong default client or brand.
set -euo pipefail

VIDEO="${1:?usage: qa_video.sh demo.mp4 OUT_DIR [extra-terms-regex]}"
OUT="${2:?usage: qa_video.sh demo.mp4 OUT_DIR [extra-terms-regex]}"
EXTRA="${3:-}"
TERMS="prototype|simulated|not built|nothing was sent|isn.t enabled|not scripted|couldn.t load|page could not|something went wrong|server error|doesn.t interpret|not found|coming soon|steer received|i.ll click|i will click|let me click"
if [ -n "$EXTRA" ]; then TERMS="$TERMS|$EXTRA"; fi

command -v ffmpeg >/dev/null || { echo "ffmpeg is required" >&2; exit 2; }
mkdir -p "$OUT/frames" "$OUT/ocr"

DURATION=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO" 2>/dev/null || echo "?")
echo "duration: ${DURATION}s"

# Contact sheets: one frame every 3 s, 12 per sheet (3x4).
ffmpeg -v error -y -i "$VIDEO" -vf "fps=1/3,scale=640:-1,tile=3x4" "$OUT/sheet%02d.png"
# One frame per second at full width for OCR.
ffmpeg -v error -y -i "$VIDEO" -vf "fps=1" "$OUT/frames/f%04d.png"
echo "contact sheets: $(ls "$OUT"/sheet*.png | wc -l | tr -d ' ') in $OUT (look at every one)"

if command -v tesseract >/dev/null; then
  # Resolve the physical path and OCR relative filenames: some tesseract/leptonica
  # builds fail to open absolute paths through symlinked dirs such as macOS /tmp.
  FRAMES=$(cd "$OUT/frames" && pwd -P)
  HITS="$FRAMES/../ocr/hits.txt"
  : > "$HITS"
  for f in "$FRAMES"/f*.png; do
    name=$(basename "$f")
    text=$(cd "$FRAMES" && tesseract "$name" - 2>/dev/null | tr '\n' ' ' || true)
    sec=$(printf '%s' "$name" | sed 's/^f0*//; s/\.png$//')
    hit=$(printf '%s' "$text" | grep -ioE "$TERMS" | sort -u | tr '\n' ',' || true)
    if [ -n "$hit" ]; then echo "t=$((sec - 1))s: ${hit%,}" >> "$HITS"; fi
  done
  if [ -s "$HITS" ]; then
    echo "OCR hits (second: terms):"
    cat "$HITS"
    exit 1
  fi
  echo "OCR: no refusal/error terms found"
else
  echo "tesseract not installed: skipped OCR; review the contact sheets manually"
fi

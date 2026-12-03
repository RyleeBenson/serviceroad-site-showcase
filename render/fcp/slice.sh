#!/bin/bash
# Slice Final Cut exports into site assets.
#   render/fcp/slice.sh <desktop.mov> <phone.mov> [idleloop.mov]
# desktop -> assets/v9/hero/d/0001..0300.webp (1920 wide, q74)   phone -> assets/v9/hero/m/0001..0200.webp (1080 wide, q72)
# idleloop -> assets/v9/loops/idleloop.{mp4,webm,webp}, ping-ponged so it loops without a jump.
# No grain, no sharpening tricks: frames are encoded as graded.
set -euo pipefail
cd "$(dirname "$0")/../.."
D=$1 M=$2 L=${3:-}
enc() { # mov outdir width quality expected
  local tmp; tmp=$(mktemp -d); rm -rf "$2"; mkdir -p "$2"
  ffmpeg -loglevel error -i "$1" -vf "scale=$3:-2:flags=lanczos,format=rgb24" -sws_dither ed "$tmp/%04d.png"
  local n; n=$(ls "$tmp" | wc -l | tr -d ' ')
  [ "$n" = "$5" ] || { echo "expected $5 frames from $1, got $n"; exit 1; }
  ls "$tmp"/*.png | xargs -P 8 -I{} sh -c 'cwebp -quiet -q '"$4"' -m 6 -sharp_yuv "{}" -o "'"$2"'/$(basename {} .png).webp"'
  rm -rf "$tmp"; echo "$2: $n frames, $(du -sh "$2" | cut -f1)"
}
enc "$D" assets/v9/hero/d 1920 74 300
enc "$M" assets/v9/hero/m 1080 72 200
if [ -n "$L" ]; then
  mkdir -p assets/v9/loops
  ffmpeg -loglevel error -y -i "$L" -filter_complex "[0]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,scale=1440:1440:flags=lanczos" -an -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart assets/v9/loops/idleloop.mp4
  ffmpeg -loglevel error -y -i assets/v9/loops/idleloop.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 assets/v9/loops/idleloop.webm
  ffmpeg -loglevel error -y -i assets/v9/loops/idleloop.mp4 -frames:v 1 -f image2pipe -vcodec png - | cwebp -quiet -q 80 -o assets/v9/loops/idleloop.webp -- -
  du -sh assets/v9/loops/*
fi

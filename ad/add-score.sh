#!/bin/zsh
# Render the original score and put it under all three ads at -16 LUFS.  ad/add-score.sh
set -e
DIR="${0:a:h}"; OUT="$DIR/out"
python3 "$DIR/score.py"
I=$(ffmpeg -v info -i "$OUT/score.wav" -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}')
G=$(python3 -c "print(-16 - ($I))")
for f in 4x5 9x16 16x9; do
  ffmpeg -y -v error -i "$OUT/serviceroad-ad-$f.mp4" -i "$OUT/score.wav" \
    -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.84:level=false[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart \
    "$OUT/serviceroad-ad-$f-music.mp4"
  echo "wrote serviceroad-ad-$f-music.mp4"
done

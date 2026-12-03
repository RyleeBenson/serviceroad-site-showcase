#!/bin/zsh
# Full hero render: beauty pass, copper wire pass, then WebP frame sets for the site.
set -e
cd "$(dirname "$0")/.."
OUT=render/out/full
mkdir -p $OUT assets/hero/d assets/hero/m assets/hero/wd assets/hero/wm
echo "[$(date +%T)] beauty start"
blender -b -P render/hero.py -- --pass beauty --frames all --res 1440x900 --samples 40 --out $OUT 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback"
echo "[$(date +%T)] wire start"
blender -b -P render/hero.py -- --pass wire --frames all --res 1440x900 --samples 16 --out $OUT 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback"
echo "[$(date +%T)] encoding"
for f in $OUT/beauty_*.png; do
  n=$(basename $f .png | sed 's/beauty_//')
  ffmpeg -loglevel error -y -i $f -vf "scale=1440:-2,format=rgb24" -sws_dither ed $OUT/tmp_d.png
  cwebp -quiet -q 74 $OUT/tmp_d.png -o assets/hero/d/$n.webp
  ffmpeg -loglevel error -y -i $f -vf "scale=900:-2,format=rgb24" -sws_dither ed $OUT/tmp_m.png
  cwebp -quiet -q 70 $OUT/tmp_m.png -o assets/hero/m/$n.webp
done
for f in $OUT/wire_*.png; do
  n=$(basename $f .png | sed 's/wire_//')
  ffmpeg -loglevel error -y -i $f -vf "scale=1440:-2,format=rgb24" $OUT/tmp_w.png
  cwebp -quiet -q 78 $OUT/tmp_w.png -o assets/hero/wd/$n.webp
  ffmpeg -loglevel error -y -i $f -vf "scale=900:-2,format=rgb24" $OUT/tmp_w.png
  cwebp -quiet -q 74 $OUT/tmp_w.png -o assets/hero/wm/$n.webp
done
rm -f $OUT/tmp_*.png
du -sh assets/hero/*
echo "[$(date +%T)] DONE"

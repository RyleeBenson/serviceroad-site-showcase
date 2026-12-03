#!/bin/zsh
cd "$(dirname "$0")/.."
OUT=render/out/full
blender -b -P render/hero.py -- --pass wire --frames $(python3 -c "print(','.join(map(str,range(96,171))))") --res 1440x900 --samples 16 --out $OUT 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback"
for f in $OUT/wire_*.png; do
  n=$(basename $f .png | sed 's/wire_//')
  ffmpeg -loglevel error -y -i $f -vf "format=rgb24" $OUT/tmp_w.png && cwebp -quiet -q 80 $OUT/tmp_w.png -o assets/hero/wd/$n.webp
  ffmpeg -loglevel error -y -i $f -vf "scale=900:-2,format=rgb24" $OUT/tmp_w.png && cwebp -quiet -q 76 $OUT/tmp_w.png -o assets/hero/wm/$n.webp
done
rm -f $OUT/tmp_w.png; echo DONE

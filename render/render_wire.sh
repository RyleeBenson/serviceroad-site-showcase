#!/bin/zsh
# Wire pass for the frames the site shows in copper (96-170), then encode every frame set.
cd "$(dirname "$0")/.."
OUT=render/out/full
mkdir -p assets/hero/d assets/hero/m assets/hero/wd assets/hero/wm
echo "[$(date +%T)] wire start"
blender -b -P render/hero.py -- --pass wire --frames $(python3 -c "print(','.join(map(str,range(96,171))))") --res 1440x900 --samples 16 --out $OUT 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback"
echo "[$(date +%T)] encoding"
for f in $OUT/beauty_*.png; do
  n=$(basename $f .png | sed 's/beauty_//')
  ffmpeg -loglevel error -y -i $f -vf "format=rgb24" -sws_dither ed $OUT/tmp_d.png && cwebp -quiet -q 74 $OUT/tmp_d.png -o assets/hero/d/$n.webp
  ffmpeg -loglevel error -y -i $f -vf "scale=900:-2,format=rgb24" -sws_dither ed $OUT/tmp_m.png && cwebp -quiet -q 70 $OUT/tmp_m.png -o assets/hero/m/$n.webp
done
for f in $OUT/wire_*.png; do
  n=$(basename $f .png | sed 's/wire_//')
  ffmpeg -loglevel error -y -i $f -vf "format=rgb24" $OUT/tmp_w.png && cwebp -quiet -q 80 $OUT/tmp_w.png -o assets/hero/wd/$n.webp
  ffmpeg -loglevel error -y -i $f -vf "scale=900:-2,format=rgb24" $OUT/tmp_w.png && cwebp -quiet -q 76 $OUT/tmp_w.png -o assets/hero/wm/$n.webp
done
rm -f $OUT/tmp_*.png
for d in d m wd wm; do echo "$d $(ls assets/hero/$d | wc -l) $(du -sh assets/hero/$d | cut -f1)"; done
echo "[$(date +%T)] DONE"

#!/bin/zsh
# v3 hero: 400 frames, 1920x1080 landscape + 720x1280 portrait, scan baked in offline.
cd "$(dirname "$0")/.."
L=render/out/v3; P=render/out/v3p
mkdir -p $L $P
WIRE=$(python3 -c "print(','.join(map(str,range(220,401))))")
log() { echo "[$(date +%T)] $*"; }
run() { blender -b -P render/hero.py -- "$@" 2>&1 | grep --line-buffered -E "RENDERED|NODES|Error|Traceback" | while read -r l; do echo "$(date +%T) $l"; done; }

log "nodes"
run --pass beauty --frames none --res 1920x1080 --nodes assets/hero/nodes-d.json
run --pass beauty --frames none --res 720x1280 --portrait --nodes assets/hero/nodes-m.json
log "landscape wire"
run --pass wire --frames $WIRE --res 1920x1080 --samples 8 --out $L
log "portrait wire"
run --pass wire --frames $WIRE --res 720x1280 --portrait --samples 8 --out $P
log "landscape beauty"
run --pass beauty --frames all --res 1920x1080 --samples 24 --out $L
log "portrait beauty"
run --pass beauty --frames all --res 720x1280 --portrait --samples 24 --out $P
log "composite"
rm -rf assets/hero/d assets/hero/m assets/hero/wd assets/hero/wm
python3 render/composite.py --src $L --dst assets/hero/d --width 1920 --q 68
python3 render/composite.py --src $P --dst assets/hero/m --width 720 --q 64
for d in d m; do echo "$d $(ls assets/hero/$d | wc -l) $(du -sh assets/hero/$d | cut -f1)"; done
log "DONE"

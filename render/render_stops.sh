#!/bin/zsh
# Re-render the frames around each hero stop with motion blur ramping to zero at the stop.
cd "$(dirname "$0")/.."
LOG=render/out/stops_mac.log; : > $LOG
run() { blender -b -P render/hero.py -- "$@" --sharp-at 112,208,316 --ramp 10 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback" | while read -r l; do echo "$(date +%T) $l" >> $LOG; done; }
W1=$(seq -s, 103 121 | sed "s/,$//"); W3=$(seq -s, 307 325 | sed "s/,$//")
run --pass beauty --frames $W1 --res 1920x1080 --samples 24 --out render/out/stops_d
run --pass wire --frames $W3 --res 1920x1080 --samples 8 --out render/out/stops_d
run --pass wire --frames $W3 --res 720x1280 --portrait --samples 8 --out render/out/stops_m
echo "$(date +%T) DONE" >> $LOG

#!/bin/zsh
# Re-render the end of the hero (roads + nodes appear from frame 244) after moving the nodes in-frame.
cd "$(dirname "$0")/.."
LOG=render/out/nodes_mac.log; : > $LOG
run() { blender -b -P render/hero.py -- "$@" --sharp-at 112,208,316 --ramp 10 2>&1 | grep --line-buffered -E "RENDERED|Error|Traceback" | while read -r l; do echo "$(date +%T) $l" >> $LOG; done; }
WW=$(seq -s, 244 400 | sed "s/,$//"); WB=$(seq -s, 244 296 | sed "s/,$//")
run --pass wire --frames $WW --res 1920x1080 --samples 8 --out render/out/nodes_d
run --pass beauty --frames $WB --res 720x1280 --portrait --samples 24 --out render/out/nodes_m
echo "$(date +%T) DONE" >> $LOG

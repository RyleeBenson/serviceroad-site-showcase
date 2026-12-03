#!/bin/bash
# Env: SAS (secret), FRAMELIST (optional, overrides FIRST..LAST), RUN, SCRIPT, SHOT, PASS, FIRST, LAST, RES, SAMPLES, END, PORTRAIT (0/1), BUNDLE (default bundle-v9.tar.gz)
set -euo pipefail
export AD_CYCLES=1
BLOB="https://<storage-account>.blob.core.windows.net/adrender"
nvidia-smi -L || echo "NO GPU VISIBLE"
mkdir -p /work && cd /work
curl -fsS "$BLOB/${BUNDLE:-bundle-v9.tar.gz}?$SAS" | tar -xz
FRAMES=${FRAMELIST:-$(seq -s, "$FIRST" "$LAST")}
EXTRA=(); [ "${PORTRAIT:-0}" = 1 ] && EXTRA+=(--portrait)
TAG="$SHOT-${PASS:-beauty}"; [ "${PORTRAIT:-0}" = 1 ] && TAG="$TAG-p"
blender -b -P "$SCRIPT" -- --shot "$SHOT" --pass "${PASS:-beauty}" --frames "$FRAMES" --res "$RES" \
  --samples "${SAMPLES:-128}" --end "${END:-600}" "${EXTRA[@]}" --out /work/out 2>&1 \
  | grep --line-buffered -E "GPU|DEVICE|Cycles|OPTIX|CUDA|RENDERED|Error|rror:|Traceback" &
BPID=$!
up() { for f in /work/out/*.png /work/out/*.json; do [ -f "$f" ] || continue; [ -f "$f.done" ] && continue
  curl -fsS -X PUT -H "x-ms-blob-type: BlockBlob" --data-binary @"$f" "$BLOB/out/$RUN/$TAG/$(basename "$f")?$SAS" && touch "$f.done"; done; }
while kill -0 $BPID 2>/dev/null; do sleep 5; up; done
wait $BPID; sleep 2; up
echo "WORKER DONE $TAG $FIRST-$LAST"

#!/bin/bash
# Env: SAS (secret), RUN, SHOT, FIRST, LAST, RES, SAMPLES, END
set -euo pipefail
export AD_CYCLES=1
BLOB="https://<storage-account>.blob.core.windows.net/adrender"
nvidia-smi -L || true
mkdir -p /work && cd /work
curl -fsS "$BLOB/bundle.tar.gz?$SAS" | tar -xz
curl -fsS "$BLOB/adshots.py?$SAS" -o ad/shots/adshots.py
FRAMES=$(seq -s, "$FIRST" "$LAST")
blender -b -P ad/shots/adshots.py -- --shot "$SHOT" --frames "$FRAMES" --res "${RES:-1920x1920}" \
  --samples "${SAMPLES:-128}" --end "${END:-150}" --out /work/out 2>&1 | grep -E "GPU|DEVICE|RENDERED|Error|rror:" &
BPID=$!
# upload frames as they appear
up() { for f in /work/out/*.png; do [ -f "$f" ] || continue; [ -f "$f.done" ] && continue
  curl -fsS -X PUT -H "x-ms-blob-type: BlockBlob" --data-binary @"$f" "$BLOB/out/$RUN/$SHOT/$(basename "$f")?$SAS" && touch "$f.done"; done; }
while kill -0 $BPID 2>/dev/null; do sleep 5; up; done
wait $BPID; sleep 2; up
echo "WORKER DONE $SHOT $FIRST-$LAST"

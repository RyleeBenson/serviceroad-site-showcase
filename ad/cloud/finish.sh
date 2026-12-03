#!/bin/bash
# Wait for the given job executions, re-download every frame in v1, verify all 150 per shot, then grade.
AD="$(cd "$(dirname "$0")/.." && pwd)"; J="-n job-serviceroad-render -g <resource-group>"
for e in "$@"; do
  until s=$(az containerapp job execution show $J --job-execution-name job-serviceroad-render-$e --query properties.status -o tsv 2>/dev/null); [ "$s" = Succeeded ] || [ "$s" = Failed ]; do sleep 30; done
  echo "$e $s $(date -u +%H:%M)"
done
for s in open close; do
  for pass in 1 2 3; do
    need=$(python3 -I -c "
import glob
from PIL import Image
have=set()
for f in glob.glob('$AD/out/cloud/v1/out/v1/$s/*.png'):
  try: Image.open(f).load(); have.add(int(f[-8:-4]))
  except Exception: pass
print(' '.join('%04d'%i for i in range(1,151) if i not in have))")
    [ -z "$need" ] && break
    echo "$s pass $pass fetching: $need"
    mkdir -p "$AD/out/cloud/v1/out/v1/$s"
    printf '%s\n' $need | xargs -P 12 -I{} az storage blob download --account-name <storage-account> -c adrender -n out/v1/$s/${s}_{}.png -f "$AD/out/cloud/v1/out/v1/$s/${s}_{}.png" --overwrite --auth-mode login -o none 2>/dev/null
  done
  [ -n "$need" ] && { echo "$s STILL MISSING $need"; continue; }
  rm -rf "$AD/plates/$s"; python3 -I "$AD/shots/grade.py" "$AD/out/cloud/v1/out/v1/$s" "$AD/plates/$s" 1600 && echo "GRADED $s"
done

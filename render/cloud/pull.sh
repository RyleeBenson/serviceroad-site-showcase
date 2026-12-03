#!/bin/bash
# Wait for <count> frames under out/<run>/<tag>/, download them to <dest>, verify every PNG opens (re-fetch bad ones).
# render/cloud/pull.sh <run> <tag> <count> <dest>
RUN=$1 TAG=$2 N=$3 DEST=$4; mkdir -p "$DEST"
ACC="--account-name <storage-account> -c adrender --auth-mode login -o none"
until [ "$(az storage blob list --account-name <storage-account> -c adrender --prefix out/$RUN/$TAG/ --auth-mode login --query "length([?ends_with(name,'.png')])" -o tsv 2>/dev/null)" -ge "$N" ] 2>/dev/null; do sleep 30; done
for pass in 1 2 3; do
  need=$(az storage blob list --account-name <storage-account> -c adrender --prefix out/$RUN/$TAG/ --auth-mode login --query "[].name" -o tsv 2>/dev/null | python3 -I -c "
import sys,os
from PIL import Image
d=sys.argv[1]
for n in sys.stdin.read().split():
  f=os.path.join(d,os.path.basename(n))
  try:
    if n.endswith('.png'): Image.open(f).load()
    elif not os.path.exists(f): raise IOError
  except Exception: print(n)" "$DEST")
  [ -z "$need" ] && break
  # name passed as $1 (BSD xargs -I caps the substituted command at 255 bytes and silently fails long paths)
  printf '%s\n' $need | DEST="$DEST" ACC="$ACC" xargs -P 8 -n 1 sh -c 'az storage blob download $ACC -n "$1" -f "$DEST/$(basename "$1")" --overwrite 2>/dev/null' _
done
[ -n "$need" ] && { echo "STILL MISSING: $need"; exit 1; }
echo "PULLED $TAG $(ls "$DEST"/*.png | wc -l)"

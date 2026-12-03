#!/bin/bash
# Pack the render sources and assets and upload them as the worker's bundle.
# render/cloud/bundle.sh [name]   (default bundle-v9.tar.gz)
set -e
cd "$(dirname "$0")/../.."
NAME=${1:-bundle-v9.tar.gz}; T=$(mktemp -d)
tar --exclude='render/out' --exclude='render/r1/out_*' --exclude='render/r1/cloud*' --exclude='render/r1/draft*' --exclude='*.log' \
  -czf "$T/$NAME" render/*.py render/assets render/r1/*.py ad/shots/*.py
ls -lh "$T/$NAME"
az storage blob upload --account-name <storage-account> -c adrender -n "$NAME" -f "$T/$NAME" --overwrite --auth-mode login -o none
rm -rf "$T"; echo "UPLOADED $NAME"

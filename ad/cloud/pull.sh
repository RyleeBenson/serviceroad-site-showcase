#!/bin/bash
# Wait for a run's frames in blob storage, download them, grade them into ad/plates/<shot>/.
# ad/cloud/pull.sh <run> <shot> <frames>
RUN=$1; SHOT=$2; NF=${3:-150}; AD="$(cd "$(dirname "$0")/.." && pwd)"
until [ "$(az storage blob list --account-name <storage-account> -c adrender --prefix out/$RUN/$SHOT/ --auth-mode login --query 'length(@)' -o tsv 2>/dev/null)" -ge "$NF" ] 2>/dev/null; do sleep 30; done
mkdir -p "$AD/out/cloud/$RUN/$SHOT"
az storage blob download-batch --account-name <storage-account> -s adrender --pattern "out/$RUN/$SHOT/*" -d "$AD/out/cloud/$RUN" --auth-mode login -o none 2>/dev/null
python3 -I "$AD/shots/grade.py" "$AD/out/cloud/$RUN/out/$RUN/$SHOT" "$AD/plates/$SHOT" 1600
echo "PULLED $SHOT"

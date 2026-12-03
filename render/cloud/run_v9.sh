#!/bin/bash
# v9 hero: render only the frames the site delivers, sharded across the 4 Azure T4s (max 4 at once).
# desktop: odd frames of the 600-frame 60 fps move (300 delivered); phone: every 3rd (200 delivered).
# beauty covers u<=0.635 (to frame 381), wire covers u>=0.435 (from frame 261): the Final Cut crossfade overlap.
# render/cloud/run_v9.sh <run> [beauty_from] [bundle]
#   beauty_from: re-render beauty only from this frame on (frames before it are unchanged), e.g. 271 after a camera fix from u=0.45
set -u
cd "$(dirname "$0")/../.."
RUN=${1:-v9a}; FROM=${2:-1}; BUNDLE=${3:-bundle-v9.tar.gz}; J="-n job-serviceroad-render -g <resource-group>"
lst() { python3 -I -c "import sys;a,b,st=map(int,sys.argv[1:4]);print(','.join(map(str,range(a,b+1,st))))" "$@"; }
chunks() { python3 -I -c "
import sys
xs=sys.argv[1].split(',');n=int(sys.argv[2]);k=-(-len(xs)//n)
print('\n'.join(','.join(xs[i:i+k]) for i in range(0,len(xs),k)))" "$1" "$2"; }
SHARDS=()
while read -r c; do SHARDS+=("spine beauty 1920x1080 96 0 $c"); done < <(chunks "$(lst $(( FROM | 1 )) 381 2)" 4)
while read -r c; do SHARDS+=("spine beauty 1080x1350 96 1 $c"); done < <(chunks "$(lst $(( FROM + (3 - (FROM - 1) % 3) % 3 )) 382 3)" 3)
while read -r c; do SHARDS+=("spine wire 1920x1080 32 0 $c"); done < <(chunks "$(lst 261 599 2)" 2)
SHARDS+=("spine wire 1080x1350 32 1 $(lst 262 598 3)")
echo "shards: ${#SHARDS[@]}"
RUNNING=()
for sh in "${SHARDS[@]}"; do
  while :; do
    ALIVE=()
    for e in "${RUNNING[@]:-}"; do [ -z "$e" ] && continue
      s=$(az containerapp job execution show $J --job-execution-name "$e" --query properties.status -o tsv 2>/dev/null)
      case "$s" in Succeeded) echo "$(date -u +%T) done $e";; Failed|Stopped) echo "$(date -u +%T) FAILED $e";; *) ALIVE+=("$e");; esac
    done
    RUNNING=("${ALIVE[@]:-}"); [ "${#ALIVE[@]}" -lt 4 ] && break; sleep 60
  done
  set -- $sh
  e=$(render/cloud/start.sh "$RUN" render/spine.py "$1" "$2" 1 1 "$3" "$4" 600 "$5" "$BUNDLE" "$6" 2>/dev/null)
  echo "$(date -u +%T) start $e $1 $2 $3 portrait=$5 n=$(echo "$6" | tr ',' '\n' | wc -l | tr -d ' ')"
  RUNNING+=("$e")
done
for e in "${RUNNING[@]}"; do [ -z "$e" ] && continue
  until s=$(az containerapp job execution show $J --job-execution-name "$e" --query properties.status -o tsv 2>/dev/null); [ "$s" = Succeeded ] || [ "$s" = Failed ]; do sleep 60; done
  echo "$(date -u +%T) $s $e"
done
echo "ALL SHARDS FINISHED"

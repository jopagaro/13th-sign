#!/bin/bash
# hitch agent: A/B in WebKit, soft build on (1) and off (0), alternating. ab.sh <join id> <reps>
cd "$(dirname "$0")"
JJ="/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/transitions/joins.json"
id=$1; url=$(node -e 'const J=require(process.argv[1]);const j=J.find(x=>x.id===process.argv[2]);console.log(j.a+"#alone&m="+j.m+"&s="+j.last)' "$JJ" $id)
for rep in $(seq 1 ${2:-2}); do for s in 1 0; do
  if pgrep -f "The 13th Sign - Master.app/Contents/MacOS" >/dev/null; then echo "Master app open: stop"; exit 3; fi
  echo "== $id rep $rep soft=$s load $(uptime | sed 's/.*averages: //')"; SOFT=$s ./probe.sh 8 "$url" "$id-soft$s" 2>&1 | grep "label=\|long frames\|all while\|B {"
done; done

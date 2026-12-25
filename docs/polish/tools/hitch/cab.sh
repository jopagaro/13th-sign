#!/bin/bash
# hitch agent: Chrome A/B for the Opening's joins, soft on and off, with B's first picture
H="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$H/shots"; cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
JJ="$PWD/docs/polish/tools/transitions/joins.json"
for id in "$@"; do url=$(node -e 'const J=require(process.argv[1]);const j=J.find(x=>x.id===process.argv[2]);console.log(j.a+"#alone&m="+j.m+"&s="+j.last)' "$JJ" $id)
 for s in 1 0; do echo "== $id soft=$s $(uptime | sed 's/.*averages: //')"; BFILE=${BFILE:-} SOFT=$s SHOT=$H/shots/$id-pre-soft$s.png bash docs/polish/tools/slot.sh node $H/hitchc.mjs "$url" 8 0 "$id-soft$s" 2>&1 | grep -v "probe\|^  logs $"; done
 python3 $H/diff.py $H/shots/$id-pre-soft1.png $H/shots/$id-pre-soft0.png; done

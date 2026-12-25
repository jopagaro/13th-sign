#!/bin/bash
# transitions: WebKit recordings of named joins, before (old binary) and now, for the sheets. bash recs.sh FR2 FR5 ...
H="$(cd "$(dirname "$0")" && pwd)"; R=/private/tmp/claude-501/s/722965113166/scratchpad/recs
for id in "$@"; do
  url=$(node -e 'const J=require(process.argv[1]);const j=J.find(x=>x.id===process.argv[2]);console.log(j.a+"#alone&m="+j.m+"&s="+j.last)' "$H/joins.json" "$id")
  for app in old new; do rm -rf "$R/$id-$app"; SET=10; [ $app = new ] && SET=parked
    RECS=9 bash "$H/wkjoin.sh" $app "$url" 'Sign13.goal();Sign13.mission.complete(undefined,{force:true});1' $SET "$R/$id-$app" 2>&1 | grep -E "JOIN READY|JOIN DONE" | tr '\n' ' '; echo " $id $app"; done
done

#!/bin/bash
# transitions: every join of the weekend in the Mac app's WebKit, A's last step ended by hand. bash wkall.sh <old|new> [ids, e.g. FR5,FR8]
# old: the hand-off as it was (the next page loads after the hand-off); new: opened ahead and parked first.
H="$(cd "$(dirname "$0")" && pwd)"; OUT="$H/wk-$1.txt"; [ -z "$2" ] && : > "$OUT"
node -e '
const J=require(process.argv[1]);const only=(process.argv[2]||"").split(",").filter(Boolean);
for(const j of J)if(!only.length||only.includes(j.id))console.log([j.id,j.a+"#alone&m="+j.m+"&s="+j.last].join(" "))' "$H/joins.json" "$2" | while read id url; do
  SET=8; [ "$1" = new ] && SET=parked
  res=$(bash "$H/wkjoin.sh" "$1" "$url" 'Sign13.goal();Sign13.mission.complete(undefined,{force:true});1' $SET 2>&1)
  line="$id $(echo "$res" | grep -E "JOIN READY|JOIN DONE|JOIN ADOPT|PRELOAD PARKED|PRELOAD SKIPPED|PLAYED SCENE|JOIN MEMORY|ERROR|REJECTED|CRASH|UNTIL TIMEOUT" | tr '\n' '|')"
  last=$(echo "$res" | grep '"page"' | tail -1); echo "$line $last" | tee -a "$OUT"
done

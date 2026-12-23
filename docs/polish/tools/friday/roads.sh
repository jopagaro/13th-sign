#!/bin/bash
# all Friday roads, one page at a time, inside one slot
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
S=$(cat /private/tmp/claude-501/s/722965113166/scratchpad/S.json)
for p in "routes/aries/The-13th-Sign-Aries.html aries" "routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html tosib" "routes/gemini/The-13th-Sign-Gemini.html gemini" "routes/going-home/The-13th-Sign-Going-Home.html home" "racekit/The-13th-Sign-Ridge-Gate.html ridgekit"; do
 set -- $p; echo "== $2"; node docs/polish/tools/friday/road.mjs $1 docs/polish/shots/friday $2 "$S" 2>&1 | grep -v "^shot"
done

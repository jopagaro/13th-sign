#!/bin/bash
# motion-npc (wave 3; from ../overlap/vbuild.sh, its own folder: VBDIR): a verification copy of a road page, built outside the game folders (the page's owner is live: we never repack it).
#   bash vbuild.sh <route> -> /private/tmp/claude-501/s/562095880547/scratchpad/vb/routes/<route>/<page>.html (its files are links to the repo's)
REPO="$(cd "$(dirname "$0")/../../../.." && pwd)";R=$1;S=${VBDIR:-/private/tmp/claude-501/s/562095880547/scratchpad/vbn}
mkdir -p "$S/routes"
for d in "$REPO"/*; do n=$(basename "$d"); [ "$n" = routes ] && continue; [ -e "$S/$n" ] || ln -s "$d" "$S/$n"; done
for d in "$REPO"/routes/*; do n=$(basename "$d"); [ "$n" = "$R" ] && continue; [ -e "$S/routes/$n" ] || ln -s "$d" "$S/routes/$n"; done
rm -rf "$S/routes/$R";mkdir -p "$S/routes/$R"
for f in "$REPO/routes/$R"/*; do n=$(basename "$f"); case "$n" in *.html) continue;; esac; ln -s "$f" "$S/routes/$R/$n"; done
P(){ python3 -B "$REPO/racekit/pack.py" "$@"; }
cd "$S/routes/$R" && case "$R" in
 aries) P --skip hall;;
 capricorn|sagittarius|taurus) P --skip hall,forest,bark;;
 regents) P && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-The-Regents.html";;
 pisces) P --out The-13th-Sign-Pisces.html;;
 leo) P && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-Leo.html";;
 rivalry) P --out The-13th-Sign-Rivalry.html && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-Rivalry.html";;
 # (squeeze.py finds a relative page next to itself, in the repo: always give it this copy's absolute path)
 *) P;;
esac 2>&1 | grep -v '^note:' | tail -2 | cut -c1-140
ls -la "$S/routes/$R"/*.html | awk '{print $5, $9}'

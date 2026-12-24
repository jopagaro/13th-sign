#!/bin/bash
# motion-cars (wave 3): a verification copy of a road page, built outside the game folders (for pages whose owner is live: we never repack those).
#   bash vbuild.sh <route> [ORIG]  -> scratchpad/vb/routes/<route>/<page>.html, its files links to the repo's
#   ORIG (a folder laid out as the repo, e.g. scratchpad/orig): those files instead of the repo's (the page as it was before our change) -> scratchpad/vb0/...
REPO="$(cd "$(dirname "$0")/../../../.." && pwd)";R=$1;ORIG=$2;S=/private/tmp/claude-501/s/562095880547/scratchpad/vb;[ -n "$ORIG" ] && S=${S}0
mkdir -p "$S/routes"
for d in "$REPO"/*; do n=$(basename "$d"); [ "$n" = routes ] && continue; [ -e "$S/$n" ] || ln -s "$d" "$S/$n"; done
for d in "$REPO"/routes/*; do n=$(basename "$d"); [ "$n" = "$R" ] || [ "$n" = shared ] && continue; [ -e "$S/routes/$n" ] || ln -s "$d" "$S/routes/$n"; done
for D in shared "$R"; do rm -rf "$S/routes/$D";mkdir -p "$S/routes/$D"
 for f in "$REPO/routes/$D"/*; do n=$(basename "$f"); case "$n" in *.html) continue;; esac
  if [ -n "$ORIG" ] && [ -f "$ORIG/routes/$D/$n" ]; then cp "$ORIG/routes/$D/$n" "$S/routes/$D/$n"; else ln -s "$f" "$S/routes/$D/$n"; fi; done; done
P(){ python3 -B "$REPO/racekit/pack.py" "$@"; }
cd "$S/routes/$R" && case "$R" in
 aries) P --skip hall;;
 capricorn|sagittarius|taurus) P --skip hall,forest,bark;;
 regents) P && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-The-Regents.html";;
 pisces) P --out The-13th-Sign-Pisces.html;;
 leo) P && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-Leo.html";;
 rivalry) P --out The-13th-Sign-Rivalry.html && python3 -B "$REPO/routes/leo/squeeze.py" "$PWD/The-13th-Sign-Rivalry.html";;
 *) P;;
esac 2>&1 | grep -v '^note:' | tail -2 | cut -c1-140
# (squeeze.py finds a relative page next to itself, in the repo: it is always given this copy's absolute path)
ls -la "$S/routes/$R"/*.html | awk '{print $5, $9}'

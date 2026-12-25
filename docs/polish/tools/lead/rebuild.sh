#!/bin/bash
# lead: rebuild every page of the game from its sources, four at a time. Usage: bash docs/polish/tools/lead/rebuild.sh
R="$(cd "$(dirname "$0")/../../../.." && pwd)"; cd "$R" || exit 1
if [ "$1" = one ]; then   # one page: a race folder, pisces-road, or an on-foot folder
  d="$2"
  say() { echo "$d: $(echo "$1" | tail -1 | cut -c1-80)"; }
  die() { echo "FAILED $d"; echo "$1" | tail -4; exit 1; }
  if [ "$d" = pisces-road ]; then cd observatory/road && o=$(python3 -B ../../racekit/pack.py --out The-13th-Sign-Pisces-Road.html 2>&1) || die "$o"; say "$o"; exit 0; fi
  if [ -d "routes/$d" ]; then
    page=$(git ls-files "routes/$d/The-13th-Sign-*.html" | head -1); [ -n "$page" ] || die "no tracked page"; page=$(basename "$page")
    cd "routes/$d" && o=$(python3 -B ../../racekit/pack.py --out "$page" 2>&1) || die "$o"
    case $d in leo|regents|rivalry) cd "$R/routes/leo" && o=$(python3 -B squeeze.py "../$d/$page" 2>&1) || die "$o";; esac
    say "$o"; exit 0
  fi
  o=$(python3 -B "$d/build.py" 2>&1) || die "$o"; say "$o"; exit 0
fi
echo "- lead: packing now every page ($(date +%H:%M))" >> docs/polish/CROSS-EDITS.md
bad=$(git ls-files -m -o --exclude-standard -- '*.js' | grep -vE "^docs/|node_modules|\.min\.js$|^map3d/src|^character-work" | while IFS= read -r f; do [ -f "$f" ] && { node --check "$f" 2>/dev/null || echo "SYNTAX FAIL $f"; }; done)
[ -n "$bad" ] && { echo "$bad"; exit 1; }
echo "== syntax ok"
python3 -B routes/going-home/kroad-src/gen.py >/dev/null && python3 -B routes/pisces/pku-src/gen.py >/dev/null || { echo "road gen failed"; exit 1; }
printf '%s\n' altair-to-siberia aquarius aries cancer capricorn gemini going-home keep-up leo libra pisces regents rivalry sagittarius scorpio taurus virgo pisces-road \
  dorm opening altair altair-street altair-one siberia elysium observatory beaumont beaumont-street | xargs -P 4 -I{} bash "$R/docs/polish/tools/lead/rebuild.sh" one {}
rc=$?
echo "- lead: every page packed (done, $(date +%H:%M), rc=$rc)" >> docs/polish/CROSS-EDITS.md
echo "== done $(date +%H:%M) rc=$rc"; exit $rc

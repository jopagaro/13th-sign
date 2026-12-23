#!/bin/bash
# repack test pages (CS-test.html, deleted at the end of the round) for the given roads and shoot close views into shots/cars2/${SUB:-wip}
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
ONLY=${ONLY:-'^chase|me-close|me-rclose|me-34front'}
h(){ case $1 in leo) echo 'alone&m=saturday&s=leo 400';; rivalry) echo 'alone&m=sunday&s=rivalry 400';; keep-up) echo 'alone&m=friday&s=keep-up 300';;
 cancer) echo 'alone&m=saturday&s=cancer 1900';; going-home) echo 'alone&m=friday&s=race-home 600';; pisces) echo 'alone&m=sunday&s=long-way-home 800';;
 gemini) echo 'alone&m=friday&s=gemini 400';; capricorn) echo 'alone&m=sunday&s=capricorn 400';; aries) echo 'alone&m=friday&s=aries 400';; virgo) echo 'alone&m=saturday&s=virgo 600';;
 altair-to-siberia) echo 'alone&m=friday&s=cruise 600';; libra) echo 'alone&m=saturday&s=libra 400';; regents) echo 'alone&m=saturday&s=regents 400';; esac; }
[ -z "$NOPACK" ] && { for r in "$@"; do (cd routes/$r && python3 -B ../../racekit/pack.py --out CS-test.html >/dev/null) & done; wait; }
for r in "$@"; do set -- $(h $r); SUB=${SUB:-wip} ONLY="$ONLY" bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/shots.mjs routes/$r/CS-test.html "$1" $r $2 | grep -v " chase " || true; done

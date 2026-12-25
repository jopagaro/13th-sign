#!/bin/bash
# transitions: pack every story page from current files (tracked names), so each carries preload13.js + the join code. Run from the repo root.
R="$(pwd)"; set -o pipefail; skip(){ case " $SKIP " in *" $1 "*) echo "skipped $1"; return 0;; esac; return 1; }   # SKIP="opening siberia": pages someone else is packing
for d in keep-up aries altair-to-siberia gemini going-home regents cancer taurus sagittarius libra scorpio leo virgo aquarius rivalry capricorn pisces; do
  skip $d && continue
  f=$(git ls-files routes/$d | grep 'The-13th.*html$' | head -1 | xargs basename)
  (cd routes/$d && python3 -B ../../racekit/pack.py --out "$f" 2>&1 | tail -1) || echo "FAILED $d"
  case $d in regents|rivalry|leo) (cd routes/leo && python3 -B squeeze.py ../$d/$f 2>&1 | tail -1) || echo "FAILED squeeze $d";; esac
done
(cd observatory/road && python3 -B ../../racekit/pack.py --out The-13th-Sign-Pisces-Road.html 2>&1 | tail -1) || echo "FAILED pisces-road"
for b in opening altair-one siberia beaumont elysium observatory; do skip $b && continue; python3 -B $b/build.py 2>&1 | tail -1 || echo "FAILED $b"; done

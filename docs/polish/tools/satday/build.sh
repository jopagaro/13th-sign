#!/bin/bash
# rebuild Saturday's day pages: build.sh [regents cancer taurus sagittarius]
R="/Users/johnpaulroche/coding projects/Racing/wt-master/routes"
for p in "${@:-regents cancer taurus sagittarius}"; do for q in $p; do cd "$R/$q" || exit 1
 case $q in
  regents) python3 -B ../../racekit/pack.py >/dev/null && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html >/dev/null;;
  taurus|sagittarius) python3 -B ../../racekit/pack.py --skip hall,forest,bark >/dev/null;;
  *) python3 -B ../../racekit/pack.py >/dev/null;;
 esac; echo "$q $? $(ls -la *.html | awk '{print $5}')"; done; done

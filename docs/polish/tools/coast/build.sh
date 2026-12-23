#!/bin/bash
# w3-coast: repack my pages with each README's command: build.sh [regents cancer rivalry aquarius]
R="/Users/johnpaulroche/coding projects/Racing/wt-master/routes"; K="python3 -B ../../racekit/pack.py"
for q in ${@:-regents cancer rivalry aquarius}; do cd "$R/$q" || exit 1
 case $q in
  regents) $K >/dev/null && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html >/dev/null; f=The-13th-Sign-The-Regents.html;;
  rivalry) $K --out The-13th-Sign-Rivalry.html >/dev/null && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html >/dev/null; f=The-13th-Sign-Rivalry.html;;
  cancer) $K >/dev/null; f=The-13th-Sign-Cancer.html;;
  aquarius) $K >/dev/null; f=The-13th-Sign-Aquarius.html;;
 esac; echo "$q rc=$? $(stat -f %z $f)"; done

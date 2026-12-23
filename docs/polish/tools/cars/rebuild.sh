#!/bin/bash
# rebuild race pages: bash rebuild.sh [road ...]  (default: every road)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master/routes"
P="python3 -B ../../racekit/pack.py"
one(){ case "$1" in
 altair-to-siberia) (cd $1 && $P --out The-13th-Sign-Altair-to-Siberia.html);;
 aries) (cd $1 && $P --skip hall);;
 capricorn|sagittarius|taurus) (cd $1 && $P --skip hall,forest,bark);;
 regents) (cd $1 && $P && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html);;
 pisces) (cd $1 && $P --out The-13th-Sign-Pisces.html);;
 leo) (cd $1 && $P && python3 -B squeeze.py);;
 rivalry) (cd $1 && $P --out The-13th-Sign-Rivalry.html && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html);;
 *) (cd $1 && $P);;
esac; }
for r in ${@:-altair-to-siberia aquarius aries cancer capricorn gemini going-home keep-up leo libra pisces regents rivalry sagittarius scorpio taurus virgo}; do echo "== $r"; one $r 2>&1 | tail -2; done

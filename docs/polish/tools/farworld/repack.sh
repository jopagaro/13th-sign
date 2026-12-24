#!/bin/bash
# w3-farworld: repack every page that carries the far world (each under its tracked file name)
cd "$(dirname "$0")/../../../.."; R=$PWD
pk(){ (cd "$R/$1" && python3 -B "$R/racekit/pack.py" ${2:+--out $2} 2>&1 | tail -1 | cut -c1-70); }
for p in "$@"; do case $p in
 rivalry) pk routes/rivalry The-13th-Sign-Rivalry.html;; pisces) pk routes/pisces The-13th-Sign-Pisces.html;;
 obsroad) pk observatory/road The-13th-Sign-Pisces-Road.html;; observatory) python3 -B observatory/build.py 2>&1 | tail -1;;
 *) pk routes/$p;; esac; done

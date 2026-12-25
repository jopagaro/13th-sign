#!/bin/bash
# racing: before (docs/polish/tools/racing/before: the kit as it was this morning) and now, the reference driver (m good) and a weaker one
# (car m 1.35 / bike .85), every race; JSON traces into docs/polish/tools/racing/out/. Then python3 docs/polish/tools/racing/plot.py
cd "$(dirname "$0")/../../../.."
T=docs/polish/tools/racing;O=$T/out;mkdir -p $O
SC="../../systems/sign13 ../kessler-street ../gemini/landmarks kcity ../shared/farworld-data ../shared/farworld world scorpio"
job(){ f=$1;kit=$2;who=$3;m="";[ $who = weak ] && m=$( [ "$f" = scorpio ] || [ "$f" = aquarius ] || [ "$f" = gemini ] && echo .85 || echo 1.35 )
 K=""; [ $kit = before ] && K=$T/before
 if [ "$f" = scorpio ]; then FILES="$SC" KIT=$K REF=1 node $T/sim.cjs $f "$m" $O/$kit-$who-$f.json >/dev/null 2>&1; else KIT=$K REF=1 node $T/sim.cjs $f "$m" $O/$kit-$who-$f.json >/dev/null 2>&1; fi; echo done $f $kit $who; }
export -f job; export T O SC
for f in keep-up aries gemini regents cancer taurus sagittarius scorpio leo virgo aquarius rivalry capricorn pisces; do for kit in before now; do for who in good weak; do echo "$f $kit $who"; done; done; done | xargs -P 8 -L 1 bash -c 'job $0 $1 $2'

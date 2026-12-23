#!/bin/bash
# allana.sh: the worst numbers of every capture, before and after (ana.py; bikes bikeana.py; night pages nightana.py; Scorpio scana.py)
cd "$(dirname "$0")/../../../.."
S=docs/motion/shots/carmotion-2;A=docs/motion/tools/carmotion2
for n in cap-roll cap-uturn cap-arrive riv-grid riv-arrive riv-out li-start vi-in; do for w in before after; do [ -f $S/$w/$n/tel.json ] || continue; echo "== $n $w"; python3 $A/ana.py $S/$w/$n 2>&1 | grep "^==" | sed 's/"zjump[^,]*, "decel[^,]*, //; s/^== //' | cut -c1-170; done; done
python3 $A/bikeana.py $S/before/vi-in $S/after/vi-in 2>&1
python3 $A/scana.py
for n in riv-arrive riv-out; do for w in before after; do echo "== sideways $n $w"; python3 $A/sideana.py $S/$w/$n; done; done
python3 $A/nightana.py $S/{before,after}/{elysium,observatory}-out/rec.json

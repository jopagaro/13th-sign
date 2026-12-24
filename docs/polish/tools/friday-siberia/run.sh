#!/bin/bash
# friday-siberia (23 Dec): the drive to Siberia, old (98e8f65) against now, on the 3D world map; and the proposal map. Writes no game files.
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"; T=docs/polish/tools/friday-siberia; S=/private/tmp/claude-501/s/722965113166/scratchpad/friday-siberia; mkdir -p $S
node $T/oldtrack.mjs > $T/oldtrack.json; node $T/newtrack.mjs > $T/newtrack.json      # the two road lines (old frame; today's in campus metres)
bash docs/polish/tools/slot.sh node $T/mapshot.mjs $S/bg2.png 'still&labels=0&dbg=lines,fog' '{"t":[-1300,-6650,0],"dist":6182,"yaw":0,"pitch":90}' x 2400 2700
bash docs/polish/tools/slot.sh node $T/mapshot.mjs $S/bgworld.png 'still&labels=0&dbg=lines,fog' '{"t":[-500,-3000,0],"dist":20000,"yaw":0,"pitch":90}' x 900 1000
python3 $T/drawmap.py $S/bg2.png docs/polish/map/siberia-old-vs-new.png $S/bgworld.png
python3 $T/drawprop.py $S/bg2.png docs/polish/map/siberia-proposal.png
OLD='[{"s":-240,"n":"start"},{"s":915,"n":"gate2"},{"s":1100,"n":"china"},{"s":2720,"n":"docks2"},{"s":2915,"n":"door"}]'
NEW='[{"s":-240,"n":"start"},{"s":1345,"n":"gate2"},{"s":1530,"n":"china"},{"s":4230,"n":"docks2"},{"s":4465,"n":"door"}]'
HASH='#alone&m=friday&s=cruise' bash docs/polish/tools/slot.sh node docs/polish/tools/friday/road.mjs docs/motion/shots/build/old/The-13th-Sign-Altair-to-Siberia.html $S old "$OLD"
HASH='#alone&m=friday&s=cruise' bash docs/polish/tools/slot.sh node docs/polish/tools/friday/road.mjs routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html $S new "$NEW"
python3 $T/strip.py $S docs/polish/shots/friday-siberia/old-vs-new.jpg

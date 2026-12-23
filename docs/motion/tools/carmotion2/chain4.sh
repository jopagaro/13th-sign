#!/bin/bash
cd "$(dirname "$0")"
while [ ! -f chain3.done ]; do sleep 10; done
bash run.sh after li-after.log li-start
bash run.sh after vi-after.log vi-in
bash run.sh after cap-after.log cap-roll cap-uturn cap-arrive
bash run.sh after riv-after.log riv-grid riv-arrive riv-out
bash run.sh after sc-after.log sc-car sc-bikes
bash q.sh ely-after.log node docs/motion/tools/carmotion2/night.mjs elysium after
bash q.sh obs-after.log node docs/motion/tools/carmotion2/night.mjs observatory after
bash q.sh pilots/libra-sim-after.txt node docs/motion/tools/carmotion2/libra-sim.mjs
bash run.sh before vi-before.log vi-in
echo ok > chain4.done

#!/bin/bash
cd "$(dirname "$0")"
bash run.sh after riv-after.log riv-grid riv-arrive riv-out
bash q.sh ely-before.log node docs/motion/tools/carmotion2/night.mjs elysium before
bash q.sh ely-after.log node docs/motion/tools/carmotion2/night.mjs elysium after
bash q.sh obs-before.log node docs/motion/tools/carmotion2/night.mjs observatory before
bash q.sh obs-after.log node docs/motion/tools/carmotion2/night.mjs observatory after
bash run.sh after cap-after.log cap-roll cap-uturn cap-arrive
echo chain1 done > chain1.done

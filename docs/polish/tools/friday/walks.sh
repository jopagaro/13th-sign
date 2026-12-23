#!/bin/bash
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"; T=docs/polish/tools/friday; O=docs/polish/shots/friday
echo "== altair-one street"; node $T/walk.mjs altair-one/The-13th-Sign-Altair-One.html "alone&m=friday&s=altair-street" $O altone $T/altairone-steps.json 2>&1 | grep -v "^shot"
echo "== altair club"; Q='?test' SETTLE=1500 node $T/walk.mjs altair/The-13th-Sign-Altair.html "" $O club $T/altair-steps.json 2>&1 | grep -v "^shot"
echo "== siberia"; Q='?test' SETTLE=1500 node $T/walk.mjs siberia/The-13th-Sign-Siberia.html "" $O siberia $T/siberia-steps.json 2>&1 | grep -v "^shot"

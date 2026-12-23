#!/bin/bash
# stills of the 911 on the walked pages (free camera through each page's demo.shot): SUB=before|after bash walked.sh [obs ely beau]
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
v(){ node -e 'const [x,y,z]=process.argv.slice(1).map(Number),c=(dx,dy)=>({cam:{eye:[x+dx,y+dy,z+1.15],at:[x,y,z+.45],fov:.8},steps:2});console.log(JSON.stringify({a:c(3.6,-3.2),b:c(-3.6,3.2),c:c(0,-6.5),d:c(-1.6,-2.1),top:{cam:{eye:[x-.4,y-1.6,z+6.4],at:[x,y,z+.3],fov:.8},steps:2},hi:{cam:{eye:[x+3.8,y-3.4,z+4.2],at:[x,y,z+.4],fov:.8},steps:2}}))' -- "$1" "$2" "$3"; }
for p in ${@:-obs ely beau cy}; do case $p in
as) bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/wshots.mjs altair-street/The-13th-Sign-Altair-Street.html alone as "$(v 4.52 21.5 0.1)";;
cy) bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/wshots.mjs courtyard/The-13th-Sign-Courtyard.html alone cy "$(v -11 -48.6 0)";;
obs) bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/wshots.mjs observatory/The-13th-Sign-Observatory.html alone obs "$(v 12.9 -17.2 -.6)";;
ely) bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/wshots.mjs elysium/The-13th-Sign-Elysium.html alone ely "$(v 1.75 -5.38 -.15)";;
beau) bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/wshots.mjs beaumont/The-13th-Sign-Beaumont.html alone beau "$(v 1.5 -5.68 -.82)";;
esac; done

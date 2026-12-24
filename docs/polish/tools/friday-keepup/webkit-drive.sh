#!/bin/bash
# friday-keepup: the same real-time drive as drive.mjs, in the Mac app's WebKit (the T13.app test bundle in the scratchpad).
#   bash docs/polish/tools/slot.sh bash docs/polish/tools/friday-keepup/webkit-drive.sh <page.html (repo-relative or absolute)> <route folder under Game, e.g. routes/keep-up> <hash> <pilot.js> [seconds=250] [shot-prefix]
# Copies the page into the bundle beside the real one (so its relative links still work), drives it with the road's pilot from the lights,
# prints per stretch frames / avg / p95 / max / over 33 ms / canvas width, and the longest frame and memory.
S=/private/tmp/claude-501/s/722965113166/scratchpad/srapp/T13.app; R="$(cd "$(dirname "$0")/../../../.." && pwd)"
PAGE="$1"; [ "${PAGE:0:1}" = "/" ] || PAGE="$R/$PAGE"; DIR="$2"; HASH="$3"; PIL="$4"; [ "${PIL:0:1}" = "/" ] || PIL="$R/$PIL"; SECS="${5:-250}"; SHOT="$6"
G="$S/Contents/Resources/Game/$DIR"; NAME="fk-$$.html"; mkdir -p "$G"; cp "$PAGE" "$G/$NAME"
REC="window.__fk=[];(()=>{let l=0;const f=t=>{if(l){let s=-1,w=0;try{s=r.s;w=scene.width}catch(x){}__fk.push([t-l,s,w])}l=t;requestAnimationFrame(f)};requestAnimationFrame(f)})();1"
DRV="$(cat "$PIL");(()=>{const rs0=raceStep;raceStep=function(S,h,a){return rs0(S,h,(typeof r!=='undefined'&&S===r&&clock>=21)?pilot(S):a)};try{if(typeof phase!=='undefined'&&phase==='menu')start(true)}catch(x){};return 1})()"
SUM="(()=>{const F=__fk,sec=(typeof ROUTE==='object'&&ROUTE.sections)||[];const st=a=>{if(!a.length)return null;const d=a.map(f=>f[0]).sort((x,y)=>x-y);return {n:d.length,avg:+(d.reduce((x,y)=>x+y,0)/d.length).toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),max:+d[d.length-1].toFixed(1),over33:d.filter(v=>v>33.4).length,w:Math.round(a.reduce((x,f)=>x+f[2],0)/a.length)}};
 const o=[JSON.stringify({reached:Math.round(r.s),end:r.end,all:st(F.filter(f=>f[1]>1)),err:(window.__errs||[]).slice(0,3)})];for(let i=0;i<sec.length;i++){const a=Math.max(1,sec[i][0]),b=i+1<sec.length?sec[i+1][0]:1e9,x=st(F.filter(f=>f[1]>=a&&f[1]<b));if(x)o.push(JSON.stringify({from:Math.round(sec[i][0]),name:sec[i][1],...x}))}return o.join('\n')})()"
MEM="(()=>{return JSON.stringify({mem:performance.memory?performance.memory.usedJSHeapSize/1048576|0:null,canvas:scene.width+'x'+scene.height,dpr:devicePixelRatio})})()"
ARGS=("$S/Contents/MacOS/ThirteenthSign" --check "$DIR/$NAME#$HASH" "until window.ready===true" "until window.ready===true" "until window.ready===true" "$REC" "$DRV" "$MEM")
# with a shot prefix: a picture every 16 s from 24 s (the race's own clock starts at the lights, 21 s in), with the road metre printed for each
if [ -n "$SHOT" ]; then for t in $(seq 24 16 $((SECS-8))); do ARGS+=("wait 16" "'s'+(r.s|0)" "shot ${SHOT}-$(printf %03d $t)s.jpg"); done; ARGS+=("wait 8"); else ARGS+=("wait $SECS"); fi
ARGS+=("$MEM" "$SUM")
"${ARGS[@]}" 2>&1 | grep -v '^$'
rm -f "$G/$NAME"

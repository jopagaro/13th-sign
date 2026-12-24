(()=>{const A=window.__AUTO;if(!A||typeof W!=='object'||W.talking||W.busy)return;const e=W.eli||(W.P&&W.P.ELI);if(!e||e.hide||e.ride)return;
 if(W.act){const f=W.act;W.act=null;f();return 'act '+W.beat}
 const T=A[W.beat];if(!T)return;const t=typeof T==='function'?T():T;if(!t)return;
 if(!e.go&&e.__ap){e.auto=0;e.__ap=0}
 if(e.__apT!==W.beat||(!e.go&&Math.hypot(e.s-t[0],e.x-t[1])>.5)){walkTo(e,[t]);e.auto=1;e.__ap=1;e.__apT=W.beat;return 'walk '+W.beat+' '+t.map(v=>v.toFixed(1))}})()

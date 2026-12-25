// libra-map: stills along the proposed route. node aerial2.mjs '<jobs: [[name, setupJS, S, eyeJS, lookJS, fov]]>'
import {open,ROOT,sleep} from '/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/libra/cdp.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const OUT='/private/tmp/claude-501/s/722965113166/scratchpad/lm/prop/';mkdirSync(OUT,{recursive:true});
const jobs=JSON.parse(process.argv[2]);
const B=await open('routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s='+(process.argv[3]||'libra-race'),{w:1280,h:720,timeout:180000,extraWait:6000});
await B.e(`(()=>{window.__c0=camera;camera=function(a,l,f,b,nr){const k=window.__cam;if(k)return (typeof cam0==="function"?cam0:__c0)(k[0],k[1],k[2],0,.3);return __c0(a,l,f,b,nr)};
 window.__d0=drawEnvironment;drawEnvironment=function(s,...a){return __d0(window.__S??s,...a)};window.__T0=A.turn;
 const st=document.createElement('style');st.textContent='body *:not(canvas){visibility:hidden!important} canvas{visibility:visible!important}';document.head.append(st);return 1})()`);
for(const [nm,setup,S,eye,look,fov] of jobs){
 const v=await B.e(`(()=>{${setup};window.__S=${S};window.__cam=[${eye},${look},${fov}];return JSON.stringify(window.__cam.slice(0,2).map(p=>p.map(v=>+v.toFixed(0))))})()`).catch(e=>'ERR '+e.message);
 await sleep(3000);await B.shot(OUT+nm+'.png');console.log('shot',nm,v);
}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,8).join('\n'));
await B.close();

// libra-map: aerial / top-down stills of the Libra page. node aerial.mjs '<jobs: [[name, S, eye[3], look[3], fov, fogfree]]>'
import {open,ROOT,sleep} from '/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/libra/cdp.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const OUT='/private/tmp/claude-501/s/722965113166/scratchpad/lm/aerial/';mkdirSync(OUT,{recursive:true});
const jobs=JSON.parse(process.argv[2]);const W=+process.argv[3]||1600,H=W*9/16;
const B=await open('routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-door',{w:W,h:H,timeout:180000,extraWait:6000});
await B.e(`(()=>{window.__a0=airAt;window.__c0=camera;camera=function(a,l,f,b,nr){const k=window.__cam;if(k)return (typeof cam0==="function"?cam0:__c0)(k[0],k[1],k[2],0,k[3]||.3);return __c0(a,l,f,b,nr)};
 window.__d0=drawEnvironment;drawEnvironment=function(s,...a){return __d0(window.__S??s,...a)};
 airAt=function(s){const v=__a0(s);if(window.__clear){v[1]=window.__clear}return v};
 document.querySelectorAll('.s13,.s13-card,#hud,.hud').forEach(e=>e.style.display='none');return 1})()`);
for(const [nm,S,eye,look,fov,clear,near] of jobs){
 await B.e(`window.__S=${S};window.__clear=${clear||0};window.__cam=[${JSON.stringify(eye)},${JSON.stringify(look)},${fov},${near||.3}];1`);
 await sleep(3500);await B.shot(OUT+nm+'.png');console.log('shot',nm);
}
console.log('errors',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,8).join('\n'));
await B.close();

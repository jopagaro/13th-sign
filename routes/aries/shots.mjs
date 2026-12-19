// SHOTS='[[metres,camera],...]' OUT=<dir>: drives the pilot from the start and takes a picture at each distance. VIEWS='{"name":{"eye":[s,x,z],"at":[s,x,z],"fov":50,"s":1200}}' adds free cameras.
import('node:fs');
for(let i=0;i<300&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,200));
console.log(await e('window.ready?"ready "+window.sceneSize+" vertices":statusEl.textContent'));
await e(readFileSync(process.env.PILOT,'utf8')+`
var cout=document.createElement("canvas");cout.width=1280;cout.height=720;var out=cout.getContext("2d"),tt=21,log=[];
function grab(){out.drawImage(scene,0,0,1280,720);out.drawImage(hud,0,0);return cout.toDataURL("image/jpeg",.92).split(",")[1]}
function driveTo(m,c){let hit=0;while(r.s<m&&!r.end){raceStep(r,1/120,pilot(r));tt+=1/120;if(r.damage>=1)hit++}paint(tt,r,c||0,"play",true);return grab()}
function finishRun(){let hits=0,w=0;while(!r.end&&tt<400){raceStep(r,1/120,pilot(r));tt+=1/120;if(r.damage>=1)hits++;w=max(w,abs(r.x))}return JSON.stringify({won:r.won,time:r.finishTime,s:r.s,aria:r.b,hits,widest:w})}
function coast(q){for(let i=0;i<q*120;i++){raceStep(r,1/120,{});tt+=1/120}paint(tt,r,0,"play",true);return grab()}
function view(V){const S=fresh(),c0=camera;S.s=V.s??V.eye[0];S.x=V.x||0;S.b=V.b??S.s+14;S.bx=-2;S.v=0;
 camera=()=>c0(at(...V.eye),at(...V.at),V.fov||50,0,.3);try{take(60,S,0)}finally{camera=c0}ctx.clearRect(0,0,1280,720);return grab()}`);
const save=(n,a)=>writeFileSync(process.env.OUT+'/'+n+'.jpg',Buffer.from(a,'base64'));
if(process.env.MENU)save('menu',await e('paint(-8,r,0,"menu",true);grab()')),save('fly',await e('paint(17,r,0,"play",true);grab()')),save('fly2',await e('paint(19,r,0,"play",true);grab()'));
for(const [m,c] of JSON.parse(process.env.SHOTS||'[]'))save('d'+String(m).padStart(4,'0')+(c?'-'+c:''),await e('driveTo('+m+','+(c||0)+')'));
for(const [n,v] of Object.entries(JSON.parse(process.env.VIEWS||'{}')))save('v-'+n,await e('view('+JSON.stringify(v)+')'));
if(process.env.RUN){console.log(await e('finishRun()'));save('end0',await e('coast(0.1)'));save('end1',await e('coast(2.2)'))}
if(process.env.PERF)console.log(await e(`(()=>{let a=performance.now();for(let i=0;i<30;i++){paint(40,Object.assign(fresh(),{s:+${process.env.PERF}+i,b:${process.env.PERF}+20}),0,'play',true);gl.finish()}const p=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return 'ms per frame '+((performance.now()-a)/30).toFixed(1)})()`));

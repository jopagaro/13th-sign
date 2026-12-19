// SHOTS: JSON list. {s,cam,x,v} = chase view at s; {s,eye:[s,x,z],at:[s,x,z],fov} = free camera in road coordinates; {t,cam} = scripted drive up to race time t
for(let i=0;i<600&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
console.log(await e('window.ready||statusEl.textContent'),await e('sceneInfo?JSON.stringify({quads:sceneInfo.quads,chunks:sceneInfo.chunks.length,lamps:sceneInfo.lamps,halos:sceneInfo.glows.length,load:Math.round(performance.now())}):""'));
await e(readFileSync('pilot.js','utf8')+`
var cout=document.createElement("canvas");cout.width=1280;cout.height=720;var out=cout.getContext("2d"),steps=0,FREE=null;
const camera0=camera;camera=function(...a){FREE?camera0(at(...FREE.eye),at(...FREE.at),FREE.fov||50,0,.1):camera0(...a)};
function grab(){out.drawImage(scene,0,0,1280,720);if(!FREE)out.drawImage(hud,0,0);return cout.toDataURL("image/jpeg",.9).split(",")[1]}
function snap(o){FREE=null;
 if(o.t!==undefined){if(o.t>=21)while(steps<Math.round((o.t-21)*120)){raceStep(r,1/120,pilot(r));steps++}paint(o.t,r,o.cam||0,o.t<0?'menu':'play',true);return grab()}
 const S=fresh();S.s=o.s;S.x=o.x??-1.4;S.b=o.s+(o.gap??14);S.bx=o.bx??1.3;S.v=o.v??44;S.time=o.s/45;S.rpm=5200;S.gear=4;S.tr=[];S.ents=[...S.o];FREE=o.eye?o:null;
 paint(21+o.s/45,S,o.cam||0,'play',true);return grab()}
function ms(s){const S=fresh();S.s=s;S.b=s+14;S.tr=[];S.ents=[...S.o];const px=new Uint8Array(4);let t=performance.now();for(let i=0;i<10;i++){take(30,S,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return [Math.round((performance.now()-t)/10*10)/10,Math.round(drawnQuads)]}`);
let i=0;for(const o of JSON.parse(process.env.SHOTS||'[]')){const a=await e('snap('+JSON.stringify(o)+')');writeFileSync(process.env.OUT+'/'+(o.n||(o.t!==undefined?'t'+String(o.t).padStart(4,'0'):'s'+String(o.s).padStart(4,'0'))+(o.cam?'c'+o.cam:'')+(o.eye?'f'+i:''))+'.jpg',Buffer.from(a,'base64'));i++}
if(process.env.PERF)for(const s of JSON.parse(process.env.PERF))console.log('ms/frame, quads at',s,await e('JSON.stringify(ms('+s+'))'));
// DRIVE=1: the scripted driver takes the whole road; prints anything that slows it down
if(process.env.DRIVE)console.log(await e(`(()=>{const S=fresh(),L=[];let last=0,hits=0,min=99;for(let j=0;j<120*400&&S.end<4;j++){const v=S.v;S.park=1;raceStep(S,1/120,pilot(S));if(S.damage>=.55&&last<.3)L.push([S.s,S.x,v,S.v].map(a=>a.toFixed(1)).join('/'));last=S.damage}return JSON.stringify({finish:S.finishTime,won:S.won,s:S.s,x:S.x,v:S.v,vera:[S.b,S.bx],contacts:L,traffic:S.tr.length})})()`));

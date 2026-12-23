// Top-down "where may Eli stand" over the real render, inside the opening (one page, scenes in shell.js).
// node topdown.mjs <tag> <hash> [scene] [tileMetres]  -> docs/polish/shots/clipping/school/<tag>-<scene>-<i>.png. Run via slot.sh.
import {open,sleep} from '../cdp.mjs';import path from 'node:path';
const [tag,hash,want,tileS='26']=process.argv.slice(2);
const B=await open('opening/The-13th-Sign-Opening.html#'+hash,{timeout:120000,extraWait:6000});
try{
 const info=await B.e(`(()=>{const n=${JSON.stringify(want||'')}||active.name,s=scenes[n].scene;let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;for(const a of s.AREAS){X0=Math.min(X0,a[0]);Y0=Math.min(Y0,a[1]);X1=Math.max(X1,a[2]);Y1=Math.max(Y1,a[3])}
  return {n,active:active.name,scenes:Object.keys(scenes),b:[X0,Y0,X1,Y1],p:[s.player.x,s.player.y,s.player.z],nA:s.AREAS.length,nB:s.BOXES.length,npcs:(s.npcs||[]).length}})()`);
 console.log(JSON.stringify(info));
 const [X0,Y0,X1,Y1]=info.b,T=+tileS;const tiles=[];for(let y=Y0;y<Y1;y+=T*720/1280)for(let x=X0;x<X1;x+=T)tiles.push([x+T/2,y+T*720/1280/2]);
 let i=0;for(const [cx,cy] of tiles){
  await B.e(`(()=>{const env=scenes[${JSON.stringify(info.n)}];if(active!==env){active=env;hudTo(env,env)}for(const el of document.querySelectorAll('body *'))if(el.id!=='scene'&&!el.contains(cv)&&el.id!=='ov')el.style.visibility='hidden';
   const f=.9,asp=cv.clientWidth/cv.clientHeight,H=${T}/2/(Math.tan(f/2)*asp),z=env.scene.player.z;env.scene.free={eye:[${cx},${cy},z+H],at:[${cx},${cy}+.0005,z],fov:f};window.__td={cx:${cx},cy:${cy},H,f,asp,z};return 1})()`);
  await sleep(1200);
  await B.e(`(()=>{const env=scenes[${JSON.stringify(info.n)}],s=env.scene,{cx,cy,H,f,asp,z}=__td;let o=document.getElementById('ov');if(!o){o=document.createElement('canvas');o.id='ov';o.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:99';document.body.append(o)}
   const r=cv.getBoundingClientRect();o.style.left=r.left+'px';o.style.top=r.top+'px';o.style.width=r.width+'px';o.style.height=r.height+'px';o.width=r.width;o.height=r.height;const g=o.getContext('2d');g.clearRect(0,0,o.width,o.height);
   const t=Math.tan(f/2),P=(x,y,zz=z)=>{const h=H-(zz-z);return [(1+(x-cx)/(h*t*asp))*o.width/2,(1-(y-cy)/(h*t))*o.height/2]};
   const R=.1,hw=H*t*asp,hh=H*t,c={};for(let x=cx-hw;x<cx+hw;x+=R)for(let y=cy-hh;y<cy+hh;y+=R){const q={x,y,z:s.player.z,vx:0,vy:0,v:0};try{s.collide(q,x,y)}catch(e){}if(Math.abs(q.x-x)<1e-6&&Math.abs(q.y-y)<1e-6){const [a,b]=P(x-R/2,y+R/2),[cc,d]=P(x+R/2,y-R/2);g.fillStyle='rgba(0,255,0,.28)';g.fillRect(a,b,cc-a,d-b)}}
   g.lineWidth=2;g.strokeStyle='#f22';for(const bb of s.BOXES){const [a,b]=P(bb[0],bb[3]),[cc,d]=P(bb[2],bb[1]);g.strokeRect(a,b,cc-a,d-b)}
   g.fillStyle='#ff0';for(const n of s.npcs||[]){if(n.gone)continue;const [a,b]=P(n.x,n.y);g.beginPath();g.arc(a,b,.25/(H*t)*o.height/2,0,7);g.fill()}
   g.fillStyle='#fff';g.font='14px monospace';for(let x=Math.ceil((cx-hw)/2)*2;x<cx+hw;x+=2){const [a]=P(x,0);g.fillText(x,a,14)}for(let y=Math.ceil((cy-hh)/2)*2;y<cy+hh;y+=2){const [,b]=P(0,y);g.fillText(y,2,b)}return 1})()`);
  await sleep(300);const f=`docs/polish/shots/clipping/school/${tag}-${info.n}-${i++}.png`;await B.shot(f);console.log('shot',f,cx.toFixed(1),cy.toFixed(1))}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}

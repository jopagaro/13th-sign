// checks the new collide(): a seated person blocks at the knees, a stopped ghost turns solid once he is clear, a walking ghost stays passable
import {open} from '../clipping/cdp.mjs';
for(const p of process.argv.slice(2)){const B=await open(p,{timeout:90000});
 console.log(p,await B.e(`(()=>{const n=npcs.find(n=>!n.off&&!n.seated)||npcs[0],s=npcs.find(n=>n.seated&&!n.off),r={};
  const save={x:n.x,y:n.y,g:n.ghost,ro:n.route};
  n.ghost=1;n.route=[[n.x+5,n.y]];let c={x:n.x+.2,y:n.y,z:n.z,vx:0,vy:0};collide(c,c.x,c.y);r.walkingGhostPass=Math.abs(c.x-(n.x+.2))<1e-6;
  n.route=null;c={x:n.x+.3,y:n.y,z:n.z,vx:0,vy:0};collide(c,c.x,c.y);r.nearStoppedGhostStill=n.ghost;c={x:n.x+1.2,y:n.y,z:n.z,vx:0,vy:0};collide(c,c.x,c.y);r.clearedAfter=n.ghost;
  c={x:n.x+.3,y:n.y,z:n.z,vx:0,vy:0};collide(c,c.x,c.y);r.pushedTo=+Math.hypot(c.x-n.x,c.y-n.y).toFixed(2);n.ghost=save.g;n.route=save.ro;
  if(s){const kx=s.x+.28*Math.sin(s.h),ky=s.y+.28*Math.cos(s.h);c={x:kx+.1,y:ky,z:s.z,vx:0,vy:0};collide(c,c.x,c.y);r.kneePushed=+Math.hypot(c.x-kx,c.y-ky).toFixed(2)}else r.kneePushed='no seated person now';
  return JSON.stringify(r)})()`).catch(e=>'ERR '+e.message));await B.close()}

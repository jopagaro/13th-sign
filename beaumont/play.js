// ---------- what people do ----------
function party(dt){for(const c of COUPLES){if(c.off)continue;const u=clock*c.w,m=c.a;c.h+=c.w*dt;m.h=c.h+.25*sin(clock*.5+c.x);m.x=c.x+.35*sin(u*1.7+c.x)-sin(m.h)*CGAP/2;m.y=c.y+.28*cos(u*1.3+c.y)-cos(m.h)*CGAP/2;together(m,c.b)}
 for(const n of npcs){n.v=0;if(n.path&&!n.off)walker(n,dt)}}
// someone walking a round: steady pace, turning as they go, waiting for whoever stands in the way
function walker(n,dt){n.pi??=0;n.wait??=2+random()*3;n.sp??=0;const q=n.path[n.pi];let go=0;
 if(n.wait>0){n.wait-=dt;if(n.wait<=0)n.pi=(n.pi+1)%n.path.length}
 else{const dx=q[0]-n.x,dy=q[1]-n.y,d=hypot(dx,dy),h=atan2(dx,dy);const near=hypot(player.x-n.x,player.y-n.y),ah=abs(angd(atan2(player.x-n.x,player.y-n.y),n.h))<1;n.h+=angd(h,n.h)*ease(4,dt);
  if(d<.12){if(q[2])n.wait=q[2];else n.pi=(n.pi+1)%n.path.length}else go=near<1&&ah?0:min(1,d/.5+.25)}
 n.sp+=((go?.85*go:0)-n.sp)*ease(5,dt);n.x+=sin(n.h)*n.sp*dt;n.y+=cos(n.h)*n.sp*dt;n.v=0;n.clipw=n.sp>.12;play(n,n.sp>.12?'traywalk':'tray')}
// PLACEHOLDER, as in the first build: walk up to Bianca and the evening ends. The written evening (../writing/saturday, section libra) is not in yet.
// Scene hand-off: #next=<relative url> in the address sends the player on from here; otherwise the end card shows
const NEXT=(/next=([^&]+)/.exec(location.hash)||[])[1];
function arrive(){state='done';$('end').style.opacity=1;if(NEXT){$('end').innerHTML='';setTimeout(()=>{location.href=decodeURIComponent(NEXT)},1700)}}
function story(dt){if(state!=='play'||testing)return;const b=who.bianca,d=hypot(player.x-b.x,player.y-b.y);$('goal').textContent='Find Bianca \u00b7 '+d.toFixed(0)+' m';if(d<1.1)arrive()}

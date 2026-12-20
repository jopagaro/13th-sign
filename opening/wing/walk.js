// ---------- people on their way somewhere ----------
// n.path is a list of [x, y, {wait, h, clip}]: n goes from point to point, over and over; at a point with a wait he stops that many seconds, turns to h and does clip.
// He steers round whoever is in front of him, gives way if there is no room, and never walks into anybody. W says where the floor is and where one may walk.
function walkers(dt,W){const all=[player,...npcs];npcs.forEach((n,me)=>{if(n.gone)return;
 if(!n.path){n.v=0;if(n.home!==undefined)n.h+=angd(n.home,n.h)*ease(3,dt);return}
 if(n.hold>0){n.hold-=dt;n.v=0;return}
 const q=n.path[n.at||0],o=q[2]||{},dx=q[0]-n.x,dy=q[1]-n.y,d=hypot(dx,dy);
 if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*ease(7,dt);if(n.was){const g=n.was;if(g.h!==undefined)n.h+=angd(g.h,n.h)*ease(4,dt);n.clip=n.wait>.6&&n.v<.15&&g.clip?g.clip:'idle'}if(n.wait<=0){n.clip='idle';n.was=null}return}
 if(d<(o.wait?.12:.4)){n.at=((n.at||0)+1)%n.path.length;if(o.wait){n.wait=o.wait*(.85+.3*random());n.was=o}return}
 let want=atan2(dx,dy),top=n.sp||1.25,side=0;
 for(let i=0;i<all.length;i++){const a=all[i];if(a===n||a.gone||abs(a.z-n.z)>1.2)continue;const ex=a.x-n.x,ey=a.y-n.y,l=hypot(ex,ey);if(l>1.7||l<1e-3)continue;const f=(ex*sin(n.h)+ey*cos(n.h))/l,r=(ex*cos(n.h)-ey*sin(n.h));if(f<.35)continue;
  const same=a.v>.3&&cos(angd(a.h,n.h))>.6;if(same){if(l<1.05)top=min(top,a.v*.85);continue}
  if(i>0&&i-1>me&&a.path&&!(a.wait>0))continue;                                                       // of two who meet, one steps aside
  side+=(r>=0?-1:1)*(1-l/1.7)*1.5;if(l<.72&&f>.75)top=0;else if(l<1)top=min(top,.55)}
 if(side)want+=clamp(side,-1,1);
 const t=angd(want,n.h);n.h+=clamp(t*ease(9,dt),-3.4*dt,3.4*dt);const go=top*max(.12,cos(t))*(o.wait?min(1,.35+d*1.2):1);n.v+=((top?go:0)-n.v)*ease(5,dt);
 const ox=n.x,oy=n.y;n.x+=sin(n.h)*n.v*dt;n.y+=cos(n.h)*n.v*dt;
 for(const a of all){if(a===n||a.gone||abs(a.z-n.z)>1.2)continue;const ex=n.x-a.x,ey=n.y-a.y,l=hypot(ex,ey);if(l<.5&&l>1e-4){const k=(.5-l)*ease(14,dt)/l;n.x+=ex*k;n.y+=ey*k}}
 if(!W.ok(n.x,n.y,n.z)){if(W.ok(n.x,oy,n.z))n.y=oy;else if(W.ok(ox,n.y,n.z))n.x=ox;else{n.x=ox;n.y=oy}}
 const g=W.floor(n.x,n.y,n.z);n.z+=(g-n.z)*ease(14,dt)})}

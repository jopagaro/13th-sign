// racing (24 Dec): Vera no longer waits or lets him by (racekit AIK: fair opponents), so the check drives the reference driver
// (docs/polish/tools/racing/refpilot.js: the 911's own bend table at margin 1.12, round whoever is in the way) in place of the old Vera follower.
// racing: one reference driver for every race page (not part of any page). The car: routes/taurus/pilot.js (the Saturday pilots' own: the
// bends from the 911's yaw and slip lines with margin m, 1.12 by default), the width from RT.halfAt. The bike: routes/scorpio/pilot.js (m 1:
// about all the tyres give). Both go round whoever is in the way. pilot(S, m) like the roads' own pilots, so sim.cjs can load it as one.
var VM=null;
var PEND=roadStart+track.length-1;
const hw_=s=>RT.halfAt?RT.halfAt(s):4.61;
function vtabCar(m){const T=[];for(let s=roadStart;s<PEND-4;s+=2){let c=abs((heading(s+8)-heading(s-3))/11),v=10;while(v<60&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function vtabBike(m,a=3){const T=[];for(let s=roadStart;s<PEND-4;s+=2){const c=abs((heading(s+10)-heading(s-6))/16);T.push(min(70,sqrt(9.81*a*m/max(c,1e-4))))}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*9.5*m));return T}
function pilot(S,m){
 if(ME==='bike'){m=m||1;VM=VM||{};const T=VM['b'+m]=VM['b'+m]||vtabBike(m);let {s,x,v}=S;const vel=S.vel||0;
  const c=(heading(s+30)-heading(s+6))/24,L=hw_(s);let target=clamp(-c*40,-1,1)*(L-1.6);
  for(const o of S.o||[]){const g=o.s-s,W=2.3;if(g<-5||g>26)continue;if(abs(g)<5){target=x<o.x?min(target,o.x-W):max(target,o.x+W);continue}
   if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.6)t=x<o.x?o.x+W:o.x-W;target=t}}
  target=clamp(target,-L+.8,L-.8);
  const d=clamp((target-x)*.11-vel*.09,-.95,.95),lim=T[floor((s+v*.5-roadStart)/2)]||20;
  return {left:max(0,-d)+1e-4,right:max(0,d)+1e-4,gas:v<lim-.5?1:0,brake:v>lim+1.2?1:0}}
 m=m||1.12;VM=VM||{};const T=VM[m]=VM[m]||vtabCar(m);let {s,x,vel,v}=S;
 let c=(heading(s+22)-heading(s+2))/20,L=hw_(s),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.o||[]){const g=o.s-s,W=2.35;if(g<-4.6||g>24)continue;if(abs(g)<5){if(x<o.x)target=min(target,o.x-W);else target=max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 for(const o of S.tr||[]){const g=(o.s-s),W=2.6;if(g<-5||g>18+max(0,v-o.v)*1.7)continue;if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=T[floor((s+v*.14-roadStart)/2)]||20;
 return {left:max(0,-d),right:max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:m<1.2&&v<lim-5&&S.boost>.15?1:0}}

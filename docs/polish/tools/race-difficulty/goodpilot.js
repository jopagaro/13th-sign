// race-difficulty: a good driver for the car races (test only, not part of any page): ../racing/refpilot.js, with its bend table taken from
// raceStep as it really drives, steering into the bend (hold: up to 42% less outward pull, as any player gets by steering in), margin m (1.12).
// It still never slides or drafts on purpose. pilot(S, m) like the roads' own pilots.
var VM=null;
var PEND=roadStart+track.length-1;
const hw_=s=>RT.halfAt?RT.halfAt(s):4.61;
function vtabCar(m){const T=[];for(let s=roadStart;s<PEND-4;s+=2){let c=abs((heading(s+8)-heading(s-3))/11),H=1-.42*sm(.002,.012,c),v=10;while(v<60&&sin(max(.02,.245-c*v*.19*H))*min(34,v*.945)>.108*c*v*v*m*H)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function pilot(S,m){
 m=m||1.12;VM=VM||{};const T=VM[m]=VM[m]||vtabCar(m);let {s,x,vel,v}=S;
 let c=(heading(s+22)-heading(s+2))/20,L=hw_(s),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.o||[]){const g=o.s-s,W=2.35;if(g<-4.6||g>24)continue;if(abs(g)<5){if(x<o.x)target=min(target,o.x-W);else target=max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 for(const o of S.tr||[]){const g=(o.s-s),W=2.6;if(g<-5||g>18+max(0,v-o.v)*1.7)continue;if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=T[floor((s+v*.14-roadStart)/2)]||20;
 return {left:max(0,-d),right:max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:v<lim-5&&S.boost>.15?1:0}}

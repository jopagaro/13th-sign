// ---------- a scripted rider for tests; not part of the game page (../scorpio/pilot.js; hsh in place of the harness's hh, and no throttle cut on the grid) ----------
// The bike's own assist keeps it on the road's line; the pilot asks for a lean on top of that (a stick, so the values are fractions) to hold a line
// across the road, and keeps to a speed the next bends allow. pilot(S, m): m scales the bends (1: about all the tyres give). sloppy(S): rides at
// m .9, runs wide, and now and then shuts the throttle for a second for no reason, the way somebody new to a big bike does.
var VM=null;
var PEND=roadStart+track.length-1;
function vtab(m,a=3){const T=[];for(let s=roadStart;s<PEND-4;s+=2){const c=abs((heading(s+10)-heading(s-6))/16);T.push(min(70,sqrt(9.81*a*m/max(c,1e-4))))}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*9.5*m));return T}
function pilot(S,m=1,wide=0){VM=VM||{};const k=m+':'+wide,T=VM[k]=VM[k]||vtab(m);let {s,x,v}=S;const vel=S.vel||0;
 const c=(heading(s+30)-heading(s+6))/24,L=halfW(s);let target=clamp(-c*40,-1,1)*(L-1.6)*(1-wide)+wide*clamp(c*60,-1,1)*(L-1.4);
 for(const o of S.o||[]){const g=o.s-s,W=2.3;if(g<-5||g>26)continue;if(abs(g)<5){target=x<o.x?min(target,o.x-W):max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.6)t=x<o.x?o.x+W:o.x-W;target=t}}
 target=clamp(target,-L+.8,L-.8);
 const d=clamp((target-x)*.11-vel*.09,-.95,.95),lim=T[floor((s+v*.5-roadStart)/2)]||20;
 return {left:max(0,-d)+1e-4,right:max(0,d)+1e-4,gas:v<lim-.5?1:0,brake:v>lim+1.2?1:0}}
function sloppy(S){const a=pilot(S,.9,.6),k=floor(S.s/150);if(S.s>150&&hsh(k,7)<.35&&S.s%150<40)a.gas=0;return a}

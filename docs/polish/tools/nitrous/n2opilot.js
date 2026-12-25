// nitrous: goodpilot.js plus nitrous used well (test only). The two longest fast stretches out of a corner (from a low of its bend table on to
// where it next drops under 45 m/s; longest first, 300 m apart) each get a shot on the way out of the corner, on the throttle; one of the two is the best exit in the last quarter (kept for the end). N2O_MODE='flat': the
// two longest flat-out straights instead. N2O_USE=0 drives the same pilot without firing.
// Used by sim.cjs (PILOT=../nitrous/n2opilot PRE="var RACE_N2O=2") and race.mjs.
// (goodpilot.js, copied: pilot -> pilot0) race-difficulty: a good driver for the car races (test only, not part of any page): ../racing/refpilot.js, with its bend table taken from
// raceStep as it really drives, steering into the bend (hold: up to 42% less outward pull, as any player gets by steering in), margin m (1.12).
// It still never slides or drafts on purpose. pilot(S, m) like the roads' own pilots.
var VM=null;
var PEND=roadStart+track.length-1;
const hw_=s=>RT.halfAt?RT.halfAt(s):4.61;
function vtabCar(m){const T=[];for(let s=roadStart;s<PEND-4;s+=2){let c=abs((heading(s+8)-heading(s-3))/11),H=1-.42*sm(.002,.012,c),v=10;while(v<60&&sin(max(.02,.245-c*v*.19*H))*min(34,v*.945)>.108*c*v*v*m*H)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function pilot0(S,m){
 m=m||1.12;VM=VM||{};const T=VM[m]=VM[m]||vtabCar(m);let {s,x,vel,v}=S;
 let c=(heading(s+22)-heading(s+2))/20,L=hw_(s),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.o||[]){const g=o.s-s,W=2.35;if(g<-4.6||g>24)continue;if(abs(g)<5){if(x<o.x)target=min(target,o.x-W);else target=max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 for(const o of S.tr||[]){const g=(o.s-s),W=2.6;if(g<-5||g>18+max(0,v-o.v)*1.7)continue;if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}
 target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=T[floor((s+v*.14-roadStart)/2)]||20;
 return {left:max(0,-d),right:max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:v<lim-5&&S.boost>.15?1:0}}

var N2P=null;
function pilot(S,m){
 const a=pilot0(S,m);m=m||1.12;const T=VM[m];
 if(!N2P){N2P={runs:[]};const n=T.length,s_=i=>roadStart+2*i;
  // a corner's exit onto a fast stretch: from any point where the bend table is under 54 m/s and rising, scored by how much faster than the apex it lets the car go over the
  // next 800 m (until it next needs slowing under the apex speed)
  for(let i=1;i<n-1;i+=5){if(!(T[i]<54&&T[i+1]>=T[i]-.01))continue;let j=i+1,sc=0;while(j<n&&j<i+400&&T[j]>=T[i]-1){sc+=min(T[j],60)-T[i];j++}
   const a=s_(i);if(a>30&&a<finish-200&&2*(j-i)>150)N2P.runs.push([a,sc*2,T[i]])}
  if(typeof N2O_MODE!=='undefined'&&N2O_MODE==='flat'){N2P.runs=[];let i=0;while(i<n){if(T[i]>=56){let j=i;while(j<n&&T[j]>=56)j++;const a=max(s_(i),30),b=min(s_(j),finish-60);if(b-a>60)N2P.runs.push([a,b-a]);i=j}else i++}}
  // one shot kept for the end: the best exit in the last quarter, then the best of the rest (N2O_MODE 'top2': simply the two best)
  N2P.runs.sort((p,q)=>q[1]-p[1]);N2P.pick=[];let late=N2P.runs.find(r=>r[0]>finish*.75);
  if(!late){let i=floor((finish*.75-roadStart)/2),bl=0;while(i<n){if(T[i]>=56){let j=i;while(j<n&&T[j]>=56)j++;const a=s_(i),b=min(s_(j),finish-40);if(b-a>bl){bl=b-a;late=[a,0,T[i]]}i=j}else i++}if(bl<120)late=null}   // else the longest flat-out run in the last quarter
  if(late&&!(typeof N2O_MODE!=='undefined'&&N2O_MODE==='top2'))N2P.pick.push(late);
  for(const r of N2P.runs){if(N2P.pick.length>=2)break;if(N2P.pick.every(q=>abs(q[0]-r[0])>200))N2P.pick.push(r)}}
 const use=typeof N2O_USE==='undefined'||N2O_USE;
 if(use&&a.gas&&!a.brake&&S.n2t!==undefined&&S.n2t<0)for(const [s0,len] of N2P.pick)if(S.s>s0+4&&S.s<s0+90&&S.v>13)a.n2o=1;
 return a}

// ---------- a scripted driver for tests; not part of the game page (not in files.txt) ----------
// pilot(S, m): {left, right, gas, brake, boost} for the car at S (the kit's r). m: how hard it takes the bends (1 clean, more is slower).
// Round the island the line is tight (10.5 m), so it reads the road's own heading a little ahead and keeps to the middle of the lane.
var VM=null;
function vtab(m){const T=[];for(let s=roadStart;s<roadEnd-4;s+=2){let c=abs(wrapA(heading(s+8)-heading(s-3))/11),v=8;while(v<64&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function pilot(S,m=1.12){VM=VM||{};const T=VM[m]=VM[m]||vtab(m);let {s,x,vel,v}=S;
 const L=halfLeo(s),c=wrapA(heading(s+22)-heading(s+2))/20;let target=clamp(c*55,-1,1)*(L-1.6);
 if(s>LN.a-30&&s<LN.b+10)target=0;
 for(const o of S.o||[]){const g=o.s-s,W=2.35;if(g<-4.6||g>24)continue;if(abs(g)<5){if(x<o.x)target=min(target,o.x-W);else target=max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}target=clamp(target,-L+.7,L-.7);
 const look=s>LN.a-20&&s<LN.b+10?3+v*.12:8+v*.2;
 let d=clamp((target-x)*.455-.144*vel+wrapA(heading(s+look)-heading(s-1))*2.71,-1,1),lim=T[floor((s+v*.14-roadStart)/2)]||20;
 return {left:max(0,-d),right:max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:m<1.2&&v<lim-5&&S.boost>.15?1:0}}
// in the page: the pilot drives through the kit's own input, every step (sloppy: never above `cap` m/s and no boost)
function autopilot(m=1.12,cap=99){const s0=raceStep;raceStep=(r,h,a)=>{if(W.ph==='race'&&!r.end){const q=pilot(r,m);a={...a,left:q.left,right:q.right,gas:r.v<cap?q.gas:0,brake:q.brake||(r.v>cap+2?1:0),boost:cap<99?0:q.boost}}return s0(r,h,a)}}

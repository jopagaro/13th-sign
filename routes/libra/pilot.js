// ---------- a scripted driver for tests; not part of the game page ----------
// Evaluated in the page by the headless test: pilot(r) gives the keys for one step of the kit's raceStep, keeping to its side of the road at a
// normal pace (at most 25 m/s, about 56 mph) and round the traffic going its way; ROUTE.half(s) is how far the middle of the car may stray.
var VM=null;function vtab(m){const T=[];for(let s=roadStart;s<roadEnd-4;s+=2){let c=Math.abs((heading(s+8)-heading(s-3))/11),v=10;while(v<60&&Math.sin(Math.max(.02,.245-c*v*.19))*Math.min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=Math.min(T[i],Math.sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function pilot(S,m=1.25){VM=VM||{};const T=VM[m]=VM[m]||vtab(m);let {s,x,vel,v}=S;
 let c=(heading(s+22)-heading(s+2))/20,L=ROUTE.half(s),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.tr||[]){const g=o.s-s,W_=2.35;if(o.dir<0||g<-4.6||g>24)continue;if(Math.abs(g)<5){if(x<o.x)target=Math.min(target,o.x-W_);else target=Math.max(target,o.x+W_);continue}
  if(Math.abs(o.x-target)<W_){let t=x<o.x?o.x-W_:o.x+W_;if(Math.abs(t)>L-.5)t=x<o.x?o.x+W_:o.x-W_;target=t}}target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=Math.min(25,T[Math.floor((s+v*.14-roadStart)/2)]||20);
 return {left:Math.max(0,-d),right:Math.max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:0}}

// ---------- a scripted driver for tests; not part of the game page ----------
// Evaluated in the page by the headless test: pilot(r) gives the keys for one step of the kit's raceStep, keeping to its side of the road at a
// normal pace (at most 25 m/s, about 56 mph) and round the traffic going its way; ROUTE.half(s) is how far the middle of the car may stray.
// libra-build (24 Dec): along whichever line the car is on (the drive to dinner is drive.js DRV.L, longer than ML), and at No. 13 it parks:
// slowly along Beaumont Street, past the M6, into the space on the left under the awning, square to the kerb, and stops (story.js slowStep)
var VM=null;function vtab(m){const T=[],L=lineOf(),end=roadStart+L.T.length;for(let s=roadStart;s<end-4;s+=2){let c=Math.abs((heading(s+8)-heading(s-3))/11),v=10;while(v<60&&Math.sin(Math.max(.02,.245-c*v*.19))*Math.min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=Math.min(T[i],Math.sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function parkPilot(S){const sp=DRV.SPOT,s=S.s,x=S.x,u=W.slow?W.u:S.v,y=S.yaw||0,WB=CARPATH.WB;
 // down the middle of the street, then one smooth S into the space once the tail is past the M6 (pure pursuit, 3.5 m ahead); tuned offline against
 // story.js slowStep: stops 1.6 m past the space's middle, 0.2 m off the kerb, square to it within 8 degrees
 const tx=q=>-1.75-2.17*sm(sp-6.5,sp+2,q),ld=3.5,al=Math.atan2(tx(s+ld)-x,ld)-y,turn=clamp(Math.atan(2*WB*Math.sin(al)/ld)/(1.85*CARPATH.SU),-1,1);
 const want=s<sp-14?4.2:s<sp+1.5?1.8:0;return {left:Math.max(0,-turn),right:Math.max(0,turn),gas:want>0&&u<want-.15?1:0,brake:want>0?(u>want+.3?1:0):(u>.05?1:0),boost:0}}
function pilot(S,m=1.25){VM=VM||{};const key=m+':'+(LINE&&LINE.T.length||0);const T=VM[key]=VM[key]||vtab(m);let {s,x,vel,v}=S;
 if(typeof DRV!=='undefined'&&LINE===DRV.L&&typeof STORY!=='undefined'&&STORY&&s>DRV.SPOT-70)return s>DRV.SPOT-40||W.slow?parkPilot(S):{left:0,right:0,gas:0,brake:v>6?1:0,boost:0};
 let c=(heading(s+22)-heading(s+2))/20,L=ROUTE.half(s),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.tr||[]){const g=o.s-s,W_=2.35;if(o.dir<0||g<-4.6||g>24)continue;if(Math.abs(g)<5){if(x<o.x)target=Math.min(target,o.x-W_);else target=Math.max(target,o.x+W_);continue}
  if(Math.abs(o.x-target)<W_){let t=x<o.x?o.x-W_:o.x+W_;if(Math.abs(t)>L-.5)t=x<o.x?o.x+W_:o.x-W_;target=t}}target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=Math.min(25,T[Math.floor((s+v*.14-roadStart)/2)]||20);
 return {left:Math.max(0,-d),right:Math.max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:0}}

// ---------- a scripted driver for the race to Orpheus (steps.js), for tests; not part of the game page ----------
// Evaluated in the page by the headless test. pilotRace(S, way, m) gives the keys for one step of the kit's raceStep: Virgo's pilot (../virgo/pilot.js)
// on whichever line the car is on now (lines.js: the harbor's, or the hill's once it has gone that way), keeping to the side of `way` ('hill' left,
// 'harbor' right) as it comes up to the fork. m: the margin on the line's speed (1.0 on the limit, 1.08 clean, 1.3 and more careful or slow);
// o.nob: never boosts; o.lift: lifts off for a moment every few hundred metres (a driver looking at the scenery); o.wide: runs wide in the tight bends
var VMR=null;
function vtabR(m){const T=[];const end=roadStart+track.length-6;for(let s=roadStart;s<end;s+=2){let c=Math.abs((heading(s+8)-heading(s-3))/11),v=10;while(v<60&&Math.sin(Math.max(.02,.245-c*v*.19))*Math.min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=Math.min(T[i],Math.sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
function pilotRace(S,way,m=1.08,o={}){
 VMR=VMR||new Map();const key=LINE+'',per=VMR.get(LINE)||new Map();VMR.set(LINE,per);const T=per.get(m)||vtabR(m);per.set(m,T);
 let {s,x,vel,v}=S;const L=RT.halfAt(s);
 // for the hill, from the fork on, steer by the hill's line (straight on) while the race still counts the harbor's metres
 const F=LIBRA10.FORK,FK=LIBRA10.FKD,hw_=way==='hill'&&!LIBRA10.D10.pw&&s>F-30,heading=hw_?(q=>headingL(RACE.LH,q)):globalThis.heading;
 let c=(heading(s+22)-heading(s+2))/20,target=Math.max(-1,Math.min(1,c*55))*(L-1.6)*(o.wide?-.3:1);
 if(!LIBRA10.D10.pw&&s>F-200&&s<FK)target=way==='hill'?-Math.max(L-.9,RACE.M.split(s)+.4):1.4;
 for(const e of S.o||[]){if(LIBRA10.D10.split)break;const g=e.s-s,W=2.35;if(g<-4.6||g>24)continue;if(Math.abs(g)<5){if(x<e.x)target=Math.min(target,e.x-W);else target=Math.max(target,e.x+W);continue}
  if(Math.abs(e.x-target)<W){let t=x<e.x?e.x-W:e.x+W;if(Math.abs(t)>L-.5)t=x<e.x?e.x+W:e.x-W;target=t}}target=Math.max(-L+.7,Math.min(L-.7,target));
 let d=Math.max(-1,Math.min(1,(target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71)),lim=T[Math.floor((s+v*.14-roadStart)/2)]||20;
 if(o.lift&&s>150&&v>18&&(s%420)<38)lim=Math.min(lim,v-3);
 return {left:Math.max(0,-d),right:Math.max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:!o.nob&&v<lim-5&&S.boost>.15?1:0}}

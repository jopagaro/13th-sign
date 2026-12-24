// ---------- a scripted driver for tests; not part of the game page (Saturday's, in this road's metres: halfW is Saturday's, at OLD(s)) ----------
var VM=null;
function vtab(m){const T=[];for(let s=roadStart;s<roadEnd-4;s+=2){let c=abs((heading(s+8)-heading(s-3))/11),v=10;while(v<60&&sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*m)v+=.25;T.push(v)}
 for(let i=T.length-2;i>=0;i--)T[i]=min(T[i],sqrt(T[i+1]**2+2*2*(13/m+9.8*(height(roadStart+2*i+2)-height(roadStart+2*i))/2)));return T}
// o (optional, w3-links 23 Dec, as Libra's pilot-race.js): o.nob never boosts; o.lift lifts off for a moment every 420 m (a sloppy driver)
function pilot(S,m=1.12,o={}){o=o||{};VM=VM||{};const T=VM[m]=VM[m]||vtab(m);let {s,x,vel,v}=S;
 let c=(heading(s+22)-heading(s+2))/20,L=halfW(OLD(s)),target=clamp(c*55,-1,1)*(L-1.6);
 for(const o of S.o||[]){const g=o.s-s,W=2.35;if(g<-4.6||g>24)continue;if(abs(g)<5){if(x<o.x)target=min(target,o.x-W);else target=max(target,o.x+W);continue}
  if(abs(o.x-target)<W){let t=x<o.x?o.x-W:o.x+W;if(abs(t)>L-.5)t=x<o.x?o.x+W:o.x-W;target=t}}target=clamp(target,-L+.7,L-.7);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+8+v*.2)-heading(s-1))*2.71,-1,1),lim=T[floor((s+v*.14-roadStart)/2)]||20;
 if(o.lift&&s>roadStart+150&&v>18&&((s-roadStart)%420)<38)lim=min(lim,v-3);
 return {left:max(0,-d),right:max(0,d),gas:v<lim-.4?1:0,brake:v>lim+1.2?1:0,boost:!o.nob&&m<1.2&&v<lim-5&&S.boost>.15?1:0}}

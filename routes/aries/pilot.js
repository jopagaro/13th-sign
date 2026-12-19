// Test driver: flat out on a tidy line, lifting only for the tightest corners. Not part of the game.
function pilot(S){
 const {s,x,vel,v}=S,c=(heading(s+26)-heading(s+2))/24,line=clamp(c*110,-2.4,2.4)+.5*sin(s*.006);
 const d=clamp((line-x)*.40-.15*vel+(heading(s+16)-heading(s-1))*2.5,-1,1);
 return {left:max(0,-d),right:max(0,d),gas:abs(c)<.0165||v<42,boost:abs(c)<.004&&S.boost>.15&&s>700}
}

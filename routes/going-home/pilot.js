function pilot(S){
 let {s,x,b,vel,v,bv}=S;
 const target=-1.38+1.43*sin(s*.011)+.52*sin(s*.022)+.44*cos(s*.019);
 let d=clamp((target-x)*.455-.144*vel+(heading(s+16)-heading(s-1))*2.71,-1,1);
 return {left:max(0,-d),right:max(0,d),gas:s<370||s>1790||b-s>7+1.53*(v-bv)+2.1*sin(.013*s),boost:s>1805&&s<1990}
}

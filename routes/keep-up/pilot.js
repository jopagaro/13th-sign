// Scripted driver for checks: brakes for what is coming, keeps off traffic, stays close to Vera.
function pilot(S){
 let {s,x,b,vel,v,bv}=S,k=0;
 for(let j=0;j<90;j+=6){const c=abs(heading(s+j+8)-heading(s+j))/8,vm=c>.004?sqrt(17/c):99;k=max(k,(v-sqrt(vm*vm+2*13*j))/4)}
 const H=RT.halfAt(s)-1.1;let target=s<4760?-.6+1.3*sin(s*.011)+.5*sin(s*.022):1.6+1.2*sin(s*.009);
 const cv=(heading(s+26)-heading(s+2))/24;target=clamp(target+clamp(cv*150,-2.2,2.2),-H,H);
 for(const e of S.tr)if(e.s-s>-4&&e.s-s<14+(v-e.v)*1.1&&abs(e.x-target)<2.4)target=e.x>0?e.x-2.9:e.x+2.9;
 let d=clamp((target-x)*.455-.144*vel+(heading(s+16)-heading(s-1))*2.71,-1,1);
 const keep=b-s>6+1.2*(v-bv)+2*sin(.013*s)||s>A.fin-900;
 return {left:max(0,-d),right:max(0,d),gas:k<=0&&keep,brake:k>0?min(1,k):0,boost:s>A.fin-700&&k<-1}
}

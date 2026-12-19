// Keyboard-style steering, held for four fixed physics ticks per decision.
// The cruise follows Aria, waits at crossings and pulls into the parking bay.
function pilot(r){
 const o=RT.mode==='cruise'?{acc:8,br:5,lane:2.2,top:26,follow:true}:{acc:12,br:7,lane:1.4};
 const s=r.s,v=r.v,bike=!!r.p,acc=bike?24:o.acc;
 let vm=o.top||75;for(let d=0;d<300;d+=5){const k=abs(heading(s+d+4)-heading(s+d-4))/8;if(k>.002)vm=min(vm,sqrt(acc/k+2*(bike?6.5:o.br)*max(0,d-8-v*.1)))}
 const k=heading(s+8+v*.35)-heading(s+v*.18);let tx=clamp(k*6,-2.2,2.2)+(o.lane||0);const L=(RT.halfAt?RT.halfAt(s):3.7)-.6;
 let near=null;for(const q of r.ents){const d=q.s-s;if(d>-2.5&&d<24+max(0,v-q.v)*2.4&&abs(q.x-tx)<2.1&&(!near||d<near.s-s))near=q}
 if(o.follow){const g=r.o[0];if(s<RT.park.from-60)vm=min(vm,max(s<40?9:0,g.v+(g.s-s-26)*.35));if(near&&near.v>=0&&abs(near.x-r.x)<1.8&&s<RT.park.from-30)vm=min(vm,max(0,near.v+(near.s-s-11)*.5));const Q=RT.park,left=Q.to-4-s;if(left<75)vm=min(vm,max(1.2,sqrt(8*max(0,left))));if(s>Q.from-26)tx=(Q.x[0]+Q.x[1])/2;if(s>Q.from+3&&r.x>Q.x[0]+.1)vm=-9}
 else if(near){tx=near.x>0?near.x-2.6:near.x+2.6;if(abs(tx)>L)tx=near.x-sign(tx)*2.6;if(near.s-s<12&&abs(near.x-r.x)<1.5)vm=min(vm,near.v+1)}
 const a=bike?clamp((tx-r.x)*.12-r.yaw*2.4,-1,1)-r.p.steer:clamp((tx-r.x)*.16-r.yaw*2.6+k*1.1,-1,1)-r.turn*.5;
 return {gas:v<vm-.3,brake:v>vm+1.3,left:a<-.14,right:a>.14,boost:!o.follow&&abs(k)<.03&&v>20&&v<vm-7&&r.boost>.25}
}

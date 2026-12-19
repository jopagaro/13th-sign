// Robot rider used by test.cjs and the capture scripts. It only uses what a keyboard has:
// left/right, throttle, front brake, tuck, and it may only change its mind hz times a second.
// Not part of the playable build.
function makePilot(pace=1,hz=6,leanTarget=46*PI/180,brake=8.5){
 const N=2700,k=[],vt=[];
 for(let s=0;s<N;s++)k.push((heading(s+7)-heading(s-7))/14);
 for(let s=0;s<N;s++)vt.push(min(90,sqrt(G0*tan(leanTarget)/max(1e-5,abs(k[s])))*pace));
 for(let s=N-2;s>=0;s--)vt[s]=min(vt[s],sqrt(vt[s+1]**2+2*brake));
 const line=s=>clamp(k[clamp(round(s),0,N-1)]*300,-2.7,2.7);
 let wait=0,keys={};
 return function(q,h=1/120){
  const v=q.v,Ld=9+.5*v,psi=heading(q.s)+q.e,P=at(q.s,q.x),T=at(q.s+Ld,line(q.s+Ld));
  const dx=T[0]-P[0],dy=T[1]-P[1],y=dx*cos(psi)-dy*sin(psi),f=dx*sin(psi)+dy*cos(psi);
  const want=atan(v*v*2*y/(y*y+f*f)/G0),err=want-(q.lean+q.leanV*.22);
  const i=clamp(round(q.s+2),0,N-1),target=vt[i];
  wait-=h;
  if(wait<=0){
   keys={right:err>.035,left:err<-.035};
   if(v<target-.5)keys.gas=1;else if(v>target+1.2)keys.brake=1;
   keys.tuck=keys.gas&&abs(q.lean)<.3&&v>30;
   wait=hz?1/hz:0
  }
  return keys
 }
}

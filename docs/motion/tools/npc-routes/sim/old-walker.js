// the route walker as it was before motion-npc (routes/virgo/people.js stepPerson + clips, 23 Dec), with the same entry points as ../../../../routes/shared/npcwalk.js
var NPCW={turn:0,turnWalk:0};
function npcGo(p,h,I){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:(p.speed||1.3);let move=0;
 if(d<.1){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=f}}
 else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}
 return move}
function npcTurn(p,tg,h){p.a+=wrap(tg-p.a)*min(1,h*4)}
function npcCoast(){}
const OLDV=true;   // stepPerson eased p.v: p.v=ease(p.v,move,10,h)
function npcLegs(p,h,I,base,k){
 const clip=p.v>.25?(p.go&&p.go.run?'run':'walk'):base;
 for(const c in I.clips){const on=c===clip?1:0;p.w[c]=ease(p.w[c]||0,on,k,h)}
 for(const c of ['walk','run'])if(I.clips[c])p.ph[c]=(p.ph[c]||0)+h*(p.v>.25?p.v/(c==='run'?I.runstride||1.8:I.stride||1.05):0)}

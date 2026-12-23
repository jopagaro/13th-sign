// motion-player: the committed (HEAD) capricorn functions, injected into the new build for "before" films
walk=function(h){
 const p=W.eli,a=action;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||p.once||!n||FORM.open){p.v=ease(p.v,0,10,h);if(!W.talking)p.want='stand';return 0}
 const dir=W.camA+atan2(sd,f),run=!!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;W.run=run;return m};
clips=function(p,h,I){
 const c=clipOf(p,I);
 for(const k in I.clips){const on=k===c?1:0;p.w[k]=p.once?on:ease(p.w[k]||0,on,7,h)}
 if(p.once){const o=p.once,sec=I.clips[o.clip][2],q=(W.t-o.t0)/sec;p.ph[o.clip]=min(.999,q);if(q>=1){p.once=null;if(o.then)o.then()}}
 for(const k of ['walk','run'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride||1.8:I.stride||1.05):0);
 for(const k of ['stand','talk','hold'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]};
stepPerson=function(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length&&!p.once){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:p.speed;
  if(d<.12){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=f}}
  else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}}
 else if(p.aim!=null){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tgt-p.a)*min(1,h*4)}
 p.v=ease(p.v,move,10,h);clips(p,h,I);faceStep(p,h,t)};
window.__oldLegs=1;

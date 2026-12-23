// motion-player: the committed (HEAD) leo functions, injected into the new build for "before" films
walk=function(h){
 const p=W.eli,a=action;if(p.auto||p.hide)return 0;let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
 if(W.talking||W.busy||!n){p.v=ease(p.v,0,10,h);return 0}
 const dir=W.camA+atan2(sd,f),run=!!a.boost,sp=run?3.6:1.5;p.a+=wrap(dir-p.a)*min(1,h*9);const st=sp*h*clamp(cos(wrap(dir-p.a))*1.3,0,1),ds=cos(p.a)*st,dx=sin(p.a)*st;
 let m=0;if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.v=ease(p.v,m/h,12,h);p.go=null;W.run=run;return m};
eliClip=function(p,h){const I=RIDER.who[p.model].I,c=p.v>2.4?'run':p.v>.25?'walk':p.talk?'talk':'stand';for(const k in I.clips)p.w[k]=ease(p.w[k]||0,k===c?1:0,8,h);
 for(const k of ['walk','run'])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride:I.stride):0);for(const k of ['stand','talk'])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]};
window.__oldLegs=1;

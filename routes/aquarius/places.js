// ---------- AQUARIUS: helpers for houses and stones (from ../regents/places.js); the Cove itself is in cove.js ----------
const WHITE=[1.0,.985,.94],TIMBER=[.98,.88,.76],DARKWOOD=[.66,.52,.42],IRON=[.24,.25,.26],SLATE=[.62,.66,.74],STONE=[1.02,.95,.83];
const mulc=(c,k)=>c.map(v=>v*k);
function gable(F,u0,v0,u1,v1,z,rise,over,c,k=12,wall=null,wk=13,along='u'){ // ridge along u (or v)
 const G=along==='u'?(a,b,h)=>F(a,b,h):(a,b,h)=>F(b,a,h),[a0,b0,a1,b1]=along==='u'?[u0,v0,u1,v1]:[v0,u0,v1,u1],m=(b0+b1)/2,L=a1-a0+2*over,S=hypot(m-b0+over,rise),zo=z-over*rise/(m-b0);
 for(const e of [b0-over,b1+over]){K.q(G(a0-over,m,z+rise),G(a1+over,m,z+rise),G(a1+over,e,zo),G(a0-over,e,zo),c,k,[0,0,L/3,S/3]);K.q(G(a0-over,m,z+rise-.14),G(a1+over,m,z+rise-.14),G(a1+over,e,zo-.14),G(a0-over,e,zo-.14),[.5,.47,.42],5);
  K.q(G(a0-over,e,zo),G(a1+over,e,zo),G(a1+over,e,zo-.18),G(a0-over,e,zo-.18),WHITE,5);for(const a of [a0-over,a1+over])K.q(G(a,m,z+rise+.02),G(a,e,zo+.02),G(a,e,zo-.2),G(a,m,z+rise-.2),WHITE,5)}
 if(wall)for(const a of [a0,a1])K.tri(G(a,b0,z),G(a,b1,z),G(a,m,z+rise),[0,z],[b1-b0,z],[(b1-b0)/2,z+rise],wall,wk)}
// sash window set in a wall: frame, glass, bars. P(x,z,out) is a point of the wall
function sash(P,x,z,w,h,frame=WHITE,sill=true,bars=2){const {q}=K,f=.11;q(P(x-w/2-f,z+h+f,.05),P(x+w/2+f,z+h+f,.05),P(x+w/2+f,z-f,.05),P(x-w/2-f,z-f,.05),frame,5);q(P(x-w/2,z+h,.07),P(x+w/2,z+h,.07),P(x+w/2,z,.07),P(x-w/2,z,.07),[.2,.23,.27],7);
 q(P(x-w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5-.03,.09),P(x-w/2,z+h*.5-.03,.09),frame,5);for(let i=1;i<bars;i++){const u=x-w/2+w*i/bars;q(P(u-.025,z+h,.09),P(u+.025,z+h,.09),P(u+.025,z,.09),P(u-.025,z,.09),frame,5)}
 if(sill){q(P(x-w/2-f-.06,z-f+.05,.06),P(x+w/2+f+.06,z-f+.05,.06),P(x+w/2+f+.06,z-f+.03,.2),P(x-w/2-f-.06,z-f+.03,.2),frame,5);q(P(x-w/2-f-.06,z-f+.03,.2),P(x+w/2+f+.06,z-f+.03,.2),P(x+w/2+f+.06,z-f-.05,.2),P(x-w/2-f-.06,z-f-.05,.2),frame,5)}}
// wooden house. F frame with v pointing away from the road; front wall at v=0. o: floors, porch, door, trade (shop front), col, roof
function house(F,w,d,o={}){
 const {q,post,box}=K,fl=o.floors??2,H=3.0*fl+.25,c=o.col||WHITE,base=.45,k=o.sh?12:o.k??13,us=o.sh?.42:1,um=1,tc=o.trimc||WHITE;
 box(F,-w/2-.08,-.08,-2.5,w/2+.08,d+.08,base,STONE,8,1.5);
 const walls=[[(x,z,n=0)=>F(x,-n,z),w,0],[(x,z,n=0)=>F(x,d+n,z),w,0],[(x,z,n=0)=>F(-w/2-n,x+d/2,z),d,1],[(x,z,n=0)=>F(w/2+n,x+d/2,z),d,1]];
 walls.forEach(([P,L,side],i)=>{q(P(-L/2,base+H),P(L/2,base+H),P(L/2,base),P(-L/2,base),c,k,[0,(base+H)*us,L*us,base*us]);for(const x of [-L/2,L/2])q(P(x-.09,base+H,.03),P(x+.09,base+H,.03),P(x+.09,base,.03),P(x-.09,base,.03),tc,5);q(P(-L/2,base+.22,.04),P(L/2,base+.22,.04),P(L/2,base,.04),P(-L/2,base,.04),tc,5);q(P(-L/2,base+H,.045),P(L/2,base+H,.045),P(L/2,base+H-.24,.045),P(-L/2,base+H-.24,.045),tc,5);
  for(let f=0;f<fl;f++){const n=max(1,round(L/(o.bay||2.7)));for(let j=0;j<n;j++){const x=(j+.5-n/2)*L/n;if(i===0&&f===0&&(o.trade||abs(x-(o.dx||0))<.8))continue;sash(P,x,base+.85+f*3.0,.95,1.55,tc,true,2);if(o.flowers&&i===0&&f===0)flowerBox(F,x,base,o.flowers);if(o.shut){for(const e of [-1,1])q(P(x+e*.62+.2,base+2.45+f*3,.05),P(x+e*.62-.2+.4*0+e*0,base+2.45+f*3,.05),P(x+e*.62-.2,base+.8+f*3,.05),P(x+e*.62+.2,base+.8+f*3,.05),o.shut,5)}}}});
 const P=walls[0][0],dx=o.dx||0;
 if(o.trade){// glazed shop front with a door in the middle
  for(const e of [-1,1]){const a=e*1.0,b=e*(w/2-.5);q(P(min(a,b),base+2.5,.06),P(max(a,b),base+2.5,.06),P(max(a,b),base+.6,.06),P(min(a,b),base+.6,.06),[.3,.32,.33],7);for(let u=min(a,b);u<=max(a,b)+.01;u+=abs(b-a)/3)q(P(u-.05,base+2.55,.1),P(u+.05,base+2.55,.1),P(u+.05,base+.5,.1),P(u-.05,base+.5,.1),WHITE,5);q(P(min(a,b),base+.6,.08),P(max(a,b),base+.6,.08),P(max(a,b),base+.1,.08),P(min(a,b),base+.1,.08),o.trim||[.35,.5,.45],5)}
  if(o.sign!==undefined)q(P(-w/2+.4,base+3.55,.14),P(w/2-.4,base+3.55,.14),P(w/2-.4,base+2.8,.14),P(-w/2+.4,base+2.8,.14),[1,1,1],6,rowUV(o.sign));
  if(o.awning)for(let i=0;i<10;i++){const a=-w/2+.4+(w-.8)*i/10,b=a+(w-.8)/10,ac=i%2?WHITE:o.awning;q(F(a,-.1,base+2.75),F(b,-.1,base+2.75),F(b,-1.9,base+2.1),F(a,-1.9,base+2.1),ac,5);q(F(a,-1.9,base+2.1),F(b,-1.9,base+2.1),F(b,-1.9,base+1.85),F(a,-1.9,base+1.85),ac,5)}}
 q(P(dx-.62,base+2.35,.05),P(dx+.62,base+2.35,.05),P(dx+.62,base,.05),P(dx-.62,base,.05),WHITE,5);q(P(dx-.48,base+2.2,.08),P(dx+.48,base+2.2,.08),P(dx+.48,base,.08),P(dx-.48,base,.08),o.door||[.36,.2,.18],5);q(P(dx-.3,base+2.0,.1),P(dx+.3,base+2.0,.1),P(dx+.3,base+1.2,.1),P(dx-.3,base+1.2,.1),[.2,.23,.27],7);
 for(let i=0;i<3;i++)box(F,dx-.9,-.35-.3*i-(o.porch?1.9:0),-.4,dx+.9,-.05-.3*i-(o.porch?1.9:0),base-.15*i-.02,[.8,.76,.7],5);
 if(o.box)for(const x of o.box){box(F,x-.6,-.34,base+.45,x+.6,-.04,base+.68,o.shut||[.4,.3,.22],5);for(let i=0;i<7;i++){const b=F(x-.5+i*.167,-.2,base+.7);bough(b,rnd()*TAU,.30,.8,rnd(),FL(i%2?1:0,1),i%2?[1.3,.5,.45]:[.7,.95,.5])}}
 if(o.dorm)for(const x of o.dorm){const R=o.rise??d*.36,z=base+H+R*.28;box(F,x-.75,d*.10,z-.4,x+.75,d*.5,z+1.15,c,k);gable(F,x-.75,d*.10,x+.75,d*.55,z+1.15,.6,.16,o.roof||[.95,.92,.9],12,c,k,'v');sash((a,b,n=0)=>F(a,d*.10-n,b),x,z+.02,.72,.95)}
 if(o.hang!==undefined){post(F(w/2-.5,-.02,base+3.3),F(w/2-.5,-1.9,base+3.3),.035,IRON,5);for(const s of [-.02,.02])q(F(w/2-.5+s,-.2,base+3.2),F(w/2-.5+s,-1.8,base+3.2),F(w/2-.5+s,-1.8,base+2.9),F(w/2-.5+s,-.2,base+2.9),[1,1,1],6,s>0?rowUV(o.hang):[.998,rowUV(o.hang)[1],.002,rowUV(o.hang)[3]])}
 gable(F,-w/2,0,w/2,d,base+H,o.rise??d*.36,.38,o.roof||[.95,.92,.9],12,c,k,o.along||'u');
 if(o.porch){const pv=-2.0;box(F,-w/2,pv,-.4,w/2,0,base,[.85,.8,.74],11,1);for(let i=0;i<=4;i++){const u=-w/2+.15+(w-.3)*i/4;post(F(u,pv+.12,base),F(u,pv+.12,base+2.5),.07,WHITE,6)}box(F,-w/2,pv+.02,base+2.45,w/2,pv+.22,base+2.65,WHITE,5);q(F(-w/2-.25,.0,base+3.15),F(w/2+.25,.0,base+3.15),F(w/2+.25,pv-.3,base+2.6),F(-w/2-.25,pv-.3,base+2.6),o.roof||[.95,.92,.9],12,[0,0,w/3,.8]);
  for(let u=-w/2+.3;u<w/2;u+=.3)if(abs(u-dx)>.95)post(F(u,pv+.12,base),F(u,pv+.12,base+.85),.02,WHITE,4);for(const [a,b] of [[-w/2,dx-.95],[dx+.95,w/2]])if(b>a)box(F,a,pv+.08,base+.85,b,pv+.17,base+.93,WHITE,5)}
 if(o.chim){const top=base+H+(o.rise??d*.36)+1.1;box(F,w*.3-.4,d*.62,base+H*.5,w*.3+.4,d*.62+.8,top,[1,.95,.9],20,1.4);box(F,w*.3-.5,d*.62-.1,top,w*.3+.5,d*.62+.9,top+.12,[.82,.80,.76],8,1);for(const u of [-.18,.18])post(F(w*.3+u,d*.62+.4,top+.12),F(w*.3+u,d*.62+.4,top+.5),.11,[.95,.52,.36],8,.09,20)}
 // gutters and downpipes along both eaves, a cap along the ridge
 {const Rz=o.rise??d*.36,al=o.along||'u',ov=.38,Z=base+H,half=al==='u'?d/2:w/2,zo=Z-ov*Rz/half-.12,gc=o.gutter||tc,G=al==='u'?(a,b,h)=>F(a,b,h):(a,b,h)=>F(b,a,h),[a0,a1,b0,b1]=al==='u'?[-w/2,w/2,0,d]:[0,d,-w/2,w/2];
  for(const e of [b0-ov,b1+ov]){const wl=e<b0?b0-.07:b1+.07;post(G(a0-ov,e,zo),G(a1+ov,e,zo),.06,gc,6,.06,16);for(const a of [a0+.14,a1-.14]){post(G(a,e,zo),G(a,wl,zo-.32),.035,gc,5,.035,16);post(G(a,wl,zo-.32),G(a,wl,base+.12),.04,gc,6,.04,16);post(G(a,wl,base+.12),G(a,wl+(e<b0?-.25:.25),base-.05),.04,gc,6,.04,16)}}
  post(G(a0-ov,(b0+b1)/2,Z+Rz+.03),G(a1+ov,(b0+b1)/2,Z+Rz+.03),.1,mulc(o.roof||[.95,.92,.9],.62),4,.1,12)}
}
// picket fence between two road points
function flowerBox(F,x,base,c){K.box(F,x-.56,-.34,base+.5,x+.56,-.06,base+.72,[.42,.32,.24],11,.5);for(let j=0;j<8;j++){const b=F(x-.47+j*.134,-.2,base+.74);bough(b,hsh(x,j)*TAU,.28,.7,hsh(j,x),FL(j%2?1:0,1),j%2?c:[.6,.85,.45])}}
function boulder(x,y,z,r,id,c=[.80,.78,.72],k=8){const P=(a,b)=>{const t=a/6*TAU+hsh(id,9),f=b/3*PI/2,g=r*(.82+.36*hsh(id+(a%6)*3,b+1));return {p:[x+cos(t)*cos(f)*g*1.15,y+sin(t)*cos(f)*g,z+sin(f)*g*.72],N:[cos(t)*cos(f),sin(t)*cos(f),sin(f)]}};
 for(let b=0;b<3;b++)for(let a=0;a<6;a++){const A1=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b);K.q4(A1.p,B.p,C.p,D.p,[a/6*r,b*.3*r],[(a+1)/6*r,b*.3*r],[(a+1)/6*r,(b+1)*.3*r],[a/6*r,(b+1)*.3*r].map(v=>v),c,k,[A1.N,B.N,C.N,D.N])}}

function tower(F,u,v,w,h,c,id){const {q}=K,pal=[[.74,.76,.78],[.40,.49,.60],[.70,.64,.56],[.84,.85,.86],[.48,.57,.60],[.56,.58,.62]],base=lerp(c,pal[floor(hsh(id,5)*6)],.7),glass=hsh(id,7)<.45,dark=lerp(base,[.30,.38,.50],glass?.5:.3),band=3.4*(2+floor(hsh(id,6)*2)),curtain=hsh(id,11)<.25;
 const face=(x0,x1,k)=>{if(curtain){q(F(x0,v,h),F(x1,v,h),F(x1,v,-5),F(x0,v,-5),mulc(lerp(dark,base,.35),k),19);return}for(let z=-5;z<h-.01;z+=band){const zm=min(h,z+band*.6),z1=min(h,z+band);q(F(x0,v,zm),F(x1,v,zm),F(x1,v,z),F(x0,v,z),mulc(dark,k),19);if(z1>zm)q(F(x0,v,z1),F(x1,v,z1),F(x1,v,zm),F(x0,v,zm),mulc(base,k),19)}};
 face(u-w,u+w*.2,1.16);face(u+w*.2,u+w,.80);
 if(h>80&&hsh(id,8)<.45){const w2=w*(.45+.2*hsh(id,9)),h2=h*(.08+.12*hsh(id,10)),cr=lerp(base,[.85,.87,.88],.3);q(F(u-w2,v+5,h+h2),F(u+w2*.3,v+5,h+h2),F(u+w2*.3,v+5,h),F(u-w2,v+5,h),mulc(cr,1.1),19);q(F(u+w2*.3,v+5,h+h2),F(u+w2,v+5,h+h2),F(u+w2,v+5,h),F(u+w2*.3,v+5,h),mulc(cr,.92),19)}}
// ----- light standing in the air: shafts between the trunks where sun reaches the ground, and mist in the hollows -----

// ---------- THE RIVALRY (copied from ../regents/places.js, in Saturday's metres: at0, heading0): the places along the way ----------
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
function picket(s0,s1,x,h=.95){const {q,post}=K;for(let s=s0;s<s1;s+=.36){const a=at0(s,x),b=at0(s+.2,x);q(add(a,[0,0,h]),add(b,[0,0,h]),add(b,[0,0,-.1]),add(a,[0,0,-.1]),WHITE,5)}for(const z of [.3,.7])q(at0(s0,x,z+.07),at0(s1,x,z+.07),at0(s1,x,z),at0(s0,x,z),WHITE,5)}
function railFence(s0,s1,x,n=3,c=TIMBER){const pt=s=>{const p=at0(s,x);p[2]=ground(p[0],p[1]);return p};let a=pt(s0);for(let s=s0;s<s1;s+=3){const b=pt(s+3);K.post(add(a,[0,0,-.6]),add(a,[0,0,1.25]),.085,c,5);for(let i=0;i<n;i++){const z=.35+i*.4;K.post(add(a,[0,0,z]),add(b,[0,0,z+(hsh(s,i)-.5)*.06]),.05,c,5)}a=b}}
const board=(s,x,row,w=2,h=.9,z=1.75)=>{const F=K.frame(s,x);for(const u of [-w*.75,w*.75])K.post(F(u,.06,-1.4),F(u,.06,z+h+.05),.07,DARKWOOD,6);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(-w,.02,z+h),F(w,.02,z+h),F(w,.02,z),F(-w,.02,z),DARKWOOD,5)};
const diamond=(s,x,i)=>{const F=K.frame(s,x),z=2.3,r=.6,[a,b,c,d]=tileUV(6,i);K.q4(F(0,0,z+r),F(r,0,z),F(0,0,z-r),F(-r,0,z),[(a+c)/2,b],[c,(b+d)/2],[(a+c)/2,d],[a,(b+d)/2],[1,1,1],6);K.q(F(0,.03,z+r),F(r,.03,z),F(0,.03,z-r),F(-r,.03,z),ASH,16);K.post(F(0,.07,-.6),F(0,.07,3),.045,ASH,5)};

function academy(){
 const {q,q4,post,box,frame,group}=K;
 group({to:700,far:900},()=>{
  schoolByDay({clock:()=>typeof dialStart==='function'?dialStart():[11,0]});K.put();   // the tower's hands: the time the school page handed over at (story.js)
  // avenue of maples, lamp standards, white posts
  for(const e of [-1,1]){for(let s=2;s<64;s+=21){const p=at0(s+hsh(s,e)*3,e*(13.5+hsh(e,s)*1.5));broadleaf(p[0],p[1],p[2],13+hsh(s,e+4)*4,hsh(s,e+8)<.7?0:1,{n:64,wide:.40})}
   for(let s=16;s<64;s+=28){const F=frame(s,e*8);post(F(0,0,-.2),F(0,0,.4),.2,IRON,8,.14);post(F(0,0,.4),F(0,0,3.5),.06,IRON,6,.05);post(F(0,0,3.5),F(0,0,4.0),.14,[.8,.8,.75],6,.22,7);post(F(0,0,4),F(0,0,4.3),.27,IRON,6,.03)}
   K.put()}
  // the gates
  const g=A.gate;
  for(const e of [-1,1]){
   const F=frame(g,e*8.1);box(F,-1.1,-1.1,-.4,1.1,1.1,4.3,WALL,8,1.5);box(F,-1.35,-1.35,4.3,1.35,1.35,4.62,CAP,8,1.5);box(F,-.9,-.9,4.62,.9,.9,4.95,WALL,8,1.5);
   post(F(0,0,4.95),F(0,0,5.42),.5,IRON,8,.4);post(F(0,0,5.42),F(0,0,6.35),.34,[.9,.86,.7],8,.46,7);post(F(0,0,6.35),F(0,0,6.95),.62,IRON,8,.03);
   q(F(-.98,-1.13,3.0),F(.98,-1.13,3.0),F(.98,-1.13,2.55),F(-.98,-1.13,2.55),[1,1,1],6,rowUV(0));q(F(.98,1.13,3.0),F(-.98,1.13,3.0),F(-.98,1.13,2.55),F(.98,1.13,2.55),[1,1,1],6,rowUV(0));
   for(let i=0;i<9;i++){const u=j=>9.2+j*2.6,v=j=>-.045*j*j,a=at0(g+v(i),e*u(i)),b=at0(g+v(i+1),e*u(i+1)),z=.95,n=[0,e>0?1:1,0];
    for(const off of [-.22,.22])q(add(a,[0,off,z]),add(b,[0,off,z]),add(b,[0,off,-.8]),add(a,[0,off,-.8]),WALL,8,[i*1.75,-.63,i*1.75+1.75,.5]);q(add(a,[0,-.3,z+.1]),add(b,[0,-.3,z+.1]),add(b,[0,.3,z+.1]),add(a,[0,.3,z+.1]),CAP,8,[i*1.75,0,i*1.75+1.75,.4]);for(const off of [-.3,.3])q(add(a,[0,off,z+.1]),add(b,[0,off,z+.1]),add(b,[0,off,z-.03]),add(a,[0,off,z-.03]),CAP,8,[i*1.75,0,i*1.75+1.75,.1]);
    for(let j=0;j<9;j++){const p=lerp(a,b,j/9);post(add(p,[0,0,z]),add(p,[0,0,2.35]),.022,IRON,4);post(add(p,[0,0,2.35]),add(p,[0,0,2.6]),.05,[.75,.58,.28],4,.005)}for(const h of [1.2,2.2])post(add(a,[0,0,h]),add(b,[0,0,h]),.025,IRON,4)}
   const L=j=>at0(g-1.2-j,e*(6.7+j*.16));for(let j=0;j<=4.2;j+=.3){const h=3.0+.9*sin(j/4.2*PI*.5);post(add(L(j),[0,0,.15]),add(L(j),[0,0,h]),.025,IRON,4);post(add(L(j),[0,0,h]),add(L(j),[0,0,h+.25]),.055,[.75,.58,.28],4,.005);if(j)for(const z of [.3,1.5,2.7])post(add(L(j-.3),[0,0,z]),add(L(j),[0,0,z]),.028,IRON,4)}
  }
  // the school's field: goal posts, a pavilion, the white rail along the road
  railFence(112,A.gate-12,9.2,2,WHITE);railFence(112,300,-9.2,2,WHITE);
  {const o=at0(200,66),F0=K.frameAt(o,heading0(200)+.25),F=(u,v,z=0)=>{const p=F0(u,v,0);p[2]=ground(p[0],p[1])+z;return p};
   for(const v of [-46,46]){for(const u of [-2.8,2.8])post(F(u,v,0),F(u,v,9),.07,WHITE,6,.05);post(F(-2.8,v,3),F(2.8,v,3),.05,WHITE,6)}
   const line=(a,b,c,d)=>{const n=12;for(let i=0;i<n;i++){const p=F(mix(a,c,i/n),mix(b,d,i/n),.05),r=F(mix(a,c,(i+1)/n),mix(b,d,(i+1)/n),.05),s=a===c?[.07,0,0]:[0,.07,0];q(sub(p,s),sub(r,s),add(r,s),add(p,s),WHITE,5)}};
   for(const v of [-46,-22,0,22,46])line(-30,v,30,v);for(const u of [-30,30])line(u,-46,u,46);
   const G=K.frameAt(add(F(46,0),[0,0,.3]),heading0(200)+.25+PI/2);house(G,16,6.5,{floors:1,porch:1,col:WHITE,roof:[.8,.86,.8],rise:2.6,door:[.18,.3,.22]});box(G,-1.2,2.4,5.4,1.2,4.4,7.2,WHITE,13);gable(G,-1.2,2.4,1.2,4.4,7.2,1,.25,SLATE,12,WHITE)}
 });
}

function timberBridge(){
 const {q,post,box,group}=K,a=A.br0,b=A.br1,bed=height0(CRK)-13.4;
 group({from:1212,to:2406,far:700},()=>{
  const W=5.9; // deck: planks across
  for(let s=a;s<b-.01;s+=.5){const c=mulc(TIMBER,.78+.34*hsh(round(s*2),5)),u=hsh(round(s*2),7)*4;K.q4(at0(s+.015,-W,.035),at0(s+.015,W,.035),at0(s+.485,W,.035),at0(s+.485,-W,.035),[0,u],[2.6,u],[2.6,u+.2],[0,u+.2],c,11,[0,0,1])}
  for(const e of [-1,1]){// kerb beam, posts, rails
   for(let s=a-2;s<b+2;s+=4){box(K.frame(s,e*5.45),-.14,0,.03,.14,3.96,.28,TIMBER,11,1.2)}
   for(let s=a-2;s<=b+2;s+=2.5){post(at0(s,e*5.75,-.9),at0(s,e*5.75,1.15),.11,TIMBER,4);}
   for(const [z0,z1] of [[.48,.70],[.95,1.15]])for(let s=a-2;s<b+2;s+=4)box(K.frame(s,e*5.62),-.06,0,z0,.06,4,z1,TIMBER,11,1.2);
   for(const x of [1.2,3,4.8])for(let s=a;s<b;s+=6)box(K.frame(s,e*x),-.16,0,-.75,.16,6,-.03,DARKWOOD,11,1.2)
  }
  // trestle bents
  for(let s=a+3;s<b;s+=9){const top=height0(s)-.75,gz=x=>{const p=at0(s,x);return min(top-.4,ground(p[0],p[1]))-.8};
   box(K.frame(s),-5.6,-.2,-1.15,5.6,.2,-.75,DARKWOOD,11,1.2);
   for(const x of [-4.8,-2.4,0,2.4,4.8]){const sp=x*.22,p=at0(s,x),r=at0(s,x+sp*(top-gz(x))/8);r[2]=gz(x+sp);p[2]=top-.3;post(r,p,.21,DARKWOOD,7,.19)}
   const h=top-gz(0);for(let z=3.2;z<h-1;z+=3.6){const y=top-z,k=1+.22*z/8;post([...at(s+.25,-4.9*k).slice(0,2),y],[...at(s+.25,4.9*k).slice(0,2),y],.11,DARKWOOD,4);post([...at(s-.25,-4.9*k).slice(0,2),y],[...at(s-.25,4.7*(1+.22*(z-3.2)/8)).slice(0,2),y+3.2],.09,DARKWOOD,4)}}
  // the creek: pools and falls running down from right to left, stones along it
  const bedAt=x=>bed+clamp(x*.07,-8,9)+(x>14?(x-14)*.28:0)-(x<-14?(-14-x)*.18:0),wide=x=>3.2+1.6*vn(x*.09,4),mid=x=>CRK+5*sin(x*.05);
  for(let x=-90;x<80;x+=2.5){const p=[at0(mid(x)-wide(x),x),at0(mid(x+2.5)-wide(x+2.5),x+2.5),at0(mid(x+2.5)+wide(x+2.5),x+2.5),at0(mid(x)+wide(x),x)],st=t=>bedAt(t)+(floor(t/10)*10-t)*.10*(abs(t)<40?1:0);p.forEach((v,i)=>v[2]=st(i===1||i===2?x+2.5:x));const f=vn(x*.2,1)>.55?1:.2;K.q4(...p,[0,x],[0,x+2.5],[1.4,x+2.5],[1.4,x],[f,.5,.5,1],17,[0,0,1])}
  for(let i=0;i<170;i++){const x=-70+hsh(i,60)*140,t=mid(x)+(hsh(i,61)-.5)*2.6*(wide(x)+1.2),p=at0(t,x),r=.35+hsh(i,62)**2*1.5;boulder(p[0],p[1],bedAt(x)-.1,r,i)}
 });
}
// rounded stone: a squashed, dented ball
function boulder(x,y,z,r,id,c=[.80,.78,.72],k=8){const P=(a,b)=>{const t=a/6*TAU+hsh(id,9),f=b/3*PI/2,g=r*(.82+.36*hsh(id+(a%6)*3,b+1));return {p:[x+cos(t)*cos(f)*g*1.15,y+sin(t)*cos(f)*g,z+sin(f)*g*.72],N:[cos(t)*cos(f),sin(t)*cos(f),sin(f)]}};
 for(let b=0;b<3;b++)for(let a=0;a<6;a++){const A1=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b);K.q4(A1.p,B.p,C.p,D.p,[a/6*r,b*.3*r],[(a+1)/6*r,b*.3*r],[(a+1)/6*r,(b+1)*.3*r],[a/6*r,(b+1)*.3*r].map(v=>v),c,k,[A1.N,B.N,C.N,D.N])}}

function sawmill(){// the old mill in its clearing beyond the creek
 const {q,post,box,group}=K;group({from:1480,to:2650,far:600},()=>{
  const o=at0(2063,-24);o[2]=ground(o[0],o[1])+.3;const F=K.frameAt(o,heading0(2063)-PI/2+.12);
  const barn=[.98,.70,.56];box(F,-11,0,-2.5,11,9,4.4,barn,11,2.4);gable(F,-11,0,11,9,4.4,3.4,.7,[.9,.84,.8],12,barn,11);
  for(const u of [-6,2.4])for(const dz of [0])q(F(u-2,-.06,3.6),F(u+2,-.06,3.6),F(u+2,-.06,0),F(u-2,-.06,0),[.10,.09,.08],5);
  for(const u of [-9.5,-1.8,6.6])sash((x,z,n=0)=>F(x,-n,z),u,1.5,1.0,1.1,[.8,.74,.64],true,3);
  q(F(3.6,-.1,4.35),F(9.6,-.1,4.35),F(9.6,-.1,3.3),F(3.6,-.1,3.3),[1,1,1],6,rowUV(3));
  // lean-to with the saw, stacked boards, logs
  for(const u of [12,15,18])post(F(u,-1,-1),F(u,-1,3),.12,DARKWOOD,6);q(F(11,9,4),F(19,9,4),F(19,-1.6,3),F(11,-1.6,3),[.9,.84,.8],12,[0,0,2.6,3.5]);
  for(let i=0;i<3;i++)for(let j=0;j<6;j++)box(F,-10+i*3.1,-6.3,.06+j*.2,-7.4+i*3.1,-4.6,.22+j*.2,mulc([1.25,1.05,.72],.85+.25*hsh(i,j)),11,1);
  for(let r=0;r<4;r++)for(let i=0;i<6-r;i++){const u=5+i*.92+r*.46,z=.4+r*.78;post(F(u,-8,z),F(u+.05,-3,z),.45,[.80,.66,.52],9,.42,3);for(const v of [-8,-3]){for(let a=0;a<8;a++)K.tri(F(u,v-.01*sign(-v-5),z),F(u+.44*cos(a*PI/4),v,z+.44*sin(a*PI/4)),F(u+.44*cos((a+1)*PI/4),v,z+.44*sin((a+1)*PI/4)),[0,0],[.2,0],[0,.2],[1.2,.95,.66],5)}}
 });
}
function giants(){// the grove: trunks as wide as a car is long
 const {group,post,q}=K;group({from:1848,to:2862,far:520},()=>{
  for(const [s,x,r] of [[2208,10.4,1.9],[2248,-11,2.2],[2298,-9.9,2.6],[2309,10.1,2.7],[2352,12,2.1],[2369,-10.6,1.9],[2393,10.5,2.4],[2409,-13,2.8],[2276,23,2.2],[2341,-24,2.4],[2380,25,2.5]]){const p=at0(s,x),z=ground(p[0],p[1]);redwood(p[0],p[1],z,64,r,{lobes:7,flare:1.25,sides:22,from:.36,n:30,bark:[.92,.75,.60]})}
  // one of them came down years ago and was sawn through where the road passes
  for(const e of [-1,1]){const a=at0(2162+e*1.5,e*8.3),b=at0(2162+e*7,e*33);a[2]+=1.0;b[2]=ground(b[0],b[1])+1.2;post(a,b,1.55,[.84,.68,.55],16,1.1,3);const t=unit(sub(b,a)),u=unit(cross(t,up)),v=cross(u,t);for(let i=0;i<16;i++){const n=j=>add(a,add(mul(u,1.55*cos(j*PI/8)),mul(v,1.55*sin(j*PI/8))));K.tri(add(a,mul(t,-.02)),n(i),n(i+1),[.5,.5],[.5+.5*cos(i*PI/8),.5+.5*sin(i*PI/8)],[.5+.5*cos((i+1)*PI/8),.5+.5*sin((i+1)*PI/8)],[1.3,.98,.66],11)}}
 });
 board(2150,9.2,4)
}
function gullPoint(){// the terrace above the bay
 const {q,post,box,group}=K;group({from:1848,to:3525,far:700},()=>{
  for(let s=2636;s<2756;s+=4){const e=s=>6.1+7.2*sm(2636,2662,s)*(1-sm(2730,2756,s)),a=e(s),b=e(s+4);K.q4(at0(s,6.1,.0),at0(s,a,.0),at0(s+4,b,.0),at0(s+4,6.1,.0),[0,s],[a-6,s],[b-6,s+4],[0,s+4],mul([.36,.35,.32],.9+.22*hsh(s,7)),21,[0,0,1]);
   const x=t=>e(t)+.02,S=1.5,h=.82;q(at0(s,x(s),h),at0(s+4,x(s+4),h),at0(s+4,x(s+4),-2.2),at0(s,x(s),-2.2),WALL,8,[s/S,-h/S,(s+4)/S,2.2/S]);q(at0(s,x(s)+.5,h),at0(s+4,x(s+4)+.5,h),at0(s+4,x(s+4)+.5,-5),at0(s,x(s)+.5,-5),WALL,8,[s/S,-h/S,(s+4)/S,5/S]);q(at0(s,x(s)-.06,h+.12),at0(s+4,x(s+4)-.06,h+.12),at0(s+4,x(s+4)+.56,h+.12),at0(s,x(s)+.56,h+.12),CAP,8,[s/S,0,(s+4)/S,.4]);q(at0(s,x(s)-.06,h+.12),at0(s+4,x(s+4)-.06,h+.12),at0(s+4,x(s+4)-.06,h-.02),at0(s,x(s)-.06,h-.02),CAP,8,[s/S,0,(s+4)/S,.1])}
  for(const s of [2672,2692,2714]){const F=K.frame(s,12.4);post(F(0,0,0),F(0,0,1.15),.07,[.4,.5,.55],7,.05);box(F,-.14,-.32,1.15,.14,.34,1.5,[.5,.62,.66],16);post(F(0,-.5,1.34),F(0,.5,1.34),.09,[.5,.62,.66],7,.06,16)}
  for(const s of [2681,2704]){const F=K.frame(s,11);box(F,-.25,-1,.42,.25,1,.5,TIMBER,11,1);for(const v of [-.7,.7])box(F,-.2,v-.08,0,.2,v+.08,.42,STONE,8,1);box(F,-.36,-1,.62,-.3,1,.95,TIMBER,11,1)}
 });
 board(2616,9.5,5)
}
function meadow(){
 const {q,post,box,group}=K;group({from:2488,far:900},()=>{
  railFence(3015,3444,8.9,3);railFence(3453,3600,8.9,3);railFence(3700,3888,8.9,3);railFence(3275,3600,-9.3,3);
  // oaks on the grass
  for(const [s,x,h] of [[3038,30,12],[3110,58,14],[3156,-46,12],[3185,22,11],[3228,-32,11],[3278,66,15],[3331,28,12],[3390,-58,13],[3420,44,12],[3488,-38,10],[3531,24,13],[3575,70,14],[3638,-46,12],[3690,30,11],[3735,62,13],[3802,24,12],[3848,56,14]]){const p=at0(s,x),z=ground(p[0],p[1]);broadleaf(p[0],p[1],z,h,2,{wide:.62,n:70})}
  // a red barn and its hay
  const o=at0(3465,52);o[2]=ground(o[0],o[1])+.4;const F=K.frameAt(o,heading0(3465)+PI/2+.3),red=[1.02,.42,.34];box(F,-8,0,-3,8,11,4.6,red,13);gable(F,-8,0,8,11,4.6,4.6,.6,[.78,.80,.84],12,red,13);q(F(-2.2,-.05,4),F(2.2,-.05,4),F(2.2,-.05,0),F(-2.2,-.05,0),[.94,.36,.3],13,[0,4,4,0]);for(const [a,b,c,d] of [[-2.2,0,2.2,4],[-2.2,4,2.2,0]]){const n=[.12,0];q(F(a-.1,-.08,b),F(a+.1,-.08,b),F(c+.1,-.08,d),F(c-.1,-.08,d),WHITE,5)}for(const u of [-2.3,2.3])box(F,u-.1,-.12,0,u+.1,-.02,4.1,WHITE,5);box(F,-2.4,-.12,4,2.4,-.02,4.2,WHITE,5);
  for(let i=0;i<14;i++){const s=3302+hsh(i,20)*200,x=18+hsh(i,21)*46,p=at0(s,x),z=ground(p[0],p[1])+.75,a=hsh(i,22)*PI,d=[cos(a)*.7,sin(a)*.7,0];post(sub([p[0],p[1],z],d),add([p[0],p[1],z],d),.8,[1.2,.98,.55],14,.8);for(const e of [-1,1])for(let j=0;j<14;j++){const c=add([p[0],p[1],z],mul(d,e)),n=t=>add(c,[-sin(a)*.8*cos(t*TAU/14),cos(a)*.8*cos(t*TAU/14),.8*sin(t*TAU/14)]);K.tri(c,n(j),n(j+1),[0,0],[1,0],[0,1],[1.1,.88,.48],5)}}
  // wind pump
  {const p=at0(3612,34),z=ground(p[0],p[1]),F=K.frameAt([p[0],p[1],z],.4);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(F(a*1.3,b*1.3,-.5),F(a*.2,b*.2,10),.07,ASH,4,.05,16);for(let h=2;h<10;h+=2){const k=1.3-h*.11;for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])post(F(a*k,b*k,h),F(c*k,d*k,h),.035,ASH,4,.035,16)}for(let i=0;i<16;i++){const a=i*TAU/16,b=a+.26;q(F(.3*cos(a),-.6,10.3+.3*sin(a)),F(1.7*cos(a),-.6,10.3+1.7*sin(a)),F(1.7*cos(b),-.45,10.3+1.7*sin(b)),F(.3*cos(b),-.45,10.3+.3*sin(b)),STEEL,16)}post(F(0,-.6,10.3),F(0,1.6,10.3),.06,ASH,5);q(F(0,1.2,10.9),F(0,2.6,11),F(0,2.6,9.6),F(0,1.2,9.8),[1,.5,.4],16)}
  // tall grass along the verge
  for(let s=3005;s<4348;s+=1.6)for(const e of [-1,1]){if(hsh(s,e)<.25)continue;const x=e*(7.3+hsh(s,e+2)**2*9),p=at0(s,x);tuft(p[0],p[1],ground(p[0],p[1]),.55+.6*hsh(s,e+4),mulc([1.16,1.04,.86],.8+.35*hsh(s,e+5)));if(round(s*10)%320===0)K.put()}
 })}
// where Saturday's talk after the race happens: the long table, seats along the road (a bench each side, four and four), and the first of four parking places of 6 m
const CRABPOT={house:[4790,15.6],table:[4790,12.9],park:4772,terrace:.15,
 // who sits where: [metres along the road from the middle of the table, side of it: 1 with their back to the house, -1 with their back to the road]. Bench top .46 m above the terrace
 seats:{BROOKS:[-.95,1],TRIPP:[0,1],FITZ:[.95,1],SEBASTIAN:[-.95,-1],ELI:[0,-1],CHARLIE:[.90,-1]}};
const QUAY=[4642,4798,29];
function coast(){// cypress, the light on its rock, boats
 const {q,post,box,group}=K;group({from:1944,far:2.6e3},()=>{
  const L=at0(4584),o=[shoreX(L[1]-120)-330,L[1]-120,0];for(let i=0;i<16;i++)boulder(o[0]+(hsh(i,1)-.5)*46,o[1]+(hsh(i,2)-.5)*40,-2,7+hsh(i,3)*8,i+300);
  const b=[o[0],o[1],6];post(b,add(b,[0,0,21]),3.0,[1.25,1.22,1.15],16,2.0);post(add(b,[0,0,8]),add(b,[0,0,13]),2.62,[1.05,.32,.26],16,2.38);post(add(b,[0,0,21]),add(b,[0,0,21.5]),2.7,IRON,16,2.7);post(add(b,[0,0,21.5]),add(b,[0,0,24]),1.4,[.4,.45,.5],10,1.4,7);post(add(b,[0,0,24]),add(b,[0,0,25.8]),1.7,[1.0,.3,.25],12,.1);
  const F=K.frameAt(add(b,[7,-2,-1]),.4);house(F,9,6,{floors:1,col:WHITE,roof:[1,.55,.45]})});
 group({from:2926,far:1.5e3},()=>{for(let i=0;i<26;i++){const s=3907+hsh(i,30)*330,e=i%3?1:-1,x=e*(12+hsh(i,31)*(e>0?30:9)),p=at0(s,x),z=ground(p[0],p[1]);if(z>1)broadleaf(p[0],p[1],z,8+hsh(i,32)*5,2,{wide:.7,n:54})}})}
const HOUSECOL=[[.98,.965,.92],[.80,.89,.95],[.97,.86,.62],[.62,.78,.80],[.95,.70,.62],[.78,.85,.70]];
// more of the coast's colours: sage, butter, barn red, slate blue; cedar shingle and shingle gone grey; roofs of asphalt, cedar, moss green, slate, red
const SIDING=[[.74,.80,.66],[.99,.91,.68],[.78,.40,.33],[.62,.70,.82],[.96,.95,.90],[.88,.80,.70]],SHINGLE=[[.95,.78,.62],[.86,.84,.80]],ROOFS=[[.50,.50,.53],[.60,.55,.50],[.46,.53,.48],[.74,.74,.76],[.60,.42,.36]],TRIMS=[WHITE,[.95,.93,.86],[.30,.38,.34],[.42,.30,.26]];
const VILLAGE=[];  // where the houses stand: {s, x, w, d, o}, for the things set in front of them (scenery.js)
function looks(i,o){const r=hsh(i,77),sh=!o.trade&&r<.3,col=sh?SHINGLE[i%2]:o.col;return {col,sh,roof:o.roof||ROOFS[(i*3+1)%5],trimc:o.trade?WHITE:sh?WHITE:TRIMS[(i*7)%4===2&&col===WHITE?2:i%2],flowers:!o.trade&&!o.porch&&!o.box?[[1.25,.4,.35],[1.2,1.0,.4],[1.1,.55,.9]][i%3]:o.flowers}}
function flowerBox(F,x,base,c){K.box(F,x-.56,-.34,base+.5,x+.56,-.06,base+.72,[.42,.32,.24],11,.5);for(let j=0;j<8;j++){const b=F(x-.47+j*.134,-.2,base+.74);bough(b,hsh(x,j)*TAU,.28,.7,hsh(j,x),FL(j%2?1:0,1),j%2?c:[.6,.85,.45])}}
function village(){
 const {q,post,box,group}=K;group({from:2406,far:1.3e3},()=>{
  const G=(s,x,e=1)=>{const o=at0(s,x);o[2]=height0(s)+.05;return K.frameAt(o,heading0(s)+(e>0?PI/2:-PI/2))};
  // pavements
  for(const e of [-1,1])for(let s=e>0?4438:4486;s<A.end-8;s+=4){const X=(t,x,z)=>at0(t,e*x,z);q(X(s,7.9,.14),X(s+4,7.9,.14),X(s+4,10.6,.14),X(s,10.6,.14),[.47,.49,.51],21,[0,s,1,s+4]);q(X(s,7.9,.14),X(s+4,7.9,.14),X(s+4,7.9,-.1),X(s,7.9,-.1),[.74,.73,.70],5);if(e<0)q(X(s,10.6,.14),X(s+4,10.6,.14),X(s+4,11.4,.14),X(s,11.4,.14),[.47,.49,.51],21)}
  // the parking strip between the lanes and the kerb
  for(const e of [-1,1])for(let s=e>0?4438:4486;s<A.end-8;s+=4){const v=(t,x)=>[e*x,t],c=[0,.05+.12*hsh(s,e),0,1];K.q4(at0(s,e*4.86,.016),at0(s,e*7.9,.016),at0(s+4,e*7.9,.016),at0(s+4,e*4.86,.016),v(s,4.86),v(s,7.9),v(s+4,7.9),v(s+4,4.86),[c,c,c,c],1,[0,0,1])}
  // gardens behind the last houses, up to the slope
  for(let i=0;i<34;i++){const s=4745+hsh(i,60)*190,p=at0(s,27+hsh(i,61)**1.4*34),z=ground(p[0],p[1]);if(i%3)shrub(p[0],p[1],z-.1,1+1.5*hsh(i,62),[.66,.76,.48]);else broadleaf(p[0],p[1],z,7+6*hsh(i,63),i%2?1:2,{n:40})}
  // the landward side: houses, store, inn, church
  let s=4435,i=0;const row=[{w:8,d:8,o:{porch:1,col:HOUSECOL[0],shut:[.3,.5,.45],chim:1,dorm:[-2,2]},x:17},{w:9,d:8,o:{porch:1,col:HOUSECOL[3],door:[.8,.7,.3],along:'v',rise:3.2},x:18},{w:11,d:10,o:{trade:1,sign:1,awning:[.35,.62,.52],col:HOUSECOL[0],chim:1,dorm:[-3,0,3],hang:12},x:11.2},{w:8,d:9,o:{trade:1,sign:13,awning:[.9,.35,.3],col:HOUSECOL[2],along:'v',rise:3.4,trim:[.6,.25,.2]},x:11.2},{w:14,d:11,o:{floors:3,porch:1,col:HOUSECOL[1],shut:[.22,.32,.42],chim:1,dorm:[-4,0,4],hang:11},x:13.4},{w:8,d:8,o:{porch:1,col:HOUSECOL[4],along:'v',rise:3.2},x:15},{w:9,d:8,o:{col:HOUSECOL[5],chim:1,shut:[.34,.28,.24],box:[-3,3],dorm:[0]},x:14.5},{w:8,d:8,o:{porch:1,col:HOUSECOL[0],along:'v',rise:3.4,door:[.2,.35,.5]},x:15}];
  for(let k=0;k<2;k++)for(const h of row){s+=h.w/2+3.5;if(k&&h.o.trade){s+=h.w/2+3;continue}{const o={...h.o,...(k?{col:SIDING[(i*5+2)%6]}:{})},L=looks(i+k*11,o);house(G(s,h.x),h.w,h.d,{...o,...L});VILLAGE.push({s,x:h.x,w:h.w,d:h.d,o:{...o,...L}})}if(h.x>13){const a=s-h.w/2-1,b=s+h.w/2+1;if((i+k)%3===1){for(let t=a;t<b;t+=.75)if(abs(t-s)>1){const p=at0(t,11.2);shrub(p[0],p[1],p[2],.62,[.55,.72,.42],2,9)}}else{picket(a,s-.9,10.9);picket(s+.9,b,10.9)}const g=at0(s+h.w/2+1.4,h.x-3);shrub(g[0],g[1],g[2],1.1,[.8,.85,.6]);const w=at0(s-h.w/2-1.6,h.x-1);if(i%2)broadleaf(w[0],w[1],w[2],7.5,i%4===1?1:2,{n:40})}s+=h.w/2+3.5;i++;K.put()}
  {const C=G(4720,32),w=WHITE;box(C,-4.6,0,-2,4.6,17,6,w,13);gable(C,-4.6,0,4.6,17,6,5.2,.45,SLATE,12,w,13,'v');box(C,-2,-3.4,-2,2,.4,11,w,13);box(C,-2.2,-3.6,11,2.2,.6,11.3,w,5);box(C,-1.5,-2.9,11.3,1.5,-.1,13.6,w,13);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const c=[[-1.8,-3.2],[1.8,-3.2],[1.8,.2],[-1.8,.2]];K.tri(C(...c[a],13.6),C(...c[b],13.6),C(0,-1.5,23),[0,0],[1.2,0],[.6,3],SLATE,12)}for(const z of [4.4,8])sash((x,y,n=0)=>C(x,-3.4-n,y),0,z,1,1.9);box(C,-.8,-3.5,0,.8,-3.38,2.5,[.45,.25,.2],5);for(const e of [-1,1])for(let j=0;j<4;j++)sash((x,y,n=0)=>C(e*(4.6+n),x,y),3+j*3.6,1.6,1.1,3)}
  // the Crab Pot, past the finish: a terrace with one long table for eight, two small ones, and four free places for the cars (see CRABPOT)
  {const [cs,cx]=CRABPOT.house,H=G(cs,cx);house(H,12.5,9,{trade:1,sign:2,awning:[.90,.32,.26],col:HOUSECOL[0],chim:1,dorm:[-3.6,0,3.6],trim:[.55,.2,.16],roof:[.9,.6,.5]});
   for(let t=cs-9;t<cs+9;t+=3)q(at0(t,10.5,.15),at0(t+3,10.5,.15),at0(t+3,cx+.3,.15),at0(t,cx+.3,.15),[.66,.55,.46],21,[0,t,2,t+3]);
   const tb=(s,x,L,n=0)=>{const F=K.frame(s,x);for(let j=0;j<4;j++)box(F,-.46+j*.235,-L/2,.87,-.245+j*.235,L/2,.92,mul(TIMBER,.85+.3*hsh(j,s)),11,1.1);for(const v of [-L/2+.35,L/2-.35]){for(const e of [-1,1])post(F(e*.42,v,.15),F(e*.18,v,.88),.045,TIMBER,4);post(F(-.75,v,.46),F(.75,v,.46),.04,TIMBER,4)}for(const e of [-1,1])box(F,e*.86-.16,-L/2,.56,e*.86+.16,L/2,.61,TIMBER,11,1.1);for(const e of [-1,1])for(const v of [-L/2+.35,L/2-.35])post(F(e*.86,v,.15),F(e*.80,v,.57),.04,TIMBER,4);
    for(let i=0;i<n;i++){const p=F((i%2?.20:-.20),n===6?(floor(i/2)-1)*.95:-L/2+.45+floor(i/2)*(L-.9)/max(1,n/2-1),.92);if(n===6)post(add(p,[0,0,.044]),add(p,[0,0,.052]),.105,[1.22,1.08,.80],12,.0);post(p,add(p,[0,0,.05]),.10,WHITE,10,.12);post(add(p,[.16,.1,0]),add(p,[.16,.1,.13]),.033,[.80,.50,.24],12,.038,7);post(add(p,[.16,.1,.105]),add(p,[.16,.1,.108]),.037,[.95,.62,.30],12,.037,7)}};
   tb(...CRABPOT.table,3.6,6);{const F=K.frame(...CRABPOT.table);box(F,-.16,.36,.92,.10,.62,.985,[.72,.50,.30],11,.4);for(let i=0;i<6;i++){const o=F(-.10+(i%3)*.1,.44+floor(i/3)*.1,.99);boulder(o[0],o[1],o[2],.048,i+800,[.86,.58,.34],5)}for(const [u,v,h] of [[-.27,1.42,.16],[-.33,1.5,.12]])post(F(u,v,.92),F(u,v,.92+h),.026,h>.13?[.75,.18,.14]:WHITE,8,.018)}tb(cs-6.6,12.5,1.7,4);tb(cs+6.8,12.3,1.7,2);
   for(const [s,c] of [[cs-6.6,[.92,.34,.28]],[cs+6.8,[.30,.50,.62]]]){const p=at0(s,12.4,.15),z=2.5;post(p,add(p,[0,0,z+.35]),.03,WHITE,6);for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,r=1.45;K.tri(add(p,[0,0,z+.3]),add(p,[cos(a)*r,sin(a)*r,z-.15]),add(p,[cos(b)*r,sin(b)*r,z-.15]),[0,0],[1,0],[0,1],i%2?WHITE:c,5)}}
   // the six at the table are in crowd.js (TABLE): Fitz came down by the other road in his Aston (parked by the Crab Pot, in fair()) and waits there during the race; Brooks comes in Tripp's car
   for(const t of [cs-8.4,cs-3.2,cs+3.4,cs+8.6]){const p=at0(t,11.1,.15);post(p,add(p,[0,0,.5]),.34,[.70,.52,.36],12,.40,11);shrub(p[0],p[1],p[2]+.42,.5,[.8,.9,.6],2,9)}
   // the four places: white lines on the asphalt
   for(let i=0;i<=4;i++){const s=CRABPOT.park+i*6;q(at0(s,5.75,.035),at0(s+.12,5.75,.035),at0(s+.12,7.8,.035),at0(s,7.8,.035),[.95,.94,.9],5,[0,0,1,1],[0,0,1])}
   for(const [s,h,e] of [[4822,9,{porch:1,col:HOUSECOL[1],shut:[.22,.32,.42],chim:1,dorm:[0]}],[4838,8,{porch:1,col:HOUSECOL[2],along:'v',rise:3.3}],[4856,10,{col:HOUSECOL[5],chim:1,box:[-3,3],dorm:[-2,2]}],[4876,8,{porch:1,col:HOUSECOL[3],along:'v',rise:3.2}],[4895,9,{porch:1,col:HOUSECOL[0],chim:1,shut:[.3,.5,.45]}],[4915,8,{porch:1,col:HOUSECOL[4],along:'v',rise:3.4}]]){{const L=looks(round(s)+3,e);house(G(s,15.5),h,8,{...e,...L});VILLAGE.push({s,x:15.5,w:h,d:8,o:{...e,...L}})}picket(s-h/2-1,s-.9,10.9);picket(s+.9,s+h/2+1,10.9);const g=at0(s+h/2+2.4,13.5);broadleaf(g[0],g[1],g[2],7+3*hsh(s,1),s%3,{n:40})}
   K.put()}
  // the water side: sea wall, jetty, boats, net sheds
  for(let t=4490;t<A.end-12;t+=4){if(t>=QUAY[0]&&t<QUAY[1])continue;const S=1.5;q(at0(t,-11.4,.75),at0(t+4,-11.4,.75),at0(t+4,-11.4,-.1),at0(t,-11.4,-.1),WALL,8,[t/S,-.5,(t+4)/S,0]);q(at0(t,-11.95,.75),at0(t+4,-11.95,.75),at0(t+4,-11.95,-8),at0(t,-11.95,-8),WALL,8,[t/S,-.5,(t+4)/S,5.3]);q(at0(t,-11.32,.86),at0(t+4,-11.32,.86),at0(t+4,-12.03,.86),at0(t,-12.03,.86),CAP,8,[t/S,0,(t+4)/S,.45]);q(at0(t,-11.32,.86),at0(t+4,-11.32,.86),at0(t+4,-11.32,.73),at0(t,-11.32,.73),CAP,8,[t/S,0,(t+4)/S,.1])}
  for(const t of [4518,4553,4588,4623]){const F=K.frame(t,-9.9);post(F(0,0,0),F(0,0,.6),.16,IRON,8,.1);post(F(0,0,.6),F(0,0,4.4),.06,IRON,7,.045);post(F(0,0,4.4),F(0,0,4.9),.15,[.9,.88,.8],6,.23,7);post(F(0,0,4.9),F(0,0,5.2),.28,IRON,6,.03)}
  const jetty=(t,len,x0=-11.6)=>{const o=at0(t,x0);o[2]=2.9;const F=K.frameAt(o,heading0(t)-PI/2);for(let v=0;v<len;v+=.45)box(F,-1.8,v,0,1.8,v+.4,.09,mulc(TIMBER,.8+.3*hsh(t,v*3)),11,1.4);for(let v=2;v<len;v+=5)for(const u of [-1.7,1.7])post(F(u,v,-6),F(u,v,1.1),.15,DARKWOOD,7,.14);return F};
  const boat=(F,u,v,c,mast=8,a=0)=>{const o=F(u,v,0);o[2]=-.1;const B=K.frameAt(o,a),n=8,W=j=>1.35*sin(min(1,(j/n)*1.25+.14)*PI*.5)*(j===n?0:1)*(j>5?(n-j)/3*.9+.1:1),H=j=>.95+.45*(j/n)**2;for(let j=0;j<n;j++)for(const e of [-1,1]){const y0=-3.4+6.8*j/n,y1=-3.4+6.8*(j+1)/n;q(B(e*W(j),y0,H(j)),B(e*W(j+1),y1,H(j+1)),B(e*W(j+1)*.55,y1,-.3),B(e*W(j)*.55,y0,-.3),c,5);q(B(e*W(j),y0,H(j)-.1),B(e*W(j+1),y1,H(j+1)-.1),B(0,y1,H(j+1)-.1),B(0,y0,H(j)-.1),[1.1,.9,.62],11)}q(B(-W(0),-3.4,.95),B(W(0),-3.4,.95),B(W(0)*.55,-3.4,-.3),B(-W(0)*.55,-3.4,-.3),c,5);box(B,-.75,-1,.8,.75,1.3,1.75,WHITE,5);for(const e of [-1,1])q(B(e*.76,-.7,1.6),B(e*.76,1,1.6),B(e*.76,1,1.25),B(e*.76,-.7,1.25),[.2,.24,.28],7);if(mast){post(B(0,.9,1),B(0,.9,mast+1),.06,[1.1,1,.85],5,.03);post(B(0,.9,2.2),B(0,-2.9,2.1),.07,[1.15,1.1,1],5);post(B(0,3.3,1.2),B(0,.9,mast+.8),.012,IRON,3)}};
  const J1=jetty(4573,44),J2=jetty(4720,34,-QUAY[2]);[[4.2,12,.2,9],[-4.2,17,3.3,8],[4.2,25,.1,10],[-4.1,31,3.1,0],[4.3,38,.2,8]].forEach(([u,v,a,m],j)=>boat(J1,u,v,[[1.2,1.2,1.16],[.3,.5,.75],[1.15,1.1,1],[.85,.3,.25],[.95,1.1,1.1]][j],m,heading0(4573)-PI/2+a));[[4.1,12,3.2,8],[-4.2,20,.1,9],[4.2,28,.1,0]].forEach(([u,v,a,m],j)=>boat(J2,u,v,[[.25,.42,.4],[1.2,1.18,1.12],[.9,.7,.3]][j],m,heading0(4720)-PI/2+a));
  for(const [u,v,m] of [[60,30,9],[74,70,8],[96,-12,10],[58,-64,9],[120,40,9]]){const o=at0(4642,-60);boat(K.frameAt(o,heading0(4642)-PI/2),v,u-30,[1.2,1.18,1.14],m,u*.1)}
  // the line: a banner for the weekend's fair across the street
  const f=A.fin;for(const e of [-1,1]){post(at0(f,e*9.2,0),at0(f,e*9.2,7.4),.11,WHITE,8,.08);post(at0(f,e*9.2,7.4),at0(f,e*9.2,7.65),.17,[1.1,.8,.3],8,.02)}
  q(at0(f,-8.6,7.1),at0(f,8.6,7.1),at0(f,8.6,5.5),at0(f,-8.6,5.5),[1,1,1],6,rowUV(7));q(at0(f+.22,8.6,7.1),at0(f+.22,-8.6,7.1),at0(f+.22,-8.6,5.5),at0(f+.22,8.6,5.5),[1,1,1],6,rowUV(7));for(const z of [5.5,7.1])post(at0(f,-9.2,z),at0(f,9.2,z),.015,IRON,3);
  // Sunday: the chalked line is where today's three and three start, beside the Crab Pot (s 18 of route.js)
  {const f=OLD(18.4);for(let x=-7.9;x<7.9;x+=.8)for(let j=0;j<2;j++)if((round(x/.8)+j)&1)q(at0(f+j*.8,x,.012),at0(f+j*.8,x+.8,.012),at0(f+j*.8+.8,x+.8,.012),at0(f+j*.8+.8,x,.012),[1.1,1.08,1],5,[0,0,1,1],[0,0,1]);}
  for(let t=4507;t<4690;t+=44){const n=14;for(let j=0;j<n;j++){const z=u=>6.6-1.5*(1-(u/n*2-1)**2),p=at0(t,mix(-9.9,9.9,j/n),z(j)),r=at0(t,mix(-9.9,9.9,(j+1)/n),z(j+1)),c=[[1.05,.3,.25],[1.2,1.15,1.05],[.3,.5,.8],[1.15,.85,.3]][j%4];post(p,r,.012,IRON,3);const m=lerp(p,r,.5);K.tri(lerp(p,r,.18),lerp(p,r,.82),[m[0],m[1],m[2]-.5],[0,0],[1,0],[.5,1],c,5)}for(const e of [-1,1])post(at0(t,e*9.9,0),at0(t,e*9.9,6.65),.07,WHITE,6)}
 })
}

// ----- the oyster fair on the quay: the end of the race -----
function fair(){
 const {q,post,box,group}=K,[a,b,X]=QUAY,T=(t,x,z=0)=>at0(t,-x,z),ST=[[8,[.86,.30,.24]],[9,[.28,.48,.66]],[10,[.90,.62,.22]],[12,[.30,.52,.42]],[14,[.80,.28,.22]],[13,[.32,.40,.60]],[8,[.28,.50,.62]]];
 group({from:2900,far:1100},()=>{
  for(let t=a;t<b;t+=4){q(T(t,X,.13),T(t,7.9,.13),T(t+4,7.9,.13),T(t+4,X,.13),[.49,.50,.52],21,[0,t,(X-7.9)/2.4,t+4]);q(T(t,7.9,.13),T(t+4,7.9,.13),T(t+4,7.9,-.1),T(t,7.9,-.1),[.74,.73,.70],5);const S=1.5;
   if(abs(t-4718)>3)for(const [x,z] of [[X,.6],[X+.5,.6]])q(T(t,x,z),T(t+4,x,z),T(t+4,x,x===X?.1:-8),T(t,x,x===X?.1:-8),WALL,8,[t/S,-.4,(t+4)/S,x===X?0:5.3]);else q(T(t,X+.2,.13),T(t+4,X+.2,.13),T(t+4,X+.2,-8),T(t,X+.2,-8),WALL,8,[t/S,0,(t+4)/S,5.3]);if(abs(t-4718)>3)q(T(t,X-.08,.72),T(t+4,X-.08,.72),T(t+4,X+.58,.72),T(t,X+.58,.72),CAP,8,[t/S,0,(t+4)/S,.45])}
  for(const t of [a,b]){q(T(t,11.4,.6),T(t,X+.5,.6),T(t,X+.5,-8),T(t,11.4,-8),WALL,8,[0,-.4,(X-11)/1.5,5.3])}
  // stalls: a table with crates, four poles, a striped roof, a board
  let i=0;for(const t of [4656,4668,4680,4692,4704,4738,4750]){const [row,col]=ST[i%7],F=K.frameAt(T(t,15.6+.8*hsh(i,2),.13),heading0(t)-PI/2+(hsh(i,4)-.5)*.1),w=2.1,d=2.6;i++;
   for(const u of [-w,w]){post(F(u,0),F(u,0,2.35),.04,WHITE,6);post(F(u,d),F(u,d,2.35),.04,WHITE,6)}
   for(let j=0;j<8;j++){const u=-w-.15+(2*w+.3)*j/8,v=u+(2*w+.3)/8,c=j%2?WHITE:col;for(const [e0,e1] of [[-.25,d/2],[d+.25,d/2]]){q(F(u,e0,2.35),F(v,e0,2.35),F(v,e1,3.25),F(u,e1,3.25),c,5);q(F(u,e0,2.35),F(v,e0,2.35),F(v,e0,2.1),F(u,e0,2.1),c,5)}}
   for(const u of [-w-.15,w+.15])K.tri(F(u,-.25,2.35),F(u,d+.25,2.35),F(u,d/2,3.25),[0,0],[1,0],[.5,1],col,5);
   q(F(-w,-.3,2.06),F(w,-.3,2.06),F(w,-.3,1.54),F(-w,-.3,1.54),[1,1,1],6,rowUV(row));q(F(-w,-.28,2.06),F(w,-.28,2.06),F(w,-.28,1.54),F(-w,-.28,1.54),DARKWOOD,5);
   box(F,-w+.1,.05,0,w-.1,.85,.9,[.95,.92,.84],5,0,TIMBER,11);for(let j=0;j<5;j++){const u=-1.6+j*.78;box(F,u,.12,.9,u+.62,.62,1.08,mul(TIMBER,.8+.4*hsh(i,j)),11,.8);for(let k=0;k<9;k++)boulder(...F(u+.1+(k%3)*.2,.22+floor(k/3)*.15,1.06),.085,i*90+j*9+k,row===10||row===14?[.95,.50+.3*hsh(k,j),.18]:[.72,.72,.70],5)}
   for(let j=0;j<3;j++)box(F,w+.3,.3+j*.1,j*.34,w+.95,1.0,j*.34+.31,TIMBER,11,.8);const o=F(.2-.9*hsh(i,8),1.5);ONLOOKERS.push({p:o,h:heading0(t)+PI/2,who:FOLK[[1,3,6,4,8,2,5][i%7]],ph:hsh(i,1)})}
  // barrels, lamps, the rope and the people behind it
  for(const [t,x] of [[4662,13],[4663,13.5],[4686,13.3],[4711,14.5],[4712,13.8],[4745,13.2]]){const p=T(t,x,.13);post(p,add(p,[0,0,.45]),.27,[.70,.52,.36],12,.33,11);post(add(p,[0,0,.45]),add(p,[0,0,.9]),.33,[.70,.52,.36],12,.27,11);for(const z of [.2,.7])post(add(p,[0,0,z]),add(p,[0,0,z+.05]),.325,IRON,12)}
  for(let t=a+6;t<b;t+=19){const F=K.frameAt(T(t,11.5,.13),0);post(F(0,0),F(0,0,.6),.16,IRON,8,.1);post(F(0,0,.6),F(0,0,4.4),.06,IRON,7,.045);post(F(0,0,4.4),F(0,0,4.9),.15,[.9,.88,.8],6,.23,7);post(F(0,0,4.9),F(0,0,5.2),.28,IRON,6,.03)}
  const rope=(s0,s1,x)=>{for(let t=s0;t<=s1;t+=2.6){post(at0(t,x,.1),at0(t,x,1.08),.035,[.82,.64,.30],8,.03);post(at0(t,x,1.06),at0(t,x,1.14),.06,[.82,.64,.30],8,.05);if(t+2.6<=s1)for(let j=0;j<6;j++){const z=u=>1.02-.22*(1-(u/3-1)**2);post(at0(t+2.6*j/6,x,z(j)),at0(t+2.6*(j+1)/6,x,z(j+1)),.022,[.70,.12,.12],5)}}};
  rope(4676,4742,-8.5);rope(4684,4732,8.5);
  for(let t=4677,j=0;t<4741;t+=1.5+hsh(j,40)*2.3,j++)person(t,-9.2-hsh(j,41)*1.3,PI/2+(hsh(j,42)-.5)*.7,[0,6,2,8,1,7,3,5,9,4][j%10],.13);
  for(let t=4685,j=0;t<4731;t+=2.1+hsh(j,50)*3.6,j++)person(t,9.2+hsh(j,51)*.7,-PI/2+(hsh(j,52)-.5)*.7,[7,3,0,9,5,8,2,6,4,1][j%10],.14);
  for(const [t,x,h,l] of [[4660,-13.4,-1.5,6],[4671,-13.2,-1.7,1],[4672.2,-13.4,-1.4,9],[4694,-13.3,-1.6,3],[4753,-13.1,-1.5,8],[4530,9.2,3.0,2],[4531.2,9.6,.3,6],[4598,-9.2,2.9,5],[4612,9.3,0,0]])person(t,x,h,l,.13);
 });
 // two friends at the gates, one on the terrace at Gull Point
 for(const [t,x,h,l] of [[70,6.9,-1.5,0],[68.6,7.2,-1.8,6],[71,-6.9,1.6,3],[2738,11.6,1.5,8],[2739.2,11.8,1.2,1]])person(t,x,h,l);
 for(const c of [['saloon',4506,6.75,0,'navy'],['offroad',4513,6.8,0,'green'],['saloon',4527,6.75,0,'burgundy'],['saloon',4552,6.75,.02,'silver'],['offroad',4575,6.8,0,'white'],['saloon',4583,6.75,0,'black'],['saloon',4606,6.75,0,'gold'],['offroad',4636,6.8,0,'grey'],['saloon',4658,6.75,0,'blue'],['saloon',4520,-6.75,PI,'white'],['offroad',4541,-6.8,PI,'burgundy'],['saloon',4569,-6.75,PI,'green'],['saloon',4603,-6.75,PI,'grey'],['saloon',4628,-6.75,PI,'silver'],['saloon',4748,6.75,0,'red'],['offroad',4838,6.8,0,'navy'],['saloon',4846,6.75,0,'white']])PARKED.push(c)
}
// ----- far away: the bay, its other shore, the city and the bridge in the haze -----
function far(){
 const {q,post,group}=K;
 group({far:2e4,flat:1},()=>{
  // water in rings round the middle of the coast, finer near the land. co.r: how shallow
  const X0=-1400,Y0=1600;for(let i=0;i<60;i++)for(let j=0;j<46;j++){const gx=u=>X0+1400-60*u-(u>24?(u-24)**2*14:0),gy=v=>-2600+v*60+(v>40?(v-40)**2*240:0)-(v<6?(6-v)**2*240:0);const a=gx(i+1),b=gx(i),c=gy(j*2),d=gy(j*2+2);if(b<a)continue;const sh=(x,y)=>[clamp(1-(shoreX(y)-x)/46,0,1),1,1,1];if(a>shoreX((c+d)/2)+90)continue;
   K.q4([a,d,0],[b,d,0],[b,c,0],[a,c,0],[0,0],[0,0],[0,0],[0,0],[sh(a,d),sh(b,d),sh(b,c),sh(a,c)],14,[0,0,1])}
  K.put();
  // hills beyond the water, three rows, paler as they go. Their colour already holds the air in between
  // five ridges, ridged noise for their crests; the side of a crest turned to the sun is lighter, the foot is paler with the air over the water
  const ridged=(t,o0)=>{let h=0,a=1,f=1;for(let o=0;o<5;o++){const v=vn(t*f+o*7.31+o0,o*1.7+.4);h+=a*(o<2?v:1-abs(2*v-1));a*=.45;f*=2.4}return h/1.8},sunH=[sin(SUNH),cos(SUNH)];
  [[4300,110,9,[.30,.40,.42]],[5700,230,6,[.37,.48,.54]],[7500,380,4.2,[.45,.57,.66]],[9600,560,3,[.53,.66,.79]],[12000,800,2.1,[.61,.74,.88]]].forEach(([R0,h0,n,c],row)=>{
   const O=at0(2690),z=t=>h0*(.22+.85*ridged(t*n,row*3.3)),P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h],st=.01+.003*row;
   // the side of a crest turned to the sun a little lighter; the foot paler with the air over the water
   const shade=t=>{const s=(z(t+.03)-z(t-.03))/(.06*R0),tg=[cos(t),-sin(t)];return clamp(1-1.6*s*(tg[0]*sunH[0]+tg[1]*sunH[1]),.88,1.12)},foot=lerp(c,[.70,.80,.90],.22);
   for(let t=-4.0;t<1.2;t+=st){const a=shade(t),b=shade(t+st);K.q4(P(t,z(t)),P(t+st,z(t+st)),P(t+st,-30),P(t,-30),[0,0],[0,0],[0,0],[0,0],[mulc(c,a),mulc(c,b),foot,foot],19,[0,0,1])}K.put()});
  // the marine layer: a low white bank lying on the water along the far shore
  {const O=at0(2690),R=3950;for(let t=-4.0;t<1.2;t+=.01){const P=(u,h)=>[O[0]+sin(u)*R,O[1]+cos(u)*R,h],a=P(t,0),b=P(t+.01,0);if(a[0]>shoreX(a[1])-400||b[0]>shoreX(b[1])-400)continue;
   const z=u=>max(0,26*(vn(u*16,5.5)-.42))+4*vn(u*90,1.1);if(z(t)<.8&&z(t+.01)<.8)continue;K.q4(P(t,z(t)),P(t+.01,z(t+.01)),P(t+.01,-2),P(t,-2),[0,0],[0,0],[0,0],[0,0],[[.92,.95,.98],[.92,.95,.98],[.80,.86,.92],[.80,.86,.92]],19,[0,0,1])}K.put()}
  // the city on the other side: the towers of Friday night, blue with distance
  {const O=at0(2690),a0=-1.30,R=4700,F=K.frameAt([O[0]+sin(a0)*R,O[1]+cos(a0)*R,0],a0);for(let i=0;i<46;i++)for(let j=0;j<3;j++){const u=(i-23)*44+(hsh(i,j)-.5)*20,core=exp(-(((u-40)/330)**2)),h=26+hsh(i,j+4)*40+core*(60+230*hsh(j+3,i)**1.4),w=14+hsh(i,j+8)*10,c=mulc([.56,.64,.70],.90+.14*hsh(i,j+2)+.05*j),v=j*60;tower(F,u,v,w,h,c,i*7+j)}
   post(F(60,-4,200),F(60,-4,345),22,[.58,.66,.72],4,1,19);
   // Ascension Bridge, leaving the city to the right
   const bx=u=>F(640+u,-700+u*.10),T=[300,1250],pale=[.64,.66,.66];for(const t of T){for(const e of [-8,8]){const p=F(640+t+e*.3,-700+t*.1+e);post([p[0],p[1],0],[p[0],p[1],228],7,pale,4,5,19)}for(const h of [70,130,180,222]){const p=bx(t);post([p[0]-9,p[1],h],[p[0]+9,p[1],h],5,pale,4,5,19)}}
   for(let u=-250;u<1800;u+=50){const p=bx(u),r=bx(u+50);q([p[0],p[1],70],[r[0],r[1],70],[r[0],r[1],60],[p[0],p[1],60],pale,19);const cab=x=>x<T[0]?mix(60,226,max(0,(x+250)/(T[0]+250))**1.3):x>T[1]?mix(226,60,min(1,(x-T[1])/550)**.8):76+150*((x-(T[0]+T[1])/2)/((T[1]-T[0])/2))**2;q([p[0],p[1],cab(u)+4],[r[0],r[1],cab(u+50)+4],[r[0],r[1],cab(u+50)],[p[0],p[1],cab(u)],pale,19)}}
 })
}
// a tower across the bay: its two faces in bands of window and spandrel, some glass and some stone, a lit side and a shaded side, now and then a crown set back on top
function tower(F,u,v,w,h,c,id){const {q}=K,pal=[[.74,.76,.78],[.40,.49,.60],[.70,.64,.56],[.84,.85,.86],[.48,.57,.60],[.56,.58,.62]],base=lerp(c,pal[floor(hsh(id,5)*6)],.7),glass=hsh(id,7)<.45,dark=lerp(base,[.30,.38,.50],glass?.5:.3),band=3.4*(2+floor(hsh(id,6)*2)),curtain=hsh(id,11)<.25;
 const face=(x0,x1,k)=>{if(curtain){q(F(x0,v,h),F(x1,v,h),F(x1,v,-5),F(x0,v,-5),mulc(lerp(dark,base,.35),k),19);return}for(let z=-5;z<h-.01;z+=band){const zm=min(h,z+band*.6),z1=min(h,z+band);q(F(x0,v,zm),F(x1,v,zm),F(x1,v,z),F(x0,v,z),mulc(dark,k),19);if(z1>zm)q(F(x0,v,z1),F(x1,v,z1),F(x1,v,zm),F(x0,v,zm),mulc(base,k),19)}};
 face(u-w,u+w*.2,1.16);face(u+w*.2,u+w,.80);
 if(h>80&&hsh(id,8)<.45){const w2=w*(.45+.2*hsh(id,9)),h2=h*(.08+.12*hsh(id,10)),cr=lerp(base,[.85,.87,.88],.3);q(F(u-w2,v+5,h+h2),F(u+w2*.3,v+5,h+h2),F(u+w2*.3,v+5,h),F(u-w2,v+5,h),mulc(cr,1.1),19);q(F(u+w2*.3,v+5,h+h2),F(u+w2,v+5,h+h2),F(u+w2,v+5,h),F(u+w2*.3,v+5,h),mulc(cr,.92),19)}}
// ----- light standing in the air: shafts between the trunks where sun reaches the ground, and mist in the hollows -----
function airLight(){
 K.group({blend:1,far:300},()=>{
  for(const [a,b,n] of [[500,1160,52],[1322,1457,10],[1607,1786,7],[1905,2428,40],[2849,2967,8]])for(let i=0;i<n;i++){const s=mix(a,b,(i+hsh(i,a)*.8)/n),x=(hsh(i,a+1)-.5)*30,o=at0(s,x);o[2]=min(o[2],ground(o[0],o[1]))-.3;const L=34+20*hsh(i,a+2),T=add(o,mul(SUND,L)),w=.8+2.2*hsh(i,a+3)**2,side=unit(cross(SUND,[sin(heading0(s)),cos(heading0(s)),0])),k=.10+.12*hsh(i,a+4),c=[.62*1,.50,.32,k*(a>1600&&a<2500?.95:1.6)];
   K.q4(add(T,mul(side,-w*1.5)),add(T,mul(side,w*1.5)),add(o,mul(side,w)),add(o,mul(side,-w)),[-1,0],[1,0],[1,1],[-1,1],c,1);if(i%6===0)K.put()}
  K.put();
  for(const [a,b,k] of [[1770,2000,.38],[2240,2420,.5]])for(let s=a;s<b;s+=14){const e=hsh(s,1)-.5,z=1.4+hsh(s,2)*2.2;K.q4(at0(s,-34+e*10,z+3.4),at0(s,34+e*10,z+3.4),at0(s,34+e*10,-.4),at0(s,-34+e*10,-.4),[0,1],[1,1],[1,0],[0,0],[.50,.52,.52,k*(.13+.12*hsh(s,3))],2);if(s%4===0)K.put()}
 })
}
function roadside(){
 board(436,9.4,6);diamond(470,7.0,2);diamond(1094,7.0,3);diamond(1401,7.0,4);diamond(2417,7.0,4);diamond(2805,-7.0,3);
}

// ---------- motion-npc (wave 3): the road pages' people, body and feet, as near the school's as rider.js allows without a change to it ----------
// files.txt: ../shared/npcbody   (after ../../people/acting; needs racekit/rider.js's RIDER and people/acting.js's ACT)
// The user: the school's people are "pretty much perfect"; on the road pages "all the human based functions still need significant work"; "make the walking
// as natural as possible". At the school (people/npcstep.js) each person's own clips are blended as rotations, then the planted shoe is locked where it
// came down (a two-bone reach of the leg), and each person walks in a way of their own (arm swing, lean, arms out for the men). rider.js has no bone hook,
// so this does the same the way routes/shared/elimotion.js draws Eli: the blend of the page's clips is made here, the bones are turned here, and the result
// is written into one spare frame at the end of the model's own moves ('nb'), which rider.js then draws like a clip of one frame. rider.js, acting.js and
// npcwalk.js are not edited: ACT.stand is wrapped only to know whom RIDER.stand is drawing.
//   Feet: a shoe that is down in the clip (its ankle within 3 cm of its lowest) stays where it came down on the ground while it is down; the leg reaches it
//   (thigh about the hip, shin about the knee, in the leg's own bend plane), the foot keeps the clip's turn. A shoe more than 14 cm from where the clip has
//   it is drawn along after the body (never a jump); past 40 cm (somebody put somewhere) it lets go; the correction fades out in the air (as npcstep.js).
//   The joints (hips, knees, ankles, shoulders, spine) are found once per model from its own clips: the point the two bones carry alike in every frame.
//   Body: each person's own arm swing (0.8-1.25 of the clip), a lean and a carriage of their own (chest up or a little rounded), the men's arms a little
//   out from the body; no hip sway (the user: "runway-ish", "I don't want hip movement"): 60% of the walk's pelvis turn and roll taken out; a lean into a start, a settle back at a stop, a little lean into a bend.
//   Only for people on foot in stand, walk, run and talk (a seat, a hug, a ride, a once-clip: the page's clips as they are, the turns eased out over .25 s;
//   people/seat.js (w3m-seating) owns sitting down, sitting and getting up: p.sitting, p.seat or p.nbOff set, or any 'sit' in the moves, and this steps aside),
//   only within NBODY.far metres of the eye (further off nobody can see a shoe), and never for Eli (routes/shared/elimotion.js has him).
// Its own clock (the browser's frame time) and a count of its frames: a person drawn twice in a frame (the shadow pass) gets the same
// pose and moves once.
const NBODY={on:false,far:32,hips:.6};   // hips: the share of the clip's hip turn and roll taken out while walking
(typeof queueMicrotask==='function'?queueMicrotask:f=>Promise.resolve().then(f))(()=>{try{Object.assign(NBODY,nbInit())}catch(e){console.warn('npcbody',e)}});
function nbInit(){
 if(typeof RIDER==='undefined'||!RIDER.stand||!RIDER.who||typeof ACT!=='object'||!ACT||!ACT.stand)return {on:false};   // (not RIDER.on: that is false on a page whose cast has no seated poses, Libra's)
 const M=Math,PI=M.PI,NB=32,W8=8*NB,LOCO={stand:1,walk:1,run:1,talk:1},LK={up:.03,far:.14,drop:.4,fade:14,still:.12,go:.25,creep:.02,stepAt:.09,stepY:.45,stepT:.3,lift:.05},cl=(x,a,b)=>x<a?a:x>b?b:x,ez=(k,dt)=>1-M.exp(-k*dt);
 const st={on:true,cnt:0,cur:null,frame:0,skip:{}};   // skip: {carriage, walk, feet} turned off one by one (tests)
 if(typeof requestAnimationFrame==='function'){const tick=ts=>{st.frame++;if(ts>0)st.now=ts/1000;requestAnimationFrame(tick)};requestAnimationFrame(tick)}
 // whom RIDER.stand is drawing: ACT.stand(p, ...) calls it with p.model
 const act0=ACT.stand;ACT.stand=function(p){const was=st.cur;st.cur=p;try{return act0.apply(this,arguments)}finally{st.cur=was}};
 // ---- the model: a spare frame, the joints from its own clips, the lowest its ankles go
 const bi=(I,n)=>I.bones.indexOf(n);
 function dq(A,o,R,t){let x=A[o],y=A[o+1],z=A[o+2],w=A[o+3];const l=M.hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;const a=A[o+4]/l,b=A[o+5]/l,c=A[o+6]/l,e=A[o+7]/l;
  R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y);
  t[0]=2*(w*a-e*x+y*c-z*b);t[1]=2*(w*b-e*y+z*a-x*c);t[2]=2*(w*c-e*z+x*b-y*a)}
 const xf=(R,t,p)=>[R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+t[0],R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+t[1],R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+t[2]];
 function solve3(A,b){const [a,bb,c,d,e,f,g,h,k]=A,D=a*(e*k-f*h)-bb*(d*k-f*g)+c*(d*h-e*g);if(M.abs(D)<1e-12)return null;
  return [(b[0]*(e*k-f*h)-bb*(b[1]*k-f*b[2])+c*(b[1]*h-e*b[2]))/D,(a*(b[1]*k-f*b[2])-b[0]*(d*k-f*g)+c*(d*b[2]-b[1]*g))/D,(a*(e*b[2]-b[1]*h)-bb*(d*b[2]-b[1]*g)+b[0]*(d*h-e*g))/D]}
 function prep(n){const p=RIDER.who[n];if(!p||!p.moves||!p.I||!p.I.bones||p.I.bones.length!==NB)return null;if(p.nb!==undefined)return p.nb;p.nb=null;const I=p.I,C=I.clips;
  if(!C.walk||!C.stand)return null;
  let F=M.floor(p.moves.length/W8);if(!C.nb){const m=new Int16Array((F+1)*W8);m.set(p.moves.subarray(0,F*W8));m.set(p.moves.subarray(C.stand[0]*W8,C.stand[0]*W8+W8),F*W8);p.moves=m;C.nb=[F,1,1]}
  const A=p.moves,fr=[];for(const k of ['stand','walk','run','talk'])if(C[k])for(let i=0;i<C[k][1];i++)fr.push(C[k][0]+i);
  const R1=new Float64Array(9),R2=new Float64Array(9),t1=[0,0,0],t2=[0,0,0];
  // a joint: the point that the parent and the child carry to the same place in every frame (least squares, a small pull to a guess along a hinge's axis)
  const joint=(pa,ch,guess)=>{const N=[0,0,0,0,0,0,0,0,0],v=[0,0,0],lam=1e-3;
   for(const f of fr){dq(A,(f*NB+pa)*8,R1,t1);dq(A,(f*NB+ch)*8,R2,t2);
    const D=[0,1,2,3,4,5,6,7,8].map(i=>R1[i]-R2[i]),r=[t2[0]-t1[0],t2[1]-t1[1],t2[2]-t1[2]];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=D[k*3+i]*D[k*3+j];N[i*3+j]+=s}
    for(let i=0;i<3;i++){let s=0;for(let k=0;k<3;k++)s+=D[k*3+i]*r[k];v[i]+=s}}
   for(let i=0;i<3;i++){N[i*4]+=lam*fr.length;v[i]+=lam*fr.length*guess[i]}return solve3(N,v)||guess};
  // the bones as stored lie in the pose of the stand clip's first frame: guesses from there
  const B=n=>bi(I,n),S0=C.stand[0];
  const at0=(b,pt)=>{dq(A,(S0*NB+b)*8,R1,t1);return xf(R1,t1,pt)};
  const legs=['L','R'].map(k=>[B('thigh'+k),B('shin'+k),B('foot'+k),B('toe'+k)]);if(legs.some(l=>l.some(b=>b<0)))return null;
  const pel=B('pelvis'),sp=B('spine'),ch=B('chest'),nk=B('neck'),hd=B('head');
  const hip=legs.map(([th],i)=>joint(pel,th,[i?.09:-.09,0,.9])),knee=legs.map(([th,sh],i)=>joint(th,sh,[i?.09:-.09,.02,.5])),ank=legs.map(([,sh,ft],i)=>joint(sh,ft,[i?.09:-.09,0,.09]));
  // the lowest each ankle gets in the walk and the stand (its height on the ground)
  const lo=legs.map(([,,ft],i)=>{let m=9;for(const k of ['walk','stand'])for(let f=C[k][0];f<C[k][0]+C[k][1];f++){dq(A,(f*NB+ft)*8,R1,t1);m=M.min(m,xf(R1,t1,ank[i])[2])}return m});
  const arms=['L','R'].map(k=>{const ua=B('uparm'+k),cv=B('clav'+k),fo=B('fore'+k),hn=B('hand'+k),kid=['uparm','fore','hand','fing','tip','thumb'].map(s=>B(s+k)).filter(b=>b>=0);
   return ua<0||cv<0||hn<0||fo<0?null:{ua,hn,kid,sh:joint(cv,ua,[k==='R'?.18:-.18,0,1.36]),wr:joint(fo,hn,[k==='R'?.21:-.21,0,.83])}});
  const kidsOf=b0=>{const o=[];for(let b=0;b<NB;b++)if(b!==pel&&!legs.some(l=>l.includes(b)))o.push(b);return b0===sp?o.filter(b=>b!==pel):o};
  const upper=kidsOf(sp),spj=sp>=0&&pel>=0?joint(pel,sp,[0,0,1]):[0,0,1],chj=sp>=0&&ch>=0?joint(sp,ch,[0,0,1.17]):[0,0,1.17],nkj=ch>=0&&nk>=0?joint(ch,nk,[0,0,1.38]):[0,0,1.38];
  const chestUp=upper.filter(b=>b!==sp),neckUp=[nk,hd,B('lid'),B('visor')].filter(b=>b>=0);
  // the walk's own hip turn and roll about their means (the cast's one walk turns the pelvis ±6° and rolls it ±2°): the user wants no hip sway
  let ym=0,rm=0;for(let f=C.walk[0];f<C.walk[0]+C.walk[1];f++){dq(A,(f*NB+pel)*8,R1,t1);ym+=M.atan2(R1[3],R1[0]);rm+=M.atan2(R1[6],R1[0])}ym/=C.walk[1];rm/=C.walk[1];
  const pmid=[(hip[0][0]+hip[1][0])/2,(hip[0][1]+hip[1][1])/2,(hip[0][2]+hip[1][2])/2];
  return p.nb={p,I,legs,hip,knee,ank,lo,arms,upper,chestUp,neckUp,spj,chj,nkj,pel,ym,rm,pmid,at:C.nb[0]*W8,legK:legs.map(([th,sh,ft,to])=>[[th,sh,ft,to],[sh,ft,to]])}}
 // ---- a pose: per bone a turn (3x3) and a place
 const PR=Array.from({length:NB},()=>new Float64Array(9)),PT=Array.from({length:NB},()=>[0,0,0]),BL=new Float64Array(W8);
 function blend(E,moves){const A=E.p.moves,C=E.I.clips;BL.fill(0);
  for(const [clip,ph,share] of moves){if(!(share>0))continue;const [a0,k]=C[clip]||C.stand,x=((ph%1)+1)%1*k,i=M.floor(x)%k,f=x-M.floor(x);
   for(const [fr,w] of [[a0+i,share*(1-f)],[a0+(i+1)%k,share*f]]){if(w<=0)continue;const o=fr*W8;for(let j=0;j<W8;j+=8){const s=A[o+j]*BL[j]+A[o+j+1]*BL[j+1]+A[o+j+2]*BL[j+2]+A[o+j+3]*BL[j+3]<0?-w:w;for(let c=0;c<8;c++)BL[j+c]+=A[o+j+c]*s}}}
  for(let b=0;b<NB;b++)dq(BL,b*8,PR[b],PT[b])}
 const at=(b,p)=>xf(PR[b],PT[b],p);
 function spin(bones,pv,ax,an){if(M.abs(an)<1e-5)return;const c=M.cos(an),s=M.sin(an),C=1-c,[x,y,z]=ax,Q=[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C];
  for(const b of bones){const R=PR[b],T=PT[b],m=Float64Array.from(R),d=[T[0]-pv[0],T[1]-pv[1],T[2]-pv[2]];
   for(let r=0;r<3;r++){for(let k=0;k<3;k++)R[r*3+k]=Q[r*3]*m[k]+Q[r*3+1]*m[3+k]+Q[r*3+2]*m[6+k];T[r]=Q[r*3]*d[0]+Q[r*3+1]*d[1]+Q[r*3+2]*d[2]+pv[r]}}}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=M.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:null};
 // the leg to an ankle at T (the model's frame), as people/npcstep.js reachLeg: the knee bends in the leg's own plane (forward, +y, when straight), then the
 // thigh turns about the hip to point at T; the foot and toe keep the clip's turn, carried with the ankle
 function reachLeg(E,i,T){const [th,sh,ft,to]=E.legK[i][0],kt=E.legK[i][0],ks=E.legK[i][1],H=at(th,E.hip[i]),K=at(sh,E.knee[i]),A0=at(ft,E.ank[i]);
  const Rf=Float64Array.from(PR[ft]),Tf=PT[ft].slice(),Rt=Float64Array.from(PR[to]),Tt=PT[to].slice();
  const u=sub(H,K),v=sub(A0,K),l1=M.hypot(...u),l2=M.hypot(...v);if(l1<.05||l2<.05)return;const d=cl(M.hypot(...sub(T,H)),M.abs(l1-l2)+.002,(l1+l2)*.998);
  const th0=M.acos(cl((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(l1*l2),-1,1)),th1=M.acos(cl((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
  const cv=crs(u,v),sv=M.hypot(...cv)/(l1*l2);let cn=nrm(cv)||[1,0,0];if(cn[0]<0)cn=[-cn[0],-cn[1],-cn[2]];const wv=sst(.04,.2,sv),n=nrm([cn[0]*wv+(1-wv),cn[1]*wv,cn[2]*wv])||[1,0,0];
  spin(ks,K,n,(th1-th0)*(cv[0]<0&&sv>.04?-1:1));   // the knee bends forward only; a leg near straight takes the plane of the hip's own axis (no flip from frame to frame)
  const A1=at(ft,E.ank[i]),a=nrm(sub(A1,H)),b=nrm(sub(T,H));if(a&&b){const x=crs(a,b),sn=M.hypot(...x),cs=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(sn>1e-7)spin(kt,H,[x[0]/sn,x[1]/sn,x[2]/sn],M.atan2(sn,cs))}
  const A2=at(ft,E.ank[i]),dA=sub(A2,A0);if(st.dbgIK)st.dbgIK(i,M.hypot(...sub(A2,T)),M.hypot(...sub(T,H))/(l1+l2),th0,th1,sv);PR[ft].set(Rf);PR[to].set(Rt);for(let r=0;r<3;r++){PT[ft][r]=Tf[r]+dA[r];PT[to][r]=Tt[r]+dA[r]}}
 const sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // ---- a person's own (seeded from who they are, the same every time)
 const MEN=/(^|[_\W])(m\d?|eli\w*|alex\w*|charlie\w*|leo|grant|hank|theo|marcus|julian|sebastian|odell|tripp|pembroke|lyle|valet|lucien|darius|nate|benedict|doorman|fitz|brooks|ashby|hollis|d_m\d|f_m\d|w_m\d|x_m\d|man|guy|boy)($|[_\W\d])/i;
 function me(p,n){if(p.__nb)return p.__nb;let h=2166136261;for(const ch of String(n)+(p.name||p.who||p.id||''))h=M.imul(h^ch.charCodeAt(0),16777619);const r=k=>{let x=M.sin((h>>>0)*.0001+k*12.9898)*43758.5453;return x-M.floor(x)};
  const man=p.male!=null?!!p.male:MEN.test(String(n)+' '+(p.name||''));
  return p.__nb={man,arm:man?.85+.3*r(1):.9+.35*r(1),out:man?.035+.045*r(2):.008*r(2),lean:(r(3)-.45)*.05,chest:(r(4)-.5)*.06,chin:(r(5)-.5)*.05,
   fl:[{lk:null,o:[0,0]},{lk:null,o:[0,0]}],t:null,g:0,v:0,acc:0,om:0,a:null,lean2:0,roll:0,frame:new Int16Array(W8),has:0,root:null}}
 // the root (column-major 4x4) and its inverse, for points
 const toW=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
 function inv(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],k=m[10],D=a*(e*k-f*h)-b*(d*k-f*g)+c*(d*h-e*g)||1,
   I=[(e*k-f*h)/D,(c*h-b*k)/D,(b*f-c*e)/D,(f*g-d*k)/D,(a*k-c*g)/D,(c*d-a*f)/D,(d*h-e*g)/D,(b*g-a*h)/D,(a*e-b*d)/D];
  return p=>{const x=p[0]-m[12],y=p[1]-m[13],z=p[2]-m[14];return [I[0]*x+I[1]*y+I[2]*z,I[3]*x+I[4]*y+I[5]*z,I[6]*x+I[7]*y+I[8]*z]}}
 // ---- one person, one frame
 function pose(E,P,o,root,dt,g){const B=E.I.bones,w={};for(const [c,,s] of o.moves)w[c]=(w[c]||0)+(s||0);const tot=Object.values(w).reduce((a,b)=>a+b,0)||1,aw=((w.walk||0)+(w.run||0))/tot;
  blend(E,o.moves);
  // carriage, standing or walking: the chest up or a little rounded, the chin of their own; the men's arms a little out
  const X=st.skip;if(E.spj&&g>0&&!X.carriage){spin(E.chestUp,E.chj,[1,0,0],-P.chest*g);spin(E.neckUp,E.nkj,[1,0,0],(P.chest*.6-P.chin)*g)}
  // no hip sway: while walking the pelvis keeps only 40% of the clip's turn and roll about their means (the chest's counter-turn and the side shift of
  // the weight over the planted foot stay as recorded, so the weight still reads in the steps and the shoulders)
  if(g>0&&aw>.02&&!X.hips&&E.pel>=0){const R=PR[E.pel],c=at(E.pel,E.pmid),dy=M.atan2(R[3],R[0])-E.ym,dr=M.atan2(R[6],R[0])-E.rm,k=NBODY.hips*aw*g;
   spin([E.pel],c,[0,0,1],-dy*k);spin([E.pel],c,[0,1,0],dr*k)}
  // walking: each person's own arm swing and lean, more forward the faster they go; a lean into a start and back at a stop; a little into a bend
  const v=P.v,lean=(P.lean+.02*M.min(1,v/1.6))*aw+P.lean2,roll=P.roll;if(g>0&&!X.walk){spin(E.upper,E.spj,[1,0,0],-lean*g);if(M.abs(roll)>1e-4)spin(E.upper,E.spj,[0,1,0],roll*g)}
  if(g>0&&aw>.02&&!X.walk)for(const [i,a] of E.arms.entries()){if(!a)continue;const S=at(a.ua,a.sh),hp=at(a.hn,a.wr),f=M.atan2(hp[1]-S[1],S[2]-hp[2]);
   spin(a.kid,S,[1,0,0],(P.arm-1)*f*aw*g);spin(a.kid,S,[0,1,0],(i?-1:1)*P.out*aw*g)}
  // the feet
  const lock=o.lock!==false&&!(w.sit>.02)&&!X.feet,toM=inv(root),yaw=M.atan2(root[1],root[0]);   // yaw: the model's +x in the world, about z
  for(const i of [0,1]){const f=P.fl[i],ft=E.legs[i][2],A=at(ft,E.ank[i]),other=P.fl[1-i];let lift=0;
   if(dt>0){const Aw=toW(root,A),sp=f.pw?M.hypot(Aw[0]-f.pw[0],Aw[1]-f.pw[1])/dt:9,dz=f.pz!=null?(A[2]-f.pz)/dt:0;f.pw=Aw;f.pz=A[2];f.sp=sp;
    if(f.step){   // a step of its own: the shoe lifts (5 cm at the top) and is put down where the clip has it, over .3 s
     f.step.u=M.min(1,f.step.u+dt/LK.stepT);const u=f.step.u,e=u*u*(3-2*u);f.o=[f.step.o[0]*(1-e),f.step.o[1]*(1-e)];f.yo=f.step.y*(1-e);
     if(u>=1){f.step=null;f.o=[0,0];f.yo=0;f.lk=lock&&A[2]-E.lo[i]<LK.up?toW(root,A):null;f.ya=yaw}}
    else{
    // down: the ankle within 3 cm of its lowest; it locks only once the clip has it (nearly) still on the ground, not at the end of the swing, and lets
    // go as the clip lifts it (the heel coming up), so the toes are not held back as the foot rolls over them. A shoe the clip slides along the ground
    // (a stand blending into a walk, a turn on the spot) stays locked
    const down=lock&&A[2]-E.lo[i]<LK.up&&!(f.lk&&sp>LK.go&&dz>.04);if(!down)f.lk=null;else if(!f.lk&&sp<LK.still){f.lk=toW(root,[A[0]+f.o[0],A[1]+f.o[1],A[2]]);f.ya=yaw-(f.yo||0)}
    if(f.lk){const m=toM(f.lk);let q=[m[0]-A[0],m[1]-A[1]];const l=M.hypot(q[0],q[1]);if(l>LK.drop)f.lk=null;else{
      // the shoe creeps toward where the clip has it at 2 cm/s at most (unseen), so it is near it again by the time the heel comes up and lets go
      const c=l>1e-6?M.max(0,1-M.min(LK.creep*dt,l*2*dt)/l):1;q=[q[0]*c,q[1]*c];const l2=l*c;if(l2>LK.far)q=[q[0]*LK.far/l2,q[1]*LK.far/l2];f.lk=toW(root,[A[0]+q[0],A[1]+q[1],A[2]]);f.o=q}}
    // and its turn on the ground: a planted shoe does not swivel with the body
    if(f.lk){let d=yaw-f.ya;d=M.atan2(M.sin(d),M.cos(d));f.yo=cl(d,-.7,.7)}
    // too far from where the clip has it (9 cm, or turned 0.45 rad) while the other shoe is down: it takes a step there, not a slide
    if(f.lk&&(M.hypot(f.o[0],f.o[1])>LK.stepAt||M.abs(f.yo||0)>LK.stepY)&&!other.step&&(other.lk||P.g<1)){f.step={u:0,o:f.o.slice(),y:f.yo||0};f.lk=null}
    if(!f.lk&&!f.step){const k=1-ez(LK.fade,dt);f.o=[f.o[0]*k,f.o[1]*k];f.yo=(f.yo||0)*(1-ez(LK.fade*.6,dt))}}}
   if(f.step)lift=LK.lift*M.sin(PI*f.step.u);
   const ol=M.hypot(f.o[0],f.o[1]),k=g*(f.step?1:sst(.002,.012,ol));if((ol+lift)*k>1e-4)reachLeg(E,i,[A[0]+f.o[0]*k,A[1]+f.o[1]*k,A[2]+lift*k]);   // under a centimetre: let the clip be (no fidget of a straight leg)
   if(M.abs(f.yo||0)*k>1e-4){const [,,ft,to]=E.legs[i];spin([ft,to],at(ft,E.ank[i]),[0,0,1],-f.yo*k)}if(st.dbg)st.dbg(i,f,A,at(ft,E.ank[i]),toW,root,E)}}
 // a pose into int16 dual quaternions (1/8192), as the moves are stored
 function write(out){for(let b=0;b<NB;b++){const R=PR[b],T=PT[b],tr=R[0]+R[4]+R[8];let x,y,z,w;
   if(tr>0){const s=M.sqrt(tr+1)*2;w=.25*s;x=(R[7]-R[5])/s;y=(R[2]-R[6])/s;z=(R[3]-R[1])/s}else if(R[0]>R[4]&&R[0]>R[8]){const s=M.sqrt(1+R[0]-R[4]-R[8])*2;w=(R[7]-R[5])/s;x=.25*s;y=(R[1]+R[3])/s;z=(R[2]+R[6])/s}
   else if(R[4]>R[8]){const s=M.sqrt(1+R[4]-R[0]-R[8])*2;w=(R[2]-R[6])/s;x=(R[1]+R[3])/s;y=.25*s;z=(R[5]+R[7])/s}else{const s=M.sqrt(1+R[8]-R[0]-R[4])*2;w=(R[3]-R[1])/s;x=(R[2]+R[6])/s;y=(R[5]+R[7])/s;z=.25*s}
   const l=M.hypot(x,y,z,w);x/=l;y/=l;z/=l;w/=l;const [X,Y,Z]=T,v=[x,y,z,w,.5*(X*w+Y*z-Z*y),.5*(Y*w+Z*x-X*z),.5*(Z*w+X*y-Y*x),-.5*(X*x+Y*y+Z*z)],j=b*8;
   for(let i=0;i<8;i++)out[j+i]=M.max(-32767,M.min(32767,M.round(v[i]*8192)))}}
 const stand0=RIDER.stand;
 RIDER.stand=function(n,root,air,o){if(!st.on)return stand0.apply(this,arguments);
  try{return nbStand.apply(this,arguments)}catch(e){if(!st.err){st.err=e;console.warn('npcbody',e)}st.on=false;return stand0.apply(this,arguments)}};   // anything amiss: off, the page's clips as they are
 function nbStand(n,root,air,o){
  const p=st.cur;if(!st.on||!p||!o||!o.moves||p.model!==n||/eli/i.test(n)||(typeof W==='object'&&W&&p===W.eli))return stand0.apply(this,arguments);
  const E=prep(n);if(!E)return stand0.apply(this,arguments);const P=me(p,n);
  const t=st.now||performance.now()/1000,fr=st.frame;let dt=P.t==null||t<P.t-1e-3||t-P.t>1?-1:P.fr===fr?0:M.max(t-P.t,1e-3);P.fr=fr;   // drawn again in the same frame (the shadow pass): the same pose
  const loco=o.moves.every(([c,,s])=>LOCO[c]||!(s>.02))&&!p.ride&&!p.sitting&&!p.seat&&!p.nbOff&&!p.hide&&!((p.lift||0)>.02),near=(o.d||0)<NBODY.far;
  if(dt!==0){                                                                                      // a new frame (not the shadow pass's second draw)
   if(dt<0){P.g=loco&&near?1:0;P.fl.forEach(f=>{f.lk=null;f.o=[0,0]});dt=0}
   const h=M.min(dt,.1);P.t=t;P.g=cl(P.g+((loco&&near?1:0)-P.g>0?h/.25:-h/.25),0,1);
   if(P.g<=0&&!(loco&&near)){P.has=0;return stand0.apply(this,arguments)}
   // how they are going: speed (from where they are drawn), its change, the turn
   const x=root[12],y=root[13],hd=M.atan2(root[4],root[5]);if(P.root&&h>0){const sp=M.hypot(x-P.root[0],y-P.root[1])/h,dv=cl(sp,0,6)-P.v;P.v+=dv*ez(10,h);P.acc+=((h>0?dv/M.max(h,1/240)*ez(10,h):0)-P.acc)*ez(6,h);
    let da=hd-P.root[2];da=M.atan2(M.sin(da),M.cos(da));P.om+=(da/h-P.om)*ez(8,h)}P.root=[x,y,hd];
   const L=cl(P.acc*.022,-.05,.06),R_=cl(P.om*P.v*.035,-.05,.05);P.lean2+=(L*(P.man?.8:1)-P.lean2)*ez(5,h);P.roll+=(R_-P.roll)*ez(4,h);
   pose(E,P,o,root,h,sst(0,1,P.g));write(P.frame);P.has=1;st.cnt++}
  else if(!P.has)return stand0.apply(this,arguments);
  // into the spare frame, then rider.js draws it as a clip of one frame ('nb')
  E.p.moves.set(P.frame,E.at);return stand0.call(this,n,root,air,{...o,moves:[['nb',0,1]]})}
 // set(false): the page's clips as they are (for a before/after film)
 return {on:true,st,set(v){st.on=NBODY.on=!!v},prep,me}}

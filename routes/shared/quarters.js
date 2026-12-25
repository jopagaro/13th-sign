// ---------- THE TWO WAYS DOWN FROM HARBOUR HEIGHTS (shared: Keep Up, Leo, Libra): the streets and what stands along them ----------
// The lines are ways-line.js (WAYS). Built here, wherever Keep Up's city goes up (buildCity is wrapped below):
//   Lantern Street   the Heights' steep north face: cable-car rails in the asphalt, pavements in steps, painted row houses (../shared/heights.js vic)
//                    stepping down both sides on stone footings, lanterns
//   Little Italy     Corso Avenue and Broadway: four- and five-storey stucco in ochre, rose, cream and sage over cafes and trattorias, festoons
//                    of warm bulbs strung across the street, cafe tables under umbrellas, warm-white lamps; the Piazza with the church of
//                    San Lorenzo (twin bell towers, a lit rose window) on the left of the Corso
//   the waterfront   Vallejo and Front Streets: brick lofts and warehouses with water tanks and fire escapes; Pier Street down to the water;
//                    the Embarcadero along it (freight rails, sodium-orange lamps, the pier sheds' arched fronts on the water side) to the
//                    Market Hall and its clock tower at the foot of Market Street, then Market Street up to Keep Up's side street at 7890
// Keep Up's city makes room: the stretches are taken (ctyTake) before its towers go up, its haze across the ends of the side streets these
// streets carry on from is left out, and whatever small thing of Keep Up's stands in their carriageways is cut.
const QTR=(()=>{
 const Q={built:false,auto:true};
 const KAT=()=>typeof kAt==='function'?kAt:typeof atK==='function'?atK:at;
 const L=()=>WAYS.lines||WAYS.make(KAT());
 const KS=(s,x=0)=>KAT()(s,x);
 const WAT=(w,m,x=0,z=0)=>WAYS.at(w,m,x,z),WHD=(w,m)=>WAYS.heading(w,m);
 // Keep Up's side streets these ways run along: [metre, side, length]
 const SIDES=[[6880,-1,130],[6880,1,120],[7890,1,130],[8745,-1,130]];
 // ---- Keep Up's road and side streets, for "is this point on Keep Up's carriageway"
 let KG=null;
 function kgrid(){if(KG)return KG;KG=new Map();for(let s=6560;s<9300;s+=2){const p=KS(s),k=Math.floor(p[0]/20)*65536+Math.floor(p[1]/20);KG.has(k)||KG.set(k,[]);KG.get(k).push(p)}return KG}
 function klDist(x,y){const g=kgrid();let b=1e18;const i0=Math.floor(x/20),j0=Math.floor(y/20);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=g.get(i*65536+j);if(l)for(const p of l)b=min(b,(p[0]-x)**2+(p[1]-y)**2)}return sqrt(b)}
 let SAX=null;const sideAx=()=>SAX||(SAX=SIDES.map(([c,e,len])=>{const o=KS(c),r=sub(KS(c,1),o);return {o,r:[r[0]*e,r[1]*e],t:[-r[1],r[0]],len}}));
 function onSide(x,y,pad=0){for(const a of sideAx()){const d=[x-a.o[0],y-a.o[1]],u=d[0]*a.r[0]+d[1]*a.r[1],v=d[0]*a.t[0]+d[1]*a.t[1];if(u>8&&u<a.len+pad&&abs(v)<8+pad)return true}return false}
 const onKU=(x,y,pad=0)=>klDist(x,y)<8.6+pad||onSide(x,y,pad);
 // ---- each way, metre by metre: whether it is ours (not Keep Up's), its half width, its district
 let INFO=null;
 function info(){if(INFO)return INFO;const W=L();INFO={};
  for(const w of ['hill','harbor']){const T=W[w].T,n=T.length,own=new Uint8Array(n),hw=new Float32Array(n).fill(6),dist=new Array(n).fill('');
   for(const [ww,a,b,,h,d] of W.streets)if(ww===w)for(let i=max(0,a);i<min(n,b);i++){hw[i]=h;dist[i]=d}
   // the shared stretch belongs to the hill's
   for(const [ww,a,b,,h,d] of W.streets)if(ww==='hill'&&w==='harbor')for(let i=max(0,a);i<min(n,b,W.M.fork+1);i++){hw[i]=h;dist[i]=d}
   for(let i=W.M.bel+6;i<n;i++)own[i]=onKU(T[i][0],T[i][1],-.5)?0:1;
   INFO[w]={own,hw,dist}}
  return INFO}
 // ---- footprints: what we reserve before Keep Up's towers, our carriageways, our lots
 const rect=(w,a,b,x0,x1)=>[WAT(w,a,x0),WAT(w,b,x0),WAT(w,b,x1),WAT(w,a,x1)].map(p=>[p[0],p[1]]);
 function reserve(){const W=L(),I=info();Q.res=[];
  for(const w of ['hill','harbor']){const T=W[w].T,o=I[w];for(let m=w==='hill'?W.M.bel:W.M.fork;m<T.length-8;m+=14){if(!o.own[m])continue;const X=o.hw[m]+3.6+24;
   ctyTake(rect(w,m,min(T.length-1,m+14),-X,X));Q.res.push(ctyFOOT[ctyFOOT.length-1])}}
  const pz=PIAZZA();for(const P of [pz.P,pz.C]){ctyTake(P);Q.res.push(ctyFOOT[ctyFOOT.length-1])}}
 // ---- the Piazza: the square the hill's way goes round on three sides (ways-line.js PZ); San Lorenzo across its west side, facing it
 let PZ=null;
 function PIAZZA(){if(PZ)return PZ;const W=L(),A=W.A,Z=A.PZ,c=[(Z.x0+A.LX+10)/2+4.8,(Z.y0+Z.y1)/2];
  // Fp: the square's middle, u east, v north. Fc: the foot of the church's steps on the west pavement, u north, v west into the church
  const Fp=K.frameAt([c[0],c[1],cityZ],0),Fc=K.frameAt([Z.x0-9.6,c[1],cityZ],-PI/2),hu=(A.LX+10-(Z.x0+9.6))/2;
  PZ={Fp,Fc,hu,hv:(Z.y1-Z.y0)/2-9.6,P:[Fp(-hu,-45.4),Fp(hu,-45.4),Fp(hu,45.4),Fp(-hu,45.4)].map(p=>[p[0],p[1]]),C:[Fc(-18,0),Fc(18,0),Fc(18,52),Fc(-18,52)].map(p=>[p[0],p[1]])};return PZ}
 // ---- a lot of Keep Up's kind along a way: front `X` metres off the line, `D` deep, between metres a and b on side e
 function lotP(w,a,b,e,X,D){return e<0?[WAT(w,a,-X),WAT(w,b,-X),WAT(w,b,-X-D),WAT(w,a,-X-D)].map(p=>[p[0],p[1]]):[WAT(w,b,X),WAT(w,a,X),WAT(w,a,X+D),WAT(w,b,X+D)].map(p=>[p[0],p[1]])}
 const LOD=()=>({mass:{far:2600,bay:1},mid:{far:640},sign:{far:440},near:{far:250}});
 function flush(){const R=LOD();for(const k in ctyQ){const l=ctyQ[k];ctyQ[k]=[];if(l.length)K.group(R[k],()=>l.forEach(f=>f()))}}
 // ---- the districts' houses (Keep Up's templates, city.js ctyT; colours of the city's night palette)
 const OCHRE=[.46,.34,.19],SIENNA=[.4,.2,.13],SAGE=[.33,.37,.29],BLUSH=[.48,.33,.28],STUC=[.56,.52,.43];
 // (made on first use: on Libra's page this file comes before Keep Up's city.js)
 let TPL_=null;const TPLS=()=>{if(TPL_)return TPL_;
 const T_ITALY=[
  {st:60,c:OCHRE,tr:ctyCREAM,fl:4,w:13,crown:'plain',ex:['cornice','bays']},{st:61,c:SIENNA,tr:ctyCREAM,fl:5,w:15,crown:'mansard',ex:['cornice','belts'],neon:'t3'},
  {st:60,c:STUC,tr:[.62,.58,.5],fl:3,w:12,crown:'plain',ex:['cornice','bays']},{st:60,c:SAGE,tr:ctyCREAM,fl:4,w:14,crown:'plain',ex:['cornice','belts','bays'],blade:3},
  {st:61,c:BLUSH,tr:ctyCREAM,fl:5,w:17,crown:'tank',ex:['cornice','escape']},{st:64,c:ctyTERRA,tr:ctyCREAM,fl:6,w:19,crown:'dome',ex:['cornice','piers']},
  {st:60,c:ctyROSE,tr:ctyCREAM,fl:4,w:13,crown:'plain',ex:['cornice','belts'],neon:'t6'},{st:60,c:ctyBUFF,tr:ctyLIME,fl:5,w:16,crown:'mansard',ex:['bays','cornice'],blade:5}];
 const T_FRONT=[
  {st:61,c:ctyRED,tr:ctyLIME,fl:5,w:24,crown:'tank',ex:['escape','cornice','piers']},{st:61,c:ctyOX,tr:ctyBUFF,fl:6,w:22,crown:'tank',ex:['cornice','piers'],neon:'t2'},
  {st:63,c:ctyCONC,fl:4,w:28,base:'garage',crown:'plain',ex:[]},{st:61,c:[.36,.16,.1],tr:ctyCREAM,fl:7,w:26,crown:'tank',ex:['escape','belts','cornice']},
  {st:60,c:ctyBUFF,tr:ctyOX,fl:5,w:20,crown:'plain',ex:['cornice','piers'],blade:8},{st:61,c:ctyRED,tr:ctyCREAM,fl:4,w:22,crown:'tank',ex:['escape','cornice']}];
 const T_WHARF=[
  {st:61,c:[.33,.15,.1],tr:ctyBUFF,fl:4,w:30,crown:'tank',ex:['cornice','piers']},{st:63,c:[.32,.31,.29],fl:3,w:34,base:'garage',crown:'plain',ex:['piers']},
  {st:61,c:ctyOX,tr:ctyLIME,fl:5,w:26,crown:'tank',ex:['escape','cornice'],neon:'t9'},{st:60,c:ctyBUFF,tr:ctyRED,fl:4,w:28,crown:'plain',ex:['belts','cornice']}];
 return TPL_={italy:T_ITALY,front:T_FRONT,wharf:T_WHARF}};
 // ---- what's over the line, for cutting Keep Up's small things out of our carriageways
 let CG=null;
 function cgrid(){if(CG)return CG;CG=new Map();const W=L(),I=info();for(const w of ['hill','harbor']){const T=W[w].T;for(let i=0;i<T.length;i++){if(!I[w].own[i])continue;const p=T[i],k=Math.floor(p[0]/16)*65536+Math.floor(p[1]/16);CG.has(k)||CG.set(k,[]);CG.get(k).push([p[0],p[1],I[w].hw[i]+1.2])}}return CG}
 function inRoad(p){const g=cgrid(),i0=Math.floor(p[0]/16),j0=Math.floor(p[1]/16);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=g.get(i*65536+j);if(l)for(const q of l)if((q[0]-p[0])**2+(q[1]-p[1])**2<q[2]*q[2])return true}return false}
 function cut(fn){return function(...a){
  const o={q:K.q,q4:K.q4,tri:K.tri,post:K.post,box:K.box},all=(...P)=>P.every(inRoad);
  K.q=(A,B,C,D,...r)=>{if(!all(A,B,C,D))o.q(A,B,C,D,...r)};K.q4=(A,B,C,D,...r)=>{if(!all(A,B,C,D))o.q4(A,B,C,D,...r)};K.tri=(A,B,C,...r)=>{if(!all(A,B,C))o.tri(A,B,C,...r)};
  K.post=(P,Q_,...r)=>{if(!all(P,Q_))o.post(P,Q_,...r)};K.box=(F,u0,v0,z0,u1,v1,z1,...r)=>{if(!all(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0)))o.box(F,u0,v0,z0,u1,v1,z1,...r)};
  try{return fn.apply(this,a)}finally{Object.assign(K,o)}}}
 // Keep Up's side streets that ours carry on from: no haze hung across them, no cars waiting at their far ends
 function sideWrap(fn){return function(c,e,...r){if(!SIDES.some(([s,ee])=>s===c&&ee===e))return fn.call(this,c,e,...r);
  const o={q:K.q,glow:K.glow};K.q=(A,B,C,D,col,k,...x)=>{if(k!==133)o.q(A,B,C,D,col,k,...x)};K.glow=(p,...x)=>{if(p[2]>cityZ+1.2)o.glow(p,...x)};
  try{return fn.call(this,c,e,...r)}finally{Object.assign(K,o)}}}
 // ===== building =====
 const PAVE=[.25,.245,.24],KERB=[.42,.41,.39],SETT=[.3,.27,.24],IRON=[.035,.038,.045],STONE=[.5,.47,.42],WARM=[1,.78,.5],SOD=[1,.55,.22];
 // the carriageway: four strips across, asphalt of Keep Up's side streets (69: a yellow middle line, wet, the lamps' and the head lamps' light)
 function carriageways(){const W=L(),I=info(),{q4,put,group}=K;
  group({far:1100,flat:0},()=>{for(const w of ['hill','harbor']){const T=W[w].T,o=I[w],m0=w==='hill'?W.M.bel+6:W.M.fork-2;let k=0;
   for(let m=m0;m<T.length-1;m+=2){const n=min(T.length-1,m+2);if(!o.own[m]&&!o.own[n])continue;if(w==='hill'&&m>W.M.hill.side+200)break;const h0=o.hw[m],h1=o.hw[n];
    for(const [f,g] of [[-1,-.5],[-.5,0],[0,.5],[.5,1]])q4(WAT(w,m,f*h0,.01),WAT(w,m,g*h0,.01),WAT(w,n,g*h1,.01),WAT(w,n,f*h1,.01),[f*h0,m],[g*h0,m],[g*h1,n],[f*h1,n],ctyASPH,69);
    if(++k%40===0)put()}}});
  // Lantern Street: the cable car's rails and slot
  group({far:500},()=>{const a=W.M.top-10,b=W.M.foot+40;for(let m=a;m<b;m+=3){const n=m+3;for(const x of [-2.32,-.88,.88,2.32])K.q(WAT('hill',m,x-.04,.025),WAT('hill',n,x-.04,.025),WAT('hill',n,x+.04,.025),WAT('hill',m,x+.04,.025),[.42,.44,.47],71);
   for(const x of [-1.6,1.6])K.q(WAT('hill',m,x-.03,.02),WAT('hill',n,x-.03,.02),WAT('hill',n,x+.03,.02),WAT('hill',m,x+.03,.02),[.02,.02,.022],71)}});
  // the Embarcadero: freight rails in the asphalt
  group({far:420},()=>{const M=W.M.harbor;for(let m=M.emb+20;m<M.market-20;m+=4){const n=m+4;for(const x of [2.1,3.54])K.q(WAT('harbor',m,x-.04,.025),WAT('harbor',n,x-.04,.025),WAT('harbor',n,x+.04,.025),WAT('harbor',m,x+.04,.025),[.4,.41,.43],71)}})}
 // pavements and kerbs, both sides, where no other carriageway crosses; Lantern Street's in steps
 function pavements(){const W=L(),I=info(),{q,put,group}=K;
  const other=(w,p,pad)=>{const o=w==='hill'?'harbor':'hill',T=W[o].T,OI=I[o];for(let i=W.M.fork;i<T.length;i+=2){const d=hypot(T[i][0]-p[0],T[i][1]-p[1]);if(d<OI.hw[i]+pad)return true}return false};
  const nearFork=(w,m)=>abs(m-W.M.fork)<140;
  group({far:700},()=>{for(const w of ['hill','harbor']){const T=W[w].T,o=I[w],m0=w==='hill'?W.M.top:W.M.fork-2;let k=0;
   for(let m=m0;m<T.length-1;m+=2.5){const n=min(T.length-1,m+2.5),i=floor(m);if(!o.own[i])continue;if(w==='hill'&&m>W.M.hill.side+200)break;const hw=o.hw[i],lan=o.dist[i]==='lantern',W2=lan?3.4:3.6;
    for(const e of [-1,1]){const A_=WAT(w,m,e*hw),B_=WAT(w,n,e*hw),A2=WAT(w,m,e*(hw+W2)),B2=WAT(w,n,e*(hw+W2));
     if(onKU(A2[0],A2[1],1)||onKU(B2[0],B2[1],1))continue;if(nearFork(w,m)&&(other(w,A2,.6)||other(w,B2,.6)||other(w,A_,.4)))continue;
     // the tread: level, at the upper end's height (steps on Lantern Street), else following the road
     const zt=lan?max(A_[2],B_[2])+.15:null,za=lan?zt:A_[2]+.15,zb=lan?zt:B_[2]+.15,c=lan?mul(STONE,.62):PAVE;
     const P=(p,z)=>[p[0],p[1],z];
     if(e<0)q(P(A2,za),P(B2,zb),P(B_,zb),P(A_,za),c,68,[m,0,n,W2]);else q(P(A_,za),P(B_,zb),P(B2,zb),P(A2,za),c,68,[m,0,n,W2]);
     // the kerb's face
     if(e<0)q(P(A_,za),P(B_,zb),P(B_,B_[2]-.03),P(A_,A_[2]-.03),KERB,70);else q(P(B_,zb),P(A_,za),P(A_,A_[2]-.03),P(B_,B_[2]-.03),KERB,70);
     // a step's riser, down to the next tread
     if(lan){const zn=min(A_[2],B_[2])+.15,lo=WAT(w,n+2.5,e*hw)[2]+.15;const R0=P(B_,zt),R1=P(B2,zt);if(zn>lo)q(e<0?R1:R0,e<0?R0:R1,e<0?P(B_,lo):P(B2,lo),e<0?P(B2,lo):P(B_,lo),mul(STONE,.5),70)}}
    if(++k%60===0)put()}}})}
 // Lantern Street's row houses: the Heights' own (heights.js vic), stepping down with the street on stone footings
 function lanternStreet(){const W=L(),{group,box}=K,PAL=HTS.PAL,TRIM=HTS.TRIM,ACC=HTS.ACC,houses=[];
  for(const e of [-1,1]){let m=W.M.top+8;const b=W.M.foot+(e<0?-2:-26),side=[];
   while(m<b-7){const Wd=7.2+floor(hsh(m*.37+e*5,3)*4)*.4,mc=m+Wd/2,h=WHD('hill',mc)+e*PI/2,P=WAT('hill',mc,e*8.0),zt=max(WAT('hill',m,e*8)[2],WAT('hill',m+Wd,e*8)[2]);P[2]=zt+.15;
    const st=[3,3,1,2,0,3][floor(hsh(mc+1.3,e+2)*6)],k=floor(hsh(mc,e)*PAL.length);
    side.push({F:K.frameAt(P,h),W:Wd-.06,o:{style:st,col:mul(PAL[k],.92+.16*hsh(mc,7)),trim:TRIM[floor(hsh(mc,8)*TRIM.length)],acc:ACC[floor(hsh(mc,9)*ACC.length)],door:mul(ACC[floor(hsh(mc,10)*ACC.length)],.8),
     bay:hsh(mc,11)<.5?-1:1,raise:.6+hsh(mc,12)*.7,garage:hsh(mc,13)<.55,floors:hsh(mc,14)<.35?3:2,turret:st===2&&hsh(mc,15)<.35,seed:floor(mc*13+e*7),d:13}});m+=Wd}
   // the row's open ends show windows: vic's +x runs back up the street on the right (e>0) and on down it on the left, so the top house's open side is e, the foot's -e
   if(side.length){(side[0].o.ends=[]).push(e);(side[side.length-1].o.ends=side[side.length-1].o.ends||[]).push(-e)}
   houses.push(...side)}
  for(let i=0;i<houses.length;i+=4){const H=houses.slice(i,i+4);
   group({far:2400,bay:1},()=>{for(const h of H){HTS.vic(h.F,h.W,h.o,'mid');box(h.F,-h.W/2,-.05,-7,h.W/2,13.2,.02,mul(STONE,.55),18,[0,0,h.W,7])}});
   group({far:300},()=>{for(const h of H)HTS.vic(h.F,h.W,h.o,'near')})}
  // lanterns, both sides, staggered
  group({far:900},()=>{for(let m=W.M.top+6,i=0;m<W.M.foot+20;m+=18,i++){const e=i%2?1:-1,p=WAT('hill',m,e*(4.6+.45));p[2]=max(WAT('hill',m-1.25,e*4.6)[2],WAT('hill',m+1.25,e*4.6)[2])+.15;lantern_(p,3.9)}});
  Q.lanternHouses=houses.length}
 const lantern_=(p,h=3.9)=>lantern(K.frameAt(p,0),0,0,h,.62,13);
 // lots of Keep Up's kind along a district's stretch
 function lots(){const W=L(),I=info();Q.lots=0;let n=0;
  for(const [w,a,b,name,hw,d] of W.streets){const L_=TPLS()[d];if(!L_)continue;const o=I[w],X=hw+3.6+.4,D=d==='italy'?17:23;
   for(const e of [-1,1]){if(name==='The Embarcadero'&&e>0)continue;let m=a+6,k=floor(hsh(a,e)*L_.length);
    const run=[];
    while(m<b-10){const T=L_[k%L_.length];k++;let wd=T.w*(.85+.3*hsh(m,e*3));const m1=min(b-4,m+wd);
     if(abs(WHD(w,m1)-WHD(w,m))>.2||!o.own[floor(m)]||!o.own[floor(m1)]){m+=6;continue}
     const P=lotP(w,m,m1,e,X,D);if(!ctyFree(ctyInset(P,-.2))){m+=5;continue}
     run.push([P,T,m,m1]);m=m1+.2}
    // a lot with no neighbour on a side is a corner: shopfronts round that side too (lotP's edge 3 is the a end on the left, 1 on the right), and
    // the yard beside it paved, out to the pavement, so its side doesn't stand on nothing
    run.forEach(([P,T,m0,m1],i)=>{const ed=[0],open0=!i||m0-run[i-1][3]>1.5,open1=i===run.length-1||run[i+1][2]-m1>1.5;
     if(open0)ed.push(e<0?3:1);if(open1)ed.push(e<0?1:3);
     ctyLot(P,T,{edges:ed,dir:1,lite:Q.libra?(hsh(m0,e)<.5?0:1):1,noblade:!Q.libra});Q.lots++;
     for(const [g0,g1] of [open0&&[max(a,m0-5),m0],open1&&[m1,min(b,m1+5)]].filter(Boolean))if(g1-g0>.5)yard(w,g0,g1,e,hw+3.6,X+D);
     if(++n%2===0)flush()})}}
  flush()}
 // the paved yard beside a corner lot: setts from the pavement's back to the lot's back, a kerb along its back, laid on the way's own height
 function yard(w,a,b,e,x0,x1){const {q}=K,n=max(1,Math.ceil((b-a)/2.5));
  K.group({far:420},()=>{for(let i=0;i<n;i++){const m=a+(b-a)*i/n,m2=a+(b-a)*(i+1)/n,z=max(WAT(w,m,0)[2],WAT(w,m2,0)[2])+.14,P=(mm,x)=>{const p=WAT(w,mm,e*x);return [p[0],p[1],z]};
    if([P(m,x0),P(m2,x0),P(m,x1),P(m2,x1)].some(p=>inRoad(p)||onKU(p[0],p[1],1)))continue;   // never on a carriageway
    if(e<0)q(P(m,x1),P(m2,x1),P(m2,x0),P(m,x0),mul(SETT,.9+.1*hsh(m,e)),68,[m,x0,m2,x1]);else q(P(m,x0),P(m2,x0),P(m2,x1),P(m,x1),mul(SETT,.9+.1*hsh(m,e)),68,[m,x0,m2,x1])}})}
 // Little Italy: festoons of bulbs across the street, warm lamps, cafe tables under umbrellas
 function italy(){const W=L(),{group,post,lamp,glow,box,tri,q,put}=K,M=W.M.hill;
  const range=[[M.corso,M.side-10]];let k=0;
  group({far:520},()=>{for(const [a,b] of range)for(let m=a+12;m<b;m+=24){const hw=info().hill.hw[floor(m)],A_=WAT('hill',m,-(hw+3.6+.3),7.2),B_=WAT('hill',m,hw+3.6+.3,7.2),n=14;
    if(m>M.pz0-24&&m<M.pz1+24)continue;let pv=A_;for(let i=1;i<=n;i++){const t=i/n,p=[mix(A_[0],B_[0],t),mix(A_[1],B_[1],t),mix(A_[2],B_[2],t)-1.6*4*t*(1-t)];post(pv,p,.018,IRON,3);pv=p;
     if(i<n)glow(p,[1,.7+.1*hsh(m,i),.38],.34,260)}
    if(++k%10===0)put()}});
  // lamps: warm white on fluted iron posts, both sides, staggered
  group({far:700},()=>{for(const [a,b] of range)for(let m=a+4,i=0;m<b;m+=21,i++){const e=i%2?1:-1,hw=info().hill.hw[floor(m)],F=K.frameAt(WAT('hill',m,e*(hw+.55),.15),WHD('hill',m));
    post(F(0,0,0),F(0,0,4.4),.09,IRON,8,.06,71);post(F(0,0,0),F(0,0,.5),.16,IRON,8,.12,71);post(F(0,0,4.4),F(0,0,4.9),.22,[1.3,1.1,.8],8,.16,7);glow(F(0,0,4.65),WARM,.75,700);lamp(F(0,0,4.6),WARM,1.05,15);if(i%12===11)put()}});
  // cafe tables under umbrellas outside some of the fronts
  group({far:230},()=>{for(const [a,b] of range)for(let m=a+30;m<b;m+=37){for(const e of [-1,1]){if(hsh(m,e*9)<.45||m>M.pz0-30&&m<M.pz1+30)continue;const hw=info().hill.hw[floor(m)],c=[[.5,.07,.06],[.06,.26,.12],[.55,.52,.46]][floor(hsh(m,e)*3)];
    for(const du of [-2.4,0,2.4]){const F=K.frameAt(WAT('hill',m+du,e*(hw+2.3),.15),WHD('hill',m));post(F(0,0,0),F(0,0,.74),.04,IRON,4);box(F,-.38,-.38,.72,.38,.38,.78,[.55,.53,.5],70);
     post(F(0,0,.78),F(0,0,2.25),.025,[.6,.58,.55],4);const R=1.15,N=8,top=F(0,0,2.45);for(let j=0;j<N;j++){const a0=j/N*TAU,a1=(j+1)/N*TAU;tri(top,F(cos(a1)*R,sin(a1)*R,1.95),F(cos(a0)*R,sin(a0)*R,1.95),[0,0],[1,0],[0,1],j%2?c:mul(c,.8),72)}}}}});
  piazza()}
 // the Piazza and San Lorenzo
 function piazza(){const {Fp,Fc,hu,hv}=PIAZZA(),{q,box,post,lamp,glow,tri,group,put}=K,P=(u,v,zz)=>{const p=Fp(u,v,zz);return [p[0],p[1],p[2]+.15]};
  const ST=[.58,.54,.47],DK=[.08,.075,.07];
  group({far:900,bay:1},()=>{
   // the paving: setts in a fan, a granite border
   for(let u=-hu;u<hu-.01;u+=hu/5)for(let v=-hv;v<hv-.01;v+=hv/8){const u2=u+hu/5,v2=v+hv/8;q(P(u,v,0),P(u2,v,0),P(u2,v2,0),P(u,v2,0),mul(SETT,.95+.1*hsh(u,v)),68,[u,v,u2,v2])}
   // the fountain: a basin, a column, a bowl
   const c=[0,0];post(P(c[0],c[1],-.1),P(c[0],c[1],.7),4.2,ST,22,4.2,70);post(P(c[0],c[1],.66),P(c[0],c[1],.72),3.7,[.04,.06,.08],22,3.7,25);post(P(c[0],c[1],.7),P(c[0],c[1],2.8),.5,ST,10,.4,70);post(P(c[0],c[1],2.8),P(c[0],c[1],3.1),1.7,ST,14,1.7,70);
   glow(P(c[0],c[1],3.4),[1,.85,.6],1.1,900);lamp(P(c[0],c[1],2),[1,.8,.55],1.2,14);
   // plane trees round the sides, benches, lamps
   put();for(const u of [-hu+4,hu-4])for(let v=-hv+5;v<hv-3;v+=13){ctyTree(P(u,v,0),8.5,3.1,{grate:true});if(v<hv-12)box(K.frameAt(P(u*.85,v+6,0),0),-1,-.25,0,1,.25,.45,ST,70)}
   for(const [u,v] of [[-hu+1,-hv+1],[hu-1,-hv+1],[-hu+1,hv-1],[hu-1,hv-1]]){const p=P(u,v,0);post(p,add(p,[0,0,4.2]),.1,IRON,8,.07,71);for(const d of [-.5,.5]){const l=add(p,[d,0,4.3]);post(l,add(l,[0,0,.5]),.18,[1.3,1.1,.8],6,.14,7);glow(add(l,[0,0,.25]),WARM,.6,700)}lamp(add(p,[0,0,4.4]),WARM,1.1,16)}});
  // San Lorenzo: across the road on the piazza's west side, facing it. A pedimented front between two bell towers, a rose window, a lit door
  group({far:2600,bay:1},()=>{const F=Fc,P=(u,v,zz)=>{const p=Fc(u,v,zz);return [p[0],p[1],p[2]+.15]},v0=3.6,cw=24,tw=7.2,nl=46;
   // the nave behind, and its roof
   box(F,-cw/2,v0,-1,cw/2,v0+nl,20,mul(ST,.82),70);const R1=P(-cw/2,v0,20),R2=P(cw/2,v0,20),R3=P(0,v0,27.5),S1=P(-cw/2,v0+nl,20),S2=P(cw/2,v0+nl,20),S3=P(0,v0+nl,27.5);
   q(R3,S3,S1,R1,[.3,.14,.1],78);q(S3,R3,R2,S2,[.3,.14,.1],78);tri(R1,R2,R3,[0,0],[1,0],[.5,1],mul(ST,.95),70);tri(S2,S1,S3,[0,0],[1,0],[.5,1],mul(ST,.8),70);
   // the front: three bays of pilasters, an entablature, the pediment
   box(F,-cw/2,v0-1.2,-1,cw/2,v0,21.5,ST,70);for(const u of [-11,-4,4,11])box(F,u-.8,v0-1.8,-1,u+.8,v0-1.2,19.2,mul(ST,1.1),70);box(F,-cw/2-.3,v0-2.2,19.2,cw/2+.3,v0-1.2,21.5,mul(ST,1.12),70);
   tri(P(-cw/2-.3,v0-2.2,21.5),P(cw/2+.3,v0-2.2,21.5),P(0,v0-2.2,28.5),[0,0],[1,0],[.5,1],mul(ST,1.15),70);
   // the door: lit within, steps up to it
   q(P(-2.2,v0-1.25,6.4),P(2.2,v0-1.25,6.4),P(2.2,v0-1.25,1.2),P(-2.2,v0-1.25,1.2),[1.4,1.0,.55],7);for(let i=0;i<5;i++)box(F,-9,v0-2.2-(5-i)*.42,-1,9,v0-1.2,.24*(i+1),mul(ST,.95-.02*i),70);
   // the rose window: lit glass, stone tracery
   const rc=P(0,v0-1.25,13.6),N=24;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,p=(r,t)=>P(sin(t)*r,v0-1.25,13.6+cos(t)*r);tri(rc,p(3.2,a),p(3.2,b),[0,0],[1,0],[0,1],i%2?[1.25,.55,.35]:[.55,.6,1.2],7);q(p(3.7,a),p(3.7,b),p(3.2,b),p(3.2,a),mul(ST,1.15),70)}
   for(let i=0;i<8;i++){const a=i/8*TAU;post(rc,P(sin(a)*3.2,v0-1.3,13.6+cos(a)*3.2),.09,mul(ST,1.1),4)}
   // the bell towers: stages, lit belfries, pyramid caps, crosses
   for(const s of [-1,1]){const u0=s*(cw/2+tw/2);box(F,u0-tw/2,v0-1.6,-1,u0+tw/2,v0+tw-1.6,30,mul(ST,.95),70);box(F,u0-tw/2-.3,v0-1.9,30,u0+tw/2+.3,v0+tw-1.3,30.7,mul(ST,1.12),70);
    box(F,u0-tw/2+.4,v0-1.2,30.7,u0+tw/2-.4,v0+tw-2,38,mul(ST,.9),70);q(P(u0-1.3,v0-1.25,37),P(u0+1.3,v0-1.25,37),P(u0+1.3,v0-1.25,32),P(u0-1.3,v0-1.25,32),[1.2,.82,.45],7);
    const T0=P(u0,v0+tw/2-1.6,44.5),C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(u0+a*(tw/2-.4),v0+tw/2-1.6+b*(tw/2-.4),38));for(let i=0;i<4;i++)tri(C[i],C[(i+1)%4],T0,[0,0],[1,0],[.5,1],[.2,.22,.2],78);
    post(T0,add(T0,[0,0,2.4]),.08,[.55,.45,.2],4);post(add(T0,[0,0,1.6]),add(T0,[0,0,1.6]),.5,[.55,.45,.2],4);
    lamp(P(u0,v0-6,2),[1,.82,.55],1.6,30);glow(P(u0,v0-3,34.5),[1,.8,.5],1.6,2600)}
   // floodlit from the piazza
   for(const u of [-8,0,8])lamp(P(u,v0-10,1),[1,.82,.58],.95,24);glow(P(0,v0-1.5,13.6),[1,.6,.5],2.2,2600);
   churchDetail(F,P,v0,cw,tw)});
  piazzaLife();behindChurch()}
 const TR_=[.7,.66,.58];
 // the Piazza's people are the cast's own pavement folk (racekit/media/cast f_*, drawn by folkInView from FOLK with their own clips):
 // {who, p, h (as ctyMan: the models face -y, so h is the heading of their back), clip (sit, stand or talk), ph}; walk: {pts, cum, len, u0, v} for those who stroll
 // (Libra's folkInView moves them; a page that does not just shows them standing at the start of their walk). Libra packs five of them
 // (route.js walkers), Keep Up and Leo all of the folk; FOLK skips anyone a page has not packed. Q.vespas: kit scooters (cars/media/vespa,
 // cars/src/vespa.py) for a page that packs the mesh to park (Libra's build.js puts them in PARKED).
 const WHO=['m3','w2','m6','w1','w3'];Q.folk=[];Q.vespas=[];
 function folkAdd(G,seed,clip,walk){const p=G(0,0,0),f=sub(G(0,1,0),p),o={who:WHO[floor(hsh(seed,1)*WHO.length)%WHO.length],p,h:atan2(-f[0],-f[1]),clip,ph:hsh(seed,2)};
  if(walk)o.walk=walk;Q.folk.push(o);try{if(typeof FOLK!=='undefined'&&!Q.libra)FOLK.push(o)}catch(e){}return o}
 function loopPath(F,ru,rv,n,rev,z=0){const pts=[];for(let i=0;i<=n;i++){const a=(rev?-1:1)*i/n*TAU;pts.push(F(sin(a)*ru,cos(a)*rv,z))}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return {pts,cum,len:cum[cum.length-1]}}
 // the Piazza at ten at night: two cafe terraces under umbrellas, people at the tables and round the fountain, lamp standards, a row of Vespas
 function piazzaLife(){const {Fp,hu,hv}=PIAZZA(),{box,post,tri,glow,lamp,group,put}=K,P=(u,v,zz)=>{const p=Fp(u,v,zz);return [p[0],p[1],p[2]+.15]},G=(u,v,a)=>K.frameAt(P(u,v,0),a);
  group({far:340},()=>{let n=0,dn=0;
   // the terraces: along the north and south sides, cream and green, bottle-green and red umbrellas
   for(const sv of [-1,1]){const v=sv*(hv-6.5),c=sv<0?[.06,.24,.13]:[.48,.07,.06];
    for(let u=-hu+9;u<hu-8;u+=4.4){const T=G(u,v,0);post(T(0,0,0),T(0,0,.74),.05,IRON,6,.05,71);post(T(0,0,.72),T(0,0,.77),.42,[.62,.6,.56],10,.42,70);
     for(let j=0;j<3;j++){const a=j/3*TAU+hsh(u,v)*2,cx=sin(a)*.82,cy=cos(a)*.82,C=K.frameAt(T(cx,cy,0),a+PI);box(C,-.2,-.2,.43,.2,.2,.47,IRON,71);box(C,-.2,-.2,.47,.2,-.16,.9,IRON,71);
      if(hsh(u*3,j+sv)<.42&&dn<16){dn++;folkAdd(C,u*7+j+sv*31,'sit')}}
     post(T(0,0,.77),T(0,0,2.35),.03,[.6,.58,.55],4);const R_=1.45,N=8,top=T(0,0,2.6);for(let j=0;j<N;j++){const a0=j/N*TAU,a1=(j+1)/N*TAU;tri(top,T(cos(a1)*R_,sin(a1)*R_,2.05),T(cos(a0)*R_,sin(a0)*R_,2.05),[0,0],[1,0],[0,1],j%2?c:mul(c,.78),72)}
     glow(T(0,0,1.95),[1,.78,.5],.45,340);if(++n%4===0)put()}
    // a waiter, and a menu board
    folkAdd(G(-hu+7,v-sv*2.2,sv<0?0:PI),sv*77+3,'stand');const B=G(hu-7.5,v-sv*1.6,sv<0?PI:0);box(B,-.3,-.04,0,.3,.04,1.1,[.06,.05,.05],70)}
   // round the fountain: a few on the basin's rim; two pairs talking; strollers going round the square, some arm's length apart
   for(let i=0;i<9;i++){const a=i/9*TAU+.3;if(hsh(i,5)<.6)continue;folkAdd(K.frameAt(P(sin(a)*4.55,cos(a)*4.55,.2),a),i*13+5,'sit')}
   folkAdd(G(6.5,9,-2.4),901,'talk');folkAdd(G(7.4,8.3,-2.4+PI),902,'talk');folkAdd(G(-12,15,2.8),904,'talk');folkAdd(G(-11.2,14.4,2.8+PI),905,'stand');
   for(let i=0;i<6;i++){const W_=loopPath(P,hu-9.5+(i%2)*1.4,hv-15+(i%3),28,i%2===1),v=1.05+.25*hsh(i,51);
    folkAdd(G(0,0,0),i*31+400,'stand',{...W_,u0:W_.len*i/6,v});if(i===1||i===4){const W2=loopPath(P,hu-9.5+(i%2)*1.4+.8,hv-15+(i%3)+.8,28,i%2===1);folkAdd(G(0,0,0),i*31+401,'stand',{...W2,u0:W_.len*i/6+.3,v})}}
   // stone planters with lemon trees and benches between, on a ring round the lamps
   for(let i=0;i<8;i++){const a=i/8*TAU,c=[sin(a)*19,cos(a)*19];if(abs(c[0])>hu-6)continue;const p=P(c[0],c[1],0);
    if(i%2===0){post(p,add(p,[0,0,.85]),1.05,[.55,.5,.43],8,.95,70);post(add(p,[0,0,.85]),add(p,[0,0,.9]),.92,[.08,.06,.04],8,.92,70);post(add(p,[0,0,.9]),add(p,[0,0,2.1]),.07,[.2,.14,.08],5,.06,70);post(add(p,[0,0,2.0]),add(p,[0,0,3.1]),.75,[.1,.2,.08],8,.4,70);
     for(let j=0;j<5;j++){const b=j/5*TAU+i;post(add(p,[sin(b)*.55,cos(b)*.55,2.4]),add(p,[sin(b)*.55,cos(b)*.55,2.5]),.09,[1,.75,.15],5,.09,70)}}
    else{const B=K.frameAt(p,a+PI/2);box(B,-1.1,-.25,.4,1.1,.25,.48,[.2,.12,.07],70);box(B,-1.1,.2,.48,1.1,.26,.9,[.2,.12,.07],70);for(const x of [-.9,.9])box(B,x-.06,-.25,0,x+.06,.26,.42,IRON,71);if(hsh(i,7)<.5)folkAdd(K.frameAt(B(0,-.05,0),a+PI/2+PI),i+700,'sit')}}
   put()});
  // lamp standards: four triple lanterns round the fountain
  group({far:900},()=>{for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,c=[sin(a)*11,cos(a)*11],p=P(c[0],c[1],0);
   post(p,add(p,[0,0,.9]),.32,IRON,8,.26,71);post(add(p,[0,0,.9]),add(p,[0,0,4.4]),.12,IRON,8,.09,71);post(add(p,[0,0,4.3]),add(p,[0,0,4.5]),.2,IRON,8,.2,71);
   for(let j=0;j<3;j++){const b=j/3*TAU+a,d=[sin(b)*.62,cos(b)*.62,0],l=add(p,[d[0],d[1],4.55]);post(add(p,[0,0,4.45]),l,.035,IRON,4);post(l,add(l,[0,0,.55]),.17,[1.35,1.12,.78],6,.13,7);post(add(l,[0,0,.55]),add(l,[0,0,.68]),.2,IRON,6,.02,71);glow(add(l,[0,0,.28]),WARM,.55,900)}
   lamp(add(p,[0,0,4.6]),WARM,1.0,15)}});
  // a row of scooters on the Corso side, nose out, and three more by the church steps (parked by the page: Q.vespas)
  {const V=[[.3,.6,.46],[.45,.02,.02],[.75,.68,.5],[.2,.38,.62],[.015,.015,.02],[.72,.38,.03]],pk=(u,v,a,c)=>Q.vespas.push({mesh:'vespa',paint:c,p:P(u,v,0),h:a});
   for(let i=0;i<7;i++)pk(hu-1.5,-14+i*1.3,PI/2+.35,V[i%V.length]);for(let i=0;i<3;i++)pk(-hu+1.5,24+i*1.3,-PI/2-.35,V[(i+3)%V.length])}}
 // San Lorenzo up close: doors, a string course, niches with saints, a deep rose window, clock faces, belfries open on all sides with their bells
 function churchDetail(F,P,v0,cw,tw){const {box,post,tri,q,glow,lamp,put}=K,ST=[.58,.54,.47],TR=[.7,.66,.58],WD=[.16,.08,.045],f=v0-1.2;
  // the three doors: stone surrounds, studded leaves, lit fanlights; the middle one under columns and a pediment
  for(const [u,w,h] of [[0,2.3,6.4],[-7.5,1.4,4.4],[7.5,1.4,4.4]]){box(F,u-w-.45,f-.35,-1,u+w+.45,f,h+.5,TR,70);q(P(u-w,f-.37,h),P(u+w,f-.37,h),P(u+w,f-.37,0),P(u-w,f-.37,0),[.05,.03,.02],70);
   for(const s of [-1,1]){box(F,s>0?u+.04:u-w+.12,f-.5,.05,s>0?u+w-.12:u-.04,f-.38,h-.12,WD,70);for(let z=.6;z<h-.4;z+=.75)for(const k of [.3,.7]){const x=s>0?u+w*k:u-w*k;box(F,x-.05,f-.56,z-.05,x+.05,f-.48,z+.05,[.4,.3,.12],71)}}
   const N=10,c=[u,h];for(let i=0;i<N;i++){const a=i/N*PI-PI/2,b=(i+1)/N*PI-PI/2;tri(P(c[0],f-.4,c[1]),P(c[0]+sin(a)*w,f-.4,c[1]+cos(a)*w),P(c[0]+sin(b)*w,f-.4,c[1]+cos(b)*w),[0,0],[1,0],[0,1],[1.35,.95,.5],7)}
   box(F,u-w-.6,f-.6,h+w,u+w+.6,f,h+w+.45,TR,70)}
  for(const s of [-1,1]){post(P(s*3.4,f-1.3,-.5),P(s*3.4,f-1.3,8.6),.38,TR,10,.33,70);box(F,s*3.4-.55,f-1.85,8.5,s*3.4+.55,f-.75,9.1,TR,70)}
  box(F,-4.1,f-1.9,9.1,4.1,f-.7,9.7,TR,70);tri(P(-4.3,f-1.9,9.7),P(4.3,f-1.9,9.7),P(0,f-1.9,11.6),[0,0],[1,0],[.5,1],TR,70);
  // the string course, and the cornice under the pediment
  box(F,-cw/2-.2,f-.75,10.1,cw/2+.2,f,10.6,TR,70);
  // niches with saints between the pilasters
  for(const u of [-7.5,7.5]){q(P(u-1,f-.05,16.8),P(u+1,f-.05,16.8),P(u+1,f-.05,12.2),P(u-1,f-.05,12.2),[.1,.09,.08],70);box(F,u-1.25,f-.6,11.9,u+1.25,f,12.25,TR,70);
   post(P(u,f-.4,12.25),P(u,f-.4,15.4),.42,[.78,.75,.68],8,.3,70);post(P(u,f-.4,15.4),P(u,f-.4,16),.22,[.78,.75,.68],8,.18,70);tri(P(u-1.3,f-.4,16.8),P(u+1.3,f-.4,16.8),P(u,f-.4,18),[0,0],[1,0],[.5,1],TR,70)}
  // the rose window's deep moulded ring and hood
  {const z=13.6;for(let i=0;i<32;i++){const a=i/32*TAU,b=(i+1)/32*TAU,p=(r,t,y)=>P(sin(t)*r,y,z+cos(t)*r);q(p(3.7,a,f-.6),p(3.7,b,f-.6),p(4.5,b,f-.6),p(4.5,a,f-.6),TR,70);q(p(3.7,a,f-.6),p(3.7,b,f-.6),p(3.7,b,f-.05),p(3.7,a,f-.05),mul(ST,.7),70)}
   for(let i=0;i<12;i++){const a=i/12*TAU;post(P(sin(a)*1.1,f-.3,z+cos(a)*1.1),P(sin(a)*3.2,f-.3,z+cos(a)*3.2),.07,TR,4)}post(P(0,f-.2,z),P(0,f-.5,z),1.05,[1.4,1.05,.45],12,1.05,7)}
  // the towers: a cornice at each stage, clock faces, belfries open on all four sides, a bell in each
  for(const s of [-1,1]){const u0=s*(cw/2+tw/2),vc=v0+tw/2-1.6;
   box(F,u0-tw/2-.25,v0-1.85,15,u0+tw/2+.25,v0+tw-1.35,15.5,TR,70);box(F,u0-tw/2-.25,v0-1.85,22,u0+tw/2+.25,v0+tw-1.35,22.5,TR,70);
   const cz=26;post(P(u0,v0-1.62,cz),P(u0,v0-1.7,cz),1.55,TR,20,1.55,70);post(P(u0,v0-1.7,cz),P(u0,v0-1.78,cz),1.35,[1.3,1.22,1.02],20,1.35,7);
   for(const [a,l] of [[.9,1.05],[-1.9,.75]])post(P(u0,v0-1.82,cz),P(u0+sin(a)*l,v0-1.82,cz+cos(a)*l),.05,[.05,.05,.05],4);glow(P(u0,v0-2,cz),[1,.93,.75],.9,2600);
   const B=K.frameAt(P(u0,vc,30.7),0);for(const [x,y,nx] of [[0,-tw/2+.35,0],[0,tw/2-.35,0],[-tw/2+.35,0,1],[tw/2-.35,0,1]]){
    const A=nx?[[x,-1.3],[x,1.3]]:[[-1.3,y],[1.3,y]];q(B(A[0][0],A[0][1],6.3),B(A[1][0],A[1][1],6.3),B(A[1][0],A[1][1],1.3),B(A[0][0],A[0][1],1.3),[.95,.62,.3],7)}
   }
  // the steps: the whole width of the front, cheek walls with lanterns at their ends
  for(let i=0;i<6;i++)box(F,-cw/2-1.2,f-.4-(6-i)*.45,-1,cw/2+1.2,f-.3,.2*(i+1),mul(ST,.98-.02*i),70);
  for(const s of [-1,1]){const u=s*(cw/2+1.6);box(F,u-.4,f-3.6,-1,u+.4,f-.3,1.5,TR,70);post(P(u,f-3.3,1.5),P(u,f-3.3,3.1),.08,IRON,6,.06,71);post(P(u,f-3.3,3.1),P(u,f-3.3,3.6),.18,[1.35,1.12,.78],6,.13,7);glow(P(u,f-3.3,3.35),WARM,.6,900)}
  put()}
 // behind San Lorenzo: the rectory on its north side, the walled garden of cypresses on its south, a lane round the apse, and the houses
 // across the lane, so the church stands in a street of its own and not on open ground
 function behindChurch(){const W=L(),A=W.A,Z=A.PZ,{Fp}=PIAZZA(),Fc=K.frameAt([Z.x0-9.6,(Z.y0+Z.y1)/2,cityZ],-PI/2),{box,post,q,glow,lamp,group,put}=K,P=(u,v,zz)=>{const p=Fc(u,v,zz);return [p[0],p[1],p[2]+.15]};
  const T=TPLS().italy,free=Pl=>ctyFree(ctyInset(Pl,-.2))&&Pl.every(p=>!onKU(p[0],p[1],6)),R4=(u0,u1,v0,v1)=>[Fc(u0,v0),Fc(u1,v0),Fc(u1,v1),Fc(u0,v1)].map(p=>[p[0],p[1]]);
  let n=0;const lot=(Pl,k)=>{if(!free(Pl))return false;ctyLot(Pl,T[k%T.length],{edges:[0],dir:1,lite:Q.libra?(hsh(k,3)<.5?0:1):1,noblade:true});ctyTake(Pl);Q.lots++;if(++n%2===0)flush();return true};
  // the rectory: three storeys facing the piazza, north of the church
  lot(R4(20.5,40,1,24),3);
  // houses along the lane behind the apse (the lane at v 55..63), facing the church; and two more along the piazza's road south of the garden
  for(let u=-62,k=0;u<62;k++){const w=12+floor(hsh(u,k)*7);if(!lot(R4(u,u+w,64,86),k+5))u+=4;else u+=w+.3}
  for(let u=-70,k=0;u>-118;k++){const w=13+floor(hsh(u,k+9)*6);if(!lot(R4(u-w,u,1,22),k+11))u-=4;else u-=w+.3}
  for(let u=44,k=0;u<92;k++){const w=13+floor(hsh(u,k+19)*6);if(!lot(R4(u,u+w,1,22),k+17))u+=4;else u+=w+.3}
  flush();
  group({far:700,bay:1},()=>{
   // the lane: setts, kerbs, three lamps on brackets
   for(let u=-64;u<64;u+=8)q(P(u,55,0),P(u+8,55,0),P(u+8,63.6,0),P(u,63.6,0),mul(SETT,.92+.1*hsh(u,55)),68,[u,55,u+8,63.6]);
   for(const u of [-40,0,40]){const p=P(u,63.4,0);post(p,add(p,[0,0,4.2]),.09,IRON,8,.06,71);post(add(p,[0,0,4.2]),add(p,[0,0,4.7]),.18,[1.3,1.1,.8],6,.13,7);glow(add(p,[0,0,4.45]),WARM,.6,700);lamp(add(p,[0,0,4.4]),WARM,1,14)}
   // the walled garden: ochre walls under pantiles, a gate with a lamp, cypresses and a stone path
   const W0=-41,W1=-19.6,V0=1.5,V1=52,WC=[.44,.38,.3],PT=[.3,.14,.09];if(!free(R4(W0,W1,V0,V1))){put();return}ctyTake(R4(W0,W1,V0,V1));
   for(const [a,b,c,d] of [[W0,V0,W1-0,V0+.45],[W0,V1-.45,W1,V1],[W0,V0,W0+.45,V1],[W1-.45,V0,W1,V1]]){
    if(b===V0&&d===V0+.45){box(Fc,a,b,0,-33,d,2.8,WC,70);box(Fc,-29,b,0,c,d,2.8,WC,70);box(Fc,a-.15,b-.15,2.8,-33,d+.15,3.05,PT,78);box(Fc,-29,b-.15,2.8,c+.15,d+.15,3.05,PT,78);continue}
    box(Fc,a,b,0,c,d,2.8,WC,70);box(Fc,a-.15,b-.15,2.8,c+.15,d+.15,3.05,PT,78)}
   box(Fc,-33.4,V0-.1,0,-33,V0+.55,3.6,TR_,70);box(Fc,-29,V0-.1,0,-28.6,V0+.55,3.6,TR_,70);box(Fc,-33.4,V0-.1,3.6,-28.6,V0+.55,4,TR_,70);
   q(P(-33,V0+.2,3.55),P(-29,V0+.2,3.55),P(-29,V0+.2,0),P(-33,V0+.2,0),[.04,.04,.035],71);glow(P(-31,V0-.4,3.85),WARM,.5,700);lamp(P(-31,V0-.8,3.6),WARM,.9,10);
   for(let v=V0+1;v<V1-1;v+=3)q(P(-32.2,v,.02),P(-29.8,v,.02),P(-29.8,v+3,.02),P(-32.2,v+3,.02),mul(STONE,.9),70,[0,0,1,1]);
   for(let v=V0+5;v<V1-3;v+=6.5)for(const u of [-37.5,-24]){const p=P(u+hsh(u,v)*.6,v,0),h=8.5+hsh(v,u)*3.5;post(p,add(p,[0,0,1]),.55,[.03,.07,.04],8,.75,70);post(add(p,[0,0,1]),add(p,[0,0,h]),.78,[.04,.09,.05],8,.08,70)}
   put()})}

 // the waterfront: sodium lamps, the pier sheds' fronts, the Market Hall and its clock tower
 function wharf(){const W=L(),M=W.M.harbor,{group,post,lamp,glow,box,q,tri,put}=K;
  // sodium lamps along Front Street, Pier Street, the Embarcadero and Market Street: tall, a cobra head out over the road
  group({far:800},()=>{for(let m=M.front+6,i=0;m<M.side;m+=26,i++){const o=info().harbor;if(!o.own[floor(m)])continue;const e=m>M.emb&&m<M.market?1:i%2?1:-1,hw=o.hw[floor(m)];
    const F=K.frameAt(WAT('harbor',m,e*(hw+.6),.15),WHD('harbor',m)),out=-e*2.4;post(F(0,0,0),F(0,0,8.6),.13,[.3,.31,.33],6,.08,71);post(F(0,0,8.4),F(out,0,8.8),.06,[.3,.31,.33],4);
    box(K.frameAt(F(out,0,8.6),WHD('harbor',m)),-.35,-.6,-.2,.35,.6,.1,[.25,.26,.28],71);glow(F(out,0,8.35),SOD,.85,800);lamp(F(out,0,8.2),SOD,1.25,18);if(i%12===11)put()}});
  // the pier sheds' fronts on the water side of the Embarcadero, one at the root of each pier: an arched portal, pilasters, a lit clerestory
  const yW=4866,xs=[];for(const d of [735,870,1010,1160,1310,1460,1750,1880])xs.push(BRI_X+d);
  group({far:1600,bay:1},()=>{for(const x of xs){const a=WAT('harbor',M.emb,0),b=WAT('harbor',M.market,0);if(x<a[0]+30||x>b[0]-20)continue;if(abs(x-W.A.MKT[0])<80)continue;
    const F=K.frameAt([x,yW,cityZ],PI),w=17,c=[.5,.47,.4];box(F,-w,0,-4.2,w,26,10.5,mul(c,.85),70);box(F,-w-.4,-.5,10.5,w+.4,26.5,11.3,mul(c,1.1),70);
    for(const u of [-w,-w*.5,w*.5,w])box(F,u-.7,-.6,-.2,u+.7,0,10.5,mul(c,1.05),70);
    q(F(-5,-.05,7.6),F(5,-.05,7.6),F(5,-.05,0),F(-5,-.05,0),[.06,.055,.05],70);const N=10;for(let i=0;i<N;i++){const t0=i/N*PI,t1=(i+1)/N*PI;tri(F(0,-.06,7.6),F(-cos(t0)*5,-.06,7.6+sin(t0)*2.6),F(-cos(t1)*5,-.06,7.6+sin(t1)*2.6),[0,0],[1,0],[0,1],[.75,.6,.38],7)}
    for(const u of [-12,-9.5,9.5,12])q(F(u-.9,-.05,9.6),F(u+.9,-.05,9.6),F(u+.9,-.05,5.4),F(u-.9,-.05,5.4),[1.8,1.6,4+(hsh(x,u)<.5?1:0)],32,[0,4.2,1.8,0]);
    lamp(F(0,-4,3),SOD,1.2,14)}});
  // the Market Hall: long, three storeys of arched windows, its clock tower on Market Street's line
  group({far:2600,bay:1},()=>{const x0=W.A.MKT[0],F=K.frameAt([x0,yW,cityZ],PI),c=[.62,.58,.5],hw=72,d=34,H=13.5;
   box(F,-hw,0,-4.2,hw,d,H,mul(c,.86),70);box(F,-hw-.5,-.6,H,hw+.5,d+.6,H+1.1,mul(c,1.1),70);box(F,-hw,1.5,H+1.1,hw,d-1.5,H+4.6,[.28,.3,.32],78);
   // the arcade along the front, lit within
   for(let u=-hw+4;u<hw-3;u+=6.2){box(F,u-.5,-2.4,0,u+.5,-1.6,6.2,mul(c,1.08),70);q(F(u+.6,-.05,5.4),F(u+5.6,-.05,5.4),F(u+5.6,-.05,.2),F(u+.6,-.05,.2),[1.3,1.0,.6],7);
    for(const z of [7.6,10.6])q(F(u+1.6,-.05,z+2.2),F(u+4.6,-.05,z+2.2),F(u+4.6,-.05,z),F(u+1.6,-.05,z),[3,2.2,4+(hsh(u,z)<.6?1:0)],32,[0,2.2,3,0])}
   box(F,-hw,-2.6,6.2,hw,-1.4,6.9,mul(c,1.1),70);
   // the tower: four stages, the clock faces lit, a lantern and a flagpole
   const tw=11,S=[[0,34,tw],[34,46,tw-1.4],[46,60,tw-3],[60,70,tw-5.4]];for(const [z0,z1,w] of S)box(F,-w/2,d/2-w/2-14,z0,w/2,d/2+w/2-14,z1,mul(c,z0?1:.92),70);
   const tc=F(0,d/2-14,40),cw=(tw-1.4)/2;for(const [du,dv,h] of [[0,-cw-.06,0],[0,cw+.06,PI],[-cw-.06,0,PI/2],[cw+.06,0,-PI/2]]){const G=K.frameAt(F(du,d/2-14+dv,40),h),N=20;
    for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;tri(G(0,0,0),G(sin(a)*3.4,0,cos(a)*3.4),G(sin(b)*3.4,0,cos(b)*3.4),[0,0],[1,0],[0,1],[1.6,1.45,1.1],7)}
    post(G(0,.05,0),G(0,.05,2.6),.12,[.05,.05,.05],4);post(G(0,.07,0),G(1.9,.07,-.6),.1,[.05,.05,.05],4);glow(G(0,.2,0),[1,.9,.7],2.6,3000)}
   post(F(0,d/2-14,70),F(0,d/2-14,78),.12,[.5,.5,.5],4);lamp(F(0,-8,2),SOD,1.6,30);for(const u of [-50,-25,25,50])lamp(F(u,-5,6),[1,.75,.45],1.2,18);
   // its deck over the water: piles under its front
   for(let u=-hw;u<=hw;u+=8)post(F(u,1,-4.4),F(u,1,0),.4,[.15,.13,.11],6,.4,70)})}
 // ---- everything
 function build(o={}){if(Q.built)return;Q.built=true;L();Q.libra=!!o.libra;const T=typeof performance!=='undefined'?performance.now():0;
  // our reservations step aside: our own lots are tested against Keep Up's houses and our carriageways
  for(const r of Q.res||[]){const i=ctyFOOT.indexOf(r);if(i>=0)ctyFOOT.splice(i,1)}
  const W=L(),I=info();for(const w of ['hill','harbor']){const T_=W[w].T;for(let m=w==='hill'?W.M.bel:W.M.fork;m<T_.length-4;m+=6){if(!I[w].own[m])continue;const X=I[w].hw[m]+3.4;ctyTake(rect(w,m,min(T_.length-1,m+6),-X,X))}}
  ctyTake(PIAZZA().P);ctyTake(PIAZZA().C);
  carriageways();K.put();pavements();K.put();lanternStreet();K.put();lots();K.put();italy();K.put();wharf();K.put();
  Q.ms=typeof performance!=='undefined'?Math.round(performance.now()-T):0}
 Object.assign(Q,{build,reserve,inRoad,cut,sideWrap,info,onKU,PIAZZA,SIDES});
 return Q})();
// wherever Keep Up's city goes up, the two ways go up with it: room is made before its towers, and they are built after it
if(typeof buildCity==='function'){
 if(typeof ctyPaving==='function'){const p0=ctyPaving;ctyPaving=function(...a){QTR.reserve();return p0.apply(this,a)}}
 if(typeof ctySide==='function')ctySide=QTR.sideWrap(ctySide);
 const b0=buildCity;buildCity=function(...a){const r=QTR.cut(b0).apply(this,a);if(QTR.auto)QTR.build({libra:typeof HTS==='object'&&HTS.libra});return r}}

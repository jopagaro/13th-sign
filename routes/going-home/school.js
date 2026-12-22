// ---------- Redwood Academy at half past three: Summit Gas, the Academy gates, the lane, the Lodge Gate, the student car park ----------
// The road home comes back the way Keep Up left at eleven: past Summit Gas, in at the Academy gates (REDWOOD ACADEMY, FOUNDED MDCCCLXXXVII), up the lawned
// lane between the two halls and the chapel, and through the Lodge Gate into the student car park, where Eli reverses the Porsche into its bay. This is the
// city road. The bay road (The Regents, Saturday) leaves by the forecourt and the Front Gates instead: ../../docs/CAMPUS.md.
// Nothing here is drawn twice. Keep Up's lane (../keep-up/pass.js buildPass: the drive and the gates; station(): Summit Gas) is copied below and laid on this
// road the other way round, and the car park, the Lodge, the gatehouse and everything over the walls are schoolGrounds() itself (../keep-up/academy.js),
// taken over into this road's kit by night, the way The Regents takes it over by day. Change the school there and it changes here.
// Keep Up's lane, s_K metres from its start line (8 m outside the Lodge Gate) and x_K to the right going down, is here s = M.lodge - 8 - s_K, x = -x_K.
// Campus coordinates (x east, y north, metres from the armillary sphere) are campusAt() in world.js: the last 78 m of lane and the car park lie on campus x = 0.
let K=null;                     // schoolGrounds() and the copied lane write through K, as in Keep Up; it is only set while they run
const PARKED=[],HOME_CARS=[];   // the cars schoolGrounds parks, and the same cars on this road
const CARD={red:[.01,0,.46,1],crown:[.01,0,.46,.80],fir:[.57,0,.92,.609],fern:[.48,.61,.99,1]};
const atK=(s,x=0,z=0)=>at(M.lodge-8-s,-x,z),headingK=s=>heading(M.lodge-8-s)+PI;
// Keep Up's trees, in its names (pass.js), written through K
function treeCard(x,y,z,h,kind,col,cross=true,ang=rnd()*PI,k=2){const w=h*(kind==='red'?.35:kind==='crown'?.5:kind==='fir'?.42:1.0)*.5*(kind==='fern'?1.1:1),o=[x,y,z];
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,sin(a)*w,0],v=[0,0,h];K.q(add(sub(o,u),v),add(add(o,u),v),add(o,u),sub(o,u),col,k,CARD[kind])}}
function bole(x,y,z,h,r,c,lean=0,n=11,m=3,flare=1,sink=3.4){
 const ph=hsh(x,y)*6,k=max(1,round(r*1.6)),R=[[-sink,2.05],[.1,1.62],[1.5*flare,1.3],[4.2*flare,1.07],[h*.5,.8],[h,.36]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+(m>4?.17:.1)*sin(a*m+ph)*sm(5*flare,0,q)),t=lean*max(0,q)/h*2;o.push([x+cos(a)*g+t,y+sin(a)*g+t*.4,z+q])}o.q=q;return o});
 for(let j=0;j<5;j++)for(let i=0;i<n;i++)K.q(R[j+1][i],R[j+1][i+1],R[j][i+1],R[j][i],c,3,[k*i/n,-R[j+1].q/14,k*(i+1)/n,-R[j].q/14])}
function trunk(x,y,z,h,r,lean=0){bole(x,y,z,h,r,[.3,.22,.205],lean)}
function crown(x,y,z,h,c,from=.34,over=1.12){const H=h*(over-from);treeCard(x,y,z+h*from,H,'crown',c,true,hsh(y,x)*PI,22)}

// The whole of it, into this road's kit GK (landmarks.js kit(), with raw and put)
function homeAcademy(GK){
 const rec=[],baked=[],cuts=[];let T=p=>p,lit=true,inCampus=false;
 const C=CAMPUS,keepUp=p=>campusAt(-1-p[0],-65-p[1],p[2]);   // Keep Up's world (road x = -1 - X, y = -65 - Y) to this road's
 // ----- materials: Keep Up's kinds (keep-up/world.js) in this road's (world.js envPr), matched by eye to Keep Up at night -----
 const BRK=[.13,.062,.05],SLT=[.13,.14,.16],sum=c=>(c[0]+c[1]+c[2])/1.84;
 const rec4=(A,B,C2,D,a,b,c,d,col,k)=>rec.push([A,B,C2,D,a,b,c,d,col,k]);
 const part=(A,B,C2,D,u,v)=>lerp(lerp(A,B,u),lerp(D,C2,u),v);
 // a window: lit (a warm room) or dark glass, and its bars. c = [width, height, flags]: 1 lit, 2 transom, 4 a white sash of Main.
 // At half past three most rooms are dark: the Lodge and the belfry keep their lights, a third of the others do.
 function glass(A,B,C2,D,[w,h,f]){
  const cp=toCampus(A[0],A[1]),lodge=cp[0]>8.5&&cp[0]<15.6&&cp[1]>-57.6&&cp[1]<-51,high=A[2]-C.o[2]>19;
  lit=f%2>=1&&(lodge||high||!inCampus&&hsh(round(A[0]*7),round(A[1]*7))<.36||inCampus&&hsh(round(A[0]*7),round(A[1]*7)+round(A[2]*3))<.3);
  rec4(A,B,C2,D,[0,0],[1,0],[1,1],[0,1],lit?[.95,.56,.25]:[.018,.024,.04],lit?7:0);
  const n=unit(cross(sub(B,A),sub(D,A))),sash=f>=4,bc=lit?[.06,.045,.03]:[.05,.05,.055];
  const bar=(u0,v0,u1,v1)=>{for(const s of [.018,-.018]){const m=p=>add(p,mul(n,s));rec4(m(part(A,B,C2,D,u0,v0)),m(part(A,B,C2,D,u1,v0)),m(part(A,B,C2,D,u1,v1)),m(part(A,B,C2,D,u0,v1)),[0,0],[1,0],[1,1],[0,1],bc,0)}};
  const t=(sash?.045:.08)/w,r=(sash?.045:.07)/h,nx=sash?3:max(1,round(w/.56)),ny=sash?4:f&2?2:1;
  for(let i=1;i<nx;i++)bar(i/nx-t/2,0,i/nx+t/2,1);for(let j=1;j<ny;j++){const y=sash?j/ny:.38;bar(0,y-r/2,1,y+r/2)}}
 // Keep Up's sign rows (pass.js signs()): 8 the Academy board, 12 Summit Gas, 13 the prices. Lit boards, drawn full bright here.
 const ROW={8:'acad',12:'summit',13:'prices'};
 function Q4(A,B,C2,D,a,b,c,d,col,k){
  if(k>=100)return;                                                                 // haze and lying mist: this road has its own
  A=T(A);B=T(B);C2=T(C2);D=T(D);
  if(k===32)return glass(A,B,C2,D,col);
  if(k===33){const S=SG('clock'),m=([x,y])=>[mix(S[0],S[2],(x+1)/2),mix(S[1],S[3],(1-y)/2)];return rec4(A,B,C2,D,m(a),m(b),m(c),m(d),[1.1,1.04,.92],9)}
  if(k===6){const row=round(a[1]*14),n=ROW[row];if(!n)return;const S=SG(n),m=([x,y])=>[mix(S[0],S[2],x),mix(S[1],S[3],clamp(y*14-row))];return rec4(A,B,C2,D,m(a),m(b),m(c),m(d),mul(col,row===8?.6:.85),9)}
  if(k===1){const r=p=>{const q=toCampus(p[0],p[1]);return [q[0],M.lodge+57+q[1]]};return rec4(A,B,C2,D,r(A),r(B),r(C2),r(D),[40,0,45],1)}   // the car park: wet asphalt, as the road
  let K2=k,c2=col;
  if(k===30){K2=29;c2=mul(BRK,sum(col))}else if(k===31){K2=31;c2=mul(SLT,sum(col))}else if(k===18){K2=27;c2=mul(col,.78)}
  else if(k===26){K2=5;c2=mul(col,1.9)}else if(k===34){K2=0;c2=[.36,.26,.1]}else if(k===19){K2=28;c2=mul(col,1.05)}else if(k===25){K2=28;c2=[.1,.125,.13]}
  else if(k===14){K2=28;c2=[.075,.115,.068]}else if(k===22)K2=2;else if(k===20)K2=0;
  else if(k===5&&col[0]>.15&&col[0]<.18&&col[2]<.15){K2=28;c2=mul(col,[1.05,.95,.8])}   // the quad's flagstones
  rec4(A,B,C2,D,a,b,c,d,c2,K2)}
 // light: the lamps that matter to a passing car are this road's beacons (lit as it passes, and on the wet asphalt); the small ones are baked in
 const sOf=p=>{const c=toCampus(p[0],p[1]);return c[1]>-75&&abs(c[0])<70?M.lodge+57+c[1]:nearRoad(p[0],p[1])[1]};
 const UK={
  q:(A,B,C2,D,c,k=0,uv=[0,0,1,1])=>{const [x,y,r,b]=uv;Q4(A,B,C2,D,[x,y],[r,y],[r,b],[x,b],c,k)},
  q4:(A,B,C2,D,a,b,c,d,col,k=0)=>Q4(A,B,C2,D,a,b,c,d,col,k),
  tri:(A,B,C2,a,b,c,col,k=0)=>Q4(A,B,C2,C2,a,b,c,c,col,k),
  post(P,Q,r,c,sides=6,r2=r,k=0){
   const t=unit(sub(Q,P)),u=unit(cross(t,abs(t[2])>.91?[1,0,0]:up)),v=cross(u,t),o=i=>add(mul(u,cos(TAU*i/sides)),mul(v,sin(TAU*i/sides)));let h=o(0);
   for(let i=1;i<=sides;i++){const l=o(i),col=k===7?c:mul(c,.72+.3*h[0]+.17*h[2]);UK.q(add(P,mul(h,r)),add(P,mul(l,r)),add(Q,mul(l,r2)),add(Q,mul(h,r2)),col,k,[(i-1)/sides,1,i/sides,0]);h=l}},
  frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]},
  box(F,u0,v0,z0,u1,v1,z1,c,k=5,uv=[0,0,1,1],lid=c,kl=k){const q=UK.q;
   q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k,uv);q(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),mul(c,.9),k,uv);
   q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),mul(c,.78),k,uv);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),mul(c,.84),k,uv);
   q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),lid,kl,uv);q(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0),mul(c,.45),k,uv)},
  lamp(p,c,I=1,R=16){
   if((I===.34||I===.25)&&!lit)return;                                              // the room behind that window is dark
   const w=T(p),cp=toCampus(w[0],w[1]);
   // the quad and the cloister are seen only through the arch: their lamps are baked, so that none of them reaches through the walls into the car park
   if(I>=.5&&!(inCampus&&cp[1]>-19.5))beacons.push({s:sOf(w),p:w,c:c.map(v=>min(1,v)),r:.001,l:I*11*min(1.4,R/13)});
   else baked.push({p:w,c:mul(c,I),R})},
  glow(p,c,r=1){const w=T(p),s=sOf(w);beacons.push({s,p:w,c,r:r*.62,l:0});dots.push([...w,...c,r*.55,0])},
  frame:null,group:(o,fn)=>fn(),put(){}};
 // ----- the lane, the gates and the brush beyond them: Keep Up's buildPass, s and x turned round -----
 K=UK;T=p=>p;
 try{keepUpLane(UK);cuts.push([rec.length,900]);summitGas(UK);cuts.push([rec.length,650]);
  // ----- the school: schoolGrounds() as Keep Up builds it, moved from Keep Up's world into ours -----
  T=keepUp;inCampus=true;schoolGrounds();cuts.push([rec.length,1500]);
  // the cars: Summit Gas's two (already on this road), then the five in the car park (in Keep Up's world, its headings turned with it)
  for(const c of PARKED.splice(0)){const q=c.lane?c.p:keepUp(c.p),h=c.lane?c.h:c.h+PI+C.h;HOME_CARS.push({mesh:c.mesh,paint:paintOf(c.paint),p:q,M:mm(tr(q),rz(-h)),s:sOf(q)})}
 }finally{K=null;T=p=>p;inCampus=false}
 // Briggs's torch along the top floor of North Hall, the boys' house: the windows at its south end, over the car park's west wall
 torchPath=[campusAt(-31.8,-20.06,8.95),campusAt(-24.6,-20.06,8.95)];
 // ----- bake the small lamps, and hand it all to this road's kit -----
 const cell=24,H=new Map();
 for(const l of baked)for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++){const k=i*65536+j;H.has(k)||H.set(k,[]);H.get(k).push(l)}
 const G=2.1;let from=0;
 for(const [to,view] of cuts){
  for(let i=from;i<to;i++){const [A,B,C2,D,a,b,c,d,col,k]=rec[i];
   let n=cross(sub(B,A),sub(D,A));if(hypot(...n)<1e-9)n=cross(sub(B,A),sub(C2,A));n=unit(n);
   const lightAt=p=>{if(k===1||k===7||k===9)return col;const L=H.get(floor(p[0]/cell)*65536+floor(p[1]/cell));if(!L)return col;let r=0,g=0,bl=0;
    for(const l of L){const dx=l.p[0]-p[0],dy=l.p[1]-p[1],dz=l.p[2]-p[2],d2=dx*dx+dy*dy+dz*dz,R2=l.R*l.R;if(d2<R2){let w=1-d2/R2;w*=w*(.3+.7*abs(n[0]*dx+n[1]*dy+n[2]*dz)/(sqrt(d2)+.01));r+=l.c[0]*w;g+=l.c[1]*w;bl+=l.c[2]*w}}
    return [col[0]*(1+G*r),col[1]*(1+G*g),col[2]*(1+G*bl)]};
   const P=[[A,a],[B,b],[C2,c],[D,d]].map(([p,u])=>[p,u,lightAt(p)]);
   for(const j of [0,1,2,0,2,3]){const [p,u,cc]=P[j];GK.raw(p,u[0],u[1],cc,k)}
   if((i-from)%4000===3999)GK.put(view)}
  GK.put(view);from=to}
}

// ----- Keep Up's lane from its start line to the brush beyond the Academy gates (keep-up/pass.js buildPass), on this road -----
function keepUpLane(K){
 const {q,post,box,frameAt,lamp,glow}=K,A={gate:392};
 const at=atK,heading=headingK,frame=(s,x=0)=>frameAt(atK(s,x),headingK(s)),paved=s=>s<40?6.2+5*(1-sm(2,20,s)):6.2;
 const WARM=[1,.8,.52],STEEL=[.43,.47,.515],ASH=[.135,.14,.16];
 const lantern=(F,u,v,h=3.5,I=1,R=13)=>{const dk=[.07,.085,.08];post(F(u,v,0),F(u,v,.35),.2,dk,8,.15);post(F(u,v,.35),F(u,v,h),.07,dk,7,.05);post(F(u,v,h),F(u,v,h+.1),.2,dk,6,.2);
  post(F(u,v,h+.1),F(u,v,h+.55),.13,[1.35,1.02,.6],6,.2,7);for(let i=0;i<6;i++){const a=i*PI/3;post(F(u+.14*cos(a),v+.14*sin(a),h+.1),F(u+.21*cos(a),v+.21*sin(a),h+.55),.014,dk,3)}
  post(F(u,v,h+.55),F(u,v,h+.85),.28,dk,6,.02);const o=F(u,v,h+.34);glow(o,WARM,2.1,260);lamp(F(u,v,h),[1,.66,.32],I*1.5,R*1.2)};
 // the lane outside the Lodge Gate: low stone kerb walls, the redwoods close by, ferns at their feet
 for(const e of [-1,1])for(let j=-4;j<13;j+=4){
  const r=12+1.74*sin(j*e)+max(0,-j-8)*1.34,fol=[.43,.52,.53];
  q(at(j,11*e,-.12),at(j+4,11*e,-.12),at(j+4,11*e,.62),at(j,11*e,.62),[.18,.18,.19],8);post(at(j,11*e,.64),at(j+4,11*e,.64),.13,STEEL,5);
  post(at(j,11*e),at(j,11*e,.83),.3,ASH,5);post(at(j,11*e,.83),at(j,11*e,.94),.36,STEEL,5);
  post(at(j,r*e,-.2),at(j,r*e,23),.8,[.31,.24,.22],11,.47,3);
  for(const i of [0,1,2]){const x=e*([10,16,24][i]+max(0,-j-4)*1.83),w=[2.2,9,15][i],z=[2.35,23,35][i],y=j+i*.83;q(at(y-w,x,z),at(y+w,x,z),at(y+w,x,-.16),at(y-w,x,-.16),fol,2,i===0?CARD.fern:CARD.red)}}
 // the Academy's own lamps along the lane: black iron posts with four-sided lanterns, as in the car park
 for(const e of [-1,1])for(const s of [2,16]){const x=e*7.2,o=at(s,x),I=[.03,.032,.037],G=[1.35,1.02,.6];
  post(o,add(o,[0,0,.9]),.13,I,8,.09);post(add(o,[0,0,.9]),add(o,[0,0,2.8]),.055,I,8,.045);post(add(o,[0,0,2.85]),add(o,[0,0,3.0]),.05,I,4,.2);
  post(add(o,[0,0,3.0]),add(o,[0,0,3.42]),.15,G,4,.24,7);post(add(o,[0,0,3.42]),add(o,[0,0,3.66]),.36,I,4,.06);post(add(o,[0,0,3.66]),add(o,[0,0,3.86]),.04,I,4,.002);
  glow(add(o,[0,0,3.22]),[1,.64,.32],1.15);lamp(add(o,[0,0,3.2]),[1,.64,.32],.95,13)}
 // ----- the drive: lawns, lanterns, hedges, dormitories across the grass -----
 const lawn=[.07,.115,.062],wall=[.5,.47,.42];
 for(const e of [-1,1]){
  for(let s=-8;s<A.gate+44;s+=4){
   const X=x=>at(s,e*x),Y=x=>at(s+4,e*x),a0=s<20?11.3:paved(s),a1=s<16?11.3:paved(s+4),z=d=>1.4*sm(20,70,d)+(vn(s*.03+e*7,d*.05)-.5)*1.6*sm(14,40,d);
   let prev=[a0,a1];for(const d of [7.4,14,24,38,58,90]){if(d<prev[0])continue;const n=prev[0]<7.4?0:z(prev[0]),m=z(d);
    q(add(X(prev[0]),[0,0,n-.02]),add(Y(prev[1]),[0,0,n-.02]),add(Y(d),[0,0,m-.02]),add(X(d),[0,0,m-.02]),prev[0]<7.4?[.2,.19,.175]:lawn,prev[0]<7.4?5:19,[prev[0],s,d,s+4]);prev=[d,d]}
   if(s>=16){// pale kerb setts
    q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.35,.1),at(s,e*6.35,.1),wall,18,[s,0,s+4,.3]);q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.05,-.02),at(s,e*6.05,-.02),wall,18,[s,.1,s+4,0])}
  }
  // clipped hedge, then lanterns along it
  for(let s=20;s<A.gate-12;s+=6){const F=frame(s,e*8.7);if(s%30!==26&&s%30!==2){const pr=[[-.5,-.1],[-.6,.5],[-.52,.94],[-.27,1.12],[.27,1.12],[.52,.94],[.6,.5],[.5,-.1]],c=[.062,.105,.058],H=(v,i)=>F(pr[i][0]*(1+.14*(hsh(s+v*3,i)-.5)),v,pr[i][1]*(1+.07*(hsh(i,s+v*5)-.5)));
   for(let v=0;v<5.6;v+=1.14)for(let i=0;i<7;i++)K.q(H(v,i),H(v+1.14,i),H(v+1.14,i+1),H(v,i+1),c,26);for(const v of [0,5.7])K.q(F(-.5,v,1),F(.5,v,1),F(.55,v,-.1),F(-.55,v,-.1),c,26)}}
  for(let i=0;i<120;i++){const s=-6+i*3.3+hsh(i,e+70)*3,x=e*(62+hsh(i,e+71)*34);if(e>0&&s>90&&s<190&&abs(x)<72)continue;const p=at(s,x),h=12+hsh(i,e+72)*20;if(abs(s-318)<14&&abs(x)<66)continue;treeCard(p[0],p[1],p[2]-.4,h,hsh(i,e+73)<.5?'red':'fir',mul([.4,.52,.56],.6+.4*hsh(i,e+74)))}
  for(let s=e>0?38:26;s<A.gate-8;s+=24)lantern(frame(s,e*7.15),0,0,3.5,1.15,15);
  // specimen trees on the grass
  for(let i=0;i<26;i++){const s=26+hsh(i,e*3+9)*(A.gate-30),x=e*(17+hsh(i,21+e)*62),p=at(s,x),big=hsh(i,33+e)<.55,h=big?24+hsh(i,4)*17:10+hsh(i,5)*8;
   if(e>0&&s>70&&s<215&&abs(x)>26)continue;if(e<0&&s>170&&s<300&&abs(x)>28)continue;
   const tc=mul([.42,.54,.56],.75+.4*hsh(i,8));if(big){trunk(p[0],p[1],p[2],h*.86,.55+hsh(i,6)*.5);crown(p[0],p[1],p[2],h*.9,tc,.2)}else treeCard(p[0],p[1],p[2]-.6,h,'fir',tc)}
 }
 // two houses of the Academy across the grass, in the brick, stone and slate of the quad: mullioned windows, a battlemented parapet, a pointed door
 const slate=[.094,.121,.173],tri=K.tri;
 const hallBlock=(s,x,n,floors,turn)=>{const o=at(s,x),F=frameAt([o[0],o[1],o[2]+1.1],heading(s)+turn),W=5.4,M=[.5,.56,.78],ST=[.36,.33,.27],a=-n/2*W,b=n/2*W,h=floors*3.82;
  const wall=(u0,v0,u1,v1,z0,z1)=>{const L=hypot(u1-u0,v1-v0),m=max(1,round(L/W));for(let i=0;i<m;i++){const f=i/m,g=(i+1)/m;q(F(mix(u0,u1,f),mix(v0,v1,f),z1),F(mix(u0,u1,g),mix(v0,v1,g),z1),F(mix(u0,u1,g),mix(v0,v1,g),z0),F(mix(u0,u1,f),mix(v0,v1,f),z0),M,30,[f*L,z1,g*L,z0])}};
  wall(a,0,b,0,-1.6,h);wall(b,11,a,11,-1.6,h);wall(a,11,a,0,-1.6,h);wall(b,0,b,11,-1.6,h);
  for(const [z,d,t] of [[-1.6,.12,1.7],[3.72,.07,.16],[7.54,.07,.16]])box(F,a-d,-d,z,b+d,11+d,z+t,ST,18,[0,t,1,0]);
  for(let i=0;i<n;i++)for(let j=0;j<floors;j++)for(const v of [0,11]){const u=(i+.5-n/2)*W,z=j*3.82+.95,w=2.2,hh=2.05,lt=hsh(i*3+s+v,j*7)<.58,y=v?11.02:-.02;
   q(F(u-w/2,y,z+hh),F(u+w/2,y,z+hh),F(u+w/2,y,z),F(u-w/2,y,z),[w,hh,(lt?1:0)+(j?2:0)],32,[0,hh,w,0]);box(F,u-w/2-.15,v?11:-.18,z-.16,u+w/2+.15,v?11.18:0,z,ST,18,[0,.16,1,0]);box(F,u-w/2-.25,v?11:-.16,z+hh+.12,u+w/2+.25,v?11.16:0,z+hh+.22,ST,18,[0,.1,1,0])
   if(lt&&!v&&j===0)lamp(F(u,-1.6,z+1),[1,.7,.42],.25,6)}
  box(F,a-.2,-.2,h,b+.2,11.2,h+.45,ST,18,[0,.45,1,0]);for(let u=a;u<b-.5;u+=1.4)for(const v of [-.2,10.8])box(F,u,v,h+.45,u+.8,v+.4,h+1.05,ST,18,[0,.6,1,0]);
  for(const [e0,e1] of [[-.1,5.5],[11.1,5.5]])q(F(a+.3,e0,h+.3),F(b-.3,e0,h+.3),F(b-.3,e1,h+4.2),F(a+.3,e1,h+4.2),M,31,[a,0,b,6.9]);
  for(const u of [a+.3,b-.3])q(F(u,-.1,h+.3),F(u,11.1,h+.3),F(u,5.5,h+4.2),F(u,5.5,h+4.2),M,30,[0,h+4.2,11,h]);
  for(let i=1;i<n;i+=3){const u=(i-n/2)*W;box(F,u-.5,4.6,h+2,u+.5,6,h+6.2,M,30,[0,4,1,0])}
  for(let i=0;i<n;i+=2){const u=(i+.5-n/2)*W;lamp(F(u,-2.5,2.6),[1,.66,.36],.7,11);}
  const u0=(floor(n/2)+.5-n/2)*W;box(F,u0-1.25,-.25,-.2,u0+1.25,0,3.1,ST,18,[0,3.3,2.5,0]);q(F(u0-.8,-.27,2.5),F(u0+.8,-.27,2.5),F(u0+.8,-.27,-.2),F(u0-.8,-.27,-.2),[.1,.055,.03],0);
  tri(F(u0-.8,-.27,2.5),F(u0+.8,-.27,2.5),F(u0,-.27,3.0),[0,0],[1,0],[.5,1],[.1,.055,.03],0);glow(F(u0-1.5,-.5,2.1),WARM,1.1,260);glow(F(u0+1.5,-.5,2.1),WARM,1.1,260);lamp(F(u0,-2,2.2),[1,.7,.42],.8,10)};
 hallBlock(140,44,11,3,-PI/2);hallBlock(235,-50,8,3,PI/2);
 {// chapel: nave, steep roof, small spire, tall lit window toward the road
  const o=at(318,40),F=frameAt([o[0],o[1],o[2]+.8],heading(318)+PI/2);
  box(F,-5,0,-1,5,22,7,[.5,.46,.4],18,[0,8,10,0]);for(const e of [-1,1])q(F(e*5.5,-.5,6.8),F(e*5.5,22.5,6.8),F(0,22.5,14),F(0,-.5,14),slate,5,[0,0,6,3]);
  tri(F(-5,0,7),F(5,0,7),F(0,0,13.6),[0,7],[10,7],[5,13.6],[.5,.46,.4],18);
  for(let i=0;i<7;i++){const a=-1.5+i*.5,h=i===3?9.6:9.6-abs(i-3)*.75;q(F(a-.2,-.1,h-1),F(a+.2,-.1,h-1),F(a+.2,-.1,3.2),F(a-.2,-.1,3.2),mul([1,.62,.28],.8+.35*hsh(i,2)),7,[.3,.2,.7,.8])}
  lamp(F(0,-5,3),[1,.62,.28],1.4,15);glow(F(0,-1,5.6),[1,.6,.26],4.6,320);
  box(F,-8.6,1,-1,-5,4.6,13,[.5,.46,.4],18,[0,14,3.6,0]);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const c=[[-8.8,.8],[-4.8,.8],[-4.8,4.8],[-8.8,4.8]];tri(F(...c[a],13),F(...c[b],13),F(-6.8,2.8,23),[0,0],[1,0],[.5,2],slate,5)}}
 // ----- the gates -----
 const g=A.gate;
 for(const e of [-1,1]){
  const F=frame(g,e*7.6);box(F,-1.1,-1.1,-.4,1.1,1.1,4.3,wall,18,[0,4.7,2.2,0]);box(F,-1.35,-1.35,4.3,1.35,1.35,4.62,mul(wall,1.2),18,[0,.3,2.7,0]);box(F,-.9,-.9,4.62,.9,.9,4.95,wall,18,[0,.3,1.8,0]);
  for(const [z0,z1,r0,r1] of [[4.95,5.3,.5,.32],[5.3,5.42,.5,.5]])post(F(0,0,z0),F(0,0,z1),r0,[.1,.1,.1],8,r1);post(F(0,0,5.42),F(0,0,6.35),.34,[1.35,1,.58],8,.46,7);post(F(0,0,6.35),F(0,0,6.95),.62,[.07,.08,.08],8,.03);
  glow(F(0,0,5.9),WARM,2.7,420);lamp(F(-e*1.6,-1.8,5.6),[1,.66,.32],2.1,19);lamp(F(-e*1.6,1.9,5.6),[1,.66,.32],1.6,17);
  const G=frame(g,e*6.35);q(G(-.2*e-.95,-1.16,3.1),G(-.2*e+.95+e*1.25,-1.16,3.1),G(-.2*e+.95+e*1.25,-1.16,2.45),G(-.2*e-.95,-1.16,2.45),[1,1,1],6,[0,8/14,1,9/14]);
  // this road only: the same board on the outer face of each pier, for whoever comes up from the town (Keep Up's faces the school)
  q(F(.98,1.14,3.02),F(-.98,1.14,3.02),F(-.98,1.14,2.46),F(.98,1.14,2.46),[1,1,1],6,[0,8/14,1,9/14]);
  // curved wing wall and railings
  for(let i=0;i<9;i++){const u=j=>8.7+j*2.6,v=j=>-.045*j*j,a=at(g+v(i),e*u(i)),b=at(g+v(i+1),e*u(i+1)),z=.95;
   q(add(a,[0,0,z]),add(b,[0,0,z]),add(b,[0,0,-.6]),add(a,[0,0,-.6]),wall,18,[i*2.6,z,i*2.6+2.6,-.6]);post(add(a,[0,0,z+.06]),add(b,[0,0,z+.06]),.16,mul(wall,1.2),5);
   for(let j=0;j<9;j++){const p=lerp(a,b,j/9);post(add(p,[0,0,z]),add(p,[0,0,2.35]),.022,[.05,.055,.055],4);post(add(p,[0,0,2.35]),add(p,[0,0,2.6]),.05,[.45,.33,.14],4,.005)}for(const h of [1.2,2.2])post(add(a,[0,0,h]),add(b,[0,0,h]),.025,[.05,.055,.055],4)}
  // open iron leaf, folded back along the drive
  const L=j=>at(g+1.2+j,e*(6.15+j*.14)),iron=[.055,.06,.06];for(let j=0;j<=4.2;j+=.3){const h=3.0+.9*sin(j/4.2*PI*.5);post(add(L(j),[0,0,.15]),add(L(j),[0,0,h]),.025,iron,4);post(add(L(j),[0,0,h]),add(L(j),[0,0,h+.25]),.055,[.5,.36,.15],4,.005);if(j)for(const z of [.3,1.5,2.7])post(add(L(j-.3),[0,0,z]),add(L(j),[0,0,z]),.028,iron,4)}
 }
 // rough grass, brush and young firs where the lawns give out
 for(let i=0;i<150;i++){const e=i%2?1:-1,s=398+hsh(i,81)*56,x=e*(8.4+hsh(i,82)**1.5*34),p=at(s,x);if(s<406&&abs(x)<13)continue;p[2]+=1.4*sm(20,70,abs(x))-.15;const b=hsh(i,83);if(b<.82)treeCard(p[0],p[1],p[2],.6+1.1*hsh(i,84),'fern',mul([.6,.74,.55],.7+.4*hsh(i,85)));else if(abs(x)>17)treeCard(p[0],p[1],p[2]-.3,4+9*hsh(i,84),'fir',mul([.42,.54,.56],.8))}
}

// ----- Summit Gas: the last lights before the pass on the way down, the first on the way home (keep-up/pass.js station(), Keep Up's s 500-590 on its left) -----
const gasSide=(s,e)=>e>0&&s>M.lodge-8-592&&s<M.lodge-8-498;
function summitGas(K){
 const {q,post,box,frameAt,lamp,glow}=K,at=atK,heading=headingK,s0=545,o=at(s0,-25);o[2]=height(M.lodge-8-s0)+.02;const F=frameAt(o,heading(s0)),wh=[.62,.63,.6],red=[.55,.07,.06],dk=[.07,.075,.085];
 const ORANGE=[1,.62,.25],WARM=[1,.8,.52],ICE=[.68,.83,1],STEEL=[.43,.47,.515],hS=height(M.lodge-8-s0);
 // forecourt follows the road edge
 for(let s=500;s<590;s+=5){const d=t=>at(t,-6.25,-.02),f=t=>{const p=at(t,-44);p[2]=hS-.1;return p},m=t=>{const p=at(t,-13);p[2]=mix(height(M.lodge-8-t),hS,.7);return p};q(d(s),d(s+5),m(s+5),m(s),[.2,.2,.205],25);q(m(s),m(s+5),f(s+5),f(s),[.2,.2,.205],25)}
 // kerbed island between the two ways in
 for(let s=527;s<565;s+=2){q(at(s,-7,.16),at(s+2,-7,.16),at(s+2,-9.2,.16),at(s,-9.2,.16),[.6,.74,.64],14);for(const x of [-7,-9.2])q(at(s,x,.17),at(s+2,x,.17),at(s+2,x,-.5),at(s,x,-.5),[.5,.5,.47],5);if(s%4===3){const p=at(s,-8.1,.1);treeCard(p[0],p[1],p[2],1.2,'fern',[.5,.63,.6])}}
 // canopy
 box(F,-7,-9,5.0,5,9,5.75,wh,5);for(const [u0,v0,u1,v1] of [[-7.04,-9.04,-7,9.04],[5,-9.04,5.04,9.04],[-7,-9.04,5,-9],[-7,9,5,9.04]])box(F,u0,v0,5.2,u1,v1,5.55,[1.2,.16,.1],7,[.4,.4,.6,.6]);
 for(const u of [-4,2])for(const v of [-5,5]){box(F,u-.17,v-.17,0,u+.17,v+.17,5,wh,5);}
 for(const u of [-4,2]){box(F,u-.6,-3.6,0,u+.6,3.6,.16,[.5,.5,.47],5);for(const v of [-1.9,1.9]){box(F,u-.32,v-.55,.16,u+.32,v+.55,1.75,wh,5);box(F,u-.34,v-.5,1.25,u+.34,v+.5,1.6,[.75,1.0,1.1],7,[.3,.3,.7,.7]);box(F,u-.33,v-.56,1.75,u+.33,v+.56,2.02,red,5);post(F(u+.35,v+.3,1.4),F(u+.5,v+.45,.4),.03,dk,4)}}
 for(const u of [-5,-1,3])for(const v of [-6,0,6]){box(F,u-.5,v-.5,4.93,u+.5,v+.5,5,[1.25,1.3,1.3],7,[.3,.3,.7,.7]);lamp(F(u,v,4.6),[.86,.96,1],.85,13);glow(F(u,v,4.8),[.75,.85,.95],1.7,330)}
 // store: lit glass front toward the road (u positive), shelves behind
 box(F,-20,-11,-.4,-11,11,4.2,[.46,.44,.4],5);box(F,-20.3,-11.4,4.2,-10.4,11.4,4.75,red,5);q(F(-10.36,-9,4.62),F(-10.36,5,4.62),F(-10.36,5,4.3),F(-10.36,-9,4.3),[1.25,1.1,.8],7,[.4,.4,.6,.6]);
 q(F(-10.96,-9.5,3),F(-10.96,3.5,3),F(-10.96,3.5,.45),F(-10.96,-9.5,.45),[.98,.94,.74],7,[.2,.2,.8,.8]);
 for(let i=0;i<9;i++){const v=-9.3+i*1.45,h=.6+.35*hsh(i,40);q(F(-10.94,v,.45+h*1.4),F(-10.94,v+1.1,.45+h*1.4),F(-10.94,v+1.1,.45),F(-10.94,v,.45),mul([[.35,.1,.08],[.1,.2,.28],[.3,.24,.08],[.12,.24,.12]][i%4],1.1),20)}
 for(let i=0;i<=6;i++)box(F,-11,-9.55+i*2.17,.3,-10.88,-9.45+i*2.17,3.1,dk,5);box(F,-11,-9.6,3,-10.86,3.6,3.15,dk,5);box(F,-11,-9.6,.2,-10.86,3.6,.45,[.3,.3,.3],18,[0,0,13,.3]);
 q(F(-10.95,5.2,3.4),F(-10.95,9.8,3.4),F(-10.95,9.8,-.1),F(-10.95,5.2,-.1),[.22,.23,.25],8);for(let z=.5;z<3.2;z+=.55)post(F(-10.92,5.2,z),F(-10.92,9.8,z),.03,[.12,.12,.13],3);
 lamp(F(-8.6,-3,2.4),[1,.92,.7],1.5,14);glow(F(-10,-3,2.2),[.8,.72,.5],2.6,260);lamp(F(-9.5,7.5,3.8),ORANGE,1.1,11);glow(F(-10.4,7.5,3.9),ORANGE,1.4,280);
 // drinks machines, ice chest, tyres, phone box
 for(const [v,c] of [[4,[.75,.1,.08]],[4.95,[.1,.28,.75]]]){box(F,-10.9,v-.4,0,-10.2,v+.4,1.95,mul(c,.5),5);q(F(-10.18,v-.34,1.85),F(-10.18,v+.34,1.85),F(-10.18,v+.34,.7),F(-10.18,v-.34,.7),c,7,[.3,.3,.7,.7]);glow(F(-9.9,v,1.3),mul(c,.6),.9,160)}
 for(let i=0;i<3;i++)post(F(-10.4,10.5,i*.24),F(-10.4,10.5,i*.24+.22),.36,[.05,.05,.055],10);
 {const A0=(u,v)=>(x,y,z)=>F(u+x,v+y,z);let G=A0(-3,11.6);box(G,-.3,-.25,0,.3,.25,1.5,[.6,.12,.08],5);q(G(.31,-.2,1.4),G(.31,.2,1.4),G(.31,.2,1),G(.31,-.2,1),[1.1,1.1,.95],7,[.3,.3,.7,.7]);post(G(.2,.3,1.2),G(.5,.7,.2),.03,dk,5);glow(G(.5,0,1.2),[.8,.78,.65],1,180);
  G=A0(-10.2,-7.6);box(G,-.45,-1,0,.45,1,1.25,[.7,.74,.78],5);q(G(.46,-.9,1.1),G(.46,.9,1.1),G(.46,.9,.55),G(.46,-.9,.55),[.2,.5,1],7,[.3,.3,.7,.7]);
  G=A0(-10.2,12.4);for(let i=0;i<3;i++)for(let j=0;j<2;j++)post(G(-.3+j*.5,-.6+i*.5,.1),G(-.3+j*.5,-.6+i*.5,.95),.17,[.72,.72,.68],8,.15);for(let i=0;i<=6;i++)post(G(.5,-.95+i*.3,0),G(.5,-.95+i*.3,1.5),.02,STEEL,4);for(const z of [.05,.75,1.5])post(G(.5,-.95,z),G(.5,.85,z),.025,STEEL,4);
  for(const [u,v] of [[-4,-4.6],[2,-4.6],[-4,4.6],[2,4.6]])post(F(u+.9,v,0),F(u+.9,v,.95),.09,[.8,.62,.08],7);for(const [u,v] of [[-1,-8.2],[-1,8.2],[-10,2.9]]){post(F(u,v,0),F(u,v,.85),.26,[.16,.2,.2],10,.28);post(F(u,v,.85),F(u,v,1.02),.3,[.1,.12,.12],10,.1)}
  for(let i=0;i<4;i++)post(F(-13+i*.75,13.4+.3*hsh(i,2),0),F(-13+i*.75,13.4+.3*hsh(i,2),.88),.3,[[.12,.24,.36],[.4,.12,.07],[.12,.24,.36],[.3,.3,.28]][i],11,.3);
  const a=F(5,-9,5.5),b=at(512,-11.5,9);for(let i=0;i<14;i++){const g=t=>{const p=lerp(a,b,t);p[2]-=sin(t*PI)*1.6;return p},p=g(i/14);post(p,g((i+1)/14),.015,dk,3);if(i){glow(add(p,[0,0,-.12]),WARM,.45,240);if(i%3===0)lamp(p,WARM,.7,9)}}
  const L0=F(-6,17,0);post(L0,add(L0,[0,0,7]),.1,STEEL,7,.06);post(add(L0,[0,0,7]),add(L0,[0,0,7.2]),.35,[1.2,1.25,1.25],8,.2,7);glow(add(L0,[0,0,6.9]),ICE,2.6,360);lamp(add(L0,[0,0,6.6]),ICE,1.5,21)}
 // the sign
 const P=frameAt(at(512,-11.5),heading(512));post(P(0,0,-.5),P(0,0,9.5),.16,STEEL,8);post(P(1.1,0,-.5),P(1.1,0,9.5),.16,STEEL,8);box(P,-1.5,-.2,9.2,2.6,.2,11.8,[1.15,.17,.1],7,[.35,.35,.65,.65]);box(P,-1.5,-.2,6.6,2.6,.2,9,[.08,.08,.09],5);
 for(const v of [-.23,.23]){const a=v<0?-1.35:2.45,b=v<0?2.45:-1.35;q(P(a,v,11.6),P(b,v,11.6),P(b,v,9.4),P(a,v,9.4),[1.25,1.2,1.1],6,[0,12/14,1,13/14]);q(P(a,v,8.9),P(b,v,8.9),P(b,v,6.7),P(a,v,6.7),[1.2,1.15,1],6,[0,13/14,1,14/14])}
 glow(P(.5,-.6,10.5),[1,.2,.12],4.2,420);glow(P(.5,-.6,8.2),[.8,.8,.75],2.6,320);lamp(P(.5,-2,8),[1,.6,.45],.9,15);
 PARKED.push({mesh:'suv',paint:'burgundy',p:F(-.9,.6,.02),h:heading(s0),lane:1},{mesh:'sedan',paint:'grey',p:F(-8,-7.2,.02),h:heading(s0)+PI/2,lane:1})
}

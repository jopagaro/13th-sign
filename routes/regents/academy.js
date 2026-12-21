// ---------- Redwood Academy by day: the same building as in Keep Up and in the opening ----------
// schoolGrounds() in ../keep-up/academy.js builds the school as the player walks it: the Lodge Gate, the student car park, the gatehouse, the ranges, Main and
// the clock tower at eleven. It writes into Keep Up's kit, with that road's materials and its lamps; here its surfaces are taken over into this road's kit, one
// by one, in daylight colours. Whatever is changed there changes here as well. The gate stands eight metres behind the start, as on Friday.
const LAWNGREEN=[.62,.74,.42];
// the trees of the school: called by schoolGrounds in Keep Up's names and coordinates
let schoolAt=p=>p;
function trunk(){}
function crown(x,y,z,h){const p=schoolAt([x,y,0]);redwood(p[0],p[1],p[2]-.2,h/.92,.42+h*.012,{n:16,from:.3})}
function treeCard(x,y,z,h){const p=schoolAt([x,y,0]);card(p[0],p[1],p[2]-1,h,'red',mul(NEEDLE,.7+.35*hsh(x,y)))}
function schoolByDay(){
 const o=at(0),T=schoolAt=p=>[p[0]+o[0],p[1]+o[1],p[2]+o[2]],own={...K},Q=own.q,cars=PARKED.length;
 const BRICKS=[.90,.60,.56],STONEDAY=[.90,.83,.71],GILT=[1.25,.92,.42],SL=[.52,.55,.62],day=c=>c.map(v=>sqrt(max(0,v)*2.1)),K3=(uv,m)=>uv.map(v=>v*m);
 const part=(A,B,C,D,u,v)=>lerp(lerp(A,B,u),lerp(D,C,u),v);
 // a window by day: dark glass with the sky in it, and its bars. c = [width, height, flags]: 4 = a white sash window of Main, else stone lights with leading
 function glass(A,B,C,D,[w,h,f]){
  const n=unit(cross(sub(B,A),sub(D,A))),out=mul(n,.02),sash=f>=4,lit=f%2>=1;
  Q(A,B,C,D,lit?[.62,.52,.40]:[.34,.40,.46],7);
  const bar=(u0,v0,u1,v1,c)=>{for(const s of [1,-1]){const m=p=>add(p,mul(out,s));Q(m(part(A,B,C,D,u0,v0)),m(part(A,B,C,D,u1,v0)),m(part(A,B,C,D,u1,v1)),m(part(A,B,C,D,u0,v1)),c,5)}};
  const c=sash?WHITE:STONEDAY,t=(sash?.05:.11)/w,r=(sash?.05:.10)/h,nx=sash?3:max(1,round(w/.62)),ny=sash?4:2;
  for(let i=1;i<nx;i++)bar(i/nx-t/2,0,i/nx+t/2,1,c);for(let j=1;j<ny;j++){const y=sash?j/ny:.36;bar(0,y-r/2,1,y+r/2,c)}
  if(!sash)for(let j=1;j<6;j++)bar(0,j/6-.006,1,j/6+.006,[.3,.3,.32]);else bar(0,.5-r,1,.5+r,c)}
 // the dial: cream, black rim and marks, the hands at eleven
 function dial(A,B,C,D){
  const P=(x,y,d=0)=>{const p=part(A,B,C,D,.5+x*.5,.5-y*.5),n=unit(sub(p,T([-1-23.55,-65,p[2]])));n[2]=0;return add(p,mul(n,d))},N=32;
  for(let i=0;i<N;i+=2){const a=i/N*TAU,b=(i+1)/N*TAU,e=(i+2)/N*TAU;Q(P(0,0,.02),P(sin(a),cos(a),.02),P(sin(b),cos(b),.02),P(sin(e),cos(e),.02),[1.32,1.26,1.08],5)}
  const mark=(a,r0,r1,w,c)=>{const u=[sin(a),cos(a)],v=[cos(a)*w,-sin(a)*w];Q(P(u[0]*r0-v[0],u[1]*r0-v[1],.05),P(u[0]*r0+v[0],u[1]*r0+v[1],.05),P(u[0]*r1+v[0],u[1]*r1+v[1],.05),P(u[0]*r1-v[0],u[1]*r1-v[1],.05),c,5)};
  for(let i=0;i<12;i++)mark(i*TAU/12,.74,.93,i%3?.022:.04,[.2,.2,.23]);mark(-TAU/12,-.12,.52,.045,[.15,.15,.18]);mark(0,-.16,.80,.03,[.15,.15,.18])}
 const kind=c=>c[1]>c[0]&&c[1]>c[2]&&c[1]<.2&&c[1]>.05;
 K.q=(A,B,C,D,c,k=0,uv=[0,0,1,1])=>{
  if(k>=100)return;                                                 // light in the air and mist: not in the morning
  if(k===5&&c[0]<.04&&A[2]<0)return;                                // the forest floor: this road has its own ground
  A=T(A);B=T(B);C=T(C);D=T(D);
  if(k===32)return glass(A,B,C,D,c);if(k===33)return dial(A,B,C,D);
  if(k===30)return Q(A,B,C,D,BRICKS,20,K3(uv,.42));if(k===31)return Q(A,B,C,D,SL,12,K3(uv,.42));
  if(k===18)return Q(A,B,C,D,c[2]>c[0]?mul(STONEDAY,.94):STONEDAY,5,K3(uv,.13));if(k===34)return Q(A,B,C,D,GILT,16);
  if(k===26||kind(c))return Q(A,B,C,D,[.44,.58,.30],5,K3(uv,.5));if(k===7)return Q(A,B,C,D,[.95,.90,.74],5);
  Q(A,B,C,D,k===5&&c[0]>.4?[1.0,.92,.78]:day(c),5,k===5?K3(uv,.2):uv)};
 K.q4=(A,B,C,D,a,b,c,d,col,k)=>{const f=.10+.12*hsh(round(A[0]),round(A[1]));own.q4(T(A),T(B),T(C),T(D),a,b,c,d,[0,f*.5,.1,1],1,[0,0,1])};
 K.post=(P,R,r,c,n=6,r2=r,k=0)=>own.post(T(P),T(R),r,k===34?GILT:day(c),n,r2,5);
 K.lamp=K.glow=()=>{};
 try{schoolGrounds()}finally{Object.assign(K,own);delete K.lamp;delete K.glow}
 // the cars Keep Up parks there: its street cars are the night's; the same places, this road's meshes
 PARKED.splice(cars).forEach((c,i)=>{const q=T(c.p);PARKED.push({mesh:['saloon','offroad','saloon','saloon','offroad'][i%5],paint:PAINTS[['silver','green','grey','black','navy'][i%5]],q,M:mm(tr(q),rz(-c.h)),s:-40})});
}

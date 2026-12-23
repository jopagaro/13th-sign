// ---------- Redwood Academy by day: the same building as in Keep Up and in the opening ----------
// schoolGrounds() in ../keep-up/academy.js builds the school as the player walks it: the Lodge Gate, the student car park, the gatehouse, the ranges, Main and
// the clock tower at eleven. It writes into Keep Up's kit, with that road's materials and its lamps; here its surfaces are taken over into this road's kit, one
// by one, in daylight colours. Whatever is changed there changes here as well.
// Saturday leaves by the other gate: the start is on the avenue just east of the forecourt, in front of Main's east front and the clock tower, and the road
// behind it is the drive the four cars take from the student car park, out of the Lodge Gate, left round the car park wall and up through faculty parking
// (DRIVE in route.js). schoolGrounds({front:true}) builds the front as well; the redwood lane south of the Lodge Gate, Friday's road to the city, is drawn
// a little way so the fork at the gate shows.
// Any day road can use it: schoolByDay({o: world point, X0, Y0: the campus point that stands there, h: heading of campus east in the world, ...schoolGrounds options}).
// It needs this road's kit (K with q/box/post/frame, at, heading, ground) and redwood() and card() for the trees; PARKED, PAINTS and NEEDLE are used if defined.
// With o given it only builds what the options ask for (no flattening, no drive, no avenue planting of this road's own); e.g. Sagittarius, coming up
// to the Front Gates from the east: schoolByDay({o, X0:427.2, Y0:-5.8, h, only:'front', avenue:392, gates:392}).
const LAWNGREEN=[.62,.74,.42];
// the trees of the school: called by schoolGrounds in Keep Up's names and coordinates
let schoolAt=p=>p;
function trunk(){}
function crown(x,y,z,h){const p=schoolAt([x,y,0]);redwood(p[0],p[1],p[2]-.2,h/.92,.42+h*.012,{n:16,from:.3})}
function treeCard(x,y,z,h){const p=schoolAt([x,y,0]);card(p[0],p[1],p[2]-1,h,'red',mul(typeof NEEDLE!=='undefined'?NEEDLE:[.2,.3,.16],.7+.35*hsh(x,y)))}
function schoolByDay(place={}){
 const o=place.o||at(0),X0=place.X0??CAMPUS0[0],Y0=place.Y0??CAMPUS0[1],hE=place.h??heading(0),E=[sin(hE),cos(hE)],N=[-cos(hE),sin(hE)];
 // Keep Up's world (where schoolGrounds draws) to campus, campus to this road
 const T=schoolAt=p=>{const X=SCHOOL.gx-p[0]-X0,Y=SCHOOL.gy+SCHOOL.GY-p[1]-Y0;return [o[0]+X*E[0]+Y*N[0],o[1]+X*E[1]+Y*N[1],p[2]+o[2]]},turn=hE+PI/2,own={...K},cars=typeof PARKED!=='undefined'?PARKED.length:0;
 // place.tone(colour, kind): a road's own light may ask for the school's colours another way (Sagittarius: the front in the last sun); without it they go as they are
 const tone=place.tone,Q=tone?(A,B,C,D,c,k,uv,Nn)=>own.q(A,B,C,D,tone(c,place.stone&&k===place.stone[0]?18:k),k,uv,Nn):own.q;
 // the school stands on one level, and so does the lane below the Lodge Gate as far as it is drawn: the land is laid flat there before the terrain is made
 if(!place.o){const g0=ground,z0=o[2]-.04,box=(v,a,b,f)=>sm(a-f,a,v)*sm(b+f,b,v);
  ground=(x,y)=>{const z=g0(x,y),X=CAMPUS0[0]+y,Y=CAMPUS0[1]-x,w=max(box(X,-85,105,25)*box(Y,-78,58,25),box(X,-14,14,18)*box(Y,-60-(place.lane??90),-60,12));return w>0?mix(z,z0,w):z}}
 const BRICKS=[.66,.40,.34],STONEDAY=[.86,.72,.52],GILT=[1.25,.92,.42],SL=[.52,.55,.62],day=c=>c.map(v=>sqrt(max(0,v)*2.1)),K3=(uv,m)=>uv.map(v=>v*m);
 const part=(A,B,C,D,u,v)=>lerp(lerp(A,B,u),lerp(D,C,u),v);
 // a window by day: dark glass with the sky in it, and its bars. c = [width, height, flags]: 4 = a white sash window of Main, else stone lights with leading
 function glass(A,B,C,D,[w,h,f]){
  const n=unit(cross(sub(B,A),sub(D,A))),out=mul(n,.02),sash=f>=4,lit=f%2>=1;
  Q(A,B,C,D,lit?[.62,.52,.40]:[.34,.40,.46],7);
  const bar=(u0,v0,u1,v1,c)=>{for(const s of [1,-1]){const m=p=>add(p,mul(out,s));Q(m(part(A,B,C,D,u0,v0)),m(part(A,B,C,D,u1,v0)),m(part(A,B,C,D,u1,v1)),m(part(A,B,C,D,u0,v1)),c,5)}};
  const c=sash?WHITE:STONEDAY,t=(sash?.05:.11)/w,r=(sash?.05:.10)/h,nx=sash?3:max(1,round(w/.62)),ny=sash?4:2;
  for(let i=1;i<nx;i++)bar(i/nx-t/2,0,i/nx+t/2,1,c);for(let j=1;j<ny;j++){const y=sash?j/ny:.36;bar(0,y-r/2,1,y+r/2,c)}
  if(!sash)for(let j=1;j<6;j++)bar(0,j/6-.006,1,j/6+.006,[.3,.3,.32]);else bar(0,.5-r,1,.5+r,c)}
 // the dial: cream, black rim and marks, the hands at eleven (place.clock: [hour, minute] for another time of day)
 function dial(A,B,C,D){
  const c0=T([SCHOOL.gx-SCHOOL.tx,SCHOOL.gy+SCHOOL.GY,0]),P=(x,y,d=0)=>{const p=part(A,B,C,D,.5+x*.5,.5-y*.5),n=unit(sub(p,[c0[0],c0[1],p[2]]));n[2]=0;return add(p,mul(n,d))},N=32;
  for(let i=0;i<N;i+=2){const a=i/N*TAU,b=(i+1)/N*TAU,e=(i+2)/N*TAU;Q(P(0,0,.02),P(sin(a),cos(a),.02),P(sin(b),cos(b),.02),P(sin(e),cos(e),.02),[1.32,1.26,1.08],5)}
  const mark=(a,r0,r1,w,c)=>{const u=[sin(a),cos(a)],v=[cos(a)*w,-sin(a)*w];Q(P(u[0]*r0-v[0],u[1]*r0-v[1],.05),P(u[0]*r0+v[0],u[1]*r0+v[1],.05),P(u[0]*r1+v[0],u[1]*r1+v[1],.05),P(u[0]*r1-v[0],u[1]*r1-v[1],.05),c,5)};
  for(let i=0;i<12;i++)mark(i*TAU/12,.74,.93,i%3?.022:.04,[.2,.2,.23]);
  // place.hands (an array): the hands are left to the road, which turns them with the story's clock; each dial gives its face, P(x, y, out) (x right, y up, -1..1)
  if(Array.isArray(place.hands)){place.hands.push({P});return}
  const [hh,mm]=(typeof place.clock==='function'?place.clock():place.clock)||[11,0];mark((hh%12+mm/60)/12*TAU,-.12,.52,.045,[.15,.15,.18]);mark(mm/60*TAU,-.16,.80,.03,[.15,.15,.18])}
 const kind=c=>c[1]>c[0]&&c[1]>c[2]&&c[1]<.2&&c[1]>.05;
 K.q=(A,B,C,D,c,k=0,uv=[0,0,1,1])=>{
  if(k>=100)return;                                                 // light in the air and mist: not in the morning
  if(k===5&&c[0]<.04&&A[2]<0)return;                                // the forest floor: this road has its own ground
  // set down on another road (place.o) the land is not laid flat: a wall or pier standing on the campus floor goes down to the road's own ground
  // wherever that is lower (Sagittarius: the estate wall at the Front Gates stood in the air over the falling hillside)
  const foot=place.o&&max(A[2],B[2],C[2],D[2])>.25?[A,B,C,D].map(p=>p[2]<.02):null;
  A=T(A);B=T(B);C=T(C);D=T(D);
  if(foot&&foot.some(f=>f))[A,B,C,D].forEach((p,i)=>{if(foot[i])p[2]=min(p[2],ground(p[0],p[1])-.25)});
  // place.stone: [k, metres per tile] for the stone of the piers, walls and trim where this road's light has a cut-stone material (they were flat untextured slabs)
  if(k===6)return own.q(A,B,C,D,c,6,uv);   // fix-approaches: the Front Gates' name boards (../shared/gates.js) in the page's own sign picture (place.sign)
  if(k===18&&place.stone)return Q(A,B,C,D,c[2]>c[0]?mul(STONEDAY,.94):STONEDAY,place.stone[0],K3(uv,1/place.stone[1]));
  if(k===32)return glass(A,B,C,D,c);if(k===33)return dial(A,B,C,D);
  if(k===30)return Q(A,B,C,D,BRICKS,20,K3(uv,.42));if(k===31)return Q(A,B,C,D,SL,12,K3(uv,.42));
  if(k===18)return Q(A,B,C,D,c[2]>c[0]?mul(STONEDAY,.94):STONEDAY,5,K3(uv,.13));if(k===34)return Q(A,B,C,D,GILT,16);
  if(k===26||kind(c))return Q(A,B,C,D,[.44,.58,.30],5,K3(uv,.5));if(k===7)return Q(A,B,C,D,[.95,.90,.74],5);
  Q(A,B,C,D,k===5&&c[0]>.4?[1.0,.92,.78]:day(c),5,k===5?K3(uv,.2):uv)};
 K.q4=(A,B,C,D,a,b,c,d,col,k)=>{const f=.10+.12*hsh(round(A[0]),round(A[1]));own.q4(T(A),T(B),T(C),T(D),a,b,c,d,[0,f*.5,.1,1],1,[0,0,1])};
 K.post=(P,R,r,c,n=6,r2=r,k=0)=>{const col=k===34?GILT:day(c);own.post(T(P),T(R),r,tone?tone(col,5):col,n,r2,5)};
 K.lamp=K.glow=()=>{};
 const TR=typeof TREES!=='undefined';if(TR){TREES.place=T;TREES.defer=true}   // fix-trees: the school's redwoods wait until K is this road's own again (else T is applied twice)
 try{schoolGrounds(place.o?{front:true,...place}:{front:true,split:-118,lane:90,...place})}finally{Object.assign(K,own);delete K.lamp;delete K.glow}
 if(TR)TREES.flush();
 // the cars Keep Up parks there: its street cars are the night's; the same places, this road's meshes. The first two bays are Charlie's and Sebastian's,
 // and their cars are on the road this morning
 if(typeof PARKED!=='undefined')PARKED.splice(cars).forEach((c,i)=>{if(i<2&&!place.o)return;const q=T(c.p);PARKED.push({mesh:['saloon','offroad','saloon','saloon','offroad'][i%5],paint:PAINTS[['silver','green','grey','black','navy'][i%5]],q,M:mm(tr(q),rz(-c.h-turn)),s:-40})});
 // the drive itself, from the Lodge Gate to the start, as the road is drawn
 if(!place.o){carriageway(-128,-14);
  // the avenue goes on to the Front Gates (A.gate): its maples and lamp standards past the ones at the start (places.js, academy), the field behind them
  for(const e of [-1,1]){for(let s=65+(e>0?0:21);s<A.gate-12;s+=42){const p=at(s+hsh(s,e)*3,e*(13.5+hsh(e,s)*1.5));broadleaf(p[0],p[1],ground(p[0],p[1]),13+hsh(s,e+4)*4,hsh(s,e+8)<.35?1:2,{n:64,wide:.40})}
   for(let s=72;s<A.gate-10;s+=28){const F=K.frame(s,e*8);K.post(F(0,0,-.2),F(0,0,.4),.2,IRON,8,.14);K.post(F(0,0,.4),F(0,0,3.5),.06,IRON,6,.05);K.post(F(0,0,3.5),F(0,0,4.0),.14,[.8,.8,.75],6,.22,7);K.post(F(0,0,4),F(0,0,4.3),.27,IRON,6,.03)}
   K.put()}}
}

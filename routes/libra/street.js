// ---------- LIBRA: Beaumont Street, Harbour Heights. The old quarter above the bay, a little after half past seven on a wet October night ----------
// The street runs due west from the turn off the shelf (A.street) to a cross street (ST.end), 10 m between the kerbs, pavements of 3.6 m, house
// fronts on both sides in pale stone: tall floors, iron balconies, slate mansards. Number 13, the Beaumonts', stands on the north side with its back
// to the bay: seven bays, every window of the piano nobile lit, stone steps up to black double doors with brass, deep in a porch between columns,
// lanterns either side, and an awning over the pavement from the kerb to the steps (as ../../beaumont-street/street.js designed it).
// Road metres here (built with this road's line: s along the street, x to the right of the way the car drives, which is north).
// The house's own frame, the one ../../beaumont/beaumont.js is built in: x east, y into the house (north), z up from the hall floor, origin at the middle
// of the front door's threshold. HF() turns it into the world. The door: two leaves, 1.8 m wide (x -0.9 to 0.9), 2.5 m high.
const U11=(a,b)=>[a/1024,11/14+.002,b/1024,12/14-.002];
const ST={end:5084,kerb:5.0,line:8.6,kz:.14,door:9.6,floor:.82};
const HF=(ix,iy,z=0)=>at(A.house-ix,ST.door+iy,ST.floor+z);
// the front doors: how far open (0 shut, 1 open, about 100 degrees), eased toward DOOR.to; the leaves are drawn one group to each of DOOR.n angles
const DOOR={q:0,to:0,n:12,max:1.75};
const doorStep=h=>{DOOR.q=clamp(DOOR.q+clamp(DOOR.to-DOOR.q,-h/1.5,h/1.5))};
const doorShown=i=>min(DOOR.n-1,round(sm(0,1,DOOR.q)*(DOOR.n-1)))!==i;
// stone tints of the fronts
const STONE=[[.66,.63,.57],[.62,.58,.5],[.6,.57,.53],[.64,.6,.55],[.56,.53,.48],[.66,.61,.52]],PALE=[.74,.71,.64];
// lamps of the quarter: the old iron standard with a four-sided lantern (pass.js lantern), warm
function streetLamps(){
 K.group({from:4700,to:5400,far:600},()=>{
  for(let s=4866,i=0;s<ST.end-4;s+=17,i++){const e=i%2?1:-1;if(e>0&&abs(s-A.house)<9)continue;lantern(K.frame(s,e*(ST.kerb+.55)),0,0,3.9,.5,10)}
  // the cross street at the end
  for(const x of [-14,14])lantern(K.frame(ST.end+8,x),0,0,3.9,.5,10)})}
// pavements, kerbs, the corner garden, the cross street at the west end
function pavements(){
 const {q,box,group}=K,PV=[.30,.295,.28],KB=[.42,.41,.39];
 group({from:4700,to:5400,far:700},()=>{
  for(const e of [-1,1]){
   const s0=e>0?4858:4862,ln=s=>e>0?ST.line:ST.line;
   for(let s=s0;s<ST.end;s+=4){const t=min(s+4,ST.end);
    q(at(s,e*ST.kerb,ST.kz),at(t,e*ST.kerb,ST.kz),at(t,e*ln(t),ST.kz),at(s,e*ln(s),ST.kz),PV,18,[s*.5,ST.kerb*.5,t*.5,ST.line*.5]);
    // the kerb: granite, its face down to the road
    q(at(s,e*ST.kerb,ST.kz),at(t,e*ST.kerb,ST.kz),at(t,e*(ST.kerb-.02),-.02),at(s,e*(ST.kerb-.02),-.02),KB,18,[s,.15,t,0]);
    q(at(s,e*(ST.kerb+.3),ST.kz+.003),at(t,e*(ST.kerb+.3),ST.kz+.003),at(t,e*ST.kerb,ST.kz+.003),at(s,e*ST.kerb,ST.kz+.003),mul(KB,1.05),18,[s*.7,0,t*.7,.3])}
   // round the corner at the east end, into the shelf
   const c=s0;q(at(c,e*ST.kerb,ST.kz),at(c,e*ST.line,ST.kz),at(c-.01,e*ST.line,-.3),at(c-.01,e*ST.kerb,-.3),KB,18)}
  // the cross street at the west end: its far pavement and its kerbs
  q(at(ST.end,-26,.01),at(ST.end+16,-26,.01),at(ST.end+16,26,.01),at(ST.end,26,.01),[.13,.135,.15],25);
  q(at(ST.end+12.4,-26,ST.kz),at(ST.end+16,-26,ST.kz),at(ST.end+16,26,ST.kz),at(ST.end+12.4,26,ST.kz),PV,18,[0,0,10,2]);
  for(const e of [-1,1])q(at(ST.end,e*ST.kerb,ST.kz),at(ST.end+2,e*ST.kerb,ST.kz),at(ST.end+2,e*26,ST.kz),at(ST.end,e*26,ST.kz),PV,18,[0,0,10,1]);
  // the corner garden on the north side by the shelf: railings on a low wall, a lamp, two clipped bays and a plane tree
  const G=[[4830,7],[4858,7],[4858,26],[4834,26]];for(let i=0;i<3;i++){const [s,x]=G[i],[t,y]=G[i+1],a=at(s,x,0),b=at(t,y,0);
   q(add(a,[0,0,.62]),add(b,[0,0,.62]),add(b,[0,0,-.3]),add(a,[0,0,-.3]),[.55,.52,.47],18,[0,.9,hypot(t-s,y-x),0]);for(let k=0;k<=hypot(t-s,y-x)/.16;k++){const p=lerp(a,b,k*.16/hypot(t-s,y-x));K.post(add(p,[0,0,.6]),add(p,[0,0,1.55]),.012,[.02,.022,.025],4,.012,35)}
   K.post(add(a,[0,0,1.5]),add(b,[0,0,1.5]),.02,[.02,.022,.025],4,.02,35)}
  q(at(4832,8,.05),at(4857,8,.05),at(4857,25,.05),at(4836,25,.05),[.05,.075,.045],19);
  trunk(...at(4846,16,0),11,.32);crown(...at(4846,16,0),13,[.36,.48,.44],.3);
 })}
// ---------- a house front ----------
// F(u, v, z): u along the street (s), v out of the wall towards the street, z up from the road. o: bays, g (ground floor), fh (floors above),
// tint, lit(i, f), door(i) on the ground floor, balc ('c' continuous on the first floor, 'i' one to each window), seed
function front(e,u0,u1,o){
 const {q,box,post,tri,lamp,glow}=K,F=(u,v,z)=>at(u,e*(ST.line-v),z),W=u1-u0,n=o.bays,edge=.55,bw=(W-2*edge)/n,uc=i=>u0+edge+bw*(i+.5);
 const g=o.g||4.6,fh=o.fh||[3.8,3.4,3.1],ww=o.ww||1.28,c=o.tint||STONE[0],rz=ST.kz,zf=[rz,rz+g];for(const h of fh)zf.push(zf[zf.length-1]+h);const zc=zf[zf.length-1];
 const R=(()=>{let k=o.seed||7;return ()=>((k=Math.imul(k,1103515245)+12345&0x7fffffff)/0x7fffffff)})();
 const lit=o.lit||((i,f)=>R()<.42),wall=(a,b,z0,z1,col=c,kk=18,sc=1)=>q(F(a,0,z1),F(b,0,z1),F(b,0,z0),F(a,0,z0),col,kk,[a*sc,z1*sc,b*sc,z0*sc]);
 const opening=(a,b,z0,z1,flags,d=.22,fc=c)=>{const w=b-a,h=z1-z0;
  q(F(a,0,z1),F(a,-d,z1),F(a,-d,z0),F(a,0,z0),mul(fc,.62),18,[0,z1,d,z0]);q(F(b,-d,z1),F(b,0,z1),F(b,0,z0),F(b,-d,z0),mul(fc,.72),18,[0,z1,d,z0]);
  q(F(a,0,z1),F(b,0,z1),F(b,-d,z1),F(a,-d,z1),mul(fc,.5),18);q(F(a,-d,z0),F(b,-d,z0),F(b,0,z0),F(a,0,z0),mul(fc,.85),18);
  q(F(a,-d,z1),F(b,-d,z1),F(b,-d,z0),F(a,-d,z0),[w,h,flags],32,[0,h,w,0])};
 const rail=(a,b,v,z,h=.95)=>{post(F(a,v,z+h),F(b,v,z+h),.025,[.03,.032,.035],4,.025,35);post(F(a,v,z+.08),F(b,v,z+.08),.018,[.03,.032,.035],4,.018,35);for(let u=a;u<=b+.01;u+=.13)post(F(u,v,z),F(u,v,z+h),.009,[.03,.032,.035],4,.009,35)};
 // ground floor: rusticated, a plinth, tall windows or a door in each bay
 wall(u0,u0+edge,rz,zf[1],mul(c,.86),18,.55);wall(u1-edge,u1,rz,zf[1],mul(c,.86),18,.55);
 for(let i=0;i<n;i++){const m=uc(i),a=m-bw/2,b=m+bw/2,dr=o.door&&o.door(i);
  if(o.skip&&o.skip(i)){continue}
  const hw=dr?.8:ww/2,z0=dr?rz:rz+1.0,z1=rz+g-1.0;
  wall(a,m-hw,rz,zf[1],mul(c,.86),18,.55);wall(m+hw,b,rz,zf[1],mul(c,.86),18,.55);wall(m-hw,m+hw,z1,zf[1],mul(c,.86),18,.55);if(!dr)wall(m-hw,m+hw,rz,z0,mul(c,.86),18,.55);
  if(dr){// a street door: panelled, painted dark, a fanlight over it
   const dc=[[.02,.05,.035],[.06,.015,.015],[.015,.02,.04],[.02,.02,.02]][floor(R()*4)],zt=z1-.8;
   opening(m-hw,m+hw,zt,z1,R()<.5?1:0,.3);q(F(m-hw,-.3,zt),F(m+hw,-.3,zt),F(m+hw,-.3,rz),F(m-hw,-.3,rz),dc,35,[0,0,1.6,zt]);
   for(const s of [-1,1])q(F(m-hw,0,zt),F(m-hw,-.3,zt),F(m-hw,-.3,rz),F(m-hw,0,rz),mul(c,.6),18);q(F(m+hw,-.3,zt),F(m+hw,0,zt),F(m+hw,0,rz),F(m+hw,-.3,rz),mul(c,.66),18);
   box(F,m-hw,-.3,zt-.08,m+hw,-.24,zt,mul(dc,1.4),35);box(F,m+.25,-.31,rz+1.0,m+.3,-.27,rz+1.08,[.55,.38,.14],34)}
  else{opening(m-hw,m+hw,z0,z1,(lit(i,0)?1:0)+4);box(F,m-hw-.1,0,z0-.12,m+hw+.1,.1,z0,mul(c,1.05),18)}
  box(F,m-.17,0,z1-.05,m+.17,.12,z1+.38,mul(c,1.08),18)}                 // keystone
 box(F,u0,0,rz,u1,.08,rz+.5,mul(c,.7),18,[0,0,W,.5]);box(F,u0,0,zf[1]-.22,u1,.14,zf[1],mul(c,1.08),18,[0,0,W,.22]);
 // the floors above
 for(let f=1;f<zf.length-1;f++){const z0=zf[f],z1=zf[f+1],top=f===zf.length-2,zs=z0+(f===1?.12:.55),zh=z1-(top?.55:.75);
  wall(u0,u0+edge,z0,z1);wall(u1-edge,u1,z0,z1);if(o.quoin)for(const [a,b] of [[u0,u0+edge-.1],[u1-edge+.1,u1]])for(let z=z0;z<z1-.2;z+=.62)box(F,a,0,z,b,.05,z+.31,mul(c,1.06),18);
  for(let i=0;i<n;i++){const m=uc(i),a=m-bw/2,b=m+bw/2,hw=ww/2,L=lit(i,f);
   wall(a,m-hw,z0,z1);wall(m+hw,b,z0,z1);wall(m-hw,m+hw,zh,z1);wall(m-hw,m+hw,z0,zs);
   opening(m-hw,m+hw,zs,zh,(L?1:0)+4);
   // surround, a hood on the first floor, a pediment over the middle windows there
   box(F,m-hw-.14,0,zs,m-hw,.06,zh,mul(c,1.08),18);box(F,m+hw,0,zs,m+hw+.14,.06,zh,mul(c,1.08),18);box(F,m-hw-.14,0,zh,m+hw+.14,.08,zh+.18,mul(c,1.1),18);
   if(f===1){box(F,m-hw-.25,0,zh+.26,m+hw+.25,.28,zh+.36,mul(c,1.12),18);if(o.ped&&o.ped(i)){const P=[F(m-hw-.25,.2,zh+.36),F(m+hw+.25,.2,zh+.36),F(m,.2,zh+.95)];tri(...P,[0,0],[1,0],[.5,.6],mul(c,1.1),18);q(F(m-hw-.3,.28,zh+.34),F(m,.28,zh+.98),F(m,0,zh+.98),F(m-hw-.3,0,zh+.34),mul(c,1.2),18);q(F(m,.28,zh+.98),F(m+hw+.3,.28,zh+.34),F(m+hw+.3,0,zh+.34),F(m,0,zh+.98),mul(c,1.2),18)}}
   if(f===1&&o.balc==='i'){box(F,m-hw-.3,0,z0-.12,m+hw+.3,.5,z0+.02,mul(c,1.05),18);rail(m-hw-.26,m+hw+.26,.45,z0+.02,1.0)}
   else if(f>1||o.balc!=='c')box(F,m-hw-.2,0,zs-.08,m+hw+.2,.12,zs,mul(c,1.05),18);
   if(f>1&&o.iron&&!top)rail(m-hw,m+hw,.1,zs,.9)}
  if(f===1&&o.balc==='c'){box(F,u0+.2,0,z0-.14,u1-.2,.85,z0+.02,mul(c,1.05),18);rail(u0+.25,u1-.25,.8,z0+.02,1.02);for(let i=0;i<=n;i++){const u=clamp(u0+edge+bw*i,u0+.4,u1-.4);box(F,u-.1,0,z0-.55,u+.1,.7,z0-.14,mul(c,1.1),18)}}
  if(f>1)box(F,u0,0,z0-.12,u1,.07,z0,mul(c,1.05),18,[0,0,W,.12])}
 // cornice, mansard with a dormer to each bay, chimney stacks at the party walls
 box(F,u0,0,zc-.5,u1,.14,zc-.3,mul(c,1.05),18,[0,0,W,.2]);for(let u=u0+.15;u<u1-.2;u+=.42)box(F,u,0,zc-.3,u+.18,.32,zc-.16,mul(c,1.1),18);box(F,u0-.05,0,zc-.16,u1+.05,.6,zc+.08,mul(c,1.15),18,[0,0,W,.24]);
 const mh=3.1,md=1.5,SL=[.62,.64,.7];q(F(u0,-.1,zc+.08),F(u1,-.1,zc+.08),F(u1,-.1-md,zc+.08+mh),F(u0,-.1-md,zc+.08+mh),SL,31,[u0,0,u1,hypot(md,mh)]);
 q(F(u0,-.1-md,zc+.08+mh),F(u1,-.1-md,zc+.08+mh),F(u1,-9,zc+mh+.9),F(u0,-9,zc+mh+.9),mul(SL,.6),31,[u0,0,u1,8]);
 for(let i=0;i<n;i++){const m=uc(i),dw=ww*.78,dz=zc+.5;box(F,m-dw/2-.12,-1.35,dz,m+dw/2+.12,-.2,dz+1.75,mul(c,.9),18);opening(m-dw/2,m+dw/2,dz+.2,dz+1.5,(R()<.22?1:0)+4,.15);
  q(F(m-dw/2-.2,-.12,dz+1.72),F(m+dw/2+.2,-.12,dz+1.72),F(m+dw/2+.2,-1.4,dz+2.2),F(m-dw/2-.2,-1.4,dz+2.2),SL,31,[0,0,dw,1.4])}
 for(const u of o.chim||[u0+.6,u1-.6]){const zt=zc+mh+1.9+R()*.7;box(F,u-.45,-6,zc,u+.45,-3.6,zt,mul(c,.75),18);box(F,u-.5,-6.05,zt,u+.5,-3.55,zt+.1,mul(c,.9),18);for(let k=0;k<4;k++){const P=F(u-.3+k*.2,-4.8,zt+.1);post(P,add(P,[0,0,.45]),.08,[.32,.2,.15],6,.07,5)}}
 return {F,uc,zf,zc,g,bw}}
// ---------- number 13 ----------
function beaumont(){
 const {q,box,post,tri,lamp,glow,group}=K,u0=A.house-12.1,u1=A.house+12.1,c=PALE;
 let H;group({from:4700,to:5400,far:700},()=>{
  H=front(1,u0,u1,{bays:7,g:5.0,fh:[4.3,3.5,3.1],ww:1.36,tint:c,seed:13,quoin:1,balc:'c',ped:i=>i>=2&&i<=4,lit:(i,f)=>f<=1||f===2&&i%3!==1||f===3&&i%2===0,skip:i=>i===3,iron:1});
 });
 const F=H.F,m=A.house,rz=ST.kz,zl=ST.floor,bw=H.bw,zg=H.zf[1],D=1.0,hw=1.45;
 // the middle bay of the ground floor: the porch, D deep into the house, its mouth hw either side of the door
 group({from:4700,to:5400,far:700},()=>{
  const wall=(a,b,z0,z1,col=mul(c,.86),sc=.55)=>q(F(a,0,z1),F(b,0,z1),F(b,0,z0),F(a,0,z0),col,18,[a*sc,z1*sc,b*sc,z0*sc]);
  wall(m-bw/2,m-hw,rz,zg);wall(m+hw,m+bw/2,rz,zg);wall(m-hw,m+hw,zl+4.1,zg);
  // its sides, its ceiling (coffered), its back wall round the door frame
  for(const s of [-1,1])q(F(m+s*hw,0,zl+4.1),F(m+s*hw,-D,zl+4.1),F(m+s*hw,-D,zl),F(m+s*hw,0,zl),mul(c,s<0?.7:.78),18,[0,4.1,D,0]);
  q(F(m-hw,0,zl+4.1),F(m+hw,0,zl+4.1),F(m+hw,-D,zl+4.1),F(m-hw,-D,zl+4.1),mul(c,.55),18);for(const u of [-.75,0,.75])box(F,m+u-.05,-D,zl+3.98,m+u+.05,0,zl+4.1,mul(c,.7),18);
  const B=(a,b,z0,z1)=>q(F(a,-D,z1),F(b,-D,z1),F(b,-D,z0),F(a,-D,z0),mul(c,.8),18,[a,z1,b,z0]);B(m-hw,m-1.06,zl,zl+4.1);B(m+1.06,m+hw,zl,zl+4.1);B(m-1.06,m+1.06,zl+3.45,zl+4.1);
  // the door frame (black lacquer, as inside), the fanlight over it with the hall's light in it, the brass 13 in the fanlight's bar
  const LQ=[.06,.055,.05];box(F,m-1.06,-D-.1,zl,m-.9,-D+.1,zl+2.62,LQ,35);box(F,m+.9,-D-.1,zl,m+1.06,-D+.1,zl+2.62,LQ,35);box(F,m-1.06,-D-.1,zl+2.5,m+1.06,-D+.1,zl+2.62,LQ,35);
  box(F,m-1.06,-D-.06,zl+3.36,m+1.06,-D+.06,zl+3.45,LQ,35);for(const u of [-1.06,1.06])box(F,m+u-.06,-D-.06,zl+2.62,m+u+.06,-D+.06,zl+3.4,LQ,35);
  q(F(m-.9,-D-.02,zl+3.36),F(m+.9,-D-.02,zl+3.36),F(m+.9,-D-.02,zl+2.62),F(m-.9,-D-.02,zl+2.62),[1.6,1.1,.55],36);
  for(let k=1;k<6;k++){const a=k/6*PI;post(F(m,-D+.03,zl+2.64),F(m-cos(a)*.86,-D+.03,zl+2.64+sin(a)*.66),.012,LQ,4,.012,35)}
  q(F(m+.17,-D+.02,zl+3.34),F(m-.17,-D+.02,zl+3.34),F(m-.17,-D+.02,zl+2.98),F(m+.17,-D+.02,zl+2.98),[1.3,.95,.45],6,U11(640,832));
  // the hanging lantern in the porch
  {const P=F(m,-D*.5,zl+3.3);post(F(m,-D*.5,zl+4.1),P,.012,[.05,.05,.05],4,.012,35);post(add(P,[0,0,-.42]),P,.13,[1.6,1.12,.56],4,.13,7);post(add(P,[0,0,-.46]),add(P,[0,0,-.42]),.16,[.4,.3,.12],4,.16,34);glow(add(P,[0,0,-.2]),[1,.7,.36],1.1);lamp(add(P,[0,0,-.3]),[1,.68,.36],.4,5.5)}
  // the landing, running back into the porch, and the four steps down to the pavement
  const ST4=4,R4=(zl-rz)/ST4,TD=.32,LND=.35;
  box(F,m-1.62,-D,rz,m+1.62,LND,zl,mul(c,.95),18,[0,0,3,1]);
  for(let k=1;k<=ST4;k++){const v=LND+TD*(ST4-k+1);box(F,m-1.62,LND,rz+R4*(k-1),m+1.62,v,rz+R4*k,mul(c,.9+k*.03),18,[0,0,3,.4])}
  // the columns either side of the porch's mouth, on pedestals, and the entablature over them
  for(const s of [-1,1]){const u=m+s*1.98;box(F,u-.3,0,rz,u+.3,.62,rz+1.0,mul(c,1.02),18);box(F,u-.34,-.04,rz+1.0,u+.34,.66,rz+1.1,mul(c,1.12),18);
   const P=F(u,.3,rz+1.1),T=F(u,.3,zg+.55);post(P,add(P,[0,0,.18]),.27,mul(c,1.15),12,.25,18);post(add(P,[0,0,.18]),T,.22,mul(c,1.2),14,.19,18);post(T,add(T,[0,0,.22]),.2,mul(c,1.2),12,.28,18);
   // a lantern on an iron standard on the pedestal at the foot of the steps
   const L=F(u,1.95,0);box(F,u-.24,1.7,rz,u+.24,2.2,rz+.72,mul(c,1.0),18);post(add(L,[0,0,rz+.72]),add(L,[0,0,2.55]),.035,[.03,.03,.03],6,.028,35);post(add(L,[0,0,2.55]),add(L,[0,0,2.62]),.05,[.03,.03,.03],4,.14,35);
   post(add(L,[0,0,2.62]),add(L,[0,0,3.0]),.12,[1.7,1.2,.6],4,.16,7);post(add(L,[0,0,3.0]),add(L,[0,0,3.12]),.19,[.03,.03,.03],4,.04,35);glow(add(L,[0,0,2.82]),[1,.7,.36],1.25);lamp(add(L,[0,0,2.9]),[1,.66,.34],.45,7);
   // clipped bay in a black planter against the wall
   const Q=F(m+s*3.1,.4,0);box(F,m+s*3.1-.3,.12,rz,m+s*3.1+.3,.72,rz+.58,[.05,.05,.05],35);K.post(add(Q,[0,0,rz+.58]),add(Q,[0,0,rz+1.45]),.36,[.05,.085,.05],8,.22,26)}
  box(F,m-2.45,0,zg+.77,m+2.45,.72,zg+1.25,mul(c,1.1),18,[0,0,4.9,.5]);box(F,m-2.55,0,zg+1.25,m+2.55,.86,zg+1.42,mul(c,1.2),18,[0,0,5,.2]);
  // uplights at the foot of the front, so the stone shows by night
  for(const u of [-9.9,-6.6,6.6,9.9]){const P=F(m+u,.25,rz+.1);glow(P,[1,.75,.45],.3);lamp(add(P,[0,0,2.2]),[1,.72,.42],.16,4.5)}
  // the house number again, on a brass plate on the wall right of the porch
  q(F(m+2.62,.015,zl+1.32),F(m+2.38,.015,zl+1.32),F(m+2.38,.015,zl+.9),F(m+2.62,.015,zl+.9),[1.25,.92,.45],6,U11(640,832));box(F,m+2.34,0,zl+.86,m+2.66,.012,zl+1.36,[.62,.44,.16],34);
 });
 awning();doors();hall()}
// the awning: over the pavement from the kerb to the steps, dark green canvas on brass poles, 13 on its valance, little lights under it
function awning(){
 const {q,post,lamp,glow,group}=K,m=A.house,hw=1.38,x0=ST.kerb+.25,x1=ST.line-.05,z0=ST.kz+2.62,z1=ST.kz+3.55,CV=[.05,.16,.1],BR=[.62,.44,.16];
 const P=(u,x)=>{const t=(x-x0)/(x1-x0),z=mix(z0,z1,t),a=u/hw;return at(m+u,x,z+.22*(1-a*a))};
 group({from:4700,to:5400,far:500},()=>{
  // the canvas: a shallow barrel over the walk
  for(let i=0;i<8;i++){const a=-hw+2*hw*i/8,b=-hw+2*hw*(i+1)/8;for(let j=0;j<6;j++){const xa=mix(x0,x1,j/6),xb=mix(x0,x1,(j+1)/6);q(P(a,xa),P(b,xa),P(b,xb),P(a,xb),CV,37,[a,xa,b,xb])}}
  // the valance round its kerb end and its sides: a hanging flap with a scalloped hem, and 13 in cream on the front
  const V=(u,x,d)=>add(P(u,x),[0,0,-d]);
  for(let i=0;i<8;i++){const a=-hw+2*hw*i/8,b=-hw+2*hw*(i+1)/8;q(V(a,x0,0),V(b,x0,0),V(b,x0,.3),V(a,x0,.3),mul(CV,.9),37,[a,0,b,.3]);post(V((a+b)/2,x0-.005,.3),V((a+b)/2,x0-.005,.36),.08,mul(CV,.9),5,.01,37)}
  q(V(.22,x0-.012,.03),V(-.22,x0-.012,.03),V(-.22,x0-.012,.29),V(.22,x0-.012,.29),[1,1,1],6,U11(832,1024));
  for(const s of [-1,1])for(let j=0;j<6;j++){const xa=mix(x0,x1,j/6),xb=mix(x0,x1,(j+1)/6);q(V(s*hw,xa,0),V(s*hw,xb,0),V(s*hw,xb,.3),V(s*hw,xa,.3),mul(CV,.8),37,[xa,0,xb,.3])}
  // brass poles at the kerb, the frame along its edges, stays to the wall
  for(const s of [-1,1]){const b=at(m+s*hw,x0+.05,ST.kz),t=V(s*hw,x0+.05,-.02);post(b,t,.032,BR,8,.028,34);post(b,add(b,[0,0,.05]),.06,BR,8,.06,34);post(t,add(t,[0,0,.08]),.04,BR,6,.001,34);
   post(V(s*hw,x0,-.01),V(s*hw,x1,-.01),.016,BR,6,.016,34);post(at(m+s*hw,x1,ST.kz+2.9),V(s*hw,x1-1.2,-.01),.012,BR,4,.012,34)}
  post(V(-hw,x0,-.01),V(hw,x0,-.01),.016,BR,6,.016,34);
  // small lights along its frame inside
  for(const s of [-1,1])for(let j=0;j<4;j++){const p=add(P(s*(hw-.12),mix(x0+.3,x1-.3,j/3)),[0,0,-.06]);glow(p,[1,.76,.45],.22);if(j%2)lamp(add(p,[0,0,-.3]),[1,.72,.42],.18,4)}
  // a red runner on the pavement under it, from the kerb to the foot of the steps
  q(at(m-.62,ST.kerb+.05,ST.kz+.008),at(m+.62,ST.kerb+.05,ST.kz+.008),at(m+.62,ST.line-.35-.32*4,ST.kz+.008),at(m-.62,ST.line-.35-.32*4,ST.kz+.008),[.2,.025,.03],5,[0,0,1.2,3])
 })}
// the front doors: black lacquer leaves with brass plates and pulls, hinged at x ±0.9 of the house frame, swinging into the hall
function doors(){
 const {q,box,group}=K,LQ=[.05,.046,.042],BR=[.34,.24,.09];
 for(let i=0;i<DOOR.n;i++)group({from:4700,to:5400,far:200,hide:()=>doorShown(i)},()=>{
  const a=i/(DOOR.n-1)*DOOR.max;
  for(const sd of [-1,1]){const s=-sd,hx=sd*.9,G=(x,y,z)=>{const dx=x-hx,c=cos(a*sd),sn=sin(a*sd);return HF(hx+dx*c-y*sn*(-1),dx*sn*(-1)*-1+y*c,z)};
   // (the leaf turns about its hinge into the house: the right leaf, sd 1, turns one way, the left the other)
   const L=(x,y,z)=>{const dx=x-hx,ang=-sd*a,c=cos(ang),sn=sin(ang);return HF(hx+dx*c-y*sn,dx*sn+y*c,z)};
   const bx=(x0,y0,z0,x1,y1,z1,col,k)=>{const P=(x,y,z)=>L(x,y,z);
    q(P(x0,y0,z1),P(x1,y0,z1),P(x1,y0,z0),P(x0,y0,z0),col,k);q(P(x1,y1,z1),P(x0,y1,z1),P(x0,y1,z0),P(x1,y1,z0),mul(col,.9),k);
    q(P(x0,y1,z1),P(x0,y0,z1),P(x0,y0,z0),P(x0,y1,z0),mul(col,.8),k);q(P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0),P(x1,y0,z0),mul(col,.8),k);q(P(x0,y1,z1),P(x1,y1,z1),P(x1,y0,z1),P(x0,y0,z1),col,k)};
   bx(hx,0,.006,hx+s*.895,.05,2.494,LQ,35);
   for(const [y0,y1] of [[.05,.058],[-.008,0]]){bx(hx+s*.04,y0,.03,hx+s*.855,y1,.32,BR,34);bx(hx+s*.70,y0,.9,hx+s*.84,y1,1.5,BR,34);
    for(const [z0,z1] of [[.42,.82],[1.6,2.4]]){bx(hx+s*.08,y0,z0,hx+s*.60,y1,z0+.012,BR,34);bx(hx+s*.08,y0,z1,hx+s*.60,y1,z1+.012,BR,34);bx(hx+s*.08,y0,z0,hx+s*.092,y1,z1,BR,34);bx(hx+s*.588,y0,z0,hx+s*.60,y1,z1+.012,BR,34)}}
   for(const y of [.09,-.04])bx(hx+s*.76,y,.95,hx+s*.78,y+(y>0?.03:-.03),1.45,BR,34)}})}
// the entrance hall, as much of it as the open doors show: dark marble, walls in squares of parchment, gold leaf overhead, black lacquer and brass,
// the round table with Mrs. Beaumont's scales on it, the console and the mirror on the east wall, candles; brightly lit
function hall(){
 const {q,box,post,lamp,glow,group}=K,P=(x,y,z)=>HF(x,y,z),HC=3.0,PAR=[.74,.58,.38],MAR=[.11,.065,.045],GLD=[1.05,.68,.24],LQ=[.06,.05,.045],BR=[.9,.62,.24];
 group({from:4700,to:5400,far:160},()=>{
  const Q=(a,b,c,d,col,k=36,uv=[0,0,1,1])=>q(P(...a),P(...b),P(...c),P(...d),col,k,uv);
  Q([-2.1,0,0],[4.5,0,0],[4.5,8,0],[-2.1,8,0],MAR,36,[0,0,6.6,8]);Q([-2.1,8,HC],[4.5,8,HC],[4.5,0,HC],[-2.1,0,HC],GLD,36,[0,0,4,5]);
  // the walls: west, east, north, and the inside of the front either side of the door
  Q([-2.1,0,HC],[-2.1,8,HC],[-2.1,8,0],[-2.1,0,0],mul(PAR,.82),36,[0,0,8,3]);Q([4.5,8,HC],[4.5,0,HC],[4.5,0,0],[4.5,8,0],mul(PAR,.9),36,[0,0,8,3]);
  Q([-2.1,8,HC],[4.5,8,HC],[4.5,8,0],[-2.1,8,0],mul(PAR,.75),36,[0,0,6.6,3]);Q([-2.1,0,HC],[-1.06,0,HC],[-1.06,0,0],[-2.1,0,0],mul(PAR,.7),36);Q([1.06,0,HC],[4.5,0,HC],[4.5,0,0],[1.06,0,0],mul(PAR,.7),36);
  Q([-1.06,0,HC],[1.06,0,HC],[1.06,0,2.62],[-1.06,0,2.62],mul(PAR,.7),36);
  // squares of parchment: dark joints on the walls; lacquer skirting and a brass band under the ceiling
  for(const [x0,y0,x1,y1] of [[-2.1,0,-2.1,8],[4.5,0,4.5,8],[-2.1,8,4.5,8]]){const L=hypot(x1-x0,y1-y0),nx=x0===x1?(x0<0?.01:-.01):0,ny=y0===y1&&y0>4?-.01:0;
   for(let t=.62;t<L;t+=.62){const x=mix(x0,x1,t/L),y=mix(y0,y1,t/L);Q([x+nx,y+ny,HC-.1],[x+nx+(x0===x1?0:.012),y+ny+(x0===x1?.012:0),HC-.1],[x+nx+(x0===x1?0:.012),y+ny+(x0===x1?.012:0),.14],[x+nx,y+ny,.14],mul(PAR,.45))}
   for(let z=.62;z<HC-.1;z+=.62)Q([x0+nx,y0+ny,z+.006],[x1+nx,y1+ny,z+.006],[x1+nx,y1+ny,z],[x0+nx,y0+ny,z],mul(PAR,.45));
   Q([x0+nx*2,y0+ny*2,.14],[x1+nx*2,y1+ny*2,.14],[x1+nx*2,y1+ny*2,0],[x0+nx*2,y0+ny*2,0],LQ);Q([x0+nx*2,y0+ny*2,HC-.1],[x1+nx*2,y1+ny*2,HC-.1],[x1+nx*2,y1+ny*2,HC-.14],[x0+nx*2,y0+ny*2,HC-.14],BR)}
  // the opening to the salon at the back, warm light beyond it
  Q([-1.3,7.99,2.8],[2.9,7.99,2.8],[2.9,7.99,0],[-1.3,7.99,0],[1.4,.95,.5]);
  // the round table and the scales; the console under the bronze mirror on the east wall, candles either side
  const T=[1.5,4.1];post(P(T[0],T[1],0),P(T[0],T[1],.7),.1,[.12,.07,.05],8,.07,36);post(P(T[0],T[1],.7),P(T[0],T[1],.76),.62,[.18,.11,.08],16,.62,36);
  post(P(T[0],T[1],.76),P(T[0],T[1],1.4),.02,BR,6,.012,34);post(P(T[0]-.32,T[1],1.4),P(T[0]+.32,T[1],1.4),.008,BR,4,.008,34);for(const e of [-1,1])post(P(T[0]+e*.32,T[1],1.0),P(T[0]+e*.32,T[1],1.02),.17,BR,10,.12,34);
  Q([4.49,1.4,2.55],[4.49,3.6,2.55],[4.49,3.6,1.05],[4.49,1.4,1.05],[.55,.42,.26]);box((u,v,z)=>P(4.5-v,u,z),1.7,0,.78,3.3,.42,.86,LQ,35);
  for(const y of [1.98,3.02]){post(P(4.2,y,.86),P(4.2,y,1.5),.025,BR,6,.02,34);glow(P(4.2,y,1.62),[1,.62,.3],.35)}
  // the stair: brass-railed, curving up on the left toward the landing, dark marble treads, pale risers
  {const C=[-.25,5.5],r0=.85,r1=1.75,N=14;
   const pt=(t,r,z)=>P(C[0]+cos(t)*r,C[1]+sin(t)*r,z);
   for(let i=0;i<N;i++){const a=PI*(1.12-.62*i/N),b=PI*(1.12-.62*(i+1)/N),z=(i+1)*.17;
    q(pt(a,r0,z),pt(a,r1,z),pt(b,r1,z),pt(b,r0,z),[.16,.1,.07],36);q(pt(a,r1,z),pt(a,r0,z),pt(a,r0,z-.17),pt(a,r1,z-.17),mul(PAR,.8),36);
    q(pt(a,r1,0),pt(b,r1,0),pt(b,r1,z),pt(a,r1,z),mul(PAR,.6),36);
    for(const r of [r0+.05,r1-.05]){const m=(a+b)/2;post(pt(m,r,z),pt(m,r,z+.9),.012,BR,5,.012,34);
     post(pt(a,r,z-.085+.9),pt(b,r,z+.085+.9),.025,BR,6,.025,34)}}
   post(pt(PI*1.12,r0+.05,0),pt(PI*1.12,r0+.05,1.0),.05,BR,8,.04,34);post(pt(PI*1.12,r1-.05,0),pt(PI*1.12,r1-.05,1.0),.05,BR,8,.04,34)}
  // the chandelier light; lamps so the inside of the open doors, the threshold and the porch floor are lit from within
  glow(P(.8,3.2,2.55),[1,.78,.45],2.2);lamp(P(0,1.2,1.9),[1,.74,.42],.55,3.6)
 })}
// ---------- the street's houses ----------
function terraces(){
 const N=[[4862,4884,6],[4884,4905,6],[4905,4926,5],[4926,4946,5],[4946,A.house-12.1,6],[A.house+12.1,5010,5],[5010,5032,6],[5032,5056,6],[5056,ST.end,8]];
 const S=[[4866,4888,6],[4888,4910,6],[4910,4934,7],[4934,4956,6],[4956,4978,6],[4978,5000,6],[5000,5020,5],[5020,5042,6],[5042,5062,5],[5062,ST.end,6]];
 K.group({from:4700,to:5400,far:900},()=>{
  N.forEach(([a,b,n],i)=>{front(1,a,b,{bays:n,seed:31+i*7,tint:STONE[i%6],g:4.3+(i%3)*.3,fh:[[3.7,3.3,3.0],[3.6,3.3,3.1],[3.8,3.4,3.0]][i%3],balc:i%2?'c':'i',iron:i%3===0,quoin:i%2,ped:j=>j%2===1&&i%2===0,door:j=>j===(i%2?1:n-2)});K.put()});
  S.forEach(([a,b,n],i)=>{front(-1,a,b,{bays:n,seed:101+i*5,tint:STONE[(i+3)%6],g:4.4+(i%2)*.3,fh:[[3.6,3.3,3.0],[3.8,3.3,3.0],[3.5,3.2,3.0]][i%3],balc:i%3===1?'c':'i',iron:i%2,quoin:i%3===0,ped:j=>j===Math.floor(n/2),door:j=>j===(i%3===2?0:n-2)});K.put()});
  // the ends of the rows: side walls by the shelf, and the end of the street across the cross street
  for(const [e,u] of [[1,4862],[-1,4866]]){const F=(v,d,z)=>at(u,e*(ST.line+d),z);K.q(F(0,0,17.5),F(0,14,19),F(0,14,ST.kz),F(0,0,ST.kz),mul(STONE[2],.8),18,[0,17.5,14,0]);
   const P=(d,z)=>at(u-.02,e*(ST.line+d),z),a=e>0?.5:1.9,b=e>0?1.9:.5;K.q(P(a,3.55),P(b,3.55),P(b,3.05),P(a,3.05),[1,1,1],6,U11(0,640))}
  front(1,ST.end+12.4,ST.end+12.5,{bays:1,seed:3});
 });
 // the house closing the street's end: a front across it, facing east, the cross street in front of it
 K.group({from:4700,to:5400,far:1100},()=>{const F0=K.frameAt(at(ST.end+16,0),heading(ST.end)+PI);front2(F0,-24,24,{bays:13,seed:77,tint:STONE[1]})});
 // houses up the hill behind the south side: two more rows of roofs and lit windows climbing towards the mountain
 K.group({from:4700,to:5400,far:1400,bay:1},()=>{for(let i=0;i<26;i++){const s=4880+hsh(i,301)*190,x=-26-hsh(i,302)*48,p=at(s,x,0),z=QL(p[0],p[1]);if(z-QZ>40)continue;
  const F=K.frameAt([p[0],p[1],z],heading(4900)+PI+(hsh(i,303)-.5)*.3),w=5+hsh(i,304)*4,d=6,h=7+floor(hsh(i,305)*3)*3,c=mul(STONE[i%6],.75);
  K.box(F,-w,-d,-4,w,d,h,c,18,[0,0,2*w,h]);for(const e of [-1,1])K.q(F(-w-.4,e*(d+.5),h-.2),F(w+.4,e*(d+.5),h-.2),F(w+.4,0,h+2.6),F(-w-.4,0,h+2.6),[.12,.13,.16],31,[0,0,2*w,3]);
  for(let f=0;f*3+2.2<h;f++)for(let k=-1;k<=1;k++)if(hsh(i*7+k,f+306)<.5){const u=k*w*.6;K.q(F(u-.6,-d-.03,f*3+2.6),F(u+.6,-d-.03,f*3+2.6),F(u+.6,-d-.03,f*3+1.0),F(u-.6,-d-.03,f*3+1.0),[1.2,1.6,5],32,[0,1.6,1.2,0])}}});
 // the guests' cars and some of the quarter's own at the kerbs (people.js CARS draws the guests'; these are street cars)
 PARKED.push({mesh:'sedan',paint:[.02,.02,.026],s:4946,x:-3.95,turn:0},{mesh:'suv',paint:[.2,.21,.23],s:4931,x:-3.95,turn:0},{mesh:'towncar',paint:[.03,.035,.06],s:5003,x:-3.95,turn:0},{mesh:'sedan',paint:[.43,.42,.4],s:5040,x:3.95,turn:0},{mesh:'sedan',paint:[.12,.01,.02],s:4912,x:3.95,turn:0})}
// a plain front on any frame (u along, v out of the wall, z up): for the house that closes the street
function front2(F0,u0,u1,o){const sv=at;const F=F0;const W=u1-u0,n=o.bays,bw=W/n,c=o.tint,{q,box}=K,zs=[ST.kz,ST.kz+4.4,ST.kz+8,ST.kz+11.3,ST.kz+14.4];
 for(let f=0;f<4;f++){q(F(u0,0,zs[f+1]),F(u1,0,zs[f+1]),F(u1,0,zs[f]),F(u0,0,zs[f]),f?c:mul(c,.85),18,[u0,zs[f+1],u1,zs[f]]);
  for(let i=0;i<n;i++){const m=u0+bw*(i+.5),w=f?1.2:1.4,z0=zs[f]+(f?.6:1.0),z1=zs[f+1]-.75;q(F(m-w/2,.02,z1),F(m+w/2,.02,z1),F(m+w/2,.02,z0),F(m-w/2,.02,z0),[w,z1-z0,(hsh(i,f+o.seed)<.45?1:0)+4],32,[0,z1-z0,w,0]);box(F,m-w/2-.12,0,z1,m+w/2+.12,.1,z1+.16,mul(c,1.1),18)}}
 box(F,u0,0,zs[4]-.1,u1,.55,zs[4]+.15,mul(c,1.12),18);q(F(u0,-.1,zs[4]+.15),F(u1,-.1,zs[4]+.15),F(u1,-1.6,zs[4]+3.2),F(u0,-1.6,zs[4]+3.2),[.62,.64,.7],31,[u0,0,u1,3.4])}
// every lamp, lantern and lit window of the street, built (build.js calls this once Keep Up's pieces are up and the line is this road's)
function buildBeaumont(){pavements();streetLamps();terraces();beaumont()}

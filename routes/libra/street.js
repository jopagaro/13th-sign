// ---------- LIBRA: Beaumont Street, Harbour Heights. Port Aurelia's hill of painted houses over the bay, a little after half past seven on a wet October night ----------
// The street runs due east along the brow of the Heights from the top of the sweep (A.street) to the Belvedere at its end (ST.end), 10 m between the
// kerbs, pavements of 3.6 m; the row houses either side, the lanterns, the plane trees, the street's own cars and the hill round it are the Heights'
// (../shared/heights.js, the same on Friday night from the bridge). Number 13, the Beaumonts', stands on the south side, its back to the bay and the
// bridge: an Italianate mansion of three floors in cream painted stone among the painted wooden fronts, a rusticated ground floor, two bays
// carried up the front, pediments over the piano nobile's windows, a bracketed cornice and a balustrade, every window of the piano nobile lit, stone steps up to black double doors with
// brass, deep in a porch between columns, lanterns either side, and an awning over the pavement from the kerb to the steps (as ../../beaumont-street/
// street.js designed it). Road metres here (built with this road's line: s along the street, x to the right of the way the car drives, which is south).
// The house's own frame, the one ../../beaumont/beaumont.js is built in: x along the front (to the west), y into the house (south), z up from the hall
// floor, origin at the middle of the front door's threshold. HF() turns it into the world. The door: two leaves, 1.8 m wide (x -0.9 to 0.9), 2.5 m high.
const U11=(a,b)=>[a/1024,11/14+.002,b/1024,12/14-.002];
const ST={end:A.house+106,kerb:5.0,line:8.6,kz:.14,door:9.6,floor:.82};
// what of the street's own is drawn: Keep Up's metres (world.js: on the Heights curS is Keep Up's at the plaza; from the bridge too)
const SG={from:4600,to:7400};
const HF=(ix,iy,z=0)=>at(A.house-ix,ST.door+iy,ST.floor+z);
// the front doors: how far open (0 shut, 1 open, about 100 degrees), eased toward DOOR.to; the leaves are drawn one group to each of DOOR.n angles
const DOOR={q:0,to:0,n:12,max:1.75};
const doorStep=h=>{DOOR.q=clamp(DOOR.q+clamp(DOOR.to-DOOR.q,-h/1.5,h/1.5))};
const doorShown=i=>min(DOOR.n-1,round(sm(0,1,DOOR.q)*(DOOR.n-1)))!==i;
// stone tints of the fronts
const STONE=[[.66,.63,.57],[.62,.58,.5],[.6,.57,.53],[.64,.6,.55],[.56,.53,.48],[.66,.61,.52]],PALE=[.74,.71,.64],CREAM=[.98,.91,.76];
// ---------- a house front ----------
// F(u, v, z): u along the street (s), v out of the wall towards the street, z up from the road. o: bays, g (ground floor), fh (floors above),
// tint, lit(i, f), door(i) on the ground floor, balc ('c' continuous on the first floor, 'i' one to each window), seed
function front(e,u0,u1,o){
 const KM=o.k||18,M=k=>k===18?KM:k,q=(A,B,C,D,col,k,uv)=>K.q(A,B,C,D,col,M(k),uv),box=(F,a,b,c_,d,e_,f,col,k,...r)=>K.box(F,a,b,c_,d,e_,f,col,M(k),...r),
  tri=(A,B,C,ua,ub,uc_,col,k)=>K.tri(A,B,C,ua,ub,uc_,col,M(k)),{post,lamp,glow}=K,F=(u,v,z)=>at(u,e*(ST.line-v),z),W=u1-u0,n=o.bays,edge=.55,bw=(W-2*edge)/n,uc=i=>u0+edge+bw*(i+.5);
 const g=o.g||4.6,fh=o.fh||[3.8,3.4,3.1],ww=o.ww||1.28,c=o.tint||STONE[0],rz=ST.kz,zf=[rz,rz+g];for(const h of fh)zf.push(zf[zf.length-1]+h);const zc=zf[zf.length-1];
 const R=(()=>{let k=o.seed||7;return ()=>((k=Math.imul(k,1103515245)+12345&0x7fffffff)/0x7fffffff)})();
 const lit=o.lit||((i,f)=>R()<.42);let wall=(a,b,z0,z1,col=c,kk=18,sc=1)=>q(F(a,0,z1),F(b,0,z1),F(b,0,z0),F(a,0,z0),col,kk,[a*sc,z1*sc,b*sc,z0*sc]);
 const opening=(a,b,z0,z1,flags,d=.22,fc=c)=>{const w=b-a,h=z1-z0;
  q(F(a,0,z1),F(a,-d,z1),F(a,-d,z0),F(a,0,z0),mul(fc,.62),18,[0,z1,d,z0]);q(F(b,-d,z1),F(b,0,z1),F(b,0,z0),F(b,-d,z0),mul(fc,.72),18,[0,z1,d,z0]);
  q(F(a,0,z1),F(b,0,z1),F(b,-d,z1),F(a,-d,z1),mul(fc,.5),18);q(F(a,-d,z0),F(b,-d,z0),F(b,0,z0),F(a,0,z0),mul(fc,.85),18);
  q(F(a,-d,z1),F(b,-d,z1),F(b,-d,z0),F(a,-d,z0),[w,h,flags],32,[0,h,w,0])};
 const rail=(a,b,v,z,h=.95)=>{post(F(a,v,z+h),F(b,v,z+h),.025,[.03,.032,.035],4,.025,35);post(F(a,v,z+.08),F(b,v,z+.08),.018,[.03,.032,.035],4,.018,35);for(let u=a;u<=b+.01;u+=.13)post(F(u,v,z),F(u,v,z+h),.009,[.03,.032,.035],4,.009,35)};
 // ground floor: rusticated, a plinth, tall windows or a door in each bay (o.rust: smooth stone in raised courses with shadowed joints)
 if(o.rust){const w0=wall;wall=(a,b,z0,z1,col=c,kk=18,sc=1)=>{if(z0>=zf[1]-.01||b-a<.05)return w0(a,b,z0,z1,col,kk,sc);w0(a,b,z0,z1,mul(c,.5),kk,sc);
  for(let z=rz+.5;z<z1-.05;z+=.56){const za=max(z,z0),zb=min(z+.48,z1);if(zb>za+.04)box(F,a,0,za,b,.05,zb,mul(c,.9+.06*((z*7.3)%1)),18)}}}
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
   if(o.bayAt&&o.bayAt(i)){wall(a,b,z0,z1);if(f===1)bay(a+.12,b-.12,i);continue}
   wall(a,m-hw,z0,z1);wall(m+hw,b,z0,z1);wall(m-hw,m+hw,zh,z1);wall(m-hw,m+hw,z0,zs);
   opening(m-hw,m+hw,zs,zh,(L?1:0)+4);
   // surround, a hood on the first floor, a pediment over the middle windows there
   box(F,m-hw-.14,0,zs,m-hw,.06,zh,mul(c,1.08),18);box(F,m+hw,0,zs,m+hw+.14,.06,zh,mul(c,1.08),18);box(F,m-hw-.14,0,zh,m+hw+.14,.08,zh+.18,mul(c,1.1),18);
   if(f===1){box(F,m-hw-.25,0,zh+.26,m+hw+.25,.28,zh+.36,mul(c,1.12),18);if(o.ped&&o.ped(i)){const P=[F(m-hw-.25,.2,zh+.36),F(m+hw+.25,.2,zh+.36),F(m,.2,zh+.95)];tri(...P,[0,0],[1,0],[.5,.6],mul(c,1.1),18);q(F(m-hw-.3,.28,zh+.34),F(m,.28,zh+.98),F(m,0,zh+.98),F(m-hw-.3,0,zh+.34),mul(c,1.2),18);q(F(m,.28,zh+.98),F(m+hw+.3,.28,zh+.34),F(m+hw+.3,0,zh+.34),F(m,0,zh+.98),mul(c,1.2),18)}}
   if(f===1&&o.balc==='i'){box(F,m-hw-.3,0,z0-.12,m+hw+.3,.5,z0+.02,mul(c,1.05),18);rail(m-hw-.26,m+hw+.26,.45,z0+.02,1.0)}
   else if(f>1||o.balc!=='c')box(F,m-hw-.2,0,zs-.08,m+hw+.2,.12,zs,mul(c,1.05),18);
   if(f>1&&o.iron&&!top)rail(m-hw,m+hw,.1,zs,.9)}
  if(f===1&&o.balc==='c'){const ba=o.bayAt?uc(1)-bw/2+.1:u0+.2,bb=o.bayAt?uc(n-2)+bw/2-.1:u1-.2;box(F,ba,0,z0-.14,bb,.85,z0+.02,mul(c,1.05),18);rail(ba+.05,bb-.05,.8,z0+.02,1.02);for(let i=o.bayAt?1:0;i<=(o.bayAt?n-1:n);i++){const u=clamp(u0+edge+bw*i,ba+.2,bb-.2);box(F,u-.1,0,z0-.55,u+.1,.7,z0-.14,mul(c,1.1),18)}}
  if(f>1)box(F,u0,0,z0-.12,u1,.07,z0,mul(c,1.05),18,[0,0,W,.12])}
 // cornice, mansard with a dormer to each bay, chimney stacks at the party walls
 if(o.flat){// a deep bracketed cornice: frieze, paired scrolled consoles, dentils, the corona; a stone balustrade over it with a pier to each bay
  box(F,u0,0,zc-1.05,u1,.1,zc-.85,mul(c,1.08),18);box(F,u0,0,zc-.85,u1,.05,zc-.3,mul(c,.97),18);
  for(let u=u0+.25;u<u1-.3;u+=1.05)for(const d of [0,.3]){box(F,u+d,0,zc-.82,u+d+.16,.24,zc-.3,mul(c,1.12),18);box(F,u+d,0,zc-.42,u+d+.16,.62,zc-.24,mul(c,1.16),18)}
  for(let u=u0+.1;u<u1-.12;u+=.22)box(F,u,0,zc-.3,u+.11,.2,zc-.2,mul(c,1.1),18);
  box(F,u0-.12,0,zc-.24,u1+.12,.82,zc+.02,mul(c,1.2),18,[0,0,W,.26]);box(F,u0-.14,0,zc+.02,u1+.14,.86,zc+.1,mul(c,1.0),18);
  box(F,u0,-.1,zc+.1,u1,.45,zc+.32,mul(c,1.05),18);for(let u=u0+.25;u<u1-.2;u+=.27){if(((u-u0-edge)%bw+bw)%bw<.3)continue;post(F(u,.18,zc+.32),F(u,.18,zc+.92),.075,mul(c,1.12),6,.055,KM)}
  for(let i=0;i<=n;i++){const u=clamp(u0+edge+bw*i,u0+.3,u1-.3);box(F,u-.22,-.1,zc+.1,u+.22,.5,zc+1.05,mul(c,1.08),18);if(i===0||i===n||i===(n>>1)||i===(n>>1)+1)post(F(u,.2,zc+1.17),F(u,.2,zc+1.62),.17,mul(c,1.15),8,.07,KM)}
  box(F,u0,-.1,zc+.92,u1,.5,zc+1.05,mul(c,1.15),18,[0,0,W,.13]);box(F,u0,-12,zc+.08,u1,-.1,zc+.12,[.16,.15,.15],78);
  for(const u of o.chim||[u0+.6,u1-.6]){const zt=zc+2.4+R()*.5;box(F,u-.45,-6,zc,u+.45,-3.6,zt,mul(c,.85),18);box(F,u-.5,-6.05,zt,u+.5,-3.55,zt+.12,mul(c,1.05),18);for(let k=0;k<4;k++){const P=F(u-.3+k*.2,-4.8,zt+.12);post(P,add(P,[0,0,.45]),.08,[.32,.2,.15],6,.07,5)}}
  return {F,uc,zf,zc,g,bw}}
 // the bay: three sides out from the wall over the floors above the ground, a window in each side on each floor, a corbel under it, a cornice on top
 function bay(a,b,i){const bd=.95,ch=.55,P1=[a,0],P2=[a+ch,bd],P3=[b-ch,bd],P4=[b,0],z0=zf[1]-.05,z1=zc-1.1;
  const face=(A_,B_,za,zb,col)=>q(F(A_[0],A_[1],zb),F(B_[0],B_[1],zb),F(B_[0],B_[1],za),F(A_[0],A_[1],za),col,18);
  for(const [A_,B_,k] of [[P1,P2,.8],[P2,P3,1],[P3,P4,.9]]){face(A_,B_,z0,z1,mul(c,k));const du=B_[0]-A_[0],dv=B_[1]-A_[1],L=hypot(du,dv),nu=-dv/L*.03,nv=du/L*.03;
   for(let f=1;f<zf.length-1;f++){const za=zf[f]+.6,zb=zf[f+1]-.65,t0=L>1.2?.14:.2,t1=1-t0,w=L*(t1-t0),h=zb-za,Lt=lit(i,f);
    const A2=[A_[0]+du*t0+nu,A_[1]+dv*t0+nv],B2=[A_[0]+du*t1+nu,A_[1]+dv*t1+nv];
    q(F(A2[0],A2[1],zb),F(B2[0],B2[1],zb),F(B2[0],B2[1],za),F(A2[0],A2[1],za),[w,h,(Lt?1:0)+4],32,[0,h,w,0]);
    const S=(za_,zb_,k2)=>q(F(A2[0]+nu,A2[1]+nv,zb_),F(B2[0]+nu,B2[1]+nv,zb_),F(B2[0]+nu,B2[1]+nv,za_),F(A2[0]+nu,A2[1]+nv,za_),mul(c,k2),18);S(za-.14,za,1.12);S(zb,zb+.16,1.15);
    if(f<zf.length-2)S(zf[f+1]-.12,zf[f+1]+.1,1.08)}}
  // corbel and the bay's own cornice and lid
  const lid=(z,d,col)=>{const p=[[a-d,0],[a+ch-d*.4,bd+d],[b-ch+d*.4,bd+d],[b+d,0]].map(([u,v])=>F(u,v,z));q(p[0],p[1],p[2],p[3],col,18)};
  for(let k=0;k<4;k++){const t=k/3,d=-.25+.25*t;lid(z0-.45*(1-t),d,mul(c,1.0+.05*k))}
  const pr=[[P1,P2],[P2,P3],[P3,P4]];for(const [A_,B_] of pr){const d=.14;q(F(A_[0],A_[1],z1+.55),F(B_[0],B_[1],z1+.55),F(B_[0],B_[1],z1),F(A_[0],A_[1],z1),mul(c,1.05),18)}
  lid(z1+.55,.16,mul(c,1.18));lid(z1+.7,.16,mul(c,1.18));for(const [A_,B_] of pr){q(F(A_[0],A_[1],z1+.7),F(B_[0],B_[1],z1+.7),F(B_[0],B_[1],z1+.55),F(A_[0],A_[1],z1+.55),mul(c,1.2),18)}
  for(let t=0;t<=1.001;t+=1/6){const u=mix(a+ch,b-ch,t);box(F,u-.07,bd-.02,z1+.2,u+.07,bd+.14,z1+.55,mul(c,1.15),18)}}
 box(F,u0,0,zc-.5,u1,.14,zc-.3,mul(c,1.05),18,[0,0,W,.2]);for(let u=u0+.15;u<u1-.2;u+=.42)box(F,u,0,zc-.3,u+.18,.32,zc-.16,mul(c,1.1),18);box(F,u0-.05,0,zc-.16,u1+.05,.6,zc+.08,mul(c,1.15),18,[0,0,W,.24]);
 const mh=3.1,md=1.5,SL=[.62,.64,.7];q(F(u0,-.1,zc+.08),F(u1,-.1,zc+.08),F(u1,-.1-md,zc+.08+mh),F(u0,-.1-md,zc+.08+mh),SL,31,[u0,0,u1,hypot(md,mh)]);
 q(F(u0,-.1-md,zc+.08+mh),F(u1,-.1-md,zc+.08+mh),F(u1,-9,zc+mh+.9),F(u0,-9,zc+mh+.9),mul(SL,.6),31,[u0,0,u1,8]);
 for(let i=0;i<n;i++){const m=uc(i),dw=ww*.78,dz=zc+.5;box(F,m-dw/2-.12,-1.35,dz,m+dw/2+.12,-.2,dz+1.75,mul(c,.9),18);opening(m-dw/2,m+dw/2,dz+.2,dz+1.5,(R()<.22?1:0)+4,.15);
  q(F(m-dw/2-.2,-.12,dz+1.72),F(m+dw/2+.2,-.12,dz+1.72),F(m+dw/2+.2,-1.4,dz+2.2),F(m-dw/2-.2,-1.4,dz+2.2),SL,31,[0,0,dw,1.4])}
 for(const u of o.chim||[u0+.6,u1-.6]){const zt=zc+mh+1.9+R()*.7;box(F,u-.45,-6,zc,u+.45,-3.6,zt,mul(c,.75),18);box(F,u-.5,-6.05,zt,u+.5,-3.55,zt+.1,mul(c,.9),18);for(let k=0;k<4;k++){const P=F(u-.3+k*.2,-4.8,zt+.1);post(P,add(P,[0,0,.45]),.08,[.32,.2,.15],6,.07,5)}}
 return {F,uc,zf,zc,g,bw}}
// ---------- number 13 ----------
function beaumont(){
 const {post,tri,lamp,glow,group}=K,u0=A.house-12.1,u1=A.house+12.1,c=CREAM,q=(A_,B,C,D,col,k,uv)=>K.q(A_,B,C,D,col,k===18?70:k,uv),box=(F,a,b,c_,d,e_,f,col,k,...r)=>K.box(F,a,b,c_,d,e_,f,col,k===18?70:k,...r);
 let H;group({...SG,far:900},()=>{
  H=front(1,u0,u1,{bays:7,g:5.0,fh:[4.3,3.6],ww:1.36,tint:c,seed:13,k:70,rust:1,flat:1,quoin:1,balc:'c',bayAt:i=>i===0||i===6,ped:i=>i>=1&&i<=5,lit:(i,f)=>f<=1||i%3!==1,skip:i=>i===3,iron:1});
 });
 const F=H.F,m=A.house,rz=ST.kz,zl=ST.floor,bw=H.bw,zg=H.zf[1],D=1.0,hw=1.45;
 // the middle bay of the ground floor: the porch, D deep into the house, its mouth hw either side of the door
 group({...SG,far:700},()=>{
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
  // and floodlights in the kerb's lanterns washing the front up to the cornice, warm, so the house reads as the street's grandest by night
  for(const u of [-10.5,-5.2,0,5.2,10.5])for(const z of [6.2,10.4])lamp(F(m+u,2.6,z),[1,.8,.56],.42,7.5)
  // the house number again, on a brass plate on the wall right of the porch
  q(F(m+2.62,.015,zl+1.32),F(m+2.38,.015,zl+1.32),F(m+2.38,.015,zl+.9),F(m+2.62,.015,zl+.9),[1.25,.92,.45],6,U11(640,832));box(F,m+2.34,0,zl+.86,m+2.66,.012,zl+1.36,[.62,.44,.16],34);
 });
 awning();doors();hall()}
// the awning: over the pavement from the kerb to the steps, dark green canvas on brass poles, 13 on its valance, little lights under it
function awning(){
 const {q,post,lamp,glow,group}=K,m=A.house,hw=1.38,x0=ST.kerb+.25,x1=ST.line-.05,z0=ST.kz+2.62,z1=ST.kz+3.55,CV=[.05,.16,.1],BR=[.62,.44,.16];
 const P=(u,x)=>{const t=(x-x0)/(x1-x0),z=mix(z0,z1,t),a=u/hw;return at(m+u,x,z+.22*(1-a*a))};
 group({...SG,far:500},()=>{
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
 for(let i=0;i<DOOR.n;i++)group({...SG,far:200,hide:()=>doorShown(i)},()=>{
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
 group({...SG,far:160},()=>{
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
function buildBeaumont(){beaumont();back13()}
// the rest of number 13: the body of the house behind the front, its back to the bay (seen from Cliff Avenue, from the bridge and from the ferry hall's
// quay): cream painted stone, seven bays, a garden floor under the terrace, the piano nobile's tall windows lit and opening onto a long iron balcony, a balustrade on the roof
function back13(){
 const {post,lamp,glow,group}=K,q=(A_,B,C,D,col,k,uv)=>K.q(A_,B,C,D,col,k===18?70:k,uv),box=(F,a,b,c_,d,e_,f,col,k,...r)=>K.box(F,a,b,c_,d,e_,f,col,k===18?70:k,...r),u0=A.house-12.1,u1=A.house+12.1,c=CREAM,x0=ST.line,x1=ST.line+18,zc=13.04,mh=3.1,W=u1-u0,n=7,bw=(W-1.1)/n,uc=i=>u0+.55+bw*(i+.5);
 const P=(s,x,z)=>at(s,x,z);
 group({...SG,far:2600,bay:1},()=>{
  // the walls: the two ends and the back, down into the garden
  for(const [s,k] of [[u0,.84],[u1,.78]])q(P(s,x0,zc),P(s,x1,zc),P(s,x1,-4),P(s,x0,-4),mul(c,k),18,[x0,zc,x1,-4]);
  q(P(u1,x1,zc),P(u0,x1,zc),P(u0,x1,-4),P(u1,x1,-4),mul(c,.9),18,[u0,zc,u1,-4]);
  // the cornice and the mansard on the back, the roof's flat between the two slopes
  box((u,v,z)=>P(u,x1+v,z),u0-.05,-.2,zc-.45,u1+.05,.55,zc+.08,mul(c,1.12),18,[0,0,W,.5]);
  q(P(u0,x0,zc+.1),P(u1,x0,zc+.1),P(u1,x1,zc+.1),P(u0,x1,zc+.1),[.16,.15,.15],78);
  box((u,v,z)=>P(u,x1+v,z),u0,-.3,zc+.08,u1,.3,zc+.3,mul(c,1.05),18);for(let u=u0+.3;u<u1-.2;u+=.3)post(P(u,x1,zc+.3),P(u,x1,zc+.9),.07,mul(c,1.12),6,.05,70);box((u,v,z)=>P(u,x1+v,z),u0,-.3,zc+.9,u1,.32,zc+1.02,mul(c,1.15),18);
  for(const s of [u0,u1])box((u,v,z)=>P(s,x0+v,z),-.01,0,zc+.08,.01,18,zc+1.02,mul(c,1.0),18);
  // windows: three floors and the dormers; the piano nobile all lit
  for(let i=0;i<n;i++){const m=uc(i);
   for(const [z0,h,L,w] of [[1.3,2.6,i%3===1?1:0,1.3],[5.6,3.6,1,1.5],[9.85,2.3,i%2,1.3],[-2.3,1.9,i%2?0:1,1.1]]){q(P(m+w/2,x1+.03,z0+h),P(m-w/2,x1+.03,z0+h),P(m-w/2,x1+.03,z0),P(m+w/2,x1+.03,z0),[w,h,L+4],32,[0,h,w,0]);
    box((u,v,z)=>P(u,x1+v,z),m-w/2-.15,0,z0+h,m+w/2+.15,.16,z0+h+.2,mul(c,1.1),18);box((u,v,z)=>P(u,x1+v,z),m-w/2-.1,0,z0-.12,m+w/2+.1,.14,z0,mul(c,1.08),18)}
   }
  // the balcony along the piano nobile: a stone shelf on brackets, iron railing, lamps
  box((u,v,z)=>P(u,x1+v,z),u0+.6,0,5.2,u1-.6,1.4,5.45,mul(c,1.05),18,[0,0,W,.25]);for(let u=u0+1;u<u1-.6;u+=1.6)box((u,v,z)=>P(u,x1+v,z),-.12,0,4.6,.12,1.2,5.2,mul(c,1.1),18);
  q(P(u0+.6,x1+1.35,6.45),P(u1-.6,x1+1.35,6.45),P(u1-.6,x1+1.35,5.45),P(u0+.6,x1+1.35,5.45),[.03,.032,.035],80,[0,1,W-1.2,0]);
  for(const k of [-1,0,1]){const p=P(A.house+k*8,x1+.6,7.4);glow(p,[1,.72,.4],.5,1800);lamp(P(A.house+k*8,x1+2.5,6.6),[1,.7,.4],.7,9)}
  // the garden: a terrace of stone at the foot of the back, at the garden floor's level, two lanterns
  box((u,v,z)=>P(u,x1+v,z),u0+1,0,-5,u1-1,4.5,-2.55,mul(c,.85),18,[0,0,W,2]);for(const k of [-1,1])lantern(K.frameAt(P(A.house+k*6,x1+4.2,-2.55),0),0,0,2.4,.6,9)})}

// ---------- AQUARIUS: the Boatyards' buildings, outside (boatyard-buildings, polish wave 4, 23 Dec 2026) ----------
// The user: the garages "look horrible"; "naomi garage is good if its like a ruralish garage". So every building of the yard is built here as an old rural
// boatyard's buildings are: salt-faded paint over lap boards, grey board-and-batten, rusty corrugated iron, patched roofs, windows of small panes with a few
// boarded, sliding doors on their tracks, hand-painted letters on the boards. One kit (bpanel, bwall, bwin, broof, bletters ...), then:
//  - bldNaomi(): Naomi's shop outside (garage.js draws the door, the sign, the neon and everything inside): weathered lap boards in faded barn red, worn
//    white trim, a rusty patched roof with a skylight and a stove's flue, AKIYAMA MOTO painted on the end that faces the lane, the old MACHINE SHOP
//    ghosting through above it, a hoist beam over the loft door at the far end, a lean-to on the back wall with timber, drums and the stove's wood,
//    and a 1950s gas pump by the front corner as decoration
//  - bldShed(): every boat shed of mountain.js (PIER NINE on the shore road, the small shed by it, the seven sheds on the basin's far bank), each one its own:
//    lap boards, board and batten or iron; sliding doors on a track, some run back on a dark inside; numbers painted on the basin's sheds
//  - bldChandlery(): the chandlery on the shore road (s -560), a false-fronted store with a porch, rope, floats and oars outside
//  - the harbormaster's hut at the foot of the float, the bait & coffee shack further along the quay, the fuel dock's hut
//  - bldYard(): the yard's edges (the lead's list): a long lean-to along the fence with a sloop laid up, the paint bay and a boarded workshop, and three
//    shipping containers stacked into a sailmaker's, a rigger's and a welder's shop at the far corner past the cones
//  - on Naomi's: a porch over the bench with a lettered fascia and a climbing rose, the windows lit from inside
// Its own hash (never the page's rnd()), called last in buildRoad, so nothing else on the page moves. mountain.js, garage.js and yard.js call in here with one
// guard line each (logged in docs/polish/CROSS-EDITS.md).
const BB=(a,b)=>hsh(a*2.317+71.3,b*1.071+3.9);
function bbN(x,y){const i=floor(x),j=floor(y),fx=x-i,fy=y-j,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);return mix(mix(BB(i,j),BB(i+1,j),ux),mix(BB(i,j+1),BB(i+1,j+1),ux),uy)}
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const BRR=[.33,.27,.22],BRD=[.22,.18,.15],BGLASS=[.36,.42,.48],BTRIM=[.86,.84,.77],BIRON=[.30,.30,.31],BRUST=[.46,.27,.15],BGALV=[.64,.65,.64],BWOOD=[.56,.52,.46];
// ---- a flat face of a building in a frame F (u, v, z up), from (u0, v0) to (u1, v1) on the ground; its outside on the right going that way.
// P(t, z, e): t metres along it, z up, e out from its face. N: its outward normal
function bpanel(F,u0,v0,u1,v1){const L=hypot(u1-u0,v1-v0),du=(u1-u0)/L,dv=(v1-v0)/L,o=F(u0,v0,0),r=F(u0+dv,v0-du,0),N=unit([r[0]-o[0],r[1]-o[1],0]);
 return {L,F,N,P:(t,z,e=0)=>F(u0+du*t+dv*e,v0+dv*t-du*e,z)}}
// ---- paint and weather. kind: 'lap' painted lap boards, 'batten' board and batten, 'iron' corrugated sheet. paint its colour; fade, peel and grime 0..1
function bscheme(o){return {kind:'lap',paint:BARNRED,wood:BWOOD,peel:.3,fade:.35,grime:.6,seed:1,H:5,...o}}
function bcol(S,t,z,row=0){const sd=S.seed*13.7,n1=bbN(t*1.4+sd,z*2.9+sd),n2=bbN(t*.29-sd,z*.5+sd*.7),rb=BB(row+sd,floor(t/1.3));
 let c=S.paint;const bl=S.bleach||mixc(S.paint,[.80,.78,.74],.55);
 c=mixc(c,bl,clamp(S.fade*(.3+.9*n2)+.25*S.fade*sm(S.H*.4,S.H,z)));                       // salt and sun: the paint goes chalky, most up high
 const p=sm(.64,.72,n1*.62+n2*.38+S.peel*.42-.22+.14*sm(1.0,0,z)+.1*sm(S.H-1,S.H,z));      // peeled to the timber (or rusted through, on iron)
 if(S.peel>0)c=mixc(c,mulc(S.wood,.84+.3*n1),p*min(1,S.peel*2.2));
 c=mulc(c,.92+.15*rb);if(S.kind==='lap'&&rb<.02)c=mixc(c,[.70,.58,.42],.85);             // now and then a board put in new and never painted
 const st=pow(bbN(t*4.1+sd,1.5),5)*sm(S.H*.25,S.H,z);c=mixc(c,S.kind==='iron'?BRUST:[.24,.22,.20],.45*st);   // runs down from the eaves
 const g=S.grime*sm(1.1,.0,z);return mixc(c,[.24,.20,.16],.55*g)}                         // splash and dirt along the foot
// the intervals of [0, L] left when the holes' t-ranges are taken out
function bcut(iv,a,b){const o=[];for(const [x,y] of iv){if(b<=x||a>=y){o.push([x,y]);continue}if(a>x)o.push([x,a]);if(b<y)o.push([b,y])}return o}
// ---- a wall on a panel from zb to zt (or to top(t), a gable), with holes [t0, t1, z0, z1] left open for doors and windows
function bwall(pn,zb,zt,S,holes=[],top=null){const {P,L,N}=pn,k=S.kind;
 const freeIv=(za,zc)=>{let iv=[[0,L]];for(const [a,b,c,d] of holes)if(c<zc-.001&&d>za+.001)iv=bcut(iv,a,b);return iv},topZ=t=>top?top(t):zt,zMax=top?max(top(0),top(L/2),top(L)):zt;
 if(zb<-.3){for(const [a,b] of freeIv(zb,-.3)){const c=mixc(S.paint,[.16,.14,.12],.75);K.q(P(a,-.3,.01),P(b,-.3,.01),P(b,zb,.01),P(a,zb,.01),c,5,[0,0,1,1],N)}zb=-.3}
 if(k==='lap'){const e=.2,Nl=unit([N[0],N[1],-.09]);let row=0;
  for(let z=zb;z<zMax-.001;z+=e,row++){const z1=z+e;
   for(const [a,b] of freeIv(z,z1)){const n=Math.ceil((b-a)/(top?.45:1.3));for(let i=0;i<n;i++){const t0=a+(b-a)*i/n,t1=a+(b-a)*(i+1)/n;let za=min(z1,topZ(t0)),zc=min(z1,topZ(t1));if(za<=z&&zc<=z)continue;za=max(za,z);zc=max(zc,z);
    const v0=row*.16+.002,vt=r=>row*.16+.002+.156*(r-z)/e;
    K.q4(P(t0,za),P(t1,zc),P(t1,z,.018),P(t0,z,.018),[t0,vt(za)],[t1,vt(zc)],[t1,v0],[t0,v0],[bcol(S,t0,za,row),bcol(S,t1,zc,row),bcol(S,t1,z,row),bcol(S,t0,z,row)],13,Nl)}}}
  return}
 // board and batten, or iron: in columns (boards 0.3 m, sheets 0.76 m) and lifts of at most 1.6 m
 const cw=k==='iron'?.76:1.2,lift=1.6,zs=[zb];   // lifts break at every hole's sill and head too, so the wall under and over an opening is there
 {const cut=[...holes.flatMap(h=>[h[2],h[3]]).filter(z=>z>zb+.01&&z<zMax-.01)].sort((a,b)=>a-b);let z=zb;while(z<zMax-.001){const nx=cut.find(c=>c>z+.01);z=min(z+lift,nx??1e9,zMax);zs.push(z)}}
 for(let li=0;li+1<zs.length;li++){const z=zs[li],z1=zs[li+1];
  for(const [a,b] of freeIv(z,z1)){const n=Math.ceil((b-a)/cw);for(let i=0;i<n;i++){const t0=a+(b-a)*i/n,t1=a+(b-a)*(i+1)/n;let za=min(z1,topZ(t0)),zc=min(z1,topZ(t1));if(za<=z&&zc<=z)continue;za=max(za,z);zc=max(zc,z);
   const cs=[[t0,za],[t1,zc],[t1,z],[t0,z]].map(([t,zz])=>{let c=bcol(S,t,zz,floor(t/cw));if(k==='iron'&&BB(floor(t/cw),S.seed)<.06)c=mixc(c,BGALV,.7);return c});   // a sheet put in new
   if(k==='iron'){const cs_=S.cs||1;K.q4(P(t0,za),P(t1,zc),P(t1,z),P(t0,z),[t0*cs_,za-zb],[t1*cs_,zc-zb],[t1*cs_,z-zb],[t0*cs_,z-zb],cs,26,N)}
   else K.q4(P(t0,za),P(t1,zc),P(t1,z),P(t0,z),[za,t0*.53],[zc,t1*.53],[z,t1*.53],[z,t0*.53],cs,13,N)}}}
 if(k==='batten')for(let t=.3;t<L-.05;t+=.3){let iv=[[zb,topZ(t)]];for(const [a,b,c,d] of holes)if(t>a-.04&&t<b+.04)iv=bcut(iv,c,d);
  for(const [za,zc] of iv){if(zc-za<.05)continue;const c0=mulc(bcol(S,t,za),.9),c1=mulc(bcol(S,t,zc),.9);
   K.q4(P(t-.04,zc,.025),P(t+.04,zc,.025),P(t+.04,za,.025),P(t-.04,za,.025),[0,0],[0,0],[0,0],[0,0],[c1,c1,c0,c0],5,N);
   for(const e of [-1,1])K.q4(P(t+e*.04,zc,.025),P(t+e*.04,zc,0),P(t+e*.04,za,0),P(t+e*.04,za,.025),[0,0],[0,0],[0,0],[0,0],mulc(c0,.8),5)}}}
// ---- trim: a board along a panel from (t0, z0) to (t1, z1), w wide, d proud
function btrim(pn,t0,z0,t1,z1,w,c,d=.03,k=5){const {P,N}=pn,dt=t1-t0,dz=z1-z0,l=hypot(dt,dz)||1,nt=-dz/l*w/2,nz=dt/l*w/2;
 K.q(P(t0+nt,z0+nz,d),P(t1+nt,z1+nz,d),P(t1-nt,z1-nz,d),P(t0-nt,z0-nz,d),c,k,[0,0,1,1],N);
 K.q(P(t0+nt,z0+nz,d),P(t1+nt,z1+nz,d),P(t1+nt,z1+nz,0),P(t0+nt,z0+nz,0),mulc(c,.85),k);K.q(P(t0-nt,z0-nz,d),P(t1-nt,z1-nz,d),P(t1-nt,z1-nz,0),P(t0-nt,z0-nz,0),mulc(c,.7),k)}
// a weathered trim colour: chalky, flaking here and there to the grey wood
const btc=(c,i,j=0)=>{const n=BB(i,j);return n<.22?mixc(c,BWOOD,.55):mulc(c,.9+.14*n)};
// ---- a window: centred t, sill at z0, w by h; panes nx by ny; glass back in the wall's depth. o.board: a pane index boarded over; o.broke: one dark
function bwin(pn,t,z0,w,h,o={}){const {P,N}=pn,tr=o.trim||BTRIM,d=o.depth??.1,a=t-w/2,b=t+w/2,z1=z0+h,nx=o.nx||2,ny=o.ny||3,id=o.id||t*7+z0;
 const rv=mulc(tr,.62);K.q(P(a,z1),P(a,z0),P(a,z0,-d),P(a,z1,-d),rv,5);K.q(P(b,z0),P(b,z1),P(b,z1,-d),P(b,z0,-d),rv,5);K.q(P(a,z1),P(b,z1),P(b,z1,-d),P(a,z1,-d),mulc(rv,.7),5);K.q(P(b,z0),P(a,z0),P(a,z0,-d),P(b,z0,-d),rv,5);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const ta=a+w*i/nx,tb=a+w*(i+1)/nx,za=z0+h*j/ny,zb=z0+h*(j+1)/ny,r=BB(id+i*3.1,j*1.7),n=i+j*nx;
  if(o.board&&(o.board===true||o.board.includes(n))){K.q(P(ta,zb,-d+.03),P(tb,zb,-d+.03),P(tb,za,-d+.03),P(ta,za,-d+.03),mulc([.66,.56,.42],.85+.2*r),11,[ta,zb,tb,za],N);continue}
  if(o.lit&&BB(id+i*1.3,j*2.9+.5)<o.lit*.3){const w_=.5+.4*BB(id,n),hi=[.36*w_,.27*w_,.16*w_],lo=[.15*w_,.11*w_,.07*w_];   // the odd pane with a lamp behind it: warm and dim, brighter low down
   K.q4(P(ta,zb,-d),P(tb,zb,-d),P(tb,za,-d),P(ta,za,-d),[0,0],[0,0],[0,0],[0,0],[lo,lo,hi,hi],19,N);continue}
  if(o.broke===n||r<(o.dark??.06)){K.q(P(ta,zb,-d),P(tb,zb,-d),P(tb,za,-d),P(ta,za,-d),[.05,.05,.05],5,[0,0,1,1],N);continue}
  {const g=o.glass||BGLASS,tn=[g[0]/BGLASS[0],g[1]/BGLASS[1],g[2]/BGLASS[2]],sk=.7+.5*r,top=[.30*sk*tn[0],.35*sk*tn[1],.41*sk*tn[2]],mid=[.11,.12,.13].map((c,q)=>c*tn[q]*(.9+.3*r)),
    in_=o.lit&&BB(id+i*2.3,j*.9+.1)<o.lit?[.17,.13,.09]:[.06,.065,.07];   // the sky in the top of the pane, the dark room below it, a hint of a lit room
   const dg=BB(id+i,j+7)<.5;K.q4(P(ta,zb,-d),P(tb,zb,-d),P(tb,za,-d),P(ta,za,-d),[0,0],[0,0],[0,0],[0,0],[dg?top:mixc(top,mid,.4),dg?mixc(top,mid,.5):top,in_,mixc(mid,in_,.5)],7,N)}}
 for(let i=1;i<nx;i++){const tt=a+w*i/nx;K.q(P(tt-.02,z1,-d+.02),P(tt+.02,z1,-d+.02),P(tt+.02,z0,-d+.02),P(tt-.02,z0,-d+.02),mulc(tr,.95),5,[0,0,1,1],N)}
 for(let j=1;j<ny;j++){const zz=z0+h*j/ny;K.q(P(a,zz+.02,-d+.02),P(b,zz+.02,-d+.02),P(b,zz-.02,-d+.02),P(a,zz-.02,-d+.02),mulc(tr,.95),5,[0,0,1,1],N)}
 const cw=o.casing??.1;btrim(pn,a-cw/2,z0-cw/2,a-cw/2,z1+cw,cw,btc(tr,id,1));btrim(pn,b+cw/2,z0-cw/2,b+cw/2,z1+cw,cw,btc(tr,id,2));btrim(pn,a-cw,z1+cw/2,b+cw,z1+cw/2,cw,btc(tr,id,3));
 // the sill sticks out and sheds the rain: a streak of dirt under each end
 K.box((u,v,z)=>P(v,z,u),-.02,a-cw-.04,z0-.09,.07,b+cw+.04,z0-.02,btc(tr,id,4),5);
 if(o.streak)for(const tt of [a+.05,b-.05]){const c=[.20,.18,.16];K.q4(P(tt-.04,z0-.1,.01),P(tt+.04,z0-.1,.01),P(tt+.02,z0-.1-.6-.5*BB(id,tt),.01),P(tt-.02,z0-.1-.6-.5*BB(id,tt),.01),[0,0],[0,0],[0,0],[0,0],[mixc(c,tr,0),c,mixc(c,[.5,.45,.4],.8),mixc(c,[.5,.45,.4],.8)],5,N)}}
// ---- a dark inside behind an opening: a box d deep, its walls and ceiling dusty dark, a floor
function bdark(pn,a,b,z0,z1,d,c=[.16,.13,.11]){const {P}=pn;K.q(P(a,z1,-d),P(b,z1,-d),P(b,z0,-d),P(a,z0,-d),mulc(c,.6),5);K.q(P(a,z1,0),P(a,z1,-d),P(a,z0,-d),P(a,z0,0),c,5);K.q(P(b,z1,-d),P(b,z1,0),P(b,z0,0),P(b,z0,-d),c,5);
 K.q(P(a,z1,0),P(b,z1,0),P(b,z1,-d),P(a,z1,-d),mulc(c,.7),5);K.q(P(a,z0+.02,-d),P(b,z0+.02,-d),P(b,z0+.02,0),P(a,z0+.02,0),mulc(c,1.3),5,[0,0,1,1],[0,0,1])}
// ---- a door of boards with a Z brace, on a panel, a little proud of the wall (e); t0..t1, z0..z1
function bboards(pn,t0,t1,z0,z1,c,e=.06,o={}){const {P,N}=pn,id=o.id||t0*3+z0;
 const S={kind:'batten',paint:c,wood:BWOOD,peel:o.peel??.35,fade:o.fade??.45,grime:.7,seed:id,H:z1};
 const n=Math.ceil((t1-t0)/.6);for(let i=0;i<n;i++){const a=t0+(t1-t0)*i/n,b=t0+(t1-t0)*(i+1)/n;for(let z=z0;z<z1-.01;z+=1.4){const zz=min(z+1.4,z1);
  K.q4(P(a,zz,e),P(b,zz,e),P(b,z,e),P(a,z,e),[zz,a*.53],[zz,b*.53],[z,b*.53],[z,a*.53],[bcol(S,a,zz),bcol(S,b,zz),bcol(S,b,z),bcol(S,a,z)],13,N)}}
 for(const [a,b] of [[t0,t0],[t1,t1]])K.q(P(a,z1,e),P(a,z0,e),P(a,z0,0),P(a,z1,0),mulc(c,.6),5);
 if(o.brace!==0){const bc=mulc(bcol(S,(t0+t1)/2,(z0+z1)/2),.92),w=.09;for(const z of [z0+.25,z1-.25])K.q(P(t0+.05,z+w,e+.03),P(t1-.05,z+w,e+.03),P(t1-.05,z-w,e+.03),P(t0+.05,z-w,e+.03),bc,5,[0,0,1,1],N);
  const A=[t0+.1,z0+.34],B=[t1-.1,z1-.34];K.q(P(A[0],A[1]+.13,e+.03),P(B[0],B[1]+.03,e+.03),P(B[0],B[1]-.13,e+.03),P(A[0],A[1]-.03,e+.03),bc,5,[0,0,1,1],N)}}
// ---- sliding doors on a track over an opening a..b, height h from z0: o.run how far the first leaf is run back (0..1); o.dark how deep the inside
function bslide(pn,a,b,z0,h,c,o={}){const {P}=pn,w=(b-a)/2,run=o.run||0,e=.12;
 // the track: a steel channel the length of both leaves' travel, hangers on it
 const ta=a-(run>0?w*run+.1:.1),tb=b+.1;K.box((u,v,z)=>P(v,z,u),.02,ta-.2,z0+h+.06,.16,tb+.2,z0+h+.22,BIRON,16);
 for(const [l0,l1] of [[a-w*run,a+w-w*run],[a+w,b]]){bboards(pn,l0,l1,z0+.04,z0+h,c,e,{id:l0*5+c[0]});for(const t of [l0+.3,l1-.3]){K.box((u,v,z)=>P(v,z,u),e,t-.05,z0+h-.15,e+.04,t+.05,z0+h+.14,BIRON,16);K.post(P(t,z0+h+.14,e+.1),P(t,z0+h+.14,e+.16),.07,[.2,.2,.2],8,.07,16)}}
 if(run>0&&o.dark!==0)bdark(pn,a-w*run+w,a+w,z0,z0+h,o.dark||5)}
// ---- a roof slope of corrugated sheet: its eave along u=ua at za, its top along u=ub at zb, from v=va to vb. S.paint the sheets (rusty, galvanised
// or painted), S.sky a list of sheet numbers that are fibreglass skylights. Fascia at the eave, a soffit under the overhang (o.wall: u of the wall)
function broof(F,va,vb,ua,za,ub,zb,S,o={}){const n=Math.ceil((vb-va)/.86),o0=F(ua,va,za),A=sub(F(ua,vb,za),o0),B=sub(F(ub,va,zb),o0);let N=unit(cross(A,B));if(N[2]<0)N=mul(N,-1);
 const sl=hypot(ub-ua,zb-za);
 for(let i=0;i<n;i++){const v0=va+(vb-va)*i/n,v1=va+(vb-va)*(i+1)/n,r=BB(i+S.seed*7,3.3),lap=(i%2)*.012,sky=S.sky&&S.sky.includes(i),
   pm=mixc(S.paint,[.40,.39,.38],.45),base=sky?[.78,.80,.76]:r<.1?BGALV:r<.2?mixc(pm,BRR,.6):mulc(pm,.9+.2*BB(i,S.seed));
  for(let j=0;j<3;j++){const f0=j/3,f1=(j+1)/3,P=(f,v)=>F(mix(ua,ub,f),v,mix(za,zb,f)+lap),col=(f,v)=>{if(sky)return mulc(base,1-.25*sm(.3,0,f));const nn=bbN(v*.6+S.seed,f*3+i*.37);
    const pt=bbN(v*1.7+S.seed*3,f*5+i*1.3),rr=pt>.72?BRD:BRR;return mixc(base,rr,clamp((S.rust??.4)*(.4*nn+.9*sm(.35,0,f)*nn+.25)-.08+.5*sm(.62,.8,pt)))};   // brown-grey rust, darker patches
   K.q4(P(f0,v0),P(f0,v1),P(f1,v1),P(f1,v0),[v0,f0*sl],[v1,f0*sl],[v1,f1*sl],[v0,f1*sl],[col(f0,v0),col(f0,v1),col(f1,v1),col(f1,v0)],sky?16:26,N)}}
 // the fascia board at the eave, and the soffit back to the wall
 const fc=o.fascia||BTRIM,Fz=(u,v,z)=>F(u,v,z);for(let i=0;i<Math.ceil((vb-va)/3);i++){const v0=va+(vb-va)*i/Math.ceil((vb-va)/3),v1=min(vb,v0+3.0001);
  K.q(Fz(ua,v0,za+.02),Fz(ua,v1,za+.02),Fz(ua,v1,za-.2),Fz(ua,v0,za-.2),btc(fc,i,ua),5,[0,0,1,1],sub(F(ua+(ua>ub?1:-1),0,0),F(ua,0,0)))}
 if(o.wall!==undefined){const zw=mix(za,zb,(o.wall-ua)/(ub-ua));K.q(F(ua,va,za-.2),F(ua,vb,za-.2),F(o.wall,vb,zw-.14),F(o.wall,va,zw-.14),[.26,.23,.20],5,[0,0,1,1],[0,0,-1])}}
// a ridge cap along v at (u, z) over two slopes
function bridge(F,va,vb,u,z,c=BGALV,w=.28){for(let v=va;v<vb-.01;v+=3){const v1=min(vb,v+3);for(const e of [-1,1])K.q(F(u,v,z+.06),F(u,v1,z+.06),F(u+e*w,v1,z-.06),F(u+e*w,v,z-.06),mulc(mixc(c,BRUST,.3*BB(v,e)),.9+.1*e),16)}}
// a gutter along v at (u, z) and downpipes at the given v to the ground
function bgutter(F,va,vb,u,z,downs=[],c=[.50,.50,.49]){K.post(F(u,va,z),F(u,vb,z),.07,c,6,.07,16);for(const v of downs){K.post(F(u,v,z),F(u,v,.35),.045,c,6,.045,16);K.post(F(u,v,.35),F(u+(u>0?.3:-.3)*0,v,.08),.045,c,6,.045,16)}}
// ---- hand-painted letters: strokes on a 4 x 6 grid (x y pairs), '|' between strokes. Painted on a panel at t (centre), z (foot), h tall
const BFONT={A:'00 26 40|13 33',B:'00 06 36 45 44 33 03|33 42 41 30 00',C:'45 36 16 05 01 10 30 41',D:'00 06 26 45 41 20 00',E:'40 00 06 46|03 33',F:'00 06 46|03 33',
 G:'45 36 16 05 01 10 30 41 43 23',H:'00 06|40 46|03 43',I:'10 30|20 26|16 36',J:'46 41 30 10 01',K:'00 06|46 03 40',L:'06 00 40',M:'00 06 23 46 40',N:'00 06 40 46',
 O:'10 01 05 16 36 45 41 30 10',P:'00 06 36 45 44 33 03',Q:'10 01 05 16 36 45 41 30 10|22 40',R:'00 06 36 45 44 33 03|23 40',S:'45 36 16 05 04 13 33 42 41 30 10 01',
 T:'06 46|20 26',U:'06 01 10 30 41 46',V:'06 20 46',W:'06 10 23 30 46',X:'06 40|00 46',Y:'06 23 46|23 20',Z:'06 46 00 40',
 0:'10 01 05 16 36 45 41 30 10',1:'15 26 20|10 30',2:'05 16 36 45 44 00 40',3:'05 16 36 45 44 33 13|33 42 41 30 10 01',4:'30 36 02 42',5:'46 06 04 34 43 41 30 10 01',
 6:'45 36 16 05 01 10 30 41 42 33 13 02',7:'06 46 20',8:'13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33',9:'01 10 30 41 45 36 16 05 04 13 33 44',
 '&':'40 05 16 26 35 34 02 01 10 20 43','\u00b7':'22 23','-':'13 33','.':'10 11',"'":'25 26'};
const bglyph=ch=>{const g=BFONT[ch];if(!g)return null;const st=g.split('|').map(s=>s.split(' ').map(p=>[+p[0],+p[1]]));let a=9,b=0;for(const s of st)for(const [x] of s){a=min(a,x);b=max(b,x)}return {st,a,b}};
function bletWidth(text,h){let w=0;const g=h/6;for(const ch of text){if(ch===' '){w+=2.6*g;continue}const G=bglyph(ch);if(G)w+=(G.b-G.a+1.7)*g}return w-1.7*g}
// o.wall: the wall's scheme, so worn paint lets the wall show through; o.wear 0..1; o.w stroke width as a share of h; o.e how far proud
function bletters(pn,text,t,z,h,col,o={}){const {P,N}=pn,g=h/6,r=(o.w||.13)*h/2,e=o.e??.03,W=bletWidth(text,h);let x=t-W/2,i=0;
 for(const ch of text){if(ch===' '){x+=2.6*g;continue}const G=bglyph(ch);if(!G)continue;
  for(const s of G.st)for(let k=0;k<s.length-1;k++){i++;const [a0,b0]=s[k],[a1,b1]=s[k+1];let t0=x+(a0-G.a)*g,z0=z+b0*g,t1=x+(a1-G.a)*g,z1=z+b1*g;const l=hypot(t1-t0,z1-z0)||1,dt=(t1-t0)/l*r,dz=(z1-z0)/l*r;
   t0-=dt;z0-=dz;t1+=dt;z1+=dz;const c=pt=>{if(!o.wall)return col;const w=bcol(o.wall,pt[0],pt[1]),f=clamp((o.wear||0)*(.4+1.1*bbN(pt[0]*1.7+i*.13,pt[1]*2.3)));return mixc(col,w,f)};
   const A=[t0-dz,z0+dt],B=[t1-dz,z1+dt],C=[t1+dz,z1-dt],D=[t0+dz,z0-dt];K.q4(P(A[0],A[1],e),P(B[0],B[1],e),P(C[0],C[1],e),P(D[0],D[1],e),[0,0],[0,0],[0,0],[0,0],[c(A),c(B),c(C),c(D)],o.k||5,N)}
  x+=(G.b-G.a+1.7)*g}}
// a painted board with letters on it, standing proud of a panel: t centre, z foot, w by h; bg its paint
function bboard(pn,t,z,w,h,bg,text,fg,o={}){const {P,N}=pn,e=o.e??.05;K.box((u,v,zz)=>P(v,zz,u),0,t-w/2,z,e,t+w/2,z+h,btc(bg,t,z),5);
 for(const zz of [z+.04,z+h-.04])K.q(P(t-w/2+.04,zz+.025,e+.005),P(t+w/2-.04,zz+.025,e+.005),P(t+w/2-.04,zz-.025,e+.005),P(t-w/2+.04,zz-.025,e+.005),fg,5,[0,0,1,1],N);
 const lh=o.lh||h*.56;let s=lh;while(bletWidth(text,s)>w-.24&&s>.05)s*=.94;bletters(pn,text,t,z+(h-s)/2,s,fg,{e:e+.008,w:o.sw||.15})}
// a barn lamp: an enamel shade on a gooseneck from a wall, a bulb (lit a little by day)
function blamp(pn,t,z,c=[.16,.30,.24]){const {P}=pn;K.post(P(t,z,0),P(t,z+.25,.28),.022,[.18,.18,.19],5,.022,16);K.post(P(t,z+.25,.28),P(t,z+.1,.5),.022,[.18,.18,.19],5,.022,16);
 const o=P(t,z+.06,.5);for(let i=0;i<8;i++){const a0=TAU*i/8,a1=TAU*(i+1)/8;K.q(add(o,[cos(a0)*.05,sin(a0)*.05,.06]),add(o,[cos(a1)*.05,sin(a1)*.05,.06]),add(o,[cos(a1)*.2,sin(a1)*.2,-.06]),add(o,[cos(a0)*.2,sin(a0)*.2,-.06]),c,16)}
 K.post(add(o,[0,0,-.02]),add(o,[0,0,-.1]),.05,[1.6,1.5,1.25],6,.04,19)}
// a drum: steel, painted, rusty at the rims
function bdrum(p,c,tip=0){K.post(p,add(p,[0,0,.88]),.29,c,12,.29,16);for(const z of [.02,.3,.6,.86])K.post(add(p,[0,0,z]),add(p,[0,0,z+.03]),.3,mixc(c,BRUST,.5),12,.3,16);K.post(add(p,[0,0,.88]),add(p,[0,0,.89]),.27,mixc(c,BRUST,.35),12,.01,16)}

// =====================================================================================================================================================
// ===== the boat sheds (mountain.js boatShed calls this): same footprint and frame as before. F: u across the road (x0 the end toward the road or the
// lane, x1 the far end), v along it. o.open: the far end open, o.openRoad: the near end open, o.ghost: the old yard's name on the near end, o.z, o.z0, o.rise
const BSHEDS=[];
function bldShed(s0,s1,x0,x1,H,c,o={}){try{return bldShed0(s0,s1,x0,x1,H,c,o)}catch(e){console.error('buildings.js bldShed',e);const m=(s0+s1)/2;return onG(m,0,0,o.z??height(m)-.02)}}
function bldShed0(s0,s1,x0,x1,H,c,o={}){const sm_=(s0+s1)/2,F=onG(sm_,0,0,o.z??height(sm_)-.02),w=(s1-s0)/2,R=o.rise??w*.55,zb=o.z0??-3,id=BSHEDS.length,big=H>7.5;
 BSHEDS.push({s0,s1,x0,x1});const r=BB(id,s0*.1),kind=o.kind||(big?'lap':['batten','lap','iron','batten','lap','iron','batten','lap','batten'][id%9]);
 const paint=kind==='iron'?(r<.5?BGALV:mulc(c,1.05)):kind==='batten'?(r<.45?[.58,.54,.49]:mulc(c,1.02)):c;
 const num=o.num||(x0>70?String(3+BSHEDS.filter(b=>b.x0>70).length-1):null);
 const S=bscheme({kind,paint,peel:kind==='iron'?.3:.35+.25*BB(id,2),fade:.35+.3*BB(id,3),grime:.75,seed:id+3.7,H,wood:kind==='iron'?BRUST:BWOOD});
 const top=t=>H+R*(1-abs(t-w)/w),TR=btc(BTRIM,id),dw=min(2*w*.62,big?11:7.6),dh=min(H-1.2,big?6.2:4.4);
 // the near and far ends: an opening (open, or sliding doors on it), a small window high in the gable
 const ends=[[bpanel(F,x0,w,x0,-w),o.openRoad,1],[bpanel(F,x1,-w,x1,w),o.open,0]];
 for(const [pn,isOpen,near] of ends){const holes=[],dt0=w-dw/2,dt1=w+dw/2;
  if(isOpen||near||BB(id,7)<.4)holes.push([dt0,dt1,zb-1,dh]);if(R>1.8)holes.push([w-.5,w+.5,H+R*.35,H+R*.35+.8]);
  bwall(pn,zb,H,S,holes,top);
  const gz=H+R*.35;if(R>1.8)bwin(pn,w,gz,1.0,.8,{nx:2,ny:2,id:id*9+near,depth:.08,trim:TR,dark:.2});
  if(holes.length){if(isOpen)bdark(pn,dt0,dt1,0,dh,(x1-x0)-1.5,[.14,.12,.10]);else bslide(pn,dt0,dt1,0,dh,kind==='iron'?[.36,.40,.42]:mulc(paint,.92),{run:BB(id,near+5)<.5?.55+.4*BB(id,8):0,dark:min(6,(x1-x0)-2)});
   btrim(pn,dt0-.07,0,dt0-.07,dh+.12,.14,TR);btrim(pn,dt1+.07,0,dt1+.07,dh+.12,.14,TR);btrim(pn,dt0-.14,dh+.07,dt1+.14,dh+.07,.14,TR)}
  // corner boards and barge boards up the gable
  if(kind!=='iron'){btrim(pn,.07,zb+2,.07,H,.14,TR);btrim(pn,2*w-.07,zb+2,2*w-.07,H,.14,TR)}
  btrim(pn,-.35,H-.12,w,H+R+.04,.22,TR,.06);btrim(pn,w,H+R+.04,2*w+.35,H-.12,.22,TR,.06);
  if(near&&o.ghost){const L1='PIER NINE',L2='MARINE & MACHINE WORKS',cr=[1.30,1.24,1.06];   // the old yard's name, painted big in the forties and going
   bletters(pn,L1,w,dh+.85,1.15,cr,{wall:S,wear:.55,w:.15});bletters(pn,L2,w,dh+.35,.38,cr,{wall:S,wear:.6,w:.16})}
  if(near&&num){bletters(pn,num,w,H+R*.32-(R>1.8?1.55:.9),R>1.8?1.3:.9,[1.32,1.30,1.22],{wall:S,wear:.35,w:.16})}}
 // the long sides: windows along them (a clerestory row as well on the big shed), a man door near the end toward the road
 for(const e of [-1,1]){const pn=e<0?bpanel(F,x0,-w,x1,-w):bpanel(F,x1,w,x0,w),L=x1-x0,holes=[],wins=[],ww=big?2.0:1.4;
  for(let t=2.2;t<L-2;t+=big?3.4:3.6){const tc=e<0?t+ww/2:L-t-ww/2;if(abs(tc-(e<0?1.6:L-1.6))<1.3)continue;wins.push([tc,big?2.2:H-2.4,ww,big?1.6:1.3]);if(big)wins.push([tc,H-1.9,ww,1.2])}
  const dt=e<0?1.6:L-1.6;if(BB(id,e+11)<.7||big)holes.push([dt-.5,dt+.5,zb-1,2.1]);
  for(const [tc,z0,ww_,hh] of wins)holes.push([tc-ww_/2,tc+ww_/2,z0,z0+hh]);
  bwall(pn,zb,H,S,holes);
  for(const [tc,z0,ww_,hh] of wins)bwin(pn,tc,z0,ww_,hh,{nx:big?4:3,ny:hh>1.4?3:2,id:id*31+tc*3+e+z0,trim:TR,board:BB(id*3+tc,z0)<.12?true:BB(id,tc*.3+z0)<.3?[BB(id,tc+z0)*5|0]:null,dark:.12});
  if(holes.length>wins.length){bdark(pn,dt-.5,dt+.5,0,2.1,2);bboards(pn,dt-.5,dt+.5,0,2.05,mulc(kind==='iron'?[.36,.30,.24]:paint,.85),.04,{id:id+e*5,brace:1});btrim(pn,dt-.56,0,dt-.56,2.15,.12,TR);btrim(pn,dt+.56,0,dt+.56,2.15,.12,TR);btrim(pn,dt-.6,2.12,dt+.6,2.12,.12,TR)}
  if(kind!=='iron'&&!big)for(let t=.2;t<L;t+=.6)if(BB(t,id)<.06)K.post(pn.P(t,0,.05),pn.P(t+.3,.9,.05),.04,[.42,.36,.28],4,.04,11);   // a plank leaning on the wall
  if(big)blamp(pn,dt,2.5)}
 // the roof: corrugated over two slopes, the eaves overhanging, a cap on the ridge, a ventilator or two; gutters
 const rs=S.seed,rp=kind==='iron'?BIRON:r<.3?[.40,.38,.36]:[.50,.34,.24],RS={paint:rp,seed:rs,rust:.45+.3*BB(id,9),sky:big?[3,9,15,21,27,33]:BB(id,13)<.5?[floor(BB(id,14)*8)+1]:[]};
 const oh=.45,zr=H+R;for(const e of [-1,1]){const ue=e*(w+oh),ze=H-oh*R/w;broof((u,v,z)=>F(v,u,z),x0-.4,x1+.4,ue,ze,0,zr,RS,{wall:e*w,fascia:TR})}
 bridge((u,v,z)=>F(v,u,z),x0-.4,x1+.4,0,zr,BGALV);
 if(big)for(let x=x0+5;x<x1-3;x+=9){K.box(F,x-.7,-.7,zr-.3,x+.7,.7,zr+.9,mixc(BGALV,BRUST,.3),26,1);K.box(F,x-.9,-.9,zr+.9,x+.9,.9,zr+1.05,BIRON,16)}
 else if(BB(id,17)<.5){const x=mix(x0,x1,.3+.4*BB(id,18));K.post(F(x,-w*.4,H+R*.6-.2),F(x,-w*.4,zr+1.2),.13,[.28,.26,.25],8,.13,16);K.post(F(x,-w*.4,zr+1.2),F(x,-w*.4,zr+1.3),.26,[.26,.24,.23],8,.05,16)}
  for(const e of [-1,1]){const g=(u,v,z)=>F(v,u,z);K.post(g(e*(w+oh-.05),x0-.3,H-oh*R/w-.12),g(e*(w+oh-.05),x1+.3,H-oh*R/w-.12),.07,[.46,.44,.42],6,.07,16);for(const x of [x0+.4,x1-.4])K.post(g(e*(w+oh-.05),x,H-oh*R/w-.12),g(e*(w+.1),x,.25),.05,[.46,.44,.42],6,.05,16)}
 // a concrete plinth showing at the foot of the walls where the ground allows, and weeds along it
 return F}

// =====================================================================================================================================================
// ===== Naomi's shop: the shell outside (garage.js's shell is skipped when this exists). GA: s -74..-54 along the lane, the front at x -14, the back -27.
// Frame: u = x, v = s (wp), so it follows the lane exactly as garage.js's walls did.
function bldNaomi(){const G=(u,v,z=0)=>wp(v,u,z),[s0,s1]=GA.s,[x0,x1]=GA.x,H=GA.H,R=GA.rise,d=GA.door,dw=GA.doorW/2,dh=GA.doorH,pd=GA.pdoor,m=(x0+x1)/2,W=x0-x1;
 const S=bscheme({paint:[.60,.27,.21],bleach:[.74,.52,.46],peel:.42,fade:.55,grime:.8,seed:7.3,H}),TR=[.84,.82,.75];
 K.group({to:420,far:1100},()=>{
  // the walls: lap boards from a low concrete plinth; the openings as garage.js has them (the roller door, the small door, the front window, the two
  // windows in each end)
  const front=bpanel(G,x0,s0,x0,s1),back=bpanel(G,x1,s1,x1,s0),e0=bpanel(G,x1,s0,x0,s0),e1=bpanel(G,x0,s1,x1,s1),gt=t=>H+R*(1-abs(t-W/2)/(W/2));
  bwall(front,.3,H,S,[[d-dw-s0,d+dw-s0,-1,dh+.15],[pd-.55-s0,pd+.55-s0,-1,2.25],[-73.5-s0,-72.1-s0,1.1,2.6]]);
  bwall(back,.3,H,S,[]);
  bwall(e0,.3,H,S,[[3.5-1.1,3.5+1.1,1.5,3.1],[9.5-1.1,9.5+1.1,1.5,3.1]],gt);bwall(e1,.3,H,S,[[3.5-1.1,3.5+1.1,1.5,3.1],[9.5-1.1,9.5+1.1,1.5,3.1]],gt);
  // the plinth: old concrete, chipped, dark with wet at its foot
  for(const pn of [front,back,e0,e1]){const {P,L,N}=pn;for(let t=0;t<L-.01;t+=2){const t1=min(L,t+2);if(pn===front&&(t1>d-dw-s0&&t<d+dw-s0||t1>pd-.55-s0&&t<pd+.55-s0)){continue}
    K.q4(P(t,.32,.03),P(t1,.32,.03),P(t1,-.15,.03),P(t,-.15,.03),[0,0],[0,0],[0,0],[0,0],[[.58,.57,.54],[.56,.55,.52],[.36,.35,.33],[.38,.37,.35]],5,N);K.q(P(t,.32,.03),P(t1,.32,.03),P(t1,.32,0),P(t,.32,0),[.52,.51,.48],5,[0,0,1,1],[0,0,1])}}
  // windows: six-pane sashes in worn white, as garage.js had them (the front one by the corner; two in each end)
  bwin(front,-72.8-s0,1.1,1.4,1.5,{nx:2,ny:3,id:701,trim:TR,depth:.1,dark:0,lit:.75});
  for(const pn of [e0,e1])for(const t of [3.5,9.5])bwin(pn,t,1.5,2.2,1.6,{nx:3,ny:2,id:pn===e0?710+t:730+t,trim:TR,depth:.11,dark:0,lit:.55});
  // corner boards, the eaves board, barge boards up the gables: the white gone chalky and flaking
  for(const pn of [front,back,e0,e1]){btrim(pn,.08,.3,.08,H,.16,btc(TR,pn.L,1),.035);btrim(pn,pn.L-.08,.3,pn.L-.08,H,.16,btc(TR,pn.L,2),.035)}
  for(const pn of [front,back])btrim(pn,0,H-.12,pn.L,H-.12,.2,btc(TR,pn.L,3),.03);
  for(const pn of [e0,e1]){btrim(pn,-.38,H-.2,W/2,H+R+.06,.24,btc(TR,7,pn===e0?1:2),.06);btrim(pn,W/2,H+R+.06,W+.38,H-.2,.24,btc(TR,8,pn===e0?1:2),.06)}
  // the roof: rusty corrugated, two sheets replaced in bright galvanised, a fibreglass skylight; overhanging eaves with the soffit; ridge cap
  const RS={paint:[.48,.33,.25],seed:7.9,rust:.62,sky:[5,16]},oh=.5,ze=H-oh*R/(W/2),zr=H+R;
  broof(G,s0-.4,s1+.4,x0+oh,ze,m,zr,RS,{wall:x0,fascia:TR});broof(G,s0-.4,s1+.4,x1-oh,ze,m,zr,{...RS,seed:8.4,sky:[11]},{wall:x1,fascia:TR});bridge(G,s0-.4,s1+.4,m,zr,[.52,.44,.38]);
  // gutters (one sagging, one downpipe gone to a rain barrel), the stove's flue through the back slope with its rain cap and a stay
  K.post(G(x0+oh-.06,s0-.4,ze-.1),G(x0+oh-.06,s1+.4,ze-.1),.07,[.52,.52,.50],6,.07,16);for(const s of [s0+.35,s1-.35])K.post(G(x0+oh-.06,s,ze-.1),G(x0+.07,s,.25),.045,[.52,.52,.50],6,.045,16);
  {let p=G(x1-oh+.06,s0-.4,ze-.1);for(let k=1;k<=8;k++){const s=mix(s0-.4,s1+.4,k/8),n=G(x1-oh+.06,s,ze-.1-.12*sin(PI*k/8)*(k>3?1:.3));K.post(p,n,.07,[.48,.48,.46],6,.07,16);p=n}
   K.post(G(x1-oh+.06,s1-.35,ze-.2),G(x1-.07,s1-.35,1.05),.045,[.48,.48,.46],6,.045,16);const b=G(x1-.55,s1-.6,0);K.post(b,add(b,[0,0,1.0]),.32,[.26,.34,.42],12,.32,16);for(const z of [.15,.85])K.post(add(b,[0,0,z]),add(b,[0,0,z+.04]),.33,[.2,.2,.2],12,.33,16)}
  {const fz=mix(zr,ze,.5)+.4,f=G(m-3.0,-60.5,fz-.6);K.post(f,add(f,[0,0,2.3]),.11,[.22,.21,.20],8,.11,16);K.post(add(f,[0,0,2.3]),add(f,[0,0,2.45]),.24,[.2,.2,.2],8,.05,16);
   K.post(add(f,[0,0,.75]),add(f,[0,0,.85]),.15,[.16,.16,.16],8,.15,16);K.post(add(f,[0,0,1.9]),G(m-.2,-60.5,zr+.1),.01,[.3,.3,.3],3);
   for(let k=0;k<5;k++){const q=add(f,[(BB(k,1)-.5)*.2,(BB(k,2)-.5)*.2,1.2+k*.05]);K.post(q,add(q,[0,0,.4]),.12,mixc(BRUST,[.2,.18,.16],.5),6,.12,26)}}
  // a ventilator on the ridge: a louvred box with its own little roof
  {const c=G(m,-66,zr);K.box(G,m-.45,-66.45,zr-.2,m+.45,-65.55,zr+.6,[.70,.64,.56],13,1);for(let k=0;k<4;k++){const z=zr+.05+k*.13;K.box(G,m-.47,-66.45,z,m+.47,-65.55,z+.05,[.30,.26,.22],5)}
   for(const e of [-1,1])K.q(G(m,-66.7,zr+.85),G(m,-65.3,zr+.85),G(m+e*.7,-65.3,zr+.55),G(m+e*.7,-66.7,zr+.55),[.46,.34,.26],26)}
  // the end toward the lane: AKIYAMA MOTO painted on the boards between the windows' tops and the eaves; above, in the gable, the machine shop's old
  // name going through the paint, and the hoist's beam end; a barn lamp over each window
  bletters(e0,'AKIYAMA MOTO',W/2,3.42,.95,[1.40,1.36,1.20],{wall:S,wear:.22,w:.16});
  bletters(e0,'MOTORCYCLES \u00b7 REPAIRS \u00b7 PARTS',W/2,.68,.34,[1.36,1.32,1.16],{wall:S,wear:.3,w:.15});
  bletters(e0,'MACHINE SHOP NO. 3',W/2,5.3,.5,[1.22,1.14,.96],{wall:S,wear:.75,w:.13});
  for(const t of [3.5,9.5]){blamp(e0,t,3.2);blamp(e1,t,3.2)}blamp(back,2,3.0);
  // the far end: the loft door in the gable and the hoist beam over it with its block and the rope down to a cleat
  {const P=e1.P;bboards(e1,W/2-.8,W/2+.8,H-.25,H+1.35,[.30,.22,.18],.04,{id:91,peel:.3});btrim(e1,W/2-.86,H-.25,W/2-.86,H+1.42,.12,TR);btrim(e1,W/2+.86,H-.25,W/2+.86,H+1.42,.12,TR);btrim(e1,W/2-.95,H+1.42,W/2+.95,H+1.42,.12,TR);
   const b0=P(W/2,H+1.85,0),b1=P(W/2,H+1.85,1.3);K.box((u,v,z)=>P(v,z,u),0,W/2-.09,H+1.75,1.3,W/2+.09,H+1.95,[.40,.32,.24],11,.5);K.post(add(b1,[0,0,-.1]),add(b1,[0,0,-.32]),.08,[.25,.22,.2],8,.08,16);
   let p=add(b1,[0,0,-.32]);const end=P(W/2+1.2,1.5,.06);K.post(p,add(p,[0,0,-2.6]),.014,[.72,.64,.46],4);K.post(add(p,[0,0,-2.6]),end,.014,[.72,.64,.46],4);K.post(add(p,[0,0,-2.6]),add(p,[0,0,-2.85]),.05,[.32,.32,.33],6,.03,16)}
  // the service: the drop from the pole at the lane to a mast on the front wall's end, conduit down to the meter by the small door
  {const PS=-49.5,PX=-25.6,top=G(x1+2.2,s1+.12,H+1.0);K.post(G(x1+2.2,s1+.12,H-1.2),top,.035,[.4,.4,.42],6,.035,16);let p=top;const pole=wp(PS,PX,7.8);for(let k=1;k<=10;k++){const t=k/10,n=[mix(top[0],pole[0],t),mix(top[1],pole[1],t),mix(top[2],pole[2],t)-.5*sin(PI*t)];K.post(p,n,.01,[.08,.08,.08],3);p=n}
   K.post(wp(PS,PX,-.3),wp(PS,PX,8.4),.12,[.40,.32,.25],6,.1,11);K.box((u,v,z)=>wp(PS+v,PX+u,z),-.9,-.08,7.9,.9,.08,8.05,[.38,.30,.24],11);
  }
  K.put();
  // ---- the porch over the bench, from the corner to short of the roll-up door: a corrugated roof on three white posts and a beam, braces, a lantern;
  // its fascia lettered; a climbing rose up the corner post
  {const sa=-74.25,sb=-65.15,xp=-12.25,zw=3.3,zo=2.78;for(const s of [sa+.12,-70.6,sb-.12]){K.post(G(xp,s,0),G(xp,s,zo-.12),.075,btc(TR,s),4,.075,5);K.box((u,v,z)=>G(xp+u,s+v,z),-.13,-.13,0,.13,.13,.16,[.5,.49,.46],5);
    for(const e of [-1,1])if(!(s<sa+1&&e<0)&&!(s>sb-1&&e>0))K.post(G(xp,s,zo-.75),G(xp,s+e*.7,zo-.12),.035,btc(TR,s,e),4,.035,5);K.post(G(xp,s,zo-.6),G(xp-.8,s,zo-.12+.05),.035,btc(TR,s,3),4,.035,5)}
   K.box((u,v,z)=>G(u,v,z),xp-.11,sa,zo-.3,xp+.11,sb,zo-.1,btc(TR,2),5);K.box((u,v,z)=>G(u,v,z),x0,sa,zw-.12,x0+.12,sb,zw+.06,[.42,.34,.26],11,.5);
   broof(G,sa-.1,sb+.1,xp+.32,zo-.06,x0,zw,{paint:[.44,.40,.38],seed:61,rust:.55,sky:[4]},{fascia:TR});
   const fp=bpanel(G,xp+.33,sa,xp+.33,sb);bletters(fp,'SERVICE \u00b7 TUNING \u00b7 FABRICATION',(sb-sa)/2,zo-.19,.15,[.20,.30,.26],{e:.012,w:.17});
   {const o=G(xp-.9,-70.6,zo-.15);K.post(o,add(o,[0,0,-.35]),.008,[.1,.1,.1],3);K.box((u,v,z)=>G(xp-.9+u,-70.6+v,z),-.09,-.09,zo-.82,.09,.09,zo-.5,[.20,.20,.20],16);K.post(G(xp-.9,-70.6,zo-.78),G(xp-.9,-70.6,zo-.56),.06,[1.5,1.3,.9],6,.05,19)}
   // the rose: canes up the corner post and along the beam, leaves and pink flowers
   for(let k=0;k<26;k++){const t=k/26,z=.2+t*(zo-.4),s=sa+.12+(z>zo-.6?(t-.8)*12:0)+.12*sin(k*2.1),o=G(xp+.09*cos(k*1.7),min(s,-71.5),z);bough(o,k*2.4,.32,.4+.6*BB(k,1),BB(k,2),FL(k%2,1),k%4?[.42,.62,.34]:[1.5,.62,.72])}}
  // ---- the lean-to on the back wall: a mono-pitch roof on three posts over the stove's wood, timber on bearers, drums, a tyre stack, an old engine,
  // a ladder hung on the wall
  {const xa=x1,xb=x1-3.6,sa=-71.2,sb=-58.8,zw=3.35,zo=2.45;for(const s of [sa+.15,-65,sb-.15]){K.post(G(xb+.12,s,-.2),G(xb+.12,s,zo),.07,[.40,.33,.26],4,.07,11);K.post(G(xb+.12,s,zo-.6),G(xb+.9,s,zo+.05),.04,[.40,.33,.26],4,.04,11)}
   K.box((u,v,z)=>G(u,v,z),xb,sa,zo-.12,xb+.2,sb,zo,[.42,.34,.26],11,.5);
   broof(G,sa-.2,sb+.2,xb-.25,zo-.03,xa,zw,{paint:[.52,.50,.48],seed:4.4,rust:.7,sky:[]},{fascia:[.50,.44,.36]});
   K.box(G,xa,sa-.2,zw-.05,xa+.12,sb+.2,zw+.08,[.30,.28,.26],16);
   for(let s=-70.6;s<-66.8;s+=.75)K.box(G,xb+.5,s,0,xa-.12,s+.08,.12,[.38,.30,.22],11,.5);
   for(let j=0;j<9;j++)for(let i=0;i<8;i++){const s=-70.55+i*.46+(j%2)*.1,z=.12+j*.16,c=mulc([.62,.48,.34],.75+.35*BB(i,j));K.post(G(xb+.55,s,z+.08),G(xa-.2,s,z+.08),.08,c,6,.08,11)}  // cordwood for the stove
   for(let k=0;k<8;k++){const z=.12+k*.06;K.box(G,xb+.5,-66.2,z,xa-.3,-63.6,z+.05,mulc([.66,.56,.42],.8+.3*BB(k,4)),11,.5)}
   for(const [s,x,c] of [[-62.6,x1-.6,[.20,.32,.50]],[-61.9,x1-.65,[.60,.16,.12]],[-62.3,x1-1.25,[.24,.26,.28]]])bdrum(G(x,s,0),c);
   for(let k=0;k<6;k++){const p=G(x1-2.6,-60.3,0);K.post(add(p,[0,0,k*.22]),add(p,[0,0,k*.22+.21]),.33,[.08,.08,.09],12,.33,16)}
   {const T=(u,v,z)=>G(x1-2.6+u,-62.6+v,z);K.box(T,-.3,-.35,0,.3,.35,.12,[.32,.20,.12],11);K.box(T,-.24,-.3,.12,.24,.3,.55,[.34,.33,.32],16);for(let k=0;k<4;k++)K.box(T,-.28,-.26+k*.17,.55,.28,-.2+k*.17,.62,[.30,.29,.28],16)}
   for(const v of [-.22,.22])K.post(G(x1-.06,-60.6+v,.4),G(x1-.06,-60.6+v,3.1),.025,[.62,.52,.38],4,.025,11);for(let z=.6;z<3;z+=.3)K.post(G(x1-.06,-60.82,z),G(x1-.06,-60.38,z),.02,[.62,.52,.38],4,.02,11)}
  // ---- the gas pump by the front corner: a fifties pump kept for looks, red gone pink, its globe on top, the hose hung on its side
  {const T=(u,v,z)=>G(-13.45+u,-73.05+v,z),RD=[.74,.20,.16],CR=[.95,.90,.78];K.box(T,-.3,-.34,0,.3,.34,.12,[.55,.54,.52],5);
   K.box(T,-.22,-.27,.12,.22,.27,1.52,mixc(RD,[.86,.62,.58],.25),16);K.box(T,-.235,-.285,.12,.235,.285,.22,mixc(RD,BRUST,.55),16);
   for(const e of [-1,1]){K.box(T,e>0?.22:-.226,-.2,1.0,e>0?.226:-.22,.2,1.38,CR,16);K.box(T,e>0?.226:-.229,-.12,1.08,e>0?.229:-.226,.12,1.3,[.12,.13,.14],7);
    K.box(T,e>0?.22:-.226,-.18,.36,e>0?.226:-.22,.18,.86,mulc(CR,.92),16)}
   bletters({P:(t,z,e)=>T(.23+e,t,z),N:sub(T(1,0,0),T(0,0,0))},'GAS',0,.5,.18,[.70,.16,.12],{e:.008,w:.18});
   K.box(T,-.18,-.22,1.52,.18,.22,1.6,[.30,.30,.31],16);K.post(T(0,0,1.6),T(0,0,1.68),.06,[.3,.3,.31],6,.06,16);
   K.post(T(0,0,1.68),T(0,0,1.98),.2,[1.4,1.36,1.24],12,.2,16);K.post(T(0,0,1.79),T(0,0,1.87),.205,RD,12,.205,16);K.post(T(0,0,1.98),T(0,0,2.03),.2,[1.3,1.28,1.2],12,.08,16);
   K.box(T,-.06,.27,1.0,.06,.33,1.12,[.2,.2,.2],16);let p=T(0,.31,1.0);for(let k=1;k<=10;k++){const a=k/10*PI*1.6,n=T(.0+.05*k/10,.34+.32*sin(a),1.0-.75*sin(a*.62)-.05*k);K.post(p,n,.022,[.08,.08,.09],5,.022,16);p=n}
   K.post(T(0,.31,1.02),T(0,.36,.84),.03,[.7,.7,.72],5,.02,16)}
  K.put();
 });
 GA.props.push([-74.1,-73.9,-12.15,-12.35],[-70.7,-70.5,-12.15,-12.35],[-65.35,-65.15,-12.15,-12.35],[-73.45,-72.65,-13.1,-13.9],[-71.4,-58.6,-27,-31.0],[-49.8,-49.2,-25.3,-25.9]);
}

// =====================================================================================================================================================
// ===== the chandlery on the shore road (mountain.js skips its house when this exists): a false-fronted store of the twenties on the hill side,
// white boards gone grey, navy trim, CHANDLERY on the false front; a porch with an awning, rope, floats and oars, a lifebuoy, crab pots
function bldChandlery(){const s=-562,F0=K.frameAt(at(s,0),heading(s)),F=(u,v,z=0)=>F0(u,v,z),rz=at(s,0)[2],gl=(u,v)=>{const p=F(u,v);return ground(p[0],p[1])-rz};
 const u0=-10.4,u1=-18.6,v0=-5.6,v1=5.6,zf=max(.55,gl(u0,v0)+.25,gl(u0,v1)+.25,gl(u0,0)+.25),zl=min(gl(u0,v0),gl(u0,v1),gl(u1,v0),gl(u1,v1))-.4,He=4.2,Ff=6.6,NV=[.16,.22,.34];
 const S=bscheme({paint:[.88,.86,.80],bleach:[.80,.80,.78],wood:[.52,.50,.46],peel:.4,fade:.45,grime:.75,seed:21,H:He}),TR=NV;
 K.group({to:400,far:1200},()=>{
  const front=bpanel(F,u0,v0,u0,v1),back=bpanel(F,u1,v1,u1,v0),sA=bpanel(F,u1,v0,u0,v0),sB=bpanel(F,u0,v1,u1,v1);
  // the false front: the front wall stands up past the roof to a flat top with a cornice
  const dw=1.0,wins=[[2.0,4.6],[6.6,9.2]],L=v1-v0;
  bwall(front,zl,zf+Ff,{...S,H:zf+Ff},[[L/2-dw/2-.12,L/2+dw/2+.12,zf,zf+2.6],...wins.map(([a,b])=>[a,b,zf+.75,zf+2.65])]);
  for(const pn of [back,sA,sB])bwall(pn,zl,zf+He,{...S,H:zf+He},pn===back?[[2.5,3.7,zf+1.2,zf+2.4]]:[[3.0,4.4,zf+1.1,zf+2.5]],pn===back?(t=>zf+He+2.2*(1-abs(t-L/2)/(L/2))):null);
  for(const pn of [sA,sB])bwin(pn,3.7,zf+1.1,1.4,1.4,{nx:2,ny:2,id:pn===sA?51:52,trim:TR});bwin(back,3.1,zf+1.2,1.2,1.2,{nx:2,ny:2,id:53,trim:TR});
  // the store front: two big display windows of four lights over a panelled base, a glazed door in the middle with a transom
  for(const [a,b] of wins){bwin(front,(a+b)/2,zf+.75,b-a,1.9,{nx:4,ny:1,id:a*11,trim:TR,depth:.14,glass:[.30,.36,.42],dark:0,streak:0});
   K.box((u,v,z)=>front.P(v,z,u),0,a,zf+.05,.05,b,zf+.7,mulc(NV,1.1),5)}
  {const c=L/2,P=front.P;bdark(front,c-dw/2,c+dw/2,zf,zf+2.25,1.4,[.22,.18,.14]);for(const e of [-1,1]){const a=c+e*dw/2,b=c+e*.04;K.box((u,v,z)=>P(v,z,u),-.05,min(a,b),zf,.0,max(a,b),zf+2.2,NV,16);K.box((u,v,z)=>P(v,z,u),-.04,min(a,b)+.07,zf+1.0,.005,max(a,b)-.07,zf+2.05,[.30,.36,.42],7)}
   K.q(P(c-dw/2,zf+2.6,-.04),P(c+dw/2,zf+2.6,-.04),P(c+dw/2,zf+2.32,-.04),P(c-dw/2,zf+2.32,-.04),[.30,.36,.42],7,[0,0,1,1],front.N);
   for(const tt of [c-dw/2-.1,c+dw/2+.1])btrim(front,tt,zf,tt,zf+2.7,.18,TR);btrim(front,c-dw/2-.2,zf+2.68,c+dw/2+.2,zf+2.68,.18,TR)}
  // the false front's cornice and its painted name; pilasters at the corners
  {const P=front.P,zt=zf+Ff;K.box((u,v,z)=>P(v,z,u),0,-.25,zt-.05,.32,L+.25,zt+.12,btc(TR,1),16);K.box((u,v,z)=>P(v,z,u),0,-.15,zt-.35,.2,L+.15,zt-.05,btc([.84,.82,.76],2),5);
   for(let t=.1;t<L;t+=.45)K.box((u,v,z)=>P(v,z,u),0,t,zt-.32,.24,t+.12,zt-.18,btc(TR,t),16);
   for(const t of [.12,L-.12])btrim(front,t,zl,t,zt,.24,btc(TR,t,4),.05);
   bletters(front,'CHANDLERY',L/2,zf+4.15,1.05,mulc(NV,1.05),{wall:S,wear:.2,w:.16});
   bletters(front,'EST. 1924',L/2,zf+3.55,.36,[.60,.16,.12],{wall:S,wear:.25,w:.15})}
  // the main roof behind the false front: ridge along u, corrugated, painted once and rusting
  {const zr=zf+He+2.2,oh=.4;for(const e of [-1,1])broof((u,v,z)=>F(v,u,z),u1-.4,u0-.05,e*(L/2+oh),zf+He-oh*2.2/(L/2),0,zr,{paint:[.36,.42,.40],seed:22+e,rust:.55,sky:[]},{wall:e*L/2,fascia:[.80,.78,.72]});bridge((u,v,z)=>F(v,u,z),u1-.4,u0-.05,0,zr,[.40,.44,.42])
   K.post(F(u1+2,-2.4,zf+He),F(u1+2,-2.4,zr+.9),.1,[.24,.22,.2],8,.1,16);K.post(F(u1+2,-2.4,zr+.9),F(u1+2,-2.4,zr+1.0),.22,[.24,.22,.2],8,.04,16)}
  // the porch: a boardwalk across the front on posts, two steps down to the road's edge, the awning on four posts with brackets, the old board under its edge
  {const ua=u0+2.6;for(let v=v0;v<v1-.1;v+=.16)K.box(F,u0,v,zf-.06,ua,v+.145,zf,mulc([.60,.54,.46],.82+.3*BB(v,3)),11,.5);
   for(const v of [v0+.2,0,v1-.2])for(const u of [u0+.3,ua-.2])K.post(F(u,v,min(zl,gl(u,v))-.3),F(u,v,zf-.06),.09,[.40,.34,.28],4,.09,11);
   for(let k=1;k<=3&&zf-k*.19>gl(ua+k*.32,0)-.05;k++)K.box(F,ua,-1.3,min(0,gl(ua,0))-.2,ua+k*.32,1.3,zf-k*.19,[.56,.50,.42],11,.5);
   const za=zf+2.95,zo=zf+2.6;for(const v of [v0+.1,-1.4,1.4,v1-.1]){K.post(F(ua-.15,v,zf),F(ua-.15,v,zo),.08,btc([.86,.84,.78],v),4,.08,5);K.post(F(ua-.15,v,zo-.5),F(ua-.65,v,zo+.12),.035,[.86,.84,.78],4,.035,5)}
   K.box(F,ua-.3,v0,zo-.18,ua,v1,zo,[.84,.82,.76],5);broof(F,v0-.15,v1+.15,ua+.15,zo-.04,u0+.02,za,{paint:[.42,.40,.38],seed:23,rust:.5,sky:[]},{fascia:[.84,.82,.76]});
   const [a,b,c,dd]=shopUV('chand'),P=(v,z)=>F(ua+.18,v,z);K.q(P(-3.2,zo-.06),P(3.2,zo-.06),P(3.2,zo-.84),P(-3.2,zo-.84),[1,1,1],25,[a,b,c,dd],sub(F(1,0,0),F(0,0,0)));
   K.box(F,ua+.1,-3.26,zo-.9,ua+.17,3.26,zo,[.20,.24,.30],16)}
  // the things outside: a lifebuoy by the door, floats hung in a net on the wall, oars in a barrel, coils of rope on a pallet, crab pots, a bench
  {const P=front.P,c=L/2;{const RP=bpanel(F,u0+2.6-.07,-1.8,u0+2.6-.07,-1.0).P;for(let k=0;k<12;k++){const a0=k*TAU/12,a1=(k+1)*TAU/12;K.post(RP(.4+cos(a0)*.26,zf+1.6+sin(a0)*.26,.06),RP(.4+cos(a1)*.26,zf+1.6+sin(a1)*.26,.06),.06,k%3?[1.45,.40,.18]:[1.3,1.28,1.2],6,.06,16)}}
   for(let k=0;k<9;k++){const t=.35+k*.16,z=zf+.5+((k*7)%5)*.36;K.post(P(t,z,.1),P(t,z+.24,.1),.11,[[.95,.42,.18],[.92,.86,.30],[.86,.86,.84],[.22,.42,.66]][k%4],8,.11,16)}
   for(let k=0;k<6;k++)K.post(P(.3+k*.24,zf+.3,.12),P(.3+k*.25,zf+2.2,.12),.008,[.72,.66,.5],3);
   {const b=F(u0+.6,v1-.5,zf);K.post(b,add(b,[0,0,.75]),.28,[.50,.38,.26],10,.3,11);for(let k=0;k<5;k++){const a=k*1.3;K.post(add(b,[cos(a)*.12,sin(a)*.12,.3]),add(b,[cos(a)*.3,sin(a)*.3,2.4]),.03,[.70,.58,.40],4,.03,11);K.box(K.frameAt(add(b,[cos(a)*.3,sin(a)*.3,2.2]),a),-.02,-.08,0,.02,.08,.45,[.70,.58,.40],11)}}
   for(const [v,k] of [[v1-1.6,0],[v1-1.6,1],[v1-2.5,0]]){const b=F(u0+.8,v,zf+k*.24);K.post(b,add(b,[0,0,.22]),.42,[.86,.80,.62],12,.42,16);K.post(add(b,[0,0,.22]),add(b,[0,0,.23]),.2,[.3,.3,.3],12,.2,16)}
   for(let k=0;k<4;k++){const T=K.frameAt(F(u0+1.9,v0+.6+(k%2)*.9,zf+floor(k/2)*.55),heading(s)+.1*k);K.box(T,-.4,-.4,0,.4,.4,.5,[.30,.32,.30],16);for(const z of [.02,.25,.48])K.box(T,-.42,-.42,z,.42,.42,z+.03,[.62,.50,.28],16)}
   {const T=K.frameAt(F(u0+.45,-2.6,zf),heading(s));K.box(T,-.2,-.8,.42,.2,.8,.48,[.48,.40,.30],11,.5);K.box(T,-.22,-.8,.48,-.16,.8,.9,[.48,.40,.30],11,.5);for(const v of [-.7,.7])K.box(T,-.18,v-.04,0,.18,v+.04,.42,[.40,.33,.25],11,.5)}}
  K.put();
 })}

// =====================================================================================================================================================
// ===== the small buildings round the basin and the hardstand
function bldHuts(){
 // ---- the harbormaster's hut at the foot of the float (on the quay, s -146.2..-142.6, x 8.2..11.4): white boards, green trim, windows on three sides,
 // its board over the door to the lane, an aerial and a flagpole, a tide board at the quay's edge
 K.group({to:300,far:900},()=>{const G=(u,v,z=0)=>wp(v,u,z+.06),xa=8.3,xb=11.4,sa=-146.3,sb=-142.7,He=2.6,R=1.0,GR=[.20,.36,.28];
  const S=bscheme({paint:[.90,.88,.82],peel:.25,fade:.35,grime:.5,seed:31,H:He}),fr=bpanel(G,xa,sb,xa,sa),bk=bpanel(G,xb,sa,xb,sb),ea=bpanel(G,xb,sb,xa,sb),eb=bpanel(G,xa,sa,xb,sa),gt=t=>He+R*(1-abs(t-1.55)/1.55);
  K.box(G,xa-.15,sa-.15,-.06,xb+.1,sb+.15,.18,[.56,.52,.46],11,.5);
  bwall(fr,.18,He,S,[[1.4,2.25,-1,2.2],[.25,1.15,1.0,2.0],[2.55,3.35,1.0,2.0]]);bwall(bk,.18,He,S,[[.3,3.3,.95,2.1]]);
  bwall(ea,.18,He,S,[[.6,2.5,.95,2.1]],gt);bwall(eb,.18,He,S,[[.6,2.5,.95,2.1]],gt);
  bwin(fr,.7,1.0,.9,1.0,{nx:2,ny:2,id:301,trim:GR,dark:0});bwin(fr,2.95,1.0,.8,1.0,{nx:2,ny:2,id:302,trim:GR,dark:0});bwin(bk,1.8,.95,3.0,1.15,{nx:5,ny:2,id:303,trim:GR,dark:.15});
  for(const pn of [ea,eb])bwin(pn,1.55,.95,1.9,1.15,{nx:3,ny:2,id:pn===ea?304:305,trim:GR});
  bdark(fr,1.4,2.25,.18,2.2,1.2,[.26,.22,.18]);bboards(fr,1.4,1.82,.18,2.15,GR,.02,{id:306,brace:0});btrim(fr,1.35,.18,1.35,2.25,.1,BTRIM);btrim(fr,2.3,.18,2.3,2.25,.1,BTRIM);btrim(fr,1.3,2.22,2.35,2.22,.1,BTRIM);
  for(const pn of [fr,bk,ea,eb]){btrim(pn,.06,.18,.06,He,.12,BTRIM);btrim(pn,pn.L-.06,.18,pn.L-.06,He,.12,BTRIM)}
  for(const pn of [ea,eb]){btrim(pn,-.3,He-.08,1.55,He+R+.04,.16,BTRIM,.05);btrim(pn,1.55,He+R+.04,3.4,He-.08,.16,BTRIM,.05)}
  const um=(xa+xb)/2;for(const e of [-1,1])broof(G,sa-.35,sb+.35,e>0?xb+.4:xa-.4,He-.4*R/1.55,um,He+R,{paint:[.24,.40,.30],seed:32+e,rust:.35,sky:[]},{wall:e>0?xb:xa,fascia:BTRIM});bridge(G,sa-.35,sb+.35,um,He+R,[.26,.40,.32]);
  bboard(fr,1.82,2.24,3.3,.34,[.14,.26,.42],'HARBORMASTER',[1.3,1.26,1.12],{lh:.2});
  bboard(fr,2.95,.25,.62,.56,[.18,.18,.19],'VHF 16',[1.25,1.22,1.1],{lh:.13,e:.03});
  // the aerial, the flagpole with its pennant, a lifebuoy, the tide board
  K.post(G(xb-.3,sb-.3,He+.6),G(xb-.3,sb-.3,He+4.6),.02,[.85,.85,.86],5,.008,16);K.box((u,v,z)=>G(xb-.3+u,sb-.3+v,z),-.05,-.05,He+.5,.05,.05,He+.75,[.6,.6,.62],16);
  {const b=G(xa-.4,sa-.6,0);K.post(b,add(b,[0,0,7.2]),.06,[.92,.92,.9],6,.035,16);K.post(add(b,[0,0,7.2]),add(b,[0,0,7.3]),.07,[1.2,1.0,.4],8,.07,16);const h=heading(-144);
   K.tri(add(b,[0,0,7.05]),add(b,[0,0,6.6]),add(b,[sin(h+.6)*1.4,cos(h+.6)*1.4,6.82]),[0,0],[0,0],[0,0],[1.4,.30,.2],5);K.tri(add(b,[0,0,6.6]),add(b,[0,0,7.05]),add(b,[sin(h+.6)*1.4,cos(h+.6)*1.4,6.82]),[0,0],[0,0],[0,0],[1.4,.30,.2],5)}
  {const P=eb.P;for(let k=0;k<12;k++){const a0=k*TAU/12,a1=(k+1)*TAU/12;K.post(P(.28+cos(a0)*.19,1.5+sin(a0)*.19,.07),P(.28+cos(a1)*.19,1.5+sin(a1)*.19,.07),.05,k%3?[1.45,.40,.18]:[1.3,1.28,1.2],6,.055,16)}}
  {const T=(u,v,z)=>wp(-139.2+v,13.72+u,z);K.box(T,-.05,-.12,WZ-height(-139.2)-1.2,0,.12,.4,[.94,.94,.9],5);for(let z=WZ-height(-139.2)-1.2;z<.4;z+=.25)K.box(T,-.055,-.1,z,-.05,.1,z+.03,[.1,.1,.1],5);for(let z=WZ-height(-139.2)-1.2;z<.4;z+=1)K.box(T,-.056,-.12,z,-.05,.12,z+.08,[.8,.15,.1],5)}
  K.put()});
 GA.props.push([-146.6,-142.4,8.0,11.6]);
 // ---- the fuel dock's hut (yard.js keeps the dock, the piles and the pumps): board and batten, white with red trim, a shed roof, FUEL DOCK on the side
 // to the lane, GAS · DIESEL on a board over the door to the pumps
 K.group({to:300,far:900},()=>{const z=WZ+.45,F=Fr(-22,24,0,z-height(-22)),ua=-3.6,ub=-1.2,va=-6,vb=-3.4,Hh=2.75,Hl=2.3,RD=[.70,.16,.12];
  const S=bscheme({kind:'batten',paint:[.88,.86,.80],peel:.3,fade:.35,grime:.55,seed:41,H:Hh}),top=t=>mix(Hh,Hl,t/(ub-ua));
  const w1=bpanel(F,ua,vb,ua,va),w2=bpanel(F,ub,va,ub,vb),w3=bpanel(F,ua,va,ub,va),w4=bpanel(F,ub,vb,ua,vb);
  bwall(w1,-.02,Hh,S,[[.7,1.9,1.0,1.9]]);bwall(w2,-.02,Hl,S,[[.6,1.4,-1,2.05]]);bwall(w3,-.02,Hh,S,[],top);bwall(w4,-.02,Hh,S,[[.7,1.7,1.0,1.8]],t=>mix(Hl,Hh,t/(ub-ua)));
  bwin(w1,1.3,1.0,1.2,.9,{nx:3,ny:2,id:401,trim:RD});bwin(w4,1.2,1.0,1.0,.8,{nx:2,ny:2,id:402,trim:RD});
  bdark(w2,.6,1.4,0,2.05,1.0);bboards(w2,.6,1.0,0,2.0,RD,.02,{id:403,brace:0});btrim(w2,.55,0,.55,2.1,.1,RD);btrim(w2,1.45,0,1.45,2.1,.1,RD);btrim(w2,.5,2.08,1.5,2.08,.1,RD);
  for(const [pn,h0,h1] of [[w1,Hh,Hh],[w2,Hl,Hl],[w3,Hh,Hl],[w4,Hl,Hh]]){btrim(pn,.05,0,.05,h0,.1,RD);btrim(pn,pn.L-.05,0,pn.L-.05,h1,.1,RD)}
  broof(F,va-.3,vb+.3,ub+.35,Hl-.08,ua-.3,Hh+.1,{paint:[.50,.36,.26],seed:42,rust:.6,sky:[]},{fascia:RD});
  bletters(w1,'FUEL DOCK',1.3,2.05,.42,RD,{wall:S,wear:.15,w:.17});bboard(w3,1.2,1.15,2.1,.36,[.92,.90,.84],'GAS \u00b7 DIESEL \u00b7 ICE',RD,{lh:.2});
  // a price board on a post by the pumps, an ice chest, a coil of hose
  {const P=(u,v,zz)=>F(u,v,zz);K.post(P(1.6,-5.3,0),P(1.6,-5.3,1.9),.05,[.86,.86,.84],6,.05,16);const pb=bpanel(F,1.62,-4.85,1.62,-5.75);bboard(pb,.45,1.3,.9,.55,[.94,.92,.86],'2.89',[.12,.14,.18],{lh:.26,e:.03});
   K.box(F,-1.0,-6.6,0,.2,-5.9,.75,[1.25,1.24,1.2],16);bletters(bpanel(F,.21,-6.55,.21,-5.95),'ICE',.3,.3,.18,[.2,.36,.62],{e:.006,w:.18})}
  K.put()});
 // ---- the bait & coffee shack on the quay across the lane from the yard (s -107..-101, x 8.2..12.0): sea-green boards gone pale, a hatch with its flap propped up
 // for an awning, BAIT · COFFEE on the front, the Cove's BAIT & TACKLE board on the roof, a picnic table, a cooler, a stovepipe
 K.group({to:400,far:1000},()=>{const sc=-104,F=Fr(sc,0,0,.06),ua=8.2,ub=12.0,va=-3,vb=3,Hf=3.0,Hb=2.5,GN=[.42,.62,.56],YW=[.95,.84,.40];
  const S=bscheme({paint:GN,bleach:[.66,.74,.70],peel:.45,fade:.5,grime:.7,seed:51,H:Hf}),slope=t=>mix(Hb,Hf,t/(ub-ua));
  const fr=bpanel(F,ua,vb,ua,va),bk=bpanel(F,ub,va,ub,vb),sA=bpanel(F,ua,va,ub,va),sB=bpanel(F,ub,vb,ua,vb);
  bwall(fr,-.05,Hf,S,[[.9,3.7,1.05,2.15],[4.6,5.5,-1,2.1]]);bwall(bk,-.05,Hb,S,[]);bwall(sA,-.05,Hf,S,[[1.3,2.3,1.2,2.0]],t=>mix(Hf,Hb,t/(ub-ua)));bwall(sB,-.05,Hf,S,[],slope);
  bwin(sA,1.8,1.2,1.0,.8,{nx:2,ny:2,id:501,trim:YW,lit:.5});
  // the hatch: a counter, the dark inside with a coffee urn and a menu, the flap propped up on two poles
  {const P=fr.P;bdark(fr,.9,3.7,1.05,2.15,2.4,[.30,.24,.18]);K.box((u,v,z)=>P(v,z,u),-.05,.85,1.0,.32,3.75,1.08,[.60,.50,.36],11,.5);
   K.post(P(1.3,1.08,-.4),P(1.3,1.45,-.4),.13,[.75,.76,.78],10,.13,16);K.post(P(1.3,1.45,-.4),P(1.3,1.5,-.4),.08,[.3,.3,.3],8,.03,16);
   K.post(P(1.9,1.08,-.25),P(1.9,1.2,-.25),.05,[1.25,1.2,1.1],8,.04,16);K.post(P(2.02,1.08,-.25),P(2.02,1.2,-.25),.05,[1.25,1.2,1.1],8,.04,16);
   bboard({P:(t,z,e)=>P(t,z,e-2.38),N:fr.N},3.0,1.45,.9,.5,[.16,.17,.16],'COFFEE 50',[1.3,1.28,1.2],{lh:.12,e:.03});
   const fz=2.15,fl=1.15,ang=.95;   // the flap: hinged at the top of the hatch, swung out and up
   const A=P(.8,fz,.02),B=P(3.8,fz,.02),C=P(3.8,fz+fl*cos(ang),fl*sin(ang)+.02),D=P(.8,fz+fl*cos(ang),fl*sin(ang)+.02);
   K.q4(A,B,C,D,[2.15,.8*.53],[2.15,3.8*.53],[3.3,3.8*.53],[3.3,.8*.53],[bcol(S,.8,2.2),bcol(S,3.8,2.2),bcol(S,3.8,2.9),bcol(S,.8,2.9)],13);
   for(const t of [1.0,3.6])K.post(P(t,1.08,.08),P(t,fz+fl*cos(ang)-.05,fl*sin(ang)),.022,[.5,.42,.32],4,.022,11);
   btrim(fr,.82,1.0,.82,2.2,.1,YW);btrim(fr,3.78,1.0,3.78,2.2,.1,YW)}
  {bdark(fr,4.6,5.5,0,2.1,1.0);bboards(fr,4.6,5.02,0,2.05,YW,.02,{id:502,brace:0});btrim(fr,4.55,0,4.55,2.15,.1,YW);btrim(fr,5.55,0,5.55,2.15,.1,YW);btrim(fr,4.5,2.12,5.6,2.12,.1,YW)}
  for(const [pn,h0,h1] of [[fr,Hf,Hf],[bk,Hb,Hb],[sA,Hf,Hb],[sB,Hb,Hf]]){btrim(pn,.05,0,.05,h0,.11,YW);btrim(pn,pn.L-.05,0,pn.L-.05,h1,.11,YW)}
  broof(F,va-.4,vb+.4,ua-.45,Hf+.1,ub+.3,Hb-.05,{paint:[.50,.34,.24],seed:52,rust:.7,sky:[]},{fascia:YW});
  bletters(sA,'BAIT \u00b7 COFFEE',1.9,2.14,.26,[1.38,1.34,1.18],{wall:S,wear:.3,w:.17});
  bletters(sB,'LIVE BAIT',1.9,1.25,.34,[1.36,1.32,1.16],{wall:S,wear:.35,w:.17});
  // the Cove's BAIT & TACKLE board on two legs on the roof's front edge; the stovepipe; a pipe of propane
  {const [a,b,c,d]=rowUV(13),P=(v,z)=>F(ua+.1,v,z);for(const v of [-2.2,2.2])K.post(F(ua+.15,v,Hf),F(ua+.15,v,Hf+.6),.04,[.4,.34,.28],4,.04,11);K.q(P(-2.6,Hf+.98),P(2.6,Hf+.98),P(2.6,Hf+.33),P(-2.6,Hf+.33),[1,1,1],6,[a,b,c,d],sub(F(-1,0,0),F(0,0,0)));K.box(F,ua+.11,-2.62,Hf+.31,ua+.17,2.62,Hf+1.0,[.42,.36,.3],11)}
  K.post(F(ub-.8,2.4,Hb+.3),F(ub-.8,2.4,Hb+1.7),.07,[.25,.24,.23],8,.07,16);K.post(F(ub-.8,2.4,Hb+1.7),F(ub-.8,2.4,Hb+1.8),.16,[.25,.24,.23],8,.04,16);
  {const p=F(ub+.4,-2.6,0);K.post(p,add(p,[0,0,1.1]),.18,[1.2,1.2,1.18],10,.18,16);K.post(add(p,[0,0,1.1]),add(p,[0,0,1.3]),.06,[.6,.6,.6],6,.04,16)}
  // the picnic table, a cooler, a bucket of rods
  {const T=K.frameAt(F(ua+1.6,vb+2.4,0),heading(sc)+.12),W_=[.58,.48,.36];K.box(T,-.4,-1.0,.72,.4,1.0,.77,W_,11,.5);for(const e of [-1,1]){K.box(T,e*.75-.15,-1.0,.42,e*.75+.15,1.0,.46,W_,11,.5);for(const v of [-.8,.8])K.post(T(e*.7,v,0),T(e*.1,v,.74),.04,mulc(W_,.8),4,.04,11)}
   K.box(T,.9,1.3,0,1.45,1.75,.42,[.15,.40,.68],16);K.box(T,.88,1.28,.42,1.47,1.77,.48,[1.2,1.2,1.18],16);K.post(T(-1.2,1.5,0),T(-1.2,1.5,.38),.16,[.86,.86,.82],10,.18,16);for(let k=0;k<4;k++)K.post(T(-1.2+(k-1.5)*.04,1.5,.3),T(-1.2+(k-1.5)*.15,1.55+k*.05,2.2),.008,[.2,.2,.2],3)}
  K.put()});
}
// =====================================================================================================================================================
// ===== the yard's edges (the lead: "line its edges with buildings, keeping the cone course and lane open"). u = x, v = s (wp), as Naomi's shop.
//  - the long lean-to along the fence opposite her back wall (s -83.5..-46.5, x -37.8..-44.4), six bays under one roof falling to the fence: a sloop laid
//    up in the first two, the paint bay (plastic sheeting, a launch in primer, the extractor), a boarded workshop with a lit window, then the timber racks
//    and a dinghy on trestles
//  - at the far corner of the yard past the cones (s -159.6..-151, x -37.5..-43.8): three old shipping containers stacked and made into workshops,
//    a sailmaker's and a rigger's, with windows cut in, doors, a steel stair and a landing
function bldYard(){const G=(u,v,z=0)=>wp(v,u,z);
 K.group({to:420,far:900},()=>{const xf=-37.8,xb=-44.4,sa=-83.5,sb=-46.5,zf=4.6,zb=3.35,D=xf-xb,TR=[.80,.78,.72],bays=6,bw=(sb-sa)/bays,bay=i=>sa+i*bw;
  const S=bscheme({kind:'batten',paint:[.56,.52,.47],peel:0,fade:.2,grime:.7,seed:81,H:zb});
  // the back wall on the fence line, both faces; the two ends boarded part of the way
  bwall(bpanel(G,xb,sa,xb,sb),-.2,zb,S,[]);bwall(bpanel(G,xb-.05,sb,xb-.05,sa),-.2,zb,{...S,seed:82},[]);
  const e0=bpanel(G,xb,sa,xf,sa),e1=bpanel(G,xf,sb,xb,sb);bwall(e0,-.2,zf,S,[[4.0,D+1,-1,9]],t=>mix(zb,zf,t/D));bwall(e1,-.2,zf,S,[[-1,D-4.0,-1,9]],t=>mix(zf,zb,t/D));
  // posts, the header beam, knee braces; the roof
  for(let i=0;i<=bays;i++){const s=bay(i)+(i===0?.12:i===bays?-.12:0);K.post(G(xf+.1,s,-.2),G(xf+.1,s,zf-.3),.1,[.42,.35,.27],4,.1,11);K.box((u,v,z)=>G(xf+.1+u,s+v,z),-.16,-.16,0,.16,.16,.12,[.5,.49,.46],5);
   for(const e of [-1,1])if(!(i===0&&e<0)&&!(i===bays&&e>0))K.post(G(xf+.1,s,zf-1.1),G(xf+.1,s+e*.9,zf-.35),.045,[.42,.35,.27],4,.045,11);K.post(G(xb+.1,s,-.2),G(xb+.1,s,zb-.1),.08,[.42,.35,.27],4,.08,11);K.post(G(xf+.1,s,zf-.3),G(xb+.1,s,zb-.1),.07,[.42,.35,.27],4,.07,11)}
  K.box((u,v,z)=>G(u,v,z),xf-.02,sa,zf-.5,xf+.22,sb,zf-.25,[.44,.36,.28],11,.5);
  broof(G,sa-.3,sb+.3,xf+.55,zf-.02+.55*(zf-zb)/D,xb-.25,zb-.05,{paint:[.50,.40,.32],seed:83,rust:.6,sky:[9,26,38]},{fascia:TR});
  {const fp=bpanel(G,xf+.56,sa,xf+.56,sb);bletters(fp,'HAUL-OUT \u00b7 STORAGE \u00b7 REPAIRS',fp.L*.72,zf+.05+.55*(zf-zb)/D-.18,.15,[.22,.26,.30],{e:.012,w:.17})}
  // bays 0-1: a sloop laid up for the winter, a ladder up her side, her mast on trestles along the back wall
  standBoat(bay(1),-41.1,0,9,{kind:'sail',top:BOATC[1],anti:ANTI[0],cabin:[.92,.90,.84]},{ladder:1});
  for(const s of [bay(0)+1.4,bay(1),bay(2)-1.4])K.box((u,v,z)=>G(xb+.6+u,s+v,z),-.3,-.3,0,.3,.3,.75,[.46,.38,.28],11,.5);K.post(G(xb+.6,bay(0)+.8,.85),G(xb+.6,bay(2)-.8,.85),.09,[.84,.84,.82],6,.06,16);
  // bay 2: the paint bay. Sheeting hung from the roof on three sides, the front curtain half drawn; a launch in grey primer inside; the extractor
  {const s0=bay(2),s1=bay(3),sh=(a,b,c,d,i)=>{const f=i%2?.78:1,w_=(.9+.15*BB(i,s0))*f;K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[[.60,.58,.53],[.57,.55,.50],[.36,.33,.28],[.40,.37,.31]].map(c=>mulc(c,w_)),5)};   // dusty, folded, dirty at the foot
   for(const s of [s0+.15,s1-.15])for(let k=0;k<12;k++){const xa=mix(xb,xf,k/12),xc=mix(xb,xf,(k+1)/12),za=mix(zb,zf,k/12)-.25,zc=mix(zb,zf,(k+1)/12)-.25,bel=.07*(k%2?1:-1);sh(G(xa,s+bel,za),G(xc,s-bel,zc),G(xc,s-bel,.05),G(xa,s+bel,.05),k)}
   for(let k=0;k<10;k++){const v0=mix(s0+.2,s1-2.2,k/10),v1=mix(s0+.2,s1-2.2,(k+1)/10),b=.1*(k%2);sh(G(xf+.25+b,v0,zf-.55),G(xf+.25+(.1-b),v1,zf-.55),G(xf+.25+(.1-b),v1,.05),G(xf+.25+b,v0,.05),k+9)}
   for(let k=0;k<4;k++){const v=s1-1.9+k*.12;K.post(G(xf+.3,v,zf-.55),G(xf+.32+.05*k,v+.05,.08),.09,[.55,.53,.48],5,.11,5)}   // the rest bunched at the post
   standBoat((s0+s1)/2,-41.3,0,5.4,{kind:'launch',top:[.68,.69,.70],anti:[.56,.20,.16],cabin:[.70,.70,.71]},{});
   const bk=bpanel(G,xb+.02,s0+.2,xb+.02,s1-.2);K.box((u,v,z)=>bk.P(v,z,u),0,2.2,2.2,.35,3.3,2.9,[.52,.54,.55],16);for(let k=0;k<5;k++)K.box((u,v,z)=>bk.P(v,z,u),.35,2.26,2.25+k*.13,.37,3.24,2.3+k*.13,[.2,.2,.2],16);
   K.post(G(xb+.25,s0+3.0,2.9),G(xb+.25,s0+3.0,zb+.9),.18,[.6,.62,.63],8,.18,16);K.post(G(xb+.25,s0+3.0,zb+.9),G(xb+.25,s0+3.0,zb+1.05),.3,[.5,.5,.52],8,.05,16);
   bboard(bpanel(G,xf+.23,s0+.4,xf+.23,s1-.4),2.7,zf-.48,2.6,.36,[.92,.88,.30],'PAINT BAY',[.12,.12,.12],{lh:.2,e:.03});
   bboard(bpanel(G,xf+.36,s0+.4,xf+.36,s1-2.4),1.2,1.5,1.0,.3,[.95,.94,.90],'NO SMOKING',[.70,.14,.10],{lh:.14,e:.02});
   for(const [v,c] of [[s1-1.2,[.56,.20,.16]],[s1-.7,[.20,.30,.50]],[s1-1.0,[.86,.86,.82]]]){const p=G(xf-.7,v,0);K.post(p,add(p,[0,0,.36]),.16,c,10,.16,16)}}
  // bay 3: the workshop, boarded in, a window with the light on and a door
  {const s0=bay(3),s1=bay(4),W=bpanel(G,xf+.05,s0,xf+.05,s1),SW={...S,paint:[.62,.40,.30],peel:.3,fade:.45,seed:84};
   bwall(W,-.1,zf-.5,SW,[[.9,2.9,1.1,2.3],[4.3,5.3,-1,2.1]]);bwin(W,1.9,1.1,2.0,1.2,{nx:4,ny:2,id:811,trim:TR,lit:.8});
   bdark(W,4.3,5.3,0,2.1,1.2);bboards(W,4.3,4.75,0,2.05,[.30,.36,.40],.02,{id:812,brace:1});for(const t of [4.24,5.36])btrim(W,t,0,t,2.15,.12,TR);btrim(W,4.2,2.15,5.4,2.15,.12,TR);
   bwall(bpanel(G,xb,s0+.05,xf,s0+.05),-.1,zf,SW,[],t=>mix(zb,zf,t/D)-.3);bwall(bpanel(G,xf,s1-.05,xb,s1-.05),-.1,zf,SW,[],t=>mix(zf,zb,t/D)-.3);
   blamp(W,3.6,2.5);bboard(W,3.6,3.15,1.6,.3,[.18,.22,.30],'WORKSHOP',[1.25,1.22,1.1],{lh:.16,e:.03})}
  // bays 4-5: timber on cantilever racks along the back wall, a dinghy upside down on trestles, oars, an outboard on its stand
  {for(const s of [bay(4)+.8,bay(5),bay(6)-.8]){K.post(G(xb+.15,s,0),G(xb+.15,s,zb-.2),.08,[.40,.40,.42],4,.08,16);for(const z of [.6,1.3,2.0,2.6])K.post(G(xb+.15,s,z),G(xb+1.5,s,z+.06),.04,[.40,.40,.42],4,.04,16)}
   for(const z of [.6,1.3,2.0,2.6])for(let k=0;k<5;k++){const c=mulc([.70,.58,.42],.78+.3*BB(z*3,k));K.box((u,v,zz)=>G(u,v,zz),xb+.25+k*.24,bay(4)+.4,z+.06,xb+.45+k*.24,bay(6)-.4,z+.1+.04*BB(k,z),c,11,.5)}
   const T=K.frameAt(G(-40.0,bay(5)+.2,0),heading(-50)+PI/2+.08);for(const v of [-1.0,1.0]){for(const e of [-1,1])K.post(T(e*.35,v,0),T(0,v,.7),.035,[.5,.42,.32],4,.035,11);K.box(T,-.4,v-.06,.66,.4,v+.06,.74,[.5,.42,.32],11,.5)}
   dinghy((u,v,z)=>T(u,v,.74+z),3.4,[.86,.30,.22]);
   for(let k=0;k<3;k++)K.post(G(xf-.4+k*.12,bay(6)-.25,.02),G(xf-.6+k*.12,bay(6)-.4,2.8),.025,[.72,.60,.42],4,.025,11);
   {const p=G(-39.2,bay(4)+1.2,0);K.post(p,add(p,[0,0,1.1]),.04,[.3,.3,.32],4,.04,16);K.box((u,v,z)=>G(-39.2+u,bay(4)+1.2+v,z),-.22,-.15,1.1,.22,.15,1.55,[.20,.20,.22],16);K.post(add(p,[0,0,1.1]),add(p,[0,.0,.25]),.05,[.62,.62,.64],5,.05,16)}}
  K.put();
 });
 GA.props.push([-83.7,-46.3,-37.5,-44.6]);
 // ---- the containers: corrugated steel with a rib every 27 cm, rust coming through the paint, a window or two cut in, the doors and their bars
 K.group({to:300,far:900},()=>{const L=6.06,Wc=2.44,Hc=2.59,TR=[.86,.84,.78];
  const box=(s0,x0,z0,col,seed,cut)=>{const S=bscheme({kind:'iron',paint:col,wood:BRUST,peel:.32,fade:.4,grime:.5,seed,H:Hc,cs:.28}),F=(u,v,z)=>G(x0-u,s0+Wc-v,z0+z);   // u along the length toward -x, v across toward -s
   const sides=[bpanel(F,0,0,L,0),bpanel(F,L,Wc,0,Wc),bpanel(F,L,0,L,Wc),bpanel(F,0,Wc,0,0)];   // +s side, -s side, the far end, the end toward the yard
   sides.forEach((pn,i)=>{const h=(cut[i]||[]).map(c=>c.slice(0,4));bwall(pn,.02,Hc-.05,{...S,seed:seed+i},h);for(const c of cut[i]||[]){const [a,b,za,zc,kind]=c;if(kind==='w')bwin(pn,(a+b)/2,za,b-a,zc-za,{nx:3,ny:2,id:seed*10+a,trim:TR,depth:.06,lit:.6,streak:0});
     else if(kind==='d'){bdark(pn,a,b,za,zc,1.2);bboards(pn,a,a+(b-a)*.55,za,zc-.04,mixc(col,[.3,.3,.3],.3),.02,{id:seed+a,brace:0})}else if(kind==='o')bdark(pn,a,b,za,zc,L-.3,[.20,.17,.14])
     for(const t of [a-.06,b+.06])btrim(pn,t,za,t,zc+.08,.12,kind==='o'?mulc(col,.8):TR);btrim(pn,a-.12,zc+.06,b+.12,zc+.06,.12,kind==='o'?mulc(col,.8):TR)}});
   // top, corner posts, rails, castings; the door end's bars (where the end is not cut)
   for(let i=0;i<4;i++){const a=i*L/4,b=(i+1)*L/4;K.q4(F(a,0,Hc),F(b,0,Hc),F(b,Wc,Hc),F(a,Wc,Hc),[0,0],[0,0],[0,0],[0,0],[bcol(S,a,2),bcol(S,b,2.2),bcol(S,b,2.4),bcol(S,a,2.1)].map(c=>mulc(c,.92)),16,[0,0,1])}
   for(const u of [0,L])for(const v of [0,Wc]){const e=u?-1:1,f=v?-1:1;K.box(F,min(u,u+e*.16),min(v,v+f*.16),0,max(u,u+e*.16),max(v,v+f*.16),Hc,mulc(col,.8),16);K.box(F,min(u,u+e*.18),min(v,v+f*.18),Hc-.12,max(u,u+e*.18),max(v,v+f*.18),Hc+.01,[.24,.22,.20],16)}
   for(const v of [0,Wc])for(const z of [0,Hc-.14])K.box(F,0,min(v,v+(v?-.12:.12)),z,L,max(v,v+(v?-.12:.12)),z+.14,mulc(col,.78),16);
   if(!cut[2])for(const v of [.35,.95,1.5,2.1])K.post(F(L+.05,v,.1),F(L+.05,v,Hc-.1),.025,[.36,.34,.32],4,.025,16);
   return F};
  const s0=-159.6,x0=-37.5;
  const A=box(s0,x0,.02,[.22,.34,.48],91,{3:[[.15,2.29,.15,2.4,'o']]});
  const B=box(s0+2.6,x0,.02,[.56,.22,.16],92,{0:[[.7,2.3,1.0,1.9,'w'],[3.0,3.9,0,2.1,'d'],[4.4,5.6,1.0,1.9,'w']]});
  const C=box(s0+1.3,x0-.08,2.63,[.30,.44,.34],93,{0:[[.8,2.4,.9,1.8,'w'],[3.6,5.2,.9,1.8,'w']],3:[[.5,1.3,0,2.05,'d'],[1.6,2.1,.9,1.8,'w']]});
  // the welder's open end of A: a bench and a welding screen in the dark; the sailmaker's and the rigger's names painted on
  {const pn=bpanel(A,0,Wc,0,0);bletters(bpanel(B,0,0,L,0),'SAILS & CANVAS',L/2,2.08,.24,[1.30,1.26,1.14],{e:.02,w:.17});bletters(bpanel(C,0,0,L,0),'RIGGING',L/2,1.98,.3,[1.30,1.26,1.14],{e:.02,w:.17});
   K.box(A,.6,.3,0,1.6,2.1,.9,[.34,.34,.35],16);K.box(A,.7,.35,.9,1.5,.6,1.3,[.5,.12,.08],16);bboard(pn,Wc/2,2.33,1.6,.2,[.14,.14,.15],'WELDING',[1.3,1.0,.3],{lh:.12,e:.03})}
  // the stair up to the top one's door: stringers, treads, a rail; the landing on two posts
  {const sTop=s0+1.3+.5,sBot=s0+7.2,xa=x0+.25,xc=x0+1.15,zt=2.63;for(const x of [xa,xc]){K.post(G(x,sBot,0),G(x,sTop+1.2,zt),.06,[.30,.32,.34],4,.06,16);K.post(G(x,sBot,.95),G(x,sTop+1.2,zt+.95),.03,[.30,.32,.34],4,.03,16)}
   for(let k=0;k<12;k++){const t=(k+.5)/12,s=mix(sBot,sTop+1.2,t),z=mix(0,zt,t);K.box((u,v,zz)=>G(u,v,zz),xa,s-.13,z-.04,xc,s+.13,z,[.40,.42,.44],16)}
   K.box((u,v,z)=>G(u,v,z),x0+.02,sTop-.6,zt-.08,xc,sTop+1.2,zt,[.40,.42,.44],16);for(const s of [sTop-.55,sTop+1.15])K.post(G(xc,s,0),G(xc,s,zt),.05,[.30,.32,.34],4,.05,16);
   K.post(G(xc,sTop-.55,zt+.95),G(xc,sTop+1.15,zt+.95),.03,[.30,.32,.34],4,.03,16);K.post(G(xc,sTop-.55,zt),G(xc,sTop-.55,zt+.95),.03,[.30,.32,.34],4,.03,16)}
  K.put()});
 GA.props.push([-159.8,-151.2,-36.2,-43.9]);
}
// the car keeps out of what stands in the yard: story.js yardBad() asks this (the lean-to, the containers, the porch posts, the pump, the service pole)
function bldBad(cs,cx){return cs>-83.8&&cs<-46.2&&cx<-37.5||cs<-152.2&&cx<-37.2||cs>-74.45&&cs<-64.95&&cx<-12.05&&cx>-14.3||cs>-73.55&&cs<-72.55&&cx<-12.95&&cx>-14.3||cs>-49.9&&cs<-49.1&&cx<-25.2&&cx>-26.0}
// each part on its own, so a throw drops one building (and says so in the console) and not the page
function bldAll(){for(const f of [bldNaomi,bldChandlery,bldHuts,bldYard])try{f()}catch(e){console.error('buildings.js '+f.name,e)}}

// ---------- LIBRA: Lantern Foot (visual-sat-sun, 24 Dec 2026) ----------
// Lantern Street's row houses (../shared/quarters.js lanternStreet) stop short of the foot on both sides, and the last house of each row shows the
// foot its bare side wall: a tall tan block with no window in it, right where the drive to dinner turns up the hill. Behind the east one, inside
// the harbor way's bend into Vallejo Street, there was nothing at all: dark ground to the sky. Now (nothing moves; the rows are found the way
// lanternStreet finds them, with the Heights' own builder, HTS.vic, so these are houses of the same row):
//   west   the row goes on past the foot to Corso Avenue's houses, the first at the foot an Edwardian, three floors, with a lit corner shop under
//          its square bay (a florist: awning, a sign on a bracket, two tubs of box)
//   east   the row goes on to the bend, and round the inside of the bend a crescent of four houses faces the corner, the last with the wine
//          merchant's shop under its bay
const VSSH={STN:[.5,.47,.42],SHOPS:[{glass:[1.0,.78,.5],awn:[.12,.30,.22],col:[.78,.75,.68]},{glass:[1.0,.66,.36],awn:[.42,.08,.10],col:[.72,.64,.48]}]};
function vssHeights(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 if(typeof WAYS!=='object'||!WAYS.lines||typeof HTS!=='object'||!HTS.vic)return;
 const W=WAYS.lines,{group,box,q,post}=K,PAL=HTS.PAL,TRIM=HTS.TRIM,ACC=HTS.ACC,mid=[],near=[];
 // a house of the row, as lanternStreet makes one (same choices from the same kind of seed)
 const opts=(mc,e,x)=>{const st=[3,3,1,2,0,3][floor(hsh(mc+1.3,e+2)*6)],k=floor(hsh(mc,e)*PAL.length);
  return {style:st,col:mul(PAL[k],.92+.16*hsh(mc,7)),trim:TRIM[floor(hsh(mc,8)*TRIM.length)],acc:ACC[floor(hsh(mc,9)*ACC.length)],door:mul(ACC[floor(hsh(mc,10)*ACC.length)],.8),
   bay:hsh(mc,11)<.5?-1:1,raise:.6+hsh(mc,12)*.7,garage:hsh(mc,13)<.55,floors:hsh(mc,14)<.35?3:2,turret:st===2&&hsh(mc,15)<.35,seed:floor(mc*13+e*7),d:13,...x}};
 // a corner shop under an Edwardian's bay (where its garage would be), G the house's frame, su the bay's middle
 const shop=(G,su,S)=>{const u0=su-1.7,u1=su+1.7,zt=2.6;
  q(G(u0,-.06,zt),G(u1,-.06,zt),G(u1,-.06,.05),G(u0,-.06,.05),mul(S.col,.55),70);
  q(G(u0+.2,-.09,zt-.25),G(u1-.2,-.09,zt-.25),G(u1-.2,-.09,.6),G(u0+.2,-.09,.6),[3.0,1.75,5],32,[0,1.75,3.0,0]);
  box(G,u0,-.16,.0,u1,-.05,.6,mul(S.col,.45),70);for(const u of [u0,u1,su])box(G,u-.06,-.14,.0,u+.06,-.04,zt,mul(TRIM[1],.9),70);
  for(let i=0;i<8;i++){const a=u0+(u1-u0)*i/8,c=u0+(u1-u0)*(i+1)/8,col=i%2?[.92,.9,.84]:S.awn;q(G(a,-.1,zt+.35),G(c,-.1,zt+.35),G(c,-1.25,zt-.15),G(a,-1.25,zt-.15),col,70);q(G(a,-1.25,zt-.15),G(c,-1.25,zt-.15),G(c,-1.25,zt-.42),G(a,-1.25,zt-.42),col,70)}
  K.lamp(G(su,-.9,zt-.5),[1,.72,.45],.8,6.0);
  const cu=u1+.25;post(G(cu,-.05,3.4),G(cu,-.9,3.4),.03,[.04,.04,.05],4,.03,70);box(G,cu-.03,-.85,2.75,cu+.03,-.2,3.32,S.awn,70);K.glow(G(cu,-.55,2.7),[1,.75,.5],.25,500);
  for(const u of [u0-.45,u1+.45]){post(G(u,-.45,0),G(u,-.45,.55),.28,[.18,.17,.16],8,.32,70);post(G(u,-.45,.55),G(u,-.45,1.05),.34,[.16,.30,.14],8,.12,70)}};
 // lanternStreet's walk down one side; the houses' frames
 const row=e=>{let m=W.M.top+8;const b=W.M.foot+(e<0?-2:-26),out=[];while(m<b-7){const Wd=7.2+floor(hsh(m*.37+e*5,3)*4)*.4;out.push({m,Wd,mc:m+Wd/2});m+=Wd}return out};
 const frameOf=(m,Wd,e,x=8)=>{const mc=m+Wd/2,P=WAYS.at('hill',mc,e*x),zt=max(WAYS.at('hill',m,e*x)[2],WAYS.at('hill',m+Wd,e*x)[2]);P[2]=zt+.15;return K.frameAt(P,WAYS.heading('hill',mc)+e*PI/2)};
 // ---- west: the row goes on past the foot nearly to Corso Avenue; the first, at the foot, an Edwardian with the florist under its bay
 {const e=-1,R=row(e),L_=R[R.length-1];if(L_){let m=L_.m+L_.Wd,first=1;const stop=W.M.foot+19;
   while(m<stop-6){const Wd=first?8.4:min(stop-m,7.2+floor(hsh(m*.37+e*5,3)*4)*.4),F=frameOf(m,Wd,e),
     o=opts(m+Wd/2,e,first?{style:3,garage:true,bay:1,floors:3,col:VSSH.SHOPS[0].col,raise:.9}:m+Wd>=stop-7?{ends:[1],floors:3}:{}),sh=first,hw=(Wd-.06)/2;   // the last shows Corso its side: windows in it
    mid.push(()=>{HTS.vic(F,Wd-.06,o,'mid');box(F,-Wd/2,-.05,-7,Wd/2,13.2,.02,mul(VSSH.STN,.55),18,[0,0,Wd,7])});near.push(()=>{HTS.vic(F,Wd-.06,o,'near');if(sh)shop(F,hw-1.75,VSSH.SHOPS[0])});m+=Wd;first=0}}}
 // ---- east: the row on to the bend (fronts 8 m out, as the row's), then the crescent inside the bend
 {const e=1,R=row(e),L_=R[R.length-1];if(L_){let m=L_.m+L_.Wd;const stop=W.M.foot-6;
   while(m<stop-6){const Wd=min(stop-m,7.2+floor(hsh(m*.37+e*5,3)*4)*.4),F=frameOf(m,Wd,e),o=opts(m+Wd/2,e,{});
    mid.push(()=>{HTS.vic(F,Wd-.06,o,'mid');box(F,-Wd/2,-.05,-7,Wd/2,13.2,.02,mul(VSSH.STN,.55),18,[0,0,Wd,7])});near.push(()=>HTS.vic(F,Wd-.06,o,'near'));m+=Wd}}
  // the bend: the harbor way leaves the hill's line at [LX, y1+30] round a 32 m radius; its pavement's inner edge is 22.6 m from the bend's middle
  const A_=W.A,y1=WAYS.lan.y1,C=[A_.LX+32,y1-2],Rf=22.6,N=4,step=PI/2/N,chord=2*Rf*sin(step/2)+.1;
  for(let i=0;i<N;i++){const f=(i+.5)*step,dir=[-cos(f),sin(f)],P=[C[0]+dir[0]*Rf,C[1]+dir[1]*Rf,0];
   // the street's height there: the nearest of the harbor way's points
   let bz=cityZ,bd=1e9;for(let k=W.M.fork;k<W.M.fork+90&&k<W.harbor.T.length;k++){const t=W.harbor.T[k],d=(t[0]-P[0])**2+(t[1]-P[1])**2;if(d<bd){bd=d;bz=t[2]}}P[2]=bz+.15;
   const F=K.frameAt(P,atan2(-dir[0],-dir[1])),last=i===N-1,mc=7777+i*13.7,
    o=opts(mc,e,last?{style:3,garage:true,bay:-1,floors:3,col:VSSH.SHOPS[1].col,d:9,raise:.7+i*.13}:{d:9,raise:.62+i*.17,floors:i%2?3:2});
   mid.push(()=>{HTS.vic(F,chord,o,'mid');box(F,-chord/2,-.05,-3,chord/2,9.2,.02,mul(VSSH.STN,.55),18,[0,0,chord,3])});
   near.push(()=>{HTS.vic(F,chord,o,'near');if(last)shop(F,-(chord/2-1.75),VSSH.SHOPS[1])})}}
 group({far:2400,bay:1},()=>{for(const f of mid)f()});group({far:320},()=>{for(const f of near)f()});
}
// ---------- number 13's east end: the side the street sees past the house (back13 builds it as a plain cream wall) ----------
// Windows of the three floors and their stone surrounds, quoins up the corner, and in the gap to the next house a garden wall with an iron gate
// between two piers with lanterns, a clipped bay tree behind it
function vss13(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 if(typeof ST!=='object'||typeof CREAM==='undefined')return;
 const {q,box,post,lamp,glow,group}=K,u1=A.house+12.1,x0=ST.line,x1=ST.line+18,c=CREAM,P=(s,x,z)=>at(s,x,z);
 const E=(u,v,z)=>P(u1+v,x0+u,z);   // u along the wall (southward, into the plot), v out of it (east), z up from the road
 group({...SG,far:1400},()=>{
  for(const xm of [3.2,7.6,12.0,15.6])for(const [z0,h,L,w] of [[1.3,2.6,xm>10?1:0,1.2],[5.6,3.3,xm<12?1:0,1.3],[9.85,2.2,xm===7.6?1:0,1.1]]){
   const a=E(xm-w/2,.03,z0+h),b=E(xm+w/2,.03,z0+h),d=E(xm+w/2,.03,z0),e=E(xm-w/2,.03,z0);q(a,b,d,e,[w,h,L+4],32,[0,h,w,0]);q(b,a,e,d,[w,h,L+4],32,[0,h,w,0]);
   box(E,xm-w/2-.15,0,z0+h,xm+w/2+.15,.16,z0+h+.2,mul(c,1.1),70);box(E,xm-w/2-.1,0,z0-.12,xm+w/2+.1,.14,z0,mul(c,1.08),70);
   for(const s of [-1,1])box(E,xm+s*(w/2+.06)-.06,0,z0,xm+s*(w/2+.06)+.06,.08,z0+h,mul(c,1.06),70)}
  // quoins at the street corner, a string course over the ground floor
  for(let z=-.2,i=0;z<12.8;z+=.62,i++)box(E,-.02,0,z,i%2?.55:.9,.1,z+.56,mul(c,1.12),70);
  box(E,0,0,4.7,18,.14,4.95,mul(c,1.1),70);
  // the garden wall in the gap, set back from the front line by the area railing's depth, with its gate
  const G=(u,v,z)=>P(u1+u,x0+.4+v,z),gw=4.2;box(G,.15,0,-.1,gw,.35,2.1,mul(c,.86),70);box(G,.1,-.05,2.1,gw+.05,.4,2.24,mul(c,1.1),70);
  for(const u of [.6,2.6]){box(G,u-.28,-.1,-.1,u+.28,.45,2.55,mul(c,1.02),70);box(G,u-.34,-.16,2.55,u+.34,.51,2.7,mul(c,1.12),70);post(G(u,.17,2.7),G(u,.17,2.86),.12,[.05,.05,.06],6,.04,70);lamp(G(u,.17,3.1),[1,.72,.42],.55,5);glow(G(u,.17,3.05),[1,.74,.45],.22,500)}
  for(let u=.95;u<2.3;u+=.11)post(G(u,.18,.05),G(u,.18,2.15),.012,[.03,.032,.035],4,.012,70);for(const z of [.15,1.0,2.08])post(G(.9,.18,z),G(2.3,.18,z),.016,[.03,.032,.035],4,.016,70);
  // a clipped bay tree in a stone urn behind it
  post(G(1.6,1.6,0),G(1.6,1.6,2.1),.07,[.30,.24,.18],5,.05,70);for(let i=0;i<10;i++){const a=i*2.4,r=.45+.15*hsh(i,3);post(G(1.6+cos(a)*.2,1.6+sin(a)*.2,2.0+.5*hsh(i,4)),G(1.6+cos(a)*r,1.6+sin(a)*r,2.5+.6*hsh(i,5)),.45,[.10,.17,.09],6,.3,70)}})}
// ---------- the pavements of Corso Avenue and Broadway at ten on a Saturday night (visual-sat-sun, round 2): the shops lit, the cafes open, and
// nobody on the pavements but the Piazza's. Now there are people out: pairs talking by the doors, someone looking in a window, a few waiting at
// the kerb's back edge, the cast's pavement folk (the five Libra packs). All on the pavement's shop half (|x| = half width + 2.4..3.2), never
// within a metre of the kerb, none round the Piazza (its own) or at the crossroads. ----------
function vssFolk(){if(typeof location==='object'&&/novss/.test(location.hash))return;if(typeof FOLK==='undefined'||typeof WAYS==='undefined'||!WAYS.lines)return;
 const W=WAYS.lines,M=W.M.hill,WHO=['m3','w2','m6','w1','w3'],H=(a,b)=>hsh(a*.613+2.9,b*1.37+7.7),hwAt=m=>{for(const [w,a,b,,hw] of W.streets)if(w==='hill'&&m>=a&&m<b)return hw;return 6};
 const put=(m,x,face,clip,seed)=>{const p=WAYS.at('hill',m,x),hd=WAYS.heading('hill',m),f=[sin(hd+face),cos(hd+face)];p[2]=max(WAYS.at('hill',m-1,x)[2],WAYS.at('hill',m+1,x)[2])+.15;
  FOLK.push({who:WHO[floor(H(seed,1)*WHO.length)],p,h:atan2(-f[0],-f[1]),clip,ph:H(seed,2)})};
 let n=0;for(let m=W.M.foot+44;m<M.side-30;m+=22+H(m,3)*10){if(m>M.pz0-30&&m<M.pz1+30||abs(m-M.bway)<26)continue;
  const e=H(m,4)<.5?-1:1,hw=hwAt(m),x=e*(hw+2.6+H(m,5)*.6),k=H(m,6);
  // facing: e>0 is the right side; +PI/2 turns a person from along the street to across it, toward the shops on that side
  if(k<.55){put(m,x,e*PI/2*.4,'talk',m);put(m+.95,x,PI+e*PI/2*.4,'talk',m+.5);n+=2}
  else if(k<.8){put(m,x+e*.5,e*PI/2,'stand',m);n++}
  else{put(m,x,H(m,7)<.5?0:PI,'stand',m);put(m+1.3,x+e*.3,H(m,8)*TAU,'stand',m+.3);n+=2}}
 VSSH.folk=n}

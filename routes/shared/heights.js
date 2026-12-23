// ---------- HARBOUR HEIGHTS (shared: Keep Up, Leo, Libra): Port Aurelia's hill of painted row houses, on the city side of Ascension Bridge ----------
// The road is heights-line.js (HL). Built here: the hill itself (a bluff over the ferry hall, gardens, the brow), Bridge Plaza beside the bridge's ramp,
// Cliff Avenue along the bluff with its stone balustrade over the bay, the Overlook garden in the sweep, Beaumont Street on the brow with Victorian and
// Edwardian row houses on both sides (bay windows, bracketed cornices, stoops with iron railings, garages under the uphill ones, painted trim), an upper
// tier of houses behind, street lanterns, plane trees, parked cars, and the Belvedere at the street's end looking over the city.
// Keep Up and Leo get it by way of buildCity (wrapped below, so it goes up wherever Keep Up's city does) and their road is laid here too;
// Libra calls HTS.build({libra:1}) itself, lays its own road along its line (the same line) and builds number 13 in the gap left for it (street.js).
// What of Keep Up's city and bridge stood where the hill now is (the yards, a stretch of the ramp's west parapet at the plaza) is left out as they are built.
const HTS=(()=>{
 const H={auto:true,libra:false};
 const KAT=()=>typeof kAt==='function'?kAt:typeof atK==='function'?atK:at;
 const L=()=>HL.line||HL.make(KAT());
 const hz=m=>HL.at(m)[2];
 // ---- the plan: [m] marks (heights-line.js HL.m), paved half widths, where the fronts stand
 const M=HL.m,BEL={m:880,R:15};
 const paved=m=>m<40?mix(7.4,5.6,sm(4,40,m)):m<M.sw0?5.6:m<M.sw1?mix(5.6,6.2,sm(M.sw0,M.sw0+40,m))*(1-sm(M.sw1-40,M.sw1,m))+5.0*sm(M.sw1-40,M.sw1,m):5.0;
 const FRONT={cliff:9.0,street:8.6};
 const PLAZA={x0:446,x1:525.7,y0:4933,y1:4996};
 // ---- the ground: designed, then pressed flat under the roads
 const zCliff=x=>hz(clamp(40+(509.3-x),40,M.sw0));
 const zStreet=x=>hz(clamp(M.street+(x-129.3),M.street,HL.end));
 function base(x,y){
  const C=cityZ-.5;let z;
  if(y<4952)z=mix(C,zCliff(x),sm(4925,4941,y));
  else if(y<5049)z=mix(zCliff(x),zStreet(x),sm(4968,5034,y));
  else z=zStreet(x)+15*sm(5052,5125,y)*(1-sm(5150,5260,y));
  if(y>4945&&y<5000&&x>PLAZA.x0-30)z=mix(z,HL.line.zy(y),sm(PLAZA.x0-30,PLAZA.x0,x)*(1-sm(4990,5004,y)));
  z=mix(z,C,sm(5170,5320,y));
  z=mix(z,C,sm(36,-110,x));
  if(y>4994)z=mix(z,C,sm(452,529,x));
  // Lantern Street (ways-line.js): the north face cut and built up to carry it down to the city, a spur of houses either side of it
  if(y>5040&&y<5560){const L_=LAN();const d=L_?abs(x-L_.x):99;if(d<64){const zr=L_.z(y)-.35,f=sm(30,64,d)+sm(L_.y1-10,L_.y1+70,y);z=mix(zr,z,clamp(f,0,1))}}
  return z}
 // Lantern Street's line, once WAYS is there (pages without it have none)
 let LW;const LAN=()=>{if(LW!==undefined)return LW;try{const W=WAYS.lines||WAYS.make(KAT());LW={x:W.A.LX,y1:WAYS.lan.y1,z:W.zLan}}catch(e){LW=null}return LW};
 const inLan=(x,y,pad=0)=>y>5040&&y<5560&&!!LAN()&&abs(x-LAN().x)<34+pad;
 // the roads' middle, a point a metre: for the nearest road to any ground point
 let G=null;
 function grid(){if(G)return G;G=new Map();for(let m=0;m<=HL.end;m++){const p=HL.at(m),k=floor(p[0]/12)*65536+floor(p[1]/12);G.has(k)||G.set(k,[]);G.get(k).push(m)}return G}
 function nearRoad(x,y,r){const g=grid();let b=r*r,bm=-1;for(let i=floor((x-r)/12);i<=floor((x+r)/12);i++)for(let j=floor((y-r)/12);j<=floor((y+r)/12);j++){const l=g.get(i*65536+j);if(l)for(const m of l){const p=HL.at(m),d=(p[0]-x)**2+(p[1]-y)**2;if(d<b){b=d;bm=m}}}return [sqrt(b),bm]}
 function ground(x,y){
  let z=base(x,y);const [d,m]=nearRoad(x,y,30);
  if(m>=0){const r0=paved(m)+(m>=M.sw0&&m<M.sw1?3:m<M.sw0?3.4:3.6);z=mix(hz(m)-.4,z,sm(r0+.5,r0+14,d))}
  const bd=hypot(x-HL.at(BEL.m)[0],y-HL.at(BEL.m)[1]);if(bd<BEL.R+18)z=mix(hz(BEL.m)-.4,z,sm(BEL.R+3,BEL.R+18,bd));
  return z}
 // inside the hill: Keep Up's pieces standing wholly within it are left out
 const core=(x,y)=>x>-120&&x<PLAZA.x1+2.8&&y>4931&&y<5560&&base(x,y)>cityZ+2;
 // at the ramp's edge (its west parapet and lamps stand on the plaza's side) only what stands up off the deck
 const inHill=p=>core(p[0],p[1])&&(p[0]<PLAZA.x1+.2||p[1]<PLAZA.y1&&p[2]>HL.line.zy(p[1])+1.2);
 // ---- palette: painted wood at night, Bully-bright enough to read; trims cream and white; doors and accents in deep colours
 const PAL=[[.5,.57,.47],[.72,.64,.48],[.42,.51,.62],[.55,.27,.24],[.62,.62,.64],[.68,.54,.28],[.52,.45,.6],[.78,.75,.68],[.3,.42,.36],[.64,.42,.34],[.4,.46,.36],[.7,.5,.52]];
 const TRIM=[[.9,.87,.78],[.94,.92,.86],[.84,.78,.62],[.86,.84,.8]],ACC=[[.45,.08,.07],[.06,.2,.14],[.66,.48,.15],[.09,.13,.27],[.17,.12,.09],[.3,.08,.2]];
 const DARK=[.05,.05,.06],IRON=[.035,.038,.045],STN=[.56,.53,.48];
 // ---- a row house. F: its frame (u across the front, 0 its middle; v back from the front wall; z up from the pavement). W wide.
 // o: style 0 Italianate (slanted bay, false front), 1 Stick (square bay, bracketed false front with a pediment), 2 Queen Anne (slanted bay, gable
 // of fish-scale shingles, a turret on some), 3 Edwardian (square bay over a garage, flat roof). lod 'mid' (body, bay, windows, cornice: seen from
 // the bridge) or 'near' (brackets, sills and hoods, stoop, railings)
 function vic(F,W,o,lod){
  const {q,box,post,tri}=K,hw=W/2,c=o.col,tr=o.trim,ac=o.acc,d=o.d||13,fh=3.3,fl=o.floors,st=o.style,gar=st===3&&o.garage,r=gar?2.9:o.raise,H=r+fl*fh+.45;
  const bs=o.bay,ub=bs*(hw-1.75),bw=1.45,p=.92,sq=st===1||st===3,ud=-bs*(hw-1.25),R=o.seed;
  const lit=(i,f)=>hsh(R+i*7.1,f*3.3+o.seed*.1)<.46?1:0;
  const win=(u,v,z,w,h,fl2,P=F)=>q(P(u-w/2,v,z+h),P(u+w/2,v,z+h),P(u+w/2,v,z),P(u-w/2,v,z),[w,h,fl2],32,[0,h,w,0]);
  // the bay's faces: [u0,v0,u1,v1] from the left as seen from the street
  const bay=sq?[[ub-bw,0,ub-bw,-p],[ub-bw,-p,ub+bw,-p],[ub+bw,-p,ub+bw,0]]:[[ub-bw,0,ub-bw+.62,-p],[ub-bw+.62,-p,ub+bw-.62,-p],[ub+bw-.62,-p,ub+bw,0]];
  const bz0=gar?2.9:r,bz1=r+fl*fh-.15;
  if(lod==='mid'){
   // the body, set back where the porch is; its roof
   box(F,-hw,1.15,-4,hw,d,H,c,70,[0,0,1,1],[.09,.09,.105],78);
   // the front wall, round the porch opening (u ud ±.78, up to r + 2.9)
   const pa=ud-.78,pb=ud+.78,pt=gar?2.7:r+2.9,zf=[-1.2,H];
   const fw=(a,b,z0,z1,col=c)=>q(F(a,0,z1),F(b,0,z1),F(b,0,z0),F(a,0,z0),col,70);
   fw(-hw,min(pa,pb),zf[0],zf[1]);fw(max(pa,pb),hw,zf[0],zf[1]);fw(min(pa,pb),max(pa,pb),pt,zf[1]);
   for(const e of [-1,1])q(F(e*hw,0,H),F(e*hw,1.15,H),F(e*hw,1.15,-4),F(e*hw,0,-4),mul(c,.8),70);
   // the porch: its sides, ceiling, the door at the back of it with a lit transom; or at the pavement beside the garage
   for(const u of [pa,pb])q(F(u,0,pt),F(u,1.15,pt),F(u,1.15,gar?0:r),F(u,0,gar?0:r),mul(c,.62),70);
   q(F(pa,0,pt),F(pb,0,pt),F(pb,1.15,pt),F(pa,1.15,pt),mul(tr,.5),70);
   const dz=gar?0:r;q(F(ud-.55,1.13,dz+2.25),F(ud+.55,1.13,dz+2.25),F(ud+.55,1.13,dz),F(ud-.55,1.13,dz),o.door,70);
   win(ud,1.12,dz+2.33,1.1,.45,1,);
   if(hsh(R,21)<.78){K.lamp(F(ud,.4,pt-.3),[1,.7,.4],.95,7.5);K.glow(F(ud,.25,pt-.12),[1,.74,.45],.32,700)}
   for(const e of o.ends||[])for(let f=0;f<fl;f++)for(const v of [3.2,8.4]){const x=e*(hw+.03),z=r+f*fh+.72;q(F(x,v-.5,z+2),F(x,v+.5,z+2),F(x,v+.5,z),F(x,v-.5,z),[1,2,4+lit(v,f+5)],32,[0,2,1,0])}
   // the plinth below the main floor
   fw(-hw,hw,-1.2,gar?.02:r-.02,mul(c,.62));
   // the bay: walls between the windows, its roof, its underside
   for(const [a,b,e,f] of bay){q(F(a,b,bz1),F(e,f,bz1),F(e,f,bz0),F(a,b,bz0),c,70)}
   q(F(ub-bw-.1,.02,bz1),F(ub+bw+.1,.02,bz1),F(ub+bw+.1,-p-.12,bz1),F(ub-bw-.1,-p-.12,bz1),[.09,.09,.1],78);
   q(F(ub-bw,0,bz0),F(ub+bw,0,bz0),F(ub+bw,-p,bz0),F(ub-bw,-p,bz0),mul(tr,.6),70);
   // windows: in the bay on every floor, over the porch, in the middle of a wide house; at the back
   for(let f=0;f<fl;f++){const z=r+f*fh+.72;if(gar&&z<2.9)continue;
    bay.forEach(([a,b,e,g],i)=>{const L_=hypot(e-a,g-b),m=[(a+e)/2,(b+g)/2],t=[(e-a)/L_,(g-b)/L_],ww=L_-.42;if(ww<.3)return;
     const P=(u,v,zz)=>F(m[0]+t[0]*u+t[1]*.03,m[1]+t[1]*u-t[0]*.03,zz);win(0,0,z,ww,2.12,4+lit(i,f),P)});
    if(f>0||gar)win(ud,-.03,gar?r+f*fh+.72:z,1.0,2.12,4+lit(5,f));
    if(W>7.9)win(ud*.18+ub*.0,-.03,z,.9,2.12,4+lit(6,f));
    for(const u of [-hw*.5,hw*.5])win(u,d+.03,z,1.0,1.9,4+lit(u>0?7:8,f+2))}
   if(gar){q(F(ub-1.3,-.04,2.45),F(ub+1.3,-.04,2.45),F(ub+1.3,-.04,0),F(ub-1.3,-.04,0),mul(o.door,.8),71)}
   // the cornice and the frieze under it; a false front, or a gable with its roof
   box(F,-hw-.06,-.5,H-.42,hw+.06,.25,H,tr,70);q(F(-hw,-.04,H-.42),F(hw,-.04,H-.42),F(hw,-.04,H-1.05),F(-hw,-.04,H-1.05),mul(ac,.9),70);
   if(st===2){const gz=H+(W*.56);tri(F(-hw,-.01,H),F(hw,-.01,H),F(0,-.01,gz),[0,0],[1,0],[.5,1],mul(c,.92),70);
    for(const e of [-1,1])q(F(e*(hw+.25),-.45,H-.15),F(0,-.45,gz+.25),F(0,d,gz+.25),F(e*(hw+.25),d,H-.15),[.55,.52,.5],31,[0,0,d,hypot(hw,gz-H)]);
    tri(F(-hw+.55,-.06,H+.32),F(hw-.55,-.06,H+.32),F(0,-.06,gz-.5),[0,0],[1,0],[.5,1],mul(ac,1.1),70);
    if(o.turret){const T=(a,rr,zz)=>F(ub+cos(a)*rr,-p*.5+sin(a)*rr*.6,zz);for(let i=0;i<8;i++){const a=i*TAU/8,b=(i+1)*TAU/8;q(T(a,1.25,H+2.6),T(b,1.25,H+2.6),T(b,1.25,bz1),T(a,1.25,bz1),i%2?mul(c,.86):c,70);tri(T(a,1.45,H+2.6),T(b,1.45,H+2.6),T(0,0,H+6.3),[0,0],[1,0],[.5,1],[.5,.48,.46],31)}post(F(ub,-p*.5,H+6.2),F(ub,-p*.5,H+7.1),.05,[.7,.55,.2],4,.02,70)}
   }else{const ph=st===1?1.5:1.05;q(F(-hw,-.02,H+ph),F(hw,-.02,H+ph),F(hw,-.02,H),F(-hw,-.02,H),c,70);box(F,-hw-.08,-.28,H+ph,hw+.08,.2,H+ph+.22,tr,70);
    if(st===1)tri(F(-1.6,-.06,H+ph+.22),F(1.6,-.06,H+ph+.22),F(0,-.06,H+ph+1.3),[0,0],[1,0],[.5,1],tr,70)}
  }else{
   // brackets under the cornice
   for(let u=-hw+.35;u<hw-.2;u+=.78)box(F,u-.07,-.46,H-1.02,u+.07,0,H-.42,tr,70);
   // sills, hoods and the panels of the bay; a hood over the porch on two brackets
   for(let f=0;f<fl;f++){const z=r+f*fh+.72;if(gar&&z<2.9)continue;
    bay.forEach(([a,b,e,g])=>{const t=[e-a,g-b],l=hypot(...t),N=k=>[t[1]/l*k,-t[0]/l*k];
     q(F(a+N(.02)[0],b+N(.02)[1],z),F(e+N(.02)[0],g+N(.02)[1],z),F(e+N(.02)[0],g+N(.02)[1],z-.62),F(a+N(.02)[0],b+N(.02)[1],z-.62),mul(tr,.92),70);
     const S=(k,zz)=>F(mix(a,e,k)+t[1]/l*.07,mix(b,g,k)-t[0]/l*.07,zz);q(S(0,z+.05),S(1,z+.05),S(1,z-.08),S(0,z-.08),tr,70);q(S(0,z+2.34),S(1,z+2.34),S(1,z+2.18),S(0,z+2.18),tr,70)});
    const uh=f>0||gar?ud:null;if(uh!==null){box(F,uh-.68,-.2,z+2.14,uh+.68,0,z+2.42,tr,70);box(F,uh-.6,-.12,z-.1,uh+.6,0,z+.02,tr,70)}}
   const pt=gar?2.7:r+2.9;box(F,ud-.98,-.48,pt,ud+.98,.02,pt+.26,tr,70);for(const e of [-.86,.86])box(F,ud+e-.06,-.42,pt-.5,ud+e+.06,0,pt,tr,70);
   // the stoop: steps out of the porch to the pavement, iron railings either side, newel posts
   if(!gar&&r>.25){const n=max(2,round(r/.19)),rise=r/n,run=.27,v1=1.1;
    for(let i=0;i<n;i++){const z=r-i*rise,v=v1-(i+1)*run;box(F,ud-.7,v,z-rise-.05,ud+.7,v+run+.02,z,mul(STN,.95),70)}
    const vEnd=v1-n*run;for(const e of [-.74,.74]){const A_=F(ud+e,.0,r+.95),B_=F(ud+e,vEnd+.15,.95),C_=F(ud+e,vEnd+.15,.05),D_=F(ud+e,0,r+.05);
     q(A_,B_,C_,D_,IRON,80,[0,1,hypot(r,.0+vEnd),0]);post(F(ud+e,vEnd+.12,0),F(ud+e,vEnd+.12,1.05),.07,mul(tr,.8),4,.06,70)}}
   // a garage door's panels, the door's brass
   if(gar)for(let i=0;i<4;i++)q(F(ub-1.25,-.06,.5+i*.5),F(ub+1.25,-.06,.5+i*.5),F(ub+1.25,-.06,.46+i*.5),F(ub-1.25,-.06,.46+i*.5),mul(o.door,.55),71);
   {const dz=gar?0:r;post(F(ud+.38,1.08,dz+1.05),F(ud+.38,1.02,dz+1.05),.05,[.75,.55,.2],6,.05,71)}
  }}
 // a house of the upper tier, seen over the roofs: a body, a bay, windows, a cornice
 function far(F,W,o){const {q,box}=K,hw=W/2,c=o.col,H=o.floors*3.3+1.2;box(F,-hw,0,-6,hw,12,H,c,70,[0,0,1,1],[.09,.09,.105],78);box(F,-hw-.06,-.45,H-.4,hw+.06,.2,H,o.trim,70);
  box(F,-hw+.5,-.8,1.2,-hw+3.3,0,H-.6,c,70);for(let f=0;f<o.floors;f++){const z=1.2+f*3.3+.7;for(const [u,w] of [[-hw+1.9,1.8],[hw-1.6,1.0]])q(F(u-w/2,u<0?-.83:-.03,z+2.1),F(u+w/2,u<0?-.83:-.03,z+2.1),F(u+w/2,u<0?-.83:-.03,z),F(u-w/2,u<0?-.83:-.03,z),[w,2.1,4+(hsh(o.seed+u,f)<.5?1:0)],32,[0,2.1,w,0])}
  q(F(-hw,-.03,H+1),F(hw,-.03,H+1),F(hw,-.03,H),F(-hw,-.03,H),c,70)}
 // number 13 as the city sees it (Keep Up, Leo): Libra builds the house itself (street.js)
 function grand(F){const {q,box}=K,S=[.9,.84,.71],hw=12,H=13.04;box(F,-hw,0,-6,hw,20,H,S,70);box(F,-hw,-.06,-1,hw,0,5.14,mul(S,.86),70);
  box(F,-hw-.12,-.82,H-.24,hw+.12,20.5,H+.1,mul(S,1.2),70);box(F,-hw,-.4,H+.1,hw,20,H+1.0,mul(S,1.08),70);q(F(-hw,.2,H+.12),F(hw,.2,H+.12),F(hw,19.6,H+.12),F(-hw,19.6,H+.12),[.16,.15,.15],78);
  for(let u=-hw+.25;u<hw-.3;u+=1.05)box(F,u,-.6,H-.82,u+.16,0,H-.24,mul(S,1.12),70);
  for(const e of [-1,1]){const a=e<0?-hw+.3:hw-3.2;box(F,a,-.95,5.1,a+2.9,0,H-1.1,mul(S,.98),70);box(F,a-.12,-1.1,H-1.1,a+3.02,0,H-.85,mul(S,1.15),70);
   for(const [z,h] of [[5.8,3.2],[9.9,2.2]])q(F(a+.7,-.98,z+h),F(a+2.2,-.98,z+h),F(a+2.2,-.98,z),F(a+.7,-.98,z),[1.5,h,5],32,[0,h,1.5,0])}
  box(F,-hw+3.3,-.9,5.0,hw-3.3,0,5.16,mul(S,1.05),70);
  for(let i=0;i<7;i++)for(let f=0;f<3;f++){const u=-hw+1.7+i*3.43,z=[1.2,5.8,9.9][f],h=[3.0,3.4,2.2][f];for(const v of [-.03,20.03]){if(v<0&&(i===0||i===6)&&f>0)continue;
   q(F(u-.65,v,z+h),F(u+.65,v,z+h),F(u+.65,v,z),F(u-.65,v,z),[1.3,h,4+(f===1||hsh(i,f)<.4?1:0)],32,[0,h,1.3,0]);if(v<0&&f===1&&i>0&&i<6)box(F,u-.9,-.3,z+h+.1,u+.9,0,z+h+.5,mul(S,1.15),70)}}
  box(F,-1.3,-8.6,2.8,1.3,0,3.1,[.05,.16,.1],70);K.lamp(F(0,-2,3.6),[1,.7,.4],1.3,12)}
 // ---- a row of houses along the road, one side, between road metres a and b; skip: [m0, m1] to leave out
 function row(a,b,e,front,o){const out=[];let m=a,i=0;
  while(m<b-6){const W=7.2+floor(hsh(m*.37+o.seed,3)*4)*.4,mc=m+W/2;if(mc+W/2>b)break;i++;
   if(!(o.skip&&o.skip.some(([s0,s1])=>mc+W/2>s0&&mc-W/2<s1))){const h=HL.heading(mc)+e*PI/2,P=HL.at(mc,e*front,.14),k=floor(hsh(mc,o.seed)*PAL.length);
    const st=o.styles[floor(hsh(mc+1.3,o.seed+2)*o.styles.length)];
    out.push({F:K.frameAt(P,h),W:W-.06,o:{style:st,col:mul(PAL[k],.92+.16*hsh(mc,7)),trim:TRIM[floor(hsh(mc,8)*TRIM.length)],acc:ACC[floor(hsh(mc,9)*ACC.length)],door:mul(ACC[floor(hsh(mc,10)*ACC.length)],.8),
     bay:hsh(mc,11)<.5?-1:1,raise:o.raise[0]+hsh(mc,12)*(o.raise[1]-o.raise[0]),garage:o.garage&&hsh(mc,13)<o.garage,floors:hsh(mc,14)<(o.three||.15)?3:2,turret:st===2&&hsh(mc,15)<.35,seed:floor(mc*13+o.seed),d:o.d||13},m:mc})}
   m+=W}
  if(out.length){(out[0].o.ends=[]).push(-e);(out[out.length-1].o.ends=out[out.length-1].o.ends||[]).push(e)}
  for(let i=1;i<out.length;i++)if(out[i].m-out[i-1].m>out[i].W/2+out[i-1].W/2+1){(out[i-1].o.ends=out[i-1].o.ends||[]).push(e);(out[i].o.ends=out[i].o.ends||[]).push(-e)}
  return out}
 // ---- the bluff under Cliff Avenue: three terraces of stone retaining wall along it, ivy and ice plant on their ledges and trailing down
 // their faces; cypresses on the ledges (planted with the trees). yT(x, t): where the bluff has come t of the way up
 const yT=(x,t)=>{let a=4925,b=4941;for(let k=0;k<18;k++){const m=(a+b)/2;if(sm(4925,4941,m)<t)a=m;else b=m}return (a+b)/2};
 const TX=[34,PLAZA.x0-26];
 function terraces(){const {q,box,put}=K,W=[.42,.38,.33],IV=[[.04,.075,.03],[.055,.085,.035],[.12,.06,.075],[.035,.06,.025]];
  for(const t of [.08,.36,.68])for(let x=TX[0];x<TX[1];x+=6){const x2=min(TX[1],x+6),ya=yT(x,t),yb=yT(x2,t),za=ground(x,ya),zb=ground(x2,yb),hW=2.6;
   q([x,ya,za+hW],[x2,yb,zb+hW],[x2,yb,za-2.5],[x,ya,za-2.5],mul(W,.85+.25*hsh(x,t*9)),18,[x,za+hW,x2,za-2.5]);
   q([x,ya-.35,za+hW+.2],[x2,yb-.35,zb+hW+.2],[x2,yb+.15,zb+hW+.2],[x,ya+.15,za+hW+.2],mul(W,1.2),70);q([x,ya-.35,za+hW+.2],[x2,yb-.35,zb+hW+.2],[x2,yb-.35,zb+hW],[x,ya-.35,za+hW],mul(W,1.05),70);
   for(let k=0;k<3;k++){const u=x+k*2+hsh(x,k)*.6,v=u+1.2+hsh(k,x)*.8,d=.9+hsh(x+k,t)*1.9,y=mix(ya,yb,(u-x)/6)-.38,z=mix(za,zb,(u-x)/6)+hW+.15,c=IV[floor(hsh(u,t*5)*4)];
    if(hsh(u,k+t)<.55)q([u,y,z],[v,y,z],[v-.2,y,z-d],[u+.25,y,z-d*.8],c,19,[u,z,v,z-d])}
   q([x,ya+.15,za+hW+.2],[x2,yb+.15,zb+hW+.2],[x2,yb+3,zb+hW+.2+.4],[x,ya+3,za+hW+.2+.4],IV[floor(hsh(x,t*3)*4)],19,[x,ya,x2,ya+3]);if(((x-TX[0])/6)%8===7)put()}}
 // ---- lanterns, trees, cars
 const lan=(p,h=3.9)=>lantern(K.frameAt(p,0),0,0,h,.62,13);
 // ---- the roads, for Keep Up and Leo (Libra lays its own along its line, the same line): asphalt, six strips across for the lamps' light
 function roads(o={}){const {q,put,group}=K,v0=o.v0??20000,col=o.col||[1,0,1];
  group({from:o.from??4600,to:o.to??7400,far:1800,flat:0},()=>{
   const X=(m,x)=>{const p=HL.at(m,x);if(m<44&&p[0]>PLAZA.x1-.15&&p[1]<PLAZA.y1)p[0]=PLAZA.x1-.15;return p};
   for(let m=2;m<BEL.m;m+=2){if(m%64===0)put();const w0=paved(m),w1=paved(m+2);for(let j=0;j<6;j++){const a=-1+j/3,b=-1+(j+1)/3;q(X(m,a*w0),X(m,b*w0),X(m+2,b*w1),X(m+2,a*w1),col,1,[a*w0,v0+m,b*w0,v0+m+2])}}
   // the Belvedere: a round of asphalt at the street's end
   const c=HL.at(BEL.m),n=28;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;for(const [r0,r1] of [[0,BEL.R*.5],[BEL.R*.5,BEL.R]])q([c[0]+r0*sin(a),c[1]+r0*cos(a),c[2]-.01],[c[0]+r0*sin(b),c[1]+r0*cos(b),c[2]-.01],[c[0]+r1*sin(b),c[1]+r1*cos(b),c[2]-.01],[c[0]+r1*sin(a),c[1]+r1*cos(a),c[2]-.01],col,1,[r0*sin(a),v0+BEL.m+r0*cos(a),r1*sin(b),v0+BEL.m+r1*cos(b)])}})}
 // ---- everything else
 function build(o={}){
  if(H.built)return;H.built=true;L();const {q,q4,tri,box,post,group,put,frameAt,lamp,glow}=K,from=o.from??4600,to=o.to??7400,lib=!!o.libra;
  const skip=lib?[[M.house-12.6,M.house+12.6]]:[];
  // the hill: a grid of ground, rock where it is steep, gardens where it is not
  group({from,to,far:2600,bay:1},()=>{const x0=-170,x1=PLAZA.x1+1.2,y0=4921,y1=LAN()?5560:5330,S=6,nx=Math.ceil((x1-x0)/S),ny=Math.ceil((y1-y0)/S),Z=[];
   for(let j=0;j<=ny;j++){Z.push([]);for(let i=0;i<=nx;i++){const x=min(x1,x0+i*S),y=y0+j*S;Z[j].push(ground(x,y))}}
   for(let j=0;j<ny;j++){if(j%6===0)put();for(let i=0;i<nx;i++){const P=(a,b)=>[min(x1,x0+(i+a)*S),y0+(j+b)*S,Z[j+b][i+a]],A=P(0,0),B=P(1,0),C=P(1,1),D=P(0,1);
    if(max(A[2],B[2],C[2],D[2])<cityZ-.3)continue;const sl=max(abs(B[2]-A[2]),abs(D[2]-A[2]),abs(C[2]-B[2]),abs(C[2]-D[2]))/S;
    const bl=A[1]<4950||A[0]>PLAZA.x0-60,rk=sl>1.45,X=A[0],Zc=(A[2]+C[2])/2,pl=rk&&bl&&sin(X*.05)+.6*sin(X*.13+Zc*.2)+.45*sin(Zc*.31+X*.02)>-.1,rock=rk&&!pl,blk=hsh(floor(X/30),floor(Zc/9)),
     GC=blk<.3?[.08,.075,.05]:blk<.42?[.085,.06,.06]:[.045,.07,.03],
     col=pl?mul(GC,.9+.16*hsh(i,j*5)):rock?mul([.23,.205,.17],.88+.2*hsh(j,i)):sl>.55?mul([.06,.07,.04],.8+.4*hsh(i,j)):mul([.065,.085,.05],.8+.4*hsh(i,j));q(A,B,C,D,col,rock?10:19,[A[0],A[1],C[0],C[1]])}}
   terraces();
   // under the ramp: the bluff's stone face from the plaza down to the street, and along the bluff's foot behind the ferry hall
   const Y=[4926,PLAZA.y1+6];for(let y=Y[0];y<Y[1];y+=6){const a=[PLAZA.x1+1.1,y,HL.line.zy(y)-.4],b=[PLAZA.x1+1.1,y+6,HL.line.zy(y+6)-.4];q(a,b,[b[0],b[1],cityZ-.5],[a[0],a[1],cityZ-.5],STN,18,[y,a[2],y+6,cityZ])}});
  // Bridge Plaza: granite setts beside the ramp; a fountain; a balustrade on the bluff over the ferry hall
  group({from,to,far:1800},()=>{const z=y=>HL.line.zy(y)-.06;
   for(let y=PLAZA.y0;y<PLAZA.y1;y+=4)for(let x=PLAZA.x0;x<PLAZA.x1;x+=8){const x2=min(PLAZA.x1,x+8),y2=y+4;q([x,y,z(y)],[x2,y,z(y)],[x2,y2,z(y2)],[x,y2,z(y2)],[.36,.34,.31],68,[x,y,x2,y2])}
   const fc=[478,4979];const F=frameAt([fc[0],fc[1],z(fc[1])],0);post(F(0,0,-.2),F(0,0,.75),4.6,mul(STN,1.05),20,4.6,70);post(F(0,0,.7),F(0,0,.78),4.0,[.04,.06,.08],20,4.0,25);
   post(F(0,0,.7),F(0,0,2.6),.7,STN,10,.5,70);post(F(0,0,2.6),F(0,0,2.9),1.6,STN,12,1.6,70);post(F(0,0,2.9),F(0,0,4.6),.22,[.25,.32,.28],8,.15,71);glow(F(0,0,3.4),[1,.8,.5],1.2,1200);lamp(F(0,0,2),[1,.75,.45],1.1,12);
   for(let x=PLAZA.x0+4;x<PLAZA.x1-1;x+=6){const p=[x,PLAZA.y0+.4,z(PLAZA.y0)];box(frameAt(p,0),-3,-.25,0,3,.25,.55,STN,70);q([x-3,PLAZA.y0+.4,p[2]+1.5],[x+3,PLAZA.y0+.4,p[2]+1.5],[x+3,PLAZA.y0+.4,p[2]+.55],[x-3,PLAZA.y0+.4,p[2]+.55],IRON,80,[0,1,6,0]);box(frameAt(p,0),2.7,-.32,0,3.3,.32,1.7,STN,70)}
   for(const x of [PLAZA.x0+10,PLAZA.x0+40])lan([x,PLAZA.y0+1.2,z(PLAZA.y0)],4.2)});
  // pavements and kerbs: both sides of Beaumont Street, the north side of Cliff Avenue, the promenade on its south side; the sweep's
  group({from,to,far:1400},()=>{const PV=[.33,.32,.3],KB=[.5,.49,.47];
   const side=(a,b,e,w0,w1)=>{for(let m=a;m<b;m+=3){const t=min(m+3,b),k0=paved(m),k1=paved(t);
    q(HL.at(m,e*k0,.14),HL.at(t,e*k1,.14),HL.at(t,e*(k1+w1),.14),HL.at(m,e*(k0+w0),.14),PV,68,[m,0,t,w0]);q(HL.at(m,e*k0,.14),HL.at(t,e*k1,.14),HL.at(t,e*k1,-.3),HL.at(m,e*k0,-.3),KB,70)}};
   put();side(44,M.sw0,1,3.4,3.4);put();side(44,M.sw0,-1,2.6,2.6);put();side(M.sw0,M.sw1,-1,2.4,2.4);side(M.sw0,M.sw1,1,2.0,2.0);put();side(M.sw1,BEL.m-BEL.R+1,1,3.6,3.6);side(M.sw1,BEL.m-BEL.R+1,-1,3.6,3.6)});
  // the balustrade on the bluff: Cliff Avenue's south side and round the outside of the sweep; stone piers, iron between, lanterns; the wall below it
  group({from,to,far:2000,bay:1},()=>{const bal=(a,b,e,off)=>{for(let m=a;m<b;m+=6){const t=min(b,m+6),A_=HL.at(m,e*off),B_=HL.at(t,e*off);
     q(add(A_,[0,0,.75]),add(B_,[0,0,.75]),add(B_,[0,0,-4]),add(A_,[0,0,-4]),mul(STN,.8),18,[m,.75,t,-4]);q(add(A_,[0,0,1.65]),add(B_,[0,0,1.65]),add(B_,[0,0,.75]),add(A_,[0,0,.75]),IRON,80,[0,1,t-m,0]);
     const F=frameAt(A_,HL.heading(m));box(F,-.34,-.34,-.2,.34,.34,1.55,STN,70);box(F,-.42,-.42,1.55,.42,.42,1.75,mul(STN,1.1),70);if(((m-a)/6)%4===0)lan(add(A_,[0,0,1.75]),2.4)}};
   bal(44,M.sw0,-1,paved(100)+2.6);put();bal(M.sw0,M.sw1,-1,0);});
  // the Overlook garden inside the sweep, and the slope beyond it: cypress and pines; plane trees along Beaumont Street; Cliff Avenue's pittosporums
  group({from,to,far:1500,bay:1},()=>{const sw=[];for(let m=M.sw0+20;m<M.sw1-20;m+=14)sw.push(HL.at(m,14+hsh(m,2)*10));for(let m=M.sw0;m<M.sw1;m+=22)sw.push(HL.at(m,-14-hsh(m,3)*12));
   for(const p of sw){p[2]=ground(p[0],p[1]);ctyTree(p,10+hsh(p[0],1)*5,4.2+hsh(p[1],2)*1.6,{grate:false})}put();
   for(let m=M.sw1+8;m<BEL.m-BEL.R-3;m+=15.2)for(const e of [-1,1]){if(lib&&abs(m-M.house)<10)continue;const p=HL.at(m+(e>0?7.6:0),e*(5.0+1.05),.14);ctyTree(p,7.5,2.9)}put();
   for(let m=60;m<M.sw0;m+=23){const p=HL.at(m,6.6,.14);ctyTree(p,6,2.4)}});
  // lanterns along both streets (Libra's number 13 has its own at the door)
  group({from,to,far:900},()=>{for(let m=52,i=0;m<M.sw0;m+=19,i++)lan(HL.at(m,paved(m)+.5,.14));for(let m=M.sw0+10;m<M.sw1;m+=20)lan(HL.at(m,paved(m)+.6,.14));
   for(let m=M.sw1+6,i=0;m<BEL.m-BEL.R;m+=17,i++){const e=i%2?1:-1;if(lib&&e>0&&abs(m-M.house)<9)continue;lan(HL.at(m,e*5.55,.14))}});
  // the Belvedere: a balustrade round its far side, lanterns on it, a bench of stone; the view east over the city and back to the bridge
  group({from,to,far:2000,bay:1},()=>{const c=HL.at(BEL.m),R=BEL.R+2.8,n=24;for(let i=0;i<n;i++){const a0=LAN()?PI*.19:PI*.06,a=a0+i/n*(PI*.94-a0),b=a0+(i+1)/n*(PI*.94-a0);
    const A_=[c[0]+R*sin(a),c[1]+R*cos(a),c[2]],B_=[c[0]+R*sin(b),c[1]+R*cos(b),c[2]];q(add(A_,[0,0,.75]),add(B_,[0,0,.75]),add(B_,[0,0,-9]),add(A_,[0,0,-9]),STN,18,[i*4,.75,i*4+4,-9]);q(add(A_,[0,0,1.6]),add(B_,[0,0,1.6]),add(B_,[0,0,.75]),add(A_,[0,0,.75]),IRON,80,[0,1,hypot(B_[0]-A_[0],B_[1]-A_[1]),0]);
    const F=frameAt(A_,a);box(F,-.34,-.34,-.2,.34,.34,1.5,STN,70);if(i%4===0)lan(add(A_,[0,0,1.5]),2.6)}
   for(let i=0;i<n;i++){const a0=LAN()?PI*.19:PI*.06,a=a0+i/n*(PI*.94-a0),b=a+(PI*.94-a0)/n,R0=BEL.R;q([c[0]+R0*sin(a),c[1]+R0*cos(a),c[2]+.14],[c[0]+R0*sin(b),c[1]+R0*cos(b),c[2]+.14],[c[0]+R*sin(b),c[1]+R*cos(b),c[2]+.14],[c[0]+R*sin(a),c[1]+R*cos(a),c[2]+.14],[.33,.32,.3],68,[0,0,R-R0,4])}});
  // the houses
  const rows=[
   ...row(104,M.sw0-6,1,FRONT.cliff,{seed:11,styles:[0,0,1,2,2],raise:[.7,1.5],three:.25}),
   ...row(M.sw1+6,BEL.m-BEL.R-2,1,FRONT.street,{seed:23,styles:[0,1,2,2,0],raise:[.8,1.6],three:.2,skip,d:15}),
   ...row(M.sw1+6,BEL.m-BEL.R-2,-1,FRONT.street,{seed:37,styles:[3,3,2,1,3],raise:[.9,1.5],garage:.6,three:.3})];
  for(let i=0;i<rows.length;i+=4){group({from,to,far:2600,bay:1},()=>{for(const h of rows.slice(i,i+4))vic(h.F,h.W,h.o,'mid')});group({from,to,far:330},()=>{for(const h of rows.slice(i,i+4))vic(h.F,h.W,h.o,'near')})}
  // the upper tier behind Beaumont Street's north side, facing the bay
  group({from,to,far:2600,bay:1},()=>{for(let x=104,i=0;x<430;i++){const W=7.4+hsh(i,41)*1.6,y=5098+hsh(i,42)*5;const z=ground(x+W/2,y)-.2;if(z>cityZ+4&&!inLan(x+W/2,y,4)){const k=floor(hsh(i,43)*PAL.length);far(frameAt([x+W/2,y,z],0),W,{col:mul(PAL[k],.85),trim:TRIM[i%4],floors:2+(hsh(i,44)<.3?1:0),seed:i})}x+=W;if(i%6===5)put()}});
  // the rest of the hill: houses stepping up and down its slopes, facing downhill, and trees between them
  {const lots=[],trees=[];for(let y=4950;y<5300;y+=17)for(let x=-90;x<520;x+=9.5){const jx=x+(hsh(x,y)-.5)*3,jy=y+(hsh(y,x)-.5)*4,z=base(jx,jy);if(z<cityZ+3.5)continue;
    if(jx>PLAZA.x0-8&&jy<PLAZA.y1+3||jx>48&&jx<122&&jy>4958&&jy<5042)continue;const [d]=nearRoad(jx,jy,40);if(d<26)continue;
    if(jy>5092&&jy<5112&&jx>100&&jx<432||inLan(jx,jy,6))continue;const bd=hypot(jx-HL.at(BEL.m)[0],jy-HL.at(BEL.m)[1]);if(bd<BEL.R+22)continue;
    const gx=base(jx+4,jy)-base(jx-4,jy),gy=base(jx,jy+4)-base(jx,jy-4),g=hypot(gx,gy)/8;if(g>1.2){if(hsh(jx,7)<.5)trees.push([jx,jy]);continue}
    if(hsh(jx,jy)<.18){trees.push([jx,jy]);continue}lots.push([jx,jy,g<.05?0:round(atan2(gx,gy)/(PI/6))*(PI/6)])}
   for(let i=0;i<lots.length;i+=8)group({from,to,far:2400,bay:1},()=>{for(const [x,y,h] of lots.slice(i,i+8)){const F0=frameAt([x,y,0],h),fz=base(...F0(0,-1,0).slice(0,2))-.1,k=floor(hsh(x,y+1)*PAL.length);
     far(frameAt([x,y,fz],h),7.2+hsh(y,x)*1.6,{col:mul(PAL[k],.85),trim:TRIM[floor(hsh(x,3)*4)],floors:2+(hsh(x,y+2)<.3?1:0),seed:floor(x*7+y)})}});
   group({from,to,far:1600,bay:1},()=>{for(let i=0;i<trees.length;i++){const [x,y]=trees[i];if(i%30===0)put();ctyTree([x,y,base(x,y)-.2],8+hsh(x,y)*6,3.2+hsh(y,x)*2,{grate:false})}
    for(let x=-60;x<PLAZA.x0;x+=11+hsh(x,1)*8){if(x>TX[0]&&x<TX[1]&&hsh(x,5)<.5)continue;const y=4931+hsh(x,2)*8;ctyTree([x,y,base(x,y)-.2],7+hsh(x,3)*5,3+hsh(x,4)*1.5,{grate:false})}
    put();for(const t of [.08,.36,.68])for(let x=TX[0]+5;x<TX[1]-3;x+=13+hsh(x,t*11)*12){const y=yT(x,t)+1.6;const z=ground(x,yT(x,t))+2.8;
     if(typeof TREES!=='undefined'&&TREES.cypress)TREES.cypress(x,y,z,7+hsh(x,t)*5,[0,1]);else ctyTree([x,y,z],8,1.6,{grate:false})}});
   H.lots=lots.length;H.trees=trees.length}
  if(!lib)group({from,to,far:2600,bay:1},()=>grand(frameAt(HL.at(M.house,FRONT.street+1,.14),HL.heading(M.house)+PI/2)));
  // cars at the kerbs
  for(let m=M.sw1+14,i=0;m<BEL.m-BEL.R-6;m+=11+hsh(i,5)*9,i++){const e=hsh(i,6)<.5?1:-1;if(lib&&e>0&&abs(m-M.house)<26||hsh(i,7)<.35)continue;
   PARKED.push({mesh:['sedan','towncar','suv','sedan'][floor(hsh(i,8)*4)],paint:[[.02,.02,.026],[.38,.39,.4],[.08,.12,.2],[.25,.03,.04],[.7,.7,.68]][floor(hsh(i,9)*5)],p:HL.at(m,e*3.95,0),h:HL.heading(m)+(e<0?PI:0),...(lib?{s:HL.s0+m,x:e*3.95}:{})})}
  for(let m=120,i=0;m<M.sw0-10;m+=13+hsh(i,15)*10,i++)if(hsh(i,16)<.5)PARKED.push({mesh:['sedan','towncar','suv'][floor(hsh(i,17)*3)],paint:[[.02,.02,.026],[.38,.39,.4],[.08,.12,.2]][floor(hsh(i,18)*3)],p:HL.at(m,4.35,0),h:HL.heading(m)});
  if(!lib)roads({from,to})}
 // ---- Keep Up's pieces built while this wrapper is on: whatever stands wholly inside the hill is left out
 function cut(fn){return function(...a){
  const o={q:K.q,q4:K.q4,tri:K.tri,post:K.post,box:K.box,lamp:K.lamp,glow:K.glow},inn=inHill,all=(...P)=>P.every(inn);L();
  K.q=(A,B,C,D,...r)=>{if(!all(A,B,C,D))o.q(A,B,C,D,...r)};K.q4=(A,B,C,D,...r)=>{if(!all(A,B,C,D))o.q4(A,B,C,D,...r)};K.tri=(A,B,C,...r)=>{if(!all(A,B,C))o.tri(A,B,C,...r)};
  K.post=(P,Q,...r)=>{if(!all(P,Q))o.post(P,Q,...r)};K.box=(F,u0,v0,z0,u1,v1,z1,...r)=>{if(!all(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0)))o.box(F,u0,v0,z0,u1,v1,z1,...r)};
  K.lamp=(p,...r)=>{if(!inn(p))o.lamp(p,...r)};K.glow=(p,...r)=>{if(!inn(p))o.glow(p,...r)};
  try{return fn.apply(this,a)}finally{Object.assign(K,o)}}}
 Object.assign(H,{paved,ground,base,core,build,roads,cut,vic,PAL,TRIM,ACC,BEL,PLAZA,FRONT,built:false});
 return H})();
// wherever Keep Up's city and bridge go up, the Heights go up with them (Libra builds its own, see ../libra/build.js)
if(typeof buildCity==='function'){const b0=buildCity;buildCity=function(...a){const r=HTS.cut(b0).apply(this,a);if(HTS.auto)HTS.build({});return r}}
if(typeof buildBridge==='function'){const b1=buildBridge;buildBridge=function(...a){return HTS.cut(b1).apply(this,a)}}

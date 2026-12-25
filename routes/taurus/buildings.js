// ---------- TAURUS: the estate's buildings (owner: vineyard-buildings; started by w4-vineyard 23 Dec and handed over).
// Napa / Sonoma estate architecture in October light, through the game's PS2 eyes: stone and timber, deep eaves, shutters, warm windows.
//  stHouse()     the Sterling house and its forecourt                                   (sterling() calls it; Sagittarius's stShared() too)
//  stEntrance()  the entrance at the county road: piers, lanterns, the iron arch and its carved board, the gate lodge   (sterling())
//  stFarm()      Hank's farmstead: farmhouse and porch, red barn, water tower, the equipment shed                    (sterling())
//  bdWinery()    the stone winery, its crush pad and the tasting room and terrace     (places.js grounds() calls it in place of its own winery)
//  bdGate()      the iron gate leaves and the low walls at the gate                    (places.js gate() calls it in place of its own)
//  bdSigns()     rows 13-15 of the signs picture (build.js signs() calls it; rows 11-12 are vineyard-table's)
// Shared helpers (ST, stOlive, stLav, stBox, stRose, stWall, stGravel, stPath) are in sterling.js, which loads first. Every name here starts with bd or st.
// Only surfaces both valley kits have (k 4, 5, 7, 8, 11, 12, 13, 16, 19, 23, 26, 27, 28, 29). Colours may carry a fourth value: how much sky the spot sees (ao),
// so the foot of a wall, the underside of the eaves and the back of a loggia go darker the way they do in the real thing.

const BD={
 stone:mulc(SANDST,.92),stoneD:mulc(SANDST,.78),pale:[1.02,.95,.83],trim:[1.0,.97,.90],cream:[.98,.92,.80],
 shut:[.21,.34,.28],roof:[.62,.54,.48],soffit:[.50,.37,.27],door:[.36,.22,.13],glass:[.24,.28,.33],glow:[.86,.64,.38],lamp:[1.30,.98,.58],
 copper:[.62,.40,.26],steel:[.80,.82,.83],conc:[.74,.72,.68],flag:mulc(SANDST,.98),leaf:[.40,.56,.30],gera:[1.75,.16,.13],bougain:[1.55,.20,.66],
 ivy:[1.25,.22,.12],ivy2:[1.05,.42,.14],canvas:[1.02,.98,.90],tank:[.86,.88,.89]
};
const bdC=(c,a)=>[c[0],c[1],c[2],a];
// a box like K.box, but the uv runs in metres from the frame's origin (so stone and boards carry on from one box to the next) and the sides
// darken towards the foot (aoB) and towards the top (aoT: under eaves). lid=null leaves the top off
function bdBox(F,u0,v0,z0,u1,v1,z1,c,k=5,um=1,aoB=.62,aoT=1,lid=c,kl=k){const m=um||1,T=bdC(c,aoT),B=bdC(c,aoB),col=[T,T,B,B],{q4}=K,U0=u0/m,U1=u1/m,V0=v0/m,V1=v1/m,Z0=z0/m,Z1=z1/m;
 q4(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),[U0,Z1],[U1,Z1],[U1,Z0],[U0,Z0],col,k);
 q4(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),[U1,Z1],[U0,Z1],[U0,Z0],[U1,Z0],col,k);
 q4(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),[V0,Z1],[V1,Z1],[V1,Z0],[V0,Z0],col,k);
 q4(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),[V1,Z1],[V0,Z1],[V0,Z0],[V1,Z0],col,k);
 if(lid)q4(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),[U0,V1],[U1,V1],[U1,V0],[U0,V0],bdC(lid,1),kl)}
// mirrored and turned frames, so one window or door routine serves every face: in each, the face is the plane v = f facing +v
const bdBack=F=>(u,v,z=0)=>F(-u,-v,z),bdEast=F=>(u,v,z=0)=>F(v,-u,z),bdWest=F=>(u,v,z=0)=>F(-v,u,z);
// quoins: the dressed corner stones, long and short in turn, standing a little proud of both faces. du, dv: which way the corner faces
function bdQuoins(F,u,v,du,dv,z0,z1,c=BD.pale,h=.38){for(let i=0,z=z0;z<z1-.08;i++,z+=h){const L=i%2?.36:.66,S=i%2?.66:.36,zt=min(z+h-.035,z1),ua=u+du*.04,va=v+dv*.04,ub=u-du*L,vb=v-dv*S;
 bdBox(F,min(ua,ub),min(va,vb),z,max(ua,ub),max(va,vb),zt,mulc(c,.94+.1*hsh(i,u*3+v)),29,1.1,.9,1,null)}}
// a hipped roof over u0..u1, v0..v1 (eaves at z, ridge zr, overhang o): the slopes, a fascia, the soffit under the eaves going dark,
// rafter tails along the sides listed in tails ('f' front +v, 'b' back, 'e' +u end, 'w' -u end), a copper gutter front and back, ridge and hip caps
function bdHip(F,u0,u1,v0,v1,z,zr,o,c,k=12,tails='',fas=BD.trim){const {q4,post,tri}=K,hw=(v1-v0)/2,vc=(v0+v1)/2,sl=(zr-z)/hw,ze=z-o*sl,cu=(u0+u1)/2,r0=min(u0+hw,cu),r1=max(u1-hw,cu),
  A=F(u0-o,v0-o,ze),B=F(u1+o,v0-o,ze),C=F(u1+o,v1+o,ze),D=F(u0-o,v1+o,ze),P0=F(r0,vc,zr),P1=F(r1,vc,zr),L=hypot(hw+o,zr-ze)/1.4,Le=hypot(r0-u0+o,zr-ze)/1.4,lo=bdC(c,.86),hi=bdC(c,1);
 q4(D,C,P1,P0,[(u0-o)/1.4,0],[(u1+o)/1.4,0],[r1/1.4,L],[r0/1.4,L],[lo,lo,hi,hi],k);
 q4(B,A,P0,P1,[(u1+o)/1.4,0],[(u0-o)/1.4,0],[r0/1.4,L],[r1/1.4,L],[lo,lo,hi,hi],k);
 tri(A,D,P0,[(v0-o)/1.4,0],[(v1+o)/1.4,0],[vc/1.4,Le],bdC(c,.93),k);tri(C,B,P1,[(v1+o)/1.4,0],[(v0-o)/1.4,0],[vc/1.4,Le],bdC(c,.93),k);
 // the fascia board round the eaves, and under it the soffit sloping back up to the wall, dark
 const dn=p=>add(p,[0,0,-.24]),W=[F(u0,v0,z-.1),F(u1,v0,z-.1),F(u1,v1,z-.1),F(u0,v1,z-.1)],E=[A,B,C,D];
 for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4],wa=W[i],wb=W[(i+1)%4];q4(a,b,dn(b),dn(a),[0,0],[1,0],[1,.3],[0,.3],bdC(fas,.9),5);q4(dn(a),dn(b),wb,wa,[0,0],[1,0],[1,1],[0,1],[bdC(BD.soffit,.55),bdC(BD.soffit,.55),bdC(BD.soffit,.3),bdC(BD.soffit,.3)],11)}
 // rafter tails under the eaves
 const tail=(p,q)=>post(p,q,.055,mulc(BD.soffit,.9),4,.05,11);
 if(tails.includes('f'))for(let u=u0+.3;u<u1-.1;u+=.62)tail(F(u,v1,z-.16),F(u,v1+o-.04,ze-.2));
 if(tails.includes('b'))for(let u=u0+.3;u<u1-.1;u+=.62)tail(F(u,v0,z-.16),F(u,v0-o+.04,ze-.2));
 if(tails.includes('e'))for(let v=v0+.3;v<v1-.1;v+=.62)tail(F(u1,v,z-.16),F(u1+o-.04,v,ze-.2));
 if(tails.includes('w'))for(let v=v0+.3;v<v1-.1;v+=.62)tail(F(u0,v,z-.16),F(u0-o+.04,v,ze-.2));
 // gutters front and back, the ridge and the hips capped
 for(const [a,b] of [[D,C],[A,B]])post(add(a,[0,0,-.1]),add(b,[0,0,-.1]),.075,BD.copper,6,.075,16);
 const cap=mulc(c,.82);post(P0,P1,.1,cap,6,.1,k);for(const [a,b] of [[A,P0],[D,P0],[B,P1],[C,P1]])post(a,b,.075,cap,5,.075,k);
 return {ze,sl}}
// a dormer on the +v slope of such a roof: front wall at v = vf, centred at u, its window w wide; zs: the slope's height at vf
function bdDormer(F,u,vf,zs,sl,w,c,wall=BD.cream){const h=1.6,vb=vf-h/sl-.2,zt=zs+h,ge=.6,{q4,tri}=K,hw=w/2+.35,vr=vf-(h+ge+.1)/sl,ve=vf-(h-.2)/sl;
 bdBox(F,u-hw,vb,zs-.4,u+hw,vf,zt,wall,13,1,.75,.7,null);
 tri(F(u-hw-.05,vf+.02,zt),F(u+hw+.05,vf+.02,zt),F(u,vf+.02,zt+ge),[0,0],[1,0],[.5,1],wall,13);
 for(const e of [-1,1]){const a=F(u,vf+.45,zt+ge+.05),b=F(u,vr,zt+ge+.05),cc=F(u+e*(hw+.3),ve,zt-.2),d=F(u+e*(hw+.3),vf+.45,zt-.2);q4(a,b,cc,d,[0,0],[(vf-vr+.45)/1.4,0],[(vf-ve+.45)/1.4,.8],[0,.8],c,12);
  q4(d,cc,add(cc,[0,0,-.18]),add(d,[0,0,-.18]),[0,0],[1,0],[1,1],[0,1],BD.trim,5)}
 K.post(F(u,vf+.45,zt+ge+.08),F(u,vr,zt+ge+.08),.07,mulc(c,.8),5,.07,12);
 bdWin(F,u,vf,zs+.28,w,1.0,{shut:null,rows:2,lit:.35})}
// a window in the plane v = f, facing +v: a dark pane that gives back the sky, a warm lamp low in some, curtains drawn to the sides,
// a painted sash of cols x rows panes, its casing or (stone) a dressed lintel and sill, louvred shutters folded back, and if box a flower box of geraniums
function bdWin(F,u,f,z,w,h,o={}){const {q}=K,sh=o.shut===undefined?BD.shut:o.shut,fr=o.frame||BD.trim,cols=o.cols||2,rows=o.rows||(h>1.5?3:2),g=f+.014,ul=u-w/2,ur=u+w/2,top=o.arch?z+h+w/2:z+h;
 q(F(ul,g,z+h),F(ur,g,z+h),F(ur,g,z),F(ul,g,z),BD.glass,7);
 if(o.arch){const n=10,c=[u,z+h];for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI;K.tri(F(c[0],g,c[1]),F(c[0]+cos(a)*w/2,g,c[1]+sin(a)*w/2),F(c[0]+cos(b)*w/2,g,c[1]+sin(b)*w/2),[0,0],[1,0],[0,1],BD.glass,7)}}
 if(o.lit)q(F(ul+w*.18,g+.004,z+h*.58),F(ur-w*.18,g+.004,z+h*.58),F(ur-w*.18,g+.004,z+.06),F(ul+w*.18,g+.004,z+.06),mulc(BD.glow,o.lit),19);
 if(o.curtain!==false)for(const e of [-1,1]){const a=e<0?ul:ur-w*.17,b=a+w*.17;q(F(a,g+.007,z+h*.97),F(b,g+.007,z+h*.97),F(b,g+.007,z+.05),F(a,g+.007,z+.05),[.94,.88,.76],23)}
 // the sash
 const bar=.035,sc=o.sash||fr;for(let i=1;i<cols;i++){const x=ul+w*i/cols;bdBox(F,x-bar/2,g,z,x+bar/2,g+.04,top-.02,sc,5,1,1,1,sc)}
 for(let j=1;j<rows;j++){const y=z+h*j/rows;bdBox(F,ul,g,y-bar/2,ur,g+.04,y+bar/2,sc,5,1,1,1,sc)}
 if(o.arch){const n=10,c=[u,z+h];bdBox(F,ul,g,z+h-bar/2,ur,g+.04,z+h+bar/2,sc,5);for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI;K.post(F(c[0]+cos(a)*w/2,g+.02,c[1]+sin(a)*w/2),F(c[0]+cos(b)*w/2,g+.02,c[1]+sin(b)*w/2),.05,sc,4,.05,5)}}
 // the casing: a stone lintel and sill on stone walls, painted trim on boards
 if(o.stone){const sc2=mulc(BD.pale,.98);if(!o.arch)bdBox(F,ul-.22,f,z+h,ur+.22,f+.12,z+h+.3,sc2,29,1.1,.95,1);
  else{const n=9,c=[u,z+h],r0=w/2+.02,r1=w/2+.34;for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI,P_=(r,t)=>F(c[0]+cos(t)*r,f+.1,c[1]+sin(t)*r);K.q4(P_(r1,a),P_(r1,b),P_(r0,b),P_(r0,a),[0,0],[.4,0],[.4,.3],[0,.3],bdC(mulc(sc2,.96+.08*(i%2)),.95),29)}
   bdBox(F,u-.15,f,c[1]+w/2-.05,u+.15,f+.16,c[1]+w/2+.42,sc2,29,1.1,1,1)}
  bdBox(F,ul-.16,f,z-.16,ur+.16,f+.18,z,sc2,29,1.1,.8,1);for(const e of [-1,1])bdBox(F,e<0?ul-.1:ur,f,z,e<0?ul:ur+.1,f+.07,z+h,fr,5,1,.9,1)}
 else{bdBox(F,ul-.16,f,top,ur+.16,f+.1,top+.2,fr,5,1,.85,1);bdBox(F,ul-.12,f,top+.2,ur+.12,f+.14,top+.26,fr,5,1,.6,1);bdBox(F,ul-.13,f,z-.14,ur+.13,f+.15,z,fr,5,1,.8,1);
  for(const e of [-1,1])bdBox(F,e<0?ul-.12:ur,f,z,e<0?ul:ur+.12,f+.08,top,fr,5,1,.9,1)}
 // shutters: louvred (k 13's boards every 16 cm), a stile each side, folded back flat on the wall
 if(sh&&!o.arch)for(const e of [-1,1]){const a=e<0?ul-.14-w/2:ur+.14,b=a+w/2;bdBox(F,a,f,z,b,f+.045,z+h,sh,13,1,.85,1,null);
  for(const x of [a,b-.07])bdBox(F,x,f+.045,z,x+.07,f+.065,z+h,mulc(sh,.9),5,1,.85,1);for(const y of [z,z+h*.5-.04,z+h-.08])bdBox(F,a,f+.045,y,b,f+.065,y+.08,mulc(sh,.9),5,1,.85,1)}
 if(o.box){const z0=z-.42;bdBox(F,ul-.05,f+.16,z0,ur+.05,f+.42,z-.14,o.boxc||mulc(sh||BD.shut,.95),11,1,.7,1,[.20,.14,.09]);
  for(let i=0;i<6;i++){const x=ul+w*(i+.5)/6,p=F(x,f+.29,z-.16);bdLeafBall(p,.17,BD.leaf,i);if(i%2===0||hsh(i,u)<.6)bdLeafBall(add(p,[0,0,.12]),.1,BD.gera,i+7,1)}}}
// a little ball of leaves (k 4 sprays, crossed): the flowers in the boxes and the pots
function bdLeafBall(p,r,c,i=0,cell=2){for(let j=0;j<3;j++){const a=j*1.05+i*.7,u=[cos(a)*r,sin(a)*r,0];K.q(add(sub(p,u),[0,0,r]),add(add(p,u),[0,0,r]),add(p,u),sub(p,u),mulc(c,.85+.3*hsh(i,j)),4,FL(cell,1),[-sin(a),cos(a),.4])}}
// a wall lantern: an iron bracket and a cage of warm glass
function bdLamp(F,u,f,z,s=1){const {post}=K;post(F(u,f,z+.42*s),F(u,f+.32*s,z+.42*s),.02*s,IRON,4);bdBox(F,u-.13*s,f+.22*s,z,u+.13*s,f+.48*s,z+.04*s,IRON,16,1,1,1);
 for(const [a,b] of [[-.11,.24],[.11,.24],[.11,.46],[-.11,.46]])post(F(u+a*s,f+b*s,z),F(u+a*s,f+b*s,z+.36*s),.012*s,IRON,4);
 bdBox(F,u-.1*s,f+.25*s,z+.04*s,u+.1*s,f+.45*s,z+.33*s,BD.lamp,19,1,1,1,null);const t=[F(u-.15*s,f+.2*s,z+.36*s),F(u+.15*s,f+.2*s,z+.36*s),F(u+.15*s,f+.5*s,z+.36*s),F(u-.15*s,f+.5*s,z+.36*s)],tp=F(u,f+.35*s,z+.55*s);
 for(let i=0;i<4;i++)K.tri(t[i],t[(i+1)%4],tp,[0,0],[1,0],[.5,1],IRON,16)}
// a lantern hanging on a chain from p (a ceiling, a beam)
function bdPendant(p,l=.55,s=1){const {post}=K,T=K.frameAt(add(p,[0,0,-l-.5*s]),.3);post(p,add(p,[0,0,-l]),.01,IRON,3);
 bdBox(T,-.13*s,-.13*s,0,.13*s,.13*s,.04*s,IRON,16);for(const [a,b] of [[-.11,-.11],[.11,-.11],[.11,.11],[-.11,.11]])post(T(a*s,b*s,0),T(a*s,b*s,.38*s),.012*s,IRON,4);
 bdBox(T,-.1*s,-.1*s,.04*s,.1*s,.1*s,.36*s,BD.lamp,19,1,1,1,null);const t=[T(-.15*s,-.15*s,.38*s),T(.15*s,-.15*s,.38*s),T(.15*s,.15*s,.38*s),T(-.15*s,.15*s,.38*s)],tp=T(0,0,.5*s);
 for(let i=0;i<4;i++)K.tri(t[i],t[(i+1)%4],tp,[0,0],[1,0],[.5,1],IRON,16)}
// a pair of doors in the plane v = f: framed panels (k 11), under a fanlight of warm glass; arch: a round head in dressed stone
function bdDoor(F,u,f,z,w,h,c=BD.door,o={}){const {q}=K,ul=u-w/2,ur=u+w/2,g=f+.02;q(F(ul,g,z+h),F(ur,g,z+h),F(ur,g,z),F(ul,g,z),c,11,[ul/.9,(z+h)/.9,ur/.9,z/.9]);
 for(const x of [ul,u-.03,ur-.07])bdBox(F,x,g,z,x+.07,g+.05,z+h,mulc(c,.8),11,1,.8,1);for(const y of [z,z+h*.42,z+h-.09])bdBox(F,ul,g,y,ur,g+.05,y+.09,mulc(c,.8),11,1,.8,1);
 for(const e of [-1,1])bdBox(F,u+e*.18-.02,g+.05,z+h*.5-.05,u+e*.18+.02,g+.09,z+h*.5+.05,[.70,.56,.30],16);
 if(o.fan){const n=10,r=w/2,cz=z+h;for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI;K.tri(F(u,g,cz),F(u+cos(a)*r,g,cz+sin(a)*r),F(u+cos(b)*r,g,cz+sin(b)*r),[0,0],[1,0],[0,1],mulc(BD.glow,.9),19)}
  for(let i=1;i<5;i++){const a=i/5*PI;K.post(F(u,g+.02,cz),F(u+cos(a)*r,g+.02,cz+sin(a)*r),.022,BD.trim,4)}
  const sc=BD.pale,r0=r+.03,r1=r+.4;for(let i=0;i<11;i++){const a=i/11*PI,b=(i+1)/11*PI,P_=(rr,t)=>F(u+cos(t)*rr,f+.12,cz+sin(t)*rr);K.q4(P_(r1,a),P_(r1,b),P_(r0,b),P_(r0,a),[0,0],[.4,0],[.4,.3],[0,.3],bdC(mulc(sc,.95+.08*(i%2)),.95),29)}
  bdBox(F,u-.18,f,cz+r-.05,u+.18,f+.18,cz+r+.5,sc,29,1.1,1,1)}
 for(const e of [-1,1])bdBox(F,e<0?ul-.18:ur,f,z,e<0?ul:ur+.18,f+.12,z+h,o.fan?BD.pale:BD.trim,o.fan?29:5,1.1,.85,1);if(!o.fan)bdBox(F,ul-.22,f,z+h,ur+.22,f+.14,z+h+.26,BD.trim,5,1,.85,1)}
// climbing flowers along a list of points on a wall (bougainvillea, Boston ivy gone red): k 4 sprays laid nearly flat on it. N: the wall's outward normal
function bdClimb(pts,N,c,sz=.55,step=.35){let i=0;for(let t=0;t<pts.length-1;t++){const a=pts[t],b=pts[t+1],l=hypot(...sub(b,a)),n=max(1,round(l/step));for(let j=0;j<n;j++){const p=add(lerp(a,b,j/n),mul(N,.06+.08*hsh(i,t)));
 const ang=hsh(i,7)*TAU,s=sz*(.7+.6*hsh(i,3)),U=unit(cross(N,[0,0,1])),V=[0,0,1],ca=cos(ang),sa=sin(ang),X=add(mul(U,ca*s),mul(V,sa*s)),Y=add(mul(U,-sa*s),mul(V,ca*s)),Nn=unit(add(N,[0,0,.3]));
 K.q(add(sub(p,X),Y),add(add(p,X),Y),sub(add(p,X),Y),sub(sub(p,X),Y),mulc(c,.8+.4*hsh(i,5)),4,FL(floor(hsh(i,11)*3),1),Nn);i++}}}
// a terracotta pot with a little tree in it (a lemon or an olive)
function bdPot(x,y,z,s=1,fruit=true){const {post}=K;post([x,y,z],[x,y,z+.55*s],.26*s,[1.05,.56,.36],10,.34*s,5);post([x,y,z+.55*s],[x,y,z+.62*s],.37*s,[1.0,.52,.34],10,.37*s,5);
 post([x,y,z+.55*s],[x,y,z+1.4*s],.035*s,[.42,.34,.26],4);for(let i=0;i<5;i++){const a=i*1.26+x,p=[x+cos(a)*.22*s,y+sin(a)*.22*s,z+(1.35+.25*hsh(i,y))*s];bdLeafBall(p,.32*s,[.30,.46,.24],i+round(x*7),i%3)}
 if(fruit)for(let i=0;i<7;i++){const a=i*.9+y;post([x+cos(a)*.3*s,y+sin(a)*.3*s,z+(1.45+.3*hsh(i,x))*s],[x+cos(a)*.3*s,y+sin(a)*.3*s,z+(1.5+.3*hsh(i,x))*s],.045*s,[1.6,1.3,.25],6,.045*s,5)}}

// ===== the house =====
// Two storeys: the ground floor of the winery's sandstone with dressed quoins, the upper of cream boards under a deep hipped roof of cedar shingles with three dormers,
// rafter tails and copper gutters, two tall stone chimneys with their pots; a loggia of five arches on piers with a balcony of iron over it and flower boxes on the rail,
// lanterns hanging in its bays, French doors behind it; a lower stone wing to the north with a pergola terrace under an old vine; bougainvillea up the south end;
// the forecourt of gravel round a fountain, olives round it, lavender and box along the front, roses at the corners, lemon trees in pots by the steps
function stHouse(){const [cx,cy]=ST.house.c,z=ground(cx,cy)+.15,F=K.frameAt([cx,cy,z],ST.house.a),{q,post}=K,S=BD.stone,SD=BD.stoneD,fv=6;
 K.group({far:1600},()=>{
  // the plinth and terrace: stone down into the ground, so the house sits on its land wherever it falls away; a coping round its edge
  bdBox(F,-18.2,-7,-1.6,11.4,10.2,.55,SD,29,1.4,.45,.95,mulc(SANDST,.95),29);
  for(const [a,b,c,d] of [[-18.35,9.95,-2.6,10.35],[2.6,9.95,11.55,10.35],[-18.35,-7.15,11.55,-6.85],[11.2,-7.15,11.55,10.35],[-18.35,-7.15,-18.05,10.35]])bdBox(F,a,b,.48,c,d,.62,mulc(SANDST,1.05),29,1.1,.85,1);
  // steps down to the forecourt, wider at the foot
  for(let i=0;i<6;i++)bdBox(F,-2.2-i*.22,fv+3.65+i*.36,i<5?.55-.15*(i+1)-.15:-1.2,2.2+i*.22,fv+4.03+i*.36,.55-.15*(i+1),mulc(SANDST,1.0),29,1.2,.7,1);
  // the main block: stone below with quoins at the corners, a string course, boards above under a frieze
  bdBox(F,-10,-6,.55,10,6,3.9,S,29,2.2,.5,.9,null);
  for(const [u,v,du,dv] of [[-10,-6,-1,-1],[10,-6,1,-1],[10,6,1,1],[-10,6,-1,1]])bdQuoins(F,u,v,du,dv,.55,3.9);
  bdBox(F,-10.12,-6.12,3.9,10.12,6.12,4.16,mulc(SANDST,1.06),29,1.2,.75,1);
  bdBox(F,-10,-6,4.16,10,6,7.1,BD.cream,13,1,.8,.5,null);
  bdBox(F,-10.04,-6.04,6.78,10.04,6.04,7.1,BD.trim,5,1,.55,.45,null);
  for(const [u,v] of [[-10,-6],[10,-6],[10,6],[-10,6]])bdBox(F,u-.11,v-.11,4.16,u+.11,v+.11,6.8,BD.trim,5,1,.8,.6,null);
  const R=bdHip(F,-10,10,-6,6,7.1,10.9,1.15,BD.roof,12,'fbew');
  // three dormers on the front slope
  for(const u of [-4.6,0,4.6]){const vf=4.3,zs=7.1+(6-vf)*R.sl;bdDormer(F,u,vf,zs,R.sl,u?1.0:1.2,BD.roof)}
  // the chimneys: stone stacks with a corbelled cap and two clay pots each
  for(const u of [-7.4,7.4]){bdBox(F,u-.62,-2.75,6.4,u+.62,-1.65,12.1,S,29,1.6,.7,1,null);bdBox(F,u-.74,-2.87,12.1,u+.74,-1.53,12.32,mulc(SANDST,1.05),29,1.1,.9,1);
   bdBox(F,u-.66,-2.79,12.32,u+.66,-1.61,12.46,mulc(SANDST,.9),29,1.1,.9,1,[.12,.10,.09]);for(const e of [-1,1])post(F(u+e*.28,-2.2,12.4),F(u+e*.28,-2.2,12.95),.13,[.92,.48,.32],8,.11,5)}
  // the loggia: five arches on square piers with a base and a capital each, keystones, a cornice; the balcony on top
  for(let i=0;i<6;i++){const u=-9+i*3.6,v=fv+3.3;bdBox(F,u-.44,v-.44,.55,u+.44,v+.44,.85,mulc(SANDST,1.04),29,1.1,.7,1);bdBox(F,u-.32,v-.32,.85,u+.32,v+.32,2.95,mulc(SANDST,1.02),29,1.1,.75,.9,null);
   bdBox(F,u-.42,v-.42,2.95,u+.42,v+.42,3.18,mulc(SANDST,1.08),29,1.1,.8,.95)}
  for(let i=0;i<5;i++){const u0=-9+i*3.6+.32,u1=u0+3.6-.64,uc=(u0+u1)/2,r=(u1-u0)/2,n=10,zc=2.55;for(let j=0;j<n;j++){const a=j/n*PI,b=(j+1)/n*PI,
    A_=[uc+cos(a)*r,zc+sin(a)*r*.82],B_=[uc+cos(b)*r,zc+sin(b)*r*.82];
    q(F(A_[0],fv+3.74,A_[1]),F(B_[0],fv+3.74,B_[1]),F(uc+cos(b)*(r+.42),fv+3.74,min(3.62,zc+sin(b)*(r*.82+.42))),F(uc+cos(a)*(r+.42),fv+3.74,min(3.62,zc+sin(a)*(r*.82+.42))),bdC(mulc(SANDST,1.04+.05*(j%2)),.95),29,[j*.4,0,j*.4+.4,.5]);
    K.q4(F(A_[0],fv+3.74,A_[1]),F(B_[0],fv+3.74,B_[1]),F(B_[0],fv+2.9,B_[1]),F(A_[0],fv+2.9,A_[1]),[0,0],[.3,0],[.3,.6],[0,.6],bdC(mulc(SANDST,.98),.55),29)}
   // the spandrels between the arch and the cornice, and the keystone
   for(const e of [-1,1]){const p0=[uc+e*r,zc],p1=[uc+e*(r+.32),zc];q(F(p0[0],fv+3.73,zc),F(p1[0],fv+3.73,zc),F(p1[0],fv+3.73,3.62),F(p0[0],fv+3.73,3.62),bdC(mulc(SANDST,1.04),.95),29)}
   bdBox(F,uc-.2,fv+3.6,zc+r*.82-.08,uc+.2,fv+3.86,3.66,mulc(BD.pale,1.02),29,1.1,1,1)}
  bdBox(F,-9.45,fv,3.62,9.45,fv+3.78,3.92,mulc(SANDST,1.04),29,1.4,.85,1,mulc(TILE,.66),12);
  bdBox(F,-9.6,fv+3.7,3.88,9.6,fv+3.92,4.0,mulc(BD.pale,1.02),29,1.1,.8,1);
  // the loggia's ceiling of dark beams and boards, and its floor of terracotta tiles; it goes dark towards the back
  K.q4(F(-9.4,fv+3.6,3.6),F(9.4,fv+3.6,3.6),F(9.4,fv,3.6),F(-9.4,fv,3.6),[-9.4/1.2,0],[9.4/1.2,0],[9.4/1.2,3],[-9.4/1.2,3],[bdC([.46,.33,.24],.5),bdC([.46,.33,.24],.5),bdC([.46,.33,.24],.25),bdC([.46,.33,.24],.25)],11);
  for(let i=0;i<6;i++){const u=-9+i*3.6;bdBox(F,u-.12,fv,3.38,u+.12,fv+3.3,3.6,[.38,.27,.19],11,1,.4,.4)}
  K.q4(F(-9.4,fv,.57),F(9.4,fv,.57),F(9.4,fv+3.6,.57),F(-9.4,fv+3.6,.57),[-9.4/.5,0],[9.4/.5,0],[9.4/.5,3.6/.5],[-9.4/.5,3.6/.5],[bdC(mulc(TILE,.62),.45),bdC(mulc(TILE,.62),.45),bdC(mulc(TILE,.62),.9),bdC(mulc(TILE,.62),.9)],12);
  // the balcony: iron balusters, a top rail, flower boxes hung on it
  for(let u=-9.3;u<=9.31;u+=.155)post(F(u,fv+3.55,4.0),F(u,fv+3.55,4.95),.012,IRON,4);bdBox(F,-9.4,fv+3.5,4.9,9.4,fv+3.6,4.98,IRON,16);bdBox(F,-9.4,fv+3.51,4.04,9.4,fv+3.59,4.08,IRON,16);
  for(const u of [-7.2,-3.6,3.6,7.2]){bdBox(F,u-.8,fv+3.62,4.55,u+.8,fv+3.86,4.82,[.26,.32,.27],11,1,.8,1,[.2,.14,.09]);for(let i=0;i<7;i++){const p=F(u-.7+i*.233,fv+3.74,4.82);bdLeafBall(p,.19,BD.leaf,i+u*3);bdLeafBall(add(p,[0,0,.12]),.11,BD.gera,i+u*5,1);
    if(i%2)bdClimb([add(p,[0,0,-.05]),add(p,[0,0,-.55])],[...sub(F(0,1,0),F(0,0,0)).slice(0,2),0],BD.leaf,.13,.2)}}
  // behind the arches: French doors below, the front door in the middle under a fanlight, lanterns hanging in the bays
  for(const u of [-7.2,-3.6,3.6,7.2])bdWin(F,u,fv,.62,1.3,2.45,{shut:null,rows:4,lit:.55,frame:BD.trim});
  bdDoor(F,0,fv,.57,1.7,2.55,[.24,.30,.24],{fan:1});for(const e of [-1,1])bdLamp(F,e*1.45,fv,2.05,1.1);
  for(let i=0;i<5;i++){const u=-7.2+i*3.6,p=F(u,fv+1.85,3.38);bdPendant(p)}
  // the upper floor: windows with shutters front and back, a French door onto the balcony in the middle
  for(const u of [-7.2,-3.6,3.6,7.2])bdWin(F,u,fv,4.62,1.1,1.75,{lit:u===-3.6?.5:0});bdWin(F,0,fv,4.16,1.3,2.35,{shut:BD.shut,rows:4,lit:.4});
  const Bk=bdBack(F),Es=bdEast(F),Ws=bdWest(F);
  for(const u of [-6,-2,2,6]){bdWin(Bk,u,6,1.25,1.15,1.95,{stone:1,lit:u===2?.6:0});bdWin(Bk,u,6,4.7,1.05,1.6,{box:u===-6||u===6})}
  for(const v of [-3,0,3]){bdWin(Es,v,10,4.7,1.0,1.6,{box:1,lit:v===0?.45:0});if(v)bdWin(Es,v,10,1.25,1.1,1.95,{stone:1,box:1})}
  for(const v of [-4.9,4.9])bdWin(Ws,v,10,4.7,.95,1.55);
  // downpipes at the corners
  for(const [u,v] of [[-10.25,-6.25],[10.25,-6.25],[10.25,6.25]])post(F(u,v,7.0),F(u,v,.6),.05,BD.copper,6,.05,16);
  // the north wing: one storey of stone with quoins, a low hipped roof; the pergola terrace in front of it with an old vine over it and a table and chairs under it
  bdBox(F,-17.5,-4.5,.55,-10,4.5,3.6,S,29,2.2,.5,.85,null);for(const [u,v,du,dv] of [[-17.5,-4.5,-1,-1],[-17.5,4.5,-1,1]])bdQuoins(F,u,v,du,dv,.55,3.6);
  bdHip(F,-17.5,-9.9,-4.5,4.5,3.6,5.7,.8,BD.roof,12,'fw');
  for(const u of [-16,-12.6])bdWin(F,u,4.5,1.2,1.1,1.9,{stone:1,lit:u===-16?.5:0});bdWin(Ws,0,17.5,1.2,1.1,1.9,{stone:1});for(const u of [-16,-12.6])bdWin(Bk,-u,4.5,1.2,1.0,1.7,{stone:1});
  for(const u of [-17.2,-14.2,-11.2])for(const v of [5,10]){bdBox(F,u-.24,v-.24,.55,u+.24,v+.24,.8,mulc(SANDST,1.04),29,1.1,.7,1);bdBox(F,u-.17,v-.17,.8,u+.17,v+.17,2.95,mulc(SANDST,1.02),29,1.1,.75,.95)}
  for(const v of [5,10])bdBox(F,-17.6,v-.11,2.95,-10.6,v+.11,3.22,[.40,.30,.22],11,1,.7,.9);for(let u=-17.4;u<-10.7;u+=.62)bdBox(F,u-.05,4.6,3.22,u+.05,10.6,3.36,[.44,.33,.24],11,1,.8,1);
  {const c=leafCol(cx-8,cy+14);for(let u=-17.3;u<-10.8;u+=1.3){q(F(u,4.4,3.42),F(u+1.25,4.4,3.42),F(u+1.25,10.6,3.48),F(u,10.6,3.48),[c,c,c,c],27,[0,.86,6.2,.70]);}
   post(F(-10.8,5,.55),F(-11.1,5.2,3.2),.09,[.40,.33,.26],5,.06,3);for(let i=0;i<9;i++){const p=F(-17+hsh(i,4)*6,5+hsh(4,i)*5.4,3.25);post(p,add(p,[0,0,-.22]),.05,[.30,.10,.20],6,.02,5)}}
  K.q4(F(-17.4,4.5,.57),F(-10.6,4.5,.57),F(-10.6,10.5,.57),F(-17.4,10.5,.57),[0,0],[6.8/.5,0],[6.8/.5,6/.5],[0,6/.5],mulc(TILE,.62),12);
  {const T=K.frameAt(F(-14,7.6,.55),ST.house.a);K.box(T,-.6,-1.3,.72,.6,1.3,.78,[.52,.40,.30],11);for(const u of [-.5,.5])for(const v of [-1.2,1.2])post(T(u,v,0),T(u,v,.72),.03,IRON,4);
   for(const v of [-.8,0,.8])for(const e of [-1,1])K.box(K.frameAt(T(e*1.0,v,0),ST.house.a+e*PI/2),-.2,-.2,.44,.2,.2,.48,IRON,16)}
  K.put()});
 // the close detail: bougainvillea up the south end of the loggia and over its first arch, pots of lemons by the steps and on the loggia, chairs in the loggia
 K.group({far:700},()=>{const N=sub(F(0,1,0),F(0,0,0)),Ne=sub(F(1,0,0),F(0,0,0)),pts=[];
  for(let i=0;i<=8;i++){const t=i/8;pts.push(F(9.15+.2*sin(t*5),fv+3.72,.6+t*3.1))}for(let i=0;i<=8;i++){const t=i/8,a=t*PI*.6;pts.push(F(7.3+1.6*cos(a)+(hsh(i,2)-.5)*.3,fv+3.72,3.0+.55*sin(a)+.25*hsh(i,5)))}
  bdClimb(pts,[N[0],N[1],0],BD.bougain,.42,.16);bdClimb(pts.slice(0,9).map(p=>add(p,[0,0,.1])),[N[0],N[1],0],[.36,.52,.26],.36,.3);
  const ep=[];for(let i=0;i<=10;i++)ep.push(F(10.1,fv-2+hsh(i,3)*1.2+i*.12,.6+i*.38));bdClimb(ep,[Ne[0],Ne[1],0],BD.bougain,.45,.2);bdClimb(ep,[Ne[0],Ne[1],0],[.36,.52,.26],.4,.4);
  for(const u of [-4.2,4.2]){const p=F(u,fv+4.5,0);bdPot(p[0],p[1],ground(p[0],p[1])-.05,1.15)}
  for(const u of [-5.4,5.4]){const p=F(u,fv+2.9,.57);bdPot(p[0],p[1],p[2],.9,false)}
  for(const [u,a] of [[6.4,.4],[8.3,-.5]])   /* the south end only: vineyard-table's teak chairs and the dog are at u -6.4..4.3 */{const T=K.frameAt(F(u,fv+1.5,.57),ST.house.a+a);bdBox(T,-.32,-.3,.38,.32,.3,.45,[.82,.70,.50],11,.5);bdBox(T,-.32,-.36,.45,.32,-.3,.95,[.82,.70,.50],11,.5);for(const e of [-1,1])bdBox(T,e*.32-.04,-.32,.0,e*.32+.04,.3,.66,[.70,.58,.40],11,.5)}
  {const T=K.frameAt(F(7.35,fv+1.5,.57),0);K.post(T(0,0,0),T(0,0,.55),.03,IRON,4);K.post(T(0,0,.55),T(0,0,.58),.36,[.86,.80,.70],12,.36,29)}
  K.put()});
 // the forecourt: gravel round a stone fountain, a path to the gap in the yard's wall; olives, lavender, box, roses
 K.group({far:900},()=>{const [fx,fy,R]=ST.court,zf=ground(fx,fy);stGravel(fx,fy,R);stPath([[fx+R-1,fy],[-60,-21]],3.2);stPath([[cx+9.5,cy],[fx-R+1,fy]],3.4);
  const B=K.frameAt([fx,fy,zf],0),{post}=K;post(B(0,0,-.2),B(0,0,.55),1.7,mulc(SANDST,.95),20,1.75,29);post(B(0,0,.55),B(0,0,.62),1.82,mulc(SANDST,1.05),20,1.82,29);
  K.q4(B(-1.55,-1.55,.5),B(1.55,-1.55,.5),B(1.55,1.55,.5),B(-1.55,1.55,.5),[0,0],[0,0],[0,0],[0,0],[.12,.16,.17],7,[0,0,1]);
  post(B(0,0,.5),B(0,0,1.5),.18,mulc(SANDST,1.0),10,.14,29);post(B(0,0,1.5),B(0,0,1.62),.55,mulc(SANDST,1.0),12,.5,29);post(B(0,0,1.62),B(0,0,2.1),.08,mulc(SANDST,1.0),8,.12,29);
  post(B(0,0,1.55),B(0,0,1.6),.5,[.14,.18,.19],12,.5,7);post(B(0,0,2.1),B(0,0,2.3),.06,mulc(SANDST,1.05),8,.0,29);
  for(let i=0;i<5;i++){const a=i/5*TAU+.3,x=fx+cos(a)*(R+2.6),y=fy+sin(a)*(R+2.6);if(abs(sin(a))<.35)continue;stOlive(x,y,ground(x,y),1.05+.2*hsh(i,2))}
  const F=K.frameAt([cx,cy,ground(cx,cy)],ST.house.a);
  for(let u=-9;u<=9;u+=.9){if(abs(u)<3.6)continue;const p=F(u,10.8,0);stLav(p[0],p[1],ground(p[0],p[1]),.42)}
  for(let u=-10;u<=10;u+=1.4){const p=F(u,-7.6,0);stBox(p[0],p[1],ground(p[0],p[1]),.55)}
  for(const [u,v] of [[-11.6,9.6],[11.6,9.6],[-11.6,-6.6],[11.6,-6.6],[-18.6,11],[-18.6,4]]){const p=F(u,v,0);stRose(p[0],p[1],ground(p[0],p[1]))}
  // a big old olive at the south-east corner and two at the back; a stone bench under the first
  for(const [u,v,s] of [[-20,13,1.45],[8,-11,1.25],[-6,-12,1.2]]){const p=F(u,v,0);stOlive(p[0],p[1],ground(p[0],p[1]),s)}
  {const p=F(-20,10.5,0),T=K.frameAt([p[0],p[1],ground(p[0],p[1])],ST.house.a);K.box(T,-1,-.22,.38,1,.22,.48,mulc(SANDST,1.05),29,1);for(const u of [-.8,.8])K.box(T,u-.15,-.18,0,u+.15,.18,.38,SANDST,29,1)}
  // the south garden: a lawn on a terrace held up by a low stone wall, a parterre of clipped box round beds of lavender, a sundial in the middle,
  // a gravel walk to it from the loggia's end, a stone seat at its far end under two cypresses
  {const G0=K.frameAt([cx,cy,ground(cx,cy)],ST.house.a),u0=13,u1=27,v0=-6,v1=9,gz=ground(...G0(20,1.5,0).slice(0,2))+.12,Gz=(u,v,h=0)=>{const p=G0(u,v,0);return [p[0],p[1],gz+h]};
   for(let u=u0;u<u1;u+=2)for(let v=v0;v<v1;v+=2.5){const c=[0,.95,1.05,1];K.q4(Gz(u,v,.02),Gz(min(u+2,u1),v,.02),Gz(min(u+2,u1),min(v+2.5,v1),.02),Gz(u,min(v+2.5,v1),.02),[0,0],[0,0],[0,0],[0,0],[c,c,c,c],10,[0,0,1])}
   const wl=(a,b)=>{const A_=G0(...a,0),B_=G0(...b,0),l=hypot(B_[0]-A_[0],B_[1]-A_[1]),n=max(1,round(l/1.2));for(let i=0;i<n;i++){const p=lerp(A_,B_,i/n),q_=lerp(A_,B_,(i+1)/n),zb=min(ground(p[0],p[1]),ground(q_[0],q_[1]))-.3,F2=K.frameAt([(p[0]+q_[0])/2,(p[1]+q_[1])/2,0],atan2(q_[0]-p[0],q_[1]-p[1]));
     bdBox((u,v,z)=>F2(u,v,z),-.22,-l/n/2,zb,.22,l/n/2,gz+.45,mulc(SANDST,.86),29,1.1,.6,1,mulc(SANDST,1.04))}};
   wl([u0,v0],[u1,v0]);wl([u1,v0],[u1,v1]);wl([u0,v1],[u1,v1]);
   const bc=[(u0+u1)/2,(v0+v1)/2];for(const [du,dv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const a=[bc[0]+du*.8,bc[1]+dv*.8],b=[bc[0]+du*5.6,bc[1]+dv*6.2];
    for(let t=0;t<=1.001;t+=.1){for(const [x,y] of [[mix(a[0],b[0],t),a[1]],[mix(a[0],b[0],t),b[1]],[a[0],mix(a[1],b[1],t)],[b[0],mix(a[1],b[1],t)]]){const p=Gz(x,y);stBox(p[0],p[1],p[2],.36)}}
    for(let i=0;i<5;i++){const x=mix(a[0],b[0],.2+.6*hsh(i,du)),y=mix(a[1],b[1],.2+.6*hsh(dv,i)),p=Gz(x,y);stLav(p[0],p[1],p[2],.38)}}
   {const p=Gz(bc[0],bc[1]);K.post(p,add(p,[0,0,.9]),.18,mulc(SANDST,1.02),8,.14,29);K.post(add(p,[0,0,.9]),add(p,[0,0,.98]),.32,mulc(SANDST,1.06),8,.32,29);K.post(add(p,[0,0,.98]),add(p,[0,0,1.0]),.26,[.55,.42,.22],12,.26,16);K.tri(add(p,[0,0,1.0]),add(p,[.2,0,1.0]),add(p,[0,0,1.2]),[0,0],[1,0],[0,1],[.55,.42,.22],16)}
   {const p=Gz(u1-1.2,bc[1]),T=K.frameAt(p,ST.house.a+PI/2);K.box(T,-1.2,-.25,.4,1.2,.25,.5,mulc(SANDST,1.05),29,1);for(const u of [-1,1])K.box(T,u-.18,-.2,0,u+.18,.2,.4,SANDST,29,1);K.box(T,-1.2,.2,.5,1.2,.32,1.0,mulc(SANDST,1.02),29,1);
    for(const e of [-1,1]){const c=Gz(u1-1.2,bc[1]+e*2.2);cypress(c[0],c[1],c[2],8.5+hsh(e,4))}}
   stPath([G0(11.4,1.5,0),G0(u0+.5,1.5,0)],2.2)}
  // the gap in the yard's west wall where the path comes through: two piers with stone balls
  {const W=K.frameAt([-60,-21,ground(-60,-21)],0);for(const v of [-2.3,2.3]){stPier(W,0,v,.42,-.3,1.65,SANDST,.12);post(W(0,v,1.77),W(0,v,2.15),.2,mulc(SANDST,1.05),10,.05,29)}}
  K.put()});
 CLEAR.push([cx,cy,24],[ST.court[0],ST.court[1],13],[-70,-21,6])}

// ===== the entrance at the county road =====
// Rusticated stone piers on a plinth, a cornice and an iron lantern on each; an iron arch between them carrying the carved oak board (signs row 13) on chains;
// curved wing walls out to the county road with a stone plaque, lavender and roses at their feet, an olive each side; the gate leaves (bdGate) swung open;
// just inside, the gate lodge: a stone cottage under a steep shingle roof, its porch hood, shutters and flower boxes, a lamp lit. Mailboxes and farm gates along the road.
const BDL=(()=>{if(typeof TAURUS_LAND==='undefined')return null;try{const s=A.gate+40;for(const e of [1,-1]){const p=at(s,e*15.5);if(nearest(p[0],p[1])[0]>10.5){CLEAR.push([p[0],p[1],9]);return {s,e,p,h:heading(s)-e*PI/2}}}}catch(x){}return null})();
function stEntrance(){const s=A.gate+22,{box,post,q}=K;
 K.group({far:1400},()=>{
  for(const e of [-1,1]){const F=K.frame(s,e*6.4),SC=mulc(STONE,.96);
   bdBox(F,-.9,-.9,-.5,.9,.9,.62,mulc(SC,.9),8,1.2,.5,.95);bdBox(F,-.98,-.98,.55,.98,.98,.7,mulc(SC,1.04),8,1.2,.8,1);
   for(let i=0,z=.7;z<3.3;i++,z+=.43){const w=i%2?.7:.74;bdBox(F,-w,-w,z,w,w,min(z+.4,3.3),mulc(SC,.95+.08*hsh(i,e)),8,1.2,.75,1,null);bdBox(F,-.66,-.66,min(z+.4,3.3),.66,.66,min(z+.43,3.3),mulc(SC,.6),8,1.2,.6,.6,null)}
   bdBox(F,-.86,-.86,3.3,.86,.86,3.5,mulc(SC,1.06),8,1.2,.8,1);bdBox(F,-.78,-.78,3.5,.78,.78,3.62,mulc(SC,1.0),8,1.2,.9,1);bdBox(F,-.6,-.6,3.62,.6,.6,3.72,mulc(SC,1.04),8,1.2,.9,1);
   // the lantern: an iron cage, warm glass
   box(F,-.22,-.22,3.72,.22,.22,3.8,IRON,16);for(const [u,v] of [[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])post(F(u,v,3.8),F(u,v,4.35),.018,IRON,4);
   for(const [a,b] of [[[-.19,-.2],[.19,-.2]],[[.2,-.19],[.2,.19]],[[.19,.2],[-.19,.2]],[[-.2,.19],[-.2,-.19]]])q(F(a[0],a[1],4.3),F(b[0],b[1],4.3),F(b[0],b[1],3.85),F(a[0],a[1],3.85),ST.lamp,19);
   {const t=[F(-.3,-.3,4.35),F(.3,-.3,4.35),F(.3,.3,4.35),F(-.3,.3,4.35)],tp=F(0,0,4.7);for(let i=0;i<4;i++)K.tri(t[i],t[(i+1)%4],tp,[0,0],[1,0],[.5,1],IRON,16);post(tp,F(0,0,4.95),.02,IRON,4);post(F(0,0,4.95),F(0,0,5.0),.05,IRON,6,.0,16)}
   // the wing wall, curving out to meet the county road, and a pier at its end
   // road-props: the wall stops where it would reach the county road going on east (the right one ran across it), the pier at its end
   const ok=(x,y,m)=>typeof gateClear!=='function'||gateClear(x,y,m);const pts=[];for(let i=0;i<=8;i++){const t=i/8,p=at(s-t*16,e*(7.1+t*t*9));if(!ok(p[0],p[1],6.4))break;pts.push([p[0],p[1]])}stWall(pts,1.15,mulc(STONE,.9));
   {const p=pts[pts.length-1],G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(s));bdBox(G2,-.55,-.55,-.3,.55,.55,1.45,mulc(STONE,.95),8,1.2,.55,1);bdBox(G2,-.63,-.63,1.45,.63,.63,1.6,mulc(STONE,1.05),8,1.2,.85,1);post(G2(0,0,1.6),G2(0,0,1.95),.22,mulc(STONE,1.05),10,.04,8)}
   for(let i=1;i<8;i++){const t=i/8+.06,p=at(s-t*16,e*(6.4+t*t*9));if(!ok(p[0],p[1],5.6))continue;const z=ground(p[0],p[1]);if(i%2)stLav(p[0],p[1],z,.5);else stRose(p[0],p[1],z)}
   const o=at(s-9,e*14.5);if(ok(o[0],o[1],7))stOlive(o[0],o[1],ground(o[0],o[1]),1.35)}
  // the arch: two curved iron bars from pier top to pier top, scrolls between them, the board hanging under on two chains
  const F=K.frame(s,0),arc=(t,lift)=>F(-5.75+11.5*t,0,3.6+lift*sin(t*PI));
  for(const lift of [1.55,1.2]){let pr=arc(0,lift);for(let i=1;i<=24;i++){const p=arc(i/24,lift);post(pr,p,.045,IRON,5,.045,16);pr=p}}
  for(let i=1;i<12;i++){const t=i/12;post(arc(t,1.2),arc(t,1.55),.02,IRON,4,.02,16)}
  for(let i=0;i<10;i++){const t=(i+.5)/10,n=8;for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;post(F(-5.75+11.5*t+cos(a)*.13,0,3.6+1.375*sin(t*PI)+sin(a)*.13),F(-5.75+11.5*t+cos(b)*.13,0,3.6+1.375*sin(t*PI)+sin(b)*.13),.012,IRON,3,.012,16)}}
  for(const u of [-1.95,1.95])post(F(u,0,3.6+1.2*sin((u+5.75)/11.5*PI)),F(u,0,4.62),.012,IRON,4);
  const row=BD.signs?14:0;
  bdBox(F,-2.35,-.09,3.92,2.35,.09,4.68,[.30,.20,.12],11,.6,.85,1);bdBox(F,-2.45,-.11,4.62,2.45,.11,4.72,[.24,.16,.10],11,.6,.9,1);
  q(F(-2.15,-.095,4.57),F(2.15,-.095,4.57),F(2.15,-.095,4.0),F(-2.15,-.095,4.0),[1,1,1],6,rowUV(row));q(F(2.15,.095,4.57),F(-2.15,.095,4.57),F(-2.15,.095,4.0),F(2.15,.095,4.0),[1,1,1],6,rowUV(row));
  // the plaque on the left wing wall, facing the county road
  {const p=at(s-13.5,-(7.1+(13.5/16)**2*9)),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(s)+PI);box(G2,-1.3,.2,.35,1.3,.38,1.15,mulc(STONE,1.1),8,1);q(G2(1.2,.39,1.1),G2(-1.2,.39,1.1),G2(-1.2,.39,.4),G2(1.2,.39,.4),[1,1,1],6,[.002,.002,.998,.0625-.002])}
  // mailboxes at the county road, a row of three on a plank, and a farm gate on a field track further along
  {const p=at(A.gate-26,9.2),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(A.gate-26)-PI/2);post(G2(-.9,0,-.3),G2(-.9,0,1.0),.06,DARKWOOD,5);post(G2(.9,0,-.3),G2(.9,0,1.0),.06,DARKWOOD,5);box(G2,-1.2,-.12,1.0,1.2,.12,1.06,DARKWOOD,11);
   for(const [u,c] of [[-.75,[.82,.83,.82]],[0,[.20,.30,.24]],[.75,[.62,.14,.10]]]){box(G2,u-.14,-.26,1.06,u+.14,.26,1.3,c,16);post(G2(u+.16,-.15,1.1),G2(u+.16,-.15,1.45),.012,[.75,.12,.08],4);box(G2,u+.16,-.2,1.38,u+.17,-.08,1.46,[.85,.12,.08],16)}}
  for(const ss of [-640,-980,-1250]){const e=ss===-980?1:-1,p=at(ss,e*8.2),h=heading(ss),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],h);
   for(const v of [-2.2,2.2])post(G2(0,v,-.4),G2(0,v,1.35),.1,DARKWOOD,6);for(let i=0;i<5;i++){const z=.25+i*.25;box(G2,-.03,-2.1,z,.03,2.1,z+.09,[.70,.68,.64],11)}
   box(G2,-.03,-2.1,.25,.03,-1.95,1.35,[.70,.68,.64],11);box(G2,-.03,1.95,.25,.03,2.1,1.35,[.70,.68,.64],11);
   for(let i=0;i<12;i++){const v=-2.1+i*.35;q(G2(-.04,v,.25+.09*(i/12)),G2(-.04,v+.2,.25+.09*(i/12)),G2(-.04,v+.2,1.22),G2(-.04,v,1.22),[.66,.64,.60],11)}
   const mb=K.frameAt([p[0]+sin(h)*-4,p[1]+cos(h)*-4,ground(p[0],p[1])],h);post(mb(0,0,-.3),mb(0,0,1.05),.05,DARKWOOD,5);box(mb,-.25,-.12,1.05,.25,.12,1.3,[.80,.81,.80],16)}
  K.put()});
 if(BDL)bdLodge()}
// the gate lodge
function bdLodge(){const {p,h}=BDL,z=ground(p[0],p[1])+.1,F=K.frameAt([p[0],p[1],z],h),{post}=K,S=mulc(STONE,.92),R=[.56,.48,.43],Fb=bdBack(F),Fe=bdEast(F),Fw=bdWest(F);
 K.group({far:1200},()=>{
  bdBox(F,-4.0,-3.2,-1.4,4.0,3.2,.35,mulc(S,.85),8,1.4,.45,.95);
  const WZ=3.35;bdBox(F,-3.5,-2.6,.35,3.5,2.6,WZ,S,8,1.3,.5,.75,null);for(const [u,v,du,dv] of [[-3.5,-2.6,-1,-1],[3.5,-2.6,1,-1],[3.5,2.6,1,1],[-3.5,2.6,-1,1]])bdQuoins(F,u,v,du,dv,.35,WZ,mulc(STONE,1.02));
  {const pf=F(0,4.2,0),zg=ground(pf[0],pf[1])-z;for(let i=0;.35-.17*(i+1)>zg-.1&&i<8;i++)bdBox(F,-.9-i*.1,3.2+i*.3,-1.4,.9+i*.1,3.5+i*.3,.35-.17*(i+1),mulc(S,.95),8,1.2,.7,1)}
  // a steep gable roof of shingles, ridge along u, gables at the ends with boards in them
  const o=.55,zr=6.3,ze=WZ-o*(zr-WZ)/2.6;for(const e of [-1,1]){const A_=F(-3.5-o,e*(2.6+o),ze),B_=F(3.5+o,e*(2.6+o),ze),C_=F(3.5+o,0,zr),D_=F(-3.5-o,0,zr),L=hypot(2.6+o,zr-ze)/1.4;
   K.q4(A_,B_,C_,D_,[(-3.5-o)/1.4,0],[(3.5+o)/1.4,0],[(3.5+o)/1.4,L],[(-3.5-o)/1.4,L],[bdC(R,.85),bdC(R,.85),bdC(R,1),bdC(R,1)],12);
   K.q4(A_,B_,add(B_,[0,0,-.2]),add(A_,[0,0,-.2]),[0,0],[1,0],[1,1],[0,1],bdC(BD.trim,.9),5);K.q4(add(A_,[0,0,-.2]),add(B_,[0,0,-.2]),F(3.5,e*2.6,WZ-.1),F(-3.5,e*2.6,WZ-.1),[0,0],[1,0],[1,1],[0,1],bdC(BD.soffit,.4),11);
   for(const f of [-1,1])post(F(f*(3.5+o),e*(2.6+o),ze),F(f*(3.5+o),0,zr),.07,BD.trim,4,.07,5)}
  post(F(-3.5-o-.05,0,zr+.06),F(3.5+o+.05,0,zr+.06),.09,mulc(R,.8),5,.09,12);
  for(const f of [-1,1]){const u=f*3.502;K.tri(F(u,-2.6,WZ),F(u,2.6,WZ),F(u,0,zr-.1),[-2.6,WZ],[2.6,WZ],[0,zr],bdC(BD.cream,.85),13);bdWin(f>0?Fe:Fw,0,3.5,WZ+.45,.75,1.0,{shut:null,rows:2,lit:.3})}
  // the chimney at the west end, stone, with its pot
  bdBox(F,-3.3,-1.6,2.6,-2.4,-.7,7.0,S,8,1.3,.75,1,null);bdBox(F,-3.4,-1.7,7.0,-2.3,-.6,7.18,mulc(S,1.08),8,1.1,.9,1,[.12,.1,.09]);post(F(-2.85,-1.15,7.1),F(-2.85,-1.15,7.55),.12,[.92,.48,.32],8,.1,5);
  // the front to the drive: the door under a little hood on brackets, a window each side with shutters and flowers, the lamp; at the back two windows
  bdDoor(F,0,2.6,.35,1.0,2.15,[.20,.30,.24]);bdLamp(F,.95,2.6,1.9,1.0);
  {const zh=3.0;K.q4(F(-.95,2.6,zh+.45),F(.95,2.6,zh+.45),F(.95,3.6,zh),F(-.95,3.6,zh),[0,0],[2.7,0],[2.7,1.3],[0,1.3],R,12);for(const e of [-1,1]){K.tri(F(e*.95,2.6,zh+.45),F(e*.95,3.6,zh),F(e*.95,2.6,zh),[0,0],[1,0],[0,1],BD.trim,5);post(F(e*.85,2.62,zh-.5),F(e*.85,3.45,zh),.04,BD.trim,4)}}
  for(const u of [-2.1,2.1])bdWin(F,u,2.6,1.05,1.0,1.45,{box:1,lit:u<0?.55:0});for(const u of [-1.6,1.6])bdWin(Fb,u,2.6,1.05,.9,1.3,{});
  // a bench by the door, roses, and the board for the drive (signs row 14)
  {const T=K.frameAt(F(-1.5,3.3,.35),h);bdBox(T,-.7,-.18,.42,.7,.18,.47,[.55,.42,.30],11);for(const u of [-.6,.6])bdBox(T,u-.05,-.15,0,u+.05,.15,.42,[.45,.34,.24],11)}
  for(const u of [-3.2,3.2]){const q_=F(u,3.5,0);stRose(q_[0],q_[1],ground(q_[0],q_[1]))}
  K.put()});
}
// the gate leaves (places.js gate() hands over to this): iron, swung open back along the drive, an arched top of spear-headed pickets,
// a band of rings low down and a ring with the S in the middle of each leaf
function bdGate(){const {post,tri}=K;K.group({far:900},()=>{const s=A.gate+22;
 for(const e of [-1,1]){const H=K.frame(s,e*5.75),L=4.2,top=t=>1.7+.45*sin(t*PI/2),I_=IRON;
  post(H(0,.25,-.1),H(0,.25,2.25),.05,I_,6,.05,16);post(H(0,.25,2.25),H(0,.25,2.35),.07,I_,8,.0,16);post(H(0,.25+L,-.05),H(0,.25+L,top(1)+.05),.04,I_,6,.04,16);
  for(const z of [.18,.55])post(H(0,.25,z),H(0,.25+L,z),.028,I_,4,.028,16);
  let pr=H(0,.25,top(0));for(let i=1;i<=12;i++){const t=i/12,p=H(0,.25+t*L,top(t));post(pr,p,.03,I_,4,.03,16);pr=p}
  pr=H(0,.25,top(0)-.22);for(let i=1;i<=12;i++){const t=i/12,p=H(0,.25+t*L,top(t)-.22);post(pr,p,.022,I_,4,.022,16);pr=p}
  for(let v=.42;v<.25+L-.08;v+=.14){const t=(v-.25)/L,zt=top(t)+.14;post(H(0,v,.1),H(0,v,zt),.013,I_,4,.013,16);tri(H(-.035,v,zt),H(.035,v,zt),H(0,v,zt+.13),[0,0],[1,0],[.5,1],I_,16);tri(H(0,v-.035,zt),H(0,v+.035,zt),H(0,v,zt+.13),[0,0],[1,0],[.5,1],I_,16)}
  for(let v=.55;v<.25+L-.15;v+=.38){const n=10,c=[v+.1,.365];for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;post(H(0,c[0]+cos(a)*.16,c[1]+sin(a)*.16),H(0,c[0]+cos(b)*.16,c[1]+sin(b)*.16),.012,I_,3,.012,16)}}
  {const c=[.25+L*.5,1.15],n=20;for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;post(H(0,c[0]+cos(a)*.42,c[1]+sin(a)*.42),H(0,c[0]+cos(b)*.42,c[1]+sin(b)*.42),.02,I_,4,.02,16)}
   for(const [cz,sg] of [[c[1]+.12,1],[c[1]-.12,-1]])for(let j=0;j<8;j++){const a=sg>0?PI*.15+j/8*PI*1.2:PI*1.15+j/8*PI*1.2,b=a+PI*1.2/8;post(H(0,c[0]+cos(a)*.13*sg,cz+sin(a)*.13),H(0,c[0]+cos(b)*.13*sg,cz+sin(b)*.13),.02,[.62,.48,.22],3,.02,16)}}}
 K.put()})}

// ===== Hank's farmstead: the old farmhouse with its porch, a red barn, the water tower, the equipment shed, a pepper tree, the yard fence =====
function stFarm(){const {s,e,d}=ST.farm,h=heading(s),o=at(s,e*d),{box,post,q,tri}=K,F=K.frameAt([o[0],o[1],ground(o[0],o[1])+.1],h+(e<0?PI/2:-PI/2));   // its front (+v) faces the road
 const WHT=[.92,.90,.84],TIN=[.60,.58,.55],RED=[.62,.18,.12],Fb=bdBack(F),Fe=bdEast(F),Fw=bdWest(F),RUST=[.58,.34,.22];
 K.group({far:1500},()=>{
  bdBox(F,-6,-5,-1.2,6,4,.5,mulc(SANDST,.7),29,1.2,.45,.9);
  bdBox(F,-5.5,-4.5,.5,5.5,3.5,5.9,WHT,13,1,.6,.6,null);for(const [u,v] of [[-5.5,-4.5],[5.5,-4.5],[5.5,3.5],[-5.5,3.5]])bdBox(F,u-.09,v-.09,.5,u+.09,v+.09,5.85,[1,.98,.93],5,1,.7,.8,null);
  // the gable roof of tin, ridge along u, rusting at the eaves
  for(const sg of [-1,1]){K.q4(F(-6,-.5,8.4),F(6,-.5,8.4),F(6,-.5+sg*4.6,5.75),F(-6,-.5+sg*4.6,5.75),[-6/.5,0],[6/.5,0],[6/.5,4.6],[-6/.5,4.6],[bdC(TIN,1),bdC(TIN,1),bdC(mulc(RUST,1.05),.85),bdC(mulc(RUST,1.05),.85)],13);q(F(6,-.5,8.35),F(-6,-.5,8.35),F(-6,-.5+sg*4.6,5.7),F(6,-.5+sg*4.6,5.7),[.36,.34,.30],11)}
  for(let u=-5.9;u<6;u+=.45)for(const sg of [-1,1])post(F(u,-.5,8.42),F(u,-.5+sg*4.6,5.77),.02,mulc(TIN,1.1),3,.02,16);
  for(const u of [-5.5,5.5])tri(F(u,-4.5,5.9),F(u,3.5,5.9),F(u,-.5,8.35),[0,0],[1,0],[.5,1],WHT,13);
  // the chimney of old brick
  bdBox(F,2.85,-1.85,5.6,3.55,-1.15,9.4,[.95,.62,.48],20,1,.8,1,null);bdBox(F,2.75,-1.95,9.4,3.65,-1.05,9.55,[.70,.68,.64],5,1,.9,1,[.12,.10,.09]);
  // the porch along the front: a floor of boards on piers, turned posts, a rail, a shed roof of tin, a swing at one end
  box(F,-5.5,3.5,.45,5.5,6.2,.6,[.55,.46,.36],11,.6);for(let u=-5.3;u<=5.31;u+=2.65){post(F(u,6,.6),F(u,6,3.2),.08,WHT,6,.08,5);post(F(u,6,1.0),F(u,6,1.25),.11,WHT,8,.11,5);post(F(u,6,.5),F(u,6,-.6),.12,mulc(SANDST,.7),6,.12,29);
   for(const sg of [-1,1])if(abs(u+sg*.5)<5.4)post(F(u,6,2.95),F(u+sg*.45,6,3.2),.03,WHT,4)}
  for(let u=-5.3;u<5.3;u+=.18)if(abs(u)>.9)post(F(u,6,.6),F(u,6,1.4),.018,WHT,4);box(F,-5.4,5.95,1.38,5.4,6.05,1.46,WHT,5);
  K.q4(F(-5.8,3.5,3.5),F(5.8,3.5,3.5),F(5.8,6.5,2.95),F(-5.8,6.5,2.95),[-5.8/.5,0],[5.8/.5,0],[5.8/.5,3],[-5.8/.5,3],TIN,13);q(F(5.8,3.5,3.45),F(-5.8,3.5,3.45),F(-5.8,6.5,2.9),F(5.8,6.5,2.9),bdC([.40,.36,.30],.5),11);
  for(let i=0;i<3;i++)box(F,-.9,6.2+i*.35,.45-i*.17,.9,6.55+i*.35,.6-i*.17,[.52,.43,.34],11,.6);
  {const Sw=K.frameAt(F(4.4,4.6,.6),h+(e<0?PI/2:-PI/2));bdBox(Sw,-.75,-.25,.45,.75,.25,.5,[.62,.52,.40],11);bdBox(Sw,-.75,-.28,.5,.75,-.24,.95,[.62,.52,.40],11);for(const u of [-.7,.7])post(Sw(u,0,.5),Sw(u,0,2.85),.008,[.3,.3,.3],3)}
  // door with its screen, windows with shutters and lamps lit
  q(F(-.5,3.52,2.6),F(.5,3.52,2.6),F(.5,3.52,.6),F(-.5,3.52,.6),[.32,.36,.30],11);bdBox(F,-.55,3.5,.6,.55,3.6,2.65,[.30,.36,.30],5,1,.7,1,null);q(F(-.45,3.61,2.55),F(.45,3.61,2.55),F(.45,3.61,.7),F(-.45,3.61,.7),[.10,.10,.10],7);
  for(const u of [-3.4,3.4])bdWin(F,u,3.5,1.1,1.0,1.6,{shut:[.28,.36,.30],frame:WHT,lit:u<0?.6:0});for(const u of [-3.4,0,3.4])bdWin(F,u,3.5,3.9,.9,1.3,{shut:[.28,.36,.30],frame:WHT,lit:u===0?.4:0});
  for(const v of [-2.5,1.5])bdWin(Fe,-v,5.5,1.2,.9,1.4,{shut:[.28,.36,.30],frame:WHT});bdWin(Fw,0,5.5,3.9,.8,1.2,{shut:null,frame:WHT,lit:.3});for(const u of [-2,2.5])bdWin(Fb,u,4.5,1.2,.9,1.4,{shut:null,frame:WHT});
  {const R=K.frameAt(F(-2.6,4.8,.6),h);box(R,-.25,-.25,.42,.25,.25,.47,[.42,.30,.20],11);box(R,-.25,.2,.47,.25,.26,1.05,[.42,.30,.20],11);for(const u of [-.24,.24])post(R(u,-.4,0),R(u,.4,0),.02,[.42,.30,.20],4)}
  // the red barn beside it: board and batten, white trim and an X on its doors, the hayloft door, a weathervane; the water tower behind
  {const ha=h+(e<0?PI/2:-PI/2)+.08,B=K.frameAt(F(-15,-3,0),ha);bdBox(B,-4.5,-6,-.6,4.5,6,4.2,RED,11,1.2,.6,.85,null);for(const v of [-6,6]){tri(B(-4.5,v,4.2),B(4.5,v,4.2),B(0,v,7.2),[0,0],[1,0],[.5,1],RED,11)}
   for(const sg of [-1,1]){K.q4(B(0,-6.4,7.3),B(0,6.4,7.3),B(sg*5,6.4,3.9),B(sg*5,-6.4,3.9),[-6.4/.5,0],[6.4/.5,0],[6.4/.5,5],[-6.4/.5,5],[bdC(TIN,1),bdC(TIN,1),bdC(RUST,.85),bdC(RUST,.85)],13);for(const v of [-6.4,6.4])post(B(0,v,7.32),B(sg*5,v,3.9),.06,WHT,4)}
   for(const [u,v] of [[-4.5,-6],[4.5,-6],[4.5,6],[-4.5,6]])bdBox(B,u-.1,v-.1,-.2,u+.1,v+.1,4.2,WHT,5,1,.7,.9,null);
   box(B,-1.6,5.95,0,1.6,6.05,3.4,[.26,.16,.10],11);for(const [a,b] of [[-1.6,1.6],[1.6,-1.6]]){const S=(t)=>B(mix(a,b,t),6.06,mix(.1,3.3,t));let pr=S(0);for(let k=1;k<=6;k++){const p=S(k/6);post(pr,p,.06,WHT,4,.06,5);pr=p}}
   for(const [u0,u1,z0,z1] of [[-1.7,1.7,3.35,3.5],[-1.7,-1.55,0,3.5],[1.55,1.7,0,3.5]])bdBox(B,u0,6.0,z0,u1,6.12,z1,WHT,5);
   bdBox(B,-.8,5.98,4.7,.8,6.08,6.2,mulc(RED,.85),11);for(const [u0,u1,z0,z1] of [[-.9,.9,4.6,4.72],[-.9,.9,6.18,6.3],[-.9,-.78,4.6,6.3],[.78,.9,4.6,6.3]])bdBox(B,u0,6.04,z0,u1,6.14,z1,WHT,5);
   post(B(0,6.45,6.6),B(0,7.3,6.6),.04,IRON,4);post(B(0,0,7.3),B(0,0,8.6),.025,IRON,4);post(B(-.4,0,8.3),B(.45,0,8.3),.015,IRON,3);K.q(B(-.55,0,8.55),B(-.05,0,8.55),B(-.05,0,8.35),B(-.55,0,8.35),[.20,.20,.20],16);K.tri(B(.2,0,8.38),B(.5,0,8.3),B(.2,0,8.22),[0,0],[1,0],[0,1],[.2,.2,.2],16)}
  {const Wt=K.frameAt(F(-9,-10,0),h);for(const [u,v] of [[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]])post(Wt(u,v,-.3),Wt(u*.75,v*.75,8.2),.12,[.40,.32,.24],6,.1,11);
   for(const z of [2.5,5.2])for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const k=1-z/8.2*.25;post(Wt(a[0]*1.6*k,a[1]*1.6*k,z),Wt(b[0]*1.6*k,b[1]*1.6*k,z),.04,[.40,.32,.24],4,.04,11)}
   for(const [z0,z1] of [[0,2.5],[2.5,5.2]])for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const k0=1-z0/8.2*.25,k1=1-z1/8.2*.25;post(Wt(a[0]*1.6*k0,a[1]*1.6*k0,z0),Wt(b[0]*1.6*k1,b[1]*1.6*k1,z1),.025,[.40,.32,.24],4,.025,11)}
   box(Wt,-1.7,-1.7,8.2,1.7,1.7,8.4,[.38,.30,.22],11);post(Wt(0,0,8.4),Wt(0,0,11.6),2.0,[.56,.42,.30],16,2.0,11);for(const z of [8.8,9.9,11.0])post(Wt(0,0,z),Wt(0,0,z+.07),2.03,IRON,16,2.03,16);
   for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU;tri(Wt(0,0,12.5),Wt(cos(a)*2.15,sin(a)*2.15,11.6),Wt(cos(b)*2.15,sin(b)*2.15,11.6),[0,0],[1,0],[0,1],TIN,12)}
   post(Wt(1.9,0,8.4),Wt(1.9,0,11.8),.02,IRON,3);post(Wt(1.75,0,8.4),Wt(1.75,0,11.8),.02,IRON,3);for(let z=8.7;z<11.8;z+=.32)post(Wt(1.75,0,z),Wt(1.9,0,z),.015,IRON,3)}
  // the equipment shed: an open-fronted pole barn of weathered boards under a tin roof, a spray rig and a trailer inside, tyres, a workbench, tools on the wall
  {const Sd=K.frameAt(F(14,-4.5,0),h+(e<0?PI/2:-PI/2)),GR=[.60,.55,.48];bdBox(Sd,-5.2,-3.6,-.8,5.2,3.4,.1,[.55,.52,.48],5,2,.6,1,[.42,.40,.36]);
   bdBox(Sd,-5,-3.4,.1,5,-3.25,3.5,GR,11,1.1,.6,.7,null);for(const u of [-5,5])bdBox(Sd,u-.08,-3.4,.1,u+.08,3.1,3.6,GR,11,1.1,.6,.7,null);
   for(const u of [-5,-1.7,1.7,5])post(Sd(u,3.2,.1),Sd(u,3.2,4.15),.11,[.42,.36,.28],6,.1,11);bdBox(Sd,-5.2,3.05,3.95,5.2,3.35,4.2,[.42,.36,.28],11,1,.8,1);
   K.q4(Sd(-5.5,3.9,4.35),Sd(5.5,3.9,4.35),Sd(5.5,-3.8,3.55),Sd(-5.5,-3.8,3.55),[-5.5/.5,0],[5.5/.5,0],[5.5/.5,7.7],[-5.5/.5,7.7],[bdC(TIN,1),bdC(TIN,1),bdC(mulc(RUST,1.05),.9),bdC(mulc(RUST,1.05),.9)],13);
   q(Sd(-5.5,3.9,4.3),Sd(5.5,3.9,4.3),Sd(5.5,-3.8,3.5),Sd(-5.5,-3.8,3.5),bdC([.30,.27,.24],.35),11);for(let u=-5.4;u<5.5;u+=.45)post(Sd(u,3.9,4.37),Sd(u,-3.8,3.57),.02,mulc(TIN,1.1),3,.02,16);
   // the spray rig: a white tank on a two-wheeled frame with its booms folded; a flat trailer; tyres; the bench
   {const R=K.frameAt(Sd(-2.6,.4,.1),h+(e<0?PI/2:-PI/2)+.1);post(R(0,-1.1,.75),R(0,1.1,.75),.55,[.92,.92,.88],12,.55,16);post(R(0,-1.1,.75),R(0,-1.25,.75),.4,[.92,.92,.88],12,.2,16);bdBox(R,-.6,-1.3,.3,.6,1.3,.38,[.30,.32,.30],16);
    for(const sg of [-1,1]){post(R(sg*.7,.2,.38),R(sg*.85,.2,.38),.38,[.08,.08,.08],10,.38,5);post(R(sg*.68,-1.4,1.1),R(sg*.68,1.5,1.4),.03,[.62,.14,.10],4)}post(R(0,1.3,.35),R(0,2.2,.3),.04,[.30,.32,.30],4)}
   {const R=K.frameAt(Sd(2.4,.8,.1),h+(e<0?PI/2:-PI/2)-.05);bdBox(R,-1.0,-1.6,.45,1.0,1.6,.55,[.48,.40,.32],11,.6);for(const sg of [-1,1])post(R(sg*1.05,0,.32),R(sg*1.2,0,.32),.32,[.08,.08,.08],10,.32,5);post(R(0,1.6,.45),R(0,2.6,.35),.05,[.30,.30,.30],4);
    for(const v of [-.8,.8]){bdBox(R,-.55,v-.55,.55,.55,v+.55,1.27,[.86,.88,.88],16,1,.8,1,[.5,.52,.52])}}
   for(let i=0;i<3;i++)post(Sd(4.2,-2.6,.1+i*.24),Sd(4.2,-2.6,.32+i*.24),.42,[.09,.09,.09],12,.42,5);
   bdBox(Sd,-4.6,-3.2,.85,-.8,-2.6,.95,[.52,.40,.28],11,.6);for(const u of [-4.5,-.9])post(Sd(u,-2.9,.1),Sd(u,-2.9,.85),.04,[.40,.32,.24],4);
   for(let i=0;i<6;i++){const u=-4.2+i*.6;post(Sd(u,-3.2,2.2),Sd(u+.05*(i%2),-3.2,1.2+.3*hsh(i,2)),.025,i%2?[.6,.55,.45]:[.35,.35,.36],4)}}
  // an old pickup in the yard, faded turquoise and rust; the fuel tank on its stand
  {const Pk=K.frameAt(F(11.8,6.2,0),h+(e<0?PI/2:-PI/2)+2.6),C=[.40,.58,.56],C2=mulc(C,.85);bdBox(Pk,-.95,-2.6,.45,.95,2.5,.62,[.12,.12,.12],16);
   bdBox(Pk,-.85,.6,.62,.85,2.5,1.25,C,16,1,.75,1);K.q4(Pk(-.85,2.5,1.25),Pk(.85,2.5,1.25),Pk(.8,2.62,.75),Pk(-.8,2.62,.75),[0,0],[1,0],[1,1],[0,1],[.72,.74,.74],16);
   bdBox(Pk,-.85,-.5,.62,.85,.6,1.3,C,16,1,.75,1);bdBox(Pk,-.82,-.45,1.3,.82,.55,1.95,C2,16,1,.8,1,C);K.q(Pk(-.75,.57,1.9),Pk(.75,.57,1.9),Pk(.78,.57,1.35),Pk(-.78,.57,1.35),[.22,.26,.30],7);for(const sg of [-1,1])K.q(Pk(sg*.83,.4,1.88),Pk(sg*.83,-.35,1.88),Pk(sg*.83,-.35,1.36),Pk(sg*.83,.4,1.36),[.22,.26,.30],7);
   bdBox(Pk,-.9,-2.6,.62,.9,-.55,.72,mulc(RUST,1.1),16);for(const sg of [-1,1])bdBox(Pk,sg*.86-.05,-2.6,.62,sg*.86+.05,-.55,1.2,C,16,1,.8,1);bdBox(Pk,-.9,-2.65,.62,.9,-2.55,1.2,C,16);
   for(const [u,v] of [[-.88,1.75],[.88,1.75],[-.88,-1.7],[.88,-1.7]]){post(Pk(u*.95,v,.38),Pk(u*1.22,v,.38),.38,[.07,.07,.07],12,.38,5);{const disc=(uu,r,c,n)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;K.tri(Pk(uu,v,.38),Pk(uu,v+cos(a)*r,.38+sin(a)*r),Pk(uu,v+cos(b)*r,.38+sin(b)*r),[0,0],[1,0],[0,1],c,16)}};for(const uu of [u*.95,u*1.22])disc(uu,.38,[.07,.07,.07],12);disc(u*1.225,.27,[.62,.60,.56],10);disc(u*1.23,.12,[.85,.85,.82],8);for(let i=0;i<5;i++){const a=i/5*2*PI;post(Pk(u*1.226,v+cos(a)*.17,.38+sin(a)*.17),Pk(u*1.24,v+cos(a)*.17,.38+sin(a)*.17),.025,[.3,.3,.3],4,.025,16)}}
    for(let i=0;i<6;i++){const a=i/6*PI,b=(i+1)/6*PI;K.q(Pk(u*.98,v+cos(a)*.48,.38+sin(a)*.48),Pk(u*.98,v+cos(b)*.48,.38+sin(b)*.48),Pk(u*1.1,v+cos(b)*.48,.38+sin(b)*.48),Pk(u*1.1,v+cos(a)*.48,.38+sin(a)*.48),i<2||i>3?C:mulc(RUST,1.05),16)}}
   bdBox(Pk,-.95,2.55,.5,.95,2.68,.66,[.78,.78,.76],16);for(const sg of [-1,1])post(Pk(sg*.6,2.56,1.0),Pk(sg*.6,2.66,1.0),.1,[1.4,1.3,1.1],8,.1,16)}
  {const Ft=K.frameAt(F(-4,-8.5,0),h+.3);for(const [u,v] of [[-.9,-.5],[.9,-.5],[.9,.5],[-.9,.5]])post(Ft(u,v,-.2),Ft(u*.8,v*.6,1.8),.05,[.40,.32,.24],4);post(Ft(-1.1,0,2.2),Ft(1.1,0,2.2),.55,[.70,.16,.10],12,.55,16);post(Ft(1.1,0,2.0),Ft(1.3,.4,.9),.03,[.1,.1,.1],4)}
  // a picket fence round the front garden, a pepper tree, roses at the gate, washing on the line
  for(let u=-7;u<=7;u+=.22){if(abs(u)<.8)continue;post(F(u,9.5,-.3),F(u,9.5,1.0),.03,WHT,4)}box(F,-7,9.45,.7,7,9.55,.78,WHT,5);box(F,-7,9.45,.3,7,9.55,.38,WHT,5);
  for(const u of [-1,1]){const p=F(u*1.3,9.1,0);stRose(p[0],p[1],ground(p[0],p[1]))}
  {const p=F(7.5,7,0);oak(p[0],p[1],ground(p[0],p[1]),6.5)}
  {const a=F(-8,-6,0),b=F(-8,2.5,0),za=ground(a[0],a[1]),zb=ground(b[0],b[1]);post([a[0],a[1],za-.3],[a[0],a[1],za+2.1],.05,[.6,.58,.55],4);post([b[0],b[1],zb-.3],[b[0],b[1],zb+2.1],.05,[.6,.58,.55],4);
   const A_=[a[0],a[1],za+2.0],B_=[b[0],b[1],zb+2.0];post(A_,B_,.006,[.8,.8,.8],3);const cols=[[1,.98,.94],[.62,.72,.86],[1,.98,.94],[.90,.52,.46],[1,.98,.94]];
   for(let i=0;i<5;i++){const t0=.1+i*.17,t1=t0+.13,p0=add(lerp(A_,B_,t0),[0,0,-.08*sin(t0*PI)]),p1=add(lerp(A_,B_,t1),[0,0,-.08*sin(t1*PI)]),L=.55+.3*hsh(i,2);K.q(p0,p1,add(p1,[0,0,-L]),add(p0,[0,0,-L]),cols[i],23)}}
  K.put()});
 CLEAR.push([o[0],o[1],26])}

// ===== the winery =====
// The same footprint as before (WIN in places.js: s 22-50, x -61.5..-77.5, its front to the yard): two storeys of sandstone with quoins, a string course and a cornice,
// a roof of old terracotta; in the middle of the front a gabled entrance bay standing forward with the great arched cellar door of oak and iron under a carved
// stone plaque, a round window and a little bell-cote on its gable; tall arched windows with grilles below, shuttered ones above; Boston ivy gone red up the corners.
// North of it the crush pad under a tin roof: steel tanks, the destemmer, the old basket press, bins of fruit. South of it the tasting room and its terrace,
// flagstones, a low parapet, umbrellas over iron tables, a pergola under a vine and lights strung over it.
const BDW={cs:36,cx:-69.5,HU:8,HV:14,E:7.2,RZ:11.0};
function bdWinery(){const {cs,cx,HU,HV,E,RZ}=BDW,F=G(cs,cx),{q,q4,post,tri}=K,S=SANDST,o=.75,sl=(RZ-E)/HU,ze=E-o*sl,Fe=bdEast(F),Fw=bdWest(F),Fb=bdBack(F),T=BD.tile=mulc(TILE,.95);
 K.group({far:1400},()=>{
  bdBox(F,-HU-.15,-HV-.15,-.6,HU+.15,HV+.15,.5,BD.stoneD,29,2.2,.45,.9);
  bdBox(F,-HU,-HV,.5,HU,HV,E,S,29,2.2,.5,.8,null);
  for(const [u,v,du,dv] of [[-HU,-HV,-1,-1],[HU,-HV,1,-1],[HU,HV,1,1],[-HU,HV,-1,1]])bdQuoins(F,u,v,du,dv,.5,E);
  bdBox(F,-HU-.09,-HV-.09,3.55,HU+.09,HV+.09,3.8,mulc(S,1.07),29,1.2,.75,1);
  bdBox(F,-HU-.14,-HV-.14,E-.32,HU+.14,HV+.14,E,mulc(S,1.06),29,1.2,.55,.5,null);
  // the gables: stone, a coping along the rakes, a slit vent; the roof of old tiles, barge boards, the eaves' soffit, ridge tiles
  for(const e of [-1,1]){const v=e*(HV+.002);tri(F(-HU,v,E),F(HU,v,E),F(0,v,RZ-.1),[-HU/2.2,E/2.2],[HU/2.2,E/2.2],[0,RZ/2.2],bdC(S,.9),29);
   for(const f of [-1,1])post(F(f*(HU+.25),v,E-.15),F(0,v,RZ+.18),.17,mulc(BD.pale,.98),4,.17,29);
   bdBox(F,-.16,v-.06,8.2,.16,v+.06,9.6,[.10,.09,.08],5,1,1,1,null)}
  for(const e of [-1,1]){const A=F(e*(HU+o),-HV-o,ze),B=F(e*(HU+o),HV+o,ze),C=F(0,HV+o,RZ),D=F(0,-HV-o,RZ),L=hypot(HU+o,RZ-ze)/1.5;
   q4(D,C,B,A,[(-HV-o)/1.5,L],[(HV+o)/1.5,L],[(HV+o)/1.5,0],[(-HV-o)/1.5,0],[bdC(T,1),bdC(T,1),bdC(T,.8),bdC(T,.8)],12);
   q4(A,B,add(B,[0,0,-.26]),add(A,[0,0,-.26]),[0,0],[1,0],[1,1],[0,1],bdC(mulc(T,.7),.8),12);
   q4(add(A,[0,0,-.26]),add(B,[0,0,-.26]),F(e*HU,HV,E-.3),F(e*HU,-HV,E-.3),[0,0],[1,0],[1,1],[0,1],[bdC(BD.soffit,.5),bdC(BD.soffit,.5),bdC(BD.soffit,.3),bdC(BD.soffit,.3)],11);
   for(const f of [-1,1]){const a=F(e*(HU+o),f*(HV+o),ze),b=F(0,f*(HV+o),RZ);q4(a,b,add(b,[0,0,-.3]),add(a,[0,0,-.3]),[0,0],[1,0],[1,1],[0,1],bdC([.42,.30,.22],.8),11)}
   for(let v=-HV;v<=HV;v+=.6)post(F(e*HU,v,E-.28),F(e*(HU+o-.05),v,ze-.24),.05,mulc(BD.soffit,.9),4,.045,11)}
  post(F(0,-HV-o-.05,RZ+.07),F(0,HV+o+.05,RZ+.07),.19,mulc(T,.82),8,.19,12);
  // the old chimney at the back, from the cellar's stove
  bdBox(F,-4.6,5.8,RZ-2.4,-3.4,6.9,RZ+1.35,mulc(S,.95),29,1.4,.8,1,null);bdBox(F,-4.72,5.68,RZ+1.35,-3.28,7.02,RZ+1.55,mulc(S,1.05),29,1.1,.9,1,[.12,.10,.09]);
  // ---- the entrance bay: forward of the front, a gable over it, its own roof running back into the main one
  const PU=HU+1.2,PW=4.6,PE=7.9,PR=10.45,ps=(PR-PE)/PW,pe=PE-.5*ps;
  bdBox(F,HU-.3,-PW,.5,PU,PW,PE,S,29,2.2,.5,.8,null);for(const [v,dv] of [[-PW,-1],[PW,1]])bdQuoins(F,PU,v,1,dv,.5,PE);
  bdBox(F,HU-.3,-PW-.09,3.55,PU+.09,PW+.09,3.8,mulc(S,1.07),29,1.2,.75,1);bdBox(F,HU-.3,-PW-.12,PE-.3,PU+.12,PW+.12,PE,mulc(S,1.06),29,1.2,.55,.5,null);
  tri(F(PU+.002,-PW,PE),F(PU+.002,PW,PE),F(PU+.002,0,PR-.1),[-PW/2.2,PE/2.2],[PW/2.2,PE/2.2],[0,PR/2.2],bdC(S,.9),29);
  for(const f of [-1,1])post(F(PU+.02,f*(PW+.25),PE-.15),F(PU+.02,0,PR+.2),.17,mulc(BD.pale,.98),4,.17,29);
  {const ub=1.16+.0,ue=(RZ-pe)/sl;for(const e of [-1,1]){const a=F(PU+.55,0,PR+.03),b=F(ub,0,PR+.03),c=F(ue,e*(PW+.5),pe),d=F(PU+.55,e*(PW+.5),pe);
    q4(a,b,c,d,[0,0],[(PU+.55-ub)/1.5,0],[(PU+.55-ue)/1.5,(PW+.5)/1.5],[0,(PW+.5)/1.5],[bdC(T,1),bdC(T,1),bdC(T,.8),bdC(T,.8)],12);
    q4(d,c,add(c,[0,0,-.26]),add(d,[0,0,-.26]),[0,0],[1,0],[1,1],[0,1],bdC(mulc(T,.7),.8),12);q4(a,d,add(d,[0,0,-.3]),add(a,[0,0,-.3]),[0,0],[1,0],[1,1],[0,1],bdC([.42,.30,.22],.8),11)}
   post(F(PU+.6,0,PR+.1),F(ub,0,PR+.1),.19,mulc(T,.82),8,.19,12)}
  // the round window in its gable, and the bell-cote on top with its bell
  {const zc=8.75,r0=.62,r1=.98;for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU,P_=(r,t)=>F(PU+.1,cos(t)*r,zc+sin(t)*r);q4(P_(r1,a),P_(r1,b),P_(r0,b),P_(r0,a),[0,0],[.4,0],[.4,.3],[0,.3],bdC(mulc(BD.pale,.95+.08*(i%2)),.95),29);
    tri(F(PU+.03,0,zc),F(PU+.03,cos(a)*r0,zc+sin(a)*r0),F(PU+.03,cos(b)*r0,zc+sin(b)*r0),[0,0],[1,0],[0,1],BD.glass,7)}
   for(const a of [0,PI/2])post(F(PU+.06,cos(a)*r0,zc+sin(a)*r0),F(PU+.06,-cos(a)*r0,zc-sin(a)*r0),.03,BD.trim,4)}
  {const u0=PU-.55,u1=PU+.15,zb=PR-.35,zt=zb+1.55;bdBox(F,u0,-.55,zb,u1,-.32,zt,BD.pale,29,1.1,.85,1);bdBox(F,u0,.32,zb,u1,.55,zt,BD.pale,29,1.1,.85,1);bdBox(F,u0-.05,-.62,zt,u1+.05,.62,zt+.22,mulc(BD.pale,1.04),29,1.1,.9,1);
   for(const f of [-1,1])tri(F(u0-.05,f*.62,zt+.22),F(u1+.05,f*.62,zt+.22),F((u0+u1)/2,0,zt+.62),[0,0],[1,0],[.5,1],T,12);tri(F(u1+.05,-.62,zt+.22),F(u1+.05,.62,zt+.22),F(u1+.05,0,zt+.62),[0,0],[1,0],[.5,1],BD.pale,29);
   post(F((u0+u1)/2,0,zt-.02),F((u0+u1)/2,0,zt-.25),.02,IRON,4);post(F((u0+u1)/2,0,zt-.25),F((u0+u1)/2,0,zt-.62),.1,[.55,.42,.20],10,.24,16)}
  // the cellar door: an arch of dressed voussoirs and a keystone round two leaves of oak, iron straps and studs, ring handles
  {const f=PU,w=3.6,zs=3.45,r=w/2,z0=.5,D=[.42,.27,.15],Dk=[.10,.07,.05];
   Fe&&q(Fe(-r-.1,f+.006,zs),Fe(r+.1,f+.006,zs),Fe(r+.1,f+.006,z0),Fe(-r-.1,f+.006,z0),Dk,5);
   for(let i=0;i<12;i++){const a=i/12*PI,b=(i+1)/12*PI;tri(Fe(0,f+.006,zs),Fe(cos(a)*(r+.1),f+.006,zs+sin(a)*(r+.1)),Fe(cos(b)*(r+.1),f+.006,zs+sin(b)*(r+.1)),[0,0],[1,0],[0,1],Dk,5);
    tri(Fe(0,f+.03,zs),Fe(cos(a)*r,f+.03,zs+sin(a)*r),Fe(cos(b)*r,f+.03,zs+sin(b)*r),[0,zs/.9],[cos(a)*r/.9,(zs+sin(a)*r)/.9],[cos(b)*r/.9,(zs+sin(b)*r)/.9],D,11)}
   q(Fe(-r,f+.03,zs),Fe(r,f+.03,zs),Fe(r,f+.03,z0),Fe(-r,f+.03,z0),D,11,[-r/.9,zs/.9,r/.9,z0/.9]);
   post(Fe(0,f+.06,z0),Fe(0,f+.06,zs+r-.05),.025,[.08,.06,.04],4);
   for(const z of [1.0,2.3,3.5])for(const e of [-1,1]){const half=z>3.4?sqrt(max(0,r*r-(z-zs)**2))-.1:r-.08;bdBox(Fe,e<0?-half:.05,f+.035,z-.06,e<0?-.05:half,f+.065,z+.06,IRON,16)}
   for(let i=0;i<9;i++)for(let j=0;j<6;j++){const x=-r+.25+i*(2*r-.5)/8,z=z0+.35+j*.55;if(z>zs+sqrt(max(0,r*r-x*x))-.25)continue;bdBox(Fe,x-.025,f+.035,z-.025,x+.025,f+.07,z+.025,IRON,16)}
   for(const e of [-1,1]){post(Fe(e*.35,f+.08,2.05),Fe(e*.35,f+.08,1.75),.08,IRON,8,.08,16)}
   const rv=r+.04,rw=r+.52;for(let i=0;i<13;i++){const a=i/13*PI,b=(i+1)/13*PI,P_=(rr,t,ff)=>Fe(cos(t)*rr,ff,zs+sin(t)*rr);
    q4(P_(rw,a,f+.16),P_(rw,b,f+.16),P_(rv,b,f+.16),P_(rv,a,f+.16),[0,0],[.45,0],[.45,.4],[0,.4],bdC(mulc(BD.pale,.93+.1*(i%2)),.95),29);q4(P_(rv,a,f+.16),P_(rv,b,f+.16),P_(rv,b,f),P_(rv,a,f),[0,0],[.3,0],[.3,.2],[0,.2],bdC(BD.pale,.6),29)}
   bdBox(Fe,-.26,f,zs+r-.1,.26,f+.24,zs+rw+.12,mulc(BD.pale,1.04),29,1.1,1,1);
   for(const e of [-1,1]){bdBox(Fe,e<0?-rw:rv,f,z0,e<0?-rv:rw,f+.16,zs,bdC(mulc(BD.pale,.97),1),29,1.1,.7,1);bdBox(Fe,e<0?-rw-.06:rv-.06,f,zs-.2,e<0?-rv+.06:rw+.06,f+.2,zs,mulc(BD.pale,1.05),29,1.1,.9,1)}
   // the plaque over it (signs row 11), and a lamp each side
   bdBox(Fe,-2.5,f,6.05,2.5,f+.14,6.95,mulc(BD.pale,1.04),29,1.1,.9,1);if(BD.signs)q(Fe(2.35,f+.145,6.88),Fe(-2.35,f+.145,6.88),Fe(-2.35,f+.145,6.12),Fe(2.35,f+.145,6.12),[1,1,1],6,rowUV(13));
   for(const e of [-1,1])bdLamp(Fe,e*2.95,f,2.6,1.35)}
  // windows: tall arched ones with iron grilles below, shuttered ones above; the back and the ends the same, smaller
  for(const v of [-12,-8.2,8.2,12]){bdWin(Fe,v,HU,1.05,1.25,2.05,{stone:1,arch:1,shut:null,rows:3,curtain:false,lit:abs(v)<9?.35:0});for(let i=0;i<5;i++){const x=v-.5+i*.25;post(Fe(x,HU+.2,1.05),Fe(x,HU+.2,3.62-abs(x-v)*.6),.016,IRON,4)}
   bdWin(Fe,v,HU,4.45,1.1,1.65,{stone:1,shut:SHUTTER,lit:v===8.2?.45:0})}
  for(const e of [-1,1]){bdBox(Fe,e*10.1-.42,HU,.5,e*10.1+.42,HU+.55,3.55,mulc(S,1.02),29,1.4,.5,.9,mulc(S,1.1));bdBox(Fe,e*10.1-.32,HU,3.8,e*10.1+.32,HU+.3,6.4,mulc(S,1.02),29,1.4,.85,.9,mulc(S,1.1))}
  for(const v of [-10.5,-3.5,3.5,10.5]){bdWin(Fw,v,HU,1.15,1.0,1.7,{stone:1,shut:SHUTTER});bdWin(Fw,v,HU,4.5,1.0,1.55,{stone:1,shut:SHUTTER,lit:v===3.5?.4:0})}
  for(const u of [-4.5,1.6,5.4])bdWin(Fb,u,HV,5.25,1.0,1.35,{stone:1,shut:SHUTTER,box:u<0});
  bdWin(Fb,-4.3,HV,1.05,1.25,2.05,{stone:1,arch:1,shut:null,rows:3,lit:.5});
  for(const u of [-4.5,4.5])bdWin(F,u,HV,4.5,1.0,1.55,{stone:1,shut:SHUTTER});
  // the north end's cellar door onto the crush pad: a big sliding door of boards on its rail, slid half open, dark inside
  {const f=HV,D=[.50,.36,.24];q(F(-2.1,f+.01,4.1),F(2.1,f+.01,4.1),F(2.1,f+.01,.5),F(-2.1,f+.01,.5),[.07,.06,.05],5);bdBox(F,-2.5,f,4.1,2.5,f+.3,4.5,mulc(BD.pale,1.02),29,1.1,.8,1);
   bdBox(F,.2,f+.12,.52,4.6,f+.2,4.05,D,11,.9,.7,1);bdBox(F,-4.7,f+.3,4.15,4.7,f+.36,4.25,IRON,16);for(const [a,b] of [[.25,4.55]])for(const z of [.6,2.25,3.9])bdBox(F,a,f+.2,z,b,f+.24,z+.1,mulc(D,.8),11,.9)}
  // Boston ivy gone red, up the corners and along the front
  {const strands=(Fx,f,u0,n,hmax,dir)=>{for(let j=0;j<n;j++){const u=u0+dir*(.25+j*.45+.2*hsh(j,u0)),h=1.2+hmax*(1-j/n)*(.6+.5*hsh(u0,j)),pts=[];for(let i=0;i<=6;i++){const t=i/6;pts.push(Fx(u+.35*sin(t*5+j),f,.5+t*h))}
    const N=sub(Fx(0,1,0),Fx(0,0,0));bdClimb(pts,[N[0],N[1],0],j%3?BD.ivy:BD.ivy2,.42,.26)}};
   strands(Fe,HU,-HV,9,4.6,1);strands(Fe,HU,HV,7,4.0,-1);strands(Fb,HV,-HU,8,4.4,1);strands(Fw,HU,HV,6,3.2,-1)}
  // barrels by the door, two each side and one on top; half barrels with little trees between the windows; the gravel in front
  for(const e of [-1,1]){for(let i=0;i<2;i++)barrel(G(cs+e*(5.35+i*.98),cx+PU-.3),0,0,.33,.31,.92);barrel(G(cs+e*5.84,cx+PU-.3),0,0,.93,.31,.92);
  }
  {const c=e=>[1,e,.2,1];q4(P(BDW.cs-HV-3,-58,.028),P(BDW.cs-HV-3,cx+HU,.028),P(BDW.cs+HV+3,cx+HU,.028),P(BDW.cs+HV+3,-58,.028),[-58,cs-HV-3],[cx+HU,cs-HV-3],[cx+HU,cs+HV+3],[-58,cs+HV+3],[c(.8),c(.1),c(.1),c(.8)],26,[0,0,1])}
  K.put()});
 bdCrush();bdTasting();bdBarrelBarn()}

// the barrel barn behind the winery: a long low barn of weathered boards and battens on a concrete footing, a tin roof with a vent on its ridge,
// the big doors at its south end rolled open on the barrels inside, racked three high in the dark; a lean-to of firewood and pallets on its west side
const BDB={s:37,x:-90.5,HU:6.5,HV:13,E:4.6,RZ:8.4};
function bdBarrelBarn(){const {s,x,HU,HV,E,RZ}=BDB,F=G(s,x),{q,q4,post,tri}=K,WB=[.62,.56,.50],TIN=[.64,.63,.61],IN=[.16,.14,.12],zg=(u,v)=>{const p=F(u,v,0);return ground(p[0],p[1])-YZ},o=.6,sl=(RZ-E)/HU,ze=E-o*sl,Fb=bdBack(F);
 const z0=max(zg(-HU,-HV),zg(HU,-HV),zg(0,-HV-1.5))+.12,Z=(z)=>z+z0;   // level with the ground at the doors; the north end is dug into the slope, a bank barn
 K.group({far:1300},()=>{
  bdBox(F,-HU-.1,-HV-.1,-1.2,HU+.1,HV+.1,Z(.3),BD.conc,5,2.2,.5,.9);
  for(const [u0,v0,u1,v1] of [[-HU,-HV,-HU+.2,HV],[HU-.2,-HV,HU,HV],[-HU,HV-.2,HU,HV]])bdBox(F,u0,v0,Z(.3),u1,v1,Z(E),WB,11,1.1,.55,.7,null);   // the board walls; the south end is built separately with the doorway open
  {const v=-HV;for(const [u0,u1,z0_,z1_] of [[-HU,-2.4,.3,E],[2.4,HU,.3,E],[-2.4,2.4,3.9,E]])bdBox(F,u0,v,Z(z0_),u1,v+.2,Z(z1_),WB,11,1.1,.55,.7,null)}
  for(const sg of [-1,1])for(let v=-HV+.4;v<HV;v+=.55)bdBox(F,sg*HU-.04,v-.04,Z(.3),sg*HU+.04,v+.04,Z(E),mulc(WB,.82),11,1.1,.55,.7,null);
  for(const e of [-1,1]){const v=e*HV;tri(F(-HU,v,Z(E)),F(HU,v,Z(E)),F(0,v,Z(RZ)),[-HU,Z(E)],[HU,Z(E)],[0,Z(RZ)],bdC(WB,.85),11);
   for(let u=-HU+.4;u<HU;u+=.55){const h=Z(E)+(HU-abs(u))*sl;if(e>0||abs(u)>2.4)bdBox(F,u-.04,v-.04,Z(.3),u+.04,v+.04,h-.05,mulc(WB,.82),11,1.1,.55,.8,null)}}
  for(const e of [-1,1]){const A_=F(e*(HU+o),-HV-o,Z(ze)),B_=F(e*(HU+o),HV+o,Z(ze)),C_=F(0,HV+o,Z(RZ)),D_=F(0,-HV-o,Z(RZ)),L=hypot(HU+o,RZ-ze);
   q4(D_,C_,B_,A_,[0,(-HV-o)],[0,(HV+o)],[L/.5,HV+o],[L/.5,-HV-o],[bdC(TIN,1),bdC(TIN,1),bdC(mulc(TIN,.92),.85),bdC(mulc(TIN,.92),.85)],13);
   q4(A_,B_,F(e*HU,HV,Z(E-.05)),F(e*HU,-HV,Z(E-.05)),[0,0],[1,0],[1,1],[0,1],bdC([.30,.26,.22],.35),11);
   for(let v=-HV-o+.2;v<HV+o;v+=.48)post(F(e*(HU+o),v,Z(ze)+.03),F(0,v,Z(RZ)+.03),.022,mulc(TIN,1.06),3,.022,16)}
  post(F(0,-HV-o,Z(RZ)+.06),F(0,HV+o,Z(RZ)+.06),.1,mulc(TIN,.85),5,.1,16);
  {const zb=Z(RZ);bdBox(F,-.8,-1.6,zb-.4,.8,1.6,zb+1.0,mulc(WB,.95),11,1.1,.8,1,null);for(const e of [-1,1])for(let i=0;i<4;i++)bdBox(F,e*.8-.02,-1.3+i*.75,zb+.1,e*.8+.02,-1.0+i*.75,zb+.85,[.12,.1,.09],5);
   for(const e of [-1,1])q4(F(e*1.15,-1.9,zb+.95),F(e*1.15,1.9,zb+.95),F(0,1.9,zb+1.55),F(0,-1.9,zb+1.55),[0,0],[1,0],[1,1],[0,1],TIN,13)}
  // the south end: the doors rolled back on their rail, the dark inside, the floor; the barrels racked three high
  {const f=HV,w=2.4;bdBox(Fb,-5.6,f,Z(3.95),5.6,f+.16,Z(4.15),IRON,16);
   for(const e of [-1,1]){bdBox(Fb,e*w+(e<0?-2.5:0),f+.16,Z(.32),e*w+(e<0?0:2.5),f+.26,Z(3.9),mulc(WB,.95),11,1.1,.6,.9);const a=e*w+(e<0?-2.5:0),b=a+2.5;
    for(const [u0,u1,zz0,zz1] of [[a,b,.32,.5],[a,b,3.7,3.9],[a,a+.16,.32,3.9],[b-.16,b,.32,3.9]])bdBox(Fb,u0,f+.26,Z(zz0),u1,f+.3,Z(zz1),[.92,.90,.84],5);
    const S_=t=>Fb(mix(a+.1,b-.1,t),f+.3,Z(mix(.45,3.75,t)));let pr=S_(0);for(let k=1;k<=6;k++){const p=S_(k/6);post(pr,p,.05,[.92,.90,.84],4,.05,5);pr=p}}
   K.q4(F(-HU+.1,-HV+.1,Z(.31)),F(HU-.1,-HV+.1,Z(.31)),F(HU-.1,HV-.1,Z(.31)),F(-HU+.1,HV-.1,Z(.31)),[0,0],[1,0],[1,1],[0,1],bdC(IN,.4),5);
   
   for(const sg of [-1,1])q4(F(sg*(HU-.05),-HV,Z(E)),F(sg*(HU-.05),-HV+9,Z(E)),F(sg*(HU-.05),-HV+9,Z(.3)),F(sg*(HU-.05),-HV,Z(.3)),[0,0],[1,0],[1,1],[0,1],bdC(IN,.3),5);
   q4(F(-HU,-HV+9,Z(E)),F(HU,-HV+9,Z(E)),F(HU,-HV+9,Z(.3)),F(-HU,-HV+9,Z(.3)),[0,0],[1,0],[1,1],[0,1],bdC(IN,.25),5);
   for(const u of [-1.45,1.45])for(let i=0;i<8;i++)for(let j=0;j<3;j++){const v=-HV+1.0+i*1.0;barrel(K.frameAt(F(u,v,Z(.3+.36+j*.64)),0),0,0,0,.31,.92,mulc(OAKWOOD,j===0?.75:.62))}
   for(const u of [-1.45,1.45])for(const ee of [-1,1])post(F(u+ee*.5,-HV+.4,Z(.3)),F(u+ee*.5,-HV+8.6,Z(.3)),.05,[.20,.18,.16],4,.05,11);
   bdPendant(F(0,-HV+2.5,Z(E-.1)),.6,1.2);bdPendant(F(0,-HV+6.5,Z(E-.1)),.6,1.2)}
  // the lean-to on the west side: firewood stacked under it, pallets
  {const lu=-HU;for(const v of [-8,-2,4])post(F(lu-2.8,v,Z(.3)-.5),F(lu-2.8,v,Z(2.8)),.08,[.45,.38,.30],5,.07,11);
   q4(F(lu+.1,-8.6,Z(3.6)),F(lu+.1,4.6,Z(3.6)),F(lu-3.2,4.6,Z(2.75)),F(lu-3.2,-8.6,Z(2.75)),[-8.6,0],[4.6,0],[4.6,3.3/.5],[-8.6,3.3/.5],TIN,13);
   for(let i=0;i<18;i++){const v=-7.6+i*.6;for(let j=0;j<4;j++)post(F(lu-.4-j*.34-.1*hsh(i,j),v,Z(.3)+.17+j*0),F(lu-.4-j*.34-.1*hsh(i,j),v+.5,Z(.3)+.17),.15+.04*hsh(j,i),[.58,.42,.28],6,.15,3);
    if(i<12)for(let j=0;j<3;j++)post(F(lu-.55-j*.34,v,Z(.3)+.47),F(lu-.55-j*.34,v+.5,Z(.3)+.47),.15,[.55,.40,.27],6,.15,3)}}
  K.put()});
 CLEAR.push([x,s-6,14],[x,s+7,14],[x,s-HV-4,8])}

// the crush pad on the winery's north end: a concrete slab under a tin roof on steel posts, three steel tanks on legs, the destemmer, the basket press, bins
function bdCrush(){const {cs,cx,HU,HV}=BDW,F=G(cs,cx),{q,q4,post,tri}=K,Y=HV,GAL=[.66,.68,.68],STL=[.34,.40,.38];
 K.group({far:1000},()=>{
  bdBox(F,-7.6,Y,-.4,7.6,Y+10.4,.1,BD.conc,5,2.2,.8,1);bdBox(F,-6,Y+5.1,.1,6,Y+5.3,.105,[.20,.20,.19],5);
  // the roof: tin on purlins on steel posts, falling away from the wall
  for(const u of [-7,-2.35,2.35,7])for(const v of [Y+.9,Y+9.6]){const zt=4.9-(v-Y)*.06;post(F(u,v,.1),F(u,v,zt),.09,STL,6,.09,16);bdBox(F,u-.18,v-.18,.1,u+.18,v+.18,.2,[.5,.5,.5],16)}
  for(const v of [Y+.9,Y+9.6]){const zt=4.9-(v-Y)*.06;bdBox(F,-7.3,v-.1,zt,7.3,v+.1,zt+.25,STL,16,1,.8,1)}
  {const z0=4.9+.3,z1=4.9-10*.06+.3;q4(F(-7.6,Y+.1,z0),F(7.6,Y+.1,z0),F(7.6,Y+10.3,z1),F(-7.6,Y+10.3,z1),[-7.6,0],[7.6,0],[7.6,10.2],[-7.6,10.2],[bdC(GAL,1),bdC(GAL,1),bdC(GAL,1),bdC(GAL,1)],13);
   q4(F(-7.6,Y+.1,z0-.05),F(7.6,Y+.1,z0-.05),F(7.6,Y+10.3,z1-.05),F(-7.6,Y+10.3,z1-.05),[0,0],[1,0],[1,1],[0,1],bdC(mulc(GAL,.6),.4),16);
   for(let u=-7.4;u<7.5;u+=.5)post(F(u,Y+.1,z0+.02),F(u,Y+10.3,z1+.02),.025,mulc(GAL,1.05),3,.025,16)}
  // three tanks
  for(const [u,v,h] of [[-5.4,Y+3.0,4.0],[-2.9,Y+3.0,4.0],[-5.4,Y+7.4,3.2]]){const r=1.0,z0=.55;for(let i=0;i<4;i++){const a=i/4*TAU+.6;post(F(u+cos(a)*.75,v+sin(a)*.75,.1),F(u+cos(a)*.75,v+sin(a)*.75,z0+.2),.05,BD.tank,6,.05,16)}
   post(F(u,v,z0-.15),F(u,v,z0),r*.9,BD.tank,16,r,16);post(F(u,v,z0),F(u,v,z0+h),r,BD.tank,18,r,16);for(const zz of [z0+h*.3,z0+h*.7])post(F(u,v,zz),F(u,v,zz+.12),r+.03,mulc(BD.tank,.9),18,r+.03,16);
   post(F(u,v,z0+h),F(u,v,z0+h+.55),r,BD.tank,18,.32,16);post(F(u,v,z0+h+.55),F(u,v,z0+h+.7),.34,mulc(BD.tank,.85),10,.34,16);
   bdBox(F,u-.28,v-r-.06,z0+.3,u+.28,v-r+.1,z0+.95,mulc(BD.tank,.92),16,1,.8,1);post(F(u+.5,v-r*.85,z0+.4),F(u+.5,v-r*1.25,z0+.4),.06,[.6,.62,.6],6,.06,16);bdBox(F,u+.42,v-r*1.3,z0+.34,u+.58,v-r*1.25,z0+.46,[.75,.10,.08],16)}
  {const u=-4.15,v=Y+1.55;for(const e of [-1,1])post(F(u+e*.22,v,.1),F(u+e*.22,v,4.9),.025,[.7,.72,.72],4,.025,16);for(let z=.4;z<4.8;z+=.3)post(F(u-.22,v,z),F(u+.22,v,z),.018,[.7,.72,.72],4,.018,16)}
  // the destemmer: a steel hopper on a frame, its auger trough and the chute to the must pump
  {const u=2.6,v=Y+4.2;for(const [a,b] of [[-.8,-.5],[.8,-.5],[.8,.5],[-.8,.5]])post(F(u+a,v+b,.1),F(u+a,v+b,1.3),.04,STL,4,.04,16);
   bdBox(F,u-1.0,v-.65,1.3,u+1.0,v+.65,1.75,BD.tank,16,1,.8,1);const t=[F(u-1.3,v-.95,2.5),F(u+1.3,v-.95,2.5),F(u+1.3,v+.95,2.5),F(u-1.3,v+.95,2.5)],bt=[F(u-1.0,v-.65,1.75),F(u+1.0,v-.65,1.75),F(u+1.0,v+.65,1.75),F(u-1.0,v+.65,1.75)];
   for(let i=0;i<4;i++)q4(t[i],t[(i+1)%4],bt[(i+1)%4],bt[i],[0,0],[1,0],[1,1],[0,1],bdC(BD.tank,.9),16);q4(...t,[0,0],[1,0],[1,1],[0,1],[.20,.05,.12],5);
   for(let i=0;i<14;i++){const p=F(u-1.0+hsh(i,1)*2,v-.7+hsh(1,i)*1.4,2.47);post(p,add(p,[0,0,.07]),.06,[.26,.07,.16],6,.04,5)}
   post(F(u-1.0,v,1.45),F(u-2.2,v,.75),.16,BD.tank,8,.16,16);post(F(u-2.25,v,.1),F(u-2.25,v,.8),.32,[.55,.57,.58],10,.32,16)}
  // the basket press: oak slats in iron hoops on an iron bed, the screw and its bar
  {const u=4.9,v=Y+7.6,c=OAKWOOD;bdBox(F,u-.85,v-.85,.1,u+.85,v+.85,.45,[.28,.28,.29],16,1,.8,1);post(F(u,v,.45),F(u,v,1.45),.6,c,16,.6,11);for(const zz of [.55,.95,1.35])post(F(u,v,zz),F(u,v,zz+.06),.62,IRON,16,.62,16);
   post(F(u,v,1.45),F(u,v,1.48),.6,[.24,.06,.14],16,.6,5);post(F(u,v,1.45),F(u,v,2.9),.06,IRON,8,.06,16);post(F(u-.8,v,2.45),F(u+.8,v,2.45),.04,IRON,6,.04,16);bdBox(F,u-.4,v-.4,1.5,u+.4,v+.4,1.66,c,11,.6)}
  // bins of fruit waiting, empty ones stacked, a pallet jack, the hose
  for(let i=0;i<5;i++){const u=-1+i*1.25,v=Y+9.2,z=0,c=[.86,.88,.88],Fb=G(BDW.cs+v,BDW.cx+u,.1,(hsh(i,3)-.5)*.15);bdBox(Fb,-.56,-.56,z,.56,.56,z+.72,c,16,1,.7,1,mulc(c,.6));
   if(i<3){bdBox(Fb,-.5,-.5,z+.06,.5,.5,z+.66,[.18,.05,.12],5,1,1,1,[.22,.06,.15]);for(let j=0;j<10;j++){const p=Fb(-.4+hsh(i,j)*.8,-.4+hsh(j,i)*.8,z+.66);post(p,add(p,[0,0,.05]),.07,[.24,.06,.16],6,.05,5)}}
   else bdBox(Fb,-.56,-.56,z+.74,.56,.56,z+1.46,c,16,1,.8,1,mulc(c,.6))}
  {const Fj=G(BDW.cs+Y+6.5,BDW.cx+.8,.1,.4);bdBox(Fj,-.28,-.6,.05,.28,.6,.12,[.85,.20,.10],16);post(Fj(0,.6,.12),Fj(0,.9,1.1),.025,[.85,.20,.10],4);post(Fj(-.2,.9,1.1),Fj(.2,.9,1.1),.03,[.15,.15,.15],4)}
  {const n=16;for(let r_=0;r_<3;r_++)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,R=.38-r_*.05,c0=F(6.8,Y+.6,.18+r_*.05);post(add(c0,[cos(a)*R,sin(a)*R,0]),add(c0,[cos(b)*R,sin(b)*R,0]),.03,[.16,.30,.14],4)}
   post(F(6.8,Y+.6,.2),F(4.0,Y+2.8,.13),.03,[.16,.30,.14],4);post(F(4.0,Y+2.8,.13),F(3.2,Y+3.6,.13),.03,[.16,.30,.14],4)}
  K.put()});
 CLEAR.push([BDW.cx,BDW.cs+HV+5,10])}

// the tasting room: one storey of stone against the winery's south end, a low roof of the same tiles, French doors onto its terrace;
// the terrace: flagstones on a low stone platform, a parapet with a coping, steps down towards the house, a pergola under a vine with lights strung through it,
// umbrellas over little iron tables, barrels stood on end for standing at, olives in pots; the board on its bracket (signs row 12)
function bdTasting(){const {cs,cx,HU,HV}=BDW,F=G(cs,cx),{q,q4,post}=K,S=SANDST,Y0=-HV-8,Fe=bdEast(F),Fb=bdBack(F),Fw=bdWest(F),T=mulc(TILE,.95),TZ=.4;
 K.group({far:1200},()=>{
  // the room: u -7.8..0.6, v -22..-14
  bdBox(F,-7.8,Y0,.0,.6,-HV,4.3,S,29,2.2,.5,.8,null);for(const [u,v,du,dv] of [[-7.8,Y0,-1,-1],[.6,Y0,1,-1]])bdQuoins(F,u,v,du,dv,.2,4.3);
  bdBox(F,-7.9,Y0-.1,4.0,.7,-HV,4.3,mulc(S,1.06),29,1.2,.6,.5,null);
  bdHip(F,-7.8,.6,Y0,-HV+1.6,4.3,6.4,.7,T,12,'be');
  for(const v of [-20.3,-15.8])bdDoor(Fe,-v,.6,TZ,1.45,2.35,[.26,.33,.27],{fan:1});
  bdDoor(Fb,3.6,-Y0,TZ,1.45,2.35,[.26,.33,.27],{fan:1});bdWin(Fb,.4,-Y0,1.0,1.2,1.9,{stone:1,shut:SHUTTER,lit:.6,box:1});bdWin(Fb,6.5,-Y0,1.0,1.0,1.7,{stone:1,shut:SHUTTER,lit:.5});
  for(const v of [-20,-16])bdWin(Fw,v,7.8,1.0,1.0,1.7,{stone:1,shut:SHUTTER,lit:.45});
  bdLamp(Fe,18.1,.6,2.3,1.1);bdLamp(Fe,14.4,.6,2.3,1.1);
  // the terrace platform: u .6..8, v -28..-14, and in front of the room to v -28
  bdBox(F,.6,-28,-.5,8.2,-HV-.05,TZ,mulc(S,.82),29,1.4,.5,.95,BD.flag,29);bdBox(F,-7.8,-28,-.5,.6,Y0,TZ,mulc(S,.82),29,1.4,.5,.95,BD.flag,29);
  q4(F(-7.8,-28,TZ+.004),F(8.2,-28,TZ+.004),F(8.2,-HV,TZ+.004),F(-7.8,-HV,TZ+.004),[-7.8/.75,-28/.75],[8.2/.75,-28/.75],[8.2/.75,-HV/.75],[-7.8/.75,-HV/.75],bdC(BD.flag,1),29,[0,0,1]);
  // the parapet: along the east and south edges, a gap for the steps
  const par=(u0,v0,u1,v1)=>{bdBox(F,u0,v0,TZ,u1,v1,TZ+.55,mulc(S,.95),29,1.1,.7,1,null);bdBox(F,u0-.06,v0-.06,TZ+.55,u1+.06,v1+.06,TZ+.66,mulc(BD.pale,1.02),29,1.1,.9,1)};
  par(7.8,-28,8.2,-HV-.05);par(-7.8,-28,1.4,-27.6);par(5.6,-28,8.2,-27.6);par(-8.2,-28,-7.8,Y0);
  for(let i=0;i<3;i++)bdBox(F,1.6,-28.1-i*.36-.36,-.4,5.4,-28.1-i*.36,TZ-.13*(i+1),mulc(S,1.0),29,1.2,.7,1);
  // the pergola over the front of the room: stone piers, oak beams, a vine with its last grapes, lights through it
  for(const u of [-7.4,-3.6,.2])bdBox(F,u-.2,-27.6,TZ,u+.2,-27.2,3.0,mulc(S,1.03),29,1.1,.75,1);
  bdBox(F,-7.8,-27.55,3.0,.6,-27.25,3.26,[.42,.31,.22],11,1,.75,1);for(let u=-7.6;u<.5;u+=.6)bdBox(F,u-.05,-27.8,3.26,u+.05,Y0,3.4,[.46,.34,.24],11,1,.8,1);
  {const c=leafCol(cx-6,cs-24);for(let u=-7.6;u<.4;u+=1.3)q(F(u,-27.9,3.46),F(u+1.25,-27.9,3.46),F(u+1.25,Y0,3.5),F(u,Y0,3.5),[c,c,c,c],27,[0,.86,6.2,.70]);
   for(let i=0;i<10;i++){const p=F(-7.4+hsh(i,7)*7.6,-27.5+hsh(7,i)*5,3.3);post(p,add(p,[0,0,-.2]),.05,[.30,.10,.20],6,.02,5)}
   post(F(-7.6,-27.7,TZ),F(-7.4,-27.4,3.2),.08,[.40,.33,.26],5,.05,3)}
  // the tables: iron, round, two chairs each, an umbrella over three of them
  const table=(u,v,umb,i)=>{const p=F(u,v,TZ),Fx=K.frameAt(p,hsh(i,2)*3);post(Fx(0,0,0),Fx(0,0,.72),.03,IRON,5);post(Fx(0,0,.0),Fx(0,0,.03),.25,IRON,8,.2,16);post(Fx(0,0,.72),Fx(0,0,.75),.36,[.88,.84,.76],12,.36,29);
   for(const a of [0,PI*1.1]){const C=K.frameAt(Fx(cos(a)*.62,sin(a)*.62,0),hsh(i,2)*3-a+PI/2);bdBox(C,-.21,-.2,.44,.21,.22,.48,IRON,16);bdBox(C,-.21,-.25,.48,.21,-.21,.92,IRON,16);for(const [x,y] of [[-.18,-.17],[.18,-.17],[-.18,.19],[.18,.19]])post(C(x,y,0),C(x,y,.44),.012,IRON,3)}
   post(Fx(-.07,.05,.75),Fx(-.07,.05,.9),.03,[.6,.7,.72],6,.035,7);post(Fx(.1,-.06,.75),Fx(.1,-.06,.87),.03,[.6,.7,.72],6,.035,7);post(Fx(.1,-.06,.76),Fx(.1,-.06,.81),.028,[.42,.05,.10],6,.032,5);
   if(umb){post(Fx(0,0,.75),Fx(0,0,2.55),.025,[.84,.80,.74],4);const n=8,R=1.35,top=Fx(0,0,2.65);for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU,A_=Fx(cos(a)*R,sin(a)*R,2.05),B_=Fx(cos(b)*R,sin(b)*R,2.05),cc=j%2?BD.canvas:[.36,.48,.40];
     K.tri(top,A_,B_,[0,0],[1,0],[0,1],bdC(cc,.95),23);K.q(A_,B_,add(B_,[0,0,-.16]),add(A_,[0,0,-.16]),cc,23)}}};
  table(3.0,-17.0,1,1);table(6.0,-20.0,1,2);table(3.2,-23.6,1,3);table(-2.0,-25.2,0,4);table(-5.6,-25.0,0,5);
  for(const [u,v] of [[6.9,-15.3],[6.9,-25.8]]){const p=F(u,v,TZ);barrel(K.frameAt(p,0),0,0,0,.31,.92);post(add(p,[0,0,-.0]),add(p,[0,0,.95]),.32,OAKWOOD,12,.32,11);for(const zz of [.1,.82])post(add(p,[0,0,zz]),add(p,[0,0,zz+.04]),.335,IRON,12,.335,16);post(add(p,[0,0,.95]),add(p,[0,0,.97]),.3,[.30,.20,.12],12,.3,11)}
  for(const [u,v] of [[7.5,-27.3],[-7.3,-27.0],[1.0,-27.0]]){const p=F(u,v,TZ);bdPot(p[0],p[1],p[2],1.0,false)}
  // the board on its bracket at the corner, and lights strung over the terrace
  {const Fx=bdEast(F);post(Fx(14.0,.7,3.0),Fx(14.0,1.9,3.0),.03,IRON,4);post(Fx(14.0,.7,2.4),Fx(14.0,1.5,3.0),.02,IRON,4);for(const x of [1.0,1.8])post(Fx(14.0,x,3.0),Fx(14.0,x,2.75),.008,IRON,3);
   BD.signs&&q(Fx(13.98,.85,2.75),Fx(13.98,1.95,2.75),Fx(13.98,1.95,2.2),Fx(13.98,.85,2.2),[1,1,1],6,[.25,15*.0625+.004,.75,16*.0625-.004]);BD.signs&&q(Fx(14.02,1.95,2.75),Fx(14.02,.85,2.75),Fx(14.02,.85,2.2),Fx(14.02,1.95,2.2),[1,1,1],6,[.25,15*.0625+.004,.75,16*.0625-.004])}
  {const tops=[F(8.0,-27.8,3.2),F(8.0,-14.6,3.6),F(.6,-27.4,3.3)];for(const t of tops.slice(0,2))post(add(t,[0,0,-3.3]),t,.05,DARKWOOD,5,.04,11);
   const strand=(A_,B_,sag,n)=>{let prev=A_;for(let i=1;i<=n;i++){const t=i/n,p=add(lerp(A_,B_,t),[0,0,-sag*4*t*(1-t)]);post(prev,p,.006,[.06,.06,.06],3,.006,5);if(i<n&&i%2===0)post(add(p,[0,0,-.02]),add(p,[0,0,-.12]),.03,[1.0,.86,.62],6,.022,19);prev=p}};
   strand(tops[0],tops[1],.5,24);strand(tops[0],tops[2],.4,20);strand(tops[1],F(.6,-15.2,3.6),.45,20)}
  K.put()});
 CLEAR.push([BDW.cx,BDW.cs-HV-7,12])}

// ===== the boards: rows 13-15 of the signs picture (build.js signs() calls this before it makes the texture) =====
// 13 the carved plaque over the winery's door; 14 the carved oak board under the entrance arch; 15 the tasting room's hanging board (middle half). Rows 11 and 12 are vineyard-table's (props.js prSigns)
function bdSigns(g,fit,H){BD.signs=1;const row=(i,bg)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H)};g.textAlign='center';g.textBaseline='middle';
 // 13: limestone, letters cut in (a dark line and a light one under it), a rule each side of the date
 {const y=13*H;row(13,'#d9c9a6');for(let i=0;i<260;i++){g.fillStyle=`rgba(${120+60*Math.random()|0},${100+50*Math.random()|0},70,.10)`;g.fillRect(Math.random()*1024,y+Math.random()*H,2+Math.random()*6,1+Math.random()*3)}
  g.strokeStyle='#8a7656';g.lineWidth=4;g.strokeRect(14,y+12,996,H-24);
  for(const [dx,dy,c] of [[2,2,'#f3e8cf'],[0,0,'#4c3a26']]){g.fillStyle=c;fit('STERLING  VINEYARD',512+dx,y+50+dy,'bold 60px Georgia',900);fit('W I N E R Y   \u00b7   M C M X X X V I I',512+dx,y+98+dy,'bold 24px Georgia',700)}
  g.fillStyle='#4c3a26';g.fillRect(150,y+96,150,3);g.fillRect(724,y+96,150,3)}
 // 15: a hand-painted board, deep green, cream letters, a bunch of grapes each side (only the middle half is used)
 {const y=15*H;row(15,'#2c3a2c');g.fillStyle='#e9dcb6';g.fillRect(262,y+8,500,H-16);g.fillStyle='#2c3a2c';g.fillRect(270,y+14,484,H-28);g.fillStyle='#ead9b0';
  fit('TASTING  ROOM',512,y+56,'italic bold 50px Georgia',380);fit('STERLING  \u00b7  OPEN  TODAY',512,y+98,'bold 20px Georgia',380);
  for(const x of [300,724])for(let i=0;i<9;i++){const r=i<3?0:i<5?1:i<8?2:3;g.fillStyle='#7a3a6a';g.beginPath();g.arc(x+(i<3?i-1:i<5?i-3.5:i<8?i-6:0)*14,y+38+r*13,7,0,7);g.fill()}}
 // 14: carved oak: a dark board with its grain, the name gilded and shadowed, the year under it
 {const y=14*H;row(14,'#3a2716');for(let i=0;i<40;i++){g.strokeStyle=`rgba(${20+30*Math.random()|0},12,6,.45)`;g.lineWidth=1+Math.random()*2;g.beginPath();const yy=y+Math.random()*H;g.moveTo(0,yy);g.bezierCurveTo(300,yy+8*Math.random()-4,700,yy+8*Math.random()-4,1024,yy+6*Math.random()-3);g.stroke()}
  g.strokeStyle='#c9a24e';g.lineWidth=5;g.strokeRect(16,y+14,992,H-28);g.strokeStyle='#1a1008';g.lineWidth=3;g.strokeRect(24,y+21,976,H-42);
  for(const [dx,dy,c] of [[3,3,'#120a04'],[0,0,'#e3be62']]){g.fillStyle=c;fit('STERLING   VINEYARD',512+dx,y+58+dy,'bold 66px Georgia',900);fit('E S T .   1 9 3 7',512+dx,y+102+dy,'bold 22px Georgia',600)}}
}
// a safety net: if one of these throws while the page builds, the page still loads (without that building) and the console says which
(()=>{if(typeof window==='undefined')return;for(const n of ['stHouse','stEntrance','stFarm','bdWinery','bdGate','bdSigns']){const f=window[n];if(typeof f!=='function')continue;window[n]=function(...a){try{return f.apply(this,a)}catch(e){console.error('buildings.js '+n+': '+(e&&e.stack||e))}}}})();

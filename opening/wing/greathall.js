// ---------- the Great Hall and the entrance hall (fix-school-2, 23 Dec 2026) ----------
// Main's ground floor either side of the tower's foot (../../docs/CAMPUS.md). Part of the plan (plan.js includes it after library.js), so bake.mjs lights it too.
// North of the tower, the Great Hall, the library's mirror: x 22.4..34.1, y 4.4..19.6, floor z .3, ceiling 7.98 under Room 12 and the teaching corridor. The school eats and meets
// here: three long oak tables on trestles with their benches, the dais with the high table before the fire, the headmasters over it, a minstrels' gallery over the south end,
// the kitchens' door and their hatch in the north wall, an upright piano under the gallery. Its doors are the pair in the stair hall's north wall at x 24.7: two oak leaves
// (GHLEAFA, GHLEAFB, cut out of the building below; wing.js exports them as GH and wing/director.js hangs and swings them).
// East of the stair, through the arch under its east flight, the entrance hall: x 28.8..34.3, y -4.2..4.2, ceiling 4.05 (the Headmaster's study is over it). Black and
// white marble, the founder, the war memorial, the porter's desk with the visitors' book, the trophy cabinet, the School Office's hatch and the Headmaster's door. The front
// doors to the forecourt are locked: daylight shows round them and through the fanlight.
const GHX0=22.4,GHX1=34.1,GHY0=4.4,GHY1=19.6,GPH=3.2,GHWIN=[6.83,12.1,17.37],GHEW=[6.7,9.5,12.1,14.9,17.5],
 GDX=24.7,GDW=1.9,GDH=2.1,GDX0=GDX-GDW/2,GDX1=GDX+GDW/2,GDY=4.36,
 DAX0=24.4,DAX1=32.1,DAY0=16.4,DAZ=Z0+.36,FX=28.25,FW=1.6,FH=1.3,HAX=23.4,SDX=33.2,
 GTX=[24.9,28.25,31.6],GTY0=7.9,GTY1=15.3,GTZ=Z0+.76,GTS=[8.15,10.55,12.65,15.05],
 GBX0=30.4,GBY1=7.6,GGZ=4.3,GGX0=26.2,GGY1=5.65,
 EHX0=28.8,EHX1=34.3,EHY=4.2,EHZC=4.05,EAW=2.4,EAS=Z0+1.65,EDW=2.0,EDH=2.6;
// what is painted for them on the wing's sheet (greathall_art.js, included in art.js)
// (the chapel paints at x 1740.., y 1580.. and x 1880.., y 310..850: these keep clear of it; the honours boards on the piers are the corridor's own two, A.board and A.honour2)
const GA={heads:[622,892,300,130],crest:[926,892,128,128],direct:[1058,892,110,130],memorial:[1872,852,174,170],ghplate:[1740,1498,300,76],
 office:[572,1932,230,52],head:[806,1932,236,52],porter:[1046,1932,230,52],locked:[572,1988,236,56],vbook:[812,1988,200,58]};
// the windows that the polished floors reflect (wing.js appends them to WNv/WQv): x, middle, half width, sill; head, beam, reflection, room (3 the hall, 4 the entrance hall)
const GHWN=[...GHWIN.map(c=>[[GHX0-.3,c,LWW/2-.04,LSILL],[LSPR+1.6,0,1.1,3]]),...GHEW.filter(c=>c>GBY1).map(c=>[[GHX1+.3,c,LEWW/2,Z0+1.1],[Z0+3.1,0,.7,3]]),
 [[EHX1+.3,0,.9,Z0+EDH],[Z0+EDH+.72,0,.8,4]],...[-1,1].map(s=>[[EHX1+.3,s*1.37,.2,Z0+.9],[Z0+EDH,0,.6,4]])];
// the lanterns and the fire, for their halos (wing.js draws them when the camera is this side of the tower)
const GHGLOWS=[];
// a stretch of wall: oak panelling (67, linenfold below) to GPH or o.ph, a moulded rail, plaster above, the cornice. gaps: [from, to, zlo, zhi] in absolute heights
function ghWall(ax,pos,dir,a0,a1,z0,top,gaps=[],o={}){const B=onWall(ax,pos,dir,0),ph=o.ph??GPH,pm=o.pm??67,S=g=>[...g].sort((p,q)=>p[0]-q[0]);
 const band=(zA,zB,m)=>{if(zB<=zA)return;let t=a0;for(const g of S(gaps.filter(g=>g[2]<zB&&g[3]>zA))){if(g[0]>t)panel(ax,pos,dir,0,t,g[0],zA,zB,m);if(g[2]>zA)panel(ax,pos,dir,0,g[0],g[1],zA,g[2],m);if(g[3]<zB)panel(ax,pos,dir,0,g[0],g[1],g[3],zB,m);t=g[1]}if(t<a1)panel(ax,pos,dir,0,t,a1,zA,zB,m)};
 band(z0,z0+ph,pm);band(z0+ph,top,o.pl??32);
 const segs=(zA,zB)=>{let t=a0;const s=[];for(const g of S(gaps.filter(g=>g[2]<zB&&g[3]>zA))){if(g[0]>t)s.push([t,g[0]]);t=max(t,g[1])}if(t<a1)s.push([t,a1]);return s};
 for(const [u,v] of segs(z0,z0+.18))B(0,.045,u,v,z0,z0+.18,13);
 for(const [u,v] of segs(z0+ph-.04,z0+ph+.14)){B(0,.075,u,v,z0+ph-.04,z0+ph+.06,13);B(0,.05,u,v,z0+ph+.06,z0+ph+.14,13)}
 if(o.cor!==false)for(const [u,v] of segs(top-.28,top)){B(0,.16,u,v,top-.08,top,16);B(0,.1,u,v,top-.2,top-.08,16);B(0,.05,u,v,top-.27,top-.2,16)}}
// a column radiator under a window, against the wall ax = pos facing dir
function ghRadi(ax,pos,dir,c,z=Z0){const U=C(9),B=onWall(ax,pos,dir,c);for(let i=0;i<12;i++){const t=-.44+i*.08;B(.045,.185,t-.027,t+.027,z+.15,z+.7,36,U);B(.075,.155,t-.034,t+.034,z+.12,z+.73,36,U)}
 for(const s of [-1,1])B(.065,.165,s*.4-.03,s*.4+.03,z,z+.15,36,U);BOXES.push(ax==='x'?[dir<0?pos-.46:pos,c-.6,dir<0?pos:pos+.46,c+.6,z]:[c-.6,dir<0?pos-.46:pos,c+.6,dir<0?pos:pos+.46,z])}
// a plate, cup or goblet laid on a table at height z
const ghPlate=(x,y,z,r=.13)=>lathe(x,y,[[z,0],[z+.004,r*.55],[z+.012,r*.8],[z+.018,r],[z+.022,r*.97],[z+.014,r*.75],[z+.01,0]],16,null,14);
const ghGoblet=(x,y,z,h=.17)=>lathe(x,y,[[z,.035],[z+.008,.035],[z+.015,.008],[z+h*.45,.008],[z+h*.55,.03],[z+h,.04],[z+h,.036],[z+h*.6,.0]],59,null,10);
function ghPlace(x,y,z,h){ghPlate(x,y,z);ghGoblet(x+.19*cos(h)-.17*sin(h),y+.19*sin(h)+.17*cos(h),z);at(x,y,h,()=>{for(const s of [-1,1])box(s*.17-.008,-.1,.0,s*.17+.008,.1,.006,59);box(-.08,.14,0,.08,.2,.012,35,C(6))},z)}
const ghJug=(x,y,z)=>{lathe(x,y,[[z,.0],[z,.06],[z+.03,.075],[z+.14,.08],[z+.2,.055],[z+.24,.05],[z+.26,.058]],36,C(6),12);rod([x+.075,y,z+.2],[x+.1,y,z+.09],.009,36,C(6),5)};
// ---- wing rooms (fix-school-2): the oak of the furniture here (67 with uv.x -1: figured, waxed oak, light.glsl.js); paintings from the museum pack hung with brass picture lights ----
const OAK=[-1,0,-1,0];
// a brass picture light over a frame whose top is at zt and which is w wide, on the wall ax = pos facing dir, centred at c: a wall plate, an arm, a tubular hood with
// the lamp's glow under it, end caps. Its light is baked (lamp) as a warm pool over the picture
function picLight(ax,pos,dir,c,zt,w,li=.14){const B=onWall(ax,pos,dir,c),hw=min(.45,max(.16,w*.3)),P=(d,u,z)=>ax==='x'?[pos+dir*d,c+u,z]:[c+u,pos+dir*d,z],zh=zt+.17;
 B(0,.018,-.045,.045,zt+.04,zt+.2,5);rod(P(.018,0,zt+.13),P(.2,0,zh+.03),.01,5,null,6);ball(P(.2,0,zh+.03),.018,5,null,0,4,6);
 rod(P(.215,-hw,zh),P(.215,hw,zh),.038,5,null,12);for(const s of [-1,1])ball(P(.215,s*hw,zh),[.03,.03,.03],5,null,0,4,8);
 B(.19,.24,-hw+.02,hw-.02,zh-.05,zh-.034,64);lamp(P(.24,0,zh-.12),li,[1,.8,.52])}
// what the museum pack's frames measure at s 1 (../../props/hall/media/art/art13.json): width, height
const PICDIM={'A-01':[.96,1.16],'A-02':[1.11,1.34],'A-03':[.9,1.01],'A-05':[.84,.91],'A-06':[.9,1.13],'A-07':[.88,1.07],'A-08':[.9,1.08],'A-15':[.84,1.06],'A-16':[.82,.99],
 'B-01':[1.62,1.22],'B-02':[1.18,1.47],'B-06':[1.62,1.08],'B-10':[1.52,1.2],'C-01':[1.63,1.21],'C-04':[.88,.73],'C-11':[.67,.48],'D-01':[1.05,1.14],'D-04':[.51,.63],'D-05':[.51,.74],
 'D-14':[.67,.52],'D-15':[.67,.5],'D-30':[.86,1.05],'E-01':[1.07,.91]};
// a hanging: [id, ax, pos, dir, c, centre height, scale, picture light (0: none), roll in its own plane]; hangLights builds the lights, hangPics (at run time) the pictures
const hangLights=L=>{for(const [id,ax,pos,dir,c,z,s,li] of L)if(li){const d=PICDIM[id];picLight(ax,pos,dir,c,z+d[1]*s/2,d[0]*s,li)}};
function hangPics(props,L){for(const [id,ax,pos,dir,c,z,s,li,roll=0] of L){if(!props.index['pic_'+id])continue;const o=dir*.006;
 props.put('pic_'+id,ax==='x'?pos+o:c,ax==='x'?c:pos+o,z,ax==='x'?(dir>0?PI/2:-PI/2):(dir>0?0:PI),{s,roll,shadow:.25})}}
// the headmasters since 1887 round the Great Hall: three over the high table, two on the west piers under the honours boards, three on the east piers between the sashes;
// in the entrance hall the founder and Bierstadt's Nevada Falls over the visitors' chairs
const GHHANG=[['A-06','y',GHY1,-1,25.0,4.95,1.65,.16],['A-16','y',GHY1,-1,FX,5.72,1.35,.13],['A-15','y',GHY1,-1,31.5,4.95,1.75,.16],
 ['A-01','x',GHX0,1,9.465,2.8,1.5,.14],['A-07','x',GHX0,1,14.735,2.8,1.6,.14],
 ['A-03','x',GHX1,-1,8.1,2.45,1.32,.12],['A-05','x',GHX1,-1,10.8,2.45,1.45,.12],['A-08','x',GHX1,-1,13.5,2.45,1.3,.12],
 ['A-02','x',EHX0,1,2.7,2.3,1.3,.16],['B-02','y',EHY,-1,29.62,2.5,.85,.13]];
hangLights(GHHANG);
// a carpet from the museum pack laid flat (k 78: the Kashan, k 79: the runner, both sampled from the pack's own sheet by the shader), its edges and a fringe at the ends
function ghRug(x,y,w,d,z,k=78,ax=1){const P=(a,b)=>ax?[x+a,y+b,z]:[x+b,y+a,z],A=w/2,D=d/2;quad(P(-A,-D),P(A,-D),P(A,D),P(-A,D),k,ax?[0,1,1,0]:[1,1,0,0]);
 for(const s of [-1,1]){ax?py(y+s*D,s,x-A,x+A,z-.012,z,k,[0,0,1,.01]):px(x+s*D,s,y-A,y+A,z-.012,z,k,[0,0,1,.01])}
 for(const s of [-1,1])for(let i=0;i<Math.round(d/.04);i++){const b=-D+(i+.5)*d/Math.round(d/.04);rod(P(s*A,b),P(s*(A+.06),b),.005,5,null,3)}}
// heavy velvet curtains (k 34, crimson) on a brass pole across a window: gathered in folds, tied back at a third of their drop. ax = pos is the wall, dir into the room
function curtains(ax,pos,dir,c,W,zt,zb,ci=1){const U=C(ci),d0=.07;rod(ax==='x'?[pos+dir*.14,c-W/2-.35,zt+.08]:[c-W/2-.35,pos+dir*.14,zt+.08],ax==='x'?[pos+dir*.14,c+W/2+.35,zt+.08]:[c+W/2+.35,pos+dir*.14,zt+.08],.025,5,null,8);
 for(const s of [-1,1]){const e=ax==='x'?[pos+dir*.14,c+s*(W/2+.4),zt+.08]:[c+s*(W/2+.4),pos+dir*.14,zt+.08];ball(e,.05,5,null,0,4,8);
  const n=14,m=12,tie=zb+(zt-zb)*.36,P=(i,j)=>{const z=mix(zt,zb,j/m),pinch=1-.55*exp(-(((z-tie)/.5)**2)),u=i/n,a=c+s*(W/2+.38-(.62*u)*pinch*(z>tie?1:1)),fold=.06*sin(u*PI*7.)*(z<tie?1.15:1)+.04;
   const off=d0+fold*(.6+.4*pinch),fl=z<tie?(tie-z)/(tie-zb)*.12:0;return ax==='x'?[pos+dir*(off+fl),a,z]:[a,pos+dir*(off+fl),z]};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j)];quad(q[0],q[1],q[2],q[3],34,U)}
  // the tie-back: a gilt cord round the gathered cloth, its tassel
  const tz=tie,tc=c+s*(W/2+.38-.62*.45),T0=ax==='x'?[pos+dir*.05,tc,tz]:[tc,pos+dir*.05,tz];rod(T0,ax==='x'?[pos+dir*.2,tc+s*.1,tz-.02]:[tc+s*.1,pos+dir*.2,tz-.02],.012,5,null,5);
  lathe(...(ax==='x'?[pos+dir*.2,tc+s*.1]:[tc+s*.1,pos+dir*.2]),[[tz-.3,.0],[tz-.3,.035],[tz-.12,.02],[tz-.06,.012],[tz-.02,.0]],5,null,8)}}
// a silver-mounted claret jug and a cut-glass decanter, laid on a table
const ghClaret=(x,y,z)=>{lathe(x,y,[[z,.0],[z,.05],[z+.01,.055],[z+.06,.035],[z+.16,.07],[z+.24,.065],[z+.28,.03],[z+.33,.03],[z+.34,.04]],59,null,12);rod([x-.04,y,z+.3],[x-.09,y,z+.14],.007,59,null,4)};
const ghDecanter=(x,y,z)=>{lathe(x,y,[[z,.0],[z,.06],[z+.02,.075],[z+.13,.075],[z+.17,.04],[z+.22,.022],[z+.25,.026],[z+.25,.0]],36,C(9),14);ball([x,y,z+.28],.03,36,C(9),0,4,8)};

// ---------- the stair hall's side: the Great Hall's doors become an opening (their frame, the oak tympanum and the banner stay in plan.js) ----------
// the opening through the tower's north wall: its lining, a stone sill; the frame on the hall's side, and a brass plate over the arch on the stair's side
{const B=onWall('y',GHY0,1,GDX),k=GDW/2;
 px(GDX0,1,TY,GHY0,Z0,Z0+GDH,13);px(GDX1,-1,TY,GHY0,Z0,Z0+GDH,13);down(Z0+GDH,GDX0,TY,GDX1,GHY0,13);pz(Z0+.006,GDX0,TY,GDX1,GHY0,57);
 B(0,.07,-k-.14,-k,Z0,Z0+GDH+.14,13);B(0,.07,k,k+.14,Z0,Z0+GDH+.14,13);B(0,.07,-k-.14,k+.14,Z0+GDH,Z0+GDH+.14,13);B(0,.11,-k-.2,k+.2,Z0+GDH+.14,Z0+GDH+.2,13);B(0,.15,-k-.24,k+.24,Z0+GDH+.2,Z0+GDH+.26,13);
 const z=Z0+2.1+rise(1.9)+.08;onWall('y',TY,-1,GDX)(0,.02,-.42,.42,z,z+.14,29);panel('y',TY,-1,.022,GDX-.4,GDX+.4,z+.01,z+.13,8,T(GA.ghplate))}
// the two leaves, shut in the opening: oak boards, two raised fields a side, black iron strap hinges and a ring handle; each a list of its own
const GHLEAFA=[],GHLEAFB=[];
for(const [L,s] of [[GHLEAFA,1],[GHLEAFB,-1]]){const keep=G.length,x0=s>0?GDX0+.004:GDX+.0015,x1=s>0?GDX-.0015:GDX1-.004,ya=GDY-.055,yb=GDY,z0=Z0+.008,z1=Z0+GDH-.006,hx=s>0?x0:x1,m=s>0?x1-.1:x0+.1;
 box(x0,ya,z0,x1,yb,z1,13);
 for(const [y,d] of [[ya,-1],[yb,1]]){const o=y+d*.012;box(x0+.08,y,z0+.98,x1-.08,o,z1-.1,13);box(x0+.08,y,z0+.18,x1-.08,o,z0+.86,13);box(x0+.12,o,z0+1.02,x1-.12,o+d*.006,z1-.14,13);box(x0+.12,o,z0+.22,x1-.12,o+d*.006,z0+.82,13);
  for(const zz of [z0+.42,z1-.4]){box(min(hx,hx+s*.62),y,zz-.03,max(hx,hx+s*.62),o+d*.006,zz+.03,29);ball([hx+s*.62,o+d*.006,zz],.035,29,null,0,4,8)}
  rod([m,y,z0+1.02],[m,o+d*.04,z0+1.02],.012,29,null,6);{const n=12;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;rod([m+.07*sin(a),o+d*.045,z0+.95+.07*cos(a)],[m+.07*sin(b),o+d*.045,z0+.95+.07*cos(b)],.009,29,null,4)}}}
 L.push(...G.splice(keep))}

// ---------- the Great Hall: floor, walls, ceiling ----------
pz(Z0,GHX0,GHY0,GHX1,GHY1,68);down(LZC,GHX0,GHY0,GHX1,GHY1,7);
// the west wall: panelled piers and three tall pointed windows to the quad, as the library's
{const h=LWW/2,X=GHX0-.3;let t=GHY0;
 for(const c of GHWIN){ghWall('x',GHX0,1,t,c-h,Z0,LZC);t=c+h;
  px(GHX0,1,c-h,c+h,Z0,LSILL,67);onWall('x',GHX0,1,0)(0,.045,c-h,c+h,Z0,Z0+.18,13);archWall('x',GHX0,1,c,LWW,LSPR,LZC,.4,32,57);for(const s of [-1,1])py(c+s*h,-s,GHX0-.4,GHX0,LSILL,LSPR,57);
  box(GHX0-.4,c-h,LSILL-.05,GHX0+.05,c+h,LSILL,57);archRing('x',GHX0,1,c,LWW,LSILL,LSPR,.13,.05,57);
  panel('x',X,1,0,c-h,c+h,LSILL,LSPR+rise(LWW)+.02,37);box(X-.04,c-.05,LSILL,X+.1,c+.05,LSPR+.1,57);
  for(const s of [-1,1])archRing('x',X-.04,1,c+s*h/2,h-.1,LSPR,LSPR,.05,.14,57);
  ringFrame('x',X-.04,1,c,LSPR+1.3,.34,.05,.14,57,24);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ringFrame('x',X-.04,1,c+.15*cos(a),LSPR+1.3+.15*sin(a),.13,.035,.12,57,12)}
  WINDOWS.push({ax:'x',pos:X,dir:1,c,w:LWW,z0:LSILL,z1:LSPR+rise(LWW),zs:LSPR});curtains('x',GHX0,1,c,LWW,LSPR+.25,Z0+.03)}
 ghWall('x',GHX0,1,t,GHY1,Z0,LZC)}
// the east wall: two rows of sashes to the forecourt (the front's own, as in the library), radiators under the lower ones
{const W=GHEW.map(c=>[c-LEWW/2,c+LEWW/2]);ghWall('x',GHX1,-1,GHY0,GHY1,Z0,LZC,[...W.map(([a,b])=>[a,b,Z0+1.1,Z0+3.1]),...W.map(([a,b])=>[a,b,5.1,7.3])]);
 for(const c of GHEW){window4('x',GHX1,-1,c,LEWW,Z0+1.1,Z0+3.1,.35,2,.5);window4('x',GHX1,-1,c,LEWW,5.1,7.3,.35,2,.5);if(c>GBY1)ghRadi('x',GHX1,-1,c)}}
// the south wall with the doors; over the block in its east corner only the gallery's back wall
ghWall('y',GHY0,1,GHX0,GBX0,Z0,LZC,[[GDX0,GDX1,Z0,Z0+GDH]]);py(GHY0,1,GBX0,GHX1,GGZ,LZC,32);{const B=onWall('y',GHY0,1,0);B(0,.16,GBX0,GHX1,LZC-.08,LZC,16);B(0,.1,GBX0,GHX1,LZC-.2,LZC-.08,16);B(0,.05,GBX0,GHX1,LZC-.27,LZC-.2,16)}
// the north wall: the hatch to the servery, the fire, the kitchens' door
ghWall('y',GHY1,-1,GHX0,GHX1,Z0,LZC,[[HAX-.6,HAX+.6,Z0+.95,Z0+2.05],[FX-FW/2,FX+FW/2,DAZ,DAZ+FH],[SDX-.46,SDX+.46,Z0,Z0+2.15]]);
// a second skin over the ceiling and outside the north and east walls: never seen, it keeps the sun's shadow map from leaking into the corners
pz(LZC+.14,GHX0-.4,GHY0,GHX1+.4,GHY1+.5,32);py(GHY1+.5,1,GHX0-.3,GHX1+.4,Z0-.3,LZC+.3,32);px(GHX1+.4,1,GHY1-.75,GHY1+.5,Z0-.3,LZC+.3,32);
// the ceiling: two great oak beams across it on stone corbels over the piers, two along it, lighter ribs between; a gilt boss where they cross
{for(const y of [9.465,14.735]){box(GHX0,y-.14,LZC-.34,GHX1,y+.14,LZC,13);for(const [x,d] of [[GHX0,1],[GHX1,-1]]){const B=onWall('x',x,d,y);B(0,.22,-.12,.12,LZC-.44,LZC-.34,57);B(0,.14,-.1,.1,LZC-.56,LZC-.44,57);B(0,.07,-.08,.08,LZC-.7,LZC-.56,57)}}
 for(const x of [26.15,30.35])box(x-.11,GHY0,LZC-.24,x+.11,GHY1,LZC,13);
 for(const y of [6.83,12.1,17.37])box(GHX0,y-.05,LZC-.11,GHX1,y+.05,LZC,13);for(const x of [24.3,28.25,32.2])box(x-.05,GHY0,LZC-.11,x+.05,GHY1,LZC,13);
 for(const y of [6.83,12.1,17.37])for(const x of [24.3,28.25,32.2])ball([x,y,LZC-.12],[.07,.07,.05],5,null,0,4,8);
 for(const y of [9.465,14.735])for(const x of [26.15,30.35])box(x-.16,y-.18,LZC-.4,x+.16,y+.18,LZC-.33,13)}

// ---------- the minstrels' gallery over the south end, and the block under its deep end: the Headmaster's own stair and the School Office (entered from the entrance hall) ----------
{const z=GGZ,t=.25;
 box(GGX0,GHY0,z-t,GBX0,GGY1,z,13);box(GBX0,GHY0,z-t,GHX1,GBY1,z,13);pz(z+.004,GGX0,GHY0,GBX0,GGY1,65);pz(z+.004,GBX0,GHY0,GHX1,GBY1,65);
 // a carved beam under its edge, a panelled oak parapet with a moulded rail on it
 const edge=[[GGX0,GHY0,GGX0,GGY1],[GGX0,GGY1,GBX0,GGY1],[GBX0,GGY1,GBX0,GBY1],[GBX0,GBY1,GHX1,GBY1]];
 for(const [a,b,c,d] of edge){const X0=min(a,c)-.05,X1=max(a,c)+.05,Y0=min(b,d)-.05,Y1=max(b,d)+.05;box(X0,Y0,z-t-.16,X1,Y1,z-t,13);box(X0-.02,Y0-.02,z-t-.2,X1+.02,Y1+.02,z-t-.16,13);
  box(X0,Y0,z,X1,Y1,z+.92,67);box(X0-.04,Y0-.04,z+.92,X1+.04,Y1+.04,z+.99,13);box(X0-.02,Y0-.02,z+.99,X1+.02,Y1+.02,z+1.03,13)}
 // two posts with braces carry the shallow part; the block's panelled faces carry the rest
 for(const x of [GGX0+.1,28.35]){const y=GGY1-.12;box(x-.1,y-.1,Z0,x+.1,y+.1,z-t,13);box(x-.14,y-.14,Z0,x+.14,y+.14,Z0+.3,13);for(const s of [-1,1])rod([x,y,z-t-.75],[x+s*.6,y,z-t-.02],.045,13,null,6);rod([x,y,z-t-.75],[x,GHY0+.02,z-t-.06],.04,13,null,6);BOXES.push([x-.42,y-.42,x+.42,y+.4,Z0])}
 px(GBX0,-1,GHY0,GBY1,Z0,z-t,67);py(GBY1,1,GBX0,GHX1,Z0,z-t,67);
 {const B=onWall('x',GBX0,-1,0),Q=onWall('y',GBY1,1,0);B(0,.045,GHY0,GBY1,Z0,Z0+.18,13);Q(0,.045,GBX0,GHX1,Z0,Z0+.18,13);B(0,.075,GHY0,GBY1,Z0+GPH-.04,Z0+GPH+.06,13);Q(0,.075,GBX0,GHX1,Z0+GPH-.04,Z0+GPH+.06,13)}
 // the headmasters' board on the block's face, the school's arms on the gallery's front over the doors
 pic('y',GBY1,1,32.25,Z0+1.95,2.1,.91,T(GA.heads),13,.06);
 // the gallery's door to the first floor of the front, shut
 shutDoor('y',GHY0,1,33.15,z,null,.9,2.1)}
// the arms of the school over the doors on the hall's side
{const c=[GDX,GHY0+.03,Z0+GDH+.64];at(c[0],c[1],PI,()=>dial(0,0,0,.32,8,T(GA.crest)),c[2]);ringFrame('y',GHY0,1,GDX,c[2],.32,.05,.05,5,28)}

// ---------- the dais: a step along its front, oak boards; the high table with its cloth and its places, a lectern at its east end ----------
box(DAX0,DAY0,Z0,DAX1,GHY1,DAZ,13);pz(DAZ+.003,DAX0,DAY0,DAX1,GHY1,65);box(DAX0,DAY0-.3,Z0,DAX1,DAY0,Z0+.18,13);pz(Z0+.183,DAX0,DAY0-.3,DAX1,DAY0,65);
box(DAX0,DAY0-.32,Z0+.16,DAX1,DAY0-.28,Z0+.19,13);box(DAX0,DAY0-.02,DAZ-.02,DAX1,DAY0+.02,DAZ+.006,13);
{const x0=25.4,x1=31.1,y0=16.95,y1=17.75,zt=DAZ+.76;box(x0,y0,zt-.06,x1,y1,zt,67,OAK);box(x0+.05,y0+.05,zt-.16,x1-.05,y1-.05,zt-.06,67,OAK);
 for(const x of [x0+.12,(x0+x1)/2,x1-.12])for(const y of [y0+.12,y1-.12])lathe(x,y,[[DAZ,.055],[DAZ+.1,.055],[DAZ+.14,.035],[DAZ+.3,.045],[DAZ+.38,.065],[DAZ+.46,.045],[zt-.16,.04]],13,null,8);
 box(x0-.03,y0-.03,zt,x1+.03,y1+.03,zt+.006,16);py(y0-.03,-1,x0-.03,x1+.03,zt-.24,zt+.006,16);for(const x of [x0-.03,x1+.03])px(x,x<28?-1:1,y0-.03,y1+.03,zt-.24,zt+.006,16);
 for(let i=0;i<7;i++)ghPlace(25.75+i*.8,17.48,zt+.006,PI);ghClaret(27.6,17.15,zt+.006);ghDecanter(29.0,17.12,zt+.006);BOXES.push([x0-.3,y0-.3,x1+.3,y1+.3,DAZ])}
{const x=31.68,y=16.85,z=DAZ;box(x-.24,y-.2,z,x+.24,y+.2,z+.06,13);lathe(x,y,[[z+.06,.09],[z+.12,.065],[z+.5,.05],[z+.56,.07],[z+.62,.05],[z+.98,.055],[z+1.02,.08]],13,null,10);
 const A0=[x-.3,y-.22,z+1.18],A1=[x+.3,y-.22,z+1.18],B1=[x+.3,y+.2,z+1.0],B0=[x-.3,y+.2,z+1.0];quad(A0,A1,B1,B0,13);quad(B0,B1,A1,A0,13);
 for(const s of [-1,1])quad([x+s*.3,y-.22,z+1.18],[x+s*.3,y+.2,z+1.0],[x+s*.3,y+.2,z+.95],[x+s*.3,y-.22,z+.95],13);
 quad([x-.2,y-.12,z+1.15],[x+.2,y-.12,z+1.15],[x+.2,y+.12,z+1.05],[x-.2,y+.12,z+1.05],35,C(14));quad([x-.21,y-.13,z+1.135],[x+.21,y-.13,z+1.135],[x+.21,y+.13,z+1.035],[x-.21,y+.13,z+1.035],34,C(1));
 BOXES.push([x-.55,y-.5,x+.55,y+.5,DAZ])}

// ---------- the fire in the north wall, on the dais: a stone chimneypiece, iron dogs, logs; over it a carved oak overmantel with the school's arms ----------
{const y=GHY1,k=FW/2,z=DAZ,B=onWall('y',y,-1,FX);
 for(const s of [-1,1])px(FX+s*k,-s,y,y+.4,z,z+FH,29);py(y+.4,-1,FX-k,FX+k,z,z+FH,29);down(z+FH,FX-k,y,FX+k,y+.4,29);pz(z+.002,FX-k,y,FX+k,y+.4,29);
 // the fire laid for supper and lit: flames over the logs (64 glows of itself), embers under them
 for(const [dx,dy,h,r] of [[-.3,.2,.38,.09],[-.1,.17,.55,.11],[.12,.22,.48,.1],[.32,.2,.33,.08],[0,.28,.3,.12]])lathe(FX+dx,y+dy,[[z+.12,0],[z+.12,r],[z+.12+h*.35,r*.8],[z+.12+h*.7,r*.4],[z+.12+h,0]],64,null,7);
 pz(z+.02,FX-.55,y+.06,FX+.55,y+.36,64);
 B(0,.3,-k-.42,-k,z,z+FH,57);B(0,.3,k,k+.42,z,z+FH,57);B(0,.33,-k-.48,k+.48,z+FH,z+FH+.36,57);B(0,.42,-k-.62,k+.62,z+FH+.36,z+FH+.46,57);B(0,.36,-k-.56,k+.56,z+FH+.46,z+FH+.52,57);
 for(const s of [-1,1])B(.3,.34,s*(k+.06),s*(k+.36),z+.12,z+FH-.06,57);
 box(FX-k-.6,y-.68,z,FX+k+.6,y,z+.045,57);
 for(const s of [-1,1]){const x=FX+s*.45;rod([x,y-.05,z],[x,y-.45,z+.06],.018,29,null,5);lathe(x,y-.46,[[z,.04],[z+.06,.04],[z+.12,.025],[z+.34,.02],[z+.38,.045],[z+.43,0]],29,null,8)}
 for(const [a,b,r] of [[[FX-.5,y+.28,z+.08],[FX+.48,y+.22,z+.08],.07],[[FX-.42,y+.12,z+.14],[FX+.4,y+.3,z+.2],.06],[[FX-.2,y+.06,z+.1],[FX+.15,y+.35,z+.12],.055]])rod(a,b,r,13,null,7);
 // the overmantel: a frame of moulded oak with pilasters, the arms in a gilt ring
 const O=onWall('y',y,-1,FX),zo=z+FH+.52;O(0,.08,-1.15,1.15,zo,zo+1.9,13);O(.08,.14,-1.15,-.95,zo,zo+1.9,13);O(.08,.14,.95,1.15,zo,zo+1.9,13);O(.08,.16,-1.2,1.2,zo+1.9,zo+2.02,13);O(.08,.2,-1.25,1.25,zo+2.02,zo+2.08,13);
 at(FX,y-.097,0,()=>dial(0,0,0,.5,8,T(GA.crest)),zo+.95);ringFrame('y',y-.08,-1,FX,zo+.95,.5,.06,.06,5,30);
 lamp([FX,y+.2,z+.45],.55,[1,.5,.18]);GHGLOWS.push({p:[FX,y+.08,z+.3],s:.75,c:[.75,.32,.08],fire:1});
 BOXES.push([FX-k-.95,y-1.0,FX+k+.95,y,DAZ])}

// ---------- the servery hatch (north-west) and the kitchens' door (north-east): both shut. Beyond them the service passage to the kitchens ----------
{const c=HAX,k=.6,z0=Z0+.95,z1=Z0+2.05,y=GHY1,B=onWall('y',y,-1,c);
 for(const s of [-1,1])px(c+s*k,-s,y,y+.12,z0,z1,32);down(z1,c-k,y,c+k,y+.12,32);
 for(let i=0;i<14;i++){const z=z0+i*(z1-z0)/14;box(c-k,y+.1,z,c+k,y+.12,z+(z1-z0)/14-.006,13)}
 B(0,.38,-k-.1,k+.1,z0-.06,z0,13);B(.0,.06,-k-.1,-k,z0,z1+.1,13);B(0,.06,k,k+.1,z0,z1+.1,13);B(0,.06,-k-.1,k+.1,z1,z1+.1,13);
 box(c-.75,y-.55,Z0,c+.75,y-.05,Z0+.9,13);box(c-.78,y-.58,Z0+.9,c+.78,y-.02,Z0+.94,13);py(y-.55,-1,c-.7,c+.7,Z0+.08,Z0+.85,44,[0,.667,1.5,1]);
 for(let i=0;i<5;i++)ghPlate(c-.5+i*.005,y-.3,Z0+.94+i*.016,.12);for(let i=0;i<4;i++)ghPlate(c+.15,y-.3,Z0+.94+i*.016,.12);ghJug(c+.48,y-.32,Z0+.94);
 BOXES.push([c-1.05,y-.85,c+1.05,y,Z0])}
{shutDoor('y',GHY1,-1,SDX,Z0,null,.92,2.15);const B=onWall('y',GHY1,-1,SDX);ringFrame('y',GHY1-.035,-1,SDX,Z0+1.55,.13,.025,.02,5,20);at(SDX,GHY1-.04,0,()=>dial(0,0,0,.13,29,[0,0,0,0]),Z0+1.55);B(.02,.03,-.33,-.15,Z0+.95,Z0+1.25,5)}

// ---------- the tables: three long oak boards on trestles, a bench either side; places laid at one, jugs on all ----------
for(const x of GTX){const zt=GTZ;
 box(x-.425,GTY0,zt-.06,x+.425,GTY1,zt,67,OAK);box(x-.37,GTY0+.06,zt-.15,x+.37,GTY1-.06,zt-.06,67,OAK);box(x-.05,GTY0+.25,Z0+.2,x+.05,GTY1-.25,Z0+.3,67,OAK);
 for(const y of GTS){box(x-.3,y-.045,Z0+.07,x+.3,y+.045,zt-.15,67,OAK);box(x-.36,y-.08,Z0,x+.36,y+.08,Z0+.07,67,OAK)}
 for(const s of [-1,1]){const bx=x+s*.72;box(bx-.16,GTY0+.1,Z0+.41,bx+.16,GTY1-.1,Z0+.45,67,OAK);for(const y of GTS)box(bx-.13,y-.03,Z0,bx+.13,y+.03,Z0+.41,67,OAK);box(bx-.02,GTY0+.3,Z0+.13,bx+.02,GTY1-.3,Z0+.19,67,OAK)}
 for(const y of [9.3,13.9])ghJug(x+.05,y,zt);BOXES.push([x-1.13,GTY0-.3,x+1.13,GTY1+.3,Z0])}
// the middle table half laid for supper by the boy on hall duty: six places a side, the rest of the plates stacked, a tray
{const x=GTX[1],zt=GTZ;for(let i=0;i<6;i++){const y=8.45+i*.62;ghPlace(x-.24,y,zt,-PI/2);ghPlace(x+.24,y,zt,PI/2)}
 for(let i=0;i<9;i++)ghPlate(x+.08,12.05,zt+i*.016,.13);for(let i=0;i<7;i++)ghPlate(x-.1,12.45,zt+i*.016,.13);
 box(x-.2,12.75,zt,x+.2,13.15,zt+.012,59);for(let i=0;i<8;i++)ghGoblet(x-.12+(i%4)*.08,12.85+(i>>2)*.16,zt+.012,.15)}
// lanterns on chains from the ceiling (props: wing.js), their roses
for(const x of GTX)for(const y of [9.8,13.4]){rod([x,y,LZC],[x,y,6.1],.012,29,null,5);lathe(x,y,[[LZC-.06,.0],[LZC-.06,.1],[LZC,.12]],5,null,12);lamp([x,y,5.45],.95,[1,.78,.5]);GHGLOWS.push({p:[x,y,5.42],s:.55,c:[.42,.3,.15]})}

// ---------- the upright piano in the bay under the gallery, its stool ----------
{const x0=26.7,x1=28.15,y0=GHY0,z=Z0,d=.62;box(x0,y0,z+.06,x1,y0+.34,z+1.28,29);box(x0-.01,y0,z+1.28,x1+.01,y0+.37,z+1.31,29);
 box(x0,y0+.34,z+.06,x0+.05,y0+d,z+.98,29);box(x1-.05,y0+.34,z+.06,x1,y0+d,z+.98,29);box(x0+.05,y0+.34,z+.66,x1-.05,y0+.52,z+.72,29);
 box(x0+.05,y0+.36,z+.72,x1-.05,y0+.5,z+.745,16);const kw=(x1-x0-.1)/52;for(let i=0;i<51;i++){if([0,1,3,4,5].includes(i%7)){const a=x0+.05+(i+1)*kw-kw*.3;box(a,y0+.42,z+.745,a+kw*.6,y0+.5,z+.77,29)}}
 for(let i=1;i<52;i++){const a=x0+.05+i*kw;box(a-.0015,y0+.36,z+.745,a+.0015,y0+.501,z+.746,29)}
 box(x0+.05,y0+.34,z+.77,x1-.05,y0+.38,z+1.0,29);box(x0+.35,y0+.37,z+.98,x1-.35,y0+.42,z+1.22,29);py(y0+.422,1,x0+.42,x1-.42,z+1.0,z+1.2,35,C(14));py(y0+.423,1,x0+.75,x1-.42,z+1.0,z+1.19,35,C(5));
 for(const x of [x0+.08,x1-.08]){lathe(x,y0+d-.06,[[z,.03],[z+.08,.035],[z+.3,.03],[z+.6,.04],[z+.66,.045]],29,null,8);box(x-.04,y0+.34,z,x+.04,y0+d,z+.06,29)}
 for(const s of [-.12,0,.12])box((x0+x1)/2+s-.02,y0+.36,z+.06,(x0+x1)/2+s+.02,y0+.46,z+.075,5);
 for(const x of [x0+.18,x1-.18]){rod([x,y0+.36,z+1.05],[x,y0+.5,z+1.08],.008,5,null,5);lathe(x,y0+.5,[[z+1.07,.02],[z+1.09,.03],[z+1.1,.012],[z+1.22,.011]],5,null,8)}
 BOXES.push([x0-.3,y0,x1+.3,y0+d+.3,Z0]);
 const sx=(x0+x1)/2;box(sx-.32,5.22,Z0+.45,sx+.32,5.56,Z0+.5,13);for(const a of [-1,1])for(const b of [-1,1])box(sx+a*.28-.025,5.39+b*.13-.025,Z0,sx+a*.28+.025,5.39+b*.13+.025,Z0+.45,13);BOXES.push([sx-.55,5.0,sx+.55,5.8,Z0])}

// ---------- banners of the houses on the east piers: cloth in the house's colour, the arms in a ring, a gilt fringe, on a brass pole ----------
for(const [y,ci] of [[8.1,1],[10.8,2],[13.5,0],[16.2,12]]){const x=GHX1-.12,z1=6.95,z0=4.75,w=.34,U=C(ci);rod([GHX1,y,z1+.05],[x-.02,y,z1+.05],.012,5,null,5);rod([x-.02,y-w-.12,z1+.05],[x-.02,y+w+.12,z1+.05],.016,5,null,8);for(const s of [-1,1])ball([x-.02,y+s*(w+.13),z1+.05],.03,5);
 const f=t=>x+.012*sin(t*7.+y);for(let i=0;i<8;i++){const a=y-w+2*w*i/8,b=y-w+2*w*(i+1)/8;quad([f(i),a,z0+.35],[f(i+1),b,z0+.35],[f(i+1),b,z1],[f(i),a,z1],34,U)}
 quad([f(0),y-w,z0+.35],[f(4),y,z0],[f(4),y,z0+.35],[f(0),y-w,z0+.35],34,U);quad([f(4),y,z0+.35],[f(4),y,z0],[f(8),y+w,z0+.35],[f(8),y+w,z0+.35],34,U);
 for(const s of [-1,1])box(x-.03,y+s*w-.012,z0+.35,x+.012,y+s*w+.012,z1,5);box(x-.03,y-w,z1-.05,x+.012,y+w,z1,5);
 at(x-.03,y,-PI/2,()=>dial(0,0,0,.2,8,T(GA.crest)),z1-.62);ringFrame('x',x-.03,-1,y,z1-.62,.2,.025,.02,5,20)}
// honours boards high on the west piers, over the portraits
for(const [y,r] of [[9.465,A.board],[14.735,A.honour2]])pic('x',GHX0,1,y,Z0+4.85,2.1,1.38,T(r),13,.07);

// ---------- the entrance hall: the arch from the stair hall, the room, its lights ----------
{const W=EAW,c=0,zs=EAS,ap=zs+rise(W),th=EHX0-TX1;
 // the arch under the east flight: stone sides and soffit, a stone moulding round each face (the tower's wall round it is in plan.js)
 for(const s of [-1,1])py(s*W/2,-s,TX1,EHX0,Z0,zs,57);const a=archPts(W);for(const s of [-1,1])for(let i=0;i<a.length-1;i++)quad([TX1,c+s*a[i][0],zs+a[i][1]],[EHX0,c+s*a[i][0],zs+a[i][1]],[EHX0,c+s*a[i+1][0],zs+a[i+1][1]],[TX1,c+s*a[i+1][0],zs+a[i+1][1]],57);
 archWall('x',TX1,-1,c,W,zs,ap+.02,.001,ST,57);archWall('x',EHX0,1,c,W,zs,ap+.02,.001,32,57);
 archRing('x',TX1,-1,c,W,Z0,zs,.2,.08,57);archRing('x',EHX0,1,c,W,Z0,zs,.18,.06,57);pz(Z0+.004,TX1,-W/2,EHX0,W/2,69);
 // the walls: an oak dado, plaster, a picture rail, the cornice
 const dado={ph:1.05,pm:31};
 ghWall('x',EHX0,1,-EHY,EHY,Z0,EHZC,[[-W/2,W/2,Z0,ap]],dado);
 ghWall('y',EHY,-1,EHX0,EHX1,Z0,EHZC,[[30.74,31.66,Z0,Z0+2.25],[32.85,33.75,Z0+.98,Z0+1.72]],dado);
 ghWall('y',-EHY,1,EHX0,EHX1,Z0,EHZC,[],dado);
 ghWall('x',EHX1,-1,-EHY,EHY,Z0,EHZC,[[-EDW/2-.68,EDW/2+.68,Z0,Z0+EDH+.78]],dado);
 for(const [ax,p,d,u,v] of [['x',EHX0,1,-EHY,-W/2-.2],['x',EHX0,1,W/2+.2,EHY],['y',EHY,-1,EHX0,EHX1],['y',-EHY,1,EHX0,EHX1]])onWall(ax,p,d,0)(0,.03,u,v,Z0+2.88,Z0+2.92,13);
 pz(Z0,EHX0,-EHY,EHX1,EHY,69);down(EHZC,EHX0,-EHY,EHX1,EHY,7);ghRug(31.55,0,2.0,2.85,Z0+.012,78,0);
 // a plaster rose in the middle of the ceiling, the lantern on it (props); a lamp on the porter's desk
 lathe(31.55,0,[[EHZC,.0],[EHZC,.42],[EHZC-.03,.4],[EHZC-.05,.3],[EHZC-.04,.2],[EHZC-.07,.12],[EHZC-.08,.0]],16,null,20);lamp([31.55,0,3.5],.7,[1,.78,.5]);GHGLOWS.push({p:[31.55,0,3.5],s:.5,c:[.42,.3,.15]});lamp([33.55,-2.75,Z0+1.25],.22,[1,.8,.55]);
 // over the ceiling and outside the east wall: the skin that keeps the shadow map honest
 pz(EHZC+.16,EHX0,-EHY-.2,EHX1+.4,EHY+.2,32)}
// the front doors, locked: a pair of six-panelled leaves in a deep stone reveal, a fanlight over them and narrow lights either side; daylight round the edges
{const x=EHX1,dx=.42,yb=EDW/2,zt=Z0+EDH,B=onWall('x',x,-1,0);
 for(const s of [-1,1])py(s*(yb+.68),-s,x,x+dx,Z0,zt+.78,57);down(zt+.78,x,-yb-.68,x+dx,yb+.68,57);pz(Z0+.004,x,-yb-.68,x+dx,yb+.68,57);
 // daylight behind it all: one pane of the outside beyond the leaves and the lights
 px(x+dx+.02,-1,-yb-.68,yb+.68,Z0,zt+.78,37);
 // the leaves: painted dark green, six fields, brass knob, lock and letter plate, the bolts shot
 for(const s of [-1,1]){const a=s<0?-yb+.012:.006,b=s<0?-.006:yb-.012,X=x+dx-.06;box(X,a,Z0+.015,X+.055,b,zt-.012,36,C(2));
  for(const [p,q] of [[.16,.95],[1.05,1.75],[1.85,EDH-.14]])for(const [u,v] of [[a+.09,(a+b)/2-.04],[(a+b)/2+.04,b-.09]]){box(X-.012,u,Z0+p,X,v,Z0+q,36,C(2));box(X-.018,u+.035,Z0+p+.035,X-.012,v-.035,Z0+q-.035,36,C(2))}
  box(X-.03,s<0?b-.13:a+.03,Z0+1.0,X,s<0?b-.03:a+.13,Z0+1.22,5);ball([X-.06,s<0?b-.08:a+.08,Z0+1.08],.035,5);
  box(X-.025,s*.25-.012,Z0+.02,X-.005,s*.25+.012,Z0+.32,29);box(X-.025,s*.25-.012,zt-.32,X-.005,s*.25+.012,zt-.02,29)}
 box(x+dx-.09,-.2,Z0+1.3,x+dx-.06,.2,Z0+1.36,5);box(x+dx-.07,-.06,Z0+1.0,x+dx-.06,.06,Z0+1.06,8);
 panel('x',x+dx-.06,-1,.035,-.14,.14,Z0+1.44,Z0+1.6,8,T(GA.locked));
 // frame, transom and fanlight: white-painted glazing bars radiating from a hub
 box(x+dx-.08,-yb-.04,zt-.012,x+dx,yb+.04,zt+.06,16);for(const s of [-1,1])box(x+dx-.08,s*yb-.04,Z0,x+dx,s*yb+.04,zt,16);
 {const n=9,R=yb,Rz=.7;for(let i=0;i<=n;i++){const t=i/n*PI;rod([x+dx-.04,0,zt+.06],[x+dx-.04,-R*cos(t),zt+.06+Rz*sin(t)],.012,16,null,4)}for(let i=0;i<24;i++){const t0=i/24*PI,t1=(i+1)/24*PI;rod([x+dx-.04,-R*cos(t0),zt+.06+Rz*sin(t0)],[x+dx-.04,-R*cos(t1),zt+.06+Rz*sin(t1)],.025,16,null,4)}
  const P=(t,r)=>[x+dx-.04,-r*R*cos(t),zt+.06+r*Rz*sin(t)];for(let i=0;i<24;i++){const t0=i/24*PI,t1=(i+1)/24*PI;quad(P(t0,1.02),P(t1,1.02),[x+dx-.04,-R*1.02*cos(t1),zt+.78],[x+dx-.04,-R*1.02*cos(t0),zt+.78],57)}
  ball([x+dx-.05,0,zt+.06],.06,16)}
 // the side lights: four panes each over a panel
 for(const s of [-1,1]){const u=s*(yb+.12),v=s*(yb+.62);box(x+dx-.08,min(u,v),Z0,x+dx,max(u,v),Z0+.9,36,C(2));for(const zz of [Z0+.9,Z0+1.5,Z0+2.1,zt])box(x+dx-.07,min(u,v),zz-.02,x+dx-.01,max(u,v),zz+.02,16);
  for(const t of [u,v,(u+v)/2])box(x+dx-.07,t-.02,Z0+.9,x+dx-.01,t+.02,zt,16);box(x+dx-.08,min(s*(yb+.04),s*(yb+.12)),Z0,x+dx,max(s*(yb+.04),s*(yb+.12)),zt+.06,16)}
 // a doormat
 box(x-1.0,-1.0,Z0,x-.05,1.0,Z0+.012,10)}

// ---------- the entrance hall's furniture and its walls' things ----------
// west wall: the war memorial (oak, gilt names, in a stone surround) with its wreath; the founder hangs opposite it on the other side of the arch (props: wing.js)
{const y=-2.75,z=Z0+2.0,w=1.2,h=1.17,B=onWall('x',EHX0,1,y);B(0,.06,-w/2-.14,w/2+.14,z-h/2-.12,z+h/2+.1,57);B(0,.1,-w/2-.2,w/2+.2,z+h/2+.1,z+h/2+.2,57);B(0,.14,-w/2-.16,w/2+.16,z-h/2-.2,z-h/2-.12,57);
 panel('x',EHX0,1,.064,y-w/2,y+w/2,z-h/2,z+h/2,8,T(GA.memorial));B(.06,.2,-.4,.4,z-h/2-.34,z-h/2-.3,57);
 for(let i=0;i<24;i++){const a=i/24*2*PI,q=[EHX0+.17,y+.13*cos(a),z-h/2-.17+.13*sin(a)];ball(q,i%3?.026:.03,i%3?45:34,C(i%3?13:7),0,4,6)}
 // (the founder's picture light: GHHANG)
}
// north wall: two chairs for visitors under the board that says where everything is, the Headmaster's door, the School Office's hatch with its bell
{pic('y',-EHY,1,31.95,Z0+1.9,.6,.71,T(GA.direct),13,.045);          // (the board moved to the south wall for Nevada Falls: wing rooms, fix-school-2)
 
 shutDoor('y',EHY,-1,31.2,Z0,null,.92,2.25);panel('y',EHY,-1,.035,30.98,31.42,Z0+1.5,Z0+1.6,8,T(GA.head));
 const c=33.3,k=.45,z0=Z0+.98,z1=Z0+1.72,B=onWall('y',EHY,-1,c);for(const s of [-1,1])px(c+s*k,-s,EHY,EHY+.2,z0,z1,32);down(z1,c-k,EHY,c+k,EHY+.2,32);
 for(const s of [-1,1])box(c+s*k/2-k/2,EHY+.17,z0,c+s*k/2+k/2,EHY+.2,z1,64);box(c-.02,EHY+.15,z0,c+.02,EHY+.2,z1,13);for(const s of [-1,1])box(c-k,EHY+.15,s<0?z0:z1-.03,c+k,EHY+.2,s<0?z0+.03:z1,13);
 B(0,.32,-k-.08,k+.08,z0-.05,z0,13);B(0,.06,-k-.1,-k,z0-.05,z1+.1,13);B(0,.06,k,k+.1,z0-.05,z1+.1,13);B(0,.06,-k-.1,k+.1,z1,z1+.1,13);B(.0,.05,-k-.04,-k+.02,Z0,z0-.05,13);B(0,.05,k-.02,k+.04,Z0,z0-.05,13);
 panel('y',EHY,-1,.065,c-.42,c+.42,z1+.14,z1+.33,8,T(GA.office));
 lathe(c+.25,EHY-.16,[[z0,.04],[z0+.012,.04],[z0+.02,.035],[z0+.05,.032],[z0+.075,.02],[z0+.085,.005],[z0+.1,.005],[z0+.105,0]],5,null,12);
 at(c-.18,EHY-.15,.1,()=>{box(-.12,-.08,0,.12,.08,.006,35,C(14));box(-.11,-.07,.006,.11,.07,.009,35,C(5))},z0);BOXES.push([c-.75,EHY-.68,c+.75,EHY,Z0])}
// south wall: the trophy cabinet; the porter's desk by the doors with the visitors' book open on it, his pigeon-holes behind
{const x0=29.25,x1=31.45,y=-EHY,d=.44,z1=Z0+2.15;box(x0,y,Z0,x1,y+d,Z0+.8,13);box(x0-.02,y,Z0+.8,x1+.02,y+d+.02,Z0+.84,13);box(x0,y,z1-.12,x1,y+d,z1,13);box(x0-.03,y,z1,x1+.03,y+d+.03,z1+.05,13);
 py(y+.02,1,x0,x1,Z0+.84,z1-.12,58);for(const x of [x0,(x0+x1)/2,x1])box(x-.025,y+d-.04,Z0+.84,x+.025,y+d,z1-.12,13);for(const x of [x0,x1])box(x-.02,y,Z0+.84,x+.02,y+d,z1-.12,13);
 for(const z of [1.3,1.75])box(x0+.02,y+.02,Z0+z,x1-.02,y+d-.05,Z0+z+.02,58);for(let i=0;i<4;i++)py(y+d+.002,1,x0+.05+i*.535,x0+.53+i*.535,Z0+.1,Z0+.72,44,[0,0,.5,.333]);
 panel('y',y,1,d+.004,x0+.35,x1-.35,z1-.1,z1-.02,8,T(A.case_));BOXES.push([x0-.3,y,x1+.3,y+d+.32,Z0]);
 // silver: two-handled cups on black plinths, a salver standing up, a rowing trophy's oar blade (the three on the middle shelf are the art pack's: wing.js)
 const cup=(x,z,h,r)=>{const yy=y+.22;box(x-r*.8,yy-r*.8,z,x+r*.8,yy+r*.8,z+h*.18,29);lathe(x,yy,[[z+h*.18,r*.55],[z+h*.22,r*.5],[z+h*.3,r*.18],[z+h*.5,r*.12],[z+h*.55,r*.35],[z+h*.7,r*.8],[z+h*.9,r],[z+h,r*1.05],[z+h,r*.95],[z+h*.75,0]],59,null,14);for(const s of [-1,1])rod([x+s*r*.85,yy,z+h*.9],[x+s*r*1.3,yy,z+h*.68],.008,59,null,5)};
 cup(29.55,Z0+.84,.36,.09);cup(30.35,Z0+.84,.44,.11);cup(31.15,Z0+.84,.3,.08);cup(29.6,Z0+1.77,.26,.07);cup(31.1,Z0+1.77,.3,.075);
 {const B=onWall('y',y+.03,1,30.35);B(0,.02,-.18,.18,Z0+1.8,Z0+2.0,59);rod([30.05,y+.08,Z0+1.79],[30.65,y+.08,Z0+1.98],.012,13,null,5)}}
{const x0=32.35,x1=33.95,y0=-3.05,y1=-2.4,zt=Z0+.98;box(x0,y0,Z0,x1,y1-.04,zt-.04,13);box(x0-.03,y0-.03,zt-.04,x1+.03,y1+.03,zt,13);py(y1-.036,1,x0+.05,x1-.05,Z0+.1,zt-.1,44,[0,.667,2,1]);
 for(const s of [-1,1])px(s<0?x0-.004:x1+.004,s,y0+.05,y1-.09,Z0+.1,zt-.1,44,[0,.667,.5,1]);
 // the visitors' book, open, its pen on a chain, a blotter, a brass bell
 at(32.95,-2.7,PI+.08,()=>{box(-.23,-.16,0,.23,.16,.014,34,C(15));box(-.22,-.15,.014,-.004,.15,.03,35,C(14));box(.004,-.15,.014,.22,.15,.03,35,C(14));pz(.0305,-.22,-.15,.22,.15,8,T(GA.vbook))},zt);
 rod([33.25,-2.62,zt+.006],[33.45,-2.58,zt+.006],.005,29,null,4);at(32.48,-2.75,0,()=>box(-.12,-.18,0,.12,.18,.012,35,C(3)),zt);
 lathe(33.78,-2.55,[[zt,.04],[zt+.012,.04],[zt+.02,.035],[zt+.05,.032],[zt+.075,.02],[zt+.085,.005],[zt+.1,.005],[zt+.105,0]],5,null,12);
 BOXES.push([x0-.3,y0-.3,x1+.3,y1+.3,Z0]);
 const B=onWall('y',-EHY,1,33.15);B(0,.3,-.7,.7,Z0+1.05,Z0+1.08,13);B(0,.3,-.7,.7,Z0+2.05,Z0+2.08,13);B(0,.3,-.72,-.69,Z0+1.05,Z0+2.08,13);B(0,.3,.69,.72,Z0+1.05,Z0+2.08,13);
 for(let i=1;i<6;i++)B(0,.3,-.7+i*.233-.01,-.7+i*.233+.01,Z0+1.08,Z0+2.05,13);for(const z of [1.4,1.72])B(0,.3,-.7,.7,Z0+z-.01,Z0+z+.01,13);
 for(let i=0;i<9;i++)B(.05,.2+.05*(i%3),-.62+(i%6)*.233,-.5+(i%6)*.233,Z0+1.1+((i/6|0)+i%2)*.32,Z0+1.12+((i/6|0)+i%2)*.32+.06,35,C(i%3?14:5));
 panel('y',-EHY,1,.012,32.85,33.45,Z0+2.2,Z0+2.33,8,T(GA.porter))}
// an umbrella stand by the door, and three umbrellas in it
{const x=33.92,y=-1.55;lathe(x,y,[[Z0,.0],[Z0,.13],[Z0+.02,.14],[Z0+.55,.13],[Z0+.6,.145],[Z0+.6,.125],[Z0+.1,.11]],36,C(12),14);for(const [dx,dy,c] of [[.04,.03,11],[-.05,.02,1],[0,-.05,0]]){rod([x+dx,y+dy,Z0+.15],[x+dx*2.6,y+dy*2.6,Z0+.95],.04,34,C(c),7,.012);rod([x+dx*2.6,y+dy*2.6,Z0+.95],[x+dx*3,y+dy*3,Z0+1.05],.008,13,null,4)}BOXES.push([x-.45,y-.45,x+.45,y+.45,Z0])}

// ---------- where one may stand (wing.js adds these to AREAS), and which floor is under a point here (wing.js floors()) ----------
const GHAREAS=[[GHX0+.32,GHY0+.32,GBX0-.32,DAY0-.35,Z0,Z0],[GBX0-.32,GBY1+.32,GHX1-.4,DAY0-.35,Z0,Z0],[GHX0+.32,DAY0-.4,DAX0-.32,GHY1-.32,Z0,Z0],[DAX1+.32,DAY0-.4,GHX1-.4,GHY1-.32,Z0,Z0],
 [DAX0+.05,DAY0-.38,DAX1-.05,DAY0+.1,Z0,DAZ],[DAX0+.32,DAY0-.05,DAX1-.32,GHY1-.32,DAZ,DAZ],
 [EHX0+.32,-EHY+.32,EHX1-.42,EHY-.32,Z0,Z0],[TX1-.42,-EAW/2+.32,EHX0+.45,EAW/2-.32,Z0,Z0]];
// where the doors' leaves stand when open: nobody walks through them
BOXES.push([GDX0-.25,GHY0,GDX0+.3,GHY0+1.15,Z0],[GDX1-.3,GHY0,GDX1+.25,GHY0+1.15,Z0]);
const ghFloor=(x,y)=>{if(y>=TY-.02&&y<GHY0&&x>GDX0-.05&&x<GDX1+.05)return Z0;
 if(y>=GHY0&&y<=GHY1&&x>=GHX0&&x<=GHX1)return x>=DAX0&&x<=DAX1?(y>=DAY0?DAZ:y>=DAY0-.3?Z0+.18:Z0):Z0;
 if(x>TX1&&x<=EHX1+.5&&y>-EHY&&y<EHY)return Z0;return null};
// the furniture from ../../props (called by wing.js once the pack is there): portraits, chests, chairs, candelabra, lanterns, the trophies, a plant
function ghProps(props){const P=(n,...a)=>props.index[n]?props.put(n,...a):null,solidZ=(n,x,y,z,h,o={})=>{if(!props.index[n])return null;const k=props.boxes.length,it=props.put(n,x,y,z,h,{...o,solid:true});for(const b of props.boxes.slice(k))BOXES.push([...b,z]);return it},solid=(n,x,y,z,h,o)=>solidZ(n,x,y,z,h,o);
 // over the high table three headmasters (Marsh, Larkspur, Vane); on the west piers the First Visitor and a benefactor. The museum portraits carry their own plates (../../props/README.md)
 hangPics(props,GHHANG);          // the headmasters, the founder, Nevada Falls (GHHANG)
 for(const y of [9.465,14.735]){const c=solid('commode',GHX0+.31,y,Z0,PI/2);if(c){props.on(c,'candelabra_small',-.38,0,0);if(y<12)props.on(c,'books',.3,.04,.08,{s:.8});else props.on(c,'obj_G-04',.32,0,0,{s:.8})}}
 solid('obj_G-03',GHX1-.26,16.2,Z0,-PI/2);P('obj_G-11',28.3,17.12,DAZ+.766,0,{s:.75});
 // the high table's chairs, its candelabra
 for(let i=0;i<7;i++)solidZ('hall_chair',25.75+i*.8,18.2,DAZ,PI,{s:.95});for(const x of [26.95,29.55])P('candelabra',x,17.33,DAZ+.766,0,{s:.9});
 for(const x of GTX)for(const y of [9.8,13.4])P('lantern',x,y,6.1,0,{s:1.3});
 // the entrance hall: the founder (Lord Ansel Redmayne), its lantern, two hall chairs, the porter's chair and his lamp, cups in the cabinet, a tree in a pot by the door
 P('lantern',31.55,0,EHZC,0,{s:1.05});
 for(const x of [29.25,29.95])solid('hall_chair',x,EHY-.4,Z0,PI);solid('hall_chair',33.15,-3.55,Z0,0,{s:.95});P('oil_lamp',33.55,-2.75,Z0+.98,0,{s:.9});
 for(const [n,x] of [['obj_G-11',29.65],['obj_G-12',30.35],['obj_G-13',31.05]])P(n,x,-EHY+.22,Z0+1.32,0,{s:n==='obj_G-12'?.7:.95,shadow:.3,solid:false});
 solid('plant_tree',33.8,2.35,Z0,.8,{s:.9})}

// ---------- at run time (wing.js): the doors' opening as a place to stand, the camera in both rooms, and what is exported as GH ----------
// ghDoor(1) lets him walk (and the camera go) through the Great Hall's doors, ghDoor(0) shuts them; wing/director.js swings the leaves and calls it
let ghOpen=false;const GHDOORWAY=[GDX0+.33,TY-.5,GDX1-.33,GHY0+.6,Z0,Z0],ghDoor=on=>{on=!!on;if(on===ghOpen)return;ghOpen=on;const i=AREAS.indexOf(GHDOORWAY);if(on&&i<0)AREAS.push(GHDOORWAY);if(!on&&i>=0)AREAS.splice(i,1)};
// the camera in the Great Hall, its doorway, the arch and the entrance hall: true, false, or null where these rooms are not (wing.js inC0 asks after the library)
const inGHC=(x,y,z)=>{if(z>Z3-.35)return null;
 if(y>TY-.02&&y<GHY0+.06&&x>GDX0-.3&&x<GDX1+.3)return ghOpen&&x>GDX0+.1&&x<GDX1-.1&&z>Z0+.3&&z<Z0+GDH-.12;                        // the doorway
 if(y>=GHY0+.06&&x>GHX0-.3&&x<GHX1+.3&&y<GHY1+.3){
  if(x<GHX0+.3||x>GHX1-.35||y<GHY0+.25||y>GHY1-.25||z<Z0+.3||z>LZC-.42)return false;
  if(y<GBY1+.12&&x>GBX0-.12&&z<GGZ+1.2||y<GGY1+.12&&x>GGX0-.12&&z>GGZ-.75&&z<GGZ+1.2)return false;                                 // the block, the gallery
  if(y<GGY1+.2&&(abs(x-GGX0-.1)<.3||abs(x-28.35)<.3)&&z<GGZ)return false;                                                       // its posts
  if(x>26.4&&x<28.45&&y<GHY0+1.0&&z<Z0+1.5)return false;                                                                       // the piano
  if(GTX.some(t=>abs(x-t)<1.0)&&y>GTY0-.12&&y<GTY1+.12&&z<GTZ+.14)return false;                                                // the tables and benches
  if(x>DAX0-.05&&x<DAX1+.05&&y>DAY0-.34&&z<DAZ+.32)return false;if(x>25.2&&x<31.3&&y>16.8&&y<17.9&&z<DAZ+.95)return false;      // the dais, the high table
  if(abs(x-FX)<1.45&&y>GHY1-1.05&&z<DAZ+FH+.7||abs(x-FX)<1.4&&y>GHY1-.36&&z<DAZ+FH+2.7)return false;                           // the fire, its overmantel
  if(abs(x-HAX)<1.0&&y>GHY1-.8&&z<Z0+1.15||abs(x-31.68)<.4&&abs(y-16.85)<.38&&z<DAZ+1.3||x>GHX1-.6&&z<Z0+1.05)return false;    // the hatch's dresser, the lectern, radiators
  return !(props&&props.blocks(x,y,z,.12))}
 if(x>TX1-.3&&x<EHX0+.2&&abs(y)<TY)return abs(y)<EAW/2-.16&&z>Z0+.3&&z<EAS+.3;                                                // the arch
 if(x>=EHX0+.2&&x<EHX1+.3&&abs(y)<EHY+.2){
  if(x>EHX1-.3||abs(y)>EHY-.25||z<Z0+.3||z>EHZC-.3)return false;
  if(x>32.0&&y<-2.05&&z<Z0+1.3||x>28.95&&x<31.75&&y<-EHY+.78&&z<Z0+2.35||x>32.5&&x<34.1&&y>EHY-.75&&z<Z0+1.15||x>33.4&&y<-1.0&&y>-2.1&&z<Z0+1.2)return false;
  return !(props&&props.blocks(x,y,z,.12))}
 return null};
const GH={door:{x:GDX,y:GDY-.26,half:GDW/2,top:GDH},leafA:GHLEAFA,leafB:GHLEAFB,hingeA:[GDX0+.06,GDY],hingeB:[GDX1-.06,GDY],openA:PI/2*.97,openB:-PI/2*.97,ghDoor,get isOpen(){return ghOpen},Z0,
 inHall:(x,y,z)=>x>GHX0&&x<GHX1&&y>GHY0-.1&&y<GHY1&&z<Z3-.5,inEntrance:(x,y,z)=>x>TX1&&x<EHX1+.5&&abs(y)<EHY&&z<Z3-.5,
 where(p){return this.inHall(p.x,p.y,p.z)?'Main \u00b7 the Great Hall':this.inEntrance(p.x,p.y,p.z)?'Main \u00b7 the entrance hall':null}};

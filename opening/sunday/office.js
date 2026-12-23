// ---------- Pembroke's office (Sunday 10:00, ../sunday.js): one panelled room off the cloister, made of the pieces Room 207 is made of ----------
// opening/sunday/patch.py puts this in place of Room 207's furniture in a second copy of the room's code. Room coordinates from the south-west corner, as 207's:
// 5.4 m across (x), 6.4 m deep (y), the window in the south wall (it looks north over the Kitchen Court, where the service lane brings cars round behind the north range: docs/CAMPUS.md), two doors in the north wall onto the cloister:
// his door in the middle (x 2.7) and the side door (x 4.05). Seen mostly from under the desk: the shoes, the rug and its border, the fringe, the feet of things.
const SXD=4.05,SHW=.40,STOP=1.95,MHW=.46,MTOP=2.1,ORB=(x0,y0,x1,y1)=>[x0+OX,y0,x1+OX,y1];
// a wall in the room's own way (wallrun), with any number of openings: [from, to, sill, head]
function owall(ax,pos,dir,L,holes){const Q=(u0,u1,z0,z1)=>{const p=u=>ax==='x'?[pos,u]:[u,pos];quad([...p(u0),z0],[...p(u1),z0],[...p(u1),z1],[...p(u0),z1],60,[u0/L,z1/HT,u1/L,z0/HT])};
 let u=0;for(const [h0,h1,z0,z1] of holes){Q(u,h0,0,HT);if(z0>0)Q(h0,h1,0,z0);Q(h0,h1,z1,HT);u=h1}Q(u,L,0,HT);
 const B=onWall(ax,pos,dir);B(0,.075,0,L,HT-.11,HT,16);B(0,.045,0,L,HT-.15,HT-.11,16);B(0,.032,0,L,2.7,2.745,13);
 // the panelling: oak to the chair rail as in the corridor, then fielded panels between stiles up to the picture rail, round every opening
 const runs=[];u=0;for(const [h0,h1,z0] of holes){if(z0<=0){runs.push([u,h0-.1]);u=h1+.1}}runs.push([u,L]);
 for(const [a,b] of runs){if(b-a<.05)continue;B(0,.022,a,b,0,1.0,1);B(0,.04,a,b,0,.16,13);B(0,.045,a,b,1.0,1.055,13);B(0,.03,a,b,.975,1.0,13)}
 for(const [a0,b0] of runs){let a=a0,b=b0;for(const [h0,h1,z0,z1] of holes)if(z0>0&&h0<b&&h1>a){if(h0-a>.3)fielded(ax,pos,dir,a,h0-.12);a=h1+.12}if(b-a>.3)fielded(ax,pos,dir,a,b)}}
function fielded(ax,pos,dir,a,b){const B=onWall(ax,pos,dir),n=max(1,Math.round((b-a)/.78)),w=(b-a)/n,z0=1.1,z1=2.6;
 B(0,.03,a,b,z0-.05,z0,13);B(0,.03,a,b,z1,z1+.06,13);
 for(let i=0;i<=n;i++){const t=a+i*w;B(0,.034,t-.035,t+.035,z0-.05,z1+.06,13)}
 for(let i=0;i<n;i++){const t=a+i*w;panel(ax,pos,dir,.018,t+.035,t+w-.035,z0,z1,8,ART.wpanel)}}

// fix-school-2: a picture hung properly. A deep frame in steps (a dark back, a carved gilt cove, a raised gilt crest, a burnished sight edge: k 62 and 5), the canvas set
// back inside it with a little sheen (k 8); hung by two brass chains from the picture rail; over the big ones a brass picture light (wall plate, arm, hood, the warm strip
// under it, k 63); under them a brass plate. fw: the moulding's width. kind: 'gilt' or 'black' (the prints: a thin ebonised moulding and a cream mount)
function gframe(ax,pos,dir,c,z,w,h,uv,{fw=.09,kind='gilt',light=false,plate=null,tilt=0}={}){const B=onWall(ax,pos,dir),a0=c-w/2,a1=c+w/2,z0=z-h/2,z1=z+h/2,top=z1+fw;
 const rail=(d0,d1,o,i,k)=>{B(d0,d1,a0-o,a1+o,z1+i,z1+o,k);B(d0,d1,a0-o,a1+o,z0-o,z0-i,k);B(d0,d1,a0-o,a0-i,z0-i,z1+i,k);B(d0,d1,a1+i,a1+o,z0-i,z1+i,k)};
 if(kind==='gilt'){B(tilt,.03+tilt,a0-fw,a1+fw,z0-fw,top,29);rail(.03,.062,fw,fw*.66,62);rail(.03,.092,fw*.66,fw*.36,62);rail(.03,.076,fw*.36,fw*.14,5);rail(.03,.066,fw*.14,0,62);panel(ax,pos,dir,.05,a0,a1,z0,z1,8,uv)}
 else{const m=fw*.55;B(0,.02,a0-fw,a1+fw,z0-fw,top,29);rail(.02,.045,fw,fw-.022,29);rail(.02,.038,fw-.022,m,7);panel(ax,pos,dir,.03,a0+.01,a1-.01,z0+.01,z1-.01,8,uv)}
 for(const s of [-1,1]){const u=c+s*w*.32;B(.022,.03,u-.006,u+.006,top-.02,2.7,5)}
 if(light){const zl=top+.07,hw=Math.min(.42,w*.36);B(0,.02,c-.05,c+.05,zl-.04,zl+.08,5);B(.02,.26,c-.012,c+.012,zl+.02,zl+.045,5);
  B(.2,.3,c-hw,c+hw,zl-.02,zl+.04,5);B(.22,.28,c-hw+.02,c+hw-.02,zl-.026,zl-.02,63);for(const s of [-1,1])B(.2,.3,c+s*hw-(s>0?.02:0),c+s*hw+(s<0?.02:0),zl-.04,zl+.04,5)}
 if(plate){B(.03,.042,c-.16,c+.16,z0-fw-.11,z0-fw-.035,5);panel(ax,pos,dir,.043,c-.15,c+.15,z0-fw-.105,z0-fw-.04,8,plate)}}

// ---------- the shell: floor, ceiling, four walls ----------
pz(0,0,0,RW,RD,2);pz(HT,0,0,RW,RD,65);
// fix-school-2: oak beams under the ceiling, both ways, with a small moulding at their feet
for(const x of [1.35,4.05])box(x-.08,0,HT-.16,x+.08,RD,HT,13);for(const y of [1.6,4.8])box(0,y-.07,HT-.12,RW,y+.07,HT,13);for(const x of [1.35,4.05])for(const s of [-1,1])box(x+s*.08-(s>0?0:.025),0,HT-.18,x+s*.08+(s>0?.025:0),RD,HT-.155,13);
owall('y',0,1,RW,[[WX0,WX1,WZ0,WZ1]]);owall('y',RD,-1,RW,[[DX-MHW,DX+MHW,0,MTOP],[SXD-SHW,SXD+SHW,0,STOP]]);owall('x',0,1,RD,[]);owall('x',RW,-1,RD,[]);
// a moulded cornice and a ceiling rose with a brass light, unlit
box(DX-.12,3.0-.04,HT-.03,DX+.12,3.0+.2,HT,16);cyl(DX,3.1,2.5,HT-.03,.012,.012,5,null,6);for(let i=0;i<6;i++){const a=i/6*2*PI;cyl(DX+.24*cos(a),3.1+.24*sin(a),2.38,2.5,.03,.05,5,null,8)}cyl(DX,3.1,2.4,2.52,.05,.08,5,null,10);

// the sash window, as Room 207's, wider
py(WY,1,WX0,WX1,WZ0,WZ1,9,[0,0,1,1]);px(WX0,1,WY,0,WZ0,WZ1,16);px(WX1,-1,WY,0,WZ0,WZ1,16);pz(WZ1,WX0,WY,WX1,0,16);pz(WZ0,WX0,WY,WX1,0,16);
for(const x of [WX0,WX1-.05])box(x,WY,WZ0,x+.05,WY+.045,WZ1,16);box(WX0,WY,WZ0,WX1,WY+.045,WZ0+.07,16);box(WX0,WY,WZ1-.05,WX1,WY+.045,WZ1,16);
{const zm=(WZ0+WZ1)/2;box(WX0,WY,zm-.035,WX1,WY+.07,zm+.035,16);for(const x of [WX0+.4,WX1-.46])box(x,WY+.07,zm-.05,x+.06,WY+.085,zm-.035,5)}
box(WX0-.1,-.02,WZ0-.045,WX1+.1,.11,WZ0,16);box(WX0-.08,0,WZ0-.13,WX1+.08,.025,WZ0-.045,13);
box(WX0-.095,0,WZ0,WX0,.03,WZ1+.095,13);box(WX1,0,WZ0,WX1+.095,.03,WZ1+.095,13);box(WX0-.095,0,WZ1,WX1+.095,.03,WZ1+.095,13);box(WX0-.12,0,WZ1+.095,WX1+.12,.045,WZ1+.125,13);
solid(-3,-.4,-1,WX0,-.02,6);solid(WX1,-.4,-1,9,-.02,6);solid(WX0,-.4,-1,WX1,-.02,WZ0);solid(WX0,-.4,WZ1,WX1,-.02,6);
for(const x of [WX0+.47,WX0+.93])solid(x-.022,WY-.03,WZ0,x+.022,WY+.04,WZ1);for(let k=1;k<4;k++){const z=WZ0+k*(WZ1-WZ0)/4,t=k===2?.04:.022;solid(WX0,WY-.03,z-t,WX1,WY+.05,z+t)}
// what lights it: the sky through the window (the room's own two window lights, ../day.js), and the cloister's daylight through his open door
{const d=norm([-.3,.78,-.55]),c=[DX,WY,(WZ0+WZ1)/2],r=15;lamp([c[0]-d[0]*r,c[1]-d[1]*r,c[2]-d[2]*r],3.3*(1+r*r*.5),MOONC,null,0,1)}
lamp([1.5,2.2,.5],.2,COOL,null,0);
lamp([DX,RD-.3,1.7],.7,[1,.96,.88],null);lamp([SXD,RD-.3,1.3],.35,[1,.96,.88],null);
// heavy curtains in the school's red, drawn back on a brass pole; a radiator under the sill
function drape(x0,x1,sd){surf(26,8,(u,v)=>{const z=mix(.03,2.66,v),k=.5+.5*(1-v),g=1-.35*sst(.25,.55,v)*sst(.75,.55,v);return [mix(x0,x1,u*g+(x0<DX?0:1-g)),.1+.045*sin(u*PI*9+sd+v*.7)*k+.012*sin(u*31+v*5+sd),z]},28,[0,0,1,1])}
drape(WX0-.62,WX0-.04,0);drape(WX1+.04,WX1+.62,1.7);solid(WX0-.6,.06,.05,WX0-.06,.15,2.66);solid(WX1+.06,.06,.05,WX1+.6,.15,2.66);
box(WX0-.72,.09,2.70,WX1+.72,.12,2.73,5);for(const x of [WX0-.72,WX1+.72])blob([x,.105,2.715],[.04,.04,.04],5,null,1,0,-9,8,6);
for(let i=0;i<18;i++){const x=WX0+.02+i*.075;box(x,.045,.15,x+.05,.185,.67,10);box(x+.012,.03,.19,x+.038,.2,.63,10)}box(WX0+.02,.07,.11,WX0+1.37,.16,.15,10);box(WX0+.02,.07,.67,WX0+1.37,.16,.7,10);
solid(WX0+.02,.05,.1,WX0+1.36,.18,.68);

// ---------- the two doors in the north wall: oak, with linings and architraves; each leaf a thing of its own that swings into the room ----------
// LEAF is his door's (the doorway's leaf on this side, ../sunday.js), ENV.SIDE the side door's
function doorway_(c,hw,top,into){const y=RD,a=c-hw-.1,b=c+hw+.1;
 box(a,y-.04,0,a+.1,y,top+.1,13);box(b-.1,y-.04,0,b,y,top+.1,13);box(a,y-.04,top,b,y,top+.1,13);box(a-.02,y-.055,top+.1,b+.02,y,top+.14,13);
 pz(.001,c-hw,y,c+hw,y+.16,2);pz(top,c-hw,y,c+hw,y+.16,13);for(const t of [-1,1])px(c+t*hw,-t,y,y+.16,0,top,13);
 const keep=G.length,yy=RD+.06,w=hw-.005;
 py(yy-.045,-1,c-w,c+w,.012,top-.008,13);py(yy,1,c-w,c+w,.012,top-.008,13);for(const t of [-1,1])px(c+t*w,t,yy-.045,yy,.012,top-.008,13);pz(top-.008,c-w,yy-.045,c+w,yy,13);
 // four raised panels on the room side, a brass knob on the side away from the hinge (the hinge is at c+hw: see ../sunday.js)
 for(const [z0,z1] of [[.12,.92],[1.02,top-.12]])for(const s of [-1,1]){const p=c+s*w/2;box(p-w/2+.06,yy-.058,z0,p+w/2-.06,yy-.045,z1,13);box(p-w/2+.1,yy-.064,z0+.04,p+w/2-.1,yy-.058,z1-.04,13)}
 blob([c-w+.09,yy-.085,1.0],[.028,.028,.028],5,null,1,0,-9,8,6);cyl(c-w+.09,yy-.065,.97,1.03,.035,.035,5,null,8);
 into.push(...G.splice(keep))}
doorway_(DX,MHW,MTOP,LEAF);ENV.SIDE=[];doorway_(SXD,SHW,STOP,ENV.SIDE);

// ---------- the rug: a big old Turkey carpet with a border he means to be kept off, and a fringe at both ends ----------
pz(.005,1.65,.5,3.75,3.45,61,ART.o_kashan);
const RUG=[.95,2.85,4.45,5.45];pz(.007,RUG[0],RUG[1],RUG[2],RUG[3],61,ART.o_rug);
for(const y of [RUG[1],RUG[3]])for(let i=0;i<70;i++){const x=RUG[0]+.02+i*(RUG[2]-RUG[0]-.04)/69,s=y<4?-1:1,l=.065+.02*sin(i*2.3);box(x-.007,y+(s<0?-l:0),.003,x+.007,y+(s<0?0:l),.01,8,C('cream'))}

// ---------- his desk: a partners' pedestal desk, its back to the window, the drawers on his side; under the modesty panel a gap a hand high ----------
// The kneehole (x 2.25 to 3.15) is where Eli is. From in there, the room is a strip of floor under the panel's edge: shoes, the rug's border, its fringe
const DK={x0:1.72,x1:3.68,y0:1.66,y1:2.54,z:.76,k0:2.25,k1:3.15,gap:.27};
{const {x0,x1,y0,y1,z,k0,k1,gap}=DK;
 box(x0-.03,y0-.03,z-.035,x1+.03,y1+.03,z,13);pz(z+.001,x0+.12,y0+.1,x1-.12,y1-.1,8,C('forest'));        // the top, and a green leather skiver let into it
 for(const [a,b] of [[x0,k0],[k1,x1]]){box(a,y0,.07,b,y1,z-.035,13);box(a+.02,y0+.02,0,b-.02,y1-.02,.07,29);
  // three drawers each on his side, with brass pulls
  for(let i=0;i<3;i++){const z0=.1+i*.2;box(a+.03,y0-.012,z0,b-.03,y0,z0+.17,13);box((a+b)/2-.05,y0-.03,z0+.075,(a+b)/2+.05,y0-.012,z0+.095,5)}
  // on the visitors' side, fielded panels
  box(a+.04,y1,.12,b-.04,y1+.012,z-.08,13)}
 box(k0,y0,z-.13,k1,y1,z-.035,13);box(k0+.05,y0-.012,z-.12,k1-.05,y0,z-.05,13);box(k0+.3,y0-.03,z-.09,k0+.4,y0-.012,z-.075,5);
 // the modesty panel across the kneehole, on the boys' side, stopping a hand above the floor
 box(k0,y1-.03,gap,k1,y1-.005,z-.13,13);box(k0,y1-.035,gap,k1,y1,gap+.03,13);
 solid(x0+.02,y0+.02,0,k0,y1-.02,z);solid(k1,y0+.02,0,x1-.02,y1-.02,z);solid(k0,y0+.02,z-.13,k1,y1-.02,z);solid(k0,y1-.03,gap,k1,y1-.005,z);
 OFFB.push(ORB(x0-.26,y0-.26,x1+.26,y1+.26))}
// on the desk: the blotter, an inkstand, the telephone, a banker's lamp, papers in a tray, and the silver tray the keys go on (../sunday.js: TRAY)
{const z=DK.z;
 at([2.62,2.02,z],.04,()=>{box(-.32,-.22,0,.32,.22,.006,8,C('forest'));for(const s of [-1,1])box(s*.32-(s>0?.04:0),-.22,.006,s*.32+(s<0?.04:0),.22,.016,13)});
 at([2.12,2.36,z],0,()=>{box(-.14,-.07,0,.14,.07,.02,13);for(const s of [-1,1]){cyl(s*.07,0,.02,.07,.03,.026,8,C('glass'),10);cyl(s*.07,0,.07,.085,.018,.012,5,null,8)}cyl(0,.01,.02,.12,.004,.004,5,null,5)});
 at([3.38,1.86,z],-.3,()=>{box(-.1,-.12,0,.1,.12,.05,29);box(-.11,-.04,.05,.11,.04,.09,29);for(const s of [-1,1])blob([s*.1,0,.1],[.035,.05,.03],29,null,1,0,-9,8,6);cyl(0,.05,.05,.056,.04,.04,8,C('white'),12)});
 at([1.98,1.86,z],.2,()=>{cyl(0,0,0,.025,.07,.065,5,null,12);cyl(0,0,.025,.33,.008,.008,5,null,6);at([0,.02,.36],0,()=>{surf(12,3,(u,v)=>{const a=u*PI,r=.12*sin(mix(.3,1.2,v));return [.13*cos(a)*mix(1,.8,v),.08*sin(a)*mix(.5,1,v)-.03,.05*v-.04+r*.1]},8,C('forest'));cyl(0,0,-.04,-.035,.12,.12,5,null,14)})});
 lamp([1.98,1.82,z+.32],.32,WARM,{p:[1.98,1.82,z+.3],r:.12});
 at([2.98,2.32,z],.1,()=>{box(-.17,-.12,0,.17,.12,.04,13);box(-.15,-.1,.04,.15,.1,.07,8,C('paper'))});
 // the tray: hallmarked, with a gallery round it
 at([3.2,2.12,z],-.06,()=>{box(-.2,-.14,0,.2,.14,.008,8,C('silver'));for(const [a,b,c,d] of [[-.2,-.14,.2,-.13],[-.2,.13,.2,.14],[-.2,-.14,-.19,.14],[.19,-.14,.2,.14]])box(a,b,.008,c,d,.026,8,C('silver'));for(const s of [-1,1])box(s*.2-.012,-.04,.012,s*.2+.012,.04,.03,8,C('silver'))})}
// his chair, pulled back from the desk
at([2.66,1.05,0],.25,()=>{for(const [x,y] of [[-.24,-.22],[.2,-.22],[-.24,.2],[.2,.2]])box(x,y,0,x+.045,y+.045,.44,13);box(-.27,-.25,.44,.27,.27,.52,8,C('mahog'));box(-.27,-.27,.52,.27,-.2,1.05,8,C('mahog'));
 for(const s of [-1,1])box(s*.27-.03,-.25,.52,s*.27+.03,.2,.68,13);box(-.3,-.29,1.0,.3,-.18,1.08,13)});
solid(2.38,.8,0,2.95,1.32,.52);OFFB.push(ORB(2.2,.62,3.12,1.46));
// ---------- the glazed bookcase against the west wall: Pembroke looks at himself in its glass (sun-turn-darius) ----------
{const x0=0,x1=.42,y0=1.1,y1=3.5,H=2.3;box(x0,y0,0,x1,y0+.04,H,13);box(x0,y1-.04,0,x1,y1,H,13);box(x0,y0,0,x1,y1,.1,13);box(x0,y0-.03,H,x1+.04,y1+.03,H+.07,13);box(x0,y0,.92,x1+.02,y1,.98,13);
 // the lower cupboards, the shelves of books behind glass above
 for(const s of [0,1]){const a=y0+.04+s*(y1-y0-.08)/2,b=a+(y1-y0-.08)/2;box(x1-.02,a+.02,.12,x1,b-.02,.9,13);box(x1,a+.08,.2,x1+.012,b-.08,.82,13);blob([x1+.02,s?a+.06:b-.06,.62],[.014,.014,.014],5,null,1,0,-9,6,5)}
 for(const z of [1.3,1.66,2.0])box(x0+.02,y0+.04,z-.025,x1-.03,y1-.04,z,13);
 for(const z of [.98,1.3,1.66,2.0])books('x',x0+.33,1,y0+.06,y1-.06,z,z<1?.3:.31,.26);
 const g=[y0+.04,(y0+y1)/2,y1-.04];for(let i=0;i<2;i++){const a=g[i],b=g[i+1];box(x1-.01,a,1.0,x1+.02,a+.04,H-.02,13);box(x1-.01,b-.04,1.0,x1+.02,b,H-.02,13);for(const z of [1.0,1.62,H-.05])box(x1-.01,a,z,x1+.02,b,z+.03,13);
  for(let k=1;k<3;k++){const y=a+(b-a)*k/3;box(x1+.005,y-.008,1.0,x1+.018,y+.008,H-.02,13)}/* fix-school-2: no dark pane (the engine's glass, k 17, is opaque black): the books show through the glazing bars, as through clear glass */}
 solid(x0,y0,0,x1,y1,H);OFFB.push(ORB(-1,y0-.22,x1+.26,y1+.22))}
// ---------- the east wall: a chimneypiece with a fire laid and not lit, the barometer, a picture over the fire; a wing chair ----------
{const x=RW,y=2.95;box(x-.32,y-.95,0,x,y+.95,.06,64);box(x-.12,y-.85,.06,x,y-.6,1.15,64);box(x-.12,y+.6,.06,x,y+.85,1.15,64);box(x-.18,y-.95,1.15,x,y+.95,1.24,64);box(x-.14,y-.6,.92,x,y+.6,1.15,64);
 px(x-.02,-1,y-.6,y+.6,.06,.92,29);box(x-.075,y-.6,.06,x-.024,y+.6,.92,29);for(const s of [-1,1])box(x-.14,y+s*.6-(s>0?.02:0),.06,x-.024,y+s*.6+(s<0?.02:0),.92,10);box(x-.3,y-.38,.06,x-.12,y+.38,.1,10);for(let i=0;i<6;i++)box(x-.3,y-.36+i*.144,.1,x-.12,y-.34+i*.144,.2,10);box(x-.28,y-.3,.105,x-.13,y+.3,.125,66);box(x-.29,y-.32,.13,x-.2,y+.3,.21,13);box(x-.21,y-.26,.15,x-.13,y+.22,.23,13);box(x-.27,y-.08,.21,x-.15,y+.02,.28,13);box(x-.3,y-.33,.13,x-.29,y+.31,.2,66);lamp([x-.35,y,.35],.18,[1,.55,.25],{p:[x-.2,y,.22],r:.25});box(x-.4,y-.5,.06,x-.3,y+.5,.1,29);for(let i=0;i<4;i++)cyl(x-.22,y-.25+i*.17,.1,.16,.03,.03,13,null,6);
 // on the mantel: a clock and two candlesticks
 at([x-.1,y,1.24],-PI/2,()=>{box(-.12,-.05,0,.12,.05,.24,13);cyl(0,-.051,.09,.091,.07,.07,8,C('cream'),14)});for(const s of [-1,1])cyl(x-.09,y+s*.6,1.24,1.5,.018,.012,5,null,8);
 // over it: the founder, in oils
 // fix-school-2: over the fire, Bierstadt's Merced River (a real one: the school's, given by an Old Boy); his predecessor moves to the west wall
 gframe('x',x,-1,y,2.02,1.26,.9,ART.o_bier,{fw:.1,light:true,plate:ART.o_plq1});
 solid(x-.18,y-.95,0,x,y+.95,1.24);OFFB.push(ORB(x-.5,y-1.1,x+1,y+1.1))}
// fix-school-2: the headmaster who appointed him, on the west wall between the bookcase and the hat stand; three prints either side of the window
gframe('x',0,1,4.75,1.78,.6,.74,ART.o_oil,{fw:.085,light:true,plate:ART.o_plq2});
gframe('y',0,1,.95,2.06,.46,.35,ART.o_pr1,{fw:.06,kind:'black'});gframe('y',0,1,.95,1.5,.46,.33,ART.o_pr2,{fw:.06,kind:'black'});gframe('y',0,1,4.55,1.95,.5,.36,ART.o_pr3,{fw:.06,kind:'black'});
// the barometer his father had, on the east wall between the chimney and the door
{const x=RW,y=4.75;at([x-.02,y,1.38],PI/2,()=>{box(-.13,-.04,-.5,.13,0,.5,13);cyl(0,-.04,.12,.12,.14,.14,13,null,16);surf(16,1,(u,v)=>{const a=u*2*PI;return [.125*cos(a),-.046,.12+.125*sin(a)]},8,ART.o_baro);box(-.03,-.045,-.38,.03,-.04,-.1,8,C('silver'))},0)}
// a wing chair in the south-east corner, and a lamp table
at([4.55,.85,0],-.75,()=>{for(const [x,y] of [[-.3,-.3],[.26,-.3],[-.3,.26],[.26,.26]])box(x,y,0,x+.04,y+.04,.14,13);box(-.34,-.34,.14,.34,.34,.44,20);box(-.34,-.36,.44,.34,-.18,1.12,20);for(const s of [-1,1])box(s*.34-(s>0?.12:0),-.34,.44,s*.34+(s<0?.12:0),.34,.66,20);
 for(const s of [-1,1])box(s*.34-(s>0?.14:0),-.36,.8,s*.34+(s<0?.14:0),-.12,1.1,20)});solid(4.2,.5,0,4.9,1.2,.9);OFFB.push(ORB(3.95,.25,RW,1.45));
at([4.95,1.65,0],0,()=>{cyl(0,0,0,.6,.03,.03,13,null,6);cyl(0,0,.6,.63,.2,.2,13,null,14);cyl(0,0,.63,.66,.06,.05,8,C('glass'),8)});
// ---------- by the doors: a hat stand, a long-case clock, the photograph (sun-window: a young man in goggles beside a Jaguar, 1961) ----------
at([.55,RD-.4,0],0,()=>{cyl(0,0,0,.04,.22,.2,13,null,8);cyl(0,0,.04,1.75,.025,.02,13,null,6);for(let i=0;i<4;i++){const a=i*PI/2+.4;cyl(.1*cos(a),.1*sin(a),1.6,1.72,.012,.012,13,null,5)}
 blob([.07,.02,1.18],[.19,.12,.46],8,C('khaki'),.75,.08,-9,14,9);blob([.07,.0,1.58],[.21,.11,.07],8,C('khaki'),1,.04,-9,12,6);blob([.07,-.06,1.6],[.07,.05,.05],8,C('dtan'),1,0,-9,8,5);for(const s of [-1,1])blob([.07+s*.17,.03,1.25],[.05,.06,.3],8,C('khaki'),1,.05,-9,8,6);
 cyl(-.05,.04,1.74,1.75,.16,.16,8,C('dtan'),14);cyl(-.05,.04,1.75,1.86,.1,.085,8,C('dtan'),12);cyl(-.05,.04,1.765,1.79,.102,.102,8,C('black'),12)});solid(.35,RD-.6,0,.75,RD-.2,1.75);OFFB.push(ORB(.1,RD-.8,1.0,RD));
framed('y',RD,-1,1.55,1.52,.38,.29,ART.o_photo);
{const x=1.55;box(x-.25,RD-.02,1.25,x+.25,RD,1.27,13)}
// a long-case clock between the two doors' outer edges is too much: a plain chair against the wall instead, for whoever waits
at([5.05,RD-.4,0],PI,()=>{for(const [x,y] of [[-.2,-.2],[.165,-.2],[-.2,.17],[.165,.17]])box(x,y,0,x+.035,y+.035,y<0?.93:.44,13);box(-.22,-.22,.44,.22,.22,.48,13);box(-.2,-.22,.6,.2,-.19,.9,13)});
solid(4.8,RD-.65,0,5.3,RD-.15,.9);OFFB.push(ORB(4.62,RD-.9,RW,RD));
// ---------- fix-school-2: the things a Dean of Students' room collects ----------
// a library globe on a tripod stand by the bookcase, wearing Homann's world map (art D-11), in a brass meridian and a wooden horizon ring
{const gx=.72,gy=3.95,gz=1.0,R=.2;for(let i=0;i<3;i++){const a=i*2*PI/3+.3;at([gx+.2*cos(a),gy+.2*sin(a),0],a+PI,()=>box(-.02,-.02,0,.02,.02,.72,13),-.28)}
 cyl(gx,gy,.62,.66,.16,.16,13,null,12);cyl(gx,gy,.66,gz-R,.025,.02,13,null,8);blob([gx,gy,gz],[R,R,R],8,ART.o_globe,1,0,-9,24,14);
 surf(40,1,(u,v)=>{const a=u*2*PI;return [gx+(R+.02)*cos(a),gy+(v-.5)*.016,gz+(R+.02)*sin(a)]},5,null);
 surf(40,1,(u,v)=>{const a=u*2*PI,r=R+.045+v*.05;return [gx+r*cos(a),gy+r*sin(a),gz-.005]},13,null);
 solid(gx-.28,gy-.28,0,gx+.28,gy+.28,1.25);OFFB.push(ORB(gx-.4,gy-.4,gx+.4,gy+.4))}
// on the lamp table by the wing chair: a silver tray, a cut-glass decanter of sherry he does not offer, two glasses
{const tx=4.95,ty=1.65,z=.63;cyl(tx,ty,z+.002,z+.012,.17,.17,5,null,16);
 cyl(tx-.05,ty+.02,z+.012,z+.17,.07,.075,8,C('glass'),12);cyl(tx-.05,ty+.02,z+.03,z+.12,.062,.067,8,C('tan'),12);cyl(tx-.05,ty+.02,z+.17,z+.24,.03,.02,8,C('glass'),10);blob([tx-.05,ty+.02,z+.265],[.03,.03,.035],8,C('glass'),1,0,-9,10,6);
 for(const [dx,dy] of [[.08,-.06],[.09,.07]])cyl(tx+dx,ty+dy,z+.012,z+.09,.03,.034,8,C('glass'),10)}
// the hearth: a brass fender, the fire irons on their stand, a coal scuttle
{const x=RW,y=2.95;box(x-.62,y-.8,0,x-.6,y+.8,.09,5);for(const s of [-1,1])box(x-.62,y+s*.8-(s>0?.02:0),0,x-.3,y+s*.8+(s<0?.02:0),.09,5);box(x-.63,y-.8,.085,x-.59,y+.8,.105,5);
 cyl(x-.4,y+1.12,0,.03,.09,.09,5,null,10);cyl(x-.4,y+1.12,.03,.66,.012,.012,5,null,6);for(const [dx,dy] of [[-.03,-.02],[.02,.03],[.03,-.03]])cyl(x-.4+dx,y+1.12+dy,.06,.72,.008,.008,29,null,5);
 cyl(x-.42,y-1.15,0,.34,.15,.12,29,null,12);blob([x-.42,y-1.15,.33],[.11,.11,.05],29,null,1,.3,-9,10,6)}
// a standard lamp behind the wing chair: a pool of warm light over the chair, the decanter and the prints
{const lx=5.1,ly=.35;cyl(lx,ly,0,.04,.14,.13,5,null,12);cyl(lx,ly,.04,1.5,.016,.016,5,null,8);cyl(lx,ly,1.42,1.68,.21,.13,8,C('cream'),16);cyl(lx,ly,1.415,1.43,.212,.212,5,null,16);
 lamp([lx,ly,1.5],.55,WARM,{p:[lx,ly,1.52],r:.22});solid(lx-.15,ly-.15,0,lx+.15,ly+.15,1.7)}
// papers squared on the desk's far corner, a paperknife, a stack of manila files for Monday
{const z=DK.z;for(let i=0;i<5;i++)at([3.35,2.32,z+.002+i*.012],.05*sin(i*2.1),()=>box(-.16,-.11,0,.16,.11,.01,8,C(i%2?'tan':'khaki')));at([1.98,2.38,z+.002],.3,()=>box(-.11,-.008,0,.11,.008,.004,5))}
lamps.sort((a,b)=>b.cast-a.cast);

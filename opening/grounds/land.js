// ---------- the landscape round the school (school-grounds, 23 Dec): everything outside the buildings that grows, lies or stands on the ground ----------
// Pasted into the yard's scene by patch.py, after fix-school-2's outbuildings; schoolLand() runs after their grounds(). Campus frame (x east, y north, metres).
// The user: the school is "stuck up in the redwoods". So no broadleaf trees: the avenue is lined with old redwoods, the forest floor has sword ferns, sorrel,
// fallen logs; the quad has beds of roses and lavender against the walls, climbing roses, box balls in stone urns; the service yard is a working yard.
// Nothing here calls the yard's rnd() (it would move the forest): gq() is our own; where the yard's redwood() is reused, its seed is saved and put back.
// No real lamps are added (the yard has 40). Sun shafts, mist, kitchen steam, birds and the painted signs are drawn by air.js in a pass of their own.
let GQ=90731;const gq=()=>(GQ=(GQ*16807)%2147483647)/2147483647;
// walls of the player's way only: no occluder (the yard caps them at 160, the shader's array; docs/polish/CROSS-EDITS.md)
const gsBlock=(x0,y0,x1,y1,p=.28)=>block(x0,y0,x1,y1,p,0);
const gsSeed=(s,f)=>{const k=seed;seed=s;try{f()}finally{seed=k}};
// where the forest floor is bare duff (the forest's own rule, plus the Athletic Building's and the outbuildings' ground): ferns and logs only go here
const gsKeep=(x,y)=>!(x>-38&&x<38&&y>-31&&y<47.5||x>-17.5&&x<17.5&&y>-59&&y<-26||abs(x)<6.4&&y<-56||x>1&&x<68&&y>-69&&y<-56.5||x>46.5&&x<59.5&&y>-69&&y<-14||
  x>36&&x<76&&y>-47&&y<24||x>58&&abs(y+5.8)<10||x>-66&&x<68&&y>43&&y<54.2||x>-66&&x<-36&&y>29&&y<53.5||x>-33&&x<1&&y>-67&&y<-57||x>-32.5&&x<-21.5&&y>-67&&y<-37||x>-33&&x<-15&&y>-47.5&&y<-37.5)
  &&!(typeof athClear==='function'&&athClear(x,y))&&!(typeof grClear==='function'&&grClear(x,y));
const gsOut=(x,y)=>hypot(max(-38-x,x-38,0),max(-60-y,y-47,0));
// ---------- plants as cut-out cards (k 113 sword fern frond, k 115 a clump of flowers or herbs, k 114 climbing rose on a wall). Their uv sit inside the leaf
// sheet's cells (LEAF.branch, LEAF.grass, LEAF.ivy) so the sun's shadow pass, which reads that sheet, gives them a matching soft shadow ----------
// one frond: from the crown at A, arching out along heading a, length L, in two bent pieces
function gsFrond(x,y,a,L,up,w,tone){const d=[cos(a),sin(a)],s=[-d[1],d[0]],B=LEAF.branch,u0=B[0],u1=B[2],v=t=>B[1]+(B[3]-B[1])*t;
 const P=(t)=>{const r=L*t,z=up*L*sin(t*2.2)*.62+.03;return [x+d[0]*r,y+d[1]*r,max(z,.02)]},W=t=>w*(t<.15?.35+t*4.3:1.-(t-.15)*.9);
 PAR=[tone,0,0];for(const [t0,t1] of [[0,.45],[.45,1]]){const A=P(t0),C=P(t1),wa=W(t0),wc=W(t1),n=norm([d[0]*.25,d[1]*.25,1]);
  quad([A[0]-s[0]*wa,A[1]-s[1]*wa,A[2]],[A[0]+s[0]*wa,A[1]+s[1]*wa,A[2]],[C[0]+s[0]*wc,C[1]+s[1]*wc,C[2]],[C[0]-s[0]*wc,C[1]-s[1]*wc,C[2]],113,[u0,v(t1),u1,v(t0)],n)}PAR=[0,0,0]}
// a sword fern: a fountain of fronds from one crown, the young ones more upright
function gsFern(x,y,S=1){const n=7+(gq()*5|0),a0=gq()*6.3,tone=gq();late(()=>{AO=.8;for(let i=0;i<n;i++){const a=a0+i/n*6.283+gq()*.5,L=(.75+gq()*.55)*S,up=.55+gq()*.5;gsFrond(x,y,a,L,up,.17*S*(.8+gq()*.4),tone)}AO=1})}
// a clump of a garden plant: three crossed cards; pal picks it (0 lavender, .2 rose, .4 white, .6 poppy and marigold, .8 foxglove, .9 herbs, 1 huckleberry/shrub)
function gsClump(x,y,r,h,pal){const G=LEAF.grass,a0=gq()*PI,sd=gq();late(()=>{AO=.85;PAR=[pal,sd,0];for(let i=0;i<3;i++){const a=a0+i*PI/3,c=cos(a)*r,s=sin(a)*r;quad([x-c,y-s,0],[x+c,y+s,0],[x+c,y+s,h],[x-c,y-s,h],115,[G[0],G[1],G[2],G[3]],[0,0,1])}PAR=[0,0,0];AO=1})}
// a bed against a wall: dark earth with a stone kerb, clumps along it
function gsBed(x0,y0,x1,y1,pals,den=1){box(x0,y0,0,x1,y1,.06,111);const kx=[x0,x1],ky=[y0,y1];
 for(const y of ky)box(x0-.04,y-.05,0,x1+.04,y+.05,.14,32);for(const x of kx)box(x-.05,y0,0,x+.05,y1,.14,32);
 const n=max(3,round((abs(x1-x0)*abs(y1-y0))*6.5*den));for(let i=0;i<n;i++){const x=x0+.18+gq()*(x1-x0-.36),y=y0+.18+gq()*(y1-y0-.36),p=pals[(gq()*pals.length)|0];gsClump(x,y,.3+gq()*.18,p<.15?.6+gq()*.25:p>.75&&p<.85?1.0+gq()*.45:p>.15&&p<.3?.7+gq()*.35:.5+gq()*.3,p)}
 gsBlock(x0,y0,x1,y1,.12,.4)}
// climbing roses on a wall: like the yard's ivy, in layers, with blooms (k 114)
const gsRoses=(ax,pos,dir,a0,a1,z0,z1)=>late(()=>{AO=.9;const L=LEAF.ivy,M=[L[2],L[1],L[0],L[3]],w=a1-a0;PAR=[gq(),0,0];
 panel(ax,pos,dir,.08,a0,a1,z0,z1,114,L);panel(ax,pos,dir,.15,a0+.25,a1-.2,z0,z1*.85,114,M);panel(ax,pos,dir,.22,a0+.5,a1-.45,z0,z1*.6,114,L);PAR=[0,0,0];AO=1});
// ---------- the forest floor ----------
// a fallen redwood: a round log lying along a..b on the duff, moss on its back (k 112), its root plate at a
function gsLog(ax,ay,bx,by,r){const n=11,L=hypot(bx-ax,by-ay),d=[(bx-ax)/L,(by-ay)/L],s=[-d[1],d[0]],sink=r*.28;
 for(let i=0;i<n;i++){const t0=i/n*2*PI,t1=(i+1)/n*2*PI,p=(t,e)=>{const rr=r*(1-.18*e);return [ax+d[0]*L*e+s[0]*cos(t)*rr,ay+d[1]*L*e+s[1]*cos(t)*rr,r-sink+sin(t)*rr]};
  for(let j=0;j<4;j++){const e0=j/4,e1=(j+1)/4;quad(p(t0,e0),p(t1,e0),p(t1,e1),p(t0,e1),112)}}
 // the broken end and the root plate: a ragged disc of roots and earth standing on edge
 {const q=t=>[bx+s[0]*cos(t)*r*.82,by+s[1]*cos(t)*r*.82,r-sink+sin(t)*r*.82];for(let i=0;i<n;i++)tri([bx,by,r-sink],q(i/n*2*PI),q((i+1)/n*2*PI),13)}
 for(let i=0;i<9;i++){const t=i/9*2*PI,R=r*(1.6+gq()*.9);rod([ax,ay,r-sink+sin(t)*r*.6],[ax+s[0]*cos(t)*R-d[0]*.4,ay+s[1]*cos(t)*R-d[1]*.4,max(.05,r-sink+sin(t)*R)],.12+gq()*.1,41)}
 {const q=(t,R,z)=>[ax-d[0]*.15+s[0]*cos(t)*R,ay-d[1]*.15+s[1]*cos(t)*R,max(0,r-sink+sin(t)*R)];for(let i=0;i<10;i++){const t0=i/10*2*PI,t1=(i+1)/10*2*PI;const R0=r*(1.7+.5*sin(i*2.3)),R1=r*(1.7+.5*sin((i+1)*2.3));tri([ax-d[0]*.15,ay-d[1]*.15,r-sink],q(t0,R0),q(t1,R1),51);tri([ax-d[0]*.25,ay-d[1]*.25,r-sink],q(t1,R1),q(t0,R0),51)}}
 // ferns grow along it
 for(let i=0;i<3;i++){const e=.2+gq()*.7,o=(gq()<.5?-1:1)*(r+.4);if(gsKeep(ax+d[0]*L*e+s[0]*o,ay+d[1]*L*e+s[1]*o))gsFern(ax+d[0]*L*e+s[0]*o,ay+d[1]*L*e+s[1]*o,.9)}}
// a young redwood in a fairy ring round an old stump (they sprout from the roots of the one that was cut)
function gsRing(x,y){const r=1.6+gq()*.8;prism(x,y,r,r*.92,0,.9+gq()*.7,12,41);pz(.95,x-r*.6,y-r*.6,x+r*.6,y+r*.6,112);
 const n=4+(gq()*3|0);for(let i=0;i<n;i++){const a=i/n*6.283+gq(),R=r+.8+gq()*.8,h=14+gq()*16;gsSeed(4000+((x*13+y*7+i)|0),()=>redwood(x+cos(a)*R,y+sin(a)*R,h,h*.11+1.1,26,0,{from:.28,seg:4,sides:7}))}}
function gsForest(){
 // sword ferns: thick at the edge of the woods, thinning into them, and none on any path or lawn
 let made=0;for(let t=0;t<16000&&made<1150;t++){const x=-150+gq()*300,y=-205+gq()*300,d=gsOut(x,y);if(d>55||!gsKeep(x,y))continue;if(gq()>1.15-d/40)continue;
  if(abs(x)<7&&y<-56)continue;made++;gsFern(x,y,.85+gq()*.55);if(gq()<.35){const a=gq()*6.3;if(gsKeep(x+cos(a)*1.4,y+sin(a)*1.4))gsFern(x+cos(a)*1.4,y+sin(a)*1.4,.7+gq()*.3)}}
 // the lane's verges: ferns both sides of the kerbs south of the Lodge Gate
 for(const s of [-1,1])for(let y=-60;y>-210;y-=1.6+gq()*2.2){const x=s*(4.2+gq()*3);if(s<0&&y>-66&&y<-58||s>0&&y>-68&&y<-57)continue;gsFern(x,y,.8+gq()*.4)}
 // fallen redwoods, moss-backed, out in the trees where you see them from the grounds
 const LOGS=[[-60,-25,-78,-12,.8],[-88,8,-80,30,1.0],[-70,60,-48,66,.9],[25,70,48,64,1.1],[80,30,95,48,.8],[78,-40,96,-26,.9],[-50,-90,-36,-108,1.0],[28,-82,44,-98,.8],[-20,-78,-27,-98,.7],[70,-60,92,-70,1.0],[-100,-30,-120,-40,1.2],[-10,75,12,82,1.0],[90,10,110,2,.9],[110,-22,124,-8,.8]];
 for(const [ax,ay,bx,by,r] of LOGS)if(gsKeep(ax,ay)&&gsKeep(bx,by)&&gsKeep((ax+bx)/2,(ay+by)/2))gsLog(ax,ay,bx,by,r);
 for(const [x,y] of [[-62,-30],[-56,40],[64,44],[85,-50],[-30,-80],[30,-75],[-90,-10]])if(gsKeep(x,y))gsRing(x,y);
 // the west walk's west edge, where the duff comes up to the gravel south of the lawn
 for(let y=-38;y<-15.5;y+=1.3+gq())gsFern(-44.4-gq()*1.2,y,.75+gq()*.3)}
// ---------- the avenue: old redwoods each side, a corridor into the trees as the lane is ----------
// the avenue's redwoods are fix-school-2's (outbuildings/yard.js); here the floor under them: ferns round their feet, a few saplings' boles
function gsAvenue(){for(const s of [-1,1])for(let x=67+(s>0?5:0);x<238;x+=10+gq()*4){const y=-5.8+s*(9.6+gq()*3);
  for(let i=0;i<3;i++){const a=gq()*6.3,R=1.5+gq()*2.5;gsFern(x+cos(a)*R,y+s*abs(sin(a))*R,.8+gq()*.4)}}
 // the verges: ferns and sorrel between the kerbs and the trunks
 for(const s of [-1,1])for(let x=64;x<236;x+=1.7+gq()*2.4)gsFern(x,-5.8+s*(4.6+gq()*1.6),.7+gq()*.3)}
// ---------- the quad: beds of roses and lavender at the foot of the walls, climbing roses, box balls in stone urns by the doors ----------
function gsUrn(x,y,ball=1){prism(x,y,.3,.34,0,.12,10,32);prism(x,y,.16,.14,.12,.32,10,32);prism(x,y,.18,.36,.32,.62,10,32);prism(x,y,.4,.4,.62,.7,10,32);pz(.66,x-.28,y-.28,x+.28,y+.28,111);
 if(ball){prism(x,y,.18,.33,.66,.86,10,43);prism(x,y,.33,.33,.86,1.0,10,43);prism(x,y,.33,.18,1.0,1.2,10,43);prism(x,y,.18,.02,1.2,1.27,10,43)}else gsClump(x,y,.32,.75,.2);gsBlock(x-.38,y-.38,x+.38,y+.38,.14,1)}
function gsQuad(){
 // south range, quad face (y -20), between the buttresses, under the ground-floor windows; Carrow's door (11) is left clear
 for(const [a,b] of [[-21.55,-17.95],[-17.25,-13.55],[-12.85,-9.15],[-8.45,-5.35],[5.35,8.45],[13.55,17.25],[17.95,21.55]])gsBed(a,-19.98,b,-19.08,[.2,.2,0,0,.4]);
 // North Hall, quad face (x -22), between the buttresses; its doors (porch, service, green) are left clear
 for(const [a,b] of [[-10.55,-7.45],[-6.25,-2.75],[2.75,6.25],[7.45,10.55],[11.75,14.85],[16.05,18.9]])gsBed(-21.98,a,-21.08,b,[0,0,.2,.2,.8]);
 // climbing roses on the south range's piers and on North Hall between the bays
 for(const x of [-17.6,-13.2,-8.8,13.2,17.6])gsRoses('y',-20,1,x-.95,x+.95,.1,2.6+gq()*1.3);
 for(const y of [-6.85,6.85,11.15,-11.15])gsRoses('x',-22,1,y-1.0,y+1.0,.1,3.0+gq()*1.2);
 // urns by the doors: the porch, the tower's west door, Carrow's door
 for(const s of [-1,1]){gsUrn(-18.45,s*3.15);gsUrn(18.75,s*3.05);gsUrn(11+s*1.25,-19.35,0)}}
// ---------- the car park: a bike rack by the gatehouse, two bikes in it ----------
function gsPark(){for(let i=0;i<5;i++){const x=-9+i*.8;for(const s of [0,1])rod([x+s*.0,-28.45,0],[x,-28.45,.72],.03,44);hoop([x,-28.85,.72],.4,[1,0,0],.022,44,12);rod([x,-29.25,0],[x,-29.25,.72],.03,44)}gsBlock(-9.3,-29.4,-5.5,-28.3,.12,.8)}
// ---------- the playing field: rugby posts on the try lines, corner flags, a roller and the groundsman's bench ----------
function gsField(){const cx=-105,cy=-100;
 for(const sx of [-1,1])for(const sy of [-1,1]){const x=cx+sx*32,y=cy+sy*22;prism(x,y,.02,.02,0,1.5,6,92);quad([x,y,1.5],[x+sx*.01,y-sy*.45,1.5],[x+sx*.01,y-sy*.45,1.18],[x,y,1.18],63)}
 {const o=OCC.length;bench('y',-66.5,-1,-65.5,2.4);bench('y',-66.5,-1,-61.5,2.4);OCC.length=o}}
// ---------- the service yard: a working yard (the lead's list): the laundry van, a herb garden, more bins and crates, gas bottles, a hose reel ----------
// a wheel on an axle along y: tyre, and a pale hub on the outer face (side s)
function gsWheel(x,y,z,r,s){const n=14,w=.24;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=(t,yy,rr)=>[x+cos(t)*rr,yy,z+sin(t)*rr];quad(p(a,y-w/2,r),p(b,y-w/2,r),p(b,y+w/2,r),p(a,y+w/2,r),62);tri([x,y+s*w/2,z],p(a,y+s*w/2,r),p(b,y+s*w/2,r),62);tri([x,y+s*(w/2+.01),z],p(a,y+s*(w/2+.01),r*.55),p(b,y+s*(w/2+.01),r*.55),61)}}
function gsVan(x0,y0){const L=5.6,W=2.0,x1=x0+L,y1=y0+W,cab=1.5;
 // the body: a tall box van, cream over green, the cab at the east end
 box(x0,y0,.42,x1-cab,y1,2.55,116);box(x1-cab,y0+.05,.42,x1-.15,y1-.05,1.55,116);quad([x1-cab,y0+.05,1.55],[x1-.15,y0+.05,1.55],[x1-.55,y0+.12,2.25],[x1-cab,y0+.12,2.25],61);
 quad([x1-.55,y1-.12,2.25],[x1-.15,y1-.05,1.55],[x1-cab,y1-.05,1.55],[x1-cab,y1-.12,2.25],61);quad([x1-.15,y0+.05,1.55],[x1-.15,y1-.05,1.55],[x1-.55,y1-.12,2.25],[x1-.55,y0+.12,2.25],61);
 box(x1-cab,y0+.12,2.22,x1-.55,y1-.12,2.3,116);box(x1-.18,y0+.1,.45,x1,y1-.1,.85,44);box(x0-.05,y0+.1,.35,x0+.05,y1-.1,.6,44);
 for(const xx of [x0+1.0,x1-1.0])for(const yy of [y0,y1]){const s=yy===y0?-1:1;gsWheel(xx,yy+s*.02,.4,.38,s)}
 gsBlock(x0,y0,x1,y1,.3,2.6)}
function gsYard(){gsVan(-51.6,51.1);
 // the herb garden: two raised timber beds by the workshop, for the kitchens
 for(const [x0,y0] of [[-53.4,30.4],[-49.6,30.4]]){box(x0,y0,0,x0+3.1,y0+1.3,.42,13);box(x0+.06,y0+.06,.4,x0+3.04,y0+1.24,.44,111);for(let i=0;i<9;i++){const x=x0+.35+(i%5)*.6+gq()*.1,y=y0+.35+(i/5|0)*.6;gsClump(x,y,.2+gq()*.08,.3+gq()*.2,gq()<.3?0:.9)}gsBlock(x0,y0,x0+3.1,y0+1.3,.15,.5)}
 // bins and crates by the arch, two gas bottles, a hose reel on the workshop wall, sacks of compost, a barrow of logs
 for(const [x,y] of [[-40.2,46.9],[-41,46.85]])grBin(x,y);grCrates(-43,46.7,2);grCrates(-43.7,47.0,3);
 for(const x of [-55.6,-55.1]){prism(x,30.0,.16,.16,0,1.1,10,61);prism(x,30.0,.16,.06,1.1,1.25,10,61);prism(x,30.0,.04,.04,1.25,1.36,6,44)}box(-56,29.8,0,-54.7,30.25,1.0,44);
 hoop([-56,34.8,1.1],.32,[1,0,0],.08,62,16);box(-55.98,34.5,.9,-55.92,35.1,1.3,44);
 // compost bays between the workshop and the coal bunkers; pallets by the van; a washing line of kitchen cloths; a bay tree in a pot at the workshop door
 for(let i=0;i<3;i++){const y0=37.9+i*1.0;box(-65.7,y0,0,-63.3,y0+.08,.9,13);box(-65.7,y0,0,-65.6,y0+1.0,.9,13)}box(-65.7,40.9,0,-63.3,40.98,.9,13);for(let i=0;i<3;i++){const y=38.4+i;prism(-64.6,y,.5,.15,0,.62,9,51)}gsBlock(-65.7,37.9,-63.3,41,.1);
 for(let i=0;i<5;i++){const z=i*.15;box(-45.3,51.7,z,-44.1,52.9,z+.03,13);for(const x of [-45.25,-44.7,-44.15])box(x,51.7,z+.03,x+.1,52.9,z+.12,13);box(-45.3,51.7,z+.12,-44.1,52.9,z+.15,13)}gsBlock(-45.4,51.6,-44,53,.12);
 {const x0=-62.4,x1=-55.4,y=45.6;for(const x of [x0,x1]){prism(x,y,.05,.05,0,2.1,6,13);box(x-.4,y-.03,1.95,x+.4,y+.03,2.02,13);gsBlock(x-.1,y-.1,x+.1,y+.1,.1)}
  for(const s of [-.36,.36])rod([x0,y+s*.08,2.0],[x1,y+s*.08,1.86],.006,44);
  for(let i=0;i<7;i++){const x=x0+.7+i*.9,z=1.98-.12*sin((x-x0)/(x1-x0)*PI)-.0;const w=.5,h=.62+.1*(i%2);PAR=[i%3/3,0,0];panel('y',y,1,0,x-w/2,x+w/2,z-h,z,i%2?92:57);panel('y',y,-1,.01,x-w/2,x+w/2,z-h,z,i%2?92:57);PAR=[0,0,0]}}
 {const x=-55.3,y=36.62;prism(x,y,.28,.34,0,.55,10,13);prism(x,y,.36,.36,.55,.6,10,44);prism(x,y,.05,.04,.6,1.2,6,41);gsClump(x,y,.45,1.0,1);gsClump(x+.05,y-.05,.35,1.25,1);gsBlock(x-.36,y-.36,x+.36,y+.36,.1)}
 for(let i=0;i<4;i++){const x=-46.4+i*.55;box(x,30.2,0,x+.5,30.9,.32,57);box(x+.05,30.25,.32,x+.45,30.85,.38,57)}gsBlock(-46.5,30.1,-44.2,31,.12,.4)}
// ---------- ivy and litter: the kitchens' and the service lane's walls, the lane's corners ----------
function gsLitter(x0,y0,x1,y1,n){const F=LEAF.fallen;for(let i=0;i<n;i++){const x=x0+gq()*(x1-x0),y=y0+gq()*(y1-y0),a=gq()*6.3,s=.05+.04*gq(),c=cos(a)*s,d=sin(a)*s,k=gq()*6|0,u=F[0]+(k%3)*.16602,v=F[1]+(k/3|0)*.125;
 late(()=>{PAR=[gq()*.4,0,0];quad([x-c+d,y-d-c,.012],[x+c+d,y+d-c,.012],[x+c-d,y+d+c,.012],[x-c-d,y-d+c,.012],60,[u,v,u+.16602,v+.125],[0,0,1]);PAR=[0,0,0]})}}
function gsWalls(){for(const [a,b,h] of [[-60,-55.5,2.3],[-30,-24,2.2],[-4,1.5,2.3],[20,26,2.2],[40,45,2.3]])ivy('y',53.5,-1,a,b,.05,h);
 for(const [a,b,h] of [[12,17,2.2],[32,37,2.3]])ivy('y',46.5,1,a,b,.05,h);ivy('y',37,-1,-25.9,-25.05,.1,4.3);ivy('y',37,-1,-7.45,-6.1,.1,3.2);
 for(const [x0,x1] of [[-66,56]]){gsLitter(x0,53.0,x1,53.45,900);gsLitter(x0,46.55,x1,47.0,500)}gsLitter(-25.8,36.4,-6.2,36.95,240);gsLitter(-65.7,29.2,-38.4,29.8,200)}

// redwood sorrel: a low mat of trefoil leaves lying on the duff (k 117, one flat card a patch, cut out)
function gsSorrel(x,y,R){const F=LEAF.fallen,a=gq()*6.3,c=cos(a)*R,s=sin(a)*R;late(()=>{PAR=[gq(),0,0];quad([x-c+s,y-s-c,.025],[x+c+s,y+s-c,.025],[x+c-s,y+s+c,.025],[x-c-s,y-s+c,.025],117,[F[0],F[1],F[2],F[3]],[0,0,1]);PAR=[0,0,0]})}
// a barrow, rake and a heap of raked needles on the quad's south-west lawn: Mr. Briggs is somewhere about
function gsBarrow(x,y,a){const c=cos(a),s=sin(a),P=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z];
 for(const [u0,v0,u1,v1] of [[-.45,-.3,.45,-.3],[.45,-.3,.45,.3],[.45,.3,-.45,.3],[-.45,.3,-.45,-.3]])quad(P(u0*.8,v0*.8,.35),P(u1*.8,v1*.8,.35),P(u1,v1,.72),P(u0,v0,.72),116);quad(P(-.36,-.24,.35),P(.36,-.24,.35),P(.36,.24,.35),P(-.36,.24,.35),116);
 for(const v of [-.26,.26]){rod(P(.5,v*.6,.3),P(-1.25,v*1.4,.55),.025,13);rod(P(-.3,v,.0),P(-.3,v,.4),.025,44)}{const w=P(.62,0,.22);for(let i=0;i<10;i++){const t0=i/10*2*PI,t1=(i+1)/10*2*PI;quad([w[0]+cos(t0)*.22*c,w[1]+cos(t0)*.22*s,.22+sin(t0)*.22],[w[0]+cos(t1)*.22*c,w[1]+cos(t1)*.22*s,.22+sin(t1)*.22],[w[0]+cos(t1)*.22*c-s*.05,w[1]+cos(t1)*.22*s+c*.05,.22+sin(t1)*.22],[w[0]+cos(t0)*.22*c-s*.05,w[1]+cos(t0)*.22*s+c*.05,.22+sin(t0)*.22],62)}}
 for(let i=0;i<5;i++){const u=-.25+gq()*.5,v=-.15+gq()*.3;prism(x+c*u-s*v,y+s*u+c*v,.16+gq()*.06,.05,.6,.82,7,51)}
 rod(P(.2,.75,0),P(-.6,.55,1.7),.022,13);rod(P(.08,.98,.02),P(.32,.52,.04),.03,44);
 {const hx=x-s*1.5,hy=y+c*1.5;for(let i=0;i<6;i++){const a2=gq()*6.3,r=gq()*.5;prism(hx+cos(a2)*r,hy+sin(a2)*r,.35+gq()*.2,.08,0,.18+gq()*.12,8,51)}}
 gsBlock(x-1.1,y-1.1,x+1.1,y+1.1,.1)}
// a bronze sundial on a stone baluster, in a ring of lavender, on the west lawn in front of Whitcombe
function gsSundial(x,y){prism(x,y,.55,.55,0,.1,12,32);prism(x,y,.24,.2,.1,.25,10,32);prism(x,y,.14,.2,.25,.75,10,32);prism(x,y,.2,.14,.75,.92,10,32);prism(x,y,.34,.34,.92,1.0,12,32);
 prism(x,y,.3,.3,1.0,1.02,16,50);quad([x-.02,y-.22,1.02],[x+.02,y-.22,1.02],[x+.02,y+.18,1.28],[x-.02,y+.18,1.28],50);gsBlock(x-.55,y-.55,x+.55,y+.55,.1);
 for(let i=0;i<14;i++){const a=i/14*6.283,r=1.35;gsClump(x+cos(a)*r,y+sin(a)*r,.26,.6,0)}for(let i=0;i<20;i++){const a=i/20*6.283;box(x+cos(a)*1.75-.12,y+sin(a)*1.75-.12,0,x+cos(a)*1.75+.12,y+sin(a)*1.75+.12,.05,32)}
 for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283;for(const [r0,r1] of [[1.0,1.65]])quad([x+cos(a)*r0,y+sin(a)*r0,.012],[x+cos(b)*r0,y+sin(b)*r0,.012],[x+cos(b)*r1,y+sin(b)*r1,.012],[x+cos(a)*r1,y+sin(a)*r1,.012],111)}gsBlock(x-1.7,y-1.7,x+1.7,y+1.7,.05)}
function gsGarden(){
 // Whitcombe's front: beds either side of the porch; a border along the yew hedge on the lawn's north side; the sundial; the founder's ring of roses
 gsBed(-60.45,-11.6,-59.55,-2.9,[.2,.4,0,.8,.2]);gsBed(-60.45,3.6,-59.55,13.6,[.2,.4,0,.8,.2]);
 gsBed(-59.8,27.5,-44.2,28.5,[0,.8,.4,.6,.2,1],1.1);gsSundial(-51.5,15);
 for(let i=0;i<12;i++){const a=i/12*6.283;gsClump(49+cos(a)*1.45,-5.8+sin(a)*1.45,.3,.55,.2)}gsBlock(47.2,-7.6,50.8,-4.0,.05);
 gsBarrow(-15.6,-13.8,.5);
 // the redwood floor's own: sorrel mats and salal and huckleberry among the ferns
 let made=0;for(let t=0;t<8000&&made<420;t++){const x=-140+gq()*280,y=-200+gq()*280,d=gsOut(x,y);if(d>45||!gsKeep(x,y)||abs(x)<6.5&&y<-56)continue;made++;
  if(gq()<.62)gsSorrel(x,y,.8+gq()*1.4);else gsClump(x,y,.45+gq()*.3,.7+gq()*.5,1)}
 for(let x=64;x<236;x+=3+gq()*4)for(const s of [-1,1])if(gq()<.6)gsSorrel(x,-5.8+s*(5.6+gq()*2),.7+gq()*1.1)}

// the cricket pavilion at the north-west corner of the field: white weatherboard, a green roof, a veranda of posts, a clock in the gable, benches
function gsPavilion(){const x0=-81.6,x1=-73.6,y0=-61,y1=-56.6,H=3.1,yv=y0-2.2,xm=(x0+x1)/2;
 for(const [ax,pos,dir,a,b] of [['x',x1,1,y0,y1],['x',x0,-1,y0,y1],['y',y1,1,x0,x1]])panel(ax,pos,dir,0,a,b,0,H,92,[0,H,b-a,0]);
 panel('y',y0,-1,0,x0,x1,0,H,92,[0,H,x1-x0,0]);for(const x of [x0+1.4,x1-1.4])swin('y',y0,-1,x,1.0,1.1,1.3,0,7);mdoor('y',y0,-1,xm,1.4,1.9);
 box(x0-.2,yv-.1,0,x1+.2,y1+.2,.3,32);for(let i=0;i<5;i++){const x=x0+.1+i*(x1-x0-.2)/4;prism(x,yv+.15,.08,.08,.3,H,6,92)}box(x0-.25,yv,H-.1,x1+.25,yv+.25,H+.05,92);
 for(const s of [-1,1])quad([x0-.4,s<0?yv-.25:y1+.4,H],[x1+.4,s<0?yv-.25:y1+.4,H],[x1+.4,(yv+y1)/2,H+1.9],[x0-.4,(yv+y1)/2,H+1.9],91);
 for(const x of [x0-.4,x1+.4])tri([x,yv-.25,H],[x,y1+.4,H],[x,(yv+y1)/2,H+1.9],92);
 // the clock gable over the veranda, and a white rail
 tri([xm-1.3,yv-.26,H],[xm+1.3,yv-.26,H],[xm,yv-.26,H+1.5],92);panel('y',yv-.27,-1,0,xm-.42,xm+.42,H+.25,H+1.09,37,[0,0,1,1]);
 for(let i=0;i<12;i++){const x=x0+.3+i*(x1-x0-.6)/11;box(x-.03,yv-.06,.3,x+.03,yv,.95,92)}box(x0+.1,yv-.08,.9,xm-.9,yv,.98,92);box(xm+.9,yv-.08,.9,x1-.1,yv,.98,92);
 for(const x of [x0+1.6,x1-1.6]){const o=OCC.length;bench('y',y0,-1,x,1.8);OCC.length=o}gsBlock(x0-.3,yv-.3,x1+.3,y1+.3,.2);
 // a flagpole with the house pennant, and the scoreboard
 prism(x0+.6,yv-.9,.06,.04,0,7.2,8,92);{const sx=x1+2.0,sy=-60.0;box(sx-.08,sy-1.3,0,sx+.08,sy-1.15,2.6,13);box(sx-.08,sy+1.15,0,sx+.08,sy+1.3,2.6,13);box(sx-.06,sy-1.25,1.4,sx+.06,sy+1.25,2.9,62);gsBlock(sx-.2,sy-1.4,sx+.2,sy+1.4,.1)}}

// the service yard's floor: old setts over the tarmac where carts once came, a gravel apron by the workshop and the herb beds, a drain, and weeds at the feet of the walls
function gsYardFloor(){pz(.007,-65.7,38.4,-38.3,53.2,35);pz(.007,-65.7,29.2,-56,38.4,35);pz(.008,-56,29.2,-38.3,34.2,101);
 for(const [x0,x1] of [[-65.7,-38.3]])box(x0,34.15,.0,-44,34.3,.06,32);box(-56.05,29.2,0,-55.9,34.3,.06,32);
 box(-52.3,41.9,.005,-51.7,42.5,.02,44);box(-52.6,41.6,.0,-51.4,42.8,.012,32);
 late(()=>{const L=LEAF.grass;for(let i=0;i<520;i++){const e=gq();let x,y;if(e<.35){x=-65.6+gq()*.35;y=29.3+gq()*23.8}else if(e<.7){x=-65.6+gq()*27;y=53.1-gq()*.35}else{x=-65.6+gq()*27;y=29.3+gq()*.3}
  const a=gq()*PI,w=.14+.12*gq(),h=.07+.09*gq(),c=cos(a)*w,d=sin(a)*w;quad([x-c,y-d,0],[x+c,y+d,0],[x+c,y+d,h*1.6],[x-c,y-d,h*1.6],48,L,[0,0,1])}});
 // moss in the setts' joints toward the shady north wall, and a few dandelions
 for(let i=0;i<26;i++){const x=-64+gq()*24,y=48+gq()*5;gsClump(x,y,.12+gq()*.06,.14,.6)}}
function schoolLand(){gsYardFloor();gsPavilion();gsGarden();gsSignPosts();gsForest();gsAvenue();gsQuad();gsPark();gsField();gsYard();gsWalls()}

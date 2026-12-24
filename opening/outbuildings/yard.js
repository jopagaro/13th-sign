// ---------- the buildings and grounds round the ring (fix-school-2, 23 Dec): the north service quarter, the west lawn and Whitcombe House, the forecourt and the avenue ----------
// Pasted into the yard's scene by patch.py ahead of the forest (which asks grClear) and called after the Athletic Building. Until now these were only in docs/CAMPUS.md,
// Room 207's painted window and Pembroke's: the yard itself was bare ground under the redwoods. Campus frame (x east, y north, metres from the armillary).
// The global rnd() is never moved: the avenue's redwoods are grown from their own seed and the global one is put back, so the forest, the ferns and the grass
// keep the places they had; the trees that stood on the new ground are dropped (grClear).
//  North: the north-west block (study hall, languages; x -34.5..-22, y 20..33) joins North Hall to the north range, as CAMPUS.md has it; the laundry and boot room
//   (x -34.5..-26, y 33..43.8) run on north to the kitchens (x -26..-6, y 37..43.8). The Kitchen Court (x -26..8.8, y 30.5..37) lies between them and the north
//   range, the carriageway (x -6..8.8) runs north to the service lane (y 46.5..53.5), which comes from the drive's north fork (x 49.6..56.2) west behind the
//   chapel and the kitchens, through the arch at x -38, into the service yard (x -66..-34.5, y 29..53.5): Mr. Briggs's workshop and woodshed, the coal bunkers.
//  West: the west lawn (x -60.5..-38.5, y -15..29) and Whitcombe House (x -76.5..-60.5, y -12..14), the girls' house; a gravel walk from the Athletic Building's
//   forecourt up North Hall's west side to the lawn and on, through a gate in the yew hedge, to the service yard.
//  East: the forecourt before Main's east front (x 38.5..60, y -20..8), the turning circle round the founder, the drive north and south of it, and the redwood
//   avenue east toward the Front Gates (y -5.8), its first 190 m: old redwoods close each side of the road, ferns under them.
const GR_AREAS=[[-40,-44.3,-38.6,-39.6],[-43,-40.1,-38.6,29],[-60.2,-14.8,-38.6,28.7],[-42.9,28.3,-39.7,29.7],[-65.7,29.2,-34.8,46.6],[-65.7,46.4,-38.3,53.2],[-38.7,47.9,56,53.1],
  [-38.8,.3,-37.8,1.7],[-21.7,30.8,8.5,36.8],[-25.7,33.3,-21.5,36.8],[-5.7,36.6,8.5,47.2],[49.9,7.6,55.9,47.2],[38.9,-19.8,59.8,7.8],[49.9,-26,55.9,-19.6],[59.5,-9.5,200,-2.1]];
const GR_CAM=GR_AREAS.map(([a,b,c,d])=>[a-.1,b-.1,c+.1,d+.1]);
// where the forest does not grow now
const grClear=(x,y)=>x>-82&&x<-38.2&&y>-20&&y<55||x>-40&&x<-20&&y>-30&&y<22||x>-46&&x<-38.2&&y>-42&&y<-14||x>36&&x<64&&y>-24&&y<14||x>48&&x<58&&y>-24&&y<50||x>-40&&x<-20&&y>19&&y<46||x>-40&&x<60&&y>44&&y<56.5;
const Z_NORTH=[-70,28,60,56],Z_WEST=[-80,-44,-36,30],Z_FRONT=[36,-28,210,14];
// ---------- helpers ----------
// a quad whose normal is turned to face o (a direction), whatever order its corners came in (the yard draws both sides of everything, so winding only sets the light)
function grQ(a,b,c,d,m,o,uv){let n=norm(cross(sub(b,a),sub(d,a)));if(!isFinite(n[0]))n=norm(cross(sub(c,b),sub(a,b)));if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0)n=[-n[0],-n[1],-n[2]];quad(a,b,c,d,m,uv||0,n)}
// a brick wall with a stone plinth, a stone coping and piers every 4.6 m, one-sided from dir
function grWall(ax,pos,dir,a0,a1,h=2.4){const B=onWall(ax,pos,dir,0);B(-.36,0,a0,a1,0,h,BR);B(-.44,.08,a0,a1,h,h+.12,32);B(-.4,.04,a0,a1,h+.12,h+.22,32);B(-.42,.06,a0,a1,0,.36,32);
 const n=max(1,round((a1-a0)/4.6));for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n;B(-.5,.12,t-.26,t+.26,0,h+.3,BR);B(-.56,.18,t-.32,t+.32,h+.3,h+.42,32);B(-.5,.12,t-.26,t+.26,h+.42,h+.5,32);B(-.56,.18,t-.32,t+.32,0,.42,32)}
 ax==='x'?block(pos-(dir>0?.4:0),a0,pos+(dir<0?.4:0),a1,.2,h):block(a0,pos-(dir>0?.4:0),a1,pos+(dir<0?.4:0),.2,h)}
// stone quoins up each corner of a rectangle, long and short in turn
function grQuoins(x0,y0,x1,y1,H){for(const [cx,sx] of [[x0,-1],[x1,1]])for(const [cy,sy] of [[y0,-1],[y1,1]])for(let i=0;i*.36<H-.3;i++){const L=i%2?.55:.32,M=i%2?.32:.55,z=.62+i*.36;if(z>H-.2)break;
 box(cx-sx*L,cy+sy*.035,z,cx+sx*.035,cy-sy*.02,z+.32,32);box(cx+sx*.035,cy-sy*M,z,cx-sx*.02,cy+sy*.035,z+.32,32)}}
// a door with a stone surround: pilasters, a lintel and a cornice, a stone step, a boot scraper
function grDoor(ax,pos,dir,c,W=1.3,zs=1.9,o={}){mdoor(ax,pos,dir,c,W,zs);const B=onWall(ax,pos,dir,c),zt=zs+rise(W)+.12,P=P3(ax,pos,dir);
 for(const s of [-1,1]){B(0,.12,s>0?W/2+.18:-W/2-.48,s>0?W/2+.48:-W/2-.18,.12,zt,32);B(0,.18,s>0?W/2+.14:-W/2-.52,s>0?W/2+.52:-W/2-.14,0,.32,32)}
 B(0,.2,-W/2-.6,W/2+.6,zt,zt+.28,32);B(0,.3,-W/2-.7,W/2+.7,zt+.28,zt+.4,32);if(o.pedi){const z=zt+.4,h=W/2+.7;grQ(P(c-h,.3,z),P(c+h,.3,z),P(c,.3,z+.62),P(c,.3,z+.62),32,ax==='x'?[dir,0,0]:[0,dir,0]);grQ(P(c-h,.32,z),P(c,.32,z+.62),P(c,0,z+.62),P(c-h,0,z),36,[0,0,1]);grQ(P(c+h,.32,z),P(c,.32,z+.62),P(c,0,z+.62),P(c+h,0,z),36,[0,0,1])}
 B(0,.7,-W/2-.35,W/2+.35,0,.14,32);if(o.scraper!==0){const s=P(c+W/2+.85,.12,0);box(s[0]-.17,s[1]-.17,0,s[0]+.17,s[1]+.17,.06,32);rod([s[0]-.13,s[1],.06],[s[0]+.13,s[1],.06],.012,44);rod([s[0],s[1]-.11,.06],[s[0],s[1]-.11,.22],.012,44)}}
// a two-storey square bay: brick, stone mullioned windows on its three faces, a string course at each floor, a stone parapet with battlements
function grBay(ax,pos,dir,c,w,dep,H,zs,lit=[]){const B=onWall(ax,pos,dir,c),oax=ax==='x'?'y':'x',f=pos+dir*dep;B(0,dep,-w/2,w/2,0,H,BR);B(0,dep+.1,-w/2-.1,w/2+.1,0,.62,32);
 zs.forEach((z,i)=>{mwin(ax,f,dir,c,z,w-.9,1.9,lit.includes(i),c*.7+i*3,1);for(const s of [-1,1])mwin(oax,c+s*w/2,s,pos+dir*dep/2,z,max(.5,dep-.6),1.9,lit.includes(i),c+i+s,1)});
 for(const z of zs.slice(1).map(z=>z-.55))B(0,dep+.07,-w/2-.07,w/2+.07,z,z+.16,32);B(-.05,dep+.1,-w/2-.1,w/2+.1,H,H+.12,32);battle(ax,f,dir,c-w/2,c+w/2,H+.12,32,.45,.35,.42);
 for(const s of [-1,1])battle(oax,c+s*w/2,s,ax==='x'?(dir>0?pos:f):(dir>0?pos:f),ax==='x'?(dir>0?f:pos):(dir>0?f:pos),H+.12,32,.45,.35,.42);
 ax==='x'?block(min(pos,f),c-w/2,max(pos,f),c+w/2,.2,H):block(c-w/2,min(pos,f),c+w/2,max(pos,f),.2,H)}
// a gabled dormer standing on a roof slope that rises inward from a wall (eaves at H, the roof rising `up` over `half` metres to the ridge)
function grDormer(ax,pos,dir,c,w,H,up,half,lit){const P=P3(ax,pos,dir),zr=d=>H+(-d-.45)*up/(half-.45),dR=z=>-.45-(z-H)*(half-.45)/up,hw=w/2,df=-.55,zt=H+1.45,zp=zt+w*.42,out=ax==='x'?[dir,0,0]:[0,dir,0],side=s=>ax==='x'?[0,s,0]:[s,0,0];
 onWall(ax,pos,dir,c)(df-.14,df,-hw,hw,H-.1,zt,BR);mwin(ax,pos+dir*df,dir,c,H+.12,w-.62,1.06,lit,c*1.3,0);grQ(P(c-hw-.06,df+.02,zt),P(c+hw+.06,df+.02,zt),P(c,df+.02,zp),P(c,df+.02,zp),BR,out);
 rod(P(c-hw-.1,df+.06,zt-.02),P(c,df+.06,zp+.08),.07,32);rod(P(c+hw+.1,df+.06,zt-.02),P(c,df+.06,zp+.08),.07,32);prism(...P(c,df+.06,0).slice(0,2),.06,.02,zp+.08,zp+.45,4,32);
 for(const s of [-1,1]){const db=dR(zt);grQ(P(c+s*hw,df,zr(df)),P(c+s*hw,df,zt),P(c+s*hw,db,zt),P(c+s*hw,db,zt),BR,side(s));
  const dbr=dR(zp);grQ(P(c+s*(hw+.14),df+.12,zt-.04),P(c,df+.12,zp+.04),P(c,dbr,zp+.04),P(c+s*(hw+.14),db,zt-.04),36,[0,0,1])}}
// low iron railings: a rail, bars and finials, posts every 2.4 m
function grRail(a,b,h=1.0){const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(2,round(L/.14)),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 for(const z of [.12,h-.08])rod([...a,z],[...b,z],.018,44);for(let i=0;i<=n;i++){const p=at(i/n);rod([...p,0],[...p,h+.06],.008,44);prism(p[0],p[1],.02,0,h+.06,h+.14,4,44)}
 const m=max(1,round(L/2.4));for(let i=0;i<=m;i++){const p=at(i/m);box(p[0]-.04,p[1]-.04,0,p[0]+.04,p[1]+.04,h+.08,44);prism(p[0],p[1],.055,.0,h+.08,h+.28,6,44)}
 block(min(a[0],b[0])-.05,min(a[1],b[1])-.05,max(a[0],b[0])+.05,max(a[1],b[1])+.05,.12,h)}
// an octagon of ground (k) round c
function grDisc(cx,cy,r,z,k,n=24){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad([cx,cy,z],[cx+r*cos(a),cy+r*sin(a),z],[cx+r*cos(b),cy+r*sin(b),z],[cx,cy,z],k,0,[0,0,1])}}
// a galvanised dustbin with its lid; a milk churn; a stack of crates
const grBin=(x,y)=>{prism(x,y,.29,.27,0,.7,12,44);prism(x,y,.31,.31,.7,.75,12,44);prism(x,y,.3,.05,.75,.82,12,44);block(x-.3,y-.3,x+.3,y+.3,.15,0)};
const grChurn=(x,y)=>{prism(x,y,.17,.19,0,.5,10,44);prism(x,y,.19,.09,.5,.66,10,44);prism(x,y,.1,.1,.66,.78,10,44);prism(x,y,.12,.12,.78,.82,10,44)};
const grCrates=(x,y,n)=>{for(let i=0;i<n;i++){const o=(i%2)*.06;box(x-.3+o,y-.22,i*.32,x+.3+o,y+.22,i*.32+.3,13);box(x-.31+o,y-.23,i*.32+.13,x+.31+o,y+.23,i*.32+.17,57)}block(x-.32,y-.24,x+.36,y+.24,.15,0)};
// a sword fern as the forest's are drawn (arched redwood-branch cards, the fresher green), from our own random numbers
function grFern(x,y,R){const n=5+(R()*3|0),L=.7+R()*.6,a0=R()*6.3;AO=.75;PAR=[1,0,0];for(let i=0;i<n;i++){const a=a0+i/n*6.283+R()*.4,d=[cos(a),sin(a)],sd=[-d[1],d[0]],w=L*.2,up=.35+R()*.25,
  A=[x,y,.04],B=[x+d[0]*L,y+d[1]*L,up*L*.6],q=(p,e)=>[p[0]+sd[0]*w*e,p[1]+sd[1]*w*e,p[2]];quad(q(A,-.35),q(B,-1),q(B,1),q(A,.35),42,R()<.5?LEAF.branch:LEAF.branch2,norm([d[0]*.3,d[1]*.3,1]))}AO=1;PAR=[0,0,0]}
function grounds(){const o0=OCC.length;   // the yard's shader holds at most 160 occluders (courtyard.js throws past that): only the buildings and the long lane wall keep theirs, see the end
 // ---------- the ground ----------
 pz(.004,-26,30.5,8.8,37,35);pz(.004,-6,37,8.8,46.5,35);                                   // the Kitchen Court and the carriageway, setts
 pz(.004,-66,46.5,56.2,53.5,34);pz(.004,-66,29,-34.5,46.5,34);                            // the service lane and the service yard, asphalt
 pz(.004,-60.5,-15,-38.5,29,100);                                                         // the west lawn
 pz(.006,-43,-40.4,-38.6,29,101);pz(.006,-40,-44.4,-38.6,-40.4,101);pz(.006,-60.5,.1,-43,1.9,101);pz(.006,-43,28.8,-39.6,29.4,101);   // its gravel walks
 pz(.004,38.5,-20,60,8,101);grDisc(49,-5.8,5.3,.03,100);                                  // the forecourt and its turning circle
 pz(.004,49.6,-20,56.2,-16,34);pz(.004,49.6,8,56.2,46.5,34);                               // the drive, on south and north of it
 pz(.004,60,-9.3,250,-2.3,34);for(const y of [-9.3,-2.3])box(60,y-(y<-5?.25:0),0,250,y+(y<-5?0:.25),.12,32);   // the avenue, kerbed
 // ---------- North Hall's back (x -38: 16 m deep, as CAMPUS.md and the dorm have it) over the west walk and lawn, and its south end: until now only its quad front was built, so from the yard its roof hung
 //  out over nothing and the front's windows showed through from behind. Three floors as the front, buttresses, the parapet the roof hides behind, the west door ----------
 {const x0=-38,x1=-22,H=11.4,bays=[-17.6,-13.3,-9,-4.7,4.7,9,13.3,17.6],fl=[{z:1.05,w:1.7,h:1.95,lit:[2,5]},{z:4.5,w:1.7,h:2.0,tr:1,lit:[1,4,6]},{z:8.0,w:1.7,h:1.9,lit:[0,3,7]}];
  range('x',x0,-1,-20,20,H,{strings:[3.75,7.3],bays,floors:fl});for(const y of [-19.5,-15.45,-11.15,-6.85,6.85,11.15,15.45])buttress('x',x0,-1,y,.62,[[.85,3.4],[.6,7.0],[.36,9.9]]);
  gable('x',x0,-1,1,5.6,H,4.6);mwin('x',x0,-1,1,5.0,2.3,2.2,1,5.5,1);mwin('x',x0,-1,1,8.6,1.9,1.9,0,6.1);grDoor('x',x0,-1,1,1.4,2.0,{pedi:1});wallLantern('x',x0,-1,-.4,3.0);wallLantern('x',x0,-1,2.4,3.0);
  for(const y of [-10.45,-2.4,10.45])pipe('x',x0,-1,y,0,H-.3);ivy('x',x0,-1,-19.3,-16.2,.1,7.6);ivy('x',x0,-1,15.9,19.3,.1,5.8);
  range('y',-20,-1,x0,x1,H,{strings:[3.75,7.3],bays:[-31.2,-25.3],floors:[{z:1.05,w:1.5,h:1.95},{z:4.5,w:1.5,h:2.0,tr:1,lit:[0]},{z:8.0,w:1.5,h:1.9}]});grQuoins(x0,-20,x0+.01,20,H);
  range('y',20,1,x0,-34.5,H,{strings:[3.75,7.3],bays:[-36.25],floors:[{z:1.05,w:1.3,h:1.95},{z:4.5,w:1.3,h:2.0,tr:1},{z:8.0,w:1.3,h:1.9,lit:[0]}]});block(x0,-20,-34.5,20,.2,0);
  pz(.006,-38.7,.1,-37.9,1.9,101)}
 // ---------- the north-west block: the study hall below, languages above; two storeys, eaves 8, ridge 12; tall sashes and a great bay on its west side over the yard ----------
 {const x0=-34.5,x1=-22,y0=20,y1=33,H=8,fl=[{z:1.1,w:1.6,h:2.3,tr:1,lit:[0,2]},{z:4.85,w:1.6,h:2.2,tr:1,lit:[1]}];
  range('x',x0,-1,y0,y1,H,{strings:[4.25],bays:[21.6,30.9],floors:fl,noparapet:1});grBay('x',x0,-1,26.3,4.4,1.5,H-.2,[1.1,4.85],[0,1]);
  range('y',y1,1,x0,x1,H,{strings:[4.25],bays:[-31.5,-24.6],floors:[{z:4.85,w:1.5,h:2.1,tr:1,lit:[0]}],noparapet:1});px(x1,1,30.5,y1,0,H,BR,[0,H,2.5,0]);
  box(x0-.35,y0,H-.12,x0,y1+.35,H,32);box(x0,y1,H-.12,x1,y1+.35,H,32);roof('x',x1,1,y0,y1,H,12.5,4);
  for(const y of [23.9,29.1])grDormer('x',x0,-1,y,1.5,H,4,6.25,y<25);chimney(-28.25,y1-.2,H+3.6,2.4,3);grQuoins(x0,y0+.3,x1,y1,H);
  for(const y of [20.6])pipe('x',x0,-1,y,0,H);pipe('y',y1,1,-22.6,0,H);ivy('x',x0,-1,31.6,32.9,.1,6.2);block(x0,y0,x1,y1,.25,H)}
 // ---------- the laundry and boot room: one storey on to the kitchens, gabled, the yard's back door on the west, the kitchen passage door on the court ----------
 {const x0=-34.5,x1=-26,y0=33,y1=43.8,H=4.6;
  range('x',x0,-1,y0,y1,H,{strings:[3.6],bays:[35.6,38.2,42.4],floors:[{z:1.25,w:1.3,h:1.7,lit:[0]}],noparapet:1});grDoor('x',x0,-1,40.3,1.25,1.95);wallLantern('x',x0,-1,41.5,2.95);
  range('x',x1,1,y0,37,H,{strings:[3.6],noparapet:1});grDoor('x',x1,1,35,1.2,1.9);wallLantern('x',x1,1,36.3,2.85);
  range('y',y1,1,x0,x1,H,{strings:[3.6],bays:[-30.25],floors:[{z:1.3,w:1.4,h:1.6}],noparapet:1});roof('y',y1,1,x0,x1,H,y1-y0,2.6);
  chimney(-30.25,38.4,H+2,1.9,2);pipe('x',x0,-1,33.5,0,H);pipe('x',x0,-1,43.3,0,H);grQuoins(x0,y0,x1,y1,H);block(x0,y0,x1,y1,.25,H)}
 // ---------- the kitchens: one storey, brick, a lean-to slate roof rising to the back, five tall windows, louvred vents on a ridge lantern, a tall flue ----------
 {const x0=-26,x1=-6,y0=37,y1=43.8,H0=4.6,H1=7.4;
  range('y',y0,-1,x0,x1,H0,{strings:[3.9],bays:[-24.3,-20.9,-17.5,-14.1,-10.7],floors:[{z:1.05,w:1.5,h:2.2,tr:1,lit:[0,1,2,3,4]}],noparapet:1});
  grDoor('y',y0,-1,-8.3,1.3,1.95,{scraper:0});wallLantern('y',y0,-1,-9.65,2.95);wallLantern('y',y0,-1,-19.2,2.95);for(const x of [-25.6,-6.4])pipe('y',y0,-1,x,0,H0);
  // a timber hood over the kitchen door on iron brackets
  {const B=onWall('y',y0,-1,-8.3);B(0,.95,-1.05,1.05,2.95,3.03,13);quad([-9.4,y0-1.0,3.12],[-7.2,y0-1.0,3.12],[-7.2,y0,3.55],[-9.4,y0,3.55],36);for(const s of [-1,1])rod([-8.3+s*.95,y0-.03,2.45],[-8.3+s*.95,y0-.9,3.0],.022,44)}
  box(x0,y0-.35,H0-.05,x1,y0+.1,H0+.08,32);box(x0,y0-.5,H0+.08,x1,y0-.2,H0+.2,44);quad([x0,y0-.45,H0+.08],[x1,y0-.45,H0+.08],[x1,y1+.2,H1],[x0,y1+.2,H1],36,[0,7.4,20,0]);
  range('y',y1,1,x0,x1,H1,{strings:[5.6],bays:[-22,-16,-10],floors:[{z:5.9,w:1.2,h:.9}],noparapet:1});
  px(x1,1,y0,y1,0,H0,BR,[0,H0,y1-y0,0]);grQ([x1,y0-.45,H0],[x1,y1+.2,H0],[x1,y1+.2,H1],[x1,y1+.2,H1],BR,[1,0,0]);box(x1-.05,y0-.5,H0-.05,x1+.12,y1+.25,H0+.08,32);
  rod([x1+.06,y0-.5,H0+.1],[x1+.06,y1+.25,H1+.1],.13,32);grDoor('x',x1,1,40.4,1.2,1.85,{scraper:0});wallLantern('x',x1,1,41.7,2.85);
  // a ventilating lantern along the roof: louvred sides, its own little slate roof
  {const yc=40.6,z=H0+(H1-H0)*(yc-y0+.45)/(y1-y0+.65);box(-22,yc-.75,z-.4,-10,yc+.75,z+.95,53);box(-22.2,yc-.95,z+.95,-9.8,yc+.95,z+1.03,32);
   for(const s of [-1,1])quad([-22.3,yc+s*1.05,z+1.0],[-9.7,yc+s*1.05,z+1.0],[-9.7,yc,z+1.55],[-22.3,yc,z+1.55],36);rod([-22.3,yc,z+1.58],[-9.7,yc,z+1.58],.06,32);for(const x of [-22.3,-9.7])grQ([x,yc-1.05,z+1],[x,yc+1.05,z+1],[x,yc,z+1.55],[x,yc,z+1.55],BR,[x<-16?-1:1,0,0])}
  prism(-17,42.6,.55,.5,0,10.8,4,BR,PI/4);prism(-17,42.6,.7,.7,10.8,11.1,4,32,PI/4);prism(-17,42.6,.75,.75,9.2,9.35,4,32,PI/4);prism(-17,42.6,.22,.2,11.1,11.8,8,44);
  grQuoins(x0+.01,y0,x1,y1,H0);block(x0,y0,x1,y1,.25,H1)}
 // ---------- the chapel's outer walls north of the ring (x 8.8..22, y 30.5..42): its roof was there, its walls were not. Buttressed brick, tall traceried windows
 //  of stained glass along the west side over the carriageway, the great north window under the north gable (the sanctuary's, docs/CAMPUS.md) ----------
 {const H=11.6,W=['x',8.8,-1],N=['y',42,1];range(...W,30.5,42,H,{strings:[4.4],noparapet:1});for(const [i,y] of [32.6,36.4,40.0].entries())awin('x',8.66,-1,y,1.5,4.9,9.0,38,i+31);
  for(const y of [34.5,38.2])buttress(...W,y,.62,[[.9,3.6],[.62,7.4],[.36,10.6]]);buttress('y',42,1,9.4,.62,[[.9,3.6],[.62,7.4],[.36,10.6]]);buttress('y',42,1,21.4,.62,[[.9,3.6],[.62,7.4],[.36,10.6]]);
  range(...N,8.8,22,H,{strings:[4.4],noparapet:1});gable('y',42,1,15.4,12.8,H,8.2,.12);awin('y',42.12,1,15.4,3.4,4.2,10.6,39,37);for(const s of [-1,1])awin('y',42.12,1,15.4+s*4.2,1.1,4.6,8.4,38,38+s);
  range('x',22,1,35,42,H,{strings:[4.4],noparapet:1});awin('x',22.14,1,38.6,1.5,4.9,9.0,38,41);box(8.6,30.5,H-.1,22.2,42.3,H+.1,32);for(const y of [33.4,39.2])pipe(...W,y+.9,0,H);
  for(const x of [8.8,22])box(x-.25,41.75,0,x+.25,42.25,H+1.2,32);block(8.8,30.5,22,42,.25,H)}
 // ---------- the Kitchen Court: bins, churns and crates by the kitchen door, a bench where the kitchen staff sit, a drain, a lamp, bay trees in tubs ----------
 for(const [x,y] of [[-6.9,36.2],[-6.2,35.55],[-5.5,36.2]])grBin(x,y);for(const [x,y] of [[-11.3,36.5],[-10.9,36.1],[-10.5,36.55]])grChurn(x,y);
 grCrates(-13.4,36.4,3);grCrates(-14.2,36.45,2);bench('y',33,1,-24.1,1.8);box(-9.2,33.3,.004,-8.6,33.9,.016,44);
 for(const [x,y] of [[-20.8,31.3],[4.5,31.3]]){prism(x,y,.42,.36,0,.62,10,57);prism(x,y,.05,.04,.62,1.1,6,41);prism(x,y,.55,.15,1.1,2.1,9,43);prism(x,y,.62,.55,.9,1.1,9,43);block(x-.42,y-.42,x+.42,y+.42,.15,0)}
 {const n=lamps.length;ZONE=Z_NORTH;lampPost(2.2,35.8,1.1);lampPost(6.2,45.8,.9);lampPost(-41.5,45,1);ZONE=Z_QUAD;lamps.length=n+1}   // one real light (the court's): the yard has room for one more; the others glow
 // ---------- the service lane: brick walls both sides, and the arch at its west end into the service yard ----------
 grWall('y',53.5,-1,-66,56.2);grWall('y',46.5,1,8.8,49.6);grWall('y',46.5,1,-38,-26);
 {const W=4.5,c=50,zs=3.0,P=['x',-38,1];for(const [a,b] of [[46.5,c-W/2],[c+W/2,53.5]]){box(-38.3,a,0,-37.7,b,4.6,BR);block(-38.3,a,-37.7,b,.15,4.6);for(const x of [-38.45,-37.55])box(x-.12,a,0,x+.12,b,.5,32)}
  archWall(...P,c,W,zs,4.6,.6,BR,32);archWall('x',-38.6,-1,c,W,zs,4.6,.6,BR,32);archRing(...P,c,W,0,zs,.2,.14,32);archRing('x',-38.6,-1,c,W,0,zs,.2,.14,32);reveal(...P,c,W,0,zs,.6);
  box(-38.4,46.3,4.6,-37.6,53.7,4.85,32);battle('x',-38,1,46.5,53.5,4.85,32,.5,.4,.4);box(-37.6,c-1.1,3.95,-37.5,c+1.1,4.45,13);for(const y of [46.3,53.7])box(-38.55,y-.3,0,-37.45,y+.3,5.5,BR);for(const y of [46.3,53.7])box(-38.62,y-.37,5.5,-37.38,y+.37,5.66,32)}
 // ---------- the service yard: Mr. Briggs's workshop, the coal bunkers, the log pile, a wheelbarrow ----------
 {const x0=-64.5,x1=-56,y0=30.5,y1=37.5,H=3.0,ym=(y0+y1)/2;box(x0-.08,y0-.08,0,x1+.08,y1+.08,.4,BR);for(const [ax,pos,dir,a,b] of [['x',x1,1,y0,y1],['x',x0,-1,y0,y1],['y',y0,-1,x0,x1],['y',y1,1,x0,x1]])panel(ax,pos,dir,0,a,b,.4,H,13,[0,H,b-a,0]);
  grQ([x0-.3,y0-.3,H-.02],[x1+.3,y0-.3,H-.02],[x1+.3,ym,H+1.8],[x0-.3,ym,H+1.8],36,[0,-1,1]);grQ([x1+.3,y1+.3,H-.02],[x0-.3,y1+.3,H-.02],[x0-.3,ym,H+1.8],[x1+.3,ym,H+1.8],36,[0,1,1]);
  for(const x of [x0,x1]){grQ([x,y0,H],[x,y1,H],[x,ym,H+1.8],[x,ym,H+1.8],13,[x<-60?-1:1,0,0]);for(const s of [-1,1])rod([x+(x<-60?-.32:.32),ym+s*(y1-y0)/2+s*.3,H-.04],[x+(x<-60?-.32:.32),ym,H+1.86],.06,13)}
  for(const x of [x0,x1])for(const y of [y0,y1])box(x-.08,y-.08,.4,x+.08,y+.08,H,13);swin('x',x1,1,32.3,1.0,1.4,1.1,1,7);swin('x',x1,1,36.6,1.0,1.0,1.1,0,9);grDoor('x',x1,1,34.6,1.4,1.9,{scraper:0});wallLantern('x',x1,1,33.4,2.5);
  prism(-62,36.2,.1,.1,H+.5,H+2.9,8,44);prism(-62,36.2,.16,.16,H+2.9,H+3.1,8,44);box(x1+.01,31.7,.95,x1+.3,32.9,1.05,13);block(x0,y0,x1,y1,.2,H)}
 for(let i=0;i<3;i++){const y=41+i*2.3;box(-65.6,y,0,-63.4,y+2.1,1.2,BR);box(-65.7,y-.05,1.2,-63.3,y+2.15,1.3,13)}block(-65.7,40.95,-63.3,47.95,.15,0);
 for(let i=0;i<14;i++){const z=.14+(i%5)*.27,y=49+(i/5|0)*.6+((i%5)%2)*.3;rod([-65.4,y,z],[-63.2,y,z],.13,41)}block(-65.6,48.7,-63,51,.15,0);
 box(-52,44.2,.25,-51,44.8,.55,44);rod([-51,44.5,.4],[-50.2,44.5,.9],.025,44);prism(-52.1,44.5,.2,.2,0,.4,8,44);
 prism(-55.5,37.9,.36,.4,0,1.0,10,13);prism(-55.5,37.9,.41,.41,.32,.37,10,44);prism(-55.5,37.9,.41,.41,.74,.79,10,44);block(-55.9,37.5,-55.1,38.3,.12,0);
 for(const s of [-1,1])rod([-55.85,30.9+s*.22,0],[-56.02,30.9+s*.22,2.9],.03,13);for(let i=1;i<9;i++){const z=i*.32;rod([-55.85-.0586*z,30.68,z],[-55.85-.0586*z,31.12,z],.018,13)}
 for(const [x,y,a] of [[-57.2,38.1,0],[-57.75,38.15,.3],[-57.45,38.05,1.2]]){const z=a>1?.42:0;prism(x,y,.24,.2,z,z+.42,8,57,a);prism(x,y,.2,.06,z+.42,z+.5,8,57,a)}
 for(let i=0;i<3;i++){const x0=-62+i*3.2;box(x0,52.2,0,x0+3,52.3,.55,13);box(x0,50.9,0,x0+3,51,.35,13);for(const x of [x0,x0+3])box(x-.05,50.9,0,x+.05,52.3,.55,13);
  quad([x0+.05,50.95,.36],[x0+2.95,50.95,.36],[x0+2.95,52.25,.56],[x0+.05,52.25,.56],45,[0,1,1,0]);block(x0,50.9,x0+3,52.3,.12,0)}
 for(const x of [-50.6,-49.4]){rod([x,41.6,0],[x+.25,41.9,.72],.04,13);rod([x,42.2,0],[x+.25,41.9,.72],.04,13)}box(-50.75,41.82,.7,-49,41.98,.82,13);
 // the woodshed: a lean-to on the yard's north wall, logs under it
 {const x0=-60,x1=-53;for(const x of [x0+.1,(x0+x1)/2,x1-.1])box(x-.07,49.1,0,x+.07,49.24,2.1,13);box(x0,49.05,2.05,x1,49.29,2.18,13);quad([x0-.2,48.8,2.12],[x1+.2,48.8,2.12],[x1+.2,53.1,2.7],[x0-.2,53.1,2.7],36,[0,4.3,7.4,0]);
  for(let r=0;r<5;r++)for(let i=0;i<16;i++){const x=x0+.3+i*.42+(r%2)*.2,z=.15+r*.26;if(x<x1-.25)rod([x,49.5,z],[x+.03,52.9,z],.12,41)}block(x0,49,x1,53.3,.15,0)}
 // ---------- the west lawn: a yew hedge along its north side with a gate to the service yard, yews by the walk, benches, two lamps ----------
 hedge(-60.5,28.6,-43.1,29.4,1.7);hedge(-39.4,28.6,-34.5,29.4,1.7);for(const s of [-43.1,-39.4]){box(s-.3,28.7,0,s+.3,29.3,2.1,BR);block(s-.3,28.7,s+.3,29.3,.12,0);box(s-.36,28.64,2.1,s+.36,29.36,2.2,32);lanternBig(s,29,2.2)}
 for(const y of [-10,-1,8,17,26])yew(-43.6,y,1.7);for(const [x,y] of [[-49,-.4],[-55,-.4]])bench('y',-.4,1,x,1.8);
 {const n=lamps.length;ZONE=Z_WEST;lampPost(-43.5,-20,1);lampPost(-43.5,4,1);lampPost(-58.6,3.2,.8);ZONE=Z_QUAD;lamps.length=n}
 // ---------- Whitcombe House: the girls' house across the lawn, two storeys and attics, brick with stone quoins and dressings; two square bays on the lawn front,
 //  a gabled stone porch up two steps between iron railings, dormers in the roof, tall chimneys (the door is shut: the house is not walked yet) ----------
 {const x0=-76.5,x1=-60.5,y0=-12,y1=14,H=7.3,fl=[{z:1.1,w:1.8,h:1.9,tr:1,lit:[1,3]},{z:4.3,w:1.8,h:1.9,tr:1,lit:[0,2,4]}],bays=[-5.6,-1.8,3.8,7.6];
  range('x',x1,1,y0,y1,H,{strings:[3.7],bays,floors:fl,noparapet:1});for(const y of [-9.3,11.3])grBay('x',x1,1,y,3.6,1.3,H-.4,[1.1,4.3],y<0?[1]:[0,1]);
  range('x',x0,-1,y0,y1,H,{strings:[3.7],bays:[-9.5,-5.6,-1.8,3.8,7.6,11.4],floors:[{z:1.1,w:1.8,h:1.9},{z:4.3,w:1.8,h:1.9,lit:[3]}],noparapet:1});
  range('y',y0,-1,x0,x1,H,{strings:[3.7],bays:[-72,-65],floors:fl,noparapet:1});range('y',y1,1,x0,x1,H,{strings:[3.7],bays:[-72,-65],floors:fl,noparapet:1});
  box(x0-.3,y0-.3,H-.12,x1+.3,y1+.3,H,32);roof('x',x1,1,y0,y1,H,16,3.8);gable('x',x1,1,1,6.2,H,3.6);for(const y of [-5.6,7.6])grDormer('x',x1,1,y,1.4,H,3.8,8,y>0);for(const y of [-4,6])grDormer('x',x0,-1,y,1.4,H,3.8,8,0);
  for(const y of [-7,9])chimney(-68.5,y,H+3.2,2.6,3);for(const y of [y0,y1])chimney(-72.5,y+(y<0?.6:-.6),H+1.2,3.4,2);grQuoins(x0,y0,x1,y1,H);
  // the porch: stone piers, a coped gable, the door behind it, two steps, railings either side of them along the lawn front
  for(const s of [-1,1]){box(x1,1+s*1.35-.24,.3,x1+2.2,1+s*1.35+.24,2.9,32);box(x1+1.94,1+s*1.35-.28,.3,x1+2.28,1+s*1.35+.28,.62,32);block(x1,1+s*1.35-.22,x1+2.2,1+s*1.35+.22,.15,0)}box(x1,-.6,2.9,x1+2.3,2.6,3.15,32);
  for(const s of [-1,1])grQ([x1+2.4,1+s*1.8,3.1],[x1,1+s*1.8,3.1],[x1,1,4.4],[x1+2.4,1,4.4],36,[0,s,1]);grQ([x1+2.3,-.8,3.15],[x1+2.3,2.8,3.15],[x1+2.3,1,4.35],[x1+2.3,1,4.35],32,[1,0,0]);
  rod([x1+2.36,-.85,3.12],[x1+2.36,1,4.45],.08,32);rod([x1+2.36,2.85,3.12],[x1+2.36,1,4.45],.08,32);prism(x1+2.36,1,.08,.02,4.42,4.85,4,32);
  mdoor('x',x1,1,1,1.4,1.95);hangLantern(x1+1.1,1,2.4,3.1,0,.9);box(x1,-.3,0,x1+2.3,2.3,.3,32);box(x1+2.3,-.1,0,x1+2.75,2.1,.15,32);
  grRail([x1+1.3,-.75],[x1+1.3,-7.4]);grRail([x1+1.3,2.75],[x1+1.3,9.4]);
  ivy('x',x1,1,-11.6,-11.1,.1,5.6);ivy('x',x1,1,13,13.6,.1,6.4);for(const y of [-3.7,5.7])pipe('x',x1,1,y,0,H);block(x0,y0,x1,y1,.25,H)}
 // ---------- Main's east front (CAMPUS: 1887, plain Georgian; x 34.5, y -35.1..35.1, eaves 12.1): until now nothing stood on this face, which the forecourt looks
 //  straight at. 13 bays of 5.4 m, two white sashes a floor in each, dark shutters and keystones; string courses, a cornice and balustraded parapet; stone pilasters at the
 //  ends and either side of the middle bay; the columned porch over the steps at y 0, the tower behind it; dormers on the slate ----------
 {const X=34.5,y0=-35.1,y1=35.1,H=12.4,bw=5.4,n=lamps.length;
  range('x',X,1,y0,y1,H,{strings:[4.0,7.8]});
  box(X,y0-.3,H-.22,X+.42,y1+.3,H+.12,32);box(X,y0-.25,H+.12,X+.22,y1+.25,H+.9,BR);box(X-.02,y0-.32,H+.9,X+.3,y1+.32,H+1.02,32);
  for(let y=y0+.6;y<y1-.4;y+=.62)if(abs(y)>2.9)box(X+.24,y-.07,H+.18,X+.32,y+.07,H+.88,32);
  const sash=(c,z,h,lit,sd)=>{swin('x',X,1,c,z,1.15,h,lit,sd,3,4);const B=onWall('x',X,1,c);for(const s of [-1,1]){B(0,.07,s*.74,s*1.24,z-.02,z+h+.02,44);for(let i=0;i*.27<h-.2;i++)B(.07,.085,s*.8,s*1.18,z+.1+i*.27,z+.27+i*.27,44)}B(0,.14,-.13,.13,z+h,z+h+.36,32);B(0,.1,-.72,.72,z-.12,z,32)};
  for(let i=0;i<13;i++){const yc=y0+bw*(i+.5);for(const [j,z,h] of [[0,1.25,2.1],[1,5.0,2.1],[2,8.8,1.8]]){if(i===6&&j<2)continue;for(const s of [-1,1])sash(yc+s*1.35,z,h,(i*7+j*5+(s>0?3:0))%9===0,i*6+j*2+(s>0))}}
  for(const y of [y0+.35,y1-.35,-2.7,2.7]){const B=onWall('x',X,1,y);B(0,.14,-.38,.38,.74,H-.22,32)}
  const PX=X+2.7;for(const y of [-2.2,-.75,.75,2.2]){prism(PX,y,.3,.3,.75,.95,4,32,PI/4);prism(PX,y,.26,.26,.95,5.6,10,32,0);prism(PX,y,.34,.34,5.6,5.85,4,32,PI/4)}
  box(X,-2.75,5.85,PX+.35,2.75,6.45,32);grQ([PX+.35,-2.75,6.45],[PX+.35,2.75,6.45],[PX+.35,0,7.9],[PX+.35,0,7.9],32,[1,0,0]);
  for(const s of [-1,1])grQ([X,s*2.95,6.4],[PX+.5,s*2.95,6.4],[PX+.5,0,8.05],[X,0,8.05],36,[0,s,1]);
  box(X,-2.6,0,PX+.4,2.6,.25,32);box(PX+.4,-2.9,0,PX+.85,2.9,.17,32);box(PX+.85,-3.2,0,38.5,3.2,.09,32);
  grDoor('x',X,1,0,1.9,3.0,{});swin('x',X,1,0,3.3,1.7,.55,1,77,5,1);sash(0,8.8,1.8,1,78);
  hangLantern(X+1.6,0,4.9,5.85);
  for(let i=0;i<13;i++){const yc=y0+bw*(i+.5);if(abs(yc)>4.5&&abs(yc)<18)grDormer('x',X,1,yc,1.3,12.5,2.8,6.25,i%4===1)}
  for(const y of [-17.55,17.55])pipe('x',X,1,y,0,H-.3);lamps.length=n}
 // ---------- the forecourt: the founder on his plinth in the turning circle, a stone pier and lantern each side where the avenue begins, benches ----------
 {const cx=49,cy=-5.8,N=32;for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,p=(r,t,z)=>[cx+r*cos(t),cy+r*sin(t),z];const L=6.45*2*PI/N;grQ(p(6.2,a,.15),p(6.2,b,.15),p(6.45,b,.15),p(6.45,a,.15),32,[0,0,1],[0,.25,L,0]);grQ(p(6.45,a,0),p(6.45,b,0),p(6.45,b,.15),p(6.45,a,.15),32,[cos(a),sin(a),0],[0,.15,L,0]);
   grQ(p(5.3,a,.025),p(5.3,b,.025),p(6.2,b,.025),p(6.2,a,.025),101,[0,0,1]);grQ(p(5.22,a,.03),p(5.22,b,.03),p(5.3,b,.03),p(5.3,a,.03),32,[0,0,1],[0,.08,L,0])}
  // clipped box: a ring of close cushions, and eight standard bays with round heads (smooth stacked rings, not cones)
  const ball=(x,y,z,r,hz,s=14,k=7)=>{for(let j=0;j<k;j++){const t0=-PI/2+PI*j/k,t1=-PI/2+PI*(j+1)/k;prism(x,y,max(r*cos(t0),.01),max(r*cos(t1),.01),z+hz*sin(t0),z+hz*sin(t1),s,43,j*.2)}};
  for(let i=0;i<18;i++){const a=i/18*2*PI;ball(cx+2.3*cos(a),cy+2.3*sin(a),.18,.5,.42,12,5)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI,x=cx+4.4*cos(a),y=cy+4.4*sin(a);prism(x,y,.2,.18,0,.32,8,57);prism(x,y,.045,.035,.32,1.05,6,41);ball(x,y,1.42,.44,.44)}
  box(cx-.9,cy-.9,0,cx+.9,cy+.9,.35,32);box(cx-.7,cy-.7,.35,cx+.7,cy+.7,2.1,32);box(cx-.8,cy-.8,2.1,cx+.8,cy+.8,2.3,32);
  box(cx-.42,cy-.32,2.3,cx+.42,cy+.32,2.38,50);for(const s of [-1,1])prism(cx+.02,cy+s*.12,.09,.1,2.38,3.25,8,50);prism(cx+.02,cy,.3,.24,2.62,3.35,10,50);prism(cx,cy,.24,.29,3.35,3.95,10,50);prism(cx,cy,.29,.12,3.95,4.08,10,50);prism(cx,cy,.07,.07,4.08,4.16,8,50);prism(cx+.02,cy,.13,.12,4.16,4.36,8,50);prism(cx+.02,cy,.12,.05,4.36,4.44,8,50);rod([cx,cy-.29,3.92],[cx+.08,cy-.34,3.5],.06,50);rod([cx+.08,cy-.34,3.5],[cx+.32,cy-.3,3.38],.055,50);box(cx+.3,cy-.42,3.22,cx+.46,cy-.18,3.42,50);rod([cx,cy+.29,3.92],[cx+.06,cy+.33,3.4],.06,50);rod([cx+.06,cy+.33,3.4],[cx+.04,cy+.32,3.12],.05,50);box(cx+.72,cy-.36,1.1,cx+.735,cy+.36,1.52,50);
  block(cx-.9,cy-.9,cx+.9,cy+.9,.2,0);for(const y of [-9.9,-1.7]){box(59.5,y-.5,0,60.5,y+.5,2.4,32);box(59.4,y-.6,2.4,60.6,y+.6,2.6,32);box(59.4,y-.6,0,60.6,y+.6,.4,32);lanternBig(60,y,2.6);block(59.5,y-.5,60.5,y+.5,.15,0)}
  for(const y of [-17.5,5.9])bench('y',y,y<0?1:-1,44,1.9);const n=lamps.length;ZONE=Z_FRONT;lampPost(43,-14,1.2);lampPost(43,2.4,1.2);ZONE=Z_QUAD;lamps.length=n}
 // ---------- the avenue: old redwoods close each side of the road, as the lane's are, sword ferns under them, unlit iron lamps every 27 m ----------
 {const sv=seed;seed=4241;for(const s of [-1,1])for(let x=64+rnd()*4;x<250;x+=8+rnd()*4){const y=-5.8+s*(7.4+rnd()*1.6),h=58+rnd()*26;redwood(x,y,h,h*.072+1.3,round(40+h*.22),0,{from:.46+rnd()*.1,seg:6,sides:8,flare:1,stubs:3});
   const r=.16+h*.0155;block(x-r,y-r,x+r,y+r,.2,0)}seed=sv;
  let q=29;const R=()=>(q=(q*16807)%2147483647)/2147483647;late(()=>{for(let i=0;i<260;i++){const s=R()<.5?-1:1,x=62+R()*186,y=-5.8+s*(4.4+R()*5.4);grFern(x,y,R)}});
  const n=lamps.length;for(let x=67;x<240;x+=27){lampPost(x,-10.1,0);lampPost(x+13.5,-1.5,0)}lamps.length=n}
 {const k=OCC.slice(o0).filter(o=>(o[2]-o[0])*(o[3]-o[1])>40&&o[5]>2);OCC.length=o0;OCC.push(...k);window.GR_OCC=[o0,k.length]}
}

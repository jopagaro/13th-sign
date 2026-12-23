// ---------- the chapel (fix-school-2) ----------
// The chapel of 1912 behind the rose window (../../docs/CAMPUS.md: x 8.8..22, y 20..42, wall top 11.6, ridge 19.8), entered from the quad by the oak door at the east end of the
// cloister (11, 23.6). Built in the wing's scene because it shares its frame (campus metres, x east, y north, z up), its painted sheet, its furniture and its daylight.
// Inside: an antechapel under the west gallery (the organ loft over the cloister, the rose window over it), a screen of oak, the choir with collegiate stalls facing each
// other across the aisle, the brass eagle, the sanctuary up two steps with the altar under the great north window; lancets in the side walls where the neighbours' roofs
// let them be (west y 34..41, east y 35..41); a panelled wagon roof, starred over the sanctuary. Its light is measured by chapel-bake.mjs (light-chapel.bin), its glass
// is coloured in the shaders (chapelGLSL below), and wing.js walks it (chFloors, CH_AREAS, chCam). The door's leaves are CHAPEL.leafW / leafE, hung by ../chapel/join.js.
const CHX0=9.2,CHX1=21.6,CHXM=15.4,CHYD=23.6,CHYS=24.0,CHYG=20.3,CHYN=41.6,CHYSC=28.4,CHYSC1=28.8,CHZG=4.9,CHZGU=4.45,CHZP=11.2,CHVR=6.2,
 CHZC=.15,CHST1=37.4,CHST2=37.9,CHRAIL=38.55,CHDX=11,CHDW=1.7,CHDZS=1.9,CHDTOP=CHDZS+rise(1.7),
 CHSX=13.43,CHSG=.26,CHSR=.175,CHSN=28,CHSY0=24.05,CHSY1=25.15,CHSXT=CHSX+(CHSN-1)*CHSG,CHSW=CHSX+13*CHSG,
 CHWW=[34.9,37.5,40.1],CHWE=[36.6,39.4],CHLW=1.3,CHLS=5.6,CHLP=9.6,CHNX=15.4,CHNW=6.0,CHNS=5.4,CHNP=11.2,CHRZ=10.9,CHRR=2.1,
 CHRIB=[24.0,28.4,31.7,35.0,38.3],CHSTY=[29.05,37.2],CHFLAMES=[],CHLAMPS=[];
const chV=x=>CHZP+CHVR*sqrt(max(0,1-((x-CHXM)/CHVR)**2));                 // the wagon roof over x
const chIn=(x,y)=>x>CHX0-.4&&x<CHX1+.4&&y>CHYG-.6&&y<CHYN+.4;                // in the chapel's footprint (walls included)
// a quad with its own uv at each corner
function chQ(a,b,c,d,m,ua,ub,uc,ud){a=tp(a);b=tp(b);c=tp(c);d=tp(d);const n=norm(cross(sub(b,a),sub(d,a))),P=[a,b,c,d],U=[ua,ub,uc,ud];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
// oak panels (the shader's k 44) on a wall: w x h, uv sized so that each panel is 0.46 x 0.69 m
const chPanel=(ax,pos,dir,d,a0,a1,z0,z1)=>panel(ax,pos,dir,d,a0,a1,z0,z1,44,[0,1-(z1-z0)/2.08,(a1-a0)/.92,1]);
// the top of an end wall, from z up to the wagon roof, in strips
function chTop(pos,dir,a0,a1,z){const n=max(1,Math.ceil((a1-a0)/.35));for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,za=chV(a),zb=chV(b);if(max(za,zb)>z+.002)quad([a,pos,z],[b,pos,z],[b,pos,max(z,zb)],[a,pos,max(z,za)],50)}}
// the two side faces of an opening through a wall th thick, at t (along the wall), z0..z1
function chJamb(ax,pos,dir,t,th,z0,z1,m=57){const P=P3(ax,pos,dir);quad(P(t,0,z0),P(t,-th,z0),P(t,-th,z1),P(t,0,z1),m)}
// a pointed lancet of two lights: splayed stone, a sill, the head, a ring moulding inside, glass at the back, a mullion and a quatrefoil
function chLancet(ax,pos,dir,c,W,zs,zp,th=.45,top=CHZP){const h=W/2,P=P3(ax,pos,dir),g=-th+.12,ap=zp+rise(W);
 for(const s of [-1,1])chJamb(ax,pos,dir,c+s*h,th,zs,zp);archWall(ax,pos,dir,c,W,zp,top,th,50,57);
 quad(P(c-h-.05,.08,zs-.32),P(c+h+.05,.08,zs-.32),P(c+h,g,zs),P(c-h,g,zs),57);quad(P(c-h-.05,0,zs-.32),P(c+h+.05,0,zs-.32),P(c+h+.05,.08,zs-.32),P(c-h-.05,.08,zs-.32),57);
 archRing(ax,pos,dir,c,W,zs,zp,.14,.07,57);archRing(ax,pos,dir,c,W+.36,zs-.3,zp,.07,.1,57);
 panel(ax,pos,dir,g-.03,c-h,c+h,zs,ap+.02,37);
 const B=onWall(ax,pos,dir,c);B(g,g+.13,-.05,.05,zs,zp+.12,57);for(const s of [-1,1])archRing(ax,pos+dir*g,dir,c+s*h/2,h-.1,zp,zp,.05,.12,57,.25);
 ringFrame(ax,pos+dir*g,dir,c,zp+rise(W)*.62,.2,.04,.12,57,18)}

// ---------- the walls ----------
// west and east: ashlar, the lancets in the stretches clear of the north range (to y 33) and of Main (to y 35); the gallery's level over the cloister
{const H=c=>[c-CHLW/2,c+CHLW/2,[[CHLS,CHZP]]];
 wallH('x',CHX0,1,CHYG,CHYN,CHZGU,CHZP,[[26.7,27.7,[[CHZGU,7.35]]],...CHWW.map(H)],50);          // (26.7..27.7: the door to the Long Room, longroom.js)panel('x',CHX0,1,0,CHYS,CHYN,0,CHZGU,50);
 wallH('x',CHX1,-1,CHYG,CHYN,CHZGU,CHZP,CHWE.map(H),50);panel('x',CHX1,-1,0,CHYS,CHYN,0,CHZGU,50);
 for(const c of CHWW)chLancet('x',CHX0,1,c,CHLW,CHLS,CHLP);for(const c of CHWE)chLancet('x',CHX1,-1,c,CHLW,CHLS,CHLP);
 // a string course under the windows, all round; the wall plate, moulded oak with gilt cresting, where the roof springs
 for(const [ax,pos,dir,a0,a1] of [['x',CHX0,1,CHYG,CHYN],['x',CHX1,-1,CHYG,CHYN]]){const B=onWall(ax,pos,dir,0);for(const [p,q] of ax==='x'&&dir>0?[[a0,26.45],[27.95,a1]]:[[a0,a1]]){B(0,.09,p,q,5.12,5.26,57);B(0,.05,p,q,5.04,5.12,57)}
  B(0,.3,a0,a1,CHZP-.32,CHZP-.02,13);B(0,.22,a0,a1,CHZP-.46,CHZP-.32,13);B(0,.36,a0,a1,CHZP-.02,CHZP+.06,13);for(let t=a0+.08;t<a1-.1;t+=.3)B(.26,.34,t,t+.12,CHZP+.06,CHZP+.2,83)}}
// south, on the ground: the inside of the cloister's back wall, with the door at x 11
{const P=P3('y',CHYS,1),h=CHDW/2,th=CHYS-CHYD;panel('y',CHYS,1,0,CHX0,CHDX-h,0,CHZGU,50);panel('y',CHYS,1,0,CHDX+h,CHX1,0,CHZGU,50);
 archWall('y',CHYS,1,CHDX,CHDW,CHDZS,CHZGU,th,50,57);for(const s of [-1,1])chJamb('y',CHYS,1,CHDX+s*h,th,0,CHDZS);pz(.004,CHDX-h,CHYD,CHDX+h,CHYS,57);
 archRing('y',CHYS,1,CHDX,CHDW,0,CHDZS,.16,.08,57);archRing('y',CHYS,1,CHDX,CHDW+.4,0,CHDZS,.06,.12,57);onWall('y',CHYS,1,CHDX)(0,.12,-1.2,1.2,CHDTOP+.32,CHDTOP+.44,57)}
// south, over the gallery: the gable with the rose (centre z 10.9, radius 2.1, as the quad sees it), three small lancets under it and one high in the point
{const y=CHYG,R=CHRR,x0=CHXM-2.2,x1=CHXM+2.2,z0=CHRZ-2.2,z1=CHRZ+2.2,P=P3('y',y,1),SL=[13.5,15.4,17.3];
 wallH('y',y,1,CHX0,CHX1,CHZGU,z0,SL.map(c=>[c-.525,c+.525,[[5.6,z0]]]),50);for(const c of SL){archWall('y',y,1,c,1.05,6.7,z0,.4,50,57);for(const s of [-1,1])chJamb('y',y,1,c+s*.525,.4,5.6,6.7);
  quad(P(c-.55,.05,5.35),P(c+.55,.05,5.35),P(c+.525,-.28,5.6),P(c-.525,-.28,5.6),57);panel('y',y,1,-.3,c-.525,c+.525,5.6,6.7+rise(1.05),37);archRing('y',y,1,c,1.05,5.6,6.7,.1,.06,57)}
 panel('y',y,1,0,CHX0,x0,z0,CHZP,50);panel('y',y,1,0,x1,CHX1,z0,CHZP,50);chTop(y,1,CHX0,x0,CHZP);chTop(y,1,x1,CHX1,CHZP);
 // the square round the rose, filled to its circle; the reveal; the glass; the tracery: three rings, eight spokes, sixteen small ones
 const n=32,sq=a=>{const c=cos(a),s=sin(a),k=2.2/max(abs(c),abs(s));return [CHXM+c*k,CHRZ+s*k]};
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=sq(a),B=sq(b);quad(P(CHXM+R*cos(a),0,CHRZ+R*sin(a)),P(CHXM+R*cos(b),0,CHRZ+R*sin(b)),P(B[0],0,B[1]),P(A[0],0,A[1]),50);
  quad(P(CHXM+R*cos(a),0,CHRZ+R*sin(a)),P(CHXM+R*cos(b),0,CHRZ+R*sin(b)),P(CHXM+R*cos(b),-.4,CHRZ+R*sin(b)),P(CHXM+R*cos(a),-.4,CHRZ+R*sin(a)),57);
  for(const q of [[CHXM,y-.3,CHRZ],[CHXM+R*cos(a),y-.3,CHRZ+R*sin(a)],[CHXM+R*cos(b),y-.3,CHRZ+R*sin(b)]])vtx(q,[0,1,0],0,0,37)}
 for(const [r,wd,dp] of [[R-.06,.1,.16],[1.38,.06,.14],[.5,.07,.14]])ringFrame('y',y-.3,1,CHXM,CHRZ,r-wd/2,wd,dp,57,r>1?40:20);ringFrame('y',y,1,CHXM,CHRZ,R,.22,.1,57,40);ringFrame('y',y,1,CHXM,CHRZ,R+.22,.06,.15,57,40);
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;rod([CHXM+.53*cos(a),y-.24,CHRZ+.53*sin(a)],[CHXM+2.02*cos(a),y-.24,CHRZ+2.02*sin(a)],.045,57,null,5)}
 for(let i=0;i<16;i++){const a=i/16*2*PI;rod([CHXM+1.4*cos(a),y-.24,CHRZ+1.4*sin(a)],[CHXM+2.02*cos(a),y-.24,CHRZ+2.02*sin(a)],.03,57,null,4)}
 panel('y',y,1,0,x0,x1,z1,13.1,50);
 // over the rose: the wall to the roof, with the small light in the point
 const tw=.45;panel('y',y,1,0,x0,CHXM-tw,13.1,CHZP+2,50);panel('y',y,1,0,CHXM+tw,x1,13.1,CHZP+2,50);chTop(y,1,x0,CHXM-tw,CHZP+2);chTop(y,1,CHXM+tw,x1,CHZP+2);panel('y',y,1,0,CHXM-tw,CHXM+tw,13.1,15.0,50);
 archWall('y',y,1,CHXM,.9,16.2,chV(CHXM-tw)+.02,.4,50,57);for(const s of [-1,1])chJamb('y',y,1,CHXM+s*tw,.4,15.0,16.2);panel('y',y,1,-.3,CHXM-tw,CHXM+tw,15.0,16.2+rise(.9),37);pz(15.0,CHXM-tw,y-.4,CHXM+tw,y,57)}
// north: the great window over the altar, five lights, two transoms, the lights carried up into the head
{const y=CHYN,c=CHNX,W=CHNW,h=W/2,zs=CHNS,zp=CHNP,th=.5,P=P3('y',y,-1),ap=zp+rise(W),zt=chV(c-h)+.01,g=-th+.12;
 panel('y',y,-1,0,CHX0,CHX1,0,zs,50);panel('y',y,-1,0,CHX0,c-h,zs,CHZP,50);panel('y',y,-1,0,c+h,CHX1,zs,CHZP,50);chTop(y,-1,CHX0,c-h,CHZP);chTop(y,-1,c+h,CHX1,CHZP);
 archWall('y',y,-1,c,W,zp,zt,th,50,57);chTop(y,-1,c-h,c+h,zt);for(const s of [-1,1])chJamb('y',y,-1,c+s*h,th,zs,zp);
 quad(P(c-h-.05,.06,zs-.4),P(c+h+.05,.06,zs-.4),P(c+h,g,zs),P(c-h,g,zs),57);archRing('y',y,-1,c,W,zs,zp,.2,.08,57);archRing('y',y,-1,c,W+.5,zs-.4,zp,.08,.12,57);
 panel('y',y,-1,g-.03,c-h,c+h,zs,ap+.02,37);
 const arc=u=>{const cc=.25*W,R=h+cc,v=abs(u)+cc;return v<R?zp+sqrt(R*R-v*v):zp};
 const B=onWall('y',y,-1,c);for(const u of [-1.8,-.6,.6,1.8])B(g,g+.16,u-.065,u+.065,zs,arc(u)-.02,57);
 for(const z of [9.72,13.0]){for(let i=0;i<5;i++){const u=-2.4+i*1.2;if(arc(abs(u)+.6)>z+.06)B(g,g+.14,u-.6,u+.6,z-.06,z+.06,57)}}
 for(let i=0;i<5;i++){const u=-2.4+i*1.2;for(const z of [9.66,12.94])if(arc(abs(u)+.6)>z+.06)archRing('y',y+g,-1,c+u,1.07,z-.8,z-.8,.05,.13,57,.3)}
 ringFrame('y',y+g,-1,c,zp+2.75,.7,.06,.14,57,28);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ringFrame('y',y+g,-1,c+.33*cos(a),zp+2.75+.33*sin(a),.3,.04,.12,57,16)}}

// ---------- the floors: flags in the antechapel, encaustic tiles in the choir, steps up to the sanctuary ----------
pz(0,CHX0,CHYS,CHX1,CHYSC,55);
pz(CHZC,CHX0,CHYSC,CHX1,CHST1,80);box(CHX0,CHYSC-.02,0,CHX1,CHYSC+.06,CHZC,57);
box(CHX0,CHST1,0,CHX1,CHST2,.3,57);pz(.3,CHX0,CHST1,CHX1,CHST2,80);box(CHX0,CHST1-.03,.27,CHX1,CHST1+.04,.3,56);
box(CHX0,CHST2,0,CHX1,CHYN,.45,57);pz(.45,CHX0,CHST2,CHX1,CHYN,80);box(CHX0,CHST2-.03,.42,CHX1,CHST2+.04,.45,56);
// the footpace of the altar
box(13.0,39.85,.45,17.8,CHYN,.6,57);pz(.6,13.0,39.85,17.8,CHYN,80);box(12.97,39.82,.57,17.83,39.9,.6,56);
// the red runner up the aisle
pz(CHZC+.006,14.75,CHYSC1+.1,16.05,CHST1-.05,34,C(1));pz(.306,14.75,CHST1+.05,16.05,CHST2-.03,34,C(1));pz(.456,14.75,CHST2+.05,16.05,CHRAIL-.3,34,C(1));

// ---------- the roof: a panelled wagon roof on arch-braced trusses, a boss at every crossing, the bay over the altar painted blue and starred ----------
{const N=14,X=i=>CHXM+CHVR*cos(PI*i/N),Z=i=>CHZP+CHVR*sin(PI*i/N),S=i=>CHVR*PI*i/N;
 for(let i=0;i<N;i++)chQ([X(i),CHYG,Z(i)],[X(i+1),CHYG,Z(i+1)],[X(i+1),CHYN,Z(i+1)],[X(i),CHYN,Z(i)],82,[S(i),0],[S(i+1),0],[S(i+1),1],[S(i),1]);
 const r=(i,d)=>[CHXM+(CHVR-d)*cos(PI*i/N),CHZP+(CHVR-d)*sin(PI*i/N)];
 // the ribs across, at each truss: oak, square in section, down the walls as posts on stone corbels, with a curved brace
 for(const y of CHRIB){for(let i=0;i<N;i++){const [a,b]=[r(i,0),r(i+1,0)],[c,d]=[r(i,.26),r(i+1,.26)];for(const e of [-.12,.12])quad([a[0],y+e,a[1]],[b[0],y+e,b[1]],[d[0],y+e,d[1]],[c[0],y+e,c[1]],13);quad([c[0],y-.12,c[1]],[d[0],y-.12,d[1]],[d[0],y+.12,d[1]],[c[0],y+.12,c[1]],13)}
  for(const [x,s] of [[CHX0,1],[CHX1,-1]]){box(x,y-.12,8.3,x+s*.22,y+.12,CHZP,13);const B=onWall('x',x,s,y);B(0,.3,-.16,.16,7.95,8.3,57);B(0,.22,-.13,.13,7.7,7.95,57);B(0,.12,-.1,.1,7.45,7.7,57);
   const p0=[x+s*.22,8.9],p1=[x+s*.45,12.9],p2=r(s>0?11.2:2.8,.26),bz=t=>[mix(mix(p0[0],p1[0],t),mix(p1[0],p2[0],t),t),mix(mix(p0[1],p1[1],t),mix(p1[1],p2[1],t),t)];
   for(let k=0;k<7;k++){const a=bz(k/7),b=bz((k+1)/7);box(min(a[0],b[0])-.05,y-.07,min(a[1],b[1])-.05,max(a[0],b[0])+.05,y+.07,max(a[1],b[1])+.05,13)}}}
 // purlins along, and gilt bosses where they cross the trusses
 for(let i=1;i<N;i++){const [a,b]=[r(i,0),r(i,.12)],t=[-sin(PI*i/N),cos(PI*i/N)];for(const e of [-.05,.05])quad([a[0]+t[0]*e,CHYG,a[1]+t[1]*e],[a[0]+t[0]*e,CHYN,a[1]+t[1]*e],[b[0]+t[0]*e,CHYN,b[1]+t[1]*e],[b[0]+t[0]*e,CHYG,b[1]+t[1]*e],13);
  quad([b[0]-t[0]*.05,CHYG,b[1]-t[1]*.05],[b[0]-t[0]*.05,CHYN,b[1]-t[1]*.05],[b[0]+t[0]*.05,CHYN,b[1]+t[1]*.05],[b[0]+t[0]*.05,CHYG,b[1]+t[1]*.05],13);
  for(const y of CHRIB){const q=r(i,.3);ball([q[0],y,q[1]],[.11,.11,.11],83,null,0,4,8)}}}

// ---------- the gallery over the cloister: oak boards on the floor, a coffered ceiling under it, a panelled front with gilt cresting ----------
{const Z=CHZG,U=CHZGU,a=CHSW,b=CHSXT;
 for(const [x0,y0,x1,y1] of [[CHX0,CHYG,a,CHYSC],[a,CHYG,b,CHSY0],[a,CHSY1,b,CHYSC],[b,CHYG,CHX1,CHYSC]]){pz(Z,x0,y0,x1,y1,65)}
 for(const [x0,y0,x1,y1] of [[CHX0,CHYS,a,CHYSC],[a,CHSY1,b,CHYSC],[b,CHYS,CHX1,CHYSC]])down(U,x0,y0,x1,y1,13);
 // the edges of the stairwell, and the beams under the floor, coffers between them
 box(a-.06,CHSY0,U-.12,a,CHSY1,Z,13);box(a,CHSY1,U-.12,b,CHSY1+.06,Z,13);box(b,CHSY0,U-.02,b+.06,CHSY1,Z,13);
 for(const x of [10.8,12.4,14.0,15.6,17.2,18.8,20.4])box(x-.11,x>a&&x<b?CHSY1:CHYS,U-.3,x+.11,CHYSC,U,13);for(const y of [25.8,27.2])box(CHX0,y-.1,U-.22,CHX1,y+.1,U,13);
 // the front, over the screen: a fascia, panelled parapet, a moulded rail, gilt cresting
 box(CHX0,CHYSC-.12,U-.18,CHX1,CHYSC+.06,Z+.02,13);box(CHX0,CHYSC+.03,U-.3,CHX1,CHYSC+.1,U-.12,83);
 chPanel('y',CHYSC+.06,1,0,CHX0,CHX1,Z,Z+1.0);chPanel('y',CHYSC-.02,-1,0,CHX0,CHX1,Z,Z+1.0);box(CHX0,CHYSC-.02,Z,CHX1,CHYSC+.06,Z+.04,13);
 box(CHX0,CHYSC-.08,Z+1.0,CHX1,CHYSC+.12,Z+1.08,13);for(let x=CHX0+.1;x<CHX1-.1;x+=.24)box(x,CHYSC-.01,Z+1.08,x+.1,CHYSC+.05,Z+1.24,83);
 for(let x=CHX0+.6;x<CHX1-.3;x+=1.2){box(x-.05,CHYSC+.06,Z,x+.05,CHYSC+.12,Z+1.0,13);lathe(x,CHYSC+.05,[[Z+1.08,.06],[Z+1.3,.05],[Z+1.32,.07],[Z+1.5,0]],13,null,6)}}

// ---------- the screen under it: oak, a dado of linenfold, open traceried bays, the arch into the choir ----------
{const y0=CHYSC,y1=CHYSC1,th=y1-y0,Z=CHZGU-.18,AW=2.4,AS=2.55,ac=CHXM,bays=[9.85,11.1,12.35,13.6,17.2,18.45,19.7,20.95],bw=.86,bs=3.05,bz=1.3,P=P3('y',y0,-1);
 const H=[...bays.slice(0,4).map(c=>[c-bw/2,c+bw/2,[[bz,bs]]]),[ac-AW/2,ac+AW/2,[[0,AS]]],...bays.slice(4).map(c=>[c-bw/2,c+bw/2,[[bz,bs]]])];
 wallH('y',y0,-1,CHX0,CHX1,0,Z,H,13);wallH('y',y1,1,CHX0,CHX1,0,Z,H,13);
 for(const c of bays){archWall('y',y0,-1,c,bw,bs,Z,-th,13,13);for(const s of [-1,1])chJamb('y',y0,-1,c+s*bw/2,-th,bz,bs,13);pz(bz,c-bw/2,y0,c+bw/2,y1,13);
  box(c-.03,y0+.16,bz,c+.03,y1-.16,bs+.2,13);for(const s of [-1,1])archRing('y',y0+.2,-1,c+s*bw/4,bw/2-.04,bs,bs,.03,.05,13);archRing('y',y0,-1,c,bw,bz,bs,.04,.05,83);
  for(const [yy,d] of [[y0,-1],[y1,1]]){chPanel('y',yy,d,.012,c-bw/2,c+bw/2,.18,bz-.08)}}
 archWall('y',y0,-1,ac,AW,AS,Z,-th,13,13);for(const s of [-1,1])chJamb('y',y0,-1,ac+s*AW/2,-th,0,AS,13);for(const [yy,d] of [[y0,-1],[y1,1]]){archRing('y',yy,d,ac,AW,0,AS,.12,.07,13);archRing('y',yy,d,ac,AW+.24,AS-.3,AS,.04,.09,83)}
 for(const [yy,d] of [[y0,-1],[y1,1]]){const B=onWall('y',yy,d,0);B(0,.06,CHX0,CHX1,0,.18,13);B(0,.05,CHX0,ac-AW/2,bz-.08,bz,13);B(0,.05,ac+AW/2,CHX1,bz-.08,bz,13);B(0,.08,CHX0,CHX1,Z-.24,Z-.12,13);B(0,.04,CHX0,CHX1,Z-.34,Z-.24,83)}}

// ---------- the stair to the gallery, along the south wall: oak treads, a closed string, a panelled spandrel, an iron balustrade with an oak rail ----------
{const zn=x=>CHSR*((x-CHSX)/CHSG+1);
 for(let i=1;i<CHSN;i++){const x0=CHSX+(i-1)*CHSG,z=i*CHSR;box(x0-.03,CHSY0,z-.04,x0+CHSG,CHSY1,z,13);px(x0,-1,CHSY0,CHSY1,z-CHSR,z-.04,13)}px(CHSXT,-1,CHSY0,CHSY1,CHZG-CHSR,CHZG-.04,13);
 const a=CHSX-.05,b=CHSXT;for(const y of [CHSY1,CHSY1+.045])quad([a,y,0],[b,y,zn(b)-.42],[b,y,zn(b)+.07],[a,y,zn(a)+.07],13);quad([a,CHSY1,zn(a)+.07],[b,CHSY1,zn(b)+.07],[b,CHSY1+.045,zn(b)+.07],[a,CHSY1+.045,zn(a)+.07],13);
 // the spandrel under it, panelled, with a small door into the space under the stair
 chQ([a+.02,CHSY1+.02,0],[b,CHSY1+.02,0],[b,CHSY1+.02,zn(b)-.42],[a+.02,CHSY1+.02,.02],44,[0,1],[(b-a)/.92,1],[(b-a)/.92,1-(zn(b)-.42)/2.08],[0,1]);
 px(b,1,CHSY0,CHSY1,0,CHZGU-.14,44,[0,1-(CHZGU-.14)/2.08,1.2,1]);
 quad([a-.2,CHSY0+.02,0],[b,CHSY0+.02,zn(b)-.3],[b,CHSY0+.02,zn(b)+.12],[a-.2,CHSY0+.02,.22],13);
 {const p=[CHSX,CHSY0+.075,zn(CHSX)+.86],q=[CHSXT,CHSY0+.075,CHZG+.9];rod(p,q,.024,13,null,8);for(let i=0;i<=5;i++){const r=p.map((v,k)=>mix(v,q[k],(i+.1)/5.2));rod(r,[r[0],CHSY0,r[2]-.05],.008,5,null,5)}}
 railing(CHSX+.1,CHSY1+.04,zn(CHSX+.1)-CHSR*.5,CHSXT-.04,CHSY1+.04,CHZG-.02,40);newel(CHSX-.04,CHSY1+.04,0,1.1);newel(CHSXT,CHSY1+.04,CHZG);
 // round the stairwell on the gallery
 railing(CHSW+.06,CHSY1+.04,CHZG,CHSXT-.06,CHSY1+.04,CHZG,16);railing(CHSW-.04,CHSY0+.05,CHZG,CHSW-.04,CHSY1,CHZG,5);newel(CHSW-.04,CHSY1+.04,CHZG);}

// ---------- the organ: two cases on the gallery either side of the rose, their pipes to the nave; the console between them ----------
function chPipe(x,y,z0,z1,r,m=85){lathe(x,y,[[z0,0],[z0,r*.25],[z0+.28,r],[z1,r],[z1,r*.92],[z1-.01,0]],m,null,10);quad([x-r*.55,y+r*1.02,z0+.33],[x+r*.55,y+r*1.02,z0+.33],[x+r*.45,y+r*1.02,z0+.33+r*1.1],[x-r*.45,y+r*1.02,z0+.33+r*1.1],29);
 lathe(x,y,[[z0+.26,r*1.06],[z0+.31,r*1.06]],83,null,10)}
for(const [x0,x1] of [[CHX0,12.5],[18.3,CHX1]]){const y0=CHYG,y1=22.7,Z=CHZG,zc=7.3,xm=(x0+x1)/2,w=x1-x0;
 box(x0,y0,Z,x1,y1,zc,13);chPanel('y',y1,1,.005,x0+.1,x1-.1,Z+.15,zc-.25);for(const x of [x0,x1])chPanel('x',x,x===x0?1:-1,.005,y0+.1,y1-.1,Z+.15,zc-.25);
 box(x0-.06,y0,zc,x1+.06,y1+.1,zc+.18,13);box(x0-.1,y0,zc+.18,x1+.1,y1+.16,zc+.3,83);
 // three flats of pipes in the front, the middle tower standing forward; carved and gilt shades over their tops; a cornice and pinnacles
 const tower=[[xm,.42,11.3,7]],flats=[[x0+.18,xm-.5,10.2,8.6,6],[xm+.5,x1-.18,8.6,10.2,6]];
 for(const [c,hw,top,n] of tower){for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,x=c+t*hw,yy=y1+.02+.3*(1-t*t),h=top-1.1*t*t;chPipe(x,yy,zc+.3,h,.085)}box(c-hw-.12,y1-.1,10.2,c+hw+.12,y1+.42,10.45,83);box(c-hw-.18,y0,top+.05,c+hw+.18,y1+.42,top+.25,13);
  for(const s of [-1,1])lathe(c+s*(hw+.12),y1+.1,[[zc+.3,.08],[top+.25,.08],[top+.4,.12],[top+.9,0]],83,null,8)}
 for(const [a,b,ha,hb,n] of flats){for(let i=0;i<n;i++){const t=i/(n-1),x=mix(a,b,t)+.06*(t-.5),h=mix(ha,hb,t);chPipe(x,y1-.02,zc+.3,h,.065)}const ht=max(ha,hb);quad([a-.08,y1+.08,ha-.25],[b+.08,y1+.08,hb-.25],[b+.08,y1+.08,hb+.05],[a-.08,y1+.08,ha+.05],83);
  box(a-.08,y0,ht+.12,b+.08,y1+.1,ht+.3,13)}
 // the case behind the pipes, up to the cornice
 box(x0,y0,zc+.3,x1,y0+.4,11.0,13);for(const x of [x0,x1])box(x-.06,y0,zc,x+.06,y1+.1,11.0,13);box(x0-.12,y0,11.0,x1+.12,y1+.2,11.25,13);for(const x of [x0+.1,x1-.1])lathe(x,y1+.05,[[11.25,.09],[11.6,.07],[11.7,.11],[12.3,0]],83,null,8)}
// the console: a tall oak case, two manuals, stop jambs, a music desk with a lamp, the bench
{const x=CHXM,y=26.95,Z=CHZG;box(x-.75,y,Z,x+.75,y+.55,Z+1.35,13);chPanel('y',y+.55,1,.005,x-.7,x+.7,Z+.1,Z+1.25);box(x-.7,y-.32,Z+.72,x+.7,y,Z+.78,13);
 for(const [z,dy] of [[.8,-.3],[.9,-.2]]){box(x-.55,y+dy,Z+z,x+.55,y+dy+.14,Z+z+.03,16);for(let i=0;i<22;i++){if([1,3,6,8,10].includes(i%12%7?i%7:-1))continue;box(x-.53+i*.048,y+dy+.04,Z+z+.03,x-.53+i*.048+.022,y+dy+.12,Z+z+.045,29)}}
 for(const s of [-1,1]){box(x+s*.6-.08,y-.2,Z+.85,x+s*.6+.08,y,Z+1.3,13);for(let i=0;i<8;i++)ball([x+s*.6,y-.21,Z+.92+i*.05],.016,i%3?16:5,null,0,3,6)}
 box(x-.4,y-.05,Z+1.0,x+.4,y,Z+1.42,13);py(y-.055,-1,x-.32,x+.32,Z+1.06,Z+1.36,35,C(5));lathe(x+.3,y-.02,[[Z+1.42,.01],[Z+1.6,.01]],5,null,5);ball([x+.3,y-.1,Z+1.6],[.06,.08,.03],5,null,0,4,8);
 box(x-.6,y-.85,Z,x+.6,y-.55,Z+.5,13);CHLAMPS.push([[x+.3,y-.15,Z+1.5],.12]);BOXES.push([x-.95,y-1.05,x+.95,y+.75,Z],[CHX0-.2,CHYG-.2,12.75,22.95,Z],[18.05,CHYG-.2,CHX1+.2,22.95,Z])}

// a brass candlestick with its candle on a desk at z; its flame is a glow (wing.js) at z + .36
function chCandle(x,y,z){lathe(x,y,[[z,0],[z,.045],[z+.015,.045],[z+.03,.016],[z+.17,.013],[z+.18,.032],[z+.2,.028],[z+.2,0]],5,null,8);lathe(x,y,[[z+.2,.011],[z+.33,.011],[z+.335,0]],86,null,6)}
// ---------- the stalls: two ranks each side facing across the aisle, panelled backs under a canopy with gilt cresting and pinnacles, desks with a candle at every
// other seat, red cushions, bench ends with poppyheads ----------
for(const s of [1,-1]){const X=u=>s>0?CHX0+u:CHX1-u,[y0,y1]=CHSTY,n=12,sp=(y1-y0)/n,Z=CHZC,ax='x',wall=s>0?CHX0:CHX1;
 const BX=(u0,u1,za,zb,ya,yb,m,uv)=>box(X(u0),ya,za,X(u1),yb,zb,m,uv);
 // the back rank: platform, seats, arms, panelled back, canopy, cresting
 BX(0,1.35,Z,.45,y0,y1,13);px(X(1.35),s,y0,y1,Z,.45,44,[0,1-.3/2.08,(y1-y0)/.92,1]);
 chPanel(ax,wall,s,.04,y0,y1,.45,3.3);BX(.04,.1,.45,3.3,y0-.04,y0,13);BX(.04,.1,.45,3.3,y1,y1+.04,13);
 BX(0,1.0,3.3,3.42,y0,y1,13);BX(.92,1.02,2.85,3.48,y0,y1,13);BX(.9,1.04,3.48,3.56,y0,y1,13);for(let y=y0+.06;y<y1-.08;y+=.16)BX(.94,1.0,3.56,3.7,y,y+.08,83);
 for(let i=0;i<n;i++){const ya=y0+i*sp,yc=ya+sp/2;archRing(ax,X(.97),s,yc,sp-.08,2.85,2.85,.03,.05,83,.3);BX(.36,.82,.86,.9,ya+.04,ya+sp-.04,13);BX(.38,.8,.9,.97,ya+.06,ya+sp-.06,45,C(1));
  BX(.25,.85,.45,1.12,ya-.03,ya+.03,13);ball([X(.85),ya,1.14],[.05,.05,.035],13,null,0,4,6)}
 for(let i=0;i<=n;i++){const y=y0+i*sp;BX(.96,1.04,3.3,3.48,y-.05,y+.05,13);lathe(X(1.0),y,[[3.56,.05],[3.9,.04],[3.94,.06],[4.25,0]],13,null,6);ball([X(1.0),y,4.27],.03,83,null,0,3,6)}
 // the back rank's desk, which is the front rank's back; the front rank's seats; its desk and the linenfold front to the aisle
 BX(1.3,1.36,.45,1.36,y0,y1,13);quad([X(.98),y0,1.3],[X(.98),y1,1.3],[X(1.36),y1,1.38],[X(1.36),y0,1.38],13);BX(.98,1.36,1.24,1.3,y0,y1,13);
 px(X(1.36),s,y0,y1,Z,1.38,44,[0,1-(1.38-Z)/2.08,(y1-y0)/.92,1]);
 for(let i=0;i<n;i++){const ya=y0+i*sp;BX(1.42,1.86,.58,.62,ya+.04,ya+sp-.04,13);BX(1.44,1.84,.62,.69,ya+.06,ya+sp-.06,45,C(1));BX(1.36,1.9,Z,.98,ya-.03,ya+.03,13)}
 BX(2.55,2.6,Z,1.12,y0,y1,13);px(X(2.6),s,y0,y1,Z,1.12,44,[0,1-(1.12-Z)/2.08,(y1-y0)/.92,1]);quad([X(2.15),y0,1.02],[X(2.15),y1,1.02],[X(2.6),y1,1.12],[X(2.6),y0,1.12],13);BX(2.12,2.62,1.12,1.16,y0,y1,13);
 // bench ends, carved poppyheads on top
 for(const y of [y0-.04,y1+.04])for(const [u0,u1,top] of [[1.3,2.62,1.2]]){BX(u0,u1,Z,top,y-.04,y+.04,13);const uc=(u0+u1)/2;lathe(X(u1-.04),y,[[top,.05],[top+.16,.045],[top+.22,.07],[top+.36,0]],13,null,6)}
 // candles on the desks, in brass sticks with small shades (props); hymn books
 for(let i=0;i<n;i+=2){const yc=y0+(i+1)*sp;for(const [u,z] of [[2.38,1.16],[1.12,1.34]]){chCandle(X(u),yc,z);CHFLAMES.push([X(u),yc,z+.36])}}
 for(let i=0;i<n;i++){const yc=y0+(i+.5)*sp;if(i%3!==1)box(X(2.25)-.08,yc-.11,1.07,X(2.25)+.08,yc+.11,1.105,34,C([2,1,0,15][i%4]));if(i%4===2)box(X(1.12)-.08,yc-.11,1.345,X(1.12)+.08,yc+.11,1.38,34,C(2))}
 BOXES.push([s>0?CHX0-.3:X(2.75),y0-.3,s>0?X(2.75):CHX1+.3,y1+.3,Z])}

// ---------- the lectern: a brass eagle on a ball, wings spread to carry the Bible ----------
{const x=CHXM,y=31.3,Z=CHZC,m=5;
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2;rod([x+.08*cos(a),y+.08*sin(a),Z+.25],[x+.36*cos(a),y+.36*sin(a),Z+.02],.022,m,null,6);ball([x+.38*cos(a),y+.38*sin(a),Z+.05],[.05,.05,.04],m,null,0,4,8)}
 lathe(x,y,[[Z,.0],[Z+.04,.2],[Z+.1,.18],[Z+.18,.09],[Z+.3,.055],[Z+.32,.075],[Z+.36,.05],[Z+.9,.04],[Z+.93,.065],[Z+.97,.045],[Z+1.08,.05],[Z+1.1,.075],[Z+1.14,.06]],m,null,12);
 ball([x,y,Z+1.24],.11,m,null,0,6,12);
 const ez=Z+1.38;ball([x,y+.02,ez],[.1,.26,.11],m,null,0,6,10);ball([x,y-.24,ez+.12],[.07,.08,.075],m,null,0,5,8);rod([x,y-.3,ez+.12],[x,y-.4,ez+.07],.025,m,null,5,.004);
 for(const s of [-1,1]){quad([x+s*.06,y-.12,ez+.06],[x+s*.42,y+.06,ez+.13],[x+s*.36,y+.32,ez+.24],[x+s*.06,y+.28,ez+.16],m);quad([x+s*.06,y-.12,ez+.04],[x+s*.42,y+.06,ez+.11],[x+s*.36,y+.32,ez+.22],[x+s*.06,y+.28,ez+.14],m)}
 ball([x,y+.33,ez-.02],[.08,.12,.04],m,null,0,4,8);
 // the Bible, open on the wings, tilted to the reader on the north side; a red ribbon
 at(x,y+.1,0,()=>{const t=.22,zz=ez+.19;for(const s of [-1,1]){quad([0,-.17,zz+.07],[s*.3,-.17,zz+.05],[s*.3,.17,zz-.03],[0,.17,zz-.01],35,C(5));quad([s*.3,-.17,zz+.05],[s*.31,-.17,zz+.0],[s*.31,.17,zz-.08],[s*.3,.17,zz-.03],34,C(15))}
  quad([-.01,.17,zz-.01],[.01,.17,zz-.01],[.012,.24,zz-.25],[-.012,.24,zz-.25],35,C(7))},0);
 BOXES.push([x-.55,y-.55,x+.55,y+.55,Z])}

// ---------- the font: stone, eight sides, on a step; an oak cover with pinnacles, hung from the gallery on a chain ----------
{const x=10.65,y=27.0;lathe(x,y,[[0,.0],[0,.78],[.15,.78],[.15,.62],[.3,.62],[.3,.0]],57,null,8);lathe(x,y,[[.3,.24],[.72,.24],[.78,.34],[.86,.52],[1.08,.55],[1.13,.5],[1.13,.42],[1.06,.42]],57,null,8);
 lathe(x,y,[[1.06,.42],[1.06,0]],29,null,8);lathe(x,y,[[1.13,.53],[1.2,.53],[1.32,.42],[1.38,.3],[1.9,.12],[2.25,.05],[2.3,.08],[2.45,0]],13,null,8);
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;lathe(x+.46*cos(a),y+.46*sin(a),[[1.2,.035],[1.55,.03],[1.75,0]],83,null,5)}ball([x,y,2.5],.05,83,null,0,4,8);rod([x,y,2.5],[x,y,CHZGU-.3],.012,44,null,4);
 BOXES.push([x-.95,y-.95,x+.95,y+.95,0])}

// ---------- the sanctuary: the rail, the altar with its frontal and candles, the reredos under the window, the lamp ----------
{const Z=.45,y=CHRAIL;box(11.0,y-.08,Z+.9,19.8,y+.08,Z+.98,13);box(11.0,y-.1,Z+.98,19.8,y+.1,Z+1.02,13);
 for(let x=11.1;x<19.75;x+=.28){if(abs(x-CHXM)<.55)continue;rod([x,y,Z],[x,y,Z+.9],.022,5,null,6);lathe(x,y,[[Z+.3,.02],[Z+.36,.035],[Z+.42,.02]],5,null,6)}
 for(const s of [-1,1]){box(CHXM+s*.55-.04,y-.08,Z,CHXM+s*.55+.04,y+.08,Z+1.05,13);box(CHXM+s*.03,y-.02,Z+.06,CHXM+s*.5,y+.02,Z+.86,44,[0,.6,.5,1])}
 box(11.0,y-.34,Z,19.8,y-.1,Z+.09,45,C(1));
 // the altar: stone, its frontal (k 84), a fair linen, a brass cross and two tall candlesticks
 const ax0=13.6,ax1=17.2,ay0=40.72,ay1=41.5,az=.6,at_=1.62;box(ax0+.05,ay0+.05,az,ax1-.05,ay1,at_-.08,57);box(ax0-.04,ay0-.04,at_-.08,ax1+.04,ay1,at_,57);
 py(ay0-.002,-1,ax0+.02,ax1-.02,az+.02,at_-.09,84,[0,0,1,1]);box(ax0-.06,ay0-.06,at_,ax1+.06,ay1,at_+.012,16);py(ay0-.062,-1,ax0-.06,ax1+.06,at_-.12,at_+.012,16);for(const x of [ax0-.062,ax1+.062])px(x,x<CHXM?-1:1,ay0-.06,ay1,at_-.5,at_+.012,16);
 {const x=CHXM,yy=41.22,z=at_+.012;box(x-.16,yy-.08,z,x+.16,yy+.08,z+.06,5);box(x-.1,yy-.05,z+.06,x+.1,yy+.05,z+.12,5);box(x-.028,yy-.02,z+.12,x+.028,yy+.02,z+.86,5);box(x-.2,yy-.02,z+.56,x+.2,yy+.02,z+.61,5);
  for(const [p,q] of [[[x,yy-.025,z+.86],.045],[[x-.2,yy-.025,z+.585],.04],[[x+.2,yy-.025,z+.585],.04]])ball(p,q,5,null,0,4,8)}
 for(const x of [14.15,16.65]){lathe(x,41.15,[[at_+.012,.0],[at_+.012,.11],[at_+.05,.1],[at_+.1,.04],[at_+.5,.03],[at_+.53,.05],[at_+.56,.03],[at_+.6,.06],[at_+.62,.0]],5,null,10);lathe(x,41.15,[[at_+.62,.022],[at_+.98,.022],[at_+.985,0]],86,null,8);CHFLAMES.push([x,41.15,at_+1.02,1.4])}
 // the reredos: an oak frame, gilt, three niches under pinnacled canopies, the middle one with a gold cross on blue and stars
 const ry=CHYN-.02,rz0=az,rz1=5.0,P=P3('y',ry,-1),B=onWall('y',ry,-1,0);
 B(0,.3,12.4,18.4,rz0,az+1.1,13);B(.3,.34,12.45,18.35,rz0+.1,az+1.0,44,[0,.5,6.5,1]);
 for(const [c,w] of [[CHXM,1.6],[13.4,1.3],[17.4,1.3]]){const zs=az+1.1;py(ry-.22,-1,c-w/2,c+w/2,zs,rz1-.55,87);archRing('y',ry-.22,-1,c,w,zs,rz1-1.5,.08,.1,83);archRing('y',ry-.22,-1,c,w-.16,rz1-1.5,rz1-1.5,.04,.14,83,.35);
  for(const s of [-1,1]){B(.1,.32,s*(w/2+.02)+c-.06,s*(w/2+.02)+c+.06,zs,rz1-.3,83);lathe(c+s*(w/2+.02),ry-.22,[[rz1-.3,.08],[rz1+.35,0]],83,null,6)}}
 for(const x of [12.55,14.05,16.75,18.25])B(0,.24,x-.15,x+.15,az+1.1,rz1-.55,13);B(0,.24,12.4,18.4,az+1.1,az+1.18,83);
 py(ry-.06,-1,12.4,18.4,rz1-.55,rz1-.2,13);B(.0,.26,12.35,18.45,rz1-.24,rz1-.16,83);for(let x=12.42;x<18.4;x+=.2)B(.18,.26,x,x+.1,rz1-.16,rz1-.02,83);
 // the lamp before it, hung from the roof: red glass in brass
 {const x=CHXM,yy=39.2,z=3.2;rod([x,yy,z+.35],[x,yy,chV(x)-.25],.01,44,null,4);for(let i=0;i<3;i++){const a=i/3*2*PI;rod([x,yy,z+.35],[x+.12*cos(a),yy+.12*sin(a),z+.08],.006,5,null,3)}
  lathe(x,yy,[[z-.06,0],[z-.02,.06],[z+.04,.12],[z+.1,.13],[z+.12,.11]],5,null,12);lathe(x,yy,[[z+.06,.09],[z+.2,.075],[z+.26,0]],88,null,10);CHFLAMES.push([x,yy,z+.12,.8,1])}
 BOXES.push([12.9,39.6,17.9,CHYN,.45],[10.8,CHRAIL-.45,20.0,CHRAIL+.3,.45])}

// ---------- on the walls: banners of the school and the houses from the wall plate, memorials of old boys in the antechapel, the hymn board ----------
// the houses' banners (k 81) and the lettered tablets (k 89) are painted by the room's shader (CHAPEL_MAT): uv.x is which one and across it, uv.y down it
const chU=i=>[i,0,i+1,1];
function chBanner(x,dir,yc,uv,m=81,z1=10.55,z0=7.15){const w=.55,n=12,X=x+dir*.42,f=i=>X+dir*(.02*sin(i/n*9+yc));rod([x+dir*.05,yc,z1+.06],[X+dir*.02,yc,z1+.06],.016,5,null,6);ball([X+dir*.04,yc,z1+.06],.03,83,null,0,4,6);
 rod([X,yc-w-.1,z1+.04],[X,yc+w+.1,z1+.04],.018,5,null,8);for(const s of [-1,1])ball([X,yc+s*(w+.12),z1+.04],.032,83,null,0,4,6);
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,ya=yc-w+2*w*a,yb=yc-w+2*w*b,tip=t=>z0+.45*(1-abs(t-.5)*2);quad([f(i),ya,tip(a)],[f(i+1),yb,tip(b)],[f(i+1),yb,z1],[f(i),ya,z1],m,dir>0?[uv[2]-(uv[2]-uv[0])*a,uv[1],uv[2]-(uv[2]-uv[0])*b,uv[3]]:[uv[0]+(uv[2]-uv[0])*a,uv[1],uv[0]+(uv[2]-uv[0])*b,uv[3]])}
 for(const s of [-1,1])rod([X+dir*.01,yc+s*w,z1],[X+dir*.03,yc+s*w*.6,z1-1.2],.004,83,null,3)}
chBanner(CHX0,1,29.9,T(A.banner),8);chBanner(CHX0,1,32.15,chU(0));chBanner(CHX1,-1,30.0,chU(1));chBanner(CHX1,-1,32.7,chU(2));
// the memorials: stone frames round painted tablets
function chTablet(ax,pos,dir,c,z,w,h,uv){const B=onWall(ax,pos,dir,c);B(0,.08,-w/2-.14,w/2+.14,z-h/2-.14,z+h/2+.14,57);B(.08,.12,-w/2-.06,w/2+.06,z-h/2-.06,z+h/2+.06,57);panel(ax,pos,dir,.121,c-w/2,c+w/2,z-h/2,z+h/2,89,uv);
 B(0,.2,-w/2-.2,w/2+.2,z+h/2+.14,z+h/2+.24,57);B(0,.14,-w/2-.06,w/2+.06,z-h/2-.3,z-h/2-.14,57)}
chTablet('x',CHX1,-1,26.85,2.75,2.3,1.21,chU(0));chTablet('x',CHX0,1,25.6,2.6,1.15,1.4,chU(1));chTablet('y',CHYS,1,12.85,2.85,.82,.6,chU(2));
// linenfold round the antechapel, under the memorials
for(const [ax,pos,dir,a0,a1] of [['x',CHX0,1,CHYS,CHYSC],['x',CHX1,-1,CHSY1+.05,CHYSC],['y',CHYS,1,CHX0,CHDX-CHDW/2-.2],['y',CHYS,1,CHDX+CHDW/2+.2,CHSX-.1]]){chPanel(ax,pos,dir,.03,a0,a1,.1,1.6);const B=onWall(ax,pos,dir,0);B(0,.05,a0,a1,1.6,1.68,13);B(0,.05,a0,a1,0,.12,13)}
// the hymn board on the choir side of the screen
{const x=11.6,y=CHYSC1,z=2.6,uv=chU(3);onWall('y',y,1,x)(0,.05,-.34,.34,z-.62,z+.62,13);py(y+.051,1,x-.3,x+.3,z-.56,z+.56,89,uv);lathe(x,y+.03,[[z+.62,.05],[z+.8,0]],13,null,6)}

// ---------- the light the bake knows about: candles, the coronae in the choir, the lanterns under the gallery, the console lamp, the sanctuary lamp ----------
for(const f of CHFLAMES)lamp([f[0],f[1],f[2]+.05],f[4]?.05:.035*(f[3]||1),f[4]?[1,.25,.12]:[1,.72,.4]);
for(const y of [30.4,33.4,36.4])lamp([CHXM,y,6.45],.55,[1,.74,.45]);for(const x of [12.6,18.3])lamp([x,26.2,3.6],.3,[1,.74,.45]);for(const [p,i] of CHLAMPS)lamp(p,i,[1,.74,.45]);

// ---------- its door: two oak leaves, each half of the pointed opening, hung on the jambs; wing.js lifts them out of the building, ../chapel/join.js hangs them ----------
const CHAPEL={door:{x:CHDX,y:CHYD,w:CHDW,zs:CHDZS,top:CHDTOP,half:CHDW/2-.05},open:1.5,leafW:[],leafE:[],hingeW:[CHDX-CHDW/2,CHYD+.15],hingeE:[CHDX+CHDW/2,CHYD+.15]};
for(const [L,s] of [[CHAPEL.leafW,-1],[CHAPEL.leafE,1]]){const keep=G.length,W=CHDW,zs=CHDZS,n=10,hh=t=>{const cc=.25*W,R=W/2+cc;return zs+sqrt(max(0,R*R-(t+cc)**2))};
 for(const [y,d] of [[CHYD+.12,-1],[CHYD+.18,1]])for(let i=0;i<n;i++){const a=W/2*i/n,b=W/2*(i+1)/n,q=(t,z)=>[[CHDX+s*t,y,z],[0,d,0],t,z],P=[q(a,.01),q(b,.01),q(b,hh(b)-.01),q(a,hh(a)-.01)];for(const k of [0,1,2,0,2,3])vtx(...P[k],60)}
 px(CHDX+s*.002,-s,CHYD+.12,CHYD+.18,.01,hh(0)-.01,13);for(const y of [CHYD+.1,CHYD+.2]){box(CHDX+s*.06,y-.01,1.02,CHDX+s*.1,y+.01,1.3,44);ball([CHDX+s*.085,y+(y<CHYD+.15?-.04:.04),1.16],.035,44,null,0,4,6)}
 L.push(...G.splice(keep))}

// ---------- walking in it (wing.js): the floors at x, y; where he may stand; where the camera may be ----------
// the floor of the choir and the sanctuary at y
const chGround=y=>y<CHYSC?0:y<CHST1?CHZC:y<CHST2?.3:.45;
function chFloors(x,y){{const l=lrFloors(x,y);if(l)return l}if(!(x>CHX0-.3&&x<CHX1+.3&&y>CHYD-.6&&y<CHYN+.2))return null;const o=[];
 const onStair=y>CHSY0-.02&&y<CHSY1+.02&&x>CHSX-.02;
 if(onStair&&x<CHSXT)o.push(clamp(floor((x-CHSX)/CHSG)+1,0,CHSN)*CHSR);else o.push(chGround(y));
 if(y>CHYG&&y<CHYSC&&!(x>CHSW-.04&&x<CHSXT&&y>CHSY0-.02&&y<CHSY1+.02))o.push(CHZG);return o}
const CH_AREAS=[
 // the antechapel: by the door, along under the gallery, to the foot of the stair; through the screen's arch
 [9.55,24.45,13.2,28.05,0,0],[13.0,CHSY1+.38,21.25,28.05,0,0],[14.6,27.9,16.2,29.3,0,CHZC],
 // the stair
 [CHSX-.25,CHSY0+.36,CHSXT+.25,CHSY1-.32,0,CHZG],
 // the choir's aisle between the stalls' desks, the sanctuary steps to the rail
 [12.2,28.9,18.6,CHST1+.1,CHZC,CHZC],[12.2,CHST1-.2,18.6,CHRAIL-.62,CHZC,.45],
 // the gallery: round the stairwell, between the organ cases, to the parapet
 [CHX0+.35,22.95,CHSW-.36,CHYSC-.4,CHZG,CHZG],[12.75,CHYG+.35,18.05,CHSY0-.3,CHZG,CHZG],[12.75,CHYG+.35,CHX1-.35,CHSY0-.3,CHZG,CHZG],[CHSW-.5,CHSY1+.4,CHX1-.35,CHYSC-.4,CHZG,CHZG],[CHSXT+.05,22.95,CHX1-.33,CHYSC-.4,CHZG,CHZG]];
// the camera: in the air of the chapel, not in the walls, the stalls, the gallery's floor, the stair or the organ. null: not in the chapel
function chCam(x,y,z){{const l=lrCam(x,y,z);if(l!==null)return l}if(!(x>CHX0-.6&&x<CHX1+.6&&y>CHYD-.02&&y<CHYN+.6))return null;
 if(y<CHYS+.25)return x>CHDX-CHDW/2+.12&&x<CHDX+CHDW/2-.12&&z>.3&&z<CHDZS+.6;                  // the doorway
 if(x<CHX0+.3||x>CHX1-.3||y>CHYN-.3||z<.35||z>chV(x)-.4)return false;
 if(y<CHYSC+.08&&y>CHYS+.2&&z>CHZGU-.25&&z<CHZG+.3&&!(x>CHSW&&x<CHSXT&&y>CHSY0&&y<CHSY1))return false;                // the gallery's floor
 if(y<CHYG+.3&&z>CHZG)return false;if(y<CHYS+.25&&z<CHZG+.3)return false;
 if(y>CHYSC-.05&&y<CHYSC1+.25&&z<CHZGU+.05&&!(x>14.35&&x<16.45&&z<2.9))return false;                                       // the screen and its arch
 if(y>CHSY0-.2&&y<CHSY1+.3&&x>CHSX-.3&&x<CHSXT+.2&&z<CHSR*((x-CHSX)/CHSG+1)+.5)return false;                         // the stair
 if(y>CHSTY[0]-.25&&y<CHSTY[1]+.25&&(x<CHX0+2.85||x>CHX1-2.85)&&z<4.4)return false;                                     // the stalls
 if(y>CHRAIL-.5&&z<1.7&&x>10.7&&x<20.1)return false;if(y>39.5&&z<5.2&&x>12.2&&x<18.6)return false;                    // the rail, the altar and its reredos
 if(z>CHZG&&z<12.4&&y<23.0&&(x<12.7||x>18.1))return false;if(z>CHZG&&z<CHZG+1.6&&abs(x-CHXM)<1.0&&y>26.0&&y<27.6)return false;   // the organ, its console
 if(abs(x-CHXM)<.6&&abs(y-31.3)<.6&&z<1.9||abs(x-10.65)<.9&&abs(y-27.0)<.9&&z<2.6)return false;                       // the eagle, the font
 return true}

// ---------- its furniture from the hall's pack: the coronae, candlesticks, lanterns under the gallery, chairs for the choir on the gallery (called by wing.js) ----------
function chProps(props){lrProps(props);for(const y of [30.4,33.4,36.4])props.put('chandelier',CHXM,y,7.1,0,{s:1.6,shadow:false});
 for(const x of [12.6,18.3])props.put('lantern',x,26.2,CHZGU-.02,0,{s:.85,shadow:false});
 for(const [x,h] of [[12.45,.12],[13.35,-.06],[17.55,.05],[18.45,-.1]])props.put('hall_chair',x,27.62,CHZG,h)}
BOXES.push([12.0,27.15,13.8,28.4,CHZG],[17.1,27.15,18.9,28.4,CHZG]);
const chHang=[[CHXM,30.4],[CHXM,33.4],[CHXM,36.4]];   // where the coronae hang: their chains go up to the roof (wing.js draws nothing more; the chain is here)
for(const [x,y] of chHang)rod([x,y,7.08],[x,y,chV(x)-.25],.012,44,null,4);

// ---------- the shaders' part (light.glsl.js): chapelGLSL(0) before grid(), chapelGLSL(1) after sunAt's helpers; CHAPEL_MAT in the room's materials, CHAPEL_FIX after them ----------
// grid: the chapel's measured light sits in the same 3D texture as the wing's, above it (parts.py stacks light-chapel.bin on light.bin): DATA.light.chapel
function chapelGLSL(part){const L=DATA.light,c=L.chapel,f=v=>(+v).toFixed(5),v3=a=>'vec3('+a.map(f).join(',')+')';
 if(part===0)return `
bool inChapel(vec3 w){return w.x>8.9&&w.x<22.2&&w.y>19.8&&w.y<42.2;}
// the Long Room (longroom.js): its hall over z 4.4, the oriel, and its stair hall down to the ground at the west end
bool inLR(vec3 w){return w.x>-22.1&&w.x<8.9&&w.y>19.9&&w.y<32.3&&w.z>-.1&&(w.z>4.4||w.x<-17.&&w.y>23.55)&&!(w.y>30.56&&(w.x<4.95||w.x>7.85));}
vec3 chapelGrid(vec3 q,vec3 p,out float k){k=1.;`+(L.longroom?`if(q.x>-22.2&&q.x<8.9&&q.y>19.8&&q.y<32.5&&(q.z>4.3||q.x<-17.)){vec3 i=clamp((q-${v3(L.longroom.o)})/${f(L.longroom.step)},vec3(.5),${v3(L.longroom.n.map(v=>v-.5))});k=${f(L.longroom.max/L.max)};return vec3(i.y,i.x+${f(L.longroom.j)},i.z+${f(L.longroom.k)})/${v3(L.n)};}`:``)+``+(c?`if(!(q.x>8.9&&q.x<22.2&&q.y>19.75&&q.y<42.3))return p;vec3 i=clamp((q-${v3(c.o)})/${f(c.step)},vec3(.5),${v3(c.n.map(v=>v-.5))});k=${f(c.max/L.max)};return (i+vec3(0.,0.,${f(c.k)}))/${v3(L.n)};`:`return p;`)+`}`;
 return `
vec3 TNT=vec3(1.);vec3 sunRaw(){return sunC;}
#define sunC (sunC*TNT)
const vec3 CH_RUBY=vec3(.66,.05,.06),CH_BLUE=vec3(.06,.13,.58),CH_GREEN=vec3(.07,.40,.14),CH_GOLD=vec3(.92,.60,.10),CH_WHITE=vec3(.80,.80,.66),CH_PURP=vec3(.34,.09,.42),CH_FLESH=vec3(.92,.68,.50);
// inside a pointed opening W wide springing zs above its sill: how far in from the stone (q: across from the middle, up from the sill)
float chArch(vec2 q,float W,float zs){if(q.y<zs)return W*.5-abs(q.x);float cc=.25*W,R=W*.5+cc;return R-length(vec2(abs(q.x)+cc,q.y-zs));}
float chLead(float d,float w){return smoothstep(w,w*.35,abs(d));}
vec3 chLancetG(vec2 q,float W,float zs,float sd){float e=chArch(q,W,zs),L=chLead(e,.03);vec3 c;
 if(e<.11){float b=fract(q.y*3.6+step(0.,q.x)*.5);c=b<.5?CH_RUBY:CH_GOLD;L=max(L,chLead(e-.11,.014));L=max(L,chLead(b-.5,.03)*.8);}
 else{float my=clamp(floor((q.y-.75)/1.25+.5),0.,2.),cy=.75+my*1.25;vec2 m=vec2(q.x,q.y-cy);float r=length(m);
  if(r<.42){c=mod(my+sd,2.)<1.?CH_BLUE:CH_RUBY;float bw=.12+.07*(.1-m.y),body=step(abs(m.x),bw)*step(-.34,m.y)*step(m.y,.1);vec2 hd=m-vec2(0.,.19);float head=step(length(hd),.07),halo=step(abs(length(hd)-.1),.025);
   float t=mod(my+sd*2.,3.);c=mix(c,t<1.?CH_GREEN:t<2.?CH_WHITE:CH_PURP,body);c=mix(c,CH_GOLD,halo);c=mix(c,CH_FLESH,head);L=max(L,chLead(r-.42,.02));L=max(L,chLead(abs(m.x)-bw,.012)*body);}
  else{vec2 g=mat2(.7071,.7071,-.7071,.7071)*q/.17;vec2 f=abs(fract(g)-.5);c=CH_WHITE*(.86+.2*vn3(q*9.+sd));L=max(L,smoothstep(.43,.48,max(f.x,f.y))*.85);c=mix(c,mod(floor(g.x)+floor(g.y),2.)<1.?CH_GOLD:CH_RUBY,step(max(f.x,f.y),.13)*.9);}}
 L=max(L,chLead(abs(fract(q.y/.66+.5)-.5)*.66,.016));return c*(1.-.9*L)*(.78+.42*vn3(q*3.7+sd*5.));}
vec3 chRoseG(vec2 q){float r=length(q),a=atan(q.y,q.x),L=0.;vec3 c;
 if(r<.5){c=mix(CH_GOLD,vec3(.9,.38,.06),smoothstep(.12,.45,r));c=mix(c,CH_RUBY,step(r,.17));float s=abs(fract(a*12./6.2832)-.5);L=max(chLead(r-.17,.014),step(.44,s)*step(.2,r)*.8);}
 else if(r<1.38){float p=a*8./6.2832,i=floor(p),f=fract(p);c=mod(i,2.)<1.?CH_BLUE:CH_RUBY;float pet=abs(f-.5)*2.;if(pet<.55*smoothstep(1.3,.72,r)&&r>.62)c=CH_GOLD;if(r>1.12&&pet<.3)c=CH_GREEN;L=max(L,chLead(abs(f-.5)-.5,.04));L=max(L,chLead(r-.95,.014)*step(.4,pet));}
 else{float p=a*16./6.2832,i=floor(p),f=fract(p);float t=mod(i,3.);c=t<1.?CH_GREEN:t<2.?CH_BLUE:CH_RUBY;float lob=length(vec2((f-.5)*1.5,(r-1.74)/.34*.5));c=mix(CH_WHITE*.9,c,step(lob,.42));c=mix(c,CH_GOLD,step(lob,.12));L=max(L,chLead(lob-.42,.03));L=max(L,chLead(abs(f-.5)-.5,.05));}
 L=max(L,chLead(r-.5,.016));L=max(L,chLead(r-1.38,.016));return c*(1.-.88*L)*(.8+.4*vn3(q*4.));}
vec3 chNorthG(vec2 q){float li=clamp(floor((q.x+3.)/1.2),0.,4.),lx=q.x+3.-li*1.2-.6,y=q.y,L=0.;vec3 c,robe=li<.5?CH_RUBY:li<1.5?CH_BLUE:li<2.5?CH_WHITE:li<3.5?CH_GREEN:CH_PURP,bg=mod(li,2.)<1.?CH_BLUE*.85:CH_RUBY*.9;
 if(y<.62){c=CH_RUBY*.8;c=mix(c,CH_GOLD,step(.55,vn3(vec2(q.x*16.,y*24.)))*step(.18,y)*step(y,.44));}
 else if(y<4.3){vec2 m=vec2(lx,y-.62);c=bg*(.78+.3*step(.5,fract((m.x+m.y)*5.)));float bw=.33-.06*m.y/3.,body=step(abs(m.x),bw)*step(m.y,2.9);vec2 hd=m-vec2(0.,3.12);float head=step(length(hd),.16),halo=step(length(hd-vec2(0.,.05)),.27);
  c=mix(c,CH_GOLD,halo);c=mix(c,robe*(.78+.4*vn3(m*vec2(4.,1.5))),body);c=mix(c,CH_FLESH,head);L=max(L,chLead(abs(m.x)-bw,.015)*step(m.y,2.9));L=max(L,chLead(length(hd)-.16,.012));}
 else if(y<5.8){vec2 m=vec2(lx,y-4.3);c=mix(CH_WHITE,CH_GOLD,.3+.4*step(.5,fract(m.y*2.6+abs(m.x)*2.)));c=mix(c,CH_GOLD*1.1,step(abs(abs(m.x)-.3),.035));}
 else{c=CH_BLUE*(.62+.35*vn3(q*2.5));vec2 g=q*2.4,f=fract(g)-.5;c=mix(c,CH_GOLD,step(length(f),.11)*step(.55,h3(floor(g))));c=mix(c,CH_RUBY,step(.86,h3(floor(g*.5)+3.))*.75);}
 L=max(L,chLead(abs(fract(y/.58+.5)-.5)*.58,.014));L=max(L,chLead(abs(lx)-.6,.03));return c*(1.-.88*L)*(.8+.4*vn3(q*3.3));}
// a point on the plane of the chapel's glass: the colour it lets through (rgb), and whether it is glass at all (a)
vec4 chPane(vec3 p){vec2 q;
 if(p.x<9.05){for(int i=0;i<3;i++){float c=i==0?34.9:i==1?37.5:40.1;q=vec2(p.y-c,p.z-5.6);if(q.y>0.&&chArch(q,1.3,4.)>0.)return vec4(chLancetG(q,1.3,4.,float(i)),1.);}return vec4(0.);}
 if(p.x>21.75){for(int i=0;i<2;i++){float c=i==0?36.6:39.4;q=vec2(c-p.y,p.z-5.6);if(q.y>0.&&chArch(q,1.3,4.)>0.)return vec4(chLancetG(q,1.3,4.,float(i)+3.),1.);}return vec4(0.);}
 if(p.y<20.15){q=vec2(p.x-15.4,p.z-10.9);if(length(q)<2.1)return vec4(chRoseG(q),1.);
  for(int i=0;i<3;i++){float c=13.5+1.9*float(i);q=vec2(p.x-c,p.z-5.6);float e=chArch(q,1.05,1.1);if(q.y>0.&&e>0.){vec3 g=mix(CH_BLUE,CH_RUBY,step(e,.08));float r=length(q-vec2(0.,.62));g=mix(g,CH_GOLD,step(r,.2));g=mix(g,CH_RUBY,step(r,.07));return vec4(g*(1.-.85*max(chLead(e-.08,.012),chLead(r-.2,.012)))*(.8+.4*vn3(q*5.)),1.);}}
  q=vec2(p.x-15.4,p.z-15.);if(q.y>0.&&chArch(q,.9,1.2)>0.)return vec4(mix(CH_GOLD,CH_WHITE,.3)*(.8+.4*vn3(q*6.)),1.);return vec4(0.);}
 if(p.y>41.85){q=vec2(p.x-15.4,p.z-5.4);if(q.y>0.&&chArch(q,6.,5.8)>0.)return vec4(chNorthG(q),1.);}
 return vec4(0.);}
// the colour of the sun at w, if it came in through the chapel's glass (1 where it came another way). Under the gallery it can only have come by the door, under the cloister's roof: none
vec3 chTint(vec3 w){if(w.x<-17.&&w.x>-22.&&w.y>23.5&&w.y<30.2&&w.z<4.7)return vec3(0.);if(!inChapel(w))return vec3(1.);vec3 s=sunD;if(s.y<0.&&w.y>23.5){float t=(24.-w.y)/s.y;if(w.z+s.z*t<4.45)return vec3(0.);}
 float tb=1e9;vec3 b=vec3(1.);
 if(s.x<0.){float t=(8.92-w.x)/s.x;vec4 g=chPane(w+s*t);if(g.a>0.){tb=t;b=g.rgb;}}
 if(s.x>0.){float t=(21.88-w.x)/s.x;vec4 g=chPane(w+s*t);if(g.a>0.&&t<tb){tb=t;b=g.rgb;}}
 if(s.y<0.){float t=(20.0-w.y)/s.y;vec4 g=chPane(w+s*t);if(g.a>0.&&t<tb){tb=t;b=g.rgb;}}
 return tb<1e8?b*1.75:vec3(1.);}
// what the eye sees of the chapel's glass: the colour, lit by the sky and by the sun on its outside
vec3 chGlass(vec3 w){vec4 g=chPane(w);vec3 n=w.x<9.05?vec3(-1.,0.,0.):w.x>21.75?vec3(1.,0.,0.):w.y<20.2?vec3(0.,-1.,0.):vec3(0.,1.,0.);float lum=.8+2.1*max(dot(n,sunD),0.);return g.rgb*lum*vec3(1.2,1.1,.95)+vec3(.02,.018,.015);}
// the chapel's dusty air: the view ray followed through it, the sun where the shadow map lets it fall, in the colour of the glass it came by
vec3 chMarch(vec3 e,vec3 w,vec3 lo,vec3 hi,float K){vec3 d=w-e,id=1./mix(d,vec3(1e-5),lessThan(abs(d),vec3(1e-5))),a=(lo-e)*id,b=(hi-e)*id,tn=min(a,b),tf=max(a,b);
 float t0=max(max(tn.x,tn.y),max(tn.z,0.)),t1=min(min(tf.x,tf.y),min(tf.z,1.));if(t1<=t0)return vec3(0.);
 float L=length(d)*(t1-t0),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 acc=vec3(0.);const int N=14;
 for(int i=0;i<N;i++){vec3 p=e+d*mix(t0,t1,(float(i)+j)/float(N)),q=(smM*vec4(p,1.)).xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float s=texture(sm,vec3(q.xy,q.z-.0012));
  if(s>0.)acc+=s*chTint(p)*(.45+1.1*vn3(vec2(p.y*1.2+p.x*.35,p.z*1.1-p.x*.2)))*smoothstep(.3,2.6,distance(p,e));}
 return sunRaw()*vec3(.95,.92,.9)*acc/float(N)*L*K;}
vec3 chapelAir(vec3 e,vec3 w){vec3 c=vec3(0.);if(inChapel(e)||inChapel(w))c+=chMarch(e,w,vec3(9.2,20.3,0.),vec3(21.6,41.6,17.4),.0062);
 if(inLR(e)||inLR(w))c+=chMarch(e,w,vec3(-21.6,20.55,4.9),vec3(8.8,30.1,15.4),.0072);return c;}
// what of the chapel lies on the far side of its door from the eye, where only the door could show it, is not drawn: the quad is, through the door
bool chCut(vec3 w,vec3 e){if(w.y>23.58||w.y<19.0||!(w.x>8.6&&w.x<21.95||w.x>-22.2&&w.x<-17.))return false;if(e.y<23.6)return e.z<4.45;float t=(e.y-23.6)/max(e.y-w.y,1e-4);return mix(e.z,w.z,t)<4.45;}
// lettering on a tablet: n characters of 3 x 5 strokes across the box b (x0, y0, x1, y1 in the tablet's 0..1, y down), word spaces among them
float chTxt(vec2 q,vec4 b,float n,float s){if(q.x<b.x||q.x>b.z||q.y<b.y||q.y>b.w)return 0.;vec2 l=(q-b.xy)/(b.zw-b.xy);float c=floor(l.x*n);vec2 g=floor(vec2(fract(l.x*n)*4.,l.y*5.));
 if(g.x>2.5||step(.84,h3(vec2(c*.71,s+3.)))>0.)return 0.;return step(.4,h3(vec2(c,s)+g*vec2(1.7,5.3)));}
const int CH_DIG[10]=int[10](31599,11415,29671,29647,23497,31183,31215,29257,31727,31695);
// figures: up to four digits d (a negative one is a dash) across the box b
float chNum(vec2 q,vec4 b,ivec4 d,int n){if(q.x<b.x||q.x>b.z||q.y<b.y||q.y>b.w)return 0.;vec2 l=(q-b.xy)/(b.zw-b.xy);int c=int(l.x*float(n));if(c>=n)return 0.;int v=c==0?d.x:c==1?d.y:c==2?d.z:d.w;
 vec2 f=vec2(fract(l.x*float(n))*4.,l.y*5.);int gx=int(f.x),gy=int(f.y);if(gx>2)return 0.;if(v<0)return gy==2?1.:0.;return float((CH_DIG[v]>>((4-gy)*3+(2-gx)))&1);}
// ---- the Long Room's glass (longroom.js): leaded quarries; through them the quad (the south range in its own shade, its roofs, the redwoods over them), the Kitchen
// Court's roofs to the north, and in the west gable the low sun over the north-west block
float lrTrees(vec2 p,float H,float sd){float i=floor(p.x/4.),f=fract(p.x/4.)-.5,top=H+18.*h3(vec2(i,sd))+6.*vn3(vec2(p.x*.4,sd));return step(p.y,top-abs(f)*(6.+4.*h3(vec2(i,sd+1.)))*(p.y>top-14.?1.:.0));}
vec3 lrOut(vec3 p,vec3 r){float sd=max(dot(r,sunD),0.);vec3 c=mix(vec3(.94,.86,.70),vec3(.46,.62,.86),smoothstep(-.02,.45,r.z))+vec3(1.,.78,.45)*pow(sd,10.)*.7+vec3(1.)*pow(sd,260.)*2.;
 vec3 tr=vec3(.11,.19,.10),hz=vec3(.80,.78,.70);
 if(r.y<-.08&&r.x>-1.){float t=(-19.6-p.y)/r.y;vec3 q=p+r*t;
  if(r.z<0.){float tg=-p.z/r.z;if(tg<t){vec2 g=(p+r*tg).xy;float path=max(step(abs(g.x),2.8),step(abs(g.y),2.8))*step(abs(g.x),18.);float hedge=step(abs(abs(g.y)-3.1),.35)*step(6.9,abs(g.x))*step(abs(g.x),17.4);
    c=mix(vec3(.24,.40,.13)*(.8+.4*vn3(g*1.1)),vec3(.70,.63,.50)*(.9+.15*vn3(g*3.)),path);c=mix(c,vec3(.10,.22,.08),hedge);c=mix(c,vec3(.62,.58,.5),step(16.,g.y))*1.15;return mix(c,hz,.12);}}
  if(q.z<8.4){vec2 f=vec2(q.x,q.z);c=vec3(.40,.21,.14)*(.85+.25*vn3(f*vec2(2.,6.)));c=mix(c,vec3(.55,.5,.42),step(q.z,.75)+step(abs(q.z-3.95),.1));
   float b=abs(fract(q.x/5.5+.5)-.5)*5.5;float w1=step(b,.95)*(step(abs(q.z-2.05),.95)+step(abs(q.z-5.7),.95));c=mix(c,vec3(.10,.11,.12)+vec3(.25,.22,.18)*step(.45,fract(q.z*1.9))*0.,w1);c=mix(c,vec3(.6,.55,.46),step(abs(b-.98),.07)*step(abs(q.z-3.9),2.9));c*=.82;}
  else if(q.z<11.6-abs(fract(q.x/40.)-.5)*0.)c=vec3(.21,.22,.24)*(.85+.2*vn3(q.xz*vec2(1.,4.)));
  else{float t2=(-48.-p.y)/r.y;vec3 q2=p+r*t2;if(lrTrees(q2.xz,30.,3.)>.5)c=tr*(.7+.5*vn3(q2.xz*vec2(.6,.2)));}
  return mix(c,hz,.18);}
 if(r.y>.08){float t=(40.5-p.y)/r.y;vec3 q=p+r*t;if(r.z<0.&&-p.z/r.z<t)c=vec3(.42,.40,.36)*(.85+.2*vn3((p+r*(-p.z/r.z)).xy*2.));
  else if(q.z<9.)c=q.z<6.2?vec3(.38,.22,.15)*(.85+.2*vn3(q.xz*vec2(2.,5.))):vec3(.22,.23,.25)*(.85+.2*vn3(q.xz*3.));
  else{float t2=(75.-p.y)/r.y;vec3 q2=p+r*t2;if(lrTrees(q2.xz,34.,7.)>.5)c=tr*.85*(.7+.5*vn3(q2.xz*vec2(.6,.2)));}return mix(c,hz,.15);}
 if(r.x<-.2){float t=(-36.-p.x)/r.x;vec3 q=p+r*t;if(q.z<12.3)c=vec3(.20,.19,.21);else{float t2=(-90.-p.x)/r.x;vec3 q2=p+r*t2;if(lrTrees(q2.yz,40.,11.)>.5)c=vec3(.07,.10,.07)+vec3(.9,.6,.3)*pow(sd,6.)*.3;}}
 return c;}
vec3 lrGlass(vec3 w,vec3 e){vec3 r=normalize(w-e);bool side=w.x<-21.8||abs(w.x-4.8)<.4||abs(w.x-8.0)<.4;vec2 g=side?w.yz:w.xz;vec3 c=lrOut(w,r);
 c=mix(c,vec3(.86,.82,.70),.10+.10*vn3(g*3.1));vec2 q=mat2(.7071,.7071,-.7071,.7071)*g/.16;vec2 f=abs(fract(q)-.5);c*=1.-.7*smoothstep(.44,.48,max(f.x,f.y));
 // the oriel's heraldry: a roundel in every light
 if(w.y>30.6&&w.x>4.9&&w.x<7.9){float lx=side?(w.y-31.0):(w.x-6.4);float li=floor(lx/.7+.5);vec2 m=vec2(lx-li*.7,w.z-8.45);float rr=length(m);
  if(rr<.2){vec3 h=mod(li,3.)<1.?vec3(.66,.05,.06):mod(li,3.)<2.?vec3(.06,.13,.58):vec3(.07,.40,.14);c=mix(h,vec3(.92,.6,.1),step(abs(m.x),.03)+step(abs(m.y),.03))*(.8+.4*vn3(m*20.));c*=1.-.8*smoothstep(.17,.19,rr);}}
 return c*1.05;}`}
// the chapel's surfaces in the room's shader (hallPr): tiles, banners, the painted roof, gilding, the altar frontal, organ pipes, wax, the reredos, the lamp's red glass, tablets
let CHAPEL_MAT=`
 else if(k==80){vec2 m=fract(w.xy/.6)-.5;float dd=abs(m.x)+abs(m.y);bool san=w.y>37.4;vec3 red=san?vec3(.07,.18,.24):vec3(.40,.105,.05),buff=vec3(.70,.54,.32),blk=vec3(.06,.055,.05);
  if(dd<.26){base=buff;vec2 a=abs(m);float qf=min(min(length(a-vec2(.075,0.)),length(a-vec2(0.,.075))),length(m));base=mix(base,san?vec3(.62,.12,.05):red,step(qf,.05));base=mix(base,blk,step(length(m),.022));}
  else base=m.x*m.y>0.?blk:red;
  if(abs(w.x-15.4)>3.4&&!san){vec2 g=floor(w.xy/.15);base=mod(g.x+g.y,2.)<1.?red:blk;}
  vec2 gm=abs(fract(w.xy/.15)-.5);float e=min(min(abs(dd-.26),.5-max(abs(m.x),abs(m.y))),.5-max(gm.x,gm.y));base*=(.85+.22*h(floor(w.xy/.3)))*(.88+.2*fbm(w.xy*4.))*(.6+.4*smoothstep(.002,.008,e));gloss=.45;sh=70.;}
 else if(k==81){float id=floor(uv.x+.001),u=fract(uv.x),v=uv.y;vec3 bg=id<.5?vec3(.05,.08,.22):id<1.5?vec3(.26,.03,.04):vec3(.04,.18,.09),fg=id<.5?vec3(.86,.66,.25):id<1.5?vec3(.80,.62,.28):vec3(.90,.88,.80);
  float e=min(min(u,1.-u),min(v,1.-v)),on=step(e,.045)+step(abs(e-.07),.008);vec2 p=vec2((u-.5)*1.1,v-.40);
  float sh_=step(abs(p.x),.28)*step(-.2,p.y)*step(p.y,.05+.3*(1.-abs(p.x)/.28)),rim=sh_*(1.-step(abs(p.x),.25)*step(-.17,p.y)*step(p.y,.03+.27*(1.-abs(p.x)/.25)));
  vec2 c=p-vec2(0.,-.04);float r=length(c),an=atan(c.y,c.x),dev=id<.5?step(r,.15*(.42+.58*pow(abs(cos(an*4.)),6.))):id<1.5?clamp(step(abs(c.x),.035)*step(abs(c.y),.15)+step(abs(c.y+.03),.035)*step(abs(c.x),.13),0.,1.):clamp(step(abs(c.x),(c.y+.15)*.55)*step(-.15,c.y)*step(c.y,.08)+step(abs(c.x),.025)*step(.08,c.y)*step(c.y,.15),0.,1.);
  vec3 fld=id<.5?vec3(.10,.15,.38):id<1.5?vec3(.05,.02,.02):vec3(.07,.28,.15);base=mix(bg,fld,sh_);base=mix(base,fg,max(rim,dev*sh_));base=mix(base,fg,clamp(on,0.,1.));
  base=mix(base,fg,chTxt(vec2(u,v),vec4(.14,.66,.86,.71),10.,id)+chTxt(vec2(u,v),vec4(.22,.75,.78,.785),12.,id+7.)*.8);
  base*=(.72+.32*(.5+.5*sin(u*18.84+1.)))*(.9+.18*vn(vec2(u*60.,v*40.)));gloss=.12;sh=12.;}
 else if(k==82){vec2 q=vec2(uv.x,w.y),s=vec2(1.391,1.065),m=mod(q,s);bool sky=w.y>38.3;
  if(sky){base=vec3(.045,.07,.2)*(.8+.35*fbm(q*2.));vec2 g=q*2.1,f=fract(g)-.5;float st=smoothstep(.11,.05,length(f)*(1.+.7*h(floor(g))))*step(.3,h(floor(g)+2.));base=mix(base,vec3(.86,.62,.22),st);gloss=.6*st;sh=40.;}
  else{base=wood(vec2(q.x*.35,q.y*.8),vec3(.25,.135,.07))*panel(m,s);gloss=.12;}}
 else if(k==83){base=vec3(.80,.57,.20)*(.78+.4*fbm(w.xy*9.+w.z*4.));gloss=1.6;sh=34.;emit=vec3(.06,.042,.014);}
 else if(k==84){vec2 u=uv;base=vec3(.36,.025,.035)*(.72+.38*vn(u*vec2(90.,40.)))*(.9+.12*sin(u.x*190.));float band=clamp(step(u.y,.13)+step(abs(u.x-.17),.035)+step(abs(u.x-.83),.035),0.,1.),cr=clamp(step(abs(u.x-.5),.028)*step(.3,u.y)*step(u.y,.86)+step(abs(u.y-.5),.028)*step(abs(u.x-.5),.13),0.,1.);
  base=mix(base,vec3(.72,.52,.17)*(.72+.45*vn(u*vec2(140.,60.))),max(band,cr));base=mix(base,vec3(.62,.44,.13),step(.95,u.y));gloss=.2+.9*max(band,cr);sh=30.;}
 else if(k==85){base=vec3(.64,.64,.63)*(.82+.25*vn(vec2(al*4.,w.z*.7)));gloss=1.6;sh=46.;emit=vec3(.05);}
 else if(k==86){base=vec3(.88,.84,.72);emit=vec3(.16,.11,.05);}
 else if(k==87){vec2 q=vec2(w.x,w.z);base=vec3(.045,.07,.2)*(.8+.3*fbm(q*3.));vec2 g=q*5.,f=fract(g)-.5;float st=smoothstep(.12,.06,length(f))*step(.45,h(floor(g)));
  vec2 c=q-vec2(15.4,3.05);float cr=clamp(step(abs(c.x),.07)*step(abs(c.y),.95)+step(abs(c.y-.35),.07)*step(abs(c.x),.5),0.,1.);base=mix(base,vec3(.86,.63,.24),max(st,cr));gloss=.7*max(st,cr);sh=40.;}
 else if(k==88){base=vec3(.05,0.,0.);emit=vec3(1.5,.1,.04);gloss=.8;sh=60.;}
 else if(k==89){float id=floor(uv.x+.001);vec2 q=vec2(fract(uv.x),uv.y);vec3 bgc=id<1.5?vec3(.80,.76,.66):id<2.5?vec3(.74,.55,.20):vec3(.15,.075,.035),ink=id<1.5?vec3(.16,.12,.08):id<2.5?vec3(.10,.06,.02):vec3(.93,.90,.80);
  base=bgc*(.86+.2*fbm(q*vec2(30.,18.)));float t=0.;
  if(id<.5){t=chTxt(q,vec4(.12,.07,.88,.13),28.,1.)+chTxt(q,vec4(.06,.16,.94,.22),36.,2.);
   t+=chNum(q,vec4(.30,.26,.46,.32),ivec4(1,9,1,4),4)+chNum(q,vec4(.48,.27,.52,.31),ivec4(-1,-1,-1,-1),1)+chNum(q,vec4(.54,.26,.70,.32),ivec4(1,9,1,8),4);
   for(int i=0;i<6;i++)for(int j=0;j<3;j++){float y=.38+float(i)*.08,x=.06+float(j)*.31,s=float(i*3+j);t+=chTxt(q,vec4(x,y,x+.17+.08*h3(vec2(s,4.)),y+.045),11.+3.*h3(vec2(s,4.)),s+10.);}
   t+=chTxt(q,vec4(.2,.88,.8,.93),26.,40.);}
  else if(id<1.5){t=chNum(q,vec4(.14,.07,.44,.15),ivec4(1,9,3,9),4)+chNum(q,vec4(.46,.08,.54,.14),ivec4(-1,-1,-1,-1),1)+chNum(q,vec4(.56,.07,.86,.15),ivec4(1,9,4,5),4)+chTxt(q,vec4(.22,.19,.78,.23),16.,3.);
   for(int i=0;i<11;i++){float y=.3+float(i)*.058;t+=chTxt(q,vec4(.16,y,.16+.4+.2*h3(vec2(float(i),9.)),y+.032),14.,float(i)+50.);}}
  else if(id<2.5){for(int i=0;i<5;i++){float y=.1+float(i)*.13,w_=.3+.14*h3(vec2(float(i),2.));t+=chTxt(q,vec4(.5-w_,y,.5+w_,y+.07),14.,float(i)+70.);}t+=chNum(q,vec4(.36,.78,.64,.9),ivec4(1,8,8,7),4);
   float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));base*=.8+.5*smoothstep(.0,.06,e);gloss=1.2;sh=30.;}
  else{base=wood(q*vec2(1.,2.),vec3(.18,.09,.04));t=chTxt(q,vec4(.2,.05,.8,.11),6.,90.);for(int i=0;i<3;i++){float y=.2+float(i)*.27;vec4 b=vec4(.12,y,.88,y+.2);bool card=q.x>b.x&&q.x<b.z&&q.y>b.y&&q.y<b.w;if(card)base=vec3(.10,.05,.03);
    t+=i==0?chNum(q,b+vec4(.08,.03,-.08,-.03),ivec4(4,7,7,0),3):i==1?chNum(q,b+vec4(.08,.03,-.08,-.03),ivec4(2,7,1,0),3):chNum(q,b+vec4(.2,.03,-.2,-.03),ivec4(9,8,0,0),2);}}
  base=mix(base,ink,clamp(t,0.,1.)*.92);}`;
// and what the room's shader does with chapel points after its materials: the floor under each one (for the foot of a wall), and no reflections of other rooms' windows
let CHAPEL_FIX=`if(inChapel(w)){fz=w.y<28.4?(w.z>4.6?4.9:0.):w.y<37.4?.15:w.y<37.9?.3:.45;hz=w.z-fz;room=7;}`;

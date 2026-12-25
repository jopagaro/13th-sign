// ---------- the sky, the land below it, and the pictures in the room ----------
// Four pictures, painted once when the page opens (the terminal's screen is painted again as he types):
//   paintStars()  the whole sky in the stars' own frame (longitude across, from the north pole at the top to the south pole at the bottom). The shader
//                 turns it about the pole (LIGHT.sky), so the stars go by in the slit as the night goes. No moon: it has set. No figures drawn.
//   paintLand()   all round, from the horizon down, as the atlas has it: Port Aurelia's lights to the south-east across the strait, Ascension Bridge
//                 to the south-south-east, the bay east, the Pacific west, the Academy's redwoods north-east, the gas station on Highway 1 west-south-
//                 west (he has set behind it), the lighthouse south-west. By two the fog covers all of it (shader).
//   paintDecor()  the old chart (Durer's northern sky of 1515, the man with the snake cut from it, and under him his old name), a printed star chart,
//                 its back with Alexander's line in marker, a typed page, the seven little day plates over the coat hooks.
//   paintScreen() the terminal: green letters on black, a line at a time. Nobody can read them from where the camera is, and nobody is meant to.
const LAT=38*D2R;
function paintStars(){const W=4096,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=771;const r=()=>(s=s*16807%2147483647)/2147483647;
 x.fillStyle='#000';x.fillRect(0,0,W,H);
 // the river of light: a great circle tilted to the pole, soft and patchy (painted small, then blurred up), dark lanes down it
 const band=l=>Math.atan(Math.tan(62*D2R)*Math.sin(l-1.1));
 const B=document.createElement('canvas');B.width=1024;B.height=512;const y=B.getContext('2d');
 for(let i=0;i<2600;i++){const l=r()*2*PI,b=band(l)+(r()-.5)*(.18+.2*r()),px=l/(2*PI)*1024,py=(.5-b/PI)*512,a=.02+.05*r()*r();y.fillStyle=`rgba(${170+50*r()|0},${175+45*r()|0},${205+40*r()|0},${a})`;y.beginPath();y.ellipse(px,py,2+7*r(),1+4*r(),r()*3,0,7);y.fill()}
 for(let i=0;i<500;i++){const l=r()*2*PI,b=band(l)+(r()-.5)*.05,px=l/(2*PI)*1024,py=(.5-b/PI)*512;y.fillStyle=`rgba(0,0,4,${.06+.08*r()})`;y.beginPath();y.ellipse(px,py,1+4*r(),1+2*r(),r()*3,0,7);y.fill()}
 x.save();x.filter='blur(14px)';x.globalAlpha=.55;x.drawImage(B,0,0,W,H);x.restore();
 // the stars: a point or two of light each; the bright ones a little bigger and coloured
 const COL=['255,236,210','240,244,255','210,222,255','255,214,180','255,250,240'];
 const star=(px,py,mag,col)=>{const a=Math.min(1,Math.max(.06,(6.4-mag)/4.2));if(mag>3.2){x.fillStyle=`rgba(${col},${a})`;x.fillRect(px|0,py|0,1,1);return}
  const rad=1.2+(3.2-mag)*.75,g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(.4,`rgba(${col},.5)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2)};
 for(let i=0;i<34000;i++){const b=Math.asin(2*r()-1),l=r()*2*PI,near=Math.exp(-((b-band(l))**2)/.02),mag=6.4-Math.pow(r(),6)*6.6-(near*r()>.55?.5:0);if(mag>6&&r()<.4)continue;
  const sq=Math.max(.05,Math.cos(b)),px=l/(2*PI)*W,py=(.5-b/PI)*H;star(px,py,mag,COL[r()*5|0])}
 return c}
// the land: u = the direction (as the room's angles: from east, counter-clockwise), v = the square root of how far below the horizon, 0 at it to 1
// at 36 degrees down (so the far things near the horizon get most of the rows). It is the world of ../docs/polish/WORLD-ATLAS.md 3 seen from here,
// 441 m up on Blackwell's Mountain: a height map of both shores is marched outward column by column (near hills hide what is behind them, far
// ridges go pale into the haze), then every lamp of Port Aurelia's two street grids, the freeway, the waterfront, Ascension Bridge and the few
// lights on this side of the strait is put where it really is, if it can be seen from here.
const LANDDOWN=36*D2R,LW=8192,LH=1024;
function paintLand(){const W=LW,H=LH,EYE=441.6,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=4401;const r=()=>(s=s*16807%2147483647)/2147483647;
 // places on the atlas (docs/polish/map/world-proposed.png, 120 px to the kilometre, the dome at 527,945) in metres from the dome: x east, y north
 const M=(px,py)=>[(px-527)/.12,(945-py)/.12],MP=a=>a.map(p=>M(...p));
 // where a point is in the picture: [column, row, distance], or null behind the horizon. ref: the column to keep it near (polygons across due east)
 const proj=(X,Y,Z,ref)=>{const d=hypot(X,Y);let u=atan2(Y,X)/(2*PI)*W;if(ref===undefined){u=(u+W)%W}else{while(u-ref>W/2)u-=W;while(u-ref<-W/2)u+=W}
  const e=Math.atan2(EYE-(Z-d*d/12742000),d);return e<0?null:[u,sqrt(e/LANDDOWN)*H,d]};
 // ----- the height map: 1024 square, 40 m a cell, the dome in the middle -----
 const N=1024,CELL=40,HALF=N*CELL/2,mask=(polys,blur,holes=[],circ=[])=>{const k=document.createElement('canvas');k.width=k.height=N;const g=k.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);
   const path=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach(([X,Y],i)=>{const a=(X+HALF)/CELL,b=(HALF-Y)/CELL;i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath();g.fill()};
   for(const P of polys)path(P,'#fff');for(const P of holes)path(P,'#000');for(const [X,Y,R] of circ){g.fillStyle='#000';g.beginPath();g.arc((X+HALF)/CELL,(HALF-Y)/CELL,R/CELL,0,7);g.fill()}
   if(blur){const k2=document.createElement('canvas');k2.width=k2.height=N;const g2=k2.getContext('2d');g2.filter=`blur(${blur}px)`;g2.drawImage(k,0,0);return g2.getImageData(0,0,N,N).data}return g.getImageData(0,0,N,N).data};
 const FAR=[[-9e4,-9e4],[9e4,-9e4],[9e4,9e4],[-9e4,9e4]];
 // the north shore (Marin: the Academy's mountains, Blackwell's Mountain, the headland), the North Bay cut into it from the west
 const MARIN=MP([[250,1318],[300,1292],[420,1262],[520,1252],[600,1232],[655,1212],[700,1200],[780,1160],[860,1090],[930,1022],[1000,950],[1060,850],[1110,700],[1130,620],[1160,520],[1185,300],[1210,-900],[60,-900],[90,300],[135,450],[118,700],[125,960],[180,1170],[225,1290]]);
 const NBAY=MP([[110,445],[300,515],[450,568],[620,592],[790,608],[835,600],[800,570],[620,552],[420,535],[300,492],[150,420]]);
 // the south shore: Port Aurelia, from Land's End and the Presidio east past the bridge's foot and the Marina to the Embarcadero and the docks
 const AUR=MP([[215,2700],[228,1560],[262,1452],[330,1402],[470,1388],[560,1396],[650,1402],[720,1410],[850,1398],[960,1420],[985,1452],[1100,1550],[1200,1700],[1262,1800],[1290,2000],[1310,2700]]);
 const EAST=[[M(1335,0)[0],-9e4],[9e4,-9e4],[9e4,9e4],[M(1335,0)[0],9e4]];
 const REDW=[MP([[480,1050],[470,900],[500,800],[560,700],[640,650],[700,640],[760,600],[840,620],[900,650],[960,700],[1000,780],[990,900],[950,1000],[900,1060],[830,1110],[760,1160],[690,1200],[640,1180],[600,1120],[540,1080]]),MP([[640,390],[720,370],[800,420],[830,500],[800,560],[720,560],[650,520],[630,450]]),
  MP([[262,1452],[330,1402],[470,1388],[520,1420],[520,1560],[400,1600],[260,1600]])];
 const land=mask([MARIN,AUR,EAST],2,[NBAY]),wood=mask(REDW,3,[],[[0,0,650]]),city=mask([AUR],1,[REDW[2]]);
 // the hills: Blackwell's Mountain (this one), the redwood ridge round the Academy, the coast hills, the city's hills, the East Bay's ridge
 const seg=(px,py,ax,ay,bx_,by_)=>{const dx=bx_-ax,dy=by_-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);return hypot(px-ax-dx*t,py-ay-dy*t)};
 const ridge=(P,h0,h1,sl)=>{const Q=MP(P);return (X,Y)=>{let b=-1e9;for(let i=0;i<Q.length-1;i++){const d=seg(X,Y,...Q[i],...Q[i+1]),h=mix(h0,h1,i/(Q.length-1));b=max(b,h-sl*d*d/(d+260))}return b}};
 const R1=ridge([[560,760],[640,700],[720,690],[820,680],[920,710],[975,800],[945,940],[880,1040],[800,1120],[720,1180]],400,140,.32),
  R2=ridge([[160,560],[150,760],[160,1000],[210,1200]],230,170,.3),R3=ridge([[300,600],[500,640],[700,620],[900,640],[1100,600]],120,90,.25),
  R4=ridge([[700,380],[900,330],[1150,300]],330,300,.3),
  RE=ridge([[1470,-600],[1490,400],[1510,1200],[1530,2000],[1560,2800]],330,280,.2),
  RS=ridge([[480,2300],[700,2080],[880,2200],[1050,2400]],190,150,.16),
  hill=(X,Y,px,py,h,rad)=>{const [a,b]=M(px,py),d=hypot(X-a,Y-b)/rad;return h*Math.exp(-d*d)};
 const blackwell=(X,Y)=>{const d=hypot(X,Y);if(d>2600)return -1e9;const k=1-.42*Math.exp(-(((Math.atan2(Y,X)-.14)/.5)**2));return 441-fall(min(d,880))*k-(d>880?(d-880)*.06:0)+18*sin(Math.atan2(Y,X)*7)*smoothstep(150,600,d)};
 const HM=new Float32Array(N*N),KIND=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=-HALF+(i+.5)*CELL,Y=HALF-(j+.5)*CELL,o=(j*N+i)*4,L=land[o]/255,Wd=wood[o]/255,C=city[o]/255;
  let h=-6;if(L>.02){const n=sin(X*.0011+cos(Y*.0007)*2)*.5+sin(Y*.0013-X*.0004)*.5;
   let g=X>M(1335,0)[0]-600?max(40,RE(X,Y)):Y<M(0,1330)[1]?max(14+12*n+hill(X,Y,600,1480,95,420)+hill(X,Y,830,1520,70,380)+hill(X,Y,380,1500,40,500),RS(X,Y)):max(55+45*n,R1(X,Y),R2(X,Y),R3(X,Y),R4(X,Y),blackwell(X,Y));
   h=mix(-6,g,smoothstep(.05,.6,L))}
  HM[j*N+i]=h;KIND[j*N+i]=h<=0?0:C>.5&&Y<M(0,1330)[1]?3:Wd>.45?2:1}
 {const T=new Float32Array(N*N);for(let pass=0;pass<2;pass++){for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,n=0;for(let q=-1;q<=1;q++){const ii=pass?i:i+q,jj=pass?j+q:j;if(ii<0||jj<0||ii>=N||jj>=N)continue;a+=HM[jj*N+ii];n++}T[j*N+i]=a/n}HM.set(T)}}
 const hAt=(X,Y)=>{const fi=(X+HALF)/CELL-.5,fj=(HALF-Y)/CELL-.5,i=Math.floor(fi),j=Math.floor(fj);if(i<0||j<0||i>=N-1||j>=N-1)return X>6500?(Y<-30000?150:300):Y<-20000&&X>-2500?180:-6;
  const u=fi-i,v=fj-j,o=j*N+i;return (HM[o]*(1-u)+HM[o+1]*u)*(1-v)+(HM[o+N]*(1-u)+HM[o+N+1]*u)*v},
  kAt=(X,Y)=>{const i=((X+HALF)/CELL)|0,j=((HALF-Y)/CELL)|0;if(i<0||j<0||i>=N||j>=N)return X>6500||Y<-20000&&X>-2500?1:0;return KIND[j*N+i]};
 // ----- march out along every column: each step that rises above what is already drawn paints the rows between -----
 const img=x.createImageData(W,H),P=img.data,NS=560,R0=36,KR=Math.log(90000/R0)/NS,HOR=new Uint16Array(W*NS);
 const hz=[10,12,21],haze=(u,f)=>{const az=u/W*2*PI,cg=Math.exp(-((((az-5.23+3*PI)%(2*PI)-PI)/.45)**2));return [mix(hz[0],17+16*cg,f),mix(hz[1],21+9*cg,f),mix(hz[2],34+3*cg,f)]};
 const COL=[null,[10,12,11],[5,8,7],[11,11,14]];   // visual-places: a little lighter (was 7,9,9 / 4,7,6 / 9,9,12), so the ridges read against each other
 // a little value noise for the land's patches (chaparral, oak, the redwoods' crowns), and the light on it: the sky from above, the city's glow from the south-east
 const hsh=(i,j)=>{const t=Math.sin(i*127.1+j*311.7)*43758.5453;return t-Math.floor(t)},vno=(X,Y)=>{const i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,a=hsh(i,j),b=hsh(i+1,j),c_=hsh(i,j+1),d=hsh(i+1,j+1),uu=u*u*(3-2*u),vv=v*v*(3-2*v);return mix(mix(a,b,uu),mix(c_,d,uu),vv)};
 const CG=[cos(-1.05),sin(-1.05)];
 for(let u=0;u<W;u++){const a=(u+.5)/W*2*PI,ca=cos(a),sa=sin(a);let top=H,lastE=1;
  for(let k=0;k<NS;k++){const d=R0*Math.exp(KR*k),X=ca*d,Y=sa*d,h=max(hAt(X,Y),0),e=Math.atan2(EYE-(h-d*d/12742000),d),v=e<=0?0:min(H,Math.ceil(sqrt(e/LANDDOWN)*H));
   if(v<top){const kind=h<=0?0:kAt(X,Y),f=(1-Math.exp(-d/3000))*.92;let cl;
    if(kind===0){const gl_=Math.exp(-e/.035);const hh=haze(u,1);cl=[mix(3,hh[0]*1.1,gl_),mix(5,hh[1]*1.1,gl_),mix(10,hh[2]*1.15,gl_)]}
    else{const b=COL[kind],st=max(60,d*.01),gx=(hAt(X+st,Y)-h)/st,gy=(hAt(X,Y+st)-h)/st,nz=1/Math.sqrt(1+gx*gx+gy*gy),cgl=max(0,(-gx*CG[0]-gy*CG[1])*nz),
      tx=mix(.62+.5*vno(X/90,Y/90)+.25*vno(X/23,Y/23)-(kind===2?.25*vno(X/14,Y/14):0),1,smoothstep(2500,7000,d)),lit=(.35+.95*nz**3+.6*cgl)*tx;
     cl=[b[0]*lit+cgl*4,b[1]*lit+cgl*2.5,b[2]*lit+cgl*1.5]}
    // visual-places (24 Dec): the fog already lying in the low valleys, lit from under by the city where it faces it, ragged at its edge
    if(kind!==0){const vf=clamp((95-h)/80,0,1)*clamp((d-800)/1500,0,1)*(.3+.7*vno(X/650+3,Y/650+1)),gc=Math.exp(-((((a-5.23+3*PI)%(2*PI)-PI)/.7)**2));
     cl=[mix(cl[0],19+18*gc,vf*.85),mix(cl[1],21+10*gc,vf*.85),mix(cl[2],30+5*gc,vf*.85)]}
    const hh=haze(u,f);cl=[mix(cl[0],hh[0],f),mix(cl[1],hh[1],f),mix(cl[2],hh[2],f)];
    for(let y=v;y<top;y++){const o=(y*W+u)*4;P[o]=cl[0];P[o+1]=cl[1];P[o+2]=cl[2];P[o+3]=255}top=v}
   lastE=e;HOR[u*NS+k]=top}
  // above the farthest thing: the haze at the edge of the world
  for(let y=0;y<top;y++){const o=(y*W+u)*4,hh=haze(u,.85);P[o]=hh[0];P[o+1]=hh[1];P[o+2]=hh[2];P[o+3]=255}}
 x.putImageData(img,0,0);
 // can a lamp at (X,Y,Z) be seen (nothing nearer stands above it)? returns its place in the picture or null
 const see=(X,Y,Z)=>{const p=proj(X,Y,Z);if(!p)return null;const u=(p[0]|0)%W,k=Math.floor(Math.log(max(p[2],R0)/R0)/KR)-1;if(k>0&&p[1]>HOR[u*NS+min(NS-1,k)]+.5)return null;return p};
 // ----- the lamps: little soft discs added together, a glow over them at the end -----
 const SPR={},spr=col=>{if(SPR[col])return SPR[col];const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d'),gg=g.createRadialGradient(16,16,0,16,16,16);gg.addColorStop(0,`rgba(${col},1)`);gg.addColorStop(.25,`rgba(${col},.55)`);gg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gg;g.fillRect(0,0,32,32);return SPR[col]=k};
 const SOD='255,168,82',MERC='214,226,255',WARMW='255,206,140',WHITE='255,246,228',RED='255,50,30';
 x.globalCompositeOperation='lighter';
 const put=(p,col,sz,al,refl)=>{if(!p)return;const sc=sz*(1.2+900/max(p[2],600));x.globalAlpha=min(1,al);x.drawImage(spr(col),p[0]-sc,p[1]-sc,sc*2,sc*2);if(p[0]<sc*2)x.drawImage(spr(col),p[0]+W-sc,p[1]-sc,sc*2,sc*2);
  if(refl){x.globalAlpha=al*.22;const l=refl*(3+3000/p[2]);x.drawImage(spr(col),p[0]-sc*.45,p[1]+sc*.5,sc*.9,l)}};
 const lamp=(X,Y,dz,col,sz,al,refl)=>put(see(X,Y,max(hAt(X,Y),0)+dz),col,sz,al,refl);
 const inCity=(X,Y)=>kAt(X,Y)===3;
 // Port Aurelia's two grids: north of Market Street the streets run square to the compass; south of it they are turned forty-five degrees
 const MK=[M(975,1440),M(640,1950)],side=(X,Y)=>(MK[1][0]-MK[0][0])*(Y-MK[0][1])-(MK[1][1]-MK[0][1])*(X-MK[0][0]);
 const grid=(ang,sx,sy,south)=>{const ca_=cos(ang),sa_=sin(ang),O=M(800,1700),step=46,DT=M(905,1525);
  const one=(lx,ly,main)=>{const X=O[0]+lx*ca_-ly*sa_,Y=O[1]+lx*sa_+ly*ca_;if(!inCity(X,Y)||(side(X,Y)>0)!==south||r()<.08)return;const dn=hypot(X-DT[0],Y-DT[1]);
   lamp(X,Y,7,main?(r()<.4?MERC:WARMW):r()<.12?WARMW:SOD,main?1.2:.9,(main?.85:.62)*(.75+.5*r())*(1+.9*Math.exp(-dn/900)))};
  for(let iy=-64;iy<=64;iy++)for(let lx=-9000;lx<=9000;lx+=step)one(lx,iy*sy,iy%6===0);
  for(let ix=-60;ix<=60;ix++)for(let ly=-8000;ly<=8000;ly+=step)one(ix*sx,ly,ix%8===0)};
 grid(0,190,110,false);grid(-PI/4,170,120,true);
 // the houses between the streets: windows here and there, warm
 for(let i=0;i<9000;i++){const X=M(215,0)[0]+r()*(M(1300,0)[0]-M(215,0)[0]),Y=M(0,1390)[1]-r()*(M(0,1390)[1]-M(0,2500)[1]);if(!inCity(X,Y))continue;lamp(X,Y,4+r()*8,r()<.7?WARMW:'190,205,255',.7,.3+.3*r())}
 // downtown: towers by Altair, Orpheus and City Hall, their windows lit in columns, red lamps on the tallest
 for(let i=0;i<46;i++){const [cx,cy]=M(905,1520),a=r()*2*PI,d=sqrt(r())*520,X=cx+cos(a)*d,Y=cy+sin(a)*d,ht=40+170*r()*r()*(1-d/700),wi=.35+.5*r(),base=max(hAt(X,Y),0);
  for(let z=6;z<ht;z+=4.2)for(const o of [-6,0,6])if(r()<wi)lamp(X+o*.7,Y+o*.7,z,r()<.6?'235,240,255':WARMW,.55,.45+.3*r());
  if(ht>130)lamp(X,Y,ht+4,RED,1.1,.9)}
 // the waterfront: the Marina, the Cannery, the Ferry Terminal, the Embarcadero, lamps along the water and their streaks in it
 {const S=MP([[262,1452],[330,1402],[470,1390],[560,1398],[650,1404],[720,1412],[850,1400],[960,1422],[985,1452],[1100,1552],[1200,1702]]);
  for(let i=0;i<S.length-1;i++){const [a,b]=[S[i],S[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l;t+=34){const X=mix(a[0],b[0],t/l),Y=mix(a[1],b[1],t/l)-25;lamp(X,Y,6,r()<.5?SOD:WHITE,1.1,.8,1)}}
  // the piers by the Ferry Terminal, out into the water
  for(const px_ of [700,745,790,840,885,925]){const [X0,Y0]=M(px_,1402);for(let t=0;t<220;t+=22)put(see(X0,Y0+t,6),WHITE,.9,.65,1)}}
 // the freeway from the docks up to the bridge: lamps on tall poles, white lights coming, red going
 {const F=MP([[668,1418],[700,1470],[790,1560],[900,1600],[1000,1660],[1090,1750],[1130,1820]]);for(let i=0;i<F.length-1;i++){const [a,b]=[F[i],F[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;
  for(let t=0;t<l;t+=12){const X=mix(a[0],b[0],t/l),Y=mix(a[1],b[1],t/l),z=max(hAt(X,Y),0)+14;if(t%48<12)for(const sd of [-1,1])put(see(X+nx*sd*18,Y+ny*sd*18,z+9),SOD,1,.85);
   if(r()<.55)put(see(X+nx*6,Y+ny*6,z),WHITE,.8,.8);if(r()<.55)put(see(X-nx*6,Y-ny*6,z),RED,.8,.7)}}}
 // this side of the strait: the coast road under the bridge west to the Solarium, the Solarium, the lighthouse; the boatyards; the vineyard's house;
 // the gas station on Highway 1, west-south-west (he has set behind it); a few windows of the Academy up in the redwoods, north-east
 {const C=MP([[655,1205],[600,1225],[520,1244],[420,1254],[330,1272],[262,1300]]);for(let i=0;i<C.length-1;i++){const [a,b]=[C[i],C[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l;t+=140)lamp(mix(a[0],b[0],t/l),mix(a[1],b[1],t/l),6,SOD,1,.7,1)}}
 for(let i=0;i<14;i++){const [X,Y]=M(480,1250);lamp(X+(r()-.5)*90,Y+(r()-.5)*50,3+r()*6,WARMW,.9,.8,1)}
 {const [X,Y]=M(255,1305);put(see(X,Y,34),WHITE,2.2,1)}
 for(let i=0;i<10;i++){const [X,Y]=M(860,1080);lamp(X+(r()-.5)*160,Y+(r()-.5)*100,6,r()<.5?SOD:WHITE,1,.75,1)}
 for(let i=0;i<7;i++){const [X,Y]=M(345,1050);lamp(X+(r()-.5)*70,Y+(r()-.5)*50,4,WARMW,.9,.75)}
 {const a=196*D2R,X=cos(a)*3120,Y=sin(a)*3120,z=40;const p=see(X,Y,z+5);if(p){x.globalAlpha=.9;put(p,'200,255,230',3,.6);put([p[0],p[1],p[2]],WHITE,1.6,1);put([p[0]+6,p[1]-4,p[2]],RED,1,.9)}}
 for(let i=0;i<9;i++){const [X,Y]=M(715,795);lamp(X+(r()-.5)*110,Y+(r()-.5)*70,8+r()*8,WARMW,.85,.7)}
 for(let i=0;i<40;i++){const [X,Y]=M(1110,690);lamp(X+(r()-.5)*260,Y+(r()-.5)*160,5,r()<.6?WARMW:SOD,.9,.6,1)}
 // the country this side: a farm or a house here and there in the valley west, cars on Highway 1, the old state road's few lamps down the south-east face
 for(let i=0;i<70;i++){const X=-3600+r()*3400,Y=-2600+r()*3600;if(hAt(X,Y)<5||hypot(X,Y)<900||kAt(X,Y)===2)continue;lamp(X,Y,4,r()<.8?WARMW:SOD,.8,.4+.4*r())}
 for(let i=0;i<12;i++){const Y=M(0,560+r()*680)[1],X=M(140,0)[0]+r()*300;put(see(X,Y,max(hAt(X,Y),0)+2),r()<.5?WHITE:RED,.7,.6)}
 for(let i=0;i<14;i++){const t=i/13,X=mix(400,1050,t)+180*sin(t*9),Y=mix(-900,-2250,t);lamp(X,Y,6,SOD,.8,.55)}
 // visual-places (24 Dec): the hamlets this side, in the valleys and on the lower slopes (a few dozen windows each, a lamp on the lane), and the lanes between them a car at a time
 {const hm=[];for(let i=0,t=0;i<30&&t<4000;t++){const X=-5200+r()*9400,Y=-3200+r()*8600,h=hAt(X,Y);if(h<4||h>140||hypot(X,Y)<1100||kAt(X,Y)!==1)continue;hm.push([X,Y]);i++;
   const n=10+r()*34|0,R_=50+r()*170;for(let j=0;j<n;j++){const a_=r()*2*PI,dd=R_*Math.sqrt(r()),x_=X+cos(a_)*dd,y_=Y+sin(a_)*dd;if(hAt(x_,y_)<2)continue;lamp(x_,y_,3+r()*4,r()<.72?WARMW:r()<.5?SOD:'190,205,255',1.05,.55+.45*r())}}
  for(let i=0;i+1<hm.length;i+=2){const [A,B]=[hm[i],hm[i+1]],l=hypot(B[0]-A[0],B[1]-A[1]);if(l>3500)continue;for(let t=0;t<l;t+=260)if(r()<.5){const X=mix(A[0],B[0],t/l)+90*sin(t*.004),Y=mix(A[1],B[1],t/l)+90*cos(t*.003);lamp(X,Y,2,r()<.6?WHITE:RED,.6,.5)}}}
 // across the bay: the East Bay towns along the shore and up the hills, small and many
 for(let i=0;i<5200;i++){const X=M(1335,0)[0]+60+Math.pow(r(),1.8)*3800,Y=M(0,-300)[1]-r()*(M(0,-300)[1]-M(0,2600)[1]);const up=X-M(1335,0)[0];if(up>2600&&r()<.7)continue;lamp(X,Y,6,r()<.75?SOD:'230,235,255',.8,.35+.4*r()*(up<1500?1:.5),up<120?1:0)}
 // boats on the bay and the strait: a white masthead light, red or green at the side
 for(let i=0;i<9;i++){const [X,Y]=M(700+r()*600,1180+r()*400);if(hAt(X,Y)>0)continue;put(see(X,Y,8),WHITE,.9,.8,1);put(see(X+4,Y,3),r()<.5?RED:'60,255,120',.8,.6,1)}
 // ----- Ascension Bridge: its deck lamps, its two towers floodlit international orange, the lamps along both cables, red lamps on the tops -----
 const BR=M(655,1212),BS=M(655,1400),T1=[BR[0],M(0,1245)[1]],T2=[BR[0],M(0,1370)[1]],DZ=67,TZ=227,CAB=13.5;
 const cableZ=Y=>{if(Y>T1[1]){const t=(Y-T1[1])/(BR[1]-T1[1]);return mix(TZ,DZ+4,t)-28*sin(t*PI)}if(Y<T2[1]){const t=(Y-T2[1])/(BS[1]-T2[1]);return mix(TZ,DZ+4,t)-28*sin(t*PI)}const t=(Y-T1[1])/(T2[1]-T1[1]);return DZ+6+(TZ-DZ-6)*(2*t-1)**2};
 for(let Y=BR[1];Y>=BS[1];Y-=22)for(const sd of [-1,1])put(see(BR[0]+sd*CAB,Y,DZ+5),SOD,1.1,.95,1.4);
 // the fog in the strait, coming in from the sea under the bridge: soft banks laid over the water and the deck
 x.globalCompositeOperation='source-over';
 const fogBank=(X,Y,R,Z,al)=>{const p=proj(X,Y,Z);if(!p)return;const q=proj(X+R,Y,Z,p[0]),q2=proj(X,Y+R,Z,p[0]),rx=max(8,abs(q[0]-p[0]),abs(q2[0]-p[0])),ry=max(4,abs(q[1]-p[1]),abs(q2[1]-p[1]))*.8;
  for(const off of [0,-W,W]){const gg=x.createRadialGradient(p[0]+off,p[1],0,p[0]+off,p[1],rx);gg.addColorStop(0,`rgba(44,50,66,${al})`);gg.addColorStop(.6,`rgba(40,46,62,${al*.55})`);gg.addColorStop(1,'rgba(40,46,62,0)');x.save();x.translate(p[0]+off,p[1]);x.scale(1,ry/rx);x.translate(-p[0]-off,-p[1]);x.fillStyle=gg;x.fillRect(p[0]+off-rx,p[1]-rx,rx*2,rx*2);x.restore()}};
 for(let i=0;i<26;i++){const [X,Y]=M(150+r()*480,1300+r()*90);fogBank(X,Y,300+r()*500,40+r()*50,.35+.25*r())}
 for(let i=0;i<30;i++){const a=(140+r()*110)*D2R,d=9000+r()*40000;fogBank(cos(a)*d,sin(a)*d,1500+r()*4000,30,.3+.3*r())}
 // the bank lying on the sea, west and south-west, coming in toward the Gate: nearer, thicker
 for(let i=0;i<34;i++){const a=(165+r()*75)*D2R,d=4200+r()*9000,X=cos(a)*d,Y=sin(a)*d;if(hAt(X,Y)>2)continue;fogBank(X,Y,700+r()*1600,50,.35+.3*r())}
 x.globalCompositeOperation='lighter';
 // what stands up out of the fog: the towers, the cables and their lamps, the red lamps on top
 for(const T of [T1,T2])for(const sd of [-1,1]){let z0=0,a=null;while(!a&&z0<TZ-20){a=see(T[0]+sd*CAB,T[1],z0);z0+=8}const b=proj(T[0]+sd*CAB,T[1],TZ);if(a&&b){x.globalAlpha=.75;x.lineWidth=2.2;x.strokeStyle='rgb(230,92,44)';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.globalAlpha=.35;x.lineWidth=5;x.stroke()}
  for(let z=DZ-50;z<TZ;z+=6)put(see(T[0]+sd*CAB,T[1],z),'255,110,50',.6,.35);put(see(T[0]+sd*CAB,T[1],TZ+3),RED,1.3,1)}
 for(const T of [T1,T2])for(let z=DZ+20;z<TZ;z+=40){const a=see(T[0]-CAB,T[1],z),b=see(T[0]+CAB,T[1],z);if(a&&b){x.globalAlpha=.25;x.strokeStyle='rgb(255,100,50)';x.lineWidth=1;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}}
 for(let Y=BR[1];Y>=BS[1];Y-=10)for(const sd of [-1,1])put(see(BR[0]+sd*CAB,Y,cableZ(Y)),'255,214,150',1,.95);
 // the glow over the lamps: the picture small, blurred, laid back over itself
 {const k=document.createElement('canvas');k.width=W/8;k.height=H/8;const g=k.getContext('2d');g.drawImage(c,0,0,W/8,H/8);const k2=document.createElement('canvas');k2.width=W/8;k2.height=H/8;const g2=k2.getContext('2d');g2.filter='blur(3px)';g2.drawImage(k,0,0);
  x.globalAlpha=.55;x.drawImage(k2,0,0,W,H)}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';
 return c}
// the decor sheet: 2048 square; the parts' places are DEC (place.js)
function paintDecor(){const W=2048,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),R=(r,f)=>{x.save();x.translate(r[0]*W,r[1]*W);f((r[2]-r[0])*W,(r[3]-r[1])*W);x.restore()};let s=909;const r=()=>(s=s*16807%2147483647)/2147483647;
 x.fillStyle='#ddd5c4';x.fillRect(0,0,W,W);
 // the chart: old paper, the engraving (the lower middle of Durer's map, where the man with the snake stands on the scorpion), a ruled border, his name
 R(DEC.chart,(w,h)=>{x.fillStyle='#d9ccb0';x.fillRect(0,0,w,h);const im=window.DURER;
  if(im){// the man with the snake, from the lower middle of the sheet (build.py cuts it out)
   x.save();x.filter='sepia(.5) contrast(1.2) brightness(.95)';x.drawImage(im,w*.07,h*.06,w*.86,h*.72);x.restore()}
  x.strokeStyle='#3a2c1c';x.lineWidth=5;x.strokeRect(w*.05,h*.045,w*.9,h*.75);x.lineWidth=1.5;x.strokeRect(w*.035,h*.03,w*.93,h*.93);
  x.fillStyle='#2b1f14';x.textAlign='center';x.font=`bold ${h*.085|0}px Georgia, 'Times New Roman', serif`;x.save();x.translate(w/2,h*.885);x.scale(1.08,1);x.fillText('SERPENTARIUS',0,0);x.restore();
  x.font=`italic ${h*.03|0}px Georgia, serif`;x.fillText('Imagines c\u0153li septentrionales',w/2,h*.93);
  // age: foxing, a tide line, the corners darker
  for(let i=0;i<160;i++){x.fillStyle=`rgba(120,80,30,${.03+.06*r()})`;x.beginPath();x.arc(r()*w,r()*h,1+5*r(),0,7);x.fill()}
  const gg=x.createRadialGradient(w/2,h/2,w*.35,w/2,h/2,w*.75);gg.addColorStop(0,'rgba(90,60,20,0)');gg.addColorStop(1,'rgba(90,60,20,.35)');x.fillStyle=gg;x.fillRect(0,0,w,h)});
 // a star chart as the printer makes them: white, a grid of hour lines, stars as dots, a title box
 const chartSheet=(w,h,seed)=>{s=seed;x.fillStyle='#f2f0ea';x.fillRect(0,0,w,h);x.strokeStyle='rgba(30,40,70,.35)';x.lineWidth=1;for(let i=1;i<8;i++){x.beginPath();x.moveTo(i*w/8,h*.08);x.lineTo(i*w/8,h*.92);x.stroke();x.beginPath();x.moveTo(w*.05,i*h/8);x.lineTo(w*.95,i*h/8);x.stroke()}
  for(let i=0;i<260;i++){const m=r();x.fillStyle='#111';x.beginPath();x.arc(w*.05+r()*w*.9,h*.08+r()*h*.84,.6+2.6*m*m*m,0,7);x.fill()}x.strokeStyle='#223';x.lineWidth=2;x.strokeRect(w*.05,h*.08,w*.9,h*.84);x.fillStyle='#223';x.font=`${h*.04|0}px Courier New, monospace`;x.fillText('SKY CHART  23H  +38\u00b0',w*.06,h*.05)};
 // the hall's frieze: the name cut in the stucco, read in moonlight from the car park
 R(DEC.name,(w,h)=>{x.fillStyle='#cfc8b8';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<300;i++)x.fillRect(r()*w,r()*h,2+r()*8,1+r()*3);
  x.strokeStyle='rgba(60,52,40,.5)';x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);
  x.font='600 '+(h*.62|0)+'px Georgia,serif';x.textAlign='center';x.textBaseline='middle';const t='OBSERVATORY  \u00b7  MDCCCLXXXVIII';
  x.fillStyle='rgba(255,255,255,.45)';x.fillText(t,w/2+2,h*.54+2);x.fillStyle='#4a4234';x.fillText(t,w/2,h*.54)});
 R(DEC.paper,(w,h)=>chartSheet(w,h,31));
 // the back of one: Alexander's line in black marker, which goes nearly everywhere, and his arrows; a little coffee ring
 R(DEC.map,(w,h)=>{x.fillStyle='#f4f2ec';x.fillRect(0,0,w,h);x.globalAlpha=.08;chartSheet(w,h,77);x.globalAlpha=1;x.fillStyle='rgba(244,242,236,.85)';x.fillRect(0,0,w,h);
  x.strokeStyle='#141414';x.lineWidth=5;x.lineCap='round';x.lineJoin='round';s=5150;x.beginPath();let px=w*.82,py=h*.12;x.moveTo(px,py);
  const P=[[.70,.18],[.62,.30],[.40,.24],[.22,.34],[.30,.46],[.18,.60],[.12,.72],[.28,.80],[.46,.70],[.60,.82],[.78,.74],[.86,.60],[.72,.50],[.88,.40],[.80,.28],[.92,.22]];for(const [a,b] of P){const qx=a*w,qy=b*h;x.quadraticCurveTo((px+qx)/2+(r()-.5)*w*.12,(py+qy)/2+(r()-.5)*h*.12,qx,qy);px=qx;py=qy}x.stroke();
  x.fillStyle='#141414';x.beginPath();x.arc(w*.82,h*.12,9,0,7);x.fill();x.font=`bold ${h*.05|0}px 'Marker Felt', 'Comic Sans MS', cursive`;x.fillText('START',w*.7,h*.09);x.fillText('SCHOOL',w*.8,h*.19);
  x.strokeStyle='rgba(120,80,40,.35)';x.lineWidth=6;x.beginPath();x.arc(w*.3,h*.86,h*.07,0,7);x.stroke()});
 // a typed page (the essay's first sheet, seen from too far to read)
 R(DEC.back,(w,h)=>{x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.fillStyle='rgba(20,20,30,.75)';for(let i=0;i<26;i++){let px=w*.1;const y=h*.12+i*h*.03;while(px<w*.88){const l=w*(.02+.06*r());if(px+l>w*.9)break;x.fillRect(px,y,l,h*.007);px+=l+w*.012}}});
 // the day plates: white enamel, blue letters, seven in the top half of the box
 R(DEC.plate,(w,h)=>{x.fillStyle='#ece8dc';x.fillRect(0,0,w,h/2);for(let i=0;i<7;i++){const X=i*w/7;x.strokeStyle='#1c2f5a';x.lineWidth=4;x.strokeRect(X+4,4,w/7-8,h/2-8);x.fillStyle='#1c2f5a';x.textAlign='center';x.font=`bold ${h*.17|0}px Arial`;x.fillText(['MON','TUE','WED','THU','FRI','SAT','SUN'][i],X+w/14,h*.3)}});
 return c}
// the terminal's screen: n of its lines typed so far (0 to 1 of the page), the cursor blinking at the end
const SCREENC=document.createElement('canvas');SCREENC.width=512;SCREENC.height=384;
function paintScreen(k,blink){const x=SCREENC.getContext('2d'),W=512,H=384;let s=2006;const r=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#020a04';x.fillRect(0,0,W,H);
 const lines=22,done=k*lines*3.2;x.fillStyle='#7dff9a';let n=0,last=[24,24];
 for(let i=0;i<lines&&n<done;i++){let px=24;const y=20+i*16;while(px<W-30&&n<done){const l=8+40*r();if(px+l>W-24)break;const t=min(1,done-n);x.fillRect(px,y,l*t,7);last=[px+l*t+4,y];px+=l+8;n+=.18}}
 if(blink)x.fillRect(last[0],last[1],8,8);
 // the scan lines and the glass
 x.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<H;y+=3)x.fillRect(0,y,W,1);
 const g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.8);g.addColorStop(0,'rgba(40,120,60,.0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,W,H);return SCREENC}

// The docks, district by district. Frames are rigid: u runs along the road, v to its right, z up, all in metres.
const SOD=[1,.53,.17],COLD=[.66,.83,1],WARM=[1,.7,.38],MERC=[.72,1,.84],REDL=[1,.08,.03];
const BRK=[.27,.115,.075],BRKD=[.17,.085,.065],BRKY=[.30,.225,.15],CONC=[.36,.355,.34],STEEL=[.2,.215,.235],DARK=[.045,.05,.06],OXIDE=[.30,.085,.045],PAINT=[.5,.5,.47];
const hh=(a,b=0)=>{const v=sin(a*127.1+b*311.7+7.3)*43758.5453;return v-floor(v)};
function fr(s,x=0,z=0,turn=0){const h=heading(s)+turn,f=[sin(h),cos(h)],r=[cos(h),-sin(h)],o=at(s,x,z);return mkF(o,f,r)}
function mkF(o,f,r){const P=(u,v,z)=>[o[0]+f[0]*u+r[0]*v,o[1]+f[1]*u+r[1]*v,o[2]+z];P.o=o;P.f=f;P.r=r;return P}
// a frame inside a frame, turned by a, with its origin at u,v,z of the parent
function inner(F,u,v,z=0,a=0){const c=cos(a),s=sin(a);return mkF(F(u,v,z),[F.f[0]*c+F.r[0]*s,F.f[1]*c+F.r[1]*s],[F.r[0]*c-F.f[0]*s,F.r[1]*c-F.f[1]*s])}
const world=(x,y,z=groundH(x,y))=>mkF([x,y,z],[0,1],[1,0]);
function box(F,u0,u1,v0,v1,z0,z1,c,k=8,o=''){
 const p=(i,j,l)=>F(i?u1:u0,j?v1:v0,l?z1:z0);
 if(!o.includes('l'))q(p(0,0,1),p(1,0,1),p(1,0,0),p(0,0,0),c,k,[u0,z1,u1,z0]);
 if(!o.includes('r'))q(p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),c,k,[u0,z1,u1,z0]);
 if(!o.includes('n'))q(p(0,0,1),p(0,1,1),p(0,1,0),p(0,0,0),c,k,[v0,z1,v1,z0]);
 if(!o.includes('f'))q(p(1,0,1),p(1,1,1),p(1,1,0),p(1,0,0),c,k,[v0,z1,v1,z0]);
 if(!o.includes('t'))q(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),c,k===3||k===9?4:k,[u0,v0,u1,v1]);
 if(o.includes('b'))q(p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),mul(c,.8),k,[u0,v0,u1,v1]);
}
const wall=(F,v,u0,u1,z0,z1,c,k,uv=[u0,z1,u1,z0])=>q(F(u0,v,z1),F(u1,v,z1),F(u1,v,z0),F(u0,v,z0),c,k,uv);
const face=(F,u,v0,v1,z0,z1,c,k,uv=[v0,z1,v1,z0])=>q(F(u,v0,z1),F(u,v1,z1),F(u,v1,z0),F(u,v0,z0),c,k,uv);
const flat=(F,z,u0,u1,v0,v1,c,k,uv=[u0,v0,u1,v1])=>q(F(u0,v0,z),F(u1,v0,z),F(u1,v1,z),F(u0,v1,z),c,k,uv);
function basis(A,B){const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.95?[1,0,0]:up));return [m,u,cross(u,m)]}
function cyl(A,B,r0,r1,n,c,k=8,caps=0,scale=1){
 const [m,u,v]=basis(A,B),L=hypot(...sub(B,A)),o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));
 for(let i=0;i<n;i++){const a=o(i),b=o(i+1);q(add(A,mul(a,r0)),add(A,mul(b,r0)),add(B,mul(b,r1)),add(B,mul(a,r1)),c,k,[i/n*TAU*r0*scale,0,(i+1)/n*TAU*r0*scale,L*scale],[a,b,b,a])
  if(caps&1)q(B,add(B,mul(a,r1)),add(B,mul(b,r1)),B,c,k);if(caps&2)q(A,add(A,mul(a,r0)),add(A,mul(b,r0)),A,c,k)}
}
function beam(A,B,w,h,c,k=8){const [m,u,v]=basis(A,B),p=(X,i,j)=>add(X,add(mul(u,i*w/2),mul(v,j*h/2))),L=hypot(...sub(B,A));
 for(const [a,b,e,f] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])q(p(A,a,b),p(A,e,f),p(B,e,f),p(B,a,b),c,k,[0,0,.3,L])}
const wire=(A,B,sag=.6,r=.018,c=[.02,.02,.022],n=6)=>{let p=A;for(let i=1;i<=n;i++){const t=i/n,e=lerp(A,B,t);e[2]-=sag*4*t*(1-t);beam(p,e,r*2,r*2,c);p=e}};
// a side profile [[u,z],...] given width, with its edges rolled over
function extr(F,pf,v0,v1,c,k=8,bev=.07){
 let cu=0,cz=0;for(const p of pf)cu+=p[0]/pf.length,cz+=p[1]/pf.length;
 const inn=p=>{const l=hypot(p[0]-cu,p[1]-cz)||1;return [p[0]-(p[0]-cu)/l*bev,p[1]-(p[1]-cz)/l*bev]};
 const R=[[v0,1],[v0+bev,0],[v1-bev,0],[v1,1]].map(([v,i])=>pf.map(p=>{const e=i?inn(p):p;return F(e[0],v,e[1])}));
 for(let j=0;j<3;j++)for(let i=0;i<pf.length;i++){const n=(i+1)%pf.length;q(R[j][i],R[j][n],R[j+1][n],R[j+1][i],c,k,[0,0,1,1])}
 for(const r of [R[0],R[3]])for(let i=1;i<pf.length-1;i++)q(r[0],r[i],r[i+1],r[0],c,k)
}
// ---------- the painted sheet ----------
const ATL={},SZ=2048,SH=3072;const S=n=>{const a=ATL[n];if(!a)throw Error('no sign '+n);return a};
function signs(){
 const cv=document.createElement('canvas');cv.width=SZ;cv.height=SH;const g=cv.getContext('2d');let X=0,Y=0,H=0;
 const put=(name,w,h,f)=>{if(X+w>SZ){X=0;Y+=H;H=0}g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';f(g,w,h);g.restore();ATL[name]=[(X+2)/SZ,(Y+2)/SH,(X+w-2)/SZ,(Y+h-2)/SH];X+=w;H=max(H,h);if(Y+H>SH)throw Error('sheet full')};
 const bg=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)},t=(g,s,x,y,f,c,m)=>{g.font=f;g.fillStyle=c;g.fillText(s,x,y,m)};
 // weathering: bites and runs taken out of paint
 const wear=(g,w,h,n,a=.5)=>{g.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){g.fillStyle='rgba(0,0,0,'+a*hh(i,w)+')';const x=hh(i,1)*w,y=hh(i,2)*h,r=2+hh(i,3)**3*h*.12;g.fillRect(x,y,r*(.4+hh(i,5)),r*(.6+2.4*hh(i,4)))}g.globalCompositeOperation='source-over'};
 const dirt=(g,w,h,n,c='20,16,12')=>{for(let i=0;i<n;i++){g.fillStyle='rgba('+c+','+.16*hh(i,w+3)+')';g.fillRect(hh(i,11)*w,hh(i,12)*h,2+hh(i,13)*9,h*.35*hh(i,14))}};
 const ghost=(name,w,h,lines,c)=>put(name,w,h,(g,w,h)=>{for(const [s,y,f] of lines)t(g,s,w/2,h*y,f,c,w*.94);wear(g,w,h,420,.8)});
 ghost('ghostKestrel',1024,256,[['KESTREL',.36,'900 138px Arial Black, Arial'],['ROPE  ·  CANVAS  ·  CORDAGE',.77,'700 52px Georgia']],'#d8cdb2');
 ghost('ghostFoundry',1024,256,[['BAYARD & SONS',.34,'700 112px Georgia'],['IRON FOUNDRY      EST. 1911',.76,'700 56px Georgia']],'#cfc6b4');
 ghost('ghostCoffee',768,256,[['Marlow’s',.36,'italic 700 128px Georgia'],['ROASTED ON THE DOCKS',.79,'700 46px Arial']],'#d9b98a');
 ghost('ghostBond',1024,200,[['HALCYON BONDED WAREHOUSE',.36,'700 74px Georgia'],['No. 4',.78,'700 56px Georgia']],'#d6d0c0');
 for(const n of [1,2,3])put('slow'+n,128,192,(g,w,h)=>{bg(g,w,h,'#eeb211');g.fillStyle='#0c0c0c';for(let i=0;i<n;i++){const y=h*(.5+(i-(n-1)/2)*.27);g.beginPath();g.moveTo(8,y+30);g.lineTo(w-8,y-8);g.lineTo(w-8,y-32);g.lineTo(8,y+6);g.fill()}g.strokeStyle='#0c0c0c';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10)});
 // Siberia: the stencil, the same on every road (../kessler-street.js)
 put('siberia',512,330,(g,w,h)=>KESSLER.stencil(g,w,h));
 put('steeldoor',160,256,(g,w,h)=>{bg(g,w,h,'#3b4149');g.fillStyle='#2a2f36';g.fillRect(0,0,w,7);g.fillRect(0,0,7,h);g.fillRect(w-7,0,7,h);for(let i=0;i<5;i++)for(let j=0;j<9;j++){g.fillStyle='#565d66';g.beginPath();g.arc(20+i*30,18+j*27,3,0,TAU);g.fill()}g.fillStyle='#14171b';g.fillRect(52,58,56,15);g.fillStyle='#8b929a';g.fillRect(w-34,132,15,34);g.fillStyle='#30353c';g.fillRect(0,h-38,w,38);dirt(g,w,h,60)});
 const board=(name,w,h,a,b,bgc,fg)=>put(name,w,h,(g,w,h)=>{bg(g,w,h,bgc);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(8,8,w-16,h-16);t(g,a,w/2,h*(b?.38:.53),'bold '+round(h*(b?.40:.5))+'px Arial',fg,w-40);if(b)t(g,b,w/2,h*.76,'bold '+round(h*.2)+'px Arial',fg,w-40);dirt(g,w,h,70)});
 board('cold',640,128,'MERIDIAN COLD STORAGE','DOCKS 1 – 8      RECEIVING AT REAR','#24384f','#e8eef2');
 board('freight',640,128,'AURELIA FREIGHT CO.','SINCE 1938','#6a1f1a','#f1e6d0');
 board('machine',512,128,'ORTEGA MACHINE WORKS','','#20302a','#e9e2c8');
 board('tram',640,96,'PORT AURELIA TRAMWAYS   ·   CANAL STREET SHED','','#1d3b33','#efe3bd');
 board('scrap',512,128,'CANAL METALS','WE BUY SCRAP','#8a5a10','#15130f');
 board('terminal',1024,150,'CONTAINER TERMINAL 5','PORT OF AURELIA','#123a5c','#f0f4f6');
 const road=(name,a,b)=>put(name,1024,200,(g,w,h)=>{bg(g,w,h,'#0e5349');g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,9,w-18,h-18);t(g,a,w/2,h*(b?.42:.52),'bold 88px Arial','#fffceb',960);if(b)t(g,b,w/2,h*.79,'bold 44px Arial','#fffceb',900)});
 road('rdSlip','Slip Road','↓    TERMINAL 5    ↓');road('rdYard','North Yard','↓    RAIL CROSSING AHEAD    ↓');road('rdUnder','Coal Road','↑    CLEARANCE  21 FT');road('rdRef','Refinery Road','NO OPEN LIGHTS');road('rdCar','Carrier Way','↓    TRUCK ROUTE    ↓');road('rdCanal','Canal Street','↓    FOUNDRY DISTRICT    ↓');
 put('gemini',1024,110,(g,w,h)=>{bg(g,w,h,'#0a0d14');t(g,'GEMINI        II        GEMINI',w/2,h*.54,'italic bold 68px Arial','#d9ecff',980)});
 put('checker',256,64,(g)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f4f1e6':'#15161a';g.fillRect(i*16,j*16,16,16)}});
 put('chev',128,128,(g,w,h)=>{bg(g,w,h,'#f2a713');g.strokeStyle='#15161a';g.lineWidth=26;g.lineJoin='miter';g.beginPath();g.moveTo(42,8);g.lineTo(90,64);g.lineTo(42,120);g.stroke()});
 put('xbuck',256,256,(g,w,h)=>{g.translate(128,128);for(const [a,s] of [[.72,'RAILROAD'],[-.72,'CROSSING']]){g.save();g.rotate(a);g.fillStyle='#e9e9e2';g.fillRect(-122,-24,244,48);g.strokeStyle='#111';g.lineWidth=3;g.strokeRect(-119,-21,238,42);g.font='bold 34px Arial';g.fillStyle='#111';g.fillText(s,0,2,214);g.restore()}});
 put('rxr',128,256,(g,w,h)=>{g.strokeStyle='#dcdcd4';g.lineWidth=13;g.beginPath();g.moveTo(8,20);g.lineTo(120,236);g.moveTo(120,20);g.lineTo(8,236);g.stroke();g.font='bold 60px Arial';g.fillStyle='#dcdcd4';g.save();g.scale(1,1.6);g.fillText('R',18,80);g.fillText('R',110,80);g.restore();wear(g,w,h,120,.7)});
 put('rrwarn',128,128,(g,w,h)=>{g.fillStyle='#f2b51c';g.beginPath();g.arc(64,64,60,0,TAU);g.fill();g.strokeStyle='#111';g.lineWidth=9;g.beginPath();g.arc(64,64,52,0,TAU);g.moveTo(28,28);g.lineTo(100,100);g.moveTo(100,28);g.lineTo(28,100);g.stroke();g.font='bold 34px Arial';g.fillStyle='#111';g.fillText('R',28,66);g.fillText('R',100,66)});
 put('speed',96,128,(g,w,h)=>{bg(g,w,h,'#ecebe4');g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(5,5,86,118);t(g,'SPEED',48,24,'bold 20px Arial','#111');t(g,'LIMIT',48,46,'bold 20px Arial','#111');t(g,'25',48,90,'bold 56px Arial','#111')});
 put('notres',160,120,(g,w,h)=>{bg(g,w,h,'#e6e4da');bg(g,w,34,'#a3211a');t(g,'NOTICE',80,18,'bold 24px Arial','#fff');t(g,'NO TRESPASSING',80,62,'bold 17px Arial','#111');t(g,'PORT POLICE PATROL',80,92,'bold 12px Arial','#111');dirt(g,w,h,30)});
 put('clear',320,80,(g,w,h)=>{bg(g,w,h,'#f2b51c');t(g,'CLEARANCE  21′-0″',160,42,'bold 32px Arial','#111',300)});
 for(let i=1;i<=8;i++)put('n'+i,64,64,(g,w,h)=>{bg(g,w,h,'#d9d6c8');t(g,String(i),32,35,'bold 50px Arial','#14171c');dirt(g,w,h,12)});
 for(const [n,s,f] of [['kestrel','KESTREL','italic 900 96px Arial Black, Arial'],['boreal','BOREAL','900 96px Arial Black, Arial'],['orca','ORCALINE','900 90px Arial Black, Arial'],['tideway','tideway','italic 700 108px Georgia']])put('c_'+n,512,128,(g,w,h)=>{t(g,s,w/2,h*.54,f,'#f1efe6',490);wear(g,w,h,60,.5)});
 put('cdoor',128,136,(g,w,h)=>{bg(g,w,h,'#c9c9c9');for(let i=0;i<9;i++){g.fillStyle=i%2?'#a6a6a6':'#d6d6d6';g.fillRect(0,i*15+4,w,8)}g.fillStyle='#4a4a4a';g.fillRect(62,0,4,h);for(const x of [16,44,82,110]){g.fillStyle='#efefef';g.fillRect(x,2,5,h-4);g.fillStyle='#555';g.fillRect(x-5,78,15,7)}g.strokeStyle='#777';g.lineWidth=6;g.strokeRect(0,0,w,h);g.font='bold 9px Arial';g.fillStyle='#fff';g.fillText('22G1',96,22);dirt(g,w,h,40)});
 put('manhole',128,128,(g,w,h)=>{g.fillStyle='#4d4d4f';g.beginPath();g.arc(64,64,60,0,TAU);g.fill();g.strokeStyle='#1d1d1f';g.lineWidth=4;for(const r of [56,40,24]){g.beginPath();g.arc(64,64,r,0,TAU);g.stroke()}for(let i=0;i<12;i++){g.save();g.translate(64,64);g.rotate(i*PI/6);g.fillStyle='#1d1d1f';g.fillRect(-3,-54,6,12);g.fillRect(-3,-37,6,10);g.restore()}});
 put('drain',128,64,(g,w,h)=>{bg(g,w,h,'#4b4c4e');for(let i=0;i<9;i++){g.fillStyle='#08090a';g.fillRect(9+i*12.6,8,7,48)}});
 put('diesel',256,320,(g,w,h)=>{bg(g,w,h,'#f2f5f7');bg(g,w,84,'#0f4d86');t(g,'HARBOR',128,30,'bold 36px Arial','#fff');t(g,'TRUCK STOP',128,62,'bold 24px Arial','#fff');for(const [i,a,b] of [[0,'DIESEL','3.05'],[1,'REG','2.69'],[2,'COFFEE','.99']]){t(g,a,74,122+i*70,'bold 26px Arial','#222');bg2(g,134,96+i*70);t(g,b,188,124+i*70,'bold 36px Arial','#ff6a3a')}});
 function bg2(g,x,y){g.fillStyle='#14161a';g.fillRect(x,y,108,54)}
 put('wash',384,96,(g,w,h)=>{bg(g,w,h,'#0d2c44');t(g,'TRUCK WASH  24 H',192,50,'bold 36px Arial','#bfe9ff',350)});
 put('cafe',256,96,(g,w,h)=>{bg(g,w,h,'#3b0f10');t(g,'EAT',128,50,'italic bold 66px Georgia','#ffcf87')});
 put('billb',768,300,(g,w,h)=>{const a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#0a1a33');a.addColorStop(1,'#3a5d86');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#f3d9a0';g.beginPath();g.arc(610,120,62,0,TAU);g.fill();g.fillStyle='#0a1a33';for(let i=0;i<9;i++)g.fillRect(430+i*38,200-hh(i,4)*70,34,120);t(g,'ALTAIR',220,120,'96px Georgia','#f6ecd2');t(g,'FIFTY-FOUR FLOORS UP',220,196,'bold 24px Arial','#e7d6ac',380)});
 put('flammable',128,128,(g,w,h)=>{g.save();g.translate(64,64);g.rotate(PI/4);g.fillStyle='#b5221a';g.fillRect(-42,-42,84,84);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(-37,-37,74,74);g.restore();t(g,'FLAMMABLE',64,82,'bold 14px Arial','#fff');g.fillStyle='#fff';g.beginPath();g.moveTo(64,26);g.quadraticCurveTo(88,56,64,68);g.quadraticCurveTo(40,56,64,26);g.fill()});
 for(const [n,s] of [['t01','T-101'],['t02','T-102'],['t03','T-103'],['t04','T-104']])put(n,256,80,(g,w,h)=>t(g,s,128,42,'bold 66px Arial','#1a1c20'));
 put('tramdest',256,64,(g,w,h)=>{bg(g,w,h,'#0b0b0b');t(g,'7  FOUNDRY ST',128,34,'bold 32px Arial','#ffd88a')});
 texture('signs',cv,false);if(testing)window.sheet=cv
}
// text on the side of something to the left (-1) or right (1) of the road, read by someone on the road; and text facing oncoming traffic
const sideSign=(F,e,v,u0,u1,z0,z1,n,c=[1,1,1],k=6)=>e<0?q(F(u0,v,z1),F(u1,v,z1),F(u1,v,z0),F(u0,v,z0),c,k,S(n)):q(F(u1,v,z1),F(u0,v,z1),F(u0,v,z0),F(u1,v,z0),c,k,S(n));
const frontSign=(F,u,v0,v1,z0,z1,n,c=[1,1,1],k=6)=>q(F(u,v0,z1),F(u,v1,z1),F(u,v1,z0),F(u,v0,z0),c,k,S(n));
const decal=(s,x0,x1,l,n,c=[1,1,1],z=.016)=>q(at(s+l,x0,z),at(s+l,x1,z),at(s,x1,z),at(s,x0,z),c,6,S(n));

// ---------- street furniture ----------
function streetLight(s,e,{h=9.2,arm=2.6,c=SOD,pw=95,r=34,off=.5,fl=0}={}){
 const F=fr(s,e*(kerbAt(s)+off)),P=(a,z)=>F(0,-e*a,z);
 cyl(P(0,0),P(0,.9),.17,.15,8,STEEL);cyl(P(0,.9),P(0,h-1),.1,.07,8,STEEL);
 let p=P(0,h-1);for(let i=1;i<=5;i++){const a=i/5*PI/2,n=P(arm*(1-cos(a)),h-1+1.15*sin(a));beam(p,n,.075,.075,STEEL);p=n}
 const H=inner(F,0,-e*(arm+.35),h+.08);box(H,-.16,.16,-.42,.42,-.02,.14,[.3,.31,.32]);box(H,-.12,.12,-.3,.3,-.09,-.02,c,7,'tb');
 lamp(P(arm+.35,h-.15),c,pw,r,fl?-2:.28);glow(P(arm+.35,h-.08),mul(c,.8),2.3,fl?5:0,rnd());puff(P(arm+.35,h-.1),3.2,h,mul(c,.34),1)
}
function caged(F,u,v,z,e,c=COLD,pw=26,r=15,fl=0){ // bulkhead lamp on a wall, e = direction away from the wall along v
 box(F,u-.12,u+.12,min(v,v+e*.1),max(v,v+e*.1),z-.12,z+.2,DARK);cyl(F(u,v+e*.1,z+.06),F(u,v+e*.24,z-.02),.1,.1,8,c,7,1);
 lamp(F(u,v+e*.42,z-.05),c,pw,r,fl?-2:0);glow(F(u,v+e*.26,z),mul(c,.75),1.15,fl?5:0,rnd())}
function gooseneck(F,u,v,z,e,c=WARM,pw=30,r=15){beam(F(u,v,z),F(u,v+e*.8,z+.35),.05,.05,DARK);beam(F(u,v+e*.8,z+.35),F(u,v+e*1.1,z+.1),.05,.05,DARK);cyl(F(u,v+e*1.1,z+.16),F(u,v+e*1.12,z-.12),.08,.34,10,[.08,.12,.1]);cyl(F(u,v+e*1.12,z-.02),F(u,v+e*1.12,z-.13),.1,.1,6,c,7,1);lamp(F(u,v+e*1.12,z-.3),c,pw,r,.1);glow(F(u,v+e*1.12,z-.16),mul(c,.7),1.1);puff(F(u,v+e*1.12,z-.12),1.6,z,mul(c,.2),1)}
function bollards(s0,s1,e){for(let s=s0;s<s1;s+=2.4){sel(s);const w=e*(kerbAt(s)-.02+.14),F=fr(s,w);cyl(F(0,0,-.1),F(0,0,.82),.11,.095,8,[.05,.055,.06]);cyl(F(0,0,.82),F(0,0,.93),.12,.03,8,[.4,.3,.05]);
  const n=min(s1,s+2.4);for(const z of [.36,.7])beam(at(s,w,z),at(n,e*(kerbAt(n)+.12),z),.05,.05,[.13,.135,.14])}}
function jersey(s0,s1,e,c=CONC,stripe){const pf=[[0,-.1],[0,.08],[.19,.34],[.24,.95],[.42,.95],[.47,.34],[.66,.08],[.66,-.1]];
 for(let s=s0;s<s1;s+=4){sel(s);const b=s+3.94,w=kerbAt(s)-.02,w2=kerbAt(b)-.02,P=(y,ww,p)=>at(y,e*(ww+p[0]),p[1]);
  const cc=stripe&&floor(s/4)%2?stripe:mul(c,.85+.3*hh(s,e));
  for(let i=0;i<pf.length-1;i++)q(P(s,w,pf[i]),P(b,w2,pf[i]),P(b,w2,pf[i+1]),P(s,w,pf[i+1]),cc,4,[s,pf[i][1],b,pf[i+1][1]]);
  const E=[[0,-.1,.66],[.19,.34,.47],[.24,.95,.42]];for(const [y,ww] of [[s,w],[b,w2]])for(let i=0;i<2;i++)q(at(y,e*(ww+E[i][0]),E[i][1]),at(y,e*(ww+E[i][2]),E[i][1]),at(y,e*(ww+E[i+1][2]),E[i+1][1]),at(y,e*(ww+E[i+1][0]),E[i+1][1]),cc,4);
  if(floor(s/4)%3===0){const m=at(s+2,e*(w+.33),.95);box(inner(fr(s+2,e*(w+.33),.95),0,0),-.05,.05,-.05,.05,0,.1,e<0?[.9,.45,.05]:[.7,.8,.9],7)}}}
function armco(s0,s1,e){for(let s=s0;s<s1;s+=4){sel(s);const b=min(s1,s+4),w=e*(kerbAt(s)+.02),w2=e*(kerbAt(b)+.02);
  box(fr(s,w+e*.14),-.05,.05,-.08,.08,-.1,.78,[.16,.165,.17]);
  const zz=[[.36,0],[.43,.07],[.5,0],[.57,0],[.64,.07],[.71,0]];for(let i=0;i<5;i++)q(at(s,w-e*(.07-zz[i][1]),zz[i][0]),at(b,w2-e*(.07-zz[i][1]),zz[i][0]),at(b,w2-e*(.07-zz[i+1][1]),zz[i+1][0]),at(s,w-e*(.07-zz[i+1][1]),zz[i+1][0]),[.3,.32,.335],8);
  if(floor(s/4)%3===0)box(fr(s,w-e*.06),-.04,.04,-.02,.02,.8,.9,e<0?[.9,.45,.05]:[.7,.8,.9],7)}}
// pavement: kerb stone, slabs or rough ground behind it, down to the surrounding ground
function verge(s0,s1,e,w=2.6,c=[.2,.2,.195],k=4,kerb=.15){for(let s=s0;s<s1;s+=4){sel(s);const b=min(s1,s+4),a0=e*kerbAt(s),a1=e*kerbAt(b),z0=-.3,out=w+.1;
  q(at(s,a0,0),at(b,a1,0),at(b,a1,kerb),at(s,a0,kerb),[.3,.3,.29],4,[s,0,b,.2]);q(at(s,a0,kerb),at(b,a1,kerb),at(b,a1+e*.3,kerb),at(s,a0+e*.3,kerb),[.32,.315,.3],4,[s,0,b,.3]);
  q(at(s,a0+e*.3,kerb),at(b,a1+e*.3,kerb),at(b,a1+e*out,kerb),at(s,a0+e*out,kerb),c,k,[s,0,b,w]);
  const g=(y,x)=>{const p=at(y,x,0);p[2]=min(p[2]+kerb,groundH(p[0],p[1])-.25);return p};
  q(at(s,a0+e*out,kerb),at(b,a1+e*out,kerb),g(b,a1+e*out),g(s,a0+e*out),c,4,[s,0,b,1])}}
function drum(F,u,v,c=[.05,.12,.25],z=0){cyl(F(u,v,z),F(u,v,z+.88),.29,.29,10,c,8,1);for(const h of [.3,.6])cyl(F(u,v,z+h-.02),F(u,v,z+h+.02),.305,.305,10,c)}
function pallet(F,u,v,n=4,a=0){const G=inner(F,u,v,0,a);for(let i=0;i<n;i++){const z=i*.145;for(let j=0;j<4;j++)box(G,-.6+j*.33,-.6+j*.33+.2,-.5,.5,z+.1,z+.125,[.24,.16,.09]);for(const y of [-.46,-.04,.38])box(G,-.6,.6,y,y+.09,z,z+.1,[.17,.11,.065],8,'t')}}
function dumpster(F,u,v,c=[.04,.13,.08],a=0){const G=inner(F,u,v,0,a);extr(G,[[-.75,.18],[.6,.18],[.82,1.05],[.5,1.36],[-.75,1.5]],-1,1,c,8,.04);for(const y of [-1.04,.94])box(G,-.3,.3,y,y+.1,.8,.95,DARK);box(G,-.8,.55,-.98,0,1.47,1.53,[.03,.032,.035]);for(const x of [-.6,.5])for(const y of [-.8,.8])cyl(G(x,y-.04,.1),G(x,y+.04,.1),.1,.1,8,DARK,8,3)}
function hydrant(F,u,v){cyl(F(u,v,0),F(u,v,.1),.17,.17,8,[.45,.05,.03],8,1);cyl(F(u,v,.1),F(u,v,.58),.11,.1,8,[.45,.05,.03]);cyl(F(u,v,.58),F(u,v,.74),.13,.04,8,[.4,.4,.38],8,1);cyl(F(u-.2,v,.44),F(u+.2,v,.44),.06,.06,6,[.4,.4,.38],8,3)}
function spool(F,u,v,r=.9,a=0){const G=inner(F,u,v,0,a);for(const y of [-.45,.37])cyl(G(0,y,r),G(0,y+.08,r),r,r,18,[.26,.18,.11],8,3);cyl(G(0,-.4,r),G(0,.4,r),r*.55,r*.55,12,[.03,.03,.035])}
function cone(F,u,v){box(F,u-.17,u+.17,v-.17,v+.17,0,.04,[.5,.12,.02]);cyl(F(u,v,.04),F(u,v,.7),.13,.025,8,[.8,.18,.02]);cyl(F(u,v,.36),F(u,v,.5),.082,.056,8,[.7,.7,.68])}
function fence(F,u0,u1,v,h=2.6,c=[.22,.235,.25]){const n=max(1,round(abs(u1-u0)/3));wall(F,v,u0,u1,.08,h,c,13);for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n);cyl(F(u,v,0),F(u,v,h+.05),.035,.035,6,c);fine(()=>beam(F(u,v,h),F(u,v-.28,h+.34),.03,.03,c))}cyl(F(u0,v,h),F(u1,v,h),.028,.028,5,c);fine(()=>{for(let i=0;i<3;i++)beam(F(u0,v-.09*(i+1),h+.11*(i+1)),F(u1,v-.09*(i+1),h+.11*(i+1)),.016,.016,c)})}
function chevrons(s0,s1,e){for(let s=s0;s<=s1;s+=9){sel(s);const F=fr(s,e*(kerbAt(s)+.75),0,-.1*e);for(const y of [-.36,.36])cyl(F(0,y,0),F(0,y,1.95),.035,.035,6,STEEL);
  // the arrow points into the bend, away from the side the board stands on
  e>0?q(F(-.05,.55,2.1),F(-.05,-.55,2.1),F(-.05,-.55,1),F(-.05,.55,1),[1,1,1],6,S('chev')):frontSign(F,-.05,-.55,.55,1,2.1,'chev')}}
// three, two, one: the boards that say a right angle is coming
function brakeBoards(){for(const [s,n] of [[250,3],[460,2],[1190,3],[1896,2],[3216,3],[3732,3]])for(let i=1;i<=n;i++)for(const e of [-1,1]){const p=s===1896?s-18-74*(i-1):s-50*i+6;sel(p);const F=fr(p,e*(kerbAt(p)+.95));for(const y of [-.3,.3])cyl(F(.04,y,0),F(.04,y,2.7),.035,.035,6,STEEL);frontSign(F,-.02,-.5,.5,1.25,2.75,'slow'+i,[1.15,1.15,1.1]);q(F(.01,-.5,2.75),F(.01,.5,2.75),F(.01,.5,1.25),F(.01,-.5,1.25),[.2,.21,.22],8)}}
function overhead(s,name,h=5.6){sel(s);const W=kerbAt(s)+.7;for(const e of [-1,1]){const F=fr(s,e*W);for(const y of [-.28,.28])cyl(F(y,0,0),F(y,0,h+1.6),.085,.085,6,STEEL);for(let z=.4;z<h+1;z+=1.2)beam(F(-.28,0,z),F(.28,0,z+1),.05,.05,STEEL);box(F,-.6,.6,-.4,.4,0,.35,CONC,4)}
 const F=fr(s);for(const z of [h+.1,h+1.5])for(const y of [-.28,.28])cyl(F(y,-W,z),F(y,W,z),.06,.06,6,STEEL);for(let i=0;i<12;i++){const a=mix(-W,W,i/12),b=mix(-W,W,(i+1)/12);beam(F(-.28,i%2?b:a,h+.1),F(-.28,i%2?a:b,h+1.5),.04,.04,STEEL)}
 const w=4.6;frontSign(F,-.36,-w,w,h-.15,h+1.65,name);q(F(-.33,-w,h+1.65),F(-.33,w,h+1.65),F(-.33,w,h-.15),F(-.33,-w,h-.15),[.2,.21,.22],8);
 for(const y of [-2.6,0,2.6]){beam(F(-.3,y,h-.2),F(-1.3,y,h-.35),.04,.04,DARK);box(F,-1.45,-1.2,y-.3,y+.3,h-.42,h-.3,DARK);lamp(F(-1.35,y,h-.1),[1,.95,.85],7,6)}}
function steam(F,u,v,c=[.10,.085,.07],w=1,h=6){fine(()=>q(F(u-.5,v-.3,.03),F(u+.5,v-.3,.03),F(u+.5,v+.3,.03),F(u-.5,v+.3,.03),[1,1,1],6,S('drain')));const p=F(u,v,.05),f=rnd();for(let i=0;i<6;i++)puff(p,w,h,c,2,f+i/6,.16)}
function phonePole(F,u,v,h=9){cyl(F(u,v,0),F(u,v,h),.16,.11,8,[.12,.085,.06]);for(const z of [h-.5,h-1.4]){box(F,u-.06,u+.06,v-1.1,v+1.1,z,z+.12,[.13,.09,.06]);for(const y of [-1,-.5,.5,1])cyl(F(u,v+y,z+.12),F(u,v+y,z+.3),.04,.03,5,[.2,.25,.22])}return [-1,-.5,.5,1].map(y=>F(u,v+y,h-.2))}
function parkCar(F,u,v,a,mesh,paint){const G=inner(F,u,v,0,a),h=atan2(G.f[0],G.f[1]);parkedCars.push({p:G(0,0,.7),m:mm(tr(G(0,0,0)),rz(-h)),mesh,paint})}

// ---------- buildings ----------
// a window with a flat or slightly arched head, set in a projecting stone or brick surround
function sash(F,V,u0,u1,z0,z1,lit,c,arch=.0,n=6,m=5){
 const C=[c,c*1.7%1,lit],v=V(-.03);
 if(!arch)wall(F,v,u0,u1,z0,z1,C,9,[0,m,n,0]);
 else{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,za=z1+arch*(1-(2*a-1)**2),zb=z1+arch*(1-(2*b-1)**2),U=t=>mix(u0,u1,t);
   bag.quad([F(U(a),v,za),F(U(b),v,zb),F(U(b),v,z0),F(U(a),v,z0)],[[a*n,(za-z0)/(z1-z0)*m],[b*n,(zb-z0)/(z1-z0)*m],[b*n,0],[a*n,0]],[...nrm(F(0,0,0),F(1,0,0),F(0,0,1))],C,9)
   fine(()=>q(F(U(a),V(-.1),za+.26),F(U(b),V(-.1),zb+.26),F(U(b),V(-.1),zb),F(U(a),V(-.1),za),[.3,.16,.11],3,[a*3,.3,b*3,0]))}}
 box(F,u0-.15,u1+.15,...[V(-.2),V(0)].sort((a,b)=>a-b),z0-.18,z0,CONC,4);
 if(!arch)box(F,u0-.15,u1+.15,...[V(-.12),V(0)].sort((a,b)=>a-b),z1,z1+.28,CONC,4)
}
function roller(F,V,u0,u1,z0,z1,c,num,lit){
 // slats run across, so the rib coordinate is the height
 bag.quad([F(u0,V(-.02),z1),F(u1,V(-.02),z1),F(u1,V(-.02),z0),F(u0,V(-.02),z0)],[[z1,u0],[z1,u1],[z0,u1],[z0,u0]],nrm(F(0,0,0),F(1,0,0),F(0,0,1)),c,5);
 const s=(a,b)=>[a,b].sort((x,y)=>x-y);
 for(const u of [u0-.16,u1])box(F,u,u+.16,...s(V(-.16),V(0)),z0,z1+.1,STEEL);box(F,u0-.2,u1+.2,...s(V(-.4),V(0)),z1,z1+.42,mul(STEEL,.9));
 if(num)fine(()=>sideSign(F,V(0)<0?-1:1,V(-.42),(u0+u1)/2-.3,(u0+u1)/2+.3,z1+.55,z1+1.15,'n'+num))
 if(lit){q(F(u0,V(-.03),z0+.5),F(u1,V(-.03),z0+.5),F(u1,V(-.03),z0),F(u0,V(-.03),z0),WARM,7);lamp(F((u0+u1)/2,V(-1),z0+.35),WARM,16,9)}
}
function fireEscape(F,V,u,z0,fl,fh){
 const s=(a,b)=>[a,b].sort((x,y)=>x-y),c=[.06,.065,.07];
 for(let i=0;i<fl;i++){const z=z0+i*fh,a=V(0),b=V(-1.15);
  flat(F,z,u-2.6,u+2.6,...s(a,b),c,18);box(F,u-2.6,u+2.6,...s(b,V(-1.09)),z-.1,z+.02,c);for(const k of [-2.6,2.54])box(F,u+k,u+k+.06,...s(a,b),z-.1,z+.02,c);
  for(const h of [.5,1.02]){beam(F(u-2.6,b,z+h),F(u+2.6,b,z+h),.035,.035,c);for(const k of [-2.6,2.6])beam(F(u+k,a,z+h),F(u+k,b,z+h),.035,.035,c)}
  fine(()=>{for(let j=0;j<=12;j++)beam(F(u-2.6+j*.433,b,z),F(u-2.6+j*.433,b,z+1.02),.022,.022,c)});
  if(i<fl-1){const d=i%2?1:-1;for(const w of [-.45,-1])beam(F(u-d*1.9,V(w),z),F(u+d*1.7,V(w),z+fh),.05,.16,c);for(let j=1;j<11;j++){const t=j/11;flat(F,z+fh*t,u-d*1.9+d*3.6*t-.12,u-d*1.9+d*3.6*t+.12,...s(V(-.45),V(-1)),c,8)}beam(F(u-d*1.9,V(-1),z+.95),F(u+d*1.7,V(-1),z+fh+.95),.03,.03,c)}
  for(const k of [-2.2,2.2])beam(F(u+k,V(-1.05),z-.05),F(u+k,V(-.05),z-.9),.05,.05,c)}
 beam(F(u+2.2,V(-.9),z0),F(u+2.2,V(-.9),z0-2.1),.04,.04,c);beam(F(u+1.8,V(-.9),z0),F(u+1.8,V(-.9),z0-2.1),.04,.04,c);for(let z=z0-2;z<z0;z+=.32)beam(F(u+1.8,V(-.9),z),F(u+2.2,V(-.9),z),.025,.025,c)
}
// Brick warehouse. bays: one letter per bay at street level: D dock, R roller door at grade, W window, S steel door, B blank, G open dock with light inside
function warehouse(s0,s1,e,{fl=3,fh=4.3,d=22,c=BRK,bays='DDWSRDD',lit=.14,arch=.35,set=2.7,ghost,board,fire=[],tank,stack,blank,name,trim=CONC,lampc=WARM,top=1.1,F:F0}={}){
 const s=(s0+s1)/2,L=(s1-s0)/2,F=F0||fr(s);if(!F0)sel(s);const E=F0?0:kerbAt(s)+set,V=w=>e*(E+w),S2=(a,b)=>[V(a),V(b)].sort((x,y)=>x-y),H=5.2+fl*fh-fh,n=bays.length,bw=2*L/n;
 box(F,-L,L,...S2(0,d),-.6,H+top,c,3);
 box(F,-L-.06,L+.06,...S2(-.13,d),-.6,1.05,trim,4);
 for(const [a,b,w] of [[H-.2,H+.05,.14],[H+.05,H+.3,.26],[H+.3,H+.42,.38]])box(F,-L-w,L+w,...S2(-w,.3),a,b,w>.3?trim:c,w>.3?4:3);
 box(F,-L-.15,L+.15,...S2(-.15,.45),H+top,H+top+.16,trim,4);
 for(let i=0;i<=n;i++){const u=-L+i*bw;box(F,u-.38,u+.38,...S2(-.27,0),0,H-.2,mul(c,.94),3,'t')}
 for(let i=1;i<fl;i++)box(F,-L,L,...S2(-.09,0),5.2+(i-1)*fh-.35,5.2+(i-1)*fh-.15,trim,4);
 for(let i=0;i<n;i++){
  const u0=-L+i*bw+.8,u1=u0+bw-1.6,m=(u0+u1)/2,t=bays[i],num=1+(i+floor(s0))%8;
  if(!blank)for(let f=1;f<fl;f++){const z=5.2+(f-1)*fh+.75,h=hh(i*3+f,s0);if(h>.94){wall(F,V(-.04),u0,u1,z,z+2.6,[.16,.16,.155],4);continue}
   sash(F,V,u0,u1,z,z+2.35,lit,hh(i+f*7,s0+3),arch,8,6)}
  if(t==='D'||t==='G'){const z=1.15;box(F,u0-.45,u1+.45,...S2(-1.5,0),-.3,z,CONC,4);wall(F,V(-1.52),u0-.4,u1+.4,z-.3,z-.04,[1,1,1],19,[u0,z,u1,z-.3]);
   for(const u of [m-1.1,m+.75])box(F,u,u+.35,...S2(-1.68,-1.5),.45,1,[.02,.02,.022]);
   if(t==='G'){wall(F,V(-.02),u0+.3,u1-.3,z,z+2.9,[.16,.10,.05],7);fine(()=>{for(let j=0;j<3;j++){const w=.7+.5*hh(i,j);box(F,u0+.6+j*1.1,u0+.6+j*1.1+w,...S2(-.06,.02),z,z+.7+1.2*hh(j,i),[.07,.05,.035])}});for(const u of [u0+.14,u1-.3])box(F,u,u+.16,...S2(-.16,0),z,z+3,STEEL);box(F,u0+.1,u1-.1,...S2(-.35,0),z+2.9,z+3.3,STEEL);lamp(F(m,V(-1.2),z+2),WARM,44,15)}
   else roller(F,V,u0+.3,u1-.3,z,z+2.9,mul([[.16,.19,.2],[.2,.12,.08],[.1,.16,.15],[.22,.21,.19]][floor(hh(i,s0)*4)],.9),num,hh(i,s0+9)>.8);
   // canopy on tie rods
   const zz=z+3.55;q(F(u0-.3,V(0),zz+.25),F(u1+.3,V(0),zz+.25),F(u1+.3,V(-1.9),zz),F(u0-.3,V(-1.9),zz),[.13,.14,.15],5,[0,0,bw,2]);box(F,u0-.3,u1+.3,...S2(-1.95,-1.86),zz-.12,zz+.03,STEEL);for(const u of [u0,u1])beam(F(u,V(-1.8),zz),F(u,V(0),zz+1.3),.035,.035,STEEL);
   if(i%2===0)caged(F,m,V(0),z+3.25,-e,lampc,30,14)
  }else if(t==='R'){roller(F,V,u0,u1,0,3.9,mul([.17,.2,.22],.8+.5*hh(i,4)),num,hh(i,s0+1)>.7);for(const u of [u0-.28,u1+.28])cyl(F(u,V(-.5),0),F(u,V(-.5),1),.11,.11,8,[.6,.42,.03],8,1);gooseneck(F,m,V(0),4.7,-e,lampc)}
  else if(t==='W'){sash(F,V,u0,u1,1.6,3.9,lit*1.4,hh(i,s0+5),arch,8,6);fine(()=>{for(let u=u0+.3;u<u1;u+=.36)beam(F(u,V(-.15),1.6),F(u,V(-.15),4.05),.025,.025,DARK)})}
  else if(t==='S'){box(F,m-.75,m+.75,...S2(-.12,0),0,2.65,trim,4);sideSign(F,e,V(-.14),m-.55,m+.55,.15,2.45,'steeldoor');box(F,m-.8,m+.8,...S2(-.9,0),-.2,.15,CONC,4);caged(F,m,V(0),3.05,-e,hh(i,s0)>.5?COLD:WARM,24,13)}
  else wall(F,V(-.02),u0,u1,1.6,3.9,mul(c,.7),3)
 }
 for(const f of fire)fireEscape(F,V,f,5.3,fl-1,fh);
 // rain pipes
 fine(()=>{for(const u of [-L+bw*.5-1.95,L-bw*.5+1.9]){cyl(F(u,V(-.12),.2),F(u,V(-.12),H-.2),.07,.07,6,[.07,.075,.08]);box(F,u-.18,u+.18,...S2(-.28,0),H-.5,H-.15,[.07,.075,.08])}});
 if(ghost){const w=min(L*1.5,ghost[1]/2),z=ghost[2];sideSign(F,e,V(-.05),-w+(ghost[3]||0),w+(ghost[3]||0),z,z+w*2*ghost[4],ghost[0],[.75,.72,.66])}
 if(board){const [nm,w,u,z,r]=board;box(F,u-w/2-.06,u+w/2+.06,...S2(-.34,-.1),z-.06,z+w*r+.06,DARK);sideSign(F,e,V(-.36),u-w/2,u+w/2,z,z+w*r,nm);for(const k of [-.3,.3])gooseneck(F,u+w*k,V(-.1),z+w*r+.5,-e,WARM,16,8)}
 const R=H+top;box(F,-L*.6,-L*.6+3,...S2(d*.4,d*.4+3),R-.3,R+2.4,mul(c,.8),3);for(let i=0;i<4;i++){const u=mix(-L*.3,L*.8,i/4);cyl(F(u,V(d*.3+i),R-.3),F(u,V(d*.3+i),R+.9),.25,.25,8,STEEL);cyl(F(u,V(d*.3+i),R+.8),F(u,V(d*.3+i),R+1.25),.5,.12,8,STEEL)}
 if(tank!==undefined)waterTank(F,tank,V(d*.35),R);
 if(stack!==undefined)chimney(F,stack,V(d*.6),R-1,16)
 return {F,V,H,L}
}
function waterTank(F,u,v,z,r=2.1){for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){beam(F(u+a*r*.8,v+b*r*.8,z),F(u+a*r*.6,v+b*r*.6,z+4),.2,.2,DARK);beam(F(u+a*r*.8,v+b*r*.8,z),F(u-b*r*.65,v+a*r*.65,z+3.6),.08,.08,DARK)}
 cyl(F(u,v,z+4),F(u,v,z+8),r,r*.97,16,[.17,.115,.08],5);for(const h of [4.6,5.6,6.6,7.6])cyl(F(u,v,z+h),F(u,v,z+h+.08),r+.03,r+.03,16,DARK);cyl(F(u,v,z+8),F(u,v,z+9.5),r*1.1,.1,16,[.09,.08,.075],8);cyl(F(u,v,z+3.8),F(u,v,z+4),r*1.05,r*1.05,16,DARK,8,2)}
function chimney(F,u,v,z,h,r=1.3,c=BRKD,red=1){cyl(F(u,v,z),F(u,v,z+h),r,r*.72,18,c,3);cyl(F(u,v,z+h),F(u,v,z+h+.5),r*.86,r*.86,18,CONC,4,1);cyl(F(u,v,z+h-1.6),F(u,v,z+h-1.2),r*.84,r*.84,18,CONC,4);if(red)for(const a of [0,PI])glow(F(u+r*cos(a),v+r*sin(a),z+h+.6),REDL,1.7,3,0);const p=F(u,v,z+h+.4);for(let i=0;i<6;i++)puff(p,2.6,17,[.075,.06,.05],2,i/6,.055)}
// Steel-clad shed: ribbed sheets, gutters, a strip of daylight panels glowing, vents along the ridge
function shed(s0,s1,e,{h=8,d=26,c=[.16,.2,.22],set=3,doors=[],board,strip=1,gable=3,lampc=COLD,F:F0}={}){
 const s=(s0+s1)/2,L=(s1-s0)/2,F=F0||fr(s);if(!F0)sel(s);const E=(F0?0:kerbAt(s))+set,V=w=>e*(E+w),S2=(a,b)=>[V(a),V(b)].sort((x,y)=>x-y);
 box(F,-L,L,...S2(0,d),-.6,h,c,5,'t');box(F,-L-.05,L+.05,...S2(-.08,d+.05),-.6,1.3,CONC,4);
 for(const [a,b] of [[0,d/2],[d,d/2]])q(F(-L-.4,V(a)-(a?-e:e)*.5,h-.05),F(L+.4,V(a)-(a?-e:e)*.5,h-.05),F(L+.4,V(b),h+gable),F(-L-.4,V(b),h+gable),mul(c,.7),5,[-L,0,L,d/2]);
 for(const u of [-L,L])q(F(u,V(0),h),F(u,V(d),h),F(u,V(d/2),h+gable),F(u,V(d/2),h+gable),c,5);
 box(F,-L-.4,L+.4,...S2(-.62,-.46),h-.2,h,STEEL);
 if(strip){for(let u=-L+.6;u<L-2.5;u+=3)wall(F,V(-.04),u,u+2.6,h-2.1,h-.9,[.1,hh(u,s0),.45],9,[0,2,6,0])}
 for(let u=-L+4;u<L;u+=9){cyl(F(u,V(d/2),h+gable-.1),F(u,V(d/2),h+gable+.7),.4,.4,8,STEEL);cyl(F(u,V(d/2),h+gable+.7),F(u,V(d/2),h+gable+1.2),.75,.2,8,STEEL)}
 for(const [u,w,z,num,lt] of doors){roller(F,V,u-w/2,u+w/2,0,z,mul(c,1.5),num,lt);caged(F,u+w/2+.8,V(0),z+.4,-e,lampc,46,18)}
 if(board){const [nm,w,u,z,r]=board;box(F,u-w/2-.06,u+w/2+.06,...S2(-.3,-.05),z-.06,z+w*r+.06,DARK);sideSign(F,e,V(-.32),u-w/2,u+w/2,z,z+w*r,nm);for(const k of [-.3,.3])gooseneck(F,u+w*k,V(-.1),z+w*r+.5,-e,WARM,16,8)}
 return {F,V}
}

// ---------- port machinery ----------
const BOXC=[[.30,.05,.035],[.035,.11,.24],[.05,.17,.12],[.36,.16,.03],[.22,.225,.23],[.12,.035,.05],[.03,.15,.2],[.34,.27,.06],[.4,.4,.38]],LINES=['c_kestrel','c_boreal','c_orca','c_tideway'];
function container(F,u,v,z,id,long=12.19,along=1,lit=1){ // its length along u (or along v when along=0)
 const a=hh(id,1),c=mul(BOXC[floor(hh(id,2)*BOXC.length)],.8+.4*a),W=2.44,H=2.59;
 const G=along?F:inner(F,u,v,0,PI/2),U=along?u:0,V=along?v:0,u0=U-long/2,u1=U+long/2,v0=V-W/2,v1=V+W/2;
 box(G,u0,u1,v0,v1,z,z+H,c,15,'nf');
 for(const [uu,d] of [[u0,0],[u1,1]])q(G(uu,v0,z+H),G(uu,v1,z+H),G(uu,v1,z),G(uu,v0,z),mul(c,1.5),6,S('cdoor'));
 const f=mul(c,.8);for(const uu of [u0-.02,u1-.1])for(const vv of [v0-.02,v1-.1])box(G,uu,uu+.12,vv,vv+.12,z,z+H,f,8,'tb');
 if(hh(id,5)>.45)for(const e of [-1,1])sideSign(G,-e,e>0?v1+.03:v0-.03,U-long*.28,U+long*.28,z+.6,z+2.1,LINES[floor(hh(id,6)*4)],[.85,.85,.82])
}
function stack(F,u0,u1,v,high,id,gap=.5){let n=0;for(let u=u0+6.1;u<=u1-6;u+=12.19+gap,n++){const t=max(1,high-floor(hh(id+n,9)*2.3));for(let z=0;z<t;z++)container(F,u,v,z*2.6,id*31+n*7+z)}}
// lattice flood mast, lamps in a ring that point down
function mast(F,u,v,h,c=SOD,pw=420,r=62,n=6){
 const w=z=>mix(.85,.3,z/h);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){beam(F(u+a*w(0),v+b*w(0),0),F(u+a*w(h),v+b*w(h),h),.11,.11,STEEL);
  for(let z=0;z<h-2;z+=2.4){const y=z+2.4;beam(F(u+a*w(z),v+b*w(z),z),F(u-b*w(y),v+a*w(y),y),.05,.05,STEEL)}}
 box(F,u-.9,u+.9,v-.9,v+.9,-.4,.5,CONC,4);cyl(F(u,v,h),F(u,v,h+.3),1.5,1.5,10,STEEL,8,3);
 for(let i=0;i<n;i++){const a=TAU*i/n,x=1.5*cos(a),y=1.5*sin(a);box(inner(F,u+x,v+y,h-.1,a),-.2,.3,-.4,.4,-.3,.2,DARK);box(inner(F,u+x*1.25,v+y*1.25,h-.38,a),-.2,.25,-.34,.34,-.05,0,c,7)}
 lamp(F(u,v,h-1),c,pw*2.3,r*1.25,.12);glow(F(u,v,h-.5),mul(c,1.2),6);glow(F(u,v,h-.5),mul(c,.36),20);puff(F(u,v,h-.6),14,h,mul(c,.5),1);glow(F(u,v,h+1),REDL,.9,3,0)
}
// ship-to-shore crane; v grows toward the water. The boom reaches over the ship.
function crane(F,u,c,up=0,id=0){
 const P=(a,b,z)=>F(u+a,b,z),G=26,Y=13.5,Z=34,A=52,red=c,dk=mul(c,.55);
 for(const b of [0,G])for(const a of [-Y,Y]){beam(P(a,b,1.6),P(a*.86,b,Z),1.25,1.5,red);box(F,u+a-3.4,u+a+3.4,b-.9,b+.9,.2,1.9,dk);for(let i=-2;i<=2;i++)cyl(P(a+i*1.3,b-.3,.4),P(a+i*1.3,b+.3,.4),.4,.4,10,DARK,8,3)}
 for(const b of [0,G]){beam(P(-Y*.97,b,11),P(Y*.97,b,11),1.2,1.5,red);beam(P(-Y*.87,b,Z),P(Y*.87,b,Z),1.1,1.4,red)}
 for(const a of [-1,1]){beam(P(a*Y*.97,0,11),P(a*Y*.97,G,11),1,1.3,red);beam(P(a*Y*.86,0,Z),P(a*Y*.86,G,Z),1,1.3,red);beam(P(a*Y*.97,0,11.6),P(a*Y*.87,G,Z-1),.6,.6,dk)}
 // gantry beams, trolley rails, apex frame and stays
 const L=up?G+3:G+41;for(const a of [-3.1,3.1]){beam(P(a,-15,Z+1.8),P(a,G+3,Z+1.8),1,2.1,red);up?beam(P(a,G+3,Z+1.8),P(a,G+15,Z+42),.95,1.9,red):beam(P(a,G+3,Z+1.8),P(a,L,Z+1.8),.95,1.9,red);
  beam(P(a,0,Z+2.5),P(a*.6,G-3,A+4),.7,.7,red);beam(P(a,G,Z+2.5),P(a*.6,G-3,A+4),.85,.85,red);
  if(!up){beam(P(a*.6,G-3,A+4),P(a,G+20,Z+2.8),.22,.22,dk);beam(P(a*.6,G-3,A+4),P(a,L-3,Z+2.8),.22,.22,dk)}else beam(P(a*.6,G-3,A+4),P(a,G+11,Z+28),.22,.22,dk);beam(P(a*.6,G-3,A+4),P(a,-13,Z+2.8),.22,.22,dk)}
 if(!up)for(let b=-12;b<L;b+=6)beam(P(-3.1,b,Z+2.2),P(3.1,b,Z+2.2),.3,.3,dk);
 box(F,u-3.4,u+3.4,-13,-2,Z+2.9,Z+7,[.36,.37,.37],5);for(const z of [Z+4,Z+5.4])face(F,u-3.44,-12,-3,z,z+.7,[.4,.3,.8],9,[0,2,9,0]);
 // stair tower and operator's cab
 for(let z=2;z<Z;z+=4)beam(P(-Y*.9-1.2,(z/4%2?-1:1)*1.2,z),P(-Y*.9-1.2,(z/4%2?1:-1)*1.2,z+4),.3,.12,dk);
 const t=up?G-6:G+8+hh(id,3)*14;box(F,u-1.3,u+1.3,t-1.4,t+1.2,Z-2.6,Z-.2,[.4,.42,.42]);q(P(-1.1,t+1.23,Z-.6),P(1.1,t+1.23,Z-.6),P(1.1,t+1.23,Z-2.2),P(-1.1,t+1.23,Z-2.2),[.75,.95,1],7);
 if(!up){for(const a of [-2,2])for(const b of [-1,1])wire(P(a,t-4+b,Z),P(a*1.6,t-4+b,17),0,.03,DARK,1);box(F,u-6,u+6,t-5.1,t-2.9,16.4,17.1,[.5,.36,.04])}
 for(const a of [-Y*.6,Y*.6])for(const b of [1,G-1]){lamp(P(a,b,Z-2),COLD,360,56,.1);glow(P(a,b,Z-1.5),mul(COLD,.8),3.6);puff(P(a,b,Z-1.5),8,Z-2,mul(COLD,.19),1)}
 for(const b of up?[]:[G+12,G+26,G+39])glow(P(0,b,Z+.4),mul(COLD,.7),2.6);
 for(const [a,b,z] of [[0,G-3,A+5],[-3,-15,Z+3.4],up?[0,G+15,Z+43]:[0,L,Z+3.4]]){glow(P(a,b,z),REDL,3.4,3,id*.31);glow(P(a,b,z),mul(REDL,.5),1.2)}
 for(const a of [-Y,Y])glow(P(a,-1.2,2.4),[1,.55,.08],1.3,3,.4+id*.2)
}
function ship(F,u0,u1,v,hull,W=30){ // bow toward u1
 const N=26,D=13,K=[.09,.025,.02],st=i=>{const t=i/N,b=t>.8?1-((t-.8)/.2)**2.2:t<.06?.82+3*t:1;return [mix(u0,u1,t),W/2*max(.015,b),D+(t>.86?3.2*sm(.86,.9,t):0)+(t<.14?0:0)]};
 for(let i=0;i<N;i++){const [a,wa,za]=st(i),[b,wb,zb]=st(i+1),fa=i/N>.8?.78:1,fb=(i+1)/N>.8?.72:1;
  for(const e of [-1,1]){const m=v+W/2;q(F(a,m+e*wa,za),F(b,m+e*wb,zb),F(b,m+e*wb*fb,-.4),F(a,m+e*wa*fa,-.4),hull,4,[a*.4,za*.4,b*.4,0]);q(F(a,m+e*wa*fa,-.4),F(b,m+e*wb*fb,-.4),F(b,m+e*wb*fb*.97,-4.5),F(a,m+e*wa*fa*.97,-4.5),K,8);
   beam(F(a,m+e*wa,za+1),F(b,m+e*wb,zb+1),.08,.08,[.4,.4,.38])}
  const m=v+W/2;q(F(a,m-wa,za),F(a,m+wa,za),F(b,m+wb,zb),F(b,m-wb,zb),[.09,.045,.035],8)}
 {const [a,wa,za]=st(0),m=v+W/2;q(F(a,m-wa,za),F(a,m+wa,za),F(a,m+wa,-4.5),F(a,m-wa,-4.5),hull,4,[0,5,wa*.8,0]);}
 const m=v+W/2;let id=floor(u0)+5;for(let u=mix(u0,u1,.2);u<mix(u0,u1,.8);u+=13.4){const hi=2+floor(hh(u,3)*4);for(let j=0;j<10;j++){const t=max(1,hi-(hh(u,j)>.75?1:0));for(let z=0;z<t;z++)if(j===0||j===9||z===t-1||hh(u,j+1)>.75)container(F,u,m-W/2+2.9+j*2.7,D+1+z*2.6,id++)}}
 const a=mix(u0,u1,.05),b=a+15;box(F,a,b,m-W/2+1,m+W/2-1,D,D+24,[.5,.5,.48]);box(F,a+3,b+2,m-W/2-2,m+W/2+2,D+24,D+28,[.52,.52,.5]);
 for(let z=0;z<8;z++)for(const vv of [m-W/2+.95])wall(F,vv,a+1,b-1,D+1+z*2.9,D+2.2+z*2.9,[.3,hh(z,3),.8],9,[0,2,14,0]);for(let z=0;z<8;z++)face(F,b+.05,m-W/2+2,m+W/2-2,D+1+z*2.9,D+2.1+z*2.9,[.3,hh(z,5),.7],9,[0,2,26,0]);
 for(let z=0;z<8;z++)face(F,a-.05,m-W/2+2,m+W/2-2,D+1+z*2.9,D+2.1+z*2.9,[.3,hh(z,7),.75],9,[0,2,26,0]);for(const z of [3.4,12,20]){face(F,a-.3,m-W/2+1,m+W/2-1,D+z,D+z+.12,[.5,.5,.48],8);glow(F(a-1,m,D+z+1),[1,.9,.7],2.4)}face(F,b+2.05,m-W/2-1.5,m+W/2+1.5,D+25.2,D+27,[.05,.09,.1],7);cyl(F(a+4,m,D+28),F(a+3,m,D+38),2.6,2.2,12,hull);beam(F(b,m,D+28),F(b,m,D+42),.5,.5,[.5,.5,.48]);glow(F(b,m,D+42.5),[1,.95,.85],3);glow(F(u1-6,m,D+12),[1,.95,.85],3);beam(F(u1-6,m,D+3),F(u1-6,m,D+12),.3,.3,[.5,.5,.48]);
 for(const z of [4,14]){lamp(F(a+z,m-W/2-2,D+4),COLD,90,30);glow(F(a+z,m-W/2-.2,D+3),COLD,2)}
 for(const [x,y] of [[u0+8,u0-9],[u0+20,u0+2],[u1-14,u1+6],[u1-26,u1-40]])wire(F(x,v+(x>u1-30?3:.4),D-1),F(y,v-4,.8),1.2,.05,[.18,.16,.12])
}
// road truck, nose toward +u. A long-nosed tractor with rounded panels, and a trailer
function wheel(F,u,v,r=.5,w=.3){cyl(F(u,v-w/2,r),F(u,v+w/2,r),r,r,14,[.018,.018,.02],8,3);for(const e of [-1,1])cyl(F(u,v+e*(w/2+.005),r),F(u,v+e*(w/2+.02),r),r*.55,r*.42,10,[.28,.29,.3],8,3)}
function tractor(F,c){
 extr(F,[[-1.1,.95],[1.35,.95],[1.35,1.6],[1.25,2.55],[1.0,3.05],[.2,3.3],[-1.1,3.35]],-1.12,1.12,c,8,.12);
 extr(F,[[1.2,.75],[3.35,.75],[3.42,1.2],[3.36,1.85],[3.0,2.02],[1.3,2.15]],-.86,.86,c,8,.12);
 for(const e of [-1,1]){extr(F,[[1.75,.72],[1.95,1.12],[2.35,1.3],[2.8,1.18],[3.2,.78],[3.3,.6],[3.1,.6],[2.9,.92],[2.35,1.1],[2.05,.95],[1.95,.6]],e>0?.8:-1.16,e>0?1.16:-.8,c,8,.03);wheel(F,2.45,e*.98);cyl(F(-1.25,e*1.0,.9),F(-1.25,e*1.0,4.0),.085,.085,8,[.5,.51,.53]);cyl(F(.1,e*1.08,.55),F(1.2,e*1.08,.55),.3,.3,10,[.42,.43,.45],8,3);
  q(F(1.05,e*1.13,2.75),F(.1,e*1.13,2.85),F(.1,e*1.13,2.0),F(1.2,e*1.13,1.95),[.01,.014,.02],9,[.1,.1,.2,.2]);beam(F(1.4,e*1.3,2.8),F(1.4,e*1.3,2.1),.08,.22,[.4,.41,.43]);box(F,3.36,3.44,e*.66-.12,e*.66+.12,1.12,1.34,[.3,.3,.28])
  for(const u of [-2.4,-3.7])wheel(F,u,e*.92,.5,.5)}
 q(F(1.36,-.98,2.62),F(1.36,.98,2.62),F(1.43,.98,2.02),F(1.43,-.98,2.02),[.01,.014,.02],9,[.1,.1,.2,.2]);q(F(3.45,-.5,1.8),F(3.45,.5,1.8),F(3.5,.5,.95),F(3.5,-.5,.95),[.3,.31,.33],18,[0,0,.9,1]);box(F,3.4,3.62,-1.1,1.1,.5,.82,[.42,.43,.45]);box(F,-4.4,1.4,-.45,.45,.75,1.0,DARK);
 for(const y of [-.7,-.35,0,.35,.7])box(F,.9,1,y-.06,y+.06,3.2,3.28,[1,.5,.08],7)
}
function trailer(F,u1,c,L=13.4,name){const u0=u1-L;box(F,u0,u1,-1.28,1.28,1.2,4.0,c,5);for(const z of [1.12,3.98])box(F,u0-.04,u1+.04,-1.31,1.31,z,z+.1,[.3,.31,.32],8,'b');
 q(F(u0-.05,-1.2,3.95),F(u0-.05,1.2,3.95),F(u0-.05,1.2,1.25),F(u0-.05,-1.2,1.25),mul(c,1.4),6,S('cdoor'));
 for(const e of [-1,1]){for(const u of [u0+1.1,u0+2.35])wheel(F,u,e*.95,.5,.5);beam(F(u1-2.6,e*.7,1.15),F(u1-2.6,e*.7,.05),.12,.12,DARK);for(const y of [.95,1.15])box(F,u0-.1,u0-.04,e*y-.08,e*y+.08,.95,1.07,[.7,.02,.01],7);if(name)sideSign(F,-e,e*1.31,u0+3,u1-3,2,3.5,name,[.8,.8,.78])}
 box(F,u0,u1,-.5,.5,.95,1.15,DARK)}
const truck=(F,c,tc,name)=>{tractor(F,c);trailer(F,-.2-1.2,tc,13.2,name)};
// ---------- railway ----------
function track2(F,u0,u1,v){for(const e of [-.72,.72])box(F,u0,u1,v+e-.036,v+e+.036,.06,.2,[.30,.27,.25]);fine(()=>{for(let u=u0;u<u1;u+=.75)box(F,u,u+.24,v-1.25,v+1.25,-.02,.1,[.10,.075,.055],8)})}
function bogie(F,u,v){box(F,u-1.35,u+1.35,v-1.05,v-.85,.5,.85,DARK);box(F,u-1.35,u+1.35,v+.85,v+1.05,.5,.85,DARK);for(const d of [-.9,.9])for(const e of [-.72,.72])cyl(F(u+d,v+e-.07,.66),F(u+d,v+e+.07,.66),.46,.46,12,[.14,.11,.09],8,3)}
function wagon(F,u,v,type,id){const L=type==='hop'?11.5:15,h=L/2,c=[[.22,.075,.05],[.10,.11,.12],[.06,.13,.17],[.30,.21,.07]][floor(hh(id,1)*4)];
 bogie(F,u-h+2.2,v);bogie(F,u+h-2.2,v);box(F,u-h,u+h,v-.35,v+.35,.95,1.2,DARK);for(const d of [-1,1])box(F,u+d*(h+.0)-.35,u+d*h+.35,v-.12,v+.12,.85,1.1,DARK);
 if(type==='box'){box(F,u-h,u+h,v-1.5,v+1.5,1.2,4.3,c,5);for(const e of [-1,1]){box(F,u-1.5,u+1.5,v+e*1.53-.04,v+e*1.53+.04,1.3,4.1,mul(c,.8));for(const d of [-.9,0,.9])beam(F(u+d,v+e*1.6,1.4),F(u+d,v+e*1.6,4),.05,.05,c)}box(F,u-h,u+h,v-1.2,v+1.2,4.3,4.5,mul(c,.7))}
 else if(type==='tank'){cyl(F(u-h+.6,v,2.65),F(u+h-.6,v,2.65),1.42,1.42,18,[.045,.047,.05],8,3);cyl(F(u,v,4),F(u,v,4.5),.55,.55,10,DARK,8,1);for(const d of [-h+2,h-2])box(F,u+d-.2,u+d+.2,v-1.1,v+1.1,1.2,1.7,DARK);for(const e of [-1,1]){beam(F(u-h+1,v+e*.55,4.15),F(u+h-1,v+e*.55,4.15),.04,.04,STEEL);sideSign(F,-e,v+e*1.44,u-1,u+1,2.1,3.3,'flammable')}}
 else if(type==='hop'){const z=3.9;for(const e of [-1,1]){q(F(u-h,v+e*1.5,z),F(u+h,v+e*1.5,z),F(u+h-1.9,v+e*1.4,1.5),F(u-h+1.9,v+e*1.4,1.5),c,8);for(let i=0;i<8;i++){const d=mix(-h+1.2,h-1.2,i/7);beam(F(u+d,v+e*1.56,z),F(u+d*.82,v+e*1.48,1.5),.1,.12,mul(c,.8))}
   q(F(u+e*h,v-1.5,z),F(u+e*h,v+1.5,z),F(u+e*(h-1.9),v+1.4,1.5),F(u+e*(h-1.9),v-1.4,1.5),c,8)}for(let i=0;i<6;i++){const a=mix(-h+.3,h-.3,i/6),b=mix(-h+.3,h-.3,(i+1)/6),y=k=>z-.2+.75*sin(PI*(k/6*3%1));q(F(u+a,v-1.4,z-.1),F(u+b,v-1.4,z-.1),F(u+b,v,y(i+1)+.35),F(u+a,v,y(i)+.35),[.04,.038,.036],16);q(F(u+a,v+1.4,z-.1),F(u+b,v+1.4,z-.1),F(u+b,v,y(i+1)+.35),F(u+a,v,y(i)+.35),[.03,.028,.027],16)}}
 else{box(F,u-h,u+h,v-1.35,v+1.35,1.1,1.3,DARK);container(F,u,v,1.32,id+90)}
 return L+1.1}
function loco(F,u,v,c=[.04,.10,.16],lit=1){const a=[.75,.42,.03];
 for(const d of [-5.6,5.6])bogie(F,u+d,v);box(F,u-9,u+9,v-1.5,v+1.5,1.1,1.5,[.05,.052,.055]);wall(F,v-1.52,u-9,u+9,1.12,1.48,[1,1,1],19);wall(F,v+1.52,u-9,u+9,1.12,1.48,[1,1,1],19);
 extr(F,[[-8.4,1.5],[4.1,1.5],[4.1,3.7],[3.9,3.95],[-8.2,3.95],[-8.4,3.7]].map(p=>[p[0]+u,p[1]]),v-.98,v+.98,c,8,.14);extr(F,[[4,1.5],[7,1.5],[7,4.1],[6.7,4.5],[4.2,4.5],[4,4.2]].map(p=>[p[0]+u,p[1]]),v-1.5,v+1.5,c,8,.12);extr(F,[[7,1.5],[8.7,1.5],[8.75,2.6],[8.4,2.95],[7,3.0]].map(p=>[p[0]+u,p[1]]),v-.85,v+.85,c,8,.12);
 for(const e of [-1,1]){box(F,u-8.4,u+4,v+e*1.0-.01,v+e*1.0+.01,2.5,2.72,a);wall(F,v+e*1.52,u+4.5,u+6.6,3.1,4.05,[1,.75,.4].map(x=>x*(lit?.5:.05)),7);for(let i=0;i<5;i++)wall(F,v+e*1.0,u-7.6+i*2.2,u-6.2+i*2.2,2.9,3.6,DARK,18);fine(()=>{for(let x=-8.8;x<3.8;x+=1.5)beam(F(u+x,v+e*1.45,1.5),F(u+x,v+e*1.45,2.5),.035,.035,a);beam(F(u-8.8,v+e*1.45,2.5),F(u+3.8,v+e*1.45,2.5),.04,.04,a)})}
 q(F(u+7.03,v-1.2,4.1),F(u+7.03,v+1.2,4.1),F(u+7.03,v+1.2,3.2),F(u+7.03,v-1.2,3.2),[.02,.025,.03],9,[.1,.1,.2,.2]);for(let i=0;i<3;i++)cyl(F(u-6+i*2.4,v,3.95),F(u-6+i*2.4,v,4.2),.65,.65,12,DARK,8,1);
 if(lit)for(const e of [-.18,.18]){cyl(F(u+7.02,v+e,4.28),F(u+7.12,v+e,4.28),.12,.12,8,[1,.9,.7],7,1)}
 if(lit){glow(F(u+7.6,v,4.28),[1,.88,.62],3.6);glow(F(u+7.6,v,4.28),[.3,.26,.17],9);lamp(F(u+17,v,3.2),[1,.88,.65],58,30)}}
function crossingSignal(s,e,face1,flash=1){ // flashing-lamp post facing traffic that comes from behind (face1 = 1) or ahead (-1)
 const F=fr(s,e*(kerbAt(s)+.9)),o=-.12*face1;cyl(F(0,0,0),F(0,0,4.1),.075,.06,8,[.5,.51,.52]);box(F,-.3,.3,-.3,.3,0,.4,CONC,4);
 const W=.62,k=face1;k>0?frontSign(F,o,-W,W,3.2,4.44,'xbuck'):q(F(o,W,4.44),F(o,-W,4.44),F(o,-W,3.2),F(o,W,3.2),[1,1,1],6,S('xbuck'));
 for(const [y,ph] of [[-.42,0],[.42,.5]]){cyl(F(o*.6,y,2.75),F(o*1.6,y,2.75),.3,.3,14,[.012,.012,.014],8,3);cyl(F(o*1.7,y,2.75),F(o*1.8,y,2.75),.13,.13,10,flash?[.5,.03,.015]:[.12,.01,.01],7,3);if(flash)glow(F(o*2.4,y,2.75),REDL,2.2,5,ph)}
 beam(F(0,-.5,2.75),F(0,.5,2.75),.07,.07,STEEL);if(flash)lamp(F(o*8,0,2.7),REDL,16,14);
 // the barrier arm, up
 const g=.45*e;box(F,-.35,.35,g-.22,g+.22,.3,1.35,[.3,.31,.32]);const A=F(0,g,1.2),B=F(0,g-e*.5,8.4);for(let i=0;i<8;i++)beam(lerp(A,B,i/8),lerp(A,B,(i+1)/8),.06,.13,i%2?[.62,.62,.6]:[.6,.04,.025]);glow(B,REDL,.9,3,.2)}
// ---------- refinery ----------
function tank(F,u,v,r,h,n,c=[.42,.42,.40]){
 cyl(F(u,v,-.4),F(u,v,h),r,r,44,c,4);cyl(F(u,v,h),F(u,v,h+r*.09),r,.2,44,mul(c,.8),8);for(const z of [h-.1,h*.66,h*.33])cyl(F(u,v,z),F(u,v,z+.18),r+.12,r+.12,44,mul(c,.6));
 const m=44;for(const z of [h+.55,h+1.05])for(let i=0;i<m;i++){const a=TAU*i/m,b=TAU*(i+1)/m;beam(F(u+r*cos(a),v+r*sin(a),z),F(u+r*cos(b),v+r*sin(b),z),.05,.05,[.45,.35,.05])}fine(()=>{for(let i=0;i<m;i+=2){const a=TAU*i/m;beam(F(u+r*cos(a),v+r*sin(a),h),F(u+r*cos(a),v+r*sin(a),h+1.05),.05,.05,[.45,.35,.05])}});
 // spiral stair, on the side that faces the road
 const a0=v>0?-PI*.95:PI*.05;let p=0;for(let i=0;i<34;i++){const a=a0+i/34*2.1,z=i/34*h,R=r+.75,P=(d,z,k=0)=>F(u+d*cos(a+k),v+d*sin(a+k),z);q(P(r,z),P(R,z),P(R,z,.055),P(r,z,.055),[.2,.21,.2],18,[0,0,.8,.3]);const n=P(R,z+1);if(p)beam(p,n,.05,.05,[.45,.35,.05]);p=n;if(i%4===0)beam(P(R,z),n,.04,.04,[.45,.35,.05])}
 if(n){const e=v>0?1:-1,k=r*.42,pts2=8;const [a,b,c2,d]=S(n);for(let i=0;i<pts2;i++){const A=t=>(e>0?-PI/2:PI/2)+(t-.5)*.62*(e>0?-1:-1)*1,t0=i/pts2,t1=(i+1)/pts2,P=(t,z)=>F(u+(r+.05)*cos(A(t)),v+(r+.05)*sin(A(t)),z);q(P(t0,h*.8),P(t1,h*.8),P(t1,h*.8-r*.2),P(t0,h*.8-r*.2),[1,1,1],6,[mix(a,c2,t0),b,mix(a,c2,t1),d])}}}
function pipeRun(F,pts,r,c){for(let i=0;i<pts.length-1;i++)cyl(F(...pts[i]),F(...pts[i+1]),r,r,9,c);for(const p of pts.slice(1,-1)){const d=[[0,0,r*1.02]];cyl(F(p[0],p[1],p[2]-r*1.05),F(p[0],p[1],p[2]+r*1.05),r*1.12,r*1.12,9,c,8,3)}}
function column(F,u,v,h,r,c=[.34,.35,.34],id=0){cyl(F(u,v,0),F(u,v,h),r,r,16,c);cyl(F(u,v,h),F(u,v,h+r*.8),r,r*.3,16,c);cyl(F(u,v,h+r*.8),F(u,v,h+r*.8+2),.14,.14,6,STEEL);cyl(F(u,v,0),F(u,v,1.2),r*1.35,r*1.35,16,CONC,4,1);
 for(let z=6;z<h;z+=6.5){cyl(F(u,v,z),F(u,v,z+.12),r+1.1,r+1.1,16,[.2,.21,.2],18,3);const m=12;for(let i=0;i<m;i++){const a=TAU*i/m,b=TAU*(i+1)/m,R=r+1.08;beam(F(u+R*cos(a),v+R*sin(a),z+1),F(u+R*cos(b),v+R*sin(b),z+1),.05,.05,[.42,.33,.06])}
  for(const a of [.4,2.5,4.6]){glow(F(u+(r+1)*cos(a+z),v+(r+1)*sin(a+z),z+2.2),mul(hh(z,id)>.6?MERC:WARM,.85),1.5);box(F,u+(r+1)*cos(a+z)-.1,u+(r+1)*cos(a+z)+.1,v+(r+1)*sin(a+z)-.1,v+(r+1)*sin(a+z)+.1,z+2.1,z+2.3,WARM,7)}}
 beam(F(u,v-r-.3,0),F(u,v-r-.3,h),.5,.12,[.3,.3,.28]);glow(F(u,v,h+r*.8+2.2),REDL,2,3,id*.2)}
function flare(F,u,v,h){for(const a of [0,1,2]){const x=a*TAU/3;beam(F(u+5*cos(x),v+5*sin(x),0),F(u+.9*cos(x),v+.9*sin(x),h),.32,.32,[.42,.1,.07]);for(let z=0;z<h-6;z+=7){const R=y=>mix(5,.9,y/h),y=z+7,b=x+TAU/3;beam(F(u+R(z)*cos(x),v+R(z)*sin(x),z),F(u+R(y)*cos(b),v+R(y)*sin(b),y),.14,.14,[.4,.38,.36]);beam(F(u+R(y)*cos(x),v+R(y)*sin(x),y),F(u+R(y)*cos(b),v+R(y)*sin(b),y),.12,.12,[.4,.38,.36])}}
 cyl(F(u,v,0),F(u,v,h+3),.6,.5,10,[.3,.3,.3]);const p=F(u,v,h+2.6);puff(p,4.6,17,[1.5,.9,.5],4,0);puff(p,3.2,11,[1.3,.8,.4],4,.4);glow(F(u,v,h+8),[1,.42,.1],15);glow(F(u,v,h+8),[.34,.13,.03],62);lamp(F(u,v,h+7),[1,.45,.13],2600,170);for(const z of [h*.5,h*.97])glow(F(u+1.6,v,z),REDL,2.2,3,.5)}

// ---------- laying it all out ----------
const roadGap=(x,y)=>{let b=1e9;for(let i=0;i<LOOP;i+=3){const p=lap[i],d=(p[0]-x)**2+(p[1]-y)**2;if(d<b)b=d}return sqrt(b)};
const west=(x,y)=>mkF([x,y,groundH(x,y)],[-1,0],[0,1]),WEST=1;
const SEA=-3.4,wet3=[[300,1500,-460,1320],[60,300,130,272],[-330,-290,-460,-70]];
const isWet=(x,y)=>wet3.some(([a,b,c,d])=>x>a&&x<b&&y>c&&y<d);
function ground(){
 const bayHole=(()=>{const F=fr(4014.5),E=kerbAt(4014.5)+3.1,A=F(18,E,0),B=F(23,E+15.2,0);return [min(A[0],B[0]),max(A[0],B[0]),min(A[1],B[1]),max(A[1],B[1])]})();   // transitions: Siberia's bike bay (siberia(), openRoller)
 const X=[-760],Y=[-460];for(const [A,hi,cuts] of [[X,300,[-330,-290,60]],[Y,1320,[-70,130,272]]]){while(A[A.length-1]<hi){const a=A[A.length-1],n=cuts.find(c=>c>a+.1);let b=a+24;if(n!==undefined&&b>n-8)b=n;A.push(min(hi,b))}}
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length-1;j++){const a=X[i],b=X[i+1],c=Y[j],d=Y[j+1],mx=(a+b)/2,my=(c+d)/2;if(isWet(mx,my))continue;
  sel('g'+floor(a/170)+'_'+floor(c/170),640);const P=(x,y)=>[x,y,groundH(x,y)-.07];
  const yard=my>1004&&mx<165||mx<-300&&my>985,port=mx>120&&my>300&&my<1004,ref=mx<-500&&my>190||mx<-380&&my>500&&my<720&&mx<-486;
  const gc=yard?[.105,.098,.092]:port?[.19,.19,.185]:ref?[.14,.125,.11]:[.13,.125,.12],gk=yard?16:2,H=bayHole;
  // transitions (24 Dec, FR7/FR6): the ground stops at Siberia's bike bay (openRoller's ramp goes down under it; it covered the bay at street height)
  if(H&&a<H[1]&&b>H[0]&&c<H[3]&&d>H[2]){const x0=max(a,H[0]),x1=min(b,H[1]),y0=max(c,H[2]),y1=min(d,H[3]);
   for(const [e,f,g,h] of [[a,b,c,y0],[a,b,y1,d],[a,x0,y0,y1],[x1,b,y0,y1]])if(f-e>.01&&h-g>.01)q(P(e,g),P(f,g),P(f,h),P(e,h),gc,gk);continue}
  q(P(a,c),P(b,c),P(b,d),P(a,d),gc,gk)}
 // quay walls and water
 const edge=(x0,y0,x1,y1)=>{const n=Math.ceil(hypot(x1-x0,y1-y0)/24);for(let i=0;i<n;i++){const a=[mix(x0,x1,i/n),mix(y0,y1,i/n)],b=[mix(x0,x1,(i+1)/n),mix(y0,y1,(i+1)/n)],za=groundH(...a),zb=groundH(...b);sel('w'+floor(a[0]/150)+'_'+floor(a[1]/150),520);
  q([...a,za],[...b,zb],[...b,SEA-1.5],[...a,SEA-1.5],[.24,.235,.22],4,[i*24,za,i*24+24,SEA-1.5]);beam([...a,za+.1],[...b,zb+.1],.5,.4,[.33,.325,.31],4)}};
 edge(300,272,300,1320);edge(300,-460,300,130);edge(60,272,300,272);edge(60,130,60,272);edge(60,130,300,130);edge(-330,-460,-330,-70);edge(-290,-460,-290,-70);edge(-330,-70,-290,-70);
 for(const [a,b,c,d] of wet3){for(let x=a;x<b;x+=200)for(let y=c;y<d;y+=200){sel('sea'+x+'_'+y,1500);q([x,y,SEA],[min(b,x+200),y,SEA],[min(b,x+200),min(d,y+200),SEA],[x,min(d,y+200),SEA],[.02,.03,.04],11)}}
}
function skyline(){
 const tower=(x,y,w,d,h,t,c)=>{const z=-2;for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){const A=a?[x+a*w,y-d]:[x-w,y+b*d],B=a?[x+a*w,y+d]:[x+w,y+b*d];q([...A,z+h],[...B,z+h],[...B,z],[...A,z],c,10,[t,0,t+round((a?d:w)/1.9),round(h/3.5)])}q([x-w,y-d,z+h],[x+w,y-d,z+h],[x+w,y+d,z+h],[x-w,y+d,z+h],[.02,.02,.025],12);if(h>95)glow([x,y,z+h+3],REDL,7,3,hh(x,y))};
 const c=[.035,.04,.055];
 // downtown, south-east over the roofs
 sel('city',3000);for(let i=0;i<74;i++){const a=hh(i,1),x=330+a*760,y=-1040+hh(i,2)*420,k=exp(-(((x-640)/210)**2));tower(x,y,11+hh(i,3)*13,11+hh(i,4)*12,28+hh(i,5)*38+k*(30+hh(i,6)**2*190),i*13,mul(c,.7+.7*hh(i,7)))}
 tower(640,-800,17,17,214,900,[.05,.045,.05]);tower(640,-800,11,11,232,930,[.06,.055,.05]);glow([640,-800,240],[1,.82,.5],16);
 // the far shore across the harbour, and the east bay hills
 sel('shore',3000);for(let i=0;i<120;i++){const y=-420+i*18+hh(i,8)*9,x=1120+hh(i,9)*130;tower(x,y,7+hh(i,10)*12,8,7+hh(i,11)**2*34,i*7+300,mul(c,.8));if(i%2)glow([1104,y,5],mul(SOD,.85),5)}
 farTerminal();
 if(typeof FARWORLD!=='object')for(let i=0;i<50;i++){const r=1650,A=t=>[r*sin(t),r*cos(t)+300,60+60*vn(t*3.1+4,1)+40*vn(t*9,3)],a=i/50*TAU,b=(i+1)/50*TAU,p=A(a),n=A(b);q(p,n,[n[0],n[1],-5],[p[0],p[1],-5],[.028,.032,.046],12)}
 if(typeof FARWORLD!=='object')for(let i=0;i<150;i++){const t=hh(i,20)*TAU,r=1600;glow([r*sin(t),r*cos(t)+300,14+hh(i,21)*70],mul(hh(i,22)>.3?SOD:COLD,.5+.4*hh(i,23)),6+3*hh(i,24))}
}
// visual-places (24 Dec): the container terminal across the harbour, so the docks go on past the water instead of stopping in the haze: a row
// of ship-to-shore cranes along the far quay (some booms up, some down over a ship), their red lamps and the cold floods under the booms, a
// long lit quay edge and the hulls they work. Silhouettes only (no lamps of the scene's own: they are 700-900 m off); world.js lets tall steel
// keep more of itself through the haze
function farTerminal(){
 sel('farterm',3200);const X=1078,col=[.16,.075,.05],blu=[.05,.09,.17],F=mkF([X,0,0],[0,1],[1,0]);   // u north along the far quay, v east (inland); the water and we are at v < 0
 const seg=(A,B,w,c)=>beam(A,B,w,w,c,8);
 // the quay edge and its lamps, the stacks behind it
 box(F,-120,1060,-6,26,-1.2,1.4,[.16,.16,.16],4);for(let u=-110;u<1060;u+=22)glow(F(u,-4,9),mul(SOD,.9),6,6,0);
 for(let u=-100;u<1040;u+=14){const n=1+floor(hh(u,31)*3.4),c=[[.30,.09,.05],[.08,.16,.25],[.22,.2,.08],[.10,.20,.12],[.26,.26,.26]][floor(hh(u,32)*5)];box(F,u,u+12.2,8,26,1.4,1.4+n*2.6,mul(c,.7),8)}
 // two ships alongside
 for(const [u0,u1,c] of [[60,300,[.10,.13,.16]],[520,760,[.22,.06,.05]]]){box(F,u0,u1,-36,-6,-3,9,c,8);box(F,u1-28,u1-6,-32,-10,9,24,[.6,.6,.58],8);for(let z=12;z<24;z+=3)glow(F(u1-18,-10.2,z),mul(WARM,.6),2.2,6,0);
  for(let u=u0+10;u<u1-34;u+=12.4){const n=2+floor(hh(u,33)*3);box(F,u,u+12,-32,-10,9,9+n*2.6,mul([[.30,.09,.05],[.08,.16,.25],[.3,.28,.1],[.12,.24,.14]][floor(hh(u,34)*4)],.75),8)}
  glow(F(u0+4,-21,14),REDL,3,6,0);glow(F(u1-4,-21,26),[.3,1,.4],3,6,0)}
 // the cranes: an A-frame portal on four legs, the boom out over the water (or raised), red lamps on the apex and the boom tip
 for(let i=0;i<9;i++){const u=-40+i*120+hh(i,35)*30,up=hh(i,36)<.34,c=i%3===1?blu:col,Z=36,A=56,P=(a,b,z)=>F(u+a,b,z);
  for(const b of [2,26])for(const a of [-9,9])seg(P(a,b,0),P(a*.85,b,Z),1.3,c);
  for(const b of [2,26]){seg(P(-9,b,12),P(9,b,12),1,c);seg(P(-8,b,Z),P(8,b,Z),1.1,c)}for(const a of [-1,1])seg(P(a*8,2,Z),P(a*8,26,Z),1,c);
  const tip=up?P(0,-22,Z+52):P(0,-50,Z+2);for(const a of [-3,3]){seg(P(a,40,Z+2),P(a,2,Z+2),1.4,c);seg(P(a,2,Z+2),up?P(a,-16,Z+50):P(a,-50,Z+2),1.2,c);seg(P(a,14,Z+2),P(a*.6,14,A),.8,c);seg(P(a*.6,14,A),up?P(a,-14,Z+44):P(a,-36,Z+2),.3,c)}
  box(F,u-4,u+4,30,40,Z+2,Z+7,[.32,.33,.33],8);
  glow(P(0,14,A+1.4),REDL,6,3,i*.37);glow(tip,REDL,5.5,3,i*.37+.5);glow(P(0,40,Z+8),REDL,3,3,i*.37+.2);
  if(!up)for(const b of [-12,-28,-44])glow(P(0,b,Z),mul(COLD,.9),3.6,6,0);for(const b of [4,24])glow(P(0,b,Z-1),mul(COLD,.7),3,6,0);
  // its outline in work lamps, as the terminal's own cranes are on the drive to Siberia (../altair-to-siberia/neon.js scCrane): seen from the far side they are what reads
  const lit=(A,B,n,c)=>{for(let j=0;j<=n;j++)glow(lerp(A,B,j/n),c,3.4,6,0)},Wc=mul(i%2?COLD:WARM,.75);
  lit(P(0,40,Z+2.5),tip,up?9:14,Wc);lit(P(-9,2,1),P(-8,2,Z),5,Wc);lit(P(9,2,1),P(8,2,Z),5,Wc);lit(P(-8,2,Z),P(8,2,Z),3,Wc);lit(P(0,14,A),tip,up?6:8,mul(Wc,.8))}
}
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// sheds, yards and chimneys in the middle distance, wherever the road leaves room
function middle(){
 let n=0;for(let x=-690;x<280;x+=62)for(let y=-420;y<1280;y+=74){const X=x+18*hh(x,y),Y=y+18*hh(y,x),g=roadGap(X,Y),k=hh(x*3,y);n++;
  if(g<62||g>240||isWet(X,Y)||isWet(X+24,Y)||isWet(X-24,Y)||isWet(X,Y+24)||isWet(X,Y-24)||abs(X+466)<44||Y>1000&&Y<1075||X>210&&Y>290||k<.12)continue;
  sel('m'+floor(x/180)+'_'+floor(y/180),480);const F=inner(world(X,Y),0,0,0,hh(x,9)>.5?0:PI/2);
  if(k<.2&&!(X<-480&&Y>150)){tank(F,0,0,9+6*hh(x,y+2),9,null,[.3,.3,.29]);continue}
  const L=17+8*hh(y,3),D=24+8*hh(x,4),brick=hh(x,y+5)>.55,h=6+5*hh(x,y+7);
  if(brick){box(F,-L,L,-D/2,D/2,-.5,h+4,BRKD,3);box(F,-L-.2,L+.2,-D/2-.2,D/2+.2,h+3.6,h+4,CONC,4);for(const e of [-1,1])for(let f=0;f<2;f++)wall(F,e*(D/2+.04),-L+1.5,L-1.5,2.5+f*4.4,5+f*4.4,[.1,hh(x,f),.13],9,[0,5,36,0]);if(hh(x,y+8)>.6)chimney(F,L*.6,0,h+3,14+8*hh(y,1),1.2)}
  else shed(0,L*2,1,{F,h,d:D,set:-D/2,c:mul([[.16,.2,.22],[.2,.13,.09],[.13,.17,.14]][n%3],.8),strip:hh(x,y+6)>.5,doors:[]});
  const e=hh(x,2)>.5?1:-1;for(const u of [-L*.6,L*.6]){const c=hh(u,x)>.5?COLD:SOD;lamp(F(u,e*(D/2+1.4),5.4),c,44,20);glow(F(u,e*(D/2+.5),5.6),mul(c,.8),1.9)}}
}
function gantryLine(s0,s1,lo=0){ // tram wires on span wires between poles
 for(let s=s0;s<=s1;s+=34){sel(s);const w=kerbAt(s)+1.5;for(const e of [-1,1]){const F=fr(s,e*w);cyl(F(0,0,0),F(0,0,7.4),.13,.09,8,[.045,.09,.07]);cyl(F(0,0,0),F(0,0,.7),.2,.17,8,[.045,.09,.07]);cyl(F(0,0,7.4),F(0,0,7.6),.13,.02,8,[.045,.09,.07])}
  wire(at(s,-w,6.9),at(s,w,6.9),.45,.014);const n=min(s1,s+34);for(const x of [-2.5,2.5]){beam(at(s,x,6.5),at(s,x,6.28),.03,.03,DARK);if(n>s)wire(at(s,x,6.28),at(n,x,6.28),.12,.011,[.02,.02,.022],3)}}}
const lightsRow=(s0,s1,step,o={},both=0)=>{let i=0;for(let s=s0;s<=s1;s+=step,i++){sel(s);for(const e of both?[-1,1]:[i%2?1:-1])streetLight(s,e,{...o,fl:o.fl===i})}};

function foundry(){ // start and finish straight
 const A=3802,Z=LOOP+250;
 for(const e of [-1,1]){verge(A-2,Z,e,2.7,[.185,.18,.172],4);bollards(A,Z-4,e)}
 lightsRow(A+14,Z-14,34,{h:8.4,arm:2.1,pw:105});gantryLine(A+2,Z-6);
 siberia(3981.5,4047.5);KESSLER.next.forEach(neighbour);   // the front, and the buildings either side of it (../kessler-street.js), the door at s 4035
 // right side
 warehouse(3790,3854,1,{fl:4,bays:'RDDSDW',lit:.16,c:BRK,ghost:['ghostFoundry',42,13.6,0,.25],fire:[12],tank:-14});
 warehouse(4114,4150,1,{fl:4,bays:'DDGR',c:BRKD,lit:.12,ghost:['ghostBond',18,18.2,0,.195],fire:[-13],tank:20,lampc:SOD});
 alley(4154,1);warehouse(4162,4236,1,{fl:3,bays:'RWSWGWR',c:BRKY,lit:.4,fire:[2],arch:.5,board:['freight',13,-16,6,.2]});
 // left side: the foundry itself, still working
 works(3796,3854);
 cold(4080,4158);yardGap(4162,4226,-1);
 // across the end of the street
 const T=inner(fr(Z),0,0,0,0),G=inner(T,52.5,14,0,-PI/2);
 const W=warehouseAt(G,-46,50,{fl:4,bays:'RGDDDSDDDR',c:BRK,lit:.15,ghost:['ghostKestrel',60,13.4,-8,.25],tank:30,fire:[-26]});
 clutter(A+6,Z-16,-1,2.2);clutter(A+16,Z-10,1,2.2);
 for(const [s,x] of [[3840,-3.9],[3925,3.6],[4016,-.6],[4107,3.8],[4190,-3.7]]){sel(s);const F=fr(s,x);fine(()=>decal(s,x-.42,x+.42,.84,'manhole'));steamSoft(F)}
 for(let s=A+20;s<Z-10;s+=46)for(const e of [-1,1]){sel(s);const x=e*(kerbAt(s)-.35);fine(()=>decal(s,x-.25,x+.25,.95,'drain'))}
 overhead2(1.5);sel(4110);
 for(const [s,e,m,c] of [[4150,1,'towncar','black'],[4236,-1,'sedan','burgundy']]){const F=fr(s,e*(kerbAt(s)+5.6));parkCar(F,0,0,e>0?1.45:-1.5,m,PAINTS0[c])}
}
const PAINTS0={grey:[.2,.21,.23],navy:[.03,.07,.25],black:[.03,.03,.04],burgundy:[.46,.078,.16],white:[.78,.78,.75],silver:[.43,.42,.4],green:[.03,.2,.11]};
const steamSoft=F=>{const f=rnd();for(let i=0;i<5;i++)puff(F(0,0,.05),.75,4.6,[.085,.07,.055],2,f+i/5,.17)};
// the same warehouse facing any way: G's u runs along the front, the front faces -v
const warehouseAt=(G,a,b,o)=>warehouse(0,b-a,1,{...o,F:inner(G,(a+b)/2,0)});
function alley(s,e){ // a gap between buildings: bins, pipes, a lamp at the back, steam
 sel(s);const F=fr(s,e*(kerbAt(s)+3)),V=w=>e*w;box(F,-4.4,4.4,min(V(19),V(20)),max(V(19),V(20)),-.5,9,BRKD,3);caged(F,0,V(19),4.2,-e,MERC,40,18,1);dumpster(F,-2.6,V(6),[.04,.12,.08],e*1.5);dumpster(F,2.5,V(10),[.10,.05,.03],e*1.6);drum(F,-2.9,V(2.2));drum(F,-2.2,V(2.6),[.25,.08,.03]);pallet(F,2.6,V(3.4),6,.2);steam(F,1,V(5),[.09,.085,.075],.9,6);
 for(const z of [5.4,6.2])cyl(F(-4.4,V(8),z),F(4.4,V(8),z),.16,.16,8,[.1,.1,.1])}
function yardGap(s0,s1,e){const s=(s0+s1)/2,L=(s1-s0)/2,F=fr(s);sel(s);const E=kerbAt(s)+3,V=w=>e*(E+w);fence(F,-L,L,V(0),2.7);waterTank(F,-L*.35,V(20),0,3.2);truck(inner(F,L*.2,V(10),0,e*.5),[.28,.05,.03],[.4,.4,.38],'c_boreal');spool(F,-L*.6,V(4),1,.3);spool(F,-L*.6+2.6,V(4.6),.8,1);pallet(F,L*.7,V(3),7);pallet(F,L*.7,V(5),5,.3);mast(F,-L*.75,V(13),17,SOD,230,44,4);box(F,-L,L,min(V(34),V(35)),max(V(34),V(35)),-.5,7,BRKD,3);fine(()=>sideSign(F,e,V(-.06),-1,.6,1.2,2.2,'notres'))}
function clutter(s0,s1,e,w){for(let s=s0,i=0;s<s1;s+=7+9*hh(s,e),i++){sel(s);const F=fr(s,e*(kerbAt(s)+w)),k=hh(s,e+2);fine(()=>{
  if(k<.16)hydrant(F,0,-e*1.2);else if(k<.3){drum(F,0,0,[.05,.12,.25]);drum(F,.65,e*.1,[.22,.06,.03]);}else if(k<.45)pallet(F,0,0,3+floor(hh(s,5)*5),hh(s,6));else if(k<.55)dumpster(F,0,-e*.1,[[.04,.12,.08],[.05,.07,.12]][i%2],e*PI/2);else if(k<.66){cone(F,0,-e*1.3);cone(F,1.6,-e*1.1)}else if(k<.76)spool(F,0,0,.6,hh(s,4)*3)})}}
function overhead2(s){ // the line: a scaffold arch with two work lamps
 sel(s);const W=kerbAt(s)+.75,F=fr(s),c=[.34,.35,.37];for(const e of [-1,1]){for(const a of [-.5,.5])for(const b of [0,.9])cyl(F(a,e*(W+b),0),F(a,e*(W+b),7.2),.045,.045,6,c);for(let z=.6;z<7;z+=1.6){beam(F(-.5,e*W,z),F(.5,e*W,z+1.6),.04,.04,c);beam(F(-.5,e*W,z),F(-.5,e*(W+.9),z+1.6),.04,.04,c);beam(F(.5,e*W,z),F(.5,e*(W+.9),z),.04,.04,c)}
  const L=F(-.6,e*(W-.7),7.35);box(inner(F,-.6,e*(W-.7),7.2),-.2,.2,-.45,.45,0,.5,DARK);q(F(-.83,e*(W-.7)-.4,7.65),F(-.83,e*(W-.7)+.4,7.65),F(-.83,e*(W-.7)+.4,7.25),F(-.83,e*(W-.7)-.4,7.25),COLD,7);lamp(F(-3,e*(W-2),7),COLD,62,28);glow(L,mul(COLD,.9),3.4)}
 for(const z of [5.7,7])for(const a of [-.5,.5])cyl(F(a,-W-.9,z),F(a,W+.9,z),.05,.05,6,c);for(let i=0;i<12;i++){const a=mix(-W,W,i/12),b=mix(-W,W,(i+1)/12);beam(F(-.5,i%2?b:a,5.7),F(-.5,i%2?a:b,7),.035,.035,c)}
 frontSign(F,-.58,-5.2,5.2,5.82,6.94,'gemini',[.7,.85,1],14);frontSign(F,-.58,-5.2,5.2,5.45,5.8,'checker',[.8,.8,.8]);q(F(.56,5.2,6.94),F(.56,-5.2,6.94),F(.56,-5.2,5.82),F(.56,5.2,5.82),[.7,.85,1],14,S('gemini'))}
function siberia(s0,s1){ // no windows, no name by the door: one cold light, a rope, and the mark
 const s=(s0+s1)/2,L=(s1-s0)/2,F=fr(s);sel(s);const E=kerbAt(s)+3.1,V=w=>E+w,c=mul(KESSLER.brick,GK),H=12.6;
 box(F,-L,18,V(0),V(30),-.5,H,c,3);box(F,23,L,V(0),V(30),-.5,H,c,3);box(F,18,23,V(0),V(30),3.8,H,c,3);box(F,-L-.05,18,V(-.12),V(0),-.5,1.2,[.2,.2,.2],4);box(F,23,L+.05,V(-.12),V(0),-.5,1.2,[.2,.2,.2],4);   // the bike door (openRoller) is a gap in the blockfor(let i=0;i<=8;i++){const u=mix(-L+.5,L-.5,i/8);box(F,u-.45,u+.45,V(-.32),V(0),0,H-1.1,mul(c,.92),3,'t');if(i<8){const a=u+1.2,b=mix(-L+.5,L-.5,(i+1)/8)-1.2;wall(F,V(-.03),a,b,4.4,7.4,mul(c,.62),3);box(F,a-.1,b+.1,V(-.13),V(0),4.2,4.4,CONC,4)}}
 for(const [a,b,w] of [[H-1.1,H-.8,.3],[H-.8,H-.5,.42]])box(F,-L-w,L+w,V(-w),V(.3),a,b,c,3);box(F,-L-.2,L+.2,V(-.2),V(.5),H,H+.18,CONC,4);
 const d=-8; // the door, about ten metres past the line
 box(F,d-1.15,d+1.15,V(-.34),V(0),0,3.05,[.17,.18,.19],4);sideSign(F,1,V(-.36),d-.72,d+.72,.12,2.5,'steeldoor',[1.1,1.15,1.25]);box(F,d-1.6,d+1.6,V(-1.5),V(0),-.1,.12,CONC,4);
 extr(F,[[d-.55,3.25],[d+.55,3.25],[d+.55,3.5],[d+.35,3.68],[d-.35,3.68],[d-.55,3.5]],V(-1.0),V(-.05),DARK,8,.04);q(F(d-.45,V(-.95),3.24),F(d+.45,V(-.95),3.24),F(d+.45,V(-.15),3.24),F(d-.45,V(-.15),3.24),[.78,.92,1],7);
 lamp(F(d,V(-1.9),3.1),[.6,.8,1],17,22);lamp(F(d,V(-4),2.4),[.55,.76,1],46,20);glow(F(d,V(-1.1),3.1),[.62,.84,1],4.4);puff(F(d,V(-.7),3.2),2.4,3.2,[.16,.22,.3],1);
 sideSign(F,1,V(-.06),d+2.2,d+4.5,2.7,4.18,'siberia',[.95,1.05,1.15]);
 sideSign(F,1,V(-.06),11,15.4,6.78,9.62,'siberia',[.5,.56,.64]);
 // queue rope: brass posts, slack cord, along the wall and out to the kerb
 const post=(u,v)=>{cyl(F(u,v,.12),F(u,v,.16),.2,.2,12,[.34,.35,.38],8,1);cyl(F(u,v,.14),F(u,v,1.08),.028,.028,8,[.42,.43,.46]);cyl(F(u,v,1.08),F(u,v,1.16),.05,.03,8,[.5,.5,.54],8,1)},rope=(a,b)=>wire(F(...a,1.0),F(...b,1.0),.2,.028,[.03,.05,.13],8);
 for(const v of [V(-1.35)]){for(let i=0;i<8;i++){post(d-1.4-i*1.5,v);if(i)rope([d-1.4-(i-1)*1.5,v],[d-1.4-i*1.5,v])}}post(d+1.5,V(-1.35));post(d+1.5,V(-2.2));rope([d+1.5,V(-1.35)],[d+1.5,V(-2.2)]);
 roller(F,(w)=>V(w),-27,-21.5,0,3.8,[.13,.15,.18],null,0);gooseneck(F,-24.2,V(0),4.9,-1,COLD,36,15);openRoller(F,V,18,23);
 for(const u of [-16.5,3,27]){cyl(F(u,V(-.5),.2),F(u,V(-.5),H-1),.13,.13,8,[.07,.075,.085]);}cyl(F(-27,V(-.55),11),F(27,V(-.55),11),.3,.3,12,[.11,.12,.135]);for(let u=-26;u<27;u+=4)box(F,u-.08,u+.08,V(-.9),V(0),10.65,11.35,DARK);
 for(const u of [-15,8,20])extr(F,[[u,H],[u+3,H],[u+3,H+1.7],[u+2.6,H+2],[u+.4,H+2],[u,H+1.7]],V(6),V(10),[.2,.21,.22],8,.1);glow(F(0,V(3),H+3.4),REDL,1.6,3,.2);
 // what is parked on the street (../kessler-street.js KESSLER.parked, the same on the drive and on Going Home; this lap runs the street the
 // other way, s = door - u): friends' bikes nose to the wall in the spill of the door lamp, cars at the kerb on the pavement side of the
 // bollards. His 911 stands across the street where he left it; Aria's car is on the grid, she races it.
 const door=s+d;KESSLER.parked.forEach(([u,e,m,p],i)=>{if(m==='aria')return;const t=door-u,G0=fr(t);
  if(m==='996'){const G=inner(G0,0,e*(kerbAt(t)+1.55),.1,PI/2+.5+.07*(i%3)),h=atan2(G.f[0],G.f[1]);parkedBikes.push({p:G(0,0,.6),M:mm(tr(G(0,0,0)),mm(rz(-h),ry(-.17))),paint:p,k:'bike'});return}
  const G=inner(G0,0,e*(kerbAt(t)+1.2),.12,e>0?0:PI),h=atan2(G.f[0],G.f[1]);parkedBikes.push({p:G(0,0,.7),M:mm(tr(G(0,0,0)),rz(-h)),paint:p,k:'car',mesh:m==='porsche'?'e911':m})})
}
const GK=.5,parkedBikes=[];   // the drive's colours lit by this road's lamps and haze come out twice as bright: GK takes matte colours down to match
// one building of ../kessler-street.js KESSLER.next, drawn from its boxes. The door is at s 4006.5 (KESSLER u 0), s = 4006.5 - u; e +1 is the right of the road, Siberia's side.
function neighbour(nb){const [u0,u1,e]=nb,D=4006.5,sa=D-u1,sb=D-u0,s=(sa+sb)/2,F=fr(s);sel(s);const E=kerbAt(s)+3.1;
 for(const [k,a,b,v0,v1,z0,z1,c] of KESSLER.nbBoxes(nb)){const f0=D-s-b,f1=D-s-a;
  if(k==='g'){const v=e*(E+v0);q(F(e>0?f1:f0,v,z1),F(e>0?f0:f1,v,z1),F(e>0?f0:f1,v,z0),F(e>0?f1:f0,v,z0),c,7);continue}
  const x0=e*(E+v0),x1=e*(E+v1);box(F,f0,f1,min(x0,x1),max(x0,x1),z0,z1,mul(c,GK),k==='b'?3:4)}}
// Siberia's bike door (KESSLER.front.rollers[1]), rolled up: the head box and the drum, guide rails, a ramp going down to the bike bay, cold light
function openRoller(F,V,u0,u1){const m=(u0+u1)/2,c=[.2,.21,.22],R=9.5,zR=-2.7,S2=(a,b)=>[V(a),V(b)].sort((x,y)=>x-y);
 box(F,u0-.35,u1+.35,...S2(-.35,0),3.8,4.25,c);box(F,u0,u1,...S2(.3,1),3.3,3.8,[.12,.13,.14]);for(const u of [u0-.16,u1])box(F,u,u+.16,...S2(-.16,0),0,3.8,STEEL);
 q(F(u0,V(0),.02),F(u1,V(0),.02),F(u1,V(R),zR),F(u0,V(R),zR),[.09,.09,.1],4);for(let i=0;i<9;i++){const a=.6+i,z=t=>.02+zR*t/R;q(F(u0+.4,V(a),z(a)),F(u1-.4,V(a),z(a)),F(u1-.4,V(a+.12),z(a+.12)),F(u0+.4,V(a+.12),z(a+.12)),[.5,.36,.05],4)}
 for(const [a,b] of [[u0,u0+.05],[u1-.05,u1]])box(F,a,b,...S2(0,14),zR-.2,3.8,[.07,.072,.08],4);box(F,u0,u1,...S2(1,14),3.8,4,[.05,.052,.06],4);
 // transitions (24 Dec, FR7/FR6): the far end as siberia/ has it and the drive draws it (../../siberia/sidedoor.js, ../altair-to-siberia/landmarks.js siberiaDoor):
 // the bay's floor, the club's end wall (its face 13.75 m in) with the roller door in it rolled up, a strip curtain across, the club beyond lit cold,
 // and the light strips down both walls; it was a blue glow on a dark wall. The bike goes down to it after the race and comes up from it before (bikedoor.js)
 {const W2=1.2,DH=3.3,c0=m-W2,c1=m+W2,wE=13.75,wS=13.87,ST=[.5,.36,.05],WL=[.1,.105,.11],RV=[.09,.095,.1],FRM=[.16,.165,.17];
  flat(F,zR,u0,u1,V(R),V(wE),[.09,.09,.1],4);
  wall(F,V(wE),u0,c0,zR-.2,3.8,WL,4);wall(F,V(wE),c1,u1,zR-.2,3.8,WL,4);wall(F,V(wE),c0,c1,zR+DH,3.8,WL,4);
  face(F,c0,V(wE),V(14),zR,zR+DH,RV,4);face(F,c1,V(wE),V(14),zR,zR+DH,RV,4);flat(F,zR+DH,c0,c1,V(wE),V(14),RV,4);
  box(F,c0-.12,c0,V(wE-.1),V(wE),zR,zR+DH+.12,FRM,4);box(F,c1,c1+.12,V(wE-.1),V(wE),zR,zR+DH+.12,FRM,4);box(F,c0-.12,c1+.12,V(wE-.1),V(wE),zR+DH,zR+DH+.32,FRM,4);
  for(const a of [c0-.38,c1+.38])cyl(F(a,V(wE-.3),zR),F(a,V(wE-.3),zR+.92),.07,.07,8,ST,4,1);
  wall(F,V(15.2),c0,c1,zR,zR+DH,[.05,.08,.17],7);face(F,c0,V(14),V(15.2),zR,zR+DH,[.03,.032,.04],4);face(F,c1,V(14),V(15.2),zR,zR+DH,[.03,.032,.04],4);flat(F,zR,c0,c1,V(14),V(15.2),[.05,.05,.055],4);
  cyl(F(c0,V(wS),zR+DH-.06),F(c1,V(wS),zR+DH-.06),.03,.03,6,[.3,.31,.33],4);
  {const n=round((c1-c0)/.1)-1;for(let i=0;i<n;i++){const a=c0+i*.1-.02,b=a+.2,v=.86+.18*hh(i,3),d=wS+(i%2?.014:-.014);wall(F,V(d),a+.012,b-.012,zR+.04,zR+DH-.08,[.1*v,.15*v,.27*v],7)}}
  for(const u of [u0+.06,u1-.06])q(F(u,V(1.5),2.7),F(u,V(12.5),2.7+zR*.95),F(u,V(12.5),2.5+zR*.95),F(u,V(1.5),2.5),[1.2,1.55,2],7);
  lamp(F(m,V(11),zR+2.7),[.5,.7,1],2.6,6)}
 for(const t of [3,8,12.5])q(F(m-1.3,V(t-.15),3.78),F(m+1.3,V(t-.15),3.78),F(m+1.3,V(t+.15),3.78),F(m-1.3,V(t+.15),3.78),[1.4,1.75,2.1],7);
 lamp(F(m,V(1.6),3.2),[.6,.8,1],9,6);lamp(F(m,V(7),0),[.55,.75,1],8,6);glow(F(m,V(.4),2.6),[.5,.7,1],1.4)}
const noRider={includes:i=>i>=33};
function parkedInView(){const o=[];for(const b of parkedBikes){const d=hypot(b.p[0]-eye[0],b.p[1]-eye[1]),m=CARMESH[b.k==='bike'?'996':b.mesh];if(m&&d<(b.k==='bike'?120:180)&&inView(b.p,b.k==='bike'?2:3.5))o.push({m,k:b.k,s:0,M:b.M,d,vis:1,paint:b.paint,hide:b.k==='bike'?noRider:null,brake:0,steer:0,lean:0})}return o}
function works(s0,s1){ // saw-tooth roof with north lights, furnaces going behind the glass
 const s=(s0+s1)/2,L=(s1-s0)/2,F=fr(s);sel(s);const E=kerbAt(s)+2.7,V=w=>-(E+w),n=8,w=2*L/n,H=8.6;box(F,-L,L,V(34),V(0),-.5,H,BRKD,3);box(F,-L-.06,L+.06,V(0),V(-.12),-.5,1,CONC,4);
 for(let i=0;i<n;i++){const a=-L+i*w,b=a+w;q(F(a,V(0),H+4.2),F(a,V(34),H+4.2),F(b,V(34),H),F(b,V(0),H),[.09,.095,.1],5,[0,0,34,w]);face(F,a+.02,V(33),V(1),H+.3,H+3.9,[.1,.35,.75],9,[0,4,40,0]);q(F(a,V(0),H),F(b,V(0),H),F(a,V(0),H+4.2),F(a,V(0),H+4.2),BRKD,3,[0,0,w,0]);beam(F(a,V(-.1),H+4.25),F(b,V(-.1),H+.05),.25,.25,CONC,4);
  box(F,a-.35,a+.35,V(0),V(-.28),0,H,BRK,3);const hot=i===2||i===5;if(hot){wall(F,V(-.02),a+1.6,b-1.6,0,4.6,[.5,.17,.035],7);for(let j=0;j<2;j++)extr(F,[[a+2.4+j*3.6,0],[a+4.4+j*3.6,0],[a+4.2+j*3.6,1.9],[a+2.6+j*3.6,1.9]],V(.0),V(-.08),[.03,.02,.02],8,.02);box(F,a+1.3,b-1.3,V(0),V(-.4),4.6,5.1,STEEL);for(const u of [a+1.3,b-1.6])box(F,u,u+.3,V(0),V(-.3),0,4.6,STEEL);lamp(F((a+b)/2,V(-2),2),[1,.46,.16],40,24);glow(F((a+b)/2,V(-.6),2.2),[.5,.2,.05],6)}
  else if(i===0||i===7)roller(F,V,a+2,b-2,0,4.2,[.18,.1,.07],i+1);else{const z=2;wall(F,V(-.03),a+1.3,b-1.3,z,z+4.6,[.1,hh(i,3),.75],9,[0,9,18,0]);box(F,a+1.1,b-1.1,V(0),V(-.2),z-.2,z,CONC,4);box(F,a+1.1,b-1.1,V(0),V(-.14),z+4.6,z+4.9,CONC,4);lamp(F((a+b)/2,V(-1.2),3.6),[1,.6,.26],26,12)}}
 chimney(F,-L*.4,V(20),H,24,1.7);chimney(F,-L*.1,V(24),H,19,1.4);sideSign(F,-1,V(-.06),-13,13,6.95,8.5,'ghostFoundry',[.5,.48,.43]);caged(F,0,V(0),6.3,1,SOD,40,16)
}
function cold(s0,s1){const r=shed(s0,s1,-1,{h:9.5,d:30,c:[.33,.36,.38],set:6.5,strip:0,board:['cold',17,-6,6.6,.2],lampc:COLD});const F=r.F,V=r.V;box(F,-36,36,V(0),V(-2.2),-.3,1.2,CONC,4);wall(F,V(-2.22),-36,36,.9,1.16,[1,1,1],19);
 for(let i=0;i<7;i++){const u=-31+i*9.6;roller(F,V,u-1.5,u+1.5,1.2,4.2,[.5,.52,.53],i+1);for(const k of [-1.75,1.55])box(F,u+k,u+k+.22,V(0),V(-.75),1.2,4.4,[.02,.02,.022]);box(F,u-1.75,u+1.77,V(0),V(-.75),4.2,4.6,[.02,.02,.022]);if(i%2)caged(F,u+2.6,V(0),4.6,1,COLD,44,17)}
 cyl(F(-34,V(-.5),1.3),F(-34,V(-.5),9.4),.18,.18,8,[.4,.42,.43]);for(const u of [-20,0,20])extr(F,[[u,10],[u+5,10],[u+5,12.2],[u,12.2]],V(8),V(13),[.3,.32,.33],8,.1)}
function slip(){ // Slip Road and the inlet
 const A=250,Z=534;
 for(let s=A;s<320;s+=48)sel(s);verge(246,322,-1,2.7,[.185,.18,.172],4);verge(246,322,1,2.2,[.18,.175,.17],4);armco(248,322,-1);bollards(246,322,1);chevrons(262,312,-1);
 verge(320,466,-1,2.6,[.18,.175,.17],4);verge(320,466,1,9.5,[.17,.17,.165],4,.12);bollards(322,468,-1);jersey(322,462,1);overhead(334,'rdSlip');
 lightsRow(326,456,32,{h:9});
 sel(390);const F=fr(390);
 // quay: mooring posts, crane, coaster alongside
 for(let u=-60;u<=70;u+=13){cyl(F(u,18.4,0),F(u,18.4,.55),.22,.2,10,DARK);cyl(F(u,18.4,.55),F(u,18.4,.7),.34,.3,10,DARK,8,1)}
 tug(F,-22,25.5);tug(F,18,25);for(const u of [-38,-10,24,52])for(let i=0;i<3;i++)cyl(F(u+i*1.1,20.05,-.8-.2*i),F(u+i*1.1,20.35,-.8-.2*i),.42,.42,12,DARK,8,3);
 spool(F,40,14,1.1,.4);drum(F,30,13);drum(F,30.7,13.3);for(let i=0;i<5;i++)pallet(F,-48+i*1.6,13.5,3+i%3,.1*i);
 derrick(F,58,15);for(const u of [-50,5])wire(F(u,18.4,.6),F(u+9,22.5,.2),.4,.04,[.16,.14,.1]);
 // far bank of the slip
 sel('bank',560);const B=world(180,118);shed(0,90,-1,{F:inner(B,0,0,0,PI/2),h:8,d:24,set:0,c:[.2,.13,.09],lampc:SOD,doors:[[-26,5,5,null,1],[4,5,5],[30,5,5]]});for(const x of [75,120,250,285]){const p=world(x,127);cyl(p(0,0,0),p(0,0,8),.1,.07,6,STEEL);lamp(p(0,0,7.8),SOD,90,30);glow(p(0,0,8),SOD,3)}
 // left side after the corner
 warehouse(368,448,-1,{fl:3,bays:'RDDSGDDW',c:BRKY,lit:.2,fire:[-20,12],tank:24,board:['freight',13,0,5.6,.2]});
 // corner into the terminal
 verge(458,546,-1,2.4,[.18,.18,.175],4);verge(458,546,1,2.6,[.18,.18,.175],4);jersey(462,546,1,CONC,[.5,.06,.04]);armco(466,546,-1);chevrons(472,526,1);clutter(330,440,-1,2.1)
}
function tug(F,u,v){const h=[.10,.03,.025],m=-2.2;const st=i=>{const t=i/12;return [u-11+22*t,3.2*(t>.6?sqrt(max(0.02,1-((t-.6)/.4)**2.4)):.86+.14*sm(0,.3,t)),m+1.4+1.5*sm(.5,1,t)]};for(let i=0;i<12;i++){const [a,wa,za]=st(i),[b,wb,zb]=st(i+1);for(const e of [-1,1]){q(F(a,v+e*wa,za),F(b,v+e*wb,zb),F(b,v+e*wb*.85,SEA-.4),F(a,v+e*wa*.85,SEA-.4),h,8);beam(F(a,v+e*wa,za),F(b,v+e*wb,zb),.35,.3,DARK)}q(F(a,v-wa,za-.3),F(a,v+wa,za-.3),F(b,v+wb,zb-.3),F(b,v-wb,zb-.3),[.14,.08,.05],8)}
 extr(F,[[u-4,m+1.2],[u+5,m+1.2],[u+4.6,m+3.7],[u-3.8,m+3.7]],v-2,v+2,[.46,.45,.42],8,.15);extr(F,[[u-.6,m+3.7],[u+3.8,m+3.7],[u+3.4,m+6.1],[u-.4,m+6.1]],v-1.6,v+1.6,[.5,.49,.46],8,.15);for(const e of [-1,1]){wall(F,v+e*1.63,u,u+3.2,m+4.6,m+5.6,[.95,.62,.28],7);for(let i=0;i<3;i++)cyl(F(u-2.4+i*2.6,v+e*2.0,m+2.6),F(u-2.4+i*2.6,v+e*2.05,m+2.6),.28,.28,10,[1,.66,.3],7,3)}face(F,u+3.72,v-1.3,v+1.3,m+4.6,m+5.6,[.95,.62,.28],7);
 cyl(F(u-2,v,m+3.7),F(u-2.2,v,m+7),.7,.6,12,[.35,.05,.03]);cyl(F(u+1,v,m+6),F(u+.8,v,m+10.5),.07,.05,6,[.5,.5,.48]);glow(F(u+.8,v,m+10.6),[1,.95,.85],2.2);glow(F(u+1,v-1.7,m+6),[.1,1,.35],1.2);lamp(F(u-6.5,v,m+4.4),WARM,16,12);glow(F(u-3.9,v,m+4),WARM,1.6);for(const e of [-1,1])for(let i=0;i<5;i++)cyl(F(u-8+i*3.6,v+e*3.28,m+1),F(u-8+i*3.6,v+e*3.52,m+1),.45,.45,10,DARK,8,3)}
function derrick(F,u,v){const c=[.42,.27,.03];box(F,u-1.6,u+1.6,v-1.6,v+1.6,0,1.1,CONC,4);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])beam(F(u+a,v+b,1),F(u+a*.7,v+b*.7,11),.18,.18,c);for(let z=1;z<11;z+=2){beam(F(u-1,v-1,z),F(u+.9,v-.9,z+2),.08,.08,c);beam(F(u-1,v+1,z),F(u+.9,v+.9,z+2),.08,.08,c)}extr(F,[[u-2.4,11],[u+1.6,11],[u+1.6,13],[u-2.2,13.2]],v-1.2,v+1.2,c,8,.1);q(F(u+1.63,v-.9,12.8),F(u+1.63,v+.9,12.8),F(u+1.63,v+.9,11.8),F(u+1.63,v-.9,11.8),[.5,.4,.22],7);for(const a of [-.7,.7]){beam(F(u+1.2,v+a,11.6),F(u+15,v+a*.2,23),.14,.14,c);beam(F(u-1.5,v+a,13),F(u-1,v,17),.12,.12,c)}for(let i=0;i<9;i++){const t=i/9;beam(F(u+1.2+13.8*t,v+(i%2?1:-1)*.7*(1-t*.8),11.6+11.4*t),F(u+1.2+13.8*(t+.11),v+(i%2?-1:1)*.7*(1-t*.8),11.6+11.4*(t+.11)),.07,.07,c)}wire(F(u-1,v,17),F(u+15,v,23),.1,.04,DARK,2);wire(F(u+15,v,23),F(u+15,v,5),0,.04,DARK,1);box(F,u+14.8,u+15.2,v-.2,v+.2,4.3,5,[.5,.36,.04]);glow(F(u+15,v,23.4),REDL,2,3,.6);lamp(F(u+4,v,12),WARM,80,26);glow(F(u+2,v,11.3),WARM,2.4)}
function rtg(F,u,v0,v1,c){const H=15.5;for(const v of [v0,v1]){for(const a of [-3.4,3.4]){beam(F(u+a,v,1.5),F(u+a*.8,v,H),.6,.8,c);for(const k of [-.8,.8])wheel(F,u+a+k,v,.75,.5)}box(F,u-4.6,u+4.6,v-.5,v+.5,1.2,2,c);beam(F(u-3.2,v,H*.6),F(u+3.2,v,H*.6),.4,.5,c)}
 for(const a of [-2.4,2.4])beam(F(u+a,v0-1.4,H+.6),F(u+a,v1+1.4,H+.6),.7,1.5,c);for(let z=3;z<H;z+=2.6)beam(F(u-4.1,v0-.6,z),F(u-4.1,v0+.6,z+2.6),.1,.3,c);const t=mix(v0,v1,.45);box(F,u-2,u+2,t-1.6,t+1.6,H+1.4,H+2.7,[.3,.31,.32]);box(F,u-1,u+1,t+1.8,t+3.6,H-2.2,H-.2,[.4,.41,.4]);q(F(u-1.03,t+2,H-.5),F(u-1.03,t+3.4,H-.5),F(u-1.03,t+3.4,H-1.8),F(u-1.03,t+2,H-1.8),[.7,.95,1],7);
 for(const a of [-1.5,1.5])for(const b of [-1,1])wire(F(u+a,t+b,H),F(u+a*2,t+b,11.4),0,.03,DARK,1);box(F,u-6,u+6,t-1.2,t+1.2,10.9,11.4,[.5,.36,.04]);for(const v of [v0+1,v1-1]){lamp(F(u,v,H-.5),COLD,190,38,.1);glow(F(u,v,H-.3),mul(COLD,.85),3);puff(F(u,v,H-.4),6,H,mul(COLD,.2),1)}glow(F(u-3,v0,H+2.4),[1,.55,.08],1.6,3,.5)}
function straddle(F,u,v,c=[.42,.27,.03],a=0){const G=inner(F,u,v,0,a);for(const e of [-1,1]){for(const x of [-3,-1,1,3])wheel(G,x,e*2.1,.62,.45);box(G,-4.2,4.2,e*2.1-.3,e*2.1+.3,1,1.6,c);for(const x of [-3.4,3.4])beam(G(x,e*2.1,1.5),G(x,e*2.1,10.2),.45,.5,c);box(G,-4.4,4.4,e*2.1-.35,e*2.1+.35,10,10.8,c)}for(const x of [-3.4,0,3.4])beam(G(x,-2.1,10.5),G(x,2.1,10.5),.4,.6,c);extr(G,[[3.6,8],[5.2,8],[5.4,9.8],[3.6,10]],-.9,.9,[.4,.41,.4],8,.1);q(G(5.35,-.7,9.6),G(5.35,.7,9.6),G(5.22,.7,8.5),G(5.22,-.7,8.5),[.5,.6,.62],7);container(G,0,0,3.4,floor(u)+3);for(const e of [-1,1]){lamp(G(5,e*2.1,9.6),COLD,60,22);glow(G(4.6,e*2.1,10.1),COLD,2)}glow(G(0,0,11.4),[1,.5,.06],2,3,.7)}
function terminal(){
 const S0=546,S1=1190,c=861,F=fr(c),U=s=>s-c;
 jersey(S0,S1+4,-1);jersey(S0,S1+4,1);
 for(const e of [-1,1])verge(S0,S1+4,e,1.4,[.2,.2,.195],4,.02);
 // gate: a deep canopy over the road, lane signals, kiosks in the verges
 sel(552);const G=fr(552),W=kerbAt(552);for(const e of [-1,1]){for(const u of [-5,5]){cyl(G(u,e*(W+1.6),0),G(u,e*(W+1.6),6.6),.28,.28,12,[.5,.51,.52]);box(G,u-.6,u+.6,e*(W+1.6)-.6,e*(W+1.6)+.6,0,1.1,[1,1,1],19)}extr(G,[[-3.2,.1],[2.6,.1],[2.6,2.9],[-3.2,2.9]],Math.min(e*(W+3),e*(W+5.6)),Math.max(e*(W+3),e*(W+5.6)),[.42,.44,.45],8,.12);wall(G,e*(W+2.97),-2.8,2.2,1.2,2.4,[.6,.8,.85],7);q(G(-3.24,e*(W+3.3),2.4),G(-3.24,e*(W+5.3),2.4),G(-3.24,e*(W+5.3),1.2),G(-3.24,e*(W+3.3),1.2),[.5,.7,.75],7)}
 extr(G,[[-7,6.5],[7,6.5],[7,7.9],[6.6,8.3],[-6.6,8.3],[-7,7.9]],-W-6.4,W+6.4,[.36,.38,.4],8,.12);frontSign(G,-7.16,-6.2,6.2,6.55,8.3,'terminal',[.9,.95,1],14);for(const v of [-5,-1.9,1.9,5]){for(const u of [-3.6,3.6]){box(G,u-.9,u+.9,v-.14,v+.14,6.4,6.5,[.8,.95,1],7,'t');lamp(G(u,v,5.9),COLD,36,15)}const on=v>0;box(G,-7.5,-7.15,v-.34,v+.34,5.6,6.3,DARK);glow(G(-7.8,v,5.95),on?[.1,1,.4]:REDL,1.5);box(G,-7.56,-7.5,v-.16,v+.16,5.8,6.1,on?[.05,.8,.3]:[.8,.03,.02],7)}
 const masts=[[612,-1],[664,1],[716,-1],[822,1],[868,-1],[924,-1],[1062,1],[1118,-1],[1168,1]];
 for(const [s,e] of masts){sel(s);const K=fr(s);mast(K,0,e*(kerbAt(s)+(e>0?5:2.6)),30,e<0?SOD:COLD,e<0?520:430,66)}
 // left blocks, a chunk at a time so the long rows can be skipped when out of sight
 const rows=(a,b,vs,high,id)=>{for(let s=a;s+12.2<=b+.1;s+=12.7){sel(s+6);vs.forEach((v,i)=>{const t=max(1,high[i%high.length]-floor(hh(id+s,v)*1.7));for(let z=0;z<t;z++)container(F,U(s)+6.1,v,z*2.6,floor(s*7+v*3+z*11+id))})}};
 rows(576,690,[-12.6,-15.2,-17.8],[3,4,4],1);rows(730,802,[-12.6,-15.2,-17.8],[4,4,3],2);rows(932,1054,[-11.6,-14.2,-16.8],[4,4,4],3);rows(932,1054,[11.4,14.0],[3,4],4);rows(600,1040,[-36,-38.6,-41.2],[4,4],5);
 rows(588,640,[19,21.6],[2,1],7);rows(690,760,[20,22.6],[1,2],8);
 for(const [s,hb] of [[702,0],[882,1]]){sel('rtg'+s,900);rtg(F,U(s),-28,-9.4,[[.42,.27,.03],[.04,.14,.32]][hb])}
 // refrigerated boxes on their racks: a wall of little green and amber lamps
 for(let s=812;s<916;s+=13){if(abs(s-870)<10)continue;sel(s);for(const z of [0,2.75,5.5]){container(F,U(s)+3,-14.4,z+.12,s*3+z,12.19);const u=U(s)+3;for(const x of [-4.4,-1.5,1.5,4.4])box(F,u+x-.06,u+x+.06,-13.16,-13.1,z+.5,z+.62,x>1?[.05,.8,.3]:[.9,.45,.05],7);flat(F,z+2.72,u-6.4,u+6.4,-13.1,-11.9,[.2,.21,.22],18);for(const h of [.5,1])beam(F(u-6.4,-11.95,z+2.72+h),F(u+6.4,-11.95,z+2.72+h),.04,.04,[.42,.33,.05])}for(const x of [-6.45,6.4])box(F,U(s)+3+x,U(s)+3+x+.2,-12.1,-11.9,0,9.5,[.3,.31,.32]);lamp(F(U(s)+3,-11.2,8),MERC,36,15);glow(F(U(s)+3,-11.8,7.9),MERC,1.5)}
 // the quay: cranes and the ship they are working
 for(const [s,u,col,i] of [[636,0,[.07,.17,.36],0],[748,0,[.07,.17,.36],1],[888,1,[.40,.10,.03],2]]){sel('crane'+i,1700);crane(inner(F,U(s),42),0,col,u,i)}
 sel('ship',1500);ship(F,U(572),U(826),79,[.035,.06,.12]);
 for(const [s,v,a] of [[655,30,0],[790,27,.1],[850,33,PI]]){sel(s);straddle(F,U(s),v,undefined,a)}
 for(const [s,i] of [[700,0],[722,1],[776,2]]){sel(s);const T=inner(F,U(s),11.4);truck(T,[[.07,.12,.25],[.5,.5,.48],[.3,.04,.03]][i],BOXC[i+1],LINES[i])}
 for(let s=560;s<1180;s+=40){sel(s);const K=fr(s);fine(()=>{cone(K,0,kerbAt(s)+2.2);drum(K,6,kerbAt(s)+2.4,[.4,.2,.02])})}
 // covered conveyor from the silos across the road to the shed
 sel(1094);const K=fr(1094);for(const [a,b] of [[[0,34,19],[0,-28,10]]]){const A=K(...a),B=K(...b);beam(A,B,3.2,3,[.17,.21,.22],5);for(let i=1;i<8;i++){const p=lerp(A,B,i/8);glow([p[0],p[1],p[2]-1.7],WARM,1.4)}for(const v of [13,-12.5]){const z=mix(19,10,(34-v)/62)-1.4;for(const u of [-1.3,1.3])beam(K(u*2,v,0),K(u,v,z),.3,.3,STEEL);beam(K(-2.4,v,2),K(1.6,v,z-2),.12,.12,STEEL);beam(K(2.4,v,2),K(-1.6,v,z-2),.12,.12,STEEL)}for(const u of [-1,1])lamp(K(u*2,0,12),WARM,60,22)}
 sel(1130,700);const Q=fr(1140);for(const u of [-38,-24,-10])for(const v of [30,44]){cyl(Q(u,v,-.4),Q(u,v,22),6.2,6.2,28,[.42,.415,.40],4);cyl(Q(u,v,22),Q(u,v,24),6.2,1.2,28,[.3,.3,.3]);for(const z of [7,14.5])cyl(Q(u,v,z),Q(u,v,z+.2),6.3,6.3,28,[.26,.26,.25])}box(Q,-46,-2,35,39,23.4,26.4,[.17,.21,.22],5);box(Q,-49,-43,30,38,0,27.5,[.17,.21,.22],5);for(const z of [6,12,18,24]){glow(Q(-46,29.6,z),MERC,1.7);lamp(Q(-46,28.6,z),MERC,44,18)}for(const u of [-31,-17])caged(Q,u,23.8,5,-1,COLD,50,20);glow(Q(-46,34,29),REDL,2.6,3,.1);
 const sh=shed(1072,1176,-1,{h:10,d:34,c:[.16,.21,.24],set:9,doors:[[-34,7,6,3,1],[-20,7,6,4],[6,7,6,5,1],[30,7,6,6]],lampc:COLD});reachStacker(sh.F,-14,sh.V(-3.2),0);
 fine(()=>{});overhead(1010,'rdYard',7.4);chevrons(1200,1256,1);jersey(1194,1268,1,CONC,[.5,.06,.04]);armco(1194,1282,-1);for(const e of [-1,1])verge(1194,1292,e,2,[.15,.145,.135],16,.04);
 sel(1228);const Y=fr(1200);stackEnd(Y)
}
function stackEnd(Y){for(let i=0;i<4;i++)for(let z=0;z<4-(i%2);z++)container(Y,62,-30+i*12.7,z*2.6,900+i*7+z,12.19,0);mast(Y,52,14,28,SOD,480,64)}
function reachStacker(F,u,v,a){const G=inner(F,u,v,0,a),c=[.42,.10,.02];for(const x of [-2.6,2.6])for(const e of [-1.5,1.5])wheel(G,x,e,.85,.6);extr(G,[[-4,1],[3.4,1],[3.4,1.7],[.6,2.1],[-4,2.4]],-1.5,1.5,c,8,.12);extr(G,[[-.8,2],[1,2],[.8,3.7],[-.8,3.7]],-.9,.9,[.3,.31,.32],8,.1);q(G(1.03,-.7,3.5),G(1.03,.7,3.5),G(1.05,.7,2.4),G(1.05,-.7,2.4),[.3,.35,.36],7);beam(G(-3.4,0,3.2),G(5.2,0,6.6),.8,.9,c);beam(G(1.6,0,1.8),G(2.6,0,5.3),.3,.3,STEEL);beam(G(5.2,-3,5.6),G(5.2,3,5.6),.5,.4,DARK);container(G,5.4,0,2.9,411,6.06,0);glow(G(-3.4,0,3),[1,.5,.06],1.9,3,.3)}
function yard(){
 for(const [a,b] of [[1268,1293],[1307,1855],[1869,1900]])for(const e of [-1,1]){verge(a,b,e,2,[.15,.145,.135],16,.03)}
 armco(1307,1338,-1);armco(1307,1338,1);jersey(1338,1508,-1,[.42,.42,.41],[.5,.06,.04]);jersey(1338,1508,1,[.42,.42,.41],[.5,.06,.04]);armco(1508,1852,-1);armco(1508,1852,1);
 chevrons(1338,1368,-1);chevrons(1388,1450,1);chevrons(1468,1498,-1);
 for(const s of [1270,1334]){sel(s);for(const e of [-1,1]){const F=fr(s+(s<1300?0:0),e*(kerbAt(s)+1.3));if(s<1300&&e>0){cyl(F(0,0,0),F(0,0,2.9),.04,.04,6,STEEL);frontSign(F,-.05,-.42,.42,2,2.85,'rrwarn')}}}
 fine(()=>{});sel(1276);decal(1276,.7,3.6,6,'rxr');
 // two tracks across the road, the train split to let the street through
 sel(1300);const X=inner(fr(1300),0,0,0,PI/2); // u now runs to the right of the road
 for(const e of [-1,1]){crossingSignal(1300-e*8.6,e,e>0?1:-1);crossingSignal(1300+e*8.6,e,e>0?-1:1,1)}
 for(const v of [-2.1,2.1]){track2(X,6.4,118,v);track2(X,-120,-6.4,v)}
 loco(inner(X,30,2.1,0,PI),6,0);for(let i=0,u=47;i<5;i++){sel('x1',600);u+=wagon(X,u,2.1,['box','tank','tank','box','hop'][i],i+3)}
 for(let i=0,u=-24;i<6;i++){u-=wagon(X,u,2.1,['box','box','flat','hop','hop','tank'][i],i+13)}
 // the yard proper: west is forward
 const R=(y,x0,x1,types,id,key)=>{sel(key,560);const W=west(0,y);track2(W,-x1,-x0,0);if(types){let u=-x1+9;for(let i=0;u<-x0-9;i++)u+=wagon(W,u,0,types[(i+id)%types.length],id*9+i)}};
 R(1038.5,15,64,['box','box','flat'],1,'ra');R(1030,-4,86,null,0,'rb');R(1023,-40,150,['tank','tank','box','hop'],2,'rc');R(1015,-300,150,['flat','box','flat'],4,'rd');
 R(1092,-60,170,['hop','hop','hop','box'],5,'re');R(1099,-240,170,['box','tank','flat'],6,'rf');R(1106,-240,170,null,0,'rg');
 R(1050,-252,-58,['box','flat','box','hop','hop','tank','tank'],7,'freight');R(1058,-240,-30,null,0,'rh');R(1066,-240,-70,['flat','flat','box'],8,'ri');
 sel('freight',560);loco(west(-47,1050),0,0,[.35,.07,.03]);const L=west(0,1050);
 for(const k of [-1,1]){/* buffer lamps */}
 // signal bridge over the sidings beside the road, yard lamps, coal stage, engine shed
 sel(1640);const K=fr(1640);for(const v of [9,40]){for(const u of [-.5,.5])beam(K(u,v,0),K(u,v,7.6),.16,.16,STEEL);for(let z=0;z<7;z+=1.5)beam(K(-.5,v,z),K(.5,v,z+1.5),.06,.06,STEEL)}for(const z of [6.6,7.6])for(const u of [-.5,.5])beam(K(u,9,z),K(u,40,z),.1,.1,STEEL);for(let v=9;v<40;v+=1.6)beam(K(-.5,v,6.6),K(-.5,v+1.6,7.6),.06,.06,STEEL);[[12,0],[20,1],[28,0],[36,0]].forEach(([v,g])=>{extr(K,[[-.95,7.7],[-.7,7.7],[-.7,9.6],[-.95,9.6]],v-.32,v+.32,[.01,.01,.012],8,.06);[0,1,2].forEach(i=>{const on=g?i===2:i===0;cyl(K(-.97,v,8+i*.55),K(-1.02,v,8+i*.55),.15,.15,10,on?(g?[.05,.9,.35]:[.9,.04,.02]):[.03,.02,.02],on?7:8,3);if(on)glow(K(-1.2,v,8+i*.55),g?[.1,1,.4]:REDL,2.2)})});
 for(const [s,e,d] of [[1322,-1,4],[1352,1,9],[1420,-1,12],[1452,1,8],[1520,-1,5],[1590,-1,4],[1680,1,24],[1735,-1,5],[1800,1,8],[1880,-1,6]]){sel('mast'+s,900);mast(fr(s),0,e*(kerbAt(s)+d),24,hh(s)>.45?SOD:MERC,360,56,5)}
 const E=fr(1600);sel(1600);shed(1556,1636,-1,{h:8.5,d:26,c:[.2,.13,.09],set:15,strip:1,board:['notres',2.6,28,3.2,.75],doors:[[-28,5,5.6],[-12,5,5.6,null,1],[4,5,5.6],[20,5,5.6,null,1]],lampc:SOD});for(const u of [-28,-12,4,20]){const T=inner(E,u,0,0,-PI/2);track2(T,9,21.5,0)}loco(inner(E,-12,0,0,PI/2),-15.5-9.5,0,[.05,.12,.08],0);
 coalStage();
 for(let s=1316;s<1850;s+=21){sel(s);const e=hh(s,1)>.5?1:-1,F=fr(s,e*(kerbAt(s)+2.4));fine(()=>{const k=hh(s,2);if(k<.3){for(let i=0;i<6;i++)box(inner(F,0,0,i*.2,hh(i,s)*.3),-1.2,1.2,-.12,.12,0,.18,[.10,.075,.055])}else if(k<.5){box(F,-.5,.5,-.3,.3,0,1.3,[.3,.31,.3]);glow(F(0,-e*.35,1.1),[.1,.8,.3],.5)}else if(k<.7){drum(F,0,0,[.22,.08,.03]);drum(F,.7,.1)}else steamSoft(F)})}
 overhead(1770,'rdUnder');for(const e of [-1,1]){crossingSignal(1862-e*8.6,e,e>0?1:-1,0);crossingSignal(1862+e*8.6,e,e>0?-1:1,0)}sel(1862);const X2=inner(fr(1862),0,0,0,PI/2);for(const v of [-2.1,2.1]){track2(X2,6.4,70,v);track2(X2,-90,-6.4,v)}for(let i=0,u=24;i<3;i++)u+=wagon(X2,u,-2.1,'hop',i+33);
 // outside of the turn under the freeway: cement silos
 sel('silos',700);const C=fr(1932);for(const [u,v,r,h] of [[-6,-2,0,0]]){}const D=fr(1896);for(const [u,v] of [[58,-8],[58,6],[58,20]]){cyl(D(u,v,5),D(u,v,21),4.4,4.4,24,[.5,.5,.47],8);cyl(D(u,v,1.8),D(u,v,5),.6,4.4,24,[.4,.4,.38]);cyl(D(u,v,21),D(u,v,22.4),4.4,.5,24,[.4,.4,.38]);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;beam(D(u+4*cos(a),v+4*sin(a),0),D(u+4*cos(a),v+4*sin(a),7),.35,.35,STEEL)}lamp(D(u-6,v,4.5),SOD,70,20);glow(D(u-4.6,v,5.4),SOD,2.3)}beam(D(58,-12,23),D(58,24,23),1.4,1.6,[.17,.21,.22],5);glow(D(58,6,25.4),REDL,2.8,3,0);heap(D,44,38,9,[.20,.18,.15]);heap(D,30,30,7,[.23,.21,.18]);
 jersey(1872,1990,1,CONC,[.5,.06,.04]);armco(1873,1990,-1);chevrons(1902,1962,1);for(const e of [-1,1])verge(1900,1990,e,2.4,[.16,.155,.15],4,.04)
}
function heap(F,u,v,r,c){const n=18;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const P=(i,j)=>{const a=TAU*(i%n)/n,k=j/4,R=r*(1-k)*(1+.13*sin(a*3+u)+.07*sin(a*5));return F(u+R*cos(a),v+R*sin(a),r*.62*k**.85-.1)};q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),c,16)}}
function coalStage(){sel('coal',800);const F=fr(1712),c=[.20,.21,.215];box(F,-5,5,9.2,9.9,0,11,c,4);box(F,-5,5,19,19.7,0,11,c,4);box(F,-6,6,8.6,20.4,11,24,c,4,'b');box(F,-4,4,11,18,24,28.5,[.17,.20,.21],5);for(const z of [13.6,17.4])wall(F,8.55,-5,5,z,z+1.3,[.1,.6,.6],9,[0,2,12,0]);beam(F(6,14.5,22),F(78,14.5,3),2.6,2.4,[.17,.20,.21],5);for(const u of [26,48])for(const v of [13,16])beam(F(u,v,0),F(u,v,mix(22,3,(u-6)/72)-1),.3,.3,STEEL);for(const u of [-4,4]){lamp(F(u,14.3,10.4),SOD,90,22);glow(F(u,14.3,10.5),SOD,2.2);lamp(F(u,7.6,12),SOD,60,20);glow(F(u,8.3,12),SOD,2.2)}glow(F(0,14.5,29.2),REDL,2.6,3,.4)}
// ---------- the freeway on its columns ----------
const VX=-466; // it runs due south along this line the whole depth of the district
const BANDS=[[.03,.28,.30],[.50,.19,.02],[.42,.42,.40],[.34,.05,.07],[.04,.12,.32]];
function viaduct(){
 const F0=west(0,0),clear=(x,y,dir)=>{const x0=x;while(roadGap(x,y)<9){x+=dir*.5;if(abs(x-x0)>15)return null}return x};let n=0;
 for(let y=1310;y>-455;y-=18,n++){
  sel('via'+floor((y+500)/72),680);const G=mkF([VX,y,groundH(VX,y)],[0,-1],[-1,0]),near=y<985&&y>640; // u south, v west
  const c=[.33,.325,.31],Z=7.5;
  box(G,-9,9,-17,17,Z+1.5,Z+1.95,c,4,'bnf');for(const v of [-15,-9,-3,3,9,15])box(G,-9,9,v-.45,v+.45,Z+.2,Z+1.5,mul(c,.9),4,'btnf');for(const e of [-1,1]){box(G,-9,9,e*17-.2,e*17+.2,Z+1.4,Z+2.95,c,4,'bnf')}
  if(n%2===0){glow(G(0,16.6,Z+11),SOD,2.6);glow(G(0,-16.6,Z+11),SOD,2.6);for(const e of [-1,1])cyl(G(0,e*16.8,Z+2.9),G(0,e*16.4,Z+11),.09,.06,6,STEEL)}
  if(!isWet(VX,y)){
   const vs=[-8.9,8.9].map(v=>{const x=clear(VX-v,y,v>0?-1:1);return x===null?null:VX-x});
   for(const v of vs){if(v===null)continue;cyl(G(0,v,-.4),G(0,v,Z-1),.95,.95,18,c,4);cyl(G(0,v,Z-1.2),G(0,v,Z-.1),.95,1.7,18,c,4);cyl(G(0,v,-.4),G(0,v,.35),1.35,1.35,18,[1,1,1],19,1);
    if(near){const b=BANDS[n%5],d=BANDS[(n*2+1)%5];cyl(G(0,v,1.1),G(0,v,2.7),.965,.965,18,b,8);cyl(G(0,v,2.9),G(0,v,3.3),.965,.965,18,d,8);if(n%3===0)cyl(G(0,v,4.2),G(0,v,5.2),.965,.965,18,b,8)}}
   const a=min(-16,(vs[0]??0)-1.6),b=max(16,(vs[1]??0)+1.6);box(G,-1.1,1.1,a,b,Z-1,Z+.2,c,4,'b')}
  if(near||roadGap(VX,y)<40){for(const v of n%2?[-5.2]:[5.2]){const p=G(9*.5,v,Z+.05);box(G,4.1,4.9,v-.22,v+.22,Z+.02,Z+.16,SOD,7,'tb');lamp(G(4.5,v,Z-.35),SOD,120,27,0);glow(G(4.5,v,Z-.2),mul(SOD,.85),2.6);puff(G(4.5,v,Z-.1),3.2,7,mul(SOD,.22),1)}}
 }
}
function underpass(){
 const A=1990,Z=2262;
 for(const e of [-1,1]){jersey(A,Z,e,CONC,[.42,.27,.03]);verge(A,Z,e,1.2,[.15,.145,.14],4,.02)}
 // what people leave under a freeway
 const F=fr(2118),U=s=>s-2118;
 for(const [a,b,e] of [[2000,2090,1],[2104,2176,1],[1996,2060,-1],[2080,2150,-1],[2166,2240,-1]]){sel((a+b)/2);fence(F,U(a),U(b),e*12.6,2.7)}
 for(const [s,v,a,i] of [[2014,19,1.35,0],[2024,19.4,1.3,1],[2034,19,1.38,2],[2062,19.2,1.3,3]]){sel(s);tractor(inner(F,U(s),v+2,0,-a),[[.3,.04,.03],[.05,.1,.24],[.42,.42,.4],[.04,.15,.1]][i])}
 for(let i=0;i<14;i++){sel(2120+i*4);const G=inner(F,U(2116+i*4),17+3*(i%2),0,.1*hh(i));for(let z=0;z<3;z++){const pf=[[0,0],[.66,0],[.47,.34],[.42,.95],[.24,.95],[.19,.34]];const K=inner(G,0,0,z*.97,PI/2);extr(K,pf.map(p=>[p[0]-.3,p[1]]),-1.9,1.9,[.4,.395,.38],4,.02)}}
 for(const [s,m,c] of [[2008,'sedan','grey'],[2016,'suv','black'],[2024,'sedan','white'],[2100,'towncar','silver'],[2108,'suv','green'],[2182,'sedan','navy'],[2190,'sedan','black']]){sel(s);parkCar(F,U(s),-19,1.571,m,PAINTS0[c])}
 heap(F,U(2212),-24,6,[.5,.5,.49]);heap(F,U(2222),22,5,[.16,.14,.12]);
 for(const s of [2050,2132,2204]){sel(s);steamSoft(fr(s,2.8*(s%4?1:-1)))}
 for(const [s,e] of [[2070,-1],[2160,1]]){sel(s);const G=fr(s,e*11);for(let i=0;i<3;i++)spool(G,i*2,e,.8,hh(i,s))}
 sel(1986);const C=fr(1982);for(const e of [-1,1]);frontSign(fr(1989),0,-2.2,2.2,7.65,8.75,'clear',[.6,.6,.6],14);
 overhead(2256,'rdRef',6)
}
function refinery(){
 const A=2262,Z=2792;for(const e of [-1,1]){armco(A,Z,e);verge(A,Z,e,2.2,[.16,.145,.125],4,.05)}
 lightsRow(2290,2780,38,{h:9.5,c:MERC,pw:95});chevrons(2272,2330,-1);chevrons(2536,2648,1);chevrons(2722,2780,-1);
 const F=fr(2430),U=s=>s-2430;sel('tanks',900);
 tank(F,U(2372),34,15,13,'t01');tank(F,U(2412),38,17,14.5,'t02');tank(F,U(2350),-34,13,11,'t03',[.46,.45,.41]);tank(F,U(2386),-40,16,13,'t04');tank(F,U(2428),-38,13,12,null,[.40,.41,.42]);
 for(const [s,e] of [[2352,-1],[2392,-1],[2372,1],[2412,1]]){sel(s);const v=e*(kerbAt(s)+5.2);box(F,U(s)-19,U(s)+19,min(v,v+e*.5),max(v,v+e*.5),-.4,1.7,CONC,4);const u=U(s)+6;beam(F(u,v+e*2,0),F(u,v+e*2,7.4),.14,.14,STEEL);lamp(F(u,v+e*1.2,7.2),WARM,110,26);glow(F(u,v+e*1.6,7.4),WARM,2.8);fine(()=>sideSign(F,e,v-e*.04,U(s)-9,U(s)-7.6,.3,1.6,'flammable'))}
 // pipe racks: one beside the road, two over it
 for(let s=2440;s<2524;s+=12){sel(s);const G=fr(s),v=kerbAt(s)+4;for(const d of [0,4])beam(G(0,v+d,0),G(0,v+d,6.4),.28,.28,STEEL);for(const z of [4,6.2])beam(G(0,v-.5,z),G(0,v+4.5,z),.3,.3,STEEL);beam(G(0,v,4),G(12,v,6.2),.1,.1,STEEL);[[.1,4.35,.2],[.9,4.4,.28],[1.8,4.35,.2],[2.7,4.5,.36],[3.7,4.3,.15],[.4,6.6,.26],[1.5,6.5,.18],[2.3,6.55,.22],[3.3,6.7,.36]].forEach(([d,z,r],i)=>cyl(G(0,v+d,z),G(12,v+d,z),r,r,8,[[.4,.4,.38],[.3,.31,.3],[.42,.30,.05],[.36,.35,.33]][i%4]));if(s%24===0){lamp(G(6,v-.8,6),WARM,60,18);glow(G(6,v-.4,6.1),WARM,1.9);beam(G(6,v,6.2),G(6,v-.5,6.2),.06,.06,STEEL)}}
 for(const s of [2352,2496]){sel(s);const G=fr(s),w=kerbAt(s)+1.7;for(const e of [-1,1])for(const u of [-1.6,1.6]){beam(G(u,e*w,0),G(u,e*w,8.2),.34,.34,OXIDE);beam(G(u,e*w,1),G(-u,e*w,7),.1,.1,OXIDE)}for(const u of [-1.6,1.6])for(const z of [6.4,8.2])beam(G(u,-w,z),G(u,w,z),.3,.3,OXIDE);for(let i=0;i<8;i++){const a=mix(-w,w,i/8),b=mix(-w,w,(i+1)/8);for(const u of [-1.6,1.6])beam(G(u,i%2?a:b,6.4),G(u,i%2?b:a,8.2),.12,.12,OXIDE)}[-1.2,-.7,0,.8,1.3].forEach((u,i)=>cyl(G(u,-w-6,6.75+.1*(i%2)),G(u,w+6,6.75+.1*(i%2)),.16+.07*(i%3),.16+.07*(i%3),9,[[.4,.4,.38],[.42,.30,.05],[.3,.31,.3]][i%3]));frontSign(G,-1.85,-2.4,2.4,6.7,7.9,'clear');for(const v of [-3,3]){lamp(G(0,v,6),WARM,44,15);glow(G(-.4,v,6.2),WARM,1.6)}const p=G(1,w-1.5,6.6);for(let i=0;i<5;i++)puff(p,1.1,6,[.10,.085,.07],2,i/5,.2)}
 // the process units
 sel('units',1500);const N=fr(2560);[[8,34,30,1.9],[-2,42,38,2.3],[-14,36,24,1.5],[20,44,27,1.7],[-26,46,33,2],[34,38,19,2.4]].forEach(([u,v,h,r],i)=>column(N,u,v,h,r,[[.36,.37,.36],[.42,.42,.40],[.3,.31,.32]][i%3],i));
 for(let i=0;i<5;i++)box(N,-34+i*17,-33+i*17,31,48,0,15,STEEL);for(const z of [5,10,15]){for(const v of [31,48])box(N,-34,36,v-.2,v+.2,z-.4,z,STEEL);flat(N,z,-34,36,31,48,[.15,.155,.16],18);for(let u=-30;u<36;u+=9){glow(N(u,30.6,z-.9),hh(u,z)>.5?WARM:MERC,2)}}for(const u of [-24,-4,16,32])lamp(N(u,29,7),WARM,130,30);for(let i=0;i<5;i++)cyl(N(-28+i*13,40,16.6),N(-20+i*13,40,16.6),1.3,1.3,14,[.4,.4,.38],8,3);
 furnace(N,48,36);sel('flare',2400);flare(fr(2430),225,16,54);sel('units',1500);
 sel('units2',900);const M=fr(2690);for(const [u,v,r] of [[-26,-30,5],[-12,-32,5],[4,-31,5]]){sphere(M,u,v,7.4,r+.6);for(let i=0;i<6;i++){const a=i*TAU/6;beam(M(u+5*cos(a),v+5*sin(a),0),M(u+5*cos(a),v+5*sin(a),7.4),.3,.3,STEEL)}}for(const u of [-20,-4]){lamp(M(u,-22,5),MERC,120,28);glow(M(u,-23,6),MERC,2.6)}
 shed(2664,2712,1,{h:6.5,d:18,c:[.28,.28,.26],set:5,doors:[[-12,5,4.4,2],[6,5,4.4,3,1]],lampc:WARM});clutter(2300,2720,1,3);clutter(2310,2700,-1,3);overhead(2776,'rdCar')
}
function sphere(F,u,v,z,r){const n=20,m=12,P=(i,j)=>{const a=TAU*i/n,b=PI*j/m;return [F(u+r*sin(b)*cos(a),v+r*sin(b)*sin(a),z+r*cos(b)),[...[0,1].map(k=>F.f[k]*sin(b)*cos(a)+F.r[k]*sin(b)*sin(a)),cos(b)]]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const Q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];bag.quad(Q.map(x=>x[0]),[[0,0],[1,0],[1,1],[0,1]],Q.map(x=>x[1]),[.46,.46,.44],8)}glow(F(u,v,z+r+.6),REDL,1.4,3,.2)}
function furnace(F,u,v){extr(F,[[u-6,0],[u+6,0],[u+6,9],[u+3,13],[u-3,13],[u-6,9]],v-5,v+5,[.22,.21,.2],8,.2);cyl(F(u,v,13),F(u,v,34),1.5,1.2,14,[.33,.32,.30],4);glow(F(u,v,34.5),REDL,2.4,3,.8);for(let i=0;i<4;i++)q(F(u-4.6+i*2.5,v-5.06,2.2),F(u-3.2+i*2.5,v-5.06,2.2),F(u-3.2+i*2.5,v-5.06,1.1),F(u-4.6+i*2.5,v-5.06,1.1),[.8,.25,.04],7);lamp(F(u,v-8,2),[1,.45,.12],140,22);for(let i=0;i<6;i++)puff(F(u,v,34.6),3.2,22,[.095,.07,.05],2,i/6,.05)}

function carrier(){
 const A=2786,Z=3300;for(const e of [-1,1]){verge(A,3216,e,2.4,[.17,.165,.155],4);}
 armco(A,3216,-1);armco(A,2950,1);bollards(2950,3062,1);armco(3062,3216,1);lightsRow(2800,3206,34,{h:9.6,arm:3,fl:7});
 const F=fr(3000),U=s=>s-3000,E=kerbAt(3000);
 // haulier's yard behind chain link
 sel(2860);fence(F,U(2796),U(2944),E+3.1,2.8);for(const [s,a,i] of [[2812,.62,0],[2828,.6,1],[2844,.64,2],[2860,.6,3],[2892,.62,0],[2908,.6,2],[2924,.63,1]]){sel(s);truck(inner(F,U(s)+6,E+18,0,PI+a),[[.30,.04,.03],[.45,.45,.43],[.04,.10,.24],[.05,.15,.10]][i],[[.42,.42,.40],[.12,.14,.17],[.36,.05,.03],[.4,.38,.3]][i],[null,'c_kestrel',null,'c_tideway'][i])}
 for(const s of [2838,2902]){sel(s);mast(F,U(s),E+34,21,COLD,300,52,4)}sel(2870);box(F,U(2796),U(2944),E+44,E+45,-.5,6,BRKD,3);fine(()=>{for(const s of [2806,2880])sideSign(F,1,E+3.05,U(s)-.8,U(s)+.8,1.2,2.4,'notres')});
 // all-night truck stop: the one bright, warm place on the lap
 sel(3005);const c=[.50,.51,.52];for(const u of [-32,-10])for(const v of [E+9,E+17]){cyl(F(u,v,0),F(u,v,5.6),.22,.22,10,c);box(F,u-1.6,u+1.6,v-.55,v+.55,0,.2,CONC,4);for(const k of [-.75,.75]){extr(F,[[u+k-.42,.2],[u+k+.42,.2],[u+k+.42,1.95],[u+k-.42,1.95]],v-.3,v+.3,[.35,.36,.37],8,.06);for(const e of [-1,1])wall(F,v+e*.32,u+k-.3,u+k+.3,1.2,1.75,[.35,.6,.75],7)}}
 extr(F,[[-40,5.6],[-2,5.6],[-2,6.7],[-40,6.7]],E+4.5,E+21,[.5,.5,.49],8,.1);wall(F,E+4.47,-40,-2,5.75,6.05,[.05,.22,.45],7);wall(F,E+4.46,-40,-2,6.05,6.5,[.75,.85,.9],7);for(const u of [-35,-27,-21,-15,-7])for(const v of [E+9,E+17]){box(F,u-1,u+1,v-.5,v+.5,5.5,5.6,[.85,.95,1],7,'tb')}for(const u of [-33,-21,-9])lamp(F(u,E+12,5),COLD,170,27);
 {const u=10;for(const k of [-.8,.8])cyl(F(u,E+3.4+k,0),F(u,E+3.4+k,4),.1,.1,8,STEEL);box(F,u-.18,u+.2,E+1.95,E+4.95,4.05,7.85,DARK);frontSign(F,u-.21,E+1.95,E+4.95,4.05,7.85,'diesel',[.8,.82,.85],14);glow(F(u-.4,E+3.4,6),[.4,.45,.5],4);lamp(F(u-1.6,E+3.4,5.4),COLD,34,14)}
 extr(F,[[22,0],[50,0],[50,4],[22,4]],E+10,E+21,[.34,.10,.07],8,.25);box(F,21.6,50.4,E+9.7,E+21.3,4,4.5,[.46,.47,.48]);wall(F,E+9.96,23.4,44,1.1,3.3,[.75,.47,.2],7);for(let u=23.4;u<=44;u+=2.06)box(F,u-.05,u+.05,E+9.9,E+10,1.1,3.3,STEEL);fine(()=>{for(let u=25;u<43;u+=2.6)box(F,u-.4,u+.4,E+9.9,E+9.95,1.1,1.9,[.07,.03,.02])});sideSign(F,1,E+9.6,30,37,4.6,7.2,'cafe',[1,.85,.7],14);glow(F(33.5,E+9,5.9),[.5,.22,.08],6);lamp(F(33,E+7.6,3),WARM,130,22);wall(F,E+9.94,46,48,.1,2.5,[.4,.25,.11],7);
 sideSign(F,1,E+4.4,-24,-13,5.72,6.62,'wash',[.8,.9,1],14);for(const [u,v,a,m,p] of [[27,E+7,1.571,'sedan','silver'],[38,E+7,1.571,'suv','burgundy'],[-21,E+13,0,'towncar','black']])parkCar(F,u,v,a,m,PAINTS0[p]);truck(inner(F,-14,E+27,0,0),[.42,.42,.4],[.35,.35,.34],'c_orca');
 // the old power house
 const pw=warehouse(3078,3172,1,{fl:3,fh:6.2,bays:'WWRSWWRW',c:BRK,lit:.55,arch:1.1,d:34,set:3.2}),P=pw.F;chimney(P,-20,pw.V(20),16,44,2.6);chimney(P,8,pw.V(20),16,44,2.6);for(const u of [-30,-6,18,36])glow(P(u,pw.V(-1),pw.H+1.6),SOD,1.6);steam(fr(3110,3.4),0,0,[.1,.085,.07],1,7);steam(fr(3176,-3.6),0,0,[.1,.085,.07],1,7);
 // substation by the corner
 sel(3198);const Q=fr(3198);fence(Q,-18,14,E+3.4,2.8);for(const u of [-12,-4,4])for(const v of [E+9,E+15]){extr(Q,[[u-1.4,.4],[u+1.4,.4],[u+1.4,2.6],[u-1.4,2.6]],v-1,v+1,[.25,.27,.27],8,.1);for(const k of [-.8,0,.8])cyl(Q(u+k,v,2.6),Q(u+k,v,3.8),.12,.05,8,[.3,.12,.07])}for(const u of [-15,9]){for(const v of [E+6,E+18])beam(Q(u,v,0),Q(u,v,8),.3,.3,STEEL);beam(Q(u,E+5,8),Q(u,E+19,8),.35,.35,STEEL)}for(const v of [E+8,E+12,E+16])wire(Q(-15,v,7.8),Q(9,v,7.8),.4,.02);lamp(Q(-3,E+12,6),MERC,90,24);glow(Q(-3,E+6,7.6),MERC,2.2);
 // left side: depot shed, hoarding, scrap
 shed(2800,2872,-1,{h:9,d:24,c:[.10,.17,.27],set:8,doors:[[-26,6,6,1],[-14,6,6,2,1],[-2,6,6,3],[10,6,6,4],[22,6,6,5,1]],board:['freight',12,-4,7.2,.2],lampc:SOD});
 sel(2912);{const G=fr(2912),v=-(E+6);for(const u of [-6,6])for(const k of [0,1.6])beam(G(u*.4,v+u*.8-k,0),G(u*.4,v+u*.8-k,k?6:11),.28,.28,STEEL);const t=inner(G,0,v,0,-.5);box(t,-.2,.2,-7,7,5.4,11,DARK);frontSign(t,-.24,-6.8,6.8,5.6,10.8,'billb',[.9,.9,.9]);for(const k of [-4.5,0,4.5]){beam(t(-.2,k,5.3),t(-1.8,k,5.0),.06,.06,DARK);lamp(t(-2.1,k,5.2),[1,.93,.8],26,10);glow(t(-1.9,k,5.1),[1,.93,.8],1)}}
 fence(F,U(2884),U(3060),-(E+3),2.5);for(let s=2926;s<3056;s+=22){sel(s);const k=floor(hh(s)*4),G=inner(F,U(s)+8,-(E+9+3*hh(s,3)),0,0);if(k===0){container(G,0,0,0,s);container(G,.4,0,2.6,s+1)}else if(k===1)trailer(G,6,[.36,.36,.34],12);else if(k===2){for(let i=0;i<4;i++)spool(G,i*2.6-4,0,1.1,.1*i)}else for(let i=0;i<8;i++)cyl(G(-6,-2+i*.62,.35),G(6,-2+i*.62,.35),.3,.3,10,[.25,.13,.08],8,3)}
 scrap(3062,3208);
 const pp=[];for(let s=2880;s<3210;s+=40){sel(s);const n=phonePole(fr(s,-(kerbAt(s)+2.1)),0,0,10);if(pp.length)n.forEach((p,i)=>wire(pp[i],p,.7,.014));pp.splice(0,4,...n)}
 // the turn into Canal Street
 armco(3214,3300,-1);jersey(3214,3296,1,CONC,[.5,.06,.04]);for(const e of [-1,1])verge(3214,3300,e,2.4,[.17,.165,.155],4);chevrons(3222,3284,1);overhead(3196,'rdCanal',7)
}
function scrap(s0,s1){const s=(s0+s1)/2,F=fr(s),E=kerbAt(s);sel(s);const L=(s1-s0)/2;for(let i=0;i<12;i++){const a=mix(-L,L,i/12),b=mix(-L,L,(i+1)/12);if(i===5)continue;wall(F,-(E+3.2),a,b-.1,0,3.2+.3*hh(i,s),mul([[.16,.2,.22],[.2,.13,.09],[.12,.16,.12]][i%3],.9),5)}box(F,-L+60.8,-L+61.2,-(E+3.4),-(E+3),0,5.6,STEEL);box(F,-L+72.6,-L+73,-(E+3.4),-(E+3),0,5.6,STEEL);box(F,-L+60.6,-L+73.2,-(E+3.3),-(E+3.1),5,6.9,DARK);sideSign(F,-1,-(E+3.05),-L+63,-L+71,4.95,6.95,'scrap');gooseneck(F,-L+67,-(E+3.1),7.4,1,WARM,40,14);
 for(let i=0;i<5;i++){const u=-L+12+i*28,v=-(E+20+7*hh(i,2));heap(F,u,v,8+3*hh(i,4),[.16,.10,.07]);for(let j=0;j<16;j++){const a=hh(i,j)*TAU,r=hh(j,i)*6,z=5*(1-r/8),G=inner(F,u+r*cos(a),v+r*sin(a),z*.8,a);extr(G,[[-1.2*hh(j,1)-.3,0],[.4+hh(j,2),0],[.3+hh(j,2),.4+.7*hh(j,3)],[-1.1*hh(j,1)-.2,.5+.5*hh(j,3)]],-.6,.6,mul([[.3,.06,.04],[.3,.31,.32],[.06,.12,.2],[.2,.12,.07]][j%4],.8),8,.1)}}
 const u=16,v=-(E+16),c=[.42,.27,.03];box(F,u-2.4,u+2.4,v-1.8,v+1.8,.9,1.3,DARK);for(const e of [-1,1])extr(F,[[u-2.6,.1],[u+2.6,.1],[u+3,.6],[u+2.6,1.05],[u-2.6,1.05],[u-3,.6]],v+e*1.6-.4,v+e*1.6+.4,DARK,8,.05);extr(F,[[u-2.4,1.3],[u+1.6,1.3],[u+1.6,3.4],[u-2.4,3]],v-1.5,v+1.5,c,8,.15);const tip=F(u+10,v+4,15);beam(F(u+1,v,2),tip,.6,.6,c);wire(tip,F(u+10,v+4,8),0,.05,DARK,1);cyl(F(u+10,v+4,7.2),F(u+10,v+4,8),1.2,1,14,DARK,8,3);glow(tip,REDL,1.8,3,.2);lamp(F(u,v+3,4),WARM,60,20);glow(F(u+1.6,v+1,3.6),WARM,2);mast(F,-40,-(E+14),18,SOD,230,44,4)}
function canal(){
 const a=canalA,b=canalB;
 for(const e of [-1,1]){verge(3298,a,e,2.4,[.18,.175,.165],4);verge(b,3736,e,2.4,[.18,.175,.165],4)}
 bollards(3300,3372,1);armco(3300,3372,-1);jersey(3372,a,1);jersey(3372,a,-1);jersey(b,3552,1);jersey(b,3552,-1);bollards(3552,3736,1);bollards(3552,3736,-1);
 lightsRow(3306,3376,30,{h:8.6});lightsRow(3512,3730,34,{h:8.4,arm:2.1});
 // mill on the near bank
 warehouse(3316,3376,1,{fl:4,bays:'WDSDWR',c:BRKY,lit:.42,arch:.45,tank:8,set:3});shed(3330,3400,-1,{h:7.5,d:22,c:[.2,.13,.09],set:5,doors:[[-20,5,4.6,6],[0,5,4.6,7,1],[20,5,4.6,8]],lampc:SOD});
 // through truss, riveted, oxide red
 sel('truss',900);const F=fr((a+b)/2),H=7.4,n=8,P=(b-a+4)/n,X=kerbAt(a+5)+.45,c=OXIDE,u=i=>-(b-a)/2-2+i*P;
 for(const e of [-1,1]){const T=i=>F(u(i),e*X,H),B=i=>F(u(i),e*X,-.5);beam(B(0),B(n),.55,.9,c);beam(T(1),T(n-1),.55,.6,c);beam(B(0),T(1),.55,.55,c);beam(B(n),T(n-1),.55,.55,c);for(let i=1;i<n;i++){beam(B(i),T(i),.32,.42,c);if(i<n/2)beam(T(i),B(i+1),.3,.36,c);else if(i>n/2)beam(T(i),B(i-1),.3,.36,c);for(const z of [H,-.1])box(F,u(i)-.75,u(i)+.75,e*X-.34,e*X+.34,z-.55,z+.35,mul(c,.85))}
  for(const z of [.45,.85])beam(F(u(0),e*(X-.36),z),F(u(n),e*(X-.36),z),.1,.16,[.36,.37,.38]);for(const i of [1,3,5,7]){lamp(F(u(i),e*(X-1.2),H-1),SOD,80,20);glow(F(u(i),e*(X-.7),H-.8),SOD,2);box(F,u(i)-.2,u(i)+.2,e*(X-.7)-.2,e*(X-.7)+.2,H-.8,H-.65,SOD,7)}
  const b0=min(e*(X-.3),e*(X+2)),b1=max(e*(X-.3),e*(X+2));box(F,u(0)-3,u(0)+.6,b0,b1,-7,.35,CONC,4);box(F,u(n)-.6,u(n)+3,b0,b1,-7,.35,CONC,4)}
 for(let i=1;i<n;i++){beam(F(u(i),-X,H),F(u(i),X,H),.36,.5,c);if(i<n-1){beam(F(u(i),-X,H),F(u(i+1),X,H),.14,.14,c);beam(F(u(i),X,H),F(u(i+1),-X,H),.14,.14,c)}beam(F(u(i),-X,H-1.4),F(u(i),-X+1.6,H-.1),.16,.16,c);beam(F(u(i),X,H-1.4),F(u(i),X-1.6,H-.1),.16,.16,c)}
 for(let i=0;i<=n;i++)beam(F(u(i),-X,-.75),F(u(i),X,-.75),.4,.6,mul(c,.7));box(F,u(0),u(n),-X,X,-.35,-.05,DARK,8,'tb');
 frontSign(F,u(1)-.33,-2.4,2.4,H-.95,H+.25,'clear');glow(F(u(1),-X,H+.6),REDL,1.6,3,0);glow(F(u(n-1),X,H+.6),REDL,1.6,3,.5);
 // the canal: barges, a towpath lamp or two
 sel('cut',600);const C=world(-310,-272);for(const [x,y,l] of [[-11,70,0],[10,-60,1],[-9,-110,2]])barge(C,y,x,l);for(const y of [-120,-60,50,110,170])for(const e of [-1,1]){const p=C(y,e*23,0);cyl(p,add(p,[0,0,5.5]),.09,.07,6,STEEL);lamp(add(p,[-e*1.2,0,5.3]),y%20?SOD:COLD,60,22);glow(add(p,[-e*.8,0,5.5]),y%20?SOD:COLD,2.4)}
 for(const [y,e,h] of [[-70,1,12],[-96,-1,10],[70,-1,9],[130,1,13]]){const K=inner(C,y,e*42,0,0);box(K,-22,22,-13,13,-.5,h,BRKD,3);for(let f=0;f<2;f++)wall(K,-e*13.04,-20,20,2.4+f*4.2,4.9+f*4.2,[.1,hh(y,f),.3],9,[0,5,42,0])}
 // far bank: a street that still lives above its shops, the tram shed, the cable yard
 warehouse(3560,3640,1,{fl:2,fh:4,bays:'WSWRSWSWR',c:BRKY,lit:.5,arch:.3,set:2.9,d:14,fire:[-16]});
 {const G=fr(3600),E=kerbAt(3600);sideSign(G,1,E+2.6,-14,-9.4,5,6.72,'cafe',[1,.85,.7],14);glow(G(-11.7,E+1.8,5.8),[.5,.22,.08],5);lamp(G(-11.7,E+1.4,4.6),[1,.5,.2],60,15)}
 tramShed(3566,3666);
 sel(3690);const G=fr(3690),E=kerbAt(3690);fence(G,-44,34,E+3,2.7);for(let i=0;i<8;i++)spool(G,-36+i*4.6,E+7+2*(i%2),1.2+.4*hh(i),hh(i,2)*3);for(let i=0;i<9;i++)cyl(G(-38,E+14+i*.7,.35),G(-8,E+14+i*.7,.35),.33,.33,8,[.13,.09,.065],8,3);truck(inner(G,20,E+13,0,-.5),[.05,.13,.10],[.4,.4,.38],'c_tideway');mast(G,-4,E+20,19,SOD,250,46,4);box(G,-44,34,E+28,E+29,-.5,8,BRKD,3);
 warehouse(3676,3732,-1,{fl:3,bays:'RDSWDR',c:BRK,lit:.22,tank:8,fire:[14]});
 const pp=[];for(let s=3500;s<3735;s+=39){sel(s);const n=phonePole(fr(s,kerbAt(s)+2.2),0,0,9.6);if(pp.length)n.forEach((p,i)=>wire(pp[i],p,.7,.014));pp.splice(0,4,...n)}
 gantryLine(3566,3798);for(const s of [3520,3650,3718]){sel(s);steamSoft(fr(s,3.6*(s%4?1:-1)))}clutter(3560,3730,1,2.1);clutter(3560,3730,-1,2.1);
 // and round to Kessler Street, a wall of brick dead ahead
 for(const e of [-1,1])verge(3730,3808,e,2.5,[.18,.175,.17],4);jersey(3734,3804,1,CONC,[.5,.06,.04]);armco(3734,3804,-1);chevrons(3740,3796,1);sel(3770);warehouseAt(inner(fr(3732),64,0,0,-PI/2),-44,40,{fl:4,bays:'DDRSDDWDR',c:BRKD,lit:.2,ghost:['ghostBond',46,13.6,0,.195],tank:10,fire:[-14]})
}
function barge(F,u,v,k){const z=SEA+1.6;extr(F,[[u-17,SEA-.5],[u+17,SEA-.5],[u+19,z],[u-19,z]],v-3,v+3,[.07,.065,.06],8,.2);box(F,u-12,u+14,v-2.3,v+2.3,z,z+.9,[[.2,.07,.04],[.08,.14,.12],[.12,.12,.13]][k],5);extr(F,[[u-17.5,z],[u-13,z],[u-13.2,z+2.3],[u-17.3,z+2.3]],v-1.8,v+1.8,[.4,.39,.36],8,.1);for(const e of [-1,1])wall(F,v+e*1.83,u-16.6,u-14,z+1.1,z+1.9,[.7,.42,.17],7);glow(F(u-15,v,z+2.8),WARM,1.5);lamp(F(u-15,v,z+4),WARM,20,12)}
function tram(F,u,v,lit=1){const c=[.05,.17,.13],cr=[.5,.46,.34];extr(F,[[u-6.6,.55],[u+6.6,.55],[u+7,1.2],[u+7,1.85],[u-7,1.85],[u-7,1.2]],v-1.2,v+1.2,c,8,.12);extr(F,[[u-6.9,1.85],[u+6.9,1.85],[u+6.6,3.0],[u+6,3.35],[u-6,3.35],[u-6.6,3]],v-1.16,v+1.16,cr,8,.16);box(F,u-5.4,u+5.4,v-.7,v+.7,3.3,3.65,mul(cr,.6));for(const e of [-1,1]){for(let i=0;i<8;i++)wall(F,v+e*1.19,u-6+i*1.5,u-4.8+i*1.5,1.98,2.86,mul([.62,.48,.26],lit),7);face(F,u+e*6.98,v-.85,v+.85,1.95,2.75,mul([.62,.48,.26],lit),7);cyl(F(u+e*6.9,v,1.5),F(u+e*7.1,v,1.5),.16,.16,10,[1,.9,.65],7,3);for(const d of [-.72,.72])for(const k of [-.9,.9])cyl(F(u+e*3.6+k,v+d-.06,.42),F(u+e*3.6+k,v+d+.06,.42),.4,.4,12,DARK,8,3)}frontSign(F,u-7.02,v-.8,v+.8,2.86,3.2,'tramdest',[.8,.8,.8],14);beam(F(u,v,3.7),F(u-4.5,v,5.8),.05,.05,DARK)}
function tramShed(s0,s1){ // five arches, three open with cars standing in the light
 const s=(s0+s1)/2,F=fr(s),E=kerbAt(s)+6,n=5,w=(s1-s0)/n;sel(s);const L=(s1-s0)/2;
 for(let i=0;i<n;i++){const a=-L+i*w,b=a+w,x0=a+3.4,x1=b-3.4,h=4.4,c=BRKY,m=(a+b)/2,R=(x1-x0)/2,op=i===1||i===3||i===4;
  wall(F,-E,a,x0,-.3,10,c,3);wall(F,-E,x1,b,-.3,10,c,3);const N=10;for(let j=0;j<N;j++){const p=PI*j/N,o=PI*(j+1)/N,A=[m-R*cos(p),h+R*.62*sin(p)],B=[m-R*cos(o),h+R*.62*sin(o)];q(F(A[0],-E,10),F(B[0],-E,10),F(B[0],-E,B[1]),F(A[0],-E,A[1]),c,3,[A[0],10,B[0],A[1]]);q(F(A[0],-E+.12,A[1]+.45),F(B[0],-E+.12,B[1]+.45),F(B[0],-E+.12,B[1]),F(A[0],-E+.12,A[1]),CONC,4);q(F(A[0],-E+.12,A[1]),F(B[0],-E+.12,B[1]),F(B[0],-E-1,B[1]),F(A[0],-E-1,A[1]),CONC,4)}
  box(F,a-.5,a+.5,-E,-E+.35,-.3,10,c,3);for(const x of [x0,x1])box(F,x-.02,x+.02,-E-1,-E,-.3,h,CONC,4);
  if(op){lamp(F(m,-E-6,5.6),i===4?MERC:WARM,170,22);glow(F(m,-E-3,5.6),i===4?MERC:WARM,2.4);lamp(F(m,-E+2.5,3),i===4?MERC:WARM,60,14)}else bag.quad([F(x0,-E-.6,h+R*.62),F(x1,-E-.6,h+R*.62),F(x1,-E-.6,-.1),F(x0,-E-.6,-.1)],[[7.6,x0],[7.6,x1],[0,x1],[0,x0]],nrm(F(0,0,0),F(1,0,0),F(0,0,1)),[.05,.14,.11],5);
  for(const d of [-1,1])for(const e of [-.72,.72])box(F,m+d*1.9+e-.035,m+d*1.9+e+.035,-E-26,-E+3.4,-.02,.025,[.32,.31,.3],8)}
 box(F,-L,L,-E-30,-E-29.6,-.3,10,BRKY,3);for(const u of [-L,L])box(F,u-.3,u+.3,-E-30,-E,-.3,10,BRKY,3);flat(F,.0,-L,L,-E-30,-E,[.15,.145,.14],4);for(let i=0;i<n;i++){const a=-L+i*w;for(const k of [0,w])q(F(a+k,-E,10),F(a+k,-E-30,10),F(a+w/2,-E-30,13),F(a+w/2,-E,13),[.09,.095,.1],5);q(F(a,-E,10),F(a+w,-E,10),F(a+w/2,-E,13),F(a+w/2,-E,13),BRKY,3)}box(F,-L-.2,L+.2,-E,-E+.5,9.7,10.05,CONC,4);
 box(F,-9.2,9.2,-E,-E+.2,7.9,10.6,DARK);sideSign(F,-1,-E+.24,-9,9,7.95,10.55,'tram');for(const u of [-5,0,5])gooseneck(F,u,-E+.1,11,1,WARM,22,10);
 const T=i=>inner(F,-L+w*(i+.5),-E,0,PI/2);tram(T(1),-7.6,-1.9);tram(T(3),-5.2-3,1.9);tram(T(3),-23,1.9,.2);tram(T(4),-9,-1.9,.1)}
function buildDistrict(){ground();skyline();viaduct();foundry();slip();terminal();yard();underpass();refinery();carrier();canal();middle();brakeBoards();apron();filled()}
// the apron before the first crossing: a track gang's compound, lit and busy, and stacked sleepers across the road
// what stands on the open ground beside the North Yard and the refinery, so neither reads as an empty field
function filled(){
 // tanker park on the left of Refinery Road
 sel('tankers',700);let F=fr(2592),E=kerbAt(2592)+8;fence(F,-21,21,-E,2.6);
 for(let i=0;i<4;i++){const G=inner(F,-17+i*8.4,-E-12,0,PI/2);cyl(G(-5.6,0,2.35),G(5.6,0,2.35),1.2,1.2,16,[[.42,.42,.40],[.33,.35,.37],[.44,.40,.30]][i%3],8,1);box(G,-5.8,5.8,-.45,.45,.95,1.2,DARK);for(const u of [-4.8,-3.5,4.2])for(const v of [-.95,.95])wheel(G,u,v,.5,.3);if(i%2)tractor(inner(G,6.4,0,0,0),[[.30,.05,.03],[.05,.10,.20]][(i>>1)%2])}
 mast(F,-6,-E-26,16,MERC,420,52,4);
 box(F,13,21,-E-9,-E-3,0,3,[.30,.29,.26],5);for(const u of [14,17.6])wall(F,-E-2.96,u,u+2.2,1.1,2.2,[1.5,.95,.5],6);lamp(F(17,-E-1.6,2.8),WARM,60,17);glow(F(17,-E-2.7,2.8),WARM,2.2);
 // small tanks behind a low wall on the right, after the shed
 sel('tanks2',700);F=fr(2748);E=kerbAt(2748)+9;for(const [u,v,r,h] of [[-14,8,5,8],[-1,9,6,9.5],[14,8,5,7]])cyl(F(u,E+v,0),F(u,E+v,h),r,r,24,[.36,.36,.34],4,1);box(F,-24,24,E-.4,E,-.3,1.3,CONC,4);for(const u of [-8,7]){beam(F(u,E+1,0),F(u,E+1,6.6),.12,.12,STEEL);lamp(F(u,E+.4,6.4),WARM,95,24);glow(F(u,E+.7,6.6),WARM,2.6)}
 // a made-up train standing beside the North Yard, with a guard's hut
 sel('rake',700);F=fr(1700);let u=-66;track2(F,-70,-14,17);for(let i=0;i<3;i++)u+=wagon(F,u,17,i%2?'hop':'box',i+51);
 box(F,-9,-4,14,18,0,2.8,[.24,.10,.06],2);box(F,-9.4,-3.6,13.6,18.4,2.8,3,DARK);wall(F,13.96,-7.6,-5.4,1.1,2.1,[1.6,1.0,.5],6);lamp(F(-6.5,12.6,2.9),WARM,60,17);glow(F(-6.5,13.6,2.8),WARM,2.2)
}
function apron(){
 sel(1272);const F=fr(1272),E=kerbAt(1272);
 mast(F,-2,-(E+25),16,COLD,170,40,3);container(F,4,-(E+15),0,31);{const G=inner(F,-8,-(E+15),0,0);box(G,-3.2,3.2,-1.25,1.25,.25,2.85,[.42,.43,.40],5);for(const u of [-1.9,1.3])wall(G,1.27,u-.7,u+.7,1.2,2.2,[.8,.66,.38],7);wall(G,1.27,-.5,.3,.3,2.3,[.12,.14,.16],8);lamp(G(0,2.4,2.8),WARM,40,16);glow(G(0,1.5,2.7),WARM,1.8)}
 for(let i=0;i<4;i++)for(let k=0;k<4;k++)box(F,-9+i*2.9,-6.5+i*2.9,-(E+8.6),-(E+6.4),.28*k,.28*k+.24,mul([.15,.105,.07],.8+.4*hh(i,k)),8);
 for(let i=0;i<3;i++)cone(F,-11+i*8,-(E+4.6));spool(F,10,-(E+7.5),1);dumpster(F,-13,-(E+9),[.35,.2,.02],.4);
 for(let i=0;i<5;i++)for(let k=0;k<5-i%2;k++)box(F,-14+i*2.9,-11.5+i*2.9,E+7,E+9.2,.28*k,.28*k+.24,mul([.16,.11,.075],.8+.4*hh(i,k+9)),8);
 for(let j=0;j<7;j++)box(F,-14,-2,E+11+j*.5,E+11.16+j*.5,.1,.28,[.23,.15,.10],8);gooseneck(F,-7,E+14,5,-1,SOD,60,20);cyl(F(-7,E+14.2,0),F(-7,E+14.2,5),.08,.07,6,STEEL);drum(F,-.5,E+7.6);drum(F,.2,E+8.1,[.4,.2,.03])
 // light along both quays by the truss
 for(const s of [3424,3505])for(const e of [-1,1]){sel(s);mast(fr(s),0,e*(kerbAt(s)+19),13,e>0?SOD:COLD,130,38,2)}
}

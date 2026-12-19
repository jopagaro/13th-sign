// Everything that stands beside the road home. Shapes are built in code; only the Academy facade and the trees use the shared sheets.
const BRICKC=[.3,.165,.125],STONE=[.5,.46,.4],STEELC=[.36,.39,.43],DARK=[.1,.105,.12],SODIUM=[1,.62,.27],ICEL=[.8,.9,1],WARM=[1,.66,.3];
function tile(id,x=0,y=0,a=1,b=1){const t=(n,s)=>(n+.006+.988*s);return [t(id%3,x)/3,t(floor(id/3),y)/2,t(id%3,a)/3,t(floor(id/3),b)/2]}
// ---------- building kit ----------
function kit(q){
 const post=(A,B,r,c,n=6,r2=r,k=0)=>{const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.91?[1,0,0]:up)),v=cross(u,m),o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));let h=o(0);
  for(let i=1;i<=n;i++){const l=o(i),col=k===7||k===3||k===23?c:mul(c,.8+.2*h[0]+.1*h[2]);q(add(A,mul(h,r)),add(A,mul(l,r)),add(B,mul(l,r2)),add(B,mul(h,r2)),col,k,[(i-1)/n,1,i/n,0]);h=l}};
 // a straight local frame: u to the right, v forward, z up, origin anywhere
 const frame=(o,h)=>{const s=sin(h),c=cos(h);return (u,v,z=0)=>[o[0]+u*c+v*s,o[1]-u*s+v*c,o[2]+z]};
 const on=(s,x,z=0)=>frame(at(s,x,z),heading(s));
 // a box in a frame; wall textures are measured in metres, floor counted from z0 unless base is given
 const fbox=(p,u0,u1,v0,v1,z0,z1,c,k=5,top=c,tk=k,base=z0)=>{
  const U=u1-u0,V=v1-v0,a=z0-base,b=z1-base;
  q(p(u0,v0,z1),p(u0,v1,z1),p(u0,v1,z0),p(u0,v0,z0),c,k,[0,b,V,a]);q(p(u1,v0,z1),p(u1,v1,z1),p(u1,v1,z0),p(u1,v0,z0),c,k,[0,b,V,a]);
  q(p(u0,v0,z1),p(u1,v0,z1),p(u1,v0,z0),p(u0,v0,z0),c,k,[0,b,U,a]);q(p(u0,v1,z1),p(u1,v1,z1),p(u1,v1,z0),p(u0,v1,z0),c,k,[0,b,U,a]);
  q(p(u0,v0,z1),p(u1,v0,z1),p(u1,v1,z1),p(u0,v1,z1),top,tk===20||tk===29?5:tk,[0,0,U,V])};
 // a box that follows the road
 const box=(s0,s1,x0,x1,z0,z1,c,k=5)=>{const P=(s,x,z)=>at(s,x,z);for(const x of [x0,x1])q(P(s0,x,z1),P(s1,x,z1),P(s1,x,z0),P(s0,x,z0),c,k,[s0,z1,s1,z0]);for(const s of [s0,s1])q(P(s,x0,z1),P(s,x1,z1),P(s,x1,z0),P(s,x0,z0),c,k,[x0,z1,x1,z0]);
  q(P(s0,x0,z1),P(s0,x1,z1),P(s1,x1,z1),P(s1,x0,z1),c,k,[x0,s0,x1,s1])};
 const glow=(s,p,c,r,l=0)=>beacons.push({s,p,c,r,l}),dot=(p,c,r,b=0)=>dots.push([...p,...c,r,b]);
 const sign=(A,B,C,D,n,k=6,c=[1,1,1])=>q(A,B,C,D,c,k,SG(n));
 // flat panel facing back down the road, centred on x, standing at s
 const board=(p,u,v,z,w,h,n,k=6,c)=>{sign(p(u-w/2,v,z+h/2),p(u+w/2,v,z+h/2),p(u+w/2,v,z-h/2),p(u-w/2,v,z-h/2),n,k,c);q(p(u-w/2,v+.05,z+h/2),p(u+w/2,v+.05,z+h/2),p(u+w/2,v+.05,z-h/2),p(u-w/2,v+.05,z-h/2),[.2,.21,.23],5)};
 const K={q,post,frame,on,fbox,box,glow,dot,sign,board};
 K.lamp=(s,x,h,arm,c,l,r=1)=>{const e=at(s,x),t=at(s,x,h),o=at(s,x+arm,h+.3);post(e,add(e,[0,0,.9]),.14,STEELC,6);post(e,t,.085,STEELC,6,.055);post(t,o,.04,STEELC,5);
  post(add(o,[0,0,-.1]),add(o,[0,0,.06]),.26,[1.1*c[0],1.05*c[1]+.1,1.1*c[2]+.08],7,.2,7);post(add(o,[0,0,.06]),add(o,[0,0,.2]),.3,DARK,7,.1);
  glow(s,add(o,[0,0,-.16]),c,2.2*r,l);dot(o,c,1.1)};
 K.lantern=(o,s,h=3.2,l=16)=>{const P=z=>add(o,[0,0,z]),ash=DARK;for(const [z,H,r,rr,C] of [[0,.2,.3,.3,ash],[.2,.4,.26,.16,ash],[.4,h-.4,.075,.06,ash],[h-.4,h-.3,.1,.22,ash]])post(P(z),P(H),r,C,8,rr);
  post(P(h-.3),P(h+.12),.15,[1.1,.82,.42],6,.22,7);post(P(h+.12),P(h+.36),.29,ash,6,.03);glow(s,P(h-.05),WARM,1.35,l);dot(P(h),WARM,.6)};
 // W-beam guard rail with timber-block posts, and the concrete barrier
 K.rail=(s,e,x)=>{if(walled(s,e))return;const E=(t,z,o=0)=>at(t,e*(roadWide(t)-.57+o),z),n=s+4;post(E(s,-.6,.14),E(s,.8,.14),.09,[.2,.16,.13],4);
  for(const [z,z2,o,o2] of [[.42,.52,0,-.07],[.52,.6,-.07,0],[.6,.68,0,-.07],[.68,.76,-.07,0]])q(E(s,z,o),E(n,z,o),E(n,z2,o2),E(s,z2,o2),[.34,.36,.4],8);
  if(s%12===0){const p=E(s,.86);q(add(p,[0,0,.09]),add(p,[.09,0,.09]),add(p,[.09,0,0]),p,e>0?[.95,.95,1]:[1,.6,.1],7)}};
 K.barrier=(s,e,W)=>{for(const [x,z,x2,z2] of [[0,0,.12,.22],[.12,.22,.24,.82],[.24,.82,.42,.82],[.42,.82,.62,0]])q(at(s,e*(roadWide(s)-.2+x),z),at(s+4,e*(roadWide(s+4)-.2+x),z),at(s+4,e*(roadWide(s+4)-.2+x2),z2),at(s,e*(roadWide(s)-.2+x2),z2),[.46,.45,.43],16)};
 return K
}
const walled=(s,e)=>s>3422&&s<3453||hairpins.some(([a,b,t])=>e===-t&&s>a-29&&s<b+26);
// ---------- signs, painted once into one sheet ----------
const sgMap={};const SG=n=>{const r=sgMap[n];if(!r)throw Error('no sign '+n);return [(r[0]+1)/2048,(r[1]+1)/4096,(r[0]+r[2]-1)/2048,(r[1]+r[3]-1)/4096]};
function signs(){
 const img=document.createElement('canvas');img.width=2048;img.height=4096;const g=img.getContext('2d');let X=0,Y=0,H=0;
 const cell=(n,w,h,f)=>{if(X+w>2048){X=0;Y+=H+4;H=0}sgMap[n]=[X,Y,w,h];g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';f(w,h);g.restore();X+=w+4;H=max(H,h)};
 const T=(s,x,y,f,c,w)=>{g.font=f;g.fillStyle=c;g.fillText(s,x,y,w)},bg=(w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
 const green=(n,lines,w=1020,h=250)=>cell(n,w,h,(w,h)=>{bg(w,h,'#0d4f3f');g.strokeStyle='#e7ecdf';g.lineWidth=7;g.strokeRect(10,10,w-20,h-20);lines.forEach((l,i)=>T(l,w/2,h*(i+.5+.12)/(lines.length+.24),'bold '+round(h/(lines.length+.9)*.72)+'px Arial','#fffceb',w-60))});
 green('g-bridge',['Ascension Bridge','Blackwood Pass    ↑']);green('g-pass',['Blackwood Pass','Redwood Academy      3 mi']);green('g-last',['LAST EXIT IN CITY','Harbor Blvd    ↘']);green('g-acad',['Redwood Academy','Private road       ¼ mi']);
 cell('toll',1020,120,(w,h)=>{bg(w,h,'#1a2a30');T('TOLL PLAZA     ALL LANES  $3.00     RIGHT LANE  CASH',w/2,h/2,'bold 36px Arial','#ffd37a',980)});
 cell('street',420,120,(w,h)=>{bg(w,h,'#0d4f3f');g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);T('KESSLER ST',w/2,h/2,'bold 56px Arial','#fff',390)});
 const paint=(n,a,b,c,w=1020,h=170)=>cell(n,w,h,(w,h)=>{bg(w,h,c);T(a,w/2,h*.42,'bold 92px Georgia','#d9cbb0',w-50);T(b,w/2,h*.83,'bold 32px Arial','#b7a98e',w-80);g.globalAlpha=.35;g.fillStyle=c;for(let i=0;i<160;i++)g.fillRect((i*137)%w,(i*71)%h,10+i%30,2+i%7);g.globalAlpha=1});
 paint('halversen','HALVERSEN & SONS','MARINE SUPPLY     ROPE     CHAIN     CANVAS','#2b1511');paint('cold','AURELIA COLD STORAGE','FISH     FRUIT     FURS           EST. 1911','#1d2430');paint('iron','KESSLER IRON WORKS','NO. 9 SHED           DELIVERIES REAR','#20211f');
 const neon=(n,w,h,f)=>cell(n,w,h,(w,h)=>{bg(w,h,'#05060a');g.shadowBlur=22;f(w,h)});
 neon('diner',760,250,(w,h)=>{g.shadowColor='#ff3a50';T('Dot’s',200,96,'italic bold 120px Georgia','#ff8a8f');g.shadowColor='#45d6ff';T('DINER',520,100,'bold 112px Arial','#9ceaff');g.shadowColor='#ffb63a';T('OPEN ALL NIGHT',w/2,205,'bold 56px Arial','#ffd58a')});
 neon('siberia',170,760,(w,h)=>{g.shadowColor='#4fb4ff';[...'SIBERIA'].forEach((c,i)=>T(c,w/2,70+i*102,'bold 92px Arial','#c9ecff'))});
 neon('motel',420,160,(w,h)=>{g.shadowColor='#ff4a3a';T('NO VACANCY',w/2,h/2,'bold 58px Arial','#ff9b86')});
 cell('dinerwin',1020,250,(w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#ffe6b0');G.addColorStop(.35,'#e2a55c');G.addColorStop(1,'#6b3320');bg(w,h,G);
  for(let i=0;i<9;i++){g.fillStyle='#fff4d0';g.beginPath();g.arc(60+i*113,44,17,0,7);g.fill();g.fillStyle='#5b2c1c';g.fillRect(58+i*113,0,4,30)}
  g.fillStyle='#8f2a2a';g.fillRect(0,168,w,26);g.fillStyle='#d9d2c4';g.fillRect(0,160,w,8);for(let i=0;i<14;i++){g.fillStyle='#b0303a';g.fillRect(34+i*72,188,38,14);g.fillStyle='#b9b9b9';g.fillRect(50+i*72,202,6,48)}
  g.fillStyle='#2a1812';g.beginPath();g.arc(402,118,17,0,7);g.fill();g.fillRect(380,134,46,40);g.fillStyle='#3c4a5c';g.beginPath();g.arc(718,112,17,0,7);g.fill();g.fillRect(694,128,50,44);
  g.fillStyle='#3a2a24';for(let i=0;i<=8;i++)g.fillRect(i*w/8-5,0,10,h);g.fillRect(0,0,w,8)});
 cell('bill1',1020,420,(w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#3a1020');G.addColorStop(1,'#a5642e');bg(w,h,G);g.fillStyle='#1b0a10';g.beginPath();g.moveTo(0,h);for(let i=0;i<=20;i++)g.lineTo(i*w/20,h-70-50*sin(i*.7)-i*4);g.lineTo(w,h);g.fill();T('Sterling',300,150,'italic 128px Georgia','#f6dfb4');T('VINEYARD',310,262,'bold 54px Georgia','#e6c188');T('THE VALLEY, POURED.',730,372,'bold 30px Arial','#f6dfb4');g.fillStyle='#24060f';g.fillRect(800,90,72,240);g.fillRect(822,20,28,90);g.fillStyle='#ecdcc0';g.fillRect(800,190,72,80)});
 cell('bill2',1020,420,(w,h)=>{bg(w,h,'#070c1c');for(let i=0;i<70;i++){g.fillStyle='rgba(200,220,255,'+(.2+.7*hsh(i,2))+')';g.fillRect(hsh(i,5)*w,hsh(i,9)*h,3,3)}T('ALTAIR',w/2,170,'130px Georgia','#e9efff');T('THE CITY FROM THE 31ST FLOOR',w/2,292,'bold 36px Arial','#b9a36c')});
 const diamond=(n,f,c='#ffb21c')=>cell(n,250,250,(w,h)=>{g.clearRect(0,0,w,h);bg(w,h,c);g.strokeStyle='#17130a';g.lineWidth=7;g.strokeRect(12,12,w-24,h-24);g.translate(w/2,h/2);g.rotate(-PI/4);g.fillStyle=g.strokeStyle='#17130a';f()});
 // the board is turned 45 degrees in the world, so the picture is turned back here
 diamond('deer',()=>{g.beginPath();for(const [x,y] of [[-62,18],[-50,-2],[-12,-8],[16,-16],[32,-46],[26,-60],[44,-54],[58,-44],[64,-34],[50,-32],[44,-12],[34,8],[40,30],[58,34],[54,46],[30,40],[18,16],[-20,18],[-40,28],[-52,54],[-62,78],[-72,76],[-62,44]])g.lineTo(x,y);g.fill();g.lineWidth=6;g.beginPath();g.moveTo(34,-56);g.lineTo(18,-82);g.moveTo(26,-70);g.lineTo(38,-86);g.moveTo(42,-54);g.lineTo(54,-82);g.stroke()});
 const pin=k=>()=>{g.lineWidth=17;g.beginPath();g.moveTo(-26*k,74);g.lineTo(-26*k,-12);g.arc(0,-12,26,k>0?PI:0,k>0?0:PI,k<0);g.lineTo(26*k,24);g.stroke();g.beginPath();g.moveTo(4*k,18);g.lineTo(48*k,18);g.lineTo(26*k,52);g.fill()};
 diamond('pinR',pin(1));diamond('pinL',pin(-1));diamond('fog',()=>{T('FOG',0,-12,'bold 66px Arial','#17130a');T('AREA',0,44,'bold 46px Arial','#17130a')});
 cell('chev',190,250,(w,h)=>{bg(w,h,'#ffad17');g.strokeStyle='#171819';g.lineWidth=44;g.beginPath();g.moveTo(58,14);g.lineTo(136,125);g.lineTo(58,236);g.stroke()});
 cell('mph',190,120,(w,h)=>{bg(w,h,'#ffad17');g.strokeStyle='#171819';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);T('15 MPH',w/2,h/2+2,'bold 46px Arial','#171819')});
 cell('vista',380,170,(w,h)=>{bg(w,h,'#12407a');g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);T('VISTA POINT',w/2,62,'bold 50px Arial','#fff',340);T('➜',w/2,122,'bold 56px Arial','#fff')});
 cell('elev',420,170,(w,h)=>{bg(w,h,'#4a3018');g.strokeStyle='#e8d6a8';g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);T('BLACKWOOD PASS',w/2,60,'bold 42px Georgia','#f0e0b4',390);T('ELEV  682',w/2,118,'bold 38px Georgia','#f0e0b4')});
 cell('grove',420,170,(w,h)=>{bg(w,h,'#4a3018');g.strokeStyle='#e8d6a8';g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);T('THE WARDENS',w/2,60,'bold 44px Georgia','#f0e0b4',390);T('1,400 years old',w/2,118,'italic 34px Georgia','#f0e0b4')});
 cell('plaque',900,190,(w,h)=>{bg(w,h,'#8d867a');g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24);T('BLACKWOOD  TUNNEL',w/2,82,'bold 70px Georgia','#3a3632',840);T('1936',w/2,148,'bold 42px Georgia','#3a3632')});
 cell('sos',120,120,(w,h)=>{bg(w,h,'#0b7a4a');T('SOS',w/2,h/2,'bold 48px Arial','#eafff2')});
 cell('arrow',120,120,(w,h)=>{bg(w,h,'#050806');T('↓',w/2,h/2,'bold 110px Arial','#5cffa4')});
 cell('gate',420,250,(w,h)=>{bg(w,h,'#1b2a2b');g.strokeStyle='#c9a45c';g.lineWidth=7;g.strokeRect(12,12,w-24,h-24);T('XIII',w/2,62,'44px Georgia','#d9b56c');T('REDWOOD',w/2,120,'bold 50px Georgia','#e9d6a4');T('ACADEMY',w/2,172,'bold 50px Georgia','#e9d6a4');T('1871',w/2,218,'28px Georgia','#d9b56c')});
 cell('kitchen',420,130,(w,h)=>{bg(w,h,'#e4e0d2');T('KITCHENS',w/2,42,'bold 46px Arial','#20262c');T('DELIVERIES 6 AM TO 10 AM',w/2,92,'bold 25px Arial','#7a1d1d',390)});
 cell('roadclosed',300,110,(w,h)=>{for(let i=-2;i<9;i++){g.fillStyle=i%2?'#f2efe6':'#e8641c';g.beginPath();g.moveTo(i*44,0);g.lineTo(i*44+44,0);g.lineTo(i*44+4,h);g.lineTo(i*44-40,h);g.fill()}});
 cell('rail',120,250,(w,h)=>{bg(w,h,'#f1eee4');T('R',w/2,70,'bold 60px Arial','#111');T('R',w/2,180,'bold 60px Arial','#111')});
 cell('taxi',300,90,(w,h)=>{bg(w,h,'#12161c');T('CITY  CAB  CO.',w/2,h/2,'bold 36px Arial','#ffcf5c')});
 // the tower clock: twenty-eight minutes past three
 cell('clock',512,512,(w,h)=>{g.translate(256,256);const G=g.createRadialGradient(0,0,20,0,0,250);G.addColorStop(0,'#fff0c0');G.addColorStop(.7,'#f2c878');G.addColorStop(1,'#b98339');g.fillStyle='#17110b';g.fillRect(-256,-256,512,512);g.fillStyle='#8a6a36';g.beginPath();g.arc(0,0,254,0,7);g.fill();g.fillStyle=G;g.beginPath();g.arc(0,0,236,0,7);g.fill();
  g.fillStyle=g.strokeStyle='#1c130b';for(let i=0;i<60;i++){g.save();g.rotate(i*PI/30);g.fillRect(-(i%5?2:4),-230,i%5?4:8,i%5?12:20);g.restore()}
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{g.save();g.rotate(i*PI/6);T(n,0,-180,'bold 50px Georgia','#1c130b');g.restore()});
  for(const [a,l,b] of [[(3+28/60)*PI/6,128,15],[28*PI/30,204,10]]){g.save();g.rotate(a);g.beginPath();g.moveTo(-b,24);g.lineTo(-b*.5,-l*.7);g.lineTo(0,-l);g.lineTo(b*.5,-l*.7);g.lineTo(b,24);g.fill();g.restore()}g.beginPath();g.arc(0,0,20,0,7);g.fill()});
 texture('signs',img,false)
}
// ---------- Port Aurelia ----------
function city(K){
 const {q,fbox,frame,dot,post,put}=K,R=(a,b)=>hsh(a*1.31+3,b*.77+11),flat=frame([0,0,0],0);
 // quay, streets and the bay
 q([-1900,-1700,seaZ],[-316,-1700,seaZ],[-316,4200,seaZ],[-1900,4200,seaZ],[.11,.165,.25],12);q([-316,-1700,seaZ-1],[-316,4200,seaZ-1],[-316,4200,-.2],[-316,-1700,-.2],[.3,.3,.31],16);
 for(let x=-316;x<2600;x+=180)for(let y=-1500;y<3600;y+=180)q([x,y,-.2],[x+180,y,-.2],[x+180,y+180,-.2],[x,y+180,-.2],[.085,.088,.1],13);
 const roadDist=(x,y)=>{let b=1e9,z=0;for(let i=0;i<track.length&&i<1300;i+=8){const d=hypot(track[i][0]-x,track[i][1]-y);if(d<b)b=d,z=track[i][2]}return [b,z]};
 const tower=(x,y,w,d,h,n)=>{const c=mul([[.2,.155,.15],[.235,.215,.2],[.1,.135,.2],[.12,.125,.155]][floor(R(n,10)*4)],.75+.4*R(n,7)),t=floor(R(n,9)*90),fl=max(2,round(h/3.5));
  const face=(A,B,w)=>q([...A,h-.2],[...B,h-.2],[...B,-.2],[...A,-.2],c,11,[t,0,t+max(2,round(w/2.1)),fl]);
  face([x-w,y-d],[x+w,y-d],w*2);face([x-w,y+d],[x+w,y+d],w*2);face([x-w,y-d],[x-w,y+d],d*2);face([x+w,y-d],[x+w,y+d],d*2);q([x-w,y-d,h],[x+w,y-d,h],[x+w,y+d,h],[x-w,y+d,h],mul(c,.4),13);
  if(h>34&&R(n,12)<.6)fbox(flat,x-w*.5,x+w*.4,y-d*.5,y+d*.5,h,h+4+R(n,13)*5,mul(c,.7),13);
  if(h>85){fbox(flat,x-w*.62,x+w*.62,y-d*.62,y+d*.62,h,h+12,mul(c,.9),13);const g=R(n,2)<.5?[1,.62,.28]:[.5,.72,1];for(const s of [-1,1]){q([x-w,y+s*(d+.3),h],[x+w,y+s*(d+.3),h],[x+w,y+s*(d+.3),h-1.6],[x-w,y+s*(d+.3),h-1.6],g,13);q([x+s*(w+.3),y-d,h],[x+s*(w+.3),y+d,h],[x+s*(w+.3),y+d,h-1.6],[x+s*(w+.3),y-d,h-1.6],mul(g,1.4),13)}
   post([x,y,h+12],[x,y,h+12+h*.16],.5,[.2,.2,.23],4,.1,13);dot([x,y,h+13+h*.16],[1,.12,.06],3,.2+R(n,3)*.6)}
  for(let i=0;i<h/5;i++)if(R(n,20+i)<.62)dot([x-w-.5,y+(R(n,40+i)*2-1)*d*.9,4+R(n,60+i)*(h-6)],mul(R(n,80+i)<.66?[1,.66,.3]:[.6,.76,1],.35+.65*R(n,120+i)),1.6);
 };
 let n=0;
 for(let x=-280;x<1500;x+=58)for(let y=-420;y<2500;y+=54){n++;
  const X=x+R(n,1)*14,Y=y+R(n,2)*14,[d,z]=roadDist(X,Y);if(d<46)continue;
  const down=exp(-(((X-skyline[0])/250)**2+((Y-skyline[1])/330)**2)),near=sm(420,120,d);
  let h=7+R(n,3)*8+down*(26+R(n,4)**1.7*150)+(1-near)*R(n,5)*16;if(R(n,6)<.13)continue;if(d<120)h=min(h,max(9,z-4));
  tower(X,Y,11+R(n,8)*12,10+R(n,11)*10,h,n)}
 for(const [x,y,w,h] of [[430,560,16,212],[390,660,14,168],[500,470,17,186],[560,620,15,150],[450,380,13,132],[350,540,12,118],[610,520,14,176],[250,1050,15,176],[392,1240,18,152],[300,1330,13,198],[470,1080,14,128],[180,1230,14,112]]){n++;tower(x,y,w,w,h,n)}
 put(6000);
 // street lamps of the town, thick along the shore and thinning on the hills behind
 for(let i=0;i<1500;i++){const x=-300+R(i,21)**1.6*2300,y=-900+R(i,22)*3900,g=max(0,x-900)*.11*(.6+.8*vn(x*.004,y*.004));if(roadDist(x,y)[0]<60)continue;dot([x,y,g+6+R(i,23)*9],mul(R(i,25)<.78?SODIUM:[.7,.83,1],.45+.6*R(i,26)),1.5+R(i,24)*1.2)}
 for(let y=-1200;y<3400;y+=26)dot([-314,y,7],SODIUM,1.5);
 for(let i=0;i<420;i++){const N=i%3,u=R(i,51),v=R(i,52)**2;dot(N?[-2300+u*2600,(N>1?3300:-1750)+(N>1?1:-1)*v*900,2+v*110*R(i,53)]:[-1500-v*200,-1500+u*1300,6+v*60],mul(R(i,54)<.7?SODIUM:[.75,.86,1],.3+.6*R(i,55)),1.8)}
 // hills behind the town
 for(let x=1000;x<2600;x+=110)for(let y=-900;y<3300;y+=110){const H=(x,y)=>max(0,x-960)*.11*(.6+.8*vn(x*.004,y*.004))-.4;q([x,y,H(x,y)],[x+110,y,H(x+110,y)],[x+110,y+110,H(x+110,y+110)],[x,y+110,H(x,y+110)],[.05,.058,.075],13)}
 // container cranes on the quay, one boom up, red lamps on top
 for(const [y,upb] of [[430,1],[520,0],[1010,1],[1120,0]]){const p=frame([-296,y,0],0),c=[.14,.19,.27];
  for(const u of [0,17])for(const v of [-8,8])post(p(u,v),p(u,v,42),.75,c,4,.6,30);for(const z of [14,30,42])for(const v of [-8,8])post(p(0,v,z),p(17,v,z),.6,c,4,.6,30);for(const u of [0,17])for(const z of [14,42])post(p(u,-8,z),p(u,8,z),.6,c,4,.6,30);
  post(p(26,0,44),p(-2,0,44),.9,c,4,.9,30);const tip=upb?p(-14,0,82):p(-46,0,44);post(p(-2,0,44),tip,.8,c,4,.6,30);post(p(4,0,42),p(4,0,62),.6,c,4,.4,30);post(p(4,0,62),tip,.16,c,4,.16,30);post(p(4,0,62),p(26,0,44),.2,c,4,.2,30);
  dot(p(4,0,63),[1,.12,.06],2.4,.3+hsh(y,1)*.5);dot(tip,[1,.12,.06],2,.5);for(const z of [13,41])dot(p(8,-8,z),[.85,.92,1],2.2)}
 put(4000)
}
// ---------- Kessler Street ----------
function works(K,s,e,len,depth,fl,o={}){
 // a brick works building: street front at 11.8 m, whole floors of sash windows, dock doors below
 const {q,fbox,post,board,sign,glow}=K,p0=K.on(s,e*11.8),p=(u,v,z)=>p0(e*u,v,z),h=fl*4.3+.9,c=o.c||BRICKC,hl=len/2;
 fbox(p,0,depth,-hl,hl,-.2,h,c,20,[.09,.09,.1],5,0);
 fbox(p,-.22,.02,-hl-.1,hl+.1,h-.55,h,STONE,16);fbox(p,-.14,.02,-hl,hl,4.05,4.3,mul(STONE,.8),16);fbox(p,-.1,.02,-hl,hl,-.2,.75,[.2,.19,.19],16);
 for(const v of [-hl+.2,hl-.2])fbox(p,-.2,.15,v-.35,v+.35,0,h,mul(c,1.15),29);
 const docks=o.docks||[];for(const v of docks){fbox(p,-.06,.1,v-2.1,v+2.1,.1,3.7,[.1,.1,.1],5);fbox(p,-.1,0,v-1.8,v+1.8,.1,3.4,o.door||[.25,.3,.3],22);fbox(p,-1.5,0,v-2.3,v+2.3,3.75,3.9,[.16,.17,.18],21);
  post(p(-.1,v,4.6),p(-.7,v,4.75),.04,DARK,4);post(p(-.7,v,4.55),p(-.7,v,4.75),.24,DARK,7,.08);post(p(-.7,v,4.5),p(-.7,v,4.56),.13,[1,.85,.55],6,.13,7);glow(s+v,p(-.75,v,4.45),WARM,1.3,14);fbox(p,-.5,0,v-2.3,v-2.05,.16,1,[.6,.45,.08],5);fbox(p,-.5,0,v+2.05,v+2.3,.16,1,[.6,.45,.08],5)}
 if(o.sign){const w=min(len*.62,19),z=h-1.55;q(p(-.16,-w/2,z+1.1),p(-.16,w/2,z+1.1),p(-.16,w/2,z-.95),p(-.16,-w/2,z-.95),[1,1,1],6,e<0?SG(o.sign):((a)=>[a[2],a[1],a[0],a[3]])(SG(o.sign)))}
 // roof: tank, vents, stair head
 if(o.tank){const v=o.tank;for(const a of [-1.4,1.4])for(const b of [-1.4,1.4])post(p(5+a,v+b,h),p(5+a*.8,v+b*.8,h+4),.1,DARK,4);post(p(5,v,h+4),p(5,v,h+7.4),1.9,[.2,.14,.1],10,1.85,5);post(p(5,v,h+7.4),p(5,v,h+8.8),2.05,[.13,.11,.1],10,.1,5)}
 for(let i=0;i<len/13;i++){const v=-hl+5+i*13+3*hsh(i,s),u=3+6*hsh(i+4,s);fbox(p,u,u+1.4,v,v+1.4,h-.2,h+1.1,[.16,.17,.18],21)}
 // fire escape
 if(o.escape!==undefined){const v=o.escape;for(let i=1;i<fl;i++){const z=i*4.3+.85;fbox(p,-1.1,0,v-2.2,v+2.2,z,z+.06,DARK,5);for(const a of [-2.2,-.7,.8,2.2])post(p(-1.1,v+a,z),p(-1.1,v+a,z+1),.025,DARK,4);post(p(-1.1,v-2.2,z+1),p(-1.1,v+2.2,z+1),.03,DARK,4);if(i<fl-1){post(p(-.5,v-1.9,z),p(-.5,v+1.6,z+4.3),.05,DARK,4);post(p(-.9,v-1.9,z),p(-.9,v+1.6,z+4.3),.05,DARK,4)}}}
 for(const v of [-hl+1.1,hl*.35])post(p(-.12,v,0),p(-.12,v,h-.6),.07,[.15,.12,.11],5);
 return p
}
function shed(K,s,e,len,depth,h,c,o={}){
 const {q,fbox,post,glow}=K,p0=K.on(s,e*12.6),p=(u,v,z)=>p0(e*u,v,z),hl=len/2,n=max(2,round(len/13));
 fbox(p,0,depth,-hl,hl,-.2,h,c,21,[.1,.1,.11],5);fbox(p,-.05,.02,-hl,hl,-.2,1.1,[.26,.25,.25],16);
 for(let i=0;i<n;i++){const a=-hl+i*len/n,b=a+len/n;q(p(0,a,h),p(depth,a,h),p(depth,b,h+3.4),p(0,b,h+3.4),[.13,.135,.15],21,[0,0,depth,8]);q(p(0,b,h),p(depth,b,h),p(depth,b,h+3.4),p(0,b,h+3.4),[.1,.14,.17],5);q(p(0,a,h),p(0,b,h),p(0,b,h+3.4),p(0,b,h+3.4),c,21)}
 for(const v of o.doors||[]){fbox(p,-.12,.02,v-3,v+3,-.1,5,[.07,.07,.08],5);fbox(p,-.16,0,v-2.75,v+2.75,-.1,4.75,o.door||[.3,.22,.12],22);post(p(-.15,v,5.7),p(-.9,v,5.9),.05,DARK,4);post(p(-.9,v,5.6),p(-.9,v,5.9),.3,DARK,7,.08);post(p(-.9,v,5.55),p(-.9,v,5.61),.17,[.85,.95,1],6,.17,7);glow(s+v,p(-1,v,5.5),[.75,.9,1],1.6,18)}
 return p}
function containers(K,p,u,v,n,seed){const {fbox,q}=K,C=[[.32,.1,.07],[.09,.17,.28],[.12,.22,.17],[.36,.22,.08],[.3,.3,.31],[.2,.09,.12]];
 for(let i=0;i<n;i++)for(let z=0;z<1+floor(hsh(i,seed)*3);z++){const c=C[floor(hsh(i*3+z,seed+5)*6)],j=(hsh(i+z,seed+9)-.5)*.5,u0=u+i*2.7;fbox(p,u0,u0+2.44,v+j,v+j+12.2,.02+z*2.6,2.58+z*2.6,c,21,mul(c,.7),5);for(const a of [.6,1.85])fbox(p,u0+a-.03,u0+a+.03,v+j-.06,v+j,.2+z*2.6,2.4+z*2.6,[.4,.4,.42],5)}}
function fence(K,s0,s1,x,h=2.5){const {q,post}=K;for(let s=s0;s<s1;s+=3){const n=min(s1,s+3);q(at(s,x,h),at(n,x,h),at(n,x,.05),at(s,x,.05),[.34,.36,.38],25,[s,h,n,0]);post(at(s,x),at(s,x,h+.1),.035,STEELC,4);post(at(s,x,h+.1),at(s,x+.25*sign(x)*-1,h+.45),.025,STEELC,4);post(at(s,x,h),at(n,x,h),.025,STEELC,4);for(const d of [.2,.4])post(at(s,x-.12*sign(x)*d*5,h+d),at(n,x-.12*sign(x)*d*5,h+d),.008,STEELC,3)}}
function trailer(K,s,x,h,c){const {fbox,post}=K,p=K.frame(at(s,x),heading(s)+h);fbox(p,-1.25,1.25,-6.2,6.2,1.15,3.95,c,8,mul(c,.8),5);fbox(p,-1.28,1.28,-6.25,-6.15,1.1,4,[.3,.3,.31],5);for(const v of [-5,-3.7])for(const u of [-1.05,1.05])post(p(u-.14,v,.5),p(u+.14,v,.5),.5,[.04,.04,.045],10);fbox(p,-.5,.5,-5.6,4,.75,1.1,DARK,5);for(const u of [-.9,.9])fbox(p,u-.06,u+.06,3.2,3.35,0,1.1,STEELC,5);for(const u of [-1.05,1.05])fbox(p,u-.1,u+.1,-6.29,-6.24,1.2,1.32,[.7,.06,.04],7)}
function pole(K,s,x,n){const {post,q}=K,t=at(s,x),w=[.2,.15,.12];post(t,add(t,[0,0,10.6]),.16,w,6,.11);for(const z of [9.7,8.8])post(at(s,x-1.25,z),at(s,x+1.25,z),.07,w,4);post(at(s,x+.35,7.6),at(s,x+.35,8.6),.26,[.28,.3,.31],8);
 if(n)for(const [o,z] of [[-1.15,9.85],[0,9.85],[1.15,9.85],[-1.1,8.95],[1.1,8.95]])for(let i=0;i<6;i++){const f=i/6,g=(i+1)/6,y=t=>z-2.1*t*(1-t)*2;post(at(mix(s,n,f),x+o,y(f)),at(mix(s,n,g),x+o,y(g)),.014,[.05,.05,.06],3)}}
function park(mesh,s,x,h,paint){const p=at(s,x);parked.push({mesh,p,m:mm(tr(p),mm(rz(-heading(s)-h),rx(atan(grade(s))))),paint})}
function street(K){
 const {q,post,fbox,glow,board,sign,box,dot}=K,on=K.on;
 // the dead end behind the start
 works(K,-112,1,74,24,4,{sign:'halversen',docks:[-22,-8,14],tank:16,escape:28});
 shed(K,-112,-1,70,30,8.5,[.2,.23,.26],{doors:[-18,10]});
 {const p=K.on(-152,0);fbox(p,-16,16,-14,-2,-.2,15,[.26,.16,.13],20,[.1,.1,.1],5,0);board(K.frame(at(-153.4,0),heading(-153)+PI),0,0,1.1,5,.5,'roadclosed',6);for(const u of [-2,2])fbox(p,u-.1,u+.1,-1.2,-1,0,1.4,[.5,.5,.5],5)}
 // Siberia: one steel door and a column of blue light
 {const p=works(K,-32,-1,60,26,3,{c:[.2,.15,.14],docks:[-20],escape:20});
  fbox(p,-.2,.05,8,12.4,0,4.1,[.05,.06,.08],8);fbox(p,-.28,-.1,9,11.4,.1,3,[.12,.15,.2],8);for(const v of [8.2,12.2])fbox(p,-.34,-.2,v-.07,v+.07,.2,4,[.35,.75,1.3],7);fbox(p,-.34,-.2,8.2,12.2,3.95,4.1,[.35,.75,1.3],7);
  const [a,b,c,d]=SG('siberia');for(const [v,L,R] of [[13.5,c,a],[13.62,a,c]])q(p(-1.9,v,11),p(-.3,v,11),p(-.3,v,4.6),p(-1.9,v,4.6),[1.5,1.5,1.5],9,[L,b,R,d]);fbox(p,-2,-.2,13.51,13.61,4.5,11.1,DARK,5);
  glow(-21,p(-1.2,10.2,3.4),[.35,.7,1],2.4,30);glow(-18,p(-1.9,13.5,8),[.4,.75,1],2.6,26);
  post(p(-2.2,7,0),p(-2.2,7,1),.04,[.6,.5,.25],6);post(p(-2.2,13,0),p(-2.2,13,1),.04,[.6,.5,.25],6)}
 // right side, heading north
 {const p0=on(30,11.8),p=(u,v,z)=>p0(u,v,z);q(p(0,-30,.05),p(46,-30,.05),p(46,30,.05),p(0,30,.05),[.17,.17,.18],28,[0,0,46,60]);fence(K,0,60,12);containers(K,p,5,-26,8,3);containers(K,p,8,-10,9,8);containers(K,p,4,10,7,21);
  for(const v of [-29,28]){post(p(3,v,0),p(3,v,13),.16,STEELC,6,.1);fbox(p,2.2,3.8,v-.2,v+.2,12.7,13.3,[.8,.9,1],7);glow(30+v,p(3,v,12.7),[.8,.92,1],2.6,62);dot(p(3,v,13),[.8,.92,1],1.6)}}
 works(K,108,1,84,26,4,{sign:'cold',c:[.3,.17,.13],docks:[-30,-18,-6,22],door:[.3,.34,.36],tank:-20,escape:34});
 {shed(K,206,1,76,32,9,[.16,.22,.22],{doors:[-26,-6,20],door:[.34,.2,.08]})}
 diner(K);
 {const p0=on(412,15),p=(u,v,z)=>p0(u,v,z);for(let i=0;i<5;i++){const v=-30+i*13;post(p(9,v,0),p(9,v,27),6.2,[.4,.39,.37],18,6.2,16);post(p(9,v,27),p(9,v,29.5),6.2,[.34,.33,.32],18,1.2,16)}fbox(p,1,15,-39,28,27.5,32.5,[.22,.25,.28],21,[.1,.1,.11],5);fbox(p,16,24,26,34,0,44,[.36,.35,.34],16);dot(p(9,30,46),[1,.12,.06],1.6,.4);
  fbox(p,-2.6,2.2,-38,30,0,4.4,[.21,.23,.26],21,[.1,.1,.11],5);for(const v of [-28,-8,14])fbox(p,-2.7,-2.5,v-2,v+2,.1,3.6,[.28,.16,.1],22);for(const v of [-18,4,24]){fbox(p,-3.3,-2.6,v-.2,v+.2,4,4.2,[1,.75,.4],7);glow(412+v,p(-3.4,v,3.9),WARM,1.5,17)}}
 works(K,520,1,64,24,2,{c:[.24,.2,.18],docks:[-18,6]});
 // left side
 works(K,44,-1,82,28,3,{sign:'iron',docks:[-28,-14,12,26],door:[.2,.22,.2],escape:0});
 {const p0=on(130,-12),p=(u,v,z)=>p0(-u,v,z);q(p(0,-36,.05),p(44,-36,.05),p(44,36,.05),p(0,36,.05),[.16,.16,.17],28,[0,0,44,72]);fence(K,94,166,-12.2);trailer(K,106,-21,.04,[.5,.5,.48]);trailer(K,113,-27,-.03,[.3,.31,.34]);trailer(K,121,-21.5,.02,[.42,.16,.1]);
  for(const [v,r,h] of [[14,8,13],[30,7,11]]){post(p(26,v,0),p(26,v,h),r,[.36,.37,.36],22,r,8);post(p(26,v,h),p(26,v,h+1.5),r,[.3,.3,.3],22,.4,8);for(const z of [.6,h-.3])post(p(26,v,z),p(26,v,z+.2),r+.08,[.22,.22,.22],22)}
  post(p(9,0,0),p(9,0,13),.16,STEELC,6,.1);fbox(p,8.2,9.8,-.2,.2,12.7,13.3,[.8,.9,1],7);glow(130,p(9,0,12.7),[.8,.92,1],2.6,62)}
 works(K,212,-1,70,24,5,{c:[.3,.2,.17],docks:[-22,4],escape:22,tank:-10});
 shed(K,308,-1,60,30,8,[.24,.2,.17],{doors:[-12,14],door:[.18,.24,.3]});
 works(K,412,-1,84,28,3,{c:[.36,.17,.12],sign:'halversen',docks:[-30,-4,22],door:[.3,.18,.1]});
 works(K,516,-1,60,24,2,{c:[.27,.19,.16],docks:[8]});
 // cross streets, closed by distance: asphalt, kerb lamps, a block of buildings
 for(const s of [262,470])for(const e of [-1,1]){const p0=on(s,e*7.4),p=(u,v,z)=>p0(e*u,v,z);const w=s===262?11:8.5;q(p(0,-w,.015),p(120,-w,.015),p(120,w,.015),p(0,w,.015),[.13,.14,.165],28,[.3,.3,.4,.4]);
  for(let u=24;u<120;u+=32){post(p(u,-w,0),p(u,-w,7.4),.08,STEELC,5);post(p(u,-w,7.4),p(u,-w+1.6,7.6),.04,STEELC,4);glow(s,p(u,-w+1.6,7.5),SODIUM,1.9,u<60?34:0);dot(p(u,-w+1.6,7.5),SODIUM,1)}
  fbox(p,122,140,-26,26,-.2,14+8*hsh(s,e),[.22,.15,.13],20,[.1,.1,.1],5,0)}
 // signals on mast arms, flashing amber at this hour
 for(const e of [-1,1]){const s=262+e*13,p=on(s,e*8.1);post(p(0,0),p(0,0,6.2),.13,STEELC,7,.1);post(p(0,0,6),p(-e*6.2,0,6.6),.08,STEELC,6,.05);for(const u of [-e*5.6,-e*2.6])for(const i of [0,1,2]){fbox(p,u-.2,u+.2,-.18,.18,5.3+i*.42,5.72+i*.42,[.1,.1,.09],5);fbox(p,u-.13,u+.13,-.24,-.18,5.4+i*.42,5.62+i*.42,i===1?[1.3,.72,.1]:[.1,.03,.02],i===1?7:5)}glow(s,p(-e*4,-.4,6),[1,.6,.1],1.1,9)}
 for(const s of [249,456]){const p=on(s,8.4);post(p(0,0),p(0,0,3.6),.04,STEELC,5);board(p,.7,0,3.35,1.5,.42,'street')}
 // the level crossing
 {for(const e of [-1,1]){const p=on(352+e*7.5,e*8.6);post(p(0,0),p(0,0,4.4),.09,[.6,.6,.6],6);for(const r of [-1,1]){const c=cos(.8),d=sin(.8)*r,A=(t,n)=>p(t*c-n*d*.5,-.12*e,3.7+t*d+n*c*.5);q(A(-.85,.28),A(.85,.28),A(.85,-.28),A(-.85,-.28),[.6,.6,.58],5)}for(const u of [-.42,.42]){post(p(u,-.1*e,2.6),p(u,-.2*e,2.6),.2,[.06,.06,.06],9);post(p(u,-.2*e,2.6),p(u,-.24*e,2.6),.11,[.35,.03,.02],8)}}
  for(const u of [-38,38])for(const o of [-2.82,-1.38,1.38,2.82]){const a=on(352+u*.16,u);q(a(-27,o-.04,.06),a(27,o-.04,.06),a(27,o+.04,.06),a(-27,o+.04,.06),[.4,.42,.45],8)}
  const p=on(366,-38);for(let i=0;i<3;i++){const c=[[.3,.1,.07],[.14,.16,.2],[.26,.2,.12]][i];fbox(p,-8-i*16,6-i*16,-13,-10.2,1.1,4.4,c,21,mul(c,.6),5);fbox(p,-8-i*16,6-i*16,-12.4,-10.8,.5,1.1,DARK,5)}}
 for(let s=-140;s<520;s+=44)if(abs(s-262)>16&&abs(s-352)>6)pole(K,s,-10.6,s+44<520?s+44:0);
 // kerb clutter
 const bin=(s,x,c)=>{const p=on(s,x);fbox(p,-.6,.6,-1,1,.3,1.35,c,8);fbox(p,-.64,.64,-1.04,1.04,1.35,1.42,mul(c,.6),5)};
 for(const [s,x,c] of [[18,-11,[.1,.2,.14]],[66,10.9,[.1,.16,.24]],[152,10.8,[.1,.2,.14]],[190,-11,[.22,.12,.08]],[384,-11,[.1,.2,.14]],[448,10.8,[.1,.16,.24]]])bin(s,x,c);
 for(const [s,x] of [[-6,9],[96,-8.6],[230,9],[390,-8.8]]){const p=on(s,x);post(p(0,0,.16),p(0,0,.75),.13,[.6,.12,.06],8);post(p(0,0,.75),p(0,0,.9),.14,[.6,.12,.06],8,.04);post(p(-.2,0,.6),p(.2,0,.6),.06,[.5,.5,.45],6)}
 for(const [s,x] of [[72,10.3],[180,-10.2],[440,-10.3]]){const p=on(s,x);for(let i=0;i<5;i++)fbox(p,-.6,.6,-.5,.5,.16+i*.14,.27+i*.14,[.3,.21,.12],5)}
 park('saloon',-34,9.7,.02,[.03,.03,.05]);park('offroad',-48,10.4,PI+.04,[.2,.21,.23]);park('saloon',206,10.2,PI,[.3,.3,.32]);park('saloon',290,21,-1.2,[.35,.05,.05]);park('offroad',296,21.6,-1.2,[.06,.1,.07]);park('taxi',318,20.8,-1.15);
 banks.push(...[[14,-3.2],[140,3],[226,-2],[300,4.4],[430,-3.4]].map(([s,x])=>{const p=on(s,x);return [[p(-2.2,0,0),p(2.2,0,0),p(2.9,0,5.2),p(-2.9,0,5.2)],[[0,0],[1,0],[1,1],[0,1]],.6,1]}))
}
// Dot's: a stainless dining car with the only warm windows on the street
function diner(K){
 const {q,fbox,post,sign,glow}=K,p0=K.on(308,12.5),p=(u,v,z)=>p0(u,v,z),S=[.5,.53,.56];
 q(p(0,-30,.05),p(34,-30,.05),p(34,31,.05),p(0,31,.05),[.16,.165,.175],28,[0,0,34,61]);
 const L=11,h=3.9;fbox(p,3,9.5,-L,L,0,1.15,S,8);fbox(p,3.1,9.5,-L,L,1.15,2.7,[.08,.08,.09],5);fbox(p,2.9,9.6,-L-.1,L+.1,2.7,h,S,8);
 for(const z of [.35,.6,.85,2.95,3.6])fbox(p,2.84,3,-L,L,z,z+.07,[.75,.1,.12],8);
 q(p(3.02,-L+.4,2.66),p(3.02,L-.4,2.66),p(3.02,L-.4,1.18),p(3.02,-L+.4,1.18),[1.25,1.2,1.1],9,SG('dinerwin'));q(p(3.3,-L-.02,2.66),p(9.2,-L-.02,2.66),p(9.2,-L-.02,1.18),p(3.3,-L-.02,1.18),[1.2,1.15,1.05],9,((a)=>[a[0],a[1],a[0]+(a[2]-a[0])*.3,a[3]])(SG('dinerwin')));
 q(p(3,-L,h),p(3,L,h),p(6.2,L,h+.8),p(6.2,-L,h+.8),mul(S,.7),8);q(p(9.5,-L,h),p(9.5,L,h),p(6.2,L,h+.8),p(6.2,-L,h+.8),mul(S,.6),8);
 fbox(p,2.5,3,-1.1,1.1,0,2.75,[.45,.47,.5],8);fbox(p,2.44,2.5,-.8,.8,.2,2.4,[.9,.62,.3],7);
 for(const v of [-7,0,7])glow(308+v,p(1.6,v,2),[1,.7,.36],2,20);
 // pylon
 for(const v of [-19,-16.6])post(p(2.2,v,0),p(2.2,v,9.4),.12,STEELC,6);const n=SG('diner');
 q(p(-.7,-17.8,9.8),p(5.1,-17.8,9.8),p(5.1,-17.8,7.6),p(-.7,-17.8,7.6),[1.5,1.5,1.5],9,n);q(p(-.7,-17.7,9.8),p(5.1,-17.7,9.8),p(5.1,-17.7,7.6),p(-.7,-17.7,7.6),[1.4,1.4,1.4],9,[n[2],n[1],n[0],n[3]]);fbox(p,-.8,5.2,-17.79,-17.71,7.5,9.9,DARK,5);
 glow(290,p(1.4,-18.2,8.7),[1,.36,.42],2.6,24);glow(290,p(3.4,-18.2,8.7),[.35,.8,1],2.2,16);K.dot(p(2,-18,9),[1,.5,.45],1.6)
}
// ---------- the approach ramp ----------
function gantry(K,s,names,h=6.2){
 const {post,box,fbox,q,glow}=K,W=roadWide(s)+.9,p=K.on(s,0);
 for(const e of [-1,1]){for(const v of [-.5,.5])post(p(e*W,v,-.6),p(e*W,v,h+1.9),.1,STEELC,6);for(let z=0;z<h+1;z+=1.5)post(p(e*W,-.5,z),p(e*W,.5,z+1.5),.035,STEELC,4)}
 for(const v of [-.5,.5])for(const z of [h,h+1.7])post(p(-W,v,z),p(W,v,z),.08,STEELC,5);for(let i=0;i<12;i++){const a=-W+i*W/6,b=a+W/6;for(const v of [-.5,.5])post(p(i%2?b:a,v,h),p(i%2?a:b,v,h+1.7),.035,STEELC,4)}
 const w=min(8.2,(2*W-1.2)/names.length);names.forEach((n,i)=>{const u=(i-(names.length-1)/2)*(w+.4);K.board(p,u,-.62,h+.95,w,w*.245,n);for(const o of [-w*.3,w*.3]){fbox(p,u+o-.2,u+o+.2,-1.5,-1.2,h-.35,h-.2,[.9,.95,1],7)}glow(s-1.4,p(u,-1.4,h-.1),[.85,.93,1],.9,9)})
}
function billboard(K,s,x,turn,n,z0=2){
 const {post,fbox,glow}=K,g=at(s,x),p=K.frame([g[0],g[1],0],heading(s)+turn),z=g[2]+z0;for(const u of [-4.5,4.5])post(p(u,.6,0),p(u,.6,z+5.4),.3,[.2,.2,.22],7);
 for(const u of [-5,0,5])post(p(u,.35,z),p(u,.35,z+5.2),.12,[.2,.2,.22],4);K.board(p,0,0,z+2.7,13,5.35,n,9,[.72,.72,.72]);fbox(p,-6.7,6.7,-1,.1,z-.35,z-.25,DARK,5);for(const u of [-4.5,-1.5,1.5,4.5]){post(p(u,-.9,z-.2),p(u,-1.3,z+.1),.04,DARK,4);fbox(p,u-.25,u+.25,-1.5,-1.2,z+.05,z+.2,[1,.95,.8],7)}glow(s,p(-2.5,-1.6,z+.6),[1,.92,.75],1.6,16);glow(s,p(2.5,-1.6,z+.6),[1,.92,.75],1.6,16)
}
function ramp(K){
 const {q,post,fbox,box,glow}=K;
 gantry(K,556,['g-bridge','g-last'],6);gantry(K,1016,['g-bridge'],6.2);billboard(K,700,19,.16,'bill1',4);billboard(K,862,20,.34,'bill2',3);
 for(let s=690;s<1086;s+=36){const z=height(s),p=K.on(s,0);fbox(p,-4.9,4.9,-1.1,1.1,-2.6,-1.5,[.34,.33,.32],16);fbox(p,-1.5,1.5,-1,1,-z-.4,-2.6,[.33,.32,.31],16)}
 // an unlit maintenance depot and rail sidings under the curve, seen over the parapet
 for(const [s,x,w,d,h] of [[640,30,26,18,7],[770,-34,34,20,8],[800,32,22,40,6.5],[900,-30,30,20,9],[930,30,24,26,7]]){const g=at(s,x),p=K.frame([g[0],g[1],0],heading(s));fbox(p,-w/2,w/2,-d/2,d/2,-.2,h,[.2,.22,.25],21,[.12,.125,.14],21);for(const u of [-w/3,w/3]){fbox(p,u-.5,u+.5,-d/2-.4,-d/2,h-1.2,h-.9,[1,.8,.5],7);glow(s,p(u,-d/2-.6,h-1.2),SODIUM,1.8,20);K.dot(p(u,-d/2-.6,h-1),SODIUM,1)}}
}
// ---------- the Ascension Bridge ----------
const bridgeU=11.2;
function bridge(K){
 const {q,post,fbox,box,dot,glow}=K,red=[.5,.16,.09],lit=[.85,.31,.16],U=bridgeU,zA=height(M.towerA)+84,zB=height(M.towerB)+84,zm=height(1630)+5;
 const cab=s=>{if(s<M.towerA){const t=(s-M.deck)/(M.towerA-M.deck);return mix(height(M.deck)+1.5,zA,t)-9*sin(PI*t)}if(s>M.towerB){const t=(M.land-s)/(M.land-M.towerB);return mix(height(M.land)+1.5,zB,t)-9*sin(PI*t)}
  const m=(s-M.towerA)/(M.towerB-M.towerA)*2-1;return mix(zm,(zA+zB)/2,m*m)+(zB-zA)*.5*m};
 for(let s=M.deck;s<M.land;s+=5)for(const e of [-1,1]){
  const b=s+5,x=8.65*e,E=(t,x,z)=>at(t,e*x,z);
  // kerb barrier, footway, truss girder
  for(const [x0,z0,x1,z1] of [[8.5,0,8.5,.75],[8.5,.75,8.8,.75],[8.8,.75,8.8,.25],[8.8,.25,10.7,.25],[10.7,.25,10.7,-.5]])q(E(s,x0,z0),E(b,x0,z0),E(b,x1,z1),E(s,x1,z1),x1>8.8&&z1===z0?[.22,.23,.26]:[.36,.37,.4],16);
  post(E(s,8.65,1.02),E(b,8.65,1.02),.06,STEELC,5,.06,30);post(E(s,8.65,.75),E(s,8.65,1.02),.04,STEELC,4,.04,30);
  for(const z of [1.3,.95])post(E(s,10.6,z),E(b,10.6,z),.045,red,4,.045,30);post(E(s,10.6,.25),E(s,10.6,1.3),.05,red,4,.05,30);for(let i=1;i<5;i++)post(E(s+i,10.6,.25),E(s+i,10.6,1.3),.018,red,3,.018,30);
  q(E(s,10.75,-.4),E(b,10.75,-.4),E(b,10.75,-1),E(s,10.75,-1),red,30,[s,0,b,.6]);q(E(s,10.75,-6),E(b,10.75,-6),E(b,10.75,-6.6),E(s,10.75,-6.6),red,30,[s,0,b,.6]);post(E(s,10.75,-.7),E(b,10.75,-6.3),.2,red,4,.2,30);post(E(s,10.75,-.7),E(s,10.75,-6.3),.16,red,4,.16,30);
  if(e>0)q(at(s,-10.7,-.55),at(b,-10.7,-.55),at(b,10.7,-.55),at(s,10.7,-.55),[.1,.06,.05],30);
  // main cable and hangers
  const P=s=>{const p=at(s,e*U);p[2]=cab(s);return p};post(P(s),P(b),.36,red,7,.36,30);
  if(s%10===0&&cab(s)>height(s)+2.5){const c=P(s);for(const o of [-.25,.25])post(add(at(s+o,e*U,.2),O),[...at(s+o,e*U).slice(0,2),c[2]],.04,[.42,.18,.12],4,.04,30);post(add(c,[0,0,-.5]),add(c,[0,0,.45]),.5,mul(red,.8),7,.5,30);dot(add(c,[0,0,.8]),[1,.66,.32],1.15)}
 }
 for(const s of [M.towerA,M.towerB]){
  const H=height(s),p=K.on(s,0),sea=seaZ-H;
  for(const e of [-1,1]){const u=(a,b)=>e>0?[a,b]:[-b,-a];
   fbox(p,...u(U-4.4,U+4.4),-8,8,sea-3,sea+5,[.34,.34,.35],16);fbox(p,...u(U-3.2,U+3.2),-5.6,5.6,sea+5,-6.8,[.38,.37,.37],16);
   const st=[[-6.8,20,2.3,3.6],[20,42,2.1,3.3],[42,63,1.9,3],[63,84,1.7,2.7]];
   for(const [z0,z1,w,d] of st){const gl=1+.5*sm(60,0,z0);fbox(p,...u(U-w,U+w),-d,d,z0,z1,mul(red,gl),30,red,30,z0);for(const v of [-d-.12,d+.12])for(const o of [-.55,.55])fbox(p,...u(U+o*w-.22,U+o*w+.22),min(v,v*.98),max(v,v*.98),z0+.6,z1-1.2,mul(lit,.55+.3*gl),30);fbox(p,...u(U-w-.3,U+w+.3),-d-.3,d+.3,z1-.9,z1,lit,30)}
   dot(p(e*U,0,87.5),[1,.13,.07],3.4,e>0?.4:.6);glow(s,p(e*U,-3.9,3.2),[1,.6,.3],1.6,26);glow(s,p(e*U,-4.2,24),[1,.55,.28],3,60);fbox(p,...u(U-.8,U+.8),-.9,.9,84,86.6,red,30);
   for(const v of [-4.4,4.4])dot(p(e*(U-2.3),v,10),[1,.7,.42],2)}
  for(const [z,h] of [[18,4.4],[40,3.8],[61,3.4],[80,4]]){fbox(p,-U+1.7,U-1.7,-2,2,z,z+h,mul(red,1.15),30,red,30,z);for(const o of [.4,h-.6])fbox(p,-U+1.7,U-1.7,-2.2,2.2,z+o,z+o+.22,lit,30);for(let i=-3;i<4;i++)fbox(p,i*2.5-.16,i*2.5+.16,-2.14,2.14,z+.6,z+h-.6,mul(lit,.7),30)}
  fbox(p,-U,U,-2.4,2.4,-6.6,-1,red,30);dot(p(0,-2.6,21),[1,.75,.5],2.2)
 }
 // anchorages at both shores
 {const H=height(M.deck)+.3;const p=K.on(M.deck-8,0);fbox(p,-13,13,-9,8,-H,-1.6,[.36,.35,.34],16);for(const e of [-1,1])fbox(p,e*U-1.7,e*U+1.7,-6,8.5,-1.6,3.2,[.42,.41,.39],16)}
 {const p=K.on(M.land+6,0);fbox(p,-13,13,-7,10,-44,-1.2,[.36,.35,.34],16);for(const e of [-1,1])fbox(p,e*U-1.7,e*U+1.7,-7,7,-1.6,3.2,[.42,.41,.39],16)}
 // boats riding below, a buoy, fog sheets on the bay
 for(const [x,y,h] of [[-620,560,.4],[-980,1010,2],[-760,1180,1.2]]){const p=K.frame([x,y,seaZ],h);q(p(-4,-16,0),p(4,-16,0),p(3.4,-17,3),p(-3.4,-17,3),[.12,.13,.16],13);for(const e of [-1,1]){q(p(4*e,-16,0),p(4*e,10,0),p(4.6*e,11,3.2),p(3.6*e,-17,3),[.11,.12,.15],13);q(p(4*e,10,0),p(0,22,0),p(0,24,4),p(4.6*e,11,3.2),[.1,.11,.14],13)}fbox(p,-2.6,2.6,-10,-1,3,8,[.4,.4,.4],13);dot(p(0,-6,12),[1,.95,.8],1.6);dot(p(-4,8,4),[1,.1,.05],1.1);dot(p(4,8,4),[.1,1,.4],1.1);dot(p(0,-9,6),[1,.7,.35],1.4)}
 const sheet=(x0,y0,x1,y1,z,k)=>{const n=6;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const X=t=>mix(x0,x1,t/n),Y=t=>mix(y0,y1,t/n);banks.push([[[X(i),Y(j),z],[X(i+1),Y(j),z],[X(i+1),Y(j+1),z],[X(i),Y(j+1),z]],[[0,0],[0,0],[0,0],[0,0]],k,0])}};
 sheet(-1600,-900,-250,2900,4,.8);sheet(-1600,-900,-320,2900,11,.6);sheet(-1600,-700,-380,2700,19,.45);
}
// ---------- toll plaza on the headland ----------
function toll(K){
 const {q,post,fbox,board,glow,dot}=K,p=K.on(M.toll,0),c=[.55,.55,.53];
 fbox(p,-14,14,-5,5,6.1,7.1,c,16,[.3,.3,.3],16);fbox(p,-14.2,14.2,-5.2,5.2,6.9,7.2,[.7,.35,.12],8);
 for(const v of [-3,0,3])for(const u of [-9,-4.5,0,4.5,9])fbox(p,u-1.1,u+1.1,v-.14,v+.14,6,6.08,[.95,1.05,1],7);
 for(const u of [-6,0,6])glow(M.toll,p(u,0,5.7),[.82,.98,.92],2.4,40);
 for(const e of [-1,1]){for(const v of [-3.8,3.8])fbox(p,e*9.3-.3,e*9.3+.3,v-.3,v+.3,-.4,6.1,[.5,.5,.48],16);
  // booths
  const b=K.on(M.toll,e*10.5);fbox(b,-1.1,1.1,-1.7,1.7,-.3,1.1,[.3,.34,.36],8);fbox(b,-1.12,1.12,-1.72,1.72,2.3,2.7,[.6,.6,.58],8);for(const u of [-1.05,1.05])for(const v of [-1.65,1.65])post(b(u,v,1.1),b(u,v,2.3),.05,DARK,4);fbox(b,-.95,.95,-1.5,1.5,1.12,1.16,[.5,.45,.36],5);fbox(b,-.9,.9,-1.2,1.2,2.2,2.28,[1,.9,.66],7);glow(M.toll,b(-e*.6,0,1.9),[1,.86,.6],1.4,11);
  board(p,e*3.8,-5.25,6.5,.8,.8,'arrow',9,[1.4,1.4,1.4]);fbox(K.on(M.toll-14,e*8.9),-.5,.5,-2,2,-.3,1,[.6,.45,.08],16)}
 board(p,0,-5.3,7.75,11,1.1,'toll',9,[1.2,1.2,1.2]);board(K.on(2300,7.6),0,0,2.6,5,1.22,'g-pass');for(const u of [-1.9,1.9])post(K.on(2300,7.6)(u,.08,-.5),K.on(2300,7.6)(u,.08,3.2),.06,STEELC,5);
 const h=K.on(2262,20);const g=ground(...h(0,0).slice(0,2));const o=K.frame([...h(0,0).slice(0,2),g],heading(2262));fbox(o,-5,7,-7,7,-1,3.6,[.44,.42,.38],16,[.2,.2,.21],5);for(const v of [-4,0,4])fbox(o,-5.06,-5,v-1,v+1,1,2.5,v?[.04,.05,.07]:[1,.75,.4],v?5:7);glow(2262,o(-5.6,0,2.4),WARM,1.6,18)
}
// ---------- tunnels ----------
function boreRing(K,s){
 const {q,post,glow,fbox}=K,b=s+2,Z=1.82,rx=5.95,rz=5.38;
 const A=(d,n,e)=>at(d,rx*e*cos(n*PI/18),Z+rz*sin(n*PI/18));
 for(const e of [-1,1]){
  q(at(s,e*rx,Z),at(b,e*rx,Z),at(b,e*rx),at(s,e*rx),[1,1,1],23,[s,Z,b,0]);
  for(let i=0;i<9;i++)q(A(s,i+1,e),A(b,i+1,e),A(b,i,e),A(s,i,e),[1,1,1],23,[s,Z+(i+1)*.96,b,Z+i*.96]);
  // raised maintenance walk and handrail
  q(at(s,e*5.4,.32),at(b,e*5.4,.32),at(b,e*rx,.32),at(s,e*rx,.32),[.3,.28,.25],5);q(at(s,e*5.4),at(b,e*5.4),at(b,e*5.4,.32),at(s,e*5.4,.32),[.3,.27,.22],5);
  if(s%12===0){for(let i=0;i<9;i++)post(A(s,i,e),A(s,i+1,e),.15,[.17,.14,.11],4);const p=A(s+6,3.2,e);post(A(s+5.1,3.2,e),A(s+6.9,3.2,e),.13,[1.15,.78,.36],5,.13,7);glow(s+6,p,[1,.58,.2],1.7)}
  if(s%72===24){const p=K.on(s,e*5.86);fbox(p,-.12,.12,-.6,.6,.9,2.1,[.6,.09,.05],8);K.board(K.frame(at(s-.7,e*5.6),heading(s)),0,0,2.75,.5,.5,'sos',9,[1.3,1.3,1.3]);glow(s,at(s,e*5.4,2.7),[.2,1,.55],.6)}
 }
 // jet fans hung from the crown in pairs
 if(s%96===44)for(const x of [-1.15,1.15]){post(at(s-1.6,x,6.2),at(s+1.6,x,6.2),.52,[.3,.31,.32],12);post(at(s-1.62,x,6.2),at(s-1.5,x,6.2),.4,[.03,.03,.03],12,.1);for(const d of [-1,1])post(at(s+d,x,6.7),at(s+d,x,7.2),.04,DARK,4)}
 if(s%2===0)post(at(s,-3.1,6.35),at(b,-3.1,6.35),.08,[.2,.18,.16],5)
}
function portal(K,s,dir){
 const {q,post,glow}=K;
 for(const e of [-1,1]){
  const pos=(x,z,d=0)=>at(s+d*dir,x*e,z),P=(j,r,d)=>pos((5.95+r)*cos(PI*j/36),1.82+(5.38+r)*sin(PI*j/36),d);
  const conc=[.4,.38,.36],pale=[.52,.49,.45],glowc=[.8,.5,.26],kk=16,W=8.7,Z=10.3,hood=2.4,ring=1.05,T=j=>{let a=PI*j/36,t=tan(a);return a<atan2(Z-1.82,W)?pos(W,1.82+W*t):pos((Z-1.82)/t,Z)};
  for(let j=0;j<18;j++){q(P(j,0,0),P(j+1,0,0),P(j+1,0,hood),P(j,0,hood),glowc,kk);q(P(j,0,hood),P(j+1,0,hood),P(j+1,ring,hood),P(j,ring,hood),mul(pale,.9+.1*cos(j*17)),27,[j*.7,0,j*.7+.7,1]);q(P(j,ring,hood),P(j+1,ring,hood),P(j+1,ring,0),P(j,ring,0),mul(conc,.8),kk);if(j%3===0)post(P(j,.03,hood+.01),P(j,ring-.03,hood+.01),.028,DARK,4);
   q(P(j,ring,0),P(j+1,ring,0),T(j+1),T(j),conc,kk);if(PI*j/36<atan2(Z-1.82,W)&&PI*(j+1)/36>=atan2(Z-1.82,W))q(T(j),pos(W,Z),T(j+1),T(j+1),conc,kk)}
  q(pos(5.95,-.1),pos(5.95,-.1,hood),pos(5.95,1.82,hood),pos(5.95,1.82),glowc,kk);q(pos(5.95,-.1,hood),pos(7,-.1,hood),pos(7,1.82,hood),pos(5.95,1.82,hood),pale,kk);q(pos(7,-.1,hood),pos(7,-.1),pos(7,1.82),pos(7,1.82,hood),conc,kk);q(pos(7,-.1),pos(W,-.1),pos(W,1.82),pos(7,1.82),conc,kk);
  const slab=(x0,x1,z0,z1,d0,d1,c)=>{q(pos(x0,z0,d1),pos(x1,z0,d1),pos(x1,z1,d1),pos(x0,z1,d1),c,kk);q(pos(x0,z1,d0),pos(x1,z1,d0),pos(x1,z1,d1),pos(x0,z1,d1),c,kk);q(pos(x0,z0,d0),pos(x1,z0,d0),pos(x1,z0,d1),pos(x0,z0,d1),c,kk);for(const x of [x0,x1])q(pos(x,z0,d0),pos(x,z0,d1),pos(x,z1,d1),pos(x,z1,d0),c,kk)};
  slab(0,W+.9,Z,Z+.55,-.4,.6,pale);slab(W,W+.9,-.4,Z,-.2,.5,pale);post(pos(0,Z+1.55,.15),pos(W+.9,Z+1.55,.15),.05,DARK,5);for(let x=.8;x<W+.9;x+=1.6)post(pos(x,Z+.5,.15),pos(x,Z+1.55,.15),.035,DARK,4);
  for(let i=0;i<5;i++){const f=i/5,g=(i+1)/5,xa=mix(W+.9,16.5,f),xb=mix(W+.9,16.5,g),da=mix(.2,15,f),db=mix(.2,15,g),zt=Z-.4-i*1.72;q(pos(xa,-.6,da),pos(xb,-.6,db),pos(xb,zt,db),pos(xa,zt,da),conc,kk);q(pos(xa,zt,da),pos(xb,zt,db),pos(xb+.5,zt,db-.3),pos(xa+.5,zt,da-.3),pale,kk)}
  post(pos(4.5,9.15,.1),pos(4.5,9.15,.95),.05,DARK,4);post(pos(4.5,8.86,.95),pos(4.5,9.12,.95),.3,[1.1,.8,.42],8,.15,7);glow(s+dir,pos(4.5,8.8,1.2),SODIUM,2.5,46);
  if(dir<0){K.sign(...[[2.2,7.6],[2.95,7.6],[2.95,6.85],[2.2,6.85]].map(([x,z])=>pos(x,z,hood+.08)),'arrow',9,[1.5,1.5,1.5]);glow(s+dir*2.5,pos(2.6,7.2,hood+.2),[.2,1,.52],.62)}
  if(e===1&&dir<0)K.sign(pos(-3.4,10,.1),pos(3.4,10,.1),pos(3.4,8.56,.1),pos(-3.4,8.56,.1),'plaque',6)
 }
}
// ---------- mountain, banks and forest ----------
const openTo=(s,e)=>e>0&&(s>3655&&s<4112||s>4805&&s<5030)||s>2175&&s<2330&&e<0;
// Views kept open: from these places no tree may stand higher than the sight line to the city and the bridge, or to the Academy from its drive.
let views=null;
function openViews(){
 if(!views){views=[];for(const [a,b,st] of [[3670,4080,30],[4820,5020,30]])for(let s=a;s<=b;s+=st){const p=at(s,0,2.4);views.push([p,atan2(-900-p[0],600-p[1]),atan2(340-p[0],1150-p[1])-.03,.075,3000])}
  for(let s=5486;s<5790;s+=24){const p=at(s,0,2.2),a=at(5950,-14),b=at(5880,-14),u=atan2(a[0]-p[0],a[1]-p[1]),v=atan2(b[0]-p[0],b[1]-p[1]);views.push([p,max(u,v)+.04,min(u,v)-.04,0,hypot(a[0]-p[0],a[1]-p[1])])}}
 return views}
function hides(x,y,top,s,e,r){
 for(const [p,hi,lo,sl,D] of openViews()){if(sl&&e<0&&r<60)continue;const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d>D||top<p[2]-sl*d)continue;const a=atan2(dx,dy);if(a>lo-3/d&&a<hi+3/d)return true}
 return false}
function mountain(K){
 const {q,put}=K,C=[.95,.97,1];
 // verges that follow the road exactly
 const D=[0,.8,2.2,4.2,7.5,12,17.5];
 const ring=(s,e)=>D.map((d,i)=>{const p=at(s,e*(roadWide(s)-.12+d));if(i)p[2]=i<2?p[2]-.12:max(ground(p[0],p[1]),i>4?-99:p[2]-7);else p[2]-=.03;return p});
 for(let s0=M.land+4;s0<trackEnd-4;s0+=120){for(const e of [-1,1]){let A=null;for(let s=s0;s<=min(s0+120,trackEnd-4);s+=4){const skip=s>M.tun1[0]+2&&s<M.tun1[1]-2||s>M.tun2[0]+2&&s<M.tun2[1]-2||s>5836&&s<M.arch+90;
   const B=skip?null:ring(s,e);if(A&&B)for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],s>5486?[.62,.95,.6]:C,14);A=B}}put(700)}
 // the ridge over the tunnels, finer than the rest
 {const X=[-112,-96,-82,-66,-54,-45,-38,-32,-27,-23,-19.5,-16.5,-14,-12,-10,-8,0,8,10,12,14,16.5,19.5,23,27,32,38,45,54,66,82,96,112],S=[];
  const step=[-64,-54,-44,-36,-28,-22,-16,-11,-7,-3,0,2,4,7,10,14,19,25,32,41,52,65,80,96,115];for(const d of step)S.push(M.tun1[0]+d);for(let s=M.tun1[0]+140;s<M.tun1[1]-40;s+=22)S.push(s);for(const d of [34,24,16,10,5,2,0,-4,-9,-16,-25,-36,-45])S.push(M.tun1[1]-d);for(const d of [-36,-25,-16,-9,-4,0,2,5,10,16,24,34])S.push(M.tun2[0]+d);for(let s=M.tun2[0]+54;s<M.tun2[1]-60;s+=20)S.push(s);for(const d of step.slice(0,-2).reverse())S.push(M.tun2[1]-d);
  const bore=s=>s>=M.tun1[0]&&s<=M.tun1[1]||s>=M.tun2[0]&&s<=M.tun2[1];
  const V=S.map((s,i)=>X.map((x,j)=>{const p=at(s,x),hole=abs(x)<=8&&!(bore(s)&&S.slice(max(0,i-1),i+2).every(bore));p[2]=ground(p[0],p[1]);const r=ridge(s,x);if(abs(x)<=8)p[2]=height(s)+max(r,11);return p}));
  for(let i=0;i<S.length-1;i++)for(let j=0;j<X.length-1;j++){if(X[j]>=-8&&X[j+1]<=8&&!(bore(S[i])&&bore(S[i+1])))continue;q(V[i][j],V[i][j+1],V[i+1][j+1],V[i+1][j],mul(C,.85+.3*hsh(i*3+1,j*5)),14)}
  put(1800)}
 // the rest of the mountain, a ten metre grid in tiles
 const x0=-2760,y0=420,nx=200,ny=215,g=10,Z=new Float32Array((nx+1)*(ny+1)),N=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i*g,y=y0+j*g,[d,s,e]=nearRoad(x,y),I=j*(nx+1)+i;N[I]=[d,s,e];let z=ground(x,y);if(d<roadWide(s)+10)z=min(z,height(s))-3.4;Z[I]=z}
 for(let J=0;J<ny;J+=20)for(let I=0;I<nx;I+=20){
  for(let j=J;j<min(J+20,ny);j++)for(let i=I;i<min(I+20,nx);i++){const k=j*(nx+1)+i,ks=[k,k+1,k+nx+2,k+nx+1],z=ks.map(k=>Z[k]);if(max(...z)<seaZ-1)continue;const [d,s]=N[k];
   if(s>M.tun1[0]-46&&s<M.tun2[1]+46&&ks.every(k=>N[k][0]<100))continue;if(ks.some(k=>N[k][1]>5810&&N[k][0]<9))continue;
   const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([i,j],n)=>[x0+i*g,y0+j*g,z[n]]);q(...P,hypot(x0+i*g-campus[0],y0+j*g-campus[1])<120?[.6,.92,.58]:mul(C,.85+.3*hsh(i,j)),14)}
  put(2200)}
 // forest
 const tree=(p,h,tall,k,sh,two=1)=>{const w=h*(tall?.33:.41),a=hsh(p[0],p[1])*3,c=mul(tall?[.5,.62,.62]:[.5,.66,.62],sh),t=tall?[.01,0,.46,1]:[.57,0,.92,.609],v=[0,0,h];for(let i=0;i<=two;i++){const u=[cos(a+i*1.57)*w,sin(a+i*1.57)*w,0];q(add(sub(p,u),v),add(add(p,u),v),add(p,u),sub(p,u),c,k,t)}};
 K.tree=tree;
 for(let J=0;J<ny*g;J+=200)for(let I=0;I<nx*g;I+=200){
  for(let y=J;y<J+200;y+=12.5)for(let x=I;x<I+200;x+=12.5){const X=x0+x+hsh(x,y)*11,Y=y0+y+hsh(y,x+7)*11,[d,s,e]=nearRoad(X,Y),W=roadWide(s);
   if(d<W+(inTunnel(s)?2:14)&&!(inTunnel(s)&&d>4))continue;const c=hypot(X-campus[0],Y-campus[1]);if(c<105)continue;if(openTo(s,e)&&d<170)continue;if(s>5484&&s<5830&&d<32)continue;
   if(vn(X*.013,Y*.013)<.27||hsh(X,Y)<.12)continue;const z=ground(X,Y);if(z<seaZ+4)continue;if(s<3110&&s>2400&&d<40&&z-height(s)<15)continue;
   const tall=hsh(X+1,Y)<.62,h=(tall?25:13)+hsh(X,Y+2)*(tall?20:9);if(hides(X,Y,z+h,s,e,d))continue;tree([X,Y,z-1.4],h,tall,15,.62+.5*hsh(X,Y+5),d<60?1:d<300?1:0)}
  put(1700)}
 // one tapering skin from below the ground to the crown, flared and lobed at the root
 const trunk=(p,r,H,c)=>{const n=12,k=r>.95?2:1,lx=rnd()-.5,ly=rnd()-.5,ph=rnd()*6,R=[[-4,1.95],[.2,1.6],[1.8,1.28],[4.6,1.08],[12,.93],[H,.55]].map(([z,f])=>[...Array(n+1)].map((_,i)=>{const a=TAU*i/n,g=r*f*(1+.13*sin(a*(r>.95?5:3)+ph)*sm(4,0,z));return [p[0]+cos(a)*g+lx*z/H,p[1]+sin(a)*g+ly*z/H,p[2]+z]})),Z=[-4,.2,1.8,4.6,12,H];
  for(let j=0;j<5;j++)for(let i=0;i<n;i++)q(R[j][i],R[j][i+1],R[j+1][i+1],R[j+1][i],c,3,[k*i/n,-Z[j]/14,k*(i+1)/n,-Z[j+1]/14])};
 // the trees that line the road: solid trunks, boughs overhead, ferns at the verge
 for(let s0=2340;s0<5484;s0+=96){for(let s=s0;s<min(s0+96,5484);s+=2){if(s>2392&&s<3074)continue;for(const e of [-1,1]){
   const j=s+rnd()*2,open=openTo(s,e),W=roadWide(s),dense=s>3060?1:.55,put1=(x)=>{const p=at(j,e*x);p[2]=ground(p[0],p[1]);return p};
   const hp=hairpins.some(([a,b,t])=>s>a-14&&s<b+14&&e===t);
   if(rnd()<.2*dense&&!open){const big=rnd()<.3,x=W+(big?5.6:3.6)+rnd()*(hp?3:10),p=put1(x),r=big?1.1+rnd()*1.1:.36+rnd()*.5,H=26+rnd()*8,bc=mul([.5,.35,.31],.8+.4*rnd());if(nearRoad(p[0],p[1])[0]>W+3&&!hides(p[0],p[1],p[2]+30,s,e,x)){
     trunk(p,r,H,bc);
     for(let i=0;i<3;i++){const h=13+rnd()*8,a=rnd()*3,w=h*.5,u=[cos(a)*w,sin(a)*w,0],o=add(p,[0,0,9+i*7]);q(add(sub(o,u),[0,0,h]),add(add(o,u),[0,0,h]),add(o,u),sub(o,u),[.46,.58,.6],2,[.57,0,.92,.609])}}}
   if(rnd()<.62*dense&&!open){const x=W+7.5+rnd()*15,p=put1(x);if(nearRoad(p[0],p[1])[0]>W+6.5){const t=rnd()<.45,h=t?22+rnd()*18:8+rnd()*11;if(hides(p[0],p[1],p[2]+h,s,e,x))continue;tree(add(p,[0,0,-.8]),h,t,2,.75+.45*rnd())}}
   for(let i=0;i<2;i++)if(rnd()<.6){const x=W+.95+rnd()**1.6*6,p=put1(x);if(nearRoad(p[0],p[1])[0]<W+.6)continue;const h=(.5+rnd()*1.25)*(open?.45:1),w=h*1.05,a=rnd()*3,c=mul([.6,.74,.68],.65+.5*rnd());for(const b of [0,1.6]){const u=[cos(a+b)*w,sin(a+b)*w,0];q(add(sub(p,u),[0,0,h-.15]),add(add(p,u),[0,0,h-.15]),add(p,add(u,[0,0,-.15])),add(sub(p,u),[0,0,-.15]),c,2,[.48,.61,.99,1])}}
  }}put(430)}
}
// ---------- things met along the pass ----------
function stoneWall(K,s0,s1,e,o=.1,h=.95){const {q}=K;for(let s=s0;s<s1;s+=2){const b=min(s1,s+2),c=[.4,.37,.33],X=(s,d)=>e*(roadWide(s)+o+d),cr=(s%8<4)?h:h+.14;q(at(s,X(s,0),cr),at(b,X(b,0),cr),at(b,X(b,0),-.6),at(s,X(s,0),-.6),c,27,[s,cr,b,-.6]);q(at(s,X(s,.5),cr),at(b,X(b,.5),cr),at(b,X(b,.5),-3),at(s,X(s,.5),-3),c,27,[s,cr,b,-3]);q(at(s,X(s,-.05),cr),at(b,X(b,-.05),cr),at(b,X(b,.55),cr),at(s,X(s,.55),cr),mul(c,1.2),16);if(s%8===0||s%8===4)for(const t of [s])q(at(t,X(t,0),h+.14),at(t,X(t,.5),h+.14),at(t,X(t,.5),0),at(t,X(t,0),0),c,27)}}
function diamondSign(K,s,e,n,sub){const {post,q}=K,p=K.on(s,e*(roadWide(s)+.75)),z=2.5,r=.62;post(p(0,.04,-.8),p(0,.04,z+r*.4),.045,STEELC,5);q(p(0,0,z+r),p(r,0,z),p(0,0,z-r),p(-r,0,z),[1,1,1],6,SG(n));if(sub)K.board(p,0,-.01,z-r-.24,.62,.4,sub)}
function hairpin(K,[a,b,t]){
 const e=-t,n=SG('chev');stoneWall(K,a-26,b+26,e,-.35,a>4000&&a<4100?.52:.8);
 for(let s=a-4;s<b+6;s+=10){const p=K.on(s,e*(roadWide(s)+.45)),h=heading(s),f=K.frame(p(0,0),h-t*.35);K.post(f(0,.04,-.6),f(0,.04,1.9),.04,STEELC,4);const w=.42;K.q(f(-w,0,2.3),f(w,0,2.3),f(w,0,1.15),f(-w,0,1.15),[1,1,1],6,t>0?n:[n[2],n[1],n[0],n[3]])}
 diamondSign(K,a-74,1,t>0?'pinR':'pinL','mph');
 const m=(a+b)/2;K.lamp(round(m),e*(roadWide(m)+.9),7.2,-1.8*e,SODIUM,44)
}
function veil(s,x,w,h,k){const p=at(s,x),a=heading(s),f=(u,z)=>[p[0]+u*cos(a),p[1]-u*sin(a),p[2]+z];banks.push([[f(-w,-.4),f(w,-.4),f(w,h),f(-w,h)],[[0,0],[1,0],[1,1],[0,1]],k,1])}
function pass(K){
 const {q,post,fbox,glow,board,dot}=K,on=K.on;
 for(const h of hairpins)hairpin(K,h);
 // up out of the tunnels
 {const p=on(3104,7.4);for(const u of [-.9,.9])post(p(u,.06,-.8),p(u,.06,2.7),.07,[.3,.2,.12],5);board(p,0,0,2.1,2.5,1,'elev')}
 diamondSign(K,3168,1,'fog');diamondSign(K,3290,1,'deer');diamondSign(K,4330,1,'deer');
 // two deer at the edge of the lamps, heads up
 for(const [s,x,h] of [[3322,9.2,1.2],[3327,10.8,.7]]){const o=at(s,x);o[2]=ground(o[0],o[1]);const p=K.frame(o,h),c=[.4,.28,.18];post(p(0,-.5,1),p(0,.5,1.06),.23,c,8,.25);post(p(0,.45,1.12),p(0,.82,1.62),.14,c,7,.085);post(p(0,.78,1.64),p(0,1.1,1.56),.1,c,7,.05);for(const u of [-.12,.12]){post(p(u,-.45,.95),p(u,-.5,0),.07,c,5,.03);post(p(u,.45,.95),p(u,.45,0),.06,c,5,.03);post(p(u*.6,.78,1.7),p(u*1.5,.72,1.9),.05,c,4,.01);const e=p(u*.7,.95,1.68);q(add(e,[-.03,0,.03]),add(e,[.03,0,.03]),add(e,[.03,0,-.03]),add(e,[-.03,0,-.03]),[.9,1,.6],7)}post(p(0,-.52,1.08),p(0,-.62,.9),.06,[.7,.65,.6],5)}
 // stone culvert and creek
 stoneWall(K,3424,3452,-1,-.35,.9);stoneWall(K,3424,3452,1,-.35,.9);
 // vista point: gravel bay, rail, coin telescope, somebody's car asleep in it
 {const s0=3690,s1=3752;for(let s=s0;s<s1;s+=4){const w=t=>7.5*sm(s0,s0+14,t)*sm(s1,s1-14,t),o=6.1;q(at(s,o,-.02),at(s+4,o,-.02),at(s+4,o+w(s+4),-.04),at(s,o+w(s),-.04),[.22,.2,.17],28);q(at(s,o+w(s),-.04),at(s+4,o+w(s+4),-.04),at(s+4,o+w(s+4)+1.5,-5),at(s,o+w(s)+1.5,-5),[.9,.9,.9],14)}
  for(let s=s0+10;s<s1-8;s+=2.5){const x=s=>6.1+7.5*sm(s0,s0+14,s)*sm(s1,s1-14,s)-.4;post(at(s,x(s),-.3),at(s,x(s),.95),.09,[.3,.2,.13],5);for(const z of [.45,.85])post(at(s,x(s),z),at(s+2.5,x(s+2.5),z),.07,[.33,.22,.14],5)}
  park('offroad',3726,10.6,.04,[.1,.12,.13]);const p=on(3738,11.6);post(p(0,0),p(0,0,1.25),.07,STEELC,7);post(p(-.12,-.1,1.4),p(.5,.1,1.46),.14,STEELC,8,.17);const g=on(3664,7.2);post(g(0,.05,-.6),g(0,.05,2.3),.05,STEELC,5);board(g,0,0,2.1,1.3,.58,'vista');fbox(on(3714,12),-.35,.35,-.8,.8,.0,.45,[.35,.24,.15],5)}
 // the warden's hut, porch light on
 {const s=4262,g0=at(s,15);g0[2]=height(s)+.1;const p=K.frame(g0,heading(s)),log=[.26,.17,.11];q(p(-8.2,-9,-.1),p(6,-9,-.1),p(6,9,-.1),p(-8.2,9,-.1),[.2,.17,.13],28);fbox(p,-6,6,-9,9,-6,-.12,[.3,.28,.25],27);
  for(let i=0;i<9;i++)fbox(p,-2.6,3,-3.4,3.4,i*.3,i*.3+.27,mul(log,.85+.3*hsh(i,4)),5);for(const v of [-1.9,1.9]){fbox(p,-2.66,-2.6,v-.55,v+.55,1,2,v<0?[1,.68,.32]:[.05,.06,.08],v<0?7:5);fbox(p,-2.7,-2.66,v-.03,v+.03,1,2,log,5)}fbox(p,-2.68,-2.6,-.5,.5,0,2.1,[.13,.2,.16],5);
  for(const u of [-1,1])q(p(.2+u*4,-4.2,2.4),p(.2+u*4,4.2,2.4),p(.2,4.2,4.5),p(.2,-4.2,4.5),[.15,.13,.12],21,[0,0,8.4,4]);for(const v of [-3.4,3.4])q(p(-2.6,v,2.6),p(3,v,2.6),p(.2,v,4.4),p(.2,v,4.4),log,5);for(const v of [-3.8,0,3.8])post(p(-3.6,v,0),p(-3.6,v,2.5),.08,log,5);
  fbox(p,1.6,2.4,1.6,2.4,3,5.4,[.33,.3,.27],27);glow(s,p(-3.2,0,2.3),WARM,2.1,30);post(p(-3.2,0,2.35),p(-3.2,0,2.55),.12,[1.2,.9,.5],6,.06,7);dot(p(-3.2,0,2.3),WARM,1);for(let i=0;i<5;i++)for(let j=0;j<5-i;j++)post(p(-2.4+0,4.3+j*.32+i*.16,.16+i*.28),p(-1.2,4.3+j*.32+i*.16,.16+i*.28),.15,[.35,.25,.17],6);park('offroad',4275,11.2,.1,[.12,.2,.14])}
 // the Wardens: two trees older than the road, with the road squeezed between them
 for(const e of [-1,1]){const p=at(4566,e*10.6);p[2]=ground(p[0],p[1]);const c=[.56,.39,.34];for(let i=0;i<9;i++){const a=i*TAU/9;post(add(p,[cos(a)*3.9,sin(a)*3.9,-1.5]),add(p,[cos(a)*2.2,sin(a)*2.2,5.5]),1.5,c,8,.9,3)}post(add(p,[0,0,-1]),add(p,[0,0,9]),3.5,c,16,2.8,3);post(add(p,[0,0,9]),add(p,[0,0,52]),2.8,c,16,1.5,3);for(let i=0;i<7;i++){const a=hsh(i,e)*6,h=15+hsh(i,3)*8,w=h*.55,u=[cos(a)*w,sin(a)*w,0],o=add(p,[cos(a)*3,sin(a)*3,17+i*4]);q(add(sub(o,u),[0,0,h]),add(add(o,u),[0,0,h]),add(o,u),sub(o,u),[.46,.58,.6],2,[.57,0,.92,.609])}}
 {const p=on(4540,7.3);for(const u of [-.9,.9])post(p(u,.06,-.8),p(u,.06,2),.07,[.3,.2,.12],5);board(p,0,0,1.6,2.3,.93,'grove')}
 // a slide cleared to one side: netting on the cut, barrels, a flasher
 {for(let i=0;i<26;i++){const o=at(5086+hsh(i,1)*30,-(7.4+hsh(i,2)*4));o[2]=ground(o[0],o[1]);const p=K.frame(o,hsh(i,3)*6),r=.3+hsh(i,4)**2*1.3;q(p(-r,-r*.8,0),p(r,-r,0),p(r*.6,-r*.4,r*1.2),p(-r*.5,-r*.5,r),[.8,.8,.85],14);q(p(r,-r,0),p(r*.9,r,0),p(r*.4,r*.5,r*1.1),p(r*.6,-r*.4,r*1.2),[.8,.8,.85],14);q(p(r*.9,r,0),p(-r,r*.9,0),p(-r*.6,r*.5,r*.9),p(r*.4,r*.5,r*1.1),[.8,.8,.85],14);q(p(-r,r*.9,0),p(-r,-r*.8,0),p(-r*.5,-r*.5,r),p(-r*.6,r*.5,r*.9),[.8,.8,.85],14);q(p(r*.6,-r*.4,r*1.2),p(r*.4,r*.5,r*1.1),p(-r*.6,r*.5,r*.9),p(-r*.5,-r*.5,r),[.8,.8,.85],14)}
  for(const s of [5084,5096,5108,5120]){const p=on(s,-5.72);post(p(0,0),p(0,0,1.05),.25,[.8,.3,.05],10,.23);for(const z of [.35,.7])post(p(0,0,z),p(0,0,z+.14),.262,[.75,.75,.72],10,.255);post(p(0,0,1.1),p(0,0,1.28),.09,[1.3,.65,.1],8,.09,7);glow(s,p(0,0,1.2),[1,.58,.12],.8,5)}}
 {const p=on(5246,7.5);for(const u of [-1.6,1.6])post(p(u,.06,-.8),p(u,.06,3.2),.06,STEELC,5);board(p,0,0,2.6,4.4,1.08,'g-acad')}
 // mist lying in the bends
 for(const [s,x,w,h,k] of [[3090,0,30,11,.5],[3200,6,34,12,.6],[3360,-8,36,13,.62],[3462,0,34,12,.66],[3560,4,36,14,.6],[3650,-10,34,13,.45],[3990,0,34,13,.55],[4090,4,38,14,.66],[4210,0,34,12,.55],[4350,8,36,13,.62],[4480,-6,34,12,.55],[4620,0,38,14,.62],[4700,0,36,13,.6],[4830,-12,30,12,.4],[5050,-6,34,13,.55],[5180,0,36,13,.6],[5330,4,36,12,.5],[2350,0,40,12,.45],[2430,0,40,12,.5],[2806,0,28,10,.5]])veil(s,x,w,h,k);
}
// ---------- Redwood Academy ----------
function academy(K){
 const {q,post,fbox,glow,board,sign,dot}=K,on=K.on,L=M.gate;
 // estate wall, gate piers, the gates standing open
 for(const e of [-1,1]){stoneWall(K,5400,L-3,e,.75,1.5);
  const p=on(L,e*6.3);fbox(p,-.75,.75,-.75,.75,-.4,3.5,[.5,.46,.4],27);fbox(p,-.95,.95,-.95,.95,3.5,3.75,[.56,.52,.46],16);fbox(p,-.9,.9,-.9,.9,-.3,.45,[.46,.42,.37],16);K.lantern(p(0,0,3.75),L,1.35,26);
  const g=on(L+3,e*5.35);for(let i=0;i<14;i++){const v=i*.19,h=1.9+.55*sin(i/13*PI/2);post(g(e*.05,v,.12),g(e*.05,v,h),.017,[.05,.055,.06],4);post(g(e*.05,v,h),g(e*.05,v,h+.13),.034,[.4,.3,.12],4,.004)}for(const z of [.25,1.2,1.75])post(g(e*.05,0,z),g(e*.05,2.5,z),.028,[.05,.055,.06],4);
  for(let i=0;i<5;i++){const a=on(L,e*(7.1+i*4.2)),z=2.1-i*.12;fbox(a,e>0?0:-4.2,e>0?4.2:0,-.3,.3,-2.5,z,[.46,.42,.37],27);fbox(a,e>0?0:-4.2,e>0?4.2:0,-.4,.4,z,z+.16,[.54,.5,.44],16)}}
 {const p=on(L-.8,6.3);board(p,0,-.0,2.1,1.2,.72,'gate')}
 // the drive: stone kerb, clipped hedge, an avenue of cypress, lanterns (placed with the road)
 for(let s=L+6;s<5846;s+=2)for(const e of [-1,1]){const W=roadWide(s),w2=roadWide(s+2);q(at(s,e*W),at(s+2,e*w2),at(s+2,e*w2,.14),at(s,e*W,.14),[.5,.47,.42],16);q(at(s,e*W,.14),at(s+2,e*w2,.14),at(s+2,e*(w2+.28),.14),at(s,e*(W+.28),.14),[.55,.52,.46],16)}
 for(let s=L+30;s<5800;s+=26)for(const e of [-1,1]){const p=at(s,e*13.5);p[2]=ground(p[0],p[1]);if(hides(p[0],p[1],p[2]+12,s,e,14))continue;K.tree(add(p,[0,0,-.4]),11+3*hsh(s,e),0,2,1.05)}
 hall(K);service(K)
}
// The main building. Local frame: u along the front, v out of it toward the drive. Nearly every window is dark.
let torchPath=null;
function hall(K){
 const {q,post,fbox,glow,dot,sign}=K,h=heading(5916),c0=at(5916,-10.6),o=[c0[0],c0[1],260.2],F=K.frame(o,h-PI/2),p=(u,v,z=0)=>F(u,v,z);// v=0 is the back wall, v=11 the front
 const roofc=[.085,.1,.14],st=[.5,.44,.36],wall=(u0,u1,v,z0,z1,lit,id=3)=>q(p(u0,v,z1),p(u1,v,z1),p(u1,v,z0),p(u0,v,z0),[.92,.9,lit?1:.86],18,tile(id));
 const side=(u,v0,v1,z0,z1,n)=>{for(let i=0;i<n;i++)q(p(u,mix(v0,v1,i/n),z1),p(u,mix(v0,v1,(i+1)/n),z1),p(u,mix(v0,v1,(i+1)/n),z0),p(u,mix(v0,v1,i/n),z0),[.92,.9,.86],18,tile(3))};
 const N=9,B=5.4,up2=new Set(['3,1','-7,1','6,0']);
 for(let i=-N;i<=N;i++)for(let j=0;j<3;j++){const u=i*B,z=.5+j*3.9,bay=abs(i)===5||abs(i)===9?1.6:0;if(i)wall(u-B/2,u+B/2,11+bay,z,z+3.9,up2.has(i+','+j));wall(u-B/2,u+B/2,0,z,z+3.9,i===-2&&j===0);if(bay&&!j)for(const e of [-1,1])fbox(p,u+e*B/2-.18,u+e*B/2+.18,10.8,11+bay,0,12.2,[.3,.14,.1],29);
  if(!j){fbox(p,u-B/2,u+B/2,10.9,11.15+bay,-1.5,.5,st,27);for(const [zz,d] of [[4.25,.14],[8.15,.1],[12,.5]])fbox(p,u-B/2,u+B/2,10.9,11+bay+d,zz,zz+.22,st,16);fbox(p,u-B/2,u+B/2,-.4,.05,12,12.25,st,16)}}
 for(const e of [-1,1])side(e*(N+.5)*B,0,11,.5,12.2,2);
 // roofs, dormers, chimneys
 const X=(N+.5)*B;q(p(-X-.4,11.6,12.2),p(X+.4,11.6,12.2),p(X-3,5.5,17.4),p(-X+3,5.5,17.4),roofc,31,[0,0,100,7]);q(p(-X-.4,-.5,12.2),p(X+.4,-.5,12.2),p(X-3,5.5,17.4),p(-X+3,5.5,17.4),roofc,31,[0,0,100,7]);for(const e of [-1,1])q(p(e*(X+.4),-.5,12.2),p(e*(X+.4),11.6,12.2),p(e*(X-3),5.5,17.4),p(e*(X-3),5.5,17.4),roofc,31);
 for(const i of [-5,5,-9,9]){const u=i*B;for(const e of [-1,1])q(p(u+e*2.9,13,12.2),p(u+e*2.9,6,12.2),p(u,6,15.9),p(u,13,15.9),roofc,31);q(p(u-2.7,12.6,12.2),p(u+2.7,12.6,12.2),p(u,12.6,15.6),p(u,12.6,15.6),[.3,.14,.1],29,[0,0,5,3])}
 for(const i of [-7,-3,-2,3,4,7]){const u=i*B;fbox(p,u-.8,u+.8,8.2,10.4,12.6,14.4,[.14,.15,.18],5);q(p(u-.6,10.43,14.2),p(u+.6,10.43,14.2),p(u+.6,10.43,12.9),p(u-.6,10.43,12.9),i===4?[1,.7,.34]:[.05,.06,.09],i===4?7:5);for(const e of [-1,1])q(p(u+e*1,10.7,14.3),p(u+e*1,7.4,14.3),p(u,7.4,15.3),p(u,10.7,15.3),roofc,31)}
 for(const i of [-8,-4,-1.5,1.8,6,8])fbox(p,i*B-.6,i*B+.6,4.6,6.4,15,19.4,[.3,.14,.1],29,[.2,.2,.2],5);
 // the clock tower, over the main door
 const tw=4.3,T0=8.2;fbox(p,-tw,tw,T0-2*tw+3.4,T0+4.6,0,20.5,[.42,.24,.18],29);for(const a of [-1,1])for(const b of [-1,1]){const u=a*tw,v=T0+(b>0?4.6:-5.2);for(let z=0;z<33;z+=1)fbox(p,u-.42-(z%2)*.16,u+.42+(z%2)*.16,v-.42,v+.42,z,z+.97,st,16)}
 q(p(-3.4,T0+4.66,7),p(3.4,T0+4.66,7),p(3.4,T0+4.66,0),p(-3.4,T0+4.66,0),[1,1,1],18,tile(4));for(const z of [7.2,13.4,20.5,32.6])fbox(p,-tw-.5,tw+.5,T0-5.7,T0+5.1,z,z+.45,st,16);
 for(const z of [9,15.3])for(const u of [-1.7,0,1.7]){fbox(p,u-.5,u+.5,T0+4.6,T0+4.72,z,z+3,st,16);fbox(p,u-.36,u+.36,T0+4.7,T0+4.76,z+.15,z+2.8,[.05,.06,.09],5)}
 fbox(p,-tw+.1,tw-.1,T0-5,T0+4.5,20.9,32.6,[.46,.26,.19],29);
 for(const [A,B2] of [[[3.9,T0+4.62],[-3.9,T0+4.62]],[[-tw-.02,T0+3.7],[-tw-.02,T0-4.1]],[[tw+.02,T0-4.1],[tw+.02,T0+3.7]]]){const c=u=>[mix(A[0],B2[0],u),mix(A[1],B2[1],u)],n=SG('clock'),d=26.8;sign(p(...c(0),d+3.9),p(...c(1),d+3.9),p(...c(1),d-3.9),p(...c(0),d-3.9),'clock',9,[1.15,1.1,1])}
 for(const a of [-1,1])for(const b of [-1,1]){const u=a*tw,v=T0+(b>0?4.6:-5.2);post(p(u,v,33),p(u,v,35.2),.5,st,8,.45,16);post(p(u,v,35.2),p(u,v,38),.5,st,8,.03,16)}for(let i=-3;i<=3;i++)for(const v of [T0+4.8,T0-5.4])fbox(p,i*1.15-.33,i*1.15+.33,v-.2,v+.2,33,34.1,st,16);
 post(p(0,T0-.3,33),p(0,T0-.3,42),3.6,roofc,8,.08,5);post(p(0,T0-.3,42),p(0,T0-.3,44.4),.06,[.6,.45,.2],5);
 glow(5700,p(0,T0+6,27),[1,.78,.42],3.6);dot(p(0,T0+5,26.8),[1,.75,.4],4.5);
 // forecourt lamps either side of the door, one on the steps
 for(const u of [-5.6,5.6]){K.lantern(p(u,16.5,0),5790,3.2,20)}for(let i=0;i<4;i++)fbox(p,-4+i*.4,4-i*.4,12.8,15.2-i*.5,-.2,.16+i*.15,st,16);
 for(const u of [-30,-16,16,30])K.lantern(p(u,24,0),5780,3.2,14);
 for(let u=-46;u<47;u+=4)if(abs(u)>8){fbox(p,u-1.9,u+1.9,13.4,14.4,0,1.15,[.1,.17,.09],5)}
 torchPath=[p(-7.5*B,11.3,6.6),p(-2*B,11.3,6.6)];
 q(p(-9,15,.04),p(9,15,.04),p(22,52,.04),p(-22,52,.04),[.24,.22,.19],28)
}
function torch(t){if(!torchPath)return;const f=(t*.021)%1,q=lerp(torchPath[0],torchPath[1],f),on=.65+.35*sin(t*3.1);dots[0]=[...q,.95*on,1*on,.85*on,1.7,0];if(dotVao){gl.bindBuffer(gl.ARRAY_BUFFER,dotVao.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(dots[0]))}}
// ---------- the lane behind the kitchens ----------
function service(K){
 const {q,post,fbox,glow,board,sign}=K,on=K.on,br=[.27,.15,.12];
 const wall=(s0,s1,e,h,x=.25)=>{for(let s=s0;s<s1;s+=2){const b=min(s1,s+2),X=t=>e*(roadWide(t)+x),Y=t=>e*(roadWide(t)+x+.45);q(at(s,X(s),h),at(b,X(b),h),at(b,X(b),-.5),at(s,X(s),-.5),br,29,[s,h,b,-.5]);q(at(s,Y(s),h),at(b,Y(b),h),at(b,Y(b),-1.5),at(s,Y(s),-1.5),br,29,[s,h,b,-1.5]);q(at(s,X(s)-e*.08,h+.14),at(b,X(b)-e*.08,h+.14),at(b,Y(b)+e*.08,h+.14),at(s,Y(s)+e*.08,h+.14),[.5,.47,.42],16);for(const Z of [X,Y])q(at(s,Z(s)+(Z===X?-.08:.08)*e,h+.14),at(b,Z(b)+(Z===X?-.08:.08)*e,h+.14),at(b,Z(b)+(Z===X?-.08:.08)*e,h),at(s,Z(s)+(Z===X?-.08:.08)*e,h),[.5,.47,.42],16)}};
 wall(5852,5890,-1,2.3);wall(5846,5925,1,2.6);for(const s of [5852,5846]){const e=s===5852?-1:1,p=on(s,e*(roadWide(s)+.5));fbox(p,-.5,.5,-.5,.5,-.5,3.1,br,29);fbox(p,-.65,.65,-.65,.65,3.1,3.35,[.5,.47,.42],16)}
 // boards on the outer wall, so that the tight left turn into the yard is read in time
 for(const t of [5846,5853,5860,5867,5874]){const n=SG('chev'),x=roadWide(t)+.2;q(at(t+.48,x,2.3),at(t-.48,x,2.3),at(t-.48,x,1.05),at(t+.48,x,1.05),[1,1,1],6,[n[2],n[1],n[0],n[3]])}
 // kitchen range: one storey, slate roof, louvred vents, a tall flue
 const k=on(5916,-3.7),p=(u,v,z=0)=>k(-u,v,z);fbox(p,0,6.8,-26,9.4,-.5,4.6,br,29,[.1,.1,.12],5);q(p(-.4,-26.3,4.5),p(-.4,9.6,4.5),p(6.9,9.6,7.4),p(6.9,-26.3,7.4),[.09,.1,.13],31,[0,0,36,8]);fbox(p,-.1,0,-26,9.4,-.5,.5,[.38,.35,.31],16);
 for(let v=-23;v<8;v+=5.2){const lit=v>2&&v<5;fbox(p,-.09,.02,v-.95,v+.95,1.35,3.4,[.5,.46,.4],16);fbox(p,-.13,-.02,v-.8,v+.8,1.5,3.25,lit?[.75,.5,.22]:[.045,.055,.075],lit?7:5);for(const u of [-.27,.27])fbox(p,-.16,-.12,v+u-.03,v+u+.03,1.5,3.25,[.6,.58,.52],5);fbox(p,-.16,-.12,v-.8,v+.8,2.35,2.41,[.6,.58,.52],5)}
 for(const v of [-18,-6]){fbox(p,2.4,4.2,v-.9,v+.9,5.6,7.2,[.28,.29,.3],22);fbox(p,2.2,4.4,v-1.1,v+1.1,7.2,7.35,[.2,.21,.22],5)}post(p(5,4,5),p(5,4,12.5),.42,br,8,.36,29);
 for(const v of [-20.6,-10.2,7.6])post(p(-.14,v,0),p(-.14,v,4.4),.06,[.1,.11,.11],6);
 // the arch
 {const s=M.arch,a=on(s,0),R=3.65,H=2.5;for(const e of [-1,1]){fbox(a,min(e*3.62,e*5),max(e*3.62,e*5),-.9,.9,-.5,H,br,29);fbox(a,min(e*3.5,e*5.1),max(e*3.5,e*5.1),-1,1,H-.05,H+.2,[.5,.47,.42],16)}
  const n=14,P=(i,r,v)=>a(cos(PI*i/n)*r,v,H+.2+sin(PI*i/n)*r*.82),top=6.9;for(let i=0;i<n;i++){q(P(i,R,-.9),P(i+1,R,-.9),P(i+1,R,.9),P(i,R,.9),mul(br,.8),29,[0,i*.8,1.8,i*.8+.8]);for(const v of [-.9,.9]){const m=v*1.03;q(P(i,R,m),P(i+1,R,m),P(i+1,R+.5,m),P(i,R+.5,m),mul([.52,.44,.36],.85+.2*(i%2)),16);const A=P(i,R+.5,v),B=P(i+1,R+.5,v),T1=a(cos(PI*i/n)*(R+.5)*1.2,v,top),T2=a(cos(PI*(i+1)/n)*(R+.5)*1.2,v,top);q(A,B,T2,T1,br,29,[i*.75,2,i*.75+.75,0])}}
  for(const e of [-1,1])for(const v of [-.9,.9])q(a(e*4.15,v,H+.2),a(e*5,v,H+.2),a(e*5,v,top),a(e*4.15,v,top),br,29,[0,0,.85,4]);for(const e of [-1,1])q(a(e*5,-.9,top),a(e*5,.9,top),a(e*5,.9,H),a(e*5,-.9,H),br,29,[0,4,1.8,0]);
  fbox(a,-5.2,5.2,-1.1,1.1,top,top+.3,[.5,.47,.42],16);q(a(-5.2,-1.1,top+.3),a(5.2,-1.1,top+.3),a(0,-1.1,top+1.9),a(0,-1.1,top+1.9),br,29,[0,0,10,1.6]);q(a(-5.2,1.1,top+.3),a(5.2,1.1,top+.3),a(0,1.1,top+1.9),a(0,1.1,top+1.9),br,29);for(const e of [-1,1])q(a(e*5.4,-1.3,top+.25),a(e*5.4,1.3,top+.25),a(0,1.3,top+2.05),a(0,-1.3,top+2.05),[.5,.47,.42],16);fbox(a,-.35,.35,-1.05,-.9,H+R*.82+.1,H+R*.82+.9,[.56,.5,.42],16);
  board(on(s-1.0,-4.35),0,0,1.75,1.1,.36,'kitchen');
  // the one lamp
  post(a(0,-.95,6.55),a(0,-1.5,6.7),.035,DARK,5);post(a(0,-1.5,6.35),a(0,-1.5,6.7),.3,DARK,8,.06);post(a(0,-1.5,6.28),a(0,-1.5,6.36),.15,[1.2,.9,.5],7,.15,7);glow(s-1.5,a(0,-1.6,6.2),WARM,2.2,44)}
 // lawn under the verge before the yard: closes the two gaps between the hillside and the paving
 for(let s=5788;s<5842;s+=3)for(const e of [-1,1]){if(e>0&&s>5833)continue;const w=e<0?20:30;q(at(s,e*(roadWide(s)+.2),-.1),at(s+3,e*(roadWide(s+3)+.2),-.1),at(s+3,e*w,-.34),at(s,e*w,-.34),[.62,.95,.6],14)}
 for(let s=5836;s<6040;s+=3)for(const e of [-1,1]){const bb=s=>e<0?15:s<5966?roadWide(s)+.7:12.6,b=bb(s),b2=bb(s+3);q(at(s,e*3.2,-.05),at(s+3,e*3.2,-.05),at(s+3,e*b2,-.07),at(s,e*b,-.07),[.15,.148,.145],28,[s,0,s+3,b-3.2]);if(e>0)q(at(s,b-.1,-.09),at(s+3,b2-.1,-.09),at(s+3,30,-.3),at(s,30,-.3),[.62,.95,.6],14)}
 // the yard: bins, crates, a hand cart, the back door
 wall(5927,5966,1,2.6,.25);{const y=on(5986,0);q(y(-12,-22,-.02),y(12,-22,-.02),y(12,24,-.02),y(-12,24,-.02),[.16,.155,.15],28,[0,0,24,46]);fbox(y,-12,12,23,23.6,-.5,3.2,br,29);fbox(y,9.4,9.9,-19,23,-.5,2.8,br,29);
  fbox(y,-16,-9.3,-60,23,-.5,5,br,29,[.1,.1,.12],5);fbox(y,-9.34,-9.2,-2,-.6,0,2.3,[.12,.2,.17],5);fbox(y,-9.36,-9.2,-1.9,-.7,1.3,2.1,[.9,.62,.3],7);fbox(y,-9.4,-7.9,-2.4,-.2,2.6,2.7,[.2,.2,.21],21);fbox(y,-9.3,-8.2,-2.4,-.2,-.1,.16,[.45,.43,.4],16);glow(5985,y(-8.9,-1.3,2.4),WARM,1.6,16);
  for(let i=0;i<4;i++){const v=3+i*1.5;post(y(-8.5,v,0),y(-8.5,v,1),.36,[.34,.36,.37],12,.4,8);post(y(-8.5,v,1),y(-8.5,v,1.12),.43,[.4,.42,.43],12,.12,8)}for(const [v,c] of [[11,[.09,.2,.13]],[14,[.1,.15,.24]]]){fbox(y,-9,-7.4,v-1.1,v+1.1,.2,1.35,c,8);fbox(y,-9.05,-7.3,v-1.15,v+1.15,1.35,1.45,mul(c,.6),5)}
  for(let i=0;i<9;i++){const u=6.6+(i%3)*.75,z=floor(i/3)*.36;fbox(y,u,u+.66,12+hsh(i,3)*.1,12.5,z,z+.34,[.36,.26,.15],5)}park('saloon',5994,6.6,PI+.02,[.3,.31,.3])}
 const b=on(5906,3.1);for(let i=0;i<3;i++){post(b(.1,i*.8),b(.1,i*.8,.95),.28,[.33,.35,.36],11,.32,8);post(b(.1,i*.8,.95),b(.1,i*.8,1.05),.34,[.4,.42,.43],11,.1,8)}
}
function landmarksAlong(K){dots.unshift([0,0,-99,0,0,0,1,0]);street(K);K.put(420);ramp(K);K.put(520);toll(K);K.put(500);for(const [a,b] of [M.tun1,M.tun2]){portal(K,a,-1);portal(K,b,1)}K.put(420);pass(K);K.put(900);academy(K);K.put(620)}

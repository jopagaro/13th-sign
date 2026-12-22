// ARIES scenery. Part 1 paints two sheets on canvases: signs (neon, boards, shop fronts, clock) and facades (a stack of wall styles).
// Part 2, scenery(K), places the waterfront district by district. Every name and number on a sign is invented.
const SG={};
function signs(){
 const N=2048,NH=2880,cv=document.createElement('canvas');cv.width=N;cv.height=NH;const g=cv.getContext('2d');
 let X=0,Y=0,R=0,sd=77;const rn=()=>((sd=Math.imul(1103515245,sd)+12345|0)>>>0)/4294967296;
 const cells=[],cell=(...a)=>cells.push(a),lay=([name,w,h,draw])=>{if(X+w+4>N){X=0;Y+=R+4;R=0}const x=X+2,y=Y+2;X+=w+4;R=max(R,h);if(y+h>NH)console.error('sign sheet is full at '+name);
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();SG[name]=[(x+.5)/N,(y+.5)/NH,(x+w-.5)/N,(y+h-.5)/NH]};
 const bg=(c,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
 const T=(s,x,y,f,c,al='center',sp=0,mw)=>{g.font=f;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.letterSpacing=sp+'px';mw?g.fillText(s,x,y,mw):g.fillText(s,x,y);g.letterSpacing='0px'};
 const neon=(fn,col,core='#fff',w=7)=>{g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.shadowColor=col;for(const b of [34,16,6]){g.shadowBlur=b;g.lineWidth=w;fn()}g.shadowBlur=0;g.strokeStyle=core;g.lineWidth=w*.38;fn()};
 const nt=(s,x,y,f,col,w=6,sp=2,mw)=>{g.font=f;g.textAlign='center';g.textBaseline='middle';g.letterSpacing=sp+'px';neon(()=>g.strokeText(s,x,y,mw),col,'#fffdf4',w);g.letterSpacing='0px'};
 const tube=(x,y,w,h,r,c,lw=5)=>neon(()=>{g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()},c,'#fff8f0',lw);
 // --- lit name signs
 cell('altair',512,112,(w,h)=>{bg('#010206',w,h);for(const [b,c] of [[40,'#0a3cff'],[20,'#1f5bff'],[8,'#5f8cff']]){g.shadowColor=c;g.shadowBlur=b;T('ALTAIR',w/2+9,h/2+3,'200 62px Helvetica Neue,Arial',c,'center',22)}g.shadowBlur=0;T('ALTAIR',w/2+9,h/2+3,'200 62px Helvetica Neue,Arial','#dce8ff','center',22)});
 // Altair's neighbours on Marlowe Street, named as in Keep Up's arrival (../keep-up/city.js)
 cell('oriel',420,56,(w,h)=>{bg('#0b1c16',w,h);T('ORIEL  &  VANE',w/2,30,'bold 32px Georgia','#e8d7a8','center',6)});
 cell('exchange',560,70,(w,h)=>{bg('#dcdde0',w,h);T('MARLOWE  EXCHANGE',w/2,37,'bold 40px Georgia','#1c1d22','center',8,530)});
 cell('savings',620,32,(w,h)=>{bg('#4c463c',w,h);T('PORT  AURELIA  SAVINGS',w/2,17,'bold 24px Georgia','#efe6d0','center',6)});
 cell('galerie',360,46,(w,h)=>{bg('#101012',w,h);T('GALERIE  NOCTURNE',w/2,24,'italic 28px Georgia','#f2ead8','center',3)});
 cell('cassian',96,420,(w,h)=>{bg('#070308',w,h);tube(6,6,w-12,h-12,10,'#ff2a55',3);[...'HOTEL'].forEach((c,i)=>nt(c,w/2,56+i*64,'bold 52px Arial','#ff1746',4,0));T('CASSIAN',w/2,388,'bold 15px Arial','#ffd6de','center',1)});
 cell('port',1000,110,(w,h)=>{g.font='bold 92px Georgia';T('PORT  AURELIA',w/2,h/2+4,'bold 92px Georgia','#ff5a30','center',16);g.shadowColor='#ff3a10';g.shadowBlur=14;T('PORT  AURELIA',w/2,h/2+4,'bold 92px Georgia','#ffb49a','center',16)});
 cell('dory',420,170,(w,h)=>{bg('#07060a',w,h);tube(10,10,w-20,h-20,26,'#ff2c55');nt("DORY'S",w/2,62,'italic bold 76px Georgia','#ff3a4e',6,2);nt('OYSTER  BAR',w/2,126,'bold 34px Arial','#36d6ff',4,4)});
 cell('gull',300,300,(w,h)=>{bg('#05070b',w,h);neon(()=>{g.beginPath();g.arc(150,150,132,0,TAU);g.stroke()},'#ffb32c');nt('LUCKY',150,92,'bold 58px Georgia','#ffcf4a',5);nt('GULL',150,214,'bold 66px Georgia','#ffcf4a',5);neon(()=>{g.beginPath();g.moveTo(70,160);g.quadraticCurveTo(112,122,150,156);g.quadraticCurveTo(188,122,230,160);g.stroke()},'#5cf0ff')});
 cell('crab',360,200,(w,h)=>{bg('#0a0505',w,h);nt('CRAB',w/2,56,'bold 78px Arial','#ff5522',6,6);nt('& CHOWDER',w/2,132,'bold 46px Arial','#ffe27a',4,3);neon(()=>{g.beginPath();g.moveTo(24,178);g.lineTo(336,178);g.stroke()},'#ff5522')});
 cell('cocktail',150,420,(w,h)=>{bg('#06050b',w,h);tube(7,7,w-14,h-14,18,'#d93cff',4);[...'COCKTAILS'].forEach((c,i)=>nt(c,w/2,36+i*31,'bold 31px Arial','#ff68d4',3.4,0));neon(()=>{g.beginPath();g.moveTo(38,322);g.lineTo(112,322);g.lineTo(75,360);g.lineTo(75,394);g.moveTo(52,396);g.lineTo(98,396);g.moveTo(90,312);g.lineTo(70,346);g.stroke()},'#54ffd0',4)});
 cell('hotel',130,460,(w,h)=>{bg('#0a0a0d',w,h);tube(7,7,w-14,h-14,12,'#ff3030',4);[...'HOTEL'].forEach((c,i)=>nt(c,w/2,56+i*72,'bold 62px Georgia','#ff4a38',5,0));nt('MERIDIAN',w/2,424,'bold 20px Arial','#ffe2a8',2,0)});
 cell('parking',110,360,(w,h)=>{bg('#0a1a52',w,h);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);T('P',w/2,60,'bold 86px Arial','#fff');[...'PARK'].forEach((c,i)=>T(c,w/2,150+i*50,'bold 42px Arial','#ffe27a'))});
 cell('fish',440,190,(w,h)=>{bg('#03070a',w,h);neon(()=>{g.beginPath();g.moveTo(60,95);g.quadraticCurveTo(190,-10,330,95);g.quadraticCurveTo(190,200,60,95);g.moveTo(325,92);g.lineTo(400,40);g.lineTo(384,95);g.lineTo(400,150);g.closePath();g.stroke()},'#3fe0ff');neon(()=>{g.beginPath();g.arc(112,84,7,0,TAU);g.stroke()},'#fff3a0',4);nt('FRESH FISH',208,97,'bold 35px Arial','#ff8a3c',3.6,1)});
 cell('anchor',330,240,(w,h)=>{bg('#04060c',w,h);nt('BLUE',w/2,50,'italic bold 54px Georgia','#4a8cff',5);nt('ANCHOR',w/2,200,'italic bold 54px Georgia','#4a8cff',5);neon(()=>{g.beginPath();g.arc(165,92,9,0,TAU);g.moveTo(165,102);g.lineTo(165,160);g.moveTo(142,114);g.lineTo(188,114);g.moveTo(130,138);g.quadraticCurveTo(140,164,165,162);g.quadraticCurveTo(190,164,200,138);g.stroke()},'#ffe9b0',5)});
 cell('open',250,110,(w,h)=>{bg('#060608',w,h);tube(8,8,w-16,h-16,34,'#3ca0ff',5);nt('OPEN',w/2,50,'bold 54px Arial','#ff3844',5,4);nt('ALL NIGHT',w/2,88,'bold 17px Arial','#ffd76a',2,2)});
 cell('nettuno',560,120,(w,h)=>{bg('#05070a',w,h);nt('NETTUNO',w/2,50,'bold 70px Georgia','#35ffb0',5,12);nt('SEAFOOD  ·  SINCE 1931',w/2,102,'bold 20px Arial','#ffc46a',2.4,3)});
 cell('market',980,180,(w,h)=>{g.font='bold 100px Georgia';nt('CANNERY MARKET',w/2,80,'bold 84px Georgia','#ff7a1c',7,5,900);neon(()=>{g.beginPath();g.moveTo(60,154);g.lineTo(920,154);g.stroke()},'#ff3c5c',6);for(let i=0;i<40;i++){g.fillStyle='#fff6d8';g.beginPath();g.arc(40+i*23,170,4,0,TAU);g.fill()}});
 cell('bait',260,120,(w,h)=>{bg('#e8dcc0',w,h);g.strokeStyle='#a0331f';g.lineWidth=7;g.strokeRect(7,7,w-14,h-14);T('BAIT · ICE',w/2,44,'bold 42px Georgia','#a0331f');T('NETS MENDED',w/2,90,'bold 22px Georgia','#2b3a45')});
 cell('finish',1020,120,(w,h)=>{bg('#101114',w,h);const c=15;for(let i=0;i<68;i++)for(let j=0;j<8;j++)if((i+j)%2){g.fillStyle='#eeeae0';g.fillRect(i*c,j*c,c,c)}g.fillStyle='#a51a22';g.fillRect(270,0,480,120);T('FINISH',515,64,'italic bold 92px Arial','#fff7ea','center',10)});
 cell('longpier',700,120,(w,h)=>{nt('THE LONG PIER',w/2,58,'bold 68px Georgia','#ff9a2a',5,8,630)});
 cell('barque',420,90,(w,h)=>{bg('#1b130c',w,h);g.strokeStyle='#d9b56a';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);T('BARQUE  ALCYONE  ·  1886',w/2,36,'bold 25px Georgia','#f3d9a0');T('MUSEUM SHIP',w/2,66,'bold 18px Arial','#d9b56a','center',5)});
 cell('cafe',360,90,(w,h)=>{bg('#07090c',w,h);nt('CALYPSO',w/2,46,'italic bold 60px Georgia','#ff6ad0',4.5,4)});
 // --- road signs
 const gs=(n,w,h,f)=>cell(n,w,h,(a,b)=>{bg('#0c5a3c',a,b);g.strokeStyle='#eef4ec';g.lineWidth=5;g.beginPath();g.roundRect(6,6,a-12,b-12,14);g.stroke();f(a,b)});
 gs('gBridge',480,200,(w,h)=>{T('Ascension Br',w/2,62,'bold 60px Arial','#f4f7ee');T('NORTH  BAY',w/2,118,'bold 34px Arial','#f4f7ee');T('↑          ↑',w/2,164,'bold 44px Arial','#f4f7ee')});
 gs('gMarina',440,200,(w,h)=>{T('Embarcadero',w/2,56,'bold 54px Arial','#f4f7ee');T('Ferry · Piers · Market',w/2,112,'bold 34px Arial','#f4f7ee');T('↘',w/2+150,160,'bold 48px Arial','#f4f7ee');T('NEXT RIGHT',w/2-30,160,'bold 30px Arial','#f4f7ee')});
 cell('street1',300,60,(w,h)=>{bg('#0c5a3c',w,h);T('Embarcadero',w/2,32,'bold 40px Arial','#fff')});
 cell('street2',300,60,(w,h)=>{bg('#0c5a3c',w,h);T('Tidewater St',w/2,32,'bold 40px Arial','#fff')});
 cell('chev',120,150,(w,h)=>{bg('#ffb51c',w,h);g.strokeStyle='#15161a';g.lineWidth=26;g.beginPath();g.moveTo(34,16);g.lineTo(84,75);g.lineTo(34,134);g.stroke()});
 cell('oneway',240,90,(w,h)=>{bg('#101114',w,h);g.fillStyle='#f4f2ea';g.beginPath();g.moveTo(14,30);g.lineTo(180,30);g.lineTo(180,12);g.lineTo(228,45);g.lineTo(180,78);g.lineTo(180,60);g.lineTo(14,60);g.fill();T('ONE WAY',98,46,'bold 27px Arial','#101114')});
 cell('speed',100,130,(w,h)=>{bg('#f0efe8',w,h);g.strokeStyle='#15161a';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);T('SPEED',w/2,26,'bold 21px Arial','#15161a');T('LIMIT',w/2,48,'bold 21px Arial','#15161a');T('35',w/2,94,'bold 56px Arial','#15161a')});
 cell('stripe',128,256,(w,h)=>{bg('#17181b',w,h);g.fillStyle='#e0a416';for(let i=-4;i<8;i++){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64-128);g.lineTo(w,i*64-96);g.lineTo(0,i*64+32);g.fill()}});
 cell('banner',110,300,(w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#15265c');q.addColorStop(1,'#0a0f2a');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#f0d9a0';g.lineWidth=4;g.beginPath();g.moveTo(56,40);g.lineTo(56,136);g.lineTo(18,136);g.closePath();g.moveTo(62,54);g.lineTo(96,136);g.lineTo(62,136);g.closePath();g.stroke();T('AUTUMN',w/2,176,'bold 20px Georgia','#f0d9a0');T('REGATTA',w/2,204,'bold 20px Georgia','#f0d9a0');T('2006',w/2,250,'bold 32px Georgia','#fff')});
 cell('bill1',512,230,(w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#2a0f3e');q.addColorStop(.5,'#a3305a');q.addColorStop(1,'#f2a25a');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#1b0c22';for(let i=0;i<60;i++){const b=20+60*abs(sin(i*.7)*sin(i*.23));g.fillRect(i*8.6,h-b,6,b)}T('97.3  TIDE',w/2,80,'italic bold 70px Arial','#fff');T('nights on the bay',w/2,140,'italic 36px Georgia','#ffe8c8')});
 cell('bill2',512,230,(w,h)=>{const q=g.createRadialGradient(370,110,8,370,110,330);q.addColorStop(0,'#dff0ff');q.addColorStop(.18,'#5f9cc8');q.addColorStop(1,'#06121f');g.fillStyle=q;g.fillRect(0,0,w,h);T('VESPERA',170,96,'300 54px Georgia','#f2f7ff','center',6);T('the hour after midnight',170,146,'italic 24px Georgia','#bcd2e4');g.fillStyle='#0b1a2a';g.fillRect(336,60,68,130);g.fillStyle='#bfe0f5cc';g.fillRect(342,78,56,106);g.fillStyle='#d9b56a';g.fillRect(352,34,36,30)});
 for(const n of [3,5,7,9,11,13])cell('pier'+n,300,190,(w,h)=>{bg('#e9dfc6',w,h);g.strokeStyle='#8c7c5c';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);T('PIER',w/2,44,'bold 40px Georgia','#25303c','center',10);T(String(n),w/2,122,'bold 118px Georgia',n===13?'#8f1d20':'#25303c')});
 cell('terminal',620,74,(w,h)=>{bg('#e4d8bb',w,h);T('FERRY TERMINAL',w/2,40,'bold 48px Georgia','#2b3340','center',8,570)});
 cell('clock',256,256,(w,h)=>{g.beginPath();g.arc(128,128,126,0,TAU);g.fillStyle='#fff3d2';g.fill();g.lineWidth=8;g.strokeStyle='#2c2a28';g.stroke();g.translate(128,128);for(let i=0;i<60;i++){g.save();g.rotate(i*TAU/60);g.fillStyle='#22201f';g.fillRect(i%5?-1.4:-4,-112,i%5?2.8:8,i%5?9:24);g.restore()}
  for(const [a,l,w2] of [[10.5*TAU/60,92,8],[(10.5/60+0)*TAU/12,64,11]]){g.save();g.rotate(a);g.fillStyle='#1a1817';g.beginPath();g.moveTo(-w2,10);g.lineTo(0,-l);g.lineTo(w2,10);g.fill();g.restore()}g.beginPath();g.arc(0,0,9,0,TAU);g.fill()});
 cell('fan',256,256,(w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c98a3c');q.addColorStop(.5,'#f2bd62');q.addColorStop(1,'#8a5524');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#17191b';g.lineWidth=5;for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke()}for(let i=1;i<9;i++){g.beginPath();g.moveTo(0,i*30);g.lineTo(w,i*30);g.stroke()}g.fillStyle='#1c1712cc';for(let i=0;i<9;i++)g.fillRect(rn()*230,150+rn()*60,20+rn()*40,120)});
 cell('roller',256,256,(w,h)=>{bg('#38424a',w,h);for(let i=0;i<32;i++){g.fillStyle=i%2?'#2c353c':'#46525b';g.fillRect(0,i*8,w,5)}for(let i=0;i<40;i++){g.fillStyle='#1a1410'+'30';g.fillRect(rn()*w,rn()*h,3+rn()*9,20+rn()*60)}T('NO PARKING',w/2,120,'bold 30px Arial','#b9b29a')});
 cell('deco',256,64,(w,h)=>{bg('#b8ab8c',w,h);g.fillStyle='#8d8164';for(let i=0;i<8;i++){g.fillRect(i*32+6,14,20,36);g.fillStyle='#cfc3a3';g.fillRect(i*32+10,18,10,28);g.fillStyle='#8d8164'}});
 cell('mural',560,200,(w,h)=>{bg('#2f4b58',w,h);const C=['#d9773c','#e6b04c','#b23a3a','#3b8a86','#f0e2bd'];for(let i=0;i<9;i++){g.fillStyle=C[i%5];g.beginPath();g.moveTo(0,200);for(let x=0;x<=560;x+=20)g.lineTo(x,120+i*12+18*sin(x*.018+i*1.3));g.lineTo(560,200);g.fill()}g.fillStyle='#f3dcae';g.beginPath();g.arc(420,70,40,0,TAU);g.fill();g.fillStyle='#16262d';g.beginPath();g.moveTo(120,134);g.lineTo(230,134);g.lineTo(210,160);g.lineTo(138,160);g.fill();g.fillRect(172,40,5,96);g.beginPath();g.moveTo(182,46);g.lineTo(182,126);g.lineTo(238,126);g.fill()});
 // palm frond: rib up the middle, leaflets hanging both ways
 cell('frond',160,500,(w,h)=>{for(let i=0;i<120;i++){const f=i/120,y=h-8-f*(h-14),L=(26+50*sin(min(1,f*1.25)*2.5))*(1-.35*f);for(const e of [-1,1]){const j=rn()*8-4,v=52+rn()*52;g.strokeStyle='rgb('+(v*.82|0)+','+v+','+(v*.46|0)+')';g.lineWidth=4.1-f*1.2;g.beginPath();g.moveTo(80,y);g.quadraticCurveTo(80+e*L*.6,y-12,80+e*(L+j),y-30-rn()*16);g.stroke()}}g.strokeStyle='#8c8452';g.lineWidth=5;g.beginPath();g.moveTo(80,h);g.lineTo(80,10);g.stroke()});
 cell('leaf',300,300,(w,h)=>{for(let i=0;i<2600;i++){const a=rn()*TAU,q=sqrt(rn()),n=1+.22*sin(a*5)+.13*sin(a*9+1),x=150+q*118*n*cos(a),y=150+q*112*n*sin(a);if(sin(x*.07)*sin(y*.083+1)>.72)continue;const v=60+rn()*90-(y-60)*.16;g.fillStyle='rgb('+(v*(1.0+rn()*.5)|0)+','+(v*1.02|0)+','+(v*.36|0)+')';g.beginPath();g.ellipse(x,y,3+rn()*4.5,2+rn()*2.6,rn()*3,0,TAU);g.fill()}});
 // --- shop fronts, 512 by 256: frame, lit window, goods in silhouette
 const shop=(name,frame,lamp,fill,fit)=>cell(name,500,250,(w,h)=>{bg(frame,w,h);const pane=(x,y,a,b)=>{const q=g.createLinearGradient(0,y,0,y+b);q.addColorStop(0,lamp[0]);q.addColorStop(.55,lamp[1]);q.addColorStop(1,lamp[2]);g.save();g.beginPath();g.rect(x,y,a,b);g.clip();g.fillStyle=q;g.fillRect(x,y,a,b);fill(x,y,a,b);g.restore()};fit(pane,w,h)});
 const sil=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const bottles=(x,y,a)=>{for(let i=0;i<a/9;i++){sil(['#5a2a12','#16241a','#4a3a1a','#2a1410'][floor(rn()*4)],x+i*9,y-18-rn()*8,5,26)}};
 const std=(p,w,h)=>{p(14,40,180,170);p(306,40,180,170);p(212,40,76,206);sil('#15120f',246,40,5,206);sil('#15120f',206,18,88,14);sil('#15120f',100,40,5,170);sil('#15120f',396,40,5,170)};
 const man=(x,y,h,c,o=0)=>{const u=h/7.5;g.fillStyle=c;g.beginPath();g.ellipse(x,y-h+u*.55,u*.42,u*.55,0,0,TAU);g.fill();g.beginPath();g.moveTo(x-u*.25,y-h+u*1.1);g.quadraticCurveTo(x-u*1.05,y-h+u*1.3,x-u*1.0,y-h+u*2.4);g.lineTo(x-u*(o?1.6:.95),y-h+u*3.7);g.lineTo(x-u*.62,y-h+u*3.7);g.lineTo(x-u*.6,y);g.lineTo(x+u*.6,y);g.lineTo(x+u*.65,y-h+u*3.5);g.lineTo(x+u*.95,y-h+u*3.6);g.lineTo(x+u*1.0,y-h+u*2.4);g.quadraticCurveTo(x+u*1.05,y-h+u*1.3,x+u*.25,y-h+u*1.1);g.fill()};
 const glow=(x,y,q,c)=>{const d=g.createRadialGradient(x,y,0,x,y,q);d.addColorStop(0,c);d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(x-q,y-q,q*2,q*2)};
 const pend=(x,y,q,c='255,226,160')=>{sil('#15100c',x-.8,0,1.6,y);glow(x,y+4,q,'rgba('+c+',.75)');g.fillStyle='#1c1410';g.beginPath();g.moveTo(x-9,y+3);g.lineTo(x-3,y-6);g.lineTo(x+3,y-6);g.lineTo(x+9,y+3);g.fill();sil('#fff6dc',x-6,y+3,12,2.5)};
 const room=(x,y,a,b,fl)=>{const q=g.createLinearGradient(x,0,x+a,0);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(.75,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=q;g.fillRect(x,y,a,b);sil(fl,x,y+b-26,a,26)};
 const glass=(x,y,a,b)=>{g.fillStyle='rgba(150,180,230,.07)';for(const o of [.1,.46]){g.beginPath();g.moveTo(x+a*o+b*.4,y);g.lineTo(x+a*o+b*.4+a*.12,y);g.lineTo(x+a*o+a*.12,y+b);g.lineTo(x+a*o,y+b);g.fill()}const q=g.createLinearGradient(0,y,0,y+b);q.addColorStop(0,'rgba(0,0,0,.42)');q.addColorStop(.3,'rgba(0,0,0,0)');q.addColorStop(.8,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=q;g.fillRect(x,y,a,b)};
 const barIn=seats=>(x,y,a,b)=>{room(x,y,a,b,'#1c0e08');for(let k=0;k<3;k++){const yy=y+52+k*24;glow(x+a/2,yy-6,a*.55,'rgba(255,170,70,.16)');sil('#2c160a',x,yy,a,3);bottles(x+4,yy,a-8)}sil('#2a140a',x,y+b-66,a,66);sil('#8a4a1c',x,y+b-68,a,4);if(a>100){man(x+a*.62,y+b-58,74,'#1a0e0a');for(const f of seats){man(x+a*f,y+b-12,98,'#0c0705',f>.5);sil('#0c0705',x+a*f-9,y+b-40,18,4)}}for(const f of [.25,.75])pend(x+a*f,y+26,34)
  ;glass(x,y,a,b)};
 shop('bar','#20140e',['#5a2c10','#8a4a1c','#3a1c0c'],barIn([.2,.42,.86]),std);
 shop('diner','#27404a',['#c99a5c','#a87440','#4a3220'],(x,y,a,b)=>{room(x,y,a,b,'#3a2a22');if(a>100){sil('#e6d2a4',x+14,y+46,58,34);for(let i=0;i<3;i++)sil('#4a3a30',x+19,y+53+i*8,30+rn()*16,2.5);sil('#6a4630',x,y+b-92,a,5);for(const f of [.16,.5,.84]){sil('#7c201c',x+a*f-24,y+b-78,12,66);sil('#7c201c',x+a*f+14,y+b-78,12,66);sil('#d8c8a8',x+a*f-11,y+b-50,24,4);sil('#3a3430',x+a*f-1,y+b-46,4,34)}man(x+a*.28,y+b-30,82,'#2a2230');man(x+a*.62,y+b-30,78,'#3a1c1a')}for(const f of [.2,.5,.8])pend(x+a*f,y+24,30);glass(x,y,a,b)},std);
 shop('gallery','#17181b',['#d8c094','#b8935c','#6a4a2a'],(x,y,a,b)=>{room(x,y,a,b,'#4a3a2a');if(a>100){for(const [u,v,c,d,m,n] of [[16,44,46,62,'#1c2f4a','#c8873a'],[76,54,58,42,'#7c2c1a','#e0b25a'],[146,46,24,58,'#22443c','#d8d0b8']]){glow(x+u+c/2,y+v+d*.3,48,'rgba(255,240,200,.5)');sil('#14100c',x+u-2,y+v-2,c+4,d+4);sil(m,x+u,y+v,c,d);g.fillStyle=n;g.beginPath();g.ellipse(x+u+c*.55,y+v+d*.45,c*.26,d*.2,.5,0,TAU);g.fill();sil(n,x+u,y+v+d*.78,c,2.5)}man(x+a*.3,y+b-8,96,'#17120f');man(x+a*.44,y+b-8,90,'#241a1a',1)}glass(x,y,a,b)},std);
 shop('lobby','#2a241c',['#ffdf9a','#f6b95a','#8a5a24'],(x,y,a,b)=>{for(let i=0;i<5;i++)sil('#7a4c1e',x+i*44,y,7,b);sil('#fff6da',x+a*.3,y+14,a*.4,14);sil('#3c2410',x,y+b-40,a,40)},(p,w,h)=>{p(12,20,476,200);for(let i=1;i<8;i++)sil('#1b1712',12+i*59.5,20,5,200);sil('#1b1712',12,86,476,5)});
 shop('shutter','#2c2c30',['#3a424a','#333b43','#23292f'],(x,y,a,b)=>{for(let i=0;i<b;i+=8)sil('#1b2026',x,y+i,a,3)},(p,w,h)=>{p(14,30,220,206);p(266,30,220,206);T('CLOSED',124,120,'bold 26px Arial','#6f7880')});
 const pickc=(a,f)=>a[floor(f()*a.length)];
 shop('seafood','#123338',['#4f8f94','#5f9a9c','#2a5458'],(x,y,a,b)=>{room(x,y,a,b,'#16383a');g.strokeStyle='rgba(12,44,48,.35)';g.lineWidth=1;for(let i=0;i<a;i+=13){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i,y+b-60);g.stroke()}for(let i=0;i<b-60;i+=9){g.beginPath();g.moveTo(x,y+i);g.lineTo(x+a,y+i);g.stroke()}sil('#15302f',x+148,y+30,84,46);for(let i=0;i<4;i++){sil('#e6efe2',x+156,y+38+i*9,30+rn()*16,2.6);sil('#f0c060',x+212,y+38+i*9,12,2.6)}for(let i=0;i<5;i++){const fx=x+290+i*26;sil('#1a2c2c',fx,y+22,1.5,16);g.fillStyle=['#a8b8bc','#c89078','#8aa0a8'][i%3];g.beginPath();g.ellipse(fx,y+54,5.5,17,0,0,TAU);g.fill();g.beginPath();g.moveTo(fx,y+68);g.lineTo(fx-7,y+80);g.lineTo(fx+7,y+80);g.fill()}man(x+86,y+b-44,104,'#1b3a44');sil('#d8dcd4',x+78,y+b-104,16,44);man(x+268,y+b-44,98,'#2a2226');sil('#b8d0d0',x,y+b-58,a,58);glow(x+a/2,y+b-58,a*.5,'rgba(220,255,255,.25)');for(let i=0;i<74;i++){const fx=x+8+rn()*(a-16),fy=y+b-54+rn()*26;g.fillStyle=pickc(['#c8543a','#d98a62','#74909c','#93a8ae','#5c7884','#b8443a'],rn);g.beginPath();g.ellipse(fx,fy,8+rn()*4,2.8,(rn()-.5)*.5,0,TAU);g.fill()}sil('#1d4a4c',x,y+b-24,a,24);for(const f of [.15,.4,.65,.9])pend(x+a*f,y+20,44,'215,250,255');glass(x,y,a,b)},(p,w,h)=>{p(10,34,480,200);for(let i=1;i<4;i++)sil('#0d2226',10+i*120,34,6,200)});
 shop('chowder','#3c1512',['#b0642c','#94501f','#3c1c10'],(x,y,a,b)=>{room(x,y,a,b,'#2a140c');sil('#24100a',x,y+b-70,a,70);sil('#b87a3c',x,y+b-72,a,4);sil('#1a0f0c',x+170,y+30,130,40);for(let i=0;i<4;i++)sil('#f2dcb0',x+180+rn()*6,y+37+i*8,46+rn()*50,2.6);for(const [f,h] of [[.12,96],[.34,104],[.74,100],[.88,94]])man(x+a*f,y+b-8,h,['#120a08','#1c1416','#160f12'][h%3],h%4===0);man(x+a*.52,y+b-64,70,'#d8ccb4');for(let i=0;i<3;i++){const px=x+a*.58+i*26;sil('#2c2624',px,y+b-90,18,18);glow(px+9,y+b-104,20,'rgba(255,240,210,.35)')}for(let i=0;i<5;i++)pend(x+a*(.1+i*.2),y+22,36);glass(x,y,a,b)},(p,w,h)=>{p(10,34,480,200);for(let i=1;i<4;i++)sil('#1c0a08',10+i*120,34,6,200)});
 shop('chandler','#1a2430',['#8a7040','#75592e','#33240f'],(x,y,a,b)=>{room(x,y,a,b,'#241808');for(let k=0;k<3;k++){sil('#2e1e0c',x,y+74+k*38,a,4);for(let i=0;i<a;i+=22){const t=floor(rn()*4),px=x+i+11,py=y+74+k*38;if(t===0){g.strokeStyle='#c8a868';g.lineWidth=3;for(const q of [4,7.5]){g.beginPath();g.arc(px,py-9,q,0,TAU);g.stroke()}}else if(t===1){sil('#7a1c14',px-5,py-17,10,17);sil('#ffd890',px-3,py-13,6,7)}else if(t===2)sil('#22384a',px-8,py-13,16,13);else sil('#b89a5c',px-4,py-20,8,20)}}for(const f of [.2,.62]){g.strokeStyle='#d86a3a';g.lineWidth=8;g.beginPath();g.arc(x+a*f,y+36,17,0,TAU);g.stroke();g.strokeStyle='#e8dcc0';g.setLineDash([9,17.7]);g.beginPath();g.arc(x+a*f,y+36,17,0,TAU);g.stroke();g.setLineDash([])}man(x+a*.44,y+b-8,104,'#120d0a',1);for(const f of [.1,.5,.9])pend(x+a*f,y+18,40);glass(x,y,a,b)},(p,w,h)=>{p(10,34,480,200);for(let i=1;i<4;i++)sil('#0c1218',10+i*120,34,6,200)});
 shop('market2','#3a1f16',['#b88446','#a06c30','#54300f'],(x,y,a,b)=>{room(x,y,a,b,'#2a160a');for(let k=0;k<2;k++){sil('#4a2c12',x,y+70+k*30,a,3);for(let i=0;i<a;i+=10)sil(['#7a2a14','#a8782c','#3a4a24','#5a3a1c','#c8b48c'][floor(rn()*5)],x+i,y+70+k*30-14-rn()*6,7,20)}man(x+a*.2,y+b-10,102,'#1c120e',1);man(x+a*.71,y+b-10,96,'#26181a');for(let i=0;i<10;i++){const bx=x+i*49;sil('#3a200c',bx,y+b-44,45,44);sil('#5a3618',bx+2,y+b-42,41,5);const c=[['#b8381a','#d85a30'],['#d8901c','#f0b440'],['#4a7424','#6a9438'],['#8a1c2a','#b03444'],['#c8b060','#e0d088']][i%5];for(let j=0;j<16;j++){g.fillStyle=c[j&1];g.beginPath();g.arc(bx+4+rn()*37,y+b-46-rn()*9,4.4,0,TAU);g.fill()}}for(let i=0;i<6;i++)pend(x+a*(.08+i*.168),y+18+(i%2)*6,38);glass(x,y,a,b)},(p,w,h)=>{p(8,26,484,212);for(let i=1;i<3;i++)sil('#24120b',8+i*161,26,9,212)});
 cells.sort((a,b)=>b[2]-a[2]).forEach(lay);window.signSheet=cv;
 texture('signs',cv,false);
 facades()
}
const FACN=12;
function facades(){
 const S=512,H=256,buf=new Uint8Array(S*S*4*FACN);let sd=5;const rn=()=>((sd=Math.imul(1103515245,sd)+12345|0)>>>0)/4294967296;
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c.getContext('2d',{willReadFrequently:true})},g=mk(),m=mk();
 const rgb=(r,a=r,b=r)=>'rgb('+(r|0)+','+(a|0)+','+(b|0)+')';
 const layer=(i,base,fn)=>{g.fillStyle=rgb(...base);g.fillRect(0,0,S,S);m.fillStyle='#000';m.fillRect(0,0,S,S);
  for(const cx of [0,1])for(const cy of [0,1]){g.save();m.save();g.translate(cx*H,cy*H);m.translate(cx*H,cy*H);fn(cx,cy);g.restore();m.restore()}
  const a=g.getImageData(0,0,S,S).data,b=m.getImageData(0,0,S,S).data,o=i*S*S*4;for(let p=0;p<S*S*4;p+=4){const n=1+(rn()-.5)*.10;buf[o+p]=min(255,a[p]*n);buf[o+p+1]=min(255,a[p+1]*n);buf[o+p+2]=min(255,a[p+2]*n);buf[o+p+3]=b[p]}};
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},glass=(x,y,w,h,v=200)=>{g.fillStyle=rgb(v);g.fillRect(x,y,w,h);m.fillStyle='#fff';m.fillRect(x,y,w,h)},bar=(c,x,y,w,h)=>{r(c,x,y,w,h);m.fillStyle='#000';m.fillRect(x,y,w,h)};
 const bricks=(a,b,cw=32,ch=11)=>{for(let y=0,j=0;y<H;y+=ch,j++)for(let x=-(j%2)*cw/2;x<H;x+=cw){const v=.8+rn()*.35;r(rgb(a[0]*v,a[1]*v,a[2]*v),x+1.5,y+1.5,cw-3,ch-3)}};
 const stain=n=>{for(let i=0;i<n;i++){g.fillStyle='rgba(20,18,16,.10)';g.fillRect(rn()*H,rn()*120,2+rn()*8,40+rn()*140)}};
 layer(0,[70,78,88],()=>{glass(8,10,H-16,186,170);bar(rgb(60,66,74),0,196,H,60);r(rgb(96,104,114),0,196,H,5);r(rgb(40,44,50),0,250,H,6);for(const x of [0,62,126,190])bar(rgb(118,126,136),x,0,8,H);bar(rgb(100,108,118),0,120,H,4)});
 layer(1,[168,162,152],()=>{glass(0,36,H,132,180);for(const x of [0,84,170])bar(rgb(70,70,72),x,36,7,132);bar(rgb(196,190,178),0,168,H,9);r(rgb(96,92,86),0,28,H,8);for(let x=64;x<H;x+=64)r(rgb(140,134,124),x,180,2,76);stain(10)});
 layer(2,[92,78,68],()=>{bricks([150,86,62]);r(rgb(206,192,166),44,26,168,20);r(rgb(206,192,166),40,206,176,14);r(rgb(120,108,92),40,220,176,5);bar(rgb(58,66,60),52,46,152,160);glass(60,54,64,70);glass(60,130,64,70);glass(132,54,64,70);glass(132,130,64,70);stain(7)});
 layer(3,[188,178,158],()=>{for(let y=0;y<H;y+=42){r(rgb(140,130,112),0,y,H,3);for(let x=(y/42%2)*42;x<H;x+=84)r(rgb(150,140,122),x,y,3,42)}r(rgb(214,204,182),58,14,140,24);r(rgb(150,140,120),54,36,148,5);bar(rgb(88,76,60),72,42,112,176);glass(80,50,46,74);glass(130,50,46,74);glass(80,130,46,82);glass(130,130,46,82);r(rgb(214,204,182),60,218,136,13);stain(12)});
 layer(4,[80,62,54],()=>{bricks([128,64,48],28,10);r(rgb(150,92,70),24,12,208,16);bar(rgb(46,50,50),30,28,196,196);for(let i=0;i<6;i++)for(let j=0;j<6;j++)glass(34+i*32,32+j*32,28,28,rn()<.14?70:150+rn()*80);r(rgb(150,142,128),24,224,208,12);stain(12)});
 layer(5,[206,198,184],(cx)=>{r(rgb(226,218,204),0,0,H,14);r(rgb(150,142,130),0,14,H,4);r(rgb(236,230,218),48,40,160,10);bar(rgb(232,228,218),56,50,144,152);for(const x of [64,112,160])glass(x,58,34,66),glass(x,130,34,64);r(rgb(236,230,218),44,202,168,12);r(rgb(160,150,138),44,214,168,4);stain(8)});
 layer(6,[150,146,140],()=>{glass(0,70,H,118,120);bar(rgb(170,166,158),0,0,34,H);r(rgb(120,116,110),34,60,H,10);for(let x=44;x<H;x+=26)bar(rgb(90,90,90),x,150,4,38);bar(rgb(80,80,80),34,146,H,5);stain(16)});
 layer(7,[214,206,186],()=>{for(let x=0;x<H;x+=16)r(rgb(186,178,158),x,0,3,H);r(rgb(150,144,128),0,236,H,20);bar(rgb(60,78,72),30,52,196,94);for(let i=0;i<6;i++)for(let j=0;j<3;j++)glass(34+i*32,56+j*30,28,26,rn()<.2?80:190);r(rgb(236,228,208),24,146,208,9);stain(14)});
 layer(8,[128,116,104],()=>{bricks([132,112,92],30,10);stain(18)});
 layer(9,[16,18,24],()=>{glass(5,4,H-10,H-34,150);bar(rgb(30,34,44),0,H-30,H,30);bar(rgb(44,50,64),0,0,5,H);bar(rgb(44,50,64),126,0,4,H);r(rgb(70,80,104),0,H-30,H,2)});
 layer(10,[200,192,178],()=>{stain(26);r(rgb(170,162,148),0,252,H,4)});
 layer(11,[150,150,148],()=>{for(let x=0;x<H;x+=12){r(rgb(176),x,0,5,H);r(rgb(104),x+7,0,3,H)}for(let i=0;i<16;i++){g.fillStyle='rgba(96,52,26,.22)';g.fillRect(rn()*H,rn()*200,4+rn()*14,30+rn()*110)}});
 const t=textures.fac=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,S,S,FACN);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,S,S,FACN,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
}
function scenery(K){
 const {rnd,pick,light,halo,shade,tint,em,q,qs,raw,ground,post,frame,sub2,box,shadow,plot,reserve,setS,setFar}=K;
 const iron=[.055,.062,.06],steel=[.3,.32,.35],conc=[.36,.35,.33],pale=[.56,.52,.45],cream=[.62,.57,.47],brick=[.34,.17,.12],wood=[.25,.19,.14],green=[.05,.12,.095],oxide=[.40,.105,.055];
 const SOD=[1.9,1.0,.38],WARM=[1.85,1.22,.68],COOL=[1.15,1.42,1.72],RED=[1.2,.10,.05];
 const F=n=>32+n,Z=(s,x,z)=>at(s,x,z-height(s)); // Z: height above the sea-front datum instead of above the road
 // ---------- cross-section of the waterfront ----------
 const walkR=s=>s<330?4.6:s<700?6:s<1195?6.6:s<1640?8:s<1690?mix(8,17,sm(1640,1690,s)):s<1870?17:s<1925?mix(17,6,sm(1870,1925,s)):s<2960?6:s<3320?4.6:3.4;
 const landR=s=>s<300?120:s<370?mix(120,46,sm(300,370,s)):s<540?46:s<620?mix(46,13,sm(540,620,s)):0; // 0: the bay starts at the edge of the walk
 const medianAt=s=>s>=645&&s<2172,crossing=s=>[110,1170,1645,2180,2965].some(c=>abs(s-c)<8);
 const TRK=-11.9,OPP0=-16.8,OPP1=-27.4;
 function roadbed(){
  for(let s=roadStart;s<roadEnd-6;s+=3){
   setS(s);const b=s+3,l0=-kerbL(s),l1=-kerbL(b),r0=kerbR(s),r1=kerbR(b),cr=crossing(s+1.5),pier=s>=3780;
   const strip=(xa,xb,ya,yb,n,k,o=0)=>{for(let i=0;i<n;i++){const p=mix(xa,xb,i/n),r=mix(xa,xb,(i+1)/n),p2=mix(ya,yb,i/n),r2=mix(ya,yb,(i+1)/n),z=k===1&&!o?0:.15;
     ground(at(b,p2,z),at(b,r2,z),at(s,r,z),at(s,p,z),k,[[p2-o,b],[r2-o,b],[r-o,s],[p-o,s]])}};
   if(s<4028)strip(l0,r0,l1,r1,9,1);
   else if(s<4134)strip(-7,7,-7,7,4,10);
   const face=(x0,x1,e)=>{q(at(s,x0,.15),at(b,x1,.15),at(b,x1,-.01),at(s,x0,-.01),[.30,.30,.29],5,[0,s*.4,.1,b*.4],mul(unit(sub(at(s,1),at(s,0))),-e))};
   // right walk
   const wr=walkR(s),wr2=walkR(b);
   if(!cr||s>2900&&s<3000||s>1100&&s<1700||s>2100&&s<2200){if(s<4028)face(r0,r1,1)}
   if(s<4028)strip(r0,r0+wr,r1,r1+wr2,wr>10?5:3,10);
   // left side
   if(s<4028){
    if(cr){
     const far=medianAt(s)||abs(s-2180)<9||abs(s-1645)<9?-32:-60;for(let i=0;i<5;i++)strip(mix(l0,far,i/5),mix(l0,far,(i+1)/5),mix(l1,far,i/5),mix(l1,far,(i+1)/5),1,1,60)
    }else if(medianAt(s)){
     face(l0,l1,-1);strip(-8.4,l0,-8.4,l1,1,10);strip(TRK-3.5,-8.4,TRK-3.5,-8.4,3,13,TRK);strip(OPP0,TRK-3.5,OPP0,TRK-3.5,1,10);
     strip(OPP1,OPP0,OPP1,OPP0,4,1,(OPP0+OPP1)/2);strip(OPP1-4.8,OPP1,OPP1-4.8,OPP1,2,10)
    }else{
     const w=s<330?4.6:s<645?7:s<2960?4:s<3320?4.6:pier?3.4:3;face(l0,l1,-1);strip(l0-w,l0,l1-w,l1,2,10);
    }
   }
   // everything behind the walks: dark yards on the city side, the sea wall on the bay side
   const back=s<330?-kerbL(s)-4.6:s<645?-14:medianAt(s)||abs(s-2180)<9?-32:s<2960?-11:s<3320?-12:s<3690?-10:mix(-10,-120,sm(3690,3780,s));
   const deep=s<3330?(s<330?-130:-175):-345;
   const land=(x0,x1,n,k,alb)=>{for(let i=0;i<n;i++){const p=mix(x0,x1,(i/n)**2),r=mix(x0,x1,((i+1)/n)**2);ground(at(b,p,.12),at(b,r,.12),at(s,r,.12),at(s,p,.12),k,[[p*.1,b*.1],[r*.1,b*.1],[r*.1,s*.1],[p*.1,s*.1]],alb)}};
   if(s<4010)land(back,deep,5,s>2188&&s<2960?18:5,s>2188&&s<2960?[1.5,1.5,1.5]:[.17,.17,.18]);
   const lr=landR(s);if(lr)land(r0+wr,lr+r0,3,5,[.10,.10,.10]);
   const edge=lr?r0+lr:r0+wr,e2=landR(b)?r1+landR(b):r1+wr2;
   const wall=(x0,x1,e)=>{q(at(s,x0,.15),at(b,x1,.15),Z(b,x1,SEA-.6),Z(s,x0,SEA-.6),[.30,.29,.27],14,UV4,mul(unit(sub(at(s,1),at(s,0))),e));q(at(s,x0,.15),at(b,x1,.15),at(b,x1+.001,.02),at(s,x0+.001,.02),conc,5)};
   if(s<4028)wall(edge,e2,1);if(s>=3690&&s<4010)wall(back,s+3<3780?mix(-10,-120,sm(3690,3780,s+3)):-120,1);if(pier&&s<4028)wall(-10.4,-10.4,-1);
   // rails
   if(s>=560&&s<4020&&!lr&&!(s>=1195&&s<1640)&&!(s>1684&&s<1846)&&!(s>2960&&s<3322)){
    if(s<3320)rail(s,b,r0+wr-.25,r1+wr2-.25);else parapet(s,b,10.1,1)
   }
   if(s>=3320&&s<4128)parapet(s,b,-10.1,-1);if(s>=4020&&s<4128)parapet(s,b,10.1,1);if(s>=4028&&s<4132){wall(10.4,10.4,1);wall(-10.4,-10.4,-1)}
   if(s>=3330&&s<3780&&0)rail(s,b,-10,-10)
  }
 }
 const UV4=[0,0,1,1];
 // a second dice for detail that is only drawn in the last pass, so both passes place the same things
 let sd2=9;const rn2=()=>((sd2=Math.imul(1103515245,sd2)+12345|0)>>>0)/4294967296;const pick2=a=>a[floor(rn2()*a.length)%a.length];
 function rail(s,b,x,x2){
  post(at(s,x,.15),at(s,x,1.28),.05,green,5,.04);post(at(s,x,1.28),at(s,x,1.38),.075,green,5,.02);
  for(const [z,r] of [[1.2,.035],[.82,.018],[.5,.018]])post(at(s,x,z),at(b,x2,z),r,green,4)
 }
 function parapet(s,b,x,e){
  const c=[.42,.40,.37],o=e*.38;
  q(at(s,x,.95),at(b,x,.95),at(b,x,.15),at(s,x,.15),c,14,UV4,mul(unit(sub(at(s,1),at(s,0))),-e));
  q(at(b,x,.95),at(b,x+o,.95),at(s,x+o,.95),at(s,x,.95),mul(c,1.2),5,UV4,up);
  q(at(s,x+o,.95),at(b,x+o,.95),at(b,x+o,.1),at(s,x+o,.1),c,14,UV4,mul(unit(sub(at(s,1),at(s,0))),e));
  if(round(s)%9===0){const a=at(s,x-e*.04,.5);q(add(a,[0,0,.09]),add(at(s+.35,x-e*.04,.5),[0,0,.09]),at(s+.35,x-e*.04,.41),at(s,x-e*.04,.41),e<0?[2.2,1.4,.3]:[1.9,1.9,1.8],8)}
 }
 // ---------- street furniture ----------
 function acorn(s,x,e,h=5.4){ // downtown: fluted standard, two lanterns
  shadow(frame(s,x,1),-.3,.3,-.3,.3,.5,.165);
  post(at(s,x,.15),at(s,x,.5),.26,iron,8,.2);post(at(s,x,.5),at(s,x,1.3),.16,iron,8,.11);post(at(s,x,1.3),at(s,x,h),.085,iron,7,.065);
  post(at(s,x-.75,h-.15),at(s,x+.75,h-.15),.04,iron,5);post(at(s,x,h),at(s,x,h+.5),.07,iron,5,.01);
  for(const o of [-.75,.75]){post(at(s,x+o,h-.15),at(s,x+o,h+.02),.09,iron,6,.14);post(at(s,x+o,h+.02),at(s,x+o,h+.5),.14,[1.9,1.45,.85],7,.2,7,true);post(at(s,x+o,h+.5),at(s,x+o,h+.78),.24,iron,7,.02)}
  light(at(s,x,h+.1),mul(WARM,1.25),7.5,{size:1.7,hc:[.85,.52,.24]})
 }
 function globes(s,x,h=6.2){ // the old waterfront standard: one tall globe over two low ones
  shadow(frame(s,x,1),-.4,.4,-.4,.4,.5,.165);
  post(at(s,x,.15),at(s,x,.75),.34,iron,8,.24);post(at(s,x,.75),at(s,x,1.0),.28,iron,8,.15);post(at(s,x,1.0),at(s,x,h-.9),.12,iron,8,.075);
  post(at(s,x,h-.9),at(s,x,h),.06,iron,6);
  for(const [o,z] of [[-.7,h-.75],[.7,h-.75],[0,h]]){if(o){post(at(s,x,h-1.35),at(s,x+o,h-1.05),.035,iron,4);post(at(s,x+o,h-1.05),at(s,x+o,z),.05,iron,5,.1)}
   post(at(s,x+o,z),at(s,x+o,z+.16),.12,[2,1.6,1.0],8,.23,7,true);post(at(s,x+o,z+.16),at(s,x+o,z+.34),.23,[2.1,1.7,1.1],8,.21,7,true);post(at(s,x+o,z+.34),at(s,x+o,z+.48),.21,[1.9,1.45,.9],8,.06,7,true);post(at(s,x+o,z+.48),at(s,x+o,z+.62),.05,iron,5,.01)}
  light(at(s,x,h-.2),mul(WARM,1.5),8.5,{size:2.3,hc:[.95,.60,.29]})
 }
 function cobra(s,x,dir,h=9.4,col=SOD,arm=2.6){
  post(at(s,x,.12),at(s,x,h),.11,steel,6,.07);post(at(s,x,h),at(s,x+dir*arm,h+.45),.045,steel,5);const o=at(s,x+dir*arm,h+.36);
  post(at(s,x+dir*(arm-.5),h+.42),at(s,x+dir*(arm+.35),h+.46),.13,steel,6,.11);em(at(s+.22,x+dir*(arm-.4),h+.30),at(s+.22,x+dir*(arm+.3),h+.34),at(s-.22,x+dir*(arm+.3),h+.34),at(s-.22,x+dir*(arm-.4),h+.30),mul(col,1.7));
  light(o,mul(col,1.5),10.5,{size:2.5,hc:mul(col,.72)})
 }
 function twin(s,x,h=8.2){ // seawall: slim double-arm lamps, cool white
  post(at(s,x,.1),at(s,x,h),.10,steel,6,.06);for(const d of [-1,1]){post(at(s,x,h-.3),at(s,x+d*1.7,h+.2),.035,steel,4);em(at(s+.16,x+d*1.2-.35,h+.12),at(s+.16,x+d*1.2+.5,h+.2),at(s-.16,x+d*1.2+.5,h+.2),at(s-.16,x+d*1.2-.35,h+.12),[2.2,2.4,2.6])}
  light(at(s,x,h+.1),mul(COOL,2.5),13,{size:2.3,hc:[.62,.76,.92]})
 }
 function palm(s,x,h=8.5,lit=true){
  const b=at(s,x,.14),lean=[(rnd()-.5)*.5,(rnd()-.5)*.5,0],top=add(b,[lean[0],lean[1],h]),ph=rnd()*TAU;
  shadow(frame(s,x,1),-.7,.7,-.7,.7,.75,.165);
  const pts=[0,.3,.65,.88,1].map(t=>add(lerp(b,top,t),mul(lean,-.5*sin(t*PI)))),R=[.44,.33,.31,.36,.6];
  for(let i=0;i<4;i++)post(pts[i],pts[i+1],R[i],[.42,.33,.25],8,R[i+1],16);
  if(lit)light(at(s,x+(x>0?-.9:.9),.5),[.75,.52,.24],4.5,{size:0});
  if(!K.pass){for(let i=0;i<38*2;i++)rnd();return}
  const L0=shade(add(top,[0,0,-1.2]),null),uv=SG.frond,um=(uv[0]+uv[2])/2;
  for(let i=0;i<38;i++){
   const ring=i/38,az=ph+i*2.39996+rnd()*.3,el=1.35-2.0*ring,len=3.1+rnd()*.7;let p=top.slice(),a=el;const dir=[sin(az),cos(az),0],side=[cos(az),-sin(az),0],seg=5;
   const droop=.28+.26*(1-ring);let prev=null;
   for(let j=0;j<=seg;j++){
    const t=j/seg,w=.16+.52*sin(min(1,t*1.2+.1)*2.7),n=[-dir[0]*sin(a),-dir[1]*sin(a),cos(a)];
    const l=add(add(p,mul(side,-w)),mul(n,-w*.45)),r=add(add(p,mul(side,w)),mul(n,-w*.45));
    const g=(.75+.45*max(0,-n[2]*.2+.5))*(.8+.35*t);const c=[L0[0]*2.1*g+.018,L0[1]*2.2*g+.03,L0[2]*1.7*g+.03],cur={p:p.slice(),l,r,c,v:mix(uv[3],uv[1],t)};
    if(prev){raw(K.cur.o,cur.l,cur.p,prev.p,prev.l,null,3,[uv[0],cur.v,um,prev.v],[cur.c,cur.c,prev.c,prev.c]);raw(K.cur.o,cur.p,cur.r,prev.r,prev.p,null,3,[um,cur.v,uv[2],prev.v],[cur.c,cur.c,prev.c,prev.c])}
    prev=cur;const st=len/seg;p=add(p,[dir[0]*cos(a)*st,dir[1]*cos(a)*st,sin(a)*st]);a-=droop*(.6+t)
   }}
 }
 // painted trees from the approved Ridge Gate sheet: crossed cards, two or three to a tree
 function tree(p,h,w,uv,c=[.5,.6,.55],kk=2){if(!K.pass)return;const L=shade(add(p,[0,0,2.5]),null),k=tint(mul(c,1.9),L).map((v,i)=>v+[.028,.036,.045][i]);
  for(let i=0;i<3;i++){const a=i*PI/3+p[0],u=[cos(a)*w,sin(a)*w,0];raw(K.cur.o,add(sub(p,u),[0,0,h]),add(add(p,u),[0,0,h]),add(p,u),sub(p,u),null,kk,uv,[mul(k,.8),mul(k,.8),mul(k,1.15),mul(k,1.15)])}}
 const TALL=[.01,.0,.46,1],BROAD=[.57,0,.92,.609],FERN=[.48,.61,.99,1];
 function sign(s,x,z,w,h,name,e=0,o={}){ // e 0: square to the road
  const uv=SG[name],A=e?[at(s-e*w/2*-1,x,z+h),at(s+e*w/2*-1,x,z+h),at(s+e*w/2*-1,x,z),at(s-e*w/2*-1,x,z)]:[at(s,x-w/2,z+h),at(s,x+w/2,z+h),at(s,x+w/2,z),at(s,x-w/2,z)];
  if(o.lit)em(...A,mul([1,1,1],o.lit),o.k||9,uv);else q(...A,o.c||[1.5,1.5,1.5],6,uv);
  if(!o.open&&!e){const B=A.map((p,i)=>at(s+.05,[x-w/2,x+w/2,x+w/2,x-w/2][i],[z+h,z+h,z,z][i]));q(B[1],B[0],B[3],B[2],[.1,.1,.1])}
 }
 const lsign=(L,a,v,w,ww,hh,name,lit=1.25,o={})=>{const A=[L(a-ww/2,v,w+hh),L(a+ww/2,v,w+hh),L(a+ww/2,v,w),L(a-ww/2,v,w)];lit?em(...A,mul([1,1,1],lit),o.k||9,SG[name]):q(...A,o.c||[1.4,1.4,1.4],6,SG[name])};
 // sign that stands out from a wall and is read by traffic
 function blade(L,a,w,ww,hh,name,col,lit=1.3){const e=L.e,v0=-.35-ww;for(const d of [-.09,.09]){const A=L(a+d,v0,w+hh),B=L(a+d,v0+ww,w+hh),C=L(a+d,v0+ww,w),D=L(a+d,v0,w),flipd=d<0;em(...(flipd?[B,A,D,C]:[A,B,C,D]),mul([1,1,1],lit),9,SG[name])}
  post(L(a,0,w+hh-.1),L(a,v0,w+hh-.1),.03,iron,4);post(L(a,0,w+.1),L(a,v0,w+.1),.03,iron,4);
  light(L(a,v0+ww/2,w+hh/2),mul(col,.8),5.5,{size:max(ww,hh)*.9,hc:mul(col,.28)})}
 function parked(s,x,mesh,dir=1,paint){const P=paint||pick([PAINTS.silver,PAINTS.black,[.5,.5,.48],[.02,.035,.09],PAINTS.grey,[.16,.02,.035],PAINTS.green,[.3,.29,.26]]);
  if(K.pass){const yaw=(rnd()-.5)*.03,M=dir>0?surface(s,x,yaw):mm(tr(at(s,x)),rz(PI-heading(s)-yaw));parkedCars.push({s,M,mesh,paint:P})}else rnd();
  const h=heading(s);shadow(sub2(frame(s,x,1),0,0),-2.3,2.3,-.85,.85,.86,.03)}
 const bench=(s,x,e)=>{const L=frame(s,x,e);shadow(L,-.9,.9,-.2,.4,.5,.165);for(const v of [0,.16,.32])box(L,-.9,.9,v,v+.12,.55,.6,wood,19);for(const z of [.75,.95])box(L,-.9,.9,.45,.5,z,z+.13,wood,19);for(const a of [-.75,.75]){box(L,a-.04,a+.04,0,.46,.15,.56,iron);box(L,a-.04,a+.04,.42,.5,.15,1.08,iron)}};
 const bin=(s,x)=>{post(at(s,x,.15),at(s,x,1.05),.28,green,8,.3);post(at(s,x,1.05),at(s,x,1.2),.33,iron,8,.2);shadow(frame(s,x,1),-.3,.3,-.3,.3,.6,.165)};
 const hydrant=(s,x)=>{const c=[.55,.5,.42];post(at(s,x,.15),at(s,x,.7),.12,c,7,.1);post(at(s,x,.7),at(s,x,.88),.13,c,7,.03);post(at(s,x-.2,.55),at(s,x+.2,.55),.06,c,5)};
 const meter=(s,x)=>{post(at(s,x,.15),at(s,x,1.15),.03,steel,4);post(at(s,x,1.15),at(s,x,1.5),.085,steel,6,.07)};
 function signals(s,x,e){ // mast arm with two heads, green for the race
  post(at(s,x,.1),at(s,x,6.6),.12,iron,7,.08);post(at(s,x,6.1),at(s,x-e*6.6,6.45),.06,iron,5);
  for(const [o,z] of [[3.4,6.1],[6.3,6.2],[-.0,3.2]]){const p=x-e*o;box(frame(s,p,1),-.16,.16,-.2,.2,z-1.1,z,[.035,.035,.04]);const L=(dz,c)=>em(at(s-.18,p-.12,z-dz+.12),at(s-.18,p+.12,z-dz+.12),at(s-.18,p+.12,z-dz-.12),at(s-.18,p-.12,z-dz-.12),c);L(.2,[.12,.01,.01]);L(.54,[.1,.06,.01]);L(.88,[.25,2.4,1.1]);light(at(s-.3,p,z-.88),[.05,.6,.28],4,{size:1.3,hc:[.06,.62,.30]})}
  sign(s-.06,x-e*4.9,6.42,1.9,.38,'street1',0,{c:[1.8,1.8,1.8]})
 }
 // ---------- buildings ----------
 const ST={
  glass:{L:0,bay:4.4,fl:3.9,c:[[.5,.55,.62],[.36,.42,.46],[.55,.5,.44]],base:'lobby',crown:'mech',fin:1},
  ribbon:{L:1,bay:5.2,fl:3.8,c:[[.62,.6,.56],[.5,.47,.43],[.55,.42,.34]],base:'lobby',crown:'mech',pier:1},
  brick:{L:2,bay:3.4,fl:3.5,c:[[.72,.66,.6],[.62,.5,.42],[.8,.72,.62]],base:'shop',crown:'cornice',esc:1},
  stone:{L:3,bay:3.7,fl:3.9,c:[[.66,.62,.55],[.56,.53,.5],[.7,.62,.5]],base:'shop',crown:'cornice',pier:1},
  ware:{L:4,bay:4.8,fl:4.4,c:[[.7,.62,.56],[.55,.5,.46]],base:'shutter',crown:'parapet',pier:1},
  flats:{L:5,bay:4.2,fl:3.2,c:[[.62,.6,.55],[.6,.5,.42],[.46,.52,.52]],base:'shop',crown:'cornice'},
  garage:{L:6,bay:6,fl:3.2,c:[[.55,.54,.51]],base:'blank',crown:'parapet'}};
 const SHOPS=['bar','diner','gallery','lobby','shutter','shop'];
 const glowOf={bar:[1.1,.6,.22],diner:[.95,.95,.85],gallery:[1.05,.95,.75],lobby:[1.1,.75,.35],shutter:null,seafood:[.62,.95,.95],chowder:[1.1,.62,.28],chandler:[.95,.68,.35],market2:[1.1,.75,.38]};
 function bldg(L,a0,a1,dep,floors,name,o={}){
  const t=ST[name],w=a1-a0,c=o.c||pick(t.c),gh=o.gh||5,H=gh+floors*t.fl,nb=max(1,round(w/t.bay)),bw=w/nb,u0=floor(rnd()*300)*2,vo=floor(rnd()*300)*2,d=min(dep,60),nd=max(1,round(d/t.bay)),set=o.set||0,z0=o.z0||0;
  const wall=(A,B,C,D,n,hi,lo)=>qs(A,B,C,D,c,F(t.L),[u0,vo+hi,u0+n,vo+lo],max(1,min(8,round(n*t.bay/7))),max(1,min(6,round((hi-lo)*t.fl/9))));
  const mid=min(floors,4),lv=f=>gh+f*t.fl;
  for(const [lo,hi] of floors>mid?[[0,mid],[mid,floors]]:[[0,floors]]){
   wall(L(a0,0,lv(hi)),L(a1,0,lv(hi)),L(a1,0,lv(lo)),L(a0,0,lv(lo)),nb,hi,lo);
   wall(L(a0,d,lv(hi)),L(a0,0,lv(hi)),L(a0,0,lv(lo)),L(a0,d,lv(lo)),nd,hi,lo);wall(L(a1,0,lv(hi)),L(a1,d,lv(hi)),L(a1,d,lv(lo)),L(a1,0,lv(lo)),nd,hi,lo)}
  q(L(a0,d,H),L(a1,d,H),L(a1,0,H),L(a0,0,H),[.10,.10,.11],5);q(L(a1,d,H),L(a0,d,H),L(a0,d,0),L(a1,d,0),mul(c,.5),F(8),[0,H/4,w/4,0]);
  // ground floor
  const trim=mul(c,1.08),dark=mul(c,.55);
  q(L(a0,d,gh),L(a0,0,gh),L(a0,0,0),L(a0,d,0),dark,F(10),[0,1,d/6,0]);q(L(a1,0,gh),L(a1,d,gh),L(a1,d,0),L(a1,0,0),dark,F(10),[0,1,d/6,0]);
  const base=o.base||t.base,ng=max(1,round(w/7)),gw=w/ng;
  for(let i=0;i<ng;i++){
   const a=a0+i*gw,kind=o.shops?o.shops[i%o.shops.length]:base==='lobby'?(rnd()<.6?'lobby':'gallery'):base==='shutter'?(rnd()<.6?'shutter':'gallery'):base==='blank'?'shutter':pick(['bar','diner','gallery','shutter','lobby','shutter','gallery']);
   box(L,a-.35,a+.35,-.14,.4,0,gh,trim,8,{no:'b'});
   const gl=glowOf[kind];qs(L(a+.35,.3,gh-.85),L(a+gw-.35,.3,gh-.85),L(a+gw-.35,.3,.12),L(a+.35,.3,.12),[1.45,1.45,1.45],20,SG[kind],2,1);
   box(L,a+.35,a+gw-.35,.02,.3,.0,.14,dark);
   if(gl)light(L(a+gw/2,-1.3,2.1),mul(gl,.62),5.2,{size:0});
   if(kind!=='shutter'&&kind!=='lobby'&&rnd()<.6&&!o.noawn){const k=pick([[.35,.06,.05],[.05,.16,.12],[.07,.09,.2],[.45,.36,.22]]),A=a+.5,B=a+gw-.5;
    q(L(A,.0,3.7),L(B,.0,3.7),L(B,-1.5,2.95),L(A,-1.5,2.95),k,21,[0,0,round(gw*2),1]);q(L(A,-1.5,2.95),L(B,-1.5,2.95),L(B,-1.5,2.68),L(A,-1.5,2.68),mul(k,1.1),21,[0,0,round(gw*2),1]);
    q(L(B,-1.5,2.95),L(A,-1.5,2.95),L(A,0,3.7),L(B,0,3.7),mul(k,.4));}
  }
  box(L,a1-.35,a1+.02,-.14,.4,0,gh,trim,8,{no:'b'});
  box(L,a0-.02,a1+.02,-.2,.35,gh-.9,gh-.1,trim,8,{no:'b',cut:9});box(L,a0-.1,a1+.1,-.38,.1,gh-.1,gh+.18,mul(trim,1.1),8,{no:'b',cut:9});
  // relief over the flat sheet
  if(t.pier)for(let i=0;i<=nb;i+=w>26?2:1)box(L,a0+i*bw-.28,a0+i*bw+.28,-.32,.02,gh+.18,H,trim,8,{no:'bu',cut:14});
  if(t.fin)for(let i=0;i<=nb;i++)box(L,a0+i*bw-.07,a0+i*bw+.07,-.28,.02,gh+.18,H,mul(steel,.8),8,{no:'bu',cut:16});
  if(t.esc&&floors>2&&floors<9&&rnd()<.75){const ax=a0+w*(.25+.5*rnd());for(let f=1;f<floors;f++){const z=lv(f)+.2;box(L,ax-1.7,ax+1.7,-1.15,0,z,z+.07,iron);for(const r of [.5,.95])box(L,ax-1.7,ax+1.7,-1.17,-1.12,z+r,z+r+.04,iron);for(const e of [-1.7,-.6,.6,1.7])box(L,ax+e-.02,ax+e+.02,-1.17,-1.12,z,z+1,iron);if(f<floors-1)for(const v of [-.9,-.35])post(L(ax-1.2*(f%2?1:-1),v,z),L(ax+1.2*(f%2?1:-1),v,z+t.fl),.03,iron,4)}}
  // the top
  if(t.crown==='cornice'){box(L,a0-.45,a1+.45,-.7,.3,H-.1,H+.35,trim,8,{no:'b',cut:10});box(L,a0-.3,a1+.3,-.42,.3,H-.75,H-.1,mul(trim,.85),8,{no:'b',cut:10});if(H<34)for(let a=a0+.3;a<a1;a+=.95)box(L,a,a+.4,-.62,-.4,H-.5,H-.1,trim,8,{no:'bt'});box(L,a0,a1,0,.3,H+.35,H+1.1,c)}
  else{box(L,a0-.06,a1+.06,-.1,.3,H,H+1.2,mul(trim,.9),8,{cut:14});box(L,a0-.06,a0+.3,.3,d,H,H+1.2,mul(trim,.8));box(L,a1-.3,a1+.06,.3,d,H,H+1.2,mul(trim,.8))}
  if(t.crown==='mech'){box(L,a0+w*.22,a1-w*.22,d*.25,d*.8,H,H+4.2,[.16,.17,.19],21,{uv:[0,0,30,1]});if(H>45){post(L(a0+w*.4,d*.5,H+4),L(a0+w*.4,d*.5,H+15),.16,steel,5,.04);light(L(a0+w*.4,d*.5,H+15),RED,3,{size:2,hc:[.95,.07,.04]})}}
  else if(H<40){if(rnd()<.55){const x=a0+w*(.3+.4*rnd()),y=d*.5;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(L(x+i,y+j,H),L(x+i*.8,y+j*.8,H+3),.07,iron,4);post(L(x,y,H+3),L(x,y,H+6),1.5,wood,10,1.45,19);post(L(x,y,H+6),L(x,y,H+7.2),1.6,[.16,.12,.1],10,.06)}
   for(let i=0;i<3;i++){const x=a0+w*(.15+.7*rnd()),y=d*(.3+.5*rnd());box(L,x-.9,x+.9,y-.9,y+.9,H,H+1+rnd(),[.3,.31,.32])}}
  return H
 }
 // a run of different buildings along one side, each tried against the road and its neighbours
 function row(s0,s1,x,e,kinds,o={}){
  let s=s0;const X=typeof x==='function'?x:()=>x;
  while(s<s1){
   setS(s);const k=pick(kinds),w=(o.w||[14,30]).reduce((a,b)=>a+(b-a)*rnd()),dep=(o.d||[16,26]).reduce((a,b)=>a+(b-a)*rnd()),fl=round((o.f||[3,7]).reduce((a,b)=>a+(b-a)*rnd()*rnd())),L=frame(s+w/2,X(s+w/2),e);
   if(plot(L,-w/2,w/2,0,dep,abs(X(s+w/2))-1.6)){const H=bldg(L,-w/2,w/2,dep,fl,k,o);if(o.on)o.on(L,w,H,s+w/2);for(const d of [-1,1]){light(L(d*(w/2+1.7),4.5,3.6),mul(SOD,1.1),6.5,{size:0});light(L(d*(w/2+2.2),8,8.5),mul(WARM,.7),7,{size:0})}s+=w+(rnd()<(o.gap||0)?3+rnd()*5:.4)}else s+=3
  }}
 // ---------- 1. outside Altair ----------
 // Marlowe Street, Altair's block: the houses of Keep Up's arrival (../keep-up/city.js ctyAltair) and of the street on foot (../../altair-street),
 // in that street's y (s = y - 21.5, world.js ALTAIR). Frames R (Altair's side) and V (over the way) give a = -y and a = y, v into the house, w up.
 function marlowe(){
  const R=frame(-21.5,14.1,1),V=frame(-21.5,-14.1,-1),blk=[.02,.021,.025],gun=[.035,.037,.044],brz=[.12,.085,.055],AZ=[.22,.5,2.1],DEEP=[.16,.32,1],WH=[1,.86,.66],CO=[.66,.8,1],m=-25.5;
  const face=(F,a0,a1,w0,w1,v,c,k=8)=>qs(F(a0,v,w1),F(a1,v,w1),F(a1,v,w0),F(a0,v,w0),c,k,UV4,max(1,round((a1-a0)/2)),max(1,round((w1-w0)/2)));
  const lit=(F,a0,a1,w0,w1,v,c)=>em(F(a0,v,w1),F(a1,v,w1),F(a1,v,w0),F(a0,v,w0),c);
  // a wall at v with openings [a0,a1,w0,w1]
  const pierce=(F,a0,a1,w0,w1,v,holes,c)=>{const xs=[...new Set([a0,a1,...holes.flatMap(h=>[h[0],h[1]])])].sort((p,r)=>p-r);
   for(let i=0;i+1<xs.length;i++){const x0=xs[i],x1=xs[i+1];let z=w0;for(const h of holes.filter(h=>h[0]<=x0&&h[1]>=x1).sort((p,r)=>p[2]-r[2])){if(h[2]>z)face(F,x0,x1,z,h[2],v,c);z=max(z,h[3])}if(w1>z)face(F,x0,x1,z,w1,v,c)}};
  setS(4);reserve(R,-64,-2,0,26);reserve(V,6,64,0,26);
  // --- ALTAIR, y 17.5 to 33.5: a low black house, one line of cobalt ---
  const win=[[-22.4,-19,.95,3.95],[-32,-28.6,.95,3.95]],door=[m-1.5,m+1.5,0,3.5];
  pierce(R,-33.5,-17.5,0,5,0,[door,...win],blk);face(R,-33.5,-17.5,5.2,15.4,0,blk);
  box(R,-33.5,-17.5,-.4,.3,15.4,16.1,[.03,.032,.038]);box(R,-33.5,-17.5,-.2,.1,5,5.22,gun);lit(R,-33.4,-17.6,4.9,5,-.17,AZ);
  for(const a of [-33.5,-17.5])q(R(a,22,16.1),R(a,0,16.1),R(a,0,0),R(a,22,0),blk);q(R(-33.5,22,16.1),R(-17.5,22,16.1),R(-17.5,0,16.1),R(-33.5,0,16.1),[.03,.03,.035],8,UV4,up);
  for(let i=0;i<9;i++){const u=-33.38+i*1.97;box(R,u-.12,u+.12,-.32,0,5.22,15.4,blk,8,{no:'b'})}
  for(let i=0;i<8;i++)for(let f=0;f<3;f++){const u=-18.61-i*1.975,z=6.2+f*3.1,on=(i*7+f*5)%11===0;on?lit(R,u-.3,u+.3,z,z+2.3,-.01,[.04,.09,.36]):face(R,u-.3,u+.3,z,z+2.3,-.01,[.003,.005,.014])}
  // windows: dark glass set back, bronze frames, a thin blue line along the head
  for(const [a,e,lo,hi] of win){face(R,a,e,lo,hi,.28,[.004,.012,.05]);box(R,a,e,0,.28,lo-.05,lo,blk);box(R,a,e,0,.28,hi,hi+.05,blk);for(const u of [a+.03,(a+e)/2,e-.03])box(R,u-.025,u+.025,.2,.28,lo,hi,brz);lit(R,a+.06,e-.06,hi-.15,hi-.07,.19,AZ)}
  for(const [a,e] of [[-33.5,m-1.5],[m+1.5,-17.5]])box(R,a,e,-.05,0,.15,.62,[.03,.032,.04]);
  // the doorway: a recess with coves of blue, a steel frame, two heavy dark leaves with the light escaping round them
  const r=1.6;for(const a of [m-1.6,m+1.5])box(R,a,a+.1,0,r,0,3.5,blk);box(R,m-1.5,m+1.5,0,r,3.5,3.6,[.01,.01,.013]);box(R,m-1.5,m+1.5,0,r,0,.16,[.02,.021,.026]);
  lit(R,m-1.46,m+1.46,.16,.19,.1,AZ);for(const u of [m-1.46,m+1.41])lit(R,u,u+.05,.16,3.49,.3,AZ);
  lit(R,m-1.08,m+1.08,.15,3.1,r-.012,mul(AZ,.8));for(const [a,e,y,z] of [[-1.2,-1.08,.15,3.22],[1.08,1.2,.15,3.22],[-1.2,1.2,3.1,3.22]])box(R,m+a,m+e,r-.1,r,y,z,[.34,.35,.38]);
  for(const e of [-1,1]){const a=min(e*.02,e*1.05),c=max(e*.02,e*1.05);face(R,m+a,m+c,.17,3.08,r-.05,[.005,.008,.022]);lit(R,m+a+.03,m+c-.03,2.6,3.05,r-.055,[.05,.1,.34]);post(R(m+e*.13,r-.13,.95),R(m+e*.13,r-.13,2.25),.022,[.5,.51,.55],5)}
  // the sign, the slim canopy and its three lamps
  face(R,m-1.95,m+1.95,4,4.6,-.03,[.004,.006,.014]);lsign(R,m,-.06,4.02,4.4,.56,'altair',1.9);
  box(R,m-1.85,m+1.85,-1.5,0,3.56,3.68,gun);lit(R,m-1.85,m+1.85,3.57,3.61,-1.52,AZ);for(const u of [-1.2,0,1.2]){em(R(m+u-.07,-.98,3.55),R(m+u+.07,-.98,3.55),R(m+u+.07,-.84,3.55),R(m+u-.07,-.84,3.55),[2.2,1.8,1.3]);halo(R(m+u,-.91,3.5),[.5,.42,.3],.4)}
  light(R(m,-1,4.2),mul(DEEP,1.6),7,{size:2.3,hc:[.1,.28,1]});light(R(m,.8,2.6),mul(DEEP,1.5),3.6,{size:0});light(R(m,-.9,3.2),mul(WH,.9),4.5,{size:0});light(R(m-1,-1.6,2.6),mul(WH,.8),4,{size:0});light(R(m+3,-2.4,2.6),mul(WH,.7),4.5,{size:0});light(R(m,-4.5,1.2),mul(DEEP,.7),7,{size:0});
  // carpet, rope and posts, two clipped cones, the valet's stand and its sign
  q(R(m-1,-2.2,.172),R(m+1,-2.2,.172),R(m+1,0,.172),R(m-1,0,.172),[.012,.03,.17],8,UV4,up);
  const ps=[[m+1.25,-.45],[m+1.25,-2],[m-1.25,-.45],[m-1.25,-2],[m+3.4,-2]];for(const [a,v] of ps){post(R(a,v,.15),R(a,v,.2),.17,[.5,.5,.54],8,.16);post(R(a,v,.2),R(a,v,1.1),.026,[.6,.6,.65],5);post(R(a,v,1.1),R(a,v,1.2),.05,[.7,.7,.75],6,.04)}
  for(const [i,j,g] of [[0,1,.17],[2,3,.17],[1,4,.2]]){const X=R(...ps[i],1.06),Y=R(...ps[j],1.06),pt=t=>{const p=lerp(X,Y,t);p[2]-=g*4*t*(1-t);return p};for(let n=0;n<6;n++)post(pt(n/6),pt((n+1)/6),.026,[.02,.05,.34],4)}
  for(const u of [m+2.35,m-2.35]){box(R,u-.34,u+.34,-.76,-.08,.15,.88,[.025,.027,.034]);post(R(u,-.42,.95),R(u,-.42,2.45),.38,[.03,.075,.045],8,.02)}
  box(R,-28.55,-27.95,-3.65,-3.1,.15,1.25,[.02,.021,.026]);box(R,-28.6,-27.9,-3.7,-3.05,1.25,1.3,[.3,.3,.33]);post(R(-31.2,-3.9,.15),R(-31.2,-3.9,2.6),.035,[.4,.42,.44],5);
  // --- ORIEL & VANE, y 2 to 14.5, and the alley, y 14.5 to 17.5: brick, a red lamp deep inside ---
  setS(-13);bldg(R,-14.5,-2,24,4,'stone',{c:[.6,.55,.46],shops:['gallery','diner'],noawn:1,gh:4.7});lsign(R,-8.3,-.42,3.95,5.6,.7,'oriel',0,{c:[1.2,1.2,1.1]});light(R(-6.7,-1.4,2.3),mul(WH,1.7),10,{size:0});
  setS(-5);face(R,-17.5,-14.5,0,15,16,[.1,.05,.04]);q(R(-17.5,0,.152),R(-14.5,0,.152),R(-14.5,16,.152),R(-17.5,16,.152),[.13,.13,.14],8,UV4,up);light(R(-15.2,7,2.6),[1,.3,.12],8,{size:.9,hc:[1,.3,.12]});light(R(-16,13.5,2.8),[1.4,.75,.3],8,{size:0});
  // --- MARLOWE EXCHANGE, y 33.5 to 50: tall clear glass, a white hall ---
  setS(20);bldg(R,-50,-33.5,26,15,'glass',{c:[.42,.47,.55],shops:['lobby','lobby'],gh:8.2});lsign(R,-41.75,-.44,7.2,8.4,1.05,'exchange',0,{c:[1.1,1.1,1.15]});light(R(-37.5,-1.6,3.2),mul(CO,2.5),10,{size:0});light(R(-46,-1.6,3.2),mul(CO,2.5),10,{size:0});
  // --- PORT AURELIA SAVINGS, y 50 to 64 ---
  setS(35);bldg(R,-64,-50,26,6,'stone',{c:[.68,.62,.52],shops:['lobby','shutter'],noawn:1,gh:6.35});lsign(R,-57,-.42,5.5,8,.4,'savings',0,{c:[1.2,1.2,1.1]});
  // --- over the way: HOTEL CASSIAN, y 6 to 26 ---
  setS(-5);bldg(V,6,26,24,11,'brick',{c:[.62,.3,.24],shops:['bar','lobby','bar'],gh:5.2});blade(V,24.4,6.4,1.3,6.8,'cassian',[1,.13,.3],1.35);light(V(24.4,-2.2,9),[1,.13,.3],13,{size:0});
  box(V,13.6,18.4,-2.3,0,3.3,3.62,[.03,.03,.034]);light(V(16,-1.4,2.9),mul(WH,2.6),9,{size:2.2,hc:WH});
  // --- GALERIE NOCTURNE and the tailor, y 26 to 44, a taller slab behind; glass tower with the lights low, y 44 to 64 ---
  setS(13);bldg(V,26,44,8,1,'stone',{c:[.6,.55,.46],shops:['gallery','gallery','diner'],gh:4.4});lsign(V,30.4,-.42,3.6,4.4,.55,'galerie',0,{c:[1.2,1.2,1.2]});light(V(30.4,-1.2,2.6),mul(WH,1.4),7,{size:0});
  bldg(sub2(V,0,8.2),27,44,20,12,'ribbon',{c:[.36,.37,.38]});
  setS(32);bldg(V,44,64,26,20,'glass',{c:[.3,.34,.4],shops:['lobby','lobby','lobby'],gh:6.6});
  // lamps where that street has them
  for(const y of [4,28,52]){setS(y-21.5);acorn(y-21.5,-kerbL(0)-.7,-1)}for(const y of [15.6,40,60.6]){setS(y-21.5);acorn(y-21.5,kerbR(0)+.7,1)}
  for(const y of [8.6,14.2,19.2,35.2,43.8,49.4,55]){setS(y-21.5);meter(y-21.5,kerbR(0)+.35)}for(const y of [10.5,21,34,46,57]){setS(y-21.5);meter(y-21.5,-kerbL(0)-.35)}
  for(const [y,x] of [[12.6,10.1],[58.2,10.1],[24.6,-10.1]]){setS(y-21.5);bin(y-21.5,x)}setS(30.1);hydrant(30.1,9.9);
 }
 function downtown(){
  marlowe();
  // its neighbours
  row(-150,-21,x=>kerbR(0)+4.6,1,['stone','glass','brick','ribbon'],{f:[5,16],w:[18,30]});
  row(43,104,kerbR(60)+4.7,1,['stone','ribbon','glass'],{f:[6,18],w:[18,28]});row(118,236,kerbR(60)+4.7,1,['brick','stone','glass','flats'],{f:[4,14],w:[16,26]});
  row(-150,-16,-kerbL(0)-4.7,-1,['ribbon','stone','glass'],{f:[6,18],w:[18,28]});
  row(43,104,-kerbL(40)-4.7,-1,['glass','stone','brick'],{f:[6,20],w:[18,28],on:(M,w,H,s)=>{if(s>40&&s<80)blade(M,0,6,1.6,5.2,'parking',[.3,.5,1.2])}});
  row(118,330,-kerbL(170)-4.7,-1,['brick','garage','stone','glass'],{f:[3,12],w:[16,26]});
  // street wall at the top of the hill, so nothing behind the start is empty
  setS(-145);const E=frame(-140,0,1,PI/2);if(plot(E,-46,46,0,24,0.1)||1)bldg(sub2(E,0,0),-46,46,24,14,'stone',{shops:['lobby','gallery','bar']});
  for(let s=-132;s<330;s+=33){const own=s=>s>-26&&s<45;setS(s);if(!own(s))acorn(s,kerbR(s)+.7,1);setS(s+16);if(abs(s+16-110)>10&&!own(s+16))acorn(s+16,-kerbL(s+16)-.7,-1);
   if(s<200){setS(s+8);for(const e of [-1,1]){const x=e*((e>0?kerbR:kerbL)(s+8)+1.1),p=at(s+8,x,.15);if(abs(s+8-20)<46)continue;post(p,add(p,[0,0,3.6]),.1,wood,6,.07,16);tree(add(p,[0,0,2.75]),4.1,2.05,SG.leaf,[.62,.62,.5],3);shadow(frame(s+8,x,1),-.6,.6,-.6,.6,.5,.165);em(at(s+8-.6,x-.6,.165),at(s+8+.6,x-.6,.165),at(s+8+.6,x+.6,.165),at(s+8-.6,x+.6,.165),[.02,.02,.02],8)}}}
  for(const [s,x] of [[62,1],[-60,1],[150,-1],[190,1]]){setS(s);hydrant(s,x*(7+2.5+.5));bin(s+3,x*(7+2.5+.8))}
  for(let s=-120;s<205;s+=6.6){setS(s);for(const e of [-1,1]){const k=(e>0?kerbR:kerbL);if(k(s-3)>9.3&&k(s+3)>9.3){const own=s>-34&&s<80;if(!own)meter(s+3,e*(k(s)+.35));if(rnd()<.62&&!own)parked(s,e*8.25,pick(['saloon','saloon','offroad','taxi']),1)}}}
  setS(100);signals(101,8.0,1);signals(101.2,-8,-1);sign(100,9.4,2.2,1.3,.5,'oneway');
  // valet cars in the drop-off
  parked(-31,8.3,'saloon',1,PAINTS.black);
 }
 // ---------- 2. under the freeway ----------
 const fx=s=>s<380?118*(1-sm(232,352,s)):-150*sm(600,770,s);
 function freeway(){
  const D=(s,x,z)=>Z(s,fx(s)+x,z),W=8.7,soff=[.30,.29,.28],side=[.40,.39,.36];
  for(let s=236;s<768;s+=6){
   setS(s);const b=s+6;
   const bar=(x0,x1,z0,z1,c,k=14)=>{const g=(i,j,l)=>D(i?b:s,j?x1:x0,l?z1:z0),n=unit(sub(at(s,1),at(s,0)));
    q(g(0,0,1),g(1,0,1),g(1,0,0),g(0,0,0),c,k,UV4,mul(n,-1));q(g(1,1,1),g(0,1,1),g(0,1,0),g(1,1,0),c,k,UV4,n);qs(g(0,0,0),g(0,1,0),g(1,1,0),g(1,0,0),c,22,UV4,x1-x0>4?5:1,2,[0,0,-1]);q(g(0,0,1),g(1,0,1),g(1,1,1),g(0,1,1),c,5,UV4,up)};
   for(const z of [7.7,14.6]){
    bar(-W,W,z+.75,z+1.2,soff);for(const x of [-6.3,-2.2,2.2,6.3])bar(x-.35,x+.35,z-.15,z+.75,mul(soff,1.1));
    bar(-W-.1,-W+.25,z+1.2,z+2.1,side);bar(W-.25,W+.1,z+1.2,z+2.1,side);
    for(const x of [-W+.05,W-.05])post(D(s,x,z+2.45),D(b,x,z+2.45),.05,steel,4)
   }
   if((s-236)%24===0){
    const f=fx(s),L=frame(s,0,1),h=height(s),cl=x=>abs(x)<9.5?(x<0?-9.5:9.5):x,xs=[cl(f-9.4),cl(f+9.4)];if(xs[0]===xs[1])xs[0]=f<0?f-9.4:-9.5;
    for(const x of xs){
     box(L,-.8,.8,x-.8,x+.8,-h,14.6-h,[.42,.41,.38],14,{cut:2.6});box(L,-1.05,1.05,x-1.05,x+1.05,-h,.5-h+.1,conc,14);
     shadow(L,-1.2,1.2,x-1.2,x+1.2,.75,.16);
     if(abs(x)<13){const e=sign0(x);qs(L(e>0?.82:.82,x-.82*1,2.6),L(-.82,x-.82,2.6),L(-.82,x-.82,.7),L(.82,x-.82,.7),[.8,.8,.8],6,SG.stripe,1,2);for(const a of [-.83])q(L(a,x+.8,2.6),L(a,x-.8,2.6),L(a,x-.8,.7),L(a,x+.8,.7),[.8,.8,.8],6,SG.stripe);q(L(.83,x-.8,2.6),L(.83,x+.8,2.6),L(.83,x+.8,.7),L(.83,x-.8,.7),[.8,.8,.8],6,SG.stripe)}
    }
    const lo=min(xs[0],f-8.7)-1,hi=max(xs[1],f+8.7)+1;for(const z of [6.2,13.1])box(L,-.75,.75,lo,hi,z-h,z+1.5-h,[.42,.41,.38],14,{cut:5});
   }
   if((s-236)%24===12){
    for(const x of [-4.1,4.1]){const p=D(s,x,7.5);em(D(s+.9,x-.18,7.46),D(s+.9,x+.18,7.46),D(s-.9,x+.18,7.46),D(s-.9,x-.18,7.46),[2.4,1.5,.62]);box(frame(s,fx(s)+x,1),-1,1,-.25,.25,7.48-height(s),7.6-height(s),iron);light(p,mul(SOD,1.7),9.5,{size:1.9,hc:[.8,.44,.17]})}
    light(D(s,0,14.1),mul(SOD,.7),9,{size:0});for(const x of [-6,6]){em(D(s+.6,x-.12,14.3),D(s+.6,x+.12,14.3),D(s-.6,x+.12,14.3),D(s-.6,x-.12,14.3),[2.2,1.4,.6]);halo(D(s,x,14.2),[.6,.34,.14],1.6)}
    for(const x of [-8.9,8.9]){post(D(s,x,16.4),D(s,x,23),.09,steel,5);post(D(s,x,23),D(s,x*.8,23.4),.05,steel,4);halo(D(s,x*.8,23.2),[.75,.42,.16],2.2)}
   }
   const on=abs(fx(s))>13;if(on)reserve(frame(s+3,fx(s+3),1),-3.2,3.2,-9.5,9.5);else if(!on){reserve(frame(s+3,-500,1),-1,1,0,1)}
  }
  // overhead signs hung from the first bents
  for(const [s,n,x,w] of [[356,'gMarina',3.4,4.6],[356,'gBridge',-3.2,5]]){setS(s-1.2);sign(s-1.2,x,4.95,w,w*.43,n,0,{c:[2.6,2.6,2.6]});for(const d of [-1.5,1.5])post(at(s-1.1,x+d,4.95),at(s-1.1,x+d,7.4),.05,steel,4);light(at(s-3.2,x,4.6),[.6,.6,.5],3.4,{size:0})}
  // yards and warehouses either side, seen between the columns
  row(330,560,23,1,['ware','ware','garage'],{f:[1,3],w:[22,40],d:[18,24],gap:.4,on:(M,w,H)=>{if(rnd()<.6){const a=-w*.2,p=M(a,-.5,4.3);post(M(a,0,4.5),M(a,-.7,4.6),.04,iron,4);post(M(a,-.7,4.6),M(a,-.7,4.35),.22,iron,8,.28);light(M(a,-.75,4.2),[1,.62,.28],6,{size:1.5,hc:[.7,.4,.16]})}}});
  row(335,640,-24,-1,['ware','brick','garage','ware'],{f:[1,4],w:[22,38],d:[18,26],gap:.5,on:(M,w,H)=>{if(rnd()<.5)light(M(0,-1,4.4),[.95,.6,.28],6,{size:1.5,hc:[.7,.42,.18]})}});
  for(let s=362;s<600;s+=8){setS(s);for(const e of [-1,1]){if((s-236)%24<4||(s-236)%24>20)continue;if(rnd()<.5)parked(s,e*(12.4+rnd()),pick(['saloon','offroad','saloon','taxi']),rnd()<.5?1:-1)}}
  for(let s=345;s<640;s+=6){setS(s);const x=-16.5,y=19.2;if(s%24){post(at(s,x,.1),at(s,x,2.5),.04,steel,4);post(at(s,x,2.45),at(s+6,x,2.45),.025,steel,4);post(at(s,x,1.3),at(s+6,x,1.3),.015,steel,3)}if(s<545){post(at(s,y,.1),at(s,y,2.5),.04,steel,4);post(at(s,y,2.45),at(s+6,y,2.45),.025,steel,4)}}
  setS(470);{const M=frame(560,16.4,1);for(const z of [0])0}
 }
 const sign0=x=>x<0?-1:1;
 // ---------- 3. the boulevard: palms, lamps, tracks, wires ----------
 function boulevard(){
  for(let s=664,i=0;s<1180;s+=14,i++){setS(s);
   if(i%2){globes(s,-7.75);globes(s+3.5,kerbR(s)+1.2)}
   else{palm(s,-7.75,8+rnd()*2.4);palm(s+3.5,kerbR(s)+1.2,7.6+rnd()*2.4)}
   if(i%2===0)palm(s+7,-16.1,7.5+rnd()*2,false)}
  for(let s=675;s<1180;s+=28){setS(s);bench(s,12.2,1);if(s%56<28)bin(s+3,12.4)}
  // the opposite carriageway's own lamps
  for(let s=660;s<2170;s+=42){setS(s);if(!crossing(s))cobra(s,-28.2,1)}
  // trackside: steel poles with bracket arms, contact wires
  for(let s=650;s<2170;s+=30){setS(s);if(crossing(s))continue;post(at(s,TRK,.15),at(s,TRK,7.2),.1,green,7,.07);post(at(s,TRK,7.2),at(s,TRK,7.5),.12,green,6,.02);post(at(s,TRK-2.6,6.3),at(s,TRK+2.6,6.3),.035,green,4);for(const d of [-1,1])post(at(s,TRK,7),at(s,TRK+d*2.3,6.32),.018,green,3)}
  for(let s=650;s<2160;s+=10){setS(s);for(const d of [-1.75,1.75])post(at(s,TRK+d,5.75+.09*cos((s-650)/30*TAU)),at(s+10,TRK+d,5.75+.09*cos((s-640)/30*TAU)),.013,[.05,.05,.055],3)}
  // the city side
  row(780,1162,-32.4,-1,['glass','ribbon','stone','brick','glass','flats'],{f:[4,20],w:[20,38],d:[20,28],gap:.15,on:(M,w,H,s)=>{if(H<30&&rnd()<.5&&w>18)board(M,0,H+1.1,pick(['bill1','bill2']));if(rnd()<.35)blade(M,-w*.3,7,1.5,4.6,pick(['cocktail','hotel','parking']),pick([[1,.3,.9],[1.2,.3,.2],[.3,.5,1.2]]))}});
  row(1180,1640,-32.4,-1,['ware','brick','ribbon','garage','stone','brick'],{f:[3,14],w:[20,38],d:[20,28],gap:.2,on:(M,w,H,s)=>{if(H<26&&rnd()<.45&&w>18)board(M,0,H+1.1,pick(['bill1','bill2']))}});
  row(1652,2168,-32.4,-1,['stone','glass','ribbon','stone','brick'],{f:[6,24],w:[22,40],d:[20,30],gap:.12,on:(M,w,H,s)=>{if(rnd()<.3)blade(M,w*.3,7,1.5,4.6,pick(['cocktail','hotel']),pick([[1,.3,.9],[1.2,.3,.2]]))}});
  for(let s=690;s<2160;s+=13){setS(s);if(rnd()<.3&&!crossing(s)&&!crossing(s+6)&&!crossing(s-6))parked(s,-26.2,pick(['saloon','offroad','taxi','saloon']),-1)}
  for(const s of [1162,1637]){setS(s);signals(s,8,1);signals(s+.2,-8,-1);sign(s-2,-8.2,2,1.4,.55,'oneway')}
  setS(905);chevrons(905,1120,-1);chevrons(1270,1460,1);chevrons(1900,2080,1);
 }
 function chevrons(a,b,e){for(let s=a;s<b;s+=24){setS(s);const x=e*(e>0?kerbR(s)+.5:7.5);post(at(s,x,.1),at(s,x,2.4),.04,steel,4);sign(s-.05,x,1.5,.75,.94,'chev',0,{c:[2.2,2.2,2.2]});if(e<0&&K.pass){const uv=SG.chev;q(at(s-.07,x-.375,2.44),at(s-.07,x+.375,2.44),at(s-.07,x+.375,1.5),at(s-.07,x-.375,1.5),[2.2,2.2,2.2],6,[uv[2],uv[1],uv[0],uv[3]])}else if(e>0)0}}
 function board(M,a,z,name){for(const d of [-5,0,5]){post(M(a+d,3,z-1.1),M(a+d,3,z+6),.09,iron,4);post(M(a+d,7,z-1.1),M(a+d,3,z+5),.07,iron,4)}box(M,a-6.6,a+6.6,2.6,2.9,z+.8,z+6.6,iron);const A=[M(a-6.3,2.55,z+6.4),M(a+6.3,2.55,z+6.4),M(a+6.3,2.55,z+1),M(a-6.3,2.55,z+1)];em(...A,[.95,.95,.95],9,SG[name]);for(const d of [-4,0,4]){post(M(a+d,2.6,z+.7),M(a+d,1.4,z+.5),.03,iron,4);halo(M(a+d,1.5,z+.8),[.5,.45,.35],.8)}light(M(a,-1,z+3),[.5,.4,.35],7,{size:0})}
 // ---------- 4. pier row ----------
 function pierShed(s,n,o={}){
  setS(s);const X=kerbR(s)+8.2,L=frame(s,X,1),w=17,H=12.5,R=5.2,sp=3.2,c=o.c||cream,tr=mul(c,1.18),lampc=n===13?[.35,1.1,.62]:WARM;
  // front wall around the great arch
  const arch=i=>{const t=PI*(1-i/16);return [R*cos(t),sp+R*sin(t)]};
  for(let i=0;i<16;i++){const [a,z]=arch(i),[b,y]=arch(i+1);q(L(a,0,H),L(b,0,H),L(b,0,y),L(a,0,z),c,F(10),[a/6,H/6,b/6,0]);q(L(a,0,z),L(b,0,y),L(b,1.1,y),L(a,1.1,z),mul(c,.9),5);
   const m=1.13,e=p=>[p[0]*m,sp+(p[1]-sp)*m],[a2,z2]=e([a,z]),[b2,y2]=e([b,y]);q(L(a2,-.14,z2),L(b2,-.14,y2),L(b,-.14,y),L(a,-.14,z),mul(tr,i%2?1:.86),8)}
  for(const e of [-1,1]){const A=e<0?-w:R,B=e<0?-R:w;qs(L(A,0,H),L(B,0,H),L(B,0,0),L(A,0,0),c,F(10),[A/6,H/6,B/6,0],4,4);const j=e*R;q(L(j,e<0?0:1.1,sp),L(j,e<0?1.1:0,sp),L(j,e<0?1.1:0,0),L(j,e<0?0:1.1,0),mul(c,.9),5);
   // side bays: tall window over a door, flanked by pilasters
   for(const a of [e*7.1,e*11.2,e*15.9])box(L,a-.5,a+.5,-.42,0,.15,H-.9,tr,8,{no:'b',cut:3});
   for(const a of [e*9.15,e*13.55]){box(L,a-1.15,a+1.15,-.1,0,5.1,9.5,tr);(rnd()<.6?em:q)(L(a-.95,-.12,9.3),L(a+.95,-.12,9.3),L(a+.95,-.12,5.3),L(a-.95,-.12,5.3),[.75,.75,.75],6,SG.fan);qs(L(a-1.2,-.05,4),L(a+1.2,-.05,4),L(a+1.2,-.05,.15),L(a-1.2,-.05,.15),[.8,.8,.8],6,SG.roller,1,2)}}
  // deep doorway: open hall with light in it, or a shutter
  const open=o.open;for(let i=0;i<16;i++){const [a,z]=arch(i),[b,y]=arch(i+1),uv=SG.fan,f=(x,zz)=>[mix(uv[0],uv[2],(x+R)/(2*R)),mix(uv[3],uv[1],(zz-sp)/R)];if(K.pass){const A=f(a,z),B=f(b,y),C=f(b,sp),D=f(a,sp),P=[L(a,1.1,z),L(b,1.1,y),L(b,1.1,sp),L(a,1.1,sp)],U=[A,B,C,D],cc=n===13?[.25,.6,.4]:[1.15,1.15,1.15];for(const k of [0,1,2,0,2,3])K.cur.o.v(P[k],U[k][0],U[k][1],cc,n===13?6:9)}}
  if(open){q(L(-R,1.1,sp),L(R,1.1,sp),L(R,1.1,sp-.4),L(-R,1.1,sp-.4),iron);q(L(-R,26,7),L(R,26,7),L(R,26,0),L(-R,26,0),[.5,.45,.38],F(11),[0,1,2,0]);q(L(-R,1.1,sp),L(-R,26,sp),L(-R,26,0),L(-R,1.1,0),[.6,.5,.4],19,[0,0,6,1]);q(L(R,26,sp),L(R,1.1,sp),L(R,1.1,0),L(R,26,0),[.6,.5,.4],19,[0,0,6,1]);q(L(-R,1.1,sp-.1),L(R,1.1,sp-.1),L(R,26,sp-.1),L(-R,26,sp-.1),[.3,.25,.2],19);ground(L(-R,26,.14),L(R,26,.14),L(R,0,.14),L(-R,0,.14),10,[[0,26],[10,26],[10,0],[0,0]]);
   for(const v of [5,13,21]){em(L(-.8,v,sp-.15),L(.8,v,sp-.15),L(.8,v+.3,sp-.15),L(-.8,v+.3,sp-.15),[2.4,1.8,1]);light(L(0,v,sp-.5),[1.1,.75,.36],6,{size:1.2,hc:[.5,.33,.16]})}
   for(let i=0;i<7;i++){const a=-4+rnd()*8,v=8+rnd()*15,z=.9+rnd()*.9;if(abs(a)<1.5)continue;box(L,a-.6,a+.6,v-.6,v+.6,.15,z,wood,19)}light(L(0,-2,2.4),[1,.66,.32],6.5,{size:0})}
  else{qs(L(-R,1.1,sp),L(R,1.1,sp),L(R,1.1,.15),L(-R,1.1,.15),[.85,.85,.85],6,SG.roller,3,2)}
  // entablature, parapet, numbers, flag, gooseneck lamps
  box(L,-w-.25,w+.25,-.55,.4,H-.9,H-.3,tr,8,{cut:6});box(L,-w,w,-.3,.4,H-.3,H+.6,c,8,{cut:6});qs(L(-w,-.32,H+.45),L(w,-.32,H+.45),L(w,-.32,H-.2),L(-w,-.32,H-.2),[1.1,1.1,1.1],6,[SG.deco[0],SG.deco[1],SG.deco[2],SG.deco[3]],6,1);
  box(L,-5.6,5.6,-.45,.5,H-.3,H+3.1,c,8,{cut:4});box(L,-6,6,-.75,.6,H+3.1,H+3.6,tr,8,{cut:4});box(L,-3,3,-.5,.5,H+3.6,H+4.5,tr,8,{cut:4});
  qs(L(-2.35,-.5,H+2.95),L(2.35,-.5,H+2.95),L(2.35,-.5,H),L(-2.35,-.5,H),[1.35,1.35,1.35],6,SG['pier'+n],2,2);
  post(L(0,0,H+4.5),L(0,0,H+12),.07,[.6,.6,.58],5,.03);
  for(const a of [-3.4,3.4]){post(L(a,-.5,H+3.2),L(a*.9,-2,H+3.7),.035,iron,4);post(L(a*.9,-2,H+3.75),L(a*.9,-2,H+3.5),.1,iron,7,.3);light(L(a*.75,-2.1,H+3.0),mul(WARM,1.0),4.2,{size:1.1,hc:[.75,.5,.25]})}
  for(const a of [-7.1,7.1]){post(L(a,-.45,5),L(a,-1,5.1),.04,iron,4);post(L(a,-1,4.5),L(a,-1,5),.16,mul(lampc,1.8),7,.22,7,true);post(L(a,-1,5),L(a,-1,5.25),.25,iron,7,.05);light(L(a,-1.2,4.7),mul(lampc,1.1),6.4,{size:1.8,hc:mul(lampc,.62)})}
  for(const a of [-13.4,13.4])light(L(a,-1.4,.4),mul(WARM,.95),6.5,{size:0});
  for(const a of [-11.4,11.4])light(L(a,-3.2,7.2),mul(WARM,.55),7,{size:0});
  // the shed: corrugated walls, long clerestory, piles and fender timbers
  const len=o.len||118,sh=8.6,z0=SEA-.5;
  for(let v=1.2;v<len;v+=14){const b=min(len,v+14);for(const e of [-1,1]){const a=e*(w-1.2),A=L(a,e<0?b:v,sh),B=L(a,e<0?v:b,sh),C=L(a,e<0?v:b,0),D=L(a,e<0?b:v,0),u0=n*40+round(v/5);qs(A,B,C,D,mul(c,.85),F(7),[u0,n*20+2,u0+3,n*20],2,2);q(L(e*(w-1.2),v,sh),L(e*(w-1.2),b,sh),L(e*4,b,sh+2.1),L(e*4,v,sh+2.1),[.16,.17,.18],21,[0,0,10,1],unit([0,0,1]));q(L(e*4,v,sh+3.6),L(e*4,b,sh+3.6),L(e*4,b,sh+2.1),L(e*4,v,sh+2.1),mul(c,.7),F(7),[u0+9,1,u0+12,.2]);
    q(L(a,e<0?b:v,0),L(a,e<0?v:b,0),L(a,e<0?v:b,-.8),L(a,e<0?b:v,-.8),wood,19,[0,0,3,1]);
    for(let i=0;i<3;i++){const y=v+i*4.7;post(L(a,y,z0),L(a,y,-.5),.22,wood,6,.22,16)}
    if(v<75||round(v/14)%2===0){light(L(e*(w-.2),v+4,4.6),mul(SOD,v<75?1.15:.75),v<75?7:5.5,{size:1.4,hc:[.7,.38,.14]});post(L(e*(w-1.2),v+4,5),L(e*(w-.3),v+4,4.8),.05,iron,4)}}
   q(L(-4.4,v,sh+3.6),L(0,v,sh+4.7),L(0,b,sh+4.7),L(-4.4,b,sh+3.6),[.16,.17,.18],21,[0,0,4,1]);q(L(0,v,sh+4.7),L(4.4,v,sh+3.6),L(4.4,b,sh+3.6),L(0,b,sh+4.7),[.16,.17,.18],21,[0,0,4,1])}
  q(L(w-1.2,len,sh),L(-w+1.2,len,sh),L(-w+1.2,len,-.8),L(w-1.2,len,-.8),mul(c,.7),F(10),[0,2,5,0]);light(L(0,len+.5,sh),RED,3,{size:1.8,hc:[.9,.08,.04]});
 }
 function boat(p,yaw,kind,o={}){ // local: x forward
  if(!K.pass){if(kind==='sail'){const t=p;light([t[0],t[1],t[2]+o.m],[.5,.5,.5],2,{size:0})}if(kind==='tug')light([p[0],p[1],p[2]+7],[.9,.8,.6],6);return}
  const c=cos(yaw),s=sin(yaw),P=(x,y,z)=>[p[0]+x*c-y*s,p[1]+x*s+y*c,p[2]+z],l=o.l||10,b=o.b||1.6,f=o.f||1.1,hull=o.c||[.62,.63,.62],deck=[.4,.33,.25];
  const X=[-.5,-.3,0,.25,.4,.5],B=[.72,.95,1,.78,.42,.03],Zt=[1,.95,.95,1.05,1.2,1.35];
  for(let i=0;i<5;i++)for(const e of [-1,1]){const a=[X[i]*l,e*B[i]*b,Zt[i]*f],d=[X[i+1]*l,e*B[i+1]*b,Zt[i+1]*f],a0=[X[i]*l*.94,e*B[i]*b*.72,-.25],d0=[X[i+1]*l*.93,e*B[i+1]*b*.6,-.25];
   const Q=[P(...a),P(...d),P(...d0),P(...a0)];q(...(e<0?Q:[Q[1],Q[0],Q[3],Q[2]]),hull);const st=.22;q(...[P(a[0],a[1]*1.01,a[2]-.12),P(d[0],d[1]*1.01,d[2]-.12),P(d[0],d[1]*1.01,d[2]-.12-st),P(a[0],a[1]*1.01,a[2]-.12-st)],o.s||[.06,.12,.26]);
   if(e<0)q(P(a[0],-a[1],a[2]),P(d[0],-d[1],d[2]),P(d[0],d[1],d[2]),P(a[0],a[1],a[2]),deck,19,[0,0,1,1],up)}
  q(P(-.5*l,-.72*b,f),P(-.5*l,.72*b,f),P(-.47*l,.5*b,-.25),P(-.47*l,-.5*b,-.25),hull);
  const cab=(x0,x1,w,z0,z1,col,win)=>{const g=(i,j,k)=>P(i?x1:x0,(j?1:-1)*w*(k?.86:1),k?z1:z0);for(const [A,B2,C,D] of [[g(1,0,1),g(0,0,1),g(0,0,0),g(1,0,0)],[g(0,1,1),g(1,1,1),g(1,1,0),g(0,1,0)],[g(0,0,1),g(0,1,1),g(0,1,0),g(0,0,0)],[g(1,1,1),g(1,0,1),g(1,0,0),g(1,1,0)]]){q(A,B2,C,D,col);if(win){const m=(u,v)=>add(lerp(lerp(A,B2,u),lerp(D,C,u),v),mul(nr(A,B2,D),.02));(win===2?em:q)(m(.1,.22),m(.9,.22),m(.9,.6),m(.1,.6),win===2?[1.5,1.0,.5]:[.05,.06,.08],win===2?7:8)}}q(g(0,0,1),g(0,1,1),g(1,1,1),g(1,0,1),col,8,UV4,up)};
  if(kind==='sail'){cab(-.16*l,.2*l,b*.55,f*.95,f+.55,[.66,.66,.64],rn2()<.25?2:1);const m=o.m;post(P(.1*l,0,f),P(.1*l,0,f+m),.075,[.62,.63,.65],5,.045);post(P(.1*l,0,f+1.2),P(-.36*l,0,f+1.25),.06,[.6,.6,.62],5);post(P(.08*l,0,f+1.38),P(-.34*l,0,f+1.42),.17,o.s||[.06,.12,.3],6);
   const top=P(.1*l,0,f+m);for(const e of [P(.5*l,0,f*1.35),P(-.5*l,0,f),P(.08*l,b*.9,f),P(.08*l,-b*.9,f)])post(e,top,.012,[.35,.36,.38],3);for(const t of [.45,.72])post(P(.1*l,-.6,f+m*t),P(.1*l,.6,f+m*t),.02,[.6,.6,.62],3);
   if(rn2()<.6)halo(add(top,[0,0,.15]),rn2()<.75?[.55,.6,.7]:[.8,.12,.06],.75)}
  else if(kind==='motor'){cab(-.25*l,.22*l,b*.7,f*.95,f+1.35,[.7,.7,.69],rn2()<.35?2:1);cab(-.2*l,.06*l,b*.55,f+1.35,f+1.5,[.5,.5,.5],0);if(o.big)cab(-.2*l,.1*l,b*.6,f+1.4,f+2.7,[.72,.72,.7],2)}
  else{cab(-.12*l,.2*l,b*.62,f,f+2.4,[.55,.48,.36],2);cab(-.02*l,.16*l,b*.48,f+2.4,f+4.5,[.55,.48,.36],2);post(P(-.1*l,0,f+2.4),P(-.14*l,0,f+6),.5,[.4,.07,.05],9,.42);post(P(.05*l,0,f+4.5),P(.05*l,0,f+9),.07,steel,5);halo(P(.05*l,0,f+9),[.7,.75,.85],1.4);halo(P(0,0,f+3.6),[.5,.34,.16],2.4);for(let i=-4;i<=4;i++)post(P(i*l*.1,b*.98,f-.1),P(i*l*.1,b*1.06,f-.7),.32,[.03,.03,.03],7)}
 }
 const nr=(A,B,D)=>unit(cross(sub(D,A),sub(B,A)));
 function piers(){
  [[1228,3,{open:1}],[1291,5,{c:[.50,.54,.52]}],[1356,7,{open:1,c:[.64,.54,.42]}],[1424,9,{}],[1492,11,{open:1,c:[.60,.58,.52]}],[1562,13,{c:[.36,.36,.36]}]].forEach(([s,n,o])=>pierShed(s,n,o));
  for(const s of [1196,1259,1324,1390,1458,1527,1600]){setS(s);const L=frame(s,kerbR(s)+8,1),w=s===1600?20:s===1196?13:13;
   for(let a=-w;a<w;a+=2.6){post(L(a,-.1,.15),L(a,-.1,1.2),.05,green,5);for(const z of [1.2,.8,.45])post(L(a,-.1,z),L(a+2.6,-.1,z),z>1?.035:.018,green,4)}
   for(let i=0;i<3;i++){const p=L(-6+i*6,5+i*4,0);for(const [x,y] of [[0,0],[.5,.2],[.1,.5]])post([p[0]+x,p[1]+y,SEA-1],[p[0]+x*.6,p[1]+y*.6,1.4],.22,wood,6,.2,16)}
   const yaw=atan2(L.out[1],L.out[0]);if(s===1324||s===1527)boat(L(0,26,SEA),yaw,'tug',{l:24,b:4,f:2.2,c:[.05,.07,.09],s:[.5,.1,.05]});else if(s!==1196)boat(L(2,20,SEA),yaw+PI,'motor',{l:15,b:2.4,f:1.6,c:[.55,.56,.56],s:[.3,.07,.05],big:1})}
  for(let s=1200;s<1640;s+=31){setS(s);globes(s,kerbR(s)+1.1,5.8);globes(s+15,-7.75,6.2);if(rnd()<.8)palm(s+7,-7.75,7+rnd()*2,false)}
  for(let s=1216;s<1326;s+=6.5){setS(s);if(kerbR(s-3)>9.3&&kerbR(s+3)>9.3&&rnd()<.7)parked(s,8.25,pick(['saloon','offroad','saloon','taxi']),1)}
  for(const s of [1272,1404,1500]){setS(s);const L=frame(s,13.6,1);for(let i=0;i<5;i++){const a=-2+i*1.1;box(L,a-.5,a+.5,-.4,.6,.15,.95+(i%2)*.8,i%3?wood:[.12,.2,.28],19)}shadow(L,-2.6,3,-.5,.7,.6,.165);hydrant(s+6,7.6+(kerbR(s)-7))}
  for(let i=0;i<9;i++){const s=1350+i*9;setS(s);post(at(s,7.5,.15),at(s,7.5,.85),.16,iron,7,.19);post(at(s,7.5,.85),at(s,7.5,1),.22,iron,7,.12)}
 }
 // ---------- 5. ferry terminal ----------
 function terminal(){
  setS(1765);const L=frame(1765,24.5,1),c=[.66,.61,.51],tr=mul(c,1.15),H=13;reserve(L,-76,76,0,30);
  const arcade=(a0,a1,H0)=>{const n=round((a1-a0)/6.9),w=(a1-a0)/n,R=w*.34,sp=5.4;
   for(let i=0;i<n;i++){const m=a0+(i+.5)*w;setS(1765-m*L.e);
    for(let j=0;j<8;j++){const t0=PI*(1-j/8),t1=PI*(1-(j+1)/8),A=[m+R*cos(t0),sp+R*sin(t0)],B=[m+R*cos(t1),sp+R*sin(t1)];q(L(A[0],0,9.4),L(B[0],0,9.4),L(B[0],0,B[1]),L(A[0],0,A[1]),c,F(10),[A[0]/6,1.5,B[0]/6,.9]);q(L(A[0],0,A[1]),L(B[0],0,B[1]),L(B[0],1.4,B[1]),L(A[0],1.4,A[1]),c,5)}
    for(const [x,y] of [[m-w/2,m-R],[m+R,m+w/2]])qs(L(x,0,9.4),L(y,0,9.4),L(y,0,0),L(x,0,0),c,F(10),[x/6,1.5,y/6,0],1,4);
    box(L,m-w/2-.45,m-w/2+.45,-.45,0,0,9.2,tr,8,{no:'b',cut:3});box(L,m-w/2-.6,m-w/2+.6,-.6,0,0,1,tr,8,{no:'b'});
    q(L(m-R,0,sp),L(m-R,1.4,sp),L(m-R,1.4,0),L(m-R,0,0),c,5);q(L(m+R,1.4,sp),L(m+R,0,sp),L(m+R,0,0),L(m+R,1.4,0),c,5);
    em(L(m-R,1.4,sp+R),L(m+R,1.4,sp+R),L(m+R,1.4,sp-.4),L(m-R,1.4,sp-.4),[1.2,1.2,1.2],9,SG.fan);qs(L(m-R,1.4,sp-.4),L(m+R,1.4,sp-.4),L(m+R,1.4,0),L(m-R,1.4,0),[1,1,1],20,SG[i%3===1?'lobby':'gallery'],1,1);
    light(L(m,-1.6,3.6),[1,.68,.34],5.5,{size:0});post(L(m-w/2,-.5,4.3),L(m-w/2,-.9,4.4),.04,iron,4);post(L(m-w/2,-.95,4.1),L(m-w/2,-.95,4.55),.12,[2,1.5,.85],6,.18,7,true);halo(L(m-w/2,-1,4.35),[.6,.4,.2],1.3);
    // upper storey
    const u=(x0,x1)=>{q(L(x0,0,H0-1),L(x1,0,H0-1),L(x1,0,9.4),L(x0,0,9.4),c,F(3),[floor(m)*2+200,1,floor(m)*2+202,0])};u(m-w/2,m+w/2)}
   const st=24;for(let a=a0;a<a1;a+=st){const b=min(a1,a+st);box(L,a,b,-.5,.3,9.1,9.6,tr,8,{cut:6});box(L,a,b,-.9,.4,H0-1,H0-.4,tr,8,{cut:6});box(L,a,b,-.2,.4,H0-.4,H0+.8,c,8,{cut:6})}
   q(L(a0,28,H0),L(a1,28,H0),L(a1,0,H0),L(a0,0,H0),[.12,.13,.14],5);qs(L(a1,28,H0),L(a0,28,H0),L(a0,28,-.5),L(a1,28,-.5),c,F(3),[100,3,118,0],8,2);
   for(const [a,s] of [[a0,1],[a1,-1]])qs(L(a,s>0?28:0,H0),L(a,s>0?0:28,H0),L(a,s>0?0:28,0),L(a,s>0?28:0,0),c,F(3),[60,3,67,0],3,3)};
  arcade(-76,-14,H);arcade(14,76,H);arcade(-14,14,17.5);
  setS(1765);lsign(L,0,-.96,15,18,2.1,'terminal',0,{c:[1.5,1.5,1.5]});for(const a of [-6,0,6])light(L(a,-2.6,14.6),mul(WARM,.9),4,{size:0});
  // roof sign in red letters on a frame, facing the boulevard
  for(let a=-30;a<=30;a+=5){post(L(a,6,17.5),L(a,6,23.6),.09,iron,4);post(L(a,10,17.5),L(a,6,22),.07,iron,4)}for(const z of [19.2,23.4])post(L(-31,6,z),L(31,6,z),.07,iron,4);
  // clock tower: shaft, belfry, dial stage, lantern
  const T=(h0,h1,r,cc=c,k=8,o={})=>box(L,-r,r,16-r,16+r,h0,h1,cc,k,{cut:4,...o});
  T(17,40,5.2,c,F(10),{uv:[0,1,1,0]});for(const a of [-5.2,-2.6,0,2.6,5.2])for(const v of [10.6,21.4])box(L,a-.28,a+.28,v-.2,v+.2,17.5,40,tr,8,{cut:6});for(const v of [13.4,16,18.6])for(const a of [-5.4,5.4])box(L,a-.2,a+.2,v-.28,v+.28,17.5,40,tr,8,{cut:6});
  for(const z of [22,27,32])for(const a of [-3.9,-1.3,1.3,3.9])em(L(a-.4,10.55,z+2.4),L(a+.4,10.55,z+2.4),L(a+.4,10.55,z),L(a-.4,10.55,z),rnd()<.4?[1.1,.72,.32]:[.03,.035,.05],8);
  T(40,40.9,6,tr);T(40.9,50,5,c);
  for(const [dx,dy,f] of [[0,-1,0],[0,1,1],[-1,0,2],[1,0,3]]){const r=5.06,z0=42,z1=49.2,h=3.6,P=f===0?[L(-h,16-r,z1),L(h,16-r,z1),L(h,16-r,z0),L(-h,16-r,z0)]:f===1?[L(h,16+r,z1),L(-h,16+r,z1),L(-h,16+r,z0),L(h,16+r,z0)]:f===2?[L(-r,16+h,z1),L(-r,16-h,z1),L(-r,16-h,z0),L(-r,16+h,z0)]:[L(r,16-h,z1),L(r,16+h,z1),L(r,16+h,z0),L(r,16-h,z0)];em(...P,[1.35,1.3,1.15],9,SG.clock);halo(mul(add(P[0],P[2]),.5),[.34,.27,.16],8)}
  T(50,51,6,tr);for(const a of [-3.6,-1.2,1.2,3.6])for(const v of [12.4,19.6]){box(L,a-.35,a+.35,v-.35,v+.35,51,57,tr,8,{cut:3})}for(const v of [14.8,17.2])for(const a of [-3.6,3.6])box(L,a-.35,a+.35,v-.35,v+.35,51,57,tr,8,{cut:3});T(51,51.5,3,[.3,.3,.3]);T(57,58,4.7,tr);T(58,61,3.2,c);T(61,61.6,3.7,tr);
  post(L(0,16,61.6),L(0,16,66),2.6,[.22,.33,.30],8,.5);post(L(0,16,66),L(0,16,76),.14,[.7,.68,.6],5,.04);light(L(0,16,54),mul(WARM,1.6),7,{size:7,hc:[.4,.27,.13]});light(L(0,16,76),RED,2,{size:2.2,hc:[1,.08,.04]});
  for(const a of [-9,9])for(const v of [6,16,25])light(L(a,v,19.5),mul(WARM,1.5),14,{size:0});for(const a of [-8,8])light(L(a,7,40),mul(WARM,.7),9,{size:0});
  lsign(L,0,5.8,19.5,37,3.7,'port',1.6);halo(L(0,5,21),[.35,.06,.03],13);light(L(0,-3,21),[.9,.16,.08],11,{size:0});
  // forecourt: palms, flag poles, taxis on the rank
  for(const a of [-66,-50,-34,34,50,66]){setS(1765-a);palm(1765-a,13.6,9.5+rnd()*1.5);}
  for(const a of [-58,-42,-26,-10,10,26,42,58]){setS(1765-a);globes(1765-a,8.3,6)}
  for(const a of [-20,-15,15,20]){setS(1765-a);post(at(1765-a,18,.15),at(1765-a,18,13),.08,[.6,.6,.58],6,.04);const p=at(1765-a,18,12.8);q(p,add(at(1765-a+2.6,18,12.5),[0,0,0]),at(1765-a+2.5,18.3,11),at(1765-a,18,11.2),a%2?[.5,.08,.07]:[.08,.12,.4])}
  for(let i=0;i<4;i++){setS(1712+i*6.4);bin(1712+i*9,16)}
  // the moored ferry behind the north wing
  setS(1905);const B=frame(1912,30,1),hull=[.72,.72,.70];if(plot(B,-34,34,0,13,18)){
   const X=[-1,-.82,-.5,.5,.82,1],Y=[.12,.75,1,1,.75,.12];for(const [z0,z1,k] of [[SEA-.2,-.2,0],[-.2,2.6,1],[2.6,5.4,2]])for(let i=0;i<5;i++)for(const e of [-1,1]){const r=k===2?.78:1,A=[X[i]*34*r,6.5+e*6.4*Y[i]*(k===2?.9:1)],C=[X[i+1]*34*r,6.5+e*6.4*Y[i+1]*(k===2?.9:1)],Q=[B(A[0],A[1],z1),B(C[0],C[1],z1),B(C[0],C[1],z0),B(A[0],A[1],z0)];q(...(e<0?Q:[Q[1],Q[0],Q[3],Q[2]]),k?hull:[.05,.12,.1]);if(k&&i>0&&i<4)for(let j=0;j<8;j++){const m=(u,v)=>add(lerp(lerp(Q[0],Q[1],u),lerp(Q[3],Q[2],u),v),mul(B.out,e*.04));em(m((j+.18)/8,.25),m((j+.82)/8,.25),m((j+.82)/8,.66),m((j+.18)/8,.66),[1.5,1.15,.65])}}
   for(const z of [2.6,5.45])q(B(-30,13,z),B(30,13,z),B(30,0,z),B(-30,0,z),[.3,.3,.3],5,UV4,up);box(B,-5,5,4,9,5.4,8,hull);em(B(-4.6,3.95,7.5),B(4.6,3.95,7.5),B(4.6,3.95,6.5),B(-4.6,3.95,6.5),[1.2,.9,.5]);post(B(0,6.5,8),B(0,6.5,13),1.1,[.5,.08,.05],10,1);post(B(8,6.5,5),B(8,6.5,17),.1,steel,5);halo(B(8,6.5,17),[.7,.75,.85],1.6);light(B(0,-1,3),[1,.75,.4],9,{size:0})}
 }
 // ---------- 6. streetcar stop, cafe, marina ----------
 function tram(){
  setS(1595);const L=frame(1596,TRK+1.75,-1),c=[.52,.48,.36],g=[.05,.2,.14];shadow(L,-7,7,-1.3,1.3,.85,.17);
  const X=[-7.1,-6.8,-6,6,6.8,7.1],W=[.55,1.0,1.25,1.25,1.0,.55];
  for(let i=0;i<5;i++)for(const e of [-1,1]){const P=(x,w,z)=>L(x,e*w,z),s=(z0,z1,col,k,f0=1,f1=1)=>{const Q=[P(X[i],W[i]*f1,z1),P(X[i+1],W[i+1]*f1,z1),P(X[i+1],W[i+1]*f0,z0),P(X[i],W[i]*f0,z0)];(k===7?em:q)(...(e<0?Q:[Q[1],Q[0],Q[3],Q[2]]),col,k)};s(.45,1.35,g,8);s(1.35,1.55,[.7,.6,.35],8);s(1.55,2.55,[1.5,1.15,.65],7);s(2.55,3.0,c,8,1,.93);const Q=[P(X[i],W[i]*.93,3),P(X[i+1],W[i+1]*.93,3),L(X[i+1]*.97,0,3.35),L(X[i]*.97,0,3.35)];q(...Q,c,8,UV4,up)}
  for(let x=-5.6;x<=5.7;x+=1.4)for(const e of [-1,1])box(L,x-.09,x+.09,min(e*1.27,e*1.23),max(e*1.27,e*1.23),1.5,2.6,c);
  post(L(0,0,3.3),L(-2.4,0,5.7),.035,iron,4);for(const x of [-4.3,4.3])box(L,x-1,x+1,-.9,.9,.2,.5,iron);for(const e of [-1,1]){em(L(e*7.12,-.2,1.2),L(e*7.12,.2,1.2),L(e*7.12,.2,.85),L(e*7.12,-.2,.85),[2,1.8,1.3]);halo(L(e*7.3,0,1),[.5,.45,.3],1.4)}
  light(L(0,2,2),[.9,.68,.36],5.5,{size:0});light(L(0,-2,2),[.9,.68,.36],5.5,{size:0});
  // shelter
  const S=frame(1612,-8.7,-1);for(const a of [-3,3])for(const v of [0,1.3])post(S(a,v,.15),S(a,v,2.9),.05,green,5);box(S,-3.6,3.6,-.4,1.7,2.9,3.05,green);em(S(-2.8,.4,2.89),S(2.8,.4,2.89),S(2.8,.6,2.89),S(-2.8,.6,2.89),[1.8,1.9,1.7]);light(S(0,.5,2.6),[.7,.8,.7],4,{size:1.2,hc:[.35,.4,.36]})
 }
 function cafe(){
  // a restaurant on its own piles off the promenade
  setS(2040);const L=frame(2040,17,1),c=[.5,.52,.5];if(!plot(L,-16,16,0,16,15))return;
  box(L,-17,17,-1,17,-.5,.16,wood,19);for(let a=-16;a<=16;a+=5)for(const v of [0,8,16])post(L(a,v,SEA-1),L(a,v,-.4),.22,wood,6,.22,16);
  for(const [a,b] of [[-14,14]]){for(let i=0;i<4;i++){const x=a+i*7;qs(L(x,1,4),L(x+7,1,4),L(x+7,1,.16),L(x,1,.16),[1,1,1],20,SG[['bar','diner','bar','gallery'][i]],2,1);light(L(x+3.5,-.6,2),[1,.66,.32],5.5,{size:0});q(L(x+7,15,4),L(x,15,4),L(x,15,.16),L(x+7,15,.16),c,20,SG.bar)}for(const e of [-14,14])q(L(e,e<0?15:1,4),L(e,e<0?1:15,4),L(e,e<0?1:15,.16),L(e,e<0?15:1,.16),c,20,SG.diner)}
  q(L(-15,8,6.6),L(15,8,6.6),L(15,0,4),L(-15,0,4),[.12,.16,.17],21,[0,0,60,1]);q(L(15,8,6.6),L(-15,8,6.6),L(-15,16,4),L(15,16,4),[.12,.16,.17],21,[0,0,60,1]);for(const e of [-15,15])q(L(e,0,4),L(e,8,6.6),L(e,8,6.6),L(e,16,4),c);
  lsign(L,0,3,5.6,7.5,1.9,'cafe',1.5);halo(L(0,2.5,6.5),[.3,.12,.24],4);light(L(0,-1,6),[.8,.3,.65],6,{size:0});
  for(let i=0;i<=14;i++){const a=-16+i*2.3;const p=L(a,-.9,3.1+.25*cos(i*PI));em(L(a-.06,-.9,3.1),L(a+.06,-.9,3.1),L(a+.06,-.9,2.95),L(a-.06,-.9,2.95),[2.2,1.6,.8]);halo(L(a,-.9,3.02),[.35,.24,.1],.45);if(i<14)post(L(a,-.9,3.12),L(a+2.3,-.9,3.12),.012,iron,3)}
  for(let a=-16;a<=16;a+=8)post(L(a,-.9,.16),L(a,-.9,3.2),.04,iron,4);
  box(L,-3,3,-4.2,-1,-.1,.17,wood,19)
 }
 function marina(){
  // basin on the right from 2205 to 2640: floating docks run out from the promenade, boats both sides
  for(const s of [2250,2296,2334,2366,2398,2430,2470,2512,2556,2600]){
   setS(s);const L=frame(s,kerbR(s)+7.4,1),len=s<2330?38:62;if(!plot(L,-1.2,1.2,0,len,13.5))continue;
   const z=SEA+.55;box(L,-1.1,1.1,0,len,z-.35,z,wood,19,{cut:8,uv:[0,0,1,6]});q(L(-.7,-1.3,.1),L(.7,-1.3,.1),L(.7,5,z),L(-.7,5,z),steel,8,UV4,up);
   for(let v=6;v<len;v+=11){for(const e of [-1,1]){post(L(e*1.25,v,SEA-1),L(e*1.25,v,1.1),.16,wood,6,.15,16);post(L(e*1.25,v,1.1),L(e*1.25,v,1.35),.19,[.5,.5,.48],6,.02)}post(L(.9,v+3,z),L(.9,v+3,z+.9),.08,[.5,.5,.5],5);em(L(.8,v+2.9,z+.95),L(1,v+2.9,z+.95),L(1,v+2.9,z+.75),L(.8,v+2.9,z+.75),[2,1.9,1.5]);light(L(.9,v+3,z+1.1),[1.9,1.6,1.1],8.5,{size:1.2,hc:[.55,.5,.36]})}
   for(let v=10;v<len-2;v+=5.6)for(const e of [-1,1]){const l=8.5+rnd()*4.5,r=rnd(),a=e*(2+l/2);if(!plot(sub2(L,a,v),-l/2,l/2,-1.7,1.7,13.5)){rnd();continue}if(r<.08)continue;
    const yaw=atan2(L.a[1],L.a[0])+(e>0?0:PI);boat(L(a,v,SEA),yaw,r<.74?'sail':'motor',{l,b:1.35+l*.035,f:1.05,m:l*1.15+2,c:pick([[.62,.63,.62],[.6,.6,.56],[.07,.1,.2],[.5,.52,.54]]),s:pick([[.06,.12,.3],[.36,.06,.06],[.06,.2,.16],[.1,.1,.1]])})}
  }
  // harbour master's house on the promenade corner, breakwater with its light
  setS(2262);
  const h=frame(2452,19,1);
  for(let s=2196;s<2640;s+=27){setS(s);globes(s,8.1,5.6);if((s-2196)%54===0)bench(s+9,12.1,1)}
  for(let i=0;i<60;i++){const s=2230+i*7,p=at(s,118+10*sin(i*.3));setS(s);const L=frame(s,118+10*sin(i*.3),1);if(plot(L,-3.6,3.6,-2.5,2.5,30))box(L,-3.7,3.7,-2.4+rnd(),2.4+rnd(),0,SEA+1.3+rnd()*.8+0,[.2,.2,.2],14)}
  // city side: lawn, cypress, low white flats beyond
  for(let i=0;i<70;i++){const s=2196+rnd()*760,x=-(15+rnd()*36),r=rnd();setS(s);if(abs(s-2180)<14)continue;const p=at(s,x,.1);const h2=r<.4?9+rnd()*6:6+rnd()*3;if(r<.4)tree(p,h2,h2*.26,TALL,[.42,.55,.5]);else{post(p,add(p,[0,0,h2*.45]),.16,wood,6,.09,16);tree(add(p,[0,0,h2*.28]),h2*.8,h2*.42,SG.leaf,[.55,.58,.45],3)}}
  for(let s=2200;s<2960;s+=30){setS(s);acorn(s,-8.2,-1,4.8);if(s%60<30){const p=s+12;post(at(p,-24,.1),at(p,-24,3.6),.06,iron,5);post(at(p,-24,3.6),at(p,-24,4),.16,[1.9,1.5,.9],7,.2,7,true);light(at(p,-24,3.9),mul(WARM,.9),6.5,{size:1.4,hc:[.6,.4,.2]})}}
  row(2196,2740,-58,-1,['flats','flats','brick','flats'],{f:[2,5],w:[12,20],d:[14,18],gap:.1});row(2830,2962,-40,-1,['flats','brick'],{f:[3,6],w:[14,22],d:[14,18]});
  setS(2650);chevrons(2204,2300,-1);chevrons(2436,2610,1);
  for(let s=2650;s<2960;s+=27){setS(s);globes(s,8.1,5.6);if(abs(s-2790)>26)palm(s+13,8.4,7+rnd()*2);bench(s+6,12.1,1)}
 }
 // ---------- 7. the Ascension Bridge passes overhead ----------
 const BX=2790;
 function bridge(){
  const c={lo:640,hi:3420,g:new Bag,o:new Bag,d:new Bag,h:new Bag,far:1};farChunks.push(c);setFar(c);
  const L=frame(BX,0,1),V1=205,V2=760,V0=-165,DZ=47,T=158,ox=oxide,hot=mul(ox,2.2),W=11;
  const cab=v=>v<V0?DZ+6:v<V1?mix(DZ+7,T,sm2((v-V0)/(V1-V0)))-18*sin(PI*(v-V0)/(V1-V0)):v<V2?DZ+9+(T-DZ-9)*((v-(V1+V2)/2)/((V2-V1)/2))**2:mix(T,DZ+6,clamp((v-V2)/370))-18*sin(PI*clamp((v-V2)/370));
  function sm2(t){return clamp(t)}
  for(let v=-520;v<1130;v+=15){
   const b=v+15;
   // twin-deck truss: chords, verticals, diagonals, soffit, parapet lights
   for(const a of [-W,W]){for(const z of [DZ-7,DZ])box(L,a-.5,a+.5,v,b,z-.5,z+.5,ox);post(L(a,v,DZ-7),L(a,v,DZ),.34,ox,4);post(L(a,v,(v/15)%2?DZ-7:DZ),L(a,b,(v/15)%2?DZ:DZ-7),.3,ox,4);q(L(a*1.02,a<0?b:v,DZ+1.2),L(a*1.02,a<0?v:b,DZ+1.2),L(a*1.02,a<0?v:b,DZ+.4),L(a*1.02,a<0?b:v,DZ+.4),hot);halo(L(a,v+7,DZ+3.6),[1.7,1.08,.5],4);post(L(a,v+7,DZ),L(a,v+7,DZ+3.4),.09,steel,4);if(round(v/15)%2===0)halo(L(a,v,DZ-3),[.45,.26,.11],3)}
   for(const z of [DZ-7.3,DZ-.2])q(L(-W,v,z),L(W,v,z),L(W,b,z),L(-W,b,z),[.2,.1,.08],22,[0,0,1,1],[0,0,-1]);for(let i=0;i<2;i++)post(L(-W,v+i*7.5,DZ-7.4),L(W,v+i*7.5,DZ-7.4),.35,ox,4);
   if(v>=V0){for(const a of [-W,W]){const n=3;for(let i=0;i<n;i++)post(L(a,v+i*5,cab(v+i*5)),L(a,v+(i+1)*5,cab(v+(i+1)*5)),.62,hot,6);if(cab(v)>DZ+4)post(L(a,v,DZ),L(a,v,cab(v)),.11,[.42,.2,.15],4);if(v%30===0)halo(L(a,v,cab(v)+1),[1.9,1.5,1.0],3);else halo(L(a,v,cab(v)+.7),[1.2,.95,.6],2.2)}}
  }
  // towers: stepped legs, deep portals with stepped corners, floodlit from the piers
  for(const v of [V1,V2]){
   const lg=(z0,z1,r,k)=>{for(const a of [-W-1,W+1]){const n=6;for(let i=0;i<n;i++){const y0=mix(z0,z1,i/n),y1=mix(z0,z1,(i+1)/n),t=1.25-.75*clamp((y0-z0)/110)+.0;const cc=mul([1.05,.30,.14],t*k);for(const A of [[a-r,v-r,a+r,v-r],[a+r,v+r,a-r,v+r],[a-r,v+r,a-r,v-r],[a+r,v-r,a+r,v+r]])raw(c.o,L(A[0],A[1],y1),L(A[2],A[3],y1),L(A[2],A[3],y0),L(A[0],A[1],y0),mul(cc,.96),8,UV4);const g=r+.18;for(const s of [-.5,.5])for(const f of [-1,1])raw(c.o,L(a+s*r-.25,v+f*g,y1),L(a+s*r+.25,v+f*g,y1),L(a+s*r+.25,v+f*g,y0),L(a+s*r-.25,v+f*g,y0),mul(cc,1.35),8,UV4)}}};
   if(K.pass){lg(6,DZ-8,4.6,.9);lg(DZ-8,98,4.0,1.15);lg(98,132,3.4,1.0);lg(132,T+3,2.9,.95);
    for(const [z,h] of [[DZ-9,8],[78,9],[110,8],[138,7],[T-4,6]]){const k=1.1-.5*clamp((z-50)/110),cc=mul([1.05,.30,.14],k);for(const f of [-1,1]){raw(c.o,L(-W,v+f*2.6,z+h),L(W,v+f*2.6,z+h),L(W,v+f*2.6,z),L(-W,v+f*2.6,z),cc,8,UV4);for(let i=-3;i<=3;i++)raw(c.o,L(i*2.7-.3,v+f*2.9,z+h),L(i*2.7+.3,v+f*2.9,z+h),L(i*2.7+.3,v+f*2.9,z),L(i*2.7-.3,v+f*2.9,z),mul(cc,1.5),8,UV4);for(const e of [-1,1])raw(c.o,L(e*(W-3.4),v+f*2.6,z),L(e*(W-2),v+f*2.6,z),L(e*(W-2),v+f*2.6,z-3.4),L(e*(W-2.1),v+f*2.6,z-3.4),cc,8,UV4)}raw(c.o,L(-W,v-2.6,z),L(W,v-2.6,z),L(W,v+2.6,z),L(-W,v+2.6,z),mul(cc,1.5),8,UV4)}}
   box(L,-24,24,v-12,v+12,SEA-2-L.o[2],5,[.40,.38,.35],14,{cut:8});box(L,-22,22,v-10,v+10,5,7,[.5,.47,.43],14,{cut:8});
   for(const a of [-W-1,W+1]){halo(L(a,v,T+5),[1.2,.10,.05],4.5);halo(L(a,v-8,8),[1.0,.66,.32],6);post(L(a,v,T+3),L(a,v,T+5),.3,steel,4);light(L(a,v-9,9),mul(WARM,2),16,{size:0})}
  }
  // land piers of the approach, and the anchorage block
  for(const v of [-45,-108,-230,-295,-360,-430,-500])for(const a of [-8.5,8.5]){box(L,a-2,a+2,v-2.2,v+2.2,0,DZ-8,[.46,.43,.38],14,{cut:9});box(L,a-3,a+3,v-3.2,v+3.2,0,2.4,conc,14);if(a<0)box(L,-12,12,v-2,v+2,DZ-11,DZ-7.6,[.46,.43,.38],14,{cut:8});reserve(L,a-4,a+4,v-4,v+4)}
  for(const a of [-8.5,8.5]){box(L,a-2.4,a+2.4,30,35,SEA-2,DZ-8,[.5,.46,.40],14,{cut:8});box(L,a-2.4,a+2.4,100,105,SEA-2,DZ-8,[.5,.46,.40],14,{cut:8})}for(const v of [32.5,102.5])box(L,-12,12,v-2.5,v+2.5,DZ-12,DZ-7.6,[.5,.46,.4],14,{cut:8});
  box(L,-19,19,V0-26,V0+14,0,DZ-6,[.46,.43,.37],14,{cut:9});box(L,-20,20,V0-27,V0+15,DZ-7.5,DZ-5.4,[.55,.51,.44],14,{cut:9});reserve(L,-20,20,V0-27,V0+15);
  for(const a of [-10,0,10]){for(const v of [V0+16.4])light(L(a,v+2,1.5),mul(WARM,1.6),13,{size:1.5,hc:[.6,.42,.2]})}
  setS(BX);for(const v of [-45,30,-108])for(const a of [-13,13])light(L(a,v+3,1),mul(SOD,1.4),13,{size:1.2,hc:[.5,.3,.12]});
 }
 // ---------- 8. cannery market ----------
 function market(){
  const x=12.1;
  const sg=[['dory',5.6,2.3,[1.1,.25,.35]],['fish',5.6,2.4,[.5,.9,1]],['crab',4.8,2.7,[1.2,.45,.15]],['nettuno',7.4,1.6,[.2,1.1,.75]],['anchor',4.4,3.2,[.4,.6,1.2]],['gull',3.4,3.4,[1.1,.8,.3]],['open',3.6,1.6,[.6,.4,.9]],['crab',4.8,2.7,[1.2,.45,.15]]];
  // the first house on either side, and the one beyond the harbour gap, shows its end wall to whoever drives in: a painted mural on the left, neon on the right
  const met={};const gate=(M,w,H)=>{if(M.e>0&&M.s>3168&&M.s<3192&&!met.gap){met.gap=1;const f=(v,z)=>M(w/2+.1,v,z),z=min(3.2,H-5.2);q(f(1.3,z+4.7),f(11.2,z+4.7),f(11.2,z+.2),f(1.3,z+.2),[1.2,1.2,1.2],6,SG.bill1);for(const v of [3,6.2,9.4]){post(f(v,z+5.3),M(w/2+.95,v,z+5.5),.03,iron,4);light(M(w/2+1.3,v,z+5.1),mul(WARM,1),4.4,{size:.8,hc:[.6,.42,.2]})}}if(met[M.e])return;met[M.e]=1;const z=min(2.4,H-5);
   if(M.e<0){const f=(v,z)=>M(-w/2-.07,v,z);q(f(12.6,z+4.4),f(1.2,z+4.4),f(1.2,z+.3),f(12.6,z+.3),[1.25,1.25,1.25],6,SG.mural);for(const v of [3,7,11]){post(f(v,z+5.1),M(-w/2-.9,v,z+5.3),.03,iron,4);light(M(-w/2-1.3,v,z+4.9),mul(WARM,.95),4.4,{size:.8,hc:[.6,.42,.2]})}}
   else{const f=(v,z)=>M(w/2+.1,v,z);em(f(1.4,z+4.6),f(6.8,z+4.6),f(6.8,z+1.6),f(1.4,z+1.6),[1.35,1.35,1.35],9,SG.crab);em(f(7.6,z+4.3),f(12.8,z+4.3),f(12.8,z+2.1),f(7.6,z+2.1),[1.35,1.35,1.35],9,SG.fish);light(M(w/2+2,4,z+3),[1.2,.5,.2],6,{size:3,hc:[.12,.05,.02]});light(M(w/2+2,10,z+3),[.4,.9,1.1],6,{size:3,hc:[.04,.09,.1]})}};
  let n=0;const deco=(M,w,H)=>{gate(M,w,H);const [k,ww,hh,c]=sg[n++%sg.length],z=min(H-.2,7.6);box(M,-ww/2-.2,ww/2+.2,-.5,-.25,z-.2,z+hh+.2,[.05,.05,.06]);lsign(M,0,-.52,z,ww,hh,k,1.5);light(M(0,-2.2,z+hh/2),mul(c,1.1),7.5,{size:4,hc:mul(c,.13)});
   const b=[['cocktail',1.3,3.7,[1,.35,1]],['gull',2.2,2.2,[1.1,.8,.3]],['open',2.3,1.05,[.6,.4,.9]],['anchor',2.5,1.8,[.4,.6,1.2]]][n%4];blade(M,-w*.36,5.4,b[1],b[2],b[0],b[3],1.5);
   for(const a of [-w*.3,w*.3]){post(M(a,0,4.6),M(a,-.8,4.75),.03,iron,4);post(M(a,-.8,4.75),M(a,-.8,4.5),.08,iron,6,.24);light(M(a,-1,4.35),mul(WARM,.8),4.6,{size:.9,hc:[.6,.42,.2]})}};
  const o={f:[1,3],w:[13,20],d:[14,18],shops:['seafood','bar','market2','chowder','chandler','diner','market2','bar','chowder','seafood','chandler'],on:deco};
  row(2980,3062,-x,-1,['brick','ware','brick'],o);row(3066,3222,-(9.5+4.7),-1,['brick','ware','flats','brick'],o);row(3222,3322,-x,-1,['brick','ware','brick'],o);
  row(2972,3064,x,1,['ware','brick'],o);row(3068,3140,9.5+4.7,1,['ware','brick','ware'],o);row(3168,3222,9.5+4.7,1,['brick','ware'],o);row(3226,3322,x,1,['ware','brick'],o);
  // harbour gap between the sheds: fishing boats under work lights
  setS(3154);const G=frame(3154,14.5,1);for(let a=-12;a<12;a+=2.4){post(G(a,0,.15),G(a,0,1.15),.05,wood,5);post(G(a,0,1.1),G(a+2.4,0,1.1),.035,wood,4)}
  for(const [a,v] of [[-7,10],[0,14],[7,9]])boat(G(a,v,SEA),atan2(G.out[1],G.out[0])+PI,'tug',{l:13,b:2.1,f:1.5,c:pick([[.5,.52,.5],[.08,.16,.28],[.3,.08,.05]]),s:[.5,.45,.3]});
  // gateway sign and bulbs strung across the street
  setS(3076);for(const e of [-1,1]){post(at(3076,e*10.3,.1),at(3076,e*10.3,8.8),.16,iron,7,.12);post(at(3076,e*10.3,8.8),at(3076,e*10.3,9.2),.2,[2,1.5,.8],7,.1,7,true);halo(at(3076,e*10.3,9),[.7,.5,.25],1.6)}for(const z of [5.9,8.2])post(at(3076,-10.3,z),at(3076,10.3,z),.07,iron,5);
  sign(3075.8,0,6,13.4,2.5,'market',0,{lit:1.0,open:1});light(at(3073,-3,6.2),[1.1,.55,.2],7,{size:0});light(at(3073,3,6.2),[1.1,.55,.2],7,{size:0});halo(at(3075,0,7.2),[.28,.13,.05],8);
  for(let s=3090;s<3222;s+=11){setS(s);const N=18;let p=null;for(let i=0;i<=N;i++){const t=i/N,c=at(s+(i%2)*0+sin(s)*2*t,mix(-11.4,11.4,t),6.9-1.5*4*t*(1-t));if(p){post(p,c,.012,iron,3);if(i<N){post(c,add(c,[0,0,-.16]),.05,[2.6,1.9,.95],5,.06,7,true);halo(add(c,[0,0,-.1]),[.42,.27,.11],.5)}}p=c}light(at(s,-4.5,5.2),mul(WARM,.5),6,{size:0});light(at(s,4.5,5.2),mul(WARM,.5),6,{size:0})}
  for(let s=3082;s<3214;s+=6.6){setS(s);for(const e of [-1,1]){if(rnd()<.6)parked(s,e*8.25,pick(['saloon','offroad','saloon']),1);if(rnd()<.5){const L=frame(s+3,e*(9.5+1.2),e);const c0=pick([wood,[.1,.22,.3],[.4,.4,.38]]);box(L,-.55,.55,0,.8,.15,.75,c0,19);if(rnd()<.6)box(L,-.45,.45,.05,.75,.75,1.3,wood,19);shadow(L,-.7,.7,-.1,1,.6,.165)}}}
  chevrons(2992,3062,1);chevrons(3230,3302,-1);
  for(const s of [2990,3030,3240,3285])for(const e of [-1,1]){setS(s);acorn(s+(e>0?10:0),e*7.7,e,4.8)}
  setS(2957);signals(2957,8,1)
 }
 // ---------- 9. stadium and the seawall straight ----------
 function stadium(){
  const c={lo:2900,hi:4330,g:new Bag,o:new Bag,d:new Bag,h:new Bag,far:1};farChunks.push(c);setFar(c);
  const L=frame(3812,-242,-1),N=44,R=98,Ry=82,P=(i,r,z)=>{const t=i/N*TAU;return L(R*r*cos(t),Ry*r*sin(t),z)};reserve(L,-104,104,-88,88);
  for(let i=0;i<N;i++){
   const lo=mul([.42,.2,.14],1);const open=i>7&&i<12;const H=open?14:27;
   if(K.pass){const face=(r,z1,z0,r2,cc,k,uv)=>{raw(c.o,P(i,r,z1),P(i+1,r,z1),P(i+1,r2,z0),P(i,r2,z0),cc,k,uv)};
    face(1,12,0,1,[.17,.085,.055],F(4),[i*2,2,i*2+2,0]);face(1.015,13.2,12,1.015,[.36,.33,.28],8,UV4);if(!open){face(1,24,13.2,1,[.12,.11,.10],F(1),[i*2+90,3,i*2+92,0]);face(1.03,27,24,1.03,[.2,.2,.21],8,UV4)}
    // inside of the far stand, washed by the lights
    face(.96,H+3,4,.62,mul([.50,.55,.60],open?.5:1),21,[0,0,14,1]);face(.97,H+3.4,H+2.9,1.04,[1.2,1.25,1.3],7,UV4)}
   if(i%2===0)halo(P(i,1.06,5),[.6,.36,.15],3.2)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,b=L(R*1.05*cos(a),Ry*1.05*sin(a),0),n=a;for(const d of [-3,3])post(add(b,[d*-sin(a),0,20]),add(b,[d*-sin(a)*.6,0,52]),.5,steel,4,.3);
   const t=add(b,[0,0,52]),ux=[L.a[0],L.a[1],0];if(K.pass){for(let j=0;j<4;j++)for(let k=0;k<9;k++){const p=add(t,add(mul(ux,(k-4)*1.7),[0,0,j*1.8]));raw(c.o,add(p,add(mul(ux,-.65),[0,0,.65])),add(p,add(mul(ux,.65),[0,0,.65])),add(p,add(mul(ux,.65),[0,0,-.65])),add(p,add(mul(ux,-.65),[0,0,-.65])),[2.6,2.8,3],7,UV4)}}
   halo(add(t,[0,0,3]),[1.1,1.2,1.3],15);halo(add(t,[0,0,3]),[.20,.23,.28],46)}
  halo(L(0,0,38),[.13,.15,.18],150);light(L(0,0,30),[1.2,1.3,1.4],60,{size:0});
  // lots between the road and the ballpark
  for(let s=3345;s<3680;s+=34){setS(s);for(const x of [-45,-85])if(x>-60||s<3760-120)cobra(s,x,1,11,SOD,2.2)}
  for(let s=3784;s<4005;s+=24){setS(s);globes(s,-123,6);if(s%48<24)palm(s+12,-124,7.5+rnd()*2)}
  for(let i=0;i<7;i++){const s=3800+i*27,x=-(34+rnd()*62);setS(s);boat(at(s,x,SEA),rnd()*6,rnd()<.7?'sail':'motor',{l:9+rnd()*4,b:1.7,f:1.05,m:13,c:[.6,.6,.58]})}
  for(let i=0;i<46;i++){const s=3345+rnd()*330,x=-(18+floor(rnd()*3)*11);setS(s);parked(s,x,pick(['saloon','offroad','saloon']),rnd()<.5?1:-1)}
 }
 function tallShip(){
  // the museum barque alongside the sea wall, dressed with lamps
  setS(3520);const L=frame(3520,30,1),yaw=atan2(-L.a[1],-L.a[0]),c=cos(yaw),s=sin(yaw),b=L(0,0,SEA),P=(x,y,z)=>[b[0]+x*c-y*s,b[1]+x*s+y*c,b[2]+z];
  boat(b,yaw,'hull',{l:58,b:5,f:5.2,c:[.07,.075,.085],s:[.62,.58,.48]});
  const bulbs=(a,d,n,hc=[.75,.50,.24])=>{for(let i=0;i<=n;i++){const p=lerp(a,d,i/n);p[2]-=1.2*4*(i/n)*(1-i/n)*.5;post(p,add(p,[0,0,-.2]),.07,[2.8,2.0,1.0],5,.08,7,true);halo(p,hc,.95)}};
  const tops=[];for(const [x,h] of [[-16,30],[0,36],[16,33]]){const k=[.50,.38,.24];post(P(x,0,4),P(x,0,h*.55),.42,k,8,.34);post(P(x,0,h*.55),P(x,0,h),.28,k,7,.1);tops.push(P(x,0,h));
   for(const [t,w] of [[.34,9.5],[.5,8.6],[.64,7.2],[.78,5.6],[.9,3.8]]){post(P(x+.5,-w,h*t),P(x+.5,w,h*t),.13,k,6,.13);post(P(x+.5,-w*.9,h*t+.28),P(x+.5,w*.9,h*t+.28),.26,[.62,.58,.5],6,.26)}
   for(const e of [-1,1])for(const d of [-2.4,-.8,.8,2.4])post(P(x+d,e*4.9,5.2),P(x+d*.15,e*.3,h*.55),.028,[.14,.13,.12],3);for(const e of [-1,1])for(let j=1;j<7;j++)post(P(x-2.4*(1-j/8),e*(4.9-j*.58),5.2+j*(h*.55-5.2)/8),P(x+2.4*(1-j/8),e*(4.9-j*.58),5.2+j*(h*.55-5.2)/8),.016,[.14,.13,.12],3);
   light(P(x,0,9),[1.6,1.15,.6],11,{size:0});halo(P(x,0,h),[1,.1,.05],1.8)}
  const bow=P(39,0,11),stem=P(28,0,6.6),stern=P(-28.5,0,7);post(stem,bow,.3,[.5,.38,.24],7,.12);
  for(const [a,d,n] of [[bow,tops[2],26],[tops[2],tops[1],14],[tops[1],tops[0],14],[tops[0],stern,24]]){post(a,d,.03,[.12,.12,.12],3);bulbs(a,d,n)}
  for(const x of [-21,-8,8,21]){const M=(i,j,k)=>P(x+(i?3.2:-3.2),(j?1:-1)*1.7,k?7:5);for(const [A,B,C,D] of [[M(1,0,1),M(0,0,1),M(0,0,0),M(1,0,0)],[M(0,1,1),M(1,1,1),M(1,1,0),M(0,1,0)]]){q(A,B,C,D,[.6,.57,.5]);const o=mul(nr(A,B,D),.03),m=(u,v)=>add(lerp(lerp(A,B,u),lerp(D,C,u),v),o);for(let i=0;i<3;i++)em(m(.12+i*.3,.25),m(.28+i*.3,.25),m(.28+i*.3,.65),m(.12+i*.3,.65),[1.6,1.1,.5])}q(M(0,1,1),M(1,1,1),M(1,0,1),M(0,0,1),[.4,.3,.2],19,UV4,up);light(P(x,-3,6.2),[1.3,.9,.45],5,{size:0})}
  for(let x=-25;x<=25;x+=2.5)for(const e of [-1,1]){post(P(x,e*4.6,5.2),P(x,e*4.6,6.1),.05,[.6,.56,.48],4);post(P(x,e*4.6,6.1),P(x+2.5,e*4.6,6.1),.05,[.6,.56,.48],4)}
  // gangway, gate and board on the sea wall
  for(const a of [-1,1]){post(L(a,-19.4,.1),L(a,-19.4,3.6),.1,iron,6);post(L(a,-19.2,1),L(a,-4.5,3.4),.05,iron,4)}q(L(-1,-19.4,.5),L(1,-19.4,.5),L(1,-4.5,2.4),L(-1,-4.5,2.4),wood,19,UV4,up);lsign(L,0,-19.5,3.2,5.2,1.1,'barque',1.3);light(L(0,-20.5,3),mul(WARM,.9),5,{size:1.2,hc:[.5,.35,.18]})
 }
 function wheel(){
  const s0=4226,x0=35;setS(s0);const L=frame(s0,x0,1,-PI/2),R=23,Z0=27.5,N=20,col=[[2.6,1.5,.5],[2.4,.35,.25],[2.5,2.2,1.5],[.4,1.1,2.4]],P=(i,r,v)=>L(r*sin(i/N*TAU),v,Z0+r*cos(i/N*TAU));
  for(let i=0;i<N;i++){for(const v of [-1.3,1.3]){post(P(i,R,v),P(i+1,R,v),.12,[.6,.6,.62],5);post(P(i,R*.62,v),P(i+1,R*.62,v),.07,[.6,.6,.62],4);post(P(i,1,v*.6),P(i,R,v),.06,[.6,.6,.62],4)}post(P(i,R,-1.3),P(i,R,1.3),.08,steel,4);
   for(let j=0;j<7;j++){const r=5+j*3,c=col[(i+(j>>1))%4];const p=P(i,r,-1.5);post(p,add(p,[0,0,.3]),.14,c,5,.14,7,true);halo(p,mul(c,.5),1.5)}
   for(const h of [.25,.5,.75]){const p=P(i+h,R*.998,-1.5),c=col[i%4];post(p,add(p,[0,0,.28]),.13,c,5,.13,7,true);halo(p,mul(c,.5),1.4)}
   const g=P(i,R,0);post(g,add(g,[0,0,-1]),.05,steel,4);const G=(a,v,w)=>add(g,add(add(mul(L.a,a),mul(L.out,v)),[0,0,w]));const k=pick([[.5,.06,.06],[.06,.2,.4],[.5,.36,.08],[.08,.3,.2]]);for(let j=0;j<8;j++){const a=j/8*TAU,b=(j+1)/8*TAU;q(G(1.1*cos(b),1.1*sin(b),-1.9),G(1.1*cos(a),1.1*sin(a),-1.9),G(.9*cos(a),.9*sin(a),-2.9),G(.9*cos(b),.9*sin(b),-2.9),k);q(G(1.25*cos(a),1.25*sin(a),-1),G(1.25*cos(b),1.25*sin(b),-1),G(0,0,-.5),G(0,0,-.5),k)}
   if(i%5===0)light(P(i,R*.7,-3),[1.1,.7,.45],11,{size:0})}
  for(const e of [-1,1])for(const v of [-2.4,2.4]){post(L(e*12,v*1.5,.15),L(0,v,Z0),.34,[.62,.62,.64],7,.24);post(L(e*6,v*1.25,Z0*.5),L(0,v*1.25,Z0*.5),.12,[.6,.6,.62],5)}post(L(0,-2.6,Z0),L(0,2.6,Z0),.7,[.6,.6,.62],9);halo(L(0,-2.8,Z0),[.6,.42,.22],4);
  box(L,-9,9,-4,4,.15,1.1,wood,19);box(L,-2.5,2.5,-6.4,-4.4,.15,3,[.5,.12,.1],21,{uv:[0,0,14,1]});em(L(-1.6,-6.45,2.4),L(1.6,-6.45,2.4),L(1.6,-6.45,1.4),L(-1.6,-6.45,1.4),[1.5,1.1,.55]);light(L(0,-7.5,2),[1.2,.8,.4],6,{size:0});halo(L(0,-2,Z0),[.10,.07,.05],30)
 }
 function seawall(){
  for(let s=3345,i=0;s<4020;s+=31,i++){setS(s);twin(s,i%2?-8.6:8.6);if(s<3680&&i%2)for(let j=0;j<3;j++){const p=at(s+8+j*7,-13-rnd()*2,.1);post(p,add(p,[0,0,2.2]),.1,wood,5,.07,16);tree(add(p,[0,0,1.5]),3.8+rnd(),1.9,SG.leaf,[.55,.58,.45],3)}
   if(s>3760&&s<3990){post(at(s+15,-8.5,.15),at(s+15,-8.5,1),.2,iron,7,.16)}else if(i%3===1)bench(s+12,9.4,1)}
  chevrons(3400,3600,1);
  for(const s of [3420,3560,3700]){setS(s);sign(s,8.0,2.0,.6,.78,'speed');post(at(s+.04,8,.1),at(s+.04,8,2.6),.035,steel,4);sign(s-.1,8.0,2.9,0.6,1.6,'banner')}
  // piles under the Long Pier
  for(let s=3784;s<4028;s+=9){setS(s);for(const x of [-10.3,10.3])post(Z(s,x,SEA-1),Z(s,x,-.1),.32,wood,7,.3,16)}
  // anglers' shelters and a hoist along the pier
  for(const [s,e] of [[3830,1],[3905,-1]]){setS(s);const L=frame(s,e*8.4,e);for(const a of [-2.6,2.6])for(const v of [.1,1.5])post(L(a,v,.15),L(a,v,2.7),.06,green,5);q(L(-3,-.2,2.75),L(3,-.2,2.75),L(3,.8,3.3),L(-3,.8,3.3),[.12,.2,.17],21,[0,0,14,1],up);q(L(-3,.8,3.3),L(3,.8,3.3),L(3,1.8,2.75),L(-3,1.8,2.75),[.12,.2,.17],21,[0,0,14,1],up);box(L,-2.2,2.2,.9,1.35,.5,.6,wood,19);light(L(0,.6,2.5),mul(WARM,.8),4.5,{size:1,hc:[.5,.35,.18]})}
  // the finish: lattice gantry, banner, floods
  const s=finish;setS(s-1);for(const e of [-1,1])for(const d of [-.75,.75])for(const x of [7.5,8.5]){post(at(s+d,e*x,.1),at(s+d,e*x,8.4),.07,steel,5);if(x<8)for(let z=.2;z<8;z+=1.6){post(at(s+d,e*7.5,z),at(s+d,e*8.5,z+1.6),.03,steel,3);post(at(s-.75,e*x,z+(d>0?1.6:0)),at(s+.75,e*x,z+(d>0?0:1.6)),.03,steel,3)}}
  for(const d of [-.75,.75])for(const z of [6.2,8.4])post(at(s+d,-8.5,z),at(s+d,8.5,z),.07,steel,5);for(let i=0;i<12;i++){const a=-8.5+i*17/12,b=a+17/12;post(at(s+.75,i%2?b:a,6.2),at(s+.75,i%2?a:b,8.4),.03,steel,3);post(at(s-.75,a,8.4),at(s+.75,b,8.4),.03,steel,3)}
  sign(s-.86,0,6.1,17,2.2,'finish',0,{c:[2.1,2.1,2.1]});for(const x of [-6,-2,2,6]){post(at(s-.75,x,8.5),at(s-2,x,8.9),.04,iron,4);post(at(s-2,x,8.9),at(s-2.1,x,8.7),.1,[2.4,2.4,2.2],6,.22,7,true);light(at(s-2.3,x,8.4),[1.1,1.1,1],6.5,{size:1.5,hc:[.6,.62,.6]})}
 }
 // ---------- 10. the plaza at the end of the Long Pier ----------
 function plaza(){
  const c0=4190,R=62;setS(c0);const C=at(c0);const P=(t,r,z=.15)=>[C[0]+r*sin(t),C[1]+r*cos(t),z];
  const h=heading(c0),N=48;
  for(let i=0;i<N;i++){const a=h+i/N*TAU,b=h+(i+1)/N*TAU;for(let j=0;j<9;j++){const r0=R*j/9,r1=R*(j+1)/9,X=[P(a,r1),P(b,r1),P(b,r0),P(a,r0)];setS(c0-140+((i+N/2)%N)*0);ground(...X,10,X.map(p=>[p[0]-C[0],p[1]-C[1]]))}
   q(P(b,R,.15),P(a,R,.15),P(a,R,SEA-1),P(b,R,SEA-1),conc,14);
   // the railing stops at the causeway and at the mouth of the freight shed (freightShed), on the left as you drive out
   const open=k=>{const rel=(k+.5)/N*TAU-PI;return abs(rel)<.2||rel>.24&&rel<.57};if(!open(i)){post(P(a,R-.5),P(a,R-.5,1.3),.06,green,5);if(open(i+1))post(P(b,R-.5),P(b,R-.5,1.3),.06,green,5);for(const z of [1.25,.85,.5])post(P(a,R-.5,z),P(b,R-.5,z),z>1?.04:.02,green,4)}}
  // the causeway widens into the round, lit by the same old standards as the boulevard
  for(const s of [4036,4062,4088,4114])for(const e of [-1,1]){setS(s);globes(s,e*9.1,5.6)}
  for(let s=4028;s<4134;s+=3){setS(s);for(const e of [-1,1]){const r=x=>{const d=c0-x;return abs(d)<R?sqrt(R*R-d*d):10.4},a=max(10.4,r(s)),b=max(10.4,r(s+3));if(s<4130)ground(...(e>0?[at(s+3,7,.15),at(s+3,10.4,.15),at(s,10.4,.15),at(s,7,.15)]:[at(s+3,-10.4,.15),at(s+3,-7,.15),at(s,-7,.15),at(s,-10.4,.15)]),10,[[7,s],[10.4,s],[10.4,s],[7,s]]);}}
  // ring of lamps with strings of bulbs swagged between them
  // (the second on the left would stand in the way out to the shed: there is none, and no string to it)
  const M=16;for(let i=0;i<M;i++){if(i===1)continue;const a=h+PI+(i+.5)/M*TAU,b=h+PI+(i+1.5)/M*TAU,r=46,p=P(a,r),t=P(a,r,7.4),u=P(b,r,7.4);post(p,P(a,r,1),.3,iron,8,.16);post(P(a,r,1),t,.1,iron,7,.07);post(t,add(t,[0,0,.5]),.2,[2.3,1.8,1.1],8,.28,7,true);post(add(t,[0,0,.5]),add(t,[0,0,.8]),.28,iron,8,.02);light(add(t,[0,0,.2]),mul(WARM,1.6),10,{size:2.6,hc:[1,.64,.3]});
   if(i<M-1&&i!==0){let q0=add(t,[0,0,-.3]);for(let j=1;j<=12;j++){const f=j/12,m=add(lerp(t,u,f),[0,0,-.3-2*4*f*(1-f)*.8]);post(q0,m,.012,iron,3);if(j<12){post(m,add(m,[0,0,-.16]),.05,[2.6,1.9,1],5,.06,7,true);halo(add(m,[0,0,-.1]),[.45,.3,.13],.6)}q0=m}}}
  // pavilion: glass drum, ribs, copper dome, gilded finial
  const G=16,rr=15,V=at(c0+14),D=(i,r,z)=>[V[0]+r*sin(i/G*TAU),V[1]+r*cos(i/G*TAU),z];
  for(let i=0;i<G;i++){
   for(const [z,r] of [[.15,17.6],[.45,17],[.75,16.4]]){q(D(i+1,r,z+.3),D(i,r,z+.3),D(i,r,z),D(i+1,r,z),pale,5);q(D(i,r-.9,z+.3),D(i+1,r-.9,z+.3),D(i+1,r,z+.3),D(i,r,z+.3),pale,5,UV4,up)}
   em(D(i+1,rr,7.2),D(i,rr,7.2),D(i,rr,1.05),D(i+1,rr,1.05),[1.25,1.2,1.1],20,SG.fan);em(D(i+1,rr,9),D(i,rr,9),D(i,rr,7.5),D(i+1,rr,7.5),[1.5,1.0,.5]);
   post(D(i,rr+.15,1.05),D(i,rr+.15,9.2),.26,pale,7);post(D(i,rr+1.8,1.05),D(i,rr+1.8,7.3),.2,pale,7,.17);light(D(i,rr+4,3.2),[1,.7,.36],7,{size:0});
   q(D(i+1,rr+2.4,7.9),D(i,rr+2.4,7.9),D(i,rr+2.4,7.3),D(i+1,rr+2.4,7.3),pale,8);q(D(i,rr,7.9),D(i+1,rr,7.9),D(i+1,rr+2.4,7.9),D(i,rr+2.4,7.9),pale,8,UV4,up);q(D(i,rr,7.3),D(i+1,rr,7.3),D(i+1,rr+2.4,7.3),D(i,rr+2.4,7.3),pale,8,UV4,[0,0,-1]);
   em(D(i+1,rr+2.45,7.25),D(i,rr+2.45,7.25),D(i,rr+2.45,7.12),D(i+1,rr+2.45,7.12),[2.4,1.6,.7]);halo(D(i+.5,rr+2.5,7.2),[.5,.32,.13],1.2);halo(D(i,rr+2.5,7.2),[.5,.32,.13],1.2);
   const dome=t=>[rr*cos(t)*1.02,9+9.2*sin(t)];for(let j=0;j<6;j++){const [r0,z0]=dome(j/6*PI/2),[r1,z1]=dome((j+1)/6*PI/2);q(D(i+1,r1,z1),D(i,r1,z1),D(i,r0,z0),D(i+1,r0,z0),[.16,.40,.34],8);post(D(i,r0+.05,z0),D(i,r1+.05,z1),.13,[.62,.5,.26],4);if(j<5)halo(D(i,r0+.2,z0+.2),[.40,.27,.12],.7)}
   if(i%4===0)for(let j=0;j<1;j++)light(D(i,rr+6,11),mul(WARM,1.1),11,{size:0})}
  post(add(V,[0,0,18]),add(V,[0,0,20.4]),1.6,pale,8,1.4);post(add(V,[0,0,20.4]),add(V,[0,0,22]),1.5,[.7,.55,.25],8,.2);post(add(V,[0,0,22]),add(V,[0,0,27]),.1,[.8,.65,.3],5,.03);light(add(V,[0,0,21]),mul(WARM,1.6),6,{size:4,hc:[.8,.52,.24]});
  const S=frame(c0+14,0,1,-PI/2);lsign(S,0,-19.2,8.6,17,2.9,'longpier',1.35);halo(S(0,-19,10),[.24,.15,.06],9);for(const a of [-8,-2.7,2.7,8])post(S(a,-18.8,7.8),S(a,-18.8,8.8),.06,iron,4);
  for(let i=0;i<10;i++){const a=h+PI+(i<5?-1:1)*(.55+.22*(i%5)),p=P(a,31);post(p,add(p,[0,0,.75]),1.5,conc,10,1.6);const sw=c0+31*cos(a-h),xw=31*sin(a-h);palm(sw,xw,8+rnd()*1.5)}
 }
 // ---------- 11. the freight shed beside the pier ----------
 // A long dark shed on its own piles, open at both ends, from the plaza back toward the shore, and a lit quay on to the shore. In the Friday
 // run Aria leads him into it from the plaza after the race (world.js TURN, SHED). The drive to Siberia starts inside it
 // (../altair-to-siberia/landmarks.js pierShed): the same width and height, walks, floor and lamps, so the race's last picture is the drive's first.
 // B(s,x,z): s along the turned road (SHED.from at the plaza mouth, SHED.to at the shore end), x to the right of whoever drives in toward the shore.
 function freightShed(){
  const B=backAt,t0=SHED.from,t1=SHED.to,t2=4632,W=7.4,K=5.9,Z=10.2,T=5.6,O=6.4,G=8.9,F=unit(sub(B(t0+1),B(t0))),R=unit(sub(B(t0,1),B(t0))),
   dark=[.06,.062,.068],inner=[.2,.18,.16],rust=[.3,.22,.17],tin=[.40,.33,.29],warm=[1.3,.78,.36];
  const slab=(ta,tb,y0,y1,z0,z1,alb,k=14)=>{const P=(i,j,l)=>B(i?tb:ta,j?y1:y0,l?z1:z0);
   q(P(0,0,1),P(0,1,1),P(0,1,0),P(0,0,0),alb,k,UV4,mul(F,-1));q(P(1,1,1),P(1,0,1),P(1,0,0),P(1,1,0),alb,k,UV4,F);
   q(P(1,0,1),P(0,0,1),P(0,0,0),P(1,0,0),alb,k,UV4,mul(R,-1));q(P(0,1,1),P(1,1,1),P(1,1,0),P(0,1,0),alb,k,UV4,R);q(P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1),alb,k,UV4,up)};
  // floor: asphalt with no paint (his lamps and shadow fall on it: uv is metres across and s along), a raised walk to each wall
  const floor=(t,b,w)=>{for(let i=0;i<4;i++){const a=-w+i*w/2,c=a+w/2;ground(B(b,a,.03),B(b,c,.03),B(t,c,.03),B(t,a,.03),1,[[a,b],[c,b],[c,t],[a,t]])}};
  for(let t=t0;t<t1;t+=4){const b=min(t1,t+4);setS(t);floor(t,b,K);
   for(const e of [-1,1]){const a=e*K,c=e*W,lo=min(a,c),hi=max(a,c),o=e*(W+.3);
    ground(B(b,lo,.16),B(b,hi,.16),B(t,hi,.16),B(t,lo,.16),10,[[lo,b],[hi,b],[hi,t],[lo,t]]);
    q(B(t,a,.16),B(b,a,.16),B(b,a,.03),B(t,a,.03),[.3,.3,.31],5,[0,t*.4,.1,b*.4],mul(R,-e));
    qs(B(t,c,Z),B(b,c,Z),B(b,c,.16),B(t,c,.16),inner,43,[t/4,Z/3.7,b/4,.04],1,3,mul(R,-e));
    // outside: corrugated iron down to a dark beam, piles below, a pitched roof
    q(B(t,o,Z+.3),B(b,o,Z+.3),B(b,o,-.5),B(t,o,-.5),tin,43,[t/4,(Z+.3)/3.7,b/4,-.5/3.7],mul(R,e));q(B(t,o+e*.05,-.5),B(b,o+e*.05,-.5),B(b,o+e*.05,-1.2),B(t,o+e*.05,-1.2),[.12,.1,.09],19,[0,0,4,1],mul(R,e));
    q(B(t,0,Z+3.4),B(b,0,Z+3.4),B(b,e*(W+.8),Z+.1),B(t,e*(W+.8),Z+.1),[.2,.19,.18],21,[t*2,0,b*2,1],unit(add(mul(R,e*.4),up)))}
   qs(B(t,-W,Z),B(b,-W,Z),B(b,W,Z),B(t,W,Z),dark,8,UV4,2,1,[0,0,-1]);
   if(t%8===3)for(const e of [-1,1])post(B(t,e*W,SEA-1),B(t,e*W,-1.1),.3,wood,7,.3,16)}
  // lamps down the middle, as many metres apart as in the drive's shed and in the same places from the cars
  for(let t=4463;t>t0+4;t-=18){setS(t);const p=B(t,0,T+1.2);post(add(p,[0,0,.25]),B(t,0,Z),.012,iron,3);post(p,add(p,[0,0,.25]),.22,[2.4,1.6,.85],6,.28,7,true);light(add(p,[0,0,-.3]),mul(warm,1.5),7.5,{size:1.1,hc:[.5,.3,.12]})}
  // both gables: two piers and a lintel round the opening, a pitched top, a lamp either side of the opening
  for(const [ta,tb,e] of [[t0,t0+.7,-1],[t1-.7,t1,1]]){const tf=e<0?ta:tb;setS(ta);
   slab(ta,tb,-G,-O,0,Z+.3,rust);slab(ta,tb,O,G,0,Z+.3,rust);slab(ta,tb,-O,O,T,Z+.3,rust);
   for(let i=0;i<8;i++){const a=-G+i*G/4,c=a+G/4,y=x=>Z+.3+3.4*(1-abs(x)/G);for(const u of [ta,tb])q(B(u,a,y(a)),B(u,c,y(c)),B(u,c,Z+.3),B(u,a,Z+.3),rust,14,UV4,mul(F,u===tf?e:-e))}
   for(const y of [-O-1.4,O+1.4]){const p=add(B(tf,y,T+.6),mul(F,e*.3));post(p,add(p,[0,0,.3]),.2,[2.2,1.6,.9],6,.2,7,true);light(add(p,mul(F,e*.5)),[1,.66,.32],5,{size:1.2,hc:[.5,.33,.16]})}}
  // lamps along the outside toward the pier, and a high row of dim windows, so the shed reads from the race
  for(let t=t0+20;t<t1-10;t+=6){setS(t);const o=-(W+.36);if((t-t0)%36===20){const p=B(t,o-.2,5.2);post(p,add(p,[0,0,.35]),.14,[2.2,1.5,.8],6,.14,7,true);light(B(t,o-1,5),[1.1,.7,.35],5.5,{size:1,hc:[.4,.26,.12]})}
   if((t*7)%5<3)em(B(t,o,8.6),B(t+2.4,o,8.6),B(t+2.4,o,7.7),B(t,o,7.7),[.42,.27,.12])}
  // the quay on to the shore: the same floor in the open, a kerb, lamps
  for(let t=t1;t<t2;t+=4){const b=min(t2,t+4);setS(t);floor(t,b,W);
   for(const e of [-1,1]){const c=e*W;q(B(t,c,.35),B(b,c,.35),B(b,c,SEA-.6),B(t,c,SEA-.6),conc,14,UV4,mul(R,e));q(B(t,c,.35),B(b,c,.35),B(b,c-e*.4,.35),B(t,c-e*.4,.35),conc,5,UV4,up)}
   if((t-t1)%32===16)for(const e of [-1,1]){const p=B(t,e*(W-.6),0);post(p,add(p,[0,0,6.4]),.1,iron,6,.07);post(add(p,[0,0,6.4]),add(p,[0,0,6.75]),.2,[2.3,1.7,1],6,.22,7,true);light(add(p,[0,0,6.2]),warm,9,{size:1.6,hc:[.6,.4,.18]})}}
 }
 // ---------- far city, far shore ----------
 function horizon(){
  const A=at(330),B=at(4000),dir=unit(sub(B,A)),R=[dir[1],-dir[0],0],W=(u,v,z)=>[A[0]+dir[0]*u+R[0]*v,A[1]+dir[1]*u+R[1]*v,z];
  const c={lo:-1e4,hi:1e4,g:new Bag,o:new Bag,d:new Bag,h:new Bag,far:1};farChunks.push(c);setFar(c);
  if(K.pass){const s=5200,m=mul(add(A,B),.5);for(const [x0,y0] of [[-1,-1],[0,-1],[-1,0],[0,0]]){const P=[[x0,y0+1],[x0+1,y0+1],[x0+1,y0],[x0,y0]].map(p=>[m[0]+p[0]*s,m[1]+p[1]*s,SEA]);raw(c.g,...P,[1,1,1],12,UV4)}}
  // three ridges across the water, lit houses along their feet
  const ridge=(v,h,col,seed,sc,lo=-2600,hi=6400)=>{const n=70,H=i=>h*(.45+.55*sin(i*.21+seed)*sin(i*.083+seed*2)+.18*sin(i*.9+seed*3))+14;for(let i=0;i<n;i++){const u0=mix(lo,hi,i/n),u1=mix(lo,hi,(i+1)/n),h0=max(9,H(i)),h1=max(9,H(i+1));if(K.pass)raw(c.o,W(u0,v,h0),W(u1,v,h1),W(u1,v,SEA),W(u0,v,SEA),col,23,[u0/sc,0,u1/sc,h/sc])}};
  ridge(3300,330,[.020,.026,.050],1.2,34);ridge(2500,190,[.014,.019,.036],4.1,26);ridge(1900,74,[.008,.011,.020],2.3,17);
  for(let i=0;i<150;i++){const u=-1500+rnd()*6500,v=1840;halo(W(u,v,1+rnd()*8),pick([[1.6,.9,.34],[1.6,.9,.34],[1.3,1.45,1.7]]),4+rnd()*5)}
  // container port opposite the piers: gantry cranes under white floods
  for(let i=0;i<9;i++){const u=300+i*118+(i%3)*22,v=1040+40*sin(i),p=W(u,v,0),cc=i%3===1?[.30,.10,.06]:[.12,.2,.3],X=mul(dir,14),Y=mul(R,-12);
   if(K.pass){const bar=(a,b,r)=>{const m=unit(sub(b,a)),s=mul(unit(cross(m,[R[0],R[1],.01])),r);raw(c.o,add(a,s),add(b,s),sub(b,s),sub(a,s),mul(cc,.9),8,UV4);const t=mul(R,r);raw(c.o,add(a,t),add(b,t),sub(b,t),sub(a,t),mul(cc,.6),8,UV4)};
    for(const e of [-1,1]){const o=add(p,mul(X,e));bar(o,add(o,[0,0,52]),1.4);bar(add(o,[0,0,30]),add(add(o,[0,0,30]),mul(X,-2*e)),1.1)}const t=add(p,[0,0,52]);bar(sub(t,X),add(t,X),1.5);const boom=i%4===0?[0,0,62]:add(mul(R,-70),[0,0,0]);bar(add(t,mul(R,34)),add(t,boom),1.5);bar(t,add(t,[0,0,24]),1);bar(add(t,[0,0,24]),add(t,boom),.5);bar(add(t,[0,0,24]),add(t,mul(R,34)),.5)}
   halo(add(p,[0,0,50]),[1.5,1.6,1.7],13);halo(add(p,[0,0,78]),[1,.08,.04],7);halo(add(p,[0,0,12]),[1.7,1.2,.6],18)}
  if(K.pass)for(let i=0;i<60;i++){const u=200+rn2()*1150,v=1070+rn2()*60,w=12+rn2()*26,h=3+floor(rn2()*5)*2.6,cc=pick2([[.14,.05,.03],[.04,.08,.12],[.12,.1,.05],[.06,.09,.07]]);raw(c.o,W(u-w,v,h),W(u+w,v,h),W(u+w,v,SEA),W(u-w,v,SEA),cc,21,[0,0,20,1])}
  // a lighthouse on its rock
  {const p=W(2050,700,SEA);for(let i=0;i<7;i++){const a=i*TAU/7,b=(i+1)*TAU/7;if(K.pass)raw(c.o,add(p,[9*sin(a),9*cos(a),8]),add(p,[9*sin(b),9*cos(b),8]),add(p,[34*sin(b),34*cos(b),0]),add(p,[34*sin(a),34*cos(a),0]),[.03,.034,.04],14,UV4)}post(add(p,[0,0,7]),add(p,[0,0,27]),2.6,[.75,.74,.7],10,1.8);post(add(p,[0,0,27]),add(p,[0,0,30]),1.5,[3,3,2.4],8,1.5,7,true);post(add(p,[0,0,30]),add(p,[0,0,32]),1.9,iron,8,.1);halo(add(p,[0,0,28.5]),[1.4,1.3,1.0],15);light(add(p,[0,0,34]),[.7,.7,.6],18,{size:0})}
  // the towers behind the first row
  const tower=(s,x,w,d,h,st)=>{const L=frame(s,x,-1,(rnd()-.5)*.2),cc=pick([[.05,.058,.075],[.072,.066,.06],[.04,.045,.058],[.085,.074,.062]]),u=floor(rnd()*900)*1.0,vv=floor(rnd()*900),dark=.7;if(!plot(L,-w/2,w/2,0,d,58)){for(let i=0;i<4;i++)rnd();return}
   const r1=rnd(),r2=rnd(),r3=rnd(),r4=rnd();if(!K.pass)return;
   const slab=(a,v0,v1,z0,z1,c1=cc,k=15)=>{const fu=2*a/3.4,fv=(z1-z0)/3.7,fd=(v1-v0)/3.4,y=vv+z0/3.7;raw(c.o,L(-a,v0,z1),L(a,v0,z1),L(a,v0,z0),L(-a,v0,z0),c1,k,[u,y+fv,u+fu,y]);raw(c.o,L(-a,v1,z1),L(-a,v0,z1),L(-a,v0,z0),L(-a,v1,z0),mul(c1,.75),k,[u+60,y+fv,u+60+fd,y]);raw(c.o,L(a,v0,z1),L(a,v1,z1),L(a,v1,z0),L(a,v0,z0),mul(c1,.8),k,[u+120,y+fv,u+120+fd,y]);raw(c.o,L(-a,v1,z1),L(a,v1,z1),L(a,v0,z1),L(-a,v0,z1),[.03,.03,.035],8,UV4)};
   if(r1<.4)slab(w/2,0,d,0,h);else if(r1<.8){slab(w/2,0,d,0,h*.62);slab(w*.38,d*.12,d*.88,h*.62,h*.86);slab(w*.26,d*.24,d*.76,h*.86,h)}else{slab(w/2,0,d,0,h*.9);slab(w*.3,d*.2,d*.8,h*.9,h,[.05,.05,.06])}
   const crown=pick2([[1.0,.66,.3],[.5,.7,1.1],[1.1,1.0,.8],[.2,.5,1.2]]);
   if(r2<.42){const a=r1<.4?w/2:r1<.8?w*.26:w*.3,v0=r1<.4?0:d*.22;raw(c.o,L(-a-.2,v0-.2,h),L(a+.2,v0-.2,h),L(a+.2,v0-.2,h-1.3),L(-a-.2,v0-.2,h-1.3),mul(crown,1.3),7,UV4);raw(c.o,L(-a-.2,v0+d*.5,h),L(-a-.2,v0-.2,h),L(-a-.2,v0-.2,h-1.3),L(-a-.2,v0+d*.5,h-1.3),crown,7,UV4);raw(c.o,L(a+.2,v0-.2,h),L(a+.2,v0+d*.5,h),L(a+.2,v0+d*.5,h-1.3),L(a+.2,v0-.2,h-1.3),crown,7,UV4);halo(L(0,v0,h),mul(crown,.10),w*.9)}
   if(h>100){const z=h+16+20*r3;post(L(0,d/2,h),L(0,d/2,z),.7,steel,4,.12);halo(L(0,d/2,z),[1.2,.1,.05],4.5);halo(L(-w*.2,d/2,h+1),[.9,.08,.04],3)}};
  for(let i=0;i<260;i++){const s=-140+rnd()*3150,x=-(66+rnd()**1.4*330),core=exp(-(((s-900)/900)**2)),h=26+rnd()*40+core*rnd()**1.5*170;tower(s,x,20+rnd()*22,18+rnd()*18,s>2180?min(h,46):h)}
  for(let i=0;i<46;i++){const s=-150+rnd()*330,x=46+rnd()*90;const L=frame(s,x,1);if(!plot(L,-13,13,0,24,40)){rnd();rnd();continue}const h=40+rnd()*110,u=floor(rnd()*900);if(K.pass){const cc=[.055,.06,.075];raw(c.o,L(-13,0,h),L(13,0,h),L(13,0,0),L(-13,0,0),cc,15,[u,h/3.7,u+8,0]);for(const a of [-13,13])raw(c.o,L(a,a<0?24:0,h),L(a,a<0?0:24,h),L(a,a<0?0:24,0),L(a,a<0?24:0,0),mul(cc,.8),15,[u+30,h/3.7,u+37,0])}}
  // Meridian Spire, the one everybody knows
  {const s=1330,L=frame(s,-118,-1);reserve(L,-20,20,0,40);if(K.pass){const H=232;for(let i=0;i<12;i++){const z0=i*H/12,z1=(i+1)*H/12,f=z=>19*(1-(z/H)**1.35)+1.6,a=f(z0),b=f(z1);for(const [p,r] of [[[-1,-1],[1,-1]],[[-1,1],[-1,-1]],[[1,-1],[1,1]]])raw(c.o,L(p[0]*b,20+p[1]*b,z1),L(r[0]*b,20+r[1]*b,z1),L(r[0]*a,20+r[1]*a,z0),L(p[0]*a,20+p[1]*a,z0),[.075,.078,.09],15,[500,i*5.4+5.4,500+a*.6,i*5.4])}for(const e of [-1,1])for(let i=7;i<12;i++){const f=z=>19*(1-(z/H)**1.35)+1.7,z0=i*H/12,z1=(i+1)*H/12;raw(c.o,L(e*f(z1)-.4,20-f(z1),z1),L(e*f(z1)+.4,20-f(z1),z1),L(e*f(z0)+.4,20-f(z0),z0),L(e*f(z0)-.4,20-f(z0),z0),[1.3,1.1,.75],7,UV4)}post(L(0,20,H),L(0,20,H+38),1.4,[.8,.7,.5],6,.15);halo(L(0,20,H+38),[1.3,.12,.06],7);halo(L(0,18,H),[.5,.42,.28],20)}}
 }
 return()=>{sd2=9;[roadbed,freeway,bridge,downtown,terminal,piers,boulevard,tram,cafe,marina,market,stadium,seawall,tallShip,plaza,wheel,horizon,freightShed].forEach((f,i)=>{K.seed(1310+i*97);f()})}
}

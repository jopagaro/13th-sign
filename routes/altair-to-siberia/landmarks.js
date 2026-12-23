// What stands beside the road between Altair and Siberia: the painted sign sheet, a small facade kit, and the set pieces
// district by district. world.js supplies the road, the light and the drawing.
// ---------- sign sheet ----------
// One 2048 x 4096 canvas. The top row holds eight cut-out room furnishings that the window shader hangs inside lit rooms.
const SG={},SERIF='Georgia,"Times New Roman",serif',SANS='Arial,Helvetica,sans-serif',NARROW='Impact,"Arial Narrow Bold","Arial Black",sans-serif',SCRIPT='"Snell Roundhand","Brush Script MT",Georgia,serif',MONO='"Courier New",Courier,monospace';
// Shop fronts: name, board, lettering, face (serif, sans, narrow, script), neon, what stands in the window, district
const SHOPS={
 d1:['ASHWORTH SHIRTS','#14181f','#e8e2d2',0,0,0,'d'],d2:['Maison Clair','#efe6d6','#3a1c22',3,0,0,'d'],d3:['HARLAN & POOL','#1d1512','#d8b46a',0,0,0,'d'],d4:['LUMEN OPTICS','#0e1c26','#9fe0f2',1,1,14,'d'],
 d5:['Arcade Shoes','#5a1620','#f6e2c4',0,0,0,'d'],d6:['PALMER PIANOS','#0c0c0e','#e4d3a2',0,0,14,'d'],d7:['THE COPPER GRILL','#2a1208','#ff9a4a',2,1,5,'d'],d8:['Osteria Nera','#10241c','#f2e4c0',3,0,5,'d'],
 d9:['CAFE MIRADOR','#f0e2c0','#5a2a14',2,0,2,'d'],d10:['BLACKWELL TOBACCO','#23301f','#e2cb86',0,0,11,'d'],d11:['FOURTH STREET DELI','#b02a20','#fff4dc',2,0,8,'d'],d12:['AURELIA CAMERA','#f2c21e','#15120c',1,0,13,'d'],
 d13:['Bell & Finch Stationers','#1b2a44','#f2ead2',0,0,1,'d'],d14:['CORVID COCKTAILS','#0a0a12','#b07cff',2,1,7,'d'],d15:['CITY DRUG','#0f5a3c','#f4fff6',1,0,11,'d'],d16:['TRAVEL BUREAU','#d8e6ee','#143a5e',1,0,3,'d'],d17:['Delphine','#1c0e18','#f2b6cc',3,1,0,'d'],d18:['FOLIO PRINTS','#e9e4da','#1d1d22',1,0,14,'d'],
 l1:['MOON GATE DUMPLINGS','#7a1612','#ffdc7c',2,0,10,'l'],l2:['Silver Carp Seafood','#0d3b52','#dff4f6',0,0,8,'l'],l3:['RED CRANE TEA','#173a2a','#f0cf7c',0,0,11,'l'],l4:['EAST WIND IMPORTS','#ece0c0','#7c1a14',2,0,14,'l'],
 l5:['PLUM BLOSSOM DUCK','#1c0808','#ff5a34',2,1,10,'l'],l6:['Jade Palace','#0c2018','#4affb0',3,1,5,'l'],l7:['LANTERN BARBER','#f4efe4','#1d3f7a',1,0,12,'l'],l8:['HARMONY HERBS','#31451f','#f3e3a0',0,0,11,'l'],
 l9:['NIGHT MARKET BBQ','#150a0a','#ffb52e',2,1,10,'l'],l10:['Pearl Bakery','#f3d9dc','#8c2440',3,0,2,'l'],l11:['LUCKY 13 GIFTS','#c2241c','#ffe89a',2,0,14,'l'],l12:['GOLDFISH & CO','#e8801e','#fff6e0',1,0,13,'l'],l13:['CLOUD PALACE NOODLE','#12122a','#ff6ab0',2,1,10,'l'],l14:['SILK & BUTTON','#2c1238','#e9cfa0',0,0,0,'l'],
 o1:['Marchetti Tailors','#1a2232','#e6dcc2',0,0,0,'o'],o2:['CANAL ST HARDWARE','#b8371e','#fff2d8',2,0,13,'o'],o3:['THE BRASS RAIL','#12100c','#ffc04a',0,1,7,'o'],o4:["SAL'S PIZZA",'#f2ede2','#b3201a',2,0,2,'o'],
 o5:['UNION BARBERS','#1c2f5c','#f6f2ea',1,0,12,'o'],o6:['ROSSI SHOE REPAIR','#e2c88a','#3a2012',2,0,11,'o'],o7:['1 HOUR PHOTO','#f4c81c','#b01c18',1,0,13,'o'],o8:['CHECKS CASHED','#1a6a34','#fff48a',2,0,3,'o'],
 o9:['TV & RADIO REPAIR','#243038','#dfe9ee',1,0,13,'o'],o10:['Moreau Antiques','#2b1a14','#e6c58a',0,0,14,'o'],o11:['KEYS MADE','#e9e6dc','#1c1c20',2,0,13,'o'],o12:['Cafe Lisboa','#0f3550','#ffe9b8',3,0,5,'o'],
 o13:['LIQUORS','#0e0c10','#ff3a44',2,1,1,'o'],o14:['DONUTS','#f6cfe0','#8a2a52',1,0,2,'o'],o15:['ANCHOR TAVERN','#0b1a22','#54d8ff',0,1,7,'o'],o16:['VIDEO PALACE','#2a1260','#ffd42e',2,0,1,'o'],o17:['FABRIC & THREAD','#6a2438','#f4e4d6',0,0,0,'o'],o18:['MIDTOWN VACUUM','#dfe3e0','#0f4c5c',1,0,9,'o']};
const STOCK={books:1,records:1,flowers:15,grocer:8,laundry:9,herbs:11,bail:13,watch:14,oriel:0,galerie:14,open:2,tattoo:7};
let usedSign={};
// The first use of a named shop keeps its name; after that the next name of the district is taken, so no street repeats itself.
function nextShop(s){const d=s<935?'d':s<1262?'l':'o',gap_=k=>(usedSign[k]||[]).reduce((m,p)=>min(m,abs(p-s)),1e4);let best='',g=-1;const near_={d:'d',l:'lo',o:'ol'}[d];
 for(const k in SHOPS){const o=SHOPS[k][6],v=min(gap_(k),600)-(o===d?0:140);if(near_.includes(o)&&v>g+.5){g=v;best=k}}(usedSign[best]=usedSign[best]||[]).push(s);return best}
function paintSheets(){
 const S=2048,H=4096,c=document.createElement('canvas');c.width=S;c.height=H;const x=c.getContext('2d');
 x.textAlign='center';x.textBaseline='middle';
 let sd=77;const rn=()=>((sd=Math.imul(1103515245,sd)+12345|0)>>>0)/4294967296;
 // shelf packing under the sprite row
 let px=0,py=516,row=0;
 const todo=[],sg=(...a)=>todo.push(a),place=([name,w,h,f])=>{
  if(px+w>S){px=0;py+=row+4;row=0}
  if(py+h>H)throw Error('sign sheet full at '+name);
  x.save();x.beginPath();x.rect(px,py,w,h);x.clip();x.translate(px,py);gw=w;f(w,h);x.restore();
  SG[name]=[(px+1.5)/S,(py+1.5)/H,(px+w-1.5)/S,(py+h-1.5)/H];px+=w+4;row=max(row,h)};
 const font=(p,f=SANS,w='')=>x.font=w+' '+p+'px '+f;
 const rect=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const say=(t,a,b,m)=>x.fillText(t,a,b,m);
 let gw=400;const gap=(t,a,b,g)=>{const ch=[...t],w=ch.map(q=>x.measureText(q).width),tot=w.reduce((p,q)=>p+q,0)+g*(ch.length-1),k=min(1,(gw-34)/tot);x.save();x.translate(a,0);x.scale(k,1);let u=-tot/2;ch.forEach((q,i)=>{x.fillText(q,u+w[i]/2,b);u+=w[i]+g});x.restore()};
 const neon=(col,f,hot='#fff')=>{x.shadowColor=col;x.shadowBlur=26;x.fillStyle=x.strokeStyle=col;f();x.shadowBlur=9;f();x.shadowBlur=0;x.globalAlpha=.8;x.fillStyle=x.strokeStyle=hot;f(1);x.globalAlpha=1};
 const tube=(t,a,b,size,col,fam=SCRIPT,lw=5)=>neon(col,hot=>{font(size,fam,'bold');x.lineWidth=hot?1.6:lw;x.strokeText(t,a,b)});
 const star=(cx,cy,r,col,lw)=>{x.save();x.translate(cx,cy);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=lw;for(let i=0;i<6;i++){x.rotate(PI/3);x.beginPath();x.moveTo(0,r*.2);x.lineTo(0,r);x.stroke();
  for(const t of [.55,.8]){x.beginPath();x.moveTo(-r*.2,r*(t+.16));x.lineTo(0,r*t);x.lineTo(r*.2,r*(t+.16));x.stroke()}}x.fillRect(-r*.1,-r*.1,r*.2,r*.2);x.restore()};
 const person=(u,b,h,col,o={})=>{ // plain standing or seated figure, feet at b
  x.fillStyle=col;const k=h/100;x.beginPath();x.ellipse(u,b-91*k,6.4*k,8.4*k,0,0,7);x.fill();
  x.beginPath();x.moveTo(u-4*k,b-84*k);x.quadraticCurveTo(u-15*k,b-80*k,u-14*k,b-50*k);x.lineTo(u-(o.skirt?13:8)*k,b-(o.skirt?28:46)*k);x.lineTo(u+(o.skirt?13:8)*k,b-(o.skirt?28:46)*k);x.lineTo(u+14*k,b-50*k);x.quadraticCurveTo(u+15*k,b-80*k,u+4*k,b-84*k);x.fill();
  if(!o.bust){x.fillRect(u-7.5*k,b-50*k,6*k,50*k);x.fillRect(u+1.5*k,b-50*k,6*k,50*k)}};
 // ----- sprites, 256 each -----
 const spr=(i,f)=>{x.save();x.translate(i*256,0);x.beginPath();x.rect(2,2,252,252);x.clip();f();x.restore()};
 spr(0,()=>{person(58,252,188,'#d9cfc0');x.fillStyle='#1c2746';x.beginPath();x.moveTo(36,86);x.lineTo(80,86);x.lineTo(88,188);x.lineTo(28,188);x.fill();
  person(134,252,182,'#e2d8ca',{skirt:1});x.fillStyle='#7c1226';x.beginPath();x.moveTo(114,92);x.lineTo(154,92);x.lineTo(170,214);x.lineTo(98,214);x.fill();
  person(206,252,186,'#cfc5b6');x.fillStyle='#2c2a2b';x.beginPath();x.moveTo(184,88);x.lineTo(228,88);x.lineTo(236,206);x.lineTo(176,206);x.fill();rect('#8a7a63',20,244,216,12)});
 spr(1,()=>{for(let r=0;r<5;r++){rect('#3a2c20',6,48+r*42,244,6);for(let i=0;i<19;i++){const h=18+rn()*16,w=5+rn()*6;rect(['#8c3f2c','#b88a3f','#3d6a55','#6d7f95','#c9b79a','#5a2f3c'][floor(rn()*6)],10+i*12.6,48+r*42-h,w,h)}}rect('#3a2c20',4,30,7,226);rect('#3a2c20',244,30,7,226)});
 spr(2,()=>{rect('#9a9da3',0,196,256,9);rect('#5b1d24',0,205,256,51);for(let i=0;i<5;i++){rect('#b9bcc2',24+i*52,222,5,34);rect('#8a1f2a',12+i*52,214,30,10)}person(50,214,112,'#23202a',{bust:1});person(154,214,108,'#2d2320',{bust:1});person(108,194,118,'#d8d4cc',{bust:1});rect('#cfd2d6',186,160,32,36);rect('#8f2630',226,176,16,20)});
 spr(3,()=>{rect('#2b2f36',20,196,130,8);rect('#23262c',26,204,8,52);rect('#23262c',136,204,8,52);rect('#9fc6ea',60,150,52,38);rect('#1c1f24',80,188,10,8);person(186,256,172,'#1b2029');x.fillStyle='#1d3a24';for(let i=0;i<9;i++){x.beginPath();x.ellipse(232+10*sin(i*2),150+i*9,14,7,i,0,7);x.fill()}rect('#5c4a3a',222,226,22,30)});
 spr(4,()=>{rect('#4a2f1f',8,90,78,166);for(let r=0;r<4;r++)for(let i=0;i<8;i++)rect(['#7c2d28','#b18a4a','#2f4d5a','#8c8372'][floor(rn()*4)],13+i*8.6,100+r*40,7,30);x.fillStyle='#ffdf9c';x.beginPath();x.moveTo(176,112);x.lineTo(214,112);x.lineTo(228,148);x.lineTo(162,148);x.fill();rect('#6b5638',192,148,5,108);x.fillStyle='#5d2a22';x.beginPath();x.roundRect(98,176,72,80,14);x.fill()});
 spr(5,()=>{for(const u of [60,190]){rect('#e8e2d4',u-34,194,68,8);rect('#4a3c30',u-3,202,6,54);rect('#ffcf7a',u-3,180,6,14);person(u-42,246,120,'#262028',{bust:1});person(u+42,246,116,'#34231f',{bust:1})}rect('#7a5b35',112,120,30,136)});
 spr(6,()=>{for(const u of [34,222]){const g=x.createLinearGradient(u-18,0,u+18,0);g.addColorStop(0,'#5d4e3a');g.addColorStop(.4,'#d8c49a');g.addColorStop(1,'#54452f');x.fillStyle=g;x.fillRect(u-18,0,36,256)}rect('#6a4a2c',78,188,100,68);rect('#c9a96a',74,182,108,8);person(128,190,104,'#1d1c22',{bust:1});rect('#a98b55',100,84,56,40)});
 spr(7,()=>{rect('#241a24',0,190,256,66);person(60,216,150,'#141019');person(150,206,146,'#18111b',{skirt:1});x.fillStyle='#c99a3c';x.beginPath();x.ellipse(84,150,9,20,.6,0,7);x.fill();rect('#1b1420',196,120,50,136);rect('#51364f',200,126,42,20)});
 // a second row: what the old-quarter shops sell
 const spr2=(i,f)=>{x.save();x.translate(i*256,256);x.beginPath();x.rect(2,2,252,252);x.clip();f();x.restore()},dot_=(c,a,b,r_)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r_,0,7);x.fill()};
 spr2(0,()=>{for(let r=0;r<3;r++){rect('#4a3826',4,60+r*38,248,5);for(let i=0;i<16;i++)rect(['#b5352a','#d9a53a','#3f7d4c','#e4dcc8','#2f5f94'][floor(rn()*5)],8+i*15.2,60+r*38-26,12,26)}for(let i=0;i<4;i++){rect('#6b4a2a',6+i*62,196,58,60);const c=['#e0792a','#b92f2a','#7fa83a','#e3c244'][i];for(let k=0;k<26;k++)dot_(c,12+i*62+rn()*46,176+rn()*26,6.5);rect('#f2e8c8',24+i*62,210,24,14)}});
 spr2(1,()=>{rect('#cfd6da',0,118,256,10);for(let i=0;i<4;i++){rect('#e6eaec',3+i*64,128,58,128);rect('#9aa4aa',3+i*64,128,58,20);dot_('#7c868c',32+i*64,196,23);dot_(['#31506e','#22303c','#6e3f3a','#2c4a52'][i],32+i*64,196,17);dot_('#d94a3a',50+i*64,138,3)}rect('#f0c63c',40,60,70,44);rect('#e6eaec',150,40,90,64)});
 spr2(2,()=>{rect('#b9bec2',0,186,256,8);rect('#7c2118',0,194,256,62);rect('#8d9499',10,52,236,4);for(let i=0;i<6;i++){x.fillStyle=i%2?'#a8541f':'#8c3a14';x.beginPath();x.ellipse(34+i*26,88,9,25,0,0,7);x.fill();rect('#777',33+i*26,54,2,14)}person(212,190,124,'#ece6da',{bust:1});for(const u of [40,96]){rect('#9da3a7',u-20,156,42,30);x.fillStyle='rgba(255,250,240,.55)';for(let i=0;i<3;i++){x.beginPath();x.ellipse(u-8+i*9,142-i*10,9,8,0,0,7);x.fill()}}person(150,232,112,'#241f2b',{bust:1})});
 spr2(3,()=>{rect('#4b2a18',4,40,248,216);for(let r=0;r<6;r++)for(let i=0;i<9;i++){rect('#7a4a28',9+i*27,132+r*20,23,16);rect('#d9b25a',18+i*27,139+r*20,5,3)}for(let i=0;i<10;i++){rect(['#d8cfae','#b8643a','#6e8f64','#c9a24a'][i%4],10+i*24.5,64+(i%3)*4,17,28-(i%3)*4);rect('#2a1a10',8+i*24.5,60+(i%3)*4,21,5)}rect('#2e1a0e',4,94,248,5);for(let i=0;i<10;i++)rect(['#e6dfc9','#7d3b2c','#50705a'][i%3],11+i*24.5,104,15,24)});
 spr2(4,()=>{for(const u of [56,190]){rect('#b9d2dd',u-40,44,80,82);rect('#6a4a30',u-44,40,88,5);rect('#7e1f22',u-24,150,48,50);rect('#7e1f22',u-28,192,60,14);rect('#c6ccd0',u-5,206,10,40);rect('#c6ccd0',u-24,244,48,8);rect('#c6ccd0',u-30,170,6,24)}person(126,252,176,'#dfe6e8');rect('#c73230',118,10,6,26);rect('#f0f0f0',124,10,6,26);rect('#2a4c9c',130,10,6,26)});
 spr2(5,()=>{rect('#3a3230',0,150,256,6);rect('#3a3230',0,246,256,10);for(let i=0;i<4;i++){const u=30+i*34,c=['#b5622a','#8c2a20','#d7a44a','#2a2a30'][i];dot_(c,u,120,13);dot_(c,u,98,9);rect('#4a2f1c',u-2,40,4,58)}rect('#1c1f24',160,86,86,62);rect('#8ab6e0',167,92,64,48);rect('#22252a',12,180,70,62);rect('#5f86b0',18,186,50,46);rect('#c9a24a',100,200,60,44);rect('#7d5a2a',106,206,48,32);for(let i=0;i<5;i++)dot_('#e4c25a',182+i*15,222,5)});
 spr2(6,()=>{rect('#5a3a22',14,170,96,10);rect('#5a3a22',20,180,8,76);rect('#5a3a22',96,180,8,76);x.fillStyle='#3c6a8c';x.beginPath();x.ellipse(44,146,15,24,0,0,7);x.fill();x.fillStyle='#a8472c';x.beginPath();x.ellipse(82,150,11,20,0,0,7);x.fill();rect('#6a4426',140,60,50,196);dot_('#efe6cc',165,90,18);rect('#2a1a10',164,78,2,13);x.fillStyle='#ffd98a';x.beginPath();x.moveTo(212,100);x.lineTo(238,100);x.lineTo(250,134);x.lineTo(200,134);x.fill();rect('#8a6a3a',223,134,5,122);rect('#b08a3c',14,40,80,60);rect('#2c4a3c',20,46,68,48)});
 spr2(7,()=>{for(let i=0;i<5;i++){const u=26+i*51;x.fillStyle='#7e8a8e';x.beginPath();x.moveTo(u-20,196);x.lineTo(u+20,196);x.lineTo(u+14,252);x.lineTo(u-14,252);x.fill();for(let k=0;k<9;k++){x.strokeStyle='#2c5a2c';x.lineWidth=2;const a=u-20+rn()*40,b=120+rn()*50;x.beginPath();x.moveTo(u,198);x.lineTo(a,b);x.stroke();dot_([['#e2486a','#f2a3b4'],['#f2f0e4','#f4d44a'],['#d93a2a','#f08a4a'],['#b06ad0','#e0b4f0'],['#f2c12e','#fff0a0']][i][k%2],a,b,7.5)}}for(let i=0;i<9;i++){x.fillStyle='#2f6034';x.beginPath();x.ellipse(14+i*29,34+6*(i%2),9,26,.3*(i%3-1),0,7);x.fill()}});
 // ----- signs -----
 for(const [k,[t,bg,fg,f,st]] of Object.entries(SHOPS))sg(k,336,64,(w,h)=>{const F_=[SERIF,SANS,NARROW,SCRIPT][f];if(st){rect(bg,0,0,w,h);neon(fg,()=>{font(f===3?44:40,F_,f===1?'bold':'');say(t,w/2,h/2+2,w-26)},'#fff6f0')}
  else{rect(bg,0,0,w,h);if(t.length%3===0){x.strokeStyle=fg;x.lineWidth=2;x.strokeRect(5,5,w-10,h-10)}x.fillStyle=fg;font(f===2?42:f===3?42:36,F_,f===0&&t.length%2?'italic':f===1?'bold':'');if(f===0&&t.length<13)gap(t,w/2,h/2+2,6);else say(t,w/2,h/2+2,w-26)}});
 sg('altair',640,120,(w,h)=>{neon('#2f6bff',()=>{font(84,SANS,'');gap('ALTAIR',w/2,h/2+4,30)},'#e9f1ff');for(const u of [46,w-46])neon('#2f6bff',()=>{x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?5:19;x.lineTo(u+r*sin(a),h/2-r*cos(a))}x.fill()})});
 sg('longpier',700,110,(w,h)=>{rect('#0b0806',0,0,w,h);neon('#ff8a1a',()=>{font(70,SERIF,'bold');gap('LONG PIER',w/2,h/2+4,16)},'#fff0d6')});
 sg('exchange',768,84,(w,h)=>{font(56,SERIF);x.fillStyle='#d9e0ea';gap('MARLOWE  EXCHANGE',w/2,h/2,11)});
 sg('altairv',120,760,(w,h)=>{rect('#05070f',0,0,w,h);x.strokeStyle='#3c6cff';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);[...'ALTAIR'].forEach((t,i)=>neon('#2f6bff',()=>{font(86,SANS,'');say(t,w/2,70+i*106)},'#e9f1ff'));neon('#2f6bff',()=>{x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q_=i%2?7:30;x.lineTo(w/2+q_*sin(a),700-q_*cos(a))}x.fill()})});
 sg('riders',760,92,(w,h)=>{for(let i=0;i<9;i++){const u=42+i*84;rect('#5a2f1c',u-30,52,44,40);if(i%4!==2)person(u-8,96,i%3===1?88:78,['#1d1a22','#2c2420','#1a2430','#30202a'][i%4],{bust:1})}rect('#c9b27a',0,14,w,4);for(let i=0;i<16;i++)rect('#8c6a3a',20+i*48,18,5,12)});
 sg('cassian',640,100,(w,h)=>{neon('#ffb75e',()=>{font(66,SERIF);gap('HOTEL CASSIAN',w/2,h/2,7)},'#fff3d8')});
 sg('brannock',640,100,(w,h)=>{neon('#ffc67a',()=>{font(64,SERIF,'bold');gap('THE BRANNOCK',w/2,h/2,8)},'#fff6e4')});
 sg('hotelv',128,640,(w,h)=>{rect('#1a0a10',0,0,w,h);x.strokeStyle='#ff4a6a';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);[...'HOTEL'].forEach((t,i)=>neon('#ff2348',()=>{font(112,NARROW);say(t,w/2,72+i*124)},'#ffd9e0'))});
 sg('meridianv',150,760,(w,h)=>{rect('#210d12',0,0,w,h);x.strokeStyle='#ffb53c';x.lineWidth=6;x.strokeRect(9,9,w-18,h-18);[...'MERIDIAN'].forEach((t,i)=>neon('#ff9c22',()=>{font(92,NARROW);say(t,w/2,66+i*90)},'#fff0c8'))});
 sg('marquee',760,200,(w,h)=>{rect('#fff1d2',0,0,w,h);for(let i=0;i<4;i++)rect('#d9c69c',0,48+i*48,w,2);x.fillStyle='#16110f';font(50,NARROW);say('THE  GLASS  CONSTELLATION',w/2,30,720);font(42,NARROW);say('LATE  SHOW  FRI  &  SAT  12:15',w/2,82,700);x.fillStyle='#a3151b';font(46,NARROW);say('PORT  AURELIA  FILM  WEEK',w/2,131,700);x.fillStyle='#16110f';font(36,NARROW);say('TWO  SEATS  LEFT   ·   NO  REFUNDS',w/2,177,690)});
 sg('halloran',760,96,(w,h)=>{neon('#fff0cf',()=>{font(70,SERIF,'italic');gap('Halloran & Fitch',w/2,h/2,3)},'#fffaf0')});
 sg('savings',900,84,(w,h)=>{font(54,SERIF,'bold');x.fillStyle='#e8dcc0';gap('PORT AURELIA SAVINGS',w/2,h/2,9)});
 sg('clock',256,256,(w,h)=>{x.fillStyle='#fff3cf';x.beginPath();x.arc(128,128,122,0,7);x.fill();x.strokeStyle='#2a221a';x.lineWidth=9;x.stroke();for(let i=0;i<12;i++){x.save();x.translate(128,128);x.rotate(i*PI/6);rect('#1b1612',-4,-108,8,i%3?14:26);x.restore()}for(const [a,l,u] of [[1.02*PI/6,60,11],[.08,92,7]]){x.save();x.translate(128,128);x.rotate(a);rect('#1b1612',-u/2,-l,u,l+14);x.restore()}});
 sg('park',150,420,(w,h)=>{rect('#0c1230',0,0,w,h);[...'PARK'].forEach((t,i)=>neon('#4fa6ff',()=>{font(96,NARROW);say(t,w/2,64+i*96)}))});
 sg('subway',420,96,(w,h)=>{rect('#10204a',0,0,w,h);font(46,SANS,'bold');x.fillStyle='#f2f4f8';say('FRONT ST STATION',w/2,h/2,390)});
 sg('jazz',300,300,(w,h)=>{neon('#36c8ff',()=>{x.lineWidth=7;x.beginPath();x.arc(150,150,128,0,7);x.stroke()});tube('Blue',150,108,92,'#ff3c9e');tube('Orrery',150,196,78,'#ff3c9e')});
 sg('route',360,110,(w,h)=>{rect('#111',0,0,w,h);font(62,MONO,'bold');x.fillStyle='#ffb02e';say('13 HARBOR',w/2,h/2+3,340)});
 sg('taxi',340,90,(w,h)=>{rect('#f2b31c',0,0,w,h);font(54,SANS,'bold');x.fillStyle='#14110a';say('TAXI STAND',w/2,h/2+3)});
 sg('lantern',760,150,(w,h)=>{rect('#7a1411',0,0,w,h);x.strokeStyle='#e9b648';x.lineWidth=8;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#ffd978';font(88,SERIF,'bold');gap('LANTERN ROW',w/2,h/2+4,14)});
 sg('noodle',330,330,(w,h)=>{rect('#1c0806',0,0,w,h);neon('#ff3a22',()=>{x.lineWidth=8;x.beginPath();x.arc(165,205,92,0,PI);x.closePath();x.stroke()});neon('#ffd24a',()=>{x.lineWidth=5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(112+i*34,186);x.bezierCurveTo(96+i*34,150,130+i*34,136,112+i*34,96);x.stroke()}});neon('#ff3a22',()=>{font(46,NARROW);say('NOODLES',165,52)})});
 sg('tea',130,460,(w,h)=>{rect('#0c2a1c',0,0,w,h);x.strokeStyle='#d8b25a';x.lineWidth=4;x.strokeRect(7,7,w-14,h-14);x.fillStyle='#f2d68a';font(84,SERIF,'bold');['T','E','A'].forEach((t,i)=>say(t,w/2,70+i*94));font(30,SERIF);say('HOUSE',w/2,350);say('OF JADE',w/2,390)});
 sg('herbs',420,90,(w,h)=>{rect('#e6d3a0',0,0,w,h);x.fillStyle='#4a1712';font(48,SERIF,'bold');say('ORCHID APOTHECARY',w/2,h/2+2,390)});
 sg('laundry',420,90,(w,h)=>{rect('#0b3a66',0,0,w,h);font(50,SANS,'bold');x.fillStyle='#eaf6ff';say('COIN LAUNDRY 24H',w/2,h/2+3,396)});
 sg('diner',640,170,(w,h)=>{tube("Dottie's",w*.3,h*.5,122,'#ff3d6d',SCRIPT,6);neon('#43e0ff',()=>{font(82,NARROW);say('DINER',w*.78,h*.5)})});
 sg('open',220,90,(w,h)=>{neon('#ff3030',()=>{font(60,SANS,'bold');say('OPEN',w/2,h/2+3)});x.strokeStyle='#3da0ff';x.lineWidth=4;x.strokeRect(6,6,w-12,h-12)});
 sg('lux',150,560,(w,h)=>{rect('#0d0a1c',0,0,w,h);[...'LUX'].forEach((t,i)=>neon(['#ff2f86','#ff2f86','#ff2f86'][i],()=>{font(172,NARROW);say(t,w/2,108+i*172)}));x.strokeStyle='#46d6ff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16)});
 sg('luxm',560,120,(w,h)=>{rect('#f6f4ff',0,0,w,h);x.fillStyle='#1a1230';font(52,NARROW);say('MIDNIGHT  DOUBLE  BILL',w/2,36,530);font(44,NARROW);x.fillStyle='#b3124e';say('ROBOT  CITY   +   SLOW  ORBIT',w/2,88,530)});
 sg('luxs',240,120,(w,h)=>{rect('#f6f4ff',0,0,w,h);x.fillStyle='#b3124e';font(64,NARROW);say('LUX',w/2,36,220);x.fillStyle='#1a1230';font(40,NARROW);say('OPEN  ALL  NIGHT',w/2,90,222)});
 sg('merid',380,180,(w,h)=>{rect('#fff1d2',0,0,w,h);for(let i=0;i<4;i++)rect('#d9c69c',0,42+i*42,w,2);x.fillStyle='#16110f';font(46,NARROW);say('THE  GLASS',w/2,28,350);say('CONSTELLATION',w/2,74,360);x.fillStyle='#a3151b';font(44,NARROW);say('TONIGHT  12:15',w/2,124,350)});
 sg('cat',240,240,(w,h)=>{neon('#45ff9a',()=>{x.lineWidth=7;x.beginPath();x.moveTo(60,200);x.lineTo(60,100);x.lineTo(52,54);x.lineTo(84,78);x.lineTo(116,78);x.lineTo(148,54);x.lineTo(140,110);x.quadraticCurveTo(190,130,176,200);x.closePath();x.stroke();x.beginPath();x.moveTo(176,196);x.quadraticCurveTo(230,180,206,110);x.stroke()});neon('#ffd13d',()=>{x.beginPath();x.arc(84,106,6,0,7);x.arc(116,106,6,0,7);x.fill()})});
 sg('bail',360,110,(w,h)=>{neon('#ffcf33',()=>{font(64,NARROW);say('PAWN  &  LOAN',w/2,h/2+2,340)})});
 sg('books',420,80,(w,h)=>{rect('#15291f',0,0,w,h);x.fillStyle='#e9d9a8';font(44,SERIF,'italic');say('Ferrier Books & Maps',w/2,h/2+2,400)});
 sg('oriel',420,80,(w,h)=>{rect('#101418',0,0,w,h);x.fillStyle='#dfe4ea';font(44,SERIF);gap('ORIEL',w/2,h/2+2,20)});
 sg('galerie',480,80,(w,h)=>{rect('#1b1714',0,0,w,h);x.fillStyle='#d9cdb6';font(42,SERIF);gap('GALERIE NOCTURNE',w/2,h/2+2,5)});
 sg('vesper',420,80,(w,h)=>{rect('#2a0f18',0,0,w,h);x.fillStyle='#f0d2a0';font(46,SERIF,'italic');say('Vesper Wine Bar',w/2,h/2+2)});
 sg('watch',420,80,(w,h)=>{rect('#0c0e12',0,0,w,h);x.fillStyle='#e6c98c';font(42,SERIF);gap('KESSLER WATCHES',w/2,h/2+2,4)});
 sg('flowers',420,80,(w,h)=>{rect('#233826',0,0,w,h);x.fillStyle='#ffe3ea';font(48,SCRIPT,'bold');say('Night Garden Flowers',w/2,h/2+2,400)});
 sg('records',420,80,(w,h)=>{rect('#e2571e',0,0,w,h);x.fillStyle='#160d08';font(54,NARROW);say('SECOND SIDE RECORDS',w/2,h/2+3,400)});
 sg('grocer',420,80,(w,h)=>{rect('#1a6a3a',0,0,w,h);x.fillStyle='#fff8dc';font(48,SANS,'bold');say('GOLDEN STAR MARKET',w/2,h/2+3,400)});
 sg('tattoo',420,80,(w,h)=>{rect('#0d0d10',0,0,w,h);neon('#ff3b52',()=>{font(52,NARROW);say('NORTH STAR TATTOO',w/2,h/2+3,390)})});
 sg('fwy',760,240,(w,h)=>{x.fillStyle='#0b5a3c';x.beginPath();x.roundRect(0,0,w,h,18);x.fill();x.strokeStyle='#eef4ee';x.lineWidth=7;x.beginPath();x.roundRect(10,10,w-20,h-20,13);x.stroke();x.fillStyle='#f6faf5';font(72,SANS,'bold');x.textAlign='left';say('Canal District',44,82);say('Docks',44,170);x.textAlign='center';x.beginPath();x.moveTo(650,44);x.lineTo(700,104);x.lineTo(670,104);x.lineTo(670,196);x.lineTo(630,196);x.lineTo(630,104);x.lineTo(600,104);x.fill()});
 sg('low',300,130,(w,h)=>{rect('#f2b41c',0,0,w,h);x.strokeStyle='#111';x.lineWidth=7;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#111';font(50,SANS,'bold');say('CLEARANCE',w/2,42,270);font(56,SANS,'bold');say('15 FT 6 IN',w/2,94,260)});
 sg('bridge',420,110,(w,h)=>{rect('#e9e9e2',0,0,w,h);x.strokeStyle='#a31a1a';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#161616';font(38,SANS,'bold');say('DRAWBRIDGE',w/2,36);font(30,SANS,'bold');say('STOP ON RED SIGNAL',w/2,78,390)});
 sg('chev',120,150,(w,h)=>{rect('#ffb61c',0,0,w,h);x.strokeStyle='#141414';x.lineWidth=30;x.beginPath();x.moveTo(36,14);x.lineTo(88,75);x.lineTo(36,136);x.stroke()});
 sg('chevl',120,150,(w,h)=>{rect('#ffb61c',0,0,w,h);x.strokeStyle='#141414';x.lineWidth=30;x.beginPath();x.moveTo(84,14);x.lineTo(32,75);x.lineTo(84,136);x.stroke()});
 sg('rr',200,200,(w,h)=>{x.translate(100,100);for(const a of [PI/4,-PI/4]){x.save();x.rotate(a);rect('#eeeeea',-96,-17,192,34);x.restore()}x.fillStyle='#111';font(22,SANS,'bold');x.save();x.rotate(-PI/4);say('RAILROAD',0,1);x.restore()});
 sg('stop',160,160,(w,h)=>{x.fillStyle='#b3151b';x.beginPath();for(let i=0;i<8;i++)x.lineTo(80+78*cos(i*PI/4+PI/8),80+78*sin(i*PI/4+PI/8));x.fill();x.fillStyle='#fff';font(52,SANS,'bold');say('STOP',80,83)});
 for(const [n,t] of [['stmar','MARLOWE  ST'],['stfro','FRONT  ST'],['stlan','LANTERN  ROW'],['stcan','CANAL  ST'],['stwar','WAREHOUSE  ROW']])sg(n,380,70,(w,h)=>{rect('#0c4a2c',0,0,w,h);x.strokeStyle='#dfe8df';x.lineWidth=4;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#f4f8f2';font(40,SANS,'bold');say(t,w/2,h/2+2,350)});
 sg('banner',110,300,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14285a');g.addColorStop(1,'#0a1430');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#d8b25a';x.lineWidth=3;x.beginPath();x.arc(55,92,32,0,7);x.stroke();x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?9:24;x.lineTo(55+r*sin(a),92-r*cos(a))}x.fillStyle='#e6c474';x.fill();font(25,SERIF);x.fillStyle='#f0e3c0';say('PORT',55,170);say('AURELIA',55,202,100);font(17,SERIF);say('AUTUMN 2006',55,250,100)});
 sg('posters',420,300,(w,h)=>{rect('#2a201b',0,0,w,h);const P=(a,b,u,v,bg,fg,t1,t2,r)=>{x.save();x.translate(a,b);x.rotate(r);rect(bg,0,0,u,v);x.fillStyle=fg;font(30,NARROW);say(t1,u/2,v*.28,u-12);font(17,MONO,'bold');say(t2,u/2,v*.52,u-12);for(let i=0;i<3;i++)x.fillRect(12,v*.66+i*14,(u-24)*(.5+rn()*.5),5);x.restore()};
  P(8,12,120,170,'#c8d4de','#101820','NIGHT SIGNAL','FRI 13 OCT',-.03);P(136,6,120,160,'#b0161d','#ffe9c8','VELVET TIGERS','LIVE AT THE PIER',.04);P(268,16,130,180,'#0a0d16','#57b4ff','PERMAFROST','B2 · NO DAYLIGHT',-.02);P(20,176,130,118,'#e8d48a','#22201a','BOXING','SAT 8 PM',.03);P(166,170,120,122,'#1f5c52','#f0f4e8','SLOW ORBIT','OUT NOW',-.05);P(300,200,108,96,'#d9d9d2','#a51520','LOST CAT','REWARD',.06)});
 sg('siberia',512,330,(w,h)=>KESSLER.stencil(x,w,h));
 sg('frost',256,256,(w,h)=>{star(128,128,118,'#d7e6f8',17);x.globalCompositeOperation='destination-out';for(let i=0;i<500;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('arrow',300,140,(w,h)=>{x.fillStyle='#dfe6ee';x.beginPath();x.moveTo(20,48);x.lineTo(190,48);x.lineTo(190,12);x.lineTo(286,70);x.lineTo(190,128);x.lineTo(190,92);x.lineTo(20,92);x.fill();x.globalCompositeOperation='destination-out';for(let i=0;i<400;i++)x.fillRect(rn()*w,rn()*h,1+rn()*5,1+rn()*3)});
 sg('pier',420,160,(w,h)=>{font(150,NARROW);x.fillStyle='#d8d2c2';say('PIER 9',w/2,h/2+6,400);x.globalCompositeOperation='destination-out';for(let i=0;i<900;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('dock',300,120,(w,h)=>{font(110,NARROW);x.fillStyle='#e7c66a';say('4  5  6',w/2,h/2+6,280)});
 sg('cold',620,130,(w,h)=>{font(96,NARROW);x.fillStyle='#cdd6dc';say('AURELIA COLD STORAGE CO.',w/2,h/2+4,600);x.globalCompositeOperation='destination-out';for(let i=0;i<1200;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('cannery',620,130,(w,h)=>{font(96,NARROW);x.fillStyle='#d9b483';say('HARBOR LIGHT CANNERY',w/2,h/2+4,600);x.globalCompositeOperation='destination-out';for(let i=0;i<1300;i++)x.fillRect(rn()*w,rn()*h,1+rn()*6,1+rn()*3)});
 sg('keepout',220,150,(w,h)=>{rect('#e4e4dc',0,0,w,h);x.strokeStyle='#b01c1c';x.lineWidth=9;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#b01c1c';font(34,SANS,'bold');say('PRIVATE',w/2,46);say('KEEP OUT',w/2,88);font(17,SANS,'bold');x.fillStyle='#222';say('GUARD DOG ON DUTY',w/2,124,200)});
 for(const [i,[t,bg,fg]] of [['NORVIK','#9b3b1e','#f0e6d8'],['PACMERE','#1d4a78','#e8eef2'],['TALLOW LINE','#20604a','#e6ecdc'],['OSTERHAUS','#b88a22','#1a1610'],['MARIS','#7c8288','#16181a'],['HALCYON','#6e1c24','#eadfd0']].entries())sg('box'+i,384,150,(w,h)=>{rect(bg,0,0,w,h);for(let u=0;u<w;u+=12){rect('rgba(0,0,0,.26)',u,0,4,h);rect('rgba(255,255,255,.08)',u+5,0,2,h)}x.fillStyle=fg;font(64,SANS,'bold');say(t,w/2,66,330);font(17,MONO,'bold');say('PAU '+(204117+i*38311)+' '+i,w*.78,128);for(let k=0;k<60;k++)rect('rgba(40,20,8,'+rn()*.4+')',rn()*w,rn()*h,2+rn()*14,1+rn()*3);x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=7;x.strokeRect(0,0,w,h)});
 sg('mural',760,300,(w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#12324a');g.addColorStop(.5,'#5a2352');g.addColorStop(1,'#a0442a');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<7;i++){x.strokeStyle=['#e8a03a','#e0563a','#d8d2bc','#3fa0a8'][i%4];x.lineWidth=15;x.beginPath();x.moveTo(-20,90+i*36);x.bezierCurveTo(200,-60+i*44,420,330-i*16,790,60+i*38);x.stroke()}x.fillStyle='#0c1420';for(let i=0;i<13;i++){const a=i*TAU/13;x.save();x.translate(380+112*cos(a),150+112*sin(a));x.rotate(a);x.beginPath();for(let k=0;k<8;k++){const r=k%2?5:16;x.lineTo(r*sin(k*PI/4),r*cos(k*PI/4))}x.fill();x.restore()}x.fillStyle='#f0e2bd';x.beginPath();x.arc(380,150,58,0,7);x.fill();x.fillStyle='#5a2352';x.beginPath();x.arc(402,138,52,0,7);x.fill()});
 sg('tag',380,170,(w,h)=>{x.lineWidth=9;x.lineJoin='round';font(116,NARROW,'italic');x.strokeStyle='#0c0c10';x.strokeText('ZERO13',w/2,h/2+4,350);x.fillStyle='#8fd0e8';say('ZERO13',w/2,h/2+4,350)});
 sg('tag2',380,170,(w,h)=>{x.lineWidth=10;x.lineJoin='round';font(108,SCRIPT,'bold');x.strokeStyle='#e6dcd0';x.strokeText('Moth',w/2,h/2,350);x.fillStyle='#b8265e';say('Moth',w/2,h/2,350)});
 todo.sort((a,b)=>b[2]-a[2]).forEach(place);SG.used=(py+row)/H;return c
}
// ---------- facade kit ----------
// A frame stands on the building line: a runs left to right as seen from the street, d comes out toward the kerb, z up from the sidewalk.
function frameOf(L,R,zf){const t=unit([R[0]-L[0],R[1]-L[1],0]),n=[t[1],-t[0],0];
 return {L,t,n,len:hypot(R[0]-L[0],R[1]-L[1]),zf,lo:min(L[2],R[2])+.16-zf,P:(a,d,z)=>[L[0]+t[0]*a+n[0]*d,L[1]+t[1]*a+n[1]*d,zf+z]}}
const lineX=(s,e,back=0)=>e*(kerb(s)+walk(s)+back);
// Round the outside of a bend a straight front would cut across the sidewalk, so the lot steps back until it clears it.
const lotLog=[];
function lot(e,s0,s1,back=0){let A=at(s0,lineX(s0,e,back)),B=at(s1,lineX(s1,e,back)),t=unit([B[0]-A[0],B[1]-A[1],0]),n=[t[1]*e,-t[0]*e,0],out=0;
 for(let k=1;k<8;k++){const u=mix(s0,s1,k/8),p=at(u,lineX(u,e,back));out=max(out,(p[0]-A[0])*n[0]+(p[1]-A[1])*n[1])}
 if(out>.12){A=add(A,mul(n,out));B=add(B,mul(n,out))}if(out>.8&&PASS)lotLog.push([e,s0,s1,+out.toFixed(1)]);
 setS(clamp((s0+s1)/2,roadStart,roadEnd-1));
 const F=frameOf(e>0?B:A,e>0?A:B,max(A[2],B[2])+.16);F.e=e;F.s=a=>e>0?mix(s1,s0,a/F.len):mix(s0,s1,a/F.len);return F}
const WHITE3=[1,1,1];
function fq(F,a0,a1,z0,z1,d,alb,k=0,uv=[0,0,1,1]){if(PASS)ql(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),alb,k,uv,F.n)}
function fside(F,a,d0,d1,z0,z1,dir,alb,k=0,uv=[0,0,1,1]){if(PASS){const n=mul(F.t,dir),[p,q_]=dir>0?[d1,d0]:[d0,d1];ql(F.P(a,p,z1),F.P(a,q_,z1),F.P(a,q_,z0),F.P(a,p,z0),alb,k,uv,n)}}
function fflat(F,a0,a1,d0,d1,z,dir,alb,k=0,uv=[0,0,1,1]){if(PASS)ql(F.P(a0,d0,z),F.P(a1,d0,z),F.P(a1,d1,z),F.P(a0,d1,z),alb,k,uv,[0,0,dir])}
function fbox(F,a0,a1,d0,d1,z0,z1,alb,k=0,uv){fq(F,a0,a1,z0,z1,d1,alb,k,uv);fside(F,a0,d0,d1,z0,z1,-1,alb,k,uv);fside(F,a1,d0,d1,z0,z1,1,alb,k,uv);fflat(F,a0,a1,d0,d1,z1,1,alb,k,uv);if(z0>1.4)fflat(F,a0,a1,d0,d1,z0,-1,alb,k,uv)}
// emissive quads: no shading
function fglow(F,a0,a1,z0,z1,d,col,k=7,uv=[0,0,1,1]){q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),col,k,uv)}
function fline(F,p,r_,alb,n=5,k=0){for(let i=0;i<p.length-1;i++)lpost(F.P(...p[i]),F.P(...p[i+1]),r_,alb,n,r_,k)}
// masonry: photographed surfaces in real metres, cut into short lengths so the street light has corners to fall on
const TILE=[1.25,2.1,1.4,2.6,3.2,2.2,2.4,2.4];
function wall(F,a0,a1,z0,z1,d,tint,lay,step=4){
 if(!PASS||a1-a0<.01||z1-z0<.01)return;const n=max(1,round((a1-a0)/step)),T=TILE[lay];
 for(let i=0;i<n;i++){const u=mix(a0,a1,i/n),w=mix(a0,a1,(i+1)/n);fq(F,u,w,z0,z1,d,tint,40+lay,[u/T,-z1/T,w/T,-z0/T])}
}
const wallS=(F,a,d0,d1,z0,z1,dir,tint,lay)=>{const T=TILE[lay];fside(F,a,d0,d1,z0,z1,dir,tint,40+lay,[0,-z1/T,abs(d1-d0)/T,-z0/T])};
let roomN=0;usedSign={};
// a pane with a room behind it. type: 0 dark, 1 office, 2 flat, 3 shop, 4 diner, 5 hotel hall, 6 bar, 7 restaurant
function pane(F,a0,a1,z0,z1,d,type,seed=rnd()){const n=(roomN=(roomN*7+13)%997);if(PASS)q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),[type+.02+seed*.96,a1-a0,z1-z0],26,[n+.002,.002,n+.998,.998])}
// a whole curtain of windows on one quad, for the storeys nobody drives past: cells of w by h metres
function glazing(F,a0,a1,z0,z1,d,w,h,type,seed=rnd()){const nx=max(1,round((a1-a0)/w)),ny=max(1,round((z1-z0)/h)),o=floor(seed*400);
 if(PASS)q(F.P(a0,d,z1),F.P(a1,d,z1),F.P(a1,d,z0),F.P(a0,d,z0),[type+.02+seed*.96,(a1-a0)/nx,(z1-z0)/ny],27,[o,o,o+nx,o+ny])}
function winBay(F,a0,a1,z0,z1,o){
 // one window opening with wall round it, real reveals, a sill and a head
 const w=a1-a0,h=z1-z0,ww=w*(o.ww??.5),wh=h*(o.wh??.56),u=a0+(w-ww)/2,v=u+ww,b=z0+h*(o.sill??.2),t=b+wh,D=-.22,T=o.tint,Y=o.lay,tr=o.trim;
 if(!PASS){rnd();rnd();return}
 wall(F,a0,a1,z0,b,0,T,Y,9);wall(F,a0,a1,t,z1,0,T,Y,9);wall(F,a0,u,b,t,0,T,Y,9);wall(F,v,a1,b,t,0,T,Y,9);
 const rv=mul(tr,.8);fside(F,u,D,0,b,t,1,rv);fside(F,v,D,0,b,t,-1,rv);fflat(F,u,v,D,0,t,-1,mul(rv,.7));
 const lit=rnd(),type=lit<(o.lit??.3)?(o.type??2):0;pane(F,u,v,b,t,D,type,rnd());
 fbox(F,u-.1,v+.1,0,.14,b-.13,b,tr);
 if(o.head!==0){fbox(F,u-.12,v+.12,0,.1,t,t+(o.head??.24),tr)}
}
// cornice: three stepped mouldings and, when asked, brackets
function cornice(F,a0,a1,z,c,big=1){fbox(F,a0-.05,a1+.05,0,.16*big,z-.5*big,z-.28*big,c);fbox(F,a0-.1,a1+.1,0,.34*big,z-.28*big,z-.08*big,mul(c,1.05));fbox(F,a0-.16,a1+.16,0,.55*big,z-.08*big,z+.1*big,mul(c,1.12));
 if(big>=1)for(let a=a0+.5;a<a1-.2;a+=1.1)fbox(F,a-.1,a+.1,0,.32,z-.62,z-.3,mul(c,.9))}
// upper storeys from zb. Detailed for the first storeys, flat glazing above; then roofline, party walls and roof clutter
function upper(F,zb,o){
 const L=F.len,nb=max(2,round(L/(o.bay??3.1))),fh=o.fh??3.5,nf=o.fl??4,det=min(nf,o.det??3);let z=zb;
 const a0=o.pad??0,W=(L-2*a0)/nb;
 for(let f=0;f<nf;f++,z+=fh){
  if(f<det)for(let i=0;i<nb;i++)winBay(F,a0+i*W,a0+(i+1)*W,z,z+fh,o);
  else{const rest=(nf-f)*fh;wall(F,0,L,z,z+rest,0,o.tint,o.lay);glazing(F,0,L,z,z+rest,.03,W*.5+.6,fh,10+(o.hi??(o.type===1?1:2)));
   if(o.piers)for(let i=0;i<=nb;i++)fbox(F,clamp(a0+i*W-.22,0,L-.4),clamp(a0+i*W+.22,.4,L),0,.2,z,z+rest,o.trim);z+=rest;break}
  if(o.band&&f%o.band===0)fbox(F,0,L,0,.12,z+fh-.16,z+fh,o.trim)
 }
 const D=-(o.depth??15);
 for(const [a,dir] of [[0,-1],[L,1]]){if(PASS){wallS(F,a,D,0,F.lo-.6,z+.9,dir,mul(o.tint,.85),o.lay);
  if(o.glaz){const n=round(-D/2.6),O=floor(abs(a)*7+z)*3,[p,r_]=dir>0?[0,D]:[D,0],m=nf,x_=a+dir*.03;q(F.P(x_,p,zb+nf*fh),F.P(x_,r_,zb+nf*fh),F.P(x_,r_,zb),F.P(x_,p,zb),[10.4+(o.type??2),-D/n,fh],27,[O,O,O+n,O+nf])}}}
 // where a side faces a cross street the shop goes round the corner
 if(F.s&&zb<7)for(const [a,dir] of [[0,-1],[L,1]]){const sa=F.s(a);if(!crossings.some(c=>abs(abs(sa-c)-11)<1.2))continue;
  const k=[3,7,105,6,114,101][floor(hsh_(sa,7)*6)],x_=a+dir*.04,S=[rnd(),rnd(),rnd()],zt=min(zb-1,3.5),lamp=k===6?[1,.25,.35]:[1,.82,.56];
  for(let i=0;i<3;i++){const u0=-1.3-i*4.4,u1=u0-3.4,[p,r_]=dir>0?[u0,u1]:[u1,u0];
   if(PASS){q(F.P(x_,p,zt),F.P(x_,r_,zt),F.P(x_,r_,.7),F.P(x_,p,.7),[k+.02+S[i]*.96,3.4,zt-.7],26,[i+7.002,.002,i+7.998,.998]);
    for(const [za,zz,o_] of [[.5,.7,.22],[zt,zt+.22,.16]])fside(F,a+dir*o_,min(u0,u1)-.2,max(u0,u1)+.2,za,zz,dir,o.trim);fside(F,a+dir*.1,(u0+u1)/2-.05,(u0+u1)/2+.05,.7,zt,dir,[.1,.09,.08])}
   light(F.P(a+dir*1.4,(u0+u1)/2,1.7),lamp,1.6,{i:1.3,reach:5.5,noGlow:1})}
  for(let i=0;i<3;i++){const p=F.P(a+dir*.35,-.7-i*4.4,zt+.35);light(p,[1,.74,.42],1,{i:.8,reach:4})}}
 fflat(F,0,L,D,0,z+.2,1,[.1,.1,.11],5);
 wall(F,0,L,z,z+.95,0,o.tint,o.lay);if(o.cor!==0)cornice(F,0,L,z+.95,o.trim,o.cor??1);
 if(PASS&&o.occ!==0)occ.push({s:[F.s?F.s(0):curS,F.s?F.s(L):curS],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,D,0),F.P(0,D,0)],top:F.zf+z});
 F.top=z+.95;return F.top
}
// the order of corners for the hidden() test must turn one way; frames give left, right, back right, back left
// ground floors -------------------------------------------------------------
const STYPE={shop:3,diner:4,hall:5,bar:6,rest:7,dark:0};
const SLIGHT={3:[1,.86,.62],4:[1,.7,.5],5:[1,.74,.4],6:[1,.25,.35],7:[1,.68,.36],0:[0,0,0]};
function awning(F,a0,a1,z,out,drop,col){
 if(!PASS)return;const n=max(2,round((a1-a0)/.55));
 for(let i=0;i<n;i++){const u=mix(a0,a1,i/n),v=mix(a0,a1,(i+1)/n),c=i%2?col:[.55,.53,.48];
  ql(F.P(u,.05,z),F.P(v,.05,z),F.P(v,out,z-drop),F.P(u,out,z-drop),c,5,[u,0,v,1],unit(add(F.n,[0,0,1.2])));
  fq(F,u,v,z-drop-.26,z-drop,out,c,5);ql(F.P(u,.05,z-.02),F.P(v,.05,z-.02),F.P(v,out,z-drop-.02),F.P(u,out,z-drop-.02),mul(c,.5),5,[0,0,1,1],[0,0,-1])}
 for(const a of [a0,a1])if(PASS)ql(F.P(a,.05,z),F.P(a,out,z-drop),F.P(a,out,z-drop-.26),F.P(a,.05,z-.4),mul(col,.6),5,[0,0,1,1],F.t)
}
// a shop: stall riser, display windows with bronze bars, recessed door, sign band with its own lamps
function shop(F,a0,a1,h,o){
 if(o.sign&&(o.kind!=='dark'||o.sign==='*')){if(o.sign==='*'||usedSign[o.sign]){const k=nextShop(curS);o=o.kind==='dark'?{...o,sign:k,lit:[.3,.3,.32]}:{...o,sign:k,kind:'shop',stock:SHOPS[k][5]}}else{usedSign[o.sign]=[curS];if(o.kind==='shop'||!o.kind)o={...o,stock:STOCK[o.sign]}}}
 const sk=o.stock,ty=sk===7?6:sk===5?7:sk===2||sk===10?4:STYPE[o.kind||'shop'],pt=sk===undefined||sk===5?ty:100+sk,f=o.frame||[.1,.085,.07],w=a1-a0,door=o.door??.5,dw=1.15,dc=mix(a0+1.1,a1-1.1,door),zt=h-1.15,R=.48;
 const run=(u,v)=>{if(v-u<.5)return;fbox(F,u,v,-.05,.06,F.lo-.3,R,o.riser||[.16,.15,.15],5);const n=max(1,round((v-u)/(o.bar??2.4)));for(let i=0;i<n;i++){const p=mix(u,v,i/n),r=mix(u,v,(i+1)/n);pane(F,p+.05,r-.05,R,zt,-.06,pt,o.seed??rnd());fbox(F,p-.05,p+.05,-.06,.07,R,zt,f);
   if(ty)light(F.P((p+r)/2,1.1,1.5),SLIGHT[ty],1.5,{i:o.i??1.1,reach:4.6,glowOnly:0,noGlow:1})}fbox(F,v-.05,v+.05,-.06,.07,R,zt,f)};
 run(a0+.1,dc-dw/2);run(dc+dw/2,a1-.1);
 if(door>=0){ // door set back
  fside(F,dc-dw/2,-.9,0,F.lo-.2,zt,1,mul(f,1.3));fside(F,dc+dw/2,-.9,0,F.lo-.2,zt,-1,mul(f,1.3));pane(F,dc-dw/2+.1,dc+dw/2-.1,.12,2.25,-.88,pt);pane(F,dc-dw/2+.06,dc+dw/2-.06,2.35,zt,-.88,pt);fbox(F,dc-dw/2,dc+dw/2,-.95,-.84,2.24,2.36,f);fflat(F,dc-dw/2,dc+dw/2,-.9,.02,.02,1,[.2,.19,.18],18)}
 fbox(F,a0,a1,-.1,.1,zt,h,o.band||[.07,.06,.06],5);fbox(F,a0,a1,0,.2,h-.12,h,mul(f,1.6));
 if(o.sign){const r_=SG[o.sign]||[0,0,1,1],asp=(r_[2]-r_[0])/(r_[3]-r_[1]),sw=min(w-.6,o.sw??(o.big??.8)*asp),sh=sw/asp,m=mix(a0,a1,o.at??.5);fglow(F,m-sw/2,m+sw/2,zt+.5-sh/2+.05,zt+.5+sh/2+.05,.13,o.lit??[1,1,1],22,r_);light(F.P(m,.8,zt+.4),o.glow||[1,.8,.55],1.1,{i:.7,reach:4,noGlow:1})}
 if(o.awn)awning(F,a0+.2,a1-.2,zt+.12,1.35,.62,o.awn);
}
function doorway(F,a,w,h,o={}){const c=o.c||[.12,.07,.05];fside(F,a-w/2,-.5,0,0,h,1,c);fside(F,a+w/2,-.5,0,0,h,-1,c);fbox(F,a-w/2,a+w/2,-.6,-.46,F.lo-.2,h-.5,c,5);pane(F,a-w/2,a+w/2,h-.5,h,-.46,o.lit??2);fbox(F,a-w/2-.2,a-w/2,0,.16,F.lo-.2,h+.2,o.trim||[.5,.46,.4]);fbox(F,a+w/2,a+w/2+.2,0,.16,F.lo-.2,h+.2,o.trim||[.5,.46,.4]);fbox(F,a-w/2-.35,a+w/2+.35,0,.3,h+.2,h+.44,o.trim||[.5,.46,.4])}
function sconceLamp(F,a,z,c=[1,.75,.42],r=1.1){fbox(F,a-.05,a+.05,0,.2,z-.1,z+.02,[.1,.09,.08]);post(F.P(a,.24,z-.02),F.P(a,.24,z+.36),.09,[1.2*c[0],1.2*c[1],1.2*c[2]],6,.13,7);light(F.P(a,.5,z+.2),c,r,{i:1,reach:3.6})}
// iron fire escape: landings, rails and the zigzag of steps
function escape(F,a0,a1,z0,fh,n){
 const c=[.085,.08,.08],D=1.05;if(!PASS)return;
 for(let i=0;i<n;i++){const z=z0+i*fh;fbox(F,a0,a1,0,D,z-.07,z,c);
  for(const h of [.5,.95])fline(F,[[a0,.05,z+h],[a0,D,z+h],[a1,D,z+h],[a1,.05,z+h]],.022,c,3);
  for(let a=a0;a<=a1+.01;a+=(a1-a0)/6)lpost(F.P(a,D,z),F.P(a,D,z+.95),.016,c,3);
  if(i<n-1){const [p,r_]=i%2?[a0+.4,a1-.7]:[a1-.4,a0+.7];for(const d of [.35,.8])fline(F,[[p,d,z],[r_,d,z+fh]],.035,c,4);for(let k=1;k<9;k++){const t=k/9;lpost(F.P(mix(p,r_,t),.35,z+fh*t),F.P(mix(p,r_,t),.8,z+fh*t),.022,c,3)}}}
 fline(F,[[a0+.5,D-.1,z0],[a0+.5,D-.1,z0-2.1]],.02,c,3);fline(F,[[a0+.9,D-.1,z0],[a0+.9,D-.1,z0-2.1]],.02,c,3)
}
function roofTank(F,a,d,z){if(!PASS)return;const w=[.17,.12,.085];for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])lpost(F.P(a+i,d+j,z),F.P(a+i*.8,d+j*.8,z+3),.1,[.12,.11,.11],4);post(F.P(a,d,z+3),F.P(a,d,z+6.2),1.5,tint(w,shade(F.P(a,d+2,z+3),null)),12);post(F.P(a,d,z+6.2),F.P(a,d,z+7.6),1.65,tint([.12,.11,.12],shade(F.P(a,d+2,z+3),null)),12,.05)}
// the flat plinth of a tall building seen over the roofs
function shaft(F,a0,a1,d0,d1,z0,z1,w,h,type,o={}){
 const sd=o.seed??rnd(),G={...F};glazing(G,a0,a1,z0,z1,d1,w,h,type,sd);
 if(PASS){const L=d1-d0,n=max(1,round(L/w)),ny=max(1,round((z1-z0)/h)),c=[type+.02+sd*.96,L/n,(z1-z0)/ny],O=floor(sd*300);
  q(F.P(a0,d0,z1),F.P(a0,d1,z1),F.P(a0,d1,z0),F.P(a0,d0,z0),c,27,[O,O,O+n,O+ny]);q(F.P(a1,d1,z1),F.P(a1,d0,z1),F.P(a1,d0,z0),F.P(a1,d1,z0),c,27,[O+50,O,O+50+n,O+ny]);fflat(F,a0,a1,d0,d1,z1,1,[.1,.1,.12],5)}
 if(o.crown){const c=o.crown;fglow(F,a0,a1,z1-1.3,z1-.8,d1+.06,c,7);if(PASS)for(const [a,s_] of [[a0,-1],[a1,1]])q(F.P(a+s_*.06,d0,z1-.8),F.P(a+s_*.06,d1,z1-.8),F.P(a+s_*.06,d1,z1-1.3),F.P(a+s_*.06,d0,z1-1.3),c,7)}
 if(o.beacon){post(F.P((a0+a1)/2,(d0+d1)/2,z1),F.P((a0+a1)/2,(d0+d1)/2,z1+o.beacon),.18,[.1,.1,.11],4,.05);const p=F.P((a0+a1)/2,(d0+d1)/2,z1+o.beacon);glow(p,.5,[1.2,.1,.06]);light(p,[1,.12,.07],2.4,{glowOnly:1})}
}
// ---------- street things ----------
const BLACKIRON=[.07,.072,.08];
function hydrant(s,x){const c=[.34,.035,.025],a=at(s,x,.16);lpost(a,add(a,[0,0,.5]),.12,c,7,.11);lpost(add(a,[0,0,.5]),add(a,[0,0,.66]),.14,c,7,.04);const r_=unit(sub(at(s,x+1),at(s,x)));lpost(add(add(a,mul(r_,-.22)),[0,0,.38]),add(add(a,mul(r_,.22)),[0,0,.38]),.06,c,6)}
function bin(s,x){const a=at(s,x,.16);lpost(a,add(a,[0,0,.85]),.27,[.1,.13,.11],9,.3);lpost(add(a,[0,0,.85]),add(a,[0,0,1]),.32,[.06,.07,.06],9,.2)}
function meter(s,x){const a=at(s,x,.16);lpost(a,add(a,[0,0,1.15]),.028,[.3,.31,.33],4);lpost(add(a,[0,0,1.15]),add(a,[0,0,1.42]),.07,[.22,.23,.25],6,.05)}
function newsbox(s,x,c){rbox(s-.22,s+.22,x-.2,x+.2,.36,1.2,c,0);for(const d of [-.18,.18])lpost(at(s+d,x,.16),at(s+d,x,.4),.03,BLACKIRON,4)}
function planter(s,x,w=.5){rbox(s-w,s+w,x-.38,x+.38,.16,.72,[.16,.16,.17],44);if(!PASS)return;for(let i=0;i<7;i++){const p=at(s+sin(i*7+s)*w*.8,x+.2*sin(i*4.1),.72),L=shade(p,null),h=.6+.25*sin(i*3+s),r_=mul(unit([sin(i*2),cos(i*2),0]),.35);q(add(sub(p,r_),[0,0,h]),add(add(p,r_),[0,0,h]),add(p,r_),sub(p,r_),tint([.5,.6,.5],L),2,[.48,.61,.99,1])}}
// bare street tree, its branches wound with small warm lamps
function tree(s,x,h=6,lamps=1){
 const bark=[.13,.1,.08],a=at(s,x,.16);rbox(s-.7,s+.7,x-.7,x+.7,.165,.18,[.06,.055,.05],5);
 if(!PASS){for(let i=0;i<90;i++)rnd();if(lamps)light(add(a,[0,0,h*.62]),[1,.72,.38],1.6,{i:.9,reach:5});return}
 let used=0;const R=()=>{used++;return rnd()};
 const go=(p,d,l,r_,n)=>{const e=add(p,mul(d,l));lpost(p,e,r_,bark,5,r_*.6);if(lamps&&n<3)for(let i=0;i<3;i++){const g=lerp(p,e,(i+.5)/3);glowX(add(g,[.05*sin(i*9),.05,.02]),.045,[1.5,1,.5])}
  if(n)for(let i=0;i<(n>2?3:2);i++)go(e,unit(add(d,[(R()-.5)*1.5,(R()-.5)*1.5,(R()-.2)*.6])),l*.72,r_*.6,n-1)};
 go(a,[0,0,1],h*.36,.12,3);for(;used<90;)R();
 if(lamps)light(add(a,[0,0,h*.62]),[1,.72,.38],1.6,{noGlow:1})
}
// point lamp seen from every side: two crossed cards
function glowX(p,r_,c){if(!PASS)return;q(add(p,[-r_,0,r_]),add(p,[r_,0,r_]),add(p,[r_,0,-r_]),add(p,[-r_,0,-r_]),c,17);q(add(p,[0,-r_,r_]),add(p,[0,r_,r_]),add(p,[0,r_,-r_]),add(p,[0,-r_,-r_]),c,17)}
function ropeLine(pts_){const c=[.62,.6,.55];for(let i=0;i<pts_.length;i++){const [s,x]=pts_[i];lpost(at(s,x,.16),at(s,x,1.1),.028,c,6);lpost(at(s,x,.16),at(s,x,.2),.17,c,8);lpost(at(s,x,1.1),at(s,x,1.18),.05,c,6,.02);
  if(i){const [u,v]=pts_[i-1];for(let k=0;k<6;k++){const f=t=>at(mix(u,s,t),mix(v,x,t),1.04-.9*t*(1-t));lpost(f(k/6),f((k+1)/6),.022,[.05,.07,.2],4)}}}}
// people: man() and stroll() in life.js
// traffic lights of one crossing: mast arms over the lanes, side heads, walk boxes, street name plates
function signalSet(c,i){
 const iron=[.11,.115,.12];
 const head=(s,x,z,face,set)=>{rbox(s-.12,s+.12,x-.19,x+.19,z-.56,z+.56,[.035,.04,.035]);for(let k=0;k<3;k++){const y=z+.35-k*.35;if(!PASS)continue;const w=.145,S_=s-.125*face;
   const A=at(S_,x-w*face,y+w),B=at(S_,x+w*face,y+w),C=at(S_,x+w*face,y-w),D=at(S_,x-w*face,y-w);q(A,B,C,D,[k+set*3+.2,0,i/8],23);
   lpost(at(s-.13*face,x-.16,y+.17),at(s-.34*face,x-.16,y+.15),.012,[.03,.03,.03],3);lpost(at(s-.13*face,x+.16,y+.17),at(s-.34*face,x+.16,y+.15),.012,[.03,.03,.03],3)}
  if(set===0)for(let k=0;k<3;k++)light(at(s-.3*face,x,z+.35-k*.35),sigCol[k],1.2,{glowOnly:1,dyn:()=>sigLit(i,k)?sigCol[k]:[0,0,0]})};
 for(const f of [1,-1]){const s=c+8.6*f,x=(kerb(c)+.7)*f;
  lpost(at(s,x,.1),at(s,x,6.4),.11,iron,7,.08);lpost(at(s,x,6.1),at(s,x-5.6*f,6.5),.07,iron,6,.04);
  head(s,x-5.2*f,5.9,f,0);head(s,x-2.6*f,5.75,f,0);head(s,x-.34*f,3.4,f,0);
  board(s-.13*f,x-3.9*f,6.62,1.7,.32,SG[['stfro','stmar','stcan','stfro','stlan'][i]],{k:22,c:[.62,.62,.62],back:f>0});
  if(f<0)board(s+.13,x-3.9*f,6.62,-1.7,.32,SG[['stfro','stmar','stcan','stfro','stlan'][i]],{k:22,c:[.5,.5,.5]})}
}
// side streets: sidewalks, two rows of facades, lamps and something to close the view
function sideStreet(c,i){
 for(const e of [-1,1]){
  const kw=kerb(c);setS(c);
  for(const f of [-1,1]){
   const s0=c+f*7.5,s1=c+f*11;
   if(PASS)for(let j=0;j<6;j++){const xa=e*(kw+walk(c)+j*13.5),xb=e*(kw+walk(c)+(j+1)*13.5),P=[at(s0,xa,.16),at(s0,xb,.16),at(s1,xb,.16),at(s1,xa,.16)];q(P[0],P[1],P[2],P[3],null,18,[xa,s0,xb,s1],P.map(p=>shade(p,up)));ql(at(s0,xa,.16),at(s0,xb,.16),at(s0,xb,0),at(s0,xa,0),[.3,.3,.31],5,[0,0,1,1],unit(sub(at(s0-f,xa),at(s0,xa))))}
   // facade along the side street, from just behind the corner building
   const X0=e*(kw+walk(c)+15.4),X1=e*(kw+walk(c)+84),A=at(s1,X0),B=at(s1,X1);
   const F=frameOf(e*f>0?A:B,e*f>0?B:A,A[2]+.16);F.s=()=>c;
   const st=STYLES[(i*3+e+f+6)%STYLES.length];
   wall(F,0,F.len,0,4.2,0,st.tint,st.lay,7);for(let a=3;a<F.len-3;a+=6.5)pane(F,a-1.7,a+1.7,.6,3.3,.04,rnd()<.45?3:0);
   upper(F,4.2,{...st,det:0,fl:3+floor(rnd()*4),occ:0});
   light(at(c+f*6.5,e*(kw+9),5.4),[1,.8,.55],2.4,{i:1.9,reach:10,noGlow:1});light(at(c+f*6.5,e*(kw+18),6),[1,.8,.55],2.4,{i:1.5,reach:10,noGlow:1});
   for(const x of [26,52,78]){const p=at(c+f*8.2,e*(kw+x),.16);lpost(p,add(p,[0,0,6.5]),.08,BLACKIRON,5);glowX(add(p,[0,0,6.6]),.2,[1.4,1,.6]);light(add(p,[0,0,6.4]),[1,.74,.42],1.7,{i:1.3,reach:8})}
   if(rnd()<.8)parked(pick(['saloon','offroad','saloon']),c+f*6.2,e*(kw+20+rnd()*26),PI/2*f,pick(PAINTJOBS))
  }
  // what closes the side street
  const A=at(c-24,e*(kw+96)),B=at(c+24,e*(kw+96)),F=frameOf(e>0?B:A,e>0?A:B,A[2]);F.s=()=>c;
  wall(F,0,F.len,0,5,0,[.5,.46,.4],3,8);for(let a=4;a<44;a+=5)pane(F,a,a+3,.8,4.2,.05,rnd()<.6?5:0);shaft(F,4,F.len-4,-18,0,5,34+rnd()*30,2.3,3.5,1,{beacon:rnd()<.5?6:0});
 }
}
const PAINTJOBS=[[.02,.02,.025],[.35,.35,.36],[.04,.07,.2],[.3,.05,.07],[.5,.49,.45],[.09,.1,.1],[.05,.13,.1],[.18,.17,.16]];
// ---------- building styles ----------
const LIME=[.66,.6,.5],STYLES=[
 {lay:3,tint:[.62,.58,.52],trim:[.5,.46,.4],fl:6,fh:3.6,type:1,lit:.22,piers:1,band:2,cor:1.3},
 {lay:0,tint:[.5,.46,.44],trim:[.42,.38,.33],fl:5,fh:3.4,type:2,lit:.3,cor:1},
 {lay:1,tint:[.52,.46,.42],trim:[.46,.43,.38],fl:6,fh:3.4,type:2,lit:.28,band:3,cor:1.1},
 {lay:4,tint:[.42,.42,.44],trim:[.3,.31,.33],fl:8,fh:3.5,type:1,lit:.3,ww:.72,wh:.6,head:0,cor:0},
 {lay:3,tint:[.5,.5,.52],trim:[.42,.42,.43],fl:7,fh:3.6,type:1,lit:.25,piers:1,cor:1.2,wh:.64},
 {lay:2,tint:[.5,.46,.43],trim:[.36,.33,.3],fl:5,fh:3.3,type:2,lit:.58,cor:.9}];
const OLD=[
 {lay:0,tint:[.5,.42,.38],trim:[.4,.36,.3],fl:3,fh:3.2,type:2,lit:.58,cor:1.1,bay:2.4,ww:.46},
 {lay:1,tint:[.5,.42,.36],trim:[.12,.2,.17],fl:3,fh:3.3,type:2,lit:.58,cor:1.2,bay:2.5,ww:.48},
 {lay:6,tint:[.42,.37,.31],trim:[.3,.1,.07],fl:3,fh:3.1,type:2,lit:.58,cor:1,bay:2.6,ww:.5},
 {lay:2,tint:[.52,.44,.4],trim:[.34,.32,.28],fl:4,fh:3.1,type:2,lit:.58,cor:1.1,bay:2.4,ww:.46},
 {lay:4,tint:[.34,.4,.38],trim:[.46,.42,.32],fl:3,fh:3.2,type:2,lit:.58,cor:1,bay:2.7,ww:.5},
 {lay:0,tint:[.36,.3,.3],trim:[.44,.4,.34],fl:4,fh:3.2,type:2,lit:.58,cor:1.2,bay:2.3,ww:.46}];
// an ordinary city lot: shops below, storeys above, sometimes a tower over them
function block(e,s0,s1,st,shops,o={}){
 const F=lot(e,s0,s1),gh=o.gh??4.7,L=F.len,S_={...st,...o};
 if(shops&&shops.length){const n=shops.length;shops.forEach((c,i)=>{const a=L*i/n,b=L*(i+1)/n;fbox(F,a,a+.35,-.1,.18,F.lo-.3,gh,S_.trim);fbox(F,b-.35,b,-.1,.18,F.lo-.3,gh,S_.trim);if(typeof c==='function')c(F,a+.35,b-.35,gh);else shop(F,a+.35,b-.35,gh,c)})}
 else{wall(F,0,L,F.lo-.3,gh,0,S_.tint,S_.lay);for(let i=0,n=round(L/3.4);i<n;i++){const a=(i+.5)*L/n;pane(F,a-1,a+1,1,3.4,.02,rnd()<.2?1:0);fbox(F,a-1.15,a+1.15,0,.14,.86,1,S_.trim)}}
 fbox(F,0,L,0,.2,gh-.02,gh+.22,S_.trim);
 const z=upper(F,gh+.2,S_);
 if(o.tower)shaft(F,o.tower.in??2,L-(o.tower.in??2),-14,-(o.tower.back??2.5),z-1,z+o.tower.h,o.tower.w??2.1,3.5,o.tower.type??1,o.tower);
 else if(o.tank)roofTank(F,L*.6,-7,z-.8);
 return F}
function cityBlocks(){
 roomN=0;usedSign={};
 downtown();oldQuarter();underFreeway();drawbridge();warehouses();siberiaDoor();backdrop()
}
// ---------- 1. downtown ----------
const B_=(e,list)=>list.forEach(([a,b,st,shops,o])=>block(e,a,b,typeof st==='number'?STYLES[st]:st,shops,o));
function canopy(F,a0,a1,out,z,col,lampCol=[1,.8,.5]){ // hotel canopy: slab, lit soffit, brass edge, posts at the kerb
 fbox(F,a0,a1,0,out,z,z+.5,col,5);fbox(F,a0-.04,a1+.04,out-.04,out+.06,z+.02,z+.16,[.6,.45,.2]);fbox(F,a0-.04,a1+.04,out-.04,out+.06,z+.36,z+.5,[.6,.45,.2]);
 for(let a=a0+.5;a<a1;a+=1.1)for(let d=.5;d<out;d+=1)if(PASS)q(F.P(a-.16,d-.16,z-.01),F.P(a+.16,d-.16,z-.01),F.P(a+.16,d+.16,z-.01),F.P(a-.16,d+.16,z-.01),[1.5,1.2,.75],7);
 light(F.P((a0+a1)/2,out*.55,z-.4),lampCol,2.3,{i:2.1,reach:7});light(F.P(a0+1,out,z-.5),lampCol,1.3,{i:.9,reach:5,noGlow:1});light(F.P(a1-1,out,z-.5),lampCol,1.3,{i:.9,reach:5,noGlow:1})
}
function altair(){
 // Black lacquer, one cobalt line, the name in light: the front of the Altair street scene
 const F=lot(1,-12,20),L=F.len,c=L/2,K=[.16,.17,.22],blue=[.35,.75,2.1],cob=[.18,.36,1];
 wall(F,0,c-2.6,F.lo-.4,6,0,K,5);wall(F,c+2.6,L,F.lo-.4,6,0,K,5);wall(F,c-2.6,c+2.6,3.5,6,0,K,5);
 for(const s_ of [-1,1]){fside(F,c+s_*2.6,-1.6,0,0,3.5,-s_,[.05,.06,.1],45);const u=c+s_*9,a=u-4.6,b=u+4.6;fbox(F,a-.15,b+.15,-.02,.08,.7,4.1,[.1,.075,.05]);pane(F,a,u-.04,.85,3.95,.09,6);pane(F,u+.04,b,.85,3.95,.09,6);fglow(F,a,b,4.2,4.28,.12,blue);light(F.P(u,.7,4),cob,1.8,{i:1.2,reach:5,noGlow:1})}
 // doors
 fbox(F,c-2.6,c+2.6,-1.75,-1.6,0,3.5,[.03,.035,.05],45);for(const s_ of [-1,1]){pane(F,c+s_*.8-.72,c+s_*.8+.72,.08,2.7,-1.56,0);fline(F,[[c+s_*.14,-1.46,.7],[c+s_*.14,-1.46,1.9]],.03,[.5,.52,.56])}
 fglow(F,c-.04,c+.04,.1,2.7,-1.53,[.4,.9,2.2]);fflat(F,c-2.6,c+2.6,-1.7,0,.02,1,[.08,.09,.12],45);light(F.P(c,-.6,2.4),cob,2.1,{i:2.6,reach:5});
 fbox(F,c-3.4,c+3.4,0,2.1,3.6,3.85,[.08,.06,.05],5);for(const a of [-2,0,2])if(PASS)q(F.P(c+a-.14,1.1,3.59),F.P(c+a+.14,1.1,3.59),F.P(c+a+.14,1.4,3.59),F.P(c+a-.14,1.4,3.59),[1.6,1.4,1.1],7);
 fbox(F,c-5,c+5,0,.14,4.3,5.95,[.02,.024,.035],5);fglow(F,c-4.4,c+4.4,4.3,5.95,.16,[1.35,1.35,1.35],22,SG.altair);
 // a slim blade with the same star, seen from down the street
 bladeSign(F.s(c-8.2),1,SG.altairv,1,5.6,6.6,[.3,.5,1]);
 for(const a of [c-2.2,c+2.2])light(F.P(a,1.4,2.6),[.5,.66,1],2,{i:2.2,reach:6,noGlow:1});light(F.P(c,3.2,1.4),[.35,.5,1],2.4,{i:1.6,reach:8,noGlow:1});light(F.P(c,1.6,4.6),cob,2.6,{i:1.6,reach:7});
 fglow(F,-.02,L+.02,6.05,6.2,.12,blue);for(const a of [c-12,c-6,c+6,c+12])light(F.P(a,.8,5.9),cob,2,{i:1.1,reach:6,noGlow:1});
 // the tower: black glass, a few blue-lit slots, a lit crown far up
 shaft(F,0,L,-16,-.4,6,52,2.6,3.6,8,{seed:.31,crown:[.3,.62,1.8],beacon:9});
 for(const [a,z,h] of [[4,14,7],[L-6,20,11],[c+3,30,8],[7,36,9]])fglow(F,a,a+.5,z,z+h,-.33,[.22,.5,1.5]);
 if(PASS)occ.push({s:[-12,20],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-16,0),F.P(0,-16,0)],top:F.zf+52});
 const x=lineX(4,1);ropeLine([[1.4,x-.4],[1.4,x-2],[-3.4,x-2]]);ropeLine([[6.6,x-.4],[6.6,x-2]]);
 man('idle',2.2,x-1.2,-PI/2,'door');man('wait',6.2,x-1.4,-PI/2-.3,'m2');man('talk',-1.6,x-1.2,.4,'w1');man('tell',-.6,x-1.1,PI+.6,'m1');
 rbox(8.6,9.4,x-2.4,x-1.8,.16,1.3,[.05,.05,.06],45);planter(-6,x-.6,.6);planter(12,x-.6,.6)
}
// In the Friday run the drive does not start at the club. Aria led him off the Long Pier back through its freight shed, and the shed comes out at
// the foot of Marlowe Street (writing/friday-part-two/README.md, "Aries, the drive"). So behind the two cars, where the standalone road has the
// front of Altair, there is the mouth of that shed: a dark gable across the street with its name over the opening, and a long dim shed behind it.
// The drive starts inside it, where Aries stopped the two cars (world.js PIER), with no crane shot, and comes out here on to the street.
// Polish round, 23 Dec (docs/polish/WORLD-ATLAS.md row 11): the Long Pier is 4 km west along the waterfront, so a shed from it cannot open on Marlowe
// Street. In the Friday run too the drive now starts at Altair's block, as on its own: Aria has led him back along the waterfront to the club (Marlowe
// Street runs two blocks on to the waterfront), and from there to Siberia. pierShed() is kept, no longer built.
const STORY=false;
function pierShed(){
 const s0=-9,G=13.6,W=7.4,Z=10.2,O=6.4,T=5.6,rust=[.3,.22,.17],dark=[.06,.062,.068];
 // the gable: two piers and a lintel round the opening, and a pitched top (in the chunk at the mouth, so it is drawn from inside too)
 setS(s0);rbox(s0-.7,s0,-G,-O,0,Z,rust);rbox(s0-.7,s0,O,G,0,Z,rust);rbox(s0-.7,s0,-O,O,T,Z,rust);
 if(PASS){setS(s0);for(let i=0;i<8;i++){const a=-G+i*G/4,b=a+G/4,h=x=>Z+3.4*(1-abs(x)/G);ql(at(s0,a,h(a)),at(s0,b,h(b)),at(s0,b,Z),at(s0,a,Z),rust,0,[0,0,1,1],unit(sub(at(s0+1,0),at(s0,0))))}}
 // a steel frame round the opening, and the rails of the old rolling door
 rbox(s0-.05,s0+.12,-O-.35,-O,0,T,[.12,.12,.13]);rbox(s0-.05,s0+.12,O,O+.35,0,T,[.12,.12,.13]);rbox(s0-.05,s0+.12,-O-.35,O+.35,T-.35,T,[.12,.12,.13]);
 // inside, the whole 281 m that Aries drove into from the pier end (../aries/landmarks.js freightShed, the same shed): a roof over the roadway,
 // corrugated walls to the walks, a lamp every 18 m down the middle in the same places, and the seaward end shut behind the cars
 const s1=-290,inner=[.27,.2,.15];
 for(let s=s1;s<s0-.7;s+=4){const b=min(s0-.7,s+4);setS(s);rbox(s,b,-W,W,Z,Z+.3,dark);
  if(PASS)for(const e of [-1,1]){const c=e*W,A=at(e<0?s:b,c,Z),B=at(e<0?b:s,c,Z),C=at(e<0?b:s,c,.16),D=at(e<0?s:b,c,.16);ql(A,B,C,D,inner,25,[0,0,20,1],unit(sub(at(s,0),at(s,e))))}
  rbox(s,b,-W-.3,-W,0,Z,dark);rbox(s,b,W,W+.3,0,Z,dark)}
 setS(s1);rbox(s1-.3,s1,-W,W,0,Z,[.015,.015,.02]);
 for(let s=-22;s>s1+4;s-=18){setS(s);const p=at(s,0,T+1.2);if(PASS)post(add(p,[0,0,.25]),at(s,0,Z),.012,[.07,.075,.08],3);post(p,add(p,[0,0,.25]),.22,[2.4,1.6,.85],6,.28,7);glow(add(p,[0,0,-.05]),.38,[.42,.3,.16]);light(p,[1,.6,.28],1.2,{i:.7,reach:7})}
 // the name over the opening, read from the street, and a lamp on it
 setS(s0);board(s0+.06,0,T+.9,-9.2,1.45,SG.longpier,{k:22});light(at(s0+1.2,0,T+1.6),[1,.58,.24],2.2,{i:1.4,reach:8});
 for(const x of [-O-1.4,O+1.4]){const p=at(s0+.3,x,T+.6);post(p,add(p,[0,0,.3]),.2,[1.3,.95,.55],6,.2,7);light(add(p,[0,0,-.2]),[1,.66,.32],1.6,{i:1.1,reach:6})}
 // where the club stands on the standalone road, one more ordinary building
 B_(1,[[s0,20,2,[SH('watch','shop'),SH('oriel','dark')]]])
}
function colonnade(){ // the bank that closes the first street: steps, columns, a lit clock
 const F=lot(1,281,313,-1.2),L=F.len,c=L/2,st=[.68,.62,.52];
 for(let i=0;i<5;i++)fbox(F,0,L,-2,1.2-i*.3,F.lo-.2+i*.17,F.lo+i*.17,st,43);const z0=F.lo+.7;
 wall(F,0,L,z0,12.2,-2.2,mul(st,.8),3);for(let i=0;i<5;i++){const a=L*(i+.5)/5;pane(F,a-1.1,a+1.1,z0+.4,8.6,-2.15,5)}
 for(let i=0;i<=5;i++){const a=clamp(L*i/5,.8,L-.8),b=F.P(a,-.55,z0);lpost(b,add(b,[0,0,.5]),.78,st,12,.7,43);lpost(add(b,[0,0,.5]),add(b,[0,0,9]),.6,st,14,.5);lpost(add(b,[0,0,9]),add(b,[0,0,9.6]),.5,st,12,.82);
  light(F.P(a,.35,z0+.25),[1,.8,.54],2.2,{i:1.35,reach:6,noGlow:1});fglow(F,a-.12,a+.12,z0+.02,z0+.12,.5,[1.5,1.2,.7])}
 fbox(F,0,L,-2.2,0,z0+9.6,z0+11.4,st,43);fglow(F,c-7,c+7,z0+9.95,z0+11.1,.03,[.75,.72,.66],6,SG.savings);cornice(F,0,L,z0+12,st,1.4);
 // pediment with the clock
 if(PASS){const z=z0+12;for(let i=0;i<12;i++){const f=i/12,g=(i+1)/12,h=t=>4.2*(1-abs(2*t-1));ql(F.P(f*L,-.2,z+h(f)),F.P(g*L,-.2,z+h(g)),F.P(g*L,-.2,z),F.P(f*L,-.2,z),st,43,[f*9,0,g*9,1.4],F.n)}
  for(const s_ of [-1,1])for(let i=0;i<6;i++){const f=i/6,g=(i+1)/6,A=t=>F.P(c+s_*c*(1-t),0,z+4.2*t),n=0;post(A(f),A(g),.22,tint(st,shade(A(f),null)),4)}}
 fglow(F,c-1.35,c+1.35,z0+12.5,z0+15.2,-.12,[1.15,1.1,1],22,SG.clock);light(F.P(c,1,z0+13.8),[1,.9,.65],2,{i:1,reach:6});
 wall(F,0,L,z0+12,z0+20,-5,mul(st,.6),3);if(PASS)occ.push({s:[281,313],c:[F.P(0,-2.3,0),F.P(L,-2.3,0),F.P(L,-15,0),F.P(0,-15,0)],top:F.zf+17});
 for(const a of [4,L-4])sconceLamp(F,a,3.4)
}
function theatre(){
 const F=lot(-1,70,104),L=F.len,c=L/2,gold_=[.62,.42,.16];
 for(const [a,b] of [[0,c-8],[c+8,L]])wall(F,a,b,F.lo-.3,4.4,0,[.5,.36,.3],0);wall(F,0,L,4.4,15.5,0,[.5,.36,.3],0);fflat(F,c-8,c+8,-2.6,0,4.4,-1,[.5,.36,.22],5);
 // foyer glass under the marquee
 fbox(F,c-8,c+8,-2.6,-2.5,0,4.4,[.2,.05,.05],5);for(let i=0;i<6;i++){const a=c-7.6+i*2.55;pane(F,a,a+2.3,.12,3.3,-2.45,5,.4)}
 fflat(F,c-8,c+8,-2.6,0,.02,1,[.35,.2,.14],18);for(const s_ of [-1,1]){fside(F,c+s_*8,-2.6,0,0,4.4,-s_,[.45,.2,.14],5);fglow(F,c+s_*11-1.3,c+s_*11+1.3,.9,3,.1,[.9,.85,.8],22,SG.posters);fbox(F,c+s_*11-1.45,c+s_*11+1.45,0,.07,.78,3.14,gold_)}
 {const br=[.62,.42,.16],a=c-.95,b=c+.95,f=1.75;fbox(F,a,b,.5,f,0,1.05,[.34,.07,.06],5);fbox(F,a-.06,b+.06,.44,f+.1,1.05,1.14,br);pane(F,a+.06,b-.06,1.14,2.35,f-.02,5,.5); // ticket booth
  for(const s_ of [-1,1]){if(PASS)q(F.P(c+s_*.93,s_>0?f:.5,2.35),F.P(c+s_*.93,s_>0?.5:f,2.35),F.P(c+s_*.93,s_>0?.5:f,1.14),F.P(c+s_*.93,s_>0?f:.5,1.14),[.8,.56,.28],7,[.3,.3,.7,.7]);fbox(F,c+s_*.93-.05,c+s_*.93+.05,f-.06,f+.05,1.1,2.4,br)}fbox(F,a-.12,b+.12,.4,f+.16,2.35,2.6,br)}
 // marquee: a wedge with two readable faces
 const z=4.4,h=2.1,o=3.7;if(PASS){const A=F.P(c-8.4,0,0),pts_=[[c-8.4,0],[c-6.2,o],[c+6.2,o],[c+8.4,0]];
  for(let i=0;i<3;i++){const [a,d]=pts_[i],[b,g]=pts_[i+1];q(F.P(a,d,z+h),F.P(b,g,z+h),F.P(b,g,z),F.P(a,d,z),i===1?[1,1,1]:[.92,.9,.85],22,i===1?SG.marquee:SG.merid);
   for(const y of [z-.16,z+h])q(F.P(a,d+.03,y+.2),F.P(b,g+.03,y+.2),F.P(b,g+.03,y),F.P(a,d+.03,y),[1.3,.85,.3],28,[0,0,i===1?44:10,1])}
  q(F.P(c-8.4,0,z),F.P(c+8.4,0,z),F.P(c+6.2,o,z),F.P(c-6.2,o,z),[1.15,.8,.36],28,[0,0,30,8]);}
 for(const a of [-5,0,5])light(F.P(c+a,2.6,z-.5),[1,.8,.46],2.5,{i:2,reach:8,noGlow:!!a});light(F.P(c,5,z+1),[1,.88,.66],2.3,{i:1.4,reach:8,noGlow:1});
 // blade
 const S=F.s(c)+1.2;bladeSign(S,-1,SG.meridianv,1.9,9.6,7.2,[1,.62,.2],1);
 for(let i=0;i<5;i++){const a=c-7.4+i*3.7;pane(F,a-.7,a+.7,8.4,12.6,.03,i%2?2:0);fbox(F,a-1,a+1,0,.2,12.6,13,gold_);for(const s_ of [-1,1])fbox(F,a+s_*.95-.14,a+s_*.95+.14,0,.26,7.4,13.2,[.55,.44,.36])}
 cornice(F,0,L,16.2,[.55,.44,.36],1.6);wall(F,0,L,15.5,17.6,0,[.5,.36,.3],0);for(const a of [2,L-2])sconceLamp(F,a,3);
 for(const [a,dir] of [[0,-1],[L,1]])if(PASS)wallS(F,a,-16,0,0,17.6,dir,[.4,.3,.26],0);
 if(PASS)occ.push({s:[70,104],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-16,0),F.P(0,-16,0)],top:F.zf+17});
 man('talk',81.4,-lineX(84,1)+2.2,.3,'m4');man('tell',82.5,-lineX(85,1)+2.4,PI-.2,'w5');man('lean',93.2,-lineX(90,1)+.55,PI/2,'m3');man('wait',90,-lineX(90,1)+1.6,.6,[.06,.07,.1])
}
// projecting sign, read from the road in both directions
function bladeSign(s,e,r_,w,h,z,glowc,bulbs){
 const x=lineX(s,e)-e*(w/2+.35);setS(s);
 rbox(s-.17,s+.17,x-w/2-.06,x+w/2+.06,z-.06,z+h+.06,[.05,.04,.05]);for(const y of [z+.4,z+h-.4])lpost(at(s,x+e*w/2,y),at(s,lineX(s,e),y),.04,BLACKIRON,4);
 board(s-.19,x,z,w,h,r_,{k:22});board(s+.19,x,z,-w,h,r_,{k:22});
 if(bulbs&&PASS)for(const f of [-1,1])for(const g of [-1,1])q(at(s+f*.2,x+g*(w/2+.14)-.09,z+h),at(s+f*.2,x+g*(w/2+.14)+.09,z+h),at(s+f*.2,x+g*(w/2+.14)+.09,z),at(s+f*.2,x+g*(w/2+.14)-.09,z),[1.3,.9,.35],28,[0,0,1,round(h*2.4)]);
 for(const f of [-1.4,1.4])light(at(s+f,x-e*.3,z+min(h*.35,2)),glowc,1.6,{i:1.25,reach:5.5,noGlow:1})
}
function garageDoor(F,a0,a1,h){fbox(F,a0,a1,-.4,-.3,F.lo-.2,h-.9,[.2,.21,.22],25);}
function departmentStore(){
 const st={...STYLES[0],fl:5,fh:4,ww:.66,wh:.6,lit:.16,glaz:1,cor:1.6},F=lot(1,56,112),L=F.len,gh=5.6;
 for(let i=0;i<7;i++){const a=L*i/7,b=L*(i+1)/7;fbox(F,a-.4*(i>0),a+.45,-.1,.34,F.lo-.3,gh,LIME,43,[0,0,.4,2]);if(i!==3){shop(F,a+.45,b-.45,gh,{door:-1,bar:6,kind:'shop',i:1.5,frame:[.35,.26,.12],riser:[.2,.17,.14]});fbox(F,a+.7,b-.7,0,1.1,gh-1.2,gh-1.08,[.35,.26,.12],5)}
  else{pane(F,a+.9,b-.9,.1,3.6,-1.6,5);fflat(F,a+.45,b-.45,-1.6,0,.02,1,[.35,.3,.24],18);fbox(F,a+.45,b-.45,-.1,.1,gh-1.4,gh,[.1,.08,.06],5);canopy(F,a+.6,b-.6,2.2,gh-1.55,[.12,.03,.04])}}
 fbox(F,L-.45,L+.02,-.1,.34,F.lo-.3,gh,LIME,43);fglow(F,L/2-4.6,L/2+4.6,gh-.02,gh+1.14,.42,[1,1,1],22,SG.halloran);light(F.P(L/2,1.4,gh+.6),[1,.88,.62],2.2,{i:1.3,reach:7,noGlow:1});
 fbox(F,0,L,0,.3,gh,gh+.3,LIME);upper(F,gh+1.2,{...st});wall(F,0,L,gh,gh+1.25,0,st.tint,3);
 for(let i=0;i<5;i++){const a=L*(i+.5)/5;light(F.P(a,1,gh+.7),[1,.78,.48],1.8,{i:1,reach:6,noGlow:1})}
 for(const s of [62,99,108])tree(s,lineX(s,1)-3.3,5.6)
}
function brannock(){
 const F=lot(1,150,196),L=F.len,c=L/2,gh=5.8,st={...STYLES[4],fl:9,tint:[.64,.58,.5],trim:[.6,.52,.4],glaz:1,lit:.34,type:2};
 wall(F,0,c-5,F.lo-.4,gh,0,st.tint,3);wall(F,c+5,L,F.lo-.4,gh,0,st.tint,3);wall(F,c-5,c+5,4.4,gh,0,st.tint,3);
 for(let i=0;i<3;i++){const a=c-4.2+i*2.85;pane(F,a,a+2.7,.1,4.3,-.9,5,.6)}for(const s_ of [-1,1]){fside(F,c+s_*5,-.9,0,0,4.4,-s_,[.5,.42,.3],43);for(const k of [9,15]){const a=c+s_*k;pane(F,a-1.7,a+1.7,.9,4.2,.02,7);fbox(F,a-1.95,a+1.95,0,.3,4.2,4.5,st.trim);fbox(F,a-1.95,a+1.95,0,.34,.66,.9,st.trim);awning(F,a-2,a+2,4.3,1.2,.7,[.08,.12,.3])}sconceLamp(F,c+s_*6,2.7,[1,.76,.42],1.6)}
 canopy(F,c-4.6,c+4.6,4.1,4.15,[.06,.09,.22]);fglow(F,c-3.5,c+3.5,4.72,5.82,4.0,[1,1,1],22,SG.brannock);fbox(F,c-3.6,c+3.6,3.85,3.97,4.68,5.86,[.03,.03,.04]);
 for(const a of [c-4.2,c+4.2])lpost(F.P(a,3.9,0),F.P(a,3.9,4.15),.06,[.6,.46,.2],7);
 upper(F,gh,{...st});const x=lineX(170,1);man('idle',F.s(c-2.4),x-1.1,-PI/2,'door');man('wait',F.s(c+2.6),x-1.3,-PI/2+.3,'w4');
 for(const a of [c-8,c+8])planter(F.s(a),x-.7,.6);parked('towncar',F.s(c),kerbE(173,1)-1.25,0,[.015,.015,.018])
}
function cassian(){
 const F=lot(-1,-34,8),L=F.len,c=L/2,gh=5.4,st={...STYLES[0],fl:8,type:2,lit:.3,tint:[.56,.52,.48]};
 wall(F,0,L,F.lo-.4,gh,0,st.tint,3);for(const k of [-14,-8.5,8.5,14]){pane(F,c+k-1.8,c+k+1.8,.8,4.2,.03,7);fbox(F,c+k-2,c+k+2,0,.26,4.2,4.45,st.trim);fbox(F,c+k-2,c+k+2,0,.26,.58,.8,st.trim)}
 // in the Friday run its door is behind the pier shed's wall (pierShed): no canopy reaching through into the shed
 for(let i=0;i<4;i++)pane(F,c-5.2+i*2.65,c-2.75+i*2.65,.1,3.9,.04,5,.2);if(!STORY){canopy(F,c-6,c+6,3.9,4.1,[.07,.05,.04]);fglow(F,c-3.8,c+3.8,4.64,5.82,3.9,[1,1,1],22,SG.cassian);fbox(F,c-3.9,c+3.9,3.74,3.86,4.6,5.86,[.03,.03,.03])}
 upper(F,gh,st);const x=lineX(-13,-1);man('idle',-9,x+1.2,PI/2,'door');bladeSign(5,-1,SG.hotelv,1.5,7.4,6.4,[1,.16,.28])
}
function plaza(){ // a gap in the wall of buildings: bare trees strung with lamps, a lit fountain, the towers behind
 const e=-1,x0=lineX(500,e),pv=[.5,.48,.45];setS(500);
 if(PASS)for(let s=500;s<560;s+=4)for(let j=0;j<6;j++){setS(s);const a=x0-j*5,P=[at(s,a,.16),at(s,a-5,.16),at(s+4,a-5,.16),at(s+4,a,.16)];q(P[0],P[1],P[2],P[3],null,18,[a,s,a-5,s+4],P.map(p=>shade(p,up)))}
 setS(530);const c=at(530,x0-13,.16),st=[.55,.5,.44];lpost(c,add(c,[0,0,.7]),5.2,st,20,5.2,43);if(PASS){for(let i=0;i<16;i++){const a=i*PI/8,b=(i+1)*PI/8,P=(r_,t,z)=>add(c,[r_*cos(t),r_*sin(t),z]);q(P(0,a,.6),P(0,b,.6),P(4.9,b,.6),P(4.9,a,.6),[.25,.5,.62],7,[.4,.4,.6,.6])}}
 lpost(add(c,[0,0,.6]),add(c,[0,0,3]),.4,st,10,.28);lpost(add(c,[0,0,3]),add(c,[0,0,3.4]),.5,st,14,1.7);lpost(add(c,[0,0,3.4]),add(c,[0,0,4.8]),.2,st,8,.12);
 for(const [a,b] of [[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]])light(add(c,[a,b,1]),[.45,.82,1],1.8,{i:1.5,reach:6,noGlow:a>0});
 for(const [s,x] of [[506,-3.5],[516,-3.5],[545,-3.5],[555,-3.5],[508,-22],[552,-22],[530,-25]])tree(s,x0+x,6.8);
 for(const [s,x] of [[503,-9],[517,-13],[543,-13],[557,-9],[517,-24],[543,-24]]){const b=at(s,x0+x,.16);lpost(b,add(b,[0,0,3.3]),.06,BLACKIRON,6);const g=add(b,[0,0,3.55]);glowX(g,.24,[1.5,1.25,.8]);light(g,[1,.82,.52],2.6,{i:2.2,reach:9})}
 for(const s of [512,522,540,549]){rbox(s-.9,s+.9,x0-2.6,x0-2.15,.5,.58,[.2,.14,.09],5);for(const d of [-.7,.7])rbox(s+d-.05,s+d+.05,x0-2.6,x0-2.15,.16,.5,BLACKIRON)}
 man('sit',512,x0-2.5,PI/2,'m6');man('talk',534,x0-3.6,.2,[.16,.05,.05]);man('tell',535.2,x0-3.6,PI,[.08,.08,.1]);
 // terrace of low facades behind
 const A=at(496,x0-32),B=at(564,x0-32),F=frameOf(A,B,A[2]+.16);F.s=()=>530;wall(F,0,F.len,0,5,0,LIME,3,6);for(let a=3;a<F.len-3;a+=5.4)pane(F,a,a+3.6,.5,4,.04,rnd()<.7?7:3);upper(F,5,{...STYLES[4],fl:4,det:1,occ:0})
}
function streetcar(){ // car 13 of the harbour line, waiting at its platform on the cross street
 const c=610,x1=-8.6,x0=-24.4,sy=c+2.1,cream=[.4,.36,.27],green_=[.05,.2,.13];setS(c);
 // rails right across the junction
 if(PASS)for(const t of [-4,0])for(const d of [-.72,.72])for(let x=-80;x<80;x+=4){const y=c+t+2.1+d;q(at(y-.045,x,.014),at(y-.045,x+4,.014),at(y+.045,x+4,.014),at(y+.045,x,.014),[.34,.36,.4],5)}
 const A=at(sy-1.25,x0),B=at(sy-1.25,x1),F=frameOf(A,B,A[2]);F.s=()=>c; // the side toward approaching traffic
 for(let x=-76;x<76;x+=8)lpost(at(sy,x,5.7),at(sy,x+8,5.7),.014,BLACKIRON,3);LEAF=3;
 const body=(G,fl)=>{fbox(G,.4,G.len-.4,-2.5,0,.42,1.35,green_);fbox(G,.4,G.len-.4,-2.5,0,1.35,1.5,[.6,.45,.18]);fbox(G,.3,G.len-.3,-2.56,.06,2.75,3.1,cream);fbox(G,.8,G.len-.8,-2.3,-.2,3.1,3.4,mul(cream,.8));fbox(G,3,G.len-3,-1.8,-.7,3.4,3.62,[.3,.3,.3]);
  const n=9;for(let i=0;i<n;i++){const a=.8+i*(G.len-1.6)/n,b=.8+(i+1)*(G.len-1.6)/n;fglow(G,a+.07,b-.07,1.5,2.75,.01,[.86,.7,.44],7,[.42,.42,.58,.58]);fbox(G,a-.07,a+.07,-.02,.05,1.5,2.75,cream);
   if(i%3===1)fglow(G,a+.35,a+.85,1.5,2.35,.02,[.08,.06,.06],0)}};
 body(F,0);fglow(F,.9,F.len-.9,1.5,2.7,.03,[.8,.8,.8],6,SG.riders);fbox(F,1.4,3.9,-2.3,-.2,.1,.5,[.04,.04,.045]);fbox(F,F.len-3.9,F.len-1.4,-2.3,-.2,.1,.5,[.04,.04,.045]);fbox(F,4.4,F.len-4.4,-2.2,-.3,.24,.5,[.05,.05,.05]);fline(F,[[1,.06,1.42],[F.len-1,.06,1.42]],.02,[.6,.45,.18]);for(const a of [2.6,F.len-2.6]){fbox(F,a-1.75,a+1.75,.0,.05,.2,.5,[.035,.04,.04]);for(const d of [-.8,.8])fbox(F,a+d-.16,a+d+.16,.05,.09,.2,.46,[.08,.08,.085])}const G=frameOf(at(sy+1.25,x1),at(sy+1.25,x0),A[2]);G.s=()=>c;body(G,1);
 for(const a of [2.6,F.len-2.6])for(const d of [-.8,.8])for(const y of [-.05,-2.45]){lpost(F.P(a+d,y,.34),F.P(a+d,y+.1,.34),.34,[.05,.05,.055],12);lpost(F.P(a+d,y+.1,.34),F.P(a+d,y+.12,.34),.34,[.07,.07,.075],12,0)}
 // nose
 if(PASS){const N=(y,z)=>at(sy+y,x1-.1,z);for(const [a,b,z,w,col,k] of [[-1.25,1.25,.42,1.5,green_,0],[-1.25,1.25,2.75,3.1,cream,0]])ql(N(b,w),N(a,w),N(a,z),N(b,z),col,k,[0,0,1,1],unit(sub(at(c,1),at(c,0))));
  q(N(1.1,2.72),N(-1.1,2.72),N(-1.1,1.55),N(1.1,1.55),[1.1,.95,.68],7,[.42,.42,.58,.58]);q(at(sy-.8,x1-.05,3.34),at(sy+.8,x1-.05,3.34),at(sy+.8,x1-.05,2.86),at(sy-.8,x1-.05,2.86),[1,1,1],22,SG.route);q(N(.2,1.2),N(-.2,1.2),N(-.2,.8),N(.2,.8),[1.6,1.5,1.2],17)}
 lpost(F.P(F.len*.45,-1.25,3.6),F.P(F.len*.2,-1.25,5.7),.03,BLACKIRON,4);
 light(at(sy-.2,x1+.6,1.1),[1,.92,.7],2.2,{i:1.6,reach:7});for(const x of [-12,-18,-23])light(at(sy-2,x,1.9),[1,.84,.55],2,{i:1.3,reach:5,noGlow:1});LEAF=0;
 // platform and shelter on the far side
 rbox(c+4.6,c+6.6,-25,-9,.02,.34,[.4,.4,.41],44);for(const x of [-12,-16,-20,-24])lpost(at(c+6.3,x,.3),at(c+6.3,x,3),.05,BLACKIRON,5);rbox(c+4.9,c+6.7,-24.6,-11.4,3,3.1,[.1,.14,.13],5);
 light(at(c+5.6,-15,2.8),[.85,.95,1],1.8,{i:1.2,reach:5});light(at(c+5.6,-21,2.8),[.85,.95,1],1.8,{i:1.2,reach:5});man('wait',c+5.5,-13.4,PI,[.14,.1,.07]);man('idle',c+5.8,-18,PI+.4,[.05,.07,.12])
}
function subway(s,e){const x=lineX(s,e)-e*1.2,w=1.1;setS(s);for(const d of [-w,w])rbox(s-2.6,s+2.6,x+d-.12,x+d+.12,.16,1.15,[.42,.4,.37],43);rbox(s+2.4,s+2.6,x-w,x+w,.16,1.15,[.42,.4,.37],43);
 if(PASS)q(at(s-2.6,x-w,.18),at(s-2.6,x+w,.18),at(s+2.4,x+w,.18),at(s+2.4,x-w,.18),[.28,.26,.2],7,[.45,.45,.55,.55]);
 for(const d of [-w,w]){const p=at(s-2.5,x+d,1.15);lpost(p,add(p,[0,0,1.9]),.05,[.06,.16,.12],6);if(PASS)post(add(p,[0,0,1.85]),add(p,[0,0,2.25]),.16,[.5,1.4,.8],8,.16,7);light(add(p,[0,0,2.1]),[.35,1,.6],1.6,{i:.9,reach:4.5})}
 board(s-2.64,x,1.75,2.1,.46,SG.subway,{k:22,c:[.85,.85,.85],back:1});light(at(s,x,.6),[1,.85,.55],1.5,{i:.9,reach:4,noGlow:1})}
function roofSign(F,z,r_,w,c){const h=w*(r_[3]-r_[1])/(r_[2]-r_[0]),m=F.len/2;for(let a=m-w/2;a<=m+w/2+.1;a+=w/6){fline(F,[[a,-1.4,z],[a,-1.4,z+h+1.3]],.05,BLACKIRON,4);fline(F,[[a,-4,z],[a,-1.4,z+h+.6]],.04,BLACKIRON,4)}for(const y of [z+.9,z+h+1.2])fline(F,[[m-w/2,-1.4,y],[m+w/2,-1.4,y]],.05,BLACKIRON,4);fglow(F,m-w/2,m+w/2,z+1,z+1+h,-1.32,[1.1,1.1,1.1],22,r_);light(F.P(m,1,z+1+h/2),c,3.4,{i:1.1,reach:9})}
function parkingGarage(){const F=lot(1,688,732),L=F.len,cc=[.46,.46,.48];for(let f=0;f<6;f++){const z=f*3.1;fbox(F,0,L,-16,.1,z+2.6-(f?.1:0),z+3.6,cc,44);if(f)fglow(F,.4,L-.4,z+.52,z+2.5,-9,[.62,.68,.6],7,[.3,.3,.7,.7]);for(let a=0;a<=L+.1;a+=L/6)fbox(F,max(0,a-.3),min(L,a+.3),-.5,.02,z-.1,z+2.7,cc,44);for(let a=4;a<L;a+=7)if(PASS)q(F.P(a-.9,-3,z+2.5),F.P(a+.9,-3,z+2.5),F.P(a+.9,-3.3,z+2.5),F.P(a-.9,-3.3,z+2.5),[.9,1.2,1.1],7);light(F.P(L*.3,-2,z+2),[.8,1,.9],2,{i:.6,reach:6,noGlow:1})}
 wall(F,0,L*.3,F.lo-.2,2.6,-.05,cc,4);wall(F,L*.72,L,F.lo-.2,2.6,-.05,cc,4);fbox(F,L*.5-.1,L*.5+.1,-1,-.8,0,1.1,[.7,.5,.1]);board(F.s(L*.5)-.1,lineX(710,1)-1.1,3,1.5,4.2,SG.park,{k:22,back:1});light(at(F.s(L*.5)-1,lineX(710,1)-2,4),[.35,.65,1],2,{i:1.3,reach:6});if(PASS)occ.push({s:[688,732],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-16,0),F.P(0,-16,0)],top:F.zf+18})}
const SH=(sign,kind,o={})=>({sign,kind,...o});
function downtown(){
 crossings.forEach((c,i)=>{signalSet(c,i);sideStreet(c,i)});
 STORY?pierShed():altair();cassian();theatre();departmentStore();brannock();colonnade();plaza();streetcar();parkingGarage();
 // right-hand side
 B_(1,[[-92,-60,1,[SH('books','shop')]],[-60,-36,4,0,{tower:{h:40,crown:[.6,.5,.3]}}],[-36,-12,2,[SH('oriel','shop'),SH('vesper','bar')]],
  [112,132,3,[SH('watch','shop',{i:1.6}),SH('open','dark')],{glaz:0,tower:{h:60,w:1.9,beacon:8}}],[132,150,2,[SH('vesper','rest',{awn:[.25,.03,.06]})],{tank:1}],
  [196,224,5,[SH('flowers','shop',{awn:[.08,.2,.1]}),SH('records','shop')],{glaz:1,tank:1}],
  [246,264,4,[SH('books','shop')],{glaz:1}],[264,281,1,[SH('oriel','shop',{awn:[.12,.1,.2]})]],[313,330,2,[SH('vesper','rest')]],[330,344,5,[SH('watch','dark')],{tank:1}],
  [362,392,0,[SH('galerie','shop'),SH('oriel','shop')]],[392,418,4,[SH('watch','shop'),SH('books','dark')],{tower:{h:56,crown:[.9,.7,.4]}}],[418,439,1,[SH('flowers','shop',{awn:[.3,.06,.08]})],{glaz:1,tank:1}],
  [461,488,3,[SH('open','diner')],{glaz:1,tower:{h:34}}],[488,516,2,[SH('records','shop'),SH('vesper','rest',{awn:[.05,.14,.2]})]],[516,540,4,0,{tower:{h:70,beacon:10,w:1.8,crown:[.35,.5,.8]}}],[540,572,0,[SH('galerie','shop',{i:1.4}),SH('watch','shop'),SH('oriel','shop')]],[572,599,5,[SH('bail','shop'),SH('grocer','shop',{awn:[.05,.25,.1]})],{glaz:1,tank:1}],
  [621,642,1,[SH('tattoo','bar')],{glaz:1}],[642,662,2,[SH(null,'bar',{door:.5})],{tank:1}],[662,688,4,0,{tower:{h:38}}],[732,760,0,[SH('books','shop'),SH('flowers','shop')]],[760,789,3,0,{glaz:1,tower:{h:48,crown:[.3,.5,.9]}}],
  [811,832,5,[SH('grocer','shop',{awn:[.3,.08,.04]})],{glaz:1}],[832,852,1,[SH('laundry','shop')]],[852,866,2,[SH('tattoo','bar')]],[866,880,1,[SH('bail','shop')]],[880,894,5,[SH('records','dark')]],[894,908,2,[SH('open','diner')]],[908,922,1,[SH('herbs','shop')]],[922,940,5,[SH('*','shop'),SH('*','shop',{awn:[.2,.05,.1]})]]]);
 // Marlowe Exchange: an all-night trading hall behind tall glass
 {const F=lot(1,20,34),L=F.len;for(let i=0;i<4;i++){const a=L*i/4;pane(F,a+.2,a+L/4-.2,.3,8.6,-.3,5,.8);fbox(F,a-.1,a+.3,-.3,.25,F.lo-.3,9,[.44,.46,.5],43);light(F.P(a+1.6,1.6,3),[.9,.95,1],2,{i:1.5,reach:6,noGlow:1})}fbox(F,L-.3,L,-.3,.25,F.lo-.3,9,[.44,.46,.5],43);fbox(F,0,L,-.3,.3,8.6,10,[.44,.46,.5],43);fglow(F,1.4,L-1.4,8.9,9.8,.33,[.9,.9,.9],22,SG.exchange);upper(F,10,{...STYLES[3],fl:9,det:2,glaz:1,lit:.4})}
 // left-hand side
 B_(-1,[[-92,-64,4,[SH('watch','dark'),SH('books','dark')]],[-64,-34,1,[SH('flowers','dark')],{tank:1}],[8,34,0,[SH('galerie','shop'),SH('oriel','shop',{awn:[.04,.12,.08]})],{fl:5,glaz:1}],
  [56,70,2,[SH('vesper','rest')],{glaz:1}],[104,124,4,[SH('watch','shop')],{tower:{h:52,crown:[.8,.6,.35]}}],[124,150,5,[SH('books','shop',{awn:[.06,.14,.1]}),SH('records','shop')]],[150,178,3,[SH('open','diner'),SH('flowers','shop')],{tower:{h:66,beacon:9}}],[178,204,1,[SH('oriel','shop'),SH('galerie','shop')],{tank:1}],[204,224,0,0,{glaz:1}],
  [246,262,2,[SH('vesper','rest',{awn:[.22,.04,.07]})],{glaz:1}],[262,277,1,[SH('books','shop')]],[277,292,5,[SH('grocer','shop')]],[292,307,2,[SH('watch','shop')]],[307,322,1,[SH('laundry','shop')]],[322,338,4,0],[338,362,0,[SH('oriel','shop'),SH('flowers','shop',{awn:[.25,.1,.14]})]],[362,390,3,0,{tower:{h:44,crown:[.4,.6,1]}}],[390,415,2,[SH('vesper','bar'),SH('records','shop')],{tank:1}],[415,439,4,[SH('open','diner')],{glaz:1}],
  [461,480,1,[SH('galerie','shop')],{glaz:1}],[480,500,5,[SH('books','shop',{awn:[.05,.12,.2]})],{glaz:1}],[560,580,2,[SH('vesper','rest')],{glaz:1}],[580,599,0,[SH('watch','shop')],{glaz:1}],
  [621,650,4,[SH('flowers','shop'),SH('oriel','dark')],{glaz:1,tower:{h:58,beacon:8}}],[650,676,1,[SH('grocer','shop',{awn:[.06,.24,.12]}),SH('bail','shop')],{tank:1}],[676,704,0,[SH('galerie','shop'),SH('vesper','rest')]],[704,732,3,0,{tower:{h:40,crown:[.9,.55,.3]}}],[732,762,2,[SH('laundry','shop'),SH('tattoo','bar')],{tank:1}],[762,789,5,[SH('open','diner')],{glaz:1}],
  [811,836,1,[SH('records','shop'),SH('books','dark')],{glaz:1}],[836,862,2,[SH('vesper','bar')],{tank:1}]]);
 {const F=lot(1,642,662);const S=652;bladeSign(S,1,SG.jazz,2.6,2.6,5.3,[1,.25,.65])}
 {const F=lot(1,344,362),L=F.len;wall(F,0,L,F.lo-.4,5,0,[.6,.56,.5],3);pane(F,L/2-3,L/2+3,.1,4.2,.02,5);canopy(F,L/2-3.4,L/2+3.4,2.6,4.3,[.1,.1,.11]);upper(F,5,{...STYLES[0],fl:7});shaft(F,1.5,L-1.5,-14,-2,30,86,2,3.4,1,{crown:[1,.8,.45],beacon:12})}
 // the corner that closes downtown: a brick hotel with its name on the roof
 {const F=block(-1,862,906,{...STYLES[1],fl:5,lit:.36},[SH('open','diner'),SH('bail','shop'),SH('tattoo','bar')],{glaz:1});roofSign(F,F.top,SG.cassian,15,[1,.7,.35])}
 B_(-1,[[906,922,2,[SH('grocer','shop')]],[922,940,5,[SH('laundry','shop')]]]);
 // furniture along the kerb
 for(const [s,e] of [[64,-1],[128,1],[214,-1],[352,-1],[404,1],[474,1],[566,-1],[640,1],[712,-1],[770,1],[824,-1]]){hydrant(s,e*(kerbE(s,e)+.5));bin(s+3.5,e*(kerbE(s,e)+.65))}
 for(const [s,e] of [[60,1],[222,1],[430,-1],[590,1],[626,-1],[784,1]])for(let i=0;i<3;i++)newsbox(s+i*.55,e*(kerbE(s,e)+.55),[[.45,.06,.05],[.05,.1,.35],[.5,.36,.04]][i]);
 for(const [a,b,e] of BAYS)if(b<900)for(let s=a+4;s<b-2;s+=6.4)if(!(a===150&&s<222))meter(s,e*(kerbE(s,e)+.35));
 for(const s of [120,140,160,196])tree(s,-(kerb(s)+3.0),5.4,s%40===0);for(const [s,e] of [[376,1],[398,1],[422,-1],[548,1],[656,-1],[748,1]])tree(s,e*(kerbE(s,e)+1.1),5.2);
 subway(214,-1);subway(474,-1);subway(745,-1);
 for(const [s,x] of [76,192,366,540,714,830].map(s=>[s,1.35]))steamAt(s,x);
 // parked cars, the taxi rank
 [[8,'towncar',0],[27,'saloon',1]].forEach(([s,k,c])=>parked(k,s,kerbE(s,1)-1.25,0,PAINTJOBS[c]));
 for(const s of [153,160.4,182,189.6,197,204.4])parked('taxi',s,kerbE(s,1)-1.25,0,[.85,.55,.03]);
 board(147,kerb(147)+.8,2.3,1.6,.42,SG.taxi,{k:22,c:[.7,.7,.7],back:1});lpost(at(147.02,kerb(147)+.8,.16),at(147.02,kerb(147)+.8,2.3),.03,BLACKIRON,4);
 parkRow([[112,-1],[119,-1],[134,-1],[141.5,-1],[158,-1],[173,-1],[180,-1],[366,1],[373,1],[388,1],[396,1],[410,1],[427,1],[356,-1],[371,-1],[378,-1],[401,-1],[409,-1],[424,-1],[478,1],[492,1],[499,1],[521,1],[528,1],[543,1],[559,1],[581,1],[645,-1],[660,-1],[667,-1],[684,-1],[699,-1],[706,-1],[722,-1],[752,-1],[765,-1],[640,1],[656,1],[671,1],[818,-1],[826,-1]]);
 // people out late
 for(const [k,s,e,d,y,c] of [['wait',34,1,1,-1.3,2],['idle',118,1,.9,1.4,4],['talk',138,1,1.5,.3,3],['tell',139.1,1,1.5,PI,5],['idle',206,-1,1.2,-1.5,6],['wait',238,1,4.2,-1.4,0],['wait',360,-1,.8,1.5,2],['talk',402,-1,1.6,.2,4],['tell',403.1,-1,1.6,PI,3],['idle',494,1,.8,1.5,0],['idle',647,1,1,-PI/2,0],['talk',655,1,1.6,0,3],['tell',656.1,1,1.5,PI,2],['wait',676,-1,.8,1.3,5],['idle',752,1,.9,-1.6,6]])man(k,s,lineX(s,e)-e*d,y,PAINTJOBS[c])
}
function parkRow(list){list.forEach(([s,e],i)=>parked(['saloon','offroad','saloon','saloon','offroad','tourer','saloon','v10'][(i*5+floor(s))%8],s,e*(kerbE(s,e)-1.2),e<0?PI:0,PAINTJOBS[(i*3+floor(s))%8]))}
// ---------- 2. the old quarter ----------
function tiledRoof(s,x0,x1,z,d,h,lift,tile=[.08,.2,.15]){ // swept eaves: ridge along x, upturned ends
 if(!PASS)return;const N=14,w=x1-x0,up_=t=>lift*pow(abs(2*t-1),3),X=t=>x0+w*t,gold_=[.75,.5,.16];
 for(let i=0;i<N;i++){const f=i/N,g=(i+1)/N;for(const e of [-1,1]){
   const A=at(s,X(mix(.5,f,.86)),z+h+up_(f)*.5),B=at(s,X(mix(.5,g,.86)),z+h+up_(g)*.5),M=(t,k)=>at(s+e*d*k,X(mix(.5,t,.86+.14*k)),z+h*(1-k)*(1-k*.35)+up_(t)*(.5+.5*k));
   for(let k=0;k<3;k++){const u=k/3,v=(k+1)/3;ql(M(f,u),M(g,u),M(g,v),M(f,v),mul(tile,1+.25*(i%2)),5,[0,0,.5,.5],unit(add(mul(unit(sub(at(s+e,0),at(s,0))),.7),up)))}
   ql(M(f,1),M(g,1),add(M(g,1),[0,0,-.16]),add(M(f,1),[0,0,-.16]),gold_,5,[0,0,1,1],unit(sub(at(s+e,0),at(s,0))));
   q(add(M(f,1),[0,0,-.16]),add(M(g,1),[0,0,-.16]),at(s,X(g),z-.05),at(s,X(f),z-.05),[.06,.02,.015],5)}
  lpost(at(s,X(mix(.5,f,.86)),z+h+up_(f)*.5+.06),at(s,X(mix(.5,g,.86)),z+h+up_(g)*.5+.06),.12,gold_,5)}
}
function lanternBall(p,r_=.3,c=[1,.2,.08]){if(PASS){const P=(t,a)=>add(p,[r_*sin(t)*cos(a),r_*sin(t)*sin(a),r_*.82*cos(t)]);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const t=i*PI/4,u=(i+1)*PI/4,a=j*PI/4,b=(j+1)*PI/4,k=.75+.5*sin((t+u)/2);q(P(t,a),P(t,b),P(u,b),P(u,a),mul([1.35,.4,.16],k),7,[.35,.35,.65,.65])}
  post(add(p,[0,0,r_*.75]),add(p,[0,0,r_]),.1,[.6,.4,.1],6);post(add(p,[0,0,-r_*1.5]),add(p,[0,0,-r_*.8]),.02,[.8,.5,.1],4,.05)}}
function lanternGate(s){
 setS(s);const kw=kerb(s)+.8,red_=[.55,.05,.035],gold_=[.8,.55,.18];
 for(const e of [-1,1]){for(const d of [-.9,.9]){lpost(at(s+d,e*kw,.1),at(s+d,e*kw,.9),.5,[.5,.48,.44],10,.42,0);lpost(at(s+d,e*kw,.9),at(s+d,e*kw,7.6),.27,red_,12);for(const z of [1.1,6.9])lpost(at(s+d,e*kw,z),at(s+d,e*kw,z+.22),.31,gold_,12)}
  for(const z of [5.6,7.2])rbox(s-1.1,s+1.1,e*kw-.13,e*kw+.13,z,z+.34,red_);tiledRoof(s,e*kw-1.9,e*kw+1.5,7.4,1.5,1,.4)}
 for(const [z,h] of [[5.7,.45],[7.3,.5]]){rbox(s-.22,s+.22,-kw,kw,z,z+h,red_);rbox(s-.25,s+.25,-kw,kw,z-.06,z+.02,gold_);rbox(s-.25,s+.25,-kw,kw,z+h-.02,z+h+.06,gold_)}
 for(let x=-kw+.6;x<kw;x+=.9)rbox(s-.16,s+.16,x-.12,x+.12,6.15,7.3,mul(gold_,.8));
 board(s-.3,0,6.05,5.6,1.12,SG.lantern,{k:22,c:[.95,.95,.95]});board(s+.3,0,6.05,-5.6,1.12,SG.lantern,{k:22,c:[.8,.8,.8]});
 rbox(s-.18,s+.18,-3.2,3.2,7.8,9.1,red_);for(let x=-2.8;x<3;x+=.8)rbox(s-.24,s+.24,x-.1,x+.1,7.9,9,gold_);tiledRoof(s,-4.6,4.6,9,2,1.5,.75);tiledRoof(s,-kw+1.2,kw-1.2,7.7,1.5,.9,.3);
 for(const x of [-3.6,-2.2,2.2,3.6]){lanternBall(at(s-.5,x,5.15),.32);light(at(s-.8,x,5),[1,.34,.14],1.7,{i:1.2,reach:6})}
 light(at(s-2.2,0,6),[1,.75,.4],2,{i:1.8,reach:7,noGlow:1});for(const e of [-1,1]){light(at(s-1.6,e*(kw-.6),.8),[1,.7,.36],1.8,{i:1.6,reach:6,noGlow:1});light(at(s+2,e*3,7),[1,.55,.25],2,{i:1.2,reach:7,noGlow:1})}
}
function lanternString(s,i){setS(s);const w=kerb(s)+walk(s)-.1,zl=6.2+.5*sin(i*2.3),f=t=>at(s+1.6*sin(i)*(t-.5),mix(-w,w,t),zl+.6*abs(t-.5)*2-1.1*4*t*(1-t)*.8);
 if(PASS)for(let k=0;k<10;k++)post(f(k/10),f((k+1)/10),.014,[.04,.03,.03],3);
 for(let k=0;k<5;k++){const p=add(f((k+.8)/5.6+.02),[0,0,-.36]);lanternBall(p,.27+.04*sin(k*3+i));if(k%2===0)light(p,[1,.36,.15],1.35,{i:.85,reach:5.5})}}
function luxCinema(){const F=lot(1,1278,1306),L=F.len,c=L/2,cr=[.5,.42,.52];for(const [a,b] of [[0,c-8],[c+8,L]])wall(F,a,b,F.lo-.5,4.2,0,cr,4);wall(F,0,L,4.2,13,0,cr,4);fflat(F,c-8,c+8,-1.8,0,4.2,-1,[.4,.2,.32],5);fflat(F,c-8,c+8,-1.8,0,.02,1,[.34,.3,.34],18);
 for(let i=-3;i<=3;i++){const h=13+2.6*(1-abs(i)/3.5);fbox(F,c+i*1.5-.6,c+i*1.5+.6,0,.3+.16*(3-abs(i)),5.6,h,[.6,.5,.58],44);fglow(F,c+i*1.5-.05,c+i*1.5+.05,6,h-.4,.34+.16*(3-abs(i)),i%2?[.4,1.2,1.5]:[1.6,.25,.75])}
 fbox(F,c-8,c+8,-1.8,-1.7,F.lo-.2,4.2,[.1,.06,.12],5);for(let i=0;i<5;i++)pane(F,c-7.4+i*3,c-4.6+i*3,.1,3.4,-1.66,5,.3);for(const s_ of [-1,1]){fside(F,c+s_*8,-1.8,0,F.lo-.2,4.2,-s_,[.3,.14,.24],5);fglow(F,c+s_*10.3-1.2,c+s_*10.3+1.2,1,2.8,.08,[.85,.85,.85],22,SG.posters)}
 fbox(F,c-7,c+7,0,3,4.2,5.9,[.14,.1,.16],5);fglow(F,c-5,c+5,4.3,5.75,3.04,[1,1,1],22,SG.luxm);if(PASS)for(const s_ of [-1,1]){const [p_,q_]=s_>0?[2.8,.2]:[.2,2.8],A=c+s_*7.02;q(F.P(A,p_,5.72),F.P(A,q_,5.72),F.P(A,q_,4.34),F.P(A,p_,4.34),[1,1,1],22,SG.luxs)}if(PASS)for(const y of [4.16,5.8])q(F.P(c-7,3.05,y+.18),F.P(c+7,3.05,y+.18),F.P(c+7,3.05,y),F.P(c-7,3.05,y),[1.3,.4,.8],28,[0,0,42,1]);
 if(PASS)q(F.P(c-7,0,4.18),F.P(c+7,0,4.18),F.P(c+7,3,4.18),F.P(c-7,3,4.18),[1.1,.6,.8],28,[0,0,26,6]);for(const a of [-4.5,0,4.5])light(F.P(c+a,2.2,3.7),[1,.5,.72],2.4,{i:1.9,reach:7,noGlow:1});light(F.P(c,4,8),[1,.25,.6],3,{i:1.5,reach:9,noGlow:1});
 fglow(F,c-1.3,c+1.3,15.4,15.5,.5,[.3,.3,.3],0);fbox(F,c-1.15,c+1.15,-.2,1.1,10.2,17.4,[.05,.04,.08]);fglow(F,c-1,c+1,10.4,17.2,1.14,[1.05,1.05,1.05],22,SG.lux);light(F.P(c,2.4,14),[1,.22,.55],3.4,{i:1.6,reach:9});cornice(F,0,L,13.4,cr,1);
 for(const [a,dir] of [[0,-1],[L,1]])if(PASS)wallS(F,a,-15,0,F.lo-.5,13.4,dir,mul(cr,.6),4);if(PASS)occ.push({s:[1278,1306],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-15,0),F.P(0,-15,0)],top:F.zf+13});
 // the double bill is letting out
 const X=(s,d)=>lineX(s,1)-d;for(const [k,s,d,y,w] of [['talk',1285.2,1.15,.5,'w2'],['tell',1286.1,1.0,PI+.2,'m7'],['wait',1286,1.8,-1.2,'m3'],['talk',1290.6,.9,-.4,'m5'],['tell',1291.7,1.1,PI-.3,'w3'],['idle',1295.2,1.5,-1.9,'m1'],['talk',1298,.9,.2,'w4'],['tell',1298.9,1.2,PI+.3,'m2'],['lean',1303.4,.35,-PI/2,'m6']])man(k,s,X(s,d),y,w)}
function diner(){ // a chrome railcar diner on the outside of the last bend
 const F=lot(-1,1464,1490,1.2),L=F.len,ch=[.5,.53,.57];fbox(F,0,L,-6.5,0,F.lo-.4,1.15,[.45,.07,.08],5);for(const z of [.35,.62,.9])fbox(F,-.02,L+.02,-.1,.05,z,z+.09,ch,5);
 const n=9;for(let i=0;i<n;i++){const a=.3+i*(L-.6)/n,b=.3+(i+1)*(L-.6)/n;if(i===4){pane(F,a+.1,b-.1,.1,2.6,-.02,4,.5);fbox(F,a-.06,b+.06,0,1,2.75,2.9,ch,5)}else pane(F,a+.07,b-.07,1.2,2.75,-.02,4,i*.11);fbox(F,a-.07,a+.07,-.05,.06,1.1,2.85,ch,5)}
 fbox(F,-.1,L+.1,-6.6,.14,2.85,3.15,ch,5);for(const z of [3.2,3.32])fglow(F,-.1,L+.1,z,z+.05,.17,z>3.3?[.35,1.3,1.5]:[1.6,.25,.5]);fbox(F,.2,L-.2,-6.2,-.2,3.15,3.55,mul(ch,.8),5);
 for(let a=L/2-4.4;a<=L/2+4.5;a+=2.2)fline(F,[[a,-1.2,3.5],[a,-1.2,5.9]],.045,BLACKIRON,4);fglow(F,L/2-4.7,L/2+4.7,3.75,6.25,-1.1,[1.1,1.1,1.1],22,SG.diner);light(F.P(L/2,1,5),[1,.35,.5],3.2,{i:1.6,reach:9});
 for(let i=0;i<5;i++)light(F.P(L*(i+.5)/5,1.6,2),[1,.82,.58],1.8,{i:1.5,reach:5.5,noGlow:1});for(const [a,dir] of [[0,-1],[L,1]]){fside(F,a,-6.5,0,F.lo-.4,3.2,dir,[.4,.4,.43],5);}
 if(PASS)occ.push({s:[1464,1490],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,-6,0),F.P(0,-6,0)],top:F.zf+3.5});man('wait',F.s(L*.62),lineX(1477,-1)+.2,.8,PAINTJOBS[3]);
 const B=lot(-1,1462,1492,9);wall(B,0,B.len,-1,13,0,[.42,.36,.34],1);fglow(B,3,B.len-3,5.6,12.4,.04,[.3,.28,.3],6,SG.mural);light(B.P(B.len*.3,2.4,12),[1,.85,.6],3,{i:1.6,reach:8,noGlow:1});light(B.P(B.len*.7,2.4,12),[1,.85,.6],3,{i:1.6,reach:8,noGlow:1})
}
function oldQuarter(){
 lanternGate(964);
 const names=['herbs','grocer','records','tattoo','laundry','bail','flowers','vesper','books'],kinds=['shop','shop','bar','rest','shop','diner','rest','dark','shop'],awn=[[.28,.05,.04],null,[.05,.2,.12],null,[.3,.2,.04],[.05,.1,.22]];
 const run=(e,a,b,skip=[])=>{let s=a,i=e>0?0:4;while(s<b-4){let w=8+floor(rnd()*4)*1.6;if(s+w>b-5)w=b-s;const hit=skip.find(([p,r_])=>s<r_&&s+w>p);if(hit){if(hit[0]-s>3){one(e,s,hit[0],i++)}s=hit[1];continue}one(e,s,s+w,i++);s+=w}};
 const one=(e,a,b,i)=>{const st=OLD[(i*5+(e>0?1:3))%6],red_=a<1250,F=block(e,a,b,st,[{...SH('*',i%11===7?'dark':'shop'),big:.74+.06*(i%3),at:[.5,.5,.42,.58][i%4],bar:[2.4,1.7,3.2][i%3],door:[.5,.14,.86,.5,.3][i%5],awn:awn[(i+(e>0?0:2))%6],i:1.15}],{gh:3.9,fl:e>0&&b>1482?0:st.fl-(i%3===1)});
  if(i%3===0&&!(e>0&&b>1482))escape(F,F.len*.22,F.len*.78,4.2+.9,st.fh,st.fl-(i%3===1));
  if(red_&&i%2===0&&PASS!==undefined)tiledEave(F,F.top,[.08,.22,.16]);
  if(i%4===1&&b<1470)roofTank(F,F.len*.5,-6,F.top-.8)};
 run(1,940,1278);luxCinema();run(1,1306,1545);run(-1,940,1464);diner();run(-1,1490,1545);
 bladeSign(985,1,SG.noodle,1.7,1.7,4.4,[1,.3,.14]);bladeSign(1012,-1,SG.tea,1,3.4,4.3,[.7,.6,.25]);bladeSign(1066,1,SG.cat,1.5,1.5,4.6,[.3,1,.6]);bladeSign(1098,-1,SG.noodle,1.8,1.8,4.5,[1,.3,.14]);bladeSign(1146,1,SG.tea,1,3.4,4.2,[.7,.6,.25]);bladeSign(1204,-1,SG.hotelv,1.2,6,4.4,[1,.16,.28]);bladeSign(1226,1,SG.noodle,1.7,1.7,4.4,[1,.3,.14]);bladeSign(1362,-1,SG.cat,1.6,1.6,4.8,[.3,1,.6]);bladeSign(1402,1,SG.hotelv,1.2,6,4.6,[1,.16,.28]);bladeSign(1431,-1,SG.park,1,2.8,4.4,[.35,.65,1]);
 for(let s=980,i=0;s<1246;s+=11,i++)lanternString(s,i);
 for(const [s,e] of [[1002,1],[1058,-1],[1120,1],[1186,-1],[1240,1],[1340,-1],[1390,1],[1452,1],[1520,-1]]){hydrant(s,e*(kerb(s)+.4));bin(s+4,e*(kerb(s)+.5))}
 for(const [s,x] of [1004,1062,1178,1236,1352,1410].map(s=>[s,1.35]))steamAt(s,x);
 for(const [k,s,e,d,y,c] of [['talk',974,1,1,.3,3],['tell',975.1,1,1,PI,2],['wait',1000,-1,.8,-1.5,4],['idle',1048,1,.8,-1.5,0],['idle',1074,-1,.8,1.4,6],['talk',1104,-1,.9,0,5],['tell',1105.1,-1,.9,PI,3],['wait',1140,1,.8,1.6,2],['sit',1180,1,.5,-1.4,1],['wait',1214,-1,.8,1.5,0],['idle',1330,-1,.8,-1.5,3],['wait',1400,1,.8,-1.3,5],['idle',1436,-1,.8,1.6,0]])man(k,s,lineX(s,e)-e*d,y,PAINTJOBS[c]);
 for(const [s,e] of [[1024,1],[1027,1],[1132,-1],[1372,1]]){parked('996',s,e*(kerb(s)+.45),PI/2*e+.4,pick([[.05,.2,.3],[.5,.1,.05],[.3,.3,.3]]),{z:.16,lean:.16})}
 for(const s of [1262,1274,1288,1302,1314])sign_(s,kerb(s)+.45,SG.chevl,.8,1,1.1);for(const s of [1446,1458,1472,1486,1500])sign_(s,-(kerb(s)+.45),SG.chev,.8,1,1.1);
 // the lane looks out over the canal where the hill breaks
}
function sign_(s,x,r_,w,h,z,k=6){setS(s);lpost(at(s,x,.05),at(s,x,z+h),.035,[.35,.36,.38],5);board(s-.05,x,z,w,h,r_,{k,c:[.9,.9,.9],back:1})}
function tiledEave(F,z,c){if(!PASS)return;const n=max(3,round(F.len/1));for(let i=0;i<n;i++){const a=F.len*i/n,b=F.len*(i+1)/n,l=t=>.35*pow(abs(2*t/F.len-1),3);ql(F.P(a,-.1,z+.9+l(a)),F.P(b,-.1,z+.9+l(b)),F.P(b,1,z+.1+l(b)),F.P(a,1,z+.1+l(a)),mul(c,1+.3*(i%2)),5,[0,0,.5,.5],unit(add(F.n,[0,0,1])));fq(F,a,b,z-.02+l((a+b)/2),z+.12+l((a+b)/2),1.01,[.75,.5,.16],5);ql(F.P(a,0,z),F.P(b,0,z),F.P(b,1,z+.08),F.P(a,1,z+.08),[.2,.04,.03],5,[0,0,1,1],[0,0,-1])}}
// ---------- 3. freeway and drawbridge ----------
function fence(e,s0,s1,back,h=2.6){const X=s=>e*(kerb(s)+walk(s)+back);for(let s=s0;s<s1;s+=4){setS(s);const b=min(s1,s+4);if(PASS){const c=shade(at(s,X(s),1.6),null);q(at(s,X(s),h),at(b,X(b),h),at(b,X(b),.05),at(s,X(s),.05),tint([.4,.42,.44],c),24,[0,0,(b-s)/1.6,h/1.6])}
 lpost(at(s,X(s),0),at(s,X(s),h+.1),.04,[.3,.32,.33],5);lpost(at(s,X(s),h),at(b,X(b),h),.028,[.3,.32,.33],4);lpost(at(s,X(s),h+.1),at(s,X(s)-e*.35,h+.5),.025,[.3,.32,.33],3);for(const [d,z] of [[.12,.22],[.24,.35],[.35,.5]])lpost(at(s,X(s)-e*d,h+z),at(b,X(b)-e*d,h+z),.01,[.2,.2,.21],3)}}
const clearOfRoad=(p,w)=>{for(let s=1400;s<2300;s+=5){const c=at(s);if(hypot(c[0]-p[0],c[1]-p[1])<w)return false}return true};
let tailP,tailH;
function deckPath(P0,h0,curv,n,z1){ // the freeway beyond the stretch that covers the road
 let [x,y,z]=P0,h=h0;const conc=[.42,.42,.43];const pts_=[[x,y,z,h]];for(let i=0;i<n;i++){h+=curv*10;x+=10*sin(h);y+=10*cos(h);z+=z1/n;pts_.push([x,y,z,h])}tailP=[x,y,z];tailH=h;
 const W=(p,d,k)=>[p[0]+d*cos(p[3]),p[1]-d*sin(p[3]),p[2]+k];
 for(let i=0;i<n;i++){const a=pts_[i],b=pts_[i+1];if(PASS)for(const [d0,k0,d1,k1,c] of [[-9,1,-9,-1.2,.32],[9,-1.2,9,1,.32],[-9,-1.2,9,-1.2,.12]])q(W(a,d0,k0),W(b,d0,k0),W(b,d1,k1),W(a,d1,k1),mul(conc,c),13);
  if(i>3&&i%3===1){const g=W(a,0,-1.2);for(const d of [-6,6])if(clearOfRoad(W(a,d,0),9.5))post(W(a,d,-1.2),add(W(a,d,0),[0,0,-16]),.8,mul(conc,.25),8,.8,13)}
  if(i%4===0){const p=W(a,-9,9);post(W(a,-9,0),p,.1,[.1,.1,.11],4);glowX(p,.45,[1.5,.95,.4]);light(p,[1,.62,.26],2.6,{glowOnly:1})}}
}
function underFreeway(){
 const conc=[.5,.5,.5],dk=s=>fwyDeck(s);
 for(let s=1548;s<1812;s+=4){setS(s);const b=s+4;if(!PASS)continue;
  ql(at(s,-9,dk(s)),at(s,9,dk(s)),at(b,9,dk(b)),at(b,-9,dk(b)),mul(conc,.8),44,[0,0,5.6,1.25],[0,0,-1]);
  for(const x of [-9,-5.4,-1.8,1.8,5.4,9]){const w=.32;for(const f of [-1,1])ql(at(s,x+f*w,dk(s)),at(b,x+f*w,dk(b)),at(b,x+f*w,dk(b)-1.15),at(s,x+f*w,dk(s)-1.15),mul(conc,.85),44,[0,0,1.2,.4],mul(unit(sub(at(s,1),at(s,0))),f));ql(at(s,x-w,dk(s)-1.15),at(s,x+w,dk(s)-1.15),at(b,x+w,dk(b)-1.15),at(b,x-w,dk(b)-1.15),conc,44,[0,0,.2,1.2],[0,0,-1])}
  for(const e of [-1,1])ql(at(s,e*9.35,dk(s)+1.1),at(b,e*9.35,dk(b)+1.1),at(b,e*9.35,dk(b)-1.2),at(s,e*9.35,dk(s)-1.2),conc,44,[0,0,1.2,.8],mul(unit(sub(at(s,1),at(s,0))),e))}
 for(let s=1560,i=0;s<1812;s+=24,i++){setS(s);rbox(s-.8,s+.8,-9.4,9.4,dk(s)-2.5,dk(s)-1.15,conc,44,[0,0,5,.5]);
  for(const e of [-1,1]){const x=e*(kerb(s)+1.6);lpost(at(s,x,-.2),at(s,x,dk(s)-2.5),.78,conc,14,.78);rbox(s-1,s+1,x-1,x+1,0,.5,mul(conc,.8),44);
   if(PASS){const X=kerb(s)+1.6-.8;for(let k=0;k<4;k++)q(at(s-.81,e*(X+k*.4),1.5),at(s-.81,e*(X+k*.4+.2),1.5),at(s-.81,e*(X+k*.4+.4),.7),at(s-.81,e*(X+k*.4+.2),.7),[.5,.36,.05],5)}
   if(PASS&&i%2===0&&e===(i%4?1:-1)){const g=i%4?SG.tag:SG.tag2,h=j=>{const a=mix(-.95,.95,j/8);return [s-.795*cos(a),x+.795*sin(a)]};for(let j=0;j<8;j++){const [a,b]=h(j),[c_,d]=h(j+1),u=mix(g[0],g[2],j/8),v=mix(g[0],g[2],(j+1)/8);ql(at(a,b,2.5),at(c_,d,2.5),at(c_,d,1.8),at(a,b,1.8),[.7,.7,.7],6,[u,g[1],v,g[3]],mul(unit(sub(at(s,0),at(s-1,0))),-1))}}}}
 board(1559.1,0,dk(1560)-2.35,3.1,1.25,SG.low,{k:6,c:[1.1,1.1,1.1]});
 {const p=SG.fwy;setS(1534);const kw=kerb(1534);for(const e of [-1,1])lpost(at(1534,e*(kw+.8),0),at(1534,e*(kw+.8),8.2),.16,[.16,.17,.18],8);for(const z of [6.2,8])lpost(at(1534,-kw-.8,z),at(1534,kw+.8,z),.08,[.36,.38,.4],5);board(1533.8,1.9,6,5.6,1.9,p,{k:6,c:[1.6,1.6,1.6],back:1});for(const x of [.4,3.4])light(at(1532.6,x,5.9),[1,.95,.8],1.5,{i:1.5,reach:4})}
 for(const e of [-1,1]){fence(e,1548,1812,1.2);
  // car park under the deck, mural wall behind it
  if(PASS)for(let s=1546;s<1866;s+=8){setS(s);const X=kerb(s)+walk(s);ql(at(s,e*X,.14),at(s,e*(X+26),.14),at(s+8,e*(X+26),.14),at(s+8,e*X,.14),[.2,.2,.21],5,[0,0,6,2],up)}
  const A=at(1560,e*31),B=at(1800,e*31),F=frameOf(e>0?B:A,e>0?A:B,min(A[2],B[2]));F.s=()=>1680;wall(F,0,F.len,-1,7.5,0,[.42,.4,.38],e>0?0:4,10);for(let i=0;i<4;i++){const a=22+i*58;fglow(F,a,a+17,.6,7.2,.05,[.42,.4,.42],6,SG.mural);light(F.P(a+8,3,7.4),[1,.82,.55],3,{i:1.6,reach:9,noGlow:1});board(1580+i*50,e*30.9,2,5,2.2,i%2?SG.tag:SG.tag2,{along:-e,k:6,c:[.6,.6,.6]})}
  for(let s=1570;s<1800;s+=3.1)if(hsh_(s,e)<.52)parked(pick(['saloon','offroad','saloon','taxi']),s,e*(19+hsh_(s,2)*1.2),PI/2,pick(PAINTJOBS));
  for(const s of [1584,1632,1680,1728,1776])light(at(s,e*16,7.5),[1,.6,.26],2.6,{i:1.5,reach:11,noGlow:1})}
 // the last block before the canal: a chandler's yard on one side, a lit hoarding over a fenced lot on the other
 apron(1,1812,1866,14,.7);shed(1,1816,1846,{h:7,lay:1,tint:[.46,.38,.34],back:3,n:5,plan:'rowdr',high:1,lit:.5,sign:'pier',sw:8});mast(1858,kerb(1858)+walk(1858)+2,11);
 for(let i=0;i<4;i++)container(1853+(i%2)*.4,kerb(1853)+walk(1853)+7+floor(i/2)*2.8,.15+(i%2)*2.62,[1,4,2,0][i]);
 fence(-1,1814,1868,.2);apron(-1,1812,1868,30,.7);mast(1822,-(kerb(1822)+walk(1822)+1.4),11);
 {const x=-(kerb(1850)+walk(1850)+9),A=at(1845,x+7),B=at(1845,x-7),F=frameOf(B,A,at(1845,x)[2]);F.s=()=>1845;setS(1845);for(const a of [2,7,12]){fline(F,[[a,-.3,-.5],[a,-.3,10.4]],.14,[.16,.17,.18],6);fline(F,[[a,-2.4,-.5],[a,-.3,7]],.08,[.16,.17,.18],5)}
  fbox(F,-.2,F.len+.2,-.2,0,4.6,10.6,[.12,.12,.13]);fglow(F,0,F.len,4.9,10.4,.03,[.78,.74,.76],6,SG.mural);fbox(F,0,F.len,0,1.3,4.3,4.4,[.2,.2,.21]);for(const a of [2,5.3,8.7,12]){fbox(F,a-.2,a+.2,1,1.4,4.4,4.6,[.1,.1,.1]);light(F.P(a,1.6,4.9),[1,.9,.7],1.5,{i:1.6,reach:7})}}
 for(const [s,k] of [[1826,0],[1829.4,3],[1832.8,5]])parked(['offroad','saloon','saloon'][k%3],s,-(kerb(s)+walk(s)+7),PI/2,PAINTJOBS[k]);
 for(const [s,x] of [1584,1642,1758].map(s=>[s,1.35]))steamAt(s,x);
 for(const s of [1555,1800])for(const e of [-1,1]){light(at(s,e*4.6,6.6),[1,.66,.32],2.6,{i:1.9,reach:11,noGlow:1})}
 const hA=heading(1548),hB=heading(1812),a=at(1548,0,dk(1548)+.2),b=at(1812,0,dk(1812)+.2);
 cur=FAR(1180,1900);ZR=a[2]-9;deckPath(a,hA+PI,-.02,14,0);deckPath(tailP,tailH,.004,16,3);cur=FAR(1380,2300);ZR=b[2]-9;deckPath(b,hB,-.011,34,6);setS(1600)
}
const hsh_=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)};
const waterZ=()=>height(1980)-7.4;
function drawbridge(){
 const ox=[.2,.25,.24],red_=[.28,.1,.07],mid=1980,half_=82,kx=s=>kerb(s)+1.95,top=s=>2.4+8.8*pow(clamp(abs(s-mid)/half_),1.35);
 const beam=(A,B,r_,c=ox)=>lpost(A,B,r_,c,4);
 for(const e of [-1,1]){
  for(let s=1898;s<2062;s+=6){const b=min(2062,s+6),inMid=abs(s+3-mid)<3.1;LEAF=s+3<mid?1:2;setS(s);const x=e*kx(s),x2=e*kx(b);
   beam(at(s,x,.1),at(s,x,top(s)),.13);if(!inMid){beam(at(s,x,top(s)),at(b,x2,top(b)),.2,[.24,.3,.28]);beam(at(s,x,0),at(b,x2,0),.2);const down=s<mid;beam(at(s,x,down?top(s):0),at(b,x2,down?0:top(b)),.1)}
   if((s-1898)%12===0){const p=at(s,x,top(s)+.18);glowX(p,.11,[1.5,1.2,.8]);light(p,[1,.82,.55],1,{i:.5,reach:4})}
   if(top(s)>6.4){const z=top(s)-.1;if(e>0){beam(at(s,-x,z),at(s,x,z),.12);beam(at(s,-x,z),at(b,x2,min(z,top(b))),.06)}}}
  for(const s of [1908,1944,2016,2052]){LEAF=s<mid?1:2;setS(s);const x=kerb(s)+.25,h=6.4;beam(at(s,e*(kx(s)),min(top(s),6.6)),at(s,e*(x-.9),h+.12),.05);if(top(s)<6.4)beam(at(s,e*kx(s),.1),at(s,e*kx(s),6.6),.1)}
  LEAF=0;
  // towers with the counterweight slung between them
  for(const s of [1897,2063]){setS(s);const x=e*(kx(s)+.5);for(const d of [-2.4,2.4]){beam(at(s+d,x,-5),at(s+d,x,15),.32,[.24,.3,.28]);}for(let z=0;z<15;z+=3){beam(at(s-2.4,x,z),at(s+2.4,x,z+3),.08);beam(at(s+2.4,x,z),at(s-2.4,x,z+3),.08);beam(at(s-2.4,x,z+3),at(s+2.4,x,z+3),.12)}
   rbox(s-3.6,s+3.6,x-1.6,x+1.6,-9,-.4,[.4,.4,.41],44,[0,0,2,2]);const p=at(s,x,15.5);glow(p,.35,[1.4,.14,.07]);light(p,[1,.12,.06],2.6,{glowOnly:1});light(at(s+(s<mid?-3:3),e*2.6,9),[1,.75,.45],2.4,{i:1.5,reach:8,noGlow:1})}
 }
 for(const s of [1897,2063]){setS(s);const w=kx(s)+.5;for(const d of [-2.4,2.4])for(const z of [8.6,15])beam(at(s+d,-w,z),at(s+d,w,z),.26,[.24,.3,.28]);rbox(s-2.2,s+2.2,-w+.4,w-.4,9.2,12.8,[.46,.46,.47],44,[0,0,4,1.2]);if(PASS)for(let i=0;i<16;i++){const f=s<mid?-2.22:2.22,a=-w+.4+i*(2*w-.8)/16;q(at(s+f,a,9.9),at(s+f,a+.3,9.9),at(s+f,a+.7,9.2),at(s+f,a+.4,9.2),[.55,.38,.05],5)}board(s-2.3,0,10.5,4.4,1.15,SG.bridge,{k:6,c:[1.5,1.5,1.5]});light(at(s-4,0,10),[1,.9,.7],2,{i:1.4,reach:5,noGlow:1})}
 // gates (they swing, see life.js), each with a lamp on its arm; bells and a pair of stop lamps that take turns
 GATES.forEach(([s,e],i)=>{setS(s);const x=e*(kerb(s)+.6),f=s<mid?-1:1,n=12;rbox(s-.3,s+.3,x-.3,x+.3,.1,1.3,[.5,.5,.5]);
  LEAF=4+i;const tip=e>0===(s<mid)?5.1:5.1;lpost(at(s,x,1.1),at(s,x,1.15+tip),.07,[.8,.8,.78],4);lpost(at(s,x,1.1),at(s,x,.2),.16,[.3,.3,.3],4);if(PASS)for(let k=0;k<5;k++)post(at(s-.02,x,1.5+k),at(s-.02,x,2+k),.085,[.6,.05,.04],4);
  for(const z of [2.7,4.2,5.7]){const p=at(s+f*.1,x,z);glowX(p,.08,[1.5,.1,.05])}light(at(s,x,5.9),[1,.1,.05],.9,{glowOnly:1,dyn:()=>lifeOf(r).bell?[1,.1,.05]:[0,0,0]});LEAF=0;
  const P=at(s+f*.8,x,0);lpost(P,at(s+f*.8,x,3.4),.06,[.35,.36,.38],5);lpost(at(s+f*.8,x-.42,3),at(s+f*.8,x+.42,3),.05,[.1,.1,.1],4);
  for(const d of [-1,1]){const y=s+f*.88,p=at(y,x+d*.34,3);lpost(at(s+f*.8,x+d*.34,3),at(y-f*.02,x+d*.34,3),.2,[.04,.04,.045],8);const c=[d>0?0:.5,0,0];q(at(y,x+d*.34+.17*f,3.17),at(y,x+d*.34-.17*f,3.17),at(y,x+d*.34-.17*f,2.83),at(y,x+d*.34+.17*f,2.83),c,30);
   light(at(y+f*.1,x+d*.34,3),[1,.08,.04],1.5,{glowOnly:1,dyn:t=>lifeOf(r).bell&&(t*.95+(d>0?0:.5))%1>.5?[1,.08,.04]:[0,0,0]})}});
 // bridge tender's house
 {const s=1886,x=kerb(s)+6.2;setS(s);rbox(s-2.6,s+2.6,x-2.2,x+2.2,-8,3.4,[.4,.4,.41],44,[0,0,1.6,3]);rbox(s-3,s+3,x-2.6,x+2.6,3.4,3.6,[.2,.22,.22]);const A=at(s-2.3,x-1.9,3.6),B=at(s-2.3,x+1.9,3.6),C=at(s+2.3,x+1.9,3.6),D=at(s+2.3,x-1.9,3.6);for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){const F=frameOf(a,b,a[2]);F.s=()=>s;fbox(F,0,F.len,-.1,0,0,.9,[.16,.24,.22]);for(let i=0;i<3;i++)pane(F,F.len*i/3+.07,F.len*(i+1)/3-.07,.9,2.5,-.04,1,.9);fbox(F,-.4,F.len+.4,-.1,.5,2.5,2.75,[.3,.1,.07])}lpost(at(s,x,6.35),at(s,x,7.6),3.1,[.2,.08,.06],4,.1);light(at(s-3.6,x,5),[1,.85,.55],2,{i:1.3,reach:6})}
 // banks, quay walls, water, moorings
 const W=waterZ();for(const [s,f] of [[1893,1],[2067,-1]]){setS(s);const z=at(s)[2];for(const e of [-1,1])for(let i=0;i<8;i++){const a=e*i*25,b=e*(i+1)*25;if(PASS)ql(at(s,a,-.2),at(s,b,-.2),at(s,b,W-z-1),at(s,a,W-z-1),[.34,.34,.35],44,[0,0,8,2.4],mul(unit(sub(at(s+1,0),at(s,0))),f));if(i%2===0&&i){const p=at(s-f*2,a,5);lpost(at(s-f*2,a,0),p,.08,BLACKIRON,5);glowX(p,.25,[1.5,.9,.4]);light(p,[1,.6,.25],2.2,{i:1.2,reach:8})}}}
 setS(1980);const kept=cur;cur=FAR(1480,2420);ZR=W;const c=at(1980);if(PASS){const t=unit(sub(at(1981),at(1980))),n=[t[1],-t[0],0],P=(a,b)=>[c[0]+t[0]*a+n[0]*b,c[1]+t[1]*a+n[1]*b,W];for(let i=-8;i<8;i++)q(P(88,i*90),P(88,i*90+90),P(-88,i*90+90),P(-88,i*90),[.12,.14,.17],12)}cur=kept;
 // two tugs against the east quay and a string of barges
 for(const [s,x,l] of [[1918,36,16],[2040,-40,18],[1925,-58,15]]){setS(s);const z=at(s)[2],w=W-z;rbox(s-2.6,s+2.6,x-l/2,x+l/2,w-.3,w+1.7,[.1,.1,.11],25,[0,0,14,1]);rbox(s-2.75,s+2.75,x-l/2-.2,x+l/2+.2,w+1.5,w+1.8,[.4,.07,.05]);rbox(s-1.7,s+1.7,x-l*.1,x+l*.22,w+1.7,w+4.2,[.6,.58,.52]);rbox(s-1.4,s+1.4,x-l*.02,x+l*.16,w+4.2,w+6.2,[.6,.58,.52]);const F=frameOf(at(s-1.41,x-l*.02,w+4.2),at(s-1.41,x+l*.16,w+4.2),0);F.zf=z+w+4.2;F.s=()=>s;pane(F,.2,F.len-.2,.8,1.7,.02,1,.9);lpost(at(s,x+l*.06,w+6.2),at(s,x+l*.06,w+10),.07,[.5,.5,.5],5);const p=at(s,x+l*.06,w+10);glowX(p,.2,[1.5,1.4,1.2]);light(p,[1,.95,.85],2,{i:1.4,reach:8});light(at(s-2,x,w+3.2),[1,.7,.4],1.8,{i:1,reach:6})}
}
// ---------- 4. the warehouses ----------
function apron(e,s0,s1,depth,c=.75){if(!PASS)return;for(let s=s0;s<s1;s+=4){setS(s);const b=min(s1,s+4),X=kerb(s)+walk(s);for(let j=0;j<3;j++){const x0=X+depth*j/3,x1=X+depth*(j+1)/3,P=[at(s,e*x0,.15),at(s,e*x1,.15),at(b,e*x1,.15),at(b,e*x0,.15)];q(P[0],P[1],P[2],P[3],null,18,[e*x0*.4,s*.4,e*x1*.4,b*.4],P.map(p=>mul(shade(p,up),c)))}}}
function flood(F,a,z,c=[1,.62,.26],k=1){fbox(F,a-.22,a+.22,.1,.5,z,z+.2,[.12,.12,.12]);if(PASS)q(F.P(a-.18,.14,z-.01),F.P(a+.18,.14,z-.01),F.P(a+.18,.46,z-.01),F.P(a-.18,.46,z-.01),mul([1.5,1,.45],1),7);light(F.P(a,1,z-.3),c,2.1*k,{i:2*k,reach:8})}
// a warehouse: brick or sheet, pilasters, loading doors, high windows, painted name
function shed(e,s0,s1,o){
 const F=lot(e,s0,s1,o.back||0),L=F.len,h=o.h??9,n=o.n??max(2,round(L/6.5)),W=L/n,dz=o.dock?1.15:0,tr=o.trim||[.3,.28,.26];
 if(o.lay>=0)wall(F,0,L,F.lo-.6,h,0,o.tint,o.lay,W/2);else fq(F,0,L,F.lo-.6,h,0,o.tint,25,[0,0,L*3,1]);
 for(let i=0;i<=n;i++)fbox(F,clamp(i*W-.3,0,L-.6),clamp(i*W+.3,.6,L),0,.22,F.lo-.6,h,o.lay>=0?mul(o.tint,.9):tr,o.lay>=0?40+o.lay:0,[0,-h/1.3,.5,0]);
 for(let i=0;i<n;i++){const a=i*W+W/2,k=(o.plan||'rrwrrd')[i%(o.plan||'rrwrrd').length];
  if(k==='r'||k==='o'){const w=1.75,hh=dz+3.5;fbox(F,a-w-.18,a+w+.18,0,.12,hh,hh+.25,tr);fbox(F,a-w-.18,a-w,0,.12,dz,hh,tr);fbox(F,a+w,a+w+.18,0,.12,dz,hh,tr);
   if(k==='r')fq(F,a-w,a+w,dz,hh,.04,o.door||[.3,.31,.32],25,[0,0,1,1]),PASS&&fq(F,a-w,a+w,dz,hh,.05,o.door||[.24,.25,.26],29,[0,0,1,14]);else{pane(F,a-w,a+w,dz,hh,-.02,1,.85);light(F.P(a,2,dz+1.6),[.85,.95,1],2.2,{i:1.8,reach:7,noGlow:1})}
   if(o.dock){fbox(F,a-w,a+w,0,.5,.35,1.1,[.05,.05,.05]);for(const s_ of [-1,1])fbox(F,a+s_*(w-.25)-.14,a+s_*(w-.25)+.14,.5,.66,.4,1.05,[.5,.38,.05])}
   flood(F,a,hh+.5,o.lampc)}
  else if(k==='w'){for(let j=0;j<2;j++)pane(F,a-1.9,a+1.9,2.4+j*2.6,4.6+j*2.6,.03,o.litw?1:0);fbox(F,a-2.1,a+2.1,0,.16,2.15,2.4,tr)}
  else if(k==='d'){doorway(F,a,1.2,2.5,{c:[.1,.14,.15],trim:tr,lit:0});flood(F,a,3.2,[1,.78,.5],.7)}}
 if(o.high)for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*W+W*(j+.5)/3;pane(F,a-.75,a+.75,h-2.2,h-.9,.03,hsh_(i*3+j,s0)<(o.lit??.25)?1:0,hsh_(i,j))}
 if(o.sign){const r_=SG[o.sign],w=min(L*.8,o.sw||15),sh=w*(r_[3]-r_[1])/(r_[2]-r_[0]);fglow(F,L/2-w/2,L/2+w/2,h-sh-(o.high?2.6:.8),h-(o.high?2.6:.8),.05,o.sc||[.34,.32,.3],6,r_)}
 fbox(F,-.1,L+.1,-.2,.3,h,h+.3,tr);const D=-22;for(const [a,dir] of [[0,-1],[L,1]])if(PASS){if(o.lay>=0)wallS(F,a,D,0,F.lo-.6,h,dir,mul(o.tint,.8),o.lay);else fside(F,a,D,0,F.lo-.6,h,dir,mul(o.tint,.8),25,[0,0,60,1])}
 // saw-tooth or pitched roof
 if(PASS){if(o.saw){const m=round(L/6.5);for(let i=0;i<m;i++){const a=L*i/m,b=L*(i+1)/m;ql(F.P(a,-.1,h+.3),F.P(b,-.1,h+2.6),F.P(b,-.1,h+.3),F.P(a,-.1,h+.3),mul(tr,.8),5,[0,0,1,1],F.n);ql(F.P(a,D,h+.3),F.P(b,D,h+2.6),F.P(b,-.1,h+2.6),F.P(a,-.1,h+.3),[.12,.12,.13],25,[0,0,20,1],unit(add(up,mul(F.t,-.4))))}}
  else fflat(F,0,L,D,0,h+.25,1,[.1,.1,.11],5);
  occ.push({s:[s0,s1],c:[F.P(0,-.3,0),F.P(L,-.3,0),F.P(L,D,0),F.P(0,D,0)],top:F.zf+h})}
 if(o.dock){fbox(F,0,L,0,.02,0,1.1,[.3,.3,.31],44,[0,0,L/3,.4])}
 for(const a of o.vents||[]){lpost(F.P(a,-4,h+.2),F.P(a,-4,h+1.6),.45,[.35,.36,.38],10);lpost(F.P(a,-4,h+1.6),F.P(a,-4,h+2.1),.7,[.35,.36,.38],10,.2)}
 if(PASS&&o.gable){for(const [a,dir] of [[0,-1],[L,1]]){const r_=SG[o.gable],w=13,sh=w*(r_[3]-r_[1])/(r_[2]-r_[0]),z=h-2.4-sh/2,x_=a+dir*.04,[p,u]=dir>0?[-2.5,-2.5-w]:[-2.5-w,-2.5];q(F.P(x_,p,z+sh/2),F.P(x_,u,z+sh/2),F.P(x_,u,z-sh/2),F.P(x_,p,z-sh/2),o.sc||[.4,.37,.34],6,r_)}}
 for(const [a,dir] of [[0,-1],[L,1]]){light(F.P(a+dir*1.2,-7,h*.62),o.lampc||[1,.62,.26],1.8,{i:1.6,reach:8});if(PASS){const g=F.P(a+dir*.25,-7,h*.62+.15);post(F.P(a,-7,h*.62+.2),g,.06,[.1,.1,.1],4)}}
 F.h=h;return F}
// a container: painted corrugated sides, along the road (dir 0) or end on (dir 1)
const CT=[[.45,.17,.09],[.08,.2,.34],[.08,.27,.2],[.5,.36,.09],[.34,.36,.38],[.3,.08,.1]];
function container(s,x,z,c,dir=0){const l=dir?1.22:6.1,w=dir?6.1:1.22,h=2.6,P=(i,j,k)=>at(s+i*l,x+j*w,z+k*h);if(!PASS)return;const r_=SG['box'+c],n1=unit(sub(at(s,x),at(s+1,x))),n2=unit(sub(at(s,x+1),at(s,x)));
 const F=(A,B,C,D,n,long)=>ql(A,B,C,D,long?[1.15,1.15,1.15]:mul(CT[c],1.1),long?6:25,long?r_:[0,0,7,1],n);
 F(P(-1,-1,1),P(-1,1,1),P(-1,1,0),P(-1,-1,0),n1,dir);F(P(1,1,1),P(1,-1,1),P(1,-1,0),P(1,1,0),mul(n1,-1),dir);
 F(P(1,-1,1),P(-1,-1,1),P(-1,-1,0),P(1,-1,0),mul(n2,-1),!dir);F(P(-1,1,1),P(1,1,1),P(1,1,0),P(-1,1,0),n2,!dir);
 ql(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),mul(CT[c],.7),25,[0,0,20,1],up)}
function stacks(e,s0,s1,back,rows,seed=1){for(let s=s0+6.2,i=0;s<s1-5;s+=12.6,i++)for(let r_=0;r_<rows;r_++){const n=1+floor(hsh_(i*3+seed,r_)*3.6),x=e*(kerb(s)+walk(s)+back+r_*2.75);setS(s);for(let k=0;k<n;k++)container(s+(hsh_(i,k+r_)-.5)*.4,x,.15+k*2.62,floor(hsh_(i*7+k+seed,r_*5)*6)%6)}}
function mast(s,x,h,c=[1,.62,.28]){setS(s);lpost(at(s,x,0),at(s,x,h),.17,[.3,.31,.32],6,.1);rbox(s-.12,s+.12,x-1.4,x+1.4,h,h+.16,[.2,.2,.21]);for(const d of [-1.1,-.4,.4,1.1]){const p=at(s-.2,x+d,h-.05);glowX(p,.2,[1.6,1.1,.55])}light(at(s-.4,x,h-.2),c,3.2,{i:3,reach:15})}
// tractor and trailer nose out from a dock, in the dock's own frame
function rig(F,a,o={}){const t=o.c||[.6,.6,.58];fbox(F,a-1.25,a+1.25,.8,o.l??9.4,1.25,4.0,t,25,[0,0,10,1]);if(o.sign!==undefined&&PASS)for(const s_ of [-1,1])fside(F,a+s_*1.27,.9,(o.l??9.4)-.1,1.3,3.95,s_,[1,1,1],6,SG['box'+o.sign]);const l=o.l??9.4;fbox(F,a-.5,a+.5,.8,l,.85,1.25,[.1,.1,.1]);
 for(const d of [2,3.3,l-1.6])for(const s_ of [-1,1]){lpost(F.P(a+s_*1.22,d,.5),F.P(a+s_*.86,d,.5),.5,[.04,.04,.045],12);lpost(F.P(a+s_*1.22,d,.5),F.P(a+s_*1.2,d,.5),.5,[.05,.05,.055],12,.27);lpost(F.P(a+s_*1.2,d,.5),F.P(a+s_*1.1,d,.5),.27,[.3,.31,.33],10,0)}
 fside(F,a-1.25,.8,l,1.15,1.25,-1,[.6,.1,.05]);if(PASS)for(let d=1.4;d<l;d+=1.6)for(const s_ of [-1,1])fside(F,a+s_*1.28,d,d+.12,1.16,1.24,s_,[2,.8,.2])}
function boxcar(x,col,k){const A=at(2330+.28*(x-6),x-6),B=at(2330+.28*(x+6),x+6),sc=x>0?1:1,F=frameOf(A,B,(A[2]+B[2])/2-.02);F.s=()=>2330;setS(2330);fbox(F,0,F.len,-1.45,1.45,1.1,4.3,col,25,[0,0,34,1]);fbox(F,F.len/2-1.2,F.len/2+1.2,-1.5,1.5,1.2,4.1,mul(col,.8),25,[0,0,8,1]);fbox(F,-.2,F.len+.2,-1.2,1.2,.85,1.1,[.07,.07,.07]);fbox(F,-.1,F.len+.1,-1.6,1.6,4.3,4.42,[.12,.12,.12]);for(const a of [1.6,3.2,F.len-3.2,F.len-1.6])for(const d of [-.8,.8]){lpost(F.P(a,d-.06,.46),F.P(a,d+.06,.46),.45,[.06,.055,.05],12);lpost(F.P(a,d+.06*sign(d),.46),F.P(a,d+.1*sign(d),.46),.45,[.12,.1,.09],12,0)}if(k!==undefined)fglow(F,F.len/2+1.6,F.len-.4,2.3,3.4,1.47,[.4,.4,.4],6,SG['box'+k])}
function warehouses(){
 const BR=[.5,.4,.36],BD=[.42,.34,.32];
 // right
 shed(1,2094,2136,{h:10,lay:0,tint:BR,sign:'cannery',high:1,plan:'rwrdw',saw:1});fence(1,2136,2196,.2);apron(1,2136,2196,34,.7);stacks(1,2138,2194,6,3,2);mast(2166,kerb(2166)+walk(2166)+1.4,14);
 apron(1,2196,2256,15);shed(1,2196,2256,{h:9.5,lay:1,tint:BD,dock:1,back:15,plan:'rror',n:8,lit:.3,high:1,sign:'cold',sw:20});
 shed(1,2256,2304,{h:7.5,lay:-1,tint:[.3,.34,.36],plan:'rwrdr',vents:[8,20,34],gable:'pier'});
 apron(1,2304,2420,16);fence(1,2304,2324,.2);boxcar(20,[.34,.12,.07],3);boxcar(34,[.28,.26,.22],4);boxcar(48,[.1,.22,.2],0);
 shed(1,2344,2400,{gable:'cannery',h:11,lay:2,tint:BR,plan:'rwrwd',saw:1,back:10,litw:1,high:0,sign:'pier',sw:9});
 fence(1,2400,2490,.2);apron(1,2400,2490,40,.6);stacks(1,2404,2486,7,4,5);mast(2444,kerb(2444)+walk(2444)+1.2,15);
 // closing the corner at the bend: a water tower with the club's frost star
 shed(1,2490,2506,{h:11,lay:0,tint:BD,n:3,plan:'rwd',vents:[6]});shed(1,2506,2522,{h:12,lay:1,tint:BR,n:3,plan:'wrw',litw:1});shed(1,2522,2536,{h:10,lay:0,tint:BD,n:2,plan:'rr',high:1,sign:'pier',sw:8});shed(1,2536,2549,{h:12,lay:2,tint:BR,n:2,plan:'wd',litw:1});shed(1,2549,2562,{h:9,lay:1,tint:BD,n:2,plan:'rw',vents:[5]});
 {const s=2534,x=kerb(s)+walk(s)+10;setS(s);const b=at(s,x,10.4);for(const [i,j] of [[-2.2,-2.2],[2.2,-2.2],[2.2,2.2],[-2.2,2.2]])lpost(add(b,[i,j,0]),add(b,[i*.85,j*.85,7]),.16,[.2,.2,.21],6);post(add(b,[0,0,7]),add(b,[0,0,12]),3.1,[.1,.11,.13],18);post(add(b,[0,0,12]),add(b,[0,0,14]),3.3,[.08,.085,.1],18,.1);
  // painted star, lit from below, facing the road that runs at it
  const d=unit(sub(at(2470,0),at(s,x))),r_=[d[1]*-1,d[0],0],c=add(add(b,[0,0,9.5]),mul([d[0],d[1],0],3.16)),w=1.9;q(add(add(c,mul(r_,-w)),[0,0,w]),add(add(c,mul(r_,w)),[0,0,w]),add(add(c,mul(r_,w)),[0,0,-w]),add(add(c,mul(r_,-w)),[0,0,-w]),[.55,.75,1.05],22,SG.frost);light(add(c,mul(d,2)),[.5,.72,1],3,{i:1.4,reach:9})}
 shed(1,2562,2612,{h:9,lay:1,tint:BR,plan:'rrdrr',sign:'dock',sw:7,high:1});apron(1,2612,2680,16);shed(1,2612,2680,{h:9,lay:-1,tint:[.26,.3,.34],back:16,dock:1,n:9,plan:'rrorr',vents:[14,40]});
 fence(1,2680,2752,.2);apron(1,2680,2752,40,.6);stacks(1,2682,2750,6,4,9);mast(2716,kerb(2716)+walk(2716)+1.2,14);
 shed(1,2752,2816,{gable:'cold',h:10,lay:2,tint:BD,plan:'wrwrdw',saw:1,lit:.12});shed(1,2816,2872,{h:8,lay:0,tint:BR,plan:'rrdrr',high:1,lit:.1});
 // left
 apron(-1,2094,2150,15);shed(-1,2094,2150,{h:8.5,lay:-1,tint:[.32,.3,.26],back:15,dock:1,plan:'rorr',n:8});shed(-1,2150,2212,{gable:'pier',h:11,lay:2,tint:BR,plan:'wrwdwr',litw:1,saw:1,sign:'cold',sw:22,high:0});
 fence(-1,2212,2316,.2);apron(-1,2212,2316,44,.6);stacks(-1,2214,2312,7,4,3);mast(2240,-(kerb(2240)+walk(2240)+1.2),15);mast(2292,-(kerb(2292)+walk(2292)+1.2),15);
 apron(-1,2316,2346,10);boxcar(-22,[.36,.14,.08],3);boxcar(-36,[.2,.24,.28],1);
 shed(-1,2346,2410,{gable:'cold',h:9,lay:0,tint:BD,plan:'rrdrw',high:1,lit:.15,sign:'cannery',sw:18});shed(-1,2410,2470,{h:7.5,lay:-1,tint:[.28,.32,.3],plan:'rdrrr',vents:[12,44]});shed(-1,2470,2520,{h:10,lay:1,tint:BR,n:7,plan:'wrwd',lit:.2});
 shed(-1,2520,2562,{h:8,lay:0,tint:BD,n:6,plan:'rrd'});fence(-1,2562,2640,.2);apron(-1,2562,2640,40,.6);stacks(-1,2564,2636,6,4,7);mast(2600,-(kerb(2600)+walk(2600)+1.2),15);
 shed(-1,2640,2708,{gable:'cannery',h:11,lay:2,tint:BD,plan:'wrwwrd',saw:1,litw:1,sign:'pier',sw:9});apron(-1,2708,2776,15);shed(-1,2708,2776,{h:9,lay:1,tint:BR,back:15,dock:1,n:9,plan:'rrrro',high:1,lit:.2});shed(-1,2776,2840,{h:8,lay:-1,tint:[.3,.27,.24],plan:'rrdr',vents:[20,50]});
 // trucks at the docks
 {const F=lot(1,2196,2256,15),W=F.len/8;rig(F,W*1.5,{sign:1});rig(F,W*4.5,{c:[.5,.5,.5]});rig(F,W*5.5,{sign:4});const G=lot(-1,2094,2150,15),V=G.len/8;rig(G,V*2.5,{sign:0});rig(G,V*6.5,{sign:5});const H=lot(1,2612,2680,16),U=H.len/9;rig(H,U*.5,{sign:2});rig(H,U*3.5,{c:[.55,.55,.55]});rig(H,U*6.5,{sign:3});const J=lot(-1,2708,2776,15),T=J.len/9;rig(J,T*1.5,{sign:1});rig(J,T*2.5,{c:[.5,.5,.52]});rig(J,T*7.5,{sign:0})}
 // crossing furniture
 for(const [s,e,f] of [[2321,1,-1],[2340,-1,1]]){setS(s);const x=e*(kerb(s)+.7);lpost(at(s,x,0),at(s,x,3.9),.07,[.55,.55,.55],6);board(s+f*.08,x,2.9,f<0?1.3:-1.3,1.3,SG.rr,{k:6,c:[1.2,1.2,1.2]});for(const d of [-.38,.38]){rbox(s-.06,s+.06,x+d-.2,x+d+.2,2.25,2.65,[.03,.03,.03]);glow(at(s+f*.1,x+d,2.45),.13,[.3,.04,.03])}}
 for(const s of [2506,2520,2534,2548,2562])sign_(s,kerb(s)+.45,SG.chevl,.9,1.1,1.1);sign_(2480,kerb(2480)+1.3,SG.stwar,1.9,.36,2.6);sign_(2146,kerb(2146)+.8,SG.keepout,1.1,.75,1.5);sign_(2690,kerb(2690)+.8,SG.keepout,1.1,.75,1.5);
 for(const [s,x] of [2164,2280,2396,2570,2686,2802].map(s=>[s,1.35]))steamAt(s,x);
 for(const [s,e,k,c] of [[2120,1,'offroad',5],[2222,-1,'saloon',0],[2262,1,'saloon',4],[2388,-1,'offroad',2],[2424,-1,'saloon',7],[2450,1,'offroad',1],[2588,1,'saloon',3],[2664,-1,'offroad',6],[2790,-1,'saloon',1],[2830,1,'saloon',5]])parked(k,s,e*(kerbE(s,e)-1.15),e<0?PI:0,PAINTJOBS[c]);
 for(const s of [2158,2302,2432,2608,2742,2848])for(const e of [-1,1]){const x=e*(kerb(s)+walk(s)-.5);for(let i=0;i<3;i++){const p=at(s+i*.7,x,.16);if(hsh_(s,i+e)<.7)lpost(p,add(p,[0,0,.9]),.29,[[.1,.2,.3],[.35,.12,.05],[.2,.21,.2]][i],10)}}
 man('talk',2238,kerb(2238)+walk(2238)+4,1,PAINTJOBS[7]);man('tell',2239.2,kerb(2239)+walk(2239)+4.2,-2,PAINTJOBS[7])
}
// ---------- 5. Siberia ----------
// Kessler Street (../kessler-street.js KESSLER), the same street Gemini and Going Home start on. u is metres from Siberia's steel door
// along the road (s = 2944 + u); Siberia's side is the left as the road drives it, and the drive parks both cars in the bay across the
// street from it (world.js ROUTE.park). What used to stand on the left, the container yard and the cannery shed, is now on the right.
// The front is KESSLER's: the bike door (rollers[1]) comes before the steel door as the road goes, the shut roller (rollers[0]) after it.
// the ground under the backdrop is left out behind Siberia's two open doors, so the steps and the ramp can be seen going down
const groundHoles=[];
function siberiaDoor(){
 const K=KESSLER,fr_=K.front,D=2944,S_=u=>D+u,blueW=[.62,.82,1],BD=K.brick,CONC=[.3,.3,.31],DARK=[.05,.05,.055],h=fr_.h;
 const F=lot(-1,S_(fr_.from),S_(fr_.to)),L=F.len,A=u=>L*(u-fr_.from)/(fr_.to-fr_.from),c=A(fr_.door),[[r0,r1],[b0,b1]]=fr_.rollers;
 groundHoles.length=0;groundHoles.push([S_(fr_.door-1.3),S_(fr_.door+1.3)],[S_(b0),S_(b1)]);
 // one long brick front without a window: a plinth, eight bays of piers with blind panels, a cornice; openings for the door and the bike door
 wall(F,0,A(b0),F.lo-.6,h,0,BD,0,3);wall(F,A(b1),c-1.2,F.lo-.6,h,0,BD,0,3);wall(F,c+1.2,L,F.lo-.6,h,0,BD,0,3);wall(F,c-1.2,c+1.2,2.95,h,0,BD,0,3);wall(F,A(b0),A(b1),3.8,h,0,BD,0,3);
 fbox(F,0,A(b0),0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,4,.3]);fbox(F,A(b1),c-1.2,0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,6,.3]);fbox(F,c+1.2,L,0,.12,F.lo-.6,1.2,[.2,.2,.2],44,[0,0,6,.3]);
 const pier=i=>mix(.5,L-.5,i/8),above=a=>a>c-1.7&&a<c+1.7?4:a>A(r0)-.6&&a<A(r1)+.6||a>A(b0)-.6&&a<A(b1)+.6?4.2:F.lo-.6;
 for(let i=0;i<=8;i++){const a=pier(i);fbox(F,a-.45,a+.45,0,.4,above(a),h-1.1,mul(BD,1.12),40,[0,-9,.6,0]);
  if(i<8){const p=a+1.2,q_=pier(i+1)-1.2;wall(F,p,q_,4.4,7.4,.03,mul(BD,.5),0,3);fbox(F,p-.1,q_+.1,0,.13,4.2,4.4,CONC,44,[0,0,4,.2])}}
 for(const [z0,z1,d] of [[h-1.1,h-.8,.3],[h-.8,h-.5,.42]])fbox(F,0,L,0,d,z0,z1,mul(BD,1.05),40,[0,-1,L/2,0]);fbox(F,-.2,L+.2,-.2,.5,h,h+.18,CONC,44,[0,0,L/3,.2]);
 for(const [a,dir] of [[0,-1],[L,1]])if(PASS)wallS(F,a,-30,0,F.lo-.6,h,dir,mul(BD,.7),0);if(PASS){fflat(F,0,L,-30,0,h,1,[.08,.08,.09],5);occ.push({s:[S_(fr_.from),S_(fr_.to)],c:[F.P(0,-.4,0),F.P(L,-.4,0),F.P(L,-30,0),F.P(0,-30,0)],top:F.zf+h})}
 for(const u of [-31,-19,4])fbox(F,A(u),A(u+3),-10,-6,h,h+1.8,[.2,.21,.22]);{const p=F.P(A(-8),-3,h+3.4);lpost(F.P(A(-8),-3,h+.2),p,.05,DARK,4);glowX(p,.16,[1.6,.12,.06]);light(p,[1,.1,.05],1.4,{glowOnly:1})}
 // the steel door stands open: a short concrete landing with a cold lamp over it, the leaf back against the right-hand wall, the steps going down
 fside(F,c-1.2,-6.6,0,-3.2,2.95,1,CONC,44,[0,0,2,1.2]);fside(F,c+1.2,-6.6,0,-3.2,2.95,-1,CONC,44,[0,0,2,1.2]);fflat(F,c-1.2,c+1.2,-6.6,0,2.95,-1,[.16,.165,.17]);
 fflat(F,c-1.2,c+1.2,-2.6,0,.01,1,[.26,.27,.29],18);fflat(F,c-1.6,c+1.6,0,1.5,.02,1,[.3,.31,.33],18);
 for(let i=0;i<8;i++){const d0=-2.6-i*.5,z=-(i+1)*.36;fq(F,c-1.2,c+1.2,z,z+.36,d0,[.24,.25,.27]);fflat(F,c-1.2,c+1.2,d0-.5,d0,z,1,[.22,.23,.25],18)}
 fq(F,c-1.2,c+1.2,-3.2,2.95,-6.6,[.1,.105,.11],44,[0,0,1.2,3]);fglow(F,c-1.1,c+1.1,-3.1,-1.5,-6.55,[.16,.26,.6]);
 fbox(F,c-1.15,c-1.05,-2.95,-.65,0,2.9,[.2,.22,.25],8);for(const z of [.35,1.45,2.55])fbox(F,c-1.05,c-.99,-2.9,-.7,z-.05,z+.05,[.3,.32,.35]);
 fbox(F,c-1.25,c-1.15,-.05,.05,0,2.95,[.18,.19,.2]);fbox(F,c+1.15,c+1.25,-.05,.05,0,2.95,[.18,.19,.2]);fbox(F,c-1.25,c+1.25,-.05,.05,2.95,3.05,[.18,.19,.2]);
 if(PASS)q(F.P(c-.5,-1.2,2.93),F.P(c+.5,-1.2,2.93),F.P(c+.5,-2,2.93),F.P(c-.5,-2,2.93),[1.5,1.8,2.1],7);
 light(F.P(c,-1.6,2.5),[.72,.86,1],2,{i:3.4,reach:6,noGlow:1});light(F.P(c-.6,-.6,2.3),[.72,.86,1],1.6,{i:1.6,reach:4,noGlow:1});
 fbox(F,c+.98,c+1.2,-1.25,-.85,1,1.65,[.5,.04,.03]);fline(F,[[c+1.12,-.4,2.75],[c+1.12,-6.5,2.75]],.03,DARK,4);if(PASS)q(F.P(c+1.19,-.5,2.66),F.P(c+1.19,-1.05,2.66),F.P(c+1.19,-1.05,2.44),F.P(c+1.19,-.5,2.44),[.3,1.5,.6],7);light(F.P(c,.4,1.2),[.55,.75,1],1.6,{i:1.1,reach:5,noGlow:1});
 // its canopy and its one lamp
 fbox(F,c-.55,c+.55,0,1,3.25,3.5,DARK);fbox(F,c-.35,c+.35,0,.9,3.5,3.68,DARK);fbox(F,c-.06,c+.06,0,.3,3.68,3.9,[.16,.17,.18]);if(PASS)q(F.P(c-.45,.15,3.24),F.P(c+.45,.15,3.24),F.P(c+.45,.95,3.24),F.P(c-.45,.95,3.24),[1.7,2,2.4],7);fglow(F,c-.5,c+.5,3.22,3.3,1.01,[1.5,1.8,2.2]);
 light(F.P(c,1.9,3.1),blueW,3.4,{i:3.1,reach:8.5});light(F.P(c,4,2.4),blueW,2.4,{i:.8,reach:7,noGlow:1});
 // the stencil: beside the door and big up the wall (the frost star and the name, as on the water tower)
 {const r_=SG.siberia,k=(r_[3]-r_[1])/(r_[2]-r_[0])*2;for(const [u0,u1,zc,col] of [[-4.5,-2.2,3.45,[.95,1.05,1.15]],[-23.4,-19,8.2,[.5,.56,.64]]]){const w=A(u1)-A(u0),hh=w*k;fglow(F,A(u0),A(u1),zc-hh/2,zc+hh/2,.05,col,6,r_)}}
 light(F.P(A(-21.2),3,7),blueW,2.2,{i:1.2,reach:9,noGlow:1});
 for(const [u,z] of [[20,9],[6,8],[-14,8.6],[-34,8.4]])light(F.P(A(u),5,z),[.3,.42,.78],3,{i:1.1,reach:13,noGlow:1});
 // drainpipes, the long pipe under the cornice, a meter box by the door
 for(const u of [8.5,-11,-35]){const a=A(u);fline(F,[[a,.5,.2],[a,.5,h-1]],.13,[.07,.075,.085],8);for(let z=1.2;z<h-1;z+=2.4)fbox(F,a-.1,a+.1,0,.5,z,z+.08,DARK)}
 fline(F,[[A(-35),.55,11],[A(r1),.55,11]],.3,[.11,.12,.135],10);for(let u=-34;u<r1;u+=4)fbox(F,A(u)-.08,A(u)+.08,0,.9,10.65,11.35,DARK);
 fbox(F,c+4.1,c+4.9,0,.3,1,2,[.25,.27,.28],5);fline(F,[[c+4.5,.12,2],[c+4.5,.12,5],[c+1.8,.12,5]],.03,[.3,.31,.32],4);
 // the shut roller door, a gooseneck lamp over it
 fbox(F,A(r0),A(r1),.02,.1,0,3.8,[.13,.15,.18],29,[0,0,1,16]);fbox(F,A(r0)-.3,A(r1)+.3,0,.3,3.8,4.2,[.2,.21,.22]);for(const a of [A(r0)-.15,A(r1)+.15])fbox(F,a-.12,a+.12,0,.18,0,3.8,[.2,.21,.22]);
 {const a=A(16.2);fline(F,[[a,.35,4.6],[a,.35,5.4],[a,.75,5.75],[a,1.25,5.45]],.04,DARK,5);fbox(F,a-.22,a+.22,1.05,1.45,5.3,5.5,DARK);if(PASS)q(F.P(a-.17,1.1,5.29),F.P(a+.17,1.1,5.29),F.P(a+.17,1.4,5.29),F.P(a-.17,1.4,5.29),[1.6,1.9,2.3],7);light(F.P(a,1.5,4.9),[.6,.8,1],2.2,{i:1.5,reach:8})}
 // Siberia's own roller door, the bikes' way in and out (Gemini starts and ends at it), rolled up: a ramp down to the bike bay, lit cold inside
 {const a0=A(b0),a1=A(b1),am=(a0+a1)/2,R=9.5,zR=-2.7,B_=-14;
  fbox(F,a0-.35,a1+.35,0,.35,3.8,4.2,[.2,.21,.22]);fbox(F,a0,a1,-1,-.25,3.35,3.8,[.12,.13,.14],29,[0,0,1,4]);for(const a of [a0-.15,a1+.15])fbox(F,a-.15,a+.15,0,.2,0,3.8,[.2,.21,.22]);
  if(PASS){const n=unit(add(mul(F.n,zR),[0,0,R])),zd=d=>.03-zR*d/R;ql(F.P(a0,-R,zR),F.P(a1,-R,zR),F.P(a1,0,.01),F.P(a0,0,.01),[.26,.26,.28],44,[0,0,2,4],n);
   for(let i=0;i<9;i++){const d=-.6-i;ql(F.P(a0+.4,d-.12,zd(d-.12)),F.P(a1-.4,d-.12,zd(d-.12)),F.P(a1-.4,d,zd(d)),F.P(a0+.4,d,zd(d)),[.5,.36,.05],5,[0,0,1,1],n)}}
  fflat(F,a0,a1,B_,-R,zR,1,[.22,.22,.24],44,[0,0,2,2]);
  fside(F,a0,B_,0,zR-.2,3.8,1,CONC,44,[0,0,5,2]);fside(F,a1,B_,0,zR-.2,3.8,-1,CONC,44,[0,0,5,2]);fflat(F,a0,a1,B_,-1,3.8,-1,[.12,.125,.13]);
  fq(F,a0,a1,zR-.2,3.8,B_,[.08,.085,.09],44,[0,0,2,2]);fglow(F,a0+.6,a1-.6,zR,zR+2.2,B_+.05,[.3,.45,.95]);for(const [a,dir] of [[a0+.03,1],[a1-.03,-1]])if(PASS){const P=(d,z)=>F.P(a,d,z);q(P(-1.5,2.7),P(-12.5,2.7+zR*.95),P(-12.5,2.5+zR*.95),P(-1.5,2.5),[1.2,1.55,2],7)}
  for(const d of [-3,-8,-12.5])if(PASS)q(F.P(am-1.3,d+.15,3.78),F.P(am+1.3,d+.15,3.78),F.P(am+1.3,d-.15,3.78),F.P(am-1.3,d-.15,3.78),[1.4,1.75,2.1],7);
  light(F.P(am,-1.6,3.2),[.6,.8,1],2.6,{i:3,reach:7,noGlow:1});light(F.P(am,-6,1.6),[.55,.75,1],2.4,{i:2.6,reach:7,noGlow:1});light(F.P(am,-11,0),[.45,.65,1],2.4,{i:2.6,reach:7,noGlow:1});light(F.P(am,1.2,1.4),[.5,.7,1],1.8,{i:1.2,reach:5.5,noGlow:1});
  {const a=am+1.6;fline(F,[[a,.05,4.5],[a,.05,5.4],[a,.45,5.75],[a,.95,5.45]],.04,DARK,5);fbox(F,a-.22,a+.22,.75,1.15,5.3,5.5,DARK);if(PASS)q(F.P(a-.17,.8,5.29),F.P(a+.17,.8,5.29),F.P(a+.17,1.1,5.29),F.P(a-.17,1.1,5.29),[1.6,1.9,2.3],7);light(F.P(a,1.2,4.9),[.6,.8,1],2,{i:1.3,reach:7})}}
 steamAt(S_(-36),-3.5);steamAt(2924,lineX(2924,1)+6);
 // rope, the man on the door just inside it (where siberia/ has him at the top of the steps, seen from the street), the queue along the wall back from the door (KESSLER.door)
 const X=lineX(D,-1),rx=X+1.35,ln=[];for(let i=0;i<8;i++)ln.push([D+1.4+i*1.5,rx]);ropeLine(ln);ropeLine([[D-1.5,rx],[D-1.5,X+2.2]]);
 man('idle',D-.45,X-.5,PI/2-.25,'door');
 [['talk',2947.4,.75,.2,'w2'],['tell',2948.5,.7,-PI,'m3'],['wait',2950,.8,.5-PI,'m5'],['idle',2951.6,.6,-PI-.3,'w4'],['talk',2953.3,.8,-.1,'w1'],['tell',2954.4,.75,-PI,'m1'],['wait',2956.4,.7,.2-PI,'m6']].slice(0,K.door.queue).forEach(([k,s,d,y,w])=>man(k,s,X+d,y,w));
 // what is parked on the street (KESSLER.parked): his car and Aria's are the two that drive in, so they are left out here
 for(const [u,e,m,p] of K.parked){if(m==='porsche'||m==='aria')continue;const s=S_(u),side=-e;
  if(m==='996')parked('996',s,side*(kerb(s)+1.2),side*(PI/2+.5),p,{z:.16,lean:.17});else parked(m,s,side*(kerb(s)-1.25),e>0?PI:0,p)}
 // before and after on Siberia's side, and across the way: KESSLER.next, the same buildings Gemini and Going Home draw; the last on each side runs on 26 m to the backdrop
 for(const [u0,u1,e,kind,o] of K.next){const a=S_(u0),b=S_(u1+(u1===150?26:0)),side=-e;
  if(kind==='shed')shed(side,a,b,{h:o.h,lay:o.lay,tint:o.tint,plan:o.plan,n:o.n,lit:o.lit,high:o.high});
  else{fence(side,a,b,.2);apron(side,a,b,44,.6);stacks(side,a+2,b-2,6,o.rows,o.seed);if(o.mast!==undefined)mast(S_(o.mast),kerb(S_(o.mast))+walk(S_(o.mast))+1.2,15)}}
 {const A_=at(3140,-60),B_2=at(3140,60),G=frameOf(A_,B_2,A_[2]);G.s=()=>3120;setS(3120);wall(G,0,G.len,-1,11,0,[.36,.3,.28],0,8);for(let a=48;a<74;a+=8)pane(G,a,a+3,6,8,.04,0)}
 {const x=-(kerb(2868)+.75);board(2868,x,1.7,-1.7,.8,SG.arrow,{k:22,c:[.45,.55,.68],back:1});lpost(at(2868.1,x,.1),at(2868.1,x,2.4),.04,[.2,.2,.21],4)}
}
// ---------- far things ----------
function backdrop(){
 const put=(a,b,s,f)=>{cur=FAR(a,b);ZR=height(clamp(s,roadStart,roadEnd));curS=s;f()};
 const tower_=(x,y,z,w,d,h,ty,sd,crown)=>{const A=[x-w/2,y-d/2,z],B=[x+w/2,y-d/2,z];const face=(p,r_)=>{const F=frameOf(p,r_,z);glazing(F,0,F.len,0,h,0,2.6,3.6,ty,sd);if(crown)fglow(F,0,F.len,h-2.4,h-1.2,.05,crown,13)};face(A,B);face(B,[x+w/2,y+d/2,z]);face([x+w/2,y+d/2,z],[x-w/2,y+d/2,z]);face([x-w/2,y+d/2,z],A)};
 // towers standing behind the first rows downtown
 for(let s=-60,i=0;s<900;s+=34,i++)for(const e of [-1,1]){const h=40+hsh_(i,e)*95,x=e*(44+hsh_(i,e+3)*46);if(e<0&&s>470&&s<590&&x>-60)continue;if(s>250&&s<350&&e<0)continue;setS(s);const p=at(s,x);tower_(p[0],p[1],p[2]-3,16+hsh_(i,7)*12,16+hsh_(i,8)*10,h,hsh_(i,e+5)<.7?1:2,hsh_(i,e+9),hsh_(i,e+2)<.3?pick([[1,.7,.35],[.4,.6,1],[.9,.9,.8]]):0);
  if(h>95){const t=add(p,[0,0,h]);post(t,add(t,[0,0,16]),.5,[.1,.1,.11],4,.1,13);glowX(add(t,[0,0,16]),.9,[1.4,.12,.07]);light(add(t,[0,0,16]),[1,.12,.07],3.5,{glowOnly:1})}}
 // low roofs climbing behind the old quarter
 for(let s=950,i=0;s<1540;s+=20,i++)for(const e of [-1,1]){const x=e*(34+hsh_(i,e+40)*9);if(s>1440&&s<1512&&e>0)continue;setS(s);const p=at(s,x);tower_(p[0],p[1],p[2]-6,12,12,20+hsh_(i,e+41)*13,2,hsh_(i,e+44),0)}
 // the city seen back across the water and the docks ahead of it
 const c=at(1980),t=unit(sub(at(1981),at(1980))),n=[t[1],-t[0],0],P=(a,b,z=0)=>[c[0]+t[0]*a+n[0]*b,c[1]+t[1]*a+n[1]*b,waterZ()+z];
 put(1500,2460,1980,()=>{
  for(let i=0;i<46;i++){const b=(i-23)*27+8*sin(i*5);if(abs(b)<60)continue;const a=-150-hsh_(i,60)*170,h=26+hsh_(i,61)**2*130*exp(-(((b+260)/230)**2)+.0)+hsh_(i,62)*34,p=P(a,b,2);tower_(p[0],p[1],p[2],18+hsh_(i,63)*10,18,h,hsh_(i,64)<.6?1:2,hsh_(i,65),h>90?[1,.7,.35]:0)}
  // quay sheds and their lamps on both banks
  for(const [a,f] of [[-100,1],[100,-1]])for(let i=-11;i<12;i++){if(abs(i)<2)continue;const b=i*32,p=P(a-f*4,b,7.2);wblock(p[0],p[1],p[2]-7,26,16,7+8*hsh_(i,a),[.15,.14,.14],13);glowX(P(a+f*6,b,12),.6,[1.5,.9,.35]);if(i%2===0)light(P(a+f*6,b,12),[1,.6,.25],2.6,{glowOnly:1})}});
 const crane=(p,yaw,h=46)=>{const u=[cos(yaw),sin(yaw),0],v=[-u[1],u[0],0],Q=(a,b,z)=>add(p,add(add(mul(u,a),mul(v,b)),[0,0,z])),k=[.2,.12,.09],beam=(A,B,r_)=>post(A,B,r_,k,4,r_,13);for(const a of [-9,9])for(const b of [-8,8])beam(Q(a,b,0),Q(a,b,h*.62),.8);for(const b of [-8,8]){beam(Q(-9,b,h*.3),Q(9,b,h*.3),.7);beam(Q(-9,b,h*.62),Q(9,b,h*.62),.8);beam(Q(-9,b,h*.3),Q(9,b,h*.62),.4)}
  for(const b of [-3,3]){beam(Q(-22,b,h*.66),Q(52,b,h*.66),.9);beam(Q(0,b,h*.66),Q(0,b,h),.7);beam(Q(0,b,h),Q(40,b,h*.68),.25);beam(Q(0,b,h),Q(-20,b,h*.68),.25)}for(const [a,z,c_] of [[0,h+1,[1,.12,.07]],[52,h*.66,[1,.12,.07]],[14,h*.63,[1,.85,.55]],[-9,h*.6,[1,.85,.55]],[32,h*.63,[1,.85,.55]]]){const g=Q(a,0,z);glowX(g,1,mul(c_,1.4));light(g,c_,c_[1]<.2?3.4:2.8,{glowOnly:1})}};
 put(1860,2620,2300,()=>{for(const [s,x,y] of [[2250,-150,.2],[2330,-190,.4],[2420,-160,.1],[2300,170,2.9],[2430,190,3.2]])crane(at(s,x,-2),y+PI/2)});
 put(2380,3150,2800,()=>{for(const [s,x,y] of [[2700,-140,.5],[2790,-170,.2],[2900,-130,.1],[3040,-120,.6],[2760,150,3],[3060,120,2.8]])crane(at(s,x,-2),y+PI/2,50)});
 // ground out to the sides, so no gap shows the sky below the horizon
 if(PASS)for(let s=roadStart;s<roadEnd;s+=12){if(s+12>1886&&s<2074)continue;setS(s);for(const e of [-1,1]){if(e<0&&groundHoles.some(([a,b])=>s<b&&s+12>a))continue;const x=kerb(s)+walk(s)-.2,x2=kerb(s+12)+walk(s+12)-.2,far=42;q(at(s,e*x,-.06),at(s,e*far,-.5),at(s+12,e*far,-.5),at(s+12,e*x2,-.06),[.055,.055,.065],13)}}
}

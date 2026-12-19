// ---------- painted signs, flyers and screens (one 2048 texture, 4 x 4 cells; all of it invented) ----------
function art(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const font=(px,f='Impact,"Arial Narrow Bold","Arial Black",sans-serif',w='')=>x.font=w+' '+px+'px '+f,mono='"Courier New",Courier,monospace';x.textAlign='center';x.textBaseline='middle';
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 // the club's mark: a six-armed frost star with a square hub
 const star=(cx,cy,r,col,lw)=>{x.save();x.translate(cx,cy);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=lw;x.lineCap='butt';for(let i=0;i<6;i++){x.rotate(PI/3);x.beginPath();x.moveTo(0,r*.2);x.lineTo(0,r);x.stroke();
   for(const t of [.55,.8]){x.beginPath();x.moveTo(-r*.2,r*(t+.16));x.lineTo(0,r*t);x.lineTo(r*.2,r*(t+.16));x.stroke()}}x.fillRect(-r*.1,-r*.1,r*.2,r*.2);x.restore()};
 // stencil breaks: thin gaps cut through whatever was just drawn
 const cuts=(n,y0,y1)=>{x.fillStyle='#000';for(let i=0;i<n;i++)x.fillRect(30+i*(S-60)/n+(S-60)/n*.5,y0,5,y1-y0)};
 // 0: the name, stencilled (white on black: the wall shader uses it as a paint mask)
 at(0,()=>{x.fillStyle='#000';x.fillRect(0,0,S,S);star(256,128,96,'#fff',15);font(120);x.fillStyle='#fff';x.fillText('СИБИРЬ',256,300);cuts(9,236,366);font(38);x.fillText('S I B E R I A',256,404);x.fillRect(60,440,392,8);font(26,mono,'bold');x.fillText('LEVEL −2  ·  NO DAYLIGHT',256,476)});
 // 1: way-in arrow and level number
 at(1,()=>{x.fillStyle='#000';x.fillRect(0,0,S,S);x.fillStyle='#fff';x.beginPath();x.moveTo(60,150);x.lineTo(300,150);x.lineTo(300,80);x.lineTo(460,200);x.lineTo(300,320);x.lineTo(300,250);x.lineTo(60,250);x.fill();cuts(5,70,330);font(130);x.fillStyle='#fff';x.fillText('B2',170,420);font(40);x.fillText('КЛУБ',380,395);font(24,mono,'bold');x.fillText('MIND THE STEPS',380,446)});
 // 2: flyers pasted over each other
 at(2,()=>{x.fillStyle='#1b1c1f';x.fillRect(0,0,S,S);const fl=(px,py,w,h,r,bg,f)=>{x.save();x.translate(px,py);x.rotate(r);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(3,4,w,h);x.fillStyle=bg;x.fillRect(0,0,w,h);f(w,h);x.restore()};
  const bars=(w,h,col,n,y0)=>{x.fillStyle=col;for(let i=0;i<n;i++)x.fillRect(10,y0+i*11,(w-20)*(.4+.6*rnd()),5)};
  fl(14,20,180,250,-.03,'#05070d',(w,h)=>{star(w/2,70,50,'#3fa9ff',8);font(34);x.fillStyle='#e8f4ff';x.fillText('PERMAFROST',w/2,150);font(15,mono,'bold');x.fillStyle='#3fa9ff';x.fillText('FRI 13 OCT · B2',w/2,182);bars(w,h,'#5b6a80',4,202)});
  fl(206,10,150,210,.04,'#dfe6ee',(w,h)=>{font(44);x.fillStyle='#0a0c10';x.fillText('ZERO',w/2,44);x.fillText('KELVIN',w/2,90);x.fillStyle='#0a3cff';x.fillRect(10,118,w-20,36);font(20,mono,'bold');x.fillStyle='#fff';x.fillText('JUNGLE / TECHNO',w/2,137);bars(w,h,'#333',4,166)});
  fl(350,34,150,200,-.05,'#0b2bd8',(w,h)=>{x.strokeStyle='#fff';x.lineWidth=3;for(let i=1;i<6;i++){x.beginPath();x.arc(w/2,80,i*12,0,7);x.stroke()}font(26);x.fillStyle='#fff';x.fillText('NIGHT SIGNAL',w/2,160);bars(w,h,'#9fb4ff',2,176)});
  fl(30,280,160,210,.05,'#c9ced6',(w,h)=>{x.fillStyle='#111';for(let i=0;i<9;i++)x.fillRect(10+i*16,14,9,80+40*Math.sin(i*1.3));font(30);x.fillText('BREAKS',w/2,140);font(15,mono,'bold');x.fillText('EVERY THURSDAY',w/2,170);bars(w,h,'#555',2,184)});
  fl(190,236,170,250,-.02,'#08090b',(w,h)=>{font(64);x.fillStyle='#fff';x.fillText('170',w/2,60);font(26);x.fillStyle='#3fa9ff';x.fillText('BEATS PER MINUTE',w/2,112);x.strokeStyle='#3fa9ff';x.lineWidth=2;x.beginPath();for(let i=0;i<w-20;i++)x.lineTo(10+i,170+26*Math.sin(i*.2)*Math.sin(i*.031));x.stroke();bars(w,h,'#445',2,214)});
  fl(356,250,140,230,.03,'#e9e9e2',(w,h)=>{x.fillStyle='#0a0c10';x.fillRect(10,10,w-20,90);star(w/2,55,34,'#fff',5);font(24);x.fillStyle='#0a0c10';x.fillText('COLD ROOM',w/2,124);bars(w,h,'#444',6,144)});
  for(let i=0;i<500;i++){x.fillStyle='rgba(0,0,0,'+rnd()*.25+')';x.fillRect(rnd()*S,rnd()*S,rnd()*18,2)}});
 // 3: a terminal page
 at(3,()=>{x.fillStyle='#020503';x.fillRect(0,0,S,S);font(19,mono,'bold');x.textAlign='left';x.fillStyle='#46ff7e';
  ['SIBERIA NODE 13  ::  B2','--------------------------------','> uplink ........... OK','> floor grid 6x8 ... OK','> tubes 31/36 ...... WARN','> bpm lock ......... 170.00','> cold room ........ -2.0 C','','run ./permafrost --loop','  frame 0031877  drift +0.002','  frame 0031878  drift +0.002','  frame 0031879  drift +0.001','wall: 26 sets, 3 dead','who','  gemma   tty3   01:02','  dj      tty1   22:40','  root    tty0   ??:??','> _'].forEach((t,i)=>x.fillText(t,22,34+i*26));x.textAlign='center'});
 // 4: the DJ's desk from above: two decks and a mixer
 at(4,()=>{x.fillStyle='#0c0d10';x.fillRect(0,0,S,S);for(const cx of [100,412]){x.fillStyle='#17191d';x.fillRect(cx-92,150,184,230);x.fillStyle='#050505';x.beginPath();x.arc(cx-8,262,78,0,7);x.fill();x.strokeStyle='#2a2d33';x.lineWidth=1;for(let r=30;r<76;r+=4){x.beginPath();x.arc(cx-8,262,r,0,7);x.stroke()}
   x.fillStyle='#3fa9ff';x.beginPath();x.arc(cx-8,262,24,0,7);x.fill();x.fillStyle='#ddd';x.beginPath();x.arc(cx-8,262,4,0,7);x.fill();x.strokeStyle='#aab';x.lineWidth=5;x.beginPath();x.moveTo(cx+74,170);x.lineTo(cx+50,290);x.stroke();x.fillStyle='#e33';x.fillRect(cx+66,350,12,12)}
  x.fillStyle='#1c1f25';x.fillRect(200,130,112,270);for(let i=0;i<4;i++){x.fillStyle='#0a0a0a';x.fillRect(214+i*24,250,8,120);x.fillStyle='#cfd6e0';x.fillRect(210+i*24,270+((i*37)%70),16,10);for(let j=0;j<3;j++){x.fillStyle=j?'#8a8f99':'#3fa9ff';x.beginPath();x.arc(218+i*24,150+j*30,8,0,7);x.fill()}}
  for(let i=0;i<10;i++){x.fillStyle=i>6?'#f33':'#3f6';x.fillRect(206+i*10,236,7,7)}x.fillStyle='#22252b';x.fillRect(20,60,472,50);font(22,mono,'bold');x.fillStyle='#3fa9ff';x.fillText('SIGNAL PATH  A ─── MIX ─── B',256,86)});
 // 5: a late-nineties desktop
 at(5,()=>{x.fillStyle='#0a3a5a';x.fillRect(0,0,S,S);const wn=(px,py,w,h,t,f)=>{x.fillStyle='#c3c7cb';x.fillRect(px,py,w,h);x.fillStyle='#0a1a8a';x.fillRect(px+4,py+4,w-8,26);font(16,'Arial,Helvetica,sans-serif','bold');x.textAlign='left';x.fillStyle='#fff';x.fillText(t,px+12,py+18);x.fillStyle='#c3c7cb';x.fillRect(px+w-28,py+8,18,18);x.save();x.translate(px+6,py+34);f(w-12,h-40);x.restore();x.textAlign='center'};
  wn(26,30,300,250,'wave.exe',(w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle='#3f6';x.lineWidth=2;x.beginPath();for(let i=0;i<w;i++)x.lineTo(i,h/2+h*.35*Math.sin(i*.09)*Math.sin(i*.013+1));x.stroke()});
  wn(220,220,270,230,'node13 - log',(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#223';for(let i=0;i<11;i++)x.fillRect(8,10+i*16,(w-16)*(.3+.7*rnd()),6)});
  wn(40,310,160,150,'grid',(w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let i=0;i<6;i++)for(let j=0;j<4;j++){x.fillStyle=rnd()>.5?'#3fa9ff':'#0a2040';x.fillRect(6+i*24,8+j*25,20,20)}});
  x.fillStyle='#c3c7cb';x.fillRect(0,S-34,S,34);x.fillStyle='#888';x.fillRect(6,S-28,80,22);font(15,'Arial,Helvetica,sans-serif','bold');x.fillStyle='#000';x.fillText('Start',46,S-16);x.fillText('01:02',S-40,S-16)});
 // 6: the front of a beige tower
 at(6,()=>{x.fillStyle='#b9ae8c';x.fillRect(0,0,S,S);for(let i=0;i<3;i++){x.fillStyle='#a89d7c';x.fillRect(96,40+i*74,320,62);x.fillStyle='#8d8468';x.fillRect(110,62+i*74,292,6)}x.fillStyle='#8d8468';x.fillRect(150,280,212,38);x.fillStyle='#3a362a';x.fillRect(170,296,150,6);
  x.fillStyle='#9a9072';x.beginPath();x.arc(170,372,20,0,7);x.fill();x.fillRect(214,360,40,22);x.fillStyle='#3f6';x.fillRect(290,366,14,8);x.fillStyle='#fa2';x.fillRect(316,366,14,8);x.fillStyle='#8d8468';for(let i=0;i<8;i++)x.fillRect(110,420+i*10,292,4)});
 // 7: way-out sign above, a keyboard below
 at(7,()=>{x.fillStyle='#021a08';x.fillRect(0,0,S,256);x.fillStyle='#0c7a2e';x.fillRect(12,12,S-24,232);font(150);x.fillStyle='#d8ffe2';x.fillText('EXIT',230,138);x.beginPath();x.moveTo(420,90);x.lineTo(484,128);x.lineTo(420,166);x.fill();
  x.fillStyle='#a89d7c';x.fillRect(0,256,S,256);for(let r=0;r<5;r++)for(let k=0;k<15;k++){x.fillStyle='#d2c8a8';x.fillRect(14+k*33+(r%2)*8,276+r*44,27,36);x.fillStyle='#b9ae8c';x.fillRect(14+k*33+(r%2)*8,304+r*44,27,8)}x.fillStyle='#d2c8a8';x.fillRect(140,452,230,36)});
 // 8: race numbers and stripes for the motorcycles
 at(8,()=>{x.fillStyle='#000';x.fillRect(0,0,S,S);[['13',128,128],['07',384,128],['22',128,384]].forEach(([t,cx,cy])=>{x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy,112,92,0,0,7);x.fill();font(150);x.fillStyle='#000';x.fillText(t,cx,cy+8)});star(384,384,100,'#fff',16)});
 // 9: the mark alone, for screens
 at(9,()=>{x.fillStyle='#01030a';x.fillRect(0,0,S,S);star(256,236,170,'#bfe4ff',22);star(256,236,170,'#fff',8);font(40);x.fillStyle='#3fa9ff';x.fillText('С И Б И Р Ь',256,462)});
 // 10: the bar's board
 at(10,()=>{x.fillStyle='#020308';x.fillRect(0,0,S,S);font(40,mono,'bold');x.fillStyle='#57c7ff';x.textAlign='left';[['ICE WATER','2'],['VODKA / TONIC','6'],['PERMAFROST','8'],['BLUE SIGNAL','8'],['COLD BEER','4'],['ESPRESSO','3']].forEach(([a,b],i)=>{x.fillText(a,30,110+i*62);x.fillText(b,440,110+i*62)});x.fillStyle='#fff';x.fillText('BAR −2',30,44);x.fillRect(30,70,452,4);x.textAlign='center';
  x.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<S;i+=4)x.fillRect(0,i,S,2)});
 // 11: plates and stickers: voltage, ear protection, no entry on wheels
 at(11,()=>{x.fillStyle='#16171a';x.fillRect(0,0,S,S);x.fillStyle='#e0b010';x.fillRect(16,16,224,224);x.fillStyle='#111';x.beginPath();x.moveTo(128,40);x.lineTo(222,214);x.lineTo(34,214);x.fill();x.fillStyle='#e0b010';x.beginPath();x.moveTo(138,90);x.lineTo(104,150);x.lineTo(128,150);x.lineTo(112,196);x.lineTo(156,132);x.lineTo(132,132);x.fill();
  x.fillStyle='#0b2bd8';x.fillRect(272,16,224,224);x.strokeStyle='#fff';x.lineWidth=14;x.beginPath();x.arc(384,138,62,PI,0);x.stroke();x.fillStyle='#fff';x.fillRect(308,128,34,70);x.fillRect(426,128,34,70);
  x.fillStyle='#d9dde2';x.fillRect(16,272,480,224);font(52);x.fillStyle='#111';x.fillText('ENGINES OFF',256,330);font(34);x.fillText('PAST THIS LINE',256,392);font(24,mono,'bold');x.fillText('walk it in  ·  park by the door',256,452)});
 for(let i=0;i<5000;i++){x.fillStyle='rgba(0,0,0,'+rnd()*.12+')';x.fillRect(rnd()*2048,rnd()*1536,2,2)}
 return c}

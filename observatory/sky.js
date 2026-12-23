// ---------- the sky, the land below it, and the pictures in the room ----------
// Four pictures, painted once when the page opens (the terminal's screen is painted again as he types):
//   paintStars()  the whole sky in the stars' own frame (longitude across, from the north pole at the top to the south pole at the bottom). The shader
//                 turns it about the pole (LIGHT.sky), so the stars go by in the slit as the night goes. No moon: it has set. No figures drawn.
//   paintLand()   all round, from the horizon down: dark hills, the city's lights far below to the north-east, the bay, the sea to the west, the
//                 coast road and one gas station's white canopy to the west-south-west (he has set behind it). By two the fog covers all of it (shader).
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
// the land: u = the direction (as the room's angles: from east, counter-clockwise), v = 0 at the horizon to 1 at 36 degrees down
const LANDDOWN=36*D2R;
function paintLand(){const W=4096,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=4401;const r=()=>(s=s*16807%2147483647)/2147483647;
 const U=deg=>((deg%360)+360)%360/360*W,V=el=>-el*D2R/LANDDOWN*H;
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0e16');g.addColorStop(.05,'#05070b');g.addColorStop(1,'#020304');x.fillStyle=g;x.fillRect(0,0,W,H);
 // the sea, west: from about south-west round to north-north-west, dark with a little sky in it near the horizon
 const sea=(a0,a1)=>{for(let k=-1;k<=1;k++){const X0=U(a0)+k*W,X1=U(a1)+k*W;g=x.createLinearGradient(0,0,0,V(-12));g.addColorStop(0,'#0a0e16');g.addColorStop(.25,'#05070c');g.addColorStop(1,'#030407');x.fillStyle=g;x.fillRect(X0,0,X1-X0,V(-12))}};
 sea(150,240);
 // the hills: ridges between here and the city, black against the glow
 for(let k=0;k<3;k++){x.fillStyle=['#06080c','#040609','#030406'][k];x.beginPath();x.moveTo(0,H);for(let i=0;i<=256;i++){const a=i/256*360,h=-(.8+k*1.6)-1.6*Math.abs(Math.sin(a*D2R*(2+k)+k))-1.1*Math.sin(a*D2R*7+k*2)**2;const inSea=a>150&&a<240;x.lineTo(i/256*W,V(inSea?Math.min(h,-11-k*3):h))}x.lineTo(W,H);x.fill()}
 // the city, far below to the north-east: lamps along streets, thick in the middle, thinning up the hills; the bay a dark bite out of it
 const cityA=[8,78],dot=(px,py,rad,col,a)=>{const gg=x.createRadialGradient(px,py,0,px,py,rad);gg.addColorStop(0,`rgba(${col},${a})`);gg.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gg;x.fillRect(px-rad,py-rad,rad*2,rad*2)};
 // a haze of light over it first
 for(let i=0;i<220;i++){const a=mix(cityA[0],cityA[1],r()),el=-3.5-14*r()*r();dot(U(a),V(el),40+60*r(),'255,170,90',.03+.03*r())}
 const warm=['255,196,120','255,170,80','255,214,160','230,235,255','255,150,70'];
 for(let st=0;st<420;st++){const a0=mix(cityA[0],cityA[1],r()),e0=-3.2-15*Math.pow(r(),1.4),dir=r()*PI,len=2+9*r(),n=8+r()*40|0,col=warm[r()*5|0];
  for(let i=0;i<n;i++){const t=i/n,a=a0+Math.cos(dir)*len*t,el=e0+Math.sin(dir)*len*t*.35;if(el>-2.6||a<cityA[0]-4||a>cityA[1]+4)continue;const far=1-(-el-2.6)/16;dot(U(a),V(el),2+2.5*(1-far),col,.5+.5*r())}}
 for(let i=0;i<5200;i++){const a=mix(cityA[0]-6,cityA[1]+6,r()),el=-2.8-17*Math.pow(r(),1.8);const edge=Math.min(a-cityA[0],cityA[1]-a);if(edge<0&&r()<.7)continue;dot(U(a),V(el),1.4+1.8*r(),warm[r()*5|0],.25+.6*r())}
 // the bay, a dark water between the near hills and the city, a few lights on it and their streaks
 x.fillStyle='#03050a';x.beginPath();x.ellipse(U(30),V(-7.5),U(30)-U(14),V(-2.2)-V(0),0,0,7);x.fill();
 for(let i=0;i<40;i++){const a=mix(18,42,r()),el=-6-3*r();x.fillStyle=`rgba(255,190,120,${.15+.3*r()})`;x.fillRect(U(a),V(el),2,8+16*r())}
 // the coast road below to the west: a thin line of lamps; the gas station: a white canopy and its sign, west-south-west
 for(let i=0;i<70;i++){const a=mix(170,252,i/70),el=-9.5-3*Math.sin(i*.31)-i*.04;dot(U(a),V(el),2.2,'255,175,90',.5)}
 const ga=196,ge=-10.8;dot(U(ga),V(ge),26,'200,255,230',.35);x.fillStyle='rgba(235,255,245,.95)';x.fillRect(U(ga)-9,V(ge)-2,18,3);dot(U(ga),V(ge)+2,7,'255,255,240',.9);x.fillStyle='rgba(255,80,60,.9)';x.fillRect(U(ga)+14,V(ge)-8,4,5);
 // the near slope of the summit itself, in the dark under everything
 g=x.createLinearGradient(0,V(-20),0,H);g.addColorStop(0,'rgba(2,3,4,0)');g.addColorStop(1,'rgba(2,3,4,1)');x.fillStyle=g;x.fillRect(0,V(-20),W,H-V(-20));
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

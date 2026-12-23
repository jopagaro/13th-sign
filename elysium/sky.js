// ---------- the stars on the dome ----------
// One picture, painted once: azimuth across (from east, counter-clockwise seen from below, as the room's angles run), elevation down (the top row is
// straight up, the bottom row the cove). Thirteen figures stand in a ring at the height of the band over the chairs, each over the chair of the person
// whose figure it is, when the projection has turned to where it will be at the cake: the scales, the scorpion, the man with the snake, the archer and the
// rest. By twelve of them a small silver mark, as on the twelve key tags; by the man with the snake none. Nobody names any of it.
const SKY_BAND=47;
// x along the ring (degrees, + is further round), y up, magnitude (smaller is brighter); lines join stars by index
const FIGS=[
 {s:[[-6,-1,2.2],[-1,1.5,1.4],[3,2.5,1.9],[6,1,2.8]],l:[[0,1],[1,2],[2,3]]},
 {s:[[0,-3,2.6],[-3,0,.9,1],[-5,1.5,2.6],[3,-.5,2.6],[5,1,2.6],[-8,6,1.8],[7,6,2.1],[9,-5,2.9],[10,-6,3.2]],l:[[0,1],[1,2],[2,5],[0,3],[3,4],[4,6]]},
 {s:[[-2,7,1.4],[2,6.5,1.1],[-3,3,3],[-4,-1,2.8],[-5,-6,2.4],[1.5,2.5,3],[2.5,-2,2.6],[3,-7,2.2]],l:[[0,2],[2,3],[3,4],[1,5],[5,6],[6,7],[2,5]]},
 {s:[[0,0,3.4],[0,4.5,3.5],[-3,-4,3.2],[3.5,-5,3.1]],l:[[0,1],[0,2],[0,3]]},
 {s:[[-6,5,2.5],[-5,8,2.6],[-2,9,2.6],[0,7,2.0],[-1,4,2.3],[-2,1,1.3],[5,-1,3],[8,0,2.0],[6,3,2.2]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,4]]},
 {s:[[2,-6,1.0],[0,-1,2.9],[-4,1,2.8],[-8,3,3.4],[3,3,2.8],[4,7,3.1],[-2,6,3.3]],l:[[0,1],[1,2],[2,3],[1,4],[4,5],[4,6]]},
 {s:[[0,6,2.6],[-5,1,2.7],[5,1.5,2.6],[-5,-5,3.5],[5,-4,3.3]],l:[[0,1],[0,2],[1,2],[1,3],[2,4]]},
 {s:[[-8,6,2.5],[-9,3,2.3],[-8,0,2.8],[-4,1,1.0,1],[-1,-1,2.8],[1,-4,2.4],[2,-7,2.5],[5,-9,2.4],[8,-8,2.0],[9,-5,1.6],[8,-3,2.7]],l:[[0,3],[1,3],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]]},
 // the man with the snake: a big figure, his head up near the top, one foot down on the scorpion's side; the snake through his hands, its head up on the archer's side
 {s:[[0,9,2.1],[-4,5,2.6],[4,5.5,2.4],[-5,-3,2.6],[5,-2.5,2.4],[-6,-10,2.7],[2,-11,3.0],[-15,-1,3.0],[-11,3,2.7],[-8,1,3.2],[-5.5,2.5,3.3],[5.5,3.5,3.0],[8,6,2.7],[11,8.5,2.6],[12.5,12,2.9],[11.5,14,3.1],[13.8,14,3.2]],
  l:[[0,1],[0,2],[1,3],[2,4],[3,4],[3,5],[4,6],[7,8],[8,9],[9,10],[10,1],[2,11],[11,12],[12,13],[13,14],[14,15],[14,16],[15,16]],big:1},
 {s:[[-3,-2,2.0],[-3,2,2.8],[0,3,2.7],[3,2,2.6],[3,-2,1.9],[0,-3,2.3],[-6,0,2.0],[6,1,2.9],[5,-3,2.8],[-9,1,3.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[1,6],[3,7],[7,8],[8,4],[6,9]]},
 {s:[[-6,4,3],[-5,1,3.1],[0,-4,3.0],[5,-2,2.9],[6,2,2.8],[0,1,3.6]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},
 {s:[[-7,5,3.0],[-4,3,2.9],[-1,4,3.0],[1,1,3.0],[3,-2,3.2],[6,-4,3.3],[2,-6,3.4],[8,-1,3.5]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[5,7]]},
 {s:[[0,-6,3.6],[-3,-3,3.9],[-6,1,3.9],[-8,4,3.8],[-10,5,4.0],[-9,7,4.0],[-7,6,4.0],[3,-5,3.9],[6,-3,4.0],[8,-2,3.9],[10,-1,4.0],[11,1,4.0],[9,1,4.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3],[0,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,9]]}];
// the silver marks: little drawings of the twelve's tags (a ram's horns, a bull, twins, a crab's two curls, a lion's tail, an M with a loop, scales, an M with a sting,
// an arrow, a goat's tail, two waves, two fish); none for the man with the snake
function mark(x,i,s){x.beginPath();const L=(a,b,c,d)=>{x.moveTo(a*s,b*s);x.lineTo(c*s,d*s)},A=(cx,cy,r,a0,a1,ccw)=>{x.moveTo(cx*s+r*s*cos(a0),cy*s+r*s*sin(a0));x.arc(cx*s,cy*s,r*s,a0,a1,ccw)};
 switch(i){case 0:A(-.45,-.35,.4,PI,0);A(.45,-.35,.4,PI,0);L(-.05,-.35,0,.8);L(.05,-.35,0,.8);break;
  case 1:A(0,.25,.45,0,2*PI);A(0,-.75,.6,.2,PI-.2);break;
  case 2:L(-.6,-.7,.6,-.7);L(-.6,.7,.6,.7);L(-.3,-.7,-.3,.7);L(.3,-.7,.3,.7);break;
  case 3:A(-.35,-.3,.25,0,2*PI);A(.35,.3,.25,0,2*PI);A(0,-.3,.6,PI,1.9*PI);A(0,.3,.6,0,.9*PI);break;
  case 4:A(-.3,.0,.3,0,2*PI);A(.1,-.3,.45,PI*.9,PI*1.95);x.moveTo(.55*s,-.3*s);x.bezierCurveTo(.6*s,.3*s,.2*s,.6*s,.6*s,.8*s);break;
  case 5:L(-.7,-.6,-.7,.6);A(-.45,-.35,.25,PI,0);L(-.2,-.35,-.2,.6);A(.05,-.35,.25,PI,0);L(.3,-.35,.3,.6);x.moveTo(.3*s,.3*s);x.bezierCurveTo(.9*s,-.1*s,.9*s,.7*s,.3*s,.7*s);break;
  case 6:L(-.7,.6,.7,.6);L(-.7,.25,-.3,.25);L(.3,.25,.7,.25);A(0,.25,.32,PI,0);break;
  case 7:L(-.7,-.6,-.7,.6);A(-.45,-.35,.25,PI,0);L(-.2,-.35,-.2,.6);A(.05,-.35,.25,PI,0);L(.3,-.35,.3,.5);x.moveTo(.3*s,.5*s);x.lineTo(.6*s,.75*s);L(.6,.75,.45,.75);L(.6,.75,.6,.6);break;
  case 9:L(-.6,.6,.6,-.6);L(.6,-.6,.1,-.6);L(.6,-.6,.6,-.1);L(-.35,-.05,.05,.35);break;
  case 10:L(-.7,-.5,-.35,.4);L(-.35,.4,0,-.5);x.moveTo(0,-.5*s);x.bezierCurveTo(.1*s,.6*s,.8*s,.5*s,.5*s,.1*s);A(.35,.35,.2,0,2*PI);break;
  case 11:for(const y of [-.25,.25]){x.moveTo(-.7*s,y*s);for(let k=1;k<=4;k++)x.lineTo((-.7+k*.35)*s,(y+(k%2?-.2:0))*s)}break;
  case 12:A(-.9,0,.6,-.9,.9);A(.9,0,.6,PI-.9,PI+.9);L(-.45,0,.45,0);break}
 x.stroke()}
function paintSky(){const W=8192,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),PX=W/360,PY=H/90,Y=el=>(90-el)*PY;
 let s=1306;const r=()=>(s=s*16807%2147483647)/2147483647;
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#03040c');g.addColorStop(.6,'#050818');g.addColorStop(.9,'#0a0f26');g.addColorStop(1,'#0c1230');x.fillStyle=g;x.fillRect(0,0,W,H);
 // a faint river of light across it
 for(let i=0;i<1400;i++){const u=r(),el=22+30*Math.sin(u*2*PI+1.1)+(r()-.5)*14;x.fillStyle=`rgba(150,165,220,${.012+.02*r()})`;const rx=PX*(2+5*r()),ry=PY*(1+3*r());x.beginPath();x.ellipse(u*W,Y(el),rx,ry,0,0,7);x.fill()}
 const star=(px,py,mag,red)=>{const rad=max(.8,(5.2-mag)*1.9),a=min(1,.25+(5-mag)*.22);const gr=x.createRadialGradient(px,py,0,px,py,rad*3.2);const col=red?'255,190,150':mag<2?'235,240,255':'210,220,255';
  gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(.25,`rgba(${col},${a*.55})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.fillRect(px-rad*3.2,py-rad*3.2,rad*6.4,rad*6.4)};
 for(let i=0;i<9000;i++){const el=Math.asin(r())*180/PI,mag=4.2+1.6*r()-(r()<.04?2:0);star(r()*W,Y(el),mag,r()<.08)}
 // the thirteen, round the band: figure i over the chair at the room's angle ringA(i)
 for(let i=0;i<13;i++){const F=FIGS[i],az=((ringA(i)/D2R)%360+360)%360,el0=SKY_BAND+(F.big?3:0),at=(dx,dy)=>{const el=el0+dy;return [((az+dx/Math.cos(el*D2R))/360%1+1)%1*W,Y(el)]};
  const P=F.s.map(q=>at(q[0],q[1]));
  for(const w of [0,W])for(const [a,b] of F.l){x.strokeStyle=F.big?'rgba(190,205,255,.34)':'rgba(180,195,250,.26)';x.lineWidth=F.big?3.2:2.6;x.beginPath();x.moveTo(P[a][0]-w,P[a][1]);x.lineTo(P[b][0]-w,P[b][1]);x.stroke()}
  for(const w of [0,W])F.s.forEach((q,j)=>star(P[j][0]-w,P[j][1],q[2],q[3]));
  if(i!==8){const [mx,my]=at(0,-14);for(const w of [0,W]){x.save();x.translate(mx-w,my);x.scale(1/Math.cos((el0-14)*D2R),1);x.strokeStyle='rgba(225,232,242,.95)';x.lineWidth=5;x.lineCap='round';x.shadowColor='rgba(200,215,255,.9)';x.shadowBlur=14;mark(x,i,34);x.restore()}}}
 // the bottom of the picture, where the dome meets the light of the cove, goes pale
 g=x.createLinearGradient(0,Y(16),0,H);g.addColorStop(0,'rgba(60,80,120,0)');g.addColorStop(1,'rgba(90,110,150,.35)');x.fillStyle=g;x.fillRect(0,Y(16),W,H-Y(16));
 return c}
// (polish 23 Dec) the decor sheet: the club's name for the canopy's lit fascia. Rows (v): 0-.25 the front (ELYSIUM, spaced wide, warm white, a fine gold rule
// over and under it), .25-.5 the sides (the name small with the house's star). Black where nothing is lit
function paintDecor(){const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);
 const name=(y0,h,txt,size,sp)=>{x.save();x.textAlign='center';x.textBaseline='middle';x.font=`${size}px Didot, 'Bodoni 72', 'Playfair Display', Georgia, serif`;
  const L=[...txt],wd=L.map(ch=>x.measureText(ch).width),tot=wd.reduce((a,b)=>a+b,0)+sp*(L.length-1);let px=(W-tot)/2;
  for(const pass of [0,1]){x.shadowColor=pass?'rgba(255,200,120,.9)':'rgba(255,150,60,.8)';x.shadowBlur=pass?6:26;x.fillStyle=pass?'#fff6e2':'#ffcf8a';px=(W-tot)/2;L.forEach((ch,i)=>{x.fillText(ch,px+wd[i]/2,y0+h/2+2);px+=wd[i]+sp})}
  x.shadowBlur=8;x.shadowColor='rgba(255,170,80,.8)';x.fillStyle='#d9a456';x.fillRect(W*.1,y0+h*.1,W*.8,3);x.fillRect(W*.1,y0+h*.9-3,W*.8,3);x.restore()};
 name(0,128,'ELYSIUM',92,34);
 name(128,128,'\u2726  ELYSIUM  \u2726',60,12);
 return c}

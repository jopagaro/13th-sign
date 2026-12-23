// Pembroke's office: its pictures, painted into the room's sheet (sunday/patch.py puts this before art(); only the office calls it)
function officeArt(x,on,fill){let sd=17;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const disc=(col,a,b,r,ry,rot=0)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,ry||r,rot,0,7);x.fill()},
  poly=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
 // fix-school-2: the museum pictures (../../art, CC0), cut at build time (patch.py office_pics), each under a little old varnish; the brass plates under the two big ones
 const OP=window.OPICS_IM;if(OP){let sx=0;for(const [k,w,h,v] of [['o_bier',512,367,.3],['o_oil',256,316,.38],['o_pr1',206,155,.12],['o_pr2',206,150,.12],['o_pr3',206,147,.12],['o_globe',206,172,.2],['o_kashan',206,293,.05]]){on(k,(W,H)=>{x.drawImage(OP,sx,0,w,h,0,0,W,H);
   const g=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(255,214,140,.05)');g.addColorStop(1,'rgba(36,18,2,'+v+')');x.fillStyle=g;x.fillRect(0,0,W,H)});sx+=w}
  const plq=(k,a,b)=>on(k,(W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#e6c87e');g.addColorStop(.5,'#b38c3c');g.addColorStop(1,'#7a5a1e');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.strokeStyle='#5a3e12';x.lineWidth=3;x.strokeRect(5,5,W-10,H-10);for(const [cx,cy] of [[12,H/2],[W-12,H/2]]){disc('#6a4c18',cx,cy,4)}x.fillStyle='#2a1a06';x.textAlign='center';x.textBaseline='middle';
   x.font='bold 20px Georgia,serif';x.fillText(a,W/2,H*.36);x.font='italic 16px Georgia,serif';x.fillText(b,W/2,H*.7)});
  plq('o_plq1','ALBERT BIERSTADT','The Merced River, Yosemite');plq('o_plq2','DR. E. G. VANE','Headmaster 1958 \u2013 1979')}
 // the carpet: a worn Turkey carpet, red field, navy and gold borders, a row of medallions down it (it is laid lengthways across the room)
 on('o_rug',(w,h)=>{fill('#5a1712',0,0,w,h);
  const band=(m,col)=>{x.strokeStyle=col;x.lineWidth=m[1];x.strokeRect(m[0],m[0],w-2*m[0],h-2*m[0])};
  fill('#16213e',0,0,w,34);fill('#16213e',0,h-34,w,34);fill('#16213e',0,0,34,h);fill('#16213e',w-34,0,34,h);
  for(let i=0;i<w;i+=22){disc('#b08a3e',i+11,17,6,8);disc('#b08a3e',i+11,h-17,6,8)}for(let j=0;j<h;j+=22){disc('#b08a3e',17,j+11,8,6);disc('#b08a3e',w-17,j+11,8,6)}
  band([38,4],'#c9a24a');band([46,3],'#2a0c08');
  // the field: three stepped medallions and the small guls round them
  for(let k=0;k<3;k++){const cx=w*(k+.5)/3,cy=h/2;
   poly('#1b2a4a',[[cx,cy-62],[cx+52,cy-30],[cx+52,cy+30],[cx,cy+62],[cx-52,cy+30],[cx-52,cy-30]]);
   poly('#7a2a14',[[cx,cy-44],[cx+36,cy-20],[cx+36,cy+20],[cx,cy+44],[cx-36,cy+20],[cx-36,cy-20]]);
   poly('#c9a24a',[[cx,cy-22],[cx+18,cy],[cx,cy+22],[cx-18,cy]]);disc('#16213e',cx,cy,6)}
  for(let k=0;k<6;k++){const cx=w*(k+.5)/6;for(const cy of [h*.2,h*.8]){poly('#c9a24a',[[cx,cy-11],[cx+11,cy],[cx,cy+11],[cx-11,cy]]);disc('#5a1712',cx,cy,4)}}
  // wear: a path from the door to the desk, and grain
  const g=x.createRadialGradient(w*.55,h*.5,10,w*.55,h*.5,w*.45);g.addColorStop(0,'rgba(210,180,150,.14)');g.addColorStop(1,'rgba(210,180,150,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){x.fillStyle=i%3?'rgba(0,0,0,.10)':'rgba(255,220,180,.06)';x.fillRect(rn()*w,rn()*h,1+rn()*2,1)}});
 // the photograph by the door: 1961, a young man in goggles beside a Jaguar with a number on it. Silver print gone warm
 on('o_photo',(w,h)=>{fill('#e9dfc7',0,0,w,h);fill('#3b342b',16,14,w-32,h-50);
  const sky=x.createLinearGradient(0,14,0,h-36);sky.addColorStop(0,'#cfc4ad');sky.addColorStop(.55,'#9d9480');sky.addColorStop(1,'#4d463b');x.fillStyle=sky;x.fillRect(18,16,w-36,h-54);
  fill('#6d6656',18,h*.6,w-36,h-36-h*.6);for(let i=0;i<5;i++)fill('rgba(30,26,20,.35)',18+i*60,h*.48-i*4,40,h*.12);
  // the car: long bonnet, faired headrest, a white roundel with a number
  const by=h*.69;poly('#2a251e',[[44,by],[60,by-28],[120,by-36],[170,by-34],[196,by-50],[222,by-50],[246,by-34],[276,by-26],[282,by],[44,by]]);
  poly('#4a4337',[[64,by-26],[120,by-33],[168,by-31],[160,by-22],[70,by-16]]);
  disc('#141210',90,by+2,18,18);disc('#141210',240,by+2,18,18);disc('#77705f',90,by+2,8);disc('#77705f',240,by+2,8);
  disc('#e8e0cc',140,by-14,13,11);x.fillStyle='#1d1a15';x.font='bold 15px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('37',140,by-13);
  // the young man beside it, very pleased, goggles up on his helmet
  const mx=w-58;fill('#d9cfb8',mx-12,by-70,24,46);fill('#2b261f',mx-11,by-26,9,30);fill('#2b261f',mx+2,by-26,9,30);disc('#cbbf9f',mx,by-82,11,13);
  fill('#3a342b',mx-12,by-96,24,9);disc('#151310',mx-5,by-92,4);disc('#151310',mx+5,by-92,4);x.strokeStyle='#2a251e';x.lineWidth=2;x.beginPath();x.arc(mx,by-79,5,.2,PI-.2);x.stroke();
  fill('#d9cfb8',mx-20,by-66,8,30);fill('#d9cfb8',mx+12,by-70,8,18);
  x.fillStyle='rgba(90,60,30,.18)';x.fillRect(18,16,w-36,h-54);for(let i=0;i<900;i++){x.fillStyle='rgba(20,15,10,.08)';x.fillRect(rn()*w,rn()*h,1,1)}
  x.fillStyle='#5a5040';x.font='italic 15px Georgia,serif';x.fillText('Goodwood, 1961',w/2,h-18)});
 // the barometer's dial: "Stormy" where the needle is
 on('o_baro',(w,h)=>{const c=w/2;fill('#3a2210',0,0,w,h);disc('#e6dcc2',c,c,w*.46);x.strokeStyle='#1d140c';x.lineWidth=2;x.beginPath();x.arc(c,c,w*.4,0,7);x.stroke();
  x.fillStyle='#1d140c';x.font='bold 15px Georgia,serif';x.textAlign='center';x.textBaseline='middle';
  [['STORMY',-2.4],['RAIN',-1.9],['CHANGE',-PI/2],['FAIR',-1.24],['VERY DRY',-.74]].forEach(([s,a])=>{x.save();x.translate(c+w*.31*cos(a),c+w*.31*sin(a));x.rotate(a+PI/2);x.fillText(s,0,0);x.restore()});
  for(let i=0;i<=40;i++){const a=-2.7+i*(2.25/40),r0=w*.4,r1=i%5?w*.37:w*.35;x.beginPath();x.moveTo(c+r0*cos(a),c+r0*sin(a));x.lineTo(c+r1*cos(a),c+r1*sin(a));x.stroke()}
  x.lineWidth=4;x.strokeStyle='#111';const a=-2.45;x.beginPath();x.moveTo(c-12*cos(a),c-12*sin(a));x.lineTo(c+w*.36*cos(a),c+w*.36*sin(a));x.stroke();disc('#b08a3e',c,c,7)});
 // the founder in oils over the fire: dark ground, a black coat, a white collar, the face lit from the left
 if(!OP)on('o_oil',(w,h)=>{const g=x.createRadialGradient(w*.45,h*.35,10,w*.5,h*.5,w*.8);g.addColorStop(0,'#4a3a22');g.addColorStop(1,'#140e08');x.fillStyle=g;x.fillRect(0,0,w,h);
  poly('#0d0b0a',[[w*.12,h],[w*.2,h*.62],[w*.36,h*.52],[w*.64,h*.52],[w*.8,h*.62],[w*.88,h]]);poly('#e5dccb',[[w*.42,h*.52],[w*.58,h*.52],[w*.54,h*.62],[w*.46,h*.62]]);
  disc('#b98a62',w*.5,h*.38,w*.14,h*.15);disc('rgba(40,25,15,.55)',w*.56,h*.39,w*.08,h*.13);disc('#d8d2c6',w*.5,h*.25,w*.15,h*.06);
  disc('#3a2414',w*.45,h*.37,5,3);disc('#3a2414',w*.55,h*.37,5,3);fill('#6a3a28',w*.46,h*.46,w*.08,3);
  for(let i=0;i<2200;i++){x.fillStyle=i%2?'rgba(0,0,0,.12)':'rgba(255,230,180,.04)';x.fillRect(rn()*w,rn()*h,1,1)}})}

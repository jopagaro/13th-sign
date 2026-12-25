// ---------- Whitcombe House: North Hall's rooms as the girls' house (visual-places, 24 Dec 2026; docs/design/WEEKEND-PLAY.md 6.4) ----------
// patch.py puts this into the hall's own scene after Carrow's (../carrow/house.js), before the hall's buffers are made. ENV.house('Whitcombe House') turns it on, the same
// way ENV.house('Carrow House') turns Carrow on, and ENV.house('North Hall') turns both off. One number tells the shaders which house it is: the uniform carrow is 1 in
// Carrow, -1 in Whitcombe, 0 in North Hall (patch.py). What changes:
//  - colour (WHIT_GLSL): cream and rose-sprig paper over white-painted panelling, white woodwork, duck-egg doors, chintz curtains and window seats, a sage runner;
//    the far window is the fire-escape window, its iron landing and rail outside it, the lower sash up a hand's width (Miss Rook's cigarettes);
//  - North Hall's boys' clutter (everything made in nh(), marked +100) is gone, as it is in Carrow;
//  - pieces made here, marked +200 so the hall's vertex shaders draw them only in Whitcombe. Ground floor (the hall): Sloane's desk with the house phone, the sign-out
//    book and a banker's lamp, the pinboard with the phone rota, the pigeonholes, the hall table (hair straighteners, a pink flip phone, flowers, the post), the coat
//    stand of waxed jackets, hockey sticks and riding boots, Miss Rook's plate on the study door. First floor: name cards on the doors (V. MORETTI on 12, beside
//    the fire-escape window), the linen cupboard, the ironing alcove, house photographs, flowers; in the common room the television on with the film, the piano
//    under its dust sheet. At the foot of the back stair, across it, Bursar, Miss Rook's dachshund, on his tartan bed.
// Nothing here is anybody's bedroom: the doors stay shut. Where things are, for mischief (stealth/girlshouse.js): ENV.whitSpots.
let WHIT=0,WHFIRE=0;const WH_BOX=[],WH_LAMP=[],WH_ART={pin:[1028,1028,1532,1360],ph1:[1548,1028,1796,1194],ph2:[1804,1028,2044,1194],ph3:[1548,1202,1796,1360],rota:[1804,1202,2044,1360],
 book:[1028,1376,1532,1528],rook:[1548,1376,1796,1452],linen:[1548,1460,1796,1528],sign:[1804,1376,2044,1528],tv:[1028,1540,1532,1780]};
const WHP=n=>WH_ART[n].map(v=>v/2048),WHS={pink:27,rose:28,olive:29,sage:30,lilac:31},WHW=n=>{const i=WHS[n];if(i===undefined)return NHW(n);const u=(512+64*(i%8)+32)/2048,v=(512+64*floor(i/8)+32)/2048;return [u,v,u,v]},
 wbx=(x0,y0,z0,x1,y1,z1,n)=>box(x0,y0,z0,x1,y1,z1,8,WHW(n)),wlt=(prof,T,n,seg=12)=>{const w=WHW(n);lathe(prof,T,8,seg,()=>[w[0],w[1]])},wtb=(path,r,n,seg=6)=>{const w=WHW(n);tube(path,r,8,seg,()=>[w[0],w[1]])},
 wpuff=(T,a,b,h,tx,k=.65,c=.28)=>sheet(24,10,(u,v)=>{const q=u*2*PI,p=(v-.5)*PI,r=se(cos(p),.32);return T(a*r*se(cos(q),c),b*r*se(sin(q),c),h*se(sin(p),k))},8,tx),
 wflat=n=>{const w=WHW(n);return ()=>[w[0],w[1]]},
 whFr=(cx,cy,z0,z1,w0,d0,w1,d1,m,uv)=>{const r=(w,d,z)=>[[cx-w/2,cy-d/2,z],[cx+w/2,cy-d/2,z],[cx+w/2,cy+d/2,z],[cx-w/2,cy+d/2,z]],a=r(w0,d0,z0),b=r(w1,d1,z1);for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],m,uv)}quad(b[0],b[1],b[2],b[3],m,uv)};
// the room numbers and name cards (doors in North Hall's order, 201..210): 12, V. MORETTI, is the last on the right, by the fire-escape window
const WH_DOOR=[[1,'S. ASHCOMBE','HOUSE PREFECT'],[3,'A. WHITLOCK'],[4,'H. BARRINGTON'],[2,'P. KENDRICK'],[5,'C. HALE'],[6,'M. LISLE'],[9,'E. STRAND'],[8,'L. DUVAL'],[12,'V. MORETTI'],[11,'J. AINSLIE']];
// ---------- the pieces, into the hall's buffers, marked +200 ----------
function whG(f){const L=[G,GN].map(a=>[a,a.length]);f();for(const [a,n] of L)for(let i=n+8;i<a.length;i+=9)a[i]+=200}
const whLamp=(p,i,c,low)=>{if(lamps.length>=NL){console.warn('whitcombe: no lamp left for',p);return}lamp(p,0,c);const l=lamps[lamps.length-1];if(low)l.low=1;else l.up=1;WH_LAMP.push([l,i])};
whG(()=>{
 // ===== the ground floor: the hall =====
 lower(()=>{
  // Sloane's desk against the east wall, her chair on its west side facing the stairs' foot: the house phone, the sign-out book open, a banker's lamp, a mug, a bell
  {const x0=CX1-.6,x1=CX1-.03,y0=-7.55,y1=-6.1,z=.76;box(x0,y0,z-.04,x1,y1,z,13);for(const [x,y] of [[x0+.04,y0+.04],[x1-.04,y0+.04],[x0+.04,y1-.04],[x1-.04,y1-.04]])box(x-.02,y-.02,0,x+.02,y+.02,z-.04,13);
   box(x0+.02,y0+.05,z-.17,x0+.04,y1-.05,z-.04,13);box(x0+.01,(y0+y1)/2-.025,z-.11,x0+.02,(y0+y1)/2+.025,z-.09,5);
   // the house phone: a cream 1990s desk phone, its handset in the cradle, the cord curled to the wall
   {const px=x1-.2,py=y1-.25;wbx(px-.1,py-.11,z,px+.1,py+.11,z+.05,'cream');whFr(px,py,z+.05,z+.075,.17,.18,.13,.14,8,WHW('cream'));wbx(px-.06,py-.04,z+.075,px+.06,py+.04,z+.08,'grey');
    wtb([[px-.03,py-.13,z+.1],[px-.03,py-.05,z+.115],[px-.03,py+.05,z+.115],[px-.03,py+.13,z+.1]],.022,'cream',8);wlt([[.0,0],[.035,0],[.04,.03],[.0,.035]],(a,b,h)=>[px-.03+h*.3,py-.13+a,z+.085+b],'cream',10);
    wtb([[px+.1,py,z+.02],[x1+.01,py-.05,z-.05],[x1+.01,py-.1,z-.4],[x1+.01,py-.12,.25]],.004,'cream',4)}
   // the sign-out book, open: two pages ruled and signed
   {const bx=(x0+x1)/2-.02,by=y0+.45;wbx(bx-.17,by-.12,z,bx+.17,by+.12,z+.01,'maroon');pz(z+.0115,bx-.165,by-.115,bx+.165,by+.115,8,WHP('book'));wtb([[bx+.05,by+.15,z+.006],[bx+.16,by+.2,z+.006]],.004,'black',4)}
   // the lamp: a brass stand and a green glass shade, lit
   {const lx=x0+.15,ly=y0+.15;wlt([[.06,0],[.06,.015],[.012,.02],[.012,.33],[.0,.33]],up(lx,ly,z),'gold',12);whFr(lx,ly-.0,z+.3,z+.38,.24,.12,.22,.1,8,WHW('green'));box(lx-.1,ly-.04,z+.298,lx+.1,ly+.04,z+.302,71);
    whLamp([lx,ly,z+.25],.42,[1,.78,.5],1)}
   wlt([[.04,0],[.042,.09],[.044,.095],[.0,.095]],up(x0+.14,y1-.18,z),'white',12);wlt([[.035,0],[.035,.012],[.01,.02],[.012,.045],[.0,.05]],up(x1-.12,y0+.12,z),'gold',10);
   // her chair, and a cardigan over its back
   {const cx=x0-.38,cy=(y0+y1)/2;box(cx-.21,cy-.21,.43,cx+.21,cy+.21,.47,8,WHW('honey'));for(const [a,b] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])wbx(cx+a-.02,cy+b-.02,0,cx+a+.02,cy+b+.02,.43,'honey');
    wbx(cx-.21,cy-.21,.47,cx-.17,cy+.21,.95,'honey');wbx(cx-.22,cy-.2,.6,cx-.16,cy+.2,.92,'navy')}
   WH_BOX.push([x0-.05,y0-.05,x1,y1+.05])}
  // the pinboard over the desk: the phone rota, the lacrosse fixtures, Film Night, Miss Rook's notice about lights out, a lost straightener
  {const x=CX1-.012,y0=-7.15,y1=-6.0,z0=1.18,z1=1.95;box(x-.03,y0-.04,z0-.04,x,y1+.04,z1+.04,8,WHW('honey'));px(x-.031,-1,y0,y1,z0,z1,8,WHP('pin'))}
  // the pigeonholes on the west wall, a letter or two in them, on a low cupboard
  {const x=CX0+.012,y0=-8.95,y1=-7.65,z0=.86,z1=1.62;box(x,y0,0,x+.42,y1,.84,13);box(x,y0-.01,.84,x+.44,y1+.01,.87,13);box(x,y0,z0,x+.3,y1,z0+.02,13);box(x,y0,z1,x+.3,y1,z1+.02,13);
   for(let i=0;i<=5;i++){const y=y0+(y1-y0)*i/5;box(x,y-.008,z0,x+.3,y+.008,z1,13)}for(let j=1;j<3;j++){const z=z0+(z1-z0)*j/3;box(x,y0,z-.008,x+.3,y1,z+.008,13)}
   for(const [i,j,n] of [[0,0,'paper'],[2,0,'card'],[3,1,'paper'],[1,2,'pink'],[4,1,'paper'],[4,2,'cream']]){const y=y0+(y1-y0)*(i+.5)/5,z=z0+(z1-z0)*j/3+.01;wbx(x+.06,y-.08,z,x+.26,y+.08,z+.012,n)}
   WH_BOX.push([CX0,y0-.05,CX0+.5,y1+.05])}
  // the hall table by the front doors: hair straighteners left on it, still plugged in at the wall, a pink flip phone, a bowl of keys, the post, a jug of flowers
  {const x0=CX1-.42,x1=CX1-.02,y0=-10.3,y1=-9.3,z=.8;box(x0,y0,z-.035,x1,y1,z,13);for(const [x,y] of [[x0+.04,y0+.04],[x1-.04,y0+.04],[x0+.04,y1-.04],[x1-.04,y1-.04]])box(x-.018,y-.018,0,x+.018,y+.018,z-.035,13);box(x0+.02,y0+.03,z-.14,x1-.02,y1-.03,z-.12,13);
   // the straighteners: two long arms, ceramic plates, a pink grip, the cable over the edge to the skirting
   {const sx=x0+.2,sy=y0+.28;wbx(sx-.016,sy-.14,z,sx+.016,sy+.14,z+.018,'pink');wbx(sx-.016,sy-.14,z+.02,sx+.016,sy+.14,z+.036,'pink');wbx(sx-.013,sy+.02,z+.018,sx+.013,sy+.15,z+.02,'rubber');wbx(sx-.01,sy-.16,z+.008,sx+.01,sy-.14,z+.026,'black');
    wtb([[sx-.07,sy-.14,z+.01],[sx-.16,sy-.2,z+.005],[x0-.01,sy-.22,z-.02],[x0-.01,sy-.24,.12],[x0+.05,sy-.26,.05],[CX1-.01,sy-.3,.25]],.004,'black',4)}
   // the flip phone, shut, pink, 2006
   {const fx=x0+.22,fy=y0+.62;wbx(fx-.026,fy-.05,z,fx+.026,fy+.05,z+.016,'pink');wbx(fx-.012,fy+.008,z+.0162,fx+.012,fy+.03,z+.0166,'glass');wbx(fx-.016,fy-.04,z+.0162,fx+.016,fy-.032,z+.0166,'chrome')}
   wlt([[.0,0],[.07,0],[.09,.03],[.09,.035],[.0,.02]],up(x0+.2,y1-.18,z),'glazeN',14);for(const [a,b] of [[0,.02],[.03,-.02],[-.03,-.01]])wbx(x0+.2+a-.012,y1-.18+b-.006,z+.025,x0+.2+a+.012,y1-.18+b+.006,z+.03,'alu');
   for(let i=0;i<4;i++)wbx(x1-.22,y0+.15+i*.005,z+i*.004,x1-.05,y0+.38+i*.003,z+i*.004+.003,i%2?'paper':'cream');
   // the flowers: a white jug of garden roses and greenery
   {const fx=x1-.14,fy=y1-.22;wlt([[.0,0],[.055,0],[.065,.08],[.05,.17],[.055,.19],[.0,.19]],up(fx,fy,z),'glaze',14);
    for(let i=0;i<9;i++){const a=i*2.4,r=.04+.06*((i*7)%5)/5,tx=fx+r*cos(a),ty=fy+r*sin(a),tz=z+.33+.08*((i*3)%4)/4;wtb([[fx,fy,z+.16],[tx,ty,tz]],.003,'green',3);
     wlt([[.0,-.02],[.03,-.012],[.032,.012],[.0,.02]],up(tx,ty,tz),i%3?'rose':'cream',8);if(i%2)wlt([[.0,-.01],[.022,0],[.0,.008]],up(tx+.03*cos(a+1),ty+.03*sin(a+1),tz-.06),'green',6)}}
   WH_BOX.push([x0-.05,y0-.05,x1,y1+.05])}
  // the coat stand by the doors, hung with waxed jackets (somebody could stand among them), a school scarf; hockey sticks and riding boots beside it
  {const cx=CX0+.42,cy=-11.25;wlt([[.2,0],[.2,.03],[.03,.05],[.025,1.8],[.04,1.85],[.0,1.88]],up(cx,cy,0),'honey',12);
   for(let i=0;i<4;i++){const a=i*PI/2+.4,hx=cx+.18*cos(a),hy=cy+.18*sin(a);wtb([[cx,cy,1.68],[hx,hy,1.74]],.012,'honey',5);
    whFr(hx+.08*cos(a),hy+.08*sin(a),.78,1.7,.5,.26,.36,.2,8,WHW('olive'));whFr(hx+.08*cos(a),hy+.08*sin(a),1.62,1.76,.36,.2,.18,.1,8,WHW('olive'))}
   whFr(cx+.05,cy-.2,1.05,1.6,.12,.05,.1,.04,8,NHW('navy'));
   for(let i=0;i<3;i++){const x=CX0+.06+i*.06,y=-11.75+i*.04;wtb([[x+.05,y+.25,0],[x,y,1.0]],.014,'honey',5);wtb([[x+.05,y+.25,0],[x+.13,y+.3,.0]],.02,'honey',5)}
   for(const s of [0,1]){const bx=CX0+.75+s*.13,by=-11.72;wlt([[.06,0],[.065,.03],[.055,.4],[.06,.45],[.0,.45]],up(bx,by,0),'black',10);wbx(bx-.04,by-.06,0,bx+.04,by+.08,.06,'black')}
   WH_BOX.push([CX0,-11.8,CX0+.95,-10.8])}
  // Miss Rook's study, off the hall: her name on the door, warm light under it
  {const y=ENG,x=CX1-.012;px(x-.004,-1,y+.56,y+.86,1.42,1.56,8,WHP('rook'));box(x-.05,y-.44,.003,x+.012,y+.44,.008,72)}
  // the house photographs on the hall's walls
  for(const [y,n] of [[-9.0,'ph1'],[-4.2,'ph2']]){const x=CX1-.015;box(x-.03,y-.36,1.38,x,y+.36,1.92,8,WHW('black'));px(x-.031,-1,y-.31,y+.31,1.42,1.88,8,WHP(n))}
 });
 // ===== the first floor =====
 // the linen cupboard, two painted doors in the left wall between the pictures
 {const x=-HW,y0=16.45,y1=17.75;box(x,y0-.08,0,x+.05,y1+.08,2.22,13);box(x,y0,0,x+.07,(y0+y1)/2-.006,2.1,4,[0,0,1,1]);box(x,(y0+y1)/2+.006,0,x+.07,y1,2.1,4,[0,0,1,1]);
  for(const s of [-1,1])box(x+.07,(y0+y1)/2+s*.05-.01,1.0,x+.1,(y0+y1)/2+s*.05+.01,1.12,5);px(x+.072,1,(y0+y1)/2-.18,(y0+y1)/2+.18,1.62,1.74,8,WHP('linen'));WH_BOX.push([x,y0,x+.2,y1])}
 // the ironing alcove: the board, the iron on its heel, a basket of folded things, under the big landscape
 {const x=-HW+.28,y=9.8;box(x-.16,y-.6,.82,x+.16,y+.6,.85,8,WHW('lilac'));whFr(x,y+.66,.82,.85,.32,.12,.04,.04,8,WHW('lilac'));
  for(const s of [-1,1])wtb([[x-.14,y+s*.45,0],[x+.14,y-s*.35,.82]],.012,'alu',5);wtb([[x+.14,y+.45,0],[x-.14,y-.35,.82]],.012,'alu',5);
  whFr(x,y+.35,.851,.931,.12,.22,.08,.12,8,WHW('white'));wbx(x-.015,y+.3,.931,x+.015,y+.4,.98,'sage');
  wtb([[x,y+.4,.92],[x-.25,y+.6,.6],[-HW+.02,y+.7,.3]],.004,'grey',4);
  {const bx=x+.05,by=y-1.05;wbx(bx-.24,by-.17,0,bx+.24,by+.17,.3,'card');for(let i=0;i<4;i++)wbx(bx-.2+i*.005,by-.13,.3+i*.035,bx+.2-i*.01,by+.13,.33+i*.035,['white','pink','sage','cream'][i])}
  WH_BOX.push([-HW,y-1.3,-HW+.55,y+.75])}
 // house photographs between the doors at the far end: the house in 2005, the lacrosse team
 for(const [y,n] of [[33.85,'ph3'],[35.15,'rota']]){if(n==='rota')continue;const x=-HW+.015;box(x,y-.34,1.42,x+.03,y+.34,1.94,8,WHW('black'));px(x+.031,1,y-.29,y+.29,1.46,1.9,8,WHP(n))}
 {const x=-HW+.015,y=35.15;box(x,y-.34,1.42,x+.03,y+.34,1.94,8,WHW('black'));px(x+.031,1,y-.29,y+.29,1.46,1.9,8,WHP('ph1'))}
 // the house notice by the stair head
 {const x=-HW+.015,y=12.68;px(x+.002,1,y-.25,y+.25,1.0,1.32,8,WHP('sign'))}
 // the fire-escape window: the lower sash raised a hand's width, the cold coming in under it
 {const y=LEN-.06;box(-.85,y-.02,.95,.85,y+.03,1.06,29);box(-.85,y-.06,1.06,.85,y,1.12,13);box(-.85,y-.04,1.12,.85,y-.01,1.15,13)}
 // the common room: the television on the chest of drawers with the film on; the piano along the wall under a dust sheet (room to hide behind it)
 {const c=NHC.commode,x=4.36,y=LY1-.33,z=c.hi[2];wbx(x-.27,y-.2,z,x+.27,y+.12,z+.44,'grey');wbx(x-.2,y+.12,z+.04,x+.2,y+.3,z+.38,'grey');wbx(x-.23,y-.205,z+.075,x+.18,y-.2,z+.375,'black');
  py(y-.208,-1,x-.21,x+.16,z+.09,z+.36,71,WHP('tv'));wbx(x+.19,y-.21,z+.1,x+.24,y-.2,z+.35,'black');wbx(x+.205,y-.212,z+.05,x+.219,y-.205,z+.062,'led');
  for(let i=0;i<3;i++)wbx(x-.3+i*.012,y-.15,z+.0,x-.3+i*.012+.011,y-.02,z+.19,['lilac','rose','sage'][i]);
  whLamp([x,y-.6,z+.25],.35,[.55,.65,1],0)}
 {const x0=2.05,x1=3.6,y1=LY1-.02,y0=y1-.6,T=1.32;box(x0+.05,y0+.06,0,x1-.05,y1,T-.05,8,WHW('mud'));
  const S=(u,v)=>{const x=x0+(x1-x0)*u,z=T*v,wave=.025*sin(u*23.)*(1.-v)+.015*sin(u*41.+v*7.);return [x,y0-.02-wave-.05*(1.-v)*(1.-v),z]};
  sheet(16,6,(u,v)=>S(u,v),8,wflat('paper'));sheet(16,3,(u,v)=>[x0+(x1-x0)*u,y0-.02+(y1-y0+.02)*v,T+.01*sin(u*19.+v*5.)],8,wflat('paper'));
  for(const s of [0,1])sheet(6,6,(u,v)=>{const x=s?x1+.03:x0-.03;return [x,y0-.02+(y1-y0+.02)*u,T*v-.02*(1.-v)*sin(u*9.)]},8,wflat('paper'));
  WH_BOX.push([x0-.05,y0-.1,x1+.05,y1])}
 // flowers on the common-room window seat and a throw folded on the sofa arm
 {const fx=6.75,fy=22.45,z=.62;wlt([[.0,0],[.05,0],[.06,.12],[.045,.2],[.0,.2]],up(fx,fy,z),'glazeG',12);for(let i=0;i<7;i++){const a=i*2.6,tx=fx+.05*cos(a),ty=fy+.05*sin(a),tz=z+.33+.05*(i%3);wtb([[fx,fy,z+.18],[tx,ty,tz]],.003,'green',3);wlt([[.0,-.02],[.028,-.01],[.03,.012],[.0,.02]],up(tx,ty,tz),i%2?'lilac':'pink',8)}}
 // ===== the back stair: Bursar, Miss Rook's dachshund, across its foot on his tartan bed, head up, watching the stair =====
 {const x=-7.95,y=38.2,z=FL;wpuff(up(x,y,z+.045),.24,.36,.06,onPic(NHP('tartan')),.5,.4);
  const B=wflat('honey');
  wpuff(up(x,y-.03,z+.13),.085,.25,.075,B,.95,.75);wpuff(up(x,y+.16,z+.14),.092,.1,.085,B,.95,.75);wpuff(up(x,y-.2,z+.12),.09,.09,.07,B,.95,.75);
  // the head raised and turned to the stair, the long snout, the long ears hanging, a black nose and eyes
  wpuff(up(x+.02,y+.25,z+.24),.066,.058,.06,B,.95,.75);wpuff(up(x+.12,y+.25,z+.226),.075,.03,.03,B,.95,.75);wlt([[.0,-.012],[.016,0],[.0,.012]],up(x+.2,y+.25,z+.229),'rubber',6);
  for(const s of [-1,1]){wpuff(up(x+.02,y+.25+s*.064,z+.205),.045,.012,.07,B,.95,.75);wlt([[.0,-.007],[.008,0],[.0,.007]],up(x+.075,y+.25+s*.03,z+.258),'black',5)}
  // the red collar round his neck
  {const P=[];for(let k=0;k<=12;k++){const a=k/12*2*PI,c=cos(a),sn=sin(a);P.push([x+.075*c,y+.205-.05*sn,z+.19+.05*sn])}wtb(P,.011,'red',5);wlt([[.0,-.01],[.012,0],[.0,.01]],up(x+.076,y+.205,z+.175),'gold',6)}
  // short front legs stretched out in front, the hind ones tucked, the tail along the bed
  for(const s of [-1,1]){wtb([[x+s*.05,y+.12,z+.07],[x+s*.055,y+.27,z+.055],[x+s*.055,y+.32,z+.05]],.022,'honey',6);wpuff(up(x+s*.075,y-.19,z+.1),.035,.07,.045,B,.95,.75)}
  wtb([[x,y-.27,z+.13],[x+.03,y-.37,z+.125],[x+.08,y-.43,z+.115]],[.025,.016,.008],'honey',6)}
});
// ---------- the light: Sloane's lamp and the television's glow are Whitcombe's only (whitLight sets their strength for the house) ----------
function whitLight(){for(const [l,i] of WH_LAMP)l.i=WHIT?i:0}whitLight();
// ---------- where things are, for mischief (stealth/girlshouse.js): hall frame, x, y, z (floor), heading (0 faces +y, PI/2 faces +x) ----------
const WH_SPOTS={sloaneChair:[CX1-.98,-6.83,FL,PI/2],deskPhone:[CX1-.23,-6.35,FL+.8],signOut:[CX1-.33,-7.1,FL+.77],hallTable:[CX1-.22,-9.8,FL+.8],coatStand:[CX0+.42,-11.25,FL,0],
 frontDoor:[OUTX,YE+.6,FL,0],rookDoor:[CX1-.3,ENG,FL,PI/2],stairFoot:[-6.35,-3.2,FL,PI],stairHead:[-.6,2.0,0,0],linen:[-HW+.3,17.1,0,-PI/2],ironing:[-HW+.6,9.8,0,-PI/2],
 curtainFar:[.95,39.5,0,PI],curtainNear:[-6.9,4.6,0,PI/2],fireWindow:[0,39.35,0,PI],door12:[HW-.35,36.5,0,PI/2],door11:[-HW+.35,36.5,0,-PI/2],door9:[HW-.35,32.5,0,PI/2],door1:[HW-.35,11,0,PI/2],
 commonRoom:[3.0,25,0,PI/2],piano:[2.8,LY1-.9,0,0],tv:[4.36,LY1-.53,0,0],backFoot:[-8.7,38.2,FL,PI/2],bursar:[-7.95,38.2,FL,0],backHead:[-2.6,38.2,0,-PI/2]};
// ---------- Whitcombe's colours, in the hall's own material code (after Carrow's) ----------
const WHIT_GLSL=`
 if(carrow<-.5){
  // the fire-escape window while it is a doorway (mischief, ../whitcombe/join.js: carrow -2): nothing of the hall's in it, the yard's landing is drawn there
  if(carrow<-1.5&&w_.y>39.85&&abs(w_.x)<.87&&w_.z>.92&&w_.z<2.89)discard;
  // the walls: white-painted panelling to the dado, over it a cream paper with a rose sprig in a half-drop and a faint stripe
  if(k==0||k==24){float z=w.z;if(z<.92){vec2 s=vec2(.62,.66),q=vec2(mod(al+.07,.62),z-.16);base=vec3(.80,.78,.72)*(.94+.08*fbm(vec2(al,z)*3.))*(z>.16?panel(q,s):1.);gloss=.25;sh=30.;}
   else{base=whPaper(vec2(al,z))*(k==24?vec3(1.,.95,.9):vec3(1.));base*=1.-.1*smoothstep(.58,.82,fbm(vec2(al*.7,z*1.1)+3.))*smoothstep(2.3,1.2,z);gloss=.05;}}
  else if(k==1||k==13||k==16){base=vec3(.82,.80,.74)*(.93+.08*fbm(vec2(al*2.,w.z*3.)));gloss=.35;sh=40.;}
  // the doors: duck-egg, panelled, a little scuffed at the foot
  else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);float hz=(1.-uv.y)*2.08;base=vec3(.50,.60,.60)*(.92+.14*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);
   base=mix(base,vec3(.36,.38,.36),smoothstep(.3,.08,hz)*smoothstep(.55,.75,fbm(vec2(uv.x*14.,hz*9.)))*.6);gloss=.4;sh=55.;}
  // the curtains and the window seats: chintz, cabbage roses on cream
  else if(k==28){base=whChintz(vec2(al*1.2,w.z))*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base*=.75+.25*smoothstep(-.3,.3,sin(al*38.));gloss=.06;}
  else if(k==14||k==67){base=whChintz(w.xy*1.6+w.z);gloss=.1;sh=14.;}
  // the runner and the stair carpet: sage, the pattern's light parts to old rose
  else if(k==31||k==39){float l=dot(base,vec3(.3,.59,.11));base=vec3(.55,.74,.55)*l*1.05+vec3(.11,.04,.04)*smoothstep(.28,.5,l);}
  // the television's picture: the film (a summer garden, people at a table), flickering; the green lamp's glass; the light under Miss Rook's door
  else if(k==71&&abs(N.z)<.5){vec4 t=texture(decor,uv);float f=.85+.15*sin(tm*2.3)*sin(tm*.9+1.);base=vec3(0.);emit=t.rgb*f*1.15;gloss=.6;sh=60.;}
  else if(k==71){base=vec3(.02,.06,.03);emit=vec3(.25,.6,.3)*.35;}
  else if(k==72){base=vec3(0.);emit=vec3(1.,.7,.38)*.6;}
  // the fire-escape window: the iron landing and its rail outside, the lawn and the night beyond them
  else if(k==9&&w_.y>39.8){vec3 rd=normalize(w_-eye),ro=w_;vec3 sky=outside(w,rd);float hit=0.;
   if(rd.y>1e-3){const float LZ=.82,RY=41.05;float t=(RY-ro.y)/rd.y;vec3 p=ro+rd*t;
    if(p.z>LZ-.06&&p.z<LZ+1.06&&p.x>-1.5&&p.x<.9){float bar=step(abs(fract(p.x/.12)-.5),.06)*step(p.z,LZ+1.);float rail=max(max(smoothstep(.04,.0,abs(p.z-LZ-1.)),smoothstep(.03,.0,abs(p.z-LZ))),smoothstep(.016,.0,abs(p.z-LZ-.5)));hit=max(bar,rail);}
    if(p.x>=.9&&p.x<1.9){float sz=LZ-(p.x-.9)*.78;if(abs(p.z-sz-1.)<.035||abs(p.z-sz)<.03)hit=1.;if(p.z>sz&&p.z<sz+1.&&abs(fract(p.x/.12)-.5)<.06)hit=1.;}
    if(rd.z<-1e-3){float t2=(LZ-ro.z)/rd.z;vec3 q=ro+rd*t2;if(q.y>40.&&q.y<RY&&q.x>-1.5&&q.x<.9&&t2<t){hit=max(hit,.5+.5*max(step(.6,fract(q.x/.035)),step(.7,fract(q.y/.05))));}}}
   vec3 iron=vec3(.008,.009,.012)+vec3(.04,.05,.08)*(1.-day)*.35+vec3(.16,.155,.14)*day;sky=mix(sky,iron,clamp(hit,0.,1.));emit=sky+vec3(.012,.009,.005);base=vec3(0.);}
 }
`;
// the paper and the chintz, as functions the shader can call (put ahead of outside() by patch.py)
const WHIT_FN=`
vec3 whPaper(vec2 p){float st=smoothstep(.015,.0,abs(fract(p.x/.18)-.5)-.48);vec2 g=vec2(p.x/.18,p.y/.21);g.y+=mod(floor(g.x),2.)*.5;vec2 f=fract(g)-.5;float r=length(f*vec2(1.,.85));
 float a=atan(f.y,f.x),pet=.088+.02*cos(a*5.);float bud=smoothstep(pet,pet-.025,r);float lf=smoothstep(.05,.02,length((f-vec2(.11,-.1))*vec2(1.,1.8)))+smoothstep(.045,.02,length((f-vec2(-.1,-.13))*vec2(1.8,1.)));float stem=smoothstep(.008,.0,abs(f.x+f.y*.35))*step(f.y,-.05)*step(-.24,f.y);
 vec3 c=vec3(.87,.82,.71);c=mix(c,vec3(.83,.78,.67),st*.6);c=mix(c,vec3(.44,.53,.37),clamp(lf+stem,0.,1.)*.8);c=mix(c,mix(vec3(.70,.36,.40),vec3(.87,.62,.60),smoothstep(.0,.08,r)),bud);return c;}
vec3 whChintz(vec2 p){vec2 g=p/.34;g.y+=mod(floor(g.x),2.)*.5;vec2 f=fract(g)-.5;float r=length(f),a=atan(f.y,f.x);float pet=.17+.05*cos(a*5.+r*9.);float rose=smoothstep(pet,pet-.04,r);
 float lv=smoothstep(.09,.04,length(f-vec2(.25,.2)))+smoothstep(.09,.04,length(f-vec2(-.22,.24)))+smoothstep(.07,.03,length(f-vec2(.28,-.22)));vec3 c=vec3(.84,.79,.68);
 c=mix(c,vec3(.30,.42,.27),clamp(lv,0.,1.)*.85);c=mix(c,mix(vec3(.60,.18,.24),vec3(.90,.60,.60),clamp(smoothstep(0.,.17,r)+.25*sin(a*5.+r*30.),0.,1.)),rose);return c;}
`;
// ---------- Whitcombe's pictures and swatches, painted into the decor sheet (art(), when the house is Whitcombe) ----------
function whitArt(x){const F=(px,w='bold',f='Georgia,"Times New Roman",serif')=>{x.font=w+' '+px+'px '+f},R=n=>WH_ART[n],rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(17);
 x.save();x.textAlign='center';x.textBaseline='middle';
 // swatches: pink, rose, olive (waxed cotton), sage, lilac
 for(const [n,c] of [['pink','#d9839f'],['rose','#b44a5c'],['olive','#3f4127'],['sage','#8fa489'],['lilac','#a592c4']]){const i=WHS[n];x.fillStyle=c;x.fillRect(512+64*(i%8),512+64*floor(i/8),64,64)}
 // the door plates: a brass frame round a cream card, the number and the name
 doors.forEach((d,i)=>{const [no,name,sub]=WH_DOOR[i]||[d.n,''];x.save();x.translate(i*128,1792);const gg=x.createLinearGradient(0,0,0,64);gg.addColorStop(0,'#d9b862');gg.addColorStop(1,'#8f6d28');x.fillStyle=gg;x.fillRect(0,0,128,64);
  x.fillStyle='#f1eadb';x.fillRect(6,5,116,54);x.fillStyle='#2a2320';F(24);x.fillText(String(no),64,22);F(sub?11:13,'normal');x.fillText(name,64,sub?42:46);if(sub){F(9,'italic');x.fillText(sub,64,54)}x.restore()});
 // the pinboard: cork, pinned paper
 {const [a,b,c,d]=R('pin'),w=c-a,h=d-b;x.fillStyle='#a77d4f';x.fillRect(a,b,w,h);for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(80,50,25,.25)':'rgba(220,180,130,.2)';x.fillRect(a+rnd()*w,b+rnd()*h,2,2)}
  const note=(nx,ny,nw,nh,bg,rot,lines,pin)=>{x.save();x.translate(a+nx+nw/2,b+ny+nh/2);x.rotate(rot);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(-nw/2+3,-nh/2+4,nw,nh);x.fillStyle=bg;x.fillRect(-nw/2,-nh/2,nw,nh);x.fillStyle='#2b2622';
   lines.forEach(([t,s,wt],k)=>{F(s,wt||'normal');x.fillText(t,0,-nh/2+16+k*(s+6))});x.fillStyle=pin;x.beginPath();x.arc(0,-nh/2+6,5,0,7);x.fill();x.restore()};
  note(14,12,190,168,'#f4f0e4',-.03,[['HOUSE PHONE',17,'bold'],['ROTA · AUTUMN TERM',11],['Mon  Kendrick / Hale',12],['Tue  Lisle / Strand',12],['Wed  Duval / Ainslie',12],['Thu  Moretti / Whitlock',12],['Fri  Barrington / Ashcombe',12],['10 minutes each. No calls',10],['after 9.30.  S.A.',10]],'#c02a2a');
  note(222,14,128,104,'#e9f0f6',.04,[['LACROSSE',15,'bold'],['v. St. Mary\u2019s',12],['Sat 2.30, home',12],['coach 1.15 sharp',11]],'#2a5ac0');
  note(360,10,130,150,'#fbe9a8',-.05,[['FILM NIGHT',15,'bold'],['Friday, common rm',11],['NOTTING HILL',13,'bold'],['bring a cushion',11],['no boys, Paige',11]],'#2a9a4a');
  note(214,132,150,96,'#ffffff',.02,[['LIGHTS OUT 10.00',13,'bold'],['and I do mean ten.',11],['\u2014 E. Rook',11,'italic']],'#c02a2a');
  note(374,172,118,120,'#f6d7df',.06,[['LOST',16,'bold'],['one straightener',11],['(pink). If found',11],['return to No. 9',11],['no questions',11]],'#a02a8a');
  note(30,196,170,120,'#f4f0e4',.03,[['LAUNDRY',15,'bold'],['Tuesdays & Fridays',11],['NAME TAPES IN',12,'bold'],['EVERYTHING',12,'bold']],'#2a5ac0');
  note(214,238,140,82,'#dfeede',-.02,[['Choir moved to',11],['Thurs 5.15',13,'bold'],['chapel, not hall',11]],'#c09a2a')}
 // the sign-out book: two ruled pages, names, where, out, back
 {const [a,b,c,d]=R('book'),w=c-a,h=d-b;x.fillStyle='#efe6cf';x.fillRect(a,b,w,h);x.fillStyle='#b9ab8c';x.fillRect(a+w/2-2,b,4,h);x.strokeStyle='rgba(90,110,160,.55)';x.lineWidth=1;
  for(let i=1;i<9;i++){const y=b+i*h/9;x.beginPath();x.moveTo(a+8,y);x.lineTo(c-8,y);x.stroke()}x.fillStyle='#22305a';x.textAlign='left';
  const rows=[['P. Kendrick','library','7.05','8.40'],['C. Hale','music sch.','7.10','8.30'],['M. Lisle','library','7.40','9.05'],['V. Moretti','',' ','  ']];
  rows.forEach((r,k)=>{F(11,'italic');x.fillText(r[0],a+12,b+(k+1.5)*h/9);x.fillText(r[1],a+120,b+(k+1.5)*h/9);x.fillText(r[2],a+190,b+(k+1.5)*h/9);x.fillText(r[3],a+222,b+(k+1.5)*h/9)});
  F(10,'bold');x.fillText('NAME          WHERE        OUT   BACK',a+12,b+h/18);x.fillText('FRIDAY',a+w/2+14,b+h/18);x.textAlign='center'}
 // Miss Rook's door plate, the linen cupboard's label, the house notice
 {const [a,b,c,d]=R('rook');x.fillStyle='#c9a24e';x.fillRect(a,b,c-a,d-b);x.fillStyle='#2a1a06';F(20);x.fillText('MISS E. ROOK',(a+c)/2,b+24);F(14,'normal');x.fillText('Housemistress',(a+c)/2,b+52)}
 {const [a,b,c,d]=R('linen');x.fillStyle='#f1eadb';x.fillRect(a,b,c-a,d-b);x.strokeStyle='#8f6d28';x.lineWidth=4;x.strokeRect(a+3,b+3,c-a-6,d-b-6);x.fillStyle='#2a2320';F(26);x.fillText('LINEN',(a+c)/2,(b+d)/2+2)}
 {const [a,b,c,d]=R('sign');x.fillStyle='#f4efe2';x.fillRect(a,b,c-a,d-b);x.fillStyle='#5a1a22';x.fillRect(a,b,c-a,26);x.fillStyle='#f1eadb';F(15);x.fillText('WHITCOMBE HOUSE',(a+c)/2,b+14);x.fillStyle='#2a2320';
  F(11,'normal');['Sign out at the desk, always.','Visitors in the hall only.','The house phone is for','house calls. Be brief.','Lights out at ten.'].forEach((t,k)=>x.fillText(t,(a+c)/2,b+44+k*19))}
 // the house photographs: rows of girls in blazers on the front steps, the lacrosse team, a summer picnic; black and white or faded colour, a caption under each
 const photo=(n,title,rows,col,grass)=>{const [a,b,c,d]=R(n),w=c-a,h=d-b;x.fillStyle='#f3efe6';x.fillRect(a,b,w,h);const ia=a+9,ib=b+9,iw=w-18,ih=h-32;x.save();x.beginPath();x.rect(ia,ib,iw,ih);x.clip();
  // the house behind them: brick, white sashes, the porch; or the pitch and the trees
  const sky=x.createLinearGradient(0,ib,0,ib+ih*.5);sky.addColorStop(0,col?'#b9cbd6':'#c4c2bc');sky.addColorStop(1,col?'#dfe3dc':'#d8d6d0');x.fillStyle=sky;x.fillRect(ia,ib,iw,ih);
  if(!grass){x.fillStyle=col?'#8c5a46':'#77736c';x.fillRect(ia,ib+ih*.08,iw,ih*.5);for(let k=0;k<9;k++){x.fillStyle=col?'#efece2':'#d6d3cc';x.fillRect(ia+6+k*iw/9,ib+ih*.13,iw/16,ih*.14);x.fillRect(ia+6+k*iw/9,ib+ih*.36,iw/16,ih*.14)}
   x.fillStyle=col?'#d8d0c0':'#bdb9b2';x.fillRect(ia+iw*.42,ib+ih*.3,iw*.16,ih*.28);x.fillStyle=col?'#a8a294':'#9a978f';for(let k=0;k<3;k++)x.fillRect(ia,ib+ih*(.6+k*.06),iw,ih*.035)}
  else{x.fillStyle=col?'#2f4a2a':'#55534d';for(let k=0;k<14;k++){x.beginPath();x.arc(ia+k*iw/13,ib+ih*.32,iw*.06+(k%3)*3,0,7);x.fill()}x.fillStyle=col?'#5f8040':'#8a8882';x.fillRect(ia,ib+ih*.36,iw,ih)}
  // the girls in rows, the back row standing on the step, the front row sitting; blazers, kilts, hair
  for(let r=0;r<rows;r++){const n2=9+r*2,yy=ib+ih*(.46+r*.16),sc=1+r*.12;for(let k=0;k<n2;k++){const xx=ia+iw*(k+.5)/n2+(r%2?2:-2),hr=3.1*sc,bw=7*sc,bh=ih*.13*sc;
    x.fillStyle=col?(grass?'#f0eee8':'#1d2550'):'#2b2b2e';x.fillRect(xx-bw/2,yy,bw,bh);x.fillStyle=col?(grass?'#7a1d2c':'#5c5e66'):'#5a5a5c';x.fillRect(xx-bw/2+.5,yy+bh*.62,bw-1,bh*.38);
    x.fillStyle=col?'#e2bfa4':'#cfcbc4';x.beginPath();x.arc(xx,yy-hr*.9,hr,0,7);x.fill();x.fillStyle=col?['#4a2e1c','#c9a060','#2a1a10','#8a5a30','#b07840'][(k*3+r)%5]:['#3e3c3a','#8a8782','#2a2928'][(k+r)%3];
    x.beginPath();x.arc(xx,yy-hr*1.15,hr*1.05,Math.PI,0);x.fill();x.fillRect(xx-hr*1.05,yy-hr*1.15,hr*.55,hr*(1.6+((k+r)%3)*.5));x.fillRect(xx+hr*.5,yy-hr*1.15,hr*.55,hr*(1.6+((k*2+r)%3)*.5))}}
  x.restore();x.save();x.globalCompositeOperation='multiply';x.fillStyle=col?'rgba(255,236,205,.55)':'rgba(230,220,200,.5)';x.fillRect(ia,ib,iw,ih);x.restore();
  x.fillStyle='#2a2320';F(11,'italic');x.fillText(title,a+w/2,d-12)};
 photo('ph1','Whitcombe House, Summer 2005',3,1);photo('ph2','Whitcombe, 1998',3,0);photo('ph3','1st XII Lacrosse 2005\u201306',2,1,1);
 // the film on the television: a summer garden, a long table, a couple; soft, overexposed, warm
 {const [a,b,c,d]=R('tv'),w=c-a,h=d-b,g=x.createLinearGradient(0,b,0,d);g.addColorStop(0,'#d8e6f0');g.addColorStop(.45,'#cfe0b8');g.addColorStop(1,'#4f6a32');x.fillStyle=g;x.fillRect(a,b,w,h);
  for(let i=0;i<40;i++){x.fillStyle=`rgba(${60+rnd()*40|0},${90+rnd()*50|0},${40+rnd()*20|0},.6)`;x.beginPath();x.arc(a+rnd()*w,b+h*.35+rnd()*h*.2,10+rnd()*24,0,7);x.fill()}
  x.fillStyle='#f2eee2';x.fillRect(a+w*.2,b+h*.62,w*.6,h*.06);x.fillStyle='#7a5a3c';x.fillRect(a+w*.22,b+h*.68,6,h*.18);x.fillRect(a+w*.78-6,b+h*.68,6,h*.18);
  for(const [px_,c1,c2] of [[.38,'#2a2a40','#e0bfa0'],[.6,'#a03040','#d8b090']]){x.fillStyle=c1;x.fillRect(a+w*px_-12,b+h*.44,24,h*.2);x.fillStyle=c2;x.beginPath();x.arc(a+w*px_,b+h*.4,10,0,7);x.fill()}
  x.fillStyle='rgba(255,245,220,.25)';x.fillRect(a,b,w,h)}
 x.restore()}

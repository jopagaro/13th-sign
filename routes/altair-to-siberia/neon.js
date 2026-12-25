// ---------- siberia-city (23 Dec): the drive's night city, lit like a late-PS2 / early-PS3 street racer ----------
// The user: "cooler to race and look at ... city scape on the piers vibes". Everything here is baked into the drive's own chunks at load: no lamps
// beyond the page's, no beacons for the glow list, nothing per frame but a few uniforms. What it adds:
//  - its own neon sheet (scPaint, 2048 x 2560: vertical blades, neon bands, billboards, rooftop letters, overhead freeway signs), material k 32
//  - strings of bulbs (k 31): the harbour cranes' outlines, the drawbridge, festoons over the quay and along the canal, ships dressed overall
//  - the lamp rows round the water mirrored in it (SC_ROWS, world.js k 12): each lamp a broken streak running toward the eye
//  - a skyline of lit towers behind Keep Up's city; gantry cranes at Container Terminal 5; ships riding at anchor in the bay
//  - SC_GLOSS: how much of the rain's sheen covers the whole road (world.js k 1); the rest of the water lies in dips, gutters and ruts
// None of it stands on the carriageway or the walks' kerb side: signs hang from the house fronts above the awnings, posts stand at the backs of
// the walks, everything else is beyond the houses, on roofs or out on the water. docs/polish/done-siberia-city.md lists it all.
let SC_GLOSS=.2;   // siberia-walkin (23 Dec): was .3; the user asked twice for a less polished road
const SC_ROWS=new Array(8).fill(null),SC_ROWBUF=new Float32Array(8*8);
const SC_CJK='"PingFang SC","Hiragino Sans GB","Heiti SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const SCN={};let SC_LOTS=[];
// the lots of this road's own houses, as block() lays them (landmarks.js): their roofs carry signs and boards
{const b0=block;block=function(e,s0,s1,st,shops,o={}){const F=b0(e,s0,s1,st,shops,o);SC_LOTS.push({e,s0,s1,top:F.top||0,tower:!!o.tower});return F}}
// ---------- the neon sheet ----------
function scPaint(){
 const S=2048,H=2560,c=document.createElement('canvas');c.width=S;c.height=H;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 let px=0,py=0,row=0;const todo=[],sg=(...a)=>todo.push(a);
 const place=([name,w,h,f])=>{if(px+w>S){px=0;py+=row+4;row=0}if(py+h>H)throw Error('neon sheet full at '+name);
  x.save();x.beginPath();x.rect(px,py,w,h);x.clip();x.translate(px,py);f(w,h);x.restore();SCN[name]=[(px+1.5)/S,(py+1.5)/H,(px+w-1.5)/S,(py+h-1.5)/H];px+=w+4;row=max(row,h)};
 const font=(p,f=SANS,w='')=>x.font=w+' '+p+'px '+f,rect=(c_,a,b,w,h)=>{x.fillStyle=c_;x.fillRect(a,b,w,h)},say=(t,a,b,m)=>x.fillText(t,a,b,m);
 // a neon tube: a wide soft halo of its colour, a tighter one, then a near-white core
 const neon=(col,f,hot='#fff')=>{x.shadowColor=col;x.shadowBlur=22;x.fillStyle=x.strokeStyle=col;f(0);x.shadowBlur=8;f(0);x.shadowBlur=0;x.globalAlpha=.85;x.fillStyle=x.strokeStyle=hot;f(1);x.globalAlpha=1};
 const frameTube=(col,w,h,m=7,lw=4)=>neon(col,hot=>{x.lineWidth=hot?1.4:lw;x.beginPath();x.roundRect(m,m,w-2*m,h-2*m,10);x.stroke()});
 const back=(w,h,c0='#07060b',c1='#120d18')=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c0);g.addColorStop(1,c1);x.fillStyle=g;x.fillRect(0,0,w,h)};
 // vertical blades, 120 x 480: letters stacked, a tube round the edge
 const V=[['vbar','BAR','#ff2a3c','#ffd6dc',NARROW],['vliq','LIQUOR','#33ff7a','#e2ffe9',NARROW],['vclub','CLUB 7','#ff3cc8','#ffe0f6',NARROW],['vjazz','JAZZ','#2fa8ff','#e2f3ff',NARROW],
  ['vgrill','GRILL','#ff8a1c','#fff0dc',NARROW],['vhotel','HOTEL','#36e6ff','#e6fdff',NARROW],['vcafe','CAFE','#ffd21c','#fff8da',NARROW],['voyst','OYSTERS','#2affd6','#e0fff8',NARROW],
  ['vpool','POOL','#7cff2a','#f0ffe0',NARROW],['vdance','DANCING','#ff4a8a','#ffe2ee',NARROW],['vmotel','MOTEL','#ff3a22','#ffe4dc',NARROW],['vloan','LOANS','#ffb02a','#fff2d8',NARROW]];
 for(const [n,t,col,hot,f] of V)sg(n,120,480,(w,h)=>{back(w,h);frameTube(col,w,h,7,3);const L=[...t.replace(' ','')],k=min(1,7/L.length),sz=min(92,400/L.length*1.05);
  L.forEach((ch,i)=>neon(col,()=>{font(sz,f);say(ch,w/2,30+(i+.5)*(420/L.length))},hot))});
 // the Chinese quarter's: two or three characters, an English line down the side
 const C=[['vc1','酒家','#ff2a1c','#ffe08a','GOLDEN DRAGON'],['vc2','茶樓','#2aff8a','#eaffd0','JADE TEA HOUSE'],['vc3','麵館','#ffc81c','#fff6d0','NOODLES'],['vc4','飯店','#ff3c9c','#ffe0f0','CANTON GRILL'],
  ['vc5','海鮮','#2adcff','#e0f8ff','SEAFOOD'],['vc6','旅館','#b45aff','#f0e0ff','HOTEL'],['vc7','金龍','#ffb21c','#fff0c8','BBQ']];
 for(const [n,t,col,hot,en] of C)sg(n,128,512,(w,h)=>{back(w,h,'#160604','#200a08');frameTube(col,w,h,6,3);const L=[...t];L.forEach((ch,i)=>neon(col,()=>{font(84,SC_CJK,'bold');say(ch,w/2-10,80+i*(300/L.length+40))},hot));
  x.save();x.translate(w-18,h-120);x.rotate(-PI/2);neon(col,()=>{font(20,SANS,'bold');say(en,0,0,220)},hot);x.restore()});
 // neon bands across a first floor, 512 x 112
 const B=[['ncock','COCKTAILS','#ff3c9e',SCRIPT,'#ffe6f4'],['nbill','BILLIARDS','#3cff8a',NARROW,'#eaffef'],['nlive','LIVE MUSIC','#3cb4ff',NARROW,'#e8f6ff'],['ndiner','ALL NITE DINER','#ff4a3c',NARROW,'#ffe8e2'],
  ['nkara','KARAOKE','#ffd23c',NARROW,'#fff8de'],['nbowl','BOWL','#ff6a1c',SCRIPT,'#fff0e0']];
 for(const [n,t,col,f,hot] of B)sg(n,512,112,(w,h)=>{back(w,h);frameTube(col,w,h,6,3);neon(col,hot_=>{font(f===SCRIPT?70:62,f,'bold');if(f===SCRIPT){x.lineWidth=hot_?1.3:4;x.strokeText(t,w/2,h/2+3,w-40)}else say(t,w/2,h/2+3,w-40)},hot)});
 // billboards, 512 x 256, flood-lit from under the lip
 const flood=(w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(255,240,210,.34)');g.addColorStop(.6,'rgba(255,240,210,.08)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,w,h);rect('#1a1a1c',0,h-10,w,10)};
 sg('bb1',512,256,(w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#6e0d0a');g.addColorStop(1,'#a8180f');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#f6c64a';x.beginPath();x.moveTo(400,40);x.lineTo(430,40);x.lineTo(432,92);x.quadraticCurveTo(452,112,452,150);x.lineTo(452,226);x.lineTo(378,226);x.lineTo(378,150);x.quadraticCurveTo(378,112,398,92);x.fill();rect('#fff2c8',386,140,58,40);
  x.fillStyle='#fff2d0';font(66,SERIF,'bold');x.textAlign='left';say('AURELIA',30,78);font(84,NARROW);say('LAGER',30,156);font(24,SANS,'bold');x.fillStyle='#f6c64a';say('BREWED ON THE BAY SINCE 1911',32,214,330);x.textAlign='center';flood(w,h)});
 sg('bb2',512,256,(w,h)=>{rect('#0a0f2a',0,0,w,h);for(let i=0;i<5;i++){x.strokeStyle=['#ff3c9e','#ffb02e','#2fe0ff','#7cff4a','#ff3c9e'][i];x.lineWidth=10;x.beginPath();x.arc(110,128,30+i*16,-1.1,1.1);x.stroke()}
  x.fillStyle='#ffffff';font(96,NARROW);say('101.3',330,96);font(40,SANS,'bold');x.fillStyle='#2fe0ff';say('KHRB  FM',330,160);font(24,SANS,'bold');x.fillStyle='#ffb02e';say('THE ALL NIGHT HARBOR',330,210);flood(w,h)});
 sg('bb3',512,256,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e3a6e');g.addColorStop(1,'#49a2d8');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#ffffff';x.beginPath();x.moveTo(60,170);x.lineTo(250,120);x.lineTo(270,128);x.lineTo(120,180);x.fill();x.beginPath();x.moveTo(150,150);x.lineTo(200,90);x.lineTo(214,96);x.lineTo(190,146);x.fill();
  font(54,SANS,'bold');x.fillStyle='#ffffff';say('PACIFIC STAR',350,70,300);font(30,SERIF,'italic');x.fillStyle='#ffe08a';say('Tokyo · Honolulu · Sydney',360,126,290);font(26,SANS,'bold');x.fillStyle='#fff';say('NIGHTLY FROM AURELIA',360,196,290);flood(w,h)});
 sg('bb4',512,256,(w,h)=>{rect('#f2c21c',0,0,w,h);rect('#1a1208',0,0,180,h);x.fillStyle='#f2c21c';x.beginPath();x.arc(90,128,58,0,7);x.fill();x.fillStyle='#1a1208';x.beginPath();x.arc(90,128,30,0,7);x.fill();
  x.fillStyle='#1a1208';font(110,NARROW);say('NOVA',345,96);font(44,SANS,'bold');say('400 · NIGHT FILM',345,170,300);font(22,SANS,'bold');say('SEE WHAT THE CITY SEES',345,214,300);flood(w,h)});
 sg('bb5',512,256,(w,h)=>{rect('#101012',0,0,w,h);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ff2a3c');g.addColorStop(1,'#ff8a1c');x.fillStyle=g;x.fillRect(0,170,w,86);
  x.fillStyle='#fff';font(76,NARROW,'italic');say('MERIDIAN',w/2,70);font(40,SANS,'bold');say('MOTOR OIL',w/2,128);font(30,NARROW);x.fillStyle='#101012';say('KEEPS IT COOL AT 9000 RPM',w/2,214,470);flood(w,h)});
 // rooftop letters on a frame, cut out (transparent between), 1024 x 160
 const ROOF=[['rport','PORT AURELIA','#ff2a2a','#ffe0d8',SERIF],['rmar','HOTEL MARINER','#38a8ff','#e4f4ff',SANS],['rcan','SEA LION CANNERY','#ffb21c','#fff2d2',NARROW],['rjade','JADE PALACE','#2aff9a','#e2fff0',SERIF]];
 for(const [n,t,col,hot,f] of ROOF)sg(n,1024,160,(w,h)=>{neon(col,()=>{font(f===NARROW?118:104,f,'bold');say(t,w/2,h/2+6,w-30)},hot)});
 // overhead freeway signs, 480 x 220, reflective white on green, an exit tab or a shield
 const G=[['g1','Bay Crossing','101 NORTH',1],['g2','Downtown','Ramp St · City Hall',0],['g3','Broadway','Old Quarter · Canal St',0],['g4','Port of Aurelia','Docks · Kessler St',2],['g5','Canal District','Drawbridge 1/2 MILE',0]];
 for(const [n,t1,t2,shield] of G)sg(n,480,220,(w,h)=>{x.fillStyle='#0b5e3a';x.beginPath();x.roundRect(0,0,w,h,16);x.fill();x.strokeStyle='#eef6ee';x.lineWidth=6;x.beginPath();x.roundRect(8,8,w-16,h-16,12);x.stroke();
  x.fillStyle='#f6faf4';x.textAlign='left';font(60,SANS,'bold');say(t1,30,78,w-150);font(34,SANS,'bold');say(t2,30,150,w-150);x.textAlign='center';
  if(shield===1){x.fillStyle='#f6faf4';x.beginPath();x.moveTo(372,40);x.lineTo(450,40);x.lineTo(450,110);x.quadraticCurveTo(411,150,372,110);x.closePath();x.fill();x.fillStyle='#0b5e3a';font(40,SANS,'bold');say('101',411,82)}
  else{x.fillStyle='#f6faf4';x.beginPath();x.moveTo(400,96);x.lineTo(448,140);x.lineTo(400,184);x.lineTo(400,158);x.lineTo(352,158);x.lineTo(352,122);x.lineTo(400,122);x.fill()}
  if(shield===2){x.fillStyle='#f2c21c';x.fillRect(330,16,130,40);x.fillStyle='#111';font(28,SANS,'bold');say('EXIT 13',395,37)}});
 todo.sort((a,b)=>b[2]-a[2]).forEach(place);SCN.used=(py+row)/H;return c}
// ---------- the kit ----------
const scH=(a,b)=>hsh_(a*1.37+.11,b*2.71+.3);
// a neon cell on a quad at road metre s, square to the road, from x0 to x1 (x0 < x1), z0 to z1; readable from behind it (toward smaller s)
function scFace(s,x0,x1,z0,z1,cell,c=[1,1,1],back=false){if(!PASS)return;const r_=SCN[cell];if(!r_)return;
 if(!back)q(at(s,x0,z1),at(s,x1,z1),at(s,x1,z0),at(s,x0,z0),c,32,r_);else q(at(s,x1,z1),at(s,x0,z1),at(s,x0,z0),at(s,x1,z0),c,32,r_)}
// a blade hung from a house front: s, side e, how far out, bottom, height, cell. Lit both ways, its colour thrown on the wall and the walk
function scBlade(s,e,z,h,cell,col,o={}){
 const w=o.w??h/4,out=o.out??.25,X=lineX(s,e)-e*out,x0=min(X,X-e*w),x1=max(X,X-e*w);setS(s);
 rbox(s-.05,s+.05,x0-.05,x1+.05,z-.05,z+h+.05,[.03,.025,.035]);
 for(const y of [z+.3,z+h-.3])lpost(at(s,X,y),at(s,lineX(s,e)+e*.1,y),.03,BLACKIRON,4);
 scFace(s-.07,x0,x1,z,z+h,cell,o.c||[1,1,1]);scFace(s+.07,x0,x1,z,z+h,cell,o.c||[1,1,1],true);
 if(o.lit!==0)light(at(s,(x0+x1)/2,z+h*.4),col,1.4,{i:o.i??1.6,reach:o.reach??7,noGlow:1})}
// a string of bulbs from A to B: two crossed strips so it reads from any side; n bulbs; colour c
function scBulbs(A,B,n,c,w=.28){if(!PASS)return;const d=sub(B,A),L=hypot(...d);if(L<.01)return;const t=mul(d,1/L),u=unit(cross(t,abs(t[2])>.9?[1,0,0]:[0,0,1])),v=unit(cross(t,u));
 const r_=w/2/(L/n);for(const m of [u,v]){const o=mul(m,w/2);q(add(A,o),add(B,o),sub(B,o),sub(A,o),c,31,[0,-r_,n,r_])}}
// a sagging string between two points
function scFestoon(A,B,sag,n,c,seg=6,w=.2){let p=A;for(let k=1;k<=seg;k++){const t=k/seg,P=add(lerp(A,B,t),[0,0,-sag*4*t*(1-t)]);scBulbs(p,P,max(1,round(n/seg)),c,w);p=P}}
// one row of lamps mirrored in the water (world.js k 12): first lamp A (world), step d, n lamps, hue (0 sodium, 1 white, 2 red, 3 cyan, 4 magenta), strength, width
function scRow(i,A,d,n,hue,str,wid){if(PASS!==1)return;SC_ROWS[i]=1;SC_ROWBUF.set([A[0],A[1],A[2],n,d[0],d[1],hue+min(.99,str/4),wid],i*8)}
// world-axis box, lit by the baked light (for things off the road: ships, towers, cranes)
function scBox(p,ax,w,d,h,c,k=0,uv){const [x,y,z]=p,ux=[cos(ax),sin(ax),0],uy=[-sin(ax),cos(ax),0],P=(i,j,l)=>[x+ux[0]*i*w/2+uy[0]*j*d/2,y+ux[1]*i*w/2+uy[1]*j*d/2,z+l*h];
 if(!PASS)return;const f=(A,B,C,D,uv_)=>ql(A,B,C,D,c,k,uv_||uv||[0,0,1,1]);
 f(P(-1,-1,1),P(1,-1,1),P(1,-1,0),P(-1,-1,0),uv&&[0,0,uv[0],uv[1]]);f(P(1,1,1),P(-1,1,1),P(-1,1,0),P(1,1,0),uv&&[0,0,uv[0],uv[1]]);
 f(P(-1,1,1),P(-1,-1,1),P(-1,-1,0),P(-1,1,0),uv&&[0,0,uv[2],uv[1]]);f(P(1,-1,1),P(1,1,1),P(1,1,0),P(1,-1,0),uv&&[0,0,uv[2],uv[1]]);f(P(-1,-1,1),P(-1,1,1),P(1,1,1),P(1,-1,1),[0,0,1,1])}
// a far chunk for things seen over a long stretch of road
function scFar(a,b,s){setS(clamp(s??(a+b)/2,roadStart,roadEnd-1));cur=FAR(max(roadStart,a),min(roadEnd,b))}
// ---------- the water: the sea wall's lamps, the quay's festoons, ships riding at anchor ----------
const SC_SEA=-4.12;
function scHarbour(){
 // the promenade along Keep Up's sea wall (y 4868), east of the shed's quay: tall twin lamps every 16 m, seen across the lots from the shore road
 // and mirrored in the water from the quay. Clear of the quay (x -56..-24) and of the bars on piles (NSD), which stand north of the wall.
 const Y=4869.2;scFar(-9,800,300);
 for(let x=-14,i=0;x<556;x+=16,i++){const p=[x,Y,0];post(p,[x,Y,6.6],.09,[.12,.12,.13],5);post([x-.7,Y,6.5],[x+.7,Y,6.5],.04,[.12,.12,.13],4);for(const dx of [-.7,.7])glowX([x+dx,Y,6.3],.32,[1.9,1.25,.6])}
 scRow(0,[-14.7,Y,6.3],[16,0],36,0,2.2,.9);scRow(1,[-13.3,Y,6.3],[16,0],36,0,2.2,.9);
 // the quay's festoons: warm bulbs on slim poles each side, from the shed's mouth to the shore
 // (continuity-joins, 23 Dec, night: there is no quay any more, the road leaves along the pier's causeway, whose bulb strings are the Long Pier's own)
 if(false)for(const e of [-1,1])for(let s=-6;s<52;s+=10){setS(s);const A=at(s,e*13.2,6.6),B=at(s+10,e*13.2,6.6);lpost(at(s,e*13.2,.1),A,.05,BLACKIRON,4);scFestoon(A,B,.9,22,[1.7,1.2,.6])}   // along the quay edges only: nothing over the road at the start (the open LONG PIER gateway, continuity-joins)
 // ships at anchor in the bay: hull, house, deck lights strung bow to masthead to stern, lit portholes; each one's deck string mirrored in the water
 scFar(-330,800,100);
 const ship=(i,x,y,ax,L,Bm,hc,deck)=>{const P=(a,b,z)=>[x+cos(ax)*a-sin(ax)*b,y+sin(ax)*a+cos(ax)*b,SC_SEA+z];
  scBox(P(0,0,-1),ax,L,Bm,5.2,hc,25,[L/1.5,1,Bm/1.5]);scBox(P(-L*.36,0,4.2),ax,L*.14,Bm*.86,9,[.62,.6,.56]);scBox(P(-L*.36,0,13.2),ax,L*.1,Bm*.7,2.4,[.5,.48,.45]);
  if(PASS)for(const f of [-1,1]){const n=round(L/3.2),r_=.25/((L-6)/n);q(P(-L/2+2,f*(Bm/2+.02),3.5),P(L/2-4,f*(Bm/2+.02),3.5),P(L/2-4,f*(Bm/2+.02),3.0),P(-L/2+2,f*(Bm/2+.02),3.0),[1.4,1.1,.6],31,[0,-r_,n,r_])}
  for(const [a,z] of [[-L*.36,15.6],[-L*.36+L*.07,12.2]])for(const f of [-1,1])scBulbs(P(a,f*Bm*.43,z),P(a,-f*Bm*.43,z),round(Bm*.6),[1.6,1.5,1.3],.4);
  const mast=[P(L*.25,0,4.2),P(L*.25,0,22)],bow=P(L/2,0,4.6),st=P(-L/2,0,4.6);post(mast[0],mast[1],.25,[.4,.38,.35],5);
  scFestoon(bow,mast[1],0,round(L*.2),deck,6);scFestoon(mast[1],P(-L*.36,0,16),0,round(L*.25),deck,6);scFestoon(P(-L*.36,0,16),st,0,round(L*.15),deck,4);
  glowX(mast[1],.5,[2,.3,.2]);glowX(bow,.35,[1.6,1.6,1.4]);glowX(P(-L*.36,Bm*.5,14),.3,[.2,1.8,.4]);glowX(P(-L*.36,-Bm*.5,14),.3,[1.8,.2,.15]);
  scRow(i,P(L/2,0,4.6),[(-cos(ax))*L/12,(-sin(ax))*L/12],12,1,1.5,.6)};
 const ferry=(x,y,ax,L,Bm)=>{const P=(a,b,z)=>[x+cos(ax)*a-sin(ax)*b,y+sin(ax)*a+cos(ax)*b,SC_SEA+z];
  scBox(P(0,0,-1),ax,L,Bm,4.6,[.1,.14,.22],25,[L/1.5,1,Bm/1.5]);scBox(P(L*.04,0,3.6),ax,L*.8,Bm*.92,3.4,[.06,.06,.07],11,[L*.8/2.6,1,Bm*.92/2.6]);scBox(P(-L*.02,0,7),ax,L*.62,Bm*.8,3.2,[.06,.06,.07],11,[L*.62/2.6,1,Bm*.8/2.6]);
  if(PASS)for(const [a0,a1,b,z0,z1] of [[-L*.36,L*.43,Bm*.465,4.4,6.4],[-L*.31,L*.29,Bm*.405,7.7,9.6]])for(const f of [-1,1]){const g=f*(b+.03);q(P(a0,g,z1),P(a1,g,z1),P(a1,g,z0),P(a0,g,z0),[1.5,1.15,.7],7)}
  scBox(P(L*.18,0,10.2),ax,L*.12,Bm*.6,2.4,[.8,.8,.78]);post(P(-L*.12,0,10.2),P(-L*.12,0,15),1.4,[.75,.12,.08],8);
  for(const f of [-1,1])scBulbs(P(-L*.45,f*Bm*.47,7.2),P(L*.42,f*Bm*.47,7.2),round(L/1.4),[1.7,1.55,1.25],.3);scFestoon(P(L*.5,0,5),P(L*.18,0,16),0,24,[1.7,1.5,1.1],4,.3);scFestoon(P(L*.18,0,16),P(-L*.5,0,5),0,40,[1.7,1.5,1.1],6,.3);
  glowX(P(L*.18,0,16.4),.5,[2,1.9,1.7]);light(P(0,0,9),[1,.85,.6],4,{i:.8,reach:14,noGlow:1});
  scRow(7,P(-L*.45,-Bm*.47,7.2),[cos(ax)*L/8,sin(ax)*L/8],9,0,1.1,.3)};   // narrow and few: wide, close streaks merged into a white slab on the water
 ferry(70,4700,.08,64,13);
 ship(2,250,4560,.15,150,22,[.2,.07,.05],[1.9,1.6,1.1]);ship(3,470,4420,-.25,120,19,[.07,.1,.16],[1.8,1.4,.8]);ship(4,-200,4470,.4,100,16,[.24,.24,.25],[1.5,1.6,1.9])}
// ---------- the city's own streets: blades over the walks, bands, boards and letters on the roofs ----------
function scStreets(){
 const PAL={vbar:[1,.17,.24],vliq:[.2,1,.48],vclub:[1,.24,.78],vjazz:[.18,.66,1],vgrill:[1,.54,.11],vhotel:[.21,.9,1],vcafe:[1,.82,.11],voyst:[.16,1,.84],vpool:[.49,1,.16],vdance:[1,.29,.54],vmotel:[1,.23,.13],vloan:[1,.69,.16],
  vc1:[1,.16,.11],vc2:[.16,1,.54],vc3:[1,.78,.11],vc4:[1,.24,.61],vc5:[.16,.86,1],vc6:[.7,.35,1],vc7:[1,.7,.11]};
 const WEST=['vbar','vliq','vclub','vjazz','vgrill','vhotel','vcafe','voyst','vpool','vdance','vmotel','vloan'],EAST=['vc1','vc2','vc3','vc4','vc5','vc6','vc7'];
 const skip=s=>s>924&&s<1010||crossings.some(c=>abs(s-c)<12)||s>1325&&s<1372||s>1700&&s<1740||s>2262;   // under the ramp, the corners, Vallejo, the Lux
 let n=0;
 for(const e of [-1,1])for(let s=822+(e>0?5:0);s<2262;s+=8+floor(scH(s,e)*7)){if(skip(s))continue;
  const old=s>1360&&s<2000,set=old?EAST:WEST,cell=set[floor(scH(s,e*3)*set.length)%set.length],h=old?3.8+scH(s,7)*1.:5+scH(s,5)*2.4,z=old?4.3:5.3;
  scBlade(s,e,z,h,cell,PAL[cell],{w:h/4*(old?1:1.05)});n++;
  // a second, higher up the same front now and then: the signs stack up the faces
  if(!old&&scH(s,e*19)>.6){const c2=set[floor(scH(s,e*23)*set.length)%set.length],h2=4+scH(s,29)*1.5;scBlade(s+2.6,e,z+h+1.4,h2,c2,PAL[c2],{w:h2/4,i:1.1,reach:5})}}
 // Broadway and Canal Street are Keep Up's and Libra's houses (../aries/acity.js), so their blades stand on poles at the back of the kerb, out over
 // the walk: Libra's Broadway has its blades on the walls, these are the bar and hotel signs between them
 for(const e of [-1,1])for(let s=2334+(e>0?8:0);s<3528;s+=11+floor(scH(s,e*11)*9)){if(s>3060&&s<3140)continue;
  const cell=WEST[floor(scH(s,e*13)*WEST.length)%WEST.length],h=4.6+scH(s,17)*2,w=h/4,X=e*(kerb(s)+.5);setS(s);
  lpost(at(s,X,.16),at(s,X,5.2+h+.4),.07,[.16,.16,.17],5);const x0=min(X+e*.2,X+e*(.2+w)),x1=max(X+e*.2,X+e*(.2+w)),z=5.2;
  rbox(s-.05,s+.05,x0-.05,x1+.05,z-.05,z+h+.05,[.03,.025,.035]);scFace(s-.07,x0,x1,z,z+h,cell);scFace(s+.07,x0,x1,z,z+h,cell,[1,1,1],true);
  light(at(s,(x0+x1)/2,z+h*.3),PAL[cell],1.4,{i:1.5,reach:7,noGlow:1});n++}
 // first-floor neon bands on some fronts of Ramp Street (above the shop fascia, on the wall)
 const BANDS=['ncock','nbill','nlive','ndiner','nkara','nbowl'];
 for(const L of SC_LOTS){if(L.s1-L.s0<12||L.s0<800||L.s1>2270||L.s0>1340&&L.s1<2000||scH(L.s0,L.e)>.75)continue;const s=(L.s0+L.s1)/2,e=L.e,cell=BANDS[floor(scH(L.s0,9)*BANDS.length)%BANDS.length],F=lot(e,L.s0,L.s1),a=F.len/2,w=min(F.len-3,7.5);
  if(PASS){const A=F.P(a-w/2,.12,6.9),B=F.P(a+w/2,.12,6.9),C=F.P(a+w/2,.12,5.3),D=F.P(a-w/2,.12,5.3);q(A,B,C,D,[1,1,1],32,SCN[cell])}light(F.P(a,1.2,6),[1,.6,.6],1.6,{i:1.3,reach:6,noGlow:1})}
 // boards and letters on the roofs: Ramp Street, the Old Quarter's taller fronts, the rows to Broadway
 const BB=['bb1','bb2','bb3','bb4','bb5'],RL=['rport','rmar','rjade','rcan'];let bi=0,ri=0;
 for(const L of SC_LOTS){if(L.tower||L.top<9||L.s1-L.s0<14||L.s0<800)continue;const h_=scH(L.s0,L.e*5);if(h_<.5)continue;const e=L.e,F=lot(e,L.s0,L.s1),z=L.top+.2,a=F.len/2;
  if(h_>.82&&ri<4){// letters along the roof edge, on a frame of struts
   const cell=RL[ri++],w=min(F.len-1,16),hh=w*.156;for(let u=-w/2;u<=w/2+.01;u+=w/4){lpost(F.P(a+u,-.6,z),F.P(a+u,-.6,z+hh+.6),.06,[.18,.18,.19],4);lpost(F.P(a+u,-.6,z+hh*.5),F.P(a+u,-2.4,z),.04,[.18,.18,.19],4)}
   if(PASS){q(F.P(a-w/2,-.5,z+hh+.5),F.P(a+w/2,-.5,z+hh+.5),F.P(a+w/2,-.5,z+.5),F.P(a-w/2,-.5,z+.5),[1,1,1],32,SCN[cell]);q(F.P(a+w/2,-.7,z+hh+.5),F.P(a-w/2,-.7,z+hh+.5),F.P(a-w/2,-.7,z+.5),F.P(a+w/2,-.7,z+.5),[1,1,1],32,SCN[cell])}
   light(F.P(a,1.5,z),[1,.5,.4],3,{i:1.8,reach:14,noGlow:1})}
  else{const s=F.s(a);scBoard(s-1,e,lineX(s,e)+e*4,z,BB[bi++%BB.length])}}
 // the shore road: boards on the bluff's planted top over night-streets' retaining walls (../aries/nightdress.js NSD_SHORE, s = x + 137.6)
 for(const [x,cell] of [[44,'bb2'],[178,'bb4'],[300,'bb1'],[420,'bb3']])scBoard(x+137.6,-1,-(10.6+4),7.6,cell,11,5.5)
}
// a board on legs on a roof, turned three-quarters to the traffic coming up the street, two lamps on arms under its lip
function scBoard(sb,e,X,z,cell,W=9,Hb=4.5){setS(sb);const zb=z+2.2,x0=X-e*W*.35,x1=X+e*W*.35,s0=sb-W*.35,s1=sb+W*.35;   // corners on a line slanting back from the road
 for(const t of [.15,.85]){const p=[mix(s0,s1,t),mix(x0,x1,t)];lpost(at(p[0],p[1],z),at(p[0],p[1],zb),.1,[.16,.16,.17],4);lpost(at(p[0]+.5,p[1],z),at(p[0],p[1],zb-.5),.05,[.16,.16,.17],4)}
 if(PASS){const XL=e>0?x0:x1,XR=e>0?x1:x0,SL=e>0?s0:s1,SR=e>0?s1:s0;q(at(SL,XL,zb+Hb),at(SR,XR,zb+Hb),at(SR,XR,zb),at(SL,XL,zb),[.95,.95,.95],32,SCN[cell]);
  q(at(SR+.12,XR,zb+Hb),at(SL+.12,XL,zb+Hb),at(SL+.12,XL,zb),at(SR+.12,XR,zb),[.05,.05,.06])}
 for(const t of [.25,.75]){const p=[mix(s0,s1,t)-1.1,mix(x0,x1,t)];glowX(at(p[0],p[1],zb-.2),.22,[1.8,1.5,1.1])}
 light(at(sb-2,X,zb+1),[1,.92,.8],2.5,{i:1.4,reach:10,noGlow:1})}
// ---------- overhead signs: a truss over the road on two posts at the backs of the walks ----------
function scGantry(s,panels){
 setS(s);const w=kerb(s)+walk(s)-.35,z=6.6,G=[.42,.44,.46];
 for(const e of [-1,1]){const x=e*w;lpost(at(s,x,.16),at(s,x,z+1.9),.16,G,6);lpost(at(s+.9,x,.16),at(s+.9,x,z+1.9),.16,G,6)}
 for(const dz of [0,1.8])for(const ds of [0,.9])lpost(at(s+ds,-w,z+dz),at(s+ds,w,z+dz),.07,G,4);
 for(let x=-w;x<w-.5;x+=1.8)lpost(at(s,x,z),at(s,x+1.8,z+1.8),.035,G,3);
 const n=panels.length,pw=min(5.6,(2*w-1)/n);panels.forEach((cell,i)=>{const xc=-pw*(n-1)/2+i*pw,x0=xc-pw/2+.15,x1=xc+pw/2-.15,ph=(x1-x0)*220/480;
  scFace(s-.12,x0,x1,z+1.7-ph,z+1.7,cell,[.95,1,.95]);if(PASS)q(at(s-.06,x1,z+1.7),at(s-.06,x0,z+1.7),at(s-.06,x0,z+1.7-ph),at(s-.06,x1,z+1.7-ph),[.05,.06,.06]);
  for(const f of [.25,.75]){const p=at(s-.9,mix(x0,x1,f),z+1.75-ph-.25);glowX(p,.13,[1.6,1.6,1.5])}light(at(s-2,xc,z),[.85,1,.9],2,{i:1.2,reach:8,noGlow:1})})}
// ---------- the drawbridge, the canal, Warehouse Row and the docks ----------
function scCanal(){
 const mid=DBM,kx=s=>kerb(s)+1.95,top=s=>2.4+8.8*pow(clamp(abs(s-mid)/25),1.35);
 // the truss's top chords and the towers picked out in bulbs (the leaves rise with the bridge: LEAF)
 for(const e of [-1,1]){for(let s=SPAN[0];s<SPAN[2];s+=5){const b=min(SPAN[2],s+5);if(abs(s+2.5-mid)<2.6)continue;LEAF=s+2.5<mid?1:2;setS(s);scBulbs(at(s,e*kx(s),top(s)+.3),at(b,e*kx(b),top(b)+.3),6,[1.6,1.35,.9],.3)}LEAF=0;
  for(const s of [SPAN[0]-1,SPAN[2]+1]){setS(s);const x=e*(kx(s)+.5);for(const d of [-2.4,2.4])scBulbs(at(s+d,x,.2),at(s+d,x,15),22,[1.6,1.4,1],.3)}}
 for(const s of [SPAN[0]-1,SPAN[2]+1]){setS(s);const w=kx(s)+.5;scBulbs(at(s-2.5,-w,15.3),at(s-2.5,w,15.3),26,[1.7,.25,.15],.34);scBulbs(at(s+2.5,-w,15.3),at(s+2.5,w,15.3),26,[1.7,.25,.15],.34)}
 // festoons along both canal quays, mirrored in the water, and the guard rail on the approaches catching the light
 setS(mid);const W=waterZ(),t=unit(sub(at(mid+1),at(mid))),n=[t[1],-t[0],0],c=at(mid),P=(a,b,z)=>[c[0]+t[0]*a+n[0]*b,c[1]+t[1]*a+n[1]*b,z];
 const kept=cur;cur=FAR(mid-500,mid+440);
 for(const f of [-1,1]){for(let b=14;b<240;b+=12){const A=P(f*22.6,b,4.6),B=P(f*22.6,b+12,4.6);post(P(f*22.6,b,0),A,.05,BLACKIRON,4);scFestoon(A,B,.8,16,[1.7,1.15,.55])}
  for(let b=-44;b<-12;b+=12){const A=P(f*22.6,b,4.6),B=P(f*22.6,b+12,4.6);post(P(f*22.6,b,0),A,.05,BLACKIRON,4);scFestoon(A,B,.8,16,[1.7,1.15,.55])}}
 cur=kept;
 scRow(5,P(-22.6,14,4.4),[n[0]*6,n[1]*6],38,0,1.5,.35);scRow(6,P(22.6,14,4.4),[n[0]*6,n[1]*6],38,0,1.5,.35);
 for(const [a,b] of [[mid-72,mid-33],[mid+33,mid+70]])for(const e of [-1,1])for(let s=a;s<b;s+=4){setS(s);const x=e*(kerb(s)+.35),x2=e*(kerb(s+4)+.35);
  if(s%8<4)lpost(at(s,x,.16),at(s,x,.8),.05,[.4,.42,.45],4);if(PASS){q(at(s,x,.82),at(s+4,x2,.82),at(s+4,x2,.6),at(s,x,.6),[.42,.45,.5],0);q(at(s,x,.79),at(s+4,x2,.79),at(s+4,x2,.75),at(s,x,.75),[.75,.78,.8],7)}}
}
// the cranes of Container Terminal 5 on the inner harbour, south-west of the docks: legs, portal, boom out over the water, all outlined in bulbs
function scCrane(p,ax,h,boom,c){const P=(a,b,z)=>[p[0]+cos(ax)*a-sin(ax)*b,p[1]+sin(ax)*a+cos(ax)*b,z],S=[.42,.12,.08];
 for(const a of [-8,8])for(const b of [-9,9]){post(P(a,b,0),P(a,b,h),.6,S,4);scBulbs(P(a,b,1),P(a,b,h),round(h/1.6),c,.4)}
 for(const b of [-9,9]){post(P(-8,b,h),P(8,b,h),.5,S,4);post(P(-8,b,h*.45),P(8,b,h*.45),.4,S,4)}
 for(const a of [-8,8])post(P(a,-9,h),P(a,9,h),.5,S,4);
 const z=h+2,tip=P(boom,0,z),tail=P(-30,0,z);post(P(-30,-4,z),P(boom,-4,z),.45,S,4);post(P(-30,4,z),P(boom,4,z),.45,S,4);
 for(const b of [-4,4])scBulbs(P(-30,b,z+.6),P(boom,b,z+.6),round((boom+30)/1.6),c,.4);
 const ap=P(0,0,h+18);post(P(-6,0,h),ap,.4,S,4);post(P(6,0,h),ap,.4,S,4);scBulbs(ap,tip,round(boom/2),c,.36);scBulbs(ap,tail,16,c,.36);scBulbs(P(-8,0,h),ap,10,c,.36);scBulbs(P(8,0,h),ap,10,c,.36);
 glowX(ap,.8,[2.4,.25,.15]);glowX(tip,.6,[2.4,.25,.15]);glowX(tail,.5,[2.4,.25,.15]);
 scBox(P(-24,0,z-.4),ax,10,9,4,[.5,.48,.44]);for(const b of [-6,6])glowX(P(boom*.5,b,z-1),.45,[2,1.7,1.3])}
// a rail-mounted gantry over a stack yard: two portal legs each side on rails, the girder across, the trolley; outlined in bulbs
function scGantryCrane(e,s,back,span,h){setS(s);const X0=e*(kerb(s)+walk(s)+back),X1=e*(kerb(s)+walk(s)+back+span),S=[.36,.28,.075],c=[1.8,1.45,.8];   // visual-places: S was [.55,.42,.1] through lpost: the yard's floods baked it to flat yellow bars; now post() at a fixed lit tone
 for(const X of [X0,X1]){for(const ds of [-4,4])post(at(s+ds,X,0),at(s,X,h),.35,S,4);scBulbs(at(s-4,X,.5),at(s,X,h),14,c,.34);scBulbs(at(s+4,X,.5),at(s,X,h),14,c,.34)}
 for(const ds of [-1.2,1.2]){post(at(s+ds,X0,h),at(s+ds,X1,h),.4,S,4);scBulbs(at(s+ds,X0,h+.5),at(s+ds,X1,h+.5),round(span/1.4),c,.34)}
 const m=X0+(X1-X0)*.4;rbox(s-2,s+2,min(m,m+e*4),max(m,m+e*4),h-2.6,h-.3,[.6,.6,.58]);glowX(at(s,m,h-2.8),.4,[2,1.8,1.5]);light(at(s,m,h-4),[1,.9,.75],3,{i:1.4,reach:16,noGlow:1});
 for(const X of [X0,X1])glowX(at(s,X,h+1.2),.45,[2.4,.25,.15])}
function scDocks(){
 scGantryCrane(-1,4100,4,30,24);scGantryCrane(1,4290,4,24,22);scGantryCrane(1,3990,3,20,21);
 // high-mast floodlights over the stack yards: a ring of lamps on a 30 m mast
 for(const [s,e,back] of [[3988,1,30],[4110,-1,36],[4290,1,34]]){setS(s);const x=e*(kerb(s)+walk(s)+back),p=at(s,x,30);lpost(at(s,x,0),p,.32,[.36,.37,.38],6,.2);
  for(let i=0;i<6;i++){const a=i*PI/3,o=[cos(a)*1.2,sin(a)*1.2,0];glowX(add(p,o),.42,[2.2,1.5,.7])}light(at(s,x,26),[1,.7,.4],6,{i:2.4,reach:26,noGlow:1})}
 // the terminal's cranes: on the inner harbour's quay south-west of the docks road, booms out over the water
 const O=at(4250);scFar(3880,roadEnd,4250);
 const base=[O[0]+440,O[1]+150,0];for(let i=0;i<4;i++)scCrane([base[0],base[1]-80+i*52,0],0,40,52,i%2?[1.7,1.55,1.3]:[1.8,1.25,.6])
}
// ---------- the skyline: lit towers standing back behind Keep Up's city, crowns and red lamps on top ----------
function scSkyline(){
 // [road metre seen from, metres to the side (+ right), metres along, width, depth, height]; world positions are taken from the road
 const T=[[1150,700,-120,40,34,150],[1150,780,60,34,30,118],[1150,640,140,30,30,96],[1150,860,-20,46,40,182],[1150,720,240,28,28,134],[1150,920,180,36,36,104],[1150,600,-300,30,26,88],[1150,980,-200,40,34,160],
  [1150,560,330,26,26,78],[1150,1040,60,30,30,126],[1150,680,420,34,30,90],[1150,820,-380,30,30,112],[1150,1100,-60,28,28,96],[1150,900,520,32,28,140]];
 scFar(300,3700,1150);
 T.forEach(([s0,dx,ds,w,d,h],i)=>{const c=at(s0+ds,dx),ax=-heading(s0+ds),k=i%3,col=[[.05,.055,.07],[.06,.055,.05],[.045,.05,.065]][k];
  scBox(c,ax,w,d,h,col,11,[w/3,h/3.6,d/3]);
  const top=[c[0],c[1],h];
  if(i%3===0){// a crown of bulbs round the top, white
   const ux=[cos(ax)*w/2,sin(ax)*w/2,0],uy=[-sin(ax)*d/2,cos(ax)*d/2,0],Cn=[add(add(top,ux),uy),add(sub(top,ux),uy),sub(sub(top,ux),uy),sub(add(top,ux),uy)];
   for(let j=0;j<4;j++){scBulbs(Cn[j],Cn[(j+1)%4],round(w/1.5),[1.4,1.6,1.9],1.1);scBulbs(add(Cn[j],[0,0,-6]),add(Cn[(j+1)%4],[0,0,-6]),round(w/1.5),[1.4,1.6,1.9],1.1)}}
  if(i%4===1)post(top,add(top,[0,0,24]),.6,[.3,.3,.32],4);
  glowX(add(top,[0,0,i%4===1?24.5:1]),1.6,[2.4,.2,.12])});
}
// everything this file adds, called from dress.js nsDress()
function scCity(){
 scHarbour();scStreets();
 scGantry(540,['g1','g2']);scGantry(806,['g3']);scGantry(2440,['g5']);scGantry(3320,['g4']);
 scCanal();scDocks();scSkyline();
 SC_LOTS=[]}

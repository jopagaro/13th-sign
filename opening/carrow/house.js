// ---------- Carrow House: what makes North Hall's rooms another house (../blacktie.js turns it on with ENV.house('Carrow House')) ----------
// patch.py puts this text into the hall's own scene, after the ground floor (lobby.js) and before the hall's buffers are made, so it can use the hall's pieces.
// Three kinds of change, all switched by one number, CARROW (0 North Hall, 1 Carrow House), which nothing but ENV.house sets:
//  - colour: the hall's shader paints the same walls, wood, doors, curtains and rugs in Carrow's own colours (CARROW_GLSL, below);
//  - furniture of the hall's own pack (props): Carrow's pieces are put 100 m up and come down only in Carrow, and some of North Hall's go away there (carrowVS);
//  - pieces made here (CARROW_G): a trophy case, the house crest, rowing oars, the captains' board, crew photographs, a glass over the fire. ../blacktie.js
//    hangs them in the hall as one leaf that it shows only in Carrow. Their pictures are painted into the hall's decor sheet by carrowArt, in Carrow only.
let CARROW=0;
const CARROW_UP=100,CARROW_ART={board:[1028,1028,2044,1360],blade:[1028,1376,1532,1528],ph1:[1548,1376,1788,1528],ph2:[1804,1376,2044,1528],team:[1028,1540,1532,1780],crest:[1540,1540,2044,2044]},
 carrowUV=n=>CARROW_ART[n].map(v=>v/2048);
// ---------- North Hall's pieces that Carrow has not got: name and where it stands (each is found among the placed pieces, with whatever stands on it) ----------
const CARROW_OFF=[['trunk',CX0+.42,-7.95],['pic_B-21',CX0,-7.6],['pic_B-22',CX0,-8.3],['pic_B-18',CX1,-10.95],
 ...[['A-01',1.28],['A-07',2.36],['A-03',3.42],['A-05',4.43],['A-02',5.52],['A-06',6.62],['A-08',7.63],['A-15',8.62],['A-16',9.6]].map(([id,y])=>['pic_'+id,HW,y]),
 ['pic_D-09',-HW,33.75],['pic_D-10',-HW,35.25],['pic_D-01',6.62,25],['pic_C-06',2.75,LY1],['pic_C-07',2.75,LY1],['pic_C-08',2.75,LY1],['hutch',HW-.40,38.45]];
// ---------- Carrow's own pieces from the pack ----------
const carrowPut=(n,x,y,z,h,q={})=>props.put(n,x,y,z+CARROW_UP,h,{solid:false,shadow:false,...q});
// at the far end, where North Hall has its china cabinet: a chest of drawers with a clock and a vase on it
{const c=carrowPut('commode',HW-.31,38.45,0,-PI/2);props.on(c,'obj_G-04',0,-.06,0,{solid:false,shadow:false});props.on(c,'china_vase',.42,-.02,0,{solid:false,shadow:false,s:.8});props.on(c,'books',-.36,-.05,.1,{solid:false,shadow:false,s:.8})}
// the cups in the trophy case (the case itself is made below): the big two-handled cup in the middle, two more upstairs
const CASE={y:-7.95,w:1.42,d:.42,x:CX0},caseZ=z=>FL+z;
carrowPut('obj_G-12',CX0+.2,CASE.y,caseZ(.92),PI/2,{s:.95});carrowPut('obj_G-11',CX0+.2,CASE.y-.36,caseZ(1.56),PI/2,{s:.95});carrowPut('obj_G-13',CX0+.2,CASE.y+.38,caseZ(1.56),PI/2+.3);
carrowPut('brass_urn',CX0+.2,CASE.y+.05,caseZ(1.56),0,{s:1.1});carrowPut('horse_figurine',CX0+.22,CASE.y+.5,caseZ(.92),PI/2-.5,{s:.95});

// ---------- the pieces made here, into CARROW_G ----------
const CARROW_G=[];
into(CARROW_G,()=>{
 const oW=(ax,pos,dir,c)=>onWall(ax,pos,dir,c),U=carrowUV,ow=(ax,pos,dir,c,d,z)=>out(ax,pos,dir,c,d,z);
 // a picture panel on a wall, d out from it
 const pic=(ax,pos,dir,d,c,z,w,h,m,uv)=>panel(ax,pos,dir,d,c-w/2,c+w/2,z-h/2,z+h/2,m,uv);
 // a crew photograph: black frame, white mount, the print
 const photo=(ax,pos,dir,c,z,w,h,uv)=>{const B=oW(ax,pos,dir,c);for(const t of [-1,1]){B(0,.028,t*(w/2+.035),t*(w/2+.085),z-h/2-.085,z+h/2+.085,29);B(0,.028,-w/2-.085,w/2+.085,z+t*(h/2+.035),z+t*(h/2+.085),29)}
  pic(ax,pos,dir,.012,c,z,w+.07,h+.07,16);pic(ax,pos,dir,.016,c,z,w,h,8,uv)};
 // a board with gold letters, or the crest, in an oak frame
 const board=(ax,pos,dir,c,z,w,h,uv,f=.06)=>{const B=oW(ax,pos,dir,c);B(0,.03,-w/2,w/2,z-h/2,z+h/2,13);pic(ax,pos,dir,.031,c,z,w,h,8,uv);
  for(const t of [-1,1]){B(0,.055,t*w/2,t*(w/2+f),z-h/2-f,z+h/2+f,13);B(0,.055,-w/2-f,w/2+f,z+t*h/2,z+t*(h/2+f),13);B(.0,.045,t*(w/2-.012),t*w/2,z-h/2,z+h/2,5);B(0,.045,-w/2,w/2,z+t*(h/2-.012),z+t*h/2,5)}};
 // a racing oar hung flat on a wall on two brass hooks: handle at a0, blade tip at a1, the blade in the house colours
 const oar=(ax,pos,dir,a0,a1,z)=>{const L=abs(a1-a0),P=(s,d=.075,dz=0)=>ow(ax,pos,dir,a0+(a1-a0)*s/L,d,z+dz),nb=L-.56;
  tube([P(-.01),P(.32)],[.012,.0175],29,10);tube([P(.32),P(nb)],.019,16,10);
  tube([P(.98),P(1.12)],.026,16,12);tube([P(1.12),P(1.22)],.03,29,12);
  // the blade: a tulip widening to the tip, a little spooned
  sheet(16,6,(u,v)=>{const s=nb+u*.56,w=.045+.165*Math.pow(min(1,u*1.15),.75)*(1-.55*Math.pow(max(0,u-.88)/.12,2)),q=(v-.5)*w;return P(s,.075+.012*(1-Math.pow(2*v-1,2)),q+.02*u*u)},8,(u,v)=>{const r=U('blade'),f=(a1<a0)===(dir<0)?u:1-u;return [r[0]+(r[2]-r[0])*f,r[3]+(r[1]-r[3])*v]});   // the letters read left to right from the corridor
  for(const s of [L*.22,L*.68]){const B=oW(ax,pos,dir,a0+(a1-a0)*s/L);B(0,.112,-.012,.012,z-.042,z-.022,5);B(.098,.112,-.012,.012,z-.042,z+.006,5)}};

 // --- the ground floor: the trophy case where North Hall keeps a trunk, the crest by the front doors ---
 {const x=CASE.x,y0=CASE.y-CASE.w/2,y1=CASE.y+CASE.w/2,D=CASE.d,Z=caseZ;
  box(x,y0,Z(0),x+D,y1,Z(.1),13);box(x,y0+.01,Z(.1),x+D-.02,y1-.01,Z(.84),13);box(x,y0-.02,Z(.84),x+D+.02,y1+.02,Z(.9),13);
  // two cupboard doors with raised panels and brass knobs
  for(const s of [-1,1]){const c=CASE.y+s*CASE.w/4;box(x+D-.02,c-.3,Z(.16),x+D-.005,c+.3,Z(.78),13);box(x+D-.005,c-.24,Z(.22),x+D+.006,c+.24,Z(.72),13);lathe([[.001,0],[.014,.004],[.016,.014],[.008,.022],[.001,.026]],(p,q,g)=>[x+D+.006+g,CASE.y+s*.05+p,Z(.5)+q],5,10)}
  box(x+D-.022,CASE.y-.004,Z(.14),x+D-.002,CASE.y+.004,Z(.8),29);
  // the glazed case: sides, a red velvet back, one shelf, top and cornice, the glazing bars
  for(const [a,b] of [[y0,y0+.045],[y1-.045,y1]])box(x,a,Z(.9),x+D-.03,b,Z(1.98),13);px(x+.012,1,y0,y1,Z(.9),Z(1.98),20);
  box(x,y0+.045,Z(1.52),x+D-.06,y1-.045,Z(1.545),13);box(x,y0-.02,Z(1.98),x+D,y1+.02,Z(2.07),13);box(x,y0-.045,Z(2.07),x+D+.03,y1+.045,Z(2.1),13);box(x,y0-.06,Z(2.1),x+D+.045,y1+.06,Z(2.125),13);
  for(const [a,b] of [[y0,y0+.05],[CASE.y-.016,CASE.y+.016],[y1-.05,y1]])box(x+D-.05,a,Z(.9),x+D-.03,b,Z(1.98),13);for(const [a,b] of [[.9,.95],[1.93,1.98]])box(x+D-.05,y0,Z(a),x+D-.03,y1,Z(b),13);
  // small cups of our own between the pack's, and two shields on the back
  const cup=(y,z,s,shape)=>lathe(shape.map(([r,h])=>[r*s,h*s]),(p,q,h)=>[x+.2+p,y+q,Z(z)+h],5,16);
  const goblet=[[.001,0],[.05,0],[.05,.012],[.016,.03],[.012,.09],[.022,.1],[.06,.14],[.068,.2],[.058,.205],[.001,.19]];
  cup(CASE.y-.55,.92,1,goblet);cup(CASE.y-.35,.92,.75,goblet);cup(CASE.y+.31,.92,.8,[[.001,0],[.04,0],[.04,.015],[.014,.04],[.014,.07],[.05,.09],[.058,.16],[.05,.17],[.001,.16]]);cup(CASE.y+.55,1.56,.7,goblet);cup(CASE.y-.58,1.56,.62,goblet);
  for(const c of [CASE.y-.4,CASE.y+.42]){box(x+.012,c-.08,Z(1.2),x+.03,c+.08,Z(1.4),13);lathe([[.001,0],[.05,0],[.05,.004],[.001,.006]],(p,q,h)=>[x+.03+h,c+p,Z(1.3)+q],5,16)}}
 board('x',CX1,-1,-10.95,FL+1.86,.92,.92,U('crest'),.07);
 // --- the second floor: the near end of the corridor, two oars over the captains' board and three crews; two more crews by Room 4 ---
 board('x',HW,-1,2.7,1.6,2.86,.93,U('board'));
 oar('x',HW,-1,4.75,.75,2.3);oar('x',HW,-1,5.95,9.95,2.3);
 photo('x',HW,-1,6.65,1.72,.48,.31,U('ph1'));photo('x',HW,-1,7.95,1.72,.66,.31,U('team'));photo('x',HW,-1,9.25,1.72,.48,.31,U('ph2'));
 photo('x',-HW,1,33.75,1.72,.46,.30,U('ph2'));photo('x',-HW,1,35.25,1.72,.46,.30,U('ph1'));
 // --- the common room: a looking-glass over the fire where North Hall has the star chart; the crews stacked where it hangs hunting prints ---
 {const B=oW('x',6.62,-1,25),z0=1.25,z1=2.58,w=1.02;pic('x',6.62,-1,.022,25,(z0+z1)/2,w,z1-z0,60);
  for(const t of [-1,1]){B(0,.06,t*w/2,t*(w/2+.075),z0-.02,z1+.075,5);B(0,.06,-w/2-.075,w/2+.075,t<0?z0-.02:z1,t<0?z0+.03:z1+.075,5);B(0,.075,t*(w/2+.02),t*(w/2+.045),z0,z1+.05,5)}
  lathe([[.001,0],[.03,.01],[.045,.05],[.03,.09],[.012,.1],[.02,.14],[.001,.17]],(p,q,h)=>[6.58+p,25+q,z1+.075+h],5,14)}
 photo('y',LY1,-1,2.75,2.3,.6,.38,U('ph1'));photo('y',LY1,-1,2.75,1.84,.8,.39,U('team'));photo('y',LY1,-1,2.75,1.38,.6,.38,U('ph2'));
});
ENV.carrowGeo=CARROW_G;

// ---------- the pack's pieces: where each goes in either house (put into the props' vertex shader by carrowVS) ----------
// North Hall's pieces in CARROW_OFF are found now, after everything has been put, as boxes round each with whatever stands on it; no other piece may cross a box
function carrowBoxes(){const P=props.placed,B=[];
 for(const [n,x,y] of CARROW_OFF){const it=P.filter(p=>p.name===n&&p.z<50).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!it||Math.hypot(it.x-x,it.y-y)>.6){console.warn('carrow: no '+n+' near',x,y);continue}
  const lo=it.lo.slice(),hi=it.hi.slice();for(const q of P)if(q!==it&&q.z<50&&q.lo[2]>=it.hi[2]-.05&&q.lo[2]<it.hi[2]+.05&&q.x>it.lo[0]&&q.x<it.hi[0]&&q.y>it.lo[1]&&q.y<it.hi[1])for(let k=0;k<3;k++){lo[k]=min(lo[k],q.lo[k]);hi[k]=max(hi[k],q.hi[k])}
  B.push([lo.map(v=>v-.012),hi.map(v=>v+.012)])}
 for(const q of P)if(q.z<50)for(const [lo,hi] of B){const inside=[0,1,2].every(k=>q.lo[k]>=lo[k]&&q.hi[k]<=hi[k]),apart=[0,1,2].some(k=>q.hi[k]<=lo[k]||q.lo[k]>=hi[k]);if(!inside&&!apart)console.warn('carrow: '+q.name+' crosses a box')}
 return B}
function carrowVS(v){const from='uniform mat4 vp;out vec3 w,n,uv;invariant gl_Position;void main(){w=a;n=b;uv=c;gl_Position=vp*vec4(a,1.);}';if(!v.includes(from))return v;
 const B=carrowBoxes(),f3=p=>'vec3('+p.map(v=>v.toFixed(3)).join(',')+')',N=max(1,B.length),L=B.length?B:[[[0,0,-99],[0,0,-99]]];
 return v.replace(from,`uniform mat4 vp;uniform float carrow;out vec3 w,n,uv;invariant gl_Position;
const vec3 HB0[${N}]=vec3[${N}](${L.map(b=>f3(b[0])).join(',')}),HB1[${N}]=vec3[${N}](${L.map(b=>f3(b[1])).join(',')});
vec3 carrowAt(vec3 a){if(a.z>${CARROW_UP/2}.)return carrow>.5?a-vec3(0.,0.,${CARROW_UP}.):vec3(0.,0.,-1e4);if(carrow>.5)for(int i=0;i<${N};i++)if(all(greaterThan(a,HB0[i]))&&all(lessThan(a,HB1[i])))return vec3(0.,0.,-1e4);return a;}
void main(){vec3 A=carrowAt(a);w=A;n=b;uv=c;gl_Position=vp*vec4(A,1.);}`)}

// ---------- the cords and rail hooks of the pictures Carrow has not got. They are in the hall's own buffer, so every triangle of theirs (a cord or a hook wholly inside
// a box from the frame up to the picture rail and out past the hooks) is marked here by adding 100 to its material, and the hall's vertex shaders (the colour pass,
// the depth pass and the lamps' shadow pictures) drop marked triangles in Carrow and take the 100 off again in North Hall ----------
const CARROW_CUT=(()=>{const P=props.placed,B=[];let n=0;
 for(const [nm,x,y] of CARROW_OFF){if(!nm.startsWith('pic_'))continue;const it=P.filter(p=>p.name===nm&&p.z<50).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!it||Math.hypot(it.x-x,it.y-y)>.6)continue;
  const lo=it.lo.map(v=>v-.03),hi=it.hi.map(v=>v+.03);hi[2]=2.72;const ax=abs(it.hi[0]-it.lo[0])<abs(it.hi[1]-it.lo[1])?0:1,side=Math.sign(ax?LY1/2-it.y:-it.x);
  if(side>0)hi[ax]=max(hi[ax],(ax?it.hi[1]:it.hi[0])+.1);else lo[ax]=min(lo[ax],(ax?it.lo[1]:it.lo[0])-.1);B.push([lo,hi])}
 const inB=(A,o,b)=>{for(let v=0;v<3;v++)for(let c=0;c<3;c++){const q=A[o+v*9+c];if(q<=b[0][c]||q>=b[1][c])return false}return true};
 for(const A of [G,GN,GF])for(let o=0;o+27<=A.length;o+=27){const k=A[o+8];if((k===36||k===5)&&A[o+17]===k&&A[o+26]===k&&B.some(b=>inB(A,o,b))){A[o+8]+=100;A[o+17]+=100;A[o+26]+=100;n++}}
 if(!n)console.warn('carrow: no picture cords found');
 return 'uniform float carrow;'})();

// ---------- Carrow's colours, in the hall's own material code (put after the last material, before the light) ----------
const CARROW_GLSL=`
 if(carrow>.5){
  if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.105,.205,.14),vec3(.088,.175,.12),st)*(.9+.14*fbm(vec2(al,w.z)*3.));}
  else if(k==1||k==13){base*=vec3(.5,.45,.42);gloss*=1.35;}
  else if(k==2||k==15){base*=vec3(.62,.55,.5);}
  else if(k==4){base=vec3(.34,.045,.04)*(base.g/.15);gloss=.5;sh=60.;}
  else if(k==24){float l=dot(base,vec3(.3,.59,.11));base=vec3(1.95,.42,.33)*l;}
  else if(k==28){base=vec3(.03,.095,.058)*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base+=vec3(.02,.07,.045)*pow(1.-abs(dot(N,V)),2.5);base=mix(base,vec3(.5,.36,.13),step(.05,uv.y)*step(uv.y,.085)+step(.11,uv.y)*step(uv.y,.118));}
  else if(k==31||k==39){base=vec3(base.g*.75+base.b*.2,base.r*.55+base.g*.2,base.b*.7+base.r*.32);}
  else if(k==33){base=vec3(base.b*.85,base.g*.8,base.r*.95);}
  else if(k==16&&w_.x>-6.3&&w_.x<-2.85&&w_.y>2.2&&w_.y<2.36&&w_.z>.06&&w_.z<.92){base=vec3(.028,.028,.032);gloss=.9;sh=70.;}
  else if(k==60){vec3 r=reflect(-V,N);float up=r.z;
   // an old glass: what it shows is made up from where it looks (the red room, the cream ceiling, the chandelier's lights), a little grey and soft
   vec3 room=mix(vec3(.17,.045,.035),vec3(.34,.27,.19),smoothstep(.3,.62,up));room=mix(vec3(.05,.03,.02),room,smoothstep(-.55,-.12,up));
   room*=.7+.55*fbm(vec2(atan(r.y,r.x)*4.,up*5.));vec3 cd=vec3(4.35,25.,2.6)-w_;float cl=length(cd);cd/=cl;float a=max(dot(r,cd),0.);
   base=vec3(.025,.026,.024);gloss=1.2;sh=200.;emit=room*.42+vec3(1.,.72,.38)*(1.3*pow(a,900.)+.22*pow(a,60.)+.05*pow(a,8.))+vec3(.03,.032,.03)*pow(1.-abs(dot(N,V)),3.);}
 }
`;

// ---------- Carrow's pictures, painted into the decor sheet (art(), when the house is Carrow) ----------
function carrowArt(x){const R=CARROW_ART,F=(px,w='bold',f='Georgia,"Times New Roman",serif')=>{x.font=w+' '+px+'px '+f},rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
 x.save();x.textAlign='center';x.textBaseline='middle';
 const area=(r,f)=>{const [x0,y0,x1,y1]=r;x.save();x.translate(x0,y0);x.beginPath();x.rect(0,0,x1-x0,y1-y0);x.clip();f(x1-x0,y1-y0);x.restore()};
 const grain=(w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,210'},${a*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
 // the captains' board: gold leaf on dark mahogany
 area(R.board,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b1309');g.addColorStop(.5,'#3b1c0d');g.addColorStop(1,'#231008');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){x.fillStyle=`rgba(0,0,0,${.05+.08*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*2)}
  x.strokeStyle='#c9a24a';x.lineWidth=5;x.strokeRect(12,12,w-24,h-24);x.lineWidth=1.5;x.strokeRect(22,22,w-44,h-44);
  x.fillStyle='#dcb55c';F(44);x.fillText('CARROW  HOUSE',w/2,60);F(20,'normal');x.fillText('C A P T A I N S   O F   B O A T S',w/2,96);x.fillRect(w/2-150,114,300,2);
  const N=['R. H. ASHWORTH','J. C. PEMBURY','A. W. KENDRICK','T. F. LOWELL','M. S. FAIRCHILD','E. J. WHITCOMBE','C. D. DANFORTH','H. P. HALE','G. R. MERRIWEATHER','W. A. OSGOOD','P. L. BRAMWELL','S. T. THAYER','N. C. VANCE','D. M. HOLLOWAY','J. K. STRAND','L. B. CHATWIN','F. E. PRESCOTT','T. W. DALTON'];
  F(19,'normal');N.forEach((n,i)=>{const col=i<9?0:1,row=i%9,cx=col?w*.74:w*.26,y=142+row*20;x.textAlign='right';x.fillText(String(1988+i),cx-120,y);x.textAlign='left';x.fillText(n,cx-100,y);x.textAlign='center';if(i===10){F(13,'italic');x.fillText('Head of the River',cx+175,y);F(19,'normal')}});
  grain(w,h,900,.12)});
 // the blade of an oar, house colours: oxblood, a gold band, the year
 area(R.blade,(w,h)=>{x.fillStyle='#5c1113';x.fillRect(0,0,w,h);let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.5,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#c9a24a';x.fillRect(w*.8,0,w*.06,h);x.fillStyle='#e8dfc8';x.fillRect(w*.87,0,w*.015,h);x.fillStyle='#d8b25a';F(30);x.fillText('CARROW',w*.42,h*.44);F(18,'normal');x.fillText('1998',w*.42,h*.7)});
 // the crews, in brown photographs
 const sepia=(w,h)=>{x.fillStyle='rgba(112,74,30,.22)';x.fillRect(0,0,w,h);const v=x.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,w*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(30,18,6,.55)');x.fillStyle=v;x.fillRect(0,0,w,h);grain(w,h,1600,.16)};
 const river=(w,h,seats,far)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfc7b2');g.addColorStop(.42,'#b9b09a');g.addColorStop(.43,'#5d5546');g.addColorStop(.5,'#8e8674');g.addColorStop(1,'#a59d88');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#3b3529';x.beginPath();x.moveTo(0,h*.45);for(let i=0;i<=40;i++)x.lineTo(i*w/40,h*(.44-.06*rnd()-(far?.1*Math.sin(i/6):0)));x.lineTo(w,h*.47);x.lineTo(0,h*.47);x.fill();
  for(let i=0;i<70;i++){x.fillStyle=`rgba(${rnd()<.5?'60,55,45':'210,205,190'},.35)`;x.fillRect(rnd()*w,h*(.52+.45*rnd()),10+rnd()*40,1.5)}
  const y=h*.72,x0=w*.08,x1=w*.9;x.fillStyle='#1e1a14';x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(w/2,y+7,x1,y-2);x.quadraticCurveTo(w/2,y+2,x0,y);x.fill();
  for(let i=0;i<seats;i++){const px=x0+(x1-x0)*(.16+.68*i/(seats-1));x.strokeStyle='#2a251d';x.lineWidth=1.6;x.beginPath();x.moveTo(px,y-4);x.lineTo(px-26,y+h*.2);x.stroke();x.fillStyle='#24201a';x.fillRect(px-3,y-17,7,14);x.beginPath();x.arc(px+.5,y-20,3.4,0,7);x.fill()}
  x.fillStyle='#24201a';x.beginPath();x.arc(x1-12,y-10,3.4,0,7);x.fill();x.fillRect(x1-15,y-8,7,8)};
 area(R.ph1,(w,h)=>{river(w,h,8,0);sepia(w,h)});
 area(R.ph2,(w,h)=>{river(w,h,4,1);x.fillStyle='#2e281f';x.fillRect(w*.02,h*.2,w*.3,h*.26);x.beginPath();x.moveTo(0,h*.22);x.lineTo(w*.17,h*.06);x.lineTo(w*.34,h*.22);x.fill();x.fillStyle='#57503f';for(const d of [.06,.19])x.fillRect(w*d,h*.3,w*.09,h*.16);sepia(w,h)});
 // the eight and their cox on the boathouse steps, the oar across the back row, and the caption
 area(R.team,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c9bfa8');g.addColorStop(1,'#9a917c');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#857c68';x.fillRect(0,h*.62,w,h*.38);
  for(let i=0;i<8;i++)x.fillRect(0,h*(.62+i*.05),w,1);
  const man=(cx,y,s,seat)=>{x.fillStyle='#1d1a16';x.beginPath();x.moveTo(cx-17*s,y+60*s);x.lineTo(cx-15*s,y+8*s);x.quadraticCurveTo(cx,y,cx+15*s,y+8*s);x.lineTo(cx+17*s,y+60*s);x.fill();x.fillStyle='#e9e2d2';x.beginPath();x.moveTo(cx-4*s,y+4*s);x.lineTo(cx,y+20*s);x.lineTo(cx+4*s,y+4*s);x.fill();
   x.fillStyle='#d9cdb4';x.beginPath();x.ellipse(cx,y-8*s,7*s,8.5*s,0,0,7);x.fill();x.fillStyle='#2b241b';x.beginPath();x.ellipse(cx,y-13*s,7.4*s,4.4*s,0,PI,2*PI);x.fill();if(seat){x.fillStyle='#cfc6b2';x.fillRect(cx-15*s,y+42*s,30*s,8*s)}};
  x.fillStyle='#e6ddc8';x.fillRect(w*.06,h*.16,w*.88,6);x.fillStyle='#5c1113';x.fillRect(w*.83,h*.13,w*.11,12);
  for(let i=0;i<5;i++)man(w*(.18+i*.16),h*.24,1.25,0);for(let i=0;i<4;i++)man(w*(.26+i*.16),h*.5,1.2,1);man(w*.5,h*.73,.9,0);
  x.fillStyle='#efe8d8';x.fillRect(0,h*.88,w,h*.12);x.fillStyle='#2c2418';F(17,'italic');x.fillText('Carrow House First Eight \u00b7 1998',w/2,h*.94);sepia(w,h)});
 // the crest: crossed oars behind a shield, the name over it and the motto under it, on a dark oak board
 area(R.crest,(w,h)=>{let g=x.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.75);g.addColorStop(0,'#3a1d0d');g.addColorStop(1,'#1f0e06');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<180;i++){x.fillStyle=`rgba(0,0,0,${.06*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*2)}
  const oarL=(s)=>{x.save();x.translate(w/2,h*.5);x.rotate(s*.62);x.fillStyle='#e6dcc4';x.fillRect(-5,-205,10,330);x.fillStyle='#5c1113';x.beginPath();x.ellipse(0,-200,24,56,0,0,7);x.fill();x.fillStyle='#c9a24a';x.fillRect(-24,-170,48,7);x.restore()};oarL(1);oarL(-1);
  const sh=()=>{x.beginPath();x.moveTo(w*.29,h*.27);x.lineTo(w*.71,h*.27);x.lineTo(w*.71,h*.52);x.quadraticCurveTo(w*.7,h*.7,w*.5,h*.79);x.quadraticCurveTo(w*.3,h*.7,w*.29,h*.52);x.closePath()};
  sh();x.fillStyle='#6a1416';x.fill();x.lineWidth=9;x.strokeStyle='#c9a24a';x.stroke();x.save();sh();x.clip();x.fillStyle='#d4ae55';x.beginPath();x.moveTo(w*.27,h*.66);x.lineTo(w*.5,h*.43);x.lineTo(w*.73,h*.66);x.lineTo(w*.73,h*.74);x.lineTo(w*.5,h*.51);x.lineTo(w*.27,h*.74);x.fill();
  x.fillStyle='#1f4a30';x.fillRect(w*.29,h*.27,w*.42,h*.075);x.restore();
  const star=(cx,cy,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.42:r;x.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a))}x.fillStyle='#d4ae55';x.fill()};star(w*.4,h*.39,15);star(w*.6,h*.39,15);star(w*.5,h*.64,13);
  x.fillStyle='#d8b25a';F(44);x.fillText('CARROW',w/2,h*.15);
  x.fillStyle='#e9dfc6';x.beginPath();x.moveTo(w*.16,h*.83);x.quadraticCurveTo(w*.5,h*.9,w*.84,h*.83);x.lineTo(w*.86,h*.92);x.quadraticCurveTo(w*.5,h*.99,w*.14,h*.92);x.fill();x.fillStyle='#3a220f';F(22);x.fillText('REMIS  VELISQUE',w/2,h*.9)});
 // the house banners over the bench (North Hall's navy ones are cell 4)
 area([0,512,512,1024],(w,h)=>{x.fillStyle='#4e0f11';x.fillRect(0,0,w,h);x.fillStyle='#c9a24a';x.fillRect(0,0,w,26);x.fillRect(0,h-26,w,26);x.fillStyle='#1f4a30';x.fillRect(96,26,30,h);x.fillRect(386,26,30,h);
  const [a,b,c,d]=R.crest;x.drawImage(x.canvas,a+100,b+110,c-a-200,d-b-170,256-105,70,210,210*(d-b-170)/(c-a-200));x.fillStyle='#c9a24a';F(54);x.fillText('CARROW',256,360);F(30,'normal');x.fillText('HOUSE',256,420)});
 x.restore()}

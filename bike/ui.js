const pearl='#fff7df',gold='#eec578',ice='#b4edff',ink='#090e19',red='#ff5944',paper='#ffe6ac';
function txt(str,x,y,font,c=pearl,align='left',spacing=0){
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;ctx.font=font;ctx.letterSpacing=spacing+'px';ctx.fillText(str,x,y);ctx.letterSpacing='0px'
}
function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function path(p,c,w=1){
 ctx.beginPath();for(let a of p)ctx.lineTo(...a);
 if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function arc(x,y,r,c,w=1,l=0,h=TAU){
 ctx.beginPath();ctx.arc(x,y,r,l,h);if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function grad(x,y,u,v,...colors){let g=ctx.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function mist(p,c,size,a){
 let [x,y,z,w]=mv(VP,p);
 if(w<.36||w>138)return;
 x=640*(1+x/w);y=360*(1-y/w);
 let rad=min(170,360*focus*size/w);
 if(x<-rad||x>1280+rad||y<-rad||y>720+rad)return;
 let g=ctx.createRadialGradient(x,y,0,x,y,rad);
 for(let [f,h] of [[0,.97],[.14,.46],[.4,.13],[.75,.034],[1,0]])g.addColorStop(f,'rgba('+c.map(v=>round(v*255)).join(',')+','+(a*h)+')');
 fill(x-rad,y-rad,rad*2,rad*2,g)
}
function lightFX(t,F){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let a of beacons)if(a.s>F.s-65&&a.s<F.s+124&&(F.s<1200||F.s>1720||beaconSeen(a.p)))mist(a.p,a.c,a.r,.58);
 const hal=[1,.76,.39],ruby=[1,.096,.027],cool=[.86,.92,1];
 for(const v of F.list){
  const m=v.frame,ahead=dot(sub(eye,[m[12],m[13],m[14]]),[m[4],m[5],m[6]])>0;   // is the eye in front of it?
  if(v.kind==='car')for(let e of [-1,1]){
   if(ahead)mist(mv(m,[e*.645,1.996,.693]),hal,.76,.59);else mist(mv(m,[e*.59,-2.09,.561]),ruby,.7,.32+.42*v.brake)
  }else if(ahead){if(v!==F.me||F.view!==2)for(let e of [-1,1])mist(mv(m,[e*.087,.876,.785]),cool,.49,.55)}
  else mist(mv(m,[0,-.91,.845]),ruby,.7,.5+.4*v.brake)
 }
 ctx.globalCompositeOperation='source-over';
 let fall=ctx.createRadialGradient(640,325,248,640,325,781);fall.addColorStop(0,'#090c1900');fall.addColorStop(1,'#02040c93');
 fill(0,0,1280,720,fall);
 ctx.restore()
}
// Helmet view: the eye port of a full-face lid. Brow, cheek pads and chin bar frame the picture.
function visorFrame(S){
 const p=S.p;ctx.save();
 ctx.fillStyle=grad(0,0,0,150,'#0b1420a8','#0b142000');ctx.fillRect(0,0,1280,150);      // tinted top of the shield
 const pad='#05070b';
 const shape=(y0,y1,yc,close)=>{ctx.beginPath();ctx.moveTo(-10,close);ctx.lineTo(-10,y0);ctx.bezierCurveTo(200,yc,1080,yc,1290,y0);ctx.lineTo(1290,close);ctx.closePath()};
 shape(118,0,26,-10);ctx.fillStyle=pad;ctx.fill();
 shape(648,0,716,730);ctx.fill();
 for(const e of [0,1]){
  const g=ctx.createLinearGradient(e?1280:0,0,e?1130:150,0);g.addColorStop(0,pad);g.addColorStop(.45,'#05070bd8');g.addColorStop(1,'#05070b00');
  ctx.fillStyle=g;ctx.fillRect(e?1130:0,0,150,720)
 }
 // gasket highlights along the brow and chin
 ctx.lineWidth=2.5;ctx.strokeStyle='#8fa2b830';
 ctx.beginPath();ctx.moveTo(-10,121);ctx.bezierCurveTo(200,29,1080,29,1290,121);ctx.stroke();
 ctx.strokeStyle='#8fa2b81f';ctx.beginPath();ctx.moveTo(-10,645);ctx.bezierCurveTo(200,713,1080,713,1290,645);ctx.stroke();
 // breath vents on the chin bar and a faint sweep of reflected lamp light
 for(let i=-3;i<=3;i++)fill(634+i*15,708,7,2,'#232a35');
 const sweep=ctx.createLinearGradient(0,0,1280,300);sweep.addColorStop(.2,'#ffffff00');sweep.addColorStop(.36,'rgba(190,210,255,'+(.03+.03*sm(20,60,p.v))+')');sweep.addColorStop(.5,'#ffffff00');
 ctx.fillStyle=sweep;ctx.fillRect(0,0,1280,720);
 ctx.restore()
}
const scoreTime=t=>[floor((t+1e-6)/60),floor(t+1e-6)%60].map(k=>String(k).padStart(2,'0')).join(':')+'.'+String(floor(t*100+1e-6)%100).padStart(2,'0');
function crest(x,y,k){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);let satin=grad(0,-57,0,60,'#dea158','#fff2c5','#ce9450');
 for(let j=0;j<13;j++){
 let a=j*TAU/13,dx=58*sin(a),dy=-58*cos(a),p=[];
 for(let i=0;i<10;i++){
 let b=i*PI/5,r=i%2===0?6.9:2.94;p.push([dx+r*sin(b),dy-r*cos(b)])}
 path(p,satin,0)
 }
 arc(0,0,45,satin,1);
 txt('XIII',1,1,'40px Georgia,serif',satin,'center',-2);
 path([[-14,27],[0,25],[14,27],[0,29]],gold,0);ctx.restore()
}
const small='bold 14px Arial',big='italic 700 22px Arial';
const place=S=>1+S.ai.filter(o=>o.s>S.p.s).length;
function mapHUD(S){
 const x=126,y=585,p=S.p;
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);
 ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
 let q=at(p.s,p.x),a=heading(p.s);
 const P=(s,x=0)=>{let [u,v]=sub(at(s,x),q);return [(u*cos(a)-v*sin(a))*1.2,30-(u*sin(a)+v*cos(a))*1.2]};
 let road=[];
 for(let i=-114;i<=160;i+=2)road.push(P(p.s+i));
 for(let [w,c] of [[20,'#090f1a'],[15,'#dfdfd3'],[11,'#5f676c']])path(road,c,w);
 if(abs(p.s-finish)<140)path([P(finish,-8),P(finish,8)],gold,4);
 for(const o of S.ai){const [u,v]=P(o.s,o.x);arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,o.kind==='car'?'#b8243a':red,0)}
 ctx.rotate(p.e);path([[0,17],[6,38],[0,34],[-6,38],[0,17]],ink,3);path([[0,17],[6,38],[0,34],[-6,38]],'#ffdf78',0);ctx.restore()
}
function dialHUD(S){
 const p=S.p;
 ctx.save();ctx.translate(1125,573);ctx.lineCap='butt';let a=PI*.77,b=PI*2.23;
 arc(0,0,111,'#070d18b9',0);arc(0,0,111,'#fff0ca76',1.6);arc(0,0,104,'#e5c78a44',1);
 arc(0,0,91,'#faecce30',7,a,b);arc(0,0,91,p.rpm>9900?red:gold,7,a,mix(a,b,p.rpm/11000));
 for(let j=0;j<=44;j++){
 let q=mix(a,b,j/44),x=cos(q),y=sin(q),L=j%4===0?86:93;
 path([[x*100,y*100],[x*L,y*L]],j>=41?red:pearl,j%4?1:2.8);
 if(j%4===0)txt(String(j/4),74*x,74*y,'bold 13px Arial',j>=41?red:pearl,'center')
 }
 txt(round(p.v*2.23694),-3,1,'italic 700 58px Arial',pearl,'center',-2);
 txt('MPH',0,40,small,'#ebdcbf','center',2.5);
 txt(p.gear,0,-47,'italic bold 24px Arial',gold,'center');
 txt(round(p.v*3.6)+' km/h',0,66,'bold 12px Arial','#cfd6de','center',1);
 txt('RPM ×1000',0,90,'bold 10px Arial',gold,'center',2);
 ctx.restore()
}
// Lean arc, grip, and what the rider is doing
function leanHUD(S){
 const p=S.p,d=p.lean*180/PI;
 ctx.save();if(S.view===2){ctx.translate(640,236);ctx.scale(.8,.8)}else ctx.translate(640,655);ctx.lineCap='butt';
 const A=x=>-PI/2+x*PI/180;
 arc(0,0,92,'#060b14a8',14,A(-63),A(63));arc(0,0,99,'#fff0ca55',1,A(-63),A(63));
 for(let j=-60;j<=60;j+=10){const q=A(j),x=cos(q),y=sin(q);path([[x*98,y*98],[x*(j%30?90:85),y*(j%30?90:85)]],abs(j)>=50?red:pearl,j%30?1:2.2)}
 if(abs(d)>.5)arc(0,0,92,abs(d)>47?red:gold,6,A(min(0,d)),A(max(0,d)));
 ctx.save();ctx.rotate(p.lean);path([[0,-104],[5,-84],[-5,-84]],pearl,0);
 // a little tail-on bike that banks with you
 path([[0,-6],[0,-44]],'#fff7df',3.2);arc(0,-50,7,'#fff7df',0);path([[-13,-30],[13,-30]],'#fff7df',2.2);arc(0,-3,9,gold,2.6,PI*.1,PI*.9);ctx.restore();
 txt(round(abs(d))+'°',0,-71,'italic bold 19px Arial',abs(d)>47?red:pearl,'center');
 txt('LEAN',0,28,'bold 10px Arial',gold,'center',2.4);
 // grip used, front and rear
 for(const [i,u,l] of [[-1,p.useF,'F'],[1,p.useR,'R']]){
  const x=i*128-4,h=clamp(u/1.2)*46;fill(x,-52,8,46,'#0a111d99');fill(x,-6-h,8,h,u>1?red:u>.85?gold:ice);fill(x-2,-6-46/1.2,12,1,pearl);
  txt(l,x+4,6,'bold 10px Arial',pearl,'center')
 }
 txt('GRIP',-128,22,'bold 9px Arial',gold,'center',1.6);txt('GRIP',128,22,'bold 9px Arial',gold,'center',1.6);
 ctx.restore();
 let y=S.view===2?300:548;
 const tag=(str,c,f)=>{ctx.globalAlpha=clamp(f);txt(str,640,y,'italic bold 17px Arial',c,'center',2.2);ctx.globalAlpha=1;y-=24};
 ctx.save();ctx.shadowColor='#02020c';ctx.shadowBlur=5;
 if(p.crash)tag('LOWSIDE',red,1);
 else{
  if(p.slideF+p.slideR>.12)tag(p.slideF>p.slideR?'FRONT SLIDING':'REAR SLIDING',red,2*(p.slideF+p.slideR));
  if(p.pitch>.05)tag('WHEELIE  '+round(p.pitch*180/PI)+'°',gold,p.pitch*12);
  if(p.draft>.12)tag('SLIPSTREAM',ice,p.draft*3);
  if(p.tuck>.3)tag('TUCK',pearl,p.tuck);
  if(p.stoppie>.4)tag('REAR LIGHT',gold,p.stoppie)
 }
 ctx.restore()
}
function raceUI(S,t){
 const p=S.p,race=S.ai.length>0;
 ctx.save();
 fill(0,0,1280,138,grad(0,0,0,138,'#02060dc1','#03050a00'));
 ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 const city=p.s<54?'The Academy':p.s<426?'Ridge Gate':p.s<794?'Bear Creek Rd':p.s<1392?'Russian Ridge':p.s<1584?'Hollow Rock Tunnel':p.s<1836?'Bay Approach':'Bay Crossing';
 if(race){
  txt('POS',45,43,small,gold,'left',2.4);txt(place(S),44,82,'italic bold 56px Arial',pearl);txt('/ '+(S.ai.length+1),84,91,'italic bold 22px Arial','#e9dfd3');
  fill(140,40,1,59,'#fff0bd9f');txt(city,162,50,'italic bold 22px Arial',pearl);
  S.ai.forEach((o,i)=>txt(o.name+'    '+(p.s>o.s?'−':'+')+round(abs(o.s-p.s))+' m',163+i*150,86,small,gold,'left',1))
 }else{
  txt('FREE RIDE',45,43,small,gold,'left',2.4);txt(city,44,78,'italic bold 26px Arial',pearl);
  txt('TOP  '+round(S.topV*2.23694)+' MPH        MAX LEAN  '+round(S.maxLean*180/PI)+'°        OFF ROAD  '+p.off.toFixed(1)+' s        FALLS  '+p.crashes,45,110,small,gold,'left',1)
 }
 txt('TIME',1230,42,small,gold,'right',2.55);txt(scoreTime(S.time),1233,82,'italic bold 38px Arial',pearl,'right');
 txt(round(clamp(p.s/finish)*100)+'%',640,39,'italic bold 19px Arial',pearl,'center',1.3);
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 fill(472,62,336,2,'#f0f0e992');fill(472,62,336*clamp(p.s/finish),2,gold);
 for(let q of [426,794,1350,1752,2370])fill(471+q/finish*336,59,2,8,pearl);
 for(const o of S.ai)arc(472+336*clamp(o.s/finish),63,5,o.kind==='car'?'#b8243a':red,0);arc(472+336*clamp(p.s/finish),63,4,gold,0);
 if(!mobile){mapHUD(S);dialHUD(S);leanHUD(S)}
 else{txt(round(p.v*2.23694)+' MPH     '+round(abs(p.lean)*180/PI)+'°',638,115,big,pearl,'center');touchPanel()}
 if(p.hit>.35){fill(0,0,1280,720,'rgba(210,54,12,'+(p.hit*.11)+')')}
 if(p.crash)fill(0,0,1280,720,'rgba(120,14,8,'+.16*sm(0,.3,p.crash)*(1-sm(2.5,4,p.crash))+')');
 ctx.restore()
}
function countdown(t){
 if(t<19.56||t>21.92)return;
 ctx.save();ctx.shadowColor='#000b';ctx.shadowBlur=15;
 const b=t<21?String(Math.ceil((21-t)*2.08333)):'GO';
 let q=t<21?((t-19.56)/.48)%1:(t-21)/.93;
 ctx.globalAlpha=1-sm(.55,.99,q);
 txt(b,640,206,'italic bold '+round(86+28*pulse(q*5))+'px Arial',b==='GO'?ice:paper,'center');
 ctx.restore()
}
let mobile=false,muted=false,paused=false,hover=-1;
const desk=()=>{ctx.save();ctx.shadowColor='#040712';ctx.shadowBlur=13;ctx.shadowOffsetY=3};
function label(x,y,str,active,width){
 if(active){
 let g=grad(x,y,x+width,y,'#84552c','#ebca8f','#ffa95013');
 fill(x,y-22,width,44,grad(x,y,x+width,y,'#59361eb5','#63381963','#43231000'));
 fill(x,y-22,width,1,g);fill(x,y+22,width,1,g);
 path([[x+4,y],[x+10,y-6],[x+16,y],[x+10,y+6]],paper,0)
 }
 txt(str,x+28,y+1,'bold 17px Arial',active?'#fff5d2':'#e4ddcc','left',2.25)
}
function home(){
 fill(0,0,1280,720,grad(0,0,910,0,'#030710fc','#050a16e8','#050a167a','#05091000'));
 fill(0,496,1280,224,grad(0,496,0,710,'#00000000','#02060bf4'));
 desk();
 crest(303,149,1.07);
 let g=grad(0,253,0,315,'#ffedbf','#f7e7c8','#c79155');
 txt('THE 13TH SIGN',304,279,'55px Georgia, serif',g,'center',3.6);
 fill(64,347,76,1,'#d6ac6f98');fill(464,347,76,1,'#d6ac6f98');
 txt('MOTORCYCLE  TEST',305,348,'bold 15px Arial',gold,'center',6.5);
 ctx.restore();
 label(125,452,'RACE   /   VERA  AND  THE  911',hover!==1,377);
 label(125,509,'FREE RIDE',hover===1,340);
 txt(mobile?'TAP TO BEGIN':'ENTER    Start       ↑ ↓    Choose       M    '+(muted?'Sound on':'Mute')+'       T    Rider aids '+(aidsOn?'on':'off'),150,572,small,gold,'left',.56);
 fill(60,626,1160,1,'#eed09763');
 txt(mobile?'TOUCH CONTROLS    /    LANDSCAPE':'W  S   Throttle, front brake        A  D   Lean        SHIFT   Tuck        SPACE   Rear brake        C   Camera        P   Pause',63,663,'bold 15px Arial',pearl,'left',.24);
 txt(best?'BEST    '+scoreTime(best):'DUCATI 996      /      2.37 KM',1219,693,small,gold,'right',1.7)
}
function result(S,video){
 const p=S.p,race=S.ai.length>0;
 let f=sm(.21,1.25,S.end);ctx.save();ctx.globalAlpha=f;fill(0,0,1280,720,grad(0,0,0,720,'#030816a2','#040614ea','#01030cdc'));
 crest(640,141,1.16);txt('THE 13TH SIGN',641,259,'32px Georgia,serif',paper,'center',6.4);
 fill(370,308,540,1,grad(370,0,910,0,'#feeac100',gold,'#feeac100'));
 txt(!race?'Ridge Gate':S.won?'Victory':S.first==='VERA'?'Vera wins':'The 911 wins',640,381,'italic 82px Georgia,serif',pearl,'center');
 txt(race?'RIDGE GATE     /     '+scoreTime(S.finishTime)+'     /     '+round(S.delta)+' M  '+(S.won?'AHEAD':'BEHIND'):'FREE RIDE     /     '+scoreTime(S.finishTime),640,475,'bold 17px Arial',gold,'center',1.5);
 txt('TOP  '+round(S.topV*2.23694)+' MPH          MAX LEAN  '+round(S.maxLean*180/PI)+'°          WHEELIE  '+round(S.maxWheelie*180/PI)+'°          OFF ROAD  '+p.off.toFixed(1)+' s          FALLS  '+p.crashes,640,523,'bold 14px Arial',pearl,'center',1.2);
 if(video){txt('O C T O B E R    /    2 0 0 6',640,612,'14px Georgia',pearl,'center',2)}
 else txt(mobile?'TAP TO RIDE AGAIN':'ENTER   Ride again                 ESC   Title screen',640,611,'bold 17px Arial',pearl,'center',1.5);
 ctx.restore()
}
function paint(t,S=r,view=cam,mode='play',video=false){
 let F=take(t,S,view);F.view=S.view=view;ctx.clearRect(0,0,1280,720);lightFX(t,F);
 if(mode==='menu'){home();return}
 if(view===2&&t>=0)visorFrame(S);
 if(t>=19.56&&!S.end)raceUI(S,t);
 countdown(t);
 if(!video&&!mobile&&t>19.55&&!S.end&&S.p.s<25&&S.p.v<18){
 desk();txt('HOLD  W  OR  ↑  TO GO     ·     SHIFT  TUCKS  AND  KEEPS  THE  FRONT  DOWN',640,470,'700 15px Arial',pearl,'center',2);ctx.restore()
 }
 if(S.end)result(S,video);
 if(muted&&!video)txt('MUTED',640,704,small,pearl,'center',2);
 if(paused){
 fill(0,0,1280,720,'#030715ce');crest(640,221,1.08);
 txt('Paused',640,348,'italic 64px Georgia',pearl,'center');txt(mobile?'Tap to resume':'P    Resume        R    Restart        Esc    Title screen        M    Audio        T    Rider aids '+(aidsOn?'on':'off'),640,451,'bold 18px Arial',paper,'center',1);
 if(!mobile){txt('W S / ↑ ↓   Throttle, front brake         A D / ← →   Lean         Shift   Tuck         Space   Rear brake         C   Camera',640,531,'16px Arial',pearl,'center');
  txt('Gamepad:   stick  lean      RT  throttle      LT  front brake      A  rear brake      RB or B  tuck      Y  camera      Start  pause',640,566,'14px Arial','#d8d2c4','center')}
 }
}

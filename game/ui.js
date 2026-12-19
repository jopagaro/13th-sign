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
 ctx.save();
 if(!F.phone){
 if(t<5.04||t>11.8&&t<16.32||t>=19.56){
 ctx.globalCompositeOperation='lighter';
 for(let a of beacons)if(a.s>F.s-65&&a.s<F.s+124&&(F.s<1200||F.s>1720||beaconSeen(a.p)))mist(a.p,a.c,a.r,.58);
 const hal=[1,.76,.39],ruby=[1,.096,.027];
 for(let e of [-1,1]){
 if(t<5.04)mist(mv(F.mc,[e*.645,1.996,.693]),hal,.76,.59);
 if((t>=19.56&&eye[1]<F.mc[13])||t>11.8&&t<13.54)mist(mv(F.mc,[e*.59,-2.09,.561]),ruby,.7,.32+.42*F.brake);
 if(t>13.55&&t<16.32)mist(mv(F.mb,[e*.087,.876,.785]),hal,.49,.55);
 }
 if(t>19.56)mist(mv(F.mb,[0,-.91,.845]),ruby,.7,.72)
 }
 ctx.globalCompositeOperation='source-over'
 }
 let fall=ctx.createRadialGradient(640,325,248,640,325,781);fall.addColorStop(0,'#090c1900');fall.addColorStop(1,'#02040c93');
 fill(0,0,1280,720,fall);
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
function movie(t){
 let f=sm(19.55,20.86,t);
 ctx.save();
 let b=round(32*(1-f));fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');
 if(t<5.05&&!arrived){
 ctx.globalAlpha=sm(.32,1.14,t)*(1-sm(4.31,4.99,t));
 fill(0,380,720,320,grad(64,604,640,400,'#03070ec7','#00000000'));
 txt('NORTHERN CALIFORNIA    /    NOVEMBER 2006',66,544,small,gold,'left',2.35);
 txt('The Academy',64,589,'italic 54px Georgia,serif',pearl);
 txt('M I D N I G H T',68,636,small,pearl,'left',1.7)
 }
 ctx.restore();
 if(t<.55)fill(0,0,1280,720,'rgba(0,0,0,'+(1-sm(0,.55,t))+')')
}
function mapHUD(S){
 const x=126,y=585;
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 arc(0,0,87,'#070e17be',0);arc(0,0,87,'#ffd78895',1.5);arc(0,0,81,'#ffebc951',.65);
 ctx.beginPath();ctx.arc(0,0,84,0,TAU);ctx.clip();
 let q=at(S.s,S.x),a=heading(S.s);
 const P=(s,x=0)=>{let [u,v]=sub(at(s,x),q);return [(u*cos(a)-v*sin(a))*1.2,30-(u*sin(a)+v*cos(a))*1.2]};
 let road=[];
 for(let i=-114;i<=160;i+=2)road.push(P(S.s+i));
 for(let [w,c] of [[20,'#090f1a'],[15,'#dfdfd3'],[11,'#5f676c']])path(road,c,w);
 if(abs(S.s-finish)<140)path([P(finish,-8),P(finish,8)],gold,4);
 const [u,v]=P(S.b,S.bx);
 arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,red,0);
 ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()
}
function dialHUD(S){
 ctx.save();ctx.translate(1125,573);ctx.lineCap='butt';let a=PI*.77,b=PI*2.23;
 arc(0,0,111,'#070d18b9',0);arc(0,0,111,'#fff0ca76',1.6);arc(0,0,104,'#e5c78a44',1);
 arc(0,0,91,'#faecce30',7,a,b);arc(0,0,91,S.fire>.2?ice:gold,7,a,mix(a,b,S.rpm/8000));
 for(let j=0;j<=40;j++){
 let q=mix(a,b,j/40),x=cos(q),y=sin(q),L=j%5===0?86:93;
 path([[x*100,y*100],[x*L,y*L]],j>=33?red:pearl,j%5?1:2.8);
 if(j%5===0)txt(String(j/5),74*x,74*y,'bold 13px Arial',j>=33?red:pearl,'center')
 }
 txt(round(S.v*2.23694),-3,1,'italic 700 58px Arial',pearl,'center',-2);
 txt('MPH',0,40,small,'#ebdcbf','center',2.5);
 txt(S.gear,0,-47,'italic bold 24px Arial',gold,'center');
 for(let j=0;j<16;j++)fill(-55+j*7,67,5,11,j<S.boost*16?ice:'#475366');
 txt('BOOST',0,91,'bold 11px Arial',ice,'center',2.2);
 ctx.restore()
}
function raceUI(S,t){
 ctx.save();
 fill(0,0,1280,138,grad(0,0,0,138,'#02060dc1','#03050a00'));
 ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 txt('POS',45,43,small,gold,'left',2.4);txt(S.s>S.b?'1':'2',44,82,'italic bold 56px Arial',pearl);txt('/ 2',84,91,'italic bold 22px Arial','#e9dfd3');
 fill(140,40,1,59,'#fff0bd9f');
 const city=S.s<54?'The Academy':S.s<426?'Ridge Gate':S.s<794?'Bear Creek Rd':S.s<1392?'Russian Ridge':S.s<1584?'Hollow Rock Tunnel':S.s<1836?'Bay Approach':'Bay Crossing';
 txt(city,162,54,'italic bold 22px Arial',pearl);txt('VERA    '+(S.s>S.b?'−':'+')+round(abs(S.b-S.s))+' m',163,89,small,gold,'left',1);
 txt('TIME',1230,42,small,gold,'right',2.55);txt(scoreTime(S.time),1233,82,'italic bold 38px Arial',pearl,'right');
 txt(round(clamp(S.s/finish)*100)+'%',640,39,'italic bold 19px Arial',pearl,'center',1.3);
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 fill(472,62,336,2,'#f0f0e992');fill(472,62,336*clamp(S.s/finish),2,gold);
 for(let p of [426,794,1350,1752,2370])fill(471+p/finish*336,59,2,8,pearl);
 arc(472+336*clamp(S.b/finish),63,5,red,0);arc(472+336*clamp(S.s/finish),63,4,gold,0);
 if(!mobile){mapHUD(S);dialHUD(S)}
 else{txt(round(S.v*2.23694)+' MPH',638,115,big,pearl,'center');touchPanel()}
 if(S.damage>.35){fill(0,0,1280,720,'rgba(210,54,12,'+(S.damage*.11)+')')}
 if(S.fire>.2){ctx.globalAlpha=S.fire;fill(0,0,1280,720,grad(0,0,1280,0,'#78d2ff40','#99ccff00','#99ccff00','#99ccff00','#78d2ff40'))}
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
 fill(104,347,76,1,'#d6ac6f98');fill(424,347,76,1,'#d6ac6f98');
 txt('RIDGE GATE',305,348,'bold 15px Arial',gold,'center',6.5);
 ctx.restore();
 label(125,452,'START   /   INTRO + RACE',hover!==1,377);
 label(125,509,'RACE ONLY',hover===1,340);
 txt(mobile?'TAP TO BEGIN':'ENTER    Start       R    Race only       M    '+(muted?'Sound on':'Mute'),150,572,small,gold,'left',.56);
 fill(60,626,1160,1,'#eed09763');
 txt(mobile?'TOUCH CONTROLS    /    LANDSCAPE':'WASD  or  ARROWS   Drive           SHIFT   Boost           SPACE   Slide           C   Camera           P   Pause',63,663,'bold 15px Arial',pearl,'left',.24);
 txt(best?'BEST    '+scoreTime(best):'2.37 KM      /      1 V 1',1219,663,small,gold,'right',1.7)
}
function result(S,video){
 let f=sm(.21,1.25,S.end);ctx.save();ctx.globalAlpha=f;fill(0,0,1280,720,grad(0,0,0,720,'#030816a2','#040614ea','#01030cdc'));
 crest(640,141,1.16);txt('THE 13TH SIGN',641,259,'32px Georgia,serif',paper,'center',6.4);
 fill(370,308,540,1,grad(370,0,910,0,'#feeac100',gold,'#feeac100'));
 txt(S.won?'Victory':'Vera wins',640,381,'italic 82px Georgia,serif',pearl,'center');
 txt('RIDGE GATE     /     '+scoreTime(S.finishTime)+'     /     '+round(S.delta*max(1,S.finalV||1))+' M  '+(S.won?'AHEAD':'BEHIND'),640,475,'bold 17px Arial',gold,'center',1.5);
 if(video){txt('N O V E M B E R    /    2 0 0 6',640,612,'14px Georgia',pearl,'center',2)}
 else txt(mobile?'TAP TO RACE AGAIN':'ENTER   Race again                 ESC   Title screen',640,611,'bold 17px Arial',pearl,'center',1.5);
 ctx.restore()
}
// Split readout: fades in under the progress bar for a moment at each section mark. Only drawn when the live loop has recorded splits.
function splitHUD(S,t){
 let n=S.splits.length,p=S.splits[n-1];if(!p)return;
 let q=t-p.at,a=sm(0,.22,q)*(1-sm(2.5,3.1,q));if(a<=0)return;
 ctx.save();ctx.globalAlpha=a;ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 txt('SPLIT  '+n+' / 4',632,92,small,gold,'right',2.2);txt(scoreTime(p.time),648,92,'italic bold 19px Arial',pearl,'left',.6);
 txt('VERA   '+(p.gap>0?'+':'−')+abs(p.gap).toFixed(2)+' s',640,116,small,p.gap>0?'#ffb39f':ice,'center',1.6);
 ctx.restore()
}
// Hand-off ending (only with #next=...): letterbox, a caption instead of the full result card, then black.
function parkCard(S){
 if(S.end>PARK.go+2.5){result(S,false);return}
 let e=S.end,a=sm(.35,1.15,e)*(1-sm(3.6,4.15,e)),b=round(32*sm(.2,1.3,e));
 ctx.save();fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');
 ctx.globalAlpha=a;fill(0,380,720,320,grad(64,604,640,400,'#03070ec7','#00000000'));
 txt('RIDGE GATE    /    '+scoreTime(S.finishTime),66,544,small,gold,'left',2.35);
 txt(S.won?'Victory':'Vera wins',64,589,'italic 54px Georgia,serif',pearl);
 txt(round(S.delta*max(1,S.finalV||1))+' M  '+(S.won?'AHEAD':'BEHIND'),68,636,small,pearl,'left',1.7);
 ctx.restore();
 fill(0,0,1280,720,'rgba(2,2,4,'+sm(PARK.fade,PARK.fade+.95,e)+')')
}
function paint(t,S=r,view=cam,mode='play',video=false){
 let F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);
 if(mode==='menu'){home();return}
 if(t<21){movie(t);if(!video&&t<19.56)txt(mobile?'TAP TO SKIP':'SPACE    Skip',1232,704,'bold 12px Arial','#e6dacbb8','right',1)}
 if(t>=21&&!S.end){raceUI(S,t);if(S.splits&&!video)splitHUD(S,t)}
 countdown(t);
 if(t>=19.56&&t<21&&mobile)touchPanel();
 if(!video&&!mobile&&t>19.55&&!S.end&&S.s<15&&S.v<18){
 desk();txt('HOLD  W  OR  ↑  TO ACCELERATE',640,633,'700 17px Arial',pearl,'center',2);ctx.restore()
 }
 if(S.end){if(S.park&&!video)parkCard(S);else result(S,video)}
 if(recT>0&&!video&&S===r)fill(0,0,1280,720,'rgba(2,2,4,'+(recT>.48?sm(.9,.56,recT):sm(0,.4,recT))+')');
 if(muted&&!video)txt('MUTED',640,694,small,pearl,'center',2);
 if(paused){
 fill(0,0,1280,720,'#030715ce');crest(640,221,1.08);
 txt('Paused',640,348,'italic 64px Georgia',pearl,'center');txt(mobile?'Tap to resume':'P    Resume        R    Restart        Esc    Title screen        M    Audio',640,451,'bold 18px Arial',paper,'center',1);
 if(!mobile)txt('WASD / Arrows   Drive         Shift   Boost         Space   Slide         C   Camera',640,531,'16px Arial',pearl,'center');
 if(!mobile&&FEAT.recover&&FEAT.recoverKey==='KeyR')txt('R  while driving   Back on the road',640,567,'16px Arial','#e6dacbb8','center');
 if(padSeen)txt('GAMEPAD      RT  Gas      LT  Brake      A  Slide      X  Boost      Y  Camera      Back  Reset      Start  Resume',640,612,'15px Arial',gold,'center')
 }
}

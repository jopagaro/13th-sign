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
function mist(p,c,size,a,least=0,far=138){
 let [x,y,z,w]=mv(VP,p);
 if(w<.36||w>far)return;
 x=640*(1+x/w);y=360*(1-y/w);
 let rad=max(least,min(170,360*focus*size/w));
 if(x<-rad||x>1280+rad||y<-rad||y>720+rad)return;
 let g=ctx.createRadialGradient(x,y,0,x,y,rad);
 for(let [f,h] of [[0,.97],[.14,.46],[.4,.13],[.75,.034],[1,0]])g.addColorStop(f,'rgba('+c.map(v=>round(v*255)).join(',')+','+(a*h)+')');
 fill(x-rad,y-rad,rad*2,rad*2,g)
}
function lightFX(t,F){
 ctx.save();
 if(!F.phone){
 if(t<5.04||t>11.8&&t<16.32||t>=19.56||!RT.intro){
 ctx.globalCompositeOperation='lighter';
 for(let a of beacons)if(a.s>F.s-65&&a.s<F.s+124&&(!tunnelAt(F.s,(a,b)=>+(F.s>=a-192&&F.s<=b+136))||(typeof beaconSeen==='function'?beaconSeen(a.p):sightline(a.p,a.s,F.eyeS))))mist(a.p,a.c,a.r,.58);
 const hal=[1,.76,.39],ruby=[1,.096,.027];
 if(DAY&&!F.me){if(F.brake>.1&&dot(sub(eye,F.mc.slice(12,15)),F.mc.slice(4,7))<0)for(const e of [-1,1])mist(mv(F.mc,[e*.59,-2.09,.561]),ruby,.6,.5*F.brake)}
 else for(let e of F.me?[]:[-1,1]){
 if(t<5.04||!RT.intro&&dot(sub(eye,F.mc.slice(12,15)),F.mc.slice(4,7))>2.5)mist(mv(F.mc,[e*.645,1.996,.693]),hal,.76,.59);
 if((t>=19.56||!RT.intro)&&dot(sub(eye,F.mc.slice(12,15)),F.mc.slice(4,7))<0||RT.intro&&t>11.8&&t<13.54)mist(mv(F.mc,[e*.59,-2.09,.561]),ruby,.7,.32+.42*F.brake);
 if(RT.intro&&t>13.55&&t<16.32)mist(mv(F.mb,[e*.087,.876,.785]),hal,.49,.55);
 }
 if(t>19.56&&F.slot)mist(mv(F.mb,[0,-.91,.845]),ruby,.7,.72);
 for(const g of F.glow)mist(g.p,g.c,g.r,g.a,g.min,g.far)
 }
 ctx.globalCompositeOperation='source-over'
 }
 let fall=ctx.createRadialGradient(640,325,248,640,325,781);fall.addColorStop(0,'#090c1900');fall.addColorStop(1,DAY?DAY.vignette||'#02040c40':'#02040c93');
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
 const q=t-RT.fly,u=q-(RT.titleLate||0);if(u<5.05&&(!arrived||!RT.intro)){ // titleLate: a road whose story lays its own card over the start puts the place name after it
 ctx.globalAlpha=RT.intro?sm(.32,1.14,u)*(1-sm(4.31,4.99,u)):sm(.2,.8,u)*(1-sm(3.5,4.1,u));
 fill(0,380,720,320,grad(64,604,640,400,'#03070ec7','#00000000'));
 txt(RT.region,66,544,small,gold,'left',2.35);
 txt(RT.place,64,589,'italic 54px Georgia,serif',pearl);
 txt(RT.when,68,636,small,pearl,'left',1.7)
 }
 ctx.restore();
 if(q<.55)fill(0,0,1280,720,'rgba(0,0,0,'+(1-sm(0,.55,q))+')')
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
 if(RT.park){const b=RT.park;if(abs(S.s-b.from)<190)path([P(b.from,b.x[0]),P(b.from,b.x[1]),P(b.to,b.x[1]),P(b.to,b.x[0])],ice,0)}
 else if(abs(S.s-finish)<140)path([P(finish,-8),P(finish,8)],gold,4);
 for(const e of S.tr)if(abs(e.s-S.s)<120){const [u,v]=P(e.s,e.x);arc(u,v,4,'#0e0f15',0);arc(u,v,2.8,'#aab3c2',0)}
 for(const o of S.o)if(abs(o.s-S.s)<170){const [u,v]=P(o.s,o.x);arc(u,v,6,'#0e0f15',0);arc(u,v,4.5,RT.mode==='cruise'?ice:red,0)}
 ctx.rotate(S.yaw);path([[0,17],[8,38],[0,34],[-8,38],[0,17]],ink,3);path([[0,17],[8,38],[0,34],[-8,38]],'#ffdf78',0);ctx.restore()
}
// r-drive: the tachometer. Rev scale with the red band from the shift point and the limiter marked, the gear (M or A beside it), a row of
// shift lamps over the dial (gold, amber, red, then all flashing ice: change up now), the PERFECT / GOOD / EARLY / LATE flash of a manual
// shift or launch, and the engine temperature: a bar at the dial's left that only wakes when heat matters, a warning lamp on the face from
// 60%, ENGINE HOT from 72%, steam from 80% (steamFX) and OVERHEAT at the top. Before GO (pre, manual only) the launch window glows on the scale.
function tachSpec(S){
 if(!S.p)return GEARBOX.spec('e911');
 const B=BIKE.BK;return {idle:B.idle,light:B.shiftUp-1500,shift:B.shiftUp-300,limit:B.limit,launch:[B.launch-1000,B.launch+1400]}
}
let gearNote={at:-9,text:''};   // main.js: the box was changed (G), or E/Q was pressed in the automatic
// r-drive: the gearbox line on the result card, only after a race with manual shifts: perfect shifts out of all upshifts, the launch,
// the peak engine heat (and any overheats). One line between the standings and the keys.
function gearCard(S,y){
 if(!(S.ups>0))return;const pc=S.perfect||0,hm=round(clamp(S.heatMax||0)*100),parts=[['PERFECT SHIFTS  ',pc+' / '+S.ups,pc===S.ups?ice:pearl]];
 if(S.launchQ)parts.push(['LAUNCH  ',S.launchQ.replace(' LAUNCH',''),S.launchQ==='PERFECT LAUNCH'?ice:pearl]);
 parts.push(['PEAK HEAT  ',hm+'%'+(S.hotN?'   OVERHEATED '+(S.hotN>1?'×'+S.hotN:''):''),S.hotN?red:hm>72?'#ffb347':pearl]);
 ctx.font=small;let w=0;const L=parts.map(([k,v,c])=>{const kw=ctx.measureText(k).width+1.6*k.length,a=kw+ctx.measureText(v).width+v.length;w+=a+44;return [k,v,c,a,kw]});w-=44;
 let x=640-w/2;for(const [k,v,c,a,kw] of L){txt(k,x,y,small,gold,'left',1.6);txt(v,x+kw,y,small,c,'left',1);x+=a+44}
}
function dialHUD(S,pre=false){
 const E=tachSpec(S),top=S.p?Math.ceil((E.limit+1200)/2000)*2000:8000,step=S.p?500:200,major=S.p?2000:1000,man=GEARBOX.manual&&!mobile;
 const now=performance.now()/1000,rpm=clamp(S.rpm||0,0,top),blink=x=>sin(now*x*TAU)>0;
 ctx.save();ctx.translate(1125,573);ctx.lineCap='butt';const a=PI*.77,b=PI*2.23,ang=x=>mix(a,b,clamp(x/top));
 arc(0,0,111,'#070d18b9',0);arc(0,0,111,'#fff0ca76',1.6);arc(0,0,104,'#e5c78a44',1);
 // the red band from the shift point, the limiter a bright notch; the launch window before GO
 arc(0,0,98,'#ff594438',6,ang(E.shift),b);arc(0,0,98,'#ff5944d0',6,ang(E.limit-top*.004),ang(E.limit+top*.004));
 if(pre&&man)arc(0,0,98,rpm>=E.launch[0]&&rpm<=E.launch[1]?ice:'#b4edff80',6,ang(E.launch[0]),ang(E.launch[1]));
 arc(0,0,91,'#faecce30',7,a,b);
 const onLim=S.cut&&blink(9),hot=rpm>=E.shift;
 arc(0,0,91,S.fire>.2?ice:onLim?'#fff7df':hot?red:gold,7,a,ang(rpm));
 {const q=ang(rpm);path([[cos(q)*70,sin(q)*70],[cos(q)*102,sin(q)*102]],onLim?red:pearl,2.2)}
 for(let k=0;k<=top;k+=step){
  const q=ang(k),x=cos(q),y=sin(q),big=k%major===0,L=big?86:93,c=k>=E.shift?red:pearl;
  path([[x*100,y*100],[x*L,y*L]],c,big?2.8:1);
  if(big)txt(String(k/1000),74*x,74*y,'bold 13px Arial',c,'center')
 }
 txt(round(S.v*2.23694),-3,1,'italic 700 58px Arial',pearl,'center',-2);
 txt('MPH',0,40,small,'#ebdcbf','center',2.5);
 // the gear: bigger in manual, a pulse as it changes, red for a refused downshift
 const g=S.gear,deny=S.deny>0,pop=man&&S.shift>0?1.12:1;
 ctx.save();ctx.translate(0,-50);ctx.scale(pop,pop);txt(g,0,0,'italic bold '+(man?30:24)+'px Arial',deny&&blink(8)?red:man?paper:gold,'center');ctx.restore();
 txt(man?'M':'A',man?21:17,-42,'bold 10px Arial',man?ice:'#ebdcbf99','center',1);
 for(let j=0;j<16;j++)fill(-55+j*7,67,5,11,j<S.boost*16?ice:'#475366');
 txt('BOOST',0,91,'bold 11px Arial',ice,'center',2.2);
 // engine temperature lamp on the face
 const heat=S.heat||0;
 if(heat>.6||S.hot){const c=S.hot?blink(3)?red:'#5a1a14':heat>.85&&blink(2)?red:'#ffb347';ctx.save();ctx.translate(-56,20);
  fill(-1.5,-9,3,11,c);arc(0,4,4,c,0);for(const y of [-6,-2])fill(2.5,y,4,1.5,c);ctx.restore()}
 ctx.restore();
 // shift lamps over the dial: nine, filling from the first lamp to the shift point; all flash at the shift point
 {const n=9,x0=1125-4*14,y=444,f=clamp((rpm-E.light)/(E.shift-E.light)),lit=Math.ceil(f*7-.01),go=rpm>=E.shift&&!S.cut,cols=['#ffe6ac','#ffe6ac','#ffd27a','#ffb347','#ffb347','#ff8a3d','#ff5944','#ff5944','#ff5944'];
  fill(x0-11,y-8,n*14+8,16,'#070d18a8');
  for(let i=0;i<n;i++){const on=go?blink(10):S.cut?blink(14):i<lit||i>=7&&lit>=7&&f>=1;arc(x0+i*14,y,4.2,on?go?ice:cols[i]:'#2a3040',0);if(on)arc(x0+i*14,y,6.5,(go?'#b4edff':cols[i])+'38',0)}}
 // what the last manual shift or the launch was worth; then the temperature's warnings
 {const q=S.time-(S.sqAt??-9);let w=null,c=gold;
  if(S.hot){w='OVERHEAT';c=blink(2.5)?red:'#ffb39f'}
  else if(S.sq&&q>=0&&q<1.1){w=S.sq.includes(' ')||S.sq==='OVER-REV'||S.sq==='WHEELSPIN'||S.sq==='BOG'?S.sq:S.sq+' SHIFT';c=/PERFECT/.test(S.sq)?ice:/GOOD/.test(S.sq)?gold:'#ffb39f'}
  else if(heat>.72)w='ENGINE HOT';
  if(w){const al=S.hot||!S.sq||q>=1.1?1:sm(0,.06,q)*(1-sm(.75,1.1,q)),k=S.sq&&q<.2&&!S.hot?1+.25*(1-q/.2):1;
   ctx.save();ctx.globalAlpha=al;ctx.translate(1125,418);ctx.scale(k,k);ctx.shadowColor='#02020c';ctx.shadowBlur=6;txt(w,0,0,'italic bold 17px Arial',c,'center',2);ctx.restore()}}
 // the temperature bar wakes up only when heat matters
 {const al=S.hot?1:sm(.08,.22,heat);if(al>0){ctx.save();ctx.globalAlpha=al;const x=992,y0=512,H=124,c=S.hot?blink(3)?red:'#ff8a3d':heat>.72?'#ff8a3d':heat>.5?'#ffd27a':gold;
  fill(x-6,y0-6,16,H+12,'#070d18b9');ctx.strokeStyle='#fff0ca76';ctx.lineWidth=1;ctx.strokeRect(x-6,y0-6,16,H+12);
  fill(x-1,y0+H*(1-heat),6,H*heat,c);fill(x-3,y0+H*.28,10,1.5,'#ff5944c0');
  txt('TEMP',x+2,y0+H+18,'bold 10px Arial',S.hot?red:'#ebdcbf','center',1.6);ctx.restore()}}
 // the keys, under the dial: brighter for a few seconds after the race starts or the box is changed
 // (while a story prompt is up, E is the prompt's, not a shift: main.js actUp, and the hint says so)
 {const q=now-gearNote.at,note=!!gearNote.text&&q<2.2,act=man&&typeof actUp==='function'&&actUp(),al=note||act?1:man?S.time<8?.85:.35:pre?0:1-sm(6,8,S.time);
  if(al>0){ctx.save();ctx.globalAlpha=al;txt(note?gearNote.text:act?'Q  ▼     E  FOR THE PROMPT, NOT A SHIFT':man?'Q  ▼     E  ▲     G  AUTO':'G   MANUAL GEARS',1125,703,'bold 11px Arial',note||act?paper:'#ebdcbf','center',1.4);ctx.restore()}}
}
// steam from the engine (the 911's lid at the back, the bike's under the tank) from 80% heat; a plume when it is over. Soft grey puffs that
// rise, swell and trail behind (mist() is a glow, too thin for steam)
function steamFX(F,S,t){
 const hot=S.hot?1:sm(.8,1,S.heat||0);if(hot<=0||!F.mc)return;
 const n=S.hot?14:6,v=min(1,S.v/25),bike=!!S.p;
 for(let i=0;i<n;i++){
  const u=(t*(.75+.11*(i%5))+i/n)%1,j=i*2.39;
  const p=bike?[.14*sin(j),-.1-u*2.4*v,.8+u*1.2]:[.32*sin(j)+.1*sin(t*2.3+i),-1.7-u*(.6+3.2*v),1.02+u*(1.1+.25*sin(j))];
  const [x,y,,w]=mv(VP,mv(F.mc,p));if(w<.4)continue;
  const X=640*(1+x/w),Y=360*(1-y/w),R=min(220,360*focus*(.22+u*.95)/w),a=(S.hot?.42:.22)*hot*sm(0,.15,u)*(1-u)**1.3;
  if(a<.01||X<-R||X>1280+R||Y<-R||Y>720+R)continue;
  const g=ctx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(222,226,232,'+a+')');g.addColorStop(.55,'rgba(205,210,218,'+a*.5+')');g.addColorStop(1,'rgba(200,205,215,0)');
  fill(X-R,Y-R,2*R,2*R,g)}
}
function raceUI(S,t){
 ctx.save();
 fill(0,0,1280,138,grad(0,0,0,138,DAY?DAY.top||'#071a3c78':'#02060dc1','#03050a00'));
 ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 const race=RT.mode==='race';let city=RT.place;for(const [at,name] of RT.sections)if(S.s>=at)city=name;
 const far=d=>d>=1000?(d/1000).toFixed(1)+' km':round(d/10)*10+' m';
 if(race){
 const o=nextRival(S);
 txt('POS',45,43,small,gold,'left',2.4);txt(String(S.place),44,82,'italic bold 56px Arial',S.place===1?paper:pearl);ctx.font='italic bold 56px Arial';const pw=ctx.measureText(String(S.place)).width;   // r-feel: 1st, 2nd... and the field
 txt((['TH','ST','ND','RD'][S.place]||'TH'),48+pw,64,'italic bold 15px Arial',gold);txt('/ '+(S.o.length+1),50+pw,91,'italic bold 20px Arial','#e9dfd3');
 fill(140,40,1,59,'#fff0bd9f');
 txt(city,162,54,'italic bold 22px Arial',pearl);
 // r-feel: the gap to the next rival in seconds, the way a racer reads it (+ they are ahead), in a pill of its colour
 if(o){const ahead=o.s>S.s,g=abs(o.s-S.s)/max(12,ahead?S.v:o.v),c=ahead?'#ffb39f':ice,n=o.d.name.toUpperCase();ctx.font=small;const w=ctx.measureText(n).width;
  txt(n,163,89,small,gold,'left',1.4);fill(176+w,78,86,22,ahead?'#3a0d0a96':'#06223196');fill(176+w,78,2,22,c);txt((ahead?'+':'−')+g.toFixed(2)+' s',184+w,90,'italic bold 15px Arial',c,'left',.6)}
 txt('TIME',1230,42,small,gold,'right',2.55);txt(scoreTime(S.time),1233,82,'italic bold 38px Arial',pearl,'right');
 }else if(RT.mode==='timetrial'){
 const low=S.left<(RT.warn||20),c=low?S.left%1>.5||S.left>10?red:'#ffb39f':pearl;
 txt(city,46,54,'italic bold 22px Arial',pearl);txt(far(max(0,finish-S.s))+'  TO GO',47,89,small,gold,'left',1);
 txt('TIME LEFT',1230,42,small,low?red:gold,'right',2.55);txt(scoreTime(S.left),1233,82,'italic bold '+(low?round(40+5*pulse((S.left%1-1)*4)):38)+'px Arial',c,'right');
 }else{
 const left=max(0,(RT.park.from+RT.park.to)*.5-S.s);
 txt(RT.dest.toUpperCase(),46,50,'italic bold 24px Arial',pearl,'left',1);txt(left<12?'ARRIVED':far(left),47,86,'italic bold 22px Arial',gold);
 if(city!==RT.place)txt(city,1230,50,'italic bold 18px Arial','#e9dfd3','right');
 if(left<260)txt(S.inZone?'STOP HERE':'PULL IN AT THE MARKED BAY',640,58,'700 17px Arial',S.inZone?ice:pearl,'center',2)
 }
 if(RT.mode!=='cruise'){
 txt(round(clamp(S.s/finish)*100)+'%',640,39,'italic bold 19px Arial',pearl,'center',1.3);
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 fill(472,62,336,2,'#f0f0e992');fill(472,62,336*clamp(S.s/finish),2,gold);
 for(let p of [...RT.checkpoints,finish])fill(471+p/finish*336,59,2,8,pearl);
 for(const o of S.o)arc(472+336*clamp(o.s/finish),63,S.o.length>1?4:5,red,0);arc(472+336*clamp(S.s/finish),63,4,gold,0);
 }
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 if(!mobile){mapHUD(S);dialHUD(S)}
 else{txt(round(S.v*2.23694)+' MPH',638,115,big,pearl,'center');touchPanel()}
 if(typeof N2OFX==='object')N2OFX.draw(S,t);   // nitrous: the bottle, the streaks, a rival's shot (nitrous.js); nothing without nitrous
 if(S.damage>.35){fill(0,0,1280,720,'rgba(210,54,12,'+(S.damage*.11)+')')}
 if(S.fire>.2){ctx.globalAlpha=S.fire;fill(0,0,1280,720,grad(0,0,1280,0,'#78d2ff40','#99ccff00','#99ccff00','#99ccff00','#78d2ff40'))}
 ctx.restore()
}
function countdown(t){
 if(RT.mode==='cruise'||t<19.56||t>21.92)return;
 ctx.save();ctx.shadowColor='#000b';ctx.shadowBlur=15;
 const b=t<21?String(Math.ceil((21-t)*2.08333)):'GO';
 let q=t<21?((t-19.56)/.48)%1:(t-21)/.93;
 // r-feel: each count in a gold ring that closes round it; GO in ice, thrown wide with a streak either side
 if(b!=='GO'){ctx.globalAlpha=1-sm(.7,.99,q);arc(640,206,74,'#0a0f1c90',0);arc(640,206,74,'#fff0ca40',2);arc(640,206,74,gold,4,-PI/2,-PI/2+TAU*sm(0,.8,q));
  txt(b,640,210,'italic bold '+round(84+22*pulse(q*5))+'px Arial',paper,'center')}
 else{const k=sm(0,.25,q);ctx.globalAlpha=1-sm(.55,.99,q);fill(640-420*k,204,840*k,2,grad(220,0,1060,0,'#b4edff00',ice,'#b4edff00'));
  txt(b,640,206,'italic bold '+round(118+40*pulse(q*4))+'px Arial',ice,'center',6*k)}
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
 txt(RT.title,305,348,'bold 15px Arial',gold,'center',6.5);
 ctx.restore();
 label(125,452,RT.intro?'START   /   INTRO + RACE':'START',hover!==1,377);
 if(RT.intro)label(125,509,'RACE ONLY',hover===1,340);
 txt(mobile?'TAP TO BEGIN':'ENTER    Start       '+(RT.intro?'R    Race only       ':'')+'M    '+(muted?'Sound on':'Mute'),150,572,small,gold,'left',.56);
 fill(60,626,1160,1,'#eed09763');
 txt(mobile?'TOUCH CONTROLS    /    LANDSCAPE':'WASD  or  ARROWS   Drive        SHIFT   Boost        SPACE   '+(ME==='bike'?'Rear brake':'Slide')+'        G   '+(GEARBOX.manual?'Manual  (Q  E)':'Automatic')+'        C   Camera        P   Pause',63,663,'bold 15px Arial',pearl,'left',.24);
 txt(best?'BEST    '+scoreTime(best):(finish/1000).toFixed(2)+' KM      /      '+(RT.mode==='cruise'?'DRIVE':RT.mode==='timetrial'?'AGAINST THE CLOCK':RT.opponents.length<2?'1 V 1':RT.opponents.length+1+' RACERS'),1219,663,small,gold,'right',1.7);credit()
}
// a line for whoever has to be named, when a road packs something that asks for it (data.credit)
function credit(){if(data.credit)txt(data.credit,640,700,'11px Arial','#ffeacc9c','center',.3)}
const ordinal=n=>n+(['th','st','nd','rd'][n]||'th');
// heading and the line under it for every way a run can end: win, beaten, out of time, arrived
function verdict(S){
 const T=RT.title,m=round(S.delta*max(1,S.finalV||1)),o=S.o[S.rival],many=S.o.length>1;
 if(RT.mode==='timetrial')return S.won?[RT.winText||'Made it',T+'     /     '+scoreTime(S.time)+'     /     '+S.left.toFixed(1)+' S  TO SPARE']:[RT.failText||'Out of time',T+'     /     '+round(max(0,finish-S.s))+' M  SHORT'];
 if(RT.mode==='cruise')return [RT.winText||RT.dest,T+'     /     '+scoreTime(S.finishTime)];
 return [S.won?'Victory':many?ordinal(S.place):(o?o.d.name:'Rival')+' wins',T+'     /     '+scoreTime(S.finishTime)+'     /     '+m+' M  '+(S.won?'AHEAD':'BEHIND')+(many&&o?'  '+(S.won?'OF ':'')+o.d.name.toUpperCase():'')]
}
const STAND=new WeakMap;   // r-feel: the order at the line, kept while the card is up (cars still rolling to their places don't reshuffle it)
function standings(S,y){
 if(S.o.length<2)return;
 let list=STAND.get(S);if(!list){list=[...S.o.map(o=>[o.s,o.d.name]),[S.s,'Eli']].sort((a,b)=>b[0]-a[0]);STAND.set(S,list)}let w=0;ctx.font=small;
 const part=list.map(([,n],i)=>{const t=(i+1)+'  '+n.toUpperCase(),l=ctx.measureText(t).width+34;w+=l;return [t,l,n==='Eli']});
 let x=640-w*.5+17;for(const [t,l,me] of part){txt(t,x,y,small,me?gold:'#d8d2c6','left',.4);x+=l}
}
function result(S,video){
 let f=typeof FEEL==='object'?FEEL.resultAt(S.end):sm(.21,1.25,S.end);ctx.save();ctx.globalAlpha=f;   // r-feel: after the finish has been seen
 fill(0,0,1280,720,grad(0,0,0,720,'#030816a2','#040614ea','#01030cdc'));
 crest(640,141,1.16);txt('THE 13TH SIGN',641,259,'32px Georgia,serif',paper,'center',6.4);
 fill(370,308,540,1,grad(370,0,910,0,'#feeac100',gold,'#feeac100'));
 const [head,line]=verdict(S);txt(head,640,381,'italic '+(head.length>20?50:head.length>13?62:82)+'px Georgia,serif',pearl,'center');
 txt(line,640,475,'bold 17px Arial',gold,'center',1.5);standings(S,530);gearCard(S,570);
 if(video){txt((RT.store==='xiii.ridge.gate'?'N O V E M B E R':'O C T O B E R')+'    /    2 0 0 6',640,612,'14px Georgia',pearl,'center',2)}
 else txt(mobile?RT.mode==='race'?'TAP TO RACE AGAIN':'TAP TO DRIVE AGAIN':RT.mode!=='race'?'ENTER   '+(S.fail?'Try again':'Drive again')+'                 ESC   Title screen':typeof FEEL==='object'&&FEEL.replay&&FEEL.replay.can(S)?'ENTER   Race again            R   Replay            ESC   Title screen':'ENTER   Race again                 ESC   Title screen',640,611,'bold 17px Arial',pearl,'center',1.5);
 credit();ctx.restore()
}
// Split readout: fades in under the progress bar for a moment at each section mark. Only drawn when the live loop has recorded splits.
function splitHUD(S,t){
 let n=S.splits.length,p=S.splits[n-1];if(!p)return;
 let q=t-p.at,a=sm(0,.22,q)*(1-sm(2.5,3.1,q));if(a<=0)return;
 ctx.save();ctx.globalAlpha=a;ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
 txt((RT.mode==='timetrial'&&p.plus?'CHECKPOINT  ':'SPLIT  ')+n+' / '+RT.checkpoints.length,632,92,small,gold,'right',2.2);txt(scoreTime(p.time),648,92,'italic bold 19px Arial',pearl,'left',.6);
 if(p.name)txt(p.name.toUpperCase()+'   '+(p.gap>0?'+':'−')+abs(p.gap).toFixed(2)+' s',640,116,small,p.gap>0?'#ffb39f':ice,'center',1.6);
 if(p.plus)txt('+'+p.plus+' s',640,124,'italic bold 30px Arial',ice,'center',1);
 ctx.restore()
}
// Hand-off ending (only with #next=...): letterbox, a caption instead of the full result card, then black.
// In the Friday run the next page takes over without black (Sign13.join): no fade, and no result card while it loads.
const joinOut=()=>!!(window.Sign13&&Sign13.join&&Sign13.join.on&&Sign13.mission&&(Sign13.mission.here||Sign13.transitioning));
function parkCard(S){
 if(S.end>PARK.go+2.5&&!(leaving&&joinOut())){result(S,false);return}
 let e=S.end,a=sm(.35,1.15,e)*(1-sm(3.6,4.15,e)),b=round(32*sm(.2,1.3,e));
 ctx.save();fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');
 ctx.globalAlpha=a;fill(0,380,720,320,grad(64,604,640,400,'#03070ec7','#00000000'));
 const [head,line]=verdict(S),part=line.split('     /     ');
 txt(part.slice(0,2).join('    /    '),66,544,small,gold,'left',2.35);txt(head,64,589,'italic 54px Georgia,serif',pearl);if(part[2])txt(part[2],68,636,small,pearl,'left',1.7);
 ctx.restore();
 if(!joinOut())fill(0,0,1280,720,'rgba(2,2,4,'+sm(PARK.fade,PARK.fade+.95,e)+')')
}
function paint(t,S=r,view=cam,mode='play',video=false){
 let F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);
 if(t>=21&&!F.phone&&mode!=='menu')steamFX(F,S,t);   // r-drive: an engine that is too hot steams
 if(mode==='menu'){home();return}
 if(t<21)movie(t);   // skip-race: the "ESC  Skip" corner is drawn by main.js skipHint(), for every scene that can be skipped
 if(t>=21&&!S.end){raceUI(S,t);if(S.splits&&!video)splitHUD(S,t)}
 countdown(t);
 if(typeof FEEL==='object')FEEL.hud(t,S,video);   // r-feel: callouts, slipstream, wrong way, photo finish, the finish banner
 if(t>=RT.t0&&t<21&&mobile)touchPanel();
 if(t>=RT.t0&&t<21&&!mobile&&!video&&GEARBOX.manual&&RT.mode!=='cruise')dialHUD(S,true);   // r-drive: rev it into the launch window
 if(!video&&!mobile&&t>19.55&&!S.end&&S.s<15&&S.v<18){
 desk();txt('HOLD  W  OR  ↑  TO ACCELERATE',640,633,'700 17px Arial',pearl,'center',2);ctx.restore()
 }
 if(S.end){if(S.park&&!video&&!(S.fail&&!RT.failGo))parkCard(S);else result(S,video)}
 if(recT>0&&!video&&S===r)fill(0,0,1280,720,'rgba(2,2,4,'+(recT>.48?sm(.9,.56,recT):sm(0,.4,recT))+')');
 if(muted&&!video)txt('MUTED',640,694,small,pearl,'center',2);
 if(paused){
 if(window.Pause13&&Pause13.on){fill(0,0,1280,720,'#0307158a')}else{   // pause: systems/pause13.js draws the menu over the race; the old card stays for a page without it
 fill(0,0,1280,720,'#030715ce');crest(640,221,1.08);
 txt('Paused',640,348,'italic 64px Georgia',pearl,'center');txt(mobile?'Tap to resume':'P    Resume        R    Restart        Esc    Title screen        M    Audio',640,451,'bold 18px Arial',paper,'center',1);
 if(!mobile)txt('WASD / Arrows   Drive         Shift   Boost         Space   '+(ME==='bike'?'Rear brake':'Slide')+'         C   Camera',640,531,'16px Arial',pearl,'center');
 if(!mobile)txt('G   Gearbox:  '+(GEARBOX.manual?'MANUAL      Q  down     E  up':'AUTOMATIC'),640,496,'16px Arial',GEARBOX.manual?ice:gold,'center',1);   // r-drive
 if(!mobile&&FEAT.recover&&FEAT.recoverKey==='KeyR')txt('R  while driving   Back on the road',640,567,'16px Arial','#e6dacbb8','center');
 if(padSeen)txt('GAMEPAD      RT  Gas      LT  Brake      A  Slide      X'+(GEARBOX.manual?'':' / RB')+'  Boost      '+(GEARBOX.manual?'LB / RB  Gears      ':'')+'Y  Camera (paused: gearbox)      Back  Reset      Start  Resume',640,612,'15px Arial',gold,'center')
 }
 }
}

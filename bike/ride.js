// ---------- The ride: player on the Ducati, rivals, cameras ----------
// mode 'race': Vera on her 996 and the 911 as AI rivals. mode 'free': the road to yourself.
const kSmooth=s=>(heading(s+9)-heading(s-9))/18;
function profile(alat,brake,vtop){
 const P=[];for(let s=0;s<2700;s++)P.push(min(vtop,sqrt(alat/max(1e-5,abs(kSmooth(s))))));
 for(let s=2698;s>=0;s--)P[s]=min(P[s],sqrt(P[s+1]**2+2*brake));return P
}
const PROF={bike:profile(10.2,8.5,70),car:profile(11.2,9.5,66)};
function rival(kind,s,x){
 const b=kind==='bike';
 return {kind,s,x,x0:x,v:0,yaw:0,lean:0,brake:0,tuck:0,dist:0,acc:0,side:0,hole:b?.7:1,prof:PROF[kind],amax:b?7.4:5.2,pw:b?280:104,cd:b?.0008:.00029,
  skill:b?.88:.87,phase:b?1:3.3,len:b?1.05:2.25,wid:b?.42:.88,lim:b?4:3.55,name:b?'VERA':'911'}
}
function fresh(mode='race'){
 return {mode,p:bikeFresh(0,.2),ai:mode==='race'?[rival('bike',.6,2.6),rival('car',.3,-2.5)]:[],time:0,end:0,won:false,place:1,finishTime:0,delta:0,
  topV:0,maxLean:0,maxWheelie:0,first:''}
}
let r=fresh(),cam=0,action={},clock=0,phase='menu',best=0,camFree=null;
function aiStep(o,h,S){
 const p=S.p,i=clamp(floor(o.s),0,2698);
 let target=o.prof[i]*o.skill*(1+clamp((p.s-o.s)*.0018,-.15,.07));   // rubber band: waits a little, chases a little
 if(S.end)target=0;
 const acc=o.v<target?min(o.amax,o.pw/max(o.v,6))-o.cd*o.v*o.v:max(S.end?-5:-10,(target-o.v)*5);
 o.acc=ease(o.acc,acc,6,h);o.v=max(0,o.v+acc*h);
 o.brake=ease(o.brake,acc<-2?1:0,8,h);
 const bc=kSmooth(o.s+6);
 let aim=mix(o.x0,.9*sin(.017*o.s+o.phase)+.5*cos(.029*o.s+o.phase)+clamp(bc*250,-2.1,2.1),sm(10,70,o.s));
 for(const q of [p,...S.ai])if(q!==o){
  const d=q.s-o.s,w=o.wid+(q.wid||.42)+.9;
  if(abs(d)<12&&abs(aim-q.x)<w)aim=q.x+(o.x<q.x?-w:w)
 }
 const x0=o.x;o.x=ease(o.x,clamp(aim,-o.lim,o.lim),2.3,h);
 const y0=o.yaw;o.yaw=ease(o.yaw,atan2((o.x-x0)/h,max(5,o.v)),7,h);
 const rate=o.v*bc+(o.yaw-y0)/h;
 o.lean=ease(o.lean,clamp(atan(o.v*rate/G0),-.89,.89),6,h);
 o.tuck=ease(o.tuck,o.v>30&&acc>.5&&abs(o.lean)<.3?1:0,3,h);
 o.s+=o.v*h;o.dist+=o.v*h
}
function rideStep(S,h,a){
 const p=S.p;
 if(S.end>0){S.end+=h;a={brake:p.v>3?.55:0}}else S.time+=h;
 bikeStep(p,h,a,S.ai);
 for(const o of S.ai){
  aiStep(o,h,S);
  // contact: the bike is the light one
  const d=p.s-o.s,dx=bikeContact(p)-o.x,w=o.wid+.38;
  if(abs(d)<o.len+1&&abs(dx)<w&&!p.crash){
   const side=sign(dx)||1,closing=d<0?p.v-o.v:o.v-p.v;
   p.x+=side*(w-abs(dx));o.x-=side*.1;p.e=clamp(p.e+side*.02,-.2,.2);
   if(p.hit<=0){p.v=mix(p.v,o.v,.3);p.hit=1;p.slideR=min(.6,p.slideR+.25*sm(.3,.8,abs(p.lean)));if(closing>13)bikeCrash(p)}
  }
 }
 if(!p.crash){S.topV=max(S.topV,p.v);S.maxLean=max(S.maxLean,abs(p.lean));S.maxWheelie=max(S.maxWheelie,p.pitch)}
 if(!S.end){
  const lead=S.ai.reduce((m,o)=>o.s>m.s?o:m,p);
  if(lead.s>=finish){
   S.finishTime=S.time;S.won=lead===p;S.first=lead===p?'YOU':lead.name;S.place=1+S.ai.filter(o=>o.s>p.s).length;
   const gap=S.won?p.s-max(-1e9,...S.ai.map(o=>o.s)):lead.s-p.s;S.delta=S.ai.length?gap:0;S.end=.001
  }
 }
}
// What the vehicles look like this frame
function sceneOf(t,S,cameraMode){
 const p=S.p,racing=t>=21,xc=bikeContact(p);
 const leanV=p.lean+sign(p.lean)*(.1*min(1,p.slideF)+.06*min(1,p.slideR));
 const still=1-sm(.3,2.5,p.v);
 const side=sign(p.lean)*sm(.17,.8,abs(p.lean))*(p.crash?0:1);
 const me={kind:'bike',s:p.s,x:xc,yaw:p.e+p.drift,root:surface(p.s,xc,p.e+p.drift),brake:max(p.fb,p.rb)>.05?1:0,
  paint:[.33,.35,.38,1],tint:[.07,.07,.085,1],hide:new Set(cameraMode===2?[...HEAD_IDS]:[38,39]),
  pose:{tuck:p.tuck,up:clamp(p.fb*1.3)*sm(6,20,p.v),side,lean:leanV,look:clamp(p.lean*.5+p.kap*9,-.5,.5),foot:still,wind:sm(2,28,p.v),t,wheelie:sm(0,.3,p.pitch)}};
 me.M=bikePose({lean:leanV,pitch:p.pitch,stoppie:p.stoppie,dive:p.dive-.5*p.land,steer:clamp(atan(BK.L*p.kap)*1.2-.03*p.leanV*sm(4,18,p.v),-.5,.5),dist:p.odo},riderPose(me.pose));
 const list=[me];
 for(const o of S.ai){
  const v={kind:o.kind,s:o.s,x:o.x,yaw:o.yaw,root:surface(o.s,o.x,o.yaw),brake:o.brake>.4?1:0,steer:clamp(kSmooth(o.s)*95+o.yaw*2.2,-1,1),dist:o.dist,o};
  if(o.kind==='bike'){
   const sd=sign(o.lean)*sm(.17,.8,abs(o.lean));
   v.M=bikePose({lean:o.lean,pitch:0,stoppie:0,dive:clamp(-o.acc/12,-.5,1),steer:0,dist:o.dist},
    riderPose({tuck:o.tuck,up:o.brake*sm(6,20,o.v),side:sd,lean:o.lean,look:clamp(o.lean*.5,-.5,.5),foot:1-sm(.3,2.5,o.v),wind:sm(2,28,o.v),t}))
  }
  list.push(v)
 }
 return list
}
function take(t,S=r,cameraMode=cam){
 const p=S.p,list=sceneOf(t,S,cameraMode),me=list[0];
 const s=p.s,x=p.x,e=p.e,v=p.v,lean=me.pose.lean,sl=sin(lean);
 const shake=(p.hit*.05+p.land*.03+.012*min(1,p.slideF+p.slideR))*sin(t*83)+(p.crash?.04*sin(t*61):0);
 if(t<0){
  // title: slow drift around the parked bike
  const a=.95+.22*sin(t*.31),d=3.7;
  camera(add(at(0,.2),[d*sin(a)-1.2,d*cos(a)+.6,.84+.1*sin(t*.2)]),add(at(0,.2),[-1.25,.5,.66]),36)
 }else{
  const extra=1-sm(19.56,21,t);                // countdown: the camera settles in from the side
  const hd=heading(s+15)-heading(s);
  let pos,look,f,bank,near=.24;
  if(cameraMode===1){
   // close and low, off the tail unit
   pos=at(s-3.5-.006*v,x-1.05*e+.5*sl-.55*hd,1.12-.22*abs(sl)+shake);look=at(s+9,x+e*1.3+.9*sl+.4*hd,.42);f=54+v*.12+3*p.tuck;bank=-.6*lean;near=.12
  }else if(cameraMode===2){
   // helmet: the eye rides in the rider's head and banks most of the way with the bike
   const M=me.M,head=mm(me.root,mm(M[21],mm(M[22],M[33])));
   // (set a little behind the eyes so the screen and mirrors frame the bottom of the picture)
   pos=mv(head,[0,-.2+.1*p.tuck,.06]).slice(0,3);
   const yaw=me.pose.look;
   look=add(at(s+24,x+24*tan(clamp(e+p.drift*.5,-.6,.6))+13*tan(yaw),-3.3+2.2*p.tuck+3.2*sin(p.pitch)),[0,0,shake]);
   f=74+v*.07;bank=-.65*lean;near=.06
  }else{
   const behind=5.5+.02*v-.5*p.tuck;
   pos=at(s-behind,x-1.25*e+.55*sl-.9*hd-2.6*extra,1.95+.004*v-.3*abs(sl)-.7*extra+shake);
   look=at(s+7,x*.86+e*1.1+.55*sl,.42+.4*extra);f=46+v*.12+3*p.tuck;bank=-.4*lean
  }
  camera(pos,look,f,bank,near)
 }
 if(camFree)camera(...camFree(at(s,me.x),heading(s)+me.yaw));
 gl.viewport(0,0,scene.width,scene.height);gl.clearColor(.025,.03,.063,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const slot=k=>{const q=list.find((q,i)=>i&&q.kind===k);return q?[q.x,q.s,q.yaw,1]:[0,-9999,0,0]};
 drawEnvironment(s,[me.x,me.s,me.yaw,1],slot('bike'),slot('car'),me.brake);
 drawVehicles(list);
 return {s,list,me}
}
async function setup(){
 await Promise.all(Object.entries(data.images).map(async([k,s])=>{let im=new Image;im.src=s;await im.decode();
 if(k==='forest'){
 let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let g=c.getContext('2d');g.drawImage(im,0,0);let v=g.getImageData(0,0,c.width,c.height),b=v.data;
 for(let i=0;i<b.length;i+=4){let spill=min(b[i],b[i+2])-b[i+1];if(spill>53){b[i]=18;b[i+1]=28;b[i+2]=22;b[i+3]=0}else if(spill>13){b[i]-=spill;b[i+2]-=spill}}
 g.putImageData(v,0,0);im=c}
 texture(k,im,!['actors','academy','forest','hero'].includes(k))}));
 data.images=null;meshes();signs();buildRoad();statusEl.style.display='none';window.ready=true;
 if(!testing)run()
}setup().catch(e=>{console.error(e.stack);statusEl.textContent=e.message})

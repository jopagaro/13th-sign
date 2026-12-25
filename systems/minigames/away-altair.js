// ---------- The valet run outside Altair (activities-away, 24 Dec 2026; spec §4 #6; Away13 in ./away.js) ----------
// Packed after night.js and reactions.js (altair-one/build.py): director, S (the street), street (its env), active, $S, tip are in reach. Friday 11:20-11:57 PM,
// steps altair-street and altair (when he is back out on Marlowe Street); the clock never moves.
// Marco at the door: the valet has gone for cigarettes, a guest's black car has to go round the block into the garage before she comes out. Eli takes
// the black town car from the kerb behind the Porsche, drives it up Marlowe Street to the corner, right into the cross street and in at the valets' ramp
// in the bank's side wall (altair-street/street.js: "the garage under the block"), existing road only. Gently: a touch on a kerb or a parked car is a
// scratch, over 20 mph is showing off. He gets out and walks back down to the door, where she has come out. Clean: her twenty and her line
// (play-err-valet-tip), and the Altair set's regard. A scratch: no tip, she looks at the wing, he still parked it.
// Map rule (lead, round 2): the ramp is new geography, so it is behind Sign13Data.playFlags.valetRamp (street.js RAMP, off by default). With it off
// her car goes to the nearest existing space instead: up to the corner, turn round in the cross street, and park at the kerb across from the
// door (the gap on the west side between the grey SUV and the bronze town car, y 17.4-30.8). Same reward, same rules.
// The street (S) is made after load, so all of this waits for the director's first step with it there.
{const AW=window.Away13,RI=window.Interact13;
 if(AW&&RI&&typeof director!=='undefined'){const stepA=director.step;let ready=0;director.step=function(dt){stepA.call(this,dt);if(!ready&&typeof S!=='undefined'&&S&&S.VEH&&typeof street!=='undefined'&&street){ready=1;try{valet()}catch(e){console.error('away-altair',e)}}};
 function valet(){
  const ID='valet',VEH=S.VEH,FA=10.5,KH=S.KH||.15,G0=FA+12.55,G1=FA+17.05,
        RAMP=!!S.RAMP,BAY=[-6.0,17.9,-2.9,30.5],
        CAR=VEH.find(v=>v.mesh==='towncar'&&Math.abs(v.x-4.52)<.2&&Math.abs(v.y-31.6)<.2),CI=VEH.indexOf(CAR),
        st=()=>AW.state(ID),k=()=>AW.k(ID),dlg=id=>((window.Sign13Data||{}).dialogue||{})[id],{sin,cos,abs,min,max,hypot,atan2,PI,exp}=Math;
  if(CAR){
   const HOME={x:CAR.x,y:CAR.y,h:CAR.h},L2=(CAR.sy||2.775),W2=(CAR.sx||.975);
   const R={on:0,drive:0,v:0,steer:0,faults:0,quick:0,parked:0,eUsed:1,cam:null,guest:null,valet:null,hint:0,sound:0,box:null};
   window.__awayValet=R;R.car=CAR;R.hits=(x,y,h)=>hits(x,y,h);
   const fwd=h=>[sin(h),cos(h)],left=h=>[-cos(h),sin(h)];
   const door=()=>{const f=fwd(CAR.h),l=left(CAR.h);return [CAR.x+l[0]*1.3+f[0]*.35,CAR.y+l[1]*1.3+f[1]*.35]};
   // where a car may be: Marlowe Street kerb to kerb, the cross street, the ramp's apron
   const drv=(x,y)=>(abs(x)<=5.75&&y>-20&&y<64.3)||(!RAMP&&x>=-6.0&&x<0&&y>17.5&&y<30.7)||   // the body may hang over the kerb in the space, as a parked car's does
     (y>=63.9&&y<=75.8&&x>-29&&x<29)||(RAMP&&x>G0&&x<G1&&y>51.5&&y<64.4);
   const inRamp=(x,y)=>RAMP&&x>G0&&x<G1&&y<64.4,inBay=(x,y)=>x>BAY[0]&&x<BAY[2]&&y>BAY[1]&&y<BAY[3];
   function corners(x,y,h,ex=0){const f=fwd(h),l=left(h),a=L2+ex,b=W2+ex,o=[];for(const [p,q] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]])o.push([x+f[0]*a*p+l[0]*b*q,y+f[1]*a*p+l[1]*b*q]);return o}
   function hits(x,y,h){const C=corners(x,y,h);if(C.some(([a,b])=>!drv(a,b)))return 'kerb';
    for(const v of VEH){if(v===CAR)continue;if(abs(v.x-x)>8||abs(v.y-y)>8)continue;const sx=v.sx,sy=v.sy;if(C.some(([a,b])=>abs(a-v.x)<sx&&abs(b-v.y)<sy))return 'car';
     // their corners in ours
     const f=fwd(h),l=left(h);for(const [p,q] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const dx=v.x+sx*p-x,dy=v.y+sy*q-y,u=dx*f[0]+dy*f[1],w=dx*l[0]+dy*l[1];if(abs(u)<L2&&abs(w)<W2)return 'car'}}
    return null}
   function place(){const c=cos(CAR.h),s=sin(CAR.h),z=inRamp(CAR.x,CAR.y)?KH:0;CAR.z=(CAR.z??0)+(z-(CAR.z??0))*.25;CAR.model=new Float32Array([c,-s,0,0, s,c,0,0, 0,0,1,0, CAR.x,CAR.y,CAR.z,1]);
    if(S.VBv&&CI>=0){const side=abs(s)>.7;S.VBv[CI*4]=CAR.x;S.VBv[CI*4+1]=CAR.y;S.VBv[CI*4+2]=side?L2:W2;S.VBv[CI*4+3]=side?W2:L2}}
   const homeBox=()=>S.BOXES.findIndex(b=>abs(b[0]-(HOME.x-W2-.22))<.02&&abs(b[1]-(HOME.y-L2-.22))<.02);
   const say=(t,sub)=>AW.ui.toast(t,sub);
   const obj=t=>{try{$S.mission.objective(t)}catch(e){}};
   const stepObj=()=>{try{const s=$S.mission.step();obj(typeof s.objective==='function'?s.objective($S):s.objective||'')}catch(e){}};
   const snd=()=>window.Sound13;
   // the people: the valet is out for cigarettes while the job is on; the guest comes out of the door when her car is in
   const who=(x,y)=>S.npcs.filter(n=>!n.who&&!n.mate).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0]||null;
   function begin(){R.on=1;R.valet=who(6.55,33.2);if(R.valet&&hypot(R.valet.x-6.55,R.valet.y-33.2)<.6)R.valet.off=1;else R.valet=null;
    // a way for him on foot from the corner to the ramp and back (the cross street's south side, the apron)
    if(!R.areas&&RAMP){R.areas=1;S.AREAS.push([5.0,61,G1-.15,70.5],[G0+.15,57.6,G1-.15,64.6])}
    obj('Her car \u00b7 the black town car behind the Porsche, the driver\u2019s door');AW.ui.hint('Her car \u00b7 the black one behind the Porsche')}
   function getIn(){const b=homeBox();if(b>=0)S.BOXES.splice(b,1);if(R.box){const i=S.BOXES.indexOf(R.box);if(i>=0)S.BOXES.splice(i,1);R.box=null}
    R.drive=1;R.v=0;R.steer=0;R.eUsed=1;S.state='valet';try{S.$('goal').textContent='';S.$('prompt').style.opacity=0}catch(e){}S.player.off=1;S.player.vx=S.player.vy=0;R.cam=null;
    const s=snd();if(s&&s.vehicle){try{s.vehicle.use('flat6');s.vehicle.level(.42,.4);R.sound=1}catch(e){}}if(s&&s.door)try{s.door('close',{gain:.8})}catch(e){}
    obj(RAMP?'Up Marlowe Street to the corner, right, and in at the garage ramp':'Up to the corner, turn round, and park her across from the door');AW.ui.hint('S  back up \u00b7 W  go \u00b7 A / D  steer \u00b7 gently');R.hint=3}
   function getOut(){R.drive=0;const p=S.player,[dx,dy]=door();p.x=dx;p.y=dy;p.h=CAR.h+PI/2;p.vx=p.vy=0;p.z=S.gz?S.gz(dx,dy):KH;p.off=0;S.state='play';R.parked=1;
    const C=S.cam;S.cam={camX:p.x,camY:p.y,camZ:p.z,camYaw:CAR.h+PI,camPitch:.12,since:9};
    R.box=[CAR.x-(abs(sin(CAR.h))>.7?L2:W2)-.2,CAR.y-(abs(sin(CAR.h))>.7?W2:L2)-.2,CAR.x+(abs(sin(CAR.h))>.7?L2:W2)+.2,CAR.y+(abs(sin(CAR.h))>.7?W2:L2)+.2];S.BOXES.push(R.box);
    const s=snd();if(s&&s.vehicle&&R.sound){try{s.vehicle.update({rpm:0,throttle:0});s.vehicle.level(0,.15)}catch(e){}R.sound=0}if(s&&s.door)try{s.door('close',{gain:.9})}catch(e){}
    AW.ui.hint('');AW.step(ID);
    // she is out: at the door, where the line was
    const g=who(9.0,22.55);if(g&&hypot(g.x-9,g.y-22.55)<.8){R.guest=g;R.g0={x:g.x,y:g.y,h:g.h,clip:g.clip};Object.assign(g,{x:10.3,y:26.15,h:-PI/2,clip:'stand',still:1})}
    obj('Back to Altair\u2019s door \u00b7 she\u2019s out');say(R.faults?'Parked. Mostly.':'Parked',RAMP?'The valets\u2019 garage':'Across from the door')}
   function handOver(){R.on=0;AW.ui.clear();const clean=!R.faults;
    const talk=clean&&dlg('play-err-valet-tip')?$S.dialogue.play('play-err-valet-tip'):Promise.resolve();
    return talk.then(()=>{AW.finish(ID);if(clean){AW.pay({cash:20,rep:3,with:'altair',why:'The valet run'});AW.paid('+$20','The guest, for the valet')}else{AW.pay({set:{'valet.scratch':R.faults}});say('No tip','She looked at the wing')}
     if(R.valet)R.valet.off=0;stepObj()})}
   // ---- the spots
   const firstLine=id=>{const L=dlg(id),l=L&&L.find(x=>x.text);return l?{who:l.who,text:l.text}:'\u2026'};
   RI.add([
    {id:'away-valet-ask',scene:'street',person:'doorman',r:1.9,label:'Marco',when:()=>AW.can(ID),lines:[firstLine('play-err-valet-ask')],use:()=>AW.ask(ID).then(ok=>{if(ok)begin()})},
    {id:'away-valet-car',scene:'street',at:door(),r:1.35,label:'Her car \u00b7 get in',when:()=>st()==='taken'&&k()===0&&!R.drive&&!R.parked,lines:['Black, quiet, smells of somebody else\u2019s perfume. The seat is set for a smaller person.'],use:()=>{R.on=1;setTimeout(getIn,350)}},
    {id:'away-valet-guest',scene:'street',at:[10.3,26.15],r:2.0,label:'The guest',when:()=>st()==='taken'&&k()===1,lines:['Her ticket, her keys. I hold them out like I do this.'],use:()=>handOver()}]);
   // ask before the doorman's own reactions (Interact13 keeps the first of two equal spots)
   {const sp=RI.spots,i=sp.findIndex(s=>s.id==='away-valet-ask');if(i>0)sp.unshift(sp.splice(i,1)[0])}
   // ---- driving her car: a small car of its own (no racing physics here), on the street's own road
   function drive(dt){const K=S.keys,busy=$S.busy;let th=busy?0:(K.KeyW||K.ArrowUp?1:0),br=busy?0:(K.KeyS||K.ArrowDown?1:0),sr=busy?0:((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0));
    const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(g&&!busy){const ax=v=>abs(v||0)<.15?0:v;sr+=ax(g.axes[0]);th=max(th,g.buttons[7]?g.buttons[7].value:0);br=max(br,g.buttons[6]?g.buttons[6].value:0)}
    let v=R.v;if(th)v+=(v<0?7:2.6)*th*dt;if(br)v-=(v>0?7.5:2.2)*br*dt;if(!th&&!br)v-=Math.sign(v)*min(abs(v),.9*dt);v=max(-3,min(12.5,v));
    R.steer+=(max(-1,min(1,sr))*.7-R.steer)*(1-exp(-6*dt));
    const yaw=v*Math.tan(R.steer)/3.05,h1=CAR.h+yaw*dt,f0=fwd(CAR.h),f=fwd(h1),rx=CAR.x-f0[0]*1.5+f[0]*v*dt,ry=CAR.y-f0[1]*1.5+f[1]*v*dt,x1=rx+f[0]*1.5,y1=ry+f[1]*1.5,   // about the rear axle, as a car turns
     hit=abs(v)>.02?hits(x1,y1,h1):null;
    if(hit){if(abs(v)>.8){R.faults++;(R.log=R.log||[]).push(hit+' '+x1.toFixed(1)+','+y1.toFixed(1)+','+h1.toFixed(2));say(hit==='car'?'A scratch \u00b7 a parked car':'A scratch \u00b7 the kerb','Her car');const s=snd();if(s&&s.door)try{s.door('close',{gain:.5})}catch(e){}}R.v=-v*.15}
    else{CAR.x=x1;CAR.y=y1;CAR.h=h1;R.v=v}
    if(abs(R.v)>8.95&&!R.quick){R.quick=1;R.faults++;say('Too quick \u00b7 over 20 mph','Her car')}
    if(abs(R.v)<7.5)R.quick=0;
    place();
    // the camera's target and the people's sense of where he is go with the car
    const p=S.player;p.x=CAR.x;p.y=CAR.y;p.vx=p.vy=0;
    const s=snd();if(s&&s.vehicle&&R.sound)try{s.vehicle.update({rpm:750+abs(R.v)*260+th*500,throttle:th,load:th*.6,gear:R.v<0?-1:1,speed:abs(R.v),slip:0,wet:.4})}catch(e){}
    // in, straight and stopped: leave it
    const C=corners(CAR.x,CAR.y,CAR.h),inside=RAMP?C.every(([a,b])=>inRamp(a,b)&&b<63.95):C.every(([a,b])=>inBay(a,b))&&abs(sin(CAR.h))<.3,ok=inside&&abs(R.v)<.35;
    if(!RAMP&&CAR.y>58)R.turned=1;
    if((R.hint-=dt)<=0){R.hint=.25;AW.ui.hint(ok?'E \u00b7 leave it here':(Math.round(abs(R.v)*2.237))+' mph \u00b7 '+(RAMP?(CAR.y<61&&!inRamp(CAR.x,CAR.y)?'up to the corner, then right':'in at the ramp, in the bank\u2019s side'):(!R.turned?'up to the corner, turn round':'the space across from the door, at the kerb')))}
    if(!K.KeyE)R.eUsed=0;else if(!R.eUsed&&ok){R.eUsed=1;R.v=0;getOut()}}
   function chase(){const f=fwd(CAR.h),want={eye:[CAR.x-f[0]*7.2,CAR.y-f[1]*7.2,2.5+(CAR.z||0)],at:[CAR.x+f[0]*3.5,CAR.y+f[1]*3.5,.95+(CAR.z||0)]};
    if(!R.cam)R.cam={eye:want.eye.slice(),at:want.at.slice()};else for(const q of ['eye','at'])for(let i=0;i<3;i++)R.cam[q][i]+=(want[q][i]-R.cam[q][i])*.09;
    return {eye:R.cam.eye.slice(),at:R.cam.at.slice(),fov:.95}}
   const cam0=S.camera;S.camera=function(){return R.drive?chase():cam0.apply(this,arguments)};
   const step0=director.step;let last=0;
   director.step=function(dt){step0.call(this,dt);if(R.drive&&active===street)drive(dt);
    // on the way back from the garage, out of the club's cast: if the step moved on in the middle (he went in), the job waits where it is
    if(st()!=='taken'&&R.on&&!R.drive){R.on=0;AW.ui.clear();if(R.valet)R.valet.off=0}};
   place()}}}}

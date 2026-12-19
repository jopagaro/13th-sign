function fresh(){return {s:0,x:-1.37,v:0,yaw:0,roll:0,vel:0,turn:0,b:-.14,bx:1.25,bv:0,by:0,lean:0,boost:1,fire:0,time:0,brake:0,gear:1,rpm:1050,shift:0,damage:0,skid:0,end:0,won:false,finishTime:0,delta:0}}
let r=fresh(),cam=0,action={},clock=0,phase='menu',best=0;
const chaseDist=6.58;
function raceStep(r,h,a){
 let {s,x,b,bx,v,bv}=r;
 if(r.end>0){r.end+=h;a=r.park?parkAct(r):{};r.v*=exp(-h*.52);r.bv*=exp(-h*.41)}else r.time+=h;
 let curve=(heading(s+8)-heading(s-3))/11;
 let k=clamp((a.right||0)-(a.left||0),-1,1);
 const throttle=clamp(+a.gas||0),brake=clamp(+a.brake||0),hand=!!a.slide&&v>9;
 r.turn=ease(r.turn,k,hand?11:8,h);r.brake=ease(r.brake,brake||+hand,17,h);
 const boost=!!a.boost&&r.boost>0&&v>8&&throttle&& !brake;
 r.fire=ease(r.fire,+boost,10,h);r.boost=clamp(r.boost+(boost?-.26:hand?.068:0)*h);
 r.skid=ease(r.skid,hand?1:clamp((abs(r.turn)*v-34)*.052+brake*.32),10,h);
 r.shift=max(0,r.shift-h);r.damage=max(0,r.damage-2*h);
 let lim=[0,15.4,26,37,48,61.4],g=r.gear;
 if(!r.shift&&(v>lim[g]&&g<5||g>1&&v<lim[g-1]*.86)){r.gear+=v>lim[g]?1:-1;r.shift=.18}
 r.rpm=ease(r.rpm,min(7400,980+v/lim[r.gear]*5560+throttle*410+820*r.skid),15,h);
 let force=throttle*(r.shift>0?2.2:10.4-4.1*v/60)-1.3-v*v*.00168-16*brake+boost*8.35-r.skid*4.21-14*max(0,abs(x)-4.18);
 r.v=clamp(r.v+h*force,0,boost?68:max(59.2,v-h*6));
 let yawTarget=r.turn*(.245+hand*.29)-curve*v*.19;
 r.yaw=ease(r.yaw,yawTarget,hand?6:10,h);
 let targetV=sin(r.yaw)*min(34,v*.945)-.108*curve*v*v;
 r.vel=ease(r.vel,targetV,hand?3.4:8.7,h);
 r.roll=ease(r.roll,r.turn*.032+curve*v*.065,5,h);
 r.x+=r.vel*h;
 if(abs(r.x)>4.61){
 r.x=4.6*sign(r.x);
 if(r.damage<=0){r.v*=.78;r.damage=1}
 r.vel=-sign(r.x)*max(2,abs(r.vel)*.42);r.yaw=-.12*sign(r.x)
 }
 r.s+=h*r.v*(1-r.skid*.075)*cos(r.yaw*.64);
 const bc=(heading(b+16)-heading(b-2))/18;
 let aim=1.1*sin(.017*b+1)+.7*cos(.029*b)+clamp(bc*116,-1.55,1.55);
 if(abs(b-s)<8&&abs(aim-x)<1.55)aim=x+(bx<x?-1.7:1.7);
 r.bx=ease(bx,clamp(aim,-3.98,3.98),2.63,h);
 r.by=ease(r.by,atan2((r.bx-bx)/h,max(5,bv)),7,h);
 r.lean=ease(r.lean,clamp(bc*bv*bv*.036+r.by*.46,-.71,.71),6,h);
 let pace=51.0-abs(bc)*404+min(5,max(-8,(s-b)*.195))+sin(b*.017)*1.24;
 if(!r.end)r.bv=clamp(bv+h*clamp((pace-bv)*1.95,-13,9.85-bv*.082),0,56);
 r.b+=r.bv*h;
 if(abs(r.s-r.b)<2.66&&abs(r.x-r.bx)<1.17){
 let side=r.x<r.bx?-1:1;
 r.bx=clamp(r.x-side*1.22,-4.64,4.64);r.vel=side*3.35;
 if(!r.damage){r.v*=.88;r.damage=.55}
 }
 if(!r.end&&max(r.s,r.b)>=finish){
 r.finalV=max(1,r.v,r.bv);r.finishTime=r.time;r.delta=abs(r.s-r.b)/max(1,r.v,r.bv);r.won=r.s>r.b;r.end=.001
 }
}
// Scene hand-off only (r.park is set by main.js when the page was opened with #next=...): after the flag the car
// is steered to the right-hand kerb and braked to a stop. Without r.park the finish is the original coast.
function parkAct(r){
 let d=clamp((4.05-r.x)*.5-.17*r.vel,-1,1)*clamp(r.v/7)*sm(0,.7,r.end);
 return {left:max(0,-d),right:max(0,d),brake:r.end>1.5&&r.v<8?.3:0}
}
function take(t,S=r,cameraMode=cam){
 let racing=t>=21,tt=t;
 let s=racing?S.s:0,x=racing?S.x:-1.37,b=racing?S.b:-.14-21*(1-clamp((t-12)/3.96))**2,bx=racing?S.bx:1.25;
 let h=racing?S.yaw:0,bh=racing?S.by:0,lean=racing?S.lean:0;
 let phone=false,brake=racing?S.brake:1-sm(18.8,20.7,t);
 if(t<0){
 camera([3.05+.15*sin(t*.4),4.84,1.23],[-.16,.14,1.17],38)
 }else if(t<5.04){
 let q=t/5;
 let tilt=sm(.04,.86,q);camera([1.16+q*2.14,11.5-q*2.43,2.04-q*.695],[-1.55-.59*tilt,-2.82,4.381-3.101*tilt],47-15*tilt)
 }else if(t<8.94){
 phone=true;let q=sm(5,9.6,t);camera([-.36+q*.12,-.58+q*.29,2.76-q*.62],[.015,0,.165],35.5,-.173,.016)
 }else if(t<11.8){
 let q=sm(8.94,11.8,t);camera([-1.37+.212-.12*q,.395-.022*q,1.099-.012*q],[-1.731,-.214,1.05+.043*q],36.3-2.1*q,-.012,.013)
 }else if(t<13.54){
 camera([-4.68+t*.097,-4.66,.69],[-1.11,-.4,.63],31)
 }else if(t<16.32){
 let q=t-13.54;
 camera([3.85-.33*q,2.86+.4*q,.478+.135*q],[.84,Math.min(-.35,b+.3),.878],32+q*1.7)
 }else if(t<17.57){
 let q=t-16.32;
 camera([.359+.084*q,.787,1.443],[1.255,.055,1.396],26.7-q*1.9,.005,.023)
 }else if(t<18.44){
 camera([-1.339,.414,1.107],[-1.707,-.162,1.111],29.6,-.014,.011)
 }else if(t<19.56){
 camera([.72,.831,1.40],[1.226,.12,1.39-(t-18.44)*.092],30.6,0,.016)
 }else{
 let v=racing?S.v:0;let extra=racing?0:1-sm(19.56,21,t);
 let behind=chaseDist+.018*v+S.fire*.55;
 let roll=(S.roll||0)+S.damage*.022*sin(t*83);
 let shift=sin(t*91)*S.damage*.079;
 let f=45+v*.115+5*S.fire;let heightCam=2.26+.007*v+shift;
 let d=heading(s+15)-heading(s);
 let pos=at(s-behind,x-1.28*h-3.5*extra-.93*d,heightCam-.99*extra);
 let look=at(s+7,x*.83+h*1.12,.72+.18*extra);
 if(cameraMode===1){pos=at(s-4.7,x-.77*h,1.43+shift);look=at(s+8,x*.93+h*1.25,.79);f+=6}
 if(cameraMode===2){
 let low=sm(1310,1359,s)*(1-sm(1596,1651,s));pos=at(s-9,x*.55,14.3-10.2*low);look=at(s+4,x*.46,.16);f=57
 }
 if(cameraMode===3){pos=at(s+.63,x-.22+h*.45,1.121+shift);look=at(s+10,x+4*h,.76);f=66+v*.085}
 camera(pos,look,f,roll*(cameraMode===2?.3:1),cameraMode===3?.07:.24)
 }
 const mc=surface(s,x,h),mb=surface(b,bx,bh);
 gl.viewport(0,0,scene.width,scene.height);gl.clearColor(.025,.03,.063,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 if(!phone)drawEnvironment(s,x,h,b,bx,bh,t,brake);
 pose(t,mc,mb,phone,s,b,S.turn,lean,brake);
 return {s,b,x,bx,mc,mb,phone,brake}
}

// ---------- transitions (24 Dec, FR6 and FR7): Siberia's bike door, the way in and out of the club on Marcus's bike ----------
// The user: "prioritizing the seamless transitions getting rid of chop". Gemini starts and ends at Siberia's own roller door (../kessler-street.js
// KESSLER.front.rollers[1]: the ramp down to the bike bay, the club's end wall at its foot with a strip curtain across the roller door in it).
// siberia/ draws the same bay from the inside (../../siberia/sidedoor.js), so the two pages meet there, on one picture with nobody in it:
//  · in (FR6, the start): siberia/ ends with the camera leaving Eli at Marcus's bike, out through the roller door to the foot of the ramp, looking up
//    it (siberia.js BAY.out). This page opens on that picture: the bike comes through the curtain behind the camera, past it, up the ramp, across the
//    street and onto the grid behind Gemma, the camera after it, and only then is the kit's own crane over the grid on (the fly-by, the talk, the lights).
//  · out (FR7, the end): past the flag he stops by the kerb as before, then turns back across the street, in at the bike door, down the ramp and
//    through the curtain; the camera stops on the ramp looking down at it, the curtain swinging, and siberia/ opens on that picture (BAY.in) and
//    goes on through the curtain to them by the bikes.
// Friday run only (#m=, this step, not ?test): opened alone, from the menu or in the road-story test the race starts and ends as it always did.
// Bay metres (both pages): a along the street (this road's +s) from the middle of the bike door, w in from Siberia's front (0 at the pavement,
// 9.5 the foot of the ramp, 13.75 the end wall's face, 13.87 the curtain), z up from the bay's floor. siberia/: x = RDX + a, y = HY + 14 - w.
const GEMDOOR=(()=>{
 const G={door:4035,R:9.5,zR:-2.7,E:0,open:null,end:null,kit:null};
 // where the bike door's middle is on this lap (landmarks.js siberia(3981.5, 4047.5): openRoller(F,V,18,23), V(w) = kerbAt + 3.1 + w)
 const dc=s=>s<LOOP/2?G.door-LOOP:G.door;
 const story=()=>{try{return !testing&&/[#&]m=/.test(location.hash)&&window.Sign13&&Sign13.mission&&Sign13.mission.here&&Sign13.mission.step().id==='gemini'}catch(e){return false}};
 const bayZ=w=>w<=0?0:w>=G.R?G.zR:G.zR*w/G.R;                                  // the ramp's floor under the road's (it starts at the front, w 0)
 function floorAt(s,x){const w=x-G.E;return at(s,0)[2]+(abs(s-dc(s))<3.6?bayZ(w):0)}
 const B=(a,w,z,s0)=>{const s=dc(s0)+a,p=at(s,G.E+w);return [p[0],p[1],at(s,0)[2]+G.zR+z]};   // a point in bay metres
 const ramp=w=>bayZ(w)-G.zR;                                                   // the ramp's floor over the bay's
 // the bike's matrix at s, x, yaw (yaw: + toward +x), standing on the ramp, pitched along it
 function bikeM(s,x,yaw){const z=floorAt(s,x),f=[cos(yaw),sin(yaw)],d=.4,pz=atan((floorAt(s+f[0]*d,x+f[1]*d)-floorAt(s-f[0]*d,x-f[1]*d))/(2*d)),p=at(s,x);
  return mm(tr([p[0],p[1],z]),mm(rz(-heading(s)-yaw),rx(pz)))}
 // a way through points [s, x]: Catmull-Rom, sampled, by distance
 function way(P){const pts=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];
   for(let k=0;k<16;k++){const u=k/16,u2=u*u,u3=u2*u;pts.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u2+(3*b[j]-a[j]-3*c[j]+d[j])*u3)))}}
  pts.push(P[P.length-1].slice());const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return {pts,L,len:L[L.length-1],at(d){d=clamp(d,0,this.len);let i=1;while(i<L.length-1&&L[i]<d)i++;const q=(d-L[i-1])/max(1e-6,L[i]-L[i-1]),a=pts[i-1],b=pts[i];
   return {s:mix(a[0],b[0],q),x:mix(a[1],b[1],q),yaw:atan2(b[1]-a[1],b[0]-a[0])}}}}
 // distance along it at time u: a hold, then speeds by distance (v(d)), integrated once
 function timed(W,hold,v){const T=[[0,0]];let d=0,t=hold;while(d<W.len&&t<60){const sp=max(.4,v(d));d=min(W.len,d+sp/30);t+=1/30;T.push([t,d])}
  return {T:t,d(u){if(u<=hold)return 0;let lo=0,hi=T.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m][0]<u)lo=m;else hi=m}const a=T[lo],b=T[hi];return u>=t?W.len:mix(a[1],b[1],clamp((u-a[0])/max(1e-6,b[0]-a[0])))},
   v(u){return u<=hold||u>=t?0:max(.4,v(this.d(u)))}}}
 const cam=(pos,look,f)=>({pos,look,f});
 const camMix=(a,b,q)=>cam(lerp(a.pos,b.pos,q),lerp(a.look,b.look,q),mix(a.f,b.f,q));
 const follow=(o,back=4.8,up=2.0)=>{const p=at(o.s,o.x),z=floorAt(o.s,o.x),h=heading(o.s)+o.yaw,f=[sin(h),cos(h)];
  return cam([p[0]-f[0]*back,p[1]-f[1]*back,z+up],[p[0]+f[0]*3,p[1]+f[1]*3,z+.9],46)};
 // the two pictures the pages meet on (siberia.js BAY: the same numbers)
 const C6=s0=>cam(B(-.7,12,1.55,s0),B(-.2,0,3.7,s0),50);                      // FR6: at the foot of the ramp, looking up it to the street
 const C7=s0=>cam(B(.35,5.6,ramp(5.6)+1.75,s0),B(0,14,1.25,s0),50);           // FR7: on the ramp, looking down at the curtain

 // ----- in: from behind the curtain, up the ramp, onto the grid (behind Gemma, ROUTE.startX) -----
 // arcs as points [s, x]: n steps of phi from p0 to p1 through f(phi)
 const arc=(f,p0,p1,n=8)=>Array.from({length:n},(_,i)=>f(p0+(p1-p0)*(i+1)/n));
 function openWay(){const d=3,E=G.E,x0=ROUTE.startX,xs=3.5,r=E-xs,sU=d-r,R=(xs-x0)/2;   // up the ramp, a wide left onto the street's far side of
  return way([[d,E+14.6],[d,E+12],[d,E+9.5],[d,E+4.5],[d,E],                          // Theo, a right U-turn behind the grid, and up behind Gemma
   ...arc(p=>[d-r*(1-cos(p)),E-r*sin(p)],0,PI/2),...arc(p=>[sU-R*sin(p),xs-R*(1-cos(p))],0,PI,10),[sU*.5,x0],[0,x0]])}
 const openV=W=>d=>{const left=W.len-d;return min(1.6+d*.9,d<16?4.2:4,sqrt(.4+2*1.6*max(0,left)))};
 // ----- out: from where he stopped, round across the street, in at the door, down the ramp, through the curtain -----
 function endWay(s0,x0){const d=G.door,E=G.E,R=clamp((4.5-x0)/2,1.6,3.2),x1=x0+2*R,r=2.3,s1=d+r;   // a right U-turn to the near side, back, and left in
  return way([[s0,x0],...arc(p=>[s0+R*sin(p),x0+R*(1-cos(p))],0,PI,10),[max(s1+.5,(s0+s1)/2),x1],[s1,x1],
   ...arc(p=>[s1-r*sin(p),x1+r*(1-cos(p))],0,PI/2,6),[d,E+.4],[d,E+5],[d,E+9.5],[d,E+12.6],[d,E+15]])}
 const endV=W=>d=>{const left=W.len-d;return min(.8+d*1.4,4.5,left<4.5?2.2+left*.3:9)};

 // ---------- the kit, told about it ----------
 G.setup=()=>{G.E=kerbAt(4014.5)+3.1;   // as landmarks.js siberia() has it (its frame is at the middle of the block)
 
  if(story()){G.open={W:openWay()};G.open.P=timed(G.open.W,.45,openV(G.open.W));G.end={on:false,done:false}}
  else{G.open=null;G.end=null}};
 // the player's bike, before the start (race.js take: s 0, x startX, yaw 0) and through the way out: on the ramp, pitched along it
 G.M=(s,x,yaw)=>{
  if(G.open&&!G.open.done&&s===0&&x===RT.startX&&yaw===0){const o=G.open.pose;if(o)return bikeM(o.s,o.x,o.yaw)}
  if(G.end&&G.end.on&&abs(s-dc(s))<4&&x>G.E-4){const M=bikeM(s,x,yaw);return G.end.hidden?mm(tr([0,0,-500]),M):M}   // through the curtain: gone
  return null};
 // in: where the bike is at clock t (the menu, under the held picture, is the first picture)
 function openTick(t){const O=G.open;if(!O||O.done)return;const u=phase==='menu'?0:max(0,t-RT.fly),P=O.P,d=P.d(u),o=O.W.at(d);
  O.pose=o;O.u=u;const p=r&&r.p;if(p){const v=P.v(u);p.v=v;p.odo=(p.odo||0)+v*max(0,u-(O.lu||0));O.lu=u;p.lean=0}
  if(u>=P.T){O.done=true;O.pose=null;if(p){p.v=0;p.lean=0}}}
 G.openCam=(t,kit)=>{const O=G.open;if(!O)return kit;openTick(t);const u=O.u||0,c6=C6(0);if(O.done&&u>O.P.T+1.2)return kit;
  const o=O.pose||O.W.at(O.W.len),bw=o.x-G.E;let c=c6;
  const go=sm(.2,1.6,(12-bw)/3)*sm(0,1,u);                                   // he is 3 m past the camera: it goes after him
  if(go>0){const f=follow(o);O.fc=O.fc?camMix(O.fc,f,min(1,(u-(O.cu||u))*2.2)):camMix(c6,f,.08);O.cu=u;c=camMix(c6,O.fc,go)}
  return camMix(c,kit,sm(O.P.T-2.6,O.P.T+1.2,u))};

 // out: past the flag and stopped, the way to the door; r.end is held under the kit's fade until he is through the curtain
 G.step=(S,h)=>{const N=G.end;if(!N||!S.end)return;   // once through, it keeps him there (the kit's own bike would roll back to the kerb)
  if(!N.on){if(S.end<2.9||!(S.still>.5)||S.v>.3)return;N.on=true;N.u=0;N.W=endWay(S.s,S.x);N.P=timed(N.W,.3,endV(N.W));N.from=G.kit;if(typeof FEAT==='object')FEAT.recover=false}
  if(S.end>4.17&&N.u>.1){N.u=N.P.T+.9}                                        // Enter / Space past the flag: straight to the end of it
  N.u=min(N.u+h,N.P.T+1);const d=N.P.d(N.u),o=N.W.at(d),v=N.P.v(N.u);N.pose=o;
  S.s=o.s;S.x=o.x;S.yaw=o.yaw;S.v=v;S.vel=0;S.damage=0;S.skid=0;S.po={s:S.s,x:S.x,v:S.v,vel:0};
  const p=S.p;if(p){p.v=v;p.odo=(p.odo||0)+v*h;p.lean=0;p.leanV=0}
  N.hidden=o.x-G.E>13.95;                                                    // through the curtain
  if(N.u<N.P.T+.8)S.end=min(S.end,4.16);else N.done=true};
 G.endCam=kit=>{const N=G.end;if(!N||!N.on)return kit;const o=N.pose,c7=C7(G.door),u=N.u;
  const f=follow(o);N.fc=N.fc?camMix(N.fc,f,.06):camMix(N.from||kit,f,.02);
  const into=sm(2,7,o.x-G.E),k=sm(0,1.4,u);
  let c=camMix(N.from||kit,N.fc,k);c=camMix(c,c7,into);return N.done?c7:c};
 return G})();
// the kit's functions this road wraps (one script with the kit: its function declarations are already there; the road-story test has only some)
if(typeof camera==='function'){const cam0=camera;camera=(p,l,f,b=0,n=.045)=>{const G=GEMDOOR;
  if(G.open&&!(G.open.done&&(G.open.u||0)>G.open.P.T+1.2)&&typeof clock==='number'&&clock<21){const c=G.openCam(phase==='menu'?RT.fly:clock,{pos:p,look:l,f});return cam0(c.pos,c.look,c.f,0,.04)}
  if(G.end&&G.end.on){const c=G.endCam({pos:p,look:l,f});return cam0(c.pos,c.look,c.f,0,.04)}
  if(G.end&&r&&r.end>0)G.kit={pos:p.slice(),look:l.slice(),f};
  return cam0(p,l,f,b,n)}}
if(typeof home==='function'){const home0=home;home=()=>{if(GEMDOOR.open&&!GEMDOOR.open.done)return;return home0()}}   // under the held picture, then the first picture: no title over it
// the kit's opening comes up from black over .55 s and puts the letterbox straight on: here the first picture is siberia/'s last, so no black,
// and the bars come in as he rides up the ramp
if(typeof movie==='function'&&typeof fill==='function'){const movie0=movie;movie=t=>{const O=GEMDOOR.open;if(!O||t-RT.fly>3)return movie0(t);
  const f0=fill,k=sm(.6,2.4,t-RT.fly);fill=(x,y,w,h,c)=>{if(w===1280&&h===720&&typeof c==='string'&&c.startsWith('rgba(0,0,0,'))return;
   if(w===1280&&c==='#020204'&&h<=32){const hb=round(h*k);return f0(x,y?720-hb:0,w,hb,c)}return f0(x,y,w,h,c)};
  try{return movie0(t)}finally{fill=f0}}}
if(typeof raceStep==='function'){const step0=raceStep;raceStep=(S,h,a)=>{const N=GEMDOOR.end,on=N&&N.on,p=S.p;if(on&&p)p.v=0;step0(S,h,a);if(S===r)GEMDOOR.step(S,h)}}
// past the flag the kit's bars and verdict, as always, until he turns for the door; then the bars go (siberia/'s first picture has none)
if(typeof parkCard==='function'){const card0=parkCard;parkCard=S=>{const N=GEMDOOR.end;if(!N||!N.on)return card0(S);const q=1-sm(0,1.4,N.u),b=round(32*sm(.2,1.3,S.end)*q);
  if(b>0){ctx.save();fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');ctx.restore()}}}
// decided here, after ../road-story.js has booted the story: the way in sets how long the fly-by is (race.js reads ROUTE after this file)
GEMDOOR.setup();if(GEMDOOR.open)ROUTE.flyby=max(ROUTE.flyby||4.2,GEMDOOR.open.P.T+3);

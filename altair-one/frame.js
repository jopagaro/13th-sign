// ---------- the talking camera ----------
// Used by both clubs (altair-one/night.js, siberia/siberia.js). It frames whoever is speaking over the shoulder of whoever is listening and travels between framings; it never cuts.
//   const T=TalkCam({clear,people});    clear(x,y,z): is this free air for a camera;   people(): everybody who could stand in the way ({x,y,z,tall})
//   T.begin(cam)                        cam {eye,at,fov}: the picture there is now
//   T.frame(speaker,listener)           a new framing; from:{x,y,z} puts the listener somewhere else (where he is about to stand)
//   T.look({eye,at,fov})                a framing chosen by hand
//   T.end(follow)                       back to the walking camera; follow() gives that one, frame by frame
//   T.snap()                            there at once (only for the first picture of a page)
//   T.step(dt); T.on, T.cam
function TalkCam({clear,people}){
 const {sin,cos,atan2,hypot,min,max,abs,PI}=Math,wrap=a=>atan2(sin(a),cos(a)),smooth=t=>t*t*(3-2*t),clamp=(v,a,b)=>max(a,min(b,v));
 const eyeZ=p=>(p.z||0)+1.57*(p.tall||1);
 const polar=c=>{const d=c.at.map((v,i)=>v-c.eye[i]);return {eye:c.eye.slice(),yaw:atan2(d[0],d[1]),pitch:atan2(d[2],hypot(d[0],d[1])),fov:c.fov}};
 const plain=c=>({eye:c.eye,at:[c.eye[0]+sin(c.yaw)*cos(c.pitch),c.eye[1]+cos(c.yaw)*cos(c.pitch),c.eye[2]+sin(c.pitch)],fov:c.fov});
 // how near the line from a to b passes a person's middle
 const near=(a,b,p)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=clamp(((p.x-a[0])*dx+(p.y-a[1])*dy)/l,0,1);return hypot(a[0]+dx*t-p.x,a[1]+dy*t-p.y)};
 const T={on:false,cam:null,cur:null,line:null,ending:false};let from,to,k=1,secs=1,follow=null,hump=0;
 function framing(S,L){
  const dx=S.x-L.x,dy=S.y-L.y,D=hypot(dx,dy)||1,d=[dx/D,dy/D],r=[d[1],-d[0]],head=eyeZ(S);let best=null;
  const others=people().filter(p=>p!==S&&p!==L&&p!==L.is&&p!==S.is&&abs((p.z||0)-(L.z||0))<1);
  const tries=[];for(const side of [-1,1])[[.95,.52],[.8,.6],[1.2,.5],[.7,.75],[1.1,.85],[.5,.95],[.1,1.15],[-.35,1.3],[-.7,1.1]].forEach(([b,o],i)=>tries.push([side,b,o,i]));
  for(const [side,b,o,i] of tries){
   const eye=[L.x-d[0]*b+r[0]*side*o,L.y-d[1]*b+r[1]*side*o,max(eyeZ(L)+.02,head+.0)+.06];let c=i*.16;
   if(!clear(...eye))continue;
   const goal=[S.x,S.y];for(let q=1;q<9;q++){const t=q/10;if(!clear(eye[0]+(S.x-eye[0])*t,eye[1]+(S.y-eye[1])*t,eye[2]+(head-eye[2])*t))c+=.45}
   for(const p of others){const e=hypot(p.x-eye[0],p.y-eye[1]);if(e<.75)c+=3+(0.75-e)*4;const n=near(eye,goal,p);if(n<.42&&hypot(p.x-S.x,p.y-S.y)>.05)c+=(.42-n)*12}
   if(near(eye,goal,L)<.34)c+=(.34-near(eye,goal,L))*16;
   // stay on the same side of the line between the two, and do not travel farther than needed
   const n=[r[0]*side,r[1]*side];if(T.line&&n[0]*T.line[0]+n[1]*T.line[1]<-.2)c+=.7;
   if(T.cur)c+=.12*hypot(eye[0]-T.cur.eye[0],eye[1]-T.cur.eye[1]);
   if(!best||c<best.c)best={c,eye,n}}
  if(!best){const eye=[L.x-d[0]*.4+r[0]*.4,L.y-d[1]*.4+r[1]*.4,eyeZ(L)+.1];best={eye,n:r,c:9}}
  T.line=best.n;const e=best.eye,yS=atan2(S.x-e[0],S.y-e[1]),yL=atan2(L.x-e[0],L.y-e[1]),dist=hypot(S.x-e[0],S.y-e[1]);
  // the speaker a little off the middle, away from the listener's back, and high enough to clear the words
  return {eye:e,yaw:yS+clamp(wrap(yL-yS)*.32,-.15,.15),pitch:atan2(head-e[2],dist)-.085,fov:clamp(2*Math.atan(.88/dist),dist>3.6?.34:.5,.82),score:best.c}}
 const go=(c,s)=>{from=T.cur;to=c;k=0;const turn=(1-cos(wrap(c.yaw-from.yaw)))/2,way=hypot(c.eye[0]-from.eye[0],c.eye[1]-from.eye[1]);hump=.62*turn;secs=s||clamp(.55+.35*way+.35*turn,.6,1.35)};
 Object.assign(T,{
  begin(c){if(T.on&&!T.ending)return;T.cur=polar(c);T.on=true;T.ending=false;T.cam=plain(T.cur);from=to=T.cur;k=1;T.line=null;follow=null},
  frame(S,L,s){const c=framing(S,L),a=to.eye;if(hypot(c.eye[0]-a[0],c.eye[1]-a[1])<.06&&abs(wrap(c.yaw-to.yaw))<.05)return;go(c,s)},
  look(c,s){go(polar(c),s)},
  end(f,s=.95){if(!T.on||T.ending)return;follow=f;T.ending=true;go(polar(f()),s)},
  snap(){k=1;T.cur=to;T.cam=plain(to)},
  off(){T.on=T.ending=false;T.cam=null},
  step(dt){if(!T.on)return;k=min(1,k+dt/secs);if(follow)to=polar(follow());const u=smooth(k),b=u*u*u*(u*(u*6-15)+10),c={eye:from.eye.map((v,i)=>v+(to.eye[i]-v)*b),yaw:from.yaw+wrap(to.yaw-from.yaw)*b,pitch:from.pitch+(to.pitch-from.pitch)*b,fov:from.fov+(to.fov-from.fov)*b};
   // turning round from one to the other it swings out a little, looking at the pair, instead of passing through them
   if(hump>.02&&!follow){const w=hump*sin(PI*b)*sin(PI*b);for(let m=w;m>.05;m-=.12){const x=c.eye[0]-sin(c.yaw)*m,y=c.eye[1]-cos(c.yaw)*m;if(clear(x,y,c.eye[2])){c.eye[0]=x;c.eye[1]=y;break}}}
   // and goes round anybody's head
   const g=follow?1-b:1;for(const p of people()){if(abs((p.z||0)+1.3-c.eye[2])>1)continue;const x=c.eye[0]-p.x,y=c.eye[1]-p.y,e=hypot(x,y);if(e<.6&&e>1e-3){const m=(.6-e)*g/e;c.eye[0]+=x*m;c.eye[1]+=y*m}}
   T.cur=c;T.cam=plain(c);if(follow&&k>=1)T.off()}});
 return T}

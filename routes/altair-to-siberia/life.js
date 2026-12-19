// What moves on the way to Siberia: the lights, the night tram, the drawbridge, the people on the pavement, the steam, and Aria's texts.
// world.js draws it, landmarks.js places it. Everything that changes during a drive hangs on the run itself (r.life), so a retry starts clean.

// ---------- movers ----------
// Geometry laid down while LEAF is n moves with matrix MOVE[n]: 1 and 2 the two leaves of the bridge, 3 the tram, 4 to 7 the four gate arms.
let LEAF=0;
const MOVE=[I,I,I,I,I,I,I,I],moveBuf=new Float32Array(128);
const about=(p,axis,a)=>{const [x,y,z]=axis,c=cos(a),s=sin(a),t=1-c;return mm(mm(tr(p),[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1]),tr(mul(p,-1)))};
const TRAM_AT=3,TRAM_C=crossings[TRAM_AT],SPAN=[1898,1980,2062],GATES=[[1884,1],[1884,-1],[2076,1],[2076,-1]];
const WAIT={tram:[TRAM_C-15.4,TRAM_C+15.4],bridge:[1879.5,2080.5],up:.62};
const acrossOf=s=>unit(sub(at(s,1),at(s,0)));
// ---------- the state of a drive ----------
// sig: where each crossing is in its 18 second cycle (0 green, 8 amber, 10 red). tram: how far it has come. up: angle of the leaves. arm: gates, 1 down.
const lifeOf=r=>r.life||(r.life={sig:crossings.map((c,i)=>[1,12,11,4,12][i]),tram:0,tv:0,tst:0,wait:0,up:WAIT.up,bst:0,bt:0,arm:1,bell:0,ding:0,said:{},line:[],last:-20,hear:[0,0],sums:{}});
const sigNow=i=>lifeOf(r).sig[i];
// the colour of lamp k (0 red, 1 amber, 2 green) at crossing i as the main street sees it
const sigLit=(i,k)=>{const p=sigNow(i);return (p<8?2:p<10?1:0)===k};
// Nobody drives through a red light or off the end of the bridge: whatever is short of the line is held to a speed it can stop from.
function heldAt(q,line,dir,dec,h){const left=(line-q.s)*dir;if(left<-1.5||left>170)return 0;const m=sqrt(2*dec*max(0,left-.15));if(abs(q.v)<=m)return 0;q.v=dir*m;if(q.br!==undefined)q.br=ease(q.br,1,14,h);return 1}
function lifeStep(r,h){
 const L=lifeOf(r),g=r.o[0],lead=g?max(r.s,g.s):r.s,ev=[r,g].filter(Boolean);
 // the lights are kind tonight, all but one: a red turns as the first of the two comes up to it, a green waits for both
 crossings.forEach((c,i)=>{
  let p=L.sig[i]+h;if(i!==TRAM_AT){const d=c-12-lead,any=ev.some(q=>q.s>c-105&&q.s<c+9);if(p>=10&&d>0&&d<62)p=0;if(any&&p<8)p=min(p,5);if(p>=18)p-=18}
  else if(!L.tst)p=min(p,5);L.sig[i]=p});
 // ----- the tram -----
 const [T0,T1]=WAIT.tram,box=r.ents.concat(r).some(q=>q.s>T0+.6&&q.s<T1-.6);
 if(!L.tst&&ev.some(q=>T0-q.s<max(88,q.v*2.4+q.v*q.v/13)&&q.s<T0)&&!r.end){L.tst=1;L.sig[TRAM_AT]=8}
 if(L.tst===1){const p=L.sig[TRAM_AT];if(p>=10.8){L.wait+=h;if(!box){L.tst=2;L.clang=1}else if(L.wait>7)L.tst=3}}
 if(L.tst===2){L.sig[TRAM_AT]=12;L.tv=min(7.4,L.tv+2.1*h);if(L.tram>34)L.tst=3}
 if(L.tst===3){L.sig[TRAM_AT]=0;L.tst=4}
 if(L.tst===4){L.sig[TRAM_AT]=min(L.sig[TRAM_AT],5);if(L.tram>0&&L.tram<150)L.tv=min(8.6,L.tv+1.2*h);else L.tv=0}
 L.tram+=L.tv*h;
 const red=L.tst>0&&L.tst<4&&L.sig[TRAM_AT]>8.6;L.red=red;
 if(red)for(const q of r.ents)q.k==='traffic'&&q.dir<0?heldAt(q,T1,-1,5,h):heldAt(q,T0,1,4.6,h);
 if(red&&heldAt(r,T0,1,9.5,h))r.brake=max(r.brake,.8);
 // ----- the bridge -----
 const [B0,B1]=WAIT.bridge;
 if(!L.bst&&(B0-lead)/max(11,r.v)<12.8)L.bst=1;
 if(L.bst===1){L.bt+=h;L.up=WAIT.up*(1-sm(0,12.5,L.bt));if(L.bt>=12.6){L.up=0;L.bst=2;L.bt=0}}
 if(L.bst===2){L.bt+=h;L.arm=1-sm(.5,2.5,L.bt);if(L.bt>2.6)L.bst=3}
 const shut=L.bst<2||L.bst===2&&L.bt<1.7;L.shut=shut;L.bell=L.bst<3?1:0;
 if(shut){
  for(const q of r.ents){if(q.k!=='traffic'){heldAt(q,B0,1,4.2,h);continue}
   if(q.s>B0+2&&q.s<B1-2)q.s=q.dir>0?B1+60+(q.ph*31)%40:B1+25+(q.ph*31)%60;
   q.dir<0?heldAt(q,B1+5.5,-1,5,h):heldAt(q,B0,1,4.6,h)}
  if(heldAt(r,B0,1,9.5,h))r.brake=max(r.brake,.8)
 }
 // with him behind her she never pulls out past anyone, and a queue at a line is a queue
 if(g&&g.s>r.s-4)for(const q of r.tr)if(q.dir>0&&!q.pull&&q.x>0&&q.s>g.s&&q.s-g.s<60){const m=max(0,q.v+(q.s-g.s-8.5)*.55);if(g.v>m){g.v=max(m,g.v-9*h);g.br=ease(g.br,+(g.v>q.v+1.5),9,h)}if(q.s-g.s<24)g.x=ease(g.x,2.1,4,h)}
 // the last metres: the kerb draws the car in, so that it ends up in the space and not beside it
 if(!r.end&&r.s>RT.park.from-12&&r.x>1.4)r.x+=clamp(6.4-r.x)*min(r.v,9)*.17*h;
 manners(r,g,h);
 // passed, she comes by again as soon as the pace allows it
 if(g){const G=g.s-r.s;if(G<14&&G>-130)L.back=1;else if(G>26)L.back=0;g.d.pace=L.back&&r.v>4&&!red&&!shut?clamp((r.v+6)/51,.5,.72):.5}
 passBy(r,L,h);talkStep(r,L,g,h)
}
// The other cars leave the two of them alone. Whoever is ahead going the same way keeps ahead; whoever has ended up between them pulls in to the kerb
// and lets him by; one that was run into drives on when he has stood behind it for a while.
function manners(r,g,h){
 if(!g)return;const lead=max(r.s,g.s),v=max(g.v,r.v);r.idle=r.v<1?(r.idle||0)+h:0;
 for(const e of r.tr){
  if(e.dir<0)continue;e.own??=e.u;
  if(e.hit>0&&r.idle>2.5)e.hit=0;
  const d=e.s-lead;e.u=d>0&&d<110&&e.s<RT.park.from-30?clamp(v+3*(1-d/110)+.6,e.own,25):d>0&&e.s>=RT.park.from-30?max(e.own,12):e.own;
  if(d>0&&d<70&&e.br<.1&&e.v<e.u)e.v+=1.6*h;
  const mid=e.s>r.s+5&&e.s<g.s-5&&g.s-r.s<160&&!e.hit;
  if(mid&&!e.pull&&kerb(e.s)>5.5&&kerb(e.s+25)>5.5&&(e.mid=(e.mid||0)+h)>1.2&&r.v>2)e.pull=1;if(!mid)e.mid=0;
  if(e.pull){e.px??=e.x;const was=e.px;e.px=ease(e.px,max(e.lane,kerb(e.s)-1.06),1.1,h);e.x=e.px;e.v=max(0,min(e.v,e.pv??e.v)-3.2*h);e.pv=e.v;e.y=ease(e.y,atan2((e.px-was)/h,max(5,e.v)),5,h);e.br=e.v?1:.3;
   if(r.s>e.s+14||e.s<r.s-60){e.pull=0;e.px=e.pv=undefined}}
 }
}
// Somebody waits at the far barrier in front of the other cars, goes as soon as the arms are up, and is gone. Nobody says who.
// r.life.vera.passed is the race time at which she went by him.
function passBy(r,L,h){
 const V=L.vera||(L.vera={s:WAIT.bridge[1]+.6,x:-1.75,v:0,y:0,lean:0,on:1,passed:0}),go=L.bst===3||L.bst===2&&L.bt>2.1;if(!V.on)return;
 if(go){V.v=min(31,V.v+(6.4-V.v*.09)*h);const clear=abs(r.s-V.s)<70,to=clear?(r.x<-3.1?-.9:min(-2.3,r.x-1.75)):-2.5,was=V.x;V.x=ease(V.x,max(-kerb(V.s)+.8,to),1.6,h);V.y=ease(V.y,-atan2((V.x-was)/h,max(6,V.v)),6,h);V.lean=ease(V.lean,clamp(V.y*1.6+(heading(V.s-8)-heading(V.s+8))*V.v*V.v*.0055,-.6,.6),6,h);V.s-=V.v*h}
 if(!V.passed&&V.s<r.s)V.passed=r.time;if(V.s<r.s-190||V.s<40)V.on=0
}
// how the kit is asked to draw her: its own motorcycle and rider, coming the other way
function veraSeen(t){
 const V=r.life&&r.life.vera;if(!V||!V.on||V.s>eyeRoad+260||V.s<eyeRoad-60)return null;
 const M=mm(tr(at(V.s,V.x)),mm(rz(PI-heading(V.s)-V.y),rx(-atan((height(V.s+1)-height(V.s-1))*.5)))),p=[M[12],M[13],M[14]+.8],to=sub(p,eye);if(dot(to,fwd)<-3||hypot(...to)>50&&hidden(p))return null;
 return {m:CARMESH['996'],k:'bike',s:-V.s,M,d:hypot(...to),vis:1,paint:null,rider:'Vera',ph:0,brake:V.v?0:1,lean:V.lean,steer:0,cool:1,P:BIKE.rival(t,-V.s,V.v,V.lean,V.v?0:1)}
}
{const step=raceStep;raceStep=(r,h,a)=>{step(r,h,a);lifeStep(r,h)}}
// The matrices for this frame.
function moveNow(){
 const L=lifeOf(r),[a,,b]=SPAN,x=acrossOf(1980);
 MOVE[1]=L.up?about(at(a,0,-.1),x,L.up):I;MOVE[2]=L.up?about(at(b,0,-.1),x,-L.up*.94):I;
 MOVE[3]=L.tram?tr(mul(acrossOf(TRAM_C),L.tram)):I;
 GATES.forEach(([s,e],i)=>{const d=unit(sub(at(s+1,0),at(s,0)));MOVE[4+i]=L.arm?about(at(s,e*(kerb(s)+.6),1.15),d,-e*L.arm*1.46):I});
 MOVE.forEach((m,i)=>moveBuf.set(m,i*16))
}
// her head lamp and tail lamp, for the glow list
function veraLamps(){const V=r.life&&r.life.vera;if(!V||!V.on)return [];return [[-.82,.79,[.8,.9,1],2.6,1],[.93,.84,[1,.1,.03],.6,-1]].filter(([d,,,,f])=>(V.s-eyeRoad+8)*f>0).map(([d,z,c,w])=>({p:at(V.s+d,V.x,z),c,r:w,s:V.s}))}
// ---------- people ----------
/* Men: Microsoft Rocketbox, Copyright (c) 2020 Microsoft, and VALID, Copyright (c) 2022 Tiffany Do, both under the MIT License:
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
Women: Vincent Freelance, CC BY 4.0. Movements: Quaternius, CC0. */
// src/people.py bakes them from the Siberia crowd: bones, three clips and a walk each. Light comes from the same list that lights the walls,
// taken from six sides where they stand.
let CREW=null;const folk=[];
const folkPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in float kd;layout(location=3) in vec3 c;layout(location=4) in uvec3 bi;layout(location=5) in vec3 bw;
uniform mat4 vp,m;uniform vec4 B[126];out vec3 w,n,co;out float sp;
void main(){vec4 p=vec4(a/9000.,1.);vec3 q=vec3(0.),r=vec3(0.);
 for(int i=0;i<3;i++){int j=int(bi[i])*3;float k=bw[i];q+=k*vec3(dot(B[j],p),dot(B[j+1],p),dot(B[j+2],p));r+=k*vec3(dot(B[j].xyz,b),dot(B[j+1].xyz,b),dot(B[j+2].xyz,b));}
 vec4 o=m*vec4(q,1.);w=o.xyz;n=mat3(m)*r;co=c*c;sp=kd;gl_Position=vp*o;}`,`
in vec3 w,n,co;in float sp;uniform vec3 eye,fogc;uniform vec3 A[6];uniform vec4 beam;uniform float far;out vec4 frag;
void main(){vec3 N=normalize(n),V=normalize(eye-w),q=N*N;
 vec3 L=q.x*(N.x>0.?A[0]:A[1])+q.y*(N.y>0.?A[2]:A[3])+q.z*(N.z>0.?A[4]:A[5]);
 L+=vec3(1.,.92,.74)*beam.w*max(0.,dot(N,normalize(beam.xyz-w)));
 float e=1.-max(0.,dot(N,V)),g=pow(max(0.,dot(N,normalize(V+vec3(0.,0.,1.)))),sp>.5?18.:9.);
 vec3 col=co*L*1.12+L*(sp>.5?.085:.02)*g+L*.05*e*e*e;
 float d=length(w-eye),f=smoothstep(7.,far,d)*.94;frag=vec4(mix(col,fogc,f),1.);}`);
function setupRoute(){
 const C=data.cars.index.crowd;delete data.cars.index.crowd;const b=decode(data.cars.bin);CREW={sets:{},who:{}};
 for(const [k,o] of Object.entries(C.clips))CREW.sets[k]={...o,A:new Int16Array(b.slice(o.at,o.at+o.frames*o.bones*24).buffer),B:new Float32Array(504)};
 for(const [k,o] of Object.entries(C.people)){const vao=gl.createVertexArray(),n=o.v[1]*20;gl.bindVertexArray(vao);buff(b.subarray(o.v[0],o.v[0]+n));
  attr(0,3,gl.SHORT,20,0);attr(1,3,gl.BYTE,20,6,true);attr(2,1,gl.UNSIGNED_BYTE,20,9);attr(3,3,gl.UNSIGNED_BYTE,20,10,true);gl.enableVertexAttribArray(4);gl.vertexAttribIPointer(4,3,gl.UNSIGNED_BYTE,20,13);attr(5,3,gl.UNSIGNED_BYTE,20,16,true);
  buff(b.subarray(o.i[0],o.i[0]+o.i[1]*2),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);CREW.who[k]={vao,n:o.i[1],set:CREW.sets[o.set],tall:o.tall}}
}
const CAST=['m1','w2','m3','m2','w1','m5','m7','w3','m4','w5','m6','w4'];let castAt=0;
const sixSides=p=>[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].flatMap(n=>shade(p,n));
// somebody who stays: clip idle, stand, talk, sit or lean. yaw 0 looks along the road.
function man(clip,s,x,yaw,who,o={}){if(PASS!==1)return;const w=typeof who==='string'?who:CAST[castAt++%CAST.length],seat=clip==='sit';
 folk.push({who:w,clip:{tell:'talk',wait:'stand'}[clip]||clip,s,x,yaw,z:o.z??.16,ph:(s*7.31+x*3.7)%1,L:sixSides(at(s,x,seat?.8:1.1))})}
// somebody who walks: to and fro between two places on one pavement, with a moment's pause at each end. x(s) is the line they keep.
function stroll(who,s0,s1,x,o={}){if(PASS!==1)return;const X=typeof x==='function'?x:()=>x,n=max(1,round((s1-s0)/3)),L=[];for(let i=0;i<=n;i++)L.push(sixSides(at(mix(s0,s1,i/n),X(mix(s0,s1,i/n)),1.1)));
 folk.push({who,clip:'walk',s0,s1,X,v:o.v||1.18,t0:o.t0||0,z:.16,walk:L,s:(s0+s1)/2,ph:0})}
// who is out at one in the morning
function passersBy(){
 const R_=d=>s=>kerb(s)+d,L_=d=>s=>-kerb(s)-d;
 stroll('m2',56,132,R_(2.5),{t0:20});stroll('w5',56.4,132.4,R_(3.05),{t0:20});
 stroll('m5',248,330,R_(2.6),{t0:60});
 stroll('w3',462,590,L_(2.4),{t0:96});stroll('w2',461.8,589.8,L_(2.95),{t0:96});
 stroll('m4',850,890,R_(2.4),{t0:12});
 stroll('m1',960,1060,R_(1.25),{t0:118,v:1.05});stroll('w1',960.5,1060.5,R_(1.8),{t0:118,v:1.05});
 stroll('m7',1010,1110,L_(1.4),{t0:30});stroll('w4',1120,1230,R_(1.4),{t0:150});stroll('m3',1140,1235,L_(1.4),{t0:70,v:1.3});
 stroll('m6',1335,1430,R_(1.5),{t0:40});stroll('w2',1345,1440,L_(1.35),{t0:170});stroll('m2',1344.6,1439.6,L_(1.9),{t0:170})
}
function folkAt(f,t){
 if(!f.walk)return {s:f.s,x:f.x,yaw:f.yaw,ph:f.ph,L:f.L,on:0};
 const D=f.s1-f.s0,go=D/f.v,rest=2.6,T=(go+rest)*2;let u=((t+f.t0)%T+T)%T;const back=u>=go+rest;if(back)u-=go+rest;
 const d=min(u,go)*f.v,s=back?f.s1-d:f.s0+d,turn=sm(go+.5,go+1.9,u),i=clamp((s-f.s0)/D)*(f.walk.length-1),a=floor(min(i,f.walk.length-1.001)),L=f.walk[a].map((v,k)=>mix(v,f.walk[a+1][k],i-a));
 return {s,x:f.X(s),yaw:(back?PI:0)+PI*turn,ph:d/(f.st||1.2),L,on:1-sm(go-.1,go+.25,u)*(1-sm(T,T,u))}
}
function poseFolk(S,f,o,t){
 const B=S.B;B.fill(0);const put_=(clip,ph,w)=>{if(w<=0)return;const [a,n]=S.list[clip]||S.list.stand,k=((ph%1)+1)%1*n,i=floor(k)%n,j=(i+1)%n,e=k-floor(k),N=S.bones*12,p=(a+i)*N,q_=(a+j)*N,u=w*(1-e)/8192,v=w*e/8192,A=S.A;for(let c=0;c<N;c++)B[c]+=A[p+c]*u+A[q_+c]*v};
 if(f.walk){put_('walk',o.ph,o.on);put_('stand',t/S.list.stand[2],1-o.on)}else put_(f.clip,t/(S.list[f.clip]||S.list.stand)[2]+f.ph,1)
}
// the dark under their feet
const footPr=program(`uniform mat4 vp;uniform vec4 P[48],Q[48];out vec2 v;flat out float car;void main(){int i=gl_VertexID/6,j=gl_VertexID%6;v=vec2(j==0||j==3||j==5?-1.:1.,j<2||j==3?-1.:1.);car=P[i].w;gl_Position=vp*vec4(P[i].xyz+vec3(Q[i].xy*v.x+Q[i].zw*v.y,0.),1.);}`,`in vec2 v;flat in float car;out vec4 frag;void main(){vec2 a=abs(v);float k=car>.5?smoothstep(1.,.62,a.x)*smoothstep(1.,.8,a.y)*.93:.72*smoothstep(1.,.15,length(v));frag=vec4(0.,0.,.004,k);}`);
function footShade(list){
 if(!list.length)return;const u=use(footPr);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(let i=0;i<list.length;i+=48){const a=list.slice(i,i+48);gl.uniform4fv(u['P[0]'],a.flatMap(e=>e[0]));gl.uniform4fv(u['Q[0]'],a.flatMap(e=>e[1]));gl.drawArrays(gl.TRIANGLES,0,a.length*6)}
 gl.depthMask(true);gl.disable(gl.BLEND)
}
function drawFolk(s,t){
 if(!CREW)return;let u=null;const feet=[];const far=min(135,fogNow.far);
 for(const f of folk){
  if(f.s<s-60||f.s>s+far+40)continue;const C=CREW.who[f.who];f.st??=C.set.stride*1.088*C.tall;const o=folkAt(f,t);if(o.s<s-9||o.s>s+far)continue;
  const p=at(o.s,o.x,f.z),to=sub(p,eye),fx=dot(to,fwd),sx=abs(dot(to,right));if(fx<-1||sx>fx*16/9/focus+2||hypot(...to)>45&&hidden([p[0],p[1],p[2]+1.5]))continue;
  if(hypot(...to)<70)feet.push([[p[0],p[1],p[2]+.012,0],[.46,0,0,.46]]);
  if(!u){u=use(folkPr);gl.uniform3fv(u.fogc,fogNow.c);gl.uniform1f(u.far,fogNow.far)}
  const k=1.088*C.tall,M=mm(mm(tr(p),rz(-heading(o.s)-o.yaw)),[-k,0,0,0,0,-k,0,0,0,0,k,0,1.25*k,0,.238*k,1]);
  // the player's own lamps pass over them
  const dy=o.s-r.s,dx=o.x-r.x-r.yaw*dy,cone=dy>2?sm(2,5,dy)*(1-sm(18,44,dy))*exp(-((dx/(2.3+.2*dy))**2)):0,e=at(r.s+2,r.x,.7);
  poseFolk(C.set,f,o,t);gl.uniformMatrix4fv(u.m,false,M);gl.uniform4fv(u['B[0]'],C.set.B);gl.uniform3fv(u['A[0]'],o.L);gl.uniform4f(u.beam,...e,.85*cone);gl.bindVertexArray(C.vao);gl.drawElements(gl.TRIANGLES,C.n,gl.UNSIGNED_SHORT,0)
 }
 gl.bindVertexArray(null);
 for(const p of props){if(p.s<s-12||p.s>s+95)continue;const M=p.m,bike=p.kind==='996',a=bike?.42:1.12,b=bike?1.15:2.5;if(dot(sub([M[12],M[13],M[14]],eye),fwd)>-4)feet.push([[M[12],M[13],M[14]+.02,1],[M[0]*a,M[1]*a,M[4]*b,M[5]*b]])}
 const V=r.life&&r.life.vera;if(V&&V.on){const p=at(V.s,V.x,.02),h=heading(V.s);feet.push([[...p,1],[.4*cos(h),-.4*sin(h),1.2*sin(h),1.2*cos(h)]])}
 footShade(feet)
}
// ---------- Aria's texts ----------
// DRAFT for the user: every line she sends on the way is in this one table. Each is sent once in a drive.
// In the Friday run she has him on the phone instead: if there is a global roadSay() (routes/road-story.js) the lines are spoken there and no panel is drawn.
const ARIA={
 start:['Stay behind me.','It\u2019s not on the map.'],
 tram:['It\u2019s always this one.'],
 lux:['Don\u2019t see Slow Orbit.','It\u2019s four hours.'],
 bridge:['Boat.'],
 docks:['It\u2019s on the right.','Looks closed. It isn\u2019t.'],
 passed:['You don\u2019t know where it is.'],
 again:['Still don\u2019t.'],
 stopped:['Did you stop?'],
 waiting:['I\u2019m sitting in the road.'],
 wall:['I heard that.'],
 hit:['That was somebody\u2019s car.'],
 bay:['Behind me.']
};
function talkStep(r,L,g,h){
 if(!g||r.end)return;const t=r.time,gap=g.s-r.s;
 // one thread at a time; what she says about the driving goes before what she says about the town
 const say=(k,force)=>{if(L.said[k]||L.line.length&&t<L.until+(force?1:5))return;L.said[k]=t;if(typeof roadSay==='function'){if(k!=='start')roadSay(ARIA[k].map(text=>({who:'ARIA',text})));L.until=t+2.5*ARIA[k].length;return}if(k==='start'&&/[#&]m=/.test(location.hash)){L.until=0;return}L.line=ARIA[k];L.last=t;L.until=t+4.4+1.9*(ARIA[k].length-1);L.buzz=1};
 if(r.v<.6&&r.s>70&&!L.red&&!(L.shut&&B0near(r)))L.still=(L.still||0)+h;else L.still=0;
 if(gap<-14&&r.v>3)say('passed',1);if(L.said.passed&&gap<-45&&t>L.said.passed+32)say('again',1);
 if(L.still>7&&r.s<RT.park.from-60)say('stopped',1);if(L.still>30&&r.s<RT.park.from-60)say('waiting',1);
 if((r.hits||0)>0)say('hit',1);if(r.damage>.97&&r.v>11&&!(r.hits||0)&&r.s>60)L.sums.w=(L.sums.w||0)+1;if(L.sums.w)say('wall',1);
 if(r.s>22)say('start');if(L.red&&L.sig[TRAM_AT]>10&&r.s>TRAM_C-60&&r.s<TRAM_C)say('tram');if(r.s>1225&&r.s<1330)say('lux');
 if(L.bst<3&&r.s>1745&&r.s<1890)say('bridge');if(r.s>2585&&r.s<2760)say('docks');if(r.s>RT.park.from-6&&r.x<RT.park.x[0]&&r.v<4)say('bay',1)
}
const clockFrom=(/(\d+):(\d+)/.exec(ROUTE.when)||[0,1,0]).slice(1).map(Number),clockText=t=>{const m=clockFrom[1]+floor(t/60);return ((clockFrom[0]+floor(m/60)-1)%12+1)+':'+String(m%60).padStart(2,'0')};
const B0near=r=>r.s>WAIT.bridge[0]-70&&r.s<WAIT.bridge[0]+3;
function ariaText(S){
 const L=lifeOf(S),t=S.time,n=L.line.length;if(!n||t>L.until||S.end)return;
 const q=t-L.last,f=sm(0,.22,q)*(1-sm(L.until-.45,L.until,t)),w=340,x=1280-w-40,y0=92,y1=y0+34;ctx.save();ctx.globalAlpha=f;
 fill(x,y0,w,34,'#24090bee');fill(x,y1,w,2,'#e0483a');txt('ARIA',x+16,y0+18,'bold 14px Arial','#ffd9cf','left',1.6);txt(clockText(t),x+w-16,y0+18,'bold 13px Arial','#f0cfc6','right');
 for(let i=0;i<n;i++){const p=sm(0,.16,q-i*1.9);if(p<=0)break;const y=y1+8+i*48;ctx.globalAlpha=f*p;fill(x+(1-p)*18,y,w,42,'#f3e9e2e8');txt(L.line[i],x+18+(1-p)*18,y+22,'bold 18px Arial','#2b1114')}
 ctx.restore()
}
// a word at the top of the picture while something is in the way, in the place of the parking prompt
function waitPrompt(S){const L=lifeOf(S),a=L.red&&S.s>TRAM_C-110&&S.s<TRAM_C-10,b=L.shut&&S.s>WAIT.bridge[0]-150&&S.s<WAIT.bridge[0]+2;if(!a&&!b||S.end)return;ctx.save();ctx.shadowColor='#02020c';ctx.shadowBlur=4;ctx.shadowOffsetY=2;txt(a?'NIGHT TRAM':'BRIDGE COMING DOWN',640,58,'700 17px Arial',pearl,'center',2);ctx.restore()}
// Parked: the view lets go of the car and goes round to the pavement side, where the steel door and the queue are.
{const base=camera;camera=(p,l,f,b,n)=>{
 if(phase==='play'&&r.end>0&&clock>=21&&r.won){const q=sm(.25,3.4,r.end),e=.5*sin(q*PI);base(add(lerp(p,at(2935.5,.6,1.75),q),mul(acrossOf(2940),-e)),lerp(l,at(2951,8.4,2.15),q),mix(f,54,q),b*(1-q),n)}else base(p,l,f,b,n)}}
queueMicrotask(()=>{const ui=raceUI;raceUI=(S,t)=>{ui(S,t);waitPrompt(S);ariaText(S)}});
// ---------- small sounds ----------
// A phone on the seat, the tram's gong, the bridge bell. Quiet, and only with the rest of the sound.
function struck(list,len,vol,pan=0){if(!audio||!masters||muted)return;const t=audio.currentTime+.01,g=audio.createGain(),p=audio.createStereoPanner();p.pan.value=clamp(pan,-.8,.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(p);p.connect(masters);
 for(const [f,v] of list){const o=audio.createOscillator(),k=audio.createGain();o.frequency.value=f;k.gain.value=v;o.connect(k);k.connect(g);o.start(t);o.stop(t+len+.02)}}
function buzz(){if(!audio||!masters||muted)return;const t=audio.currentTime+.01;for(const d of [0,.2]){const o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type='square';o.frequency.value=172;f.type='lowpass';f.frequency.value=620;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.05,t+d+.02);g.gain.setValueAtTime(.05,t+d+.12);g.gain.linearRampToValueAtTime(0,t+d+.15);o.connect(f);f.connect(g);g.connect(masters);o.start(t+d);o.stop(t+d+.17)}}
queueMicrotask(()=>{const tick=soundTick;soundTick=()=>{tick();if(!audio||paused||clock<21)return;const L=lifeOf(r),n=audio.currentTime;
 if(L.buzz){L.buzz=0;buzz()}
 if(L.clang){L.clang=0;const B=[[698,1],[1397,.5],[2110,.3],[3140,.16]];struck(B,1.1,.06,-.4);setTimeout(()=>struck(B,1.2,.05,-.3),330)}
 const d=min(abs(r.s-GATES[0][0]),abs(r.s-GATES[2][0]));if(L.bell&&d<150&&n>L.ding){L.ding=n+.62;struck([[1046,1],[2637,.42],[4190,.2]],.5,.05*(1-d/150)**1.5+.002,.35)}}});

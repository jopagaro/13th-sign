// ---------- campus-look (24 Dec 2026): the newer outdoor spaces brought up to the quad ----------
// Pasted into the yard's scene by ../campus/patch.py, after the grounds' land.js and air.js; campusLook() runs after schoolLand(). Campus frame (x east, y north).
// Dressing and look only: no building, road, path or door moves, nothing new stands where anyone walks (everything solid is off GR_AREAS/AREAS or
// in a bed that already blocks), no occluder or lamp is kept (the yard's caps: 160 occluders, 40 lamps), and the yard's rnd() is never called.
//  - Main's east front: a planted bed along its foot either side of the porch (box hedge, lavender and roses, clipped yew cones between the bays),
//    climbing roses on two pilasters, so the 70 m front no longer stands straight out of the gravel;
//  - the forecourt's ground is one material of its own (k 130, patch.py): raked gravel with the wheel ruts round the founder, lawn panels in the four
//    corners behind a stone kerb, a flagged walk from the porch steps to the circle, flags under the benches;
//  - at dusk and by night every lamp out here that only glowed now throws a pool of warm light on the ground (CLP, drawn by CLA.draw after the grounds'
//    air), the founder's plinth, Main's porch and Whitcombe's porch are washed by their lanterns: a lit doorway and a lit statue to look at.
let CLQ=50417;const clq=()=>(CLQ=(CLQ*16807)%2147483647)/2147483647;
// pools of lamp light: x, y, z of the ground, radius, strength; the lamps that only glow (the yard's 40 lights are all in use)
const CLP=[];
{const P=(x,y,r=5,k=1,z=.03)=>CLP.push([x,y,z,r,k]);
 for(const [x,y] of [[6.2,45.8],[-41.5,45],[-43.5,-20],[-43.5,4],[-58.6,3.2],[43,-14],[43,2.4]])P(x,y,6,1.3);
 for(let x=67;x<240;x+=27){P(x,-10.1+.9,6,1.25);P(x+13.5,-1.5-.9,6,1.25)}
 for(const [x,y] of [[-43.1,28.2],[-39.4,28.2],[-43.1,29.8],[-39.4,29.8],[59.2,-9.9],[59.2,-1.7],[61,-9.9],[61,-1.7]])P(x,y,3.2,.55);
 // lanterns on walls and in porches: the ground in front of them
 for(const [x,y] of [[-38.9,-.4],[-38.9,2.4],[-35.4,41.5],[-25.1,36.3],[-9.65,36.1],[-19.2,36.1],[-5.1,41.7],[-55.1,33.4],[-5.1,40.4]])P(x,y,3.4,.8);
 P(38.6,0,4.2,1.1);P(36.6,0,2.6,.9,.27);P(-57.6,1,3.4,1.0);P(-59.2,1,2.0,.9,.32)}
// walls and faces washed by a lantern: a quad just in front of the surface, lit from a point (x,y,z), strength
const CLW=[];
{const W=(a,b,c,d,L,k)=>CLW.push([a,b,c,d,L,k]);
 // Main's porch: the door and the wall round it, under the hanging lantern
 W([34.53,-2.6,.25],[34.53,2.6,.25],[34.53,2.6,5.7],[34.53,-2.6,5.7],[36.1,0,4.6],1.4);
 // Whitcombe's door in its porch
 W([-60.47,-.55,.3],[-60.47,2.55,.3],[-60.47,2.55,2.9],[-60.47,-.55,2.9],[-59.4,1,2.6],1.3);
 // the kitchen door under its hood, North Hall's west door between its two lanterns
 W([-9.3,36.97,.02],[-7.3,36.97,.02],[-7.3,36.97,3.0],[-9.3,36.97,3.0],[-8.9,36.4,2.8],1.1);
 W([-38.03,-.3,.02],[-38.03,2.3,.02],[-38.03,2.3,3.3],[-38.03,-.3,3.3],[-38.6,1,3.0],1.1);
 // the workshop door in the service yard, the laundry's yard door
 W([-55.97,33.8,.02],[-55.97,35.4,.02],[-55.97,35.4,2.4],[-55.97,33.8,2.4],[-55.5,34.0,2.4],.6);
 W([-34.53,39.5,.02],[-34.53,41.1,.02],[-34.53,41.1,2.6],[-34.53,39.5,2.6],[-35.0,41.0,2.8],1.0);
 // the founder's plinth, four faces, lit from the ring below
 const cx=49,cy=-5.8,e=.712,f=.912;for(const [ax,s] of [['x',1],['x',-1],['y',1],['y',-1]]){const P=(t,z,r)=>ax==='x'?[cx+s*r,cy+t,z]:[cx+t,cy+s*r,z],L=ax==='x'?[cx+s*3.2,cy,.3]:[cx,cy+s*3.2,.3];
  W(P(-.7,.35,e),P(.7,.35,e),P(.7,2.1,e),P(-.7,2.1,e),L,2.2);W(P(-.9,.02,f),P(.9,.02,f),P(.9,.35,f),P(-.9,.35,f),L,1.8)}}

// ---------- Main's east front: the bed along its foot ----------
function clFront(){const X=34.5,x0=X+.12,x1=38.3,o0=OCC.length,n0=lamps.length;
 for(const [a,b] of [[-19.9,-3.55],[3.55,7.9]]){
  // earth with a stone kerb on the forecourt side, a low clipped box hedge just inside it
  box(x0,a,0,x1,b,.07,111);box(x1-.1,a,0,x1+.02,b,.16,32);for(const y of [a,b])box(x0,y-.05,0,x1+.02,y+.05,.16,32);
  box(x1-.62,a+.12,0,x1-.16,b-.12,.48,43);box(x1-.57,a+.17,.48,x1-.21,b-.17,.56,43);
  // lavender in front, roses and white phlox behind, against the wall
  const L=b-a;for(let i=0;i<L*3.2;i++){const y=a+.25+clq()*(L-.5);gsClump(x1-.95-clq()*.35,y,.26+clq()*.08,.55+clq()*.2,0)}
  for(let i=0;i<L*2.2;i++){const y=a+.25+clq()*(L-.5),p=clq()<.55?.2:clq()<.5?.4:.8;gsClump(x0+.35+clq()*1.1,y,.3+clq()*.1,p===.8?1.0+clq()*.3:.65+clq()*.3,p)}
  block(x0,a,x1+.02,b,.18,0)}
 // clipped yew cones between the bays (the piers between the window pairs), standing in the bed
 const y0=-35.1,bw=5.4;for(let i=1;i<13;i++){const y=y0+bw*i;if(y<-19.4||y>7.4||abs(y)<4)continue;prism(36.9,y,.42,.36,.07,.5,10,43);prism(36.9,y,.36,.04,.5,2.15,10,43)}
 // climbing roses up the two pilasters either side of the porch
 gsRoses('x',X,1,-3.08,-2.32,.2,5.4);gsRoses('x',X,1,2.32,3.08,.2,5.6);
 // a stone urn with a clipped box ball either side of the porch steps, at the bed's end
 for(const s of [-1,1])gsUrn(38.95,s*3.95);
 OCC.length=o0;lamps.length=n0}

// ---------- the gravel walks: a flush stone edging where they meet the lawn and the duff (flat, at their own level: nothing to trip on) ----------
function clEdges(){pz(.026,-43.1,-40.4,-42.94,.1,32);pz(.026,-43.1,1.9,-42.94,28.8,32);pz(.026,-40,-44.5,-38.6,-44.34,32);pz(.026,-40.16,-44.5,-40,-40.4,32);
 pz(.026,-60.5,.04,-43.1,.2,32);pz(.026,-60.5,1.8,-43.1,1.96,32)}
// ---------- Whitcombe's window boxes: painted timber boxes under the lawn front's windows, geraniums, trailing ivy and white alyssum ----------
// a clump of flowers standing at height z (gsClump's crossed cards, lifted)
function clClump(x,y,z,r,h,pal){const G=LEAF.grass,a0=clq()*PI,sd=clq();late(()=>{AO=.85;PAR=[pal,sd,0];for(let i=0;i<3;i++){const a=a0+i*PI/3,c=cos(a)*r,s=sin(a)*r;quad([x-c,y-s,z],[x+c,y+s,z],[x+c,y+s,z+h],[x-c,y-s,z+h],115,[G[0],G[1],G[2],G[3]],[0,0,1])}PAR=[0,0,0];AO=1})}
function clWindowBoxes(){const X=-60.5;for(const z of [1.1,4.3])for(const y of [-5.6,-1.8,3.8,7.6]){const z0=z-.3;
  box(X,y-.85,z0,X+.3,y+.85,z0+.24,92);box(X+.3,y-.85,z0+.04,X+.32,y+.85,z0+.2,13);box(X,y-.9,z0-.05,X+.26,y-.82,z0,44);box(X,y+.82,z0-.05,X+.26,y+.9,z0,44);
  box(X+.03,y-.8,z0+.2,X+.27,y+.8,z0+.24,111);
  for(let i=0;i<6;i++){const yy=y-.68+i*.272;clClump(X+.16,yy,z0+.22,.16,.26+clq()*.1,clq()<.75?.2:.4)}
  for(let i=0;i<4;i++){const yy=y-.6+i*.4;late(()=>{const L=LEAF.ivy;AO=.9;PAR=[clq(),0,0];quad([X+.31,yy-.12,z0+.22],[X+.31,yy+.12,z0+.22],[X+.33,yy+.1,z0-.32-clq()*.2],[X+.33,yy-.1,z0-.3],47,L,[1,0,0]);PAR=[0,0,0];AO=1})}}}
function campusLook(){clFront();clEdges();clWindowBoxes()}

// contact shadows: where things stand on the ground it darkens a little under and round them (the sun's map is too coarse for a bench's foot or a wall's toe).
// x, y, half sizes, strength; soft-edged rectangles, drawn day and night under the pools. The avenue's redwoods add their own (grounds.T, patch.py)
const CLAO=[];
{const A=(x,y,hx,hy,k=.45)=>CLAO.push([x,y,hx,hy,k]);
 for(const [x,y] of [[-24.1,33.3],[-49,-.1],[-55,-.1]])A(x,y,.95,.32,.5);A(44,-17.2,1.0,.32,.5);A(44,5.6,1.0,.32,.5);
 for(const [x,y] of [[6.2,45.8],[-41.5,45],[-43.5,-20],[-43.5,4],[-58.6,3.2],[43,-14],[43,2.4],[2.2,35.8]])A(x,y,.2,.2,.55);
 for(let x=67;x<240;x+=27){A(x,-10.1,.2,.2,.5);A(x+13.5,-1.5,.2,.2,.5)}
 for(const y of [-10,-1,8,17,26])A(-43.6,y,.36,.36,.5);for(const s of [-1,1])A(38.95,s*3.95,.32,.32,.5);
 A(49,-5.8,.95,.95,.55);for(const y of [-9.9,-1.7])A(60,y,.55,.55,.5);for(const x of [-43.1,-39.4])A(x,29,.35,.35,.5);
 A(38.42,-11.7,.12,8.2,.35);A(38.42,5.7,.12,2.2,.35);                        // the bed's kerb along Main's front
 A(-38.1,0,.12,19.9,.4);A(-16,36.95,10,.12,.4);A(-26.15,35,.12,1.9,.35);       // North Hall's back, the kitchens' and laundry's feet on the court
 A(-5,53.4,61,.14,.4);A(29,46.6,20,.14,.4);A(-32,46.6,6,.14,.4);               // the service lane's walls
 A(-60.6,-12.4,.14,.5,.35);A(-60.6,13.5,.14,.6,.35);A(-57.9,1,.45,1.45,.35);    // Whitcombe's corners and porch steps
 }
// ---------- the pools, washes and contact shadows: one small pass, after the grounds' air (see patch.py) ----------
const CLA={};
CLA.mul=6.;CLA.addk=.05;
CLA.init=function(){
 const vs=`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec4 L;out vec3 q,w;void main(){L=b;q=c;w=a;gl_Position=vp*vec4(a,1.);}`;
 // q.z: 0 a pool (q.xy -1..1, L.w strength), 1 a wall wash (L.xyz the lantern, L.w strength), 2 a contact shadow (q.xy metres from its middle, L half sizes, margin, strength)
 const fs=`precision highp float;in vec4 L;in vec3 q,w;uniform vec3 eye;uniform float lk,fogK,tm,mode;out vec4 frag;
 void main(){if(q.z>1.5){vec2 d=abs(q.xy)-L.xy;float sd=length(max(d,0.))+min(max(d.x,d.y),0.),ao=L.w*smoothstep(L.z,-L.z*.35,sd)*exp(-length(w-eye)*fogK*.7);frag=vec4(vec3(1.-ao),1.);return;}
  float v;if(q.z<.5){float d=dot(q.xy,q.xy);if(d>1.)discard;v=L.w*(1.-d)*(1.-d)*(.75+.25*(1.-sqrt(d)));}
  else{vec3 r=w-L.xyz;float d2=dot(r,r);v=L.w*2.2/(1.+d2*.55)*smoothstep(9.,1.,d2);}
  v*=lk*exp(-length(w-eye)*fogK)*(1.+.03*sin(tm*7.+w.x*3.));frag=vec4(vec3(1.,.70,.40)*v*(mode<1.5?CLM:CLA_),0.);}`.replace('CLM',CLA.mul.toFixed(3)).replace('CLA_',CLA.addk.toFixed(4));
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 CLA.p=p;CLA.u={};for(const n of ['vp','eye','lk','fogK','tm','mode'])CLA.u[n]=gl.getUniformLocation(p,n);
 const V=[],put=(x,y,z,l,qq)=>V.push(x,y,z,l[0],l[1],l[2],l[3],qq[0],qq[1],qq[2]),C6=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
 const ao=[...CLAO,...(grounds.T||[]).map(([x,y,r])=>[x,y,r*1.35,r*1.35,.5])];
 for(const [x,y,hx,hy,k] of ao){const m=.28+.5*min(hx,hy,1.2),l=[hx,hy,m,k],ex=hx+m,ey=hy+m;for(const [i,j] of C6)put(x+i*ex,y+j*ey,.03,l,[i*ex,j*ey,2])}
 CLA.nA=V.length/10;
 for(const [x,y,z,r,k] of CLP){const l=[x,y,z,k];for(const [i,j] of C6)put(x+i*r,y+j*r,z,l,[i,j,0])}
 for(const [a,b,c,d,Lp,k] of CLW){const l=[...Lp,k];for(const P of [a,b,c,a,c,d])put(P[0],P[1],P[2],l,[0,0,1])}
 CLA.n=V.length/10-CLA.nA;CLA.v=gl.createVertexArray();gl.bindVertexArray(CLA.v);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,40,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,40,28);
 gl.bindVertexArray(null);CLA.ok=true};
CLA.draw=function(vp,eye,mir){if(mir)return;if(!CLA.ok){try{CLA.init()}catch(x){CLA.draw=()=>{};console.warn('campus look',x);return}}
 gl.useProgram(CLA.p);gl.uniformMatrix4fv(CLA.u.vp,false,vp);gl.uniform3fv(CLA.u.eye,eye);gl.uniform1f(CLA.u.lk,NOW.lamp);gl.uniform1f(CLA.u.fogK,NOW.fogD[0]*1.2+.002);gl.uniform1f(CLA.u.tm,clock);
 // depth-tested, no depth written, pulled a hair toward the eye; the alpha (the doorway mask) left alone
 gl.enable(gl.BLEND);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);gl.bindVertexArray(CLA.v);
 // contact shadows: dst*src
 gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);gl.uniform1f(CLA.u.mode,0);gl.drawArrays(gl.TRIANGLES,0,CLA.nA);
 // lamp light on what is there: dst*(1+src), then a little light of its own
 if(NOW.lamp>0){gl.blendFuncSeparate(gl.DST_COLOR,gl.ONE,gl.ZERO,gl.ONE);gl.uniform1f(CLA.u.mode,1);gl.drawArrays(gl.TRIANGLES,CLA.nA,CLA.n);
  gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.uniform1f(CLA.u.mode,2);gl.drawArrays(gl.TRIANGLES,CLA.nA,CLA.n)}
 gl.bindVertexArray(null);gl.disable(gl.POLYGON_OFFSET_FILL);gl.blendFunc(gl.ONE,gl.ONE)};

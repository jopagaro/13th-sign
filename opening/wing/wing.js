'use strict';
// The 13th Sign: the teaching wing of Redwood Academy, Friday 3:30 PM. The third-floor corridor outside Room 12, the stair in the clock tower's foot, the entrance hall and
// the west door to the quad. Written for the opening (../main.js): the engine's common parts (matrices, shapes, the model of Eli, the shaders for people) are taken from
// ../../classroom/classroom.js when the page is built, at the places marked below; plan.js is the building, bake.mjs measures its daylight.
/*@classroom const DATA=window.DATA||// ---------- layout ----------@*/
const occ=[];
/*#plan.js*/
// ---------- everybody here: where they stand, or the way they go ----------
// nobody stops or crosses on the line from the stair to the west door (x 22.6 to 24.5, y -.6 to 1): the camera is there when he steps out into the quad
// the way down: along the corridor, through the arch, round the stair, and what each does at the two ends of it
const DOWNWAY=o=>[[25.2,5.35+o],[23.4+o,5.0],[23.4+o,3.9],[23.7,3.05+o],[26.6,3.05+o],[27.65+o,2.6+o],[27.65+o,-2.1],[27.5+o,-2.95],[26.4,-3.0+o],[22.7,-3.0+o],[21.85,-2.7+o]],UPWAY=o=>DOWNWAY(o).reverse();
const CAST=[
 {who:'s10',look:7,at:[27.6,5.45,-PI/2],sp:1.28,path:[...DOWNWAY(.12),[22.1,-1.0],[22.2,1.6],[23.45,2.05,{wait:14,h:2.18,clip:'talk'}],[22.2,1.6],[22.0,-1.2],...UPWAY(.12),[29.6,5.6],[31.3,3.0,{wait:16,h:1.9,clip:'talk'}]]},
 {who:'toby',look:2,at:[25.05,1.95,2.5],home:2.5,clip:'talk'},{who:'s04',look:5,at:[25.65,1.2,-.7],home:-.7,clip:'idle'},{who:'sebastian',look:1,at:[26.05,6.05,1.9],home:1.9,clip:'talk'},
 {who:'s07',look:10,at:[23.6,-3.05,PI/2],sp:1.16,hold:3,path:[[26.6,-3.0],[27.6,-2.7],[27.65,2.5],[26.8,3.05],[23.6,3.1],[23.35,3.9],[23.4,4.9],[24.8,5.5],[28.0,5.5],[30.6,5.2],[32.9,2.6,{wait:21,h:PI/2}],[30.6,5.3],...DOWNWAY(0),[21.9,.2],[22.3,1.9],[26.9,2.8,{wait:17,h:0}],[22.4,2.2],[22.1,-.9],[21.95,-2.6],[22.8,-3.0]]},
 // the library (library.js; ../../writing/friday-afternoon/SCRIPT.md): Tucker at its doors, Mrs. Finch at the desk, Elliot at the back under the south wall, two boys at the near
 // table and two at the far one. Those with a chair are put on it when the chairs are placed (below); id: what main.js finds them by
 {id:'tucker',who:'tucker',look:4,at:[23.3,.9,-2.4],home:-2.4,clip:'idle'},{id:'finch',who:'finch',look:0,at:[29.7,-6.8,-.45],home:-.45,clip:'idle'},
 {id:'elliot',who:'elliot',look:8,at:[23.8,-18.35,0],home:0,clip:'sit',chair:'elliot'},{id:'max',who:'s09',look:6,at:[29.4,-9.45,PI],home:PI,clip:'sittalk',chair:'near0'},{id:'louis',who:'s13',look:9,at:[29.4,-10.95,0],home:0,clip:'sit',chair:'near3'},
 {id:'gus',who:'s05',look:3,at:[29.4,-13.85,PI],home:PI,clip:'sit',chair:'far1'},{id:'jasper',who:'roommate',look:7,at:[29.4,-15.35,0],home:0,clip:'sit',chair:'far2'},
 // the rest of the house and the staff. Upstairs Mr. Hargreaves with Teddy, and someone for Sebastian to talk to; at the foot of the stair Adrian and Emmett; in the library whoever has an essay left
 {who:'cyrus',look:3,at:[26.95,5.98,-1.85],home:-1.85,clip:'idle'},{who:'hargreaves',look:3,at:[30.35,4.3,.75],home:.75,clip:'talk'},{who:'teddy',look:3,at:[31.0,4.95,-2.4],home:-2.4,clip:'stand'},
 {who:'adrian',look:3,at:[25.5,-1.55,1.35],home:1.35,clip:'talk'},{who:'emmett',look:3,at:[26.4,-1.35,-1.75],home:-1.75,clip:'idle'},
 {who:'ansel',look:3,at:[30,-9.4,PI],home:PI,clip:'sit',chair:'near1'},{who:'felix',look:3,at:[30,-15.4,0],home:0,clip:'sit',chair:'far3'},{who:'henry',look:3,at:[24.4,-9.4,PI],home:PI,clip:'sit',chair:'w10'},{who:'s12',look:3,at:[25.6,-13.8,PI],home:PI,clip:'sit',chair:'w21'},{who:'pierce',look:3,at:[28.8,-13.8,PI],home:PI,clip:'sit',chair:'far0'},
 // ---- great hall (fix-school-2) ---- the Great Hall (greathall.js): Sam and Callum on the first table's benches, Dash on hall duty laying the middle table for supper and fetching from the kitchens' door
 {id:'gh-sam',who:'sam',look:3,at:[GTX[0]-.5,11.35,PI/2],z:Z0,home:PI/2,clip:'sittalk'},{id:'gh-callum',who:'callum',look:3,at:[GTX[0]+.5,11.95,-PI/2],z:Z0,home:-PI/2,clip:'sit'},
 {id:'gh-dash',who:'dash',look:3,at:[29.92,10.2,PI],z:Z0,sp:1.05,path:[[29.92,9.2,{wait:7,h:-PI/2}],[29.92,12.5,{wait:9,h:-PI/2}],[30.1,15.85],[33.1,16.0],[33.2,18.75,{wait:6,h:0}],[33.1,16.0],[30.1,15.85],[29.92,13.6,{wait:5,h:-PI/2}]]}],NCH=CAST.length+1,NW=17+GHWN.length;
// ---------- Room 12's door as it is seen from here, and the two leaves of the west door; hung in their openings by main.js ----------
const LEAF=[],LEAFN=[],LEAFS=[];
{const x=DOOR12,y=CY1+.2,keep=G.length;py(y-.04,-1,x-.455,x+.455,Z3+.012,Z3+2.142,44);py(y-.002,1,x-.455,x+.455,Z3+.012,Z3+2.142,44);for(const s of [-1,1])px(x+s*.455,s,y-.04,y,Z3+.012,Z3+2.142,13);pz(Z3+2.142,x-.455,y-.04,x+.455,y,13);box(x-.42,y-.046,Z3+.05,x+.42,y-.04,Z3+.25,5);ball([x-.37,y-.085,Z3+1.02],.028,5);rod([x-.37,y-.04,Z3+1.02],[x-.37,y-.085,Z3+1.02],.011,5);
 py(y-.047,-1,x-.12,x+.12,Z3+1.5,Z3+1.608,8,T(A.p12));LEAF.push(...G.splice(keep))}
for(const [L,s] of [[LEAFN,1],[LEAFS,-1]]){const keep=G.length,W=2.4,zs=2.8,n=10,h=t=>{const cc=.25*W,R=W/2+cc;return zs+sqrt(max(0,R*R-(t+cc)**2))};
 for(const [x,d] of [[20.7,-1],[20.76,1]])for(let i=0;i<n;i++){const a=1.2*i/n,b=1.2*(i+1)/n,q=(t,z)=>{const p=[x,s*t,z];return [p,[d,0,0],t,z-Z0]},P=[q(a,Z0+.01),q(b,Z0+.01),q(b,h(b)-.01),q(a,h(a)-.01)];for(const k of [0,1,2,0,2,3])vtx(...P[k],60)}
 py(s*.002,-s,20.7,20.76,Z0+.01,h(0)-.01,13);box(20.76,s*.03,Z0+.95,20.79,s*.1,Z0+1.25,44);rod([20.8,s*.065,Z0+1.0],[20.8,s*.065,Z0+1.2],.014,44);L.push(...G.splice(keep))}
// the two leaves of the library's doors, shut in the opening (oak, a frosted pane over a panel, brass), and the thin red book with the envelope on shelf 822
const LEAFA=[],LEAFB=[],LBOOK=[];
for(const [L,s] of [[LEAFA,1],[LEAFB,-1]]){const keep=G.length,x0=s>0?LDX0+.004:LDX+.0015,x1=s>0?LDX-.0015:LDX1-.004,ya=LDY,yb=LDY+.05,z0=Z0+.008,z1=Z0+LDH-.006,m=s>0?x1-.06:x0+.06;
 box(x0,ya,z0,x1,yb,z1,13);
 for(const [y,d] of [[ya,-1],[yb,1]]){const F=(a,b,p,q,m,uv,o=.003)=>py(y+d*o,d,a,b,p,q,m,uv);
  F(x0+.1,x1-.1,z0+1.13,z1-.13,64);for(const x of [x0+.1,(x0+x1)/2,x1-.1])box(x-.014,y,z0+1.1,x+.014,y+d*.012,z1-.1,13);for(const z of [z0+1.13,z0+1.13+(z1-.13-z0-1.13)/2,z1-.13])box(x0+.1,y,z-.014,x1-.1,y+d*.012,z+.014,13);
  F(x0+.09,x1-.09,z0+.24,z0+1.02,44,[0,.667,.5,1]);F(x0+.03,x1-.03,z0+.02,z0+.18,5,null,.004);F(m-.04,m+.04,z0+.95,z0+1.25,5,null,.005);rod([m,y,z0+1.05],[m,y+d*.055,z0+1.05],.012,5,null,6);rod([m,y+d*.055,z0+.98],[m,y+d*.055,z0+1.13],.012,5,null,8)}
 L.push(...G.splice(keep))}
{const keep=G.length,gap=(LSHELF.t[0]+LSHELF.t[1])/2,z=(()=>{const first=GZ+.13,top=6.15-.11,n=max(1,round((top-first)/.335));return first+LSHELF.k*(top-first)/n})(),y=LSHELF.y+.24-.012-.004,h=.235,x0=gap-.012,x1=gap+.012;
 lbook(P3('y',LSHELF.y,1),x0,x1,z,z+h,.24-.016-.17,.24-.016,(6+.6)/16);
 box(x0+.004,y-.15,z+.03,x1-.004,y-.02,z+h+.055,35,C(14));quad([x0+.004,y-.15,z+h+.055],[x1-.004,y-.15,z+h+.055],[x1-.004,y-.02,z+h+.055],[x0+.004,y-.02,z+h+.055],35,C(14));
 LBOOK.push(...G.splice(keep))}
// ---------- the building as triangles: the glass last, because the sun shines through it ----------
const solidN=(()=>{const g=[],p=[];for(let i=0;i<G.length;i+=27){const o=G[i+8]===37?p:g;for(let k=0;k<27;k++)o.push(G[i+k])}G.length=0;for(const v of g)G.push(v);for(const v of p)G.push(v);return g.length/9})();
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});G.length=0;
const GMAX=DATA.light.max.toFixed(4);
/*#light.glsl.js*/
/*@classroom const charPr=program(||// ---------- hero mesh and animation ----------@*/
/*@classroom // ---------- hero mesh and animation ----------||// Eli starts in his seat@*/
const player=makeChar(DOOR12,6.2,PI,LOOKS[0]);player.z=Z3;
const npcs=CAST.map(c=>({...makeChar(c.at[0],c.at[1],c.at[2],{...LOOKS[c.look],who:c.who}),...c,at:0,clip:c.clip||'idle',ph:random(),z:c.z??(c.at[1]>TY-.05?Z3:Z0)}));          // (c.z: the Great Hall's people, under the corridor)
const chars=[player,...npcs];

/*#art.js*/
/*@classroom const tex=(im,rep)=>||let atlasTex@*/
let atlasTex,decorTex,gridA,gridB;

// ---------- light: the measured daylight as two small volumes, and the sun's shadow map of the building ----------
function volume(d,[a,b,c]){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,a,b,c,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);return t}
const LB=DATA.light,SMN=2048,sunM=SUN=>{const c=[27.2,-6,6.2],V=look([c[0]+SUN[0]*30,c[1]+SUN[1]*30,c[2]+SUN[2]*30],c),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const x of [20.3,34.2])for(const y of [-19.95,19.9])for(const z of [.2,18.4])for(let i=0;i<3;i++){const v=V[i]*x+V[4+i]*y+V[8+i]*z+V[12+i];b[i]=min(b[i],v);b[i+3]=max(b[i+3],v)}
 const o=new Float32Array(16),s=i=>2/(b[i+3]-b[i]),m=i=>-(b[i+3]+b[i])/(b[i+3]-b[i]);o[0]=s(0);o[12]=m(0);o[5]=s(1);o[13]=m(1);o[10]=-s(2);o[14]=-m(2);o[15]=1;return mmul(o,V)};let smM=sunM(SUN);
const sunTex=(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,SMN,SMN);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return t})();
function sunShadows(){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sunTex,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,SMN,SMN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,smM);
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0,0);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,solidN);if(props)props.depth();gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f)}
// the windows for the beams and for the floor's reflections: x, middle, half width, sill; head, strength of the beam, of the reflection, 1 = belongs to the corridor
// (the library's, 2: no beam of their own, its dusty air follows the sun's shadow map instead)
const LW=[...LWIN.map(c=>[[LX0-.3,c,LWW/2-.04,LSILL],[LSPR+1.6,0,1.1,2]]),...LEW.flatMap(c=>[[[LX1+.3,c,LEWW/2,Z0+1.1],[Z0+3.1,0,.7,2]],[[LX1+.3,c,LEWW/2,GZ+1.2],[GZ+3.4,0,.7,2]]])];
const WNv=new Float32Array([22,5.7,.66,Z3+1.09, 20.4,0,1.62,6.98, 20.4,0,1.14,Z0, 34.2,2.5,1.5,Z3+.9,...LW.flatMap(q=>q[0]),...GHWN.flatMap(q=>q[0])]),WQv=new Float32Array([Z3+3.26,.020,1,1, 11.6,.0085,1,0, 4.2,0,0,0, Z3+3.16,0,.8,1,...LW.flatMap(q=>q[1]),...GHWN.flatMap(q=>q[1])]);   // (and the Great Hall's and the entrance hall's, rooms 3 and 4: greathall.js)
const EXPO=1.5,LIGHT={sunD:SUN,sunC:[3.6,2.75,1.65],fogC:[.62,.56,.45,.006],morn:[0,0,0,0]};
// Saturday morning (ENV.morning, set by the opening's director): the sun is low in the east-south-east, as on the quad (../../courtyard/layout.js, HOURS.morning), and comes in
// only by the east windows (the corridor's bay, the library's sashes); the west windows and the great window show a bright sky and no sun, so their beams and dust go.
// The measured daylight is the same sky, a little cooler. Friday is the light above, untouched.
const AM={sunD:[.660,-.500,.560],sunC:[3.5,3.0,2.25],fogC:[.58,.60,.62,.006],morn:[-.17,-.05,.13,1]},PM={...LIGHT};let mornNow=0,booted=false;
function morning(on){on=on?1:0;if(on===mornNow)return;mornNow=on;Object.assign(LIGHT,on?AM:PM);smM=sunM(LIGHT.sunD);WQv[1]=on?0:.020;WQv[5]=on?0:.0085;if(booted)reshadow()}
// the shadow map drawn again in the middle of someone else's frame: the whole of it (no scissor), and what was bound put back
function reshadow(){const sc=gl.isEnabled(gl.SCISSOR_TEST),bl=gl.isEnabled(gl.BLEND),fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),v=gl.getParameter(gl.VIEWPORT),dm=gl.getParameter(gl.DEPTH_WRITEMASK),df=gl.getParameter(gl.DEPTH_FUNC);
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);sunShadows();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(v[0],v[1],v[2],v[3]);gl.depthMask(dm);gl.depthFunc(df);if(sc)gl.enable(gl.SCISSOR_TEST);if(bl)gl.enable(gl.BLEND)}
// ---- chapel (fix-school-2) ---- the sun's shadow map is fitted to the chapel while the camera is in it, or looks into it from the quad (chapel.js)
const sunMC=(SUN,B=[8.4,22.4,19.6,42.4,-.1,18.2])=>{const c=[(B[0]+B[1])/2,(B[2]+B[3])/2,(B[4]+B[5])/2],V=look([c[0]+SUN[0]*30,c[1]+SUN[1]*30,c[2]+SUN[2]*30],c),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const x of [B[0],B[1]])for(const y of [B[2],B[3]])for(const z of [B[4],B[5]])for(let i=0;i<3;i++){const v=V[i]*x+V[4+i]*y+V[8+i]*z+V[12+i];b[i]=min(b[i],v);b[i+3]=max(b[i+3],v)}
 const o=new Float32Array(16),s=i=>2/(b[i+3]-b[i]),m=i=>-(b[i+3]+b[i])/(b[i+3]-b[i]);o[0]=s(0);o[12]=m(0);o[5]=s(1);o[13]=m(1);o[10]=-s(2);o[14]=-m(2);o[15]=1;return mmul(o,V)};
let chSunNow='';const chapelSun=eye=>{const lr=eye[0]>-22.4&&eye[0]<8.85&&eye[1]>19.6&&eye[1]<32.4||ENV.open.some(d=>d.name==='longroom'),on=!lr&&(chIn(eye[0],eye[1])&&eye[1]>CHYD-.4||ENV.open.some(d=>d.name==='chapel')),k=(lr?'l':on?'c':'w')+mornNow;if(k===chSunNow||!booted)return;chSunNow=k;smM=lr?sunMC(LIGHT.sunD,[-22.4,9.3,19.6,32.2,-.1,16.6]):(on?sunMC:sunM)(LIGHT.sunD);reshadow()};   // (and the Long Room's, longroom.js)
// ---- athletic (fix-school-2) ---- the same fitted to the Athletic Building while the camera is in it or looks in at its front door (athletic.js)
const athSun=eye=>{if(!(atIn(eye[0],eye[1])||ENV.open.some(d=>d.name==='athletic'))){chapelSun(eye);return}const k='a'+mornNow;if(k===chSunNow||!booted)return;chSunNow=k;smM=sunMC(LIGHT.sunD,[...ATBOX[0],...ATBOX[1],...ATBOX[2]]);reshadow()};
// dust in the two beams
const BEAM=[[22.05,5.05,6.35,Z3+1.1,Z3+3.2],[20.9,-1.55,1.55,7,11.4]],motes=[];for(let i=0;i<130;i++){const b=BEAM[i%5?1:0];motes.push({b,u:random(),v:random(),t:random(),f:random(),s:.005+.007*random()})}
for(let i=0;i<170;i++){const c=LWIN[i%3];motes.push({b:[LX0,c-1.25,c+1.25,LSILL+.1,7.7],u:random(),v:random(),t:random(),f:random(),s:.005+.008*random()})}
// ---- great hall (fix-school-2) ---- dust under the Great Hall's three windows
for(let i=0;i<170;i++){const c=GHWIN[i%3];motes.push({b:[GHX0,c-1.25,c+1.25,LSILL+.1,7.7],u:random(),v:random(),t:random(),f:random(),s:.005+.008*random()})}

// ---------- furniture (../../props): the same pieces and the same pictures on the graphics card as North Hall's ----------
let props=null;const LAMPS=[];if(DATA.props&&window.Props13){props=Props13(gl,DATA.props);const b=props.put('bench',31.5,BY+.42,Z3,0);props.put('plant_tree',33.3,.95,Z3,.4,{s:.95});
 const c=props.put('console',TX1-.34,-1.95+3.95,Z0,-PI/2,{s:.9});props.on(c,'brass_urn',-.45,0,0);props.on(c,'books',.3,0,.1);props.put('longcase_clock',25.95,TY-.27,Z0,PI);props.put('hall_chair',27.2,TY-.42,Z0,PI);props.put('plant_tree',21.35,3.3,Z0,1.1);props.put('lantern',24.65,0,ZT-.34,0,{s:1.5});
 for(const x of [25.45,27.45])props.put('lantern',x,5.7,ZC,0,{s:.72});props.put('lantern',31.6,2.5,ZC-.26,0,{s:.72});
 // the library's furniture: what stands on its floor also stops people (BOXES), and the chairs seat them
 const solid=(...q)=>{const n=props.boxes.length,it=props.put(...q);for(const b of props.boxes.slice(n))BOXES.push([...b,Z0]);return it},chair={},sit=(k,x,y,h)=>chair[k]=solid('hall_chair',x,y,Z0,h);
 const table=(k,x,y,n)=>{const b=solid('bench',x,y,Z0,0,{s:1.4});for(const s of n)sit(k+s,x+(s%2?.62:-.62),y+(s<2?.84:-.84),s<2?PI:0);for(const d of [-.62,.62])LAMPS.push(props.on(b,'oil_lamp',d,0,.4));return b};
 {const near=table('near',29.4,-10.2,[0,1,2,3]),far=table('far',29.4,-14.6,[0,1,2,3]),w1=table('w1',25.0,-10.2,[0,3]),w2=table('w2',25.0,-14.6,[1,2]);
  props.on(near,'books',.1,-.12,.35);props.on(far,'books',-.15,.1,-2.6);props.on(w1,'books',.25,.05,1.2);
  const el=solid('round_table',23.8,-17.9,Z0,0,{s:.75,round:1});sit('elliot',23.8,-18.75,0);LAMPS.push(props.on(el,'oil_lamp',-.22,.18,0,{s:.85}));
  solid('longcase_clock',30.95,LY1-.24,Z0,PI);props.put('oil_lamp',30.62,-6.0,Z0+.98,0);props.put('books',28.75,-6.05,Z0+.98,.1);LAMPS.push(props.placed.at(-2));
  if(props.index['obj_G-07'])solid('obj_G-07',23.62,-12.3,Z0,.6);props.put('bust',LX0+.21,-9.46,6.15,PI/2,{shadow:false});props.put('bust',LX0+.21,-14.72,6.15,PI/2,{shadow:false});props.put('china_vase',LX0+.2,-12.1,1.95,PI/2,{shadow:.3});
  props.put('chandelier',25.0,-12.4,LZC);props.put('chandelier',29.4,-12.4,LZC);}
 ghProps(props);          // ---- great hall (fix-school-2) ---- the Great Hall's and the entrance hall's furniture (greathall.js)
 athProps(props);          // ---- athletic (fix-school-2) ---- the tree, the bust, the trunk, a chair (athletic.js)
 ckProps(props);
 r10Props(props);          // ---- lab-room (25 Dec) ---- Thackeray's chair, a plant (room10.js)          // ---- clock room (fix-school-2) ---- the winder's chair, his lantern, a trunk, his books and lamp (clockroom.js)
 chProps(props);          // ---- chapel (fix-school-2) ---- the coronae, the candles in the stalls, the lanterns under the gallery, the choir's chairs (chapel.js)
 for(const n of npcs)if(n.chair&&chair[n.chair])Object.assign(n,props.seat(chair[n.chair]),{home:chair[n.chair].h})}

// ---------- camera, input, game ----------
const keys={};let camYaw=PI,camPitch=.12,dragging=false,state='play',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=player.x,camY=player.y,camZ=Z3,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
/*@classroom const lookBy=||function reset()@*/
/*@classroom const angd=||// where the player's centre may be@*/
// the floors he can stand on at x, y: the one nearest to where he is counts, because the hall lies under the stairs
function floors(x,y){return ckFloors(x,y,r10Floors(x,y,floors0(x,y)))}          // ---- clock room (fix-school-2) ---- the clock stair's treads and the clock room's floor over all the rest (clockroom.js)
function floors0(x,y){const o=[];
 {const a=athFloors(x,y);if(a)return a}          // ---- athletic (fix-school-2) ---- the Athletic Building's floors, stair, landing and balcony (athletic.js)
 {const c=chFloors(x,y);if(c)return c}          // ---- chapel (fix-school-2) ---- its floor, its steps, the stair and the gallery (chapel.js)
 {const g=ghFloor(x,y);if(g!==null)return [g,Z3]}          // ---- great hall (fix-school-2) ---- the Great Hall, its doorway, the dais, the arch and the entrance hall: their floor, and the corridor's over them
 // the library, its doorway, and its stair and gallery (library.js): the ground, a tread, or the gallery over the ground
 if(y<-TY){o.push(Z0);if(y>LY1-.05)return o;if(y<LSY+.02&&x>LS0-.05&&x<LL0){o[0]=Z0+clamp(floor((x-LS0)/LG)+1,0,LN)*LR;return o}if(x>GX-.05||x>=LL0&&y<LSY+.02)o.push(GZ);return o}
 if(y>TY-.02||x>TX1){o.push(Z3);return o}if(!(y<-WELL+.04&&x>FOOT&&x<SX1))o.push(Z0);
 if(x<SX0&&y>WELL-.05)o.push(Z3);else if(y>WELL-.05)o.push(x>=SX1?Zne:Z3-min(11,floor((x-SX0)/GOING)+1)*RISE);else if(x>SX1-.04)o.push(y<-WELL+.12?Zse:Zne-min(17,floor((WELL-y)/GOING)+1)*RISE);else if(y<-WELL+.04&&x>FOOT)o.push(max(Z0,Zse-min(17,floor((SX1-x)/GOING)+1)*RISE));return o}
const floorZ=(x,y,z=player.z)=>{let b=Z0,l=99;for(const f of floors(x,y)){const d=abs(f-z);if(d<l){l=d;b=f}}return b};
// ---- stairs (25 Dec) ---- his height on a flight: the floor averaged over a tread's going along the way he walks, a smooth ramp through the treads instead of a
// jump at every riser (his feet still find the treads: motion.js asks floorZ). A floor more than a riser and a half from the one under him is left out (a well, a gallery)
const stairZ=p=>{const z0=floorZ(p.x,p.y),v=hypot(p.vx,p.vy),ux=v>.05?p.vx/v:sin(p.h),uy=v>.05?p.vy/v:cos(p.h);let s=0,n=0;for(let i=-3;i<=3;i++){const u=i*.04,g=floorZ(p.x+ux*u,p.y+uy*u);if(abs(g-z0)<.3){s+=g;n++}}return s/n};
// the bays between the stacks along the east wall, on the floor z
const LBAYS=(y0,x0,z)=>{const o=[];let a=y0;for(const y of [...LSTK,LY1-.66+.58]){o.push([x0,a,33.44,y-.58,z,z]);a=y+.58}return o};
// where the player's centre may be: x0, y0, x1, y1 and the heights between which that piece of floor lies
const AREAS=[[CX0+.32,CY0+.3,CX1-.4,CY1-.3,Z3,Z3],[BX+.2,BY+.3,CX1-.34,CY0+.5,Z3,Z3],[ARC[0]+.3,TY-.6,ARC[1]-.3,CY0+.5,Z3,Z3],
 [TX0+.32,WELL+.34,SX0+.2,TY-.3,Z3,Z3],[SX0,WELL+.34,SX1+.5,TY-.3,Zne,Z3],[SX1+.34,-TY+.3,TX1-.32,TY-.3,Zse,Zne],[FOOT-.4,-TY+.32,26.0,-WELL-.32,Z0,Zse],[25.9,-TY+.32,SX1+.5,-WELL-.32,2.6,Zse],
 [TX0+.32,-WELL+.3,TX1-.34,TY-.34,Z0,Z0],[TX0+.32,-TY+.34,FOOT-.1,-WELL+.5,Z0,Z0],
 // the small hall before the library's doors
 [SX1+.32,-TY+.3,TX1-.32,-WELL+.4,Z0,Z0],
 // the library: the floor west of the stacks and south to the stair; along the north wall between the cases; the south-west corner; under the landing; the bays between the stacks
 [LX0+.72,LSY+.3,32.15,LY1-.68,Z0,Z0],[26.95,LY1-.8,31.25,LY1-.32,Z0,Z0],[LX0+.72,LY0+.68,LS0-.25,LSY+.35,Z0,Z0],[LL0+.35,LY0+.66,32.15,LSY+.35,Z0,Z0],...LBAYS(LY0+.66,32.0,Z0),
 // the stair, its landing, the gallery and its bays
 [LS0-.3,LY0+.3,LL0+.25,LSY-.35,Z0,GZ],[LL0-.1,LY0+.3,GX-.2,LSY-.35,GZ,GZ],[GX-.25,LY0+.66,33.44,LSY-.3,GZ,GZ],[GX+.35,LY0+.66,32.72,LY1-.66,GZ,GZ],...LBAYS(LY0+.66,32.6,GZ),
 // ---- great hall (fix-school-2) ---- the Great Hall and the entrance hall (greathall.js)
 ...GHAREAS],inA=(x,y,z=player.z)=>{const q=ckA(x,y,z);return q!==null?q:AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]&&(a[4]===undefined||z>a[4]-.5&&z<a[5]+.5))};          // ckA: ---- clock room (fix-school-2) ---- its stair, its gate and its room decide there (clockroom.js)
// ---- chapel (fix-school-2) ---- where he may stand in the chapel, and dust in the light of its west lancets (chapel.js)
AREAS.push(...ATH_AREAS);for(let i=0;i<110;i++){const c=i%2?-61.6:-54.2;motes.push({b:[ATX0+.1,c-2.8,c+2.8,4.3,7.0],u:random(),v:random(),t:random(),f:random(),s:.005+.007*random()})}for(const b of ATMOTES)for(let i=0;i<45;i++)motes.push({b,u:random(),v:random(),t:random(),f:random(),s:.005+.007*random()});          // ---- athletic (fix-school-2) ---- where he may stand in the Athletic Building; dust in its west windows' light
AREAS.push(...CH_AREAS);for(let i=0;i<120;i++){const c=CHWW[i%3];motes.push({b:[CHX0+.1,c-.55,c+.55,CHLS+.2,CHLP+.6],u:random(),v:random(),t:random(),f:random(),s:.005+.007*random()})}
for(let i=0;i<150;i++){const X=LRX0+.1+6.4*(i%3),y=LRYM+.267*(X-LRX0),z=12.75-.574*(X-LRX0);motes.push({b:[X,y-.7,y+.7,z,z+1.2],u:random(),v:random(),t:random(),f:random(),s:.005+.007*random()})}   // the Long Room's west window (longroom.js)
AREAS.push(...CKAREAS,...R10AREAS);BOXES.push(...CKBOXES);          // ---- clock room (fix-school-2) ---- the clock room's floor, the clock, the weights' trunks, the ladder (clockroom.js)
BOXES.push([TX1-.95,1.0,TX1,2.95,Z0],[25.35,TY-.75,27.75,TY,Z0],[20.9,2.75,21.95,TY,Z0],[30.35,BY,32.65,BY+1.05,Z3],[32.75,BY,CX1,1.6,Z3]);
const hit=(x,y,z)=>BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&abs(z-b[4])<1),clear=(x,y,z=player.z)=>inA(x,y,z)&&!hit(x,y,z);
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){const z=c.z;if(!inA(c.x,c.y,z)){if(inA(c.x,oy,z)){c.y=oy;c.vy=0}else if(inA(ox,c.y,z)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1,bz] of BOXES)if(abs(bz-z)<1&&c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 const bx=c.x,by=c.y,here=npcs.filter(n=>!n.gone&&abs(n.z-z)<1),near=(x,y)=>min(9,...here.map(n=>hypot(x-n.x,y-n.y)));
 for(const n of here){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}
 if(!clear(c.x,c.y,z)){if(clear(bx,by,z)&&near(bx,by)>=near(ox,oy)){c.x=bx;c.y=by;return}if(clear(ox,oy,z)){c.x=ox;c.y=oy}else if(!inA(c.x,c.y,z)){let q=null,l=9;for(const a of AREAS){if(a[4]!==undefined&&(z<a[4]-.5||z>a[5]+.5))continue;const x=clamp(c.x,a[0],a[2]),y=clamp(c.y,a[1],a[3]),d=hypot(x-c.x,y-c.y);if(d<l){l=d;q=[x,y]}}if(q)[c.x,c.y]=q}c.vx=c.vy=0}}
/*@classroom function pad()||function update(dt)@*/
const S13=()=>testing?null:window.Sign13,WORLD={ok:clear,floor:floorZ};
/*#walk.js*/
function tick(dt){clock+=dt;walkers(dt,WORLD);for(const n of npcs)animate(n,dt)}
function update(dt){clock+=dt;const p=player;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE?1:0)-(keys.KeyQ?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||S13()&&S13().busy)f=r=0;
 let to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(p.crouch?.85:run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 {const q=to?null:ckSteer(p,want,top,m,run);if(q){want=q[0];top=q[1]}}          // ---- stairs (25 Dec) ---- on the clock stair forward takes him round it, up or down (clockroom.js)
 p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy);
 // down the stairs he comes to the next tread a little before he is over it, so he does not drop from one to the other
 const zf=ckRampZ(p.x,p.y,p.z)??stairZ(p);p.z+=(zf-p.z)*ease(13,dt);          // ---- stairs (25 Dec) ---- a smooth ramp up a flight, a helix up the clock stair, not a jump at each riser
camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.9,dt)*max(.16,.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 walkers(dt,WORLD);for(const c of chars)animate(c,dt)}
// ---------- the camera: anywhere in the air of the corridor or of the stair tower, but not within a flight of stairs, a wall or the furniture ----------
const inR3=(x,y,z,a)=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]&&z>=a[4]&&z<=a[5];
const CAM=[[CX0+.3,CY0+.28,CX1-.36,CY1-.28,Z3+.25,ZC-.42],[BX+.5,BY+.3,CX1-.5,CY0+.4,Z3+.25,ZC-.5],[ARC[0]+.24,TY-.5,ARC[1]-.24,CY0+.5,Z3+.25,Z3+2.45]];CAM.push(...R10CAM);   // visual-places: Room 10 (room10.js)
// the library's doors: libDoor(1) lets him walk (and the camera go) through the opening, libDoor(0) shuts it. The leaves themselves are swung by main.js
let libOpen=false;const LDOORWAY=[LDX0+.33,LY1-.85,LDX1-.33,-TY+.5,Z0,Z0],libDoor=on=>{on=!!on;if(on===libOpen)return;libOpen=on;const i=AREAS.indexOf(LDOORWAY);if(on&&i<0)AREAS.push(LDOORWAY);if(!on&&i>=0)AREAS.splice(i,1)};
// the camera in the library: in the air of the room, under the gallery, on it and over the stair; not in the cases, the furniture, the stair or the gallery's floor. null: not here
const inLibC=(x,y,z)=>{
 if(y>-TY-.02){if(y<-WELL+.3&&x>SX1+.04)return x<TX1-.2&&z>Z0+.3&&z<Zse-.5||null;return null}                                    // the small hall under the landing
 if(y>LY1-.05)return libOpen&&x>LDX0+.1&&x<LDX1-.1&&z>Z0+.3&&z<Z0+LDH-.12;                                                      // the doorway
 if(x<LX0+.55||x>LX1-.45||y<LY0+.25||y>LY1-.2||z<Z0+.35||z>LZC-.35)return false;
 if(y<LY0+.52&&(x<LS0||x>LL0)||y>LY1-.52&&(x<LDX0-.3||x>GX&&z<GZ-GT))return false;
 if((x>GX-.12||x>LL0-.1&&y<LSY+.12)&&z>GZ-GT-.24&&z<GZ+.28)return false;
 if(y<LSY+.12&&x>LS0-.15&&x<LL0&&z<Z0+((x-LS0)/LG+1)*LR+.32)return false;
 for(const s of LSTK)if(abs(y-s)<.42&&(x>32.3&&z<2.8||x>32.85&&z>GZ&&z<6.3))return false;
 if(x>GX-.1&&x<GX+.38&&z<GZ&&LSTK.some(s=>abs(y-s)<.32))return false;
 if(x>33.6&&(z<Z0+1.2||z>GZ&&z<GZ+1.3))return false;
 if(x>28.4&&x<31.0&&y>-6.5&&y<-5.15&&z<Z0+1.35||x>25.15&&x<26.85&&y>LY1-.75&&z<Z0+1.65)return false;
 return !(props&&props.blocks(x,y,z,.12))};
const inC0=(x,y,z)=>{{const a=athCam(x,y,z);if(a!==null)return a&&!(props&&props.blocks(x,y,z,.12))}          // ---- athletic (fix-school-2) ----
 {const q=chCam(x,y,z);if(q!==null)return q&&!(props&&props.blocks(x,y,z,.12))}          // ---- chapel (fix-school-2) ----
 {const q=ckCam(x,y,z);if(q!==null)return q}          // ---- clock room (fix-school-2) ----
 {const q=r10Cam(x,y,z);if(q!==null)return q}          // ---- lab-room (25 Dec) ---- Room 10, its prep room and store stand over the library: theirs first (room10.js)
 const l=inLibC(x,y,z);if(l!==null)return l;const gh=inGHC(x,y,z);if(gh!==null)return gh;          // ---- great hall (fix-school-2) ----
if(CAM.some(a=>inR3(x,y,z,a)))return !(z<Z3+2.3&&hit(x,y,Z3)&&BOXES.some(b=>b[4]===Z3&&x>b[0]-.02&&x<b[2]+.02&&y>b[1]-.02&&y<b[3]+.02&&(b[1]===BY?z<Z3+1.5:y>CY1-.5?z<Z3+2.3:false)));
 if(!(x>=TX0+.3&&x<=TX1-.3&&y>=-TY+.3&&y<=TY-.3&&z>=Z0+.25&&z<=ZT-.6))return false;for(const s of floors(x,y))if(s>Z0&&z>s-.62&&z<s+.3)return false;if(y<-WELL+.3&&x>FOOT+.3&&z<floors(x,y).at(-1)+.3)return false;return true},inC=(x,y,z)=>inC0(x,y,z)||ENV.inC(x,y,z);
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.1;
 if(!inC(...t)){let q=null,l=1.2;for(let i=0;i<24;i++)for(const r of [.08,.16,.3]){const a=i/24*2*PI,x=t[0]+r*cos(a),y=t[1]+r*sin(a);if(r<l&&inC(x,y,t[2])){l=r;q=[x,y]}}if(q)[t[0],t[1]]=q}
 for(let s=.12;s<=3.13;s+=.12)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s)){let a=s-.12,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m,t[2]-d[2]*m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,0)}}
/*@classroom // how solid someone is drawn||let TW=1280@*/
let TW=1280,TH=720;
camera=(c0=>()=>ckCamera(c0()))(camera);          // ---- stairs (25 Dec) ---- on the clock stair the camera trails him round inside the well (clockroom.js)
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=TW;cv.height=TH}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.12,120),view),on=ENV.doorK||0;morning(ENV.morning);athSun(c.eye);ckFrame();WQv[9]=.010*on*(1-mornNow);WQv[10]=.8*on;
 const CH=new Float32Array(chars.flatMap(k=>k.gone||k===player&&ENV.hero<=.002?[0,0,-9]:[k.x,k.y,k.z]));
 const common=pr=>{gl.useProgram(pr.p);const u=pr.u;gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,c.eye);for(const n in LIGHT)if(u[n]){const v=LIGHT[n];v.length===3?gl.uniform3fv(u[n],v):gl.uniform4fv(u[n],v)}
  gl.uniform1f(u.expo,EXPO*(mornNow?1.12:1));gl.uniform1f(u.doorK,on);gl.uniform1f(u.libK,libOpen?1:0);gl.uniform4fv(u.WN,WNv);gl.uniform4fv(u.WQ,WQv);gl.uniform3fv(u.chars,CH);gl.uniform3fv(u.gO,LB.o);gl.uniform3fv(u.gS,LB.n.map(n=>1/(n*LB.step)));gl.uniformMatrix4fv(u.smM,false,smM);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_3D,gridA);gl.uniform1i(u.gA,5);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_3D,gridB);gl.uniform1i(u.gB,6);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,sunTex);gl.uniform1i(u.sm,7);gl.activeTexture(gl.TEXTURE0)};
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,4);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,props&&props.tex||null);if(hallPr.u.ptex)gl.uniform1i(hallPr.u.ptex,3);gl.activeTexture(gl.TEXTURE0);/* ---- wing rooms (fix-school-2) ---- the props' texture array for the carpets (clockroom.js CK_FRAG) */gl.uniform1f(hallPr.u.tm,clock);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);const S=ENV.still;gl.uniform1i(hallPr.u.still,4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,S?S.tex:decorTex);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(hallPr.u.stillK,S?1:0);if(S)gl.uniformMatrix4fv(hallPr.u.stillM,false,S.M||(S.M=mmul(persp(S.fov,S.asp,.1,500),look(S.eye,S.at))));
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);ENV.drawLeaves();ckDraw(c.eye);gl.depthFunc(gl.LESS);
 if(props){common(props.pr);props.draw();props.shadows(vp)}
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 // only those who can be in the picture: in front of the camera, and from the next room only those near its door
 const fx=c.at[0]-c.eye[0],fy=c.at[1]-c.eye[1],fl=hypot(fx,fy)||1,seen=k=>!k.gone&&(k===player||((k.x-c.eye[0])*fx+(k.y-c.eye[1])*fy)/fl>-.8&&(ENV.on()||!ENV.from||ENV.from(k)));
 for(const k of chars.filter(seen).sort((a,b)=>solid(b,c.eye)-solid(a,c.eye))){const vis=solid(k,c.eye);if(vis<.03)continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);
  const tri=()=>gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0);if(vis>.97)tri();else{gl.colorMask(false,false,false,false);tri();gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);tri();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 // dust: specks that drift in the beams
 if(!mornNow)for(const m of motes){const t=clock*.2+m.f*9,[X,y0,y1,z0,z1]=m.b,s=.5+m.t*6+.12*sin(t*1.3),y=mix(y0,y1,m.u)+.12*cos(t),z=mix(z0,z1,m.v)+.08*sin(t*.7),q=[X+s,y+s*SUN[1]/SUN[0],z+s*SUN[2]/SUN[0]];if(q[2]<Z0+.04||hypot(q[0]-c.eye[0],q[1]-c.eye[1],q[2]-c.eye[2])>9)continue;const tw=.25+.75*(.5+.5*sin(clock*1.6+m.f*40))**2;
  gl.uniform3fv(glowPr.u.pos,q);gl.uniform1f(glowPr.u.size,m.s);gl.uniform3f(glowPr.u.colr,1.3*tw,1.05*tw,.7*tw);gl.drawArrays(gl.TRIANGLES,0,6)}
 // the lit wicks of the library's lamps
 if(c.eye[1]<LY1+3)for(const l of LAMPS){const q=[l.x,l.y,l.z+.27*l.s];if(hypot(q[0]-c.eye[0],q[1]-c.eye[1],q[2]-c.eye[2])>16)continue;const f=.85+.15*sin(clock*9+l.x*7)*sin(clock*5.3+l.y);gl.uniform3fv(glowPr.u.pos,q);gl.uniform1f(glowPr.u.size,.17*l.s);gl.uniform3f(glowPr.u.colr,.55*f,.33*f,.13*f);gl.drawArrays(gl.TRIANGLES,0,6)}
 // ---- great hall (fix-school-2) ---- the lanterns and the fire in the Great Hall and the entrance hall
 if(c.eye[2]<Z3-.3&&(c.eye[1]>TY-.6||c.eye[0]>TX1-1.5))for(const l of GHGLOWS){if(hypot(l.p[0]-c.eye[0],l.p[1]-c.eye[1],l.p[2]-c.eye[2])>18)continue;const f=l.fire?.8+.2*sin(clock*11+l.p[0])*sin(clock*7.3):1;gl.uniform3fv(glowPr.u.pos,l.p);gl.uniform1f(glowPr.u.size,l.s*(l.fire?f:1));gl.uniform3f(glowPr.u.colr,l.c[0]*f,l.c[1]*f,l.c[2]*f);gl.drawArrays(gl.TRIANGLES,0,6)}
 if(c.eye[1]<3.7)for(const l of glows){if(hypot(l.p[0]-c.eye[0],l.p[1]-c.eye[1],l.p[2]-c.eye[2])>18)continue;gl.uniform3fv(glowPr.u.pos,l.p);gl.uniform1f(glowPr.u.size,l.s);gl.uniform3f(glowPr.u.colr,.4,.28,.14);gl.drawArrays(gl.TRIANGLES,0,6)}
 if(atIn(c.eye[0],c.eye[1]))athGlows(c.eye,clock,(p,s,r,g,b)=>{gl.uniform3fv(glowPr.u.pos,p);gl.uniform1f(glowPr.u.size,s);gl.uniform3f(glowPr.u.colr,r,g,b);gl.drawArrays(gl.TRIANGLES,0,6)});          // ---- athletic (fix-school-2) ---- its lamps, the steam over the showers (athletic.js)
 // ---- chapel (fix-school-2) ---- its candle flames, the light of the coronae and the sanctuary lamp (chapel.js)
 if(c.eye[1]>19.5&&c.eye[0]<22.6){for(const f of CHFLAMES){if(hypot(f[0]-c.eye[0],f[1]-c.eye[1],f[2]-c.eye[2])>24)continue;const k=.85+.15*sin(clock*9+f[0]*7+f[1]*3)*sin(clock*5.3+f[1]);gl.uniform3fv(glowPr.u.pos,[f[0],f[1],f[2]+.03]);gl.uniform1f(glowPr.u.size,f[4]?.22:.07*(f[3]||1));if(f[4])gl.uniform3f(glowPr.u.colr,.55*k,.05*k,.02*k);else gl.uniform3f(glowPr.u.colr,.62*k,.38*k,.15*k);gl.drawArrays(gl.TRIANGLES,0,6)}
  for(const [x,y] of chHang){gl.uniform3fv(glowPr.u.pos,[x,y,6.45]);gl.uniform1f(glowPr.u.size,.9);gl.uniform3f(glowPr.u.colr,.16,.10,.045);gl.drawArrays(gl.TRIANGLES,0,6)}}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
// ---------- the library as main.js uses it ----------
const inLib=(x,y,z=Z0)=>x>LX0&&x<LX1&&y>LY0&&y<LY1&&z<LZC,onGallery=(x,y,z)=>inLib(x,y)&&x>GX-.4&&z>GZ-.6;
const LIB={
 door:{x:LDX,y:-4.1,half:LDW/2,top:LDH},leafA:LEAFA,leafB:LEAFB,hingeA:[LDX0,LDY],hingeB:[LDX1,LDY],openA:-PI/2*.97,openB:PI/2*.97,libDoor,get isOpen(){return libOpen},
 // where he stands to go in and to come out, and the way he then faces
 outside:[LDX,-2.9,PI],inside:[LDX,-5.35,PI],
 // shelf 822: the thin red book with the envelope (its triangles), where it stands, and where he stands to take it
 book:{verts:LBOOK,at:[(LSHELF.t[0]+LSHELF.t[1])/2,LSHELF.y+.16,GZ+1.25],stand:[33.3,LSHELF.y+.95,PI]},
 desk:{stand:[29.7,-4.95,PI]},finch:[29.7,-6.8,-.45],elliot:{seat:[23.8,-18.57,0],stand:[24.35,-16.85,PI+.33]},
 near:[29.4,-10.2],far:[29.4,-14.6],tucker:[23.3,.9,-2.4],GZ,Z0,pale:PALE,inLib,onGallery};
const place=(x,y,z,h,yaw=h)=>{Object.assign(player,{x,y,z,h,v:0,vx:0,vy:0,roll:0,pit:0});camX=x;camY=y;camZ=z;camYaw=yaw;camPitch=.1;lastLook=-9};
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);const pics=new Image;pics.src=DATA.pics;await pics.decode();decorTex=tex(art(im,pics));
 gridA=volume(LB.a,LB.n);gridB=volume(LB.b,LB.n);if(props){props.build(program,LIGHTSF);await props.load()}sunShadows();booted=true;$('toast').style.display='none';$('title').style.display='none';$('place').innerHTML='<b>Main \u00b7 the tower stair</b><span id="floor">third floor</span> \u00b7 Friday <span id="now">3:30 PM</span>'})();

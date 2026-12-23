// ---------- VIRGO: outside Altair, one in the morning. The road home starts at the kerb across from Altair's door ----------
// w3-links (23 Dec, approved by the lead): the street is Keep Up's own Marlowe Street now, built and drawn by Keep Up's code through
// ../going-home/kroad.js (world.js: KROAD.KX.j 9500, s = 8908 - Keep Up's metre). Altair is Keep Up's (../keep-up/city.js ctyAltair): its door at
// Keep Up's metre 8904, s 4 here, on Keep Up's right, which driving home is the left; its front 13.5 m off Keep Up's line, 15.66 m off this road's
// (world.js OFF). The Porsche and the night's cars stand on the kerb across the street, facing home (the valet parked them; Altair has one).
// This file keeps what moves or is tonight's only: the door's leaf that opens (Keep Up draws it shut), the cars at the kerb, and the light at the kerb.
// (Until 23 Dec this file built its own Marlowe Street, 520 m with Altair on the right, joining Keep Up's road at its metre 6740.)
const ALT={door:4,face:15.66,rec:1.6,leaf:1.05,leafH:3.08};
// the black leaves, opened by q (0 shut, 1 the right leaf open about 1.4 rad, out into the street: it is a fire door), and the light that comes out
const DOORS={q:0,to:0};
function altairDoor(){
 // w3-links: Altair's front is across the street, so the door's frame is turned half round (u into the house, v along Keep Up's road)
 const p0=at(ALT.door,-ALT.face),h=heading(ALT.door)+PI,c=Math.cos(h),sn=Math.sin(h),f=(u,v,z)=>[p0[0]+u*c+v*sn,p0[1]-u*sn+v*c,p0[2]+z];
 const out=[],Q=(A,B,C,D,col,k)=>{for(const w of [A,B,C,A,C,D])out.push(w[0],w[1],w[2],0,0,col[0],col[1],col[2],k)},r=ALT.rec-.05,L=ALT.leaf,H=ALT.leafH,a=1.4*sm(0,1,DOORS.q);
 // left leaf shut; the right one swings on its hinge at v +1.1
 // (Keep Up draws both leaves shut: ../keep-up/city.js ctyAltair. This one swings out over it, and the light of the hall fills the gap it leaves)
 if(DOORS.q>.02){
 const hv=1.1,P=(d,z)=>f(r-d*Math.sin(a),hv-d*Math.cos(a),z);
 Q(P(0,H+.15),P(L,H+.15),P(L,.17),P(0,.17),[.012,.014,.03],5);Q(P(.05,3.05),P(L-.05,3.05),P(L-.05,2.6),P(.05,2.6),[.05,.1,.34],7);
 const g=sm(0,.4,DOORS.q);Q(f(r-.1,-.02,H),f(r-.1,1.1,H),f(r-.1,1.1,.17),f(r-.1,-.02,.17),[.35*g,.55*g,1.6*g],7);Q(f(r-.02,-.02,.172),f(r-.02,1.1,.172),f(-2.4*g,1.6,.172),f(-2.4*g,-.2,.172),[.06*g,.1*g,.42*g],7)}
 helmetQuads(Q);
 return out}
let doorVao=null,doorBuf=null,doorN=0;
function drawAltairDoor(){
 if(eye&&hypot(eye[0]-at(ALT.door)[0],eye[1]-at(ALT.door)[1])>260)return;
 const d=new Float32Array(altairDoor());doorN=d.length/9;
 if(!doorVao){doorVao=gl.createVertexArray();gl.bindVertexArray(doorVao);doorBuf=buff(d);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20)}
 else{gl.bindVertexArray(doorVao);gl.bindBuffer(gl.ARRAY_BUFFER,doorBuf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)}
 gl.drawArrays(gl.TRIANGLES,0,doorN);gl.bindVertexArray(null)}
// what this file adds to the road's own pieces: the cars at the kerb (Keep Up builds the street)
function street(K){kerbCars()}
// the light at the kerb, for the people and the cars there (world.js lights its own pieces, people.js sixAt the people, from beacons): Keep Up's
// lamps on this side (../keep-up/city.js: metres 8882.5, 8906.5, 8930.5, 9.65 m out) and across (8894.1, 8918.5, 8939.1), Altair's blue at its door
function altairLights(){
 const L=(s,x,z,c,l)=>beacons.push({s,p:at(s,x,z),c,r:.001,l});
 for(const s of [25.5,1.5,-22.5])L(s,9.65-2.16-1.1,8.3,SODIUM,30);for(const s of [13.9,-10.5,-31.1])L(s,-9.65-2.16+1.1,8.3,SODIUM,26);
 L(ALT.door,-ALT.face+1.2,2.6,[.3,.48,1],30);L(ALT.door-2.5,-ALT.face+2.6,1.4,[.25,.42,1],16)}
// The night's cars at Altair's kerb, everybody's who went in after Leo's race: Aria's red car where it was on Friday, Alexander's silver GT, Grant's
// Vanquish, Leo's Murciélago (the kit's V10 coupe, in Leo's yellow), Coralie's mother's cream Cabriolet, Scarlett's and Gemma's motorcycles. Across the street, strangers' cars.
// [s, x, mesh, paint (0: the model's own), turn]
// In the order Leo left them (../leo/places.js SLOT), turned round onto the kerb across from Altair by the valet (w3-links): the Porsche at 0, Aria's 9.2 behind it, Grant's 10.6,
// Coralie's 17.6 and Alexander's 25 ahead. Leo leaves his double-parked 15.5 behind; here it is at the kerb there, because the
// kit's v10 model draws white and saloon-like on this page (Leo's world.js prepares it itself), which in the lane reads as a stranger's car. The motorcycles stand on the pavement, out of the way of the talk.
const KERB=[[-9.2,5.9,'aria',0],[25,5.9,'fordgt','gt'],[10.6,5.9,'vanquish',[.07,.08,.075]],[17.6,5.9,'e911',[.62,.55,.42]],[-15.6,5.9,'murci','murci'],
 [-12.4,8.45,'996',[.42,.012,.018],-1.1],[-11.5,8.45,'996',[.035,.12,.5],-1.1],[33.5,5.9,'saloon',[.05,.05,.06]],
 // across the street, at Altair's kerb (Keep Up's kerb line 8.06 is -10.22 here, world.js OFF): strangers' cars, the door left clear
 [-30,-10.22,'saloon',[.3,.3,.32]],[-4,-10.22,'offroad',[.03,.04,.05]],[8.4,-10.22,'saloon',[.018,.018,.022]],[15,-10.22,'offroad',[.3,.3,.32]],[40.6,-10.22,'saloon',[.16,.02,.03]]];
// (further up and down the street Keep Up parks its own: world.js leaves out only its Friday cars at Altair's two kerbs)
function kerbCars(){
 const GT=typeof paintFinish==='function'?paintFinish([.86,.86,.84],{flake:.25,rims:'silver'}):[.86,.86,.84];   // Alexander's white GT (cars-models)
 const MURCI=typeof paintFinish==='function'?paintFinish([1.0,.74,.04],{flake:.35,rims:'silver'}):[1,.74,.04];   // as ../leo/world.js
 for(const [s,x,m,c,t] of KERB){const bike=m==='996',h=(x<0?PI:0)+(t||0),P=at(s,x,bike?.15:0);
  HOME_CARS.push({mesh:m,paint:c==='gt'?GT:c==='murci'?MURCI:c||null,p:P,M:mm(tr(P),mm(rz(-heading(s)-h),bike?ry(x<0?-.17:.17):I)),s})}}

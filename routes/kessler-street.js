// ---------- Kessler Street outside Siberia: one street for every road that passes the door ----------
// The drive from Altair ends here (../altair-to-siberia), Gemini starts and ends here (../gemini) and Going Home starts here (../going-home).
// Each of those roads lists this file in its files.txt and draws what is below with its own kit, so the street is the same on all three.
//
// Coordinates: u is metres along the street from Siberia's steel door, in the direction the drive from Altair comes in and Going Home
// leaves (on toward the cross street, the bridge and the pass), road s = door + u. Gemini's lap runs the street the other way (s = door - u).
// e is the side: +1 Siberia's side (the left as the drive and Going Home go, the right as Gemini rides), -1 across the street.
// Cars at the kerb stand with the traffic of their own side: across the street they face +u, on Siberia's side -u.
const KESSLER={
 // Siberia's front (../gemini/landmarks.js siberia() is the reference): brick, no windows, 12.6 m high, from u -41 to u 25. The steel door at
 // u 0, the stencil beside it (u -4.5 to -2.2) and big up the wall (u -23.4 to -19), the queue rope along the wall from u 1.4 to 11.9.
 // Two roller doors: rollers[0] u 13.5 to 19, shut; rollers[1] u -31 to -26, Siberia's own, rolled up, the ramp down to the bike bay in the
 // hall (../../siberia/scene.js). The motorcycles leave and come back by it: Gemini's line is at u -9, and the race ends rolling up to it.
 front:{from:-41,to:25,h:12.6,door:0,rollers:[[13.5,19],[-31,-26]]},
 // [u, e, model, paint]. 'porsche' is Eli's 911 (its own red), 'aria' her red car: each is drawn only where nobody is driving it.
 // The drive parks both in the bay across the street (../altair-to-siberia ROUTE.park): the Porsche at about u -3, Aria ahead at u 16.
 // '996' is a motorcycle on its stand at the edge of the pavement. Gemma's (blue), Theo's (silver) and Marcus's (red) are not here:
 // they stand in the bike bay inside, by the roller door.
 parked:[
  [-57,1,'saloon',[.3,.3,.31]],[-50,1,'offroad',[.03,.03,.03]],
  [-13.8,1,'996',[.09,.005,.008]],[-12.5,1,'996',[.12,.12,.03]],[-11.35,1,'996',[.014,.1,.05]],[-10.2,1,'996',[.008,.008,.01]],
  [31,1,'e911',[.02,.02,.025]],[38,1,'offroad',[.02,.02,.025]],[45,1,'saloon',[.03,.04,.1]],
  [-47,-1,'offroad',[.2,.21,.23]],[-39.5,-1,'saloon',[.25,.02,.03]],[-3,-1,'porsche',null],[16,-1,'aria',null],[30,-1,'e911',[.5,.5,.52]],[40,-1,'saloon',[.3,.3,.32]]
 ],
 // the man on the door and the queue along the wall, at 1:00 (at 2:00 and 3:15 the queue has gone in; he stands by the door)
 door:{queue:7},
 // The stencil by the door and up the wall, painted into a 512 x 330 cell: the frost star, the name in Russian, the scratches, the Latin name under it.
 // Every road paints it with this, so it is the same lettering on all three. Drawn on the canvas context g, which it leaves as it found it.
 stencil(g,w,h){let sd=77;const rn=()=>((sd=Math.imul(1103515245,sd)+12345|0)>>>0)/4294967296,col='#e6edf5',NAR='Impact,"Arial Narrow Bold","Arial Black",sans-serif',PI=Math.PI;
  g.save();g.textAlign='center';g.textBaseline='middle';g.save();g.translate(256,78);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=11;const r=70;
  for(let i=0;i<6;i++){g.rotate(PI/3);g.beginPath();g.moveTo(0,r*.2);g.lineTo(0,r);g.stroke();for(const t of [.55,.8]){g.beginPath();g.moveTo(-r*.2,r*(t+.16));g.lineTo(0,r*t);g.lineTo(r*.2,r*(t+.16));g.stroke()}}
  g.fillRect(-r*.1,-r*.1,r*.2,r*.2);g.restore();
  g.font='112px '+NAR;g.fillStyle=col;g.fillText('СИБИРЬ',256,222);g.globalCompositeOperation='destination-out';
  for(let i=0;i<9;i++)g.fillRect(58+i*49,160,5,122);for(let i=0;i<900;i++)g.fillRect(rn()*w,rn()*h,1+rn()*5,1+rn()*3);
  g.globalCompositeOperation='source-over';g.font='32px '+NAR;g.fillStyle=col;const L=[...'SIBERIA'],cw=L.map(c=>g.measureText(c).width),tot=cw.reduce((a,b)=>a+b,0)+12*6;let u=256-tot/2;L.forEach((c,i)=>{g.fillText(c,u+cw[i]/2,304);u+=cw[i]+12});g.restore()},
 // The brick of Siberia's front, as the drive lights it. Gemini and Going Home light brick differently and scale it with brick.k.
 brick:[.36,.255,.225],
 // The buildings either side of Siberia, [u0,u1,e,kind,options]. e is +1 on Siberia's side, -1 across the street. 'shed' is a brick front of bays
 // (n of them, one of r roller door, w two rows of windows, d door, as plan says; high adds the top row of windows; lit is the share of windows lit),
 // 'yard' a fenced forecourt with stacked containers. The drive (../altair-to-siberia shed) draws its own sheds from this list; Gemini and Going
 // Home draw both kinds through nbBoxes below.
 next:[
  [-104,-64,1,'shed',{h:9,lay:0,tint:[.4,.33,.3],plan:'rrdrw',lit:.1,high:1}],[-64,-41,1,'shed',{h:8,lay:-1,tint:[.24,.26,.28],n:4,plan:'rrdr'}],
  [25,116,1,'shed',{h:9,lay:1,tint:[.4,.33,.3],plan:'rrdrw'}],[116,150,1,'shed',{h:10,lay:0,tint:[.4,.33,.3],plan:'rwr'}],
  [-72,-14,-1,'yard',{seed:11,rows:4,mast:-44}],[-14,52,-1,'shed',{h:9.5,lay:2,tint:[.42,.35,.32],plan:'rwrdrw',lit:.08,high:1}],[52,116,-1,'yard',{seed:13,rows:3}],[116,150,-1,'shed',{h:9,lay:-1,tint:[.28,.3,.32],plan:'rrr'}]
 ],
 // Boxes that make one entry of next, for a kit that draws boxes: [kind,u0,u1,v0,v1,z0,z1,colour]. v is metres in from the front (negative is out
 // toward the street), u as above. kind 'b' brick, 't' trim, 'd' dark, 'm' metal, 'g' a lit pane or lamp (a flat quad on the plane v0).
 nbBoxes(nb){const [a,b,e,kind,o]=nb,B=[],hs=(i,j)=>{const x=Math.sin(i*12.9898+j*78.233)*43758.5453;return x-Math.floor(x)};
  const mul=(c,k)=>c.map(x=>x*k);
  if(kind==='dress')return KESSLER_DRESS.boxes(nb);   // night-streets: the street's life (below)
  if(kind==='yard'){const C=[[.45,.17,.09],[.08,.2,.34],[.08,.27,.2],[.5,.36,.09],[.34,.36,.38],[.3,.08,.1]],F=[.34,.36,.38];
   B.push(['d',a,b,0,40,0,.05,[.15,.15,.16]]);
   for(let u=a;u<b;u+=3){B.push(['m',u-.04,u+.04,.1,.18,0,2.6,F]);B.push(['m',u,Math.min(b,u+3),.1,.14,2.5,2.58,F]);B.push(['m',u,Math.min(b,u+3),.1,.14,1.3,1.36,F])}
   for(let u=a+6.2,i=0;u<b-5;u+=12.6,i++)for(let r=0;r<o.rows;r++)for(let k=0;k<3;k++){const c=C[Math.floor(hs(i*7+r*3+k,o.seed)*6)],n=1+Math.floor(hs(i*3+r,o.seed+5)*3),x=u+k*3.1;
    for(let z=0;z<n;z++)B.push(['m',x,x+2.44,6+r*6.6,12.1+r*6.6,.05+z*2.6,2.63+z*2.6,mul(c,1.05)])}
   if(o.mast!==undefined){const m=o.mast,z=15;B.push(['m',m-.17,m+.17,.9,1.24,0,z,[.3,.31,.32]],['g',m-.7,m+.7,.5,.5,z-.2,z+.2,[1,.62,.28]])}
   return B}
  const L=b-a,n=o.n||Math.max(2,Math.round(L/6.5)),W=L/n,h=o.h,t=o.tint,tr=[.3,.28,.26],plan=o.plan,dz=0;
  B.push(['b',a,b,0,22,-.2,h,t],['t',a-.1,b+.1,-.3,.2,h,h+.3,tr]);
  for(let i=0;i<=n;i++){const u=Math.min(Math.max(a+i*W,a+.3),b-.3);B.push(['b',u-.3,u+.3,-.22,0,-.2,h,mul(t,.9)])}
  for(let i=0;i<n;i++){const m=a+i*W+W/2,k=plan[i%plan.length];
   if(k==='r'){const w=1.75,hh=3.5;B.push(['m',m-w,m+w,-.12,0,0,hh,[.3,.31,.32]],['t',m-w-.18,m+w+.18,-.12,0,hh,hh+.25,tr],['t',m-w-.18,m-w,-.12,0,0,hh,tr],['t',m+w,m+w+.18,-.12,0,0,hh,tr],['g',m-.5,m+.5,-.2,-.2,hh+.5,hh+.8,[1.5,1.2,.8]])}
   else if(k==='w'){for(let j=0;j<2;j++){const lit=hs(i*3+j,a)<(o.lit??.25);B.push([lit?'g':'d',m-1.9,m+1.9,-.03,-.03,2.4+j*2.6,4.6+j*2.6,lit?[1.4,1.1,.7]:[.05,.06,.08]])}B.push(['t',m-2.1,m+2.1,-.16,0,2.15,2.4,tr])}
   else if(k==='d'){B.push(['d',m-1.2,m+1.2,-.1,0,0,2.5,[.1,.14,.15]],['t',m-1.4,m+1.4,-.14,0,2.5,2.7,tr],['g',m-.3,m+.3,-.2,-.2,3.1,3.4,[1.6,1.2,.7]])}}
  if(o.high)for(let i=0;i<n;i++)for(let j=0;j<3;j++){const m=a+i*W+W*(j+.5)/3,lit=hs(i*3+j,a)<(o.lit??.25);B.push([lit?'g':'d',m-.75,m+.75,-.03,-.03,h-2.2,h-.9,lit?[1.4,1.1,.7]:[.05,.06,.08]])}
  return B}
};
// ---------- night-streets (23 Dec): the club street at 1 to 3 AM, the same on every road that draws KESSLER.next ----------
// Each item is one more entry of KESSLER.next, kind 'dress', drawn from boxes as the buildings are (nbBoxes above), so the drive, Gemini, Going
// Home and Aries show the same things in the same places with no code of their own: the marquee over the queue with its bulbs, a cold neon line
// under Siberia's cornice, fire escapes with lit landings, a painted mural, tags on the roller doors, a hot-dog cart with its umbrella and lamp,
// a lit loading dock with pallets, an all-night bodega, a taxi rank, a dumpster, a phone booth, newspaper boxes. v is metres in from the building
// line (negative toward the street), so everything stands on the walk whatever a road's kerb is; nothing is further out than 2.6 m.
const KESSLER_DRESS=(()=>{
 const IRON=[.06,.062,.07],BULB=[2.2,1.6,.85],hs=(i,j)=>{const x=Math.sin(i*12.9898+j*78.233)*43758.5453;return x-Math.floor(x)};
 const items=[
  [1.2,12.4,1,{it:'marquee'}],[-41,25,1,{it:'neon'}],
  [50.5,58,1,{it:'escape',z:[4.9,7.6],seed:3}],[84.5,92,1,{it:'escape',z:[4.9,7.6],seed:5}],[119,126,-1,{it:'escape',z:[4.3,7.1],seed:7}],
  [61,81,1,{it:'mural'}],[-58,-46,-1,{it:'hoarding'}],
  [-40.5,-37.5,1,{it:'tag',seed:1}],[13.8,18.6,1,{it:'tag',seed:2}],[27,30,-1,{it:'tag',seed:3}],[40.5,43.6,-1,{it:'tag',seed:4}],[66.5,69.5,1,{it:'tag',seed:5,z:1}],
  [11.2,12.9,-1,{it:'cart'}],[.75,6.4,-1,{it:'dock'}],[20.4,24.2,-1,{it:'bodega'}],[52.2,52.7,-1,{it:'taxisign'}],
  [20.6,22.6,1,{it:'dumpster'}],[-21.2,-20.1,1,{it:'booth'}],[-8.2,-6.4,-1,{it:'papers'}]
 ];
 // u0,u1 the extent, e the side; boxes as nbBoxes gives them: [kind,u0,u1,v0,v1,z0,z1,colour]
 function boxes([a,b,e,kind,o]){const B=[],P=(...x)=>B.push(x),m=(a+b)/2;
  switch(o.it){
  case 'marquee':{   // over the queue and the rope, from the steel door on: a black canopy, its fascia, a row of bare bulbs and two brackets
   P('d',a,b,-1.8,0,3.35,3.5,[.035,.035,.04]);P('t',a,b,-1.86,-1.76,3.18,3.52,[.1,.1,.11]);
   for(let u=a+.3;u<b-.2;u+=.5)P('g',u-.07,u+.07,-1.88,-1.88,3.24,3.38,BULB);
   for(const u of [a+.2,b-.2])P('m',u-.04,u+.04,-1.4,0,3.5,4.4,IRON);
   // night-streets pass 2: read from the road: a lit fascia band in Siberia's ice blue with a second row of bulbs on its top edge, and the wall under the canopy washed warm
   P('d',a,b,-1.95,-1.86,3.52,4.3,[.03,.03,.035]);P('g',a+.1,b-.1,-1.97,-1.97,3.6,4.22,[.55,1.25,2.3]);
   for(let u=a+.25;u<b-.2;u+=.42)P('g',u-.07,u+.07,-1.98,-1.98,4.24,4.38,BULB);
   P('g',a+.3,b-.3,-.03,-.03,.35,3.2,[.38,.24,.13]);break}
  case 'neon':{   // a cold tube under the cornice the length of the front, and one up each side of the door
   P('g',a+.5,b-.5,-.47,-.47,10.86,10.95,[.35,.62,1.7]);for(const u of [-1.7,1.7])P('g',u-.05,u+.05,-.06,-.06,.4,3.05,[.4,.7,1.8]);break}
  case 'escape':{   // iron landings with railings, steps between them, a drop ladder; a lit window and a bulb at each landing
   const [z1,z2]=o.z,L=b-a,lit=[1.25,.82,.45];
   for(const [i,z] of [[0,z1],[1,z2]]){P('m',a,b,-1.15,0,z-.08,z,IRON);P('m',a,b,-1.2,-1.14,z+.92,z+.97,IRON);P('m',a,b,-1.2,-1.14,z+.45,z+.49,IRON);
    for(const u of [a,b-.04])P('m',u,u+.04,-1.2,0,z+.92,z+.97,IRON);
    for(let u=a;u<=b+.01;u+=L/7)P('m',u-.02,u+.02,-1.2,-1.14,z,z+.95,IRON);
    const w=a+L*(i?.68:.32);if(hs(o.seed,i)<.8){P('g',w-.6,w+.6,-.02,-.02,z+.25,z+1.95,lit);P('g',w+.95,w+1.08,-.08,-.08,z+2.05,z+2.2,BULB)}else P('d',w-.6,w+.6,-.04,-.02,z+.25,z+1.95,[.04,.05,.07])}
   for(let k=0;k<9;k++){const t=k/9,u=mix_(a+.5,b-1.2,t),z=z1+(z2-z1)*t;P('m',u,u+.32,-1.02,-.22,z,z+.06,IRON)}
   for(const v of [-1.05,-.8])P('m',a+.5,a+.54,v,v+.04,z1-2.3,z1,IRON);for(let z=z1-2.1;z<z1;z+=.35)P('m',a+.5,a+.54,-1.05,-.76,z,z+.03,IRON);break}
  case 'mural':{   // a painted sea under a low sun, waves, a gull, a band of lettering-like strokes: flat paint on the brick
   const z0=4.3,z1=8.5,L=b-a,c=[a+L*.62,z0+2.4];P('t',a,b,-.03,-.01,z0,z1,[.07,.13,.33]);
   for(let i=0;i<6;i++){const zz=z0+2.2+i*.35;P('t',a,b,-.05,-.03,zz,zz+.35,[.09+.13*i,.1+.03*i,.36-.04*i])}
   for(let i=-5;i<=5;i++){const zz=c[1]+i*.32,r=Math.sqrt(Math.max(0,2.9*2.9-(i*.32)*(i*.32)));if(r>.1&&zz>z0+2.1)P('t',c[0]-r,c[0]+r,-.07,-.05,zz,zz+.32,[1.05,.55-.03*i,.14])}
   for(let r=0;r<4;r++)for(let u=a,j=0;u<b-.2;u+=1.6,j++){const zz=z0+.25+r*.5+.18*Math.sin(j*1.7+r);P('t',u,Math.min(b,u+1.2),-.09,-.07,zz,zz+.3,r%2?[.1,.55,.6]:[.85,.9,.92])}
   P('t',a+L*.2,a+L*.27,-.09,-.07,z0+3.6,z0+3.72,[.95,.95,.9]);P('t',a+L*.26,a+L*.33,-.09,-.07,z0+3.5,z0+3.62,[.95,.95,.9]);
   P('t',a+.2,b-.2,-.06,-.04,z0-.25,z0,[.75,.2,.35]);P('t',a+.2,b-.2,-.06,-.04,z1,z1+.2,[.75,.2,.35]);break}
  case 'hoarding':{   // the yard's fence faced with posted bills, end to end, a lamp over them
   const C=[[.7,.18,.12],[.85,.75,.35],[.15,.3,.6],[.9,.88,.8],[.2,.5,.3],[.6,.15,.5]];
   for(let u=a,i=0;u<b-.5;u+=1.3,i++){const c=C[Math.floor(hs(i,7)*6)],z=.5+hs(i,3)*.3;P('t',u,u+1.15,-.12,-.08,z,z+1.6,c);if(hs(i,9)<.5)P('t',u+.1,u+1.05,-.14,-.12,z+.9,z+1.35,C[Math.floor(hs(i,11)*6)])}
   P('g',m-.25,m+.25,-.6,-.6,2.75,2.9,BULB);break}
  case 'tag':{   // spray-painted letters on a door or wall at hand height: strokes in two colours with a dark outline
   const C=[[.95,.25,.6],[.3,.95,.4],[.25,.75,1],[1,.85,.2],[.95,.95,.95]],c1=C[o.seed%5],c2=C[(o.seed+2)%5],z0=(o.z||0)+.75,L=b-a,n=5+o.seed%3;
   for(let i=0;i<n;i++){const u=a+L*(i+.2)/n,w=L/n*.75,h=.9+.3*hs(i,o.seed);P('t',u-.03,u+w+.03,-.2,-.19,z0-.04,z0+h+.04,[.03,.03,.035]);P('t',u,u+.09,-.22,-.2,z0,z0+h,c1);P('t',u,u+w,-.22,-.2,z0+h-.1,z0+h,c1);P('t',u+w-.09,u+w,-.22,-.2,z0+h*.35,z0+h,c1);P('t',u,u+w,-.22,-.2,z0+h*.42,z0+h*.52,c2)}break}
  case 'cart':{   // the hot-dog cart: steel box on two wheels, a striped umbrella, its menu lit and a bulb under the umbrella
   P('m',a,b,-1.45,-.4,.38,1.22,[.62,.63,.66]);P('m',a-.05,b+.05,-1.5,-.35,1.22,1.27,[.4,.41,.43]);P('d',a+.25,a+.4,-1.5,-.35,.06,.48,[.03,.03,.03]);P('m',b+.05,b+.5,-1.0,-.85,1,1.05,IRON);
   P('g',a+.1,b-.1,-1.47,-1.47,.62,1.1,[1.55,1.15,.55]);P('m',m-.03,m+.03,-.95,-.89,1.27,2.3,IRON);
   for(const [d,z,c] of [[1.15,2.3,[.75,.1,.05]],[.85,2.39,[.95,.78,.15]],[.5,2.47,[.75,.1,.05]],[.2,2.54,[.95,.78,.15]]])P('t',m-d,m+d,-.92-d,-.92+d,z,z+.09,c);
   P('g',m-.08,m+.08,-2.08,-2.08,2.12,2.26,BULB);P('g',m-.08,m+.08,.24,.24,2.12,2.26,BULB);break}
  case 'dock':{   // the roller up on the dock across the street, lit warm inside, crates in silhouette, bumpers, a lamp; pallets stacked on the walk
   const d0=a+.1,d1=a+3.4;P('g',d0,d1,-.15,-.15,.05,3.45,[.95,.68,.38]);P('m',d0,d1,-.2,-.15,3.05,3.5,[.18,.19,.2]);
   P('d',d0+.25,d0+1.2,-.3,-.17,.05,1.35,[.03,.025,.02]);P('d',d0+1.35,d0+2.2,-.3,-.17,.05,.85,[.03,.025,.02]);P('d',d0+1.5,d0+2.05,-.3,-.17,.85,1.6,[.03,.025,.02]);
   for(const u of [d0-.3,d1+.05])P('d',u,u+.25,-.45,-.15,.35,1.05,[.04,.04,.04]);P('m',d0,d1,-.5,-.15,0,.04,[.35,.35,.3]);P('g',(d0+d1)/2-.2,(d0+d1)/2+.2,-.35,-.35,3.7,3.85,BULB);
   for(let k=0;k<7;k++){const z=k*.15,j=(hs(k,4)-.5)*.12;P('t',b-1.35+j,b-.15+j,-1.4,-.2,z,z+.13,[.38,.28,.17])}break}
  case 'bodega':{   // an all-night bodega in the shed's front: lit glass, shelves behind it, a striped awning and a pink tube sign
   P('g',a+.2,b-.2,-.17,-.17,.35,2.35,[1.25,1.2,1.02]);for(const z of [.85,1.35,1.85])P('d',a+.3,b-.3,-.21,-.18,z,z+.05,[.05,.05,.06]);
   P('d',m-.5,m+.5,-.25,-.17,.05,2.3,[.05,.045,.04]);P('g',m-.42,m+.42,-.26,-.26,.15,2.2,[.95,.92,.8]);
   for(let i=0;i<8;i++){const u=a+(b-a)*i/8;P('t',u,u+(b-a)/8,-1.35,-.17,2.55,2.62,i%2?[.75,.08,.06]:[.85,.85,.8]);P('t',u,u+(b-a)/8,-1.4,-1.34,2.3,2.62,i%2?[.75,.08,.06]:[.85,.85,.8])}
   P('g',a+.5,b-.5,-.22,-.22,2.75,3.05,[2.1,.35,.95]);break}
  case 'taxisign':{P('m',a+.2,a+.28,-2.6,-2.52,0,2.6,IRON);P('g',a-.25,a+.75,-2.63,-2.63,2.05,2.5,[1.7,1.35,.25]);break}
  case 'dumpster':{P('m',a,b,-1.75,-.2,.15,1.35,[.07,.18,.11]);P('m',a-.05,b+.05,-1.8,-.15,1.35,1.42,[.05,.12,.08]);for(const u of [a+.2,b-.3])P('d',u,u+.1,-1.6,-.35,0,.15,[.02,.02,.02]);
   P('t',a+.3,b-.4,-1.77,-1.76,.6,1.05,[.9,.85,.2]);break}
  case 'booth':{   // a phone booth near the kerb: four posts, dark glass, a lit top panel
   for(const u of [a,b-.06])for(const v of [-2.55,-1.51])P('m',u,u+.06,v,v+.06,0,2.3,[.5,.52,.55]);P('d',a+.06,b-.06,-2.52,-2.5,.2,1.9,[.05,.07,.09]);
   P('m',a,b,-2.55,-1.45,2.3,2.4,[.5,.52,.55]);P('g',a+.05,b-.05,-2.57,-2.57,1.95,2.25,[1.3,1.45,1.6]);P('m',m-.15,m+.15,-1.7,-1.55,1.1,1.5,[.1,.1,.11]);break}
  case 'papers':{const C=[[.6,.08,.06],[.1,.2,.55],[.75,.6,.1]];for(let i=0;i<3;i++){const u=a+i*.6;P('m',u,u+.5,-2.6,-2.15,.25,1.05,C[i]);P('m',u+.05,u+.45,-2.6,-2.55,.12,.25,IRON);P('g',u+.08,u+.42,-2.62,-2.62,.75,.98,[1.1,1.08,.95])}break}
  }
  return B}
 const mix_=(x,y,t)=>x+(y-x)*t;
 return {items,boxes}})();
KESSLER.next.push(...KESSLER_DRESS.items.map(([a,b,e,o])=>[a,b,e,'dress',o]));
KESSLER.parked.push([56.5,-1,'taxi',null],[62.5,-1,'taxi',null]);

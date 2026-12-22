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

// ---------- the Athletic Building's front door, and the car park's side doors (fix-school-2) ----------
// The building's inside is in the wing's scene (wing/athletic.js), its outside in the yard's (athletic/yard.js), so its front door is joined as the chapel's is
// (chapel/join.js): only where both scenes are loaded (Friday afternoon, Saturday morning, Monday), one portal at a time, opening as he comes to it from either side.
// Elsewhere its leaves stay shut and the forecourt ends at the step. The car park's side doors are the yard's alone: oak leaves that swing open as he comes to them
// and shut once he has gone, and while they stand open the yard lets him through (parkWay). Monday has the service gate in the west wall instead, and no west door.
let ATD=null;const PARK={parkW:{x:-15.2,a:0,to:0},parkE:{x:15.2,a:0,to:0}};
HOOKS.connect.push(leaf=>{ATD=null;const W=at('wing'),Y=at('yard');for(const k in PARK){PARK[k].a=PARK[k].to=0;if(Y&&Y.swing&&k in Y.swing){Y.swing[k]=0;Y.parkWay&&Y.parkWay(k,false)}}
 if(!W||!W.ATHLETIC||!Y||!Y.swing||!('athletic' in Y.swing))return;const A=W.ATHLETIC,o=A.door,wing=scenes.wing,yard=scenes.yard;
 const ln=leaf(wing,A.leafN,A.hingeN,-A.open),ls=leaf(wing,A.leafS,A.hingeS,A.open),both={set a(k){ln.a=ls.a=k;Y.swing.athletic=k}};
 const d=doorway('athletic',{env:yard,x:o.x,y:o.y,z:0,h:-Math.PI/2},{env:wing,x:o.x,y:o.y,z:0,h:-Math.PI/2},{half:o.half,top:o.top});
 d.reach=1.3;d.plane=[1,0,0,-o.x-.05];                              // the yard, drawn behind from inside, is cut at the door's face (athletic/patch.py)
 ATD=door(d,both,both,{time:1.0,walk:.6})});
let athErr='';   // (mischief, 24 Dec) wrapped: a throw here once skipped every hook after it for the frame; it is logged once, with its stack, and the frame goes on
HOOKS.step.push((dt,env,p)=>{try{if(!env||!p)return;
 if(ATD){const D=ATD,d=D.d;if(!doorways.includes(d)||!scenes.wing||!scenes.yard){const Y=at('yard');if(Y&&Y.swing)Y.swing.athletic=0;ATD=null}
  else{const side=d.a.env===env?d.a:d.b.env===env?d.b:null;if(side){const dx=side.x-p.x,dy=side.y-p.y,r=Math.hypot(dx,dy),onFloor=Math.abs(p.z-(side.z||0))<.8,toward=(p.vx*dx+p.vy*dy)/Math.max(r,.01)>.3;
   if(D.to&&(r>3.9||!onFloor)){D.swing(0);doorSound('close',{gain:.4})}
   else if(!D.to&&onFloor&&(r<1.3||r<2.4&&toward)&&!env.open.length&&!d.other(env).open.length){D.swing(1);doorSound('open',{gain:.5})}}}}
 // the car park's side doors
 const Y=at('yard');if(Y&&Y.swing&&env===scenes.yard)for(const k in PARK){if(!(k in Y.swing))continue;const P=PARK[k];if(k==='parkW'&&Y.ENV&&Y.ENV.monday)continue;
  const r=Math.hypot(P.x-p.x,-42.1-p.y),inGap=Math.abs(p.y+42.1)<.7&&Math.abs(p.x-P.x)<.75,to=r<3.0?1:r>3.8&&!inGap?0:P.to;   // weekend-fixes: opens from 3 m (was 2.1): at a run he reached the shut way before it had opened and caught on the gap
  if(to!==P.to){P.to=to;doorSound(to?'open':'close',{gain:to?.4:.3})}P.a+=Math.sign(P.to-P.a)*Math.min(Math.abs(P.to-P.a),dt/.9);const e=P.a*P.a*(3-2*P.a);Y.swing[k]=e;Y.parkWay(k,e>.55)}
 // the words in the corner: the building's name while he is in it
 if(env===scenes.wing){const b=env.scene.$('place')?.querySelector('b'),inA=p.x<-39.9,w='Redwood Academy \u00b7 Athletics';
  if(b&&inA&&(!b.dataset.athWas||b.textContent!==w)){if(!b.dataset.athWas)b.dataset.athWas=b.textContent;b.textContent=w}else if(b&&!inA&&b.dataset.athWas){b.textContent=b.dataset.athWas;delete b.dataset.athWas}}}catch(e){const m=String(e&&e.stack||e);if(m!==athErr){athErr=m;console.error('[athletic/join] car park / athletic doors: '+m)}}});
HOOKS.crossed.push((d,from,to)=>d.name==='athletic');

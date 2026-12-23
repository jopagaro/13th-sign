
// ---------- the chapel's door (fix-school-2): the quad's cloister and the chapel are one doorway, and it opens as he comes to it ----------
// The chapel is built in the wing's scene (wing/chapel.js), the door's outside in the quad's (chapel/patch.py), so the door is joined only where both are loaded: the walk
// on Friday afternoon, Saturday morning, Monday. Elsewhere its leaves stay shut. As with the tower's west door (wing/director.js) one portal is drawn at a time: it opens
// only while no other doorway of the two scenes is open, and shuts again once he is well away from it, on either side.
// The Long Room (wing/longroom.js) has a second door to the quad, at the cloister's west end, joined the same way ('longroom'), and its own door from the chapel's
// organ loft, which is all in the wing: a leaf that swings as he comes to it, and lets him through only while it is open.
let CHD=null,LRD=null,LRI=null;
const chJoin=(leaf,name,C,yard,wing)=>{const o=C.door,lw=leaf(wing,C.leafW,C.hingeW,C.open),le=leaf(wing,C.leafE,C.hingeE,-C.open),Y=at('yard'),both={set a(k){lw.a=le.a=k;Y.swing[name]=k}};
 const d=doorway(name,{env:yard,x:o.x,y:o.y,z:0,h:0},{env:wing,x:o.x,y:o.y,z:0,h:0},{half:o.half,top:o.top});
 d.reach=1.3;d.quad=[o.x,o.y-.045,o.half,o.top];                     // the quad, drawn behind from inside, is cut at the wall's face (adapt2.py's oblique plane)
 return door(d,both,both,{time:1.0,walk:.6})};
HOOKS.connect.push(leaf=>{CHD=LRD=LRI=null;const W=at('wing');if(!W||!W.CHAPEL)return;const C=W.CHAPEL,wing=scenes.wing;
 if(C.lr&&C.lr.inner.leaf.length){const I=C.lr.inner;LRI={l:leaf(wing,I.leaf,I.hinge,I.open),I,a:0,to:0}}
 const Y=at('yard');if(!Y||!Y.swing)return;CHD=chJoin(leaf,'chapel',C,scenes.yard,wing);if(C.lr&&'longroom' in Y.swing)LRD=chJoin(leaf,'longroom',C.lr,scenes.yard,wing)});
const chStep=(D,name,env,p)=>{const d=D.d;if(!doorways.includes(d)||!scenes.wing||!scenes.yard){const Y=at('yard');if(Y&&Y.swing)Y.swing[name]=0;return false}
 const side=d.a.env===env?d.a:d.b.env===env?d.b:null;if(!side)return true;
 const dx=side.x-p.x,dy=side.y-p.y,r=Math.hypot(dx,dy),onFloor=Math.abs(p.z-(side.z||0))<.8,toward=(p.vx*dx+p.vy*dy)/Math.max(r,.01)>.3;
 if(D.to&&(r>3.9||!onFloor)){D.swing(0);doorSound('close',{gain:.35})}
 else if(!D.to&&onFloor&&(r<1.3||r<2.4&&toward)&&!env.open.length&&!d.other(env).open.length){D.swing(1);doorSound('open',{heavy:true,gain:.55})}
 return true};
HOOKS.step.push((dt,env,p)=>{if(CHD&&!chStep(CHD,'chapel',env,p))CHD=null;if(LRD&&!chStep(LRD,'longroom',env,p))LRD=null;
 // the loft's door: open while he is near it on either side, shut (and not to be walked through) once he is not
 if(LRI&&env===scenes.wing){const q=LRI.I.at,r=Math.hypot(q[0]-p.x,q[1]-p.y),near=r<2.1&&Math.abs(p.z-q[2])<1.;const to=near?1:r>3.2||Math.abs(p.z-q[2])>1.5?0:LRI.to;
  if(to!==LRI.to){LRI.to=to;doorSound(to?'open':'close',{gain:to?.4:.3})}LRI.a+=Math.sign(LRI.to-LRI.a)*Math.min(Math.abs(LRI.to-LRI.a),dt/.8);const e=LRI.a*LRI.a*(3-2*LRI.a);LRI.l.a=e;
  const A=LRI.I.area;A[4]=A[5]=-99;if(e>.8){A[4]=4.9;A[5]=5.2}}
 // the words in the corner: the chapel's or the Long Room's name while he is in it, the wing's again when he leaves
 if(env===scenes.wing){const b=env.scene.$('place')?.querySelector('b'),lr=p.y>20&&p.x<8.9&&p.x>-22.5,inC=lr||p.y>23.3&&p.x<22.2,w=lr?'Redwood Academy \u00b7 the Long Room':'Redwood Academy \u00b7 the chapel';
  if(b&&inC&&(!b.dataset.was||b.textContent!==w)){if(!b.dataset.was)b.dataset.was=b.textContent;b.textContent=w}else if(b&&!inC&&b.dataset.was){b.textContent=b.dataset.was;delete b.dataset.was}}});
HOOKS.crossed.push((d,from,to)=>{if(d.name!=='chapel'&&d.name!=='longroom')return false;if(to.name==='wing')scene13('dorm-hall',{fade:2});return true});

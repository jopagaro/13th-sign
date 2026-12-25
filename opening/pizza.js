// ---------- Adrian's pizza, the box itself (visual-places, 24 Dec 2026) ----------
// activities' errand (systems/minigames/weekend.js 'pizza', opening/play.js pizzaStep/dropPizza) had only its marker. This draws Tony's box (the same
// kraft box and print as the open one on North Hall's common-room table, dorm.js): from 9:30 it waits at the foot of the Lodge Gate's east pier (Play13's
// PIZZA, where the marker is); taken, it is in both of Eli's hands (MOVES13 'carry') across the quad and up through North Hall; dropped (slid, or Mr.
// Briggs), it lies where it fell, PIZZA moved there by dropPizza; given, it goes from his hands to the common-room table beside the open one and stays.
// Read only: Errands13.state/step and PlayNight.carrying(); nothing of the errand's own is changed here.
// The yard draws it as one more parked "car" (props/things.py 'pizza_box', Hold.carDrawer); North Hall as a Leaf in the hall's own materials
// (material 8 reads dorm.js's decor sheet: its 'lid' picture on top, the 'card' swatch for the sides).
(()=>{
 const {PI,sin,cos}=Math,HOUSE=21*60+30,LAST=22*60+30,TABLE={x:4.07,y:25.34,z:.452,h:.14};
 let Y=null,yb=null,hb=null,move=null,was='',gate=null,lastHall=null;
 const clock=()=>((($S.time.get()%1440)+1440)%1440);
 // the box in hall materials: 9 numbers a vertex (place, normal, uv, material), origin under its middle as things.py's
 function hallVerts(){const v=[],w=.18,h=.046,R=[1024,768,1280,1024].map(q=>q/2048),C=[(512+64*3+32)/2048,(512+64*1+32)/2048],D=[(512+64*7+32)/2048,(512+64*0+32)/2048];
  const q=(a,b,c,d,n,uv)=>{for(const [p,t] of [[a,uv[0]],[b,uv[1]],[c,uv[2]],[a,uv[0]],[c,uv[2]],[d,uv[3]]])v.push(...p,...n,...t,8)};
  const fl=u=>[u,u,u,u];
  // the lid, its print read from the flap side (+y): the picture's top edge away from the flap
  q([-w,-w,h],[w,-w,h],[w,w,h],[-w,w,h],[0,0,1],[[R[2],R[1]],[R[0],R[1]],[R[0],R[3]],[R[2],R[3]]].map(([a,b])=>[a,b]));
  q([-w,w,0],[-w,-w,0],[w,-w,0],[w,w,0],[0,0,-1],fl(C));
  for(const [n,a,b] of [[[0,-1,0],[-w,-w],[w,-w]],[[1,0,0],[w,-w],[w,w]],[[0,1,0],[w,w],[-w,w]],[[-1,0,0],[-w,w],[-w,-w]]]){
   q([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],h],[a[0],a[1],h],n,fl(C));
   const o=.002,ax=a[0]+n[0]*o,ay=a[1]+n[1]*o,bx=b[0]+n[0]*o,by=b[1]+n[1]*o;q([ax,ay,.031],[bx,by,.031],[bx,by,.034],[ax,ay,.034],n,fl(D))}   // the lid's edge over the base
  return v}
 function hallDrawer(env){return {
  add(T){const v=hallVerts();T.base=new Float32Array(v);T.leaf=new Leaf(GL,v,[0,0],0);T.leaf.turned=undefined},
  set(T,M){const b=T.base,l=T.leaf,o=l.v;for(let i=0;i<b.length;i+=9){const x=b[i],y=b[i+1],z=b[i+2],nx=b[i+3],ny=b[i+4],nz=b[i+5];
    o[i]=M[0]*x+M[4]*y+M[8]*z+M[12];o[i+1]=M[1]*x+M[5]*y+M[9]*z+M[13];o[i+2]=M[2]*x+M[6]*y+M[10]*z+M[14];
    o[i+3]=M[0]*nx+M[4]*ny+M[8]*nz;o[i+4]=M[1]*nx+M[5]*ny+M[9]*nz;o[i+5]=M[2]*nx+M[6]*ny+M[10]*nz;l.o[i+2]=o[i+2];l.o[i+5]=o[i+5]}l.turned=undefined},
  hide(T){const i=env.leaves.indexOf(T.leaf);if(i>=0)env.leaves.splice(i,1)},
  show(T){if(!env.leaves.includes(T.leaf))env.leaves.push(T.leaf);T.last=''},
  remove(T){this.hide(T)}}}
 function make(){if(yb)return true;Y=at('yard');const H=scenes.hall;if(!Y||!H||!H.scene||!globalThis.Hold||!globalThis.THINGS||!THINGS.pizza_box)return false;
  try{yb=Hold.thing('pizza_box',Hold.carDrawer(Y)).hide();hb=Hold.thing('pizza_box',hallDrawer(H)).hide()}catch(e){console.warn('pizza.js',e);yb=hb=null;return false}return true}
 const actor=()=>window.People&&People.actor||null;
 function carry(on){const M=typeof MOVES13!=='undefined'&&MOVES13,A=actor();
  if(on&&!move&&M&&A){try{move=M.play(A,'carry',{size:[.36,.3]})}catch(e){move=null}}
  if(!on&&move){try{move.stop()}catch(e){}move=null}}
 const HOLD={yard:{grip:'both',pitch:0,yaw:0,off:[0,-.02,.07]},hall:{grip:'both',pitch:0,yaw:0,off:[0,0,.11]}};   // on his palms (the yard's Eli and North Hall's stand a shade differently)
 HOOKS.step.push((dt,a,p)=>{
  const E=window.Errands13,PN=window.PlayNight,P=window.Play13;if(!E||!P||!a)return;
  const st=E.state('pizza'),k=E.step('pizza'),w=P.current(),c=clock(),fri=!!(w&&w.id==='fri-afternoon');
  const done=st==='done',held=!!(PN&&PN.carrying());
  const waiting=!done&&!held&&!!P.PIZZA&&(st==='taken'||fri&&c>=HOUSE&&c<LAST&&st!=='declined');
  if(!done&&!held&&!waiting&&!yb)return;
  if(!make())return;
  const n=a.name,mode=done?'table':held?'held':waiting?'ground':'none';
  if(mode==='ground'){hb.hide();carry(false);const x=P.PIZZA[0],y=P.PIZZA[1],key=x.toFixed(2)+','+y.toFixed(2);
   if(was!=='ground'||gate!==key){const first=!gate;gate=key;yb.put({x,y,z:0,h:first?.3:(x*7.3+y*3.1)%(2*PI),roll:0,pitch:0})}}
  else if(mode==='held'){const who=n==='yard'?Y.player:n==='hall'?scenes.hall.scene.player:null;
   if(who){const T=n==='yard'?yb:hb,O=n==='yard'?hb:yb;O.hide();if(T.held!==who)T.hold(who,HOLD[n]);T.show();carry(true)}else{yb.hide();hb.hide();carry(false)}}
  else if(mode==='table'){yb.hide();carry(false);if(was!=='table'){if(was==='held'&&n==='hall')hb.move(TABLE,{secs:.7,arc:.1});else hb.put(TABLE)}hb.show()}
  else{yb.hide();hb.hide();carry(false)}
  was=mode;Hold.step(dt)});
 window.PizzaBox={get yard(){return yb},get hall(){return hb},TABLE};
})();

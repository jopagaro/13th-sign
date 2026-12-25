// ---------- nitrous (25 Dec 2026): how a shot of nitrous looks and sounds ----------
// Drawn and heard, never driven: N2OFX reads the race (r.n2c charges in the save, r.n2u shots used, r.n2t / r.n2e the shot that is lit, the
// rivals' o.n2go / o.n2e) and writes nothing back; the physics, the charges and the rival's one shot are race.js's N2O. Shown only when the
// player has nitrous in a car race: with none, nothing here draws or plays.
//  - HUD: the bottle by the dial (how much of the shot is left; full when one is ready), "N2O ×2" and a pip a shot, the key under it.
//    While a shot is lit: streaks of air from the middle of the picture, a blue rim; a word when a shot is refused (off the throttle, too slow).
//  - A rival's shot: their name and NITROUS, in the callouts' place, and their exhaust's blue flame (fx.js).
//  - Sound: a valve's thump, a whoosh and the hiss of the bottle for as long as it is lit; a rival's, panned and further off.
// The flame (fx.js), the lens kick and the camera (race.js take(), feel.js post) read r.n2e / o.n2e directly.
const N2OFX=(()=>{
 const st={go:-1,fx:-9,no:-9,rv:new Map(),call:null,hiss:null};
 const have=S=>!!S&&!S.p&&S.n2c>0&&typeof N2O==='object'&&N2O.can();
 // ---- sound ----
 const ac=()=>typeof audio==='object'&&audio&&audio.state==='running'&&typeof masters==='object'&&masters&&!muted?audio:null;
 let nb=null;
 function noise(a){if(!nb){nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const w=nb.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1}return nb}
 // the bottle's valve opening: a low thump, a rising whoosh, then the hiss (held by hissLevel while the shot is lit)
 function burst(k,pan){
  const a=ac();if(!a)return;try{const now=a.currentTime,out=a.createStereoPanner();out.pan.value=clamp(pan||0,-.9,.9);out.connect(masters);
   const o=a.createOscillator(),og=a.createGain();o.type='sine';o.frequency.setValueAtTime(92,now);o.frequency.exponentialRampToValueAtTime(38,now+.22);
   og.gain.setValueAtTime(0,now);og.gain.linearRampToValueAtTime(.5*k,now+.012);og.gain.exponentialRampToValueAtTime(.001,now+.3);o.connect(og);og.connect(out);o.start(now);o.stop(now+.32);
   const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=noise(a);f.type='bandpass';f.Q.value=1.1;
   f.frequency.setValueAtTime(420,now);f.frequency.exponentialRampToValueAtTime(3600,now+.35);f.frequency.exponentialRampToValueAtTime(1500,now+.9);
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.34*k,now+.08);g.gain.exponentialRampToValueAtTime(.001,now+1.1);n.connect(f);f.connect(g);g.connect(out);n.start(now);n.stop(now+1.2)}catch(e){}
 }
 // a rival's: the burst, further off, and a short hiss of its own
 function far(k,pan){burst(.55*k,pan);const a=ac();if(!a)return;try{const now=a.currentTime,n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner();
  n.buffer=noise(a);n.loop=true;f.type='highpass';f.frequency.value=3800;p.pan.value=clamp(pan,-.9,.9);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.06*k,now+.1);g.gain.setTargetAtTime(0,now+1.6,.5);
  n.connect(f);f.connect(g);g.connect(p);p.connect(masters);n.start(now);n.stop(now+3.6)}catch(e){}}
 function hissLevel(x){
  const a=ac();if(!a){if(st.hiss&&audio)try{st.hiss.g.gain.value=0}catch(e){}return}
  if(!st.hiss){if(x<=0)return;try{const n=a.createBufferSource(),f=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain();n.buffer=noise(a);n.loop=true;
   f.type='highpass';f.frequency.value=2600;f2.type='peaking';f2.frequency.value=6200;f2.gain.value=7;g.gain.value=0;n.connect(f);f.connect(f2);f2.connect(g);g.connect(masters);n.start();st.hiss={n,g,f}}catch(e){return}}
  try{st.hiss.g.gain.setTargetAtTime(.13*x,a.currentTime,.05);st.hiss.f.frequency.setTargetAtTime(2200+1600*x,a.currentTime,.1)}catch(e){}
 }
 // ---- one frame (ui.js raceUI calls it, after the dial) ----
 function draw(S,t){
  if(!have(S)){hissLevel(0);return}
  const live=phase==='play'&&!paused&&!S.end,e=S.n2e||0;
  // a new shot: the sound and a flash on the bottle
  if(S.n2go!==undefined&&S.n2go!==st.go){st.go=S.n2go;st.fx=t;burst(1,0)}
  if(S.n2no!==undefined&&S.n2no!==st.no){st.no=S.n2no;st.noT=t}
  hissLevel(live?e:0);
  // a rival's shot: the word, the sound panned to where they are
  for(const o of S.o)if(o.n2go!==undefined&&st.rv.get(o)!==o.n2go){st.rv.set(o,o.n2go);const d=o.s-S.s;st.call={t,name:o.d.name};far(clamp(1-abs(d)/140,.3,1),clamp((o.x-S.x)*.12,-.8,.8))}
  ctx.save();
  if(e>.02&&live)streaks(S,t,e);
  bottle(S,t,e);
  if(st.call&&t-st.call.t<1.9){const u=t-st.call.t,a=sm(0,.12,u)*(1-sm(1.5,1.9,u)),dx=(1-sm(0,.18,u))*60;ctx.globalAlpha=a;ctx.shadowColor='#02020c';ctx.shadowBlur=6;ctx.shadowOffsetY=2;
   txt(st.call.name.toUpperCase()+'  ·  NITROUS',640+dx,176,'italic bold 24px Arial',ice,'center',3);ctx.shadowBlur=0;fill(560+dx,192,160,1.5,grad(560,0,720,0,'#b4edff00',ice,'#b4edff00'))}
  ctx.restore()
 }
 // the bottle: by the dial on a desk, inside the N2O button on a touch screen
 function bottle(S,t,e){
  const left=N2O.left(S),lit=S.n2t>=0,full=lit?clamp(1-S.n2t/N2O.DUR):left>0?1:0,flash=1-sm(0,.5,t-st.fx);
  let x=930,y=596,H=78;
  if(mobile){const p=typeof pads==='object'&&pads.find(q=>q[4]==='n2o');if(p){x=p[0]+14;y=p[1]+12;H=p[3]-24}}
  ctx.globalAlpha=1;
  if(!mobile){fill(x-16,y-30,74,H+58,'#070d18a8');ctx.strokeStyle='#fff0ca50';ctx.lineWidth=1;ctx.strokeRect(x-16,y-30,74,H+58)}
  // the bottle itself: a neck, a body, the gas a blue column that falls as the shot burns
  const bw=20,c=lit?ice:left?'#8fd8ff':'#475366';
  fill(x+bw/2-3,y-9,6,7,'#c9d3df');fill(x+bw/2-6,y-13,12,4,c);
  fill(x,y-2,bw,H,'#0b1424');ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.strokeRect(x,y-2,bw,H);
  if(full>0){const g=grad(0,y+H,0,y,'#2f7fff','#9be6ff');fill(x+2,y+H-2-(H-4)*full,bw-4,(H-4)*full,g)}
  if(flash>0){ctx.globalAlpha=flash*.8;fill(x-4,y-6,bw+8,H+8,'#c8f2ff');ctx.globalAlpha=1}
  // the words and the pips: a pip a shot this race may still use
  const tx=x+bw+8;
  if(!mobile){txt('N2O',tx,y+8,'italic bold 14px Arial',left||lit?ice:'#8f97a6','left',1.4);txt('×'+left,tx,y+32,'italic bold 22px Arial',left?paper:'#8f97a6','left');
   for(let i=0;i<N2O.MAX;i++)arc(tx+5+i*12,y+52,4,i<left?ice:'#2a3040',0);
   txt(padSeen&&padDev?'B':'N',x+bw/2,y+H+16,'bold 11px Arial','#ebdcbf','center',1.2)}
  else for(let i=0;i<N2O.MAX;i++)arc(tx+4,y+6+i*12,4,i<left?ice:'#2a3040',0);
  // refused: say why, once
  if(t-(st.noT??-9)<1.3&&!lit){const a=1-sm(.9,1.3,t-st.noT);ctx.globalAlpha=a;txt(S.v<=N2O.VMIN?'N2O  ·  GET GOING FIRST':S.damage>=.6?'N2O  ·  NOT AFTER A KNOCK':'N2O  ·  ON THE THROTTLE',mobile?640:x+21,mobile?150:y-42,'bold 12px Arial','#ffb39f','center',1.6);ctx.globalAlpha=1}
 }
 // streaks of air out from the middle, and a blue rim, while it is lit
 function streaks(S,t,e){
  const day=typeof DAY!=='undefined'&&DAY;ctx.save();ctx.globalCompositeOperation=day?'source-over':'lighter';
  for(let i=0;i<46;i++){const a=i*2.3999+.7,ph=(t*(2.2+.9*(i%5)/5)+i*.137)%1,r0=mix(170,560,ph),r1=r0+mix(40,190,ph),al=e*(day?.22:.3)*sin(ph*PI);
   ctx.strokeStyle='rgba(205,236,255,'+al.toFixed(3)+')';ctx.lineWidth=mix(.8,2.6,ph);ctx.beginPath();ctx.moveTo(640+cos(a)*r0*1.5,372+sin(a)*r0*.82);ctx.lineTo(640+cos(a)*r1*1.5,372+sin(a)*r1*.82);ctx.stroke()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=min(1,e*1.1);
  fill(0,0,1280,720,grad(0,0,1280,0,'#3c8cff55','#3c8cff00','#3c8cff00','#3c8cff00','#3c8cff55'));
  fill(0,0,1280,720,grad(0,0,0,720,'#3c8cff30','#3c8cff00','#3c8cff00','#3c8cff38'));ctx.restore()
 }
 // the touch button is drawn only when there is a shot to fire
 const touchOn=S=>have(S);
 return {draw,touchOn,burst,st}
})();

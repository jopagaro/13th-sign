// ---------- The last record at Siberia (activities-away, 24 Dec 2026; spec §4 #7; Away13 in ./away.js) ----------
// Packed after siberia.js and reactions.js (siberia/build.py), so the page's own names are in reach: player, campaign, state, floorZ, gl, hallVao,
// opaqueN, box, G, MOVES13. Friday 1:00-2:00 AM, step `siberia`; the clock never moves.
// The DJ, from his platform: his record bag is in the bike bay and this side has about ninety seconds left. Eli finds the black bag by the
// tool chest, carries it (both hands, walking: it is heavy) through the room and hands it up at the front of the platform. In time: "Lifesaver",
// water on him all night (flag siberia.water.free) and the riders' reputation. Late: the music stops, the room turns to look at Eli, "Other side
// it is." He still hands it up (no fail), for less.
// The bag is a few boxes of its own drawn right after the hall's solid pass with the hall's own program and lights (a wrapper on gl.drawArrays
// that only acts on that one call), so it sits in the scene's light; when he carries it, it rides in front of him at the carry move's hands.
{const AW=window.Away13,RI=window.Interact13;
 if(AW&&RI&&typeof campaign!=='undefined'&&campaign){
  const ID='record',SECS=90,REST=[-6.1,13.86],UP=[.95,17.35],FRONT=[0,15.95],
        st=()=>AW.state(ID),k=()=>AW.k(ID),dlg=id=>((window.Sign13Data||{}).dialogue||{})[id];
  const R={t:0,on:0,late:0,carry:0,given:0,move:null,shown:0};
  // ---- the bag: canvas body, a flap, two handles; made with the page's own box() into G, taken back out, kept as a little buffer
  const BAG=(()=>{try{const n0=G.length;
    box(-.26,-.12,0,.26,.12,.3,42);box(-.265,-.125,.22,.265,.125,.31,61);box(-.2,-.02,.31,-.16,.02,.42,61);box(.16,-.02,.31,.2,.02,.42,61);box(-.2,-.02,.4,.2,.02,.43,61);
    const v=new Float32Array(G.splice(n0));if(!v.length)return null;
    const vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,v.byteLength,gl.DYNAMIC_DRAW);
    [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
    return {v,out:new Float32Array(v.length),vao,buf,n:v.length/9}}catch(e){console.warn('away-siberia: no bag',e);return null}})();
  // where it is: [x, y, z, heading, tilt]
  function bagAt(){
   if(R.carry){const h=player.h,f=[Math.sin(h),Math.cos(h)];return [player.x+f[0]*.34,player.y+f[1]*.34,(player.z||0)+.82,h,0]}
   if(R.given)return [UP[0],UP[1],1.1,Math.PI*.92,0];
   return [REST[0],REST[1],floorZ(REST[0],REST[1]),.35,.0]}
  function bagUpload(){if(!BAG)return;const [x,y,z,h]=bagAt(),c=Math.cos(h),s=Math.sin(h),v=BAG.v,o=BAG.out;
   // the bag's x is across Eli, its y forward: forward (sin h, cos h), right (cos h, -sin h)
   for(let i=0;i<BAG.n;i++){const j=i*9,lx=v[j],ly=v[j+1],nx=v[j+3],ny=v[j+4];
    o[j]=x+lx*c+ly*s;o[j+1]=y-lx*s+ly*c;o[j+2]=z+v[j+2];o[j+3]=nx*c+ny*s;o[j+4]=-nx*s+ny*c;o[j+5]=v[j+5];o[j+6]=v[j+6];o[j+7]=v[j+7];o[j+8]=v[j+8]}
   gl.bindBuffer(gl.ARRAY_BUFFER,BAG.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,o)}
  if(BAG){const da=gl.drawArrays.bind(gl);let cur=null;const bva=gl.bindVertexArray.bind(gl);
   gl.bindVertexArray=v=>{cur=v;bva(v)};
   gl.drawArrays=(m,first,n)=>{da(m,first,n);if(cur===hallVao&&first===0&&n===opaqueN){try{bagUpload();bva(BAG.vao);da(gl.TRIANGLES,0,BAG.n);bva(hallVao)}catch(e){}}}}
  const carryOn=on=>{R.carry=on;try{const S=window.Sign13;if(S)S.gait=on?'walk':null}catch(e){}
   try{const M=window.MOVES13,who=M&&(M.eli||M.player);if(on&&M&&who&&!R.move)R.move=M.play(who,'carry',{size:[.52,.3]});if(!on&&R.move){R.move.stop();R.move=null}}catch(e){R.move=null}};
  const music=(open)=>{try{const S=window.Sound13;if(S&&S.music)S.music.openness(open,1.2)}catch(e){}};
  function begin(){R.on=1;R.t=0;R.late=0;AW.ui.timer(SECS,'This side');AW.ui.hint('The bag \u00b7 the bike bay, by the tool chest');campaign.mission.objective('The DJ\u2019s bag \u00b7 the bike bay, by the tool chest')}
  function miss(){R.late=1;AW.ui.timer(null);music(.15);try{window.Sound13&&Sound13.duck(true)}catch(e){}
   const L=dlg('play-err-record-miss');(L?campaign.dialogue.play('play-err-record-miss'):Promise.resolve()).then(()=>{try{window.Sound13&&Sound13.duck(false)}catch(e){}music(1)})}
  function handUp(){carryOn(false);R.given=1;R.on=0;AW.ui.clear();
   const late=R.late,talk=late?Promise.resolve():(dlg('play-err-record-give')?campaign.dialogue.play('play-err-record-give'):Promise.resolve());
   return talk.then(()=>{AW.finish(ID);if(!late)AW.pay({rep:3,with:'riders',set:{'siberia.water.free':1},why:'The last record, in time'});else AW.pay({set:{'siberia.record.late':1}});
    AW.paid(late?'The other side':'Water, all night','The DJ');campaign.mission.objective(typeof campaign.mission.step().objective==='function'?campaign.mission.step().objective(campaign):campaign.mission.step().objective)})}
  const firstLine=id=>{const L=dlg(id);const l=L&&L.find(x=>x.text);return l?{who:l.who,text:l.text}:'\u2026'};
  RI.add([
   {id:'away-record-ask',scene:'siberia',at:FRONT,r:1.9,label:'The DJ',when:()=>AW.can(ID),lines:[firstLine('play-err-record-ask')],use:()=>AW.ask(ID).then(ok=>{if(ok)begin()})},
   {id:'away-record-bag',scene:'siberia',at:REST,r:1.35,label:'The record bag',when:()=>st()==='taken'&&k()===0&&!R.carry,lines:['Heavy. Records, and somebody\u2019s sandwich.'],
    use:()=>{carryOn(true);AW.step(ID);AW.ui.hint(R.late?'Up to the platform anyway':'Through the crowd \u00b7 up to the platform');campaign.mission.objective('The bag \u00b7 up to the DJ, the front of the platform')}},
   {id:'away-record-give',scene:'siberia',at:FRONT,r:1.6,label:'Hand the bag up',when:()=>st()==='taken'&&k()===1&&R.carry,lines:[R.late?'I hold it up. He takes it without looking.':'I hold it up. He takes it without missing a beat.'],use:()=>handUp()}]);
  // the countdown, and the record running out (the last ten seconds the music thins: the end of the side)
  const tick=()=>{requestAnimationFrame(tick);if(!window.ready||!player)return;
   if(R.carry&&st()!=='taken'){carryOn(false)}
   const now=performance.now(),dt=Math.min(.1,(now-(R.last||now))/1000);R.last=now;if(!R.on||R.late)return;if(state==='play'&&!campaign.busy)R.t+=dt;const left=SECS-R.t;AW.ui.timer(left,'This side');
   if(left<10&&!R.thin){R.thin=1;music(.45)}if(left<=0){R.thin=0;miss()}};
  requestAnimationFrame(tick);
  // the step ends (Gemini) with the bag in his hands: put it down, quietly
  if(campaign.on)campaign.on('step',()=>{if(R.on||R.carry){R.on=0;carryOn(false);AW.ui.clear();music(1)}});
  window.__awayRecord=R}}
// ---------- The last record's payoff, 3:15 AM, leaving (spec §4 #7: "the DJ plays something with a tape deck in it (a nod, no words)") ----------
// Step going-home, if the bag was up in time (siberia.water.free): about four seconds into the walk back, the DJ drops the record to a cassette:
// a deck's clunk, its motor and hiss, and the room's music muffled as if off a tape for a few seconds before it opens back up. Once; no words.
{const TN={done:0};window.__awayTapeNod=TN;
 const fl=k=>{try{return Sign13.flag(k)}catch(e){return null}};
 function nod(){const S=window.Sound13,inp=S&&S.dialogueInput;if(!inp)return false;const ac=inp.context,t=ac.currentTime+.05,sr=ac.sampleRate;
  const out=ac.createGain();out.gain.value=.55;out.connect(inp);
  const noise=(sec)=>{const b=ac.createBuffer(1,Math.ceil(sec*sr),sr),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=b;return n};
  // the clunk: a click and a thump
  {const n=noise(.08),bp=ac.createBiquadFilter(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=1.4;g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(bp);bp.connect(g);g.connect(out);n.start(t)}
  {const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(55,t+.09);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(out);o.start(t);o.stop(t+.15)}
  // the motor, with a little wow, and the hiss
  {const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createOscillator(),wg=ac.createGain();o.type='sawtooth';o.frequency.value=62;w.frequency.value=4.2;wg.gain.value=1.6;w.connect(wg);wg.connect(o.frequency);
   lp.type='lowpass';lp.frequency.value=260;g.gain.setValueAtTime(0,t+.1);g.gain.linearRampToValueAtTime(.12,t+.35);g.gain.setTargetAtTime(0,t+1.6,.4);o.connect(lp);lp.connect(g);g.connect(out);o.start(t+.1);w.start(t+.1);o.stop(t+4);w.stop(t+4)}
  {const n=noise(6),hp=ac.createBiquadFilter(),g=ac.createGain();hp.type='highpass';hp.frequency.value=4200;g.gain.setValueAtTime(0,t+.2);g.gain.linearRampToValueAtTime(.05,t+.6);g.gain.setTargetAtTime(0,t+3.6,.8);n.connect(hp);hp.connect(g);g.connect(out);n.start(t+.2)}
  // the room's music as if off the tape, then open again (siberia.js sets openness from where he stands: let it take over after)
  try{S.music.openness(.2,.08);setTimeout(()=>{try{S.music.openness(1,2.5);setTimeout(()=>{try{if(typeof sound==='object'&&sound)sound.o=-1}catch(e){}},2600)}catch(e){}},3200)}catch(e){}
  return true}
 function tick(){if(TN.done)return;try{
  const st=Sign13.mission&&Sign13.mission.step&&Sign13.mission.step();if(!st||st.id!=='going-home'){TN.t0=null;return}
  if(fl('err.record')!=='done'||!fl('siberia.water.free')){TN.done=1;return}
  if(TN.t0==null)TN.t0=performance.now();const age=performance.now()-TN.t0;if(age<4000)return;if(age>20000){TN.done=1;return}   // no sound running by then: let it go
  if(nod()){TN.done=1;try{Sign13.flag('siberia.record.nod',1)}catch(e){}}}catch(e){}}
 setInterval(tick,250)}

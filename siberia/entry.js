// ---------- fun-entry (24 Dec): which way he came in, and what he said at the door ----------
// Kessler Street (../routes/altair-to-siberia/walkin.js) offers two ways in, and the flag 'entry.siberia' says which he took:
//  · 'front' (or none): the doorman's check at the top of the steps, as before. After "Full." Eli picks his reply (../systems/entry13.js):
//    "I'm with Aria." plays the rest of the user's own 'siberia-door' word for word; "Gemma's expecting me." plays 'siberia-door-gemma', and
//    Gemma has heard about it by the bikes ('siberia-gemma-expecting', before Aria introduces him). Flag 'entry.reply'.
//  · 'side': he came down the bikes' ramp and stopped at the strip curtain across the roller door (sidedoor.js). This page opens on that
//    picture: the roller panel up (roll, hall shader), Eli 1.5 m outside the curtain facing in, the walking camera behind him, the same
//    framing the drive ended on (its last picture is held 0.3 s over this one). Through the curtain Marcus says the door is for bikes.
//    No doorman's check (it is marked done), and E on the doorman later gets a line about it.
// Every way: the same objective, "Find Aria and Gemma, by the bikes".
// The hand-off (the drive computes the same numbers from these): Eli at SIDE, facing -y; the camera is this page's own walking camera with
// camYaw PI, camPitch .1 and camD 3 (follow(): 3 m behind his head at 1.52, .32 to his right).
const SIDE={x:RD1-.3,y:HY+1.5};
const ENTRY=(()=>{
 const E={roll:0,side:false};
 const S=()=>campaign;
 const way=()=>S()&&window.Entry13?Entry13.way(S()):'';
 // (shots and tests, this page alone: $('start').onclick();ENTRY.arrive())
 E.isSide=()=>{const s=S();if(!s)return false;try{return s.mission.here&&s.mission.step().id==='siberia'&&!s.flag('dlg.siberia-door')&&s.mission.tasksLeft()>0&&way()==='side'}catch(e){return false}};
 // he is put at the curtain, the door up, the camera behind him; the passage and the opening are walkable, the camera may stand in them
 E.arrive=()=>{
  E.side=true;E.roll=1;if(typeof RDLAMP==='object')RDLAMP.i=2.2;
  AREAS.push([RD0+.28,19.3,RD1-.22,HY+1.95,0]);
  CAM.push([RD0+.1,HY-.5,.3,RD1-.1,HY+.5,RDH-.12],[RDX-RDW+.3,HY+.15,.3,RDX+RDW-.3,RDFOOT+1.4,4.8]);
  Object.assign(player,{x:SIDE.x,y:SIDE.y,h:PI,v:0,vx:0,vy:0});player.z=camZ=floorZ(player.x,player.y);
  camX=player.x;camY=player.y;camYaw=PI;camPitch=.1;camD=3;lastLook=clock;state='play';
  const s=S();if(s){s.flag('dlg.siberia-door',1);s.save();sideTalks.push({id:'siberia-door-side',radius:1.9,label:'Talk to the doorman',actor:doorman})}
  greet();
 };
 // through the curtain: Marcus, by his red bike, has seen which door he used
 function greet(){
  const tick=()=>{
   if(!E.side||E.greeted)return;
   const s=S();
   if(s&&state==='play'&&!s.busy&&!ring&&player.y<18.3){
    E.greeted=true;state='talk';gather([marcus]);
    converse('siberia-sidedoor',{cue(){turnTo(marcus,player)}}).then(()=>{disperse();state='play'});return}
   requestAnimationFrame(tick)};
  requestAnimationFrame(tick)}
 // the doorman's check, with the reply chosen after "Full."; say(id|lines) is the page's converse with the doorman framed.
 // With fun-choices (systems/choices.js) the reply is its moment in 'siberia-door' (entry13.js); without it, Entry13.ask between the lines
 E.door=async(cs,say)=>{
  const D=window.Sign13Data&&Sign13Data.dialogue,L=D&&D['siberia-door'],G=D&&D['siberia-door-gemma'],s=S();
  if(window.Sign13Choices&&Sign13Choices.moment){await say('siberia-door');if(s&&Entry13.reply(s)==='jacket'&&D['siberia-door-jacket'])await say('siberia-door-jacket');return}
  if(!window.Entry13||!s||!L||L.length<2||L[0].who!=='DOORMAN'||!G||cs.skipped)return say('siberia-door');
  await say([L[0]]);                                                                // "Full."
  if(cs.skipped){s.flag('dlg.siberia-door',1);return}
  const pick=await Entry13.ask({who:'ELI',def:'aria',options:[{id:'aria',text:L[1].who==='ELI'?L[1].text:"I'm with Aria."},{id:'gemma',text:G[0].text}]});
  s.flag('entry.reply',pick);
  if(!cs.skipped)await say(pick==='gemma'?'siberia-door-gemma':L.slice(1));
  s.flag('dlg.siberia-door',1);s.save()};
 // E on the doorman after the bike door (talkToGuest): his word, and with the Altair doorman's jacket the favour (fun-favours' script)
 E.sideDoorman=say=>{const s=S(),D=window.Sign13Data&&Sign13Data.dialogue;return say('siberia-door-side').then(()=>{if(s&&s.flag('choice.siberia-door-side')==='jacket'&&D['siberia-door-jacket']&&!s.flag('dlg.siberia-door-jacket'))return say('siberia-door-jacket')})};
 // by the bikes, before Aria's introduction: only after "Gemma's expecting me." at the door
 E.beforeGemma=async(id,talk)=>{const s=S();if(id!=='siberia-gemma'||!s||!window.Entry13||Entry13.reply(s)!=='gemma'||s.flag('dlg.siberia-gemma-expecting'))return;await talk('siberia-gemma-expecting')};
 return E})();

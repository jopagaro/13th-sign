// node beaumont-plan.mjs → plan JSON for shoot-grapes.mjs: the Beaumont page at `libra` with the Sterling '03 in Eli's pocket; he gives it to Mr. Beaumont
const through=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120;i++){await w(250);if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(i>6)break}return JSON.stringify({given:Sign13.flag('grapes.given'),inv:Sign13.flag('inv'),said:Sign13.flag('dlg.play-err-grapes-pay')})})()`;
const plan={w:1280,h:720,
 pre:`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&(typeof state==='undefined'||state==='intro');i++){const b=document.getElementById('start');if(b&&b.offsetParent)b.click();await w(300)}await w(2500);Sign13.flag('inv',{'sterling-03':1});return JSON.stringify({state,step,ph:who.philippe&&[who.philippe.x,who.philippe.y]})})()`,
 steps:[
  ["(()=>{const p=who.philippe;Object.assign(player,{x:p.x-1.0,y:p.y-.9,vx:0,vy:0});player.h=Math.atan2(p.x-player.x,p.y-player.y);camX=player.x;camY=player.y;camYaw=player.h;return JSON.stringify({near:nearGuest()&&nearGuest().id})})()",'1-near',1500],
  ["(()=>{Sign13.input.inject('advance');return 'E'})()",'2-give',2200],
  [through,'3-done',1500],
  ["(()=>JSON.stringify({again:nearGuest()&&nearGuest().id}))()",'4-after',500]],
 post:`JSON.stringify({given:Sign13.flag('grapes.given'),inv:Sign13.flag('inv'),step:Sign13.mission.step().id,time:Sign13.time.label()})`};
console.log(JSON.stringify(plan));

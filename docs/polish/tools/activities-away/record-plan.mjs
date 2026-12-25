// node record-plan.mjs [late] → prints the plan JSON for shoot-grapes.mjs (the last record at Siberia, from the DJ's ask to the pay)
const late=process.argv[2]==='late';
const through=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120;i++){await w(250);const C=window.Sign13Choices;if(C&&C.active){C.choose(0);continue}if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(i>6)break}return JSON.stringify({err:Sign13.flag('err.record'),k:Sign13.flag('err.record.k')})})()`;
const use=id=>`(()=>{const s=Interact13.spots.find(s=>s.id==='${id}');return s&&s.when(Interact13.ctx(s))?(s.use(Interact13.ctx(s)),'used ${id}'):'not open ${id}'})()`;
const plan={w:1280,h:720,
 pre:`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<160&&(state!=='play'||Sign13.busy);i++){await w(250);if(Sign13.dialogue&&Sign13.dialogue.active)Sign13.input.inject('advance')}return state+' '+Sign13.busy})()`,
 steps:[
  ["player.x=.2;player.y=15.2;player.vx=player.vy=0;player.h=0;camYaw=0;'at the platform'",'1-dj',1800],
  [use('away-record-ask'),'2-ask',1600],
  [through,'3-taken',800],
  ["player.x=-4.7;player.y=13.95;player.h=-Math.PI/2;camYaw=-Math.PI/2;JSON.stringify({t:__awayRecord.t|0})",'4-bay',1500],
  ...(late?[["__awayRecord.t=89.5;'late'",'4b-late',2500],[through,'4c-late-talk',600]]:[]),
  [use('away-record-bag'),'5-carry',1200],
  ["player.x=-1.2;player.y=14.4;player.h=.6;camYaw=.6+Math.PI*.15;'walking'",'6-crowd',1500],
  ["player.x=.1;player.y=15.4;player.h=0;camYaw=0;'front'",'7-front',1200],
  [use('away-record-give'),'8-give',1500],
  [through,'9-paid',1200]],
 post:`JSON.stringify({err:Sign13.flag('err.record'),water:Sign13.flag('siberia.water.free')||0,late:Sign13.flag('siberia.record.late')||0,rep:Sign13.flag('rep.pts.riders'),time:Sign13.time.label(),step:Sign13.mission.step().id})`};
console.log(JSON.stringify(plan));

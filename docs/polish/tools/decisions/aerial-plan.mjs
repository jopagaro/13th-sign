// node aerial-plan.mjs [q] → plan for shoot.mjs: the yard west of the Taurus barn from above and from the side (decisions, grapeRows)
const q=process.argv[2]||'';
const plan={w:1280,h:720,q,atfn:'((s,x,z)=>[x,s,YZ+z])',
 pre:`(async()=>{await new Promise(r=>setTimeout(r,2500));return JSON.stringify({ph:W.ph,rows:typeof GRAPES!=='undefined'?GRAPES.ROWS:(typeof GRP!=='undefined'?GRP.ROWS:'?'),flags:Sign13Data.playFlags})})()`,
 views:[['south-high',[26,-51,22],[51,-51.5,0],50],['top',[51.5,-44,46],[51.5,-51.5,0],50],['east-eye',[51,-38,1.7],[51,-56,1.2],55],['north',[74,-55,6],[50,-50,0.5],50]]};
console.log(JSON.stringify(plan));

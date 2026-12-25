// node ramp-top.mjs → plan JSON: the bank's side wall seen from the cross street (the valets' ramp ON or OFF, set by the page's hash), HUD hidden
const hide=`for(const e of document.body.querySelectorAll('body > *'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';`;
const plan={w:1100,h:700,pre:`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120&&(S.state!=='play'||Sign13.busy);i++){await w(250);if(Sign13.dialogue&&Sign13.dialogue.active)Sign13.input.inject('advance')}return S.RAMP})()`,
 steps:[["(()=>{"+hide+"S.free={eye:[16,73.5,2.2],at:[25.3,63,1.2],fov:.95};return 'wall'})()",'wall',2500],
        ["(()=>{"+hide+"S.free={eye:[-2.5,72,6.5],at:[16,60,0],fov:1.0};return 'corner'})()",'corner',2500]],post:'S.RAMP'};
console.log(JSON.stringify(plan));

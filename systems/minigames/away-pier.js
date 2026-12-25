// ---------- Photo spot #5, the Long Pier from the end (activities-away for economy's Phone13 spots, 24 Dec 2026; spec §10.2) ----------
// Packed last on the Aries page (routes/aries/files.txt). In the Friday run, after the flag, both cars roll to the end of the Long Pier and Aria
// pulls up level with him for the talk (world.js raceStep). While the 911 stands there, before she pulls away, "E · Photograph the city" is
// offered once: E takes the picture with Phone13.snap('long-pier') (the city across the water behind her, the phone's own picture, its text back).
// The race pages keep the phone shut (road-story.js), so this is the page's own moment. E is caught before the kit's gear keys while the prompt is up.
{const SP={r:null,up:0,el:null,done:0};window.__awayPier=SP;
 const story=typeof location==='object'&&/[#&]m=/.test(location.hash);
 const taken=()=>{try{return !!(window.Sign13&&Sign13.flag('photo.long-pier'))}catch(e){return false}};
 const words=()=>{try{const w=Sign13Data.playWords['play-phone13'].spots['long-pier'];return w&&w.label||'Photograph the city'}catch(e){return 'Photograph the city'}};
 function show(on){if(on===SP.up)return;SP.up=on;if(typeof document!=='object')return;if(on&&!SP.el&&document.body){const e=SP.el=document.createElement('div');
   e.style.cssText='position:fixed;left:50%;bottom:17%;transform:translateX(-50%);z-index:60;pointer-events:none;font:600 15px Georgia,serif;letter-spacing:.06em;color:#f3ead2;background:rgba(10,14,22,.72);border:1px solid rgba(214,184,120,.55);padding:7px 16px;transition:opacity .3s;opacity:0';
   document.body.appendChild(e)}
  if(SP.el){SP.el.textContent='E \u00b7 '+words();SP.el.style.opacity=on?1:0}}
 if(story&&typeof raceStep==='function'){const st0=raceStep;raceStep=(r,h,a)=>{st0(r,h,a);SP.r=r;
   const here=r.end>0&&!r.fail&&r.lead===undefined&&r.v<.8&&!SP.done&&!taken()&&!!window.Phone13;show(here)}}
 if(typeof addEventListener==='function')addEventListener('keydown',ev=>{if(!SP.up||ev.code!=='KeyE'||ev.repeat)return;ev.stopImmediatePropagation();ev.preventDefault();SP.done=1;show(0);
  try{Phone13.snap('long-pier')}catch(e){}},true)}

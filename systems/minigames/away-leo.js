// ---------- The valet run's payoff, Saturday at Leo's, outside Altair (activities-away, round 2; spec §4 #6) ----------
// Packed last on the Leo page (routes/leo/files.txt, after story.js). Friday's guest is in Altair's line again on Saturday night. If Eli parked her
// car clean on Friday (err.valet done, no valet.scratch), then at the kerb after Leo's talk (W.beat 'kerb': the others going in, Aria and Coralie
// by the doors), once he is near the doors, she says it to whoever she is with: play-err-valet-pay ("That's the boy who parks."). Once, as he
// walks; nothing waits on it. talk() holds Aria's "Talk to Aria" while the two lines run (offer() returns while W.talking).
{const VP={done:0,since:null};if(typeof window==='object')window.__awayLeo=VP;
 const fl=k=>{try{return window.Sign13.flag(k)}catch(e){return null}};
 function tick(){try{
  if(VP.done||typeof W!=='object'||!W||typeof STORY==='undefined'||!STORY)return;
  if(fl('err.valet')!=='done'||fl('valet.scratch')||fl('dlg.play-err-valet-pay')){if(fl('dlg.play-err-valet-pay'))VP.done=1;return}
  if(W.ph!=='after'||W.beat!=='kerb'){VP.since=null;return}
  if(VP.since===null)VP.since=W.t;
  const e=W.eli,d=typeof ALT==='object'&&ALT.door?Math.hypot(e.s-ALT.door[0],e.x-ALT.door[1]):0;
  if(W.t-VP.since<2||d>9||W.busy||W.talking||e.hide||(STORY.S.dialogue&&STORY.S.dialogue.active))return;
  const D=window.Sign13Data&&Sign13Data.dialogue;if(!D||!D['play-err-valet-pay'])return;
  VP.done=1;talk('play-err-valet-pay',{with:['ELI']}).then(()=>{try{STORY.S.flag('dlg.play-err-valet-pay',1);STORY.S.save()}catch(e){}})}catch(e){}}
 if(typeof setInterval==='function'&&typeof document==='object')setInterval(tick,250)}

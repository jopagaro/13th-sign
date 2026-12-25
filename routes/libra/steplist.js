// ---------- LIBRA, 10 PM: the two steps of Saturday this page plays after the dinner (steps.js), if ../../systems/saturday.js has not got them yet ----------
// WIRING.md has the same objects for saturday.js, to go in after libra-leaving. Until then they are put in here, after libra-leaving (or after
// libra-door, if the house's steps are not there), before the story starts (story.js), so #alone&m=saturday&s=libra-steps finds its step.
const LIBRA_HERE='../routes/libra/The-13th-Sign-Libra.html';
const LSTEPS=[
 {id:'libra-steps',scene:LIBRA_HERE,mode:'onfoot',time:'21:55',loc:'city',place:'Beaumont Street',
  objective:S=>S.flag('dlg.sat-steps-tripp')?'Get in the Porsche':S.flag('dlg.sat-steps-pembroke')?'The Porsche \u00b7 at the kerb':''},
 {id:'libra-race',scene:LIBRA_HERE,mode:'race',time:'22:05',loc:'city',place:'Beaumont Street',objective:'Beat Bianca to Orpheus \u00b7 downtown'}];
(()=>{const D=window.Sign13Data;if(!D||!D.missions||!D.missions.saturday)return;const a=D.missions.saturday;if(a.some(s=>s.id==='libra-steps'))return;
 let i=a.findIndex(s=>s.id==='libra-leaving');if(i<0)i=a.findIndex(s=>s.id==='libra-door');if(i<0)return;a.splice(i+1,0,...LSTEPS.map(s=>({...s})))})();
// libra-build (24 Dec): no chapter card between the drive and the door (he parks the car himself; the clock keeps pace with the drive, story.js
// paceClock), even if saturday.js still gives libra-door a title
(()=>{const D=window.Sign13Data,a=D&&D.missions&&D.missions.saturday;const d=a&&a.find(s=>s.id==='libra-door');if(d)delete d.title})();

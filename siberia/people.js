// Everyone but the player comes from the crowd (crowd.js): women (media/f.*) and men (media/m.*), chosen by name from the ready-made looks of each set.
// LOOKS are the hero in other tints: the first is the player; the rest only stand in if a set is missing.
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.02,.02,.024],hair:[.35,.35,.4],skin:[1.02,1,1],trousers:[.03,.03,.035],shirt:[.75,.78,.82],sheen:.55},   // black leather, silver collar
 {sweater:[.55,.57,.62],hair:[.3,.3,.34],skin:[.72,.66,.62],trousers:[.03,.03,.04],shirt:[.05,.05,.06],sheen:.7},     // silver technical jacket
 {sweater:[.03,.035,.05],hair:[2.6,2.5,2.4],skin:[1.08,1.05,1.06],trousers:[.10,.105,.12],shirt:[.1,.4,1],sheen:.3},  // black, bleached hair, blue collar
 {sweater:[.07,.08,.09],hair:[.5,.2,.9],skin:[.9,.86,.84],trousers:[.02,.02,.025],shirt:[.9,.9,.95],sheen:.2},        // graphite knit, violet hair
 {sweater:[.02,.05,.16],hair:[.4,.4,.45],skin:[.6,.54,.5],trousers:[.03,.03,.035],shirt:[.6,.62,.66],sheen:.6},      // midnight racing jacket
 {sweater:[.42,.05,.04],hair:[.45,.42,.42],skin:[.66,.56,.5],trousers:[.02,.02,.025],shirt:[.85,.85,.85],sheen:.6},   // Gemma: red and black racing leathers
 {sweater:[.8,.82,.86],hair:[.3,.3,.3],skin:[1.05,1.02,1.02],trousers:[.05,.05,.06],shirt:[.05,.05,.05],sheen:.4}];   // white technical top
const player=makeChar(START.x,START.y,START.h,LOOKS[0]);
const at=(x,y,hd,lk,o)=>({...makeChar(x,y,hd,LOOKS[lk]),still:1,...o});
// someone by look name; without the women's files she falls back to a man in dark clothes
const her=(x,y,hd,name,o)=>({...makeChar(x,y,hd,W_INFO?W_INFO.looks[name]:LOOKS[7]),still:1,...o});
// the same for a man; o.face gives him another head
const him=(x,y,hd,name,o)=>({...makeChar(x,y,hd,M_INFO?{...M_INFO.looks[name],...(o&&o.face!==undefined?{face:o.face}:{})}:LOOKS[2]),still:1,...o});
// Aria as she is in Altair an hour before (../altair/altair.js, LOOKS): the champagne slip, her own hair
const ARIA=W_INFO?womanLook({model:'f',outfit:'slip',face:1,hairdo:'waves',hair:[.75,.74,.74],skin:[1,1,1],sweater:[.66,.49,.31],trousers:[.66,.49,.31],shoe:[.42,.31,.17],metal:[.78,.6,.32]}):{};
// Theo as he is at school (../opening/people/cast): build.py packs only his part of that set
const theo=(x,y,hd,o)=>({...makeChar(x,y,hd,CROWD.s?CROWD.s.info.looks.theo:LOOKS[4]),still:1,...o});
const npcs=PEOPLE();
if(npcs.length+1>NC)throw Error('too many people for NC');
const chars=[player,...npcs];

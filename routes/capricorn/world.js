// ---------- CAPRICORN ----------
// Sunday 15 October 2006, six in the evening. Conrad Blackwell's private road up Blackwell's Mountain: from the barrier at his gatehouse, thirty-one corners
// to the top, the sun going down over the sea. Conrad's silver gullwing (the kit's V10 coupe in a deep silver, its doors cut free to open upward: people.js) is the only other car.
const ROUTE={id:'capricorn',title:'CAPRICORN',place:'Blackwell\u2019s Mountain',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S U N D A Y   6 : 1 0   P M',length:finish,mode:'race',sky:'day',people:true,traffic:{lanes:[],kinds:[]},
 opponents:[{name:'Conrad',kind:'car',mesh:'slr',driver:'rc_conrad',color:SLRSILVER,pace:1.0,lane:.4,grid:[7,-1.6]}],
 // Eli at the wheel (eliday) and on foot in his own clothes (w_eli, as the Rivalry page); Conrad on foot (racekit/pack.py packs every driver named here)
 cars:[{driver:'eliday'}],
 walkers:[{driver:'w_eli'},{driver:'wc_conrad'}],
 parked:[{mesh:'saloon'}],   // w3-mountain: the cars parked at the observatory (slopes.js summitGrounds); racekit/pack.py packs every mesh named here
 startX:1.6,corner:PACE,flyby:7.4,stop:M.top+40,air:s=>[1600,.72,.62,.52],half:s=>halfW(s),
 sections:[[0,'The Gatehouse'],[MTN.corners[5].from-40,'Six'],[MTN.corners[11].from-40,'The Wall'],[MTN.corners[18].from-340,'The Long Straight'],[MTN.corners[18].from-20,'Nineteen'],[MTN.corners[27].from-40,'The Last Hairpin'],[M.top-200,'The Top']],
 checkpoints:[MTN.corners[7].to+20,MTN.corners[14].to+20,MTN.corners[20].to+20]};

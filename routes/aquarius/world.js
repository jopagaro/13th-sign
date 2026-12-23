// ---------- AQUARIUS ----------
// Sunday 15 October 2006, half past two. Naomi's number, up the mountain road from her garage by the docks to the summit lay-by, on her motorcycles:
// Eli on one she lends him, Naomi on hers, Theo on his (he goes into a bush). Then down the far side to Ellery Cove, on the bay road of Saturday's Regents.
const ROUTE={id:'aquarius',title:'AQUARIUS',place:'Naomi\u2019s Garage',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S U N D A Y   2 : 3 0   P M',length:A.fin,mode:'race',sky:'day',player:'bike',color:'#2a2b2e',people:true,traffic:{lanes:[],kinds:[]},
 opponents:[{name:'Naomi',kind:'bike',mesh:'cbr',color:'#e8e6e0',pace:.985,lane:.6,amp:.25,grid:[9,-1.4]},{name:'Theo',kind:'bike',mesh:'cbr',color:'#c9ccd2',pace:.97,lane:-.8,amp:.4,grid:[3,-1.4]}],
 // the 911 (Eli at the wheel in the morning, Naomi in its seat for the tape), the friends' cars at the Cove's kerb (../rivalry), the fair's cars (cove.js)
 cars:[{driver:'eliday'},{driver:'na_naomi'},{mesh:'v10'},{mesh:'coupe'},{mesh:'aria'},{mesh:'tourer'},{mesh:'saloon'},{mesh:'offroad'},{mesh:'r1'},{mesh:'f4'}],
 // on foot in the garage (castkit/race.py), Odell on the borrowed motorcycle at the Cove, and the strangers at the Cove as on Saturday
 walkers:[{driver:'v_eli'},{driver:'wa_naomi'},{driver:'wa_odell'},{driver:'wa_pru'},{driver:'wa_theo'}],riders:[{driver:'odell'}],folks:[{driver:'d_m2'},{driver:'d_w2'},{driver:'d_m3'},{driver:'d_w5'},{driver:'d_m5'},{driver:'d_w4'}],
 startX:1.4,corner:480,flyby:7.4,stop:A.stop,air:s=>[620,.62,.72,.80],half:s=>halfW(s),
 sections:[[0,'Naomi\u2019s Garage'],[260,'Harbor Grade'],[A.lean-60,'The Ridge'],[A.theo-60,'Lone Pine'],[A.view-90,'Vista Point'],[A.fin-320,'The Summit']],checkpoints:[A.lean,A.theo,A.view],rider:true};

// ---------- CANCER ----------
// Saturday 14 October 2006, twenty to two. Two convertibles from the Solarium to the lighthouse and back. Coralie is the only other car in the race.
const ROUTE={id:'cancer',title:'CANCER',place:'The Solarium',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S A T U R D A Y   1 : 4 0   P M',length:finish,mode:'race',sky:'day',people:true,traffic:{lanes:[],kinds:['saloon','offroad']},
 opponents:[{name:'Coralie',kind:'car',mesh:'cab',driver:'coralie',color:TURBO,pace:1.06,lane:.6,grid:[0,1.75]}],
 // the cars standing in the parking, and who drives what (racekit/pack.py packs every mesh and driver named here)
 // (on the drive there Eli and Charlie are still in last night's clothes: the drivers eli, always packed, and charlie)
 cars:[{mesh:'coupe',driver:'charlieday'},{driver:'eliday'},{driver:'charlie'}],
 // on foot (castkit/race.py walker() and folk()); w_elinight and w_charlienight until they change at the cabins
 walkers:[{driver:'w_eli'},{driver:'w_charlie'},{driver:'w_coralie'},{driver:'w_tess'},{driver:'w_elinight'},{driver:'w_charlienight'}],folks:[{driver:'d_m1'},{driver:'d_w1'},{driver:'d_m2'},{driver:'d_w2'},{driver:'d_m3'},{driver:'d_w3'},{driver:'d_m4'},{driver:'d_w4'},{driver:'d_m5'},{driver:'d_w5'}],
 startX:-1.75,corner:PACE,flyby:7.4,stop:A.stop,air:s=>[700,.62,.72,.82],half:s=>halfW(s),
 sections:[[0,'The Solarium'],[400,'Gull Bluff'],[A.dent-60,'The Dentist'],[A.head,'Cypress Point'],[A.j-40,'The Lighthouse'],[A.k+40,'Cypress Point'],[finish-A.dent-60,'The Dentist'],[finish-400,'Gull Bluff']],checkpoints:[A.dent,A.j,A.k,finish-A.dent]};

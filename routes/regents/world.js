// ---------- THE REGENTS ----------
// Saturday 14 October 2006, 11 in the morning. Four school cars, from the Academy gates down to the village on the bay.
const ROUTE={id:'regents',title:'THE REGENTS',place:'Redwood Academy',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S A T U R D A Y   1 1 : 0 0   A M',length:A.fin,mode:'race',sky:'day',people:true,traffic:{lanes:[],kinds:['saloon','offroad']},
 opponents:[{name:'Tripp',kind:'car',mesh:'v10',driver:'tripp',pace:.985,lane:.5,grid:[16,1.5]},{name:'Sebastian',kind:'car',mesh:'tourer',driver:'sebastian',pace:.94,lane:-.6,grid:[8,-1.5]},{name:'Charlie',kind:'car',mesh:'coupe',driver:'charlie',pace:.95,lane:.9,grid:[0,1.5]}],
 // the six at the table and the strangers along the road (racekit/pack.py packs whoever is called a driver)
 table:[{driver:'t_eli'},{driver:'t_tripp'},{driver:'t_charlie'},{driver:'t_sebastian'},{driver:'t_brooks'},{driver:'t_fitz'}],
 // the same five on their feet after lunch, to the cars (story.js, leave())
 walkers:[{driver:'w_elinight'},{driver:'w_charlienight'},{driver:'w_trippnight'},{driver:'w_brooksnight'},{driver:'w_sebastiannight'}],folks:[{driver:'d_m1'},{driver:'d_w1'},{driver:'d_m2'},{driver:'d_w2'},{driver:'d_m3'},{driver:'d_w3'},{driver:'d_m4'},{driver:'d_w4'},{driver:'d_m5'},{driver:'d_w5'}],
 startX:-1.5,corner:PACE,flyby:7.4,stop:A.stop,air:s=>[620,.62,.72,.80],half:s=>halfW(s),
 sections:[[0,'Redwood Academy'],[A.wood,'Chapel Grade'],[1150,'The Elbows'],[A.br0-70,'Sawmill Creek'],[2170,'Abbey Grove'],[2600,'Gull Point'],[A.open,'Hale Farm'],[A.coast,'Shore Road'],[A.village,'Ellery Cove']],checkpoints:[1150,1800,2640,3900]};

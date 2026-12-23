// ---------- THE RIVALRY ----------
// Sunday 15 October 2006, half past four. Three against three, up the bay road from Ellery Cove to the Front Gates: Eli (the red 911), Julian (his 928:
// the compact coupe, in white) and Darius (his CL55: the grand tourer, in black) against Tripp (the silver M6, Brooks beside him), Hollis (an orange
// berlinetta, a lot of car for this road) and Fitz (his silver Aston, the grand tourer as on Saturday at the Crab Pot). Charlie (his M3, the blue coupe)
// and Sebastian (his green DB7) follow and do not race (writing/sunday-CLARITY.md, Continuity decisions).
const ROUTE={id:'rivalry',title:'THE RIVALRY',place:'Ellery Cove',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S U N D A Y   4 : 3 0   P M',length:M.fin,mode:'race',sky:'day',people:true,traffic:{lanes:[],kinds:['saloon','offroad']},
 opponents:[{name:'Tripp',kind:'car',mesh:'v10',driver:'rv_tripp',pace:1,lane:.7,grid:[16,1.5]},{name:'Julian',kind:'car',mesh:'coupe',color:'white',driver:'rv_julian',pace:1,lane:-.8,grid:[16,-1.5]},
  {name:'Hollis',kind:'car',mesh:'murci',color:'orange',driver:'rv_hollis',pace:1,lane:.4,grid:[8,1.5]},{name:'Fitz',kind:'car',mesh:'vanquish',color:'silver',driver:'rv_fitz',pace:1,lane:-.5,grid:[8,-1.5]},
  {name:'Darius',kind:'car',mesh:'tourer',color:'black',driver:'rv_darius',pace:1,lane:-1,grid:[0,-1.5]}],
 // the people on foot and Eli and Sebastian at the wheel (racekit/pack.py packs whoever is called a driver); the strangers at the fair
 walkers:[{driver:'w_eli'},{driver:'w_charlie'},{driver:'w_vera'},{driver:'wv_tripp'},{driver:'wv_brooks'},{driver:'wv_darius'},{driver:'wv_julian'},{driver:'wv_hollis'},{driver:'wv_fitz'},{driver:'wv_ashby'},{driver:'wv_sebastian'},{driver:'eliday'},{driver:'rv_sebastian'}],
 folks:[{driver:'d_m2'},{driver:'d_w2'},{driver:'d_m3'},{driver:'d_w5'},{driver:'d_m5'}],
 startX:1.5,corner:1000,flyby:9,stop:M.stop,air:s=>[620,.62,.72,.80],half:s=>halfW(OLD(s)),
 sections:[[0,'Ellery Cove'],[OLD(A.village),'Shore Road'],[OLD(A.coast),'Hale Farm'],[OLD(A.open),'Gull Point'],[OLD(2600),'Abbey Grove'],[OLD(2170),'Sawmill Creek'],[OLD(1730),'The Elbows'],[OLD(1150),'Chapel Grade'],[OLD(A.wood),'Redwood Academy']],
 checkpoints:[OLD(A.coast),OLD(A.point),OLD(A.br1),OLD(1150)]};

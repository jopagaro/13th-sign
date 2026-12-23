// ---------- SAGITTARIUS ----------
// Saturday 14 October 2006, ten past five. From Sterling Vineyard north out of the estate, down the canyon to the sea, up the coast highway into the sunset,
// round the bay and in at the Front Gates of Redwood Academy. Alexander is the only other car: his Ford GT (the kit's berlinetta in silver).
const ROUTE={id:'sagittarius',title:'SAGITTARIUS',place:'The Coast Highway',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S A T U R D A Y   5 : 1 0   P M',length:finish,mode:'race',sky:'day',people:true,
 traffic:{density:.55,lanes:[[-1.9,-1]],speed:[19,25],from:SG.hwy+300,to:SG.bay-200,kinds:['saloon','offroad']},
 opponents:[{name:'Alexander',kind:'car',mesh:'fordgt',driver:'alexander',color:GTSILVER,pace:1.0,lane:.4,grid:[7,1.75]}],
 // the cars standing in the yard, and who drives what (racekit/pack.py packs every mesh and driver named here)
 cars:[{driver:'eliday'},{driver:'coralie'}],
 // on foot (castkit/race.py)
 walkers:[{driver:'v_eli'},{driver:'v_coralie'},{driver:'v_grant'},{driver:'v_alexander'}],
 // standing in the student car park at the end (school.js YARDCARS): Charlie's coupe, Sebastian's tourer (Grant's car at the vineyard is a tourer too), Tripp's M6
 parked:[{mesh:'coupe'},{mesh:'tourer'},{mesh:'v10'}],
 startX:-1.75,corner:PACE,flyby:7.4,stop:SG.stop,air:s=>[1600,.72,.62,.52],half:s=>wideAt(s),
 sections:[[0,'Sterling Vineyard'],[SG.lane,'Arroyo Grade'],[SG.junc,'Highway 1'],[CREEK.s-200,'Salmon Creek'],[GAS.s-300,'Gull Rock'],[SG.bay,'The North Bay'],[SG.climb,'School Hill'],[SG.gates,'Redwood Academy']],
 checkpoints:[SG.junc+200,4600,CREEK.s+300,GAS.s+200]};

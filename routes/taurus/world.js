// ---------- TAURUS ----------
// Saturday 14 October 2006, four in the afternoon. One lap of the estate road at Sterling Vineyard, through the vines, dust behind. Grant's Vanquish is the only other car.
const ROUTE={id:'taurus',title:'TAURUS',place:'Sterling Vineyard',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S A T U R D A Y   4 : 0 0   P M',length:finish,mode:'race',sky:'day',people:true,traffic:{lanes:[],kinds:[]},
 opponents:[{name:'Grant',kind:'car',mesh:'vanquish',driver:'grant',color:VANQ,pace:1.0,lane:.4,grid:[7,1.75]}],
 // the cars standing in the yard, and who drives what (racekit/pack.py packs every mesh and driver named here; the saloon is Miss Sinclair's Jaguar); Vera rides away at the gate
 cars:[{driver:'eliday'},{driver:'coralie'},{driver:'t_hank'},{mesh:'saloon'},{mesh:'aria'},{mesh:'fordgt'}],rider:true,escort:{name:'Vera',kind:'bike'},
 // on foot (castkit/race.py walker() and vineyard())
 walkers:[{driver:'v_eli'},{driver:'v_coralie'},{driver:'v_grant'},{driver:'v_alexander'},{driver:'v_sinclair'},{driver:'v_boots'}],
 startX:-1.75,corner:PACE,flyby:7.4,stop:finish+56,air:s=>[1400,.70,.66,.58],half:s=>halfW(s),
 sections:[[0,'Sterling Vineyard'],[A.hill-60,'The Hill'],[A.s-60,'The Esses'],[A.dip-60,'The Dip'],[finish-420,'Home Straight']],checkpoints:[A.hill,A.s,A.dip]};

const PFX=globalThis.PFX||"";
for(const v of [
 ['hall-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['hall-corridor-back','hall',[-.3,31,1.6],[.2,10,1.3]],
 ['hall-pictures','hall',[1.2,12.2,1.6],[-1.8,16.5,1.6]],
 ['hall-sticks','hall',[-1.1,9.3,1.5],[1.8,12.6,.8]],
 ['hall-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
 ['hall-doors','hall',[-.8,30.5,1.5],[1.8,34.5,1.2]],
 ['hall-nearend','hall',[.8,4.5,1.5],[-1.2,0,.4]],
 ['hall-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['hall-common-tv','hall',[4.3,24.2,1.55],[4.3,29,1.6]],
 ['hall-common-dart','hall',[3.6,25.6,1.6],[2.6,29,1.6]],
 ['hall-common-corner','hall',[5.6,27.4,1.6],[2.2,21.4,.9]],
 ['hall-common-fire','hall',[3,27.8,1.6],[6.6,22.5,1.1]],
 ['hall-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['hall-lobby-coats','hall',[-7.2,-9,-1.6],[-4.55,-5.5,-2.2]],
 ['hall-lobby-trunk','hall',[-5,-10.6,-1.5],[-8.15,-7.6,-2.5]],
 ['hall-lobby-bike','hall',[-5.3,-7.5,-1.6],[-8.15,-4.2,-2.6]],
])await free(PFX+v[0],...v.slice(1));
log(await info());

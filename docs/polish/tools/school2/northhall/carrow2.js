for(const v of [
 ['carrow-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['carrow-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['carrow-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
 ['carrow-sticks','hall',[-1.1,9.3,1.5],[1.8,12.6,.8]],
 ['carrow-kettle','hall',[3.4,22.6,1.45],[2.2,21.2,.85]],
 ['carrow-lobby-bike','hall',[-5.3,-7.5,-1.6],[-8.15,-4.2,-2.6]],
 ['carrow-lobby-front','hall',[-6.0,-8.5,-1.6],[-7.8,-12,-2.0]],
])await free((globalThis.PFX||'')+v[0],...v.slice(1));
log(await info());

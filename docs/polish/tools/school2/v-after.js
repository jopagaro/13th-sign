const PFX=globalThis.PFX||"";
for(const v of [
 ['wing-stair-foot-east','wing',[22,0,1.9],[28.4,0,2]],
 ['wing-stair-to-greathall','wing',[25.5,-3,1.8],[24.7,6,1.8]],
 ['wing-greathall','wing',[26,5.5,2.2],[29,18,2.6]],
 ['wing-entrancehall','wing',[29,0,1.8],[34,0,2.2]],
 ['wing-library','wing',[24,-6,2.2],[32,-16,2.6]],
 ['wing-chapel-nave','wing',[15.4,25,2.0],[15.4,41,4]],
 ['wing-chapel-to-rose','wing',[15.4,37,2.2],[15.4,20,8]],
 ['yard-cloister-east-chapel-door','yard',[3,16,1.7],[11,23.6,2.2]],
 ['yard-quad-north','yard',[-15,-16,2],[4,24,7]],
 ['yard-quad-west-northhall','yard',[12,-8,1.8],[-22,-10,3.5]],
 ['hall-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['hall-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['hall-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
])await free(PFX+v[0],...v.slice(1));
log(await info());

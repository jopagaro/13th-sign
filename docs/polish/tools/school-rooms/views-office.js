const NEED=["office"];
const PFX=globalThis.PFX||"";
for(const v of [
 ['office-fire','office',[3.9,3.4,1.65],[7.4,2.95,1.6],1.0],
 ['office-west','office',[5.6,4.4,1.6],[2,4.5,1.4],1.0],
 ['office-desk','office',[4.6,3.2,1.5],[7.0,.6,1.0],1.0],
 ['office-overview','office',[7.1,6.1,2.4],[3.5,1.0,.5],1.2],
 ['office-east','office',[3.6,3.0,1.6],[7.4,4.2,1.7],1.1],
 ['office-north','office',[4.2,2.2,1.6],[3.6,8.4,1.7],1.1],
 ['office-bookcase','office',[4.0,2.3,2.0],[2.0,2.3,2.2],1.0],
 ['office-rug','office',[4.7,1.4,2.2],[4.7,5.0,0],1.1],
])await free(PFX+v[0],...v.slice(1));

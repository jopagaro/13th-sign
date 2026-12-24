const NEED=["wing"];
const PFX=globalThis.PFX||"";
for(const v of [
 ['stair-south','wing',[23.6,1.8,1.7],[24.6,-3.8,3.2],1.15],
 ['stair-east','wing',[22.4,0.4,1.7],[28.4,0.0,5.8],1.2],
 ['stair-north','wing',[24.0,-1.6,2.0],[26.3,3.8,8.0],1.2],
 ['stair-hall','wing',[22,0,1.9],[28.4,0,2],1.1],
 ['stair-up','wing',[21.6,-2.6,1.6],[27.5,2.5,7.5],1.25],
])await free(PFX+v[0],...v.slice(1));

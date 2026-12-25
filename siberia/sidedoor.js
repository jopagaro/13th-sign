// ----- fun-entry (24 Dec): behind the roller door, the foot of the bikes' ramp from Kessler Street -----
// The drive (../routes/altair-to-siberia/landmarks.js siberiaDoor, Siberia's own roller door) has the ramp going down 2.7 m over 9.5 m from the
// pavement to a flat bay 4.5 m long, 5 m wide, a 6.5 m ceiling, lit cold, and at the bay's far end the club's end wall with this roller door in it
// and a strip curtain across it. Here is the same place seen from the other side of that wall, so that a walk in by the bike door joins the club
// on one picture (entry.js SIDE). Shown only through the open roller door: on the usual visit the panel is down (roll 0 in the hall shader) and
// nothing of this can be seen; it is a hole in the end wall behind the panel. Drive bay metres d (0 at the pavement, -14 at the end wall) are y
// = HY + 14 + d here, its along-the-street metres are x = RDX - (s - centre), its heights over the bay floor are z.
const RD0=-6.55,RD1=-4.15,RDH=3.3,RDX=(RD0+RD1)/2,RDW=2.5,RDT=.25,RDFOOT=HY+4.5,RDTOP=HY+14,RDRISE=2.7,RDCEIL=6.5;
{const xa=RDX-RDW,xb=RDX+RDW,y0=HY+RDT;
 // the reveal of the opening through the wall, the wall's outer face round it
 px(RD0,1,HY,y0,0,RDH,31);px(RD1,-1,HY,y0,0,RDH,31);pz(RDH,RD0,HY,RD1,y0,31);
 py(y0,1,xa,RD0,0,RDCEIL,31);py(y0,1,RD1,xb,0,RDCEIL,31);py(y0,1,RD0,RD1,RDH,RDCEIL,31);
 // the steel frame on this side too, hazard posts either side of it
 box(RD0-.12,y0,0,RD0,y0+.1,RDH+.12,61);box(RD1,y0,0,RD1+.12,y0+.1,RDH+.12,61);box(RD0-.12,y0,RDH,RD1+.12,y0+.1,RDH+.32,61);
 for(const x of [RD0-.38,RD1+.38])lathe([x,y0+.3,0],[0,0,1],[[.07,0],[.07,.9],[.05,.95],[0,.96]],65,8);
 // floor of the bay, the ramp up to the street with its yellow anti-slip strips, the walls, the ceiling
 pz(0,xa,HY,xb,RDFOOT,32);quad([xa,RDFOOT,0],[xb,RDFOOT,0],[xb,RDTOP,RDRISE],[xa,RDTOP,RDRISE],32);
 const zr=y=>RDRISE*clamp((y-RDFOOT)/(RDTOP-RDFOOT),0,1);
 for(let i=0;i<9;i++){const y=RDTOP-.6-i,a=y-.12;quad([xa+.4,a,zr(a)+.012],[xb-.4,a,zr(a)+.012],[xb-.4,y,zr(y)+.012],[xa+.4,y,zr(y)+.012],65)}
 px(xa,1,HY,RDTOP,0,RDCEIL,31);px(xb,-1,HY,RDTOP,0,RDCEIL,31);pz(RDCEIL,xa,HY,xb,RDTOP,31);
 // the street at the top of the ramp: Kessler Street's night, dim
 // transitions (24 Dec, FR6): as Gemini has it from the foot of the ramp (the camera's last picture here is its first there): the street's
 // setts, the far kerb's dark rail, the far side's warm painted panels under a street lamp, the night above (was one flat dim blue)
 py(RDTOP,-1,xa,xb,RDRISE,RDRISE+.55,40,em(8,.05));py(RDTOP,-1,xa,xb,RDRISE+.55,RDRISE+.75,40,em(0,.015));
 {const P=[[xa,RDX-1.2,6,.1],[RDX-1.2,RDX-.2,7,.07],[RDX-.2,RDX+.9,8,.09],[RDX+.9,xb,6,.06]];for(const [a,b,i,k] of P)py(RDTOP,-1,a,b,RDRISE+.75,RDRISE+2.6,40,em(i,k))}
 py(RDTOP,-1,xa,xb,RDRISE+2.6,RDCEIL,40,em(0,.05));py(RDTOP-.01,-1,RDX+.2,RDX+.45,RDRISE+2.8,RDRISE+3.05,40,em(3,1.4));
 // the cold light strips down both walls, as the drive draws them (from 1.5 m to 12.5 m in, falling with the ramp), and three bars on the ceiling
 for(const x of [xa+.03,xb-.03]){const P=(d,z)=>[x,RDTOP+d,z];quad(P(-1.5,RDRISE+2.7),P(-12.5,RDRISE+2.7-RDRISE*.95),P(-12.5,RDRISE+2.5-RDRISE*.95),P(-1.5,RDRISE+2.5),40,em(2,1.6))}
 for(const d of [-3,-8,-12.5]){const y=RDTOP+d;pz(RDCEIL-.02,RDX-1.3,y-.15,RDX+1.3,y+.15,40,em(2,1.7))}
 // the strip curtain across the opening, as at the corridor's end: a rail and two layers of overlapping PVC strips (they sway and part, k 36)
 tube([[RD0,HY+.13,RDH-.06],[RD1,HY+.13,RDH-.06]],.03,33,8,{us:2.4});
 trans(()=>{const n=10,cnt=Math.round((RD1-RD0)/.1)-1;for(let i=0;i<cnt;i++){const x0=RD0+i*.1-.02,x1=x0+.2,y=HY+.13+(i%2?.014:-.014);for(let j=0;j<n;j++){const z0=(RDH-.08)-(RDH-.12)*j/n,z1=(RDH-.08)-(RDH-.12)*(j+1)/n;uq([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],36,0,(j+1)/n,1,j/n)}}});
 // its light: the bay lamp, low over the foot of the ramp (the drive's at d -11). Lit only when the door is up (entry.js sets its strength)
 lamp([RDX,HY+3,2.7],0,[.5,.7,1]);var RDLAMP=lamps[lamps.length-1];
}

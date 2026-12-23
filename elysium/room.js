// ---------- layout ----------
// Elysium, Sunday 8 PM. x runs east, y north (away from the street, into the room), z up, metres.
// The street is south of y = 0 (the kerb at y = -4.3, the road 15 cm below the pavement); the club's front is the line y = 0, with a long white
// curtain in its doorway under a white canopy. Through it a short passage (y 0 to 2.45) into the round white room: centre RC, radius RR, a dome over it.
// In the middle a shallow pool, flush with the floor; round it a ring of thirteen white chairs. West, an aquarium wall; south-east the bar; east the
// floating stairs, over a channel of water, up to a little landing. White cloth hides the walls, fog and water most of the floor.
const D2R=PI/180,RC=[0,12],RR=9.6,WALLH=4.2,DOMEZ=9.5,PR=2.9,RING=3.75;
const DS=(RR*RR+(DOMEZ-WALLH)**2)/(2*(DOMEZ-WALLH)),DCZ=DOMEZ-DS;          // the dome: a cap of a sphere of radius DS whose centre is at z = DCZ
const domeZ=r=>DCZ+Math.sqrt(max(0,DS*DS-r*r));
const ST0=338*D2R,ST1=40*D2R,STN=20,STZ=3.3,STR0=8.15,STR1=9.42,LND1=58*D2R;   // the stairs: from 338 degrees round to 40, twenty treads, up to the landing at 3.3 m, which goes on to 58
const CH0=350*D2R,CH1=64*D2R,CHR=7.95;                                        // the channel of water under them
const START=[2.2,-3.6],GOAL=[0,4];
// rooms: the street, and the club (the passage belongs to the club). b: plan; from: whose lamps; see: what is drawn from here; amb: light from below and above
const ZONES=[{n:'street',b:[-30,-16,30,0],from:[0,1],see:[0,1],amb:[.30,.36]},{n:'club',b:[-9.6,0,9.6,21.6],from:[1,0],see:[1,0],amb:[.36,.42]}];
const OUT=0,CLUB=1;
const lamps=[],glows=[],moons=[],downs=[],BOXES=[],mirrors=[],DOORS=[];
let CAKE=0;const XR=[];const xr=(z,on,f,hg)=>{const g=[];into(g,f);XR.push({g,z,on,hg});return XR[XR.length-1]};
const WARM=[1,.74,.46],AMBER=[1,.62,.30],CANDLE=[1,.76,.49],COOL=[.70,.86,1],WATERL=[.45,.80,1],SODIUM=[1,.62,.30];
const lamp=(p,i,c,g,fl=0,r=8,o={})=>{lamps.push({p,i,c,fl,r,z:ZONE,...o});if(g)glows.push({p:g.p,r:g.r,c:g.c||c,on:o.on})};
const glow=(p,r,c=WARM,on)=>glows.push({p,r,c,on});
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}
let sd=20061;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const LIT=6,CRY=41,CER=45,BRS=38,GLS=47,FLAME=52,SILV=56,WFL=60,WAT=61,CLOTH=62,DOME=63,AQ=64,WLQ=65,ASP=66,PAVE=67,FAC=68,COVE=69,BLD=71,SKYN=72,KERB=73,DOOR=74,FST=75,WIN=76,BOTTLE=77,PAINT=78,SIGN=79;   // (polish 23 Dec) coloured glass on the back bar; party colours (u: which, v: gloss); the lit name over the door (decor sheet)
// how the club is lit: dim (the ordinary lamps; down for the cake), key (the cake's candles), amb (the soft light), haze, the sky's turn, the fog on the water
const LIGHT={dim:1,key:0,amb:1,haze:1,sky:0,mist:1,tk:0,burn:0};

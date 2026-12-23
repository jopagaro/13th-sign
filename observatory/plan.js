// ---------- the observatory: the plan (numbers, places, lamps; the building itself is place.js) ----------
// The top of Blackwell's Mountain, Sunday night (../routes/capricorn/places.js summit(): the white dome on its rise beside the parking, the upper gate
// with a lamp on each pier). x runs east, y north, z up, metres. The dome's middle is (0, 0); its floor and the terrace round it are at z = 0.
// The parking is lower (LOTZ), south-east of the dome, four steps down from the terrace; the upper gate at its south end, the road down to the city
// beyond it, down the south-east face to Ascension Head. Blackwell's Mountain (440 m) stands north of the strait (../docs/polish/WORLD-ATLAS.md 3):
// from here the city, Port Aurelia, lies to the south-east across the strait, Ascension Bridge spans it to the south-south-east, the bay is to the
// east, the Pacific to the west, the school's redwood mountain to the north-east. Past the summit's edge the mountain falls away; by two, fog.
const D2R=PI/180,RD=6.0,WT=.3,WALLH=4.0,DOMEZ=8.7,RT=9.2,LOTZ=-.6;
const DS=(RD*RD+(DOMEZ-WALLH)**2)/(2*(DOMEZ-WALLH)),DCZ=DOMEZ-DS;           // the dome: a cap of a sphere of radius DS whose centre is at z = DCZ
const domeZ=r=>DCZ+sqrt(max(0,DS*DS-r*r));
const AD=300*D2R,DOORW=1.3,DOORH=2.3,DHA=DOORW/2/RD;                         // the door: south-south-east, toward the parking
const AWIN=326*D2R,WINW=.8;                                                  // the window beside it, lit red from inside
const ASL=135*D2R,SLW=.62,SLB=-1.4;                                           // the slit: toward the north-west, open from just behind the top down to the wall
const STEPW=1.25,STEPN=4,STEPR=RT+.02,STEPL=.48;                              // the steps down from the terrace to the parking
const LOT=[2.2,-31,26,-9.3],GATE=[20,-31];                                    // the parking (x0, y0, x1, y1) and the middle of the upper gate
const CARS_AT={marina:[9.6,-17.2],eli:[12.9,-17.2]};                          // nose to the gate
const START=[14.25,-16.6],GOAL=[0,0];
const pol=(r,a,z=0)=>[r*cos(a),r*sin(a),z];
const angOf=(x,y)=>{let a=atan2(y,x);if(a<0)a+=2*PI;return a};
const angd0=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// the two places: out (the terrace, the parking, the sky) and the room under the dome. b: plan; from: whose lamps; see: what is drawn from here
const ZONES=[{n:'out',b:[-60,-60,60,60],from:[0],see:[0,1],amb:[1.05,1.45],ambc:[.48,.60,1.0]},{n:'room',b:[-RD,-RD,RD,RD],from:[1],see:[1,0],amb:[.46,.40],ambc:[.95,.40,.32]}];
const OUT=0,ROOM=1,CLUB=ROOM;
const lamps=[],glows=[],moons=[],downs=[],BOXES=[],mirrors=[],DOORS=[];
const XR=[];const xr=(z,on,f,hg)=>{const g=[];into(g,f);XR.push({g,z,on,hg});return XR[XR.length-1]};
const WARM=[1,.80,.58],REDL=[1,.17,.09],SODIUM=[1,.62,.30];
const lamp=(p,i,c,g,fl=0,r=8,o={})=>{lamps.push({p,i,c,fl,r,z:ZONE,...o});if(g)glows.push({p:g.p,r:g.r,c:g.c||c,on:o.on})};
const glow=(p,r,c=WARM,on)=>glows.push({p,r,c,on});
function moon(){}
let sd=150615;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
// materials (shade.js): the palette and metals are the Beaumont house's; the rest is this place's own
const LIT=6,CRY=41,CER=45,BRS=38,GLS=47,FLAME=52,SILV=56,
 WHITEW=70,DOMEIN=71,SKY=72,STONE=73,GRAVEL=74,REDWIN=75,GROUND=77,BOARDS=78,PLASTER=79,DECOR=80,ASPH=81,IRON=82,SCREEN=83,REDGLOW=84,DOORM=85,KNIT=86,
 FOLI=87,BARK=88,ROCK=89,STUCCO=90,GLASSW=91,ROOFM=92;   // the summit's trees and shrubs, their bark, rock, the hall's stucco, its windows, its roof
// how the place is lit: dim (the room's lamps), amb (the soft light), haze, the sky's turn (radians about the pole), fog (0 none, 1 the whole valley full)
const LIGHT={dim:1,key:0,amb:1,haze:1,sky:0,mist:0,fog:.18,slit:1,screen:0};
// where pictures are on the decor sheet (sky.js paints it): [u0,v0,u1,v1]
const DEC={chart:[0,0,.5,.5],paper:[.5,0,.75,.25],map:[.75,0,1,.25],back:[.5,.25,.75,.5],plate:[.75,.25,1,.5],name:[0,.52,1,.58]};
const decUV=(r,a=0,b=0,c=1,d=1)=>[r[0]+(r[2]-r[0])*a,r[1]+(r[3]-r[1])*b,r[0]+(r[2]-r[0])*c,r[1]+(r[3]-r[1])*d];

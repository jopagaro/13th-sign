// ---------- layout ----------
// Redwood Academy, the main quad. x runs east, y north, z up, metres. The quad is x -22..22, y -20..20, centred on an armillary sphere.
// North Hall is the west range (the player comes out of its porch), the clock tower stands in the middle of the east range, the cloister
// runs along the north side, and the gatehouse arch in the south range leads to student parking (y -29..-57) and the Lodge Gate at its foot (0, -57): the lane to the city.
// The Front Gates are the other way out, down the avenue from the forecourt in front of Main's east front (../docs/CAMPUS.md).
// The dorm's windows show the same grounds: dorm (x,y,z) is here (-30.5-x, 18-y, z+4.3), half a turn.
const QX=22,QY=20,SB=-28,CX=15,GY=-57,PORSCHE={x:-11,y:-48.6,h:PI/2},DOOR=[-10.7,-47.1],START=[-18.5,0,PI/2];
const lamps=[],glows=[],BOXES=[],OCC=[],TALL=[];
const WARM=[1,.72,.42],COOL=[.42,.55,1];
// The light. MOON points to whatever lights the sky at this hour, moon or sun; setHour (courtyard.js) copies one of these sets into the shaders.
// sunC its colour, amb0/amb1 the light from the ground and from the sky, fog colour, fog glow toward the light, fogD [per metre, near the ground, how fast that thins upward],
// wet how rained on the ground is, lamp whether lamps burn, win how much of a lit room shows through its window, ex exposure
const HOURS={
 night:{dir:[cos(-.678)*cos(.74),sin(-.678)*cos(.74),sin(.74)],sunC:[.44,.56,.92],amb0:[.066,.067,.080],amb1:[.120,.150,.225],fog:[.030,.044,.080],glow:[.05,.065,.10],fogD:[.0062,.014,.42],wet:1,lamp:1,win:1,day:0,ex:2,hill:[.022,.034,.058],zen:[0,0,0],hor:[0,0,0]},
 morning:{dir:[.660,-.500,.560],sunC:[1.62,1.32,.94],amb0:[.33,.325,.305],amb1:[.50,.57,.66],fog:[.60,.65,.70],glow:[.52,.42,.27],fogD:[.0026,.012,.30],wet:.55,lamp:0,win:.30,day:1,ex:1.75,hill:[.36,.42,.46],zen:[.24,.38,.60],hor:[.66,.68,.68]},
 // dusk (Saturday 6:30 to 7:00 PM, Black Tie): the sun is down, the west still glows, lamps just lit, every window on. It keeps the night's shaders and moon-side shadows (day:0) and adds an afterglow (zen, hor) to the night sky
 dusk:{dir:[cos(-.678)*cos(.74),sin(-.678)*cos(.74),sin(.74)],sunC:[.30,.36,.60],amb0:[.105,.100,.115],amb1:[.20,.235,.36],fog:[.075,.085,.150],glow:[.30,.13,.08],fogD:[.0058,.012,.40],wet:0,lamp:.85,win:1,day:0,ex:2,hill:[.030,.036,.070],zen:[.020,.050,.160],hor:[.62,.27,.15]},
 afternoon:{dir:[-.845,-.226,.485],sunC:[1.50,1.20,.80],amb0:[.34,.31,.27],amb1:[.46,.54,.67],fog:[.60,.60,.58],glow:[.50,.34,.16],fogD:[.0026,.004,.30],wet:0,lamp:0,win:.20,day:1,ex:1.75,hill:[.30,.37,.39],zen:[.17,.33,.64],hor:[.74,.70,.60]}};
const MOON=[...HOURS.night.dir];
// each lamp only lights the space it stands in: ZONE is that space as x0,y0,x1,y1
const Z_QUAD=[-22.5,-24,22.5,24],Z_PARK=[-CX-1,-64,CX+1,-25],Z_ALL=[-60,-110,60,60];let ZONE=Z_QUAD;
const lamp=(p,i,c,g,zone=ZONE)=>{lamps.push({p,i,c,zone});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
// something solid: the player is kept p metres off it, it throws a shadow from the lamps up to height h, and the camera stays out of it if it is tall
const block=(x0,y0,x1,y1,p=.28,h=4,z0=0)=>{const a=min(x0,x1),b=min(y0,y1),c=max(x0,x1),d=max(y0,y1);BOXES.push([a-p,b-p,c+p,d+p]);if(h>0)OCC.push([a,b,c,d,z0,h]);if(h>1.9)TALL.push([a-.2,b-.2,c+.2,d+.2])};
// lit windows low enough to throw light on the ground: x, y, the way they face as an angle from east, half width
const SPILL=[[-21.1,-13.3,0,.95],[-21.1,13.3,0,.95],[21,-17.4,PI,1.1],[21,-12.1,PI,1.1],[21,12.1,PI,1.1],[9.3,-19.3,PI/2,.95],[-15.4,-19.3,PI/2,.95],[9.1,-55.4,PI,.55],[12.05,-51.6,PI/2,1.0]];
const CARS=[{mesh:'porsche',...PORSCHE,paint:[-1,0,0]},{mesh:'sedan',x:-11.2,y:-35.2,h:PI/2+.02,paint:[.40,.43,.47]},{mesh:'suv',x:-11.1,y:-38.9,h:-PI/2+.015,paint:[.035,.085,.06]},
 {mesh:'porsche',x:11.3,y:-34.3,h:-PI/2-.02,paint:[.42,.43,.45]},{mesh:'sedan',x:11.2,y:-41.6,h:-PI/2+.03,paint:[.02,.02,.026]},{mesh:'suv',x:11.1,y:-45.4,h:PI/2-.02,paint:[.05,.07,.16]}];

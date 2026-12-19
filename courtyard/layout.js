// ---------- layout ----------
// Redwood Academy, the main quad. x runs east, y north, z up, metres. The quad is x -22..22, y -20..20, centred on an armillary sphere.
// North Hall is the west range (the player comes out of its porch), the clock tower stands in the middle of the east range, the cloister
// runs along the north side, and the gatehouse arch in the south range leads to student parking (y -29..-57) and the front gates.
// The dorm's windows show the same grounds: dorm (x,y,z) is here (-30.5-x, 18-y, z+4.3), half a turn.
const QX=22,QY=20,SB=-28,CX=15,GY=-57,PORSCHE={x:-11,y:-48.6,h:PI/2},DOOR=[-10.7,-47.1],START=[-18.5,0,PI/2];
const lamps=[],glows=[],BOXES=[],OCC=[],TALL=[];
const WARM=[1,.72,.42],COOL=[.42,.55,1];
const MOON=(()=>{const el=.74,a=-.678;return [cos(a)*cos(el),sin(a)*cos(el),sin(el)]})();
// each lamp only lights the space it stands in: ZONE is that space as x0,y0,x1,y1
const Z_QUAD=[-22.5,-24,22.5,24],Z_PARK=[-CX-1,-64,CX+1,-25],Z_ALL=[-60,-110,60,60];let ZONE=Z_QUAD;
const lamp=(p,i,c,g,zone=ZONE)=>{lamps.push({p,i,c,zone});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
// something solid: the player is kept p metres off it, it throws a shadow from the lamps up to height h, and the camera stays out of it if it is tall
const block=(x0,y0,x1,y1,p=.28,h=4,z0=0)=>{const a=min(x0,x1),b=min(y0,y1),c=max(x0,x1),d=max(y0,y1);BOXES.push([a-p,b-p,c+p,d+p]);if(h>0)OCC.push([a,b,c,d,z0,h]);if(h>1.9)TALL.push([a-.2,b-.2,c+.2,d+.2])};
// lit windows low enough to throw light on the ground: x, y, the way they face as an angle from east, half width
const SPILL=[[-21.1,-13.3,0,.95],[-21.1,13.3,0,.95],[21,-17.4,PI,1.1],[21,-12.1,PI,1.1],[21,12.1,PI,1.1],[9.3,-19.3,PI/2,.95],[-15.4,-19.3,PI/2,.95],[9.1,-55.4,PI,.55],[12.05,-51.6,PI/2,1.0]];
const CARS=[{mesh:'porsche',...PORSCHE,paint:[-1,0,0]},{mesh:'sedan',x:-11.2,y:-35.2,h:PI/2+.02,paint:[.40,.43,.47]},{mesh:'suv',x:-11.1,y:-38.9,h:-PI/2+.015,paint:[.035,.085,.06]},
 {mesh:'porsche',x:11.3,y:-34.3,h:-PI/2-.02,paint:[.42,.43,.45]},{mesh:'sedan',x:11.2,y:-41.6,h:-PI/2+.03,paint:[.02,.02,.026]},{mesh:'suv',x:11.1,y:-45.4,h:PI/2-.02,paint:[.05,.07,.16]}];

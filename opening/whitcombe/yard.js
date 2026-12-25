// ---------- Whitcombe House from the lawn, made to be gone into (mischief, 24 Dec 2026; docs/design/WEEKEND-PLAY.md 6.4) ----------
// patch.py puts this into the yard's scene ahead of the grounds' rails. Three ways in, each a real opening the yard's portal (../wing/yard-portal.js) looks through:
//  - the front door in the porch (leaves swing.whitfront), x -60.5, y 1: the hall's own front doors turned round to it (../whitcombe/join.js)
//  - the back door, the boot room's, in the north gable at x -62.6 (swing.whitback): North Hall's green door at the foot of the back stair turned round to it
//  - the fire escape: an iron stair up the north gable from the west to a landing under the first-floor window at x -65, whose lower sash is up; behind it a pair of
//    inside shutters (swing.whitfire) that open as he climbs through, on to the far end of the corridor (the hall's far window)
// whFloorAt(x, y): the stair's treads and the landing, for the yard's floorAt. The yard has one floor at a place: under the stair is not walked (join.js keeps it
// out of the areas). WHF.LZ is the landing; WhitJoin.lift lifts it while he climbs over the sill (join.js).
const WHF={FW:-65,DB:-62.6,DW:1.2,DZ:2.0,LZ:4.15,SX0:-72.25,SX1:-66.25,LX1:-63.55,N:20};
function whFloorAt(x,y){if(x<-72.6||x>-63.4||y<13.2||y>15.4)return null;const L=WHF.LZ+(window.WhitJoin&&WhitJoin.lift||0);
 if(y>=14){if(x<WHF.SX0)return null;if(x<WHF.SX1)return Math.min(WHF.LZ,(Math.floor((x-WHF.SX0)/.3)+1)*WHF.LZ/WHF.N);return L}
 return x>WHF.FW-1&&x<WHF.FW+1?L:null}
// the north gable (y 14, facing north): the west window bay, the fire-escape window's bay (a ground-floor window under the open one), the back door
function whGable(x0,x1,Y,H,fl){const {FW,DB,DW,DZ,LZ,SX0,SX1,LX1,N}=WHF,IR=44,P=P3('y',Y,1),B=onWall('y',Y,1,FW);
 range('y',Y,1,x0,FW-.95,H,{strings:[3.7],bays:[-72],floors:fl,noparapet:1});
 range('y',Y,1,FW-.95,FW+.95,4.3,{strings:[3.7],bays:[FW],floors:[{z:1.1,w:1.8,h:1.9,tr:1,lit:[0]}],noparapet:1});
 range('y',Y,1,FW-.95,FW+.95,H,{z0:6.2,noparapet:1});
 range('y',Y,1,FW+.95,x1,H,{strings:[3.7],door:{c:DB,W:DW,zs:DZ,th:.35},gaps:[[DB-DW/2-.12,DB+DW/2+.12]],noparapet:1});
 // the open window: its stone reveal into the wall's depth, a sill, a stone surround as the others have, white sashes: the upper one glazed, the lower pushed up behind it
 for(const s of [-1,1]){const t=FW+s*.95;quad(P(t,0,4.3),P(t,-.35,4.3),P(t,-.35,6.2),P(t,0,6.2),32,0,[-s,0,0])}
 quad(P(FW-.95,0,4.3),P(FW+.95,0,4.3),P(FW+.95,-.35,4.3),P(FW-.95,-.35,4.3),32,0,[0,0,1]);quad(P(FW+.95,0,6.2),P(FW-.95,0,6.2),P(FW-.95,-.35,6.2),P(FW+.95,-.35,6.2),32,0,[0,0,-1]);
 B(0,.1,-1.08,-.95,4.3,6.2,32);B(0,.1,.95,1.08,4.3,6.2,32);B(0,.1,-1.08,1.08,6.2,6.34,32);B(0,.17,-1.15,1.15,4.17,4.3,32);B(0,.16,-1.21,1.21,6.4,6.47,32);
 PAR=[1.8,.95,77];panel('y',Y,1,-.06,FW-.9,FW+.9,5.25,6.2,45,[0,.95,1.8,0]);PAR=[0,0,0];
 B(-.08,-.04,-.9,.9,5.18,5.28,57);B(-.08,-.04,-.9,.9,6.12,6.2,57);B(-.08,-.04,-.93,-.88,5.18,6.2,57);B(-.08,-.04,.88,.93,5.18,6.2,57);B(-.08,-.05,-.012,.012,5.25,6.2,57);
 B(-.14,-.1,-.9,.9,5.2,5.3,57);
 // the inside shutters, closed until he climbs in (or out)
 doorLeaves('whitfire','y',Y,1,FW,1.9,4.3,6.2-rise(1.9)+.03,6.2,-.3);
 // the back door: two leaves in the opening, a stone step
 doorLeaves('whitback','y',Y,1,DB,DW,0,DZ,DZ+rise(DW),-.14);box(DB-DW/2-.2,Y,-.02,DB+DW/2+.2,Y+.36,.012,32);
 // the fire escape: treads from the west, stringers, a rail on the open side; the landing under the window, its rail and brackets; all black iron
 for(let i=0;i<N;i++){const x=SX0+i*.3,z=(i+1)*LZ/N;box(x,Y+.1,z-.035,x+.3,Y+1.2,z,IR)}
 for(const y of [Y+.08,Y+1.22])rod([SX0-.12,y,0],[SX1,y,LZ-.05],.035,IR);
 box(SX1,Y+.03,LZ-.07,LX1,Y+1.3,LZ,IR);for(let x=SX1+.15;x<LX1;x+=.12)box(x,Y+.04,LZ-.004,x+.02,Y+1.29,LZ+.004,IR);
 const RH=1.0;rod([SX0,Y+1.24,RH],[SX1,Y+1.24,LZ+RH],.022,IR);for(let i=0;i<=6;i++){const x=SX0+i*(SX1-SX0)/6,z=(x-SX0)/(SX1-SX0)*LZ;rod([x,Y+1.24,z],[x,Y+1.24,z+RH],.016,IR)}
 rod([SX1,Y+1.3,LZ+RH],[LX1,Y+1.3,LZ+RH],.022,IR);rod([LX1,Y+1.3,LZ+RH],[LX1,Y+.05,LZ+RH],.022,IR);
 for(let x=SX1;x<=LX1+.01;x+=.135)rod([x,Y+1.3,LZ],[x,Y+1.3,LZ+RH],.01,IR);for(let y=Y+.2;y<Y+1.3;y+=.135)rod([LX1,y,LZ],[LX1,y,LZ+RH],.01,IR);
 for(const x of [SX1+.3,LX1-.3])rod([x,Y+.02,LZ-1.25],[x,Y+1.25,LZ-.07],.03,IR)}

// ---------- who is here ----------
// A person: model m (men), f (women) or e (Eli); look: a name from the pack; where, heading (0 looks along +y, PI/2 along +x), what they are doing.
// seat: a number from SEATS. held: tray, violin or cello. standin: not the final design. who: the name the script uses.
const CAST=[],who={};
const add=(id,m,l,x,y,h,clip='idle',o={})=>{const p={...makeChar(x,y,h,{...dress(m,l),...(o.tint||{})}),id,h0:h,clip,...o};if(o.seat!==undefined){const q=SEATS[o.seat];Object.assign(p,{x:q.x,y:q.y,z:q.z,h:q.h,h0:q.h,ghost:1})}CAST.push(p);who[id]=p;return p};
const HAIR={black:[.32,.26,.24],dark:[.60,.50,.46],brown:[1.0,.86,.78],auburn:[1.7,.95,.72],blond:[2.6,2.2,1.65],gray:[1.9,1.9,1.9]};          // tints of the crowd's hair
const GRAY={sweater:[.115,.117,.125],trousers:[.115,.117,.125]};
// the hall
add('lyle','m','doorman',2.45,4.85,-2.15,'idle',{face:8});
add('tripp','m','guest2',2.75,6.55,-2.5,'glass');add('brooks','m','guest5',3.45,6.15,-1.9,'talk');add('fitz','m','guest9',3.55,7.1,-2.3,'stand',{tint:GRAY});
// the salon before dinner: groups standing and talking
add('aldrich','f','grey',-3.05,10.35,.9,'talk',{outfit:'halter',hair:HAIR.gray});add('g1','m','guest3',-2.25,10.95,-2.5,'glass');add('g2','f','plum',-2.2,10.15,-1.2,'glass');
add('kingsley','m','guest7',-1.3,17.55,2.5,'glass');add('g3','m','guest1',-.65,16.75,-.6,'talk');add('g4','f','gold',-1.6,16.7,.5,'stand');
add('grant','m','guest4',5.35,14.7,-2.2,'idle');add('coralie','f','emerald',4.65,14.2,.9,'talk');add('alexander','m','guest6',5.35,13.85,-.9,'talk');
add('aria','f','ruby',3.85,12.15,-1.9,'glass');add('gemma','f','silver',3.2,11.55,.7,'stand');
add('pembroke','m','guest10',-3.3,16.55,1.4,'idle');add('thayer','f','sapphire',-2.55,16.35,-1.3,'talk',{outfit:'gloved'});
add('bianca','f','bianca',5.0,12.3,-PI/2-.1,'glass',{standin:1});
// sitting
add('walsh','m','guest0',0,0,0,'sitx',{seat:6});add('g5','f','black_column',0,0,0,'sitglass',{seat:8,hairdo:'sidepart',hair:HAIR.brown});add('g6','f','rose',0,0,0,'sittalk',{seat:9,outfit:'gloved',hairdo:'waves',hair:HAIR.dark,tint:{sweater:[.05,.17,.17],trousers:[.05,.17,.17]}});add('g7','m','midnight',0,0,0,'sit',{seat:10});
add('odette','f','gloves',0,0,0,'sittalk',{seat:11});add('g8','f','emerald',0,0,0,'sitglass',{seat:13,face:3,hairdo:'sleek',hair:[.5,.42,.4],tint:{sweater:[.10,.16,.12],trousers:[.10,.16,.12]}});add('mrs-beaumont','f','plum',0,0,0,'sittalk',{seat:14,face:2,hairdo:'updo',tint:{sweater:[.34,.20,.08],trousers:[.34,.20,.08]}});add('g9','m','guest8',0,0,0,'sitglass',{seat:15});
add('mr-beaumont','m','guest7',0,0,0,'sittalk',{seat:3,face:4});add('g10','m','guest1',0,0,0,'sitglass',{seat:4,face:9});add('g11','f','sapphire',0,0,0,'sitglass',{seat:1,face:4,hairdo:'bob'});
// the quartet: two violins, a viola, a cello
add('q1','f','black_column',3.75,9.25,-.25,'violin',{held:'violin',face:1,hairdo:'updo',hair:HAIR.dark});add('q2','m','guest3',4.65,9.05,-.5,'violin',{held:'violin',face:10});add('q3','f','black_column',5.5,9.4,-.85,'violin',{held:'violin',face:3,hairdo:'bob',hair:HAIR.black});add('q4','m','guest5',5.8,10.2,-1.3,'cello',{held:'cello',face:1});
for(const q of ['q1','q2','q3','q4'])who[q].ghost=1;
// upstairs, over the long sofa
add('g12','m','guest2',-4.75,10.4,1.9,'glass',{z:UZ,face:6});add('g13','f','silver',-4.85,11.3,1.2,'glass',{z:UZ,face:0,hairdo:'swept'});
// staff with trays. path: where they walk, round and round, stopping at each point that has a third number
add('w1','m','waiter',1.5,10.2,0,'tray',{held:'tray',path:[[1.2,9.6,4],[-1.5,9.75,0],[-3.9,9.9,5],[-2.15,12.4,0],[-2.3,15.2,5],[-2.15,12.4,0],[-1.4,9.75,0]]});
add('w2','m','waiter',4.9,16.0,0,'tray',{held:'tray',face:6,path:[[5.3,15.55,5],[4.95,12.95,0],[4.6,11.1,4],[4.95,12.95,0]]});
add('w3','m','waiter',4.9,11.05,0,'idle',{face:3,h0:2.6});who.w3.off=1;
// three couples dancing slowly
const COUPLES=[['guest6','taffeta',-.25,12.0,.4,-.16],['guest10','silver',1.75,14.05,2.4,.13],['guest1','ink',1.65,11.35,-1.2,.15]].map(([m,f,x,y,h,w],i)=>{const a=add('d'+i,'m',m,x,y,h,'slow',{face:[7,2,5][i]}),b=add('p'+i,'f',f,x,y,h+PI,'slow',{face:[2,4,1][i]});a.idle=b.idle=i*.31;a.ghost=b.ghost=1;return {a,b,x,y,h,w}});
const CGAP=.315*SC,CSIDE=-.045*SC;
// her place: in front of him, a little to one side, facing back (src/clips.py has the same numbers)
function together(a,b){const s=sin(a.h),c=cos(a.h);b.x=a.x-c*CSIDE+s*CGAP;b.y=a.y+s*CSIDE+c*CGAP;b.h=a.h+PI;b.idle=a.idle}
const player=makeChar(START[0],START[1],0,dress('e','eli')),npcs=CAST;

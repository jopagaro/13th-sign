// ARIES: the waterfront race. Friday night after rain, from the kerb outside Altair along the bay to the end of the Long Pier.
// (w3-city, 23 Dec: one world) The road is laid in Keep Up's world (KU below): from Altair's kerb (Keep Up's metre 8900) down Kessler Street past
// Siberia's door, right into Slip Road, right again up the quay of the inner harbour past the end of Orpheus's street, up Harbour Avenue to the
// waterfront, right along the Embarcadero past Market Hall and Pier Street (Libra's), Pier Row, under the bridge's south approach between the
// anchorage and the plaza, past the ferry hall and Cannery Market, and left out along the Long Pier. The bridge, the bay, the shore, the ferry hall,
// the Embarcadero, Harbour Heights and downtown are Keep Up's own (../aries/acity.js); what stands along the road's own streets is this page's.
// world.js holds the road line, the materials (one shader), baked lamp light, the mirror pass that puts the city in the wet road,
// and drawing. landmarks.js paints the sign and facade sheets and places everything beside the road.
// Aria reads the player: up to `free` metres she keeps to these gaps (metres ahead, minus is behind), so the lead changes hands three or four times.
// From there she drives her own race: `pace` is a share of a clean line, `mercy` and `chase` how far she follows a slower or a faster player.
// She starts parked behind him at Altair's kerb (ALTAIR below), so she is behind for the first block and goes by him before the lights.
const DUEL={free:3350,pace:1.06,mercy:.80,chase:.4,script:[[0,-9],[180,5],[330,18],[560,21],[820,9],[1010,-3],[1400,-6],[1630,-3],[1910,10],[2300,15],[2530,7],[2750,-3],[3090,-5],[3330,3],[4491,3]]};
// Two-way all the way: Kessler Street (Altair's block) to the lights at the Slip Road corner, then the docks, the avenue and the waterfront. Slow cars keep to the two outer lanes; two are met in a middle lane on open straights.
const ROUTE={id:'aries',title:'ARIES',place:'Marlowe Street, Port Aurelia',when:'S A T U R D A Y    12:10  AM',region:'PORT AURELIA    /    OCTOBER 2006',
 dest:'The Long Pier',length:4491,mode:'race',sky:'night',half:s=>s<-14?5.95:5.95+3.25*(1-sm(4,14,s)),startX:8.25,fog:210,sight:60,
 opponents:[{name:'Aria',kind:'car',mesh:'aria',lane:-.6,amp:1.1,grid:[-9.2,8.25],duel:DUEL}],
 traffic:{density:.75,lanes:[[-5.25,1],[5.25,1]],speed:[17,24],from:470,to:4150,kinds:['saloon','offroad','saloon'],meet:[[1000,-1.75,1],[1900,1.75,1],[3200,-1.75,1]]},
 parked:{kinds:['saloon','offroad','taxi']},door:{driver:'f_altairdoor'},people:true,   // door: Altair's doorman at the start (world.js DOOR); pack.py packs a cast member named as a driver
air:s=>[560,.050,.046,.074],
 // on the way to another scene both cars roll on to the pier end and stop there; on its own the race ends on its result card with the retry
 stop:typeof location==='object'&&/[#&](next|m)=/.test(location.hash)?4631:0,
 sections:[[0,'Altair'],[110,'Kessler Street'],[400,'Slip Road'],[630,'The Quay'],[1150,'Orpheus'],[1330,'Harbour Avenue'],[2300,'The Embarcadero'],[2910,'Pier Row'],[3500,'Under the Bridge'],[3700,'Ferry Terminal'],[3975,'Cannery Market'],[4230,'The Long Pier']],
 checkpoints:[700,1700,2910,3600],tunnels:[[3560,3600]]
};
// Aria's car keeps its own red. So that a red car ahead is always hers, the kit's burgundy traffic is slate blue on this road.
function setupRoute(){PAINTS.burgundy=[.09,.14,.20]}
const finish=ROUTE.length,track=[],roadStart=-150,roadEnd=5131;
// KU: where the road stands in Keep Up's world. s 0 is Keep Up's metre 8900 at Altair's door, on Keep Up's heading there; x and y are Keep Up's,
// heights are above downtown's street level (Keep Up's cityZ; acity.js DZ). docs/polish/tools/city/aries_design.py lays the same line for the map.
const KU={s:8900,p:ACITY.kAt(8900),h:ACITY.kHeading(8900)};
// Net changes of direction: [start, end, yaw gained], city corners (docs/polish/tools/city/aries_design.py). Right into Slip Road (367) and up the
// quay (555), the jog round the harbour's head (1327, 1459), right onto the Embarcadero (2273), the step in under the bridge (3503, 3551), left onto the pier (4211).
const bends=[[367,437,1.5708],[555,627,1.5708],[1327,1377,-.6632],[1459,1509,.6632],[2273,2333,1.0472],[3503,3543,.4363],[3551,3591,-.4363],[4211,4271,-1.5708]];
function heading(s){let h=KU.h;for(const [a,b,y] of bends)h+=y*sm(a,b,s);return h}
function height(s){return 0}
{let tx=KU.p[0]+roadStart*sin(KU.h),ty=KU.p[1]+roadStart*cos(KU.h);for(let j=roadStart;j<roadEnd;j++){track.push([tx,ty,height(j)]);const h=heading(j+.5);tx+=sin(h);ty+=cos(h)}}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// Friday run only (#m=): past the flag both cars stop on the plaza for the talk. When it is over Aria turns round on the plaza, he follows her,
// and they stop on the causeway facing back the way they came, she SHED.lead metres ahead in his lane: the drive to Siberia starts there and
// leaves along this causeway (../altair-to-siberia/world.js PIER). The turn (TURNS, continuity-joins 23 Dec, night) is a teardrop inside the
// lamp ring: a little to the right, then round to the left past the palms, short of the pavilion, back on to the causeway's own line
// (TURN_X ~ 0 m; it comes out TURN_Y metres further on than it went in). Until then the cars turned into a freight shed beside the pier;
// the user asked for no shed. TURN [start, end] spans the turn. The turn joins the road only once the scenery stands (turnRound, from
// buildRoad), so the plaza and the pavilion keep their places; backAt() finds the turned road on the straight one.
const STORY=typeof location==='object'&&/[#&]m=/.test(location.hash);
const TURNS=[[4632,4660,.6450424347963235],[4660,4690,-(PI+.6450424347963235)]],TURN=[4632,4690,-PI],SHED={from:4690,stop:4702,lead:13,x:2.3,ax:1.9};
const [TURN_X,TURN_Y]=(()=>{let x=0,y=0;for(let j=TURN[0];j<TURN[1];j++){let h=0;for(const [a,b,w] of TURNS)h+=w*sm(a,b,j+.5);x+=sin(h);y+=cos(h)}return [x,y]})();
// (w3-city) behind the pier's first metre (PIER0) the turned road goes on straight, along the pier's line, to the shore: the shed's quay
const PIER0=4275,pierAt=(t,x=0,z=0)=>{if(t>=PIER0)return at(t,x,z);const p=at(PIER0,x,z),h=heading(PIER0),d=t-PIER0;return [p[0]+sin(h)*d,p[1]+cos(h)*d,p[2]]};
const backAt=(s,x=0,z=0)=>pierAt(TURN[0]+TURN_Y-(s-TURN[1]),TURN_X-x,z);
function turnRound(){if(!STORY)return;bends.push(...TURNS);let [tx,ty]=track[TURN[0]-roadStart];for(let j=TURN[0];j<roadEnd;j++){track[j-roadStart]=[tx,ty,height(j)];const h=heading(j+.5);tx+=sin(h);ty+=cos(h)}}
// Kerb faces, metres either side of the centre. They step out to a parking bay downtown and in the market.
const bay=(s,a,b)=>sm(a,a+7,s)*(1-sm(b-7,b,s));
const kerbL=s=>7+2.5*max(bay(s,-150,96),bay(s,170,212))+EMB(s)-.4*SHORE(s);
const kerbR=s=>7+2.5*max(bay(s,-150,96),bay(s,170,205))+EMB(s)-.4*SHORE(s);
// along the shore under Harbour Heights the road is 13.2 m between the kerbs: the ferry hall's steps on the left, the foot of the bluff on the right
const SHORE=s=>sm(3540,3590,s)*(1-sm(4200,4240,s));
// Libra's Embarcadero is 16 m between the kerbs (../shared/ways-line.js): its stretch of this road, Market Hall to Pier Street
const EMB=s=>sm(2345,2362,s)*(1-sm(2890,2907,s));
const SEA=ACITY.seaZ-ACITY.cityZ;   // Keep Up's sea level, below the city's street level
// ---------- the start: Altair's block of Marlowe Street (landmarks.js marlowe) ----------
// The same street as Keep Up's arrival (../keep-up/city.js ctyAltair) and on foot outside Altair (../../altair-street, ../../altair-one), where
// that street's y is s + 21.5 here: the 911 stands at the kerb where he left it (y 21.5), Aria's red car 9.2 m behind it on the same kerb (y 12.3).
// ALTAIR_KERB: the other parked cars, [y, side, model, paint], the list Keep Up has (city.js). Change one, change the others.
const ALTAIR_KERB=[[4.9,1,'suv',[.03,.07,.05]],[31.6,1,'towncar',[.012,.012,.016]],[38.9,1,'suv',[.2,.21,.23]],[45.4,1,'sedan',[.02,.035,.1]],[55.6,1,'e911',[.25,.26,.3]],[84,1,'sedan',[.2,.2,.22]],[97,1,'towncar',[.02,.02,.03]],[-4,1,'suv',[.02,.02,.03]],
 [8.4,-1,'sedan',[.018,.018,.022]],[15,-1,'suv',[.3,.3,.32]],[33.6,-1,'towncar',[.22,.2,.17]],[40.6,-1,'sedan',[.16,.02,.03]],[47.2,-1,'suv',[.015,.016,.02]],[56.2,-1,'e911',[.02,.02,.026]],[92,-1,'suv',[.05,.05,.06]],[-8,-1,'sedan',[.25,.25,.27]]];
const ALTAIR={y:21.5,kerb:8.25,out:3.6,by:9,aria:-9.2};
// drawn by the kit with its other cars (racekit/engine.js fleetDraw: parkedInView, below, hands them over)
function altairKerb(){const o=[];for(const [y,e,mesh,paint] of ALTAIR_KERB){const m=CARMESH[mesh],s=y-ALTAIR.y;if(!m||!(m.stat||m.parts||m.rig!==undefined))continue;
 const p=at(s,e*ALTAIR.kerb),d=hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]);if(d>260)continue;
 o.push({m,k:'car',s,M:mm(tr(p),rz(-heading(s)-(e<0?PI:0))),paint,d,vis:1,brake:0,steer:0,lean:0})}return o}
// Altair's doorman, where he stands as Eli leaves (../../altair-one/night.js doorman: y 24.18, his back to the house), facing the street and the cars
const DOOR={y:24.18,v:.14,turn:-.35,six:[.2,.24,.4,.2,.24,.4,.16,.18,.26,.16,.18,.26,.3,.33,.46,.04,.04,.05]};
function folkInView(t){const P=RIDER.who&&RIDER.who.f_altairdoor;if(!P||!P.I.clips)return;
 const s=DOOR.y-ALTAIR.y,p=at(s,14.1-DOOR.v,.15),d=hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]);if(d>150||dot(sub(p,eye),fwd)<-2)return;
 const c=P.I.clips.stand;RIDER.stand('f_altairdoor',mm(tr(p),rz(-(heading(s)-PI/2+DOOR.turn))),RT.airAt(r.s),{d,near:7,six:DOOR.six,moves:[['stand',t/(c?c[2]||4:4)+.3,1]]});gl.bindVertexArray(null)}
// Both pull out from the kerb: his nose clears the town car 10 m ahead, hers clears the 911. Until then neither can be further out than this.
{const step=raceStep,path=(s,a,b,x)=>ALTAIR.kerb-(ALTAIR.kerb-x)*sm(a,b,s),slope=(s,a,b,x)=>(path(s+.5,a,b,x)-path(s-.5,a,b,x));
 raceStep=(r,h,a)=>{step(r,h,a);if(r.end)return;
  if(r.s<ALTAIR.by){const x=path(r.s,-1,ALTAIR.by,ALTAIR.out);if(r.x>x-.01){r.x=x;r.vel=0;r.yaw=atan(slope(r.s,-1,ALTAIR.by,ALTAIR.out))*sm(.3,2,r.v)}}
  const o=r.o[0];if(o&&o.s<4){o.x=path(o.s,ALTAIR.aria-.3,4,-1.2);o.y=atan(slope(o.s,ALTAIR.aria-.3,4,-1.2))*sm(.3,2,o.v)}}}
// A hit on traffic costs about a third of what the kit takes: the other car is shunted clear, the 911 glances off it and gets part of the
// lost speed back once its nose is free. The knock, the shake and the stop behind a car that cannot be passed stay the kit's.
const KNOCK={keep:.8,push:12,time:2.2};
{const step=raceStep;raceStep=(r,h,a)=>{
 const v=r.v,n=r.hits||0,o=r.o[0],end=r.end>0&&RT.stop&&!r.fail&&o,lead=end&&STORY&&r.last&&(r.lead!==undefined||r.after>=(r.talk||0)),side=end&&!lead,ox=end&&o.x,oy=end&&o.y,px=r.x,ps=r.s;
 // at the pier end she pulls up beside him, on his window's side, level with him
 if(side){o.mark=RT.stop+.1;const d=o.s-r.s;if(abs(o.x-r.x)<2.1&&abs(d)<8){if(d<0)o.v=min(o.v,max(1,r.v-1));else r.v=min(r.v,max(1,o.v-1))}}
 // the talk is over: she pulls away first and turns round, he moves off two seconds later and falls in behind her, at walking pace round
 // the turn; both stop in the shed (SHED), and only then does he stand still for the hand-over (holdEnd waits for r.still)
 if(lead&&r.lead===undefined){r.lead=0;RT.stop=SHED.stop;o.mark=SHED.stop+SHED.lead}
 step(r,h,a);
 // continuity-joins: the side the finish camera stands on (racekit/feel.js finishCam), for the drive to Siberia's first picture (../altair-to-siberia/world.js)
 if(STORY&&r.end>0&&r.endSide===undefined){r.endSide=r.x>0?-1:1;if(window.Sign13)Sign13.flag('aries.side',r.endSide)}
 if(side){o.x=ease(ox,clamp(r.x-2.5,-5,5),o.v>1?1.5:0,h);o.y=ease(oy,atan2((o.x-ox)/h,max(6,o.v)),6,h)}
 if(lead){r.lead+=h;if(r.lead<2){r.s=ps;r.v=0}
  for(const q of [r,o])if(q.s<TURN[1]+8)q.v=min(q.v,8);
  if(r.s<SHED.stop-.5||r.v>0){r.still=0;r.talk=r.after+.25}   // the letterboxed picture of the talk (road-story.js) until they stand on the causeway, then the result caption
  o.x=ease(ox,SHED.ax,1.2,h);o.y=ease(oy,atan2((o.x-ox)/h,max(6,o.v)),6,h);
  r.x=o.s-r.s>6?ease(px,SHED.x,1,h):px;r.turn=r.vel=0;r.yaw=ease(r.yaw,atan2((r.x-px)/h,max(6,r.v)),6,h)}
 if((r.hits||0)>n&&!r.end){let e=null;for(const c of r.tr)if(!e||abs(c.s-r.s)<abs(e.s-r.s))e=c;r.knock={v:v*KNOCK.keep,t:KNOCK.time,e,side:e&&(abs(e.x)>1?sign(e.x):e.x<r.x?-1:1)}}
 const k=r.knock;if(!k)return;
 k.t-=h;if(k.t<=0||r.end||a.brake||!a.gas||r.v>=k.v){r.knock=null;return}
 const e=k.e,near=e&&e.s>r.s&&e.s-r.s<14&&abs(e.x-r.x)<1.9;
 if(near){e.v=max(e.v,r.v+1.5);e.x+=k.side*(abs(e.x)<RT.halfAt(e.s)-1?2.4:0)*h}
 if(!near||e.s-r.s>4.7)r.v=min(k.v,r.v+KNOCK.push*h)
}}
// (activities-away, 24 Dec, round 2) once the race is over, at the pier end: traffic, whatever lane it is in, waits 24 m short of the 911 and of
// Aria (both stand still there for the talk and the turn), and one already at or beside either of them goes back round the bend out of view. The race
// itself is untouched (only r.end > 0).
{const step=raceStep;raceStep=(r,h,a)=>{step(r,h,a);if(!(r.end>0)||!r.tr)return;
 const stand=[r,...(r.o||[])].filter(q=>q&&q.s!==undefined);
 for(const e of r.tr){if(e.wait)continue;const d=e.dir||1;
  for(const q of stand){const ds=(q.s-e.s)*d;   // > 0: it is still coming towards q
   if(ds>-7&&ds<24){e.s=q.s-d*420;e.v=0;e.x=e.lane;e.hit=0;e.br=0;break}                // at or beside them, any lane: out of sight behind
   if(ds>=24&&ds<70){const keep=q.s-d*24;if((e.s-keep)*d>0)e.s=keep;e.v=d*Math.min(Math.abs(e.v),Math.max(0,(ds-24)*.6));e.br=1}}}}}   // coming: it waits well short
const SKYFN=`
vec3 night(vec3 d,sampler2D bay,float lod){
 float z=max(d.z,0.),az=atan(d.x,d.y)/6.28318+.53;
 float u=abs(fract(az)*2.-1.)*.8+.02;
 vec3 c=textureLod(bay,vec2(u,max(.015,.275-.36*z)),lod).rgb;
 c=mix(c*c*1.15,c*.5,.45);
 float city=.35+.65*clamp(-d.x*.8+.35,0.,1.);
 vec3 low=vec3(.050,.062,.112)+vec3(.200,.112,.060)*city;
 c=mix(c*1.05,low,exp(-z*(5.2)));
 float m=dot(d,vec3(.760,.556,.337)),cl=clamp(1.25-c.b*2.4,.35,1.);
 return c+vec3(.80,.86,1.)*(smoothstep(.99987,.99994,m)*1.25+pow(max(m,0.),2600.)*.40+pow(max(m,0.),220.)*.16+pow(max(m,0.),24.)*.05)*cl;
}`;
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb*c.rgb*4.;k=int(c.a*255.+.5);gl_Position=vp*vec4(a,1.);}`,`
precision highp sampler2DArray;
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,bay,signs,mirror;uniform sampler2DArray fac;
uniform vec3 eye;uniform vec4 car,plane,res;uniform float brake,time,flip,air;
out vec4 frag;
float sq(float a){return a*a;}
float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.13);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(12.,46.,y))*exp(-sq(d.x/(1.95+.17*y)));}
${SKYFN}
// The mirror image of everything standing on the street, smeared the way a rough wet surface smears it.
vec3 glass(float spread,float lod,vec2 off){
 vec2 uv=gl_FragCoord.xy*res.xy+off;vec3 c=vec3(0.);
 c+=textureLod(mirror,uv,lod).rgb*.30;
 c+=textureLod(mirror,uv+vec2(0.,spread),lod+.6).rgb*.21+textureLod(mirror,uv-vec2(0.,spread),lod+.6).rgb*.21;
 c+=textureLod(mirror,uv+vec2(0.,spread*2.6),lod+1.4).rgb*.14+textureLod(mirror,uv-vec2(0.,spread*2.6),lod+1.4).rgb*.14;
 return c;
}
void main(){
if(flip>0.&&dot(w,plane.xyz)+plane.w<.015)discard;
vec3 V=w-eye;float d=length(V);V/=d;
vec3 col=co;float emi=0.;
if(k==1||k==10||k==13){
 // Wet ground: 1 asphalt with its paint, 10 pavers, 13 streetcar track bed. uv is metres across and along.
 float x=v.x,y=v.y;
 float u=texture(road,w.xy*.134).r,grain=texture(road,w.xy*.79).r,b=texture(road,vec2(x*.75,y*.05)).r;
 float big=texture(road,w.xy*.021).r;
 float under=smoothstep(3620.,3632.,y)*(1.-smoothstep(3652.,3664.,y));   // under the bridge's south approach
 float fine=1.-smoothstep(.05,.3,fwidth(x)+fwidth(y)*.2);
 float dry=max(under*step(abs(x),10.),step(${TURN[0]}.,y))*.82;   // dry under the freeway and in the freight shed
 vec3 alb;float rails=0.;float puddle=smoothstep(.50,.66,big*.55+u*.5)*(1.-dry);
 float wet=mix(.36,1.,puddle);
 float wd=max(.012,fwidth(x)),wy=max(.02,fwidth(y));
 if(k==1){
  float ax=abs(x);
  alb=vec3(.118,.122,.135)*(.45+.62*u+.2*grain);
  alb*=1.-.2*smoothstep(.55,.62,texture(road,vec2(x*.06+3.,y*.013)).r);
  float lane=abs(fract(x/3.5+.5)-.5)*3.5; // distance to the nearest lane line
  alb*=1.-.16*exp(-sq((abs(lane-1.75)-.82)/.3));
  // tar seams and utility cuts
  float seam=abs(x+1.9+.12*sin(y*.21)+.05*sin(y*1.3));alb*=1.-.42*(1.-smoothstep(.012,.03+wd,seam))*step(.4,h1(vec2(floor(y/37.),3.)));
  alb*=1.-.35*(1.-smoothstep(.012,.03+wy,abs(mod(y+x*.02,23.)-11.)))*step(.5,h1(vec2(floor(y/23.),5.)));
  vec2 cut=vec2(x-2.2,mod(y,131.)-60.);alb*=1.-.22*step(abs(cut.x),1.1)*step(abs(cut.y),4.2);
  float wear=.5+.5*smoothstep(.2,.62,grain*.7+u*.4);
  float jn=min(min(abs(y-352.),abs(y-1158.)),min(abs(y-1896.),min(abs(y-2255.),abs(y-2925.))));   // the corner of Slip Road, Orpheus's street, the avenue's lights, the Embarcadero, Pier Street
  float open=smoothstep(8.,8.4,jn);
  float dash=step(mod(y,12.),3.6)*(1.-smoothstep(.05,.065+wd,lane))*step(ax,5.)*smoothstep(26.,26.5,jn);
  dash=max(dash,(1.-smoothstep(.05,.065+wd,lane))*step(ax,5.)*(1.-step(26.5,jn))*step(13.,jn));
  float el=(1.-smoothstep(.06,.075+wd,abs(x+6.55)))*open,er=(1.-smoothstep(.06,.075+wd,abs(x-6.55)))*open;
  // Altair's block of Marlowe Street, up to the lights: two-way and painted as Keep Up paints it, a double yellow, a broken line each side, a faint edge
  float mw=step(y,340.),yl=(1.-smoothstep(.052,.061+wd,abs(ax-.123)))*mw,mb=step(mod(y,12.),4.)*(1.-smoothstep(.055,.085+wd,abs(ax-3.37)))*mw,me=(1.-smoothstep(.06,.071+wd,abs(ax-6.75)))*mw*.4;
  dash*=1.-mw;el*=1.-mw;er*=1.-mw;
  float cw=(1.-smoothstep(1.6,1.7,abs(jn-10.2)))*step(fract(x/1.2),.5)*step(ax,6.9);
  float stopb=(1.-smoothstep(.22,.28+wy,abs(jn-13.4)))*step(ax,6.9);
  float tick=(1.-smoothstep(.05,.07+wy,abs(mod(y,6.)-3.)))*step(7.,ax);
  float paintw=max(max(max(dash,er),max(cw,stopb)),max(tick*.8,max(mb,me)));
  float shed=step(${TURN[0]}.,y);paintw*=1.-shed;el*=1.-shed;   // the freight shed's floor past the turn (landmarks.js freightShed): no paint
  // the old streetcar line, from the lights to the corner: rails still in the asphalt, tarred over here and there (none in Altair's block)
  float tk=step(104.,y)*(1.-smoothstep(176.,190.,y))*step(.30,h1(vec2(floor(y/19.),8.))+.5*step(y,124.));
  if(tk>0.){float gx=abs(ax-1.75),f=clamp(1.-wd*9.,0.,1.),rl=(1.-smoothstep(.032,.04+wd,abs(gx-.72)))*mix(.45,1.,f),gr=1.-smoothstep(.05,.07+wd,abs(gx-.63)),bed=1.-smoothstep(.99,1.01+wd,gx);
   float setts=f*max(smoothstep(.44,.5,abs(fract(y/.24)-.5)),smoothstep(.44,.5,abs(fract(gx/.14+.5*step(1.,mod(floor(y/.24),2.)))-.5)));
   alb=mix(alb,vec3(.085,.078,.074)*(.6+.6*u+.2*grain)*(1.-.5*setts),bed*tk*.9);alb=mix(alb,vec3(.012),gr*tk);alb=mix(alb,vec3(.26,.26,.28),rl*tk);rails=rl*tk;}
  alb=mix(alb,vec3(.72,.46,.10)*.8,max(el,yl)*wear*.95);
  alb=mix(alb,vec3(.56,.57,.56),paintw*wear);
  // lane arrows and the checkered finish
  float ay=mod(y,310.)-150.,axl=x-5.25*sign(x);float arrow=(step(abs(axl),.09)*step(abs(ay),1.4)+step(abs(axl),(2.4-ay)*.45)*step(1.2,ay)*step(ay,2.4))*step(3.5,ax)*step(ax,6.9)*(1.-shed);
  alb=mix(alb,vec3(.5),clamp(arrow,0.,1.)*wear);
  float fin=step(${finish}.-1.2,y)*step(y,${finish}.+1.2);alb=mix(alb,vec3(.62)*step(1.,mod(floor(x/.6)+floor(y/.6),2.))+.02,fin*step(ax,7.));
  vec2 mh=vec2(x-1.2,mod(y+11.,62.)-31.);float md=length(mh);
  float cover=1.-smoothstep(.40,.42,md);
  alb=mix(alb,vec3(.085)*(.6+.8*step(.5,fract(mh.x*6.))*step(.5,fract(mh.y*6.))),cover*fine);alb*=1.-.5*fine*(1.-smoothstep(.02,.05,abs(md-.44)));
  // drains along both kerbs
  vec2 dr=vec2(ax-6.82,mod(y+7.,44.)-22.);float dg=step(abs(dr.x),.16)*step(abs(dr.y),.45);alb*=1.-dg*(.4+.5*step(.5,fract(dr.y*9.)));
  wet=max(wet,smoothstep(6.1,6.9,ax)*(.45+.4*u)*(1.-dry)*step(ax,7.2));wet*=1.-.25*paintw;wet=mix(wet,1.,rails);
 }else if(k==10){
  vec2 pv=vec2(x,y)/vec2(1.2,.6);pv.x+=.5*step(1.,mod(floor(pv.y),2.));
  float fw=clamp(1.-(fwidth(pv.x)+fwidth(pv.y))*1.3,0.,1.);
  float joint=max(smoothstep(.47,.49,abs(fract(pv.x)-.5)),smoothstep(.45,.48,abs(fract(pv.y)-.5)))*fw;
  alb=vec3(.16,.152,.145)*(.5+.6*u+.15*grain)*(.9+.2*h1(floor(pv))*fw+.1*(1.-fw))*(1.-.5*joint);
  wet*=.62;
 }else{
  // two tracks, rails flush in scored concrete
  float gx=abs(abs(x)-1.75);float rail=1.-smoothstep(.035,.045+wd,abs(gx-.72));float groove=1.-smoothstep(.03,.05+wd,abs(gx-.645));
  alb=vec3(.135,.13,.125)*(.5+.6*u+.2*grain)*(1.-.35*(1.-smoothstep(.03,.05+wy,abs(mod(y,4.)-2.))));
  alb=mix(alb,vec3(.025),groove);alb=mix(alb,vec3(.34,.35,.38),rail);wet=mix(wet*.7,1.,rail);
 }
 col=alb*co*(.8+.4*grain)*1.75;
 if(k==1){
  // (continuity-joins, 23 Dec: the quay road is open now, lit by its globe standards' baked light; no pools down the middle)
  vec2 D=vec2(x-car.x,y-car.y);D.x-=car.z*D.y;
  col+=vec3(1.,.929,.78)*cone(D)*car.w*(.06+.16*u+.05*wet+alb*1.1);
  col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.22+brake*.5)*(.35+.6*wet);
  col*=1.-.93*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 }
 if(flip<=0.){
  float c=clamp(-V.z,0.,1.),F=.035+.965*pow(1.-c,5.);
  float rough=1.-wet;
  vec2 off=vec2((u-.5)*.010,(grain-.5)*.05)*rough*1.1+vec2(0.,(u-.47)*.02);
  vec3 rf=glass(.006+.030*rough,.6+2.6*rough,off);
  col+=rf*F*mix(.62,1.,wet)*mix(1.,.25,dry)*1.15;
  if(k==1){vec2 D=vec2(x-car.x,y-car.y);D.x-=car.z*D.y;col*=1.-.75*exp(-pow(abs(D.x)/1.15,4.)-pow(abs(D.y)/2.5,4.));}
 }
}else if(k==12){
 // Bay water: the mirrored shore broken by chop, over deep blue
 vec2 p=w.xy;float t=time*.35;
 float a=texture(road,p*.028+vec2(t*.012,t*.02)).r,b=texture(road,p*.11-vec2(t*.03,t*.012)).r,c=texture(road,p*.43+vec2(t*.07,0.)).r;
 float far=smoothstep(60.,500.,d);
 vec2 n=vec2(a-.5+(b-.5)*.7,(b-.5)*.9+(c-.5)*.8+(a-.5)*.5)*mix(1.,.35,far);
 float cs=clamp(-V.z+.35*abs(n.y),0.,1.),F=.03+.97*pow(1.-cs,5.);
 col=vec3(.013,.022,.038)*(.6+.9*a);
 if(flip<=0.)col+=glass(.018+.035*abs(n.y),1.2+1.5*far,vec2(n.x*.028,n.y*.12))*F*.92;else col+=vec3(.03,.035,.05);
 col+=vec3(.05,.06,.085)*smoothstep(.62,.78,b*.6+c*.45)*.35*(1.-far);
 // light columns from the lamps of the far shore, always running toward the viewer
 float az=atan(V.x,V.y),cell=az*64.+(a-.5)*1.1,h=h1(vec2(floor(cell),2.)),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.5),1.6)*step(.42,h),brk=smoothstep(.40,.74,b*.55+c*.6+.10*sin(d*.35+a*9.));
 col+=mix(vec3(1.,.52,.18),vec3(.62,.80,1.),step(.78,g))*(.3+.7*g)*colm*brk*smoothstep(26.,320.,d)*.36*(1.-.5*smoothstep(900.,2000.,d));
 vec2 md=normalize(vec2(.760,.556));float ma=dot(normalize(V.xy),md);col+=vec3(.55,.62,.80)*pow(max(ma,0.),380.)*smoothstep(.46,.72,b*.5+c*.62)*.75;
}else if(k==2||k==3||k==6||k==9||k==20){
 vec4 q=k==2?texture(forest,v):texture(signs,v);
 if(k==2){if(q.a<.33)discard;col=q.rgb*co;}
 else if(k==20){float e=smoothstep(.34,.62,max(q.r,max(q.g,q.b)));col=q.rgb*mix(co,vec3(.92),e);emi=e;}
 else{if(q.a<.42)discard;col=q.rgb*co;emi=k==9?1.:0.;}
}else if(k==5){col=co*(.42+.75*texture(road,v).r);}
else if(k==7){vec2 p=v-.5;col=co*(.72+.5*exp(-dot(p,p)*8.));emi=1.;}
else if(k==14||k==19){
 // 14 board-formed concrete with rain streaks, 19 weathered timber
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,st=texture(road,vec2(p.x*.8,p.y*.045)).r;
 if(k==14)col=co*(.48+.55*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.62+.55*st);
 else{float bd=fract(v.x*4.);col=co*(.5+.7*texture(road,vec2(v.x*.9,v.y*.07)).r)*(.45+.55*smoothstep(.0,.08,bd))*(.8+.3*h1(vec2(floor(v.x*4.),1.)));}
}else if(k==15){
 // Distant towers: whole floors stay lit here and there, most rooms are dark, crowns brighter
 vec2 u=fract(v),id=floor(v);float n=h1(id),n2=fract(n*17.3),bl=h1(floor(v/vec2(40.,90.))+3.);
 float panes=step(.16,u.x)*step(u.x,.86)*step(.2,u.y)*step(u.y,.74);
 float level=step(.84,h1(vec2(id.y*.31,floor(v.x/23.))));
 float on=max(step(.80-.12*bl,n),level*step(.25,n));
 vec3 lamp=mix(vec3(1.,.62,.27),mix(vec3(.62,.78,1.),vec3(.9,1.,.86),n2),step(.62+.25*bl,fract(n2*7.7)))*(.3+.9*fract(n*7.));
 float sh=1.-smoothstep(.35,1.3,fwidth(v.x)+fwidth(v.y));
 col=co*(.7+.3*step(.75,u.y));vec3 li=mix(vec3(.10,.072,.048),on*lamp*panes,sh);col+=li*.9;emi=.5;
}else if(k==16){col=co*(.35+.95*texture(bark,v).r);}
else if(k==18){float g=texture(road,w.xy*.31).r,g2=texture(road,w.xy*1.7).r;col=co*vec3(.10,.145,.07)*(.35+.7*g+.5*g2);}
else if(k==21){col=co*(.55+.55*step(.5,fract(v.x)))*(.75+.4*texture(road,vec2(w.x+w.y,w.z)*.11).r);}
else if(k==22){
 // Underside of the freeway decks and other broad soffits
 float a=texture(road,w.xy*.09).r,b=texture(road,w.xy*.7).r;col=co*(.5+.5*a+.2*b);
}else if(k==23){
 // Far hills: silhouette with scattered house lights
 vec2 u=v*vec2(1.,1.);vec2 id=floor(u);float n=h1(id);vec2 f=fract(u)-.5;
 col=co;float lt=step(.965,n)*exp(-dot(f,f)*22.);col+=mix(vec3(1.,.62,.28),vec3(.8,.9,1.),step(.993,n))*lt*1.1;emi=lt;
}else if(k>=32){
 // Facades: one photograph-like sheet per style, window glass in the alpha channel. uv counts bays and floors.
 int L=k-32;vec4 q=texture(fac,vec3(v.x*.5,-v.y*.5,float(L)));
 vec2 id=floor(v),f=fract(v);float n=h1(id),n2=fract(n*17.3),n3=fract(n*91.7);
 float g=smoothstep(.35,.65,q.a),fw=fwidth(v.x)+fwidth(v.y),shm=1.-smoothstep(.5,1.6,fw);
 float lvl=step(.82,h1(vec2(id.y*.37,floor(v.x/9.)+7.)));
 float thr=L==0||L==1||L==9?.80:L==6?.0:L==4?.82:.70;
 float on=step(thr,n);if(L==0||L==1)on=max(on,lvl*step(.22,n));if(L==9)on*=.8;
 vec3 tone=mix(vec3(1.,.60,.25),vec3(1.,.80,.52),n2);if((L==0||L==1)&&n3>.45)tone=vec3(.80,.94,1.);if(L==9)tone=vec3(.25,.42,1.);if(L==6)tone=vec3(.95,1.,.72)*.5;
 // rooms: ceiling glow, a blind part way down, furniture dark at the sill
 float blind=step(1.-.62*n3*n3,f.y);float room=mix(.35+.75*smoothstep(.1,.85,f.y)+.25*sin(f.x*9.+n*40.)*step(.5,n2),.62,blind);
 vec3 R=reflect(V,normalize(cross(dFdx(w),dFdy(w))));if(dot(R,V)>.9999)R=V;R.z=abs(R.z);
 float fr=.10+.5*pow(1.-abs(dot(normalize(cross(dFdx(w),dFdy(w))),V)),3.);
 vec3 dark=vec3(.010,.013,.02)+night(R,bay,2.)*fr*.9+co*.012;
 vec3 pane=mix(dark,tone*room*(.35+.75*n2)*(L==6?.8:1.),on*shm+(1.-shm)*(1.-thr)*.75);
 col=mix(q.rgb*q.rgb*2.1*co,pane*(.55+.55*q.r),g);emi=on*g;
}
else if(k==8){col=co*(.86+.2*texture(road,vec2(w.x+w.y,w.z)*.4).r);}
// Night air: thin over the first hundred metres, city glow on the land side
float fog=1.-exp(-pow(d/(k==15?max(air,1150.):k==12?1500.:air),1.25));
fog*=1.-.45*emi;
vec3 fd=normalize(vec3(V.xy,max(V.z*.35,0.)+.015));
vec3 fc=night(fd,bay,3.);
frag=vec4(mix(col,fc,min(fog,.94)),1.);}`);
const haloPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;uniform vec2 lens;uniform vec3 eye;uniform float flipy,air;out vec2 v;out vec3 co;
void main(){vec4 p=vp*vec4(a,1.);float r=max(abs(b.x),abs(b.y));v=b/r;r=max(r,p.w*.0042);
 co=c.rgb*c.rgb*4.*exp(-p.w/air);p.xy+=v*vec2(1.,flipy)*r*lens;p.z-=min(.03,p.w*.02);p.w=max(p.w,.001);gl_Position=p;}`,`
in vec2 v;in vec3 co;out vec4 frag;
void main(){float r=length(v);if(r>1.)discard;float g=exp(-r*r*60.)*1.1+exp(-r*r*9.)*.30+pow(1.-r,3.)*.14;frag=vec4(co*g,1.);}`);
const full2=`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const domePr=program(full2,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t;uniform vec4 plane;uniform float flip;out vec4 frag;
${SKYFN}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);if(flip>0.)d=reflect(d,plane.xyz);frag=vec4(night(d,bay,0.),1.);}`);
// Halos are drawn in the scene itself, so walls and cars hide them; the kit's own list only holds Aria's tail lamps.
const beacons=[],chunks=[],farChunks=[],parkedCars=[];
const CHUNK=60;
// ---------- geometry store: 24 bytes a vertex (position, uv, colour as square root, material) ----------
class Bag{constructor(){this.n=0;this.cap=0}
 grow(){const c=this.cap?this.cap*2:4096,f=new Float32Array(c*6);if(this.f)f.set(this.f);this.f=f;this.u=new Uint32Array(f.buffer);this.cap=c}
 v(p,u,v,c,k){if(this.n===this.cap)this.grow();const i=this.n++*6,f=this.f;f[i]=p[0];f[i+1]=p[1];f[i+2]=p[2];f[i+3]=u;f[i+4]=v;
  const e=x=>x<=0?0:x>=4?255:(sqrt(x*.25)*255+.5)|0;this.u[i+5]=e(c[0])|e(c[1])<<8|e(c[2])<<16|k<<24}
 up(){if(!this.n)return null;const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(this.f.subarray(0,this.n*6));
  attr(0,3,gl.FLOAT,24,0);attr(1,2,gl.FLOAT,24,12);attr(2,4,gl.UNSIGNED_BYTE,24,20,true);gl.bindVertexArray(null);const o={vao,n:this.n};this.f=this.u=null;return o}
}
const KIT13=(()=>{
 const ceil=Math.ceil;
 let seed=1310,PASS=0,cur=null;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296,pick=a=>a[floor(rnd()*a.length)%a.length];
 const lights=[],grid=new Map();
 const newC=(lo,hi)=>({lo,hi,g:new Bag,o:new Bag,d:new Bag,h:new Bag});
 const setS=s=>{cur=chunks[clamp(floor((s-roadStart)/CHUNK),0,chunks.length-1)]};
 const setFar=c=>{cur=c};
 const lit=()=>PASS===1;
 // ---------- baked light ----------
 function light(p,c,r=8,o={}){
  if(PASS===0){if(!o.halo){const L={p,c,r},key=floor(p[0]/30)*4096+floor(p[1]/30);lights.push(L);(grid.get(key)||grid.set(key,[]).get(key)).push(L)}}
  else if(o.size!==0)halo(p,o.hc||c,o.size||1.5)
 }
 function halo(p,c,r=1.5){if(PASS)for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])cur.h.v(p,x*r,y*r,c,0)}
 function shade(p,n){
  const nz=n?n[2]:.3;let r=.075+.045*nz,g=.084+.050*nz,b=.122+.068*nz;
  if(n){const wall=1-abs(nz);r+=.045*wall;g+=.028*wall;b+=.017*wall;const m=max(0,n[0]*.35-n[1]*.45+nz*.6);r+=m*.02;g+=m*.026;b+=m*.042}
  const gx=floor(p[0]/30),gy=floor(p[1]/30);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const cell=grid.get((gx+i)*4096+gy+j);if(!cell)continue;
   for(const l of cell){const dx=l.p[0]-p[0],dy=l.p[1]-p[1],dz=l.p[2]-p[2],r2=dx*dx+dy*dy+dz*dz,rr=l.r*l.r;if(r2>rr*12)continue;
    let f=1/(1+r2/rr);f*=f*(1-r2/(rr*12));
    if(n)f*=max(0,(dx*n[0]+dy*n[1]+dz*n[2])/sqrt(r2+.02)*.85+.15);else f*=.6;
    r+=l.c[0]*f;g+=l.c[1]*f;b+=l.c[2]*f}}
  return [r,g,b]}
 const tint=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
 // A quad with corners A left-top, B right-top, C right-bottom, D left-bottom as its viewer sees it. Colour is used as it is.
 function raw(bag,A,B,C,D,c,k,uv,cs){const [x,y,r,b]=uv,a=cs||[c,c,c,c];
  bag.v(A,x,y,a[0],k);bag.v(B,r,y,a[1],k);bag.v(C,r,b,a[2],k);bag.v(A,x,y,a[0],k);bag.v(C,r,b,a[2],k);bag.v(D,x,b,a[3],k)}
 const UV=[0,0,1,1];
 function em(A,B,C,D,c,k=7,uv=UV){if(PASS)raw(cur.o,A,B,C,D,c,k,uv)}
 const nrm=(A,B,D)=>unit(cross(sub(D,A),sub(B,A)));
 function q(A,B,C,D,alb,k=8,uv=UV,n){if(!PASS)return;n=n||nrm(A,B,D);
  raw(cur.o,A,B,C,D,null,k,uv,[tint(alb,shade(A,n)),tint(alb,shade(B,n)),tint(alb,shade(C,n)),tint(alb,shade(D,n))])}
 // The same, cut into nu by nv pieces so that lamp pools show on it
 function qs(A,B,C,D,alb,k,uv,nu,nv,n){if(!PASS)return;n=n||nrm(A,B,D);
  const G=[];for(let j=0;j<=nv;j++){const row=[],a=lerp(A,D,j/nv),b=lerp(B,C,j/nv);for(let i=0;i<=nu;i++){const p=lerp(a,b,i/nu);row.push([p,tint(alb,shade(p,n))])}G.push(row)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];
   raw(cur.o,a[0],b[0],c[0],d[0],null,k,[mix(uv[0],uv[2],i/nu),mix(uv[1],uv[3],j/nv),mix(uv[0],uv[2],(i+1)/nu),mix(uv[1],uv[3],(j+1)/nv)],[a[1],b[1],c[1],d[1]])}}
 // Ground that lies in the mirror plane
 function ground(A,B,C,D,k,uvs,alb=[1,1,1]){if(!PASS)return;const P=[A,B,C,D],c=P.map(p=>tint(alb,shade(p,up)));for(const i of [0,1,2,0,2,3])cur.g.v(P[i],uvs[i][0],uvs[i][1],c[i],k)}
 // Round bar between two points. One light sample for the whole bar.
 function post(A,B,r,c,n=6,r2=r,k=8,glow=false){
  if(!PASS)return;const m=unit(sub(B,A)),u=unit(cross(m,abs(m[2])>.91?[1,0,0]:up)),v=cross(u,m),one=[1,1,1],L=glow?one:shade(A,null),M=glow?one:shade(B,null),o=i=>add(mul(u,cos(TAU*i/n)),mul(v,sin(TAU*i/n)));
  let h=o(0);const len=hypot(...sub(B,A));
  for(let i=1;i<=n;i++){const l=o(i),f=glow?1:.95+.28*h[2]+.22*h[0]-.18*h[1];raw(cur.o,add(B,mul(h,r2)),add(B,mul(l,r2)),add(A,mul(l,r)),add(A,mul(h,r)),null,k,k===16?[(i-1)/n*2,0,i/n*2,len*.4]:[(i-1)/n,0,i/n,1],[tint(mul(c,f),M),tint(mul(c,f),M),tint(mul(c,f),L),tint(mul(c,f),L)]);h=l}}
 // ---------- local frames ----------
 // frame(s,x,side): a runs left to right as seen from the road, v away from the road, w up.
 function frame(s,x,e,yaw=0){const o=at(s,x),h=heading(s)+yaw,t=[sin(h),cos(h),0],out=mul([cos(h),-sin(h),0],e),a=mul(t,-e);
  const L=(i,j,l)=>[o[0]+a[0]*i+out[0]*j,o[1]+a[1]*i+out[1]*j,o[2]+l];L.a=a;L.out=out;L.o=o;L.s=s;L.e=e;return L}
 const sub2=(L,a,v,w=0,turn=0)=>{const c=cos(turn),s=sin(turn),M=(i,j,l)=>L(a+i*c-j*s,v+i*s+j*c,w+l);return M};
 function box(L,a0,a1,v0,v1,w0,w1,alb,k=8,o={}){
  if(!PASS)return;const u=o.uv||UV,f=o.no||'',cut=o.cut||1e9,n=max(1,ceil((a1-a0)/cut)),m=max(1,ceil((v1-v0)/cut)),h=max(1,ceil((w1-w0)/cut));
  const g=(A,B,C,D,nu,nv,c=alb,kk=k)=>nu*nv>1?qs(A,B,C,D,c,kk,u,nu,nv):q(A,B,C,D,c,kk,u);
  if(!f.includes('f'))g(L(a0,v0,w1),L(a1,v0,w1),L(a1,v0,w0),L(a0,v0,w0),n,h);
  if(!f.includes('b'))g(L(a1,v1,w1),L(a0,v1,w1),L(a0,v1,w0),L(a1,v1,w0),n,h);
  if(!f.includes('l'))g(L(a0,v1,w1),L(a0,v0,w1),L(a0,v0,w0),L(a0,v1,w0),m,h);
  if(!f.includes('r'))g(L(a1,v0,w1),L(a1,v1,w1),L(a1,v1,w0),L(a1,v0,w0),m,h);
  if(!f.includes('t'))g(L(a0,v1,w1),L(a1,v1,w1),L(a1,v0,w1),L(a0,v0,w1),n,m,o.top||alb,o.tk??k);
  if(!f.includes('u')&&w0>.6)g(L(a0,v0,w0),L(a1,v0,w0),L(a1,v1,w0),L(a0,v1,w0),n,m)}
 // Soft contact shadow on the ground
 function shadow(L,a0,a1,v0,v1,dark=.7,w=.02){if(!PASS)return;const c=[1-dark,1-dark,1-dark],o=[1,1,1];
  const m=.45,A=[a0-m,a0+m,a1-m,a1+m],V=[v0-m,v0+m,v1-m,v1+m];if(A[2]<A[1])A[1]=A[2]=(a0+a1)/2;if(V[2]<V[1])V[1]=V[2]=(v0+v1)/2;
  const C=(i,j)=>i>0&&i<3&&j>0&&j<3?c:o;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)raw(cur.d,L(A[i],V[j+1],w),L(A[i+1],V[j+1],w),L(A[i+1],V[j],w),L(A[i],V[j],w),null,0,UV,[C(i,j+1),C(i+1,j+1),C(i+1,j),C(i,j)])}
 // ---------- plots: keep buildings off the road and off each other ----------
 const plots=[];
 function corners(L,a0,a1,v0,v1){return [L(a0,v0,0),L(a1,v0,0),L(a1,v1,0),L(a0,v1,0)]}
 function hits(P,R){for(const [X,Y] of [[P,R],[R,P]])for(let i=0;i<4;i++){const a=X[i],b=X[(i+1)&3],nx=b[1]-a[1],ny=a[0]-b[0];let m0=1e9,m1=-1e9,n0=1e9,n1=-1e9;
   for(const p of X){const t=p[0]*nx+p[1]*ny;m0=min(m0,t);m1=max(m1,t)}for(const p of Y){const t=p[0]*nx+p[1]*ny;n0=min(n0,t);n1=max(n1,t)}
   const l=hypot(nx,ny)*.05;if(m1<=n0+l||n1<=m0+l)return false}return true}
 function segNear(P,r){ // distance from the centre line to a rectangle below r
  for(let i=0;i<track.length;i+=4){const t=track[i];let inside=true,best=1e9;
   for(let j=0;j<4;j++){const a=P[j],b=P[(j+1)&3],ex=b[0]-a[0],ey=b[1]-a[1],px=t[0]-a[0],py=t[1]-a[1],l=ex*ex+ey*ey,u=clamp((px*ex+py*ey)/l);best=min(best,hypot(px-ex*u,py-ey*u));if((ex*py-ey*px)*P.w>0)inside=false}
   if(inside||best<r)return true}return false}
 function plot(L,a0,a1,v0,v1,gap=11,keep=true){
  if(PASS)return plots[plot.i++].ok;const P=corners(L,a0,a1,v0,v1);P.w=sign((P[1][0]-P[0][0])*(P[2][1]-P[1][1])-(P[1][1]-P[0][1])*(P[2][0]-P[1][0]));P.w=-P.w;
  const ok=!segNear(P,gap)&&!plots.some(o=>o.ok&&hits(P,o.P));plots.push({P,ok:ok&&keep});return ok}
 const reserve=(L,a0,a1,v0,v1)=>{if(PASS){plot.i++;return}plots.push({P:corners(L,a0,a1,v0,v1),ok:true})};
 plot.i=0;
 return {rnd,pick,light,halo,shade,tint,em,q,qs,raw,ground,post,frame,sub2,box,shadow,plot,reserve,setS,setFar,lit,newC,
  seed(v){seed=v},begin(p){PASS=p;seed=1310;plot.i=0},get cur(){return cur},get pass(){return PASS},lights}
})();
function buildRoad(){
 const K=KIT13;
 for(let lo=roadStart;lo<roadEnd;lo+=CHUNK)chunks.push(K.newC(lo,lo+CHUNK));
 const S=scenery(K);
 for(const p of [0,1]){K.begin(p);farChunks.length=0;parkedCars.length=0;S()}
 let n=0;
 for(const c of [...chunks,...farChunks])for(const k of ['g','o','d','h']){n+=c[k].n;c[k]=c[k].up()}
 window.sceneSize=n;
 turnRound();
 // (w3-city, 23 Dec: one world) Keep Up's city round the road, its own (acity.js): the bridge, the bay, the shore, the ferry hall, downtown,
 // Harbour Heights, Libra's streets. ACITY.AC.keep leaves out what this road has of its own (CITYMASK below).
 ACITY.AC.keep=CITYMASK.keep;ACITY.AC.cross=(x,y)=>{const [d,s]=CITYMASK.near(x,y);return d<max(kerbL(s),kerbR(s))-.5};const info=ACITY.build();if(testing)console.log('acity',JSON.stringify(info))
}
// What of Keep Up's city this road leaves out: its own carriageway (the asphalt is this page's, wet and lit by the 911), Kessler Street beyond
// Keep Up's last crossing before it (8736, Gemini's street: this page builds Altair's block, Siberia's front and the docks), the inner harbour and
// Harbour Avenue east of Union's side streets, Keep Up's shed pier where the Long Pier stands, and the end of the low town at its foot.
const CITYMASK=(()=>{
 const O=ACITY.kAt(8745),FW=[sin(ACITY.kHeading(8745)),cos(ACITY.kHeading(8745))],RT=[FW[1],-FW[0]];
 const lap=(x,y)=>{const dx=x-O[0],dy=y-O[1];return [dx*RT[0]+dy*RT[1],dx*FW[0]+dy*FW[1]-272]};
 const C=16,G=new Map();
 for(let s=roadStart;s<roadEnd;s+=2){const p=at(s),k=floor(p[0]/C)*8192+floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(s)}
 const near=(x,y)=>{let d=1e9,b=0;const i=floor(x/C),j=floor(y/C);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=G.get((i+a)*8192+j+c);if(l)for(const s of l){const p=at(s),e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=s}}}return [d,b]};
 const boxes=[[-100,-48,4690,4886],[-140,-4,4880,4950]];
 const keep=(x,y)=>{
  if(NSD_SHORE.cut(x,y))return false;   // night-streets (../aries/nightdress.js): the bluff's first face where the shore road's pieces stand
  for(const [x0,x1,y0,y1] of boxes)if(x>x0&&x<x1&&y>y0&&y<y1)return false;
  const [u,v]=lap(x,y);
  if(u>-175&&u<175&&v>-281&&v<430)return false;          // Kessler Street past Keep Up's 8736 (Altair's block, Siberia, the corner)
  if(u>=175&&v>-1267&&y>4925)return false;                 // the docks and Harbour Avenue, east of Union's side streets
  const [d,s]=near(x,y);return !(d<max(kerbL(s),kerbR(s))-.25)};
 return {keep,lap,near}})();
// ---------- drawing ----------
let mirrorFB=null,mirrorTex=null;const MW=800,MH=450;
function mirrorTarget(){
 mirrorFB=gl.createFramebuffer();mirrorTex=textures.mirror=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,mirrorTex);
 gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,MW,MH);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorTex,0);
 const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,MW,MH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 if(!mirrorFB)mirrorTarget();
 const W=scene.width,H=scene.height,g=(height(s+25)-height(s-5))/30,h=heading(s),pn=unit([-sin(h)*g,-cos(h)*g,1]),pp=at(s),pw=-dot(pn,pp);
 // where the camera stands along the road decides what is near enough to draw
 const all=VP,es=s,seen=(c,a,z)=>c.hi>es-a&&c.lo<es+z;
 const R=[1-2*pn[0]*pn[0],-2*pn[0]*pn[1],-2*pn[0]*pn[2],0,-2*pn[0]*pn[1],1-2*pn[1]*pn[1],-2*pn[1]*pn[2],0,-2*pn[0]*pn[2],-2*pn[1]*pn[2],1-2*pn[2]*pn[2],0,-2*pn[0]*pw,-2*pn[1]*pw,-2*pn[2]*pw,1];
 const dEye=dot(pn,eye)+pw,eyeM=sub(eye,mul(pn,2*dEye));
 const pass=(flip)=>{
  const vp=flip?mm(all,R):all,ey=flip?eyeM:eye,reach=flip?(s>3000?950:430):(s>3000?1300:860); // the pier end is seen from the whole sea wall
  gl.disable(gl.DEPTH_TEST);let u=use(domePr,['bay']);
  gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform4f(u.plane,...pn,pw);gl.uniform1f(u.flip,+flip);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);
  {const a=ROUTE.air(s);ACITY.draw(vp,ey,[0,2300,a[1],a[2],a[3]],t,flip,flip?[MW,MH]:[W,H],flip?null:mirrorTex)   // Keep Up's city (buildRoad)
   if(!flip&&typeof FARWORLD==='object')FARWORLD.page('aries',{vp,eye:ey,skip:{bridge:1,bld:1},light:{preset:'night',hazeA:[a[1],a[2],a[3]],hazeS:[a[1],a[2],a[3]]}})}   // w3-farworld: the far world beyond Keep Up's city (the north shore, the mountain, the Pacific)
  u=use(envPr,['road','forest','bark','bay','signs']);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,textures.fac);gl.uniform1i(u.fac,5);
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,flip?null:mirrorTex);gl.uniform1i(u.mirror,6);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,ey);gl.uniform4f(u.plane,...pn,pw);gl.uniform1f(u.flip,+flip);
  gl.uniform4f(u.res,1/(flip?MW:W),1/(flip?MH:H),0,0);gl.uniform4f(u.car,x,s,yaw,t<0?.8:sm(10.6,11.04,t));gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,t);
  const near=chunks.filter(c=>seen(c,flip?40:200,reach)),far=farChunks.filter(c=>es>=c.lo&&es<=c.hi&&(!flip||c.mir!==0)),draw=k=>{for(const [a,list] of [[640,near],[2300,k==='o'||k==='g'?far:[]]]){if(k!=='d')gl.uniform1f(u.air,a);for(const c of list)if(c[k]){gl.bindVertexArray(c[k].vao);gl.drawArrays(gl.TRIANGLES,0,c[k].n)}}};
  draw('o');if(flip){if(typeof mirrorFleet==='function')mirrorFleet(null,vp,ey);else mirrorCars(s,t,vp,ey)}
  if(!flip){
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);draw('g');gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);u=use(decalPr);draw('d');gl.disable(gl.BLEND);gl.depthMask(true);
  }
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);u=use(haloPr);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform2f(u.lens,focus*.5625,focus);gl.uniform1f(u.flipy,1);
  for(const c of [...near,...far])if(c.h){gl.uniform1f(u.air,c.far?2300:900);gl.bindVertexArray(c.h.vao);gl.drawArrays(gl.TRIANGLES,0,c.h.n)}
  gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
 };
 gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFB);gl.viewport(0,0,MW,MH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 pass(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mirrorTex);gl.generateMipmap(gl.TEXTURE_2D);
 pass(false);
 drawParked(s,t)
}
// Aria's car gets more light, never other paint: it is drawn here first, with lamp light on the body, more on the wheels and her tail lamps
// well lit. The kit then draws the same car with the same matrices, and the depth test keeps this picture of it.
const HERS={body:.7,wheels:3,tail:.5};
function parkedInView(){
 const e=fleetList.find(e=>e.rider==='Aria'),u=e&&e.vis&&e.m.parts&&use(vehicle,VT),X=[];beacons.length=0;if(!u)return altairKerb();
 const lamp=.9*pulse((abs(e.s+18)%36-18)/6);
 gl.uniform4f(u.paint,0,0,0,0);gl.uniform1f(u.brake,max(e.brake,HERS.tail));
 e.m.parts.forEach((o,i)=>{
  let a=o.p<0?mm(e.M,o.m):o.m;if(o.steer)a=mm(a,rz(-e.steer*.23));if(o.spin)a=mm(a,rx(-e.s/e.m.wheelR));
  const M=X[i]=o.p<0?a:mm(X[o.p],a);if(!o.s)return;
  gl.uniform1f(u.lamp,lamp+(o.spin?HERS.wheels:HERS.body));gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)});
 if(dot(sub(eye,e.M.slice(12,15)),e.M.slice(4,7))<0)for(const l of e.m.tail)beacons.push({s:e.s,p:mv(e.M,l).slice(0,3),c:[1,.12,.04],r:.34});
 return altairKerb()   // and Altair's kerb (above)
}
// Aria and the traffic in the wet-road mirror: no glass, as far off as a reflection can be made out. The mirror is drawn
// before the kit lists its vehicles, so the positions come from the race state that take() was called with.
let NOW=null;const MIRROR={far:130};
{const shot=take;take=(t,S=r,c=cam)=>{NOW=S;return shot(t,S,c)}}
function mirrorCars(s,t,vp,ey){
 const S=NOW,list=[];if(!S||t<0||!MIRROR.far)return;const on=t>=21;
 const put=(m,z,x,yaw,dir,P,brake)=>{if(!m||!m.parts||z<s-12||z>s+MIRROR.far)return;
  list.push([m,dir>0?surface(z,x,yaw):mm(tr(at(z,x)),mm(rz(PI-heading(z)-yaw),rx(-atan((height(z+1)-height(z-1))*.5)))),P,brake])};
 S.o.forEach((o,i)=>put(CARMESH[o.d.mesh],on?o.s:gridS(o,i,t),on?o.x:o.d.g[1],on?o.y:0,1,null,on?max(o.br,HERS.tail):HERS.tail));
 for(const e of S.tr)put(streetMesh(e.mesh),e.s,e.x,e.y,e.dir,e.paint,max(e.br,.12));
 if(!list.length)return;
 const u=use(vehicle,VT),air=RT.airAt(s);gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,ey);gl.uniform4f(u.haze,air[1],air[2],air[3],max(120,air[0]));
 gl.uniform4f(u.mode,0,0,0,0);gl.uniform4f(u.wardrobe,0,0,0,0);gl.uniform4f(u.suit,0,0,0,0);gl.uniform1f(u.lamp,.4);
 for(const [m,A,P,brake] of list){const X=[];gl.uniform4f(u.paint,...(P||[0,0,0]),P?2:0);gl.uniform1f(u.brake,brake);
  m.parts.forEach((o,i)=>{const M=X[i]=mm(o.p<0?A:X[o.p],o.m);if(!o.s)return;
   gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)})}
 gl.uniform4f(u.paint,0,0,0,0);gl.uniform1f(u.brake,0);gl.bindVertexArray(null);use(envPr)
}
const decalPr=program(`layout(location=0) in vec3 a;layout(location=2) in vec4 c;uniform mat4 vp;out vec3 co;
void main(){co=c.rgb*c.rgb*4.;vec4 p=vp*vec4(a,1.);p.z-=.004;gl_Position=p;}`,`in vec3 co;out vec4 frag;void main(){frag=vec4(co,1.);}`);
// road-props (24 Dec): Keep Up's own parked cars stand at Keep Up's kerbs. Where this road runs down the same streets its kerbs are elsewhere, so some
// stood on the pavement, in the road or across the Slip Road corner (one at 401 m, 1.5 m left of the middle: the user's "ghost cars" at the first turn;
// nothing hits them), or on top of this page's own parked cars. Those are left out: only cars clear of this road's kerbs and of its own cars are drawn.
function kuParkOk(c){if(c.__rp!==undefined)return c.__rp;let b=1e18,bi=0;for(let i=0;i<track.length;i+=2){const d=(c.p[0]-track[i][0])**2+(c.p[1]-track[i][1])**2;if(d<b){b=d;bi=i}}
 for(let i=max(0,bi-3);i<=min(track.length-1,bi+3);i++){const d=(c.p[0]-track[i][0])**2+(c.p[1]-track[i][1])**2;if(d<b){b=d;bi=i}}
 const s=bi+roadStart,h=heading(s),u=(c.p[0]-track[bi][0])*cos(h)-(c.p[1]-track[bi][1])*sin(h),k=u>0?kerbR(s):kerbL(s),a=abs(u),inRoad=s>roadStart+2&&s<roadEnd-3&&(a<ROUTE.half(s)+.9||a>k-.8&&a<k+1.1);   // in the lanes, or astride the kerb
 const onOwn=parkedCars.some(o=>hypot(o.M[12]-c.p[0],o.M[13]-c.p[1])<5.2);return c.__rp=!inRoad&&!onOwn}
// Parked cars use the kit's traffic models. Nothing here moves.
function drawParked(s,t){
 const list=parkedCars.filter(c=>c.s>s-30&&c.s<s+330&&dot(sub(c.M.slice(12,15),eye),fwd)>-4);
 for(const c of ACITY.carsNear(eye,160,30))if(kuParkOk(c)&&dot(sub(c.p,eye),fwd)>-4)list.push({M:c.M,mesh:c.mesh,paint:c.paint||[.3,.3,.32]});   // Keep Up's, on its streets
 if(!list.length)return;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);
 gl.uniform1f(u.brake,0);gl.uniform1f(u.lamp,.25);gl.uniform4f(u.mode,0,0,0,0);gl.uniform4f(u.wardrobe,0,0,0,0);gl.uniform4f(u.suit,0,0,0,0);
 for(const c of list){const m=CARMESH[c.mesh];if(!m||!m.parts)continue;
  const P=c.paint;gl.uniform4f(u.paint,P[0],P[1],P[2],c.mesh==='taxi'?0:1);const X=[];
  m.parts.forEach((o,i)=>{const M=X[i]=mm(o.p<0?c.M:X[o.p],o.m);for(const k of ['s','g'])if(o[k]&&(k==='s'||hypot(M[12]-eye[0],M[13]-eye[1])<70)){gl.uniformMatrix4fv(u.m,false,M);gl.bindVertexArray(o[k].vao);gl.drawElements(gl.TRIANGLES,o[k].t,gl.UNSIGNED_SHORT,0)}})
 }
 gl.uniform4f(u.paint,0,0,0,0);gl.bindVertexArray(null)
}

// ---------- THE REGENTS: how the three others drive, the hill, and what they say. All lines are a DRAFT for the user to read. ----------
// The four cars carry Charlie's marine radios, so anybody can talk and everybody hears it. Voices after wt-game/writing/STYLE.md.
const RADIO='CH 13';
const GRID=[[.5,'TRIPP',"First one to the water. Loser buys lunch."],[3.1,'SEBASTIAN',"What's lunch?"],[4.7,'TRIPP',"Whatever Elliot can afford."]];
// [key, metres from which it may be said, lines]. Keys: at = when Eli gets there, pass = Eli goes past Tripp, lost = Tripp takes the place back, near = close behind Tripp
const TALK=[['at',260,[['CHARLIE',"Is this on?"],['CHARLIE',"Bro. Is this on?"],['SEBASTIAN',"Yeah."]]],
 ['near',700,[['TRIPP',"Is that you, Elliot? I can't really hear it."]]],
 ['pass',300,[['TRIPP',"No, good. Go ahead."]]],
 ['lost',700,[['TRIPP',"There we are."]]],
 ['at',1853,[['CHARLIE',"That was a bridge."]]],
 ['at',2650,[['SEBASTIAN',"Nice out."]]],
 ['near',2862,[['TRIPP',"It has seven gears. I don't use all of them."]]],
 ['pass',2862,[['CHARLIE',"ELI."],['TRIPP',"He can have this bit."]]],
 ['lost',2862,[['TRIPP',"Sorry. Were you there?"]]],
 ['at',4377,[['CHARLIE',"I can see a boat."]]]];
const AFTER={won:[['TRIPP',"I was being careful with the clutch."],['CHARLIE',"It doesn't have a clutch."],['TRIPP',"Right."],['SEBASTIAN',"I'm having the chowder."]],
 lost:[['TRIPP',"No, you did really well."],['TRIPP',"For what it is."],['CHARLIE',"What is it?"],['ELI',"It's lunch."]]};
const TINT={TRIPP:'#e4e8ee',CHARLIE:'#ffd08a',SEBASTIAN:'#a9e3bd',ELI:'#ffb3a3'};
function line(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
 fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
const long=t=>max(1.5,.75+t.length*.052);
function speak(S,list){S.say=S.say||[];let t=max(S.clock||0,S.until||0);for(const [w,x] of list){S.say.push([t,w,x]);t+=long(x)+.12}S.until=t+.5}

// ----- the drivers -----
const PACE=1000; // how much a bend slows them, see corner in ROUTE
const slope=s=>(height(s+3)-height(s-3))/6;
function drive(r,h){
 const [T,B,C]=r.o;if(!T)return;const d=T.d,gap=T.s-r.s,left=RT.length-r.s;
 // Tripp: first away, tidy, quick. He moves over once in front of whoever closes on him and holds it; a feint gets by. He waits to be seen winning
 RT.corner=mix(PACE,560,sm(2950,3100,r.s)); // the hairpins are slow, the farm road below them is not
 let p=.985;if(gap>55)p=mix(.985,.92,sm(60,160,gap));if(gap<-6)p=mix(.995,1.12,sm(6,80,-gap));if(r.s>3300&&gap>-25)p=max(p,mix(1.03,1.11,sm(12,45,gap)))+.05*sm(8,-20,gap);const tight=o=>.065*sm(.018,.032,abs(heading(o.s+16)-heading(o.s-2))/18);d.pace=p-tight(T);
 r.block=r.block||{t:0,x:d.home};const b=r.block;b.t-=h;
 if(gap>7&&gap<42&&b.t<=0&&r.v>T.v-1.5&&abs(r.x-T.x)>.8){b.x=clamp(r.x+(r.x>0?.3:-.3),-3,3);b.t=3.4}
 if(gap<=5||gap>60)b.x=d.home;d.lane=ease(d.lane,b.x,1.1,h);d.amp=gap<60&&gap>5?.12:.35;d.near=gap>0?5.2:9;
 // Sebastian: one hand on the wheel, wide round lines, never late on the brakes and never in a hurry
 if(B){const g=B.s-r.s;B.d.pace=(g>40?.90:g<-60?1.04:.945)-tight(B);B.d.lane=ease(B.d.lane,1.5*sin(B.s*.0053+.6),.5,h);B.d.amp=.15}
 // Charlie: everything at once. Flat out, brakes late, runs wide, gets it back
 if(C){const g=C.s-r.s,bc=heading(C.s+26)-heading(C.s-2);C.d.pace=(g>30?.92:g<-50?1.06:.97)+.05*sin(C.s*.011)-tight(C)*.7;C.d.lane=ease(C.d.lane,abs(bc)>.25?-sign(bc)*2.9:sin(C.s*.019)*1.2,1.5,h);C.d.amp=.55}
}
function hooks(){
 const step=raceStep,title=movie,ui=raceUI,card=result,park=parkCard,make=fresh;
 const people=kitPeople;kitPeople=()=>{people();castDrivers()};
 for(const o of RT.opponents)o.home=o.lane;
 fresh=()=>{for(const o of RT.opponents){o.lane=o.home;o.near=10}return make()};
 raceStep=(r,h,a)=>{
  r.clock=(r.clock||0)+h;if(!r.end)drive(r,h);step(r,h,a);
  const T=r.o[0];
  if(!r.end){const g=slope(r.s);r.v=max(0,r.v-g*9.81*h*clamp(r.v/4));
   if(T){const gap=T.s-r.s,ahead=gap<-5?1:gap>5?0:r.was??0;r.rows=r.rows||TALK.map(()=>0);
    if(r.was===undefined)r.was=0;const ev=ahead!==r.was?(ahead?'pass':'lost'):gap>6&&gap<15?'near':'';r.was=ahead;
    if((r.until||0)<r.clock)for(let i=0;i<TALK.length;i++){const [k,s,l]=TALK[i];if(r.rows[i]||r.s<s||k==='at'&&r.s>s+160||k!=='at'&&(k!==ev||r.s>4333))continue;r.rows[i]=1;speak(r,l);break}}
  }else{
   r.after=(r.after||0)+h;if(!r.told){r.told=1;r.say=[];r.until=0;r.clock=0;speak(r,[['',''],...(r.won?AFTER.won:AFTER.lost)].slice(1).map(x=>x));r.talk=r.until+.4;for(const l of r.say)l[0]+=.9;r.talk+=.9}
   if(r.after<r.talk)r.end=min(r.end,1.2)}
 };
 const captions=S=>{for(const [t,w,x] of S.say||[]){const q=(S.clock||0)-t,n=long(x);if(q>0&&q<n)line(w,x,sm(0,.14,q)*(1-sm(n-.16,n,q)))}};
 movie=t=>{title(t);const q=t-RT.fly;for(const [a,w,x] of GRID){const n=long(x);if(q>a&&q<a+n)line(w,x,sm(a,a+.14,q)*(1-sm(a+n-.16,a+n,q)),648)}};
 raceUI=(S,t)=>{ui(S,t);captions(S)};
 // the exchange comes first, with the picture clear; the card after it
 const talk=S=>{if(!(S.after<S.talk))return false;const b=round(32*sm(.1,.9,S.after));fill(0,0,1263,b,'#020204');fill(0,720-b,1263,b,'#020204');captions(S);return true};
 result=(S,v)=>{if(!talk(S))card(S,v)};parkCard=S=>{if(!talk(S))park(S)};
}

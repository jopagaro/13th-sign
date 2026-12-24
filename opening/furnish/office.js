// ---------- school-rooms: Pembroke's office, dressed (opening/furnish/patch.py puts this after opening/sunday/office.js, inside the office's own branch) ----------
// Room coordinates as office.js: x 0..RW (5.4) west to east, y 0..RD (6.4) from the window wall to the cloister wall. Everything here keeps off the walks in
// ../sunday.js (Pembroke in front of the desk, Eli's crawl down the east side, the seven boys on the carpet): only walls, the bookcase top, the desk top and one basket.
{const PL=[1,.84,.6];
 // a picture light that really lights its picture (gframe draws the brass hood; this is its lamp): a little below the hood, out from the wall
 const plight=(ax,pos,dir,c,top,k=.2)=>lamp(ax==='x'?[pos+dir*.3,c,top-.05]:[c,pos+dir*.3,top-.05],k,PL,null,0);
 // east wall, over the wing chair: the Dean before him, in oils (Vanderlyn's Egbert Benson; the plate's name is the school's own invention)
 gframe('x',RW,-1,1.0,1.8,.56,.7,ART.f_port,{fw:.09,light:true,plate:ART.f_plq1});plight('x',RW,-1,1.0,1.8+.35+.09+.07);
 // east wall, between the barometer and the cloister wall: Eakins's Biglin brothers at the stake (the school rows; it was a gift from the boat club)
 gframe('x',RW,-1,5.5,1.76,.86,.57,ART.f_bigl,{fw:.085,light:true,plate:ART.f_plq2});plight('x',RW,-1,5.5,1.76+.285+.085+.07);
 // over the chair where boys wait to be seen: a skull and a quill (Claesz). Somebody before him thought this was funny; he has kept it
 gframe('y',RD,-1,4.94,1.58,.52,.34,ART.f_skull,{fw:.06,light:false,plate:ART.f_plq3});
 // west wall, by the window: Audubon's peregrines, a print in a black frame
 gframe('x',0,1,.56,1.76,.42,.3,ART.f_hawk,{fw:.055,kind:'black'});
 // north wall, over the hat stand and the Jaguar: two house photographs, the VIII and the XV, each in a black frame with a white mount
 gframe('y',RD,-1,.9,2.12,.66,.28,ART.f_team1,{fw:.05,kind:'black'});gframe('y',RD,-1,1.72,2.12,.42,.32,ART.f_team2,{fw:.05,kind:'black'});
 // ---------- on top of the glazed bookcase (x 0..0.42, y 1.1..3.5, top at 2.37): the house cups he holds for the term, a carriage clock, two deed boxes ----------
 const top=2.37,cup=(x,y,s,m,u)=>{const q=(z0,z1,r0,r1,n=12)=>cyl(x,y,top+z0*s,top+z1*s,r0*s,r1*s,m,u,n);
  q(0,.025,.055,.05);q(.025,.04,.035,.03);q(.04,.11,.014,.012,8);q(.11,.125,.02,.04);q(.125,.2,.04,.062);q(.2,.235,.062,.066);q(.235,.24,.066,.06);
  for(const s2 of [-1,1])blob([x,y+s2*.075*s,top+.17*s],[.008*s,.026*s,.034*s],m,u,1,0,-9,8,6)};
 cup(.2,1.42,1.25,5,null);cup(.2,1.72,.95,8,C('silver'));cup(.21,3.22,1.1,8,C('silver'));
 // the carriage clock: brass case, a white dial, a handle
 at([.2,2.36,top],PI/2,()=>{box(-.06,-.04,0,.06,.04,.13,5);box(-.065,-.045,0,.065,.045,.012,5);box(-.065,-.045,.13,.065,.045,.142,5);cyl(0,-.041,.075,.076,.034,.034,8,C('white'),14);box(-.035,-.004,.142,.035,.004,.15,5)});
 // two black deed boxes with brass handles and a white label, one on the other
 at([.2,2.85,top],PI/2+.05,()=>{box(-.17,-.11,0,.17,.11,.13,29);box(-.06,-.112,.05,.06,-.11,.085,8,C('paper'));box(-.03,-.115,.1,.03,-.11,.106,5)});
 at([.2,2.86,top+.13],PI/2-.08,()=>{box(-.15,-.1,0,.15,.1,.11,29);box(-.05,-.102,.04,.05,-.1,.07,8,C('paper'))});
 // ---------- the desk: a photograph turned to him, a brass bell for his secretary, a stack of three books, the letter rack ----------
 {const z=DK.z;
  at([1.86,2.38,z],-.25,()=>{box(-.075,-.01,0,.075,.01,.2,5);panel('y',-.011,-1,0,-.06,.06,.025,.175,8,ART.f_team2);box(-.012,.01,0,.012,.09,.008,5)});
  at([2.45,2.44,z],0,()=>{cyl(0,0,0,.008,.035,.035,29,null,12);cyl(0,0,.008,.05,.03,.012,5,null,12);cyl(0,0,.05,.062,.006,.006,5,null,6);blob([0,0,.066],[.008,.008,.008],5,null,1,0,-9,6,5)});
  {let h=0;for(const [w,d,t,ci,a] of [[.17,.24,.035,'burg',.1],[.15,.22,.028,'forest',-.06],[.16,.23,.032,'navy',.18]]){at([3.57,2.13,z+h],a,()=>{box(-w/2,-d/2,0,w/2,d/2,.004,8,C(ci));box(-w/2,-d/2,t-.004,w/2,d/2,t,8,C(ci));box(-w/2,-d/2,0,-w/2+.006,d/2,t,8,C(ci));box(-w/2+.006,-d/2+.004,.004,w/2-.004,d/2-.004,t-.004,8,C('cream'))});h+=t}}
  // a mahogany letter rack behind the blotter with three envelopes in it
  at([2.62,2.42,z],0,()=>{box(-.13,-.04,0,.13,.04,.015,13);for(const y of [-.035,.035])box(-.13,y-.004,.015,.13,y+.004,.1,13);for(const [x,a] of [[-.06,.03],[.0,-.02],[.07,.05]])at([x,0,.015],a,()=>box(-.055,-.002,0,.055,.002,.075,8,C('paper')))})}
 // ---------- a wastepaper basket by his chair, wicker, with one ball of paper that missed ----------
 {const bx=1.42,by=1.5;cyl(bx,by,0,.32,.12,.145,8,C('tan'),14);cyl(bx,by,.3,.325,.15,.15,13,null,14);cyl(bx,by,.02,.021,.12,.12,29,null,12);blob([bx+.25,by-.08,.035],[.035,.032,.03],8,C('paper'),.9,.3,-9,8,6);
  OFFB.push(ORB(bx-.17,by-.17,bx+.17,by+.17))}
}

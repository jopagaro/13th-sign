 // ---- athletic (fix-school-2) ---- the Athletic Building's notice board, its honours board, the plate over the gym's doors and the names on the lockers (athletic.js)
 on(A.atBoard,(w,h)=>{x.fillStyle='#a9794a';x.fillRect(0,0,w,h);for(let i=0;i<1600;i++){x.fillStyle=r()>.5?'rgba(60,35,15,.35)':'rgba(225,180,120,.35)';x.fillRect(r()*w,r()*h,1+2*r(),1+2*r())}
  x.strokeStyle='#3a2410';x.lineWidth=7;x.strokeRect(3,3,w-6,h-6);
  paper(12,12,136,104,-.02,'#f6f1e6',(W,H)=>{T1('THE REGENTS CUP',W/2,17,11,'#7a1420');T1('First Eight v. St. Columba\u2019s',W/2,33,8,'#22242c','italic');T1('Saturday 4 November',W/2,47,9);T1('Boats away 7:30 AM',W/2,60,8,'#22242c','');lines(14,72,W-28,3,8)});
  paper(158,14,132,92,.025,'#e4ecf5',(W,H)=>{T1('BASKETBALL',W/2,17,12,'#15305e');T1('Varsity v. Carmel Prep',W/2,33,8,'#22242c','italic');T1('Tuesday, 4 PM',W/2,46,8,'#22242c','');lines(14,58,W-28,3,8)});
  paper(16,128,120,60,.03,'#fbf6e2',(W,H)=>{T1('ERG SCORES',W/2,14,10,'#1a3d2c');T1('2000 m, Monday',W/2,27,7,'#22242c','italic');lines(12,36,W-24,3,7)});
  paper(152,118,138,72,-.015,'#ffffff',(W,H)=>{T1('LOST',W/2,16,13,'#7a1420');T1('one sock, white, red bands',W/2,34,8,'#22242c','italic');T1('ask at the kit room',W/2,50,8,'#22242c','')})});
 on(A.atHonour,(w,h)=>{wood(w,h);x.strokeStyle=gold;x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.fillStyle=gold;serif(17);x.fillText('THE REGENTS CUP',w/2,22);serif(8,'italic');x.fillText('won by the First Eight',w/2,36);
  x.textAlign='left';serif(8,'');[1965,1967,1968,1971,1974,1979,1983,1986,1990,1994,1997,2001,2004,2005].forEach((y,i)=>x.fillText(y+'   stroke  '+nm(),18+(i<7?0:w/2),54+(i%7)*13));x.textAlign='center'});
 on(A.atSign,(w,h)=>{brass(w,h);serif(26);x.fillText('GYMNASIUM',w/2,h/2+1)});
 ['ASHBY','BRIGHTWELL','CASTELLANO','DUNMORE','HARGREAVE','KITTREDGE','NAKAMURA','OKAFOR','PRENTISS','WHITLOCK'].forEach((n,i)=>on(A['atN'+i],(w,h)=>{x.fillStyle='#e9e4d2';x.fillRect(0,0,w,h);x.strokeStyle='#4a4a50';x.lineWidth=3;x.strokeRect(2,2,w-4,h-4);x.fillStyle='#1d1d22';x.font='bold '+(n.length>8?8:10)+'px "Courier New",monospace';x.fillText(n,w/2,h/2+1)}));
 // ---- athletic (fix-school-2), the second round ---- pennants (the Regents Cup, the Head of the Bay, the school's colours), the 1964 crew's board, the gym's scoreboard face and
 // the coach's training chart: in x 1890..2046, y 330..830 (painted nowhere else; logged in docs/polish/CROSS-EDITS.md)
 const felt=(w,h0,bg,fg,t1,t2,yr)=>{const h=60;x.scale(1,h0/60);x.fillStyle=bg;x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle='rgba(0,0,0,'+(.05+.08*r())+')';x.fillRect(r()*w,r()*h,1,1)}x.fillStyle=fg;x.fillRect(0,0,10,h);x.fillRect(0,4,w,3);x.fillRect(0,h-7,w,3);
  x.fillStyle=fg;serif(12);x.fillText(t1,w*.42,h*.36);serif(9,'');x.fillText(t2,w*.42,h*.6);serif(8,'italic');x.fillText(yr,w*.42,h*.8)};
 on(A.atPenA,(w,h)=>felt(w,h,'#1b2a52','#d9b45e','REGENTS CUP','First Eight','1964 \u00b7 1997 \u00b7 2005'));
 on(A.atPenB,(w,h)=>felt(w,h,'#6e1420','#f1ead6','HEAD OF THE BAY','Varsity Four','1971 \u00b7 2004'));
 on(A.atPenC,(w,h)=>felt(w,h,'#1d3d2a','#e0c46c','REDWOOD','Basketball','League 1988'));
 on(A.atCrew,(w,h)=>{wood(w,h);x.strokeStyle=gold;x.lineWidth=2;x.strokeRect(4,4,w-8,h-8);x.fillStyle=gold;serif(11);x.fillText('THE FIRST EIGHT',w/2,14);serif(7,'italic');x.fillText('Regents Cup \u00b7 1964',w/2,25);
  x.textAlign='left';serif(7,'');['Bow','2','3','4','5','6','7','Stroke','Cox'].forEach((s,i)=>{x.fillText(s,10,36+i*7.1);x.fillText(nm(),48,36+i*7.1)});x.textAlign='center'});
 on(A.atScore,(w,h)=>{x.fillStyle='#121212';x.fillRect(0,0,w,h);x.strokeStyle='#5a4012';x.lineWidth=3;x.strokeRect(2,2,w-4,h-4);x.fillStyle='#e9e2c9';serif(9);x.fillText('HOME',w*.25,10);x.fillText('GUESTS',w*.75,10);x.fillText('PERIOD',w/2,36);
  x.fillStyle='#ffb347';x.shadowColor='#ff8a1a';x.shadowBlur=6;x.font='bold 24px "Courier New",monospace';x.fillText('42',w*.25,30);x.fillText('38',w*.75,30);x.font='bold 13px "Courier New",monospace';x.fillText('4',w/2,50);x.shadowBlur=0});
 on(A.atChart,(w,h)=>{x.fillStyle='#f4f0e2';x.fillRect(0,0,w,h);T1('TRAINING \u00b7 OCTOBER',w/2,10,8,'#15305e');x.strokeStyle='rgba(40,60,120,.35)';x.lineWidth=.6;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(8,18+i*9.5);x.lineTo(w-8,18+i*9.5);x.stroke()}
  for(let i=0;i<=6;i++){x.beginPath();x.moveTo(8+i*(w-16)/6,18);x.lineTo(8+i*(w-16)/6,94);x.stroke()}x.strokeStyle='#7a1420';x.lineWidth=1.4;x.beginPath();for(let i=0;i<12;i++){const X=12+i*(w-24)/11,Y=80-i*4.2-6*r();i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()});
 // ---- athletic (fix-school-2), the third round ---- the three houses' banners (North Hall navy and gold, Carrow oxblood and green, Whitcombe sage), drawn tall and squeezed
 // into short cells (the banners stretch them back); the changing room's chalked team list; the lost-property label
 const house=(q,bg,fg,band,t,nm)=>on(q,(w,h)=>{x.save();x.scale(1,h/110);const H=110;x.fillStyle=bg;x.fillRect(0,0,w,H);x.fillStyle=band;x.fillRect(0,H*.62,w,H*.1);x.fillStyle=fg;x.fillRect(0,0,w,4);x.fillRect(0,0,3,H);x.fillRect(w-3,0,3,H);
  x.beginPath();x.moveTo(0,H-14);x.lineTo(w/2,H);x.lineTo(w,H-14);x.lineTo(w,H);x.lineTo(0,H);x.fillStyle='#1a1410';x.fill();x.fillStyle=fg;x.beginPath();x.moveTo(w/2,18);x.lineTo(w*.8,30);x.lineTo(w*.72,52);x.lineTo(w/2,60);x.lineTo(w*.28,52);x.lineTo(w*.2,30);x.closePath();x.fill();
  x.fillStyle=bg;serif(16);x.fillText(t,w/2,40);x.fillStyle=fg;serif(7.5);x.fillText(nm,w/2,85,w-6);x.restore()});
 house(A.atHouseN,'#1b2a52','#d9b45e','#d9b45e','N','NORTH HALL');house(A.atHouseC,'#5e1420','#3f8a5a','#2f6b45','C','CARROW');house(A.atHouseW,'#7d927a','#efe9d6','#4f6350','W','WHITCOMBE');
 on(A.atChalk,(w,h)=>{x.fillStyle='#22302a';x.fillRect(0,0,w,h);for(let i=0;i<300;i++){x.fillStyle='rgba(220,230,220,'+(.03+.05*r())+')';x.fillRect(r()*w,r()*h,2+6*r(),1)}x.strokeStyle='#6b4a2a';x.lineWidth=3;x.strokeRect(1,1,w-2,h-2);
  x.fillStyle='rgba(235,240,230,.9)';x.font='bold 7px "Comic Sans MS","Marker Felt",sans-serif';x.fillText('1st XV  v  ST. COLUMBA\u2019S  \u00b7  SAT 2 PM',w/2,7);x.font='6px "Marker Felt",sans-serif';x.textAlign='left';
  ['Ashby','Brightwell','Dunmore','Okafor','Prentiss','Kittredge','Castellano','Whitlock','Hargreave','Nakamura','Reyes','Lindqvist','Moreau','Hale','Fenwick'].forEach((n,i)=>x.fillText((i+1)+'. '+n,6+(i/5|0)*50,15+(i%5)*6.2));x.textAlign='center'});
 on(A.atLost,(w,h)=>{x.fillStyle='#efe6cf';x.fillRect(0,0,w,h);x.fillStyle='#22242c';x.font='bold 10px "Courier New",monospace';x.fillText('LOST PROPERTY',w/2,h/2+1)});

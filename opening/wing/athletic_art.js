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

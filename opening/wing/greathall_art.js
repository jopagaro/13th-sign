 // ---- great hall (fix-school-2) ---- what greathall.js hangs in the Great Hall and the entrance hall (its places on the sheet: GA in greathall.js)
 // the headmasters since the school was founded, in gilt on oak
 on(GA.heads,(w,h)=>{wood(w,h);x.strokeStyle=gold;x.lineWidth=2;x.strokeRect(5,5,w-10,h-10);x.fillStyle=gold;serif(15);x.fillText('HEADMASTERS',w/2,20);x.fillRect(w/2-60,31,120,1);
  [['1887','The Rev. T. A. Ellery'],['1902','Gideon Marsh'],['1919','H. W. Thorndike'],['1938','Cornelius Vane'],['1955','Dr. R. A. Stillwell'],['1968','Edmund Larkspur'],['1981','M. J. Hathorne'],['1994','A. J. Pembroke']].forEach(([y,n],i)=>{const X=i<4?12:w/2+6,Y=48+(i%4)*21;x.textAlign='left';serif(10);x.fillText(y,X,Y);serif(10,'');x.fillText(n,X+30,Y)});x.textAlign='center'});
 // the school's arms in a gilt ring, for the overmantel, the banners and the arch over the doors
 on(GA.crest,(w,h)=>{x.fillStyle='#5a1414';x.fillRect(0,0,w,h);x.fillStyle='#d9b45e';x.beginPath();x.arc(w/2,h/2,w/2,0,7);x.fill();x.fillStyle='#4a0f0f';x.beginPath();x.arc(w/2,h/2,w/2-7,0,7);x.fill();crest(w/2,h/2,w*.78)});
 // where everything is: white letters on a black board
 on(GA.direct,(w,h)=>{x.fillStyle='#14110d';x.fillRect(0,0,w,h);x.strokeStyle='#8a7444';x.lineWidth=2;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#efe9da';serif(9);x.fillText('MAIN \u00b7 GROUND FLOOR',w/2,13);x.fillRect(12,19,w-24,1);x.textAlign='left';
  ['Great Hall','Library','School Office','Porter','Headmaster\u2019s Study','  first floor','Headmaster\u2019s Office','  North Cloister','Chapel \u00b7 the quad','Classrooms 9\u201312','  third floor'].forEach((t,i)=>{serif(8,t[0]===' '?'italic':'');x.fillText(t,8,31+i*9.2)});x.textAlign='center'});
 // the war memorial: the old boys who did not come back
 on(GA.memorial,(w,h)=>{wood(w,h);x.strokeStyle=gold;x.lineWidth=2;x.strokeRect(5,5,w-10,h-10);x.strokeRect(9,9,w-18,h-18);crest(w/2,24,26);x.fillStyle=gold;serif(12);x.fillText('PRO PATRIA',w/2,46);serif(8,'');x.fillText('1914 \u2013 1918  \u00b7  1939 \u2013 1945',w/2,58);
  for(let i=0;i<20;i++){const X=i<10?w*.27:w*.73,Y=72+(i%10)*8.2;serif(7,'');x.fillText(nm(),X,Y)}serif(7,'italic');x.fillText('Their name liveth for evermore',w/2,h-12)});
 // brass plates: the hall's over its doors, the office, the Headmaster's door, the porter's
 for(const [q,t,s] of [[GA.ghplate,'GREAT HALL',40],[GA.office,'SCHOOL OFFICE',26],[GA.head,'HEADMASTER',28],[GA.porter,'PORTER',30]])on(q,(w,h)=>{brass(w,h);serif(s);x.fillText(t,w/2,h/2+2)});
 // a card in the front doors
 on(GA.locked,(w,h)=>{x.fillStyle='#f3ecd8';x.fillRect(0,0,w,h);x.strokeStyle='#7a1420';x.lineWidth=2;x.strokeRect(4,4,w-8,h-8);T1('THESE DOORS ARE LOCKED',w/2,19,15,'#7a1420');T1('Please use the door from the quad',w/2,39,13,'#22242c','italic')});
 // the visitors' book, open: ruled pages, a column of dates, names in ink
 on(GA.vbook,(w,h)=>{x.fillStyle='#efe6cc';x.fillRect(0,0,w,h);x.fillStyle='rgba(90,60,30,.35)';x.fillRect(w/2-1,0,2,h);for(let p=0;p<2;p++){const X=p*w/2;x.fillStyle='rgba(60,80,140,.35)';for(let i=0;i<6;i++)x.fillRect(X+6,10+i*8,w/2-12,1);x.fillStyle='rgba(150,40,40,.4)';x.fillRect(X+24,4,1,h-8);
   x.fillStyle='rgba(25,25,45,.75)';for(let i=0;i<(p?3:6);i++){x.fillRect(X+8,7+i*8,12,1.6);let a=X+28;for(let k=0;k<3;k++){const l=6+14*r();x.fillRect(a,6.5+i*8+r(),l,1.6);a+=l+4}}}});

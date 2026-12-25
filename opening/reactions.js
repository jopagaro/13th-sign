// E on things and people for a short line, Friday on the school page (fun-reactions; systems/interact13.js, the words in systems/reactions-friday.js).
// Only on Friday's walks (the 3:30 PM afternoon, Room 207 at 10:38, North Hall at 10:40, the quad at 10:50); never at 3:30 AM (service-entrance) or on Saturday/Sunday/Monday.
// It never takes E while the page has its own: a tip on the scene's HUD, the afternoon's tips, a talk, the phone, a cutscene, sitting on the bed, the car.
// sat-quad, sat-dusk: activities' Saturday free time (its spots and mischief's; Friday's own spots are kept to Friday by opening/play.js)
{const FRI=['hall','room','sneak','courtyard','sat-quad','sat-dusk'];let on=0;
 const tipUp=a=>{const t=a.scene.$&&a.scene.$('tip');return !!t&&t.style.opacity==='1'};
 const find=(a,name)=>{const k=String(name).toLowerCase(),AF=window.Afternoon;
  if(a.name==='yard'&&AF&&AF.people&&AF.people[name])return AF.people[name];
  const s=a.scene,list=[...(s.npcs||[]),...(s.chars||[])];return list.find(n=>n&&[n.who,n.id,n.as].some(v=>v&&String(v).toLowerCase()===k))||null};
 HOOKS.step.push((dt,a,p)=>{const I=window.Interact13,DATA=window.Interact13Data;if(!I||!DATA||!DATA.friday||!a||!p)return;
  if(!on){on=1;I.mount(stage,{who:n=>find(active,n)});I.load(DATA.friday.opening)}
  const st=stp(),s=a.scene,AF=window.Afternoon;
  const free=FRI.includes(st)&&!director.home&&!director.hushed&&!director.still&&!$S.busy&&!tipUp(a)&&!(AF&&(AF.tip||AF.kit&&AF.kit.talking))&&!(a.name==='room'&&scenes.room.sit)&&!(s.CAR&&s.CAR.busy)&&s.state!=='enter';
  I.tick({scene:a.name,x:p.x,y:p.y,z:p.z||0,h:p.h,free})})}

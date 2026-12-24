// node plan.mjs <url> > jobs.json : the garage's scene cameras (story.js walkCam / talk / wait / hooks), as rcam actions at road (s, x, z)
const url=process.argv[2]||'routes/aquarius/The-13th-Sign-Aquarius.html#alone&m=sunday&s=garage';
const {cos,sin,atan2,PI}=Math;
const talk=(e,p,side)=>{const m=[(e[0]+p[0])/2,(e[1]+p[1])/2],dir=atan2(p[1]-e[1],p[0]-e[0]),R=4.0,ang=dir+PI+.85*side;return [[m[0]-cos(ang)*R,m[1]-sin(ang)*R,1.72],[m[0],m[1],1.38],40]};
const walk=(e,a,D=3.9)=>[[e[0]-cos(a)*D,e[1]-sin(a)*D,1.85],[e[0]+cos(a)*2.2,e[1]+sin(a)*2.2,1.15],44];
const V=[
 ['01-door-outside',[-62,-6.5,1.75],[-62,-22,1.5],50],               // Odell lifts the door: the shop seen from the apron
 ['02-walk-in',...walk([-62,-15.6],PI*1.5)],                         // Eli walks in through the door
 ['03-naomi-a',...talk([-63.2,-15.4],[-64.4,-17.2],1)],              // sun-naomi, both sides of the two-shot
 ['04-naomi-b',...talk([-63.2,-15.4],[-64.4,-17.2],-1)],
 ['05-walk-bench',...walk([-67,-19.5],PI)],                          // walking to the bench end
 ['06-walk-sofa',...walk([-59.5,-17.6],0)],                          // walking to the crates and the sofa
 ['07-walk-back',...walk([-64.5,-20.5],PI*1.5,3.4)],                 // looking at the twelve machines
 ['08-hooks',[-68.17,-17.5,1.75],[-70.1,-14.6,1.2],42],               // sun-hooks
 ['09-wait',[-55.15,-22.8,2.3],[-62,-19.2,1.9],46],                   // the afternoon on the sofa
 ['20-inside-a',[-55.5,-16,1.7],[-72,-24,1.4],70],['21-inside-b',[-73,-15,1.8],[-56,-24,1.3],70],['22-inside-to-door',[-62,-25,1.7],[-62,-14,2.2],70],
 ['23-bench',[-70.5,-19.5,1.7],[-74,-21,1.4],60],['24-sofa',[-58,-19,1.6],[-54,-16,1.0],60],['25-backwall',[-60,-15.5,2.2],[-66,-25.5,1.6],66]];
const acts=[['hidehud']];for(const [n,a,b,f] of V){acts.push(['rcam',-62,a.map(v=>+v.toFixed(2)),b.map(v=>+v.toFixed(2)),f]);acts.push(['shot',n])}
console.log(JSON.stringify([{name:'g',url,settle:5000,actions:acts},{name:'lift',url:url.split('#')[0],settle:5000,actions:[['hidehud'],['rcam',-62,[-55.15,-22.8,2.3],[-62,-19.2,1.9],46],['shot','09-wait-car'],['rcam',-62,[-58.5,-15.2,1.7],[-64,-21.5,2.2],58],['shot','10-car-on-lift']]}],null,1))

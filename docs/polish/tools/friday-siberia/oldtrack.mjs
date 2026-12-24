const sm=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const bends=[[262,342,-1.40],[855,935,1.30],[1080,1160,.2],[1160,1240,-.2],[1255,1325,-.75],[1440,1510,.95],[1620,1740,-.25],[2150,2260,.35],[2380,2440,-.3],[2500,2575,-1.25],[2700,2800,.2]];
const heading=s=>{let h=0;for(const [a,b,y] of bends)h+=y*sm(a,b,s);return h};
const roadStart=-330,roadEnd=3150;let tx=0,ty=300+roadStart+96;const pts=[];
for(let j=roadStart;j<=roadEnd;j++){pts.push([j,+tx.toFixed(2),+ty.toFixed(2)]);const h=heading(j+.5);tx+=Math.sin(h);ty+=Math.cos(h)}
console.log(JSON.stringify(pts));

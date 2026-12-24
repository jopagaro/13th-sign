const sm=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const bends=[[85,115,1.5708],[759,789,-1.5708],[2279,2319,1.5708],[3075,3125,.5236],[3520,3550,-1.5708],[3636,3666,1.5708],[3870,3900,-1.5708],[4157,4187,1.5708],[4330,4360,1.5708]];
const heading=s=>{let h=0;for(const [a,b,y] of bends)h+=y*sm(a,b,s);return h};
const roadStart=-330,roadEnd=4696;let tx=-40.71,ty=4814.64+roadStart;const pts=[];
for(let j=roadStart;j<=roadEnd;j++){pts.push([j,+(-1-tx).toFixed(2),+(-65-ty).toFixed(2)]);const h=heading(j+.5);tx+=Math.sin(h);ty+=Math.cos(h)}
console.log(JSON.stringify(pts));

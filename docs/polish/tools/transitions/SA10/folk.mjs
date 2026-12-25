// transitions (SA10): which of Leo's pavement people (FOLK) the square camera would see
import {browser,sleep} from '../cdp.mjs';
const B=await browser();try{await B.go(B.file('routes/leo/The-13th-Sign-Leo.html','alone&m=saturday&s=leo-plaza'));await B.ready();await sleep(1000);
console.log(await B.e(`(()=>{const c=SQUARECAM(),E=kAt(...c.eye),L=kAt(...c.look),f=[L[0]-E[0],L[1]-E[1]],fa=Math.atan2(f[1],f[0]);
 return JSON.stringify(FOLK.map(o=>{const d=[o.p[0]-E[0],o.p[1]-E[1]];let a=Math.atan2(d[1],d[0])-fa;a=Math.atan2(Math.sin(a),Math.cos(a));return [o.who,Math.round(Math.hypot(...d)),Math.round(a*180/Math.PI)]}).filter(v=>v[1]<80&&Math.abs(v[2])<45))})()`));
}finally{await B.close()}

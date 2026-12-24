// motion-cars (wave 3): Rivalry's cars from the kerb to the grid (routes/rivalry/story.js toGrid, copied) in node, keeping clear through
// routes/shared/carpath.js, from the page's own places (read from the page: kerb at x -6.8, the grid slots, Charlie's and Sebastian's cars,
// Vera's Ducati, the Porsche across the road). node riv-grid.mjs [old|new]  (old: the departure order as it was)
import {CP} from './unit.mjs';
const {min,max,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t;
const D={fitz:{s:-3,x:-6.8,mesh:'vanquish',g:[8,-1.5]},hollis:{s:-10,x:-6.8,mesh:'murci',g:[8,1.5]},tripp:{s:-17,x:-6.8,mesh:'v10',g:[16,1.5]},darius:{s:-24,x:-6.8,mesh:'tourer',g:[0,-1.5]},julian:{s:-31,x:-6.8,mesh:'coupe',g:[16,-1.5]}};
function run(V){const cars=[],all=[];
 for(const [k,d] of Object.entries(D)){const c={k,s:d.s,x:d.x,a:0,size:CP.size(d.mesh),g:d.g};cars.push(c);all.push(c)}
 all.push({k:'charlie',s:-38,x:-6.8,a:0,size:CP.size('coupe')},{k:'sebastian',s:-45,x:-6.8,a:0,size:CP.size('tourer')},{k:'vb',s:4.6,x:-6.3,a:0,size:[2.05,.78]});
 const eli={k:'eli',s:-14,x:6.6,a:0,size:[4.25,1.78]};all.push(eli);
 const order=V==='old'?['fitz','hollis','tripp','darius','julian']:['fitz','hollis','tripp','darius','julian'].sort((a,b)=>D[b].g[0]-D[a].g[0]||(process.env.JF?D[a].s-D[b].s:D[b].s-D[a].s));
 const G2=+(process.env.G2||5.5),GO=i=>V==='old'||i<2?.6+i*1.3:G2+(i-2)*1.3;
 order.forEach((k,i)=>{const c=cars.find(c=>c.k===k),g=c.g,s0=c.s,x0=c.x;
  if(V!=='old'&&(k==='tripp'||k==='julian')){const b=s0-(+process.env.BK||1.2),lk=[[b,x0],[b+2.2,x0+(+process.env.L1||.7)],[b+5,x0+(+process.env.L2||2.4)],[b+9,x0+(+process.env.L3||4.3)]];
   c.M=CP.manoeuvre([{pts:[[s0,x0],[b,x0]],back:true,end:0,top:.8,brake:.8,acc:.8,pause:.4},{pts:[...lk,[g[0]-8,g[1]],[g[0]-3,g[1]],[g[0],g[1]]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0,from:false}],{s:s0,x:x0,a:0,v:0},{holdBrake:.8,self:c,size:c.size});c.go=GO(i);return}
  c.M=CP.manoeuvre([{pts:g[0]-8>s0+7?[[s0,x0],[s0+2.5,x0+.5],[s0+6,x0+2.2],[min(g[0]-8,s0+12),mix(x0,g[1],.8)],[g[0]-3,g[1]],[g[0],g[1]]]:[[s0,x0],[s0+3,x0+.6],[s0+6.5,x0+3.2],[g[0],g[1]]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0}],{s:s0,x:x0,a:0,v:0},{holdBrake:.8,self:c,size:c.size});c.go=GO(i)});
 const p0=[eli.s,eli.x];eli.M=CP.manoeuvre([{pts:[p0,[p0[0]+2.5,p0[1]-.5],[p0[0]+7,p0[1]-2.6],[-3,1.6],[0,1.5]],top:6,acc:2.2,brake:2.2,lat:2.4,end:0}],{s:eli.s,x:eli.x,a:0,v:0},{self:eli,size:eli.size});eli.go=GO(5)+.4;
 CP.scene=()=>all.map(c=>({ref:c,s:c.s,x:c.x,a:c.a,L:c.size[0],W:c.size[1],M:c.M&&!c.M.done?c.M:null}));
 let t=0,h=1/30,worst={};const movers=[...cars,eli];
 while(t<60&&movers.some(c=>!c.M.done)){for(const c of movers){if(t<c.go||c.M.done)continue;CP.step(c.M,h);Object.assign(c,{s:c.M.s,x:c.M.x,a:c.M.a})}t+=h;if(process.env.DBG&&V==='new'&&Math.round(t*30)%30==0)console.log(t.toFixed(0),movers.map(c=>c.k+'('+c.s.toFixed(1)+','+c.x.toFixed(1)+(c.M.done?' D':' v'+c.M.v.toFixed(1)+' w'+c.M.wait.toFixed(0)+' '+(c.M.by?c.M.by.k:'-'))+')').join(' '));
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const d=CP.sat(CP.corners(all[i].s,all[i].x,all[i].a,...all[i].size),CP.corners(all[j].s,all[j].x,all[j].a,...all[j].size));if(d>0){const k=all[i].k+' x '+all[j].k,w=worst[k]||(worst[k]={d:0,t:0});if(d>w.d){w.d=d;w.t=t}}}}
 CP.scene=null;return {order:order.join(','),t:+t.toFixed(1),worst:Object.fromEntries(Object.entries(worst).map(([k,w])=>[k,(w.d*100).toFixed(1)+' cm at '+w.t.toFixed(1)])),off:movers.filter(c=>c.M.done).map(c=>[c.k,+hypot(c.s-(c.g?c.g[0]:0),c.x-(c.g?c.g[1]:1.5)).toFixed(3)]).filter(e=>e[1]>.02),late:movers.filter(c=>!c.M.done).map(c=>c.k)}}
for(const V of ['old','new'])console.log('== rivalry grid ('+V+')',JSON.stringify(run(V)));

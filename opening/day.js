// ---------- the light in Room 207 at any hour from the afternoon (15.5) to the night (22.63) ----------
const lerp3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),keyed=(K,h)=>{if(h<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(h<=K[i][0])return lerp3(K[i-1][1],K[i][1],(h-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[K.length-1][1]};
const DAY={amb:[[15.5,[2.2,2.35,2.25]],[17.4,[1.8,1.6,1.4]],[18.5,[.95,.72,.85]],[19.4,[.34,.42,.72]],[20.6,[...AMB]]],
 sky0:[[15.5,[1.5,1.42,1.2]],[17.3,[1.7,1.15,.6]],[18.4,[1.3,.42,.16]],[19.2,[.2,.16,.3]],[20.4,[.05,.09,.20]]],
 sky1:[[15.5,[.55,.85,1.25]],[17.3,[.5,.66,.95]],[18.4,[.24,.22,.42]],[19.2,[.05,.07,.2]],[20.4,[.015,.03,.09]]],
 hill:[[15.5,[.26,.32,.22]],[17.4,[.24,.22,.12]],[18.5,[.06,.05,.05]],[19.6,[.01,.02,.03]]],
 sunc:[[15.5,[1,.88,.66]],[17.2,[1,.72,.38]],[18.5,[1,.36,.12]]]};
// a morning (before 15:00) is its own light: the window looks west (../docs/CAMPUS.md), so the sun, low in the east, never comes through it. Grey-blue at half past five,
// then a cool bright sky by half past nine; no lamps, no moon, no patch of sun on the floor, only the sky through the glass (the window's cool fill lamp)
const MORN={amb:[[5.5,[.42,.5,.72]],[7,[1.05,1.15,1.42]],[8.5,[1.95,2.1,2.35]],[9.5,[2.3,2.45,2.65]]],
 sky0:[[5.5,[.22,.26,.38]],[7,[.78,.80,.92]],[8.5,[1.2,1.28,1.38]],[9.5,[1.3,1.38,1.46]]],
 sky1:[[5.5,[.07,.10,.22]],[7,[.26,.38,.66]],[8.5,[.42,.64,1.05]],[9.5,[.46,.70,1.14]]],
 hill:[[5.5,[.03,.04,.05]],[7,[.12,.15,.14]],[8.5,[.24,.31,.22]],[9.5,[.27,.34,.24]]],
 fill:[[5.5,[.35]],[7,[1.1]],[9.5,[2.4]]]};
function mornAt(h){const fi=keyed(MORN.fill,h)[0];
 return {amb:keyed(MORN.amb,h),sky0:keyed(MORN.sky0,h),sky1:keyed(MORN.sky1,h),hill:keyed(MORN.hill,h),moon:0,cloud:.35,lampsOn:0,
  lamp(l){if(l.c===MOONC)return {...l,i:0};if(l.c===COOL&&l.i<.21)return {...l,p:tp([2.1,1.2,1.5]),i:fi,c:[.86,.93,1.06]};return l.p[1]>RD-.4?{...l,i:l.i*.6}:{...l,i:0}}}}
function dayAt(h=22.63){if(h<15)return mornAt(h);const st=(a,b)=>sst(a,b,h),sun=1-st(17.8,18.6),moon=st(19.4,21),k=clamp((h-15.5)/3,0,1),c=[DX,WY,(WZ0+WZ1)/2],ds=norm([mix(-.42,.5,k),.78,-mix(.62,.1,k)]),r=15,on=st(17.7,19.2);
 const key=sun>0?{p:tp([c[0]-ds[0]*r,c[1]-ds[1]*r,c[2]-ds[2]*r]),i:6.2*sun*(1+r*r*.5),c:keyed(DAY.sunc,h)}:null;
 // ENV.dark (0 to 1): the room's own lamps put out at night (satend.js, Saturday's bedtime); the moon and the light under the door stay
 const dk=Math.max(0,Math.min(1,ENV.dark||0));
 return {amb:keyed(DAY.amb,h).map(v=>v*(1-.55*dk)),sky0:keyed(DAY.sky0,h),sky1:keyed(DAY.sky1,h),hill:keyed(DAY.hill,h),moon,cloud:.35*(1-st(18,20)),lampsOn:on*(1-dk),
  lamp(l){if(l.c===MOONC)return key?{...l,...key}:{...l,i:l.i*moon};if(l.c===COOL&&l.i<.21)return {...l,p:tp([2.1,1.2,1.5]),i:mix(1.5*(1-st(16.5,18.7)),l.i,st(18.7,20)),c:lerp3([.95,.97,1],COOL,st(17,19))};const hall=l.p[1]>RD-.4;return hall?l:{...l,i:l.i*on*(1-dk)}}}}

// ---------- LEO ----------
// Saturday 14 October 2006, ten to midnight. Eight on the road from the square in front of City Hall, over the Ascension Bridge, round the island
// at the top of Ascension Head and back to Altair, about 7.6 km. Leo leaves before the scarf. Everyone is on channel 13.
const VANQ=paintFinish([.19,.20,.215],{flake:.55,rims:'gunmetal',chrome:true}),GTSILVER=paintFinish([.50,.505,.50],{flake:.6,rims:'silver'}),GTWHITE=paintFinish([.86,.86,.84],{flake:.25,rims:'silver'}),TURBO=[.22,.38,.46],
 MURCI=paintFinish([1.0,.74,.04],{flake:.35,rims:'silver'});
// Leo's car is the kit's silver V10 coupe (cars/media/v10), made his yellow: its body grey (116,118,123, material 1) is too pale for the kit's repaint, which
// takes only a dark, coloured body, so the page darkens and warms it before the meshes are made (bodywork and roof parts only; setupRoute in build.js
// calls it, once the packed files are unzipped). The file is unchanged.
function yellowV10(){const o=typeof data==='object'&&data.models&&data.models.v10;if(o&&o.bin){const s=atob(o.bin),b=new Uint8Array(s.length);for(let j=0;j<b.length;j++)b[j]=s.charCodeAt(j);
 for(const k of [10,11]){const q=o.parts[k]&&o.parts[k].s;if(!q)continue;for(let i=0;i<q[1];i++){const j=q[0]+18*i+14;if(b[j]===116&&b[j+1]===118&&b[j+2]===123&&b[j+3]===1){b[j]=140;b[j+1]=96;b[j+2]=6}}}
 let out='';for(let j=0;j<b.length;j+=32768)out+=String.fromCharCode.apply(null,b.subarray(j,j+32768));o.bin=btoa(out)}}
const ROUTE={id:'leo',title:'LEO',place:'City Hall',region:'PORT AURELIA    /    OCTOBER 2006',when:'S A T U R D A Y   1 1 : 5 0   P M',length:finish,mode:'race',sky:'night',
 people:true,rider:true,corner:640,sight:60,air:s=>airAt(kuOf(s)),half:s=>halfLeo(s),startX:FAN.eli[1],tunnels:[],
 // index 0 is Leo: the radio's near, pass and back are about him. Bikes: their riders are packed by name (gemma, scarlett)
 opponents:[
  {name:'Leo',kind:'car',mesh:'murci',driver:'man1',color:MURCI,pace:1.0,lane:0,amp:.5,grid:[FAN.leo[0],FAN.leo[1]]},
  {name:'Aria',kind:'car',mesh:'aria',driver:'aria',pace:1.0,lane:-1.2,amp:.6,grid:[FAN.aria[0],FAN.aria[1]]},
  {name:'Grant',kind:'car',mesh:'vanquish',driver:'man2',color:VANQ,pace:1.0,lane:1.4,amp:.6,grid:[FAN.grant[0],FAN.grant[1]]},
  {name:'Coralie',kind:'car',mesh:'e911',driver:'woman',color:TURBO,pace:1.0,lane:-2.2,amp:.7,grid:[FAN.coralie[0],FAN.coralie[1]]},
  {name:'Alexander',kind:'car',mesh:'fordgt',driver:'man1',color:GTWHITE,pace:1.0,lane:2.0,amp:.6,grid:[FAN.alexander[0],FAN.alexander[1]]},
  {name:'Gemma',kind:'bike',mesh:'r1',color:'#1d3c9a',pace:1.0,lane:-3.0,amp:.8,grid:[FAN.gemma[0],FAN.gemma[1]]},
  {name:'Scarlett',kind:'bike',mesh:'f4',color:'#9e0d14',pace:1.0,lane:3.0,amp:.8,grid:[FAN.scarlett[0],FAN.scarlett[1]]}],
 // Eli at the wheel of the red Porsche in his tux. The others drive as the street drivers (man1, man2, woman: the size of the page; ld_* in cast.py are
 // their own faces at the wheel, left out for now). On foot they are themselves (castkit, routes/leo/cast.py: l_* walkers)
 cars:[{driver:'eliopen'}],
 walkers:[{driver:'l_eli'},{driver:'l_aria'},{driver:'l_leonardo'},{driver:'l_bianca'},{driver:'l_gemma'},{driver:'l_coralie'},{driver:'l_grant'},{driver:'l_alexander'},{driver:'l_scarlett'}],
 // a few of the city's own people on the pavements, Altair's doorman among them (keep-up's FOLK: the others are left out, for the page's size)
 folks:[{driver:'f_altairdoor'},{driver:'f_m1'},{driver:'f_w1'},{driver:'f_m4'},{driver:'f_w4'},{driver:'f_m3'}],
 sections:[[-20,'City Hall'],[sOut(7775),'Meridian Street'],[sOut(7075),'The waterfront'],[sOut(6170),'Ascension Bridge'],[sOut(4880),'Ascension Head'],[LN.b+20,'Ascension Bridge'],[sBack(6200),'Downtown'],[sBack(7075),'Meridian Street'],[sBack(7775),'Union Street'],[sBack(8560),'Altair']],
 checkpoints:[sOut(7000),sOut(4900),LN.b+70,sBack(6700)]};
// the steps of Saturday this page plays, and the shim that puts them into the day until systems/saturday.js has them: story.js (LEO_STEPS)


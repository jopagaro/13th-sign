for(let i=0;i<150&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
if(!await e('window.ready'))throw Error('Classroom did not load');
await e('chars.forEach((c,i)=>{c.idle=i*.087;c.ph=i*.041})');
const shots={
portrait:{sit:true,cam:{eye:[-1.98,4.68,1.43],at:[-2.55,3.8,1.329],fov:.61}},
desks:{sit:true,cam:{eye:[-1.76,5.1,1.65],at:[-2.48,3.6,1.21],fov:.74}},
aisle:{x:-1.78,y:3.8,h:0,yaw:.18,pitch:.105}};
for(const [name,opts] of Object.entries(shots)){
 for(const value of [false,true]){
  const data=await e('painted='+value+';window.demo.shot('+JSON.stringify({...opts,steps:value?0:10})+')');
  writeFileSync(process.env.OUT+'/'+name+'-'+(value?'new':'old')+'.jpg',Buffer.from(data,'base64'));
  console.log(name,value,await e('gl.getError()'));
 }
}
await c('Page.navigate',{url:'about:blank'});await new Promise(r=>setTimeout(r,250));

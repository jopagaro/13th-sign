for(let i=0;i<200&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
console.log('ready',await e('window.ready'));
for(const [name,o] of Object.entries(JSON.parse(process.env.SHOTS))){const a=await e('demo.shot('+JSON.stringify(o)+')');writeFileSync(process.env.OUT+'/'+name+'.jpg',Buffer.from(a,'base64'))}

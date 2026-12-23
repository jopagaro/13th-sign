await c('Page.addScriptToEvaluateOnNewDocument',{source:`window.__cv=[];const _g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...a){if(this.width===2048&&this.height===2048&&!window.__cv.includes(this))window.__cv.push(this);return _g.apply(this,a)}`});
await e('location.reload()').catch(()=>0);
for(let i=0;i<200;i++){if(await e("window.ready===true").catch(()=>0))break;await sleep(500)}
await sleep(3000);
log(await e(`(()=>{const out=[];for(const cv of window.__cv){const x=cv.getContext('2d'),d=x.getImageData(0,0,2048,2048).data;let rows=[];for(let J=0;J<64;J++){let s='';for(let I=0;I<64;I++){let f=0;for(let j=J*32;j<J*32+32&&!f;j+=2)for(let i=I*32;i<I*32+32;i+=2){const k=(j*2048+i)*4;if(d[k]!==42||d[k+1]!==26||d[k+2]!==12){f=1;break}}s+=f?'#':'.'}rows.push(s)}out.push(rows.join('\\n'))}return out.join('\\n\\n')})()`));

// (fix-night, polish round 23 Dec; packed by altair/build.py and ../siberia/build.py right after ../opening/look.js, which is fix-school's and unchanged)
// The clubs take the school's look (docs/polish/audit-art-onfoot.md finding 7), but they do not call LOOK.init / LOOK.end as the Opening's shell does.
// 1. look.js keeps ONE knob buffer (uniform block LKU, binding 9), made on the first program linked on ANY WebGL2 context. On the club pages a
//    program is linked on another context first, so the scene's own context had nothing at binding 9: every draw with the look's edits failed and
//    the room went black. Here every context that links an LKU program gets its own buffer, filled from LOOK.K.shader (look.js KEYS order).
// 2. The scene's canvas (#scene) gets the look's last pass: LOOK.init on its context, LOOK.end after every animation frame that drew, and before the
//    picture is read back with toDataURL (the test shots). #look=off in the address leaves all of it out (look.js returns before defining LOOK).
(()=>{if(!window.LOOK)return;const P=WebGL2RenderingContext.prototype,link=P.linkProgram,KEYS=['SH','AMB','SP','HF','BUMP','YBLM','YS','HAZE','HD','HZF','HAZEG','CHAR','CBUMP','CTEX'],L=[];
 let scene=null,drew=0,ended=0;
 // perf-joins (23 Dec): a buffer is only written when its knobs changed (the read-back of the binding made every frame wait)
 const filled=new WeakMap();
 const fill=(g,b)=>{const d=new Float32Array(16);KEYS.forEach((n,i)=>d[i]=LOOK.K.shader[n]);const key=d.join();if(filled.get(b)===key)return;filled.set(b,key);const was=g.getParameter(g.UNIFORM_BUFFER_BINDING);g.bindBuffer(g.UNIFORM_BUFFER,b);g.bufferSubData(g.UNIFORM_BUFFER,0,d);g.bindBuffer(g.UNIFORM_BUFFER,was)};
 const finish=()=>{if(!scene||drew===ended)return;for(const [g,b] of L)if(!g.isContextLost())fill(g,b);LOOK.end();ended=drew};   // (the last pass's own draws count too)
 P.linkProgram=function(p){link.call(this,p);if(L.some(x=>x[0]===this))return;const i=this.getUniformBlockIndex(p,'LKU');if(i===this.INVALID_INDEX||i===4294967295)return;
  const b=this.createBuffer(),was=this.getParameter(this.UNIFORM_BUFFER_BINDING);this.bindBuffer(this.UNIFORM_BUFFER,b);this.bufferData(this.UNIFORM_BUFFER,64,this.DYNAMIC_DRAW);this.bindBuffer(this.UNIFORM_BUFFER,was);
  this.bindBufferBase(this.UNIFORM_BUFFER,9,b);L.push([this,b]);fill(this,b);
  const cv=this.canvas;if(!scene&&cv&&cv.id==='scene'){scene=this;LOOK.init(this,cv);
   for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const f=this[k];this[k]=function(...a){drew++;return f.apply(this,a)}}
   const td=cv.toDataURL;cv.toDataURL=function(...a){finish();return td.apply(this,a)}}};
 const raf=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=cb=>raf(t=>{cb(t);finish()})})();

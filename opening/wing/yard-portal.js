// Clear alpha through the open doors, after drawing the foreground and closed leaf.
// The resident scene host paints the connected interior in these pixels.
const yardPortalPr=program(
  'layout(location=0) in vec3 a;uniform mat4 vp;void main(){gl_Position=vp*vec4(a,1.);}',
  'out vec4 frag; void main(){frag=vec4(0.);}'
);
const yardPortalVao=gl.createVertexArray(),yardPortalBuffer=gl.createBuffer();
gl.bindVertexArray(yardPortalVao);
gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
gl.bindVertexArray(null);
function yardPortal(vp,doorway){
  if(!doorway)return;
  // a door that says where its opening is (mischief, ../whitcombe/join.js: Whitcombe's front door, back door and fire-escape window): {ax, at, c, half, z, cap, arch}
  if(doorway.poly){const o=doorway.poly,P=(t,z)=>o.ax==='x'?[o.at,t,z]:[t,o.at,z],c=o.c,h=o.half,z0=o.z||0,z1=z0+o.cap,q=[...P(c-h,z0),...P(c+h,z0),...P(c+h,z1),...P(c-h,z0),...P(c+h,z1),...P(c-h,z1)];
    if(o.arch){const p=archPts(h*2);for(const s of [-1,1])for(let i=0;i<p.length-1;i++)q.push(...P(c,z1),...P(c+s*p[i][0],z1+p[i][1]),...P(c+s*p[i+1][0],z1+p[i+1][1]))}
    gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,q.length/3);gl.depthMask(true);gl.colorMask(true,true,true,true);return}
  // Carrow House's door in the south range (../carrow/patch.py, ../blacktie.js): North Hall's doorway turned round to it, a pointed arch on the line y -20
  if(doorway.carrow){const c=11,y=-19.955,half=.95,cap=2.05,p=archPts(half*2),q=[c-half,y,0,c+half,y,0,c+half,y,cap,c-half,y,0,c+half,y,cap,c-half,y,cap];
    for(const s of [-1,1])for(let i=0;i<p.length-1;i++)q.push(c,y,cap,c+s*p[i][0],y,cap+p[i][1],c+s*p[i+1][0],y,cap+p[i+1][1]);
    gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,q.length/3);gl.depthMask(true);gl.colorMask(true,true,true,true);return}
  const tower=doorway.name==='school-west',service=doorway.name==='service';
  const x=tower?20.395:-21.955,y=service?-13.3:0,z=tower?.3:0;
  const half=tower?1.19:service?.59:.94;
  const cap=tower?2.5:service?2.1:2.31;
  const points=[x,y-half,z,x,y+half,z,x,y+half,z+cap,x,y-half,z,x,y+half,z+cap,x,y-half,z+cap];
  // the west door is a pointed arch: the opening goes on up to its apex, and no wider than the stone
  if(tower){const p=archPts(half*2);for(const s of [-1,1])for(let i=0;i<p.length-1;i++)
    points.push(x,y,z+cap,x,y+s*p[i][0],z+cap+p[i][1],x,y+s*p[i+1][0],z+cap+p[i+1][1]);}
  gl.useProgram(yardPortalPr.p);
  gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);
  gl.bindVertexArray(yardPortalVao);
  gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);
  gl.colorMask(false,false,false,true);
  gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES,0,points.length/3);
  gl.depthMask(true);
  gl.colorMask(true,true,true,true);
}

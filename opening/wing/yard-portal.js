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
  const tower=doorway.name==='school-west',service=doorway.name==='service';
  const x=tower?20.395:-21.955,y=service?-13.3:0,z=tower?.3:0;
  const half=tower?1.1:service?.59:.94;
  const cap=tower?2.8:service?2.1:2.31;
  const points=[x,y-half,z,x,y+half,z,x,y+half,z+cap,x,y-half,z,x,y+half,z+cap,x,y-half,z+cap];
  gl.useProgram(yardPortalPr.p);
  gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);
  gl.bindVertexArray(yardPortalVao);
  gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);
  gl.colorMask(false,false,false,true);
  gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES,0,6);
  gl.depthMask(true);
  gl.colorMask(true,true,true,true);
}

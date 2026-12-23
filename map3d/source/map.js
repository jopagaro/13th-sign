'use strict';
// The 13th Sign: the world as one 3D map. WebGL2, no libraries. World data: window.WORLD (map3d/build.py).
// Frame: campus metres, x east, y north, z up (sea level 0). Everything vertical is drawn x VEX so the mountains read.
(async function () {
const D = window.WORLD, VEX = 1.5, TS = 1.35;
const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.hash.slice(1));
const STILL = Q.has('still'), DBG = (Q.get('dbg') || '').split(','), ON = k => !DBG.includes(k);
if (STILL) document.body.classList.add('still');
const DAYC = { fri: '#3f7fd8', sat: '#e08a1e', sun: '#2e9e6a', mon: '#9a6ad0' };
const DAYN = { fri: 'Friday night', sat: 'Saturday', sun: 'Sunday' };
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const lin = c => c.map(v => Math.pow(v, 2.2));
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ------------------------------------------------------------------ data
async function inflate(b64) {
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const s = new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
const G = D.grid, NX = G.nx, NY = G.ny;
const hz = new Uint16Array((await inflate(D.heights)).buffer);
const HGT = new Float32Array(NX * NY); for (let i = 0; i < hz.length; i++) HGT[i] = hz[i] / 20 - 200;
const COV1 = await inflate(D.cover), COV2 = await inflate(D.cover2);
const TRB = new DataView((await inflate(D.trees)).buffer), BLB = new DataView((await inflate(D.buildings)).buffer);
function hAt(x, y) {
  let fx = (x - G.x0) / G.dx, fy = (y - G.y0) / G.dx;
  fx = clamp(fx, 0, NX - 1.001); fy = clamp(fy, 0, NY - 1.001);
  const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * NX + i;
  return HGT[k] * (1 - u) * (1 - v) + HGT[k + 1] * u * (1 - v) + HGT[k + NX] * (1 - u) * v + HGT[k + NX + 1] * u * v;
}
const groundZ = (x, y) => Math.max(hAt(x, y), 0);

// ------------------------------------------------------------------ GL
const cv = $('#gl');
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
if (!gl) { $('#loading small').textContent = 'This map needs WebGL2'; return; }
const pv = gl.getExtension('WEBGL_provoking_vertex'); if (pv) pv.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL);
function sh(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(src.split('\n').map((l, i) => (i + 1) + ' ' + l).join('\n')); throw Error(gl.getShaderInfoLog(s)); }
  return s;
}
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform mat4 uVP; uniform vec3 uEye; uniform float uVex, uNight, uTime, uFogD;
uniform vec3 uSun, uSunC, uSkyC, uGndC, uFogC, uGlowC;
uniform mat4 uSVP; uniform sampler2DShadow uShadow; uniform float uShadowOn;
`;
const COMMONF = `
vec3 srgb(vec3 c){return pow(c,vec3(2.2));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float shadowAt(vec3 wp,vec3 n){
  if(uShadowOn<.5)return 1.;
  vec4 p=uSVP*vec4(wp+n*5.,1.);vec3 q=p.xyz/p.w*.5+.5;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
  float s=0.;vec2 t=vec2(1./4096.)*1.3;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uShadow,vec3(q.xy+vec2(i,j)*t,q.z-.00025));
  return s/9.;
}
vec3 fogc(vec3 v){float s=max(dot(v,uSun),0.);return mix(uFogC,uGlowC,pow(s,5.)*.65*(1.-uNight));}
float fogf(vec3 wp){vec3 d=wp-uEye;float L=length(d);float hf=exp(-max(wp.z,0.)*.0011);return clamp(1.-exp(-L*uFogD*(.35+1.1*hf)),0.,1.);}
uniform vec4 uDom;
float edgef(vec3 wp){vec2 o=max(max(vec2(0.,uDom.y-wp.y),wp.xy-uDom.zw),vec2(0.));vec2 i=vec2(uDom.z-wp.x,min(wp.y-uDom.y,uDom.w-wp.y));float inn=min(i.x,i.y);return .72*smoothstep(-1400.,2600.,length(o)>0.?length(o):-inn)*smoothstep(uDom.x-9000.,uDom.x+3000.,wp.x+(wp.y-uDom.y)*0.);}
vec3 haze(vec3 c,vec3 wp){return mix(c,fogc(normalize(wp-uEye)),max(fogf(wp),edgef(wp)));}
vec3 lit(vec3 a,vec3 n,float sh,float ao){float ndl=dot(n,uSun);float w=clamp((ndl+.18)/1.18,0.,1.);vec3 amb=mix(uGndC,uSkyC,n.z*.5+.5);return a*(uSunC*w*sh+amb*ao);}
vec3 tone(vec3 c){vec3 x=c;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}
`;
function prog(vs, fs) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, HEAD + vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + COMMONF + fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const L = {}; p.u = n => (n in L) ? L[n] : (L[n] = gl.getUniformLocation(p, n)); return p;
}
function buf(data, target = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, usage); return b; }
function attr(loc, b, size, stride = 0, off = 0, div = 0) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, div); }
function tex2d(w, h, ifmt, fmt, type, data, filter = gl.LINEAR) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
const tH = tex2d(NX, NY, gl.R32F, gl.RED, gl.FLOAT, HGT, gl.NEAREST);
const tC1 = tex2d(NX, NY, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, COV1), tC2 = tex2d(NX, NY, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, COV2);

// ------------------------------------------------------------------ maths (column-major)
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  persp(fy, as, n, f) { const t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  look(e, c, u) {
    let z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]); const x = norm(cross(u, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
  },
  inv(a) {
    const o = new Float32Array(16);
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  },
  xf(m, p) { const x = p[0], y = p[1], z = p[2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; },
};

// ------------------------------------------------------------------ light: a late afternoon sun from the west-north-west; by night the moon and the lamps
const SUN = (() => { const az = 292 * Math.PI / 180, el = 27 * Math.PI / 180; return [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)]; })();
const LOOKS = {
  day: { sunC: [2.1, 1.82, 1.48], skyC: lin([.62, .7, .8]).map(v => v * .95), gndC: lin([.55, .48, .36]).map(v => v * .55), fogC: lin([.86, .84, .79]), glowC: lin([1, .86, .62]), fogD: 1 / 70000,
         zen: lin([.42, .6, .8]), hor: lin([.88, .86, .8]) },
  night: { sunC: [.16, .2, .32], skyC: lin([.12, .16, .26]).map(v => v * .5), gndC: lin([.08, .08, .1]).map(v => v * .3), fogC: lin([.1, .13, .21]), glowC: lin([.2, .2, .3]), fogD: 1 / 52000,
           zen: lin([.01, .02, .06]), hor: lin([.1, .13, .22]) },
};
let NIGHT = Q.get('night') === '1' ? 1 : 0, nightTo = NIGHT, FOGK = 1;
function look() { const a = LOOKS.day, b = LOOKS.night, t = NIGHT, m = (u, v) => u.map((x, i) => mix(x, v[i], t)); return { sunC: m(a.sunC, b.sunC), skyC: m(a.skyC, b.skyC), gndC: m(a.gndC, b.gndC), fogC: m(a.fogC, b.fogC), glowC: m(a.glowC, b.glowC), fogD: mix(a.fogD, b.fogD, t), zen: m(a.zen, b.zen), hor: m(a.hor, b.hor) }; }
const FRAME = { vp: null, inv: null, eye: [0, 0, 0], svp: new Float32Array(16), shadowOn: 0, time: 0 };
const SHADOW = { size: 4096, tex: null, fb: null };
function common(p) {
  const L = look();
  gl.uniformMatrix4fv(p.u('uVP'), false, FRAME.vp); gl.uniform3fv(p.u('uEye'), FRAME.eye); gl.uniform1f(p.u('uVex'), VEX); gl.uniform1f(p.u('uNight'), NIGHT); gl.uniform1f(p.u('uTime'), FRAME.time);
  gl.uniform1f(p.u('uFogD'), L.fogD * FOGK); gl.uniform3fv(p.u('uSun'), SUN); gl.uniform3fv(p.u('uSunC'), L.sunC); gl.uniform3fv(p.u('uSkyC'), L.skyC); gl.uniform3fv(p.u('uGndC'), L.gndC);
  gl.uniform4f(p.u('uDom'), G.x0, G.y0, G.x0 + (NX - 1) * G.dx, G.y0 + (NY - 1) * G.dx); gl.uniform3fv(p.u('uFogC'), L.fogC); gl.uniform3fv(p.u('uGlowC'), L.glowC);
  gl.uniformMatrix4fv(p.u('uSVP'), false, FRAME.svp); gl.uniform1f(p.u('uShadowOn'), FRAME.shadowOn);
  if (FRAME.shadowOn) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, SHADOW.tex); gl.uniform1i(p.u('uShadow'), 7); }
}

// ------------------------------------------------------------------ the land
const terrVS = `
uniform sampler2D uH; uniform ivec2 uN; uniform vec3 uG;
out vec3 vW; out vec3 vN; out vec2 vUV; out float vH; out float vCurv; out float vSk;
float hT(ivec2 c){c=clamp(c,ivec2(0),uN-1);return texelFetch(uH,c,0).r;}
void main(){
  int W=uN.x+2; int i=gl_VertexID%W, j=gl_VertexID/W;
  ivec2 c=ivec2(clamp(i-1,0,uN.x-1),clamp(j-1,0,uN.y-1));
  float h=hT(c); vec2 p=uG.xy+vec2(c)*uG.z;
  float hx=hT(c+ivec2(1,0))-hT(c-ivec2(1,0)),hy=hT(c+ivec2(0,1))-hT(c-ivec2(0,1));
  vN=normalize(vec3(-hx*uVex/(2.*uG.z),-hy*uVex/(2.*uG.z),1.));vSk=0.;
  // the skirt: the land past the grid's edge runs on a long, even slope down under the sea, out in the haze; its own slope lights it, and the
  // fragment shader leaves the edge's land classes off it (they would only be the edge row stretched 6 km)
  if(i==0||j==0||i==W-1||j==uN.y+1){vec2 o=vec2(i==0?-1.:i==W-1?1.:0.,j==0?-1.:j==uN.y+1?1.:0.);float t=dot(p,vec2(o.y,o.x)),SK=6000.*(.75+.18*sin(t/1900.+1.3)+.12*sin(t/730.)+.06*sin(t/310.+2.));float dh=max(h,0.)+60.;   // a ragged far shore, not a ruled line
    vN=normalize(vec3(normalize(o)*dh*uVex/SK,1.));p+=o*SK;h=-60.;vSk=1.;}
  vCurv=hT(c+ivec2(2,0))+hT(c-ivec2(2,0))+hT(c+ivec2(0,2))+hT(c-ivec2(0,2))-4.*h;
  vH=h; vUV=(vec2(c)+.5)/vec2(uN); vW=vec3(p,h*uVex); gl_Position=uVP*vec4(vW,1.);
}`;
const terrFS = `
uniform sampler2D uC1,uC2;
in vec3 vW; in vec3 vN; in vec2 vUV; in float vH; in float vCurv; in float vSk; out vec4 o;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}
void main(){
  vec4 c1=texture(uC1,vUV),c2=texture(uC2,vUV);float skf=1.-smoothstep(0.,.08,vSk);c1*=skf;c2*=skf;c1.g+=(1.-skf)*smoothstep(.42,.72,vnoise(vW.xy/700.)*.7+vnoise(vW.xy/170.)*.3);   // on the skirt, oak in patches from the world's own noise
  vec3 n=normalize(vN); float slope=1.-n.z; vec2 wp=vW.xy;
  float nz=vnoise(wp/230.)*.55+vnoise(wp/61.)*.3+vnoise(wp/17.)*.15;
  float big=vnoise(wp/1400.);
  vec3 gold=mix(srgb(vec3(.74,.60,.33)),srgb(vec3(.88,.76,.48)),nz);
  gold=mix(gold,srgb(vec3(.70,.66,.42)),big*.5);
  gold=mix(gold,srgb(vec3(.93,.83,.58)),clamp(-n.y*3.,0.,1.)*.35);       // south-facing: drier, paler
  vec3 oakg=mix(srgb(vec3(.33,.38,.21)),srgb(vec3(.46,.48,.27)),nz);
  vec3 a=mix(gold,oakg,smoothstep(.2,.85,c1.g));
  if(c2.b>.02){vec2 q=rot(wp,.35);vec2 cell=floor(q/vec2(160.,110.));float h=hash(cell);
    vec3 f=h<.33?srgb(vec3(.62,.66,.36)):h<.66?srgb(vec3(.84,.74,.48)):srgb(vec3(.55,.46,.32));
    a=mix(a,f,smoothstep(.1,.5,c2.b)*.85);}
  if(c1.b>.03){vec2 q=rot(wp,.28);float k=q.x/14.;float aa=fwidth(k);float r=abs(fract(k)-.5)*2.;float s=smoothstep(.5-aa,.5+aa,r);
    vec3 vrow=srgb(vec3(.30,.40,.17)),vsoil=srgb(vec3(.66,.55,.38));vec3 v=mix(mix(vrow,vsoil,s),srgb(vec3(.40,.47,.22)),clamp(aa*1.8,0.,1.));
    a=mix(a,v,smoothstep(.08,.45,c1.b));}
  a=mix(a,srgb(vec3(.10,.17,.12))*(.75+.5*nz),smoothstep(.15,.6,c1.r));      // the redwoods' floor
  a=mix(a,srgb(vec3(.16,.24,.15))*(.8+.4*nz),smoothstep(.2,.6,c2.g));        // the Presidio
  float glow=0.;
  if(c1.a>.02){   // the city's blocks and streets: the same grid build.py lays the houses on
    vec2 q=wp*.001-vec2(.4,-7.3);float ca=cos(-.15708),sa=sin(-.15708);vec2 uv=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
    vec2 g=vec2((uv.x+6.)/.133,(uv.y+8.)/.103);vec2 f=abs(fract(g+.5)-.5)*vec2(133.,103.);
    float aa=fwidth(g.x)*133.;float sx_=smoothstep(57.5-aa,57.5+aa,f.x),sy_=smoothstep(42.5-aa,42.5+aa,f.y);float st=max(sx_,sy_);
    float mx=1.-step(.5,mod(floor(g.x),4.)),my=1.-step(.5,mod(floor(g.y),3.));float lampst=max(sx_*mix(.07,1.,mx),sy_*mix(.07,1.,my));
    float yard=(1.-smoothstep(28.,32.,f.x))*(1.-smoothstep(16.,20.,f.y));
    vec3 blk=mix(srgb(vec3(.80,.77,.71)),srgb(vec3(.46,.52,.33)),yard*.7);
    vec3 cc=mix(blk,srgb(vec3(.42,.41,.40)),st);
    cc=mix(cc,mix(srgb(vec3(.78,.75,.69)),srgb(vec3(.42,.41,.40)),.35),clamp(aa/20.,0.,1.));
    float u=smoothstep(.15,.6,c1.a); a=mix(a,cc,u);
    float pn=vnoise(wp/260.);glow=u*(lampst*(.4+.6*smoothstep(.2,.8,vnoise(wp/70.)))*(.35+.65*pn)*(1.-clamp(aa/40.,0.,.75))+.025*(1.-yard))*.42;
  }
  a=mix(a,srgb(vec3(.88,.81,.64))*(.92+.16*nz),smoothstep(.15,.6,c2.r)*(1.-smoothstep(.25,.5,slope)));     // sand
  float rock=smoothstep(.42,.7,slope)*(1.-smoothstep(.2,.5,c1.a))*(1.-smoothstep(.3,.7,c1.r));
  a=mix(a,mix(srgb(vec3(.58,.50,.40)),srgb(vec3(.42,.44,.30)),vnoise(wp/40.)*.6)*(.8+.4*nz),rock*.85);
  a=mix(a,a*vec3(.92,.9,.86),c2.a*.4);
  if(vH<.5)a=mix(srgb(vec3(.66,.6,.45)),srgb(vec3(.16,.25,.26)),smoothstep(0.,-25.,vH));
  float sh=shadowAt(vW,n);
  float ao=clamp(1.+vCurv*.012,.55,1.12)*(1.-.4*smoothstep(.2,.8,c1.r));
  vec3 col=lit(a,n,sh,ao);
  col+=uNight*glow*srgb(vec3(1.,.62,.26))*1.6;
  o=vec4(tone(haze(col,vW)),1.);
}`;
const DEPTHFS = ins => `${ins} out vec4 o; void main(){o=vec4(1);}`;
const pTerr = prog(terrVS, terrFS), pTerrD = prog(terrVS, DEPTHFS('in vec3 vW; in vec3 vN; in vec2 vUV; in float vH; in float vCurv; in float vSk;'));
const TW = NX + 2, TH = NY + 2;
const tIdx = new Uint32Array((TW - 1) * (TH - 1) * 6); { let k = 0; for (let j = 0; j < TH - 1; j++) for (let i = 0; i < TW - 1; i++) { const a = j * TW + i, b = a + 1, c = a + TW, d = c + 1; tIdx[k++] = a; tIdx[k++] = b; tIdx[k++] = d; tIdx[k++] = a; tIdx[k++] = d; tIdx[k++] = c; } }
const vaoT = gl.createVertexArray(); gl.bindVertexArray(vaoT); buf(tIdx, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
function drawTerrain(p) {
  gl.useProgram(p); common(p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tH); gl.uniform1i(p.u('uH'), 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tC1); gl.uniform1i(p.u('uC1'), 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tC2); gl.uniform1i(p.u('uC2'), 2);
  gl.uniform2i(p.u('uN'), NX, NY); gl.uniform3f(p.u('uG'), G.x0, G.y0, G.dx);
  gl.bindVertexArray(vaoT); gl.drawElements(gl.TRIANGLES, tIdx.length, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
}

// ------------------------------------------------------------------ meshes built in code (position, normal, colour, material)
function Mesh() { this.p = []; this.n = []; this.c = []; this.m = []; }
Mesh.prototype.tri = function (a, b, c, col, mat = 0, na, nb, nc) {
  if (!na) { na = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); nb = nc = na; }
  this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); for (let i = 0; i < 3; i++) { this.c.push(...col); this.m.push(mat); }
};
Mesh.prototype.quad = function (a, b, c, d, col, mat) { this.tri(a, b, c, col, mat); this.tri(a, c, d, col, mat); };
Mesh.prototype.box = function (x0, x1, y0, y1, z0, z1, col, mat = 0, T = null, top = col) {
  const P = (x, y, z) => T ? T(x, y, z) : [x, y, z];
  const v = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
  this.quad(v[0], v[1], v[5], v[4], col, mat); this.quad(v[1], v[2], v[6], v[5], col, mat); this.quad(v[2], v[3], v[7], v[6], col, mat); this.quad(v[3], v[0], v[4], v[7], col, mat);
  this.quad(v[4], v[5], v[6], v[7], top, mat === 1 ? 0 : mat);
};
Mesh.prototype.house = function (x0, x1, y0, y1, z0, wz, rz, wall, roof, mat = 0, T = null, along = 'x') {   // walls to wz, a ridge at rz
  const P = (x, y, z) => T ? T(x, y, z) : [x, y, z];
  this.box(x0, x1, y0, y1, z0, wz, wall, mat, T, roof);
  if (rz <= wz + .01) return;
  if (along === 'x') { const ym = (y0 + y1) / 2, a = P(x0, y0, wz), b = P(x1, y0, wz), c = P(x1, ym, rz), d = P(x0, ym, rz), e = P(x1, y1, wz), f = P(x0, y1, wz);
    this.quad(a, b, c, d, roof); this.quad(e, f, d, c, roof); this.tri(b, e, c, wall, mat); this.tri(f, a, d, wall, mat); }
  else { const xm = (x0 + x1) / 2, a = P(x1, y0, wz), b = P(x1, y1, wz), c = P(xm, y1, rz), d = P(xm, y0, rz), e = P(x0, y1, wz), f = P(x0, y0, wz);
    this.quad(a, b, c, d, roof); this.quad(e, f, d, c, roof); this.tri(b, e, c, wall, mat); this.tri(f, a, d, wall, mat); }
};
Mesh.prototype.cyl = function (cx, cy, z0, z1, r0, r1, seg, col, mat = 0, cap = true, capCol = col) {
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const sl = (r0 - r1) / (z1 - z0), n0 = norm([c0, s0, sl]), n1 = norm([c1, s1, sl]);
    const A = [cx + c0 * r0, cy + s0 * r0, z0], B = [cx + c1 * r0, cy + s1 * r0, z0], Cc = [cx + c1 * r1, cy + s1 * r1, z1], E = [cx + c0 * r1, cy + s0 * r1, z1];
    this.tri(A, B, Cc, col, mat, n0, n1, n1); if (r1 > 0) this.tri(A, Cc, E, col, mat, n0, n1, n0);
    if (cap && r1 > 0) this.tri([cx, cy, z1], E, Cc, capCol, mat === 1 ? 0 : mat, [0, 0, 1], [0, 0, 1], [0, 0, 1]);
  }
};
Mesh.prototype.dome = function (cx, cy, z0, r, rz, seg, col, mat = 0) {
  const st = 6;
  for (let k = 0; k < st; k++) for (let i = 0; i < seg; i++) {
    const t0 = k / st * Math.PI / 2, t1 = (k + 1) / st * Math.PI / 2, a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
    const pt = (t, a) => [cx + Math.cos(a) * Math.cos(t) * r, cy + Math.sin(a) * Math.cos(t) * r, z0 + Math.sin(t) * rz], nm = (t, a) => norm([Math.cos(a) * Math.cos(t) / r, Math.sin(a) * Math.cos(t) / r, Math.sin(t) / rz]);
    this.tri(pt(t0, a0), pt(t0, a1), pt(t1, a1), col, mat, nm(t0, a0), nm(t0, a1), nm(t1, a1)); if (k < st - 1) this.tri(pt(t0, a0), pt(t1, a1), pt(t1, a0), col, mat, nm(t0, a0), nm(t1, a1), nm(t1, a0));
  }
};
Mesh.prototype.blob = function (cx, cy, cz, rx, ry, rz, col, mat = 0, seg = 9, st = 6) {
  for (let k = 0; k < st; k++) for (let i = 0; i < seg; i++) {
    const t0 = -Math.PI / 2 + k / st * Math.PI, t1 = -Math.PI / 2 + (k + 1) / st * Math.PI, a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
    const pt = (t, a) => [cx + Math.cos(a) * Math.cos(t) * rx, cy + Math.sin(a) * Math.cos(t) * ry, cz + Math.sin(t) * rz], nm = (t, a) => norm([Math.cos(a) * Math.cos(t) / rx, Math.sin(a) * Math.cos(t) / ry, Math.sin(t) / rz]);
    this.tri(pt(t0, a0), pt(t0, a1), pt(t1, a1), col, mat, nm(t0, a0), nm(t0, a1), nm(t1, a1)); this.tri(pt(t0, a0), pt(t1, a1), pt(t1, a0), col, mat, nm(t0, a0), nm(t1, a1), nm(t1, a0));
  }
};
Mesh.prototype.beam = function (a, b, w, h, col, mat = 0) {
  const d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let u = Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1]; const s = norm(cross(d, u)); u = norm(cross(s, d));
  const c = (p, i, j) => [p[0] + s[0] * i * w / 2 + u[0] * j * h / 2, p[1] + s[1] * i * w / 2 + u[1] * j * h / 2, p[2] + s[2] * i * w / 2 + u[2] * j * h / 2];
  const A = [c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1)], B = [c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(A[i], A[j], B[j], B[i], col, mat); }
};
Mesh.prototype.upload = function () {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  attr(0, buf(new Float32Array(this.p)), 3); attr(1, buf(new Float32Array(this.n)), 3); attr(2, buf(new Float32Array(this.c)), 3); attr(3, buf(new Float32Array(this.m)), 1);
  gl.bindVertexArray(null); return { vao, n: this.p.length / 3 };
};
const C = h => lin(hex(h));

// ------------------------------------------------------------------ trees: five kinds, instanced
const treeMesh = [];
{ const m = new Mesh(); m.cyl(0, 0, -.05, .42, .03, .018, 6, C('#5e3020'), 0, false);          // 0 coast redwood: a straight bole, a narrow spire
  [[.2, .17, .5], [.36, .145, .66], [.52, .115, .82], [.68, .08, 1.0]].forEach(([z0, r, z1], k) => m.cyl(0, 0, z0, z1, r, 0, 7, k % 2 ? C('#2a4a33') : C('#1d3a2b'), 0, false)); treeMesh.push(m); }
{ const m = new Mesh(); m.cyl(0, 0, -.05, .4, .05, .035, 6, C('#4a3b2a'), 0, false); const g = C('#55602f'), g2 = C('#4b5a2b');   // 1 coast live oak
  m.blob(0, 0, .62, .55, .5, .3, g); m.blob(.32, .12, .5, .34, .32, .24, g2); m.blob(-.28, -.14, .52, .34, .3, .24, g2); m.blob(.05, -.3, .55, .3, .28, .22, g); treeMesh.push(m); }
{ const m = new Mesh(); m.cyl(0, 0, -.05, .5, .045, .03, 6, C('#4a3a2c'), 0, false); const g = C('#2e4430');                       // 2 Monterey cypress
  m.blob(.08, 0, .8, .62, .42, .18, g); m.blob(-.25, .1, .66, .35, .32, .16, g); m.blob(.35, -.08, .62, .3, .3, .15, C('#34493a')); treeMesh.push(m); }
{ const m = new Mesh(); m.cyl(0, 0, -.05, .6, .028, .018, 6, C('#b7ab95'), 0, false); const g = C('#7f927a');                     // 3 blue gum
  m.blob(0, 0, .72, .17, .17, .3, g); m.blob(.06, .04, .52, .14, .14, .16, g); treeMesh.push(m); }
{ const m = new Mesh(); m.cyl(0, 0, -.05, .4, .05, .04, 5, C('#4a3b2a'), 0, false); m.blob(0, 0, .65, .38, .38, .36, C('#4f6b38')); treeMesh.push(m); }   // 4 street tree
const treeByType = [[], [], [], [], []];
for (let i = 0; i < D.nTrees; i++) {
  const o = i * 8, x = TRB.getInt16(o, true) * 2, y = TRB.getInt16(o + 2, true) * 2, t = TRB.getUint8(o + 4), h = TRB.getUint8(o + 5), r = TRB.getUint8(o + 6) / 255 * Math.PI * 2, v = TRB.getUint8(o + 7) / 255;
  treeByType[t].push(x, y, hAt(x, y) - 1.5, h * TS, r, v);
}
const treeVS = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in float aM;
layout(location=4) in vec4 iA; layout(location=5) in vec2 iB;
out vec3 vW; out vec3 vN; out vec3 vC; out float vV; out float vZ;
void main(){
  float c=cos(iB.x),s=sin(iB.x); mat2 R=mat2(c,s,-s,c); vec3 p=aP; p.xy=R*p.xy; vec3 n=aN; n.xy=R*n.xy;
  float h=iA.w; float sway=sin(uTime*.9+iA.x*.01+iA.y*.013)*.006*p.z*p.z;
  vW=vec3(iA.xy+p.xy*h+vec2(sway*h,0.),iA.z*uVex+p.z*h*1.08); vN=n; vC=aC; vV=iB.y; vZ=p.z;
  gl_Position=uVP*vec4(vW,1.);
}`;
const treeFS = `
in vec3 vW; in vec3 vN; in vec3 vC; in float vV; in float vZ; out vec4 o;
void main(){
  vec3 n=normalize(vN); vec3 a=vC*(.78+.44*vV)*(.85+.3*vZ);
  vec3 col=lit(a,n,shadowAt(vW,n),.65+.45*vZ);
  col+=a*uSunC*.18*pow(max(dot(normalize(vW-uEye),uSun),0.),4.)*(1.-uNight);
  o=vec4(tone(haze(col,vW)),1.);
}`;
const pTree = prog(treeVS, treeFS), pTreeD = prog(treeVS, DEPTHFS('in vec3 vW; in vec3 vN; in vec3 vC; in float vV; in float vZ;'));
const trees = treeMesh.map((m, t) => {
  const g = m.upload(); gl.bindVertexArray(g.vao); const inst = new Float32Array(treeByType[t]); const b = buf(inst);
  attr(4, b, 4, 24, 0, 1); attr(5, b, 2, 24, 16, 1); gl.bindVertexArray(null); return { vao: g.vao, n: g.n, count: inst.length / 6 };
});
function drawTrees(p) { gl.useProgram(p); common(p); for (const t of trees) { if (!t.count) continue; gl.bindVertexArray(t.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, t.n, t.count); } gl.bindVertexArray(null); }

// ------------------------------------------------------------------ the city's buildings: instanced boxes, some with pitched roofs
const bMesh = (() => {
  const P = [], N = [], R = [];
  const q = (a, b, c, d, n, ra = [0, 0, 0, 0]) => { for (const [v, r] of [[a, ra[0]], [b, ra[1]], [c, ra[2]], [a, ra[0]], [c, ra[2]], [d, ra[3]]]) { P.push(...v); N.push(...n); R.push(r); } };
  const t = (a, b, c, n, ra) => { for (const [v, r] of [[a, ra[0]], [b, ra[1]], [c, ra[2]]]) { P.push(...v); N.push(...n); R.push(r); } };
  const z0 = -.25;
  q([-.5, -.5, z0], [.5, -.5, z0], [.5, -.5, 1], [-.5, -.5, 1], [0, -1, 0]); q([.5, .5, z0], [-.5, .5, z0], [-.5, .5, 1], [.5, .5, 1], [0, 1, 0]);
  q([.5, -.5, z0], [.5, .5, z0], [.5, .5, 1], [.5, -.5, 1], [1, 0, 0]); q([-.5, .5, z0], [-.5, -.5, z0], [-.5, -.5, 1], [-.5, .5, 1], [-1, 0, 0]);
  t([.5, -.5, 1], [.5, .5, 1], [.5, 0, 1], [1, 0, 0], [0, 0, 1]); t([-.5, .5, 1], [-.5, -.5, 1], [-.5, 0, 1], [-1, 0, 0], [0, 0, 1]);
  q([-.5, -.5, 1], [.5, -.5, 1], [.5, 0, 1], [-.5, 0, 1], [0, -.6, .8], [0, 0, 1, 1]); q([.5, .5, 1], [-.5, .5, 1], [-.5, 0, 1], [.5, 0, 1], [0, .6, .8], [0, 0, 1, 1]);
  return { P: new Float32Array(P), N: new Float32Array(N), R: new Float32Array(R) };
})();
const BN = D.nBuildings, BI = new Float32Array(BN * 9);
for (let i = 0; i < BN; i++) {
  const o = i * 10, x = BLB.getInt16(o, true) * 2, y = BLB.getInt16(o + 2, true) * 2, w = BLB.getUint8(o + 4), d = BLB.getUint8(o + 5), h = BLB.getUint8(o + 6), r = BLB.getUint8(o + 7) / 255 * Math.PI, s = BLB.getUint8(o + 8), f = BLB.getUint8(o + 9) / 10;
  const z = Math.min(hAt(x, y), hAt(x + w / 2, y), hAt(x - w / 2, y), hAt(x, y + d / 2), hAt(x, y - d / 2));
  BI.set([x, y, Math.max(z, .5), r, w, d, h, f, s], i * 9);
}
const bldVS = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aR;
layout(location=4) in vec4 iA; layout(location=5) in vec4 iB; layout(location=6) in float iS;
out vec3 vW; out vec3 vN; out vec3 vL; flat out float vS; flat out float vHash;
void main(){
  float c=cos(iA.w),s=sin(iA.w); mat2 R=mat2(c,s,-s,c);
  vec3 l=vec3(aP.x*iB.x,aP.y*iB.y,aP.z>0.?(aP.z*iB.z+aR*iB.w):aP.z*20.);
  vec3 n=aN; if(n.z>.1&&iB.w<.01)n=vec3(0,0,1);
  vec2 xy=R*l.xy; n.xy=R*n.xy;
  vW=vec3(iA.xy+xy,(iA.z+l.z)*uVex); vN=normalize(n); vL=l; vS=iS; vHash=fract(sin(dot(iA.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_Position=uVP*vec4(vW,1.);
}`;
const bldFS = `
in vec3 vW; in vec3 vN; in vec3 vL; flat in float vS; flat in float vHash; out vec4 o;
vec3 pal(int k,float h){
  if(k==0){vec3 A[6]=vec3[6](vec3(.93,.91,.86),vec3(.90,.86,.76),vec3(.86,.88,.86),vec3(.94,.88,.80),vec3(.84,.80,.72),vec3(.92,.90,.84));return A[int(h*5.99)];}
  if(k==1){vec3 A[8]=vec3[8](vec3(.55,.68,.62),vec3(.83,.71,.42),vec3(.78,.55,.55),vec3(.62,.58,.72),vec3(.90,.86,.74),vec3(.48,.60,.70),vec3(.70,.76,.56),vec3(.86,.70,.60));return A[int(h*7.99)];}
  if(k==2)return mix(vec3(.46,.55,.62),vec3(.62,.67,.70),h);
  if(k==3)return mix(vec3(.80,.74,.62),vec3(.88,.85,.78),h);
  if(k==4)return mix(vec3(.55,.30,.24),vec3(.66,.42,.32),h);
  if(k==5)return mix(vec3(.70,.70,.66),vec3(.62,.66,.62),h);
  if(k==6){vec3 A[5]=vec3[5](vec3(.70,.22,.18),vec3(.20,.36,.58),vec3(.28,.52,.36),vec3(.86,.52,.18),vec3(.88,.88,.86));return A[int(h*4.99)];}
  if(k==7)return vec3(.58,.19,.15);
  if(k==8)return vec3(.93,.92,.88);
  return vec3(.55,.6,.56);
}
void main(){
  vec3 n=normalize(vN); int k=int(vS+.5);
  vec3 a=srgb(pal(k,vHash));
  bool wall=abs(n.z)<.5; float lt=0.;
  if(!wall){ a=k==1?srgb(vec3(.32,.32,.34)):k==7?srgb(vec3(.5,.5,.48)):(k==2||k==3)?a*.75:srgb(vec3(.62,.6,.57))*(.85+.3*vHash); if(k==0&&vL.z>0.&&vHash>.6)a=srgb(vec3(.72,.42,.32)); }
  else if(k<=4||k==8){
    float u=abs(n.x)>.5?vL.y:vL.x; float fh=(k==2||k==3)?3.9:3.3; float cw=k==2?2.4:(k==3?3.0:2.8);
    vec2 g=vec2(u/cw,vL.z/fh); vec2 f=fract(g); vec2 id=floor(g); float aa=max(fwidth(g.x),fwidth(g.y));
    float win=step(.2,f.x)*step(f.x,.8)*step(.28,f.y)*step(f.y,.82)*step(.5,id.y);
    if(k==2)win=step(.08,f.x)*step(.2,f.y)*step(f.y,.9)*step(.5,id.y);
    float fade=clamp(1.-aa*1.2,0.,1.), frac=(k==2||k==3)?.42:.30;
    float on=step(hash(id+vec2(vHash*91.,u>0.?3.:7.)),frac);
    a=mix(a,mix(a*.95,a*.6,k==2?.9:.6),mix(.45,win,fade));
    if(k==2)a+=srgb(vec3(.18,.22,.28))*win*fade*(1.-uNight)*.6;
    lt=mix(frac*.22,win*on,fade);
  }
  vec3 col=lit(a,n,shadowAt(vW,n),wall?.85:1.);
  if(wall&&vL.z<3.)col*=.82;
  vec3 wc=(k==2||k==3)?srgb(vec3(1.,.86,.62)):srgb(vec3(1.,.72,.4));
  col+=uNight*lt*wc*(k==2||k==3?2.2:1.6);
  o=vec4(tone(haze(col,vW)),1.);
}`;
const pBld = prog(bldVS, bldFS), pBldD = prog(bldVS, DEPTHFS('in vec3 vW; in vec3 vN; in vec3 vL; flat in float vS; flat in float vHash;'));
const vaoB = gl.createVertexArray(); gl.bindVertexArray(vaoB);
attr(0, buf(bMesh.P), 3); attr(1, buf(bMesh.N), 3); attr(2, buf(bMesh.R), 1);
{ const b = buf(BI); attr(4, b, 4, 36, 0, 1); attr(5, b, 4, 36, 16, 1); attr(6, b, 1, 36, 32, 1); }
gl.bindVertexArray(null);
function drawBuildings(p) { gl.useProgram(p); common(p); gl.bindVertexArray(vaoB); gl.drawArraysInstanced(gl.TRIANGLES, 0, bMesh.P.length / 3, BN); gl.bindVertexArray(null); }

// ------------------------------------------------------------------ landmarks (real metres; the shader puts z x VEX)
const LM = new Mesh(), L = D.lm, LIGHTS = [];
const lamp = (x, y, z, s, col, k = 0) => LIGHTS.push([x, y, z, s, ...col, k]);
const SODIUM = [1, .62, .28], WARM = [1, .78, .48], WHITE = [1, .95, .85], RED = [1, .15, .1];
function place(ox, oy, oz, a = 0, k = 1) { const c = Math.cos(a), s = Math.sin(a); return (x, y, z) => [ox + (x * c - y * s) * k, oy + (x * s + y * c) * k, oz + z * k]; }
let LIGHTHOUSE = null;
// ---- Ascension Bridge: international orange, two Art Deco towers, two main cables
{
  const B = L.bridge, x = B.x, deck = y => { const t = (y - B.y0) / (B.y1 - B.y0); return mix(B.deck0, B.deck1, t) + 7 * Math.sin(Math.PI * clamp(t, 0, 1)); };
  const OR = C('#b8402c'), OR2 = C('#8f2f20'), CON = C('#a9a49a');
  for (let y = B.y0; y > B.y1; y -= 40) { const y2 = Math.max(y - 40, B.y1); LM.box(x - 14, x + 14, y2, y, deck(y) - 4, deck(y) + .5, OR, 3, null, C('#5b5650')); LM.box(x - 13, x + 13, y2, y, deck(y) - 9, deck(y) - 4, OR2, 3); }
  for (const ty of [B.t1, B.t2]) {
    const T = place(x, ty, 0);
    for (const sx of [-15.5, 15.5]) { LM.box(sx - 5, sx + 5, -8, 8, -2, 70, OR, 3, T); LM.box(sx - 4.2, sx + 4.2, -6.5, 6.5, 70, 150, OR, 3, T); LM.box(sx - 3.6, sx + 3.6, -5.5, 5.5, 150, 227, OR, 3, T); }
    for (const z of [100, 150, 192, 222]) LM.box(-12, 12, -4, 4, z - (z === 222 ? 5 : 9), z, OR, 3, T);
    LM.box(-24, 24, -14, 14, -6, 6, CON, 0, T);
    lamp(x - 15.5, ty, 229, 9, RED, 2); lamp(x + 15.5, ty, 229, 9, RED, 2);
    for (const z of [60, 120, 180]) for (const sx of [-1, 1]) lamp(x + sx * 22, ty, z, 26, [1, .55, .35], 3);
  }
  const top = 227, sag = deck((B.t1 + B.t2) / 2) + 4;
  const cz = y => {
    if (y <= B.t1 && y >= B.t2) { const m = (B.t1 + B.t2) / 2, h = (B.t1 - B.t2) / 2, t = (y - m) / h; return sag + (top - sag) * t * t; }
    if (y > B.t1) { const t = (y - B.t1) / (B.y0 + 120 - B.t1); return top + (deck(B.y0) + 10 - top) * Math.pow(clamp(t, 0, 1), .8); }
    const t = (B.t2 - y) / (B.t2 - (B.y1 - 120)); return top + (deck(B.y1) + 10 - top) * Math.pow(clamp(t, 0, 1), .8);
  };
  for (const sx of [-13.5, 13.5]) {
    let prev = null;
    for (let y = B.y0 + 120; y >= B.y1 - 120; y -= 15) { const p = [x + sx, y, cz(y)]; if (prev) LM.beam(prev, p, 2.6, 2.6, OR, 3); prev = p; }
    for (let y = B.y0 + 100; y >= B.y1 - 100; y -= 22) { const z = cz(y), d = deck(clamp(y, B.y1, B.y0)); if (z - d > 3) LM.beam([x + sx, y, d], [x + sx, y, z], .8, .8, OR, 3); }
    LM.box(x + sx - 9, x + sx + 9, B.y0 + 105, B.y0 + 140, groundZ(x + sx, B.y0 + 120) - 3, groundZ(x + sx, B.y0 + 120) + 14, CON);
    LM.box(x + sx - 9, x + sx + 9, B.y1 - 140, B.y1 - 105, groundZ(x + sx, B.y1 - 120) - 3, groundZ(x + sx, B.y1 - 120) + 14, CON);
  }
  for (let y = B.y0; y > B.y1; y -= 30) for (const sx of [-12, 12]) lamp(x + sx, y, deck(y) + 7, 14, SODIUM, 0);
}
// ---- Redwood Academy (docs/CAMPUS.md), a 2x model on its plateau among the redwoods
{
  const K = 2, z0 = L.school[2], T = (x, y, z) => [x * K, y * K, z0 + z * K];
  const BR = C('#7a3f34'), SL = C('#5f6670'), ST = C('#b3a78f'), GOLD = C('#b58a3c');
  const hs = (x0, x1, y0, y1, wz, rz, al, wall = BR, roof = SL, mat = 1) => LM.house(x0, x1, y0, y1, -1, wz, rz, wall, roof, mat, T, al);
  { const lc = C('#6f8446'), N = 40, z = z0 + .35, rx = 150, ry = 128, cx = -6, cy = -18;     // the Academy's lawns, cut out of the redwoods
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
      LM.tri([cx, cy, z], [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, z], [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry, z], lc, 0, [0, 0, 1], [0, 0, 1], [0, 0, 1]); } }
  LM.box(-22, 22, -20, 20, 0, .45, C('#7c8a52'), 0, T);
  LM.box(-1.5, 1.5, -20, 20, 0, .3, C('#9b9384'), 0, T); LM.box(-22, 22, -1.5, 1.5, 0, .3, C('#9b9384'), 0, T);
  LM.box(-15, 15, -57, -28.7, 0, .2, C('#55534f'), 0, T);
  LM.box(34.5, 62, -22, 22, 0, .2, C('#a59d8a'), 0, T);
  hs(-34.5, -22, -20, 20, 11.4, 17.1, 'y'); hs(22, 34.5, -35.1, 35.1, 12.1, 15.2, 'y');
  hs(-22, 8.8, 20, 33, 11, 16, 'x'); hs(8.8, 22, 20, 42, 11.6, 19.8, 'y'); hs(-34.5, -22, 20, 33, 8, 12, 'x');
  hs(-22, -4.4, -28, -20, 7.9, 12.4, 'x'); hs(4.4, 22, -28, -20, 7.9, 12.4, 'x'); hs(-26, 9, 37, 43.8, 4.6, 7.4, 'x');
  hs(-76.5, -60.5, -12, 14, 7.3, 11, 'y'); hs(-70, -40, -66, -40, 8, 11, 'x', C('#8a5446'), C('#4e5258'));
  hs(9.2, 14.9, -56.9, -51.6, 3.2, 5.9, 'x');
  LM.box(-5.2, 5.2, -28.7, -19.3, -1, 12.2, BR, 1, T, SL);
  for (const [a, b] of [[-5.2, -28.7], [5.2, -28.7], [-5.2, -19.3], [5.2, -19.3]]) LM.cyl(a * K, b * K, z0, z0 + 16.8 * K, 1.4 * K, 1.4 * K, 8, BR, 0, true, SL);
  LM.cyl(18 * K, 42 * K, z0, z0 + 19 * K, 1.6 * K, 1.6 * K, 8, BR, 0); LM.cyl(18 * K, 42 * K, z0 + 19 * K, z0 + 24 * K, 1.6 * K, 0, 8, SL);
  const tx = 28.3;   // the clock tower
  LM.box(tx - 3.15, tx + 3.15, -3.15, 3.15, -1, 18.3, BR, 1, T, ST);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) LM.box(tx + a * 3.15 - .5, tx + a * 3.15 + .5, b * 3.15 - .5, b * 3.15 + .5, 13, 18.3, ST, 0, T);
  LM.box(tx - 3.4, tx + 3.4, -3.4, 3.4, 18.3, 18.9, ST, 0, T);
  { const a = T(tx - 3.4, -3.4, 18.9), b = T(tx + 3.4, -3.4, 18.9), c = T(tx + 3.4, 3.4, 18.9), d = T(tx - 3.4, 3.4, 18.9), e = T(tx - 1.65, -1.65, 20.5), f = T(tx + 1.65, -1.65, 20.5), g = T(tx + 1.65, 1.65, 20.5), h = T(tx - 1.65, 1.65, 20.5);
    LM.quad(a, b, f, e, SL); LM.quad(b, c, g, f, SL); LM.quad(c, d, h, g, SL); LM.quad(d, a, e, h, SL); }
  LM.box(tx - 1.35, tx + 1.35, -1.35, 1.35, 20.5, 22.8, BR, 0, T); LM.box(tx - .9, tx + .9, -1.4, 1.4, 21, 22.4, C('#ffc47a'), 2, T); LM.box(tx - 1.4, tx + 1.4, -.9, .9, 21, 22.4, C('#ffc47a'), 2, T);
  LM.cyl(tx * K, 0, z0 + 22.8 * K, z0 + 26.6 * K, 2.2 * K, 0, 4, SL); LM.cyl(tx * K, 0, z0 + 26.6 * K, z0 + 27.6 * K, .25 * K, 0, 4, GOLD);
  for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = T(tx + nx * 3.2, ny * 3.2, 15.7), r = 2.1 * K;
    for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + 1) / 12 * Math.PI * 2;
      const off = a => nx ? [p[0] + nx * .05, p[1] + Math.cos(a) * r, p[2] + Math.sin(a) * r] : [p[0] + Math.cos(a) * r, p[1] + ny * .05, p[2] + Math.sin(a) * r];
      LM.tri(p, off(a0), off(a1), C('#f3e6c4'), 2, [nx, ny, 0], [nx, ny, 0], [nx, ny, 0]); } }
  lamp(tx * K, 0, z0 + 15.7 * K, 22, WARM, 1);
  for (const [x, y, h] of [[-12, 10, 28], [13, -9, 25], [-10, -12, 19]]) { LM.cyl(x * K, y * K, z0, z0 + h * .45 * K, .6 * K, .4 * K, 6, C('#6b3a26'), 0, false); LM.cyl(x * K, y * K, z0 + h * .3 * K, z0 + h * K, 3.2 * K, 0, 7, C('#1d3a2b'), 0, false); }
  for (const sx of [-1, 1]) LM.box(sx * 5 - .9, sx * 5 + .9, -58, -56.2, 0, 3.6, ST, 0, T);
  const F = L.frontGates; for (const sy of [-1, 1]) LM.box(F[0] - 2, F[0] + 2, F[1] + sy * 8 - 2, F[1] + sy * 8 + 2, F[2] - 2, F[2] + 8, ST);
  lamp(0, -57 * K, z0 + 4, 10, WARM, 1); lamp(F[0], F[1] + 9, F[2] + 9, 9, WARM, 1); lamp(F[0], F[1] - 9, F[2] + 9, 9, WARM, 1);
  for (let x = 75; x < F[0] - 10; x += 32) for (const sy of [-1, 1]) lamp(x, -6 + sy * 9, groundZ(x, -6) + 5, 7, WARM, 1);
  lamp(12 * K, -54 * K, z0 + 5, 9, WARM, 1);
}
// ---- the observatory on Blackwell's summit
{ const [x, y, z] = L.observatory, K = 2;
  LM.box(x - 30, x + 30, y - 22, y + 22, z - 2, z + .4, C('#8f8a80'));
  LM.cyl(x, y, z, z + 9 * K, 10 * K, 10 * K, 18, C('#e9e6dc'), 0, false); LM.dome(x, y, z + 9 * K, 10.3 * K, 10.3 * K, 18, C('#f4f2ea'), 4);
  LM.house(x + 22, x + 44, y - 8, y + 8, z - 1, z + 7, z + 11, C('#d8d2c2'), C('#6d6a66'), 1);
  lamp(x, y - 21, z + 4, 10, WARM, 1); lamp(x + 33, y - 9, z + 5, 8, WARM, 1); }
// ---- the lighthouse
{ const [x, y, z] = L.lighthouse, K = 2;
  LM.cyl(x, y, z, z + 22 * K, 4 * K, 3 * K, 12, C('#f3f0e8')); LM.cyl(x, y, z + 22 * K, z + 23 * K, 4.2 * K, 4.2 * K, 12, C('#2b2b2b'));
  LM.cyl(x, y, z + 23 * K, z + 27 * K, 2.6 * K, 2.6 * K, 12, C('#ffe9a8'), 2, false); LM.cyl(x, y, z + 27 * K, z + 30 * K, 3 * K, 0, 12, C('#b5341f'));
  LM.house(x + 14, x + 34, y - 8, y + 8, z - 1, z + 6, z + 10, C('#f3f0e8'), C('#a8402c'), 1);
  lamp(x, y, z + 25 * K, 40, [1, .9, .6], 4); LIGHTHOUSE = [x, y, z + 25 * K]; }
// ---- the Solarium
{ const [x, y, z] = L.solarium; LM.house(x - 45, x + 25, y - 18, y + 14, z - 2, z + 14, z + 20, C('#f1ede2'), C('#6e6b66'), 1); LM.house(x + 25, x + 60, y - 12, y + 12, z - 2, z + 12, z + 18, C('#cfe0e0'), C('#dfeeee'), 4, null, 'y');
  for (let i = 0; i < 6; i++) lamp(x - 40 + i * 18, y - 20, z + 8, 9, WARM, 1); }
// ---- Elysium at the Marina: a round hall under a copper dome
{ const [x, y, z] = L.elysium; LM.cyl(x, y, z - 2, z + 20, 24, 24, 20, C('#d9cdb4'), 1, false); LM.dome(x, y, z + 20, 22, 16, 20, C('#5f9a86'));
  LM.cyl(x, y, z + 36, z + 44, 3, 1, 8, C('#d9cdb4')); LM.box(x - 10, x + 10, y - 30, y - 22, z, z + 7, C('#202020'), 0, null, C('#e8c26a'));
  lamp(x, y - 32, z + 8, 22, [1, .82, .5], 1); lamp(x, y, z + 40, 16, [.8, 1, .9], 1); }
// ---- Signal Hill's tower, the Ferry Terminal
{ const [x, y, z] = L.signal; LM.cyl(x, y, z, z + 64, 7, 6, 14, C('#efe9dc')); LM.cyl(x, y, z + 64, z + 70, 7.5, 6, 14, C('#d9d2c2')); LM.cyl(x, y, z - 1, z + 4, 22, 22, 16, C('#bdb4a0')); lamp(x, y, z + 66, 18, WARM, 1); }
{ const [x, y, z] = L.ferry, T = place(x, y, Math.max(z, 2), -.3);
  LM.house(-110, 110, -18, 18, -2, 14, 20, C('#e6dccb'), C('#6c6d70'), 1, T, 'x'); LM.box(-8, 8, -8, 8, 14, 62, C('#e6dccb'), 1, T, C('#6c6d70'));
  const tp = T(0, 0, 62); LM.cyl(tp[0], tp[1], tp[2], T(0, 0, 74)[2], 7, 0, 4, C('#6c6d70')); lamp(...T(0, -8.5, 52), 14, WARM, 1); }
// ---- the waterfront's piers, the Marina, the Long Pier
const shoreY = x => { const P = [[2.05, -5.5], [1.4, -5.2], [.95, -5.06], [.6, -4.98], [.1, -4.9], [-.25, -4.86]]; for (let i = 0; i < P.length - 1; i++) if (x <= P[i][0] && x >= P[i + 1][0]) return mix(P[i][1], P[i + 1][1], (x - P[i][0]) / (P[i + 1][0] - P[i][0])) * 1000; return -5000; };
for (let x = 1.05; x < 1.95; x += .2) { const T = place(x * 1000, shoreY(x) + 15, 0, -.32 + (x - 1.4) * .25);
  LM.box(-22, 22, 0, 190, -1, 3.2, C('#9a958a'), 0, T); LM.house(-17, 17, 20, 170, 3, 12, 15, C('#c9c3b2'), C('#7b8580'), 1, T, 'y'); lamp(...T(0, 182, 6), 9, SODIUM, 0); }
for (let i = 0; i < 4; i++) { const x = 260 + i * 110, y = shoreY(.26 + i * .11) + 25; LM.box(x - 2, x + 2, y, y + 140, -1, 1.2, C('#8a8478'));
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const by = y + 12 + k * 14; LM.box(x + s * 4, x + s * 14, by - 2, by + 2, 0, 1.4, C('#f2f0ea')); LM.beam([x + s * 9, by, 1.4], [x + s * 9, by, 11], .35, .35, C('#d8d4cc')); } }
{ const P = L.longPier[0]; LM.box(P[0] - 12, P[0] + 12, P[1], P[4], -1, 4, C('#8c8274')); LM.house(P[3] - 22, P[3] + 22, P[4] - 50, P[4] - 5, 4, 12, 17, C('#e7dcc8'), C('#8a3b2c'), 1, null, 'y');
  for (let y = P[1]; y < P[4]; y += 30) lamp(P[0] - 11, y, 8, 8, SODIUM, 0); }
// ---- the docks: piers and container cranes
for (const [x, y] of L.cranes) {
  LM.box(x - 120, x + 160, y - 55, y + 55, -1, 3.5, C('#8f8b84'));
  const T = place(x + 100, y, 3.5);
  for (const [a, b] of [[-14, -10], [14, -10], [-14, 10], [14, 10]]) LM.box(a - 1.2, a + 1.2, b - 1.2, b + 1.2, 0, 46, C('#c23a2a'), 0, T);
  LM.box(-60, 70, -2, 2, 46, 51, C('#c23a2a'), 0, T); LM.box(-14, 14, -10, 10, 40, 46, C('#ece8e0'), 0, T); LM.beam(T(70, 0, 51), T(110, 0, 75), 3, 3, C('#c23a2a'));
  lamp(...T(0, 0, 53), 14, RED, 2);
  for (let i = 0; i < 26; i++) { const cx = x - 100 + (i % 13) * 13, cy = y - 40 + Math.floor(i / 13) * 70; LM.box(cx - 6, cx + 6, cy - 12, cy + 12, 3.5, 3.5 + 2.6 * (1 + (i * 7) % 3), [C('#a5352a'), C('#2c5d8e'), C('#3b7a52'), C('#d07a22'), C('#d8d6d0')][i % 5]); }
  for (let k = 0; k < 3; k++) lamp(x - 60 + k * 70, y, 18, 12, SODIUM, 0);
}
// ---- Summit Gas
{ const [x, y, z] = L.summitGas, T = place(x + 18, y, z);
  LM.box(-9, 9, -6, 6, 5, 6.2, C('#f2f0ea'), 0, T, C('#c93a2c')); for (const [a, b] of [[-7, -4], [7, -4], [-7, 4], [7, 4]]) LM.box(a - .3, a + .3, b - .3, b + .3, 0, 5, C('#dcdcdc'), 0, T);
  LM.house(10, 22, -6, 6, -1, 4, 6, C('#e3ddd0'), C('#5c5c5c'), 1, T); LM.box(-14, -13, 7, 8, 0, 9, C('#c93a2c'), 2, T);
  lamp(...T(0, 0, 4.6), 26, WHITE, 1); lamp(...T(-13.5, 7.5, 9), 10, [1, .4, .3], 1); }
// ---- the Boatyards and Naomi's garage
{ const [gx, gy, gz] = L.garage, [bx, by, bz] = L.boatyard;
  LM.house(gx - 10, gx + 10, gy - 6.5, gy + 6.5, gz - 2, gz + 5, gz + 8, C('#8e2d22'), C('#7b6f62'), 1); lamp(gx, gy - 7, gz + 5, 10, [1, .3, .35], 1);
  LM.house(bx - 28, bx + 28, by - 14, by + 14, bz - 2, bz + 12, bz + 18, C('#7a5a46'), C('#8a8076'), 1);
  for (let i = 0; i < 7; i++) { const hx = bx - 40 + i * 14, hy = by + 26; LM.blob(hx, hy, bz + 3.5, 2.6, 7, 2.4, C('#f1eee6')); LM.box(hx - .4, hx + .4, hy - .4, hy + .4, bz + 4, bz + 12, C('#d8d4cc')); }
  LM.box(bx + 40, bx + 41, by - 6, by + 6, bz, bz + 10, C('#2f5fa0')); LM.box(bx + 52, bx + 53, by - 6, by + 6, bz, bz + 10, C('#2f5fa0')); LM.box(bx + 40, bx + 53, by - 6, by + 6, bz + 10, bz + 11, C('#2f5fa0'));
  LM.box(bx - 10, bx + 50, by - 60, by - 52, -1, 1.5, C('#8a8478'));
  for (let k = 0; k < 6; k++) LM.box(bx - 6 + k * 10, bx - 2 + k * 10, by - 50, by - 38, 0, 1.4, C('#f2f0ea'));
  lamp(bx, by - 15, bz + 9, 10, SODIUM, 0); lamp(bx + 30, by - 50, 5, 8, SODIUM, 0); }
// ---- Hale Farm, Sterling Vineyard, Conrad's gatehouse, Vista Point, Ascension Head
{ const [x, y, z] = L.hale; LM.house(x + 30, x + 56, y + 20, y + 36, z - 2, z + 8, z + 14, C('#9a2f23'), C('#6f6d6a'), 0, null, 'y'); LM.house(x - 10, x + 10, y + 28, y + 42, z - 2, z + 7, z + 11, C('#f1ede4'), C('#4e5052'), 1);
  LM.cyl(x + 62, y + 30, z - 1, z + 20, 4, 4, 10, C('#c9c4b8'), 0, true); LM.dome(x + 62, y + 30, z + 20, 4, 3, 10, C('#9aa0a6')); lamp(x, y + 27, z + 4, 7, WARM, 1); }
{ const [x, y, z] = L.vineyard; LM.house(x + 25, x + 75, y - 12, y + 12, z - 2, z + 9, z + 14, C('#d8c7a2'), C('#a65a3a'), 1); LM.house(x + 30, x + 60, y + 25, y + 45, z - 2, z + 8, z + 14, C('#8e3326'), C('#6b6a66'), 0, null, 'y');
  LM.house(x - 40, x - 15, y + 20, y + 36, z - 2, z + 6, z + 10, C('#efe8da'), C('#a65a3a'), 1); lamp(x + 50, y - 13, z + 5, 9, WARM, 1); }
{ const [x, y, z] = L.gatehouse; LM.house(x - 14, x + 2, y - 7, y + 7, z - 2, z + 7, z + 11, C('#a39a86'), C('#4e5052'), 1); LM.box(x + 6, x + 8, y - 8, y - 6, z, z + 4, C('#a39a86')); LM.box(x + 6, x + 8, y + 6, y + 8, z, z + 4, C('#a39a86')); lamp(x - 6, y - 8, z + 5, 7, WARM, 1); }
{ const [x, y, z] = L.vista; LM.box(x - 25, x + 25, y - 12, y + 12, z - 2, z + .5, C('#6d6a66')); }
{ const [x, y, z] = L.head; LM.cyl(x, y, z - 1, z + .6, 32, 32, 18, C('#58554f'), 0, true); LM.cyl(x, y, z, z + 1.2, 16, 16, 14, C('#68804a'), 0, true); lamp(x, y, z + 7, 12, SODIUM, 0); }
// ---- Ellery Cove: cottages, the Crab Pot, the pier
{ const [x, y] = L.cove, cols = ['#f2efe6', '#d9e4e6', '#eedfc2', '#e8c9bd', '#cfd9c6', '#f4ead2'];
  for (let i = 0; i < 30; i++) { const a = -1.4 + i * .17, r = 110 + (i % 3) * 40, hx = x - Math.cos(a) * r * .9, hy = y + Math.sin(a) * r * .7, zz = hAt(hx, hy);
    if (zz < 1.5) continue; LM.house(hx - 6, hx + 6, hy - 5, hy + 5, zz - 2, zz + 6, zz + 9, C(cols[i % 6]), C(i % 2 ? '#7d4a3a' : '#5a5e62'), 1, null, i % 2 ? 'x' : 'y'); lamp(hx, hy - 6, zz + 4, 7, WARM, 1); }
  const zc = Math.max(hAt(x, y), 2); LM.house(x - 20, x + 20, y - 12, y + 12, zc - 2, zc + 7, zc + 11, C('#f4f1ea'), C('#a8402c'), 1); lamp(x, y - 13, zc + 5, 16, [1, .5, .3], 1); }
// ---- tunnel portals
for (const [a, b] of L.tunnels) for (const [p, q] of [[a, b], [b, a]]) {
  const d = norm([q[0] - p[0], q[1] - p[1], 0]), ang = Math.atan2(d[1], d[0]) - Math.PI / 2, T = place(p[0], p[1], p[2] - 1, ang);
  LM.box(-15, 15, -3, 3, 0, 16, C('#9b958a'), 0, T); LM.box(-8, 8, 3.05, 3.2, 0, 9, C('#141414'), 0, T); lamp(...T(0, 4, 10), 10, SODIUM, 0);
}
// ---- the bridge's north approach: a viaduct on piers, high over the coast road below Ascension Head
{ const A = L.approach, OR = C('#b8402c'), CON = C('#a9a49a');
  for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1]; LM.beam([a[0], a[1], a[2] - 2.5], [b[0], b[1], b[2] - 2.5], 28, 5, OR, 3);
    if (i % 3 === 1) for (const sx of [-9, 9]) { const g = groundZ(a[0] + sx, a[1]); LM.box(a[0] + sx - 2.5, a[0] + sx + 2.5, a[1] - 2.5, a[1] + 2.5, g - 3, a[2] - 5, CON); }
    if (i % 2 === 0) { lamp(a[0] - 12, a[1], a[2] + 7, 14, SODIUM, 0); lamp(a[0] + 12, a[1], a[2] + 7, 14, SODIUM, 0); } } }
// ---- the Big Sur stretch's sea stacks
for (const [x, y, r, h] of L.stacks) { LM.cyl(x, y, -6, h * .7, r, r * .6, 7, C('#5d554c')); LM.cyl(x, y, h * .7, h, r * .6, r * .15, 7, C('#6c6459')); }
// ---- the clubs
for (const [k, col] of [['altair', [.9, .3, 1]], ['orpheus', [1, .35, .5]], ['siberia', [.35, .7, 1]]]) { const [x, y, z] = L[k]; lamp(x, y, z + 22, 34, col, 1); }
{ const [x, y, z] = L.siberia; LM.house(x - 45, x + 45, y + 15, y + 65, z - 2, z + 16, z + 21, C('#6e6a62'), C('#4d5256'), 0); LM.box(x - 30, x + 30, y + 14, y + 15, z + 12, z + 14, C('#5ab4ff'), 2); }
{ const [x, y, z] = L.altair; LM.box(x - 18, x + 18, y - 14, y + 14, z - 2, z + 36, C('#2c2a30'), 1, null, C('#3a3940')); LM.box(x - 12, x + 12, y - 14.6, y - 14.2, z + 6, z + 9, C('#d08bff'), 2); }
// ---- street lights along the city's roads
for (const r of D.roads) { const P = r.pts; let acc = 0;
  for (let i = 3; i < P.length; i += 3) { const x = P[i], y = P[i + 1]; acc += Math.hypot(x - P[i - 3], y - P[i - 2]);
    if (y < -4950 && x > -4200 && acc > 55) { acc = 0; lamp(x, y, P[i + 2] + 8, 11, SODIUM, 0); } } }
const lmG = LM.upload();
const lmVS = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in float aM;
out vec3 vW; out vec3 vN; out vec3 vC; flat out float vM;
void main(){ vW=vec3(aP.xy,aP.z*uVex); vN=aN; vC=aC; vM=aM; gl_Position=uVP*vec4(vW,1.); }`;
const lmFS = `
in vec3 vW; in vec3 vN; in vec3 vC; flat in float vM; out vec4 o;
void main(){
  vec3 n=normalize(vN); vec3 a=vC; int m=int(vM+.5); float e=0.;
  if(m==1&&abs(n.z)<.5){ vec2 t=vec2(-n.y,n.x); float u=dot(vW.xy,t); vec2 g=vec2(u/5.6,vW.z/9.5); vec2 f=fract(g); float aa=max(fwidth(g.x),fwidth(g.y));
    float w=step(.25,f.x)*step(f.x,.75)*step(.3,f.y)*step(f.y,.78); float fade=clamp(1.-aa*1.3,0.,1.);
    a=mix(a,a*.45,mix(.35,w,fade)); e=mix(.35,w*step(.35,hash(floor(g)+floor(vW.xy/40.))),fade)*1.4; }
  vec3 col=lit(a,n,shadowAt(vW,n),1.);
  if(m==4){ vec3 v=normalize(uEye-vW); vec3 h=normalize(v+uSun); col+=uSunC*pow(max(dot(n,h),0.),60.)*.5; }
  if(m==2) col=mix(col,a*(.6+2.6*uNight),.5+.5*uNight);
  if(m==3) col+=uNight*a*vec3(1.,.8,.6)*.55;
  col+=uNight*e*srgb(vec3(1.,.72,.42));
  o=vec4(tone(haze(col,vW)),1.);
}`;
const pLm = prog(lmVS, lmFS), pLmD = prog(lmVS, DEPTHFS('in vec3 vW; in vec3 vN; in vec3 vC; flat in float vM;'));
function drawLm(p) { gl.useProgram(p); common(p); gl.bindVertexArray(lmG.vao); gl.drawArrays(gl.TRIANGLES, 0, lmG.n); gl.bindVertexArray(null); }

// ------------------------------------------------------------------ roads: grey ribbons on the land
const rdM = [];
for (const r of D.roads) {
  const P = r.pts, n = P.length / 3, w = r.kind === 'hwy' ? 13 : r.kind === 'lane' ? 6 : 9;
  for (let i = 0; i < n - 1; i++) {
    const a = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2] + 1.2], b = [P[i * 3 + 3], P[i * 3 + 4], P[i * 3 + 5] + 1.2];
    const d = norm([b[0] - a[0], b[1] - a[1], 0]), s = [d[1] * w, -d[0] * w];
    const q = [[a[0] - s[0], a[1] - s[1], a[2]], [a[0] + s[0], a[1] + s[1], a[2]], [b[0] + s[0], b[1] + s[1], b[2]], [b[0] - s[0], b[1] - s[1], b[2]]];
    for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) rdM.push(...v);
  }
}
const pRd = prog(`layout(location=0) in vec3 aP; out vec3 vW; void main(){vW=vec3(aP.xy,aP.z*uVex);gl_Position=uVP*vec4(vW,1.);}`,
  `in vec3 vW; out vec4 o; void main(){vec3 a=srgb(vec3(.36,.35,.34));vec3 c=lit(a,vec3(0,0,1),shadowAt(vW,vec3(0,0,1)),1.);c+=uNight*srgb(vec3(.5,.32,.16))*.12;o=vec4(tone(haze(c,vW)),1.);}`);
const vaoR = gl.createVertexArray(); gl.bindVertexArray(vaoR); attr(0, buf(new Float32Array(rdM)), 3); gl.bindVertexArray(null); const rdN = rdM.length / 3;
function drawRoads() { gl.useProgram(pRd); common(pRd); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -6); gl.bindVertexArray(vaoR); gl.drawArrays(gl.TRIANGLES, 0, rdN); gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); }

// ------------------------------------------------------------------ water: the bay, the strait, the Pacific
const pWater = prog(`layout(location=0) in vec2 aP; out vec3 vW; void main(){vW=vec3(aP,0.);gl_Position=uVP*vec4(vW,1.);}`, `
uniform sampler2D uH; uniform ivec2 uN; uniform vec3 uG; in vec3 vW; out vec4 o;
float hT(ivec2 c){c=clamp(c,ivec2(0),uN-1);return texelFetch(uH,c,0).r;}
float depth(vec2 p){vec2 f=(p-uG.xy)/uG.z;if(f.x<0.||f.y<0.||f.x>float(uN.x-1)||f.y>float(uN.y-1))return 80.;ivec2 i=ivec2(floor(f));vec2 t=fract(f);
  return -mix(mix(hT(i),hT(i+ivec2(1,0)),t.x),mix(hT(i+ivec2(0,1)),hT(i+ivec2(1,1)),t.x),t.y);}
vec2 grad(vec2 p){return vec2(vnoise(p+vec2(1,0))-vnoise(p-vec2(1,0)),vnoise(p+vec2(0,1))-vnoise(p-vec2(0,1)));}
void main(){
  float d=depth(vW.xy); if(d<-.2)discard;
  vec2 p=vW.xy; float t=uTime;
  vec2 gg=grad(p/38.+vec2(t*.05,t*.03))*.55+grad(p/11.+vec2(-t*.09,t*.07))*.3+grad(p/170.+vec2(t*.01,-t*.02))*.9;
  vec3 v=normalize(uEye-vW); float far=clamp(length(uEye-vW)/9000.,0.,1.);
  vec3 n=normalize(vec3(-gg*(.35*(1.-far*.7)),1.));
  float ocean=smoothstep(-4200.,-6200.,vW.x);
  vec3 deep=mix(srgb(vec3(.17,.36,.45)),srgb(vec3(.11,.26,.40)),ocean), shal=srgb(vec3(.32,.56,.56));
  vec3 base=mix(shal,deep,smoothstep(1.,26.,d));
  float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);
  vec3 r=reflect(-v,n); vec3 sky=mix(uFogC,mix(uFogC,uSkyC*2.2,.6),clamp(r.z*2.,0.,1.));
  vec3 col=mix(base*(uSunC*.32+uSkyC*.9),sky,fr*.85);
  vec3 h=normalize(v+uSun); col+=uSunC*(pow(max(dot(n,h),0.),300.)*.9*(1.-far*.6)+pow(max(dot(n,h),0.),24.)*.05)*(1.-uNight*.6);
  float foam=(1.-smoothstep(0.,2.2,d))*(.55+.45*vnoise(p/6.+vec2(t*.3,0.)))*(1.-far);
  col=mix(col,srgb(vec3(.93,.93,.9))*(uSunC*.35+uSkyC*.8),foam*.7);
  col*=mix(.75,1.,shadowAt(vW+vec3(0,0,.5),vec3(0,0,1)));
  o=vec4(tone(haze(col,vW)),mix(.55,.97,smoothstep(0.,7.,d)));
}`);
const vaoW = gl.createVertexArray(); gl.bindVertexArray(vaoW);
{ const S = 90000, cy = -2500; attr(0, buf(new Float32Array([-S, cy - S, S, cy - S, S, cy + S, -S, cy - S, S, cy + S, -S, cy + S])), 2); } gl.bindVertexArray(null);
function drawWater() { gl.useProgram(pWater); common(pWater); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tH); gl.uniform1i(pWater.u('uH'), 0); gl.uniform2i(pWater.u('uN'), NX, NY); gl.uniform3f(pWater.u('uG'), G.x0, G.y0, G.dx);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vaoW); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindVertexArray(null); gl.disable(gl.BLEND); }

// ------------------------------------------------------------------ sky
const pSky = prog(`out vec2 vP; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p;gl_Position=vec4(p,.99999,1.);}`,
`uniform mat4 uInv; uniform vec3 uZen,uHor; in vec2 vP; out vec4 o;
void main(){vec4 a=uInv*vec4(vP,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);float e=d.z;
  vec3 c=mix(uHor,uZen,pow(clamp(e*1.6,0.,1.),.6));c=mix(c,uHor*.9,clamp(-e*4.,0.,1.));
  float s=max(dot(d,uSun),0.);c+=uGlowC*(pow(s,8.)*.45+pow(s,300.)*6.)*(1.-uNight);
  c=mix(c,fogc(d),clamp(1.-e*7.,0.,1.)*.85);
  if(uNight>.01){vec3 q=d*300.;float st=step(.9965,hash(floor(q.xy)+floor(q.z)*7.1))*smoothstep(.05,.3,e);c+=st*uNight*vec3(.9,.9,1.)*.9;
    vec3 md=normalize(vec3(-.5,.62,.6));float m=max(dot(d,md),0.);c+=uNight*(smoothstep(.9994,.9996,m)*vec3(1.,.97,.86)*2.+pow(m,60.)*vec3(.06,.07,.1));}
  o=vec4(tone(c),1.);}`);
function drawSky() { const Lk = look(); gl.useProgram(pSky); common(pSky); gl.uniformMatrix4fv(pSky.u('uInv'), false, FRAME.inv); gl.uniform3fv(pSky.u('uZen'), Lk.zen); gl.uniform3fv(pSky.u('uHor'), Lk.hor); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); }

// ------------------------------------------------------------------ sprites: lamps (additive), the sea fog (alpha)
const pSp = prog(`layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iC;
uniform vec2 uPx; uniform float uMin, uMirror, uHpx; out vec2 vQ; out vec4 vC; out vec3 vW;
void main(){ vec3 w=vec3(iP.xy,iP.z*uVex*uMirror); vec4 c=uVP*vec4(w,1.); float s=iP.w*uVex;
  float px=s/c.w*uHpx*.5*uPx.y; float k=max(1.,uMin/max(px,1e-3)); vec2 q=aQ; if(uMirror<0.)q.y*=2.6;
  c.xy+=q*vec2(s*k*uPx.y/uPx.x,s*k*uPx.y); gl_Position=c; if(c.w<s*1.2+20.)gl_Position=vec4(2.,2.,2.,1.); vQ=aQ; vC=iC; vW=w; }`,
`in vec2 vQ; in vec4 vC; in vec3 vW; uniform float uAlpha, uMode; out vec4 o;
void main(){ float r=length(vQ); if(r>1.)discard;
  if(uMode<.5){ float g=exp(-r*r*5.)+exp(-r*r*40.)*1.5; o=vec4(vC.rgb*g*uAlpha*(1.-fogf(vW)*.75),1.); }
  else { float g=smoothstep(1.,.15,r)*(.75+.25*vnoise(vQ*3.+vC.a*10.)); vec3 c=mix(uFogC,vec3(1.),.55*(1.-uNight))*(1.-uNight*.5); o=vec4(tone(c*(.9+.2*vC.r)),g*uAlpha*vC.g); } }`);
const quadB = buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]));
function spriteVAO(arr, dyn) { const v = gl.createVertexArray(); gl.bindVertexArray(v); attr(0, quadB, 2); const b = buf(arr, gl.ARRAY_BUFFER, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); attr(1, b, 4, 32, 0, 1); attr(2, b, 4, 32, 16, 1); gl.bindVertexArray(null); return { vao: v, b, n: arr.length / 8 }; }
const spLights = spriteVAO(new Float32Array(LIGHTS.flat()));
const FOGP = []; { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) FOGP.push(-7600 + r() * 1800, -8000 + r() * 12000, 60 + r() * 80, 350 + r() * 500, .8 + r() * .4, .45 + r() * .35, 0, r());
  for (let i = 0; i < 16; i++) FOGP.push(-4200 + r() * 3200, -4520 + r() * 260, 40 + r() * 60, 160 + r() * 220, .8 + r() * .4, .35 + r() * .3, 0, r()); }
const spFog = spriteVAO(new Float32Array(FOGP));
const CARPATHS = D.routes.filter(r => ['1', '5', '14', '2', '3'].includes(r.n)).flatMap(r => r.parts.filter(p => !p.dotted).map(p => p.pts));
const carArr = new Float32Array(140 * 8), spCars = spriteVAO(carArr, true);
function carsTick(t) {
  for (let i = 0; i < 140; i++) {
    const P = CARPATHS[i % CARPATHS.length], n = P.length / 3, dir = i % 2 ? 1 : -1, sp = 0.006 + (i % 7) * .0007;
    const f = ((i * .137 + t * sp * dir) % 1 + 1) % 1, j = Math.min(n - 2, Math.floor(f * (n - 1))), u = f * (n - 1) - j;
    const x = mix(P[j * 3], P[j * 3 + 3], u), y = mix(P[j * 3 + 1], P[j * 3 + 4], u), z = mix(P[j * 3 + 2], P[j * 3 + 5], u) + 2;
    const dx = P[j * 3 + 3] - P[j * 3], dy = P[j * 3 + 4] - P[j * 3 + 1], l = Math.hypot(dx, dy) || 1, side = dir * 4;
    carArr.set([x + dy / l * side, y - dx / l * side, z, 5, ...(dir > 0 ? [1, .92, .75] : [1, .12, .08]), 0], i * 8);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, spCars.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, carArr);
}
function drawSprites(mode, sp, alpha, minPx, mirror = 1) {
  gl.useProgram(pSp); common(pSp); gl.uniform2f(pSp.u('uPx'), cv.width / cv.height, 1 / Math.tan(FOV / 2)); gl.uniform1f(pSp.u('uHpx'), cv.height);
  gl.uniform1f(pSp.u('uMin'), minPx); gl.uniform1f(pSp.u('uAlpha'), alpha); gl.uniform1f(pSp.u('uMode'), mode); gl.uniform1f(pSp.u('uMirror'), mirror);
  gl.bindVertexArray(sp.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, sp.n); gl.bindVertexArray(null);
}

// ------------------------------------------------------------------ the scenes' roads: lines a few pixels wide in the days' colours
const RT = D.routes;
const pLn = prog(`layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec4 aK; layout(location=3) in vec2 aF;
uniform vec2 uRes; uniform float uW, uHalo, uLaneW, uRA[32]; out float vA; flat out int vR;
void main(){
  vec3 A=vec3(aA.xy,aA.z*uVex), B=vec3(aB.xy,aB.z*uVex);
  vec3 pa=A+normalize(uEye-A)*min(60.,length(uEye-A)*.012), pb=B+normalize(uEye-B)*min(60.,length(uEye-B)*.012);
  vec4 ca=uVP*vec4(pa,1.), cb=uVP*vec4(pb,1.);
  vec2 sa=ca.xy/ca.w*uRes*.5, sb=cb.xy/cb.w*uRes*.5; vec2 d=sb-sa; float l=length(d); d=l>1e-4?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x);
  int r=int(aK.z+.5); vR=r; vA=uRA[r];
  float lane=aK.w<.5?-1.:aK.w<1.5?0.:1.;
  vec4 c=aK.y<.5?ca:cb; vec2 s=aK.y<.5?sa:sb;
  float w=uW+uHalo;
  s+=n*(aK.x*w*.5+lane*uLaneW)+d*(aK.y<.5?-1.:1.)*w*.4;
  c.xy=s/(uRes*.5)*c.w; gl_Position=c;
}`, `uniform float uHaloA, uXray; uniform vec3 uCol[32]; in float vA; flat in int vR; out vec4 o;
void main(){ if(vA<.01)discard; float a=vA*(uXray>.5?.3:1.);
  if(uHaloA>0.){ o=vec4(mix(vec3(1.,.98,.92),vec3(.02,.03,.08),uNight),a*uHaloA*(1.-uNight*.3)); return; } o=vec4(uCol[vR],a); }`);
const LN = [], LNT = [];
function pushSeg(arr, a, b, r, lane) { for (const [side, end] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) arr.push(...a, ...b, side, end, r, lane, 0, 0); }
RT.forEach((r, ri) => { const lane = { fri: 0, sat: 1, sun: 2 }[r.day];
  for (const p of r.parts) { const P = p.pts, n = P.length / 3;
    for (let i = 0; i < n - 1; i++) { const a = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2] + 4], b = [P[i * 3 + 3], P[i * 3 + 4], P[i * 3 + 5] + 4];
      if (p.dream) continue;
      if (p.dotted) { if (i % 3 !== 2) pushSeg(LNT, a, b, ri, lane); continue; }
      if (p.tun[i] && p.tun[i + 1]) { if (i % 2 === 0) pushSeg(LNT, a, b, ri, lane); continue; }
      pushSeg(LN, a, b, ri, lane); } } });
function lnVAO(arr) { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = buf(new Float32Array(arr)), st = 12 * 4;
  attr(0, b, 3, st, 0); attr(1, b, 3, st, 12); attr(2, b, 4, st, 24); attr(3, b, 2, st, 40); gl.bindVertexArray(null); return { vao: v, n: arr.length / 12 }; }
const lnMain = lnVAO(LN), lnX = lnVAO(LNT);
const routeA = new Float32Array(32), routeCol = new Float32Array(32 * 3);
function setRouteCols() { RT.forEach((r, i) => routeCol.set(hex(DAYC[r.day]).map(v => Math.min(1, v * (1 + NIGHT * .25))), i * 3)); }
setRouteCols();
const dayOn = { fri: true, sat: true, sun: true }; let SEL = -1;
function routeAlpha(i) { const r = RT[i]; if (!dayOn[r.day]) return 0; if (SEL >= 0 && SEL !== i) return .2; return 1; }
function drawLines() {
  gl.useProgram(pLn); common(pLn); const dpr = cv.width / cv.clientWidth;
  gl.uniform2f(pLn.u('uRes'), cv.width, cv.height); for (let i = 0; i < RT.length; i++) routeA[i] = routeAlpha(i);
  gl.uniform1fv(pLn.u('uRA[0]'), routeA); gl.uniform3fv(pLn.u('uCol[0]'), routeCol);
  const W = clamp(4.6 * 9000 / cam.dist, 2.6, 4.6) * dpr; gl.uniform1f(pLn.u('uLaneW'), W * .85);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  const draw = (g, xray) => { gl.uniform1f(pLn.u('uXray'), xray ? 1 : 0); gl.bindVertexArray(g.vao);
    gl.uniform1f(pLn.u('uW'), W); gl.uniform1f(pLn.u('uHalo'), 2.4 * dpr); gl.uniform1f(pLn.u('uHaloA'), .8); gl.drawArrays(gl.TRIANGLES, 0, g.n);
    gl.uniform1f(pLn.u('uHalo'), 0); gl.uniform1f(pLn.u('uHaloA'), 0); gl.drawArrays(gl.TRIANGLES, 0, g.n); };
  gl.disable(gl.DEPTH_TEST); draw(lnMain, true); draw(lnX, false); gl.enable(gl.DEPTH_TEST); draw(lnMain, false);
  gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
}

// ------------------------------------------------------------------ the shadow map: the sun does not move, so it is drawn once
SHADOW.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, SHADOW.tex);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW.size, SHADOW.size);
for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
SHADOW.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, SHADOW.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, SHADOW.tex, 0);
gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
function bakeShadow() {
  const xa = G.x0, xb = G.x0 + (NX - 1) * G.dx, ya = G.y0, yb = G.y0 + (NY - 1) * G.dx, c = [(xa + xb) / 2, (ya + yb) / 2, 0];
  const eye = [c[0] + SUN[0] * 30000, c[1] + SUN[1] * 30000, SUN[2] * 30000], V = M4.look(eye, c, [0, 0, 1]);
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const x of [xa, xb]) for (const y of [ya, yb]) for (const z of [-150, 1100]) { const p = M4.xf(V, [x, y, z]); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } }
  const svp = M4.mul(M4.ortho(mn[0], mx[0], mn[1], mx[1], -mx[2] - 100, -mn[2] + 100), V);
  gl.bindFramebuffer(gl.FRAMEBUFFER, SHADOW.fb); gl.viewport(0, 0, SHADOW.size, SHADOW.size); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
  FRAME.vp = svp; FRAME.shadowOn = 0; FRAME.eye = eye;
  drawTerrain(pTerrD); drawTrees(pTreeD); drawBuildings(pBldD); drawLm(pLmD);
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  FRAME.svp = svp; FRAME.shadowOn = 1;
}

// ------------------------------------------------------------------ camera
const FOV = 40 * Math.PI / 180;
const cam = { t: [-300, -3000, 0], dist: 17000, yaw: 38, pitch: 34 };      // yaw: the way the camera looks, degrees clockwise from north; pitch: down from level
const VIEWS = D.views || {};
function eyeOf(c) { const y = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180, d = [Math.sin(y) * Math.cos(p), Math.cos(y) * Math.cos(p), -Math.sin(p)]; return [c.t[0] - d[0] * c.dist, c.t[1] - d[1] * c.dist, c.t[2] * VEX - d[2] * c.dist]; }
let anim = null;
function flyTo(v, ms = 2200) {
  const a = { t: cam.t.slice(), dist: cam.dist, yaw: cam.yaw, pitch: cam.pitch }, dy = ((v.yaw - a.yaw) % 360 + 540) % 360 - 180, travel = Math.hypot(v.t[0] - a.t[0], v.t[1] - a.t[1]);
  anim = { a, b: { t: v.t.slice(), dist: v.dist, pitch: v.pitch, yaw: a.yaw + dy }, t0: performance.now(), ms, lift: travel > 2500 ? Math.min(travel * .45, 9000) : 0 };
}
function stepAnim(now) {
  if (!anim) return; const f = clamp((now - anim.t0) / anim.ms, 0, 1), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2, { a, b } = anim;
  for (let k = 0; k < 3; k++) cam.t[k] = mix(a.t[k], b.t[k], e);
  cam.dist = Math.exp(mix(Math.log(a.dist), Math.log(b.dist), e)) + anim.lift * Math.sin(Math.PI * e); cam.yaw = mix(a.yaw, b.yaw, e); cam.pitch = mix(a.pitch, b.pitch, e);
  if (f >= 1) anim = null;
}
// ------------------------------------------------------------------ input
let drag = null; const ptrs = new Map();
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); anim = null; tourHold(); closeMenus();
  drag = { x: e.clientX, y: e.clientY, rot: e.button === 2 || e.shiftKey || e.altKey || e.ctrlKey, moved: 0 }; cv.classList.add('drag'); $('#hint').style.opacity = 0; });
cv.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) { const o = [...ptrs.entries()].find(([k]) => k !== e.pointerId)[1];
    const d0 = Math.hypot(prev[0] - o[0], prev[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (d0 > 0 && d1 > 0) cam.dist = clamp(cam.dist * d0 / d1, 600, 45000);
    cam.yaw -= (Math.atan2(e.clientY - o[1], e.clientX - o[0]) - Math.atan2(prev[1] - o[1], prev[0] - o[0])) * 180 / Math.PI;
    cam.pitch = clamp(cam.pitch + (e.clientY - prev[1]) * .12, 8, 89); if (drag) drag.moved += 99; return; }
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (drag.rot) { cam.yaw += dx * .25; cam.pitch = clamp(cam.pitch + dy * .2, 8, 89); }
  else { const k = cam.dist * 2 * Math.tan(FOV / 2) / cv.clientHeight, y = cam.yaw * Math.PI / 180, sp = 1 / Math.max(Math.sin(cam.pitch * Math.PI / 180), .35);
    cam.t[0] -= (dx * Math.cos(y) - dy * Math.sin(y) * sp) * k; cam.t[1] -= (-dx * Math.sin(y) - dy * Math.cos(y) * sp) * k; clampT(); }
});
const endPtr = e => { ptrs.delete(e.pointerId); if (drag && ptrs.size === 0) { if (drag.moved < 5) pick(e.clientX, e.clientY); drag = null; cv.classList.remove('drag'); } };
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { e.preventDefault(); anim = null; tourHold(); const f = Math.exp(e.deltaY * (e.deltaMode ? .05 : .0015));
  const g = groundUnder(e.clientX, e.clientY), d0 = cam.dist; cam.dist = clamp(cam.dist * f, 600, 45000);
  if (g) { const k = 1 - cam.dist / d0; cam.t[0] += (g[0] - cam.t[0]) * k; cam.t[1] += (g[1] - cam.t[1]) * k; clampT(); } }, { passive: false });
function clampT() { cam.t[0] = clamp(cam.t[0], -7000, 6500); cam.t[1] = clamp(cam.t[1], -11000, 6000); cam.t[2] = clamp(groundZ(cam.t[0], cam.t[1]) * .6, 0, 400); }
function ray(px, py) { const r = cv.getBoundingClientRect(), x = (px - r.left) / r.width * 2 - 1, y = 1 - (py - r.top) / r.height * 2; const a = M4.xf(FRAME.inv, [x, y, -1]), b = M4.xf(FRAME.inv, [x, y, 1]); return [a, norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]])]; }
function groundUnder(px, py) { const [o, d] = ray(px, py); let t = 0; for (let i = 0; i < 500; i++) { const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; if (p[2] <= groundZ(p[0], p[1]) * VEX) return p; t += Math.max(20, t * .01); if (t > 120000) break; } return null; }
function inSight(p) { const e = FRAME.eye, q = [p[0], p[1], p[2] * VEX + 25], d = [q[0] - e[0], q[1] - e[1], q[2] - e[2]];
  for (let i = 1; i < 40; i++) { const t = i / 40, x = e[0] + d[0] * t, y = e[1] + d[1] * t, z = e[2] + d[2] * t; if (z < groundZ(x, y) * VEX - 6) return false; } return true; }

// ------------------------------------------------------------------ labels
const LBL = [], lroot = $('#labels');
function mkLabel(o) { const el = document.createElement('div'); el.className = 'lb ' + o.cls; el.innerHTML = o.html; el.style.opacity = 0; lroot.appendChild(el); o.el = el; o.on = false; o.stemEl = el.querySelector('.stem'); LBL.push(o);
  if (o.click) el.addEventListener('click', ev => { ev.stopPropagation(); o.click(); }); return o; }
for (const a of D.areas) mkLabel({ p: a.p, cls: 'area s' + a.size + ' ' + a.style, html: `<div class="tx"><div class="nm">${a.name}</div></div>`, prio: a.size === 1 ? 1.5 : a.size === 2 ? 2.6 : 3.6,
  w: a.name.length * (a.size === 1 ? 17 : 8.5) + 10, h: 22, area: true, maxD: a.size === 1 ? 1e9 : a.size === 2 ? 26000 : 14000, minD: a.size === 1 ? 6000 : 0 });
for (const p of D.places) mkLabel({ p: p.p, cls: 'pin k-' + p.kind, html: `<div class="dot"></div><div class="tx"><div class="nm">${p.name}</div><div class="sb">${p.sub}</div></div>`, prio: p.prio,
  w: Math.max(p.name.length * (p.prio === 1 ? 9.5 : 7.4), p.sub.length * 5.3) + 14, h: 30, place: p, maxD: [0, 1e9, 26000, 13000, 6500][p.prio], click: () => showPlace(p) });
const CHIP = { '1': .2, '2': .45, '3': .5, '4': .55, '5': .1, '6': .45, '7': .55, '8': .55, '9': .5, '10': .5, '11': .35, '12': .97, '13': .5, '14': .35, '15': .7, '16': .08, '17': .85, '18': .3, '19': .7, '20': .38, '21': .35, '22': .2, '23': .5 };
function routePts(r) { const all = []; for (const p of r.parts) if (!p.dotted) for (let i = 0; i < p.pts.length; i += 3) all.push([p.pts[i], p.pts[i + 1], p.pts[i + 2]]); return all; }
const RPTS = RT.map(routePts);
function pointAlong(i, f) { const a = RPTS[i]; return a[Math.min(a.length - 1, Math.floor(f * (a.length - 1)))] || [0, 0, 0]; }
RT.forEach((r, i) => mkLabel({ p: pointAlong(i, CHIP[r.n] ?? .5), cls: 'chip', html: `<div class="c" style="background:${DAYC[r.day]}">${r.n}</div>`, prio: 1.2, w: 22, h: 22, chip: i, maxD: 1e9, click: () => selectRoute(i, true) }));
let SHOWLBL = true;
function layoutLabels() {
  const W = cv.clientWidth, H = cv.clientHeight, placed = [], camD = cam.dist;
  for (const o of LBL.slice().sort((a, b) => a.prio - b.prio)) {
    let show = SHOWLBL && camD <= o.maxD && camD >= (o.minD || 0), sx = 0, sy = 0;
    if (o.chip !== undefined) show = show && routeAlpha(o.chip) > 0;
    if (show) { const q = M4.xf(FRAME.vp, [o.p[0], o.p[1], o.p[2] * VEX]); if (q[3] <= 0 || Math.abs(q[0]) > 1.02 || Math.abs(q[1]) > 1.02) show = false; else { sx = (q[0] * .5 + .5) * W; sy = (1 - (q[1] * .5 + .5)) * H; } }
    if (show && sy < 96 && sx > W - 420) show = false;            // keep clear of the tool row
    if (show && sy < 112 && sx < 360) show = false;                // and of the title
    if (show && !o.area && o.chip === undefined && !inSight(o.p)) show = false;
    if (show) { const r = o.area ? [sx - o.w / 2, sy - o.h / 2, sx + o.w / 2, sy + o.h / 2] : o.chip !== undefined ? [sx - 11, sy - 11, sx + 11, sy + 11] : [sx - 6, sy - o.h / 2, sx + o.w, sy + o.h / 2];
      if (placed.some(p => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) show = false; else placed.push(r); }
    if (show !== o.on) { o.el.style.opacity = show ? 1 : 0; o.el.style.pointerEvents = show ? '' : 'none'; o.on = show; }
    if (show) { o.el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; if (o.chip !== undefined) o.el.classList.toggle('dim', SEL >= 0 && SEL !== o.chip); }
  }
}

// ------------------------------------------------------------------ the weekend panel, the cards
const routeEls = [];
{
  const days = $('#days');
  for (const d of ['fri', 'sat', 'sun']) { const a = document.createElement('a'); a.style.color = DAYC[d]; a.style.borderColor = DAYC[d]; a.textContent = { fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }[d];
    a.onclick = () => { dayOn[d] = !dayOn[d]; a.classList.toggle('off', !dayOn[d]); routeEls.forEach((el, i) => el.classList.toggle('off', !dayOn[RT[i].day])); }; days.appendChild(a); }
  const list = $('#routeList'); let cur = null;
  RT.forEach((r, i) => { if (r.day !== cur) { cur = r.day; const h = document.createElement('div'); h.className = 'dayH'; h.style.color = DAYC[r.day]; h.textContent = DAYN[r.day]; list.appendChild(h); }
    const el = document.createElement('div'); el.className = 'rt'; el.innerHTML = `<div class="c" style="background:${DAYC[r.day]}">${r.n}</div><div class="nm">${r.name}</div><div class="tm">${r.time}</div><div class="ds">${r.desc}</div>`;
    el.onclick = () => selectRoute(i, true); list.appendChild(el); routeEls.push(el); });
  const m = document.createElement('div'); m.className = 'mon'; m.textContent = 'Monday, 7:20 AM: the Gates. The Long Way Home ends at the Lodge Gate.'; list.appendChild(m);
}
function routeView(i) {
  const P = RPTS[i]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cz = 0; for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); cz += p[2]; } cz /= P.length;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ext = Math.max(x1 - x0, (y1 - y0) * 1.2, 900);
  let sxx = 0, sxy = 0, syy = 0; for (const p of P) { const x = p[0] - cx, y = p[1] - cy; sxx += x * x; sxy += x * y; syy += y * y; }
  const ang = .5 * Math.atan2(2 * sxy, sxx - syy);                                  // the road's long axis (from east, anticlockwise)
  let yaw = ((-ang * 180 / Math.PI) % 360 + 360) % 360;                             // look across it ...
  if (Math.cos(yaw * Math.PI / 180) < 0) yaw = (yaw + 180) % 360;                   // ... from the south
  yaw = yaw > 180 ? Math.max(yaw, 300) : Math.min(yaw, 60);
  return { t: [cx, cy, Math.max(cz, 0) * .7], dist: ext * 1.45 + 1400, yaw, pitch: 44 };
}
function selectRoute(i, fly) {
  SEL = i; routeEls.forEach((el, k) => el.classList.toggle('sel', k === i)); const r = RT[i];
  if (fly) flyTo(routeView(i), 2000);
  showInfo(`<small><i></i>${DAYN[r.day]} · ${r.time}</small><h3>${r.n}. ${r.name}</h3><p>${r.desc}</p>` + (r.shot && D.shots[r.shot] ? `<img src="${D.shots[r.shot]}"><div class="cap">in the game</div>` : ''));
}
function showPlace(p) {
  SEL = -1; routeEls.forEach(el => el.classList.remove('sel'));
  flyTo({ t: [p.p[0], p.p[1], p.p[2] * .8], dist: p.kind === 'area' || p.kind === 'district' ? 3600 : 2200, yaw: cam.yaw, pitch: Math.max(cam.pitch, 30) }, 1800);
  showInfo(`<small><i></i>${p.sub}</small><h3>${p.name}</h3>${p.line ? `<p>${p.line}</p>` : ''}` + (p.shot && D.shots[p.shot] ? `<img src="${D.shots[p.shot]}"><div class="cap">in the game</div>` : ''));
}
function showInfo(h) { $('#infoBody').innerHTML = h; $('#info').classList.remove('hidden'); }
$('#infoX').onclick = () => { $('#info').classList.add('hidden'); if (!tour) { SEL = -1; routeEls.forEach(el => el.classList.remove('sel')); } };
function pick(px, py) {
  const r = cv.getBoundingClientRect(); let best = -1, bd = 12;
  RT.forEach((rt, i) => { if (routeAlpha(i) <= 0) return; let prev = null;
    for (let k = 0; k < RPTS[i].length; k += 2) { const p = RPTS[i][k], q = M4.xf(FRAME.vp, [p[0], p[1], p[2] * VEX]); if (q[3] <= 0) { prev = null; continue; }
      const s = [(q[0] * .5 + .5) * r.width, (1 - (q[1] * .5 + .5)) * r.height]; if (prev && Math.hypot(s[0] - prev[0], s[1] - prev[1]) < 200) { const d = segD([px - r.left, py - r.top], prev, s); if (d < bd) { bd = d; best = i; } } prev = s; } });
  if (best >= 0) selectRoute(best, false);
}
function segD(p, a, b) { const ab = [b[0] - a[0], b[1] - a[1]], L = ab[0] * ab[0] + ab[1] * ab[1], t = L ? clamp(((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L, 0, 1) : 0; return Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t); }

// ------------------------------------------------------------------ the tour: the weekend in story order, by its own hour
const NIGHTOF = { '1': 1, '2': 1, '3': 1, '4': 1, '5': 1, '12': .6, '13': 1, '14': 1, '15': 1, '16': 1, '21': .2, '22': 1, '23': 1 };
const TOUR = [{ title: 'The world', time: 'one weekend', text: D.intro, view: VIEWS.sw, night: 0, route: -1, color: '#7a5f24', n: '✦' }]
  .concat(RT.map((r, i) => ({ title: r.name, time: DAYN[r.day] + ' · ' + r.time, text: r.desc, view: routeView(i), night: NIGHTOF[r.n] || 0, route: i, color: DAYC[r.day], n: r.n, shot: r.shot })))
  .concat([{ title: 'Monday, the Gates', time: 'Monday · 7:20 AM', text: 'The Long Way Home ends at the Lodge Gate as the sun comes up through the redwoods.', view: VIEWS.school, night: 0, route: -1, color: DAYC.mon, n: 'M' }]);
let tour = null;
function tourGo(k) {
  tour.k = clamp(k, 0, TOUR.length - 1); const s = TOUR[tour.k]; tour.t0 = performance.now();
  flyTo(s.view, tour.k === 0 ? 1600 : 2600); nightTo = s.night; SEL = s.route; routeEls.forEach((el, i) => el.classList.toggle('sel', i === s.route));
  $('#info').classList.add('hidden');
  $('#capBody').innerHTML = `<div class="c" style="background:${s.color}">${s.n}</div><div class="tx"><div class="tm">${s.time}</div><b>${s.title}</b><p>${s.text}</p></div>` + (s.shot && D.shots[s.shot] ? `<img src="${D.shots[s.shot]}">` : '');
  $('#caption').classList.remove('hidden'); $('#tStep').textContent = (tour.k + 1) + ' / ' + TOUR.length;
}
function tourStart() { tour = { k: 0, play: true }; $('#tourBar').classList.remove('hidden'); $('#tPlay').innerHTML = '&#10074;&#10074;'; $('#bTour').classList.add('active'); $('#side').classList.add('hide'); tourGo(0); }
function tourStop() { tour = null; $('#tourBar').classList.add('hidden'); $('#caption').classList.add('hidden'); $('#bTour').classList.remove('active'); SEL = -1; routeEls.forEach(el => el.classList.remove('sel')); }
function tourHold() { if (tour && tour.play) { tour.play = false; $('#tPlay').innerHTML = '&#9654;'; } }
function tourTick(now) { if (!tour || !tour.play || anim) return; if (now - tour.t0 > 2600 + 5600) { if (tour.k < TOUR.length - 1) tourGo(tour.k + 1); else tourHold(); } }
$('#bTour').onclick = () => tour ? tourStop() : tourStart();
$('#tNext').onclick = () => tourGo(tour.k + 1); $('#tPrev').onclick = () => tourGo(tour.k - 1); $('#tStop').onclick = tourStop;
$('#tPlay').onclick = () => { tour.play = !tour.play; $('#tPlay').innerHTML = tour.play ? '&#10074;&#10074;' : '&#9654;'; tour.t0 = performance.now() - 2600; };
const tcArr = new Float32Array(8), spTC = spriteVAO(tcArr, true);

// ------------------------------------------------------------------ the tool row
let FOGON = ON("fog");
function closeMenus() { $('#viewMenu').classList.add('hidden'); $('#bViews').classList.remove('active'); }
$('#bNight').onclick = () => { nightTo = nightTo > .5 ? 0 : 1; };
$('#bLabels').onclick = e => { SHOWLBL = !SHOWLBL; e.currentTarget.classList.toggle('on', SHOWLBL); };
$('#bFog').onclick = e => { FOGON = !FOGON; e.currentTarget.classList.toggle('on', FOGON); };
$('#bViews').onclick = e => { e.stopPropagation(); const m = $('#viewMenu'), open = m.classList.contains('hidden'); closeMenus(); if (open) { m.classList.remove('hidden'); $('#bViews').classList.add('active'); } };
for (const a of document.querySelectorAll('#viewMenu a')) a.onclick = () => { if (VIEWS[a.dataset.v]) flyTo(VIEWS[a.dataset.v]); closeMenus(); };
$('#bWeek').onclick = () => { const s = $('#side'); s.classList.toggle('hide'); $('#bWeek').classList.toggle('active', !s.classList.contains('hide')); };
$('#bSide').onclick = () => { $('#side').classList.add('hide'); $('#bWeek').classList.remove('active'); };
$('#compass').onclick = () => flyTo({ t: cam.t.slice(), dist: cam.dist, pitch: cam.pitch, yaw: 0 }, 900);
addEventListener('keydown', e => { if (e.key === 'n') $('#bNight').click(); if (e.key === 't') $('#bTour').click(); if (e.key === 'Escape') { closeMenus(); if (tour) tourStop(); }
  if (tour && e.key === 'ArrowRight') tourGo(tour.k + 1); if (tour && e.key === 'ArrowLeft') tourGo(tour.k - 1); });
const NIGHTD = 'M14.5 13.5A6 6 0 0 1 7 4.6a6 6 0 1 0 7.5 8.9z', DAYD = 'M10 6.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4';

// ------------------------------------------------------------------ frame
function resize() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
let last = performance.now(), frames = 0, iconNight = -1;
function frame(now) {
  resize(); stepAnim(now); tourTick(now);
  const dt = Math.min((now - last) / 1000, .1); last = now; FRAME.time = now / 1000;
  if (Math.abs(NIGHT - nightTo) > .001) { NIGHT += clamp(nightTo - NIGHT, -dt / 1.4, dt / 1.4); setRouteCols(); } else NIGHT = nightTo;
  document.body.classList.toggle('night', NIGHT > .5);
  const nt = nightTo > .5 ? 1 : 0; if (nt !== iconNight) { iconNight = nt; $('#nightIcon').setAttribute('d', nt ? DAYD : NIGHTD); $('#bNight').title = nt ? 'Day (N)' : 'Night (N)'; }
  const eye = eyeOf(cam), tgt = [cam.t[0], cam.t[1], cam.t[2] * VEX];
  const near = clamp(cam.dist * .02, 8, 400), far = cam.dist * 4 + 90000;
  const up = cam.pitch > 88.5 ? [Math.sin(cam.yaw * Math.PI / 180), Math.cos(cam.yaw * Math.PI / 180), 0] : [0, 0, 1];
  FRAME.vp = M4.mul(M4.persp(FOV, cv.width / cv.height, near, far), M4.look(eye, tgt, up)); FRAME.inv = M4.inv(FRAME.vp); FRAME.eye = eye;
  FOGK = clamp(14000 / Math.max(cam.dist, 3000), .6, 1.8);
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
  if (ON('sky')) drawSky(); if (ON('terrain')) drawTerrain(pTerr); if (ON('roads')) drawRoads(); if (ON('trees')) drawTrees(pTree); if (ON('bld')) drawBuildings(pBld); if (ON('lm')) drawLm(pLm); if (ON('water')) drawWater();
  if (ON('lines')) drawLines();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
  const dpr = cv.width / cv.clientWidth;
  if (NIGHT > .02) {
    drawSprites(0, spLights, NIGHT * .3, 2.0 * dpr, -1);
    drawSprites(0, spLights, NIGHT, 2.6 * dpr, 1);
    carsTick(now / 1000); drawSprites(0, spCars, NIGHT * .9, 2.0 * dpr, 1);
  }
  if (SEL >= 0 && tour) { const f = ((now - tour.t0) / 8200) % 1, p = pointAlong(SEL, f); tcArr.set([p[0], p[1], p[2] + 6, 12, 1, 1, .85, 0]); gl.bindBuffer(gl.ARRAY_BUFFER, spTC.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tcArr);
    gl.disable(gl.DEPTH_TEST); drawSprites(0, spTC, 1.4, 9 * dpr, 1); gl.enable(gl.DEPTH_TEST); }
  if (FOGON) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); drawSprites(1, spFog, .24 * clamp((62 - cam.pitch) / 30, 0, 1), 0, 1); gl.enable(gl.DEPTH_TEST); }
  gl.depthMask(true); gl.disable(gl.BLEND);
  layoutLabels(); $('#needle').setAttribute('transform', `rotate(${(-cam.yaw).toFixed(1)})`); scaleBar();
  frames++; if (frames === 3) $('#loading').classList.add('done'); if (frames >= 6) window.MAP.ready = true;
  requestAnimationFrame(frame);
}
function scaleBar() { const mpp = 2 * cam.dist * Math.tan(FOV / 2) / cv.clientHeight, n = [100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000].find(v => v / mpp >= 60) || 10000;
  $('#scaleBar').style.width = (n / mpp).toFixed(0) + 'px'; $('#scaleText').textContent = n >= 1000 ? (n / 1000) + ' km' : n + ' m'; }
window.MAP = { ready: false, _dbg: () => ({ lm: lmG.n, lmNaN: LM.p.filter(v => !isFinite(v)).length, lmZ: [Math.min(...LM.p.filter((v, i) => i % 3 == 2)), Math.max(...LM.p.filter((v, i) => i % 3 == 2))], B: D.lm.bridge, school: D.lm.school, lights: LIGHTS.length, bld: BN, bmax: Math.max(...Array.from({length: BN}, (_, i) => BI[i * 9 + 6])) }), cam, VIEWS, tourStart, tourGo, selectRoute,
  view(v, ms = 0) { const o = typeof v === 'string' ? VIEWS[v] : v; if (ms) flyTo(o, ms); else { anim = null; cam.t = o.t.slice(); cam.dist = o.dist; cam.yaw = o.yaw; cam.pitch = o.pitch; } },
  night(v) { nightTo = NIGHT = v; setRouteCols(); }, labels(v) { SHOWLBL = v; }, select(i) { SEL = i; } };
MAP.view(Q.get('view') && VIEWS[Q.get('view')] ? Q.get('view') : 'sw');
if (Q.get('labels') === '0') SHOWLBL = false;
bakeShadow();
requestAnimationFrame(frame);
})().catch(e => { console.error(e); const l = document.querySelector('#loading small'); if (l) l.textContent = 'could not draw the world: ' + e.message; });

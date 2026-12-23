# cars-shade: puts the one car material (racekit/carmat.js, CARMAT_CORE) into the kerbside car shaders of Elysium, the Observatory and Beaumont
# (three copies of one shader: lamps LP/LC, env(), a fixed ambient). Idempotent. python3 walked.py
import re,sys
from pathlib import Path
R=Path(__file__).resolve().parents[4]
START="void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=cl,emit=vec3(0.);"
END="vec3 col=base*dif*ao+env(reflect(-V,N))*fr*ao*1.6+sp+emit;"
for f in ['observatory/cars.js','elysium/street.js','beaumont/street.js']:
  p=R/f;s=p.read_text()
  if 'cmSurface(' in s:print(f,'already');continue
  a=s.index(START);e=s.index(END,a)+len(END);body=s[a:e]
  amb=re.search(r"vec3 dif=(.*?),sp=vec3\(0\.\);",body).group(1)
  lc=re.search(r"vec3 lc=(LC\[i\]\.rgb[^;]*);",body).group(1)
  tail='tail' if 'tail>0.' in body else '0.'
  hooks=("// cars-shade: the one car material (racekit/carmat.js), lit by this street's own lamps, sky and ambient\n"
   "#define CMG 2.6\n#define CM_NL ${NLT}\n"
   "vec3 cEnv(vec3 R,float r){return env(R)*1.6;}\n"
   f"vec3 cIrr(vec3 N){{return ({amb})*CMG;}}\n"
   "vec3 cKey(int i,vec3 w,vec3 N,out vec3 L){vec3 l=LP[i].xyz-w;float r2=max(dot(l,l),1e-6),R=LP[i].w;L=l*inversesqrt(r2);if(i>=nl||r2>R*R)return vec3(0.);float x=clamp(1.-r2/(R*R),0.,1.);"
   f"return {lc}*x*x/(1.+r2*.35)*2.2*CMG;}}\n${{CARMAT_CORE}}\n")
  new=(START+"\n int m=k==1&&dot(cl,vec3(.33))>.35?4:k;float al=1.;"
   f"vec3 col=cmSurface(m,m==4&&own<.5?paint:cl,N,V,w,o,own>.5&&k==4?1.:0.,{tail},0.,m==5?1.:cmAO(o,N.z,own>.5?vec4({','.join(['1.106','-1.165','.318','.7'])}):vec4(1.2,-1.28,.33,.76),m),al);   // cars-shade")
  s=s[:a]+hooks+new+s[e:]
  p.write_text(s);print(f,'patched: amb',amb,'lc',lc,'tail',tail)
# the pages' builders put carmat.js in front of their code
for b,js in [('observatory/build.py','observatory.js'),('elysium/build.py','elysium.js'),('beaumont/build.py','beaumont.js')]:
  p=R/b;s=p.read_text();old=f"code=inc((r/'{js}').read_text())"
  if 'carmat.js' in s:continue
  assert s.count(old)==1,b
  p.write_text(s.replace(old,f"code=(r.parent/'racekit'/'carmat.js').read_text()+'\\n'+inc((r/'{js}').read_text())   # cars-shade: the one car material first"));print(b,'patched')

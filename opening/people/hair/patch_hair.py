"""Puts Vera's new hair into a scene that already shows her.   python3 patch_hair.py <scene folder> <pack folder>      then run the scene's build.py
Altair:    python3 patch_hair.py <altair>    export-all
Classroom: python3 patch_hair.py <classroom> export-uniform       (a copy already treated by ../export-uniform/patch_classroom.py)
Copies f.bin f.json f.anim f.png and makes small edits by exact text in the scene script, crowd.js and crowd.glsl.js. Writes nothing if a text is missing.
Can be repeated. Nobody but Vera is drawn differently."""
import sys,re,json,shutil
from pathlib import Path
S,PK=map(Path,sys.argv[1:3]);J=json.loads((PK/'f.json').read_text());assert J['hairdos'].get('vera') and J['hairLods']
sc=next(p for p in(S/'altair.js',S/'classroom.js',*sorted(S.glob('*.js'))) if p.exists() and 'const charPr=program' in p.read_text());F={p:p.read_text() for p in(sc,S/'crowd.js',S/'crowd.glsl.js')}
def rep(p,a,b,done):
    t=F[p]
    if done in t:return
    if t.count(a)!=1:sys.exit('%s: this text was found %d times, nothing written: %s'%(p.name,t.count(a),a[:90]))
    F[p]=t.replace(a,b)
# 1. room for the bones of the pony tail
m=re.findall(r'uniform vec4 B\[(\d+)\]',F[sc]);assert len(m)==1,'bone array not found once'
F[sc]=F[sc].replace('uniform vec4 B[%s]'%m[0],'uniform vec4 B[%d]'%max(int(m[0]),3*J['bones']))
# 2. the colour of the shine comes from the look
hair='hair:['+','.join('%g'%x for x in (J['looks'].get('vera') or next(iter(J['looks'].values())))['hair'])+']'
F[sc]=re.sub(r"(\{model:'f',[^{}\n]*?)hair:\[[^\]]*\]([^{}\n]*note:'Vera Moretti'\})",lambda k:k.group(1)+hair+k.group(2),F[sc])
# 3. crowd.js: the hair's own lighter levels, and a tail that lags when she turns
c=S/'crowd.js'
rep(c," return {key,info:W_INFO,"," for(const k in W_INFO.hairLods||{})part.set(W_INFO.hairdos[k][0],[W_INFO.hairdos[k],...W_INFO.hairLods[k]]);   // hair that brings its own lighter levels\n return {key,info:W_INFO,",'W_INFO.hairLods')
rep(c,"function setPoseW(c){","""// the pony tail lags behind when she turns: a damped spring on three bones that hang from the head
function tailTurn(S,c){const T=S.info.tail;if(!T||!(S.info.hairLods||{})[c.hairdo])return;const M=Math,q=c.tl??={a:0,v:0,h:c.h,t:clock},dt=M.min(.05,M.max(0,clock-q.t));q.t=clock;if(dt>0){const r=M.atan2(M.sin(c.h-q.h),M.cos(c.h-q.h));q.h=c.h;q.v+=(M.abs(r)<.6?r*7:0)-dt*(70*q.a+7*q.v);q.a=M.max(-.38,M.min(.38,q.a+q.v*dt))}
 if(M.abs(q.a)<.002)return;const P=S.pose,at=(o,p)=>[0,1,2].map(i=>P[o+i*4]*p[0]+P[o+i*4+1]*p[1]+P[o+i*4+2]*p[2]+P[o+i*4+3]);let hang=at(T.bones[0]*12,T.at[0]);
 T.bones.forEach((b,j)=>{const o=b*12,f=q.a*[.7,1.1,1.4][j],s=M.sin(f),k=M.cos(f);for(let i=0;i<3;i++){const x=P[o+i],z=P[o+8+i];P[o+i]=k*x+s*z;P[o+8+i]=k*z-s*x}P[o+3]=P[o+7]=P[o+11]=0;const h=at(o,T.at[j]);for(let i=0;i<3;i++)P[o+i*4+3]=hang[i]-h[i];hang=at(o,T.at[j+1])})}
function setPoseW(c){setPose0(c);tailTurn(CROWD[c.model],c)}
function setPose0(c){""",'function tailTurn(')
# 3b. a scene with direct sun (the classroom): sunlit hair stays a rich brown instead of turning ginger, with a sun band across the strands
SA="if(su>.002)su*=shade(w);vec3 am=amb(w,N);"
if SA in F[sc]:rep(sc,SA,SA+"if(fem>.5&&fem<1.5&&k==2&&vk.w*255.>6.5){am*=1.25;base*=mix(vec3(1.),vec3(.27,.30,.36),su);sp+=spt*sunC*su*.20*pow(max(dot(N,normalize(sunD+V)),0.),sh);}",'am*=1.25;base*=mix')
# 4. crowd.glsl.js: her hair (part 7): a shine band across the strands, a lit brown on the back of a card, no glow along thin edges against the light
g=S/'crowd.glsl.js'
OLD="else if(k==2){vec3 Nh=normalize(n);"
NEW="""else if(k==2&&vk.w*255.>6.5){vec3 Nh=normalize(n),ax=dFdx(w),ay=dFdy(w),Tn=ax*dFdy(uv.x)-ay*dFdx(uv.x);float dv=dot(Nh,V),ed=smoothstep(.42,.02,abs(dv)),lum=base.g/max(hair.g,.05),tl=length(Tn);Tn=tl>1e-9?Tn/tl:vec3(0.,0.,1.);if(Tn.z<0.)Tn=-Tn;
   base*=(.34+.66*sd)*(dv<0.?.72:1.)*mix(vec3(1.),vec3(.60,.68,.78),ed);if(dv<.22)Nh=normalize(Nh+V*(.22-dv));N=normalize(mix(Nh,V-Tn*dot(V,Tn),.34)+Tn*(lum-.15)*.9);
   gloss=1.05*sd*sd*(dv<0.?.2:1.)*smoothstep(.05,.22,lum)*(1.-.6*ed);sh=26.;spt=hair*.8;}
  """
t=F[g]
if 'vk.w*255.>6.5' in t:i=t.index("else if(k==2&&vk.w*255.>6.5)");F[g]=t[:i]+NEW+t[t.index(OLD):]
else:rep(g,OLD,NEW+OLD,'vk.w*255.>6.5')
for p,t in F.items():p.write_text(t)
dst=S/'media'/'vera' if (S/'media'/'vera').exists() else S/'media'
for f in('f.bin','f.json','f.anim','f.png'):shutil.copyfile(PK/f,dst/f)
print('new hair in',sc.name,'media',dst.name)

# one-off: point the four Saturday day.js files at routes/shared/day.js (dayLight, daySkyPr, DAYCUT, dayFade)
import re,sys,pathlib
R=pathlib.Path(__file__).resolve().parents[4]/'routes'
P={
'regents':"""{sea:1,sunC:[3.40,2.72,1.92],sky:[.36,.56,1.04],gnd:[.42,.33,.21],zen:[.024,.10,.40],hor:[.38,.57,.88],zk:3.5,glow:[1.,.74,.44],
 hazeA:[.54,.63,.78],hazeS:[1.16,.90,.62],sat:1.05,cool:.10,warm:.07,aerial:.50,mid:.40}""",
'cancer':"""{sunC:[3.32,2.80,2.12],sky:[.40,.58,.98],gnd:[.42,.33,.21],zen:[.045,.13,.42],hor:[.42,.60,.86],zk:3.2,glow:[1.,.74,.44],
 hazeA:[.62,.68,.78],hazeS:[1.18,.96,.74],sat:1.0,cool:.11,warm:.06,aerial:.55,mid:.45}""",
'taurus':"""{sunC:[3.48,2.70,1.80],sky:[.40,.54,.88],gnd:[.46,.35,.20],zen:[.055,.15,.42],hor:[.52,.61,.78],zk:3.0,glow:[1.,.70,.40],
 hazeA:[.66,.66,.70],hazeS:[1.22,.90,.58],sat:1.0,cool:.11,warm:.09,aerial:.60,mid:.45}""",
'sagittarius':"""{sunC:[3.6,1.95,.86],sky:[.34,.40,.62],gnd:[.44,.27,.14],glow:[1.,.48,.16],hazeA:[.64,.55,.52],hazeS:[1.72,.90,.40],sat:1.0,cool:.12,warm:.10,aerial:.55,mid:.42,
 skyCol:`float a=dot(normalize(d.xy+1e-5),normalize(dySunD.xy)),to=smoothstep(-.4,1.,a);
 // high up a deep evening blue; low down the band of the sunset, gold and orange towards the sun, peach and soft rose round the rest of the horizon
 vec3 c=mix(vec3(.48,.50,.64),vec3(.030,.078,.235),1.-exp(-z*3.4));
 c=mix(c,mix(vec3(.88,.60,.50),vec3(1.65,.82,.32),to*to),exp(-z*(5.5-2.*to))*(.55+.45*to));
 return c*1.02+vec3(1.,.50,.16)*(.85*pow(g,4.)+1.4*pow(g,30.)+2.2*pow(g,300.))*(1.-.4*z);`}""",
}
SKY={
'regents':"{band:10.,marine:.55}",
'cancer':"{band:9.,marine:1.}",
'taurus':"{band:8.}",
'sagittarius':"""{band:11.,marine:.8,clouds:[.555,[.32,.24,.30],[1.95,.92,.50],.70],disc:[6.,2.7,.9],glow:[1.,.45,.15],skyExtra:'c=mix(c,vec3(1.75,.82,.32),exp(-z*14.)*(.15+.85*pow(g,3.)));'}""",
}
for page in P:
 f=R/page/'day.js';s=f.read_text()
 if 'dayLight(' in s:print(page,'done already');continue
 s,n1=re.subn(r"const GLSL_LIGHT=`.*?\n`;\n","// the light, the sky's colours and the grade are shared by the four day roads: ../shared/day.js. This page says only its hour\nconst GLSL_LIGHT=dayLight("+P[page]+");\n",s,count=1,flags=re.S)
 s,n2=re.subn(r"const skyPr=program\(full,`.*?`\);\n","const skyPr=daySkyPr(GLSL_LIGHT,"+SKY[page]+");\n",s,count=1,flags=re.S)
 # the environment shader: DAYCUT after its GLSL_LIGHT, dyCut at the top of main
 i=s.index('const envPr=program(');j=s.index('${GLSL_LIGHT}',i);s=s[:j]+'${GLSL_LIGHT}${DAYCUT}'+s[j+len('${GLSL_LIGHT}'):]
 a='vec3 E=eye-w;float d=length(E);E/=d;';k=s.index(a,i);s=s[:k]+a+'dyCut(d);'+s[k+len(a):]
 b='for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);';n3=s.count(b);s=s.replace(b,'for(const c of list)if(!c.blend){dayFade(u,c);gl.bindVertexArray(c.vao);')
 f.write_text(s);print(page,n1,n2,n3)
 t=R/page/'files.txt';x=t.read_text()
 if '../shared/day' not in x:t.write_text(re.sub(r'(?<=\s)day(?=\s)','../shared/day day',x,count=1))

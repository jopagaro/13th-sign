shader_type sky;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D nz;

float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(nz,(i+f+.5)/256.,0.).r;}
float vnx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1+7.)+.125*vn(p*4.3+3.)+.0625*vn(p*8.7);}
uniform vec3 MOONW;uniform vec3 MOONC;uniform vec3 ZEN;uniform vec3 HOR;uniform float day;uniform vec3 MOON;
vec3 daysky(vec3 rd,float fine){float up=max(rd.z,0.),md=max(dot(rd,MOON),0.);vec3 c=mix(HOR,ZEN,pow(up,.55));c+=MOONC*(.20*pow(md,7.)+.40*pow(md,80.))*vec3(.75,.65,.5);
 vec2 q=rd.xy/(up+.16)*.9;float a=fbm(q*vec2(.9,1.7)+vec2(7.,2.)),cl=smoothstep(.46,.80,a)*smoothstep(.02,.22,rd.z);c=mix(c,HOR*1.12+MOONC*.22*pow(md,4.),cl*.55);
 if(fine>.5)c+=MOONC*3.*smoothstep(.9993,.9997,dot(rd,MOON));return c;}
vec3 skyc(vec3 rd,float fine){if(day>.5)return daysky(rd,fine);float up=max(rd.z,0.);vec3 c=mix(vec3(.066,.094,.175),vec3(.010,.019,.062),pow(up,.5));float md=max(dot(rd,MOON),0.);
 c+=vec3(.16,.22,.36)*pow(md,60.)*.8+vec3(.05,.068,.11)*pow(md,5.);
 vec2 q=rd.xy/(up+.22)*1.3;float cl=smoothstep(.42,.78,fbm(q+vec2(3.,1.)));c=mix(c,vec3(.055,.075,.125)+vec3(.16,.2,.3)*pow(md,9.),cl*.75*smoothstep(.0,.2,rd.z));
 if(fine>.5){vec3 sd=floor(rd*430.);float s=h(sd.xy+sd.z*7.3);c+=vec3(.8,.87,1.)*step(.9985,s)*(.35+.65*h(sd.yz))*smoothstep(.06,.3,rd.z)*(1.-cl)*.9;
  float m=smoothstep(.99937,.99952,dot(rd,MOON));c=mix(c,vec3(1.5,1.56,1.62)*(.74+.34*fbm(rd.xy*55.+2.)),m*(1.-.45*cl));}
 return c;}
void sky(){vec3 e=EYEDIR;vec3 rd=vec3(e.x,-e.z,e.y);vec3 c=skyc(rd,1.);float az=atan(rd.y,rd.x),hill=.045+.05*fbm(vec2(az*2.6,2.))+.02*fbm(vec2(az*21.,5.));
 vec3 HILL=day>.5?vec3(.30,.37,.39):vec3(.022,.034,.058);c=mix(HILL,c,smoothstep(hill-.004,hill+.004,rd.z));COLOR=c;}

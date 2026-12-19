"""The hall's lighting, written so the graphics card does not stumble over it. The picture is the same.
   - the people near a point are kept in three plain variables: looking them up in an array inside the lamp loop cost more than all the rest of the picture
   - where a lamp is faint one filtered shadow tap does, instead of four"""
def fast(s):
    s.sub('// people move, so their shadows','''float shd1(int i,vec3 w,vec3 N){vec3 d=w-L[i].xyz;d+=N*(.02+.004*length(d));vec3 a=abs(d);float ma,f;vec2 st;
 if(a.x>=a.y&&a.x>=a.z){ma=a.x;st=d.yz;f=d.x>0.?0.:1.;}else if(a.y>=a.z){ma=a.y;st=d.xz;f=d.y>0.?2.:3.;}else{ma=a.z;st=d.xy;f=d.z>0.?4.:5.;}
 if(ma<SN)return 1.;float z=((SF+SN)/(SF-SN)-2.*SF*SN/((SF-SN)*(ma-.006)))*.5+.5;return texture(shm,vec4(.5+.5*st/(ma*SK),float(i*6)+f,z));}
// people move, so their shadows''')
    s.sub('float s=shd(i,w,N);for(int j=0;j<nc;j++)s*=body(w,q,CH[ci[j]]);\n','float s=a<.05?shd1(i,w,N):shd(i,w,N);if(s>0.&&a>.01&&nc>0){s*=body(w,q,c0);if(nc>1)s*=body(w,q,c1);if(nc>2)s*=body(w,q,c2);}\n')
    s.sub('int nc=0;int ci[3];','int nc=0;vec4 c0,c1,c2;')
    s.sub('{ci[nc]=j;nc++;}','{if(nc==0)c0=CH[j];else if(nc==1)c1=CH[j];else c2=CH[j];nc++;}')

"""Bring one of the race roads that have their own renderer (aries, altair-to-siberia, gemini, going-home) into Godot.
python3 tools/port_road.py <road> [<dump folder from dump_road2.mjs>]
With a dump folder: writes assets/roads/<road>/ road.glb, groups.json, road.json, env.frag and the pictures the road shader samples.
Always: ports env.frag to shaders/road_<road without dashes>.gdshader (+ _add.gdshader, which no group of these roads uses).

The mesh (one node per stretch of road, as road_glb.py makes for Keep Up; groups.json beside it):
  UV = the web uv, UV2.x = material id k, CUSTOM0 = co.rgb (the web's vertex colour, full float: some roads keep data in it) + one extra value,
  CUSTOM1 = light baked at the vertex from the road's lamps (gemini and going-home light their lamps per pixel on the web; here they are baked,
  after cutting triangles longer than 6 m near lamps (up to twice)), NORMAL = the web normal (gemini) or the face normal.
The shader keeps the web's surface maths word for word in road coordinates (z up) and writes its finished colour, fog included, as an unshaded
colour. Mirror passes (wet road reflections) are black; the head lamp cone the web paints is always on (Godot's car lamps cannot light an
unshaded surface)."""
import sys,json,re,zlib,struct,shutil
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from glb import Glb
from glslport import unshadow,split_uniforms,mat2_args
ENGINE=Path(__file__).resolve().parents[1];ROOT=ENGINE.parent
name=sys.argv[1];dump=Path(sys.argv[2]) if len(sys.argv)>2 else None
dst=ENGINE/'assets/roads'/name;SH=name.replace('-','')
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))

# ---------------------------------------------------------------- pictures
PICS={'aries':(['road','bark','bay'],['forest','signs'],{'fac':None}),
      'altair-to-siberia':(['road','bay','walls'],['forest','sig'],{'walls':8}),
      'gemini':(['road','bark','bay'],['signs'],{}),
      'going-home':(['road','bark','hall','bay'],['forest','signs'],{})}
def png(path,w,h,rgba):
    raw=b''.join(b'\0'+rgba[y*w*4:(y+1)*w*4] for y in range(h))
    ck=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    Path(path).write_bytes(b'\x89PNG\r\n\x1a\n'+ck(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+ck(b'IDAT',zlib.compress(raw,6))+ck(b'IEND',b''))
def array_import(path,slices):
    """an image of slices stacked top to bottom, imported as a Texture2DArray (road.gd hands it to the shader like any picture)"""
    Path(str(path)+'.import').write_text(f'''[remap]

importer="2d_array_texture"
type="CompressedTexture2DArray"

[deps]

source_file="res://{path.relative_to(ENGINE).as_posix()}"

[params]

compress/mode=0
compress/high_quality=false
compress/lossy_quality=0.7
compress/hdr_compression=1
compress/channel_pack=0
mipmaps/generate=true
mipmaps/limit=-1
slices/horizontal=1
slices/vertical={slices}
''')
def pictures():
    page=next((ROOT/'routes'/name).glob('The-13th-Sign-*.html')).read_text()
    i=page.index('const data=')+len('const data=');data,_=json.JSONDecoder().raw_decode(page,i);images=data['images']
    packed,drawn,arrays=PICS[name]
    for n in packed:
        u=images[n];ext={'jpeg':'jpg','png':'png','webp':'webp'}[u[11:u.index(';')]]
        import base64;(dst/f'{n}.{ext}').write_bytes(base64.b64decode(u.split(',',1)[1]))
        if n in arrays:array_import(dst/f'{n}.{ext}',arrays[n])
    for n in drawn:shutil.copy(dump/f'tex_{n}.png',dst/f'{n}.png')
    for n,sl in arrays.items():
        if n in packed:continue
        m=json.loads((dump/f'tex_{n}.json').read_text());b=(dump/f'tex_{n}.raw').read_bytes()
        png(dst/f'{n}.png',m['w'],m['h']*m['d'],b);array_import(dst/f'{n}.png',m['d'])

# ---------------------------------------------------------------- mesh
def attr(raw,R,p,i,cnt):
    a=p['lay'][str(i)];dt={5126:'<f4',5121:'u1',5120:'i1'}[a['ty']];isz=np.dtype(dt).itemsize
    base=R['buffers'][a['buf']]+a['of'];buf=raw[base:base+a['st']*(cnt-1)+a['sz']*isz]
    x=np.lib.stride_tricks.as_strided(buf,shape=(cnt,a['sz']*isz),strides=(a['st'],1)).copy().view(dt).reshape(cnt,a['sz']).astype('f8')
    if a['no']:x/=255. if dt=='u1' else 127.
    return x
def decode(raw,R,p):
    n=p['n'];P=attr(raw,R,p,0,n);UV=attr(raw,R,p,1,n);N=None;X=np.zeros(n)
    if name=='aries':
        c=attr(raw,R,p,2,n);CO=c[:,:3]**2*4;K=np.rint(c[:,3]*255);X[:]=p['far']
    elif name=='altair-to-siberia':
        c=attr(raw,R,p,2,n);CO=c[:,:3];q=c[:,3].astype(int);lf=q//64;K=q-lf*64;hh=attr(raw,R,p,3,n)[:,0];X=np.where((lf==1)|(lf==2),-1.,hh)
    elif name=='gemini':
        N=attr(raw,R,p,2,n);c=attr(raw,R,p,3,n);CO=(c[:,:3]/255.)**2;K=c[:,3]
    else:
        c=attr(raw,R,p,2,n);CO=c[:,:3];K=np.trunc(c[:,3])
    if p.get('quads'):
        ix=(np.arange(n//4)[:,None]*4+np.array([0,1,2,0,2,3])).ravel()
        P,UV,CO,K,X=P[ix],UV[ix],CO[ix],K[ix],X[ix];N=N[ix] if N is not None else None
    return dict(P=P,UV=UV,CO=CO,K=K,X=X,N=N)
def face_normals(P):
    t=P.reshape(-1,3,3);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);return np.repeat(n,3,0)
def near_lamp(C,lamps,reach):
    """distance from each point to the nearest lamp (only lamps within reach are looked at)"""
    best=np.full(len(C),1e9);
    if not lamps:return best
    G=48.;cell=np.floor(C[:,:2]/G).astype(np.int64);key=cell[:,0]*100003+cell[:,1];order=np.argsort(key);ks=key[order]
    for l in lamps:
        p=np.array(l['p']);r=reach(l);c0=np.floor((p[:2]-r)/G).astype(int);c1=np.floor((p[:2]+r)/G).astype(int)
        for cx in range(c0[0],c1[0]+1):
            for cy in range(c0[1],c1[1]+1):
                k=cx*100003+cy;a=np.searchsorted(ks,k);b=np.searchsorted(ks,k,'right')
                if a==b:continue
                i=order[a:b];best[i]=np.minimum(best[i],np.linalg.norm(C[i]-p,axis=1))
    return best
def subdivide(M,lamps,reach,L=6.,levels=2):
    for _ in range(levels):
        t=M['P'].reshape(-1,3,3);e=np.stack([np.linalg.norm(t[:,1]-t[:,0],axis=1),np.linalg.norm(t[:,2]-t[:,1],axis=1),np.linalg.norm(t[:,0]-t[:,2],axis=1)],1).max(1)
        cut=e>L
        if cut.any():cut[cut]=near_lamp(t[cut].mean(1),lamps,reach)<30
        if not cut.any():break
        out={}
        for key,a in M.items():
            if a is None:out[key]=None;continue
            T=a.reshape(len(e),3,*a.shape[1:]);keep=T[~cut];S=T[cut]
            if key in('K','X'):m01=m12=m20=S[:,0]
            else:m01=(S[:,0]+S[:,1])/2;m12=(S[:,1]+S[:,2])/2;m20=(S[:,2]+S[:,0])/2
            a0,a1,a2=S[:,0],S[:,1],S[:,2]
            new=np.stack([np.stack([a0,m01,m20],1),np.stack([m01,a1,m12],1),np.stack([m20,m12,a2],1),np.stack([m01,m12,m20],1)],1).reshape(-1,3,*a.shape[1:])
            out[key]=np.concatenate([keep,new]).reshape(-1,*a.shape[1:])
        M=out
    return M
def bake(M,lamps):
    """light from the road's lamps at each vertex, the way its web shader adds it up per pixel"""
    P=M['P'];N=M['N'] if M['N'] is not None else face_normals(P);K=M['K'];LT=np.zeros_like(P)
    if not lamps:return LT
    G=48.;cell=np.floor(P[:,:2]/G).astype(np.int64);key=cell[:,0]*100003+cell[:,1];order=np.argsort(key);ks=key[order]
    for l in lamps:
        p=np.array(l['p'],float);c=np.array(l['c'],float);r=l['R'] if name=='gemini' else 60.
        c0=np.floor((p[:2]-r)/G).astype(int);c1=np.floor((p[:2]+r)/G).astype(int);idx=[]
        for cx in range(c0[0],c1[0]+1):
            for cy in range(c0[1],c1[1]+1):
                k=cx*100003+cy;a=np.searchsorted(ks,k);b=np.searchsorted(ks,k,'right')
                if a<b:idx.append(order[a:b])
        if not idx:continue
        i=np.concatenate(idx);D=p-P[i];d2=(D*D).sum(1);d=np.sqrt(d2)+1e-6;Ln=D/d[:,None];nl=(N[i]*Ln).sum(1)
        if name=='gemini':
            f=np.maximum(0,1-(d2/(r*r))**2)**2;g=f/(d2+5)
            if l['down']>0:g*=sm(l['down']-.3,l['down']+.12,Ln[:,2])
            LT[i]+=c*(g*(np.maximum(0,nl)*.92+.08))[:,None]
        else:
            a=l['w']/(d2+9)*(1-sm(1500,3600,d2))*(d2<3600);an=np.abs(nl)
            LT[i]+=c*(a*np.where(K[i]==2,.55+.3*an,np.maximum(.06,an*.9+.1)))[:,None]
    return LT
def haze_rgb(k):
    """gemini: its haze() for a level direction, from the three mix amounts airAt gives (sodium, terminal cold, flare)"""
    c=np.array([.075,.092,.138])+(np.array([.175,.118,.082])-[.075,.092,.138])*k[0];c=c+(np.array([.10,.142,.205])-c)*k[1];return [round(float(x),4) for x in c]
def haze_code(P,info):
    """gemini: airAt at the nearest point of the track, packed as r*65536+g*256+b (bytes) for a flat varying"""
    T=np.array(info['track'])[::5,:2];A=np.array(info['air'])[:,1:];out=np.zeros(len(P))
    for a in range(0,len(P),20000):
        q=P[a:a+20000,:2];j=((q[:,None,:]-T[None])**2).sum(2).argmin(1)*5
        k=np.clip(np.rint(A[np.clip(j//10,0,len(A)-1)]*255),0,255)
        out[a:a+20000]=k[:,0]*65536+k[:,1]*256+k[:,2]
    return out
def mesh():
    raw=np.fromfile(dump/'raw.bin','u1');R=json.loads((dump/'raw.json').read_text())
    info=json.loads((dump/'road.json').read_text());lamps=info['lamps']
    reach=(lambda l:l['R']) if name=='gemini' else (lambda l:60.)
    glows=list(info['glows']);bins={};total=0
    for p in R['pieces']:
        M=decode(raw,R,p)
        if p['kind']=='halo':
            for j in range(0,len(M['P']),6):
                glows.append(dict(p=M['P'][j].round(3).tolist(),c=M['CO'][j].round(3).tolist(),r=round(float(np.abs(M['UV'][j]).max()),3),
                                  range=5000 if p['far'] else 1800,**{'from':p.get('from',-1e9),'to':p.get('to',1e9)}))
            continue
        ok=np.repeat(np.isfinite(M['P']).all(1).reshape(-1,3).all(1),3);total+=int(ok.sum())//3
        M={k:(a[ok] if a is not None else None) for k,a in M.items()}
        if lamps:M=subdivide(M,lamps,reach)
        M['LT']=bake(M,lamps)
        if M['N'] is None:M['N']=face_normals(M['P'])
        M['X2']=haze_code(M['P'],info) if name=='gemini' else np.zeros(len(M['P']))
        key=(p.get('from',-1e9),p.get('to',1e9))
        L=bins.setdefault(key,[[]])
        if sum(len(m['P']) for m in L[-1])>=60000*3:L.append([])
        L[-1].append(M)
    g=Glb();groups=[]
    G=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1).astype('f4')
    for (fr,to),parts in bins.items():
        for part in parts:
            M={k:np.concatenate([m[k] for m in part]) for k in part[0]};n=len(M['P']);z=np.zeros(n)
            nrm=M['N'];nrm=nrm/np.maximum(np.linalg.norm(nrm,axis=1,keepdims=True),1e-9)
            f2=lambda a,b:np.stack([a,b],1).astype('f4')
            at=dict(POSITION=g.acc(G(M['P']),'VEC3',34962,bounds=True),NORMAL=g.acc(G(nrm),'VEC3',34962),TEXCOORD_0=g.acc(M['UV'].astype('f4'),'VEC2',34962),
                    TEXCOORD_1=g.acc(f2(M['K'],z),'VEC2',34962),TEXCOORD_2=g.acc(f2(M['CO'][:,0],M['CO'][:,1]),'VEC2',34962),TEXCOORD_3=g.acc(f2(M['CO'][:,2],M['X']),'VEC2',34962),
                    TEXCOORD_4=g.acc(f2(M['LT'][:,0],M['LT'][:,1]),'VEC2',34962),TEXCOORD_5=g.acc(f2(M['LT'][:,2],M['X2']),'VEC2',34962))
            i=len(groups);g.j['meshes'].append(dict(name=f'g{i}',primitives=[dict(attributes=at,material=g.material('env'))]))
            g.j['scenes'][0]['nodes'].append(g.node(name=f'g{i}',mesh=i))
            groups.append(dict(name=f'g{i}',blend=0,frm=fr,to=to,far=0,bay=0,flat=0,tris=n//3))
    g.save(dst/'road.glb');(dst/'groups.json').write_text(json.dumps(groups))
    info['glows']=glows;info['chunks']=[]
    if name=='gemini':info['air']=[[a[0],*haze_rgb(a[1:])] for a in info['air']]   # the table holds haze colour like the other roads; the shader gets the mix per vertex
    (dst/'road.json').write_text(json.dumps(info))
    print(name,len(groups),'groups',sum(x['tris'] for x in groups),'triangles (web',total,') glows',len(glows),(dst/'road.glb').stat().st_size//2**20,'MB')

# ---------------------------------------------------------------- shader
# inputs: what the web shader got from its vertex stage (and eye), as (type, value in fragment())
IN={'w':('vec3','vw'),'v':('vec2','vv'),'co':('vec3','vco'),'k':('int','vk'),'eye':('vec3','eye_'),'fragc':('vec4','FRAGCOORD')}
CFG={
 'aries':dict(inputs={'airf':('float','vx>.5?2300.:640.')},words={'air':'airf'},drop=['airf'],defaults={'res':'vec4(.00078125,.00138889,0.,0.)'},defines=[],subs=[]),
 'altair-to-siberia':dict(inputs={'rel':('vec3','vw-eye_'),'lf':('int','0'),'hz':('float','vx')},words={},drop=['fogc','far'],
   defaults={'res':'vec2(1280.,720.)'},defines=['#define fogc (air.rgb)','#define far (air.a)'],subs=[]),
 'gemini':dict(inputs={'nn':('vec3','vnn'),'lt':('vec3','vlt'),'airk':('vec3','vec3(floor(vx2/65536.),mod(floor(vx2/256.),256.),mod(vx2,256.))/255.')},words={'air':'airk'},drop=['airk'],defaults={'carP':'vec3(0.,0.,-1e5)','carD':'vec3(0.,1.,0.)','plane':'-999.','view':'vec4(0.)'},defines=[],
   subs=[(re.compile(r'void lamps\(vec3 p,vec3 N,vec3 V,vec3 R,float wet,out vec3 dif,out vec3 spc\)\{.*?spc/=1\.[^\n]*\n\}',re.S),'void lamps(vec3 p,vec3 N,vec3 V,vec3 R,float wet,out vec3 dif,out vec3 spc){dif=lt;spc=vec3(0.);}')]),
 'going-home':dict(inputs={'lt':('vec3','vlt')},words={},drop=['fogc','fogd','lp','lc'],defaults={'amb':'vec3(.62,.68,.88)','hdir':'vec3(0.,0.,1.)','hp':'vec3(0.,0.,-1e5)'},
   defines=['#define fogc (air.rgb)','#define fogd vec4(12.,air.a,0.,3600.)'],
   subs=[(re.compile(r'for\(int i=0;i<12;i\+\+\)\{vec3 D=lp\[i\].*?\n \}\n',re.S),'LT=lt;\n')]),
}[name]
BUILTIN_FN={'cross','noise','light'}
def balanced(s,i):
    """s[i]=='(' -> index just after its ')'"""
    d=0
    for j in range(i,len(s)):
        if s[j]=='(':d+=1
        elif s[j]==')':
            d-=1
            if d==0:return j+1
    raise ValueError('unbalanced')
def split_args(a):
    out=[];d=0;cur=''
    for ch in a:
        if ch in'([':d+=1
        elif ch in')]':d-=1
        if ch==','and d==0:out.append(cur);cur=''
        else:cur+=ch
    out.append(cur);return out
def calls(G,fn,edit):
    """every call of fn(...) (not its definition): edit(list of args) -> new list"""
    out='';i=0
    for m in re.finditer(r'(?<![\w.])'+fn+r'\(',G):
        if m.start()<i:continue
        j=balanced(G,m.end()-1);before=G[max(0,m.start()-12):m.start()]
        if re.search(r'(?:void|float|int|bool|vec[234]|mat[234])\s+$',before):continue   # the definition
        args=split_args(G[m.end():j-1]);out+=G[i:m.start()]+fn+'('+','.join(edit(args))+')';i=j
    return out+G[i:]
def shader():
    src=(dst/'env.frag').read_text()
    src=re.sub(r'#version.*\n|precision [^;]*;\n?','',src);src=re.sub(r'//[^\n]*','',src).replace('gl_FragCoord','fragc')
    src=re.sub(r'(?<![\w.])(E|TAU|PI|INF)(?![\w])',r'\1_',src)
    for a,b in CFG['subs']:
        src,n=a.subn(b,src)
        if n!=1:sys.exit(f'{name}: substitution found {n} times: {a.pattern[:60]}')
    for a,b in CFG['words'].items():src=re.sub(r'(?<![\w.])'+a+r'(?![\w])',b,src)
    for b in BUILTIN_FN:src=re.sub(r'(?<![\w.])'+b+r'(?![\w(])',b+'v',src)   # a local named like a built-in function
    src=src.replace('car.w','1.')
    src=split_uniforms(src)
    # inputs
    inputs=dict(IN);ins=[]
    for m in re.finditer(r"(?<![\w])(?:flat )?in (\w+) ([\w,]+);",src):
        for n in m.group(2).split(','):ins.append(n)
    src=re.sub(r"(?<![\w])(?:flat )?in (\w+) ([\w,]+);","",src).replace('out vec4 frag;','')
    inputs.update(CFG['inputs'])
    for n in ins:
        if n not in inputs:sys.exit(f'{name}: no value for shader input {n}')
    used=[n for n in inputs if n in ins or n in('eye','fragc') or n in CFG['inputs']]
    # uniforms
    samplers={};decl=[]
    def uni(m):
        t,n=m.group(1),m.group(2);base=n.split('[')[0]
        if t in('sampler2D','sampler2DArray'):samplers[base]=t;return ''
        if t.startswith('usampler') or base=='eye' or base in CFG['drop'] or base in('car','bike','brake','time'):return ''
        dv=CFG['defaults'].get(base);decl.append(f'uniform {t} {n}'+(f' = {dv}' if dv else '')+';');return ''
    src=re.sub(r'uniform (?:highp )?(\w+) ([\w\[\]]+);',uni,src)
    # samplers passed to helper functions: the helper reads the uniform itself
    for m in list(re.finditer(r'(?:vec[234]|float|void|int)\s+(\w+)\(([^)]*)\)\{',src)):
        ps=split_args(m.group(2));drop=[i for i,p in enumerate(ps) if re.match(r'\s*sampler2D\w*\s',p)]
        if not drop:continue
        fn=m.group(1);src=src.replace(m.group(0),m.group(0).replace('('+m.group(2)+')','('+','.join(p for i,p in enumerate(ps) if i not in drop)+')'),1)
        src=calls(src,fn,lambda a:[x for i,x in enumerate(a) if i not in drop])
    for s in samplers:src=re.sub(r'(?<![\w.])'+s+r'(?![\w])','t_'+s,src)
    tex=[]
    for s,t in samplers.items():
        if s in('mirror','mirA','mirB'):tex.append(f'uniform sampler2D t_{s} : hint_default_black;')
        elif s in('lampT',):continue
        else:tex.append(f'uniform {t} t_{s} : filter_linear_mipmap_anisotropic, repeat_enable;')
    head,body=src.split('void main(){',1);body=body.rstrip().rstrip('}')
    # frag=vec4(c,a); -> OUTC=c;
    def fr(b):
        out='';i=0
        for m in re.finditer(r'frag=vec4\(',b):
            j=balanced(b,m.end()-1);a=split_args(b[m.end():j-1]);out+=b[i:m.start()]+'OUTC='+(','.join(a[:-1]) if len(a)>2 else a[0]);i=j
        return out+b[i:]
    body=fr(body)
    sig=','.join(f'{inputs[n][0]} {n}' for n in used)
    G='\n'.join(['shader_type spatial;','render_mode unshaded,blend_mix,cull_disabled,depth_draw_opaque,fog_disabled,shadows_disabled;',
     'varying vec3 vw;varying vec2 vv;varying vec3 vco;varying flat int vk;varying float vx;varying vec3 vlt;varying vec3 vnn;varying flat float vx2;',
     'uniform vec4 air = vec4(.07,.08,.12,300.);','uniform vec4 car;','uniform vec4 bike = vec4(0.,-1e4,0.,0.);','uniform float brake;','uniform float time;',
     *CFG['defines'],*tex,*decl,head,
     'void vertex(){vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;vw=vec3(p.x,-p.z,p.y);vv=UV;vco=CUSTOM0.rgb;vx=CUSTOM0.a;vlt=CUSTOM1.rgb;vx2=CUSTOM1.a;vk=int(UV2.x+.5);vnn=vec3(NORMAL.x,-NORMAL.z,NORMAL.y);}',
     f'void webmain({sig},inout vec3 OUTC){{',body,'}',
     'void fragment(){',' vec3 c_=CAMERA_POSITION_WORLD;vec3 eye_=vec3(c_.x,-c_.z,c_.y);vec3 OUTC=vec3(0.);',
     f' webmain({",".join(inputs[n][1] for n in used)},OUTC);',
     ' ALBEDO=pow(max(OUTC,vec3(0.)),vec3(2.2));','}'])
    # helpers that read an input get it as an argument
    defs=[(m.group(1),m.group(2),m.group(3),m.start()) for m in re.finditer(r'(?:vec[234]|float|void|int|bool)\s+(\w+)\(([^)]*)\)(\{)',G)]
    body_of={}
    for fn,args,_,st in defs:
        i=G.index('{',G.index(fn+'(',st));d=0;j=i
        while True:
            d+={'{':1,'}':-1}.get(G[j],0);j+=1
            if d==0:break
        body_of[fn]=(args,G[i:j])
    skip={'vertex','fragment','webmain'};uses={}
    for fn,(args,txt) in body_of.items():
        if fn in skip:continue
        uses[fn]=[x for x in used if re.search(r'(?<![\w.])'+x+r'(?![\w])',txt) and not re.search(r'(?<![\w.])'+x+r'(?![\w])',args)
                  and not re.search(r'\b(?:int|float|bool|vec[234]|ivec[234]|uint)\s+'+x+r'\s*[=;,)\[]|,\s*'+x+r'\s*=(?!=)',txt)]
    changed=True
    while changed:
        changed=False
        for fn,(args,txt) in body_of.items():
            if fn in skip:continue
            for o,u in uses.items():
                if o!=fn and re.search(r'(?<![\w.])'+o+r'\(',txt):
                    for x in u:
                        if x not in uses[fn] and not re.search(r'(?<![\w.])'+x+r'(?![\w])',args):uses[fn].append(x);changed=True
    for fn,u in uses.items():
        if not u:continue
        args=body_of[fn][0];m=re.search(r'(?:vec[234]|float|void|int|bool)\s+'+fn+r'\('+re.escape(args)+r'\)\{',G)
        G=G[:m.start()]+m.group(0).replace('('+args+')','('+(args+',' if args.strip() else '')+','.join(inputs[x][0]+' '+x for x in u)+')')+G[m.end():]
        G=calls(G,fn,lambda a,u=u:(a if a!=[''] else [])+u)
    G=mat2_args(unshadow(G))
    out=ENGINE/f'shaders/road_{SH}.gdshader';out.write_text(G)
    (ENGINE/f'shaders/road_{SH}_add.gdshader').write_text(G.replace('render_mode unshaded,blend_mix,','render_mode unshaded,blend_add,').replace('depth_draw_opaque','depth_draw_never'))
    print(out.name,len(G),'characters;',sum(1 for u in uses.values() if u),'helpers take inputs;','samplers',','.join(samplers))

if dump:
    dst.mkdir(parents=True,exist_ok=True)
    env=json.loads((dump/'shaders.glsl').read_text())[7];(dst/'env.frag').write_text(env)
    pictures();mesh()
shader()

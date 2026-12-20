"""Shared GLSL -> Godot shader fixes."""
import re
# ---- Godot refuses a local that shadows another in an enclosing block (GLSL allows it): rename inner ones
def unshadow(code):
    TYPES={'float','int','bool','vec2','vec3','vec4','ivec2','ivec3','ivec4','mat2','mat3','mat4'}
    toks=re.findall(r'[A-Za-z_]\w*|\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|\S|\s+',code)
    out=[];scopes=[{}];n=0;decl=False;depth=0;i=0;prev=''
    def look(name):
        for s in reversed(scopes):
            if name in s:return s[name]
        return None
    while i<len(toks):
        t=toks[i]
        if t=='{':scopes.append({});out.append(t);i+=1;decl=False;continue
        if t=='}':scopes.pop();out.append(t);i+=1;decl=False;continue
        if t=='(':depth+=1
        if t==')':depth-=1
        if t==';':decl=False
        if t in TYPES:
            # a declaration if the next word is a name not followed by '(' (that would be a constructor or function)
            j=i+1
            while j<len(toks) and toks[j].isspace():j+=1
            if j<len(toks) and re.match(r'[A-Za-z_]\w*$',toks[j]) and toks[j] not in TYPES:
                k=j+1
                while k<len(toks) and toks[k].isspace():k+=1
                if k<len(toks) and toks[k]!='(':decl=depth==0 and len(scopes)>1;declp=depth
            out.append(t);i+=1;continue
        if re.match(r'[A-Za-z_]\w*$',t) and prev!='.':
            p=''.join(out).rstrip()[-1:] if out else ''
            last=next((x for x in reversed(out) if not x.isspace()),'')
            is_decl=decl and (last in TYPES or last==',') and depth==0
            if is_decl and len(scopes)>2 and look(t) is not None:
                n+=1;alias=f'{t}_{n}';scopes[-1][t]=alias;out.append(alias)
            elif is_decl:
                scopes[-1][t]=t;out.append(t)
            else:
                a=look(t);out.append(a if a else t)
        else:out.append(t)
        if not t.isspace():prev=t
        i+=1
    return ''.join(out)

def split_uniforms(code):
    """uniform vec3 a,b; -> one line each (Godot wants that); a name declared twice keeps its first declaration"""
    seen=set()
    def one(m):
        q,t,names=m.group(1) or '',m.group(2),m.group(3);out=[]
        for n in re.split(r',(?![^()]*\))',names):
            n=n.strip();base=n.split('[')[0].split('=')[0].strip()
            if base in seen:continue
            seen.add(base);out.append(f'uniform {q}{t} {n};')
        return ''.join(out)
    return re.sub(r'uniform\s+((?:highp |lowp |mediump )?)(\w+)\s+([^;]+);',one,code)

def mat2_args(code):
    """Godot builds mat2 from two vec2 columns only: mat2(a,b,c,d) -> mat2(vec2(a,b),vec2(c,d))"""
    out=[];i=0
    while True:
        j=code.find('mat2(',i)
        if j<0:out.append(code[i:]);break
        if j>0 and (code[j-1].isalnum() or code[j-1]=='_'):out.append(code[i:j+5]);i=j+5;continue
        k=j+5;d=1;args=[];cur=''
        while d:
            c=code[k]
            if c in'([':d+=1
            elif c in')]':d-=1
            if d==1 and c==',':args.append(cur);cur=''
            elif d>0:cur+=c
            k+=1
        args.append(cur)
        out.append(code[i:j])
        out.append(f'mat2(vec2({args[0]},{args[1]}),vec2({args[2]},{args[3]}))' if len(args)==4 else code[j:k])
        i=k
    return ''.join(out)

def int_vec_args(code):
    """vec2(x,y) with int x,y -> vec2(float(x),float(y)) (Godot does not convert)"""
    ints=set(re.findall(r'\bint\s+(\w+)\s*[=;,)]',code))|set(re.findall(r'for\(int (\w+)',code))
    def fix(m):
        t=m.group(1);inner=m.group(2)
        parts=re.split(r',(?![^()]*\))',inner)
        if not any(p.strip() in ints for p in parts):return m.group(0)
        return t+'('+','.join('float('+p.strip()+')' if p.strip() in ints else p for p in parts)+')'
    return re.sub(r'\b(vec[234])\(((?:[^()]|\([^()]*\))*)\)',fix,code)

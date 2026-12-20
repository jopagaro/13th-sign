"""Export a road of the web game as plain files: python3 engine/tools/export_road.py keep-up
Writes engine/assets/roads/<name>/ (road.bin: 9 floats a vertex: position, uv, tint, baked lamp light + material id)."""
import os,subprocess,sys,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
LAUNCH=ROOT.parent/'character-work/handoff/scratch/agents/launch-gpu.mjs'
name=sys.argv[1];page=next((ROOT/'routes'/name).glob('The-13th-Sign-*.html'));out=ROOT/'engine/assets/roads'/name
s=page.read_text()
def sub(a,b):
    global s
    if s.count(a)!=1:sys.exit(f'{name}: expected once, found {s.count(a)}: {a[:60]}')
    s=s.replace(a,b)
sub('out.push({vao,n:N,','(window.__road=window.__road||[]).push({f,blend:ch.blend,from:ch.from,to:ch.to,far:ch.far,bay:ch.bay,flat:ch.flat});out.push({vao,n:N,')
sub('const pts=data.parts;','window.__images={...data.images};const pts=data.parts;')
sub('return {chunks:out,quads,','window.__lamps=lamps;return {chunks:out,quads,')
if 'if(!textures.city)texture(\'city\',cityArt())' in s:sub("if(!textures.city)texture('city',cityArt())","if(!textures.city)texture('city',window.__city=cityArt())")
i=s.index('<script');s=s[:i]+"<script>{const o=WebGL2RenderingContext.prototype.shaderSource;window.__src=[];WebGL2RenderingContext.prototype.shaderSource=function(h,t){__src.push(t);return o.call(this,h,t)}}</script>"+s[i:]
out.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as t:
    p=Path(t)/'road.html';p.write_text(s)
    r=subprocess.run(['node',LAUNCH,p,ROOT/'engine/tools/dump_road.mjs'],cwd=t,env={**os.environ,'OUT':str(out),'LIVE':'1'},timeout=400)
    if r.returncode:sys.exit(r.returncode)
for f in sorted(out.iterdir()):print(f.name,f.stat().st_size//1024,'kB')

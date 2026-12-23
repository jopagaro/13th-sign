"""Leo's page after racekit/pack.py: the big meshes go in gzipped, as altair-street and the opening do theirs.

Run it from this folder after pack.py:   python3 -B ../../racekit/pack.py && python3 -B squeeze.py

The rig (data.bin), the street cars (data.cars.bin) and the three racing cars (data.models.*.bin) are gzipped and listed in data.gz; setupRoute
(build.js) unzips them before the kit reads them. The people (data.cast) stay as they are: rider.js reads them as the page's code loads.
A page packed without this step still works (it has no data.gz); it is only bigger.
"""
from pathlib import Path
import base64,gzip,json,sys
here=Path(__file__).resolve().parent
page=here/(sys.argv[1] if len(sys.argv)>1 else 'The-13th-Sign-Leo.html')
s=page.read_text()
i=s.index('const data=')+len('const data=');d,n=json.JSONDecoder().raw_decode(s,i)
if d.get('gz'):sys.exit(f'{page.name}: already squeezed')
gz=[]
def z(o,k,path):
    v=o.get(k)
    if isinstance(v,str) and len(v)>100_000:o[k]=base64.b64encode(gzip.compress(base64.b64decode(v),9,mtime=0)).decode();gz.append(path)
z(d,'bin','bin')
if 'cars' in d:z(d['cars'],'bin','cars.bin')
for k,m in d.get('models',{}).items():z(m,'bin',f'models.{k}.bin')
d['gz']=gz
out=s[:i]+json.dumps(d,separators=(',',':'))+s[n:]
page.write_text(out)
print(page.name,len(s)//1024,'kB ->',len(out)//1024,'kB, gzipped:',' '.join(gz))

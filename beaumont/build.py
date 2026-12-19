"""Packs the evening at the Beaumont residence into one HTML file that opens straight from disk."""
import base64,gzip,json,re
from pathlib import Path
r=Path(__file__).parent;pk=r.parent/'props'/'pack';ar=r.parent/'props'/'hall'/'media'/'art';md=r/'media'
b64=lambda b:base64.b64encode(b).decode();MIME={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'}
img=lambda p:'data:'+MIME[p.suffix]+';base64,'+b64(p.read_bytes());gz=lambda b:b64(gzip.compress(b,9,mtime=0))
code=re.sub(r'/\*#([\w.]+)\*/',lambda m:(r/m.group(1)).read_text(),(r/'beaumont.js').read_text())
# only the furniture and pictures this house really uses are sent
def trim(ix,raw,vb,names):
    blob=bytearray();keep={}
    for n,e in ix['props'].items():
        if n not in names:continue
        while len(blob)%4:blob.append(0)
        e=dict(e);v=raw[e['v'][0]:e['v'][0]+e['v'][1]*vb];i=raw[e['i'][0]:e['i'][0]+e['i'][1]*2];e['v']=[len(blob),e['v'][1]];blob+=v;e['i']=[len(blob),e['i'][1]];blob+=i;keep[n]=e
    ix['props']=keep;return bytes(blob)
names=set(re.findall(r"'([\w-]+)'",code));pics={'pic_'+n for n in names}
ix=json.loads((pk/'props13.json').read_text());P=trim(ix,(pk/'props13.bin').read_bytes(),ix.get('vertex_bytes',16),names)
ax=json.loads((ar/'art13.json').read_text());A=trim(ax,(ar/'art13.bin').read_bytes(),ax.get('vertex_bytes',16),names|pics)
L=range(ix['layers']);data={'props':{'index':ix,'atlas':[img(pk/f'props13_{l}.webp') for l in L],'aux':[img(pk/f'props13_{l}x.webp') for l in L],'nrm':[img(pk/f'props13_{l}n.webp') for l in L],
 'more':[{'index':ax,'atlas':[img(ar/f'art13_{l}.webp') for l in range(ax['layers'])],'aux':[img(ar/f'art13_{l}x.webp') for l in range(ax['layers'])]}]}}
zip_={'props.bin':gz(P),'props.more.0.bin':gz(A)}
for key,k,pic in (('men','m','jpg'),('women','f','webp'),('eli','e','webp')):
    data[key]={'info':json.loads((md/f'{k}.json').read_text()),'atlas':img(md/f'{k}.{pic}')};zip_[key+'.bin']=gz((md/f'{k}.bin').read_bytes());zip_[key+'.anim']=gz((md/f'{k}.anim').read_bytes())
zip_['eli.morph']=gz((md/'e.morph').read_bytes())
boot="""(async()=>{const Z=window.ZIP,un=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
for(const k in Z){const p=k.split('.'),l=p.pop();p.reduce((o,q)=>o[q],window.DATA)[l]=await un(Z[k])}window.ZIP=null;const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s)})();"""
dump=lambda o:json.dumps(o,separators=(',',':')).replace('</','<\\/');esc=lambda t:t.replace('</script','<\\/script')
out=(r/'beaumont.html').read_text().replace('/*data*/','window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';').replace('/*code*/',esc(code)).replace('/*boot*/',boot).replace('/*licences*/',(md/'LICENSES-men.txt').read_text())
assert '/Users/' not in out;(r/'The-13th-Sign-Beaumont.html').write_text(out);print('wrote',len(out)//1024,'kB; furniture',len(ix['props']),'pictures',len(ax['props']))

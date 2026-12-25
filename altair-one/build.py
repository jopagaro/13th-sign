"""Packs Altair, the street and the club joined at their door, into one HTML file that opens straight from disk.
   python3 build.py [game root]      the root is the folder with altair/, altair-street/, systems/, audio/ and entercar/ (by default the folder above this one)"""
import gzip,base64,json,re,sys,tempfile,shutil
from pathlib import Path
r=Path(__file__).resolve().parent;root=Path(sys.argv[1]) if len(sys.argv)>1 else r.parent
sys.path.insert(0,str(r));sys.path.insert(0,str(root/'opening/people'));sys.dont_write_bytecode=True;import adapt,night
# the club's sources (altair/ is only read), and the crowd engine that also draws Eli (../opening/people)
tmp=tempfile.TemporaryDirectory();T=Path(tmp.name)/'altair';(T/'media').mkdir(parents=True)
shutil.copyfile(root/'altair/altair.js',T/'altair.js');night.crowd(T,root/'altair')
read=lambda p:((T.parent/p) if (T.parent/p).exists() else root/p).read_text()
b64=lambda b:base64.b64encode(b).decode();zb=lambda b:b64(gzip.compress(b,9,mtime=0));by=lambda p:(root/p).read_bytes()
def hud(p):
    h=read(p);css=h[h.index('<style>')+7:h.index('</style>')];body=h[h.index('<canvas id="scene"></canvas>')+28:];body=body[:body.index('<script')].strip();body=re.sub(r'</div>$','',body)          # the stage's own closing tag
    css='\n'.join(l for l in css.split('\n') if not l.startswith(('html,body','#stage','#scene')));return '<style>:host{font-family:Georgia,"Times New Roman",serif;color:#dfe4f0}'+css+'#title{display:none!important}</style>'+body
src={'club':(adapt.club,'altair/altair.html'),'street':(adapt.street,'altair-street/street.html')}
code='const SCENES={};const SCENE_HTML='+json.dumps({k:hud(v[1]) for k,v in src.items()})+';\n'+''.join(adapt.wrap(v[0](read)) for v in src.values())
# the old Eli: no longer drawn, but the club paints its crests from his picture and the street still counts in his clips
info=json.loads(read('altair-street/media/hero.json'));anim=by('altair-street/media/hero.anim');n0=len(anim)//(info['bones']*48);E=json.loads(read('entercar/media/entercar.json'))
for c in (E['in'],E['out']):info['clips'][c['clip']]=[n0+c['first'],c['frames']];info['dur'][c['clip']]=c['dur']
anim+=by('entercar/media/entercar.anim')
# the 911, the Ducati, the parked cars and Aria's red one in one buffer
blob=b'';meshes={}
for f in (root/'altair-street/media/vehicles',root/'altair-street/media/cars'):
    blob+=b'\0'*(-len(blob)%4);o=len(blob);blob+=f.with_suffix('.bin').read_bytes()
    for k,v in json.loads(f.with_suffix('.json').read_text()).items():meshes[k]={'v':[v['v'][0]+o,v['v'][1]],'i':[v['i'][0]+o,v['i'][1],v['i'][2]]}
# everybody in both scenes: one set of women, one of men (../castkit/cast.py)
def people(k):
    d=r/'cast';return {'info':json.loads((d/(k+'.json')).read_text()),'bin':zb((d/(k+'.bin')).read_bytes()),'anim':zb((d/(k+'.anim')).read_bytes()),'morph':zb((d/(k+'.morph')).read_bytes()),'atlas':'data:image/webp;base64,'+b64((d/(k+'.webp')).read_bytes())}
pack={'info':info,'bin':zb(by('altair-street/media/hero.bin')),'anim':zb(anim),'atlas':'data:image/png;base64,'+b64(by('altair-street/media/hero.png')),'women':people('f'),'men':people('m'),
      'veh':{'meshes':meshes,'bin':zb(blob)},'ecar':E,'car':zb(by('entercar/media/porsche.bin')),**night.data()}
two='writing/friday-part-two/dialogue-friday-two.js'
libs=[read(p) for p in ('audio/sound13.js','systems/sign13.js','systems/choices.js','systems/choices-friday.js','systems/friday.js','systems/saturday.js','systems/sunday.js','systems/dialogue-friday.js',two,'systems/walktalk.js','systems/favours.js','systems/interact13.js','systems/marks13.js','systems/signs.js','systems/reactions-friday.js','systems/rep13.js','systems/money13.js','systems/races13.js','systems/garage13.js','systems/phone13.js','systems/map13-paper.js','systems/moves13.js','systems/dialogue-play.js','systems/play13.js','systems/minigames/errands.js','systems/minigames/away.js','entercar/entercar.js') if (root/p).exists()]+night.libs()
if (root/'entercar/carpath_lib.py').exists():sys.path.insert(0,str(root/'entercar'));import carpath_lib;libs.insert(libs.index(read('entercar/entercar.js')),carpath_lib.lib(root))   # motion-entry: CARPATH (routes/shared/carpath.js) before entercar.js: the idling 911's shake
# (fix-night, polish 23 Dec) the school's look (../opening/look.js, unchanged) in the clubs' preset, as ../altair/build.py packs it: paint, glow, haze;
# ../altair/lookctx.js gives this page's context its own knob buffer and runs LOOK.init/LOOK.end on #scene (see there). #look=off leaves it out.
libs=['window.LOOK_SET=window.LOOK_SET||{shader:{HAZE:.12,HD:.07,HZF:.3,HAZEG:2.2,CHAR:.5},post:{paint:.45,glow:.45,thr:.75,sat:1.15,orton:.12}};',read('opening/look.js'),read('altair/lookctx.js')]+libs
page=(root/'racekit'/'carmat.js').read_text()+(r/'stage.js').read_text()+(r/'frame.js').read_text()+code+(r/'night.js').read_text()+((r/'reactions.js').read_text() if (r/'reactions.js').exists() else '')+'\n'+((root/'systems/minigames/away-altair.js').read_text() if (root/'systems/minigames/away-altair.js').exists() else '');esc=lambda s:s.replace('</script','<\\/script')
out=(r/'shell.html').read_text().replace('<!--parts-->','<script>window.PACK='+json.dumps(pack,separators=(',',':'))+';</script>'+''.join('<script>'+esc(l)+'</script>\n' for l in libs+[page])+'<script type="text/plain" id="cast-credits">\n'+night.CREDITS+'</script>\n')
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(Path(__file__).resolve().parent.parent/'systems/preload13.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/held.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js after them   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
(r/'The-13th-Sign-Altair-One.html').write_text(out);print('wrote',len(out)//1024,'kB')
if len(sys.argv)>2:Path(sys.argv[2]).write_text(page)

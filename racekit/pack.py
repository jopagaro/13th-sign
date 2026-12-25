"""Packs a race, time trial or cruise into one HTML that opens from disk.

Run it from the folder of the road:   python3 ../../racekit/pack.py      (from wt-game/routes/<name>/)
or here for Ridge Gate and the tests: python3 pack.py [pack | trial | cruise]

world.js and landmarks.js come from the current folder, everything else from the kit. Shared meshes, textures and music come from
game/media. Pictures in the road's own media/ are added as textures under their file name (or replace a shared one).
--out NAME    file name                         --skip a,b     shared textures this road never samples
--test '{..}' lay these fields over ROUTE       --cars         pack the three street cars even if ROUTE does not mention them
"""
from pathlib import Path
import json,base64,re,sys
import os
kit=Path(__file__).resolve().parent;here=Path.cwd()
root=Path(os.environ.get('RACEKIT_ROOT',kit.parent));game=root/'game'/'media';own=here/'media'
TESTS={
 'pack':{'opponents':[{'name':'Aria','kind':'car','mesh':'aria','pace':1.0,'lane':.8},{'name':'Gemma','kind':'bike','color':'teal','pace':1.0,'lane':-1.6},{'name':'Marco','kind':'car','color':'silver','pace':.985,'lane':-1.2},{'name':'Vera','kind':'bike','color':'white','pace':.99,'lane':1.7},{'name':'Dex','kind':'car','color':'yellow','pace':.97,'lane':.2}]},
 'bike':{'player':'bike','intro':False,'opponents':[{'name':'Gemma','kind':'bike','color':'teal','lane':-1.6},{'name':'Aria','kind':'car','mesh':'aria','pace':.99,'lane':1}]},
 'trial':{'mode':'timetrial','limit':52,'bonus':4,'traffic':1.4,'intro':False},
 'cruise':{'mode':'cruise','traffic':1,'intro':False,'dest':'Bay Crossing','opponents':[{'name':'Aria','kind':'car','mesh':'aria','pace':.6}]}}
args=sys.argv[1:];opt={};names=[]
while args:
 a=args.pop(0)
 if a=='--cars':opt['cars']=1
 elif a.startswith('--'):opt[a[2:]]=args.pop(0)
 else:names.append(a)
test=TESTS[names[0]] if names else json.loads(opt['test']) if 'test' in opt else None
# a road in several files lists them in files.txt, in loading order, in place of "landmarks world"
mine=(here/'files.txt').read_text().split() if (here/'files.txt').exists() else ['landmarks','world']
# pause: a story page carries the whole weekend's steps (systems/friday, saturday, sunday), so the pause menu's Missions list can go to any of them:
# the missing ones go in after the last one listed (sunday.js reads friday's data, so the order is kept)
_dy=[i for i,f in enumerate(mine) if re.search(r'systems/(friday|saturday|sunday)$',f)]
if _dy:
 _pre=mine[_dy[0]].rsplit('systems/',1)[0];_at=_dy[-1]+1
 for _d in('friday','saturday','sunday'):
  if _pre+'systems/'+_d in mine:_at=max(_at,mine.index(_pre+'systems/'+_d)+1)
  else:mine.insert(_at,_pre+'systems/'+_d);_at+=1
world='\n'.join((here/(f+'.js')).read_text() for f in mine)
head=re.search(r'const ROUTE=\{.*?\n?\};',world,re.S);head=head.group(0) if head else ''
said=head+json.dumps(test or {})
field=lambda k,d:(re.search(r"\b"+k+r"\s*:\s*(['\"])(.*?)\1",head) or [0,0,d])[2]
def b64(p):return base64.b64encode(p.read_bytes()).decode()
def find(f):return own/f if (own/f).exists() else game/f
def pic(p):
  """a picture as a data URL; a PNG over 1 MB goes in as WebP (about a fifth of the size, alpha kept), so the pages stay small"""
  if p.suffix=='.png' and p.stat().st_size>1_000_000:
    import io;from PIL import Image
    b=io.BytesIO();Image.open(p).save(b,'WEBP',quality=92,alpha_quality=100,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
  return 'data:image/'+('jpeg' if p.suffix=='.jpg' else 'png')+';base64,'+b64(p)
skip=opt.get('skip','').split(',')
if any(f.endswith('going-home/kroad') for f in mine):skip=[k for k in skip if k not in ('road','forest','bark')]   # w3-head: Keep Up's road and head (kroad.js) sample these
imgs={f.split('.')[0]:pic(find(f)) for f in 'actors.png hero.png hall.png sms.png sleep.png road.jpg bark.jpg leather.jpg forest.jpg bay.jpg academy.jpg dial.png'.split() if f.split('.')[0] not in skip}
if here!=kit and own.is_dir():
 for p in sorted(own.glob('*')):
  if p.suffix in('.jpg','.png'):imgs[p.stem]=pic(p)
# the skinned rider on the motorcycles: only for a road that says rider:true
rider=(test or {}).get('rider',bool(re.search(r'\brider\s*:\s*(true|1)\b',head)))
data={'parts':json.loads(find('parts.json').read_text()),'bin':b64(find('3d.dat')),'images':imgs,'audio':[b64(find('intro.mp3')),b64(find('music.mp3'))]}
if (here!=kit and (own/'cars.json').exists()) or 'cars' in opt or re.search(r"['\"](sedan|suv|towncar)['\"]",world+said):
 m=own if (own/'cars.json').exists() else kit/'media'
 data['cars']={'index':json.loads((m/'cars.json').read_text()),'bin':b64(m/'cars.bin')}
# articulated cars from wt-game/cars: any mesh or traffic kind in ROUTE that has name.json + name.dat there
words=set(re.findall(r"\bmesh\W+([\w-]+)",said))|set(re.findall(r"\bride\W+([\w-]+)",said))   # cars-models: ROUTE ride:'f4', the player's own motorcycle
tr=(test or {}).get('traffic')
if tr and not(isinstance(tr,dict) and 'kinds' in tr) or not tr and re.search(r'\btraffic\b',said) and not re.search(r'\bkinds\b',said):words|={'saloon','offroad','taxi'}
for k in re.findall(r"\bkinds\W*\[(.*?)\]",said,re.S):words|=set(re.findall(r"[\w-]+",k))
for w in sorted(words):
 for m in(own,root/'cars'/'media'):
  if (m/(w+'.json')).exists() and (m/(w+'.dat')).exists():data.setdefault('models',{})[w]={**json.loads((m/(w+'.json')).read_text()),'bin':b64(m/(w+'.dat'))};break
# the people (racekit/media/cast, made by castkit/race.py): riders for a road that says rider:true, drivers for one that says people:true, those at the kerb for one that says folk:true, and only those it needs
people=(test or {}).get('people',bool(re.search(r'\bpeople\s*:\s*(true|1)\b',head)))
cast=[]
if rider:cast+=['elirider']*bool(re.search(r"\bplayer\W+bike\b",said))+[n.lower() for n in re.findall(r"name\W+(\w+)\W[^{}]*?kind\W+bike\b",said)]+['vera']*bool(re.search(r"\brider\s*:\s*'Vera'",world))
if people:
 cast+=['eli']*(not re.search(r"\bplayer\W+bike\b",said))+re.findall(r"\bdriver\W+(\w+)",said)+[data['models'][w].get('who') for w in sorted(words) if w in data.get('models',{})]
 if data.get('models') and words&{'saloon','offroad','taxi'}:cast+=['man1','woman','man2']
if re.search(r'\bfolk\s*:\s*(true|1)\b',head):cast+=sorted(p.stem for p in (kit/'media'/'cast').glob('f_*.json'))   # whoever stands and walks on the pavements
# r-feel: the race's starter, one of the cast at the kerb ahead of the grid (racekit/feel.js picks the same one: the id's letters, summed)
if cast and re.search(r"\bmode\s*:\s*'race'",head) and not re.search(r'\bintro\s*:\s*(true|1)\b',head) and not re.search(r'\bstarter\s*:\s*false\b',head) and field('id','') not in('rivalry','pisces','leo'):
 _st=['f_w2','f_w4','f_w1','f_w3','f_w5','f_m3','f_m1'];cast.append(_st[sum(map(ord,field('id','')))%len(_st)])
cast=[n for n in dict.fromkeys(cast) if n and (kit/'media'/'cast'/(n+'.json')).exists()]
if cast:
 m=kit/'media'/'cast';data['people']=int(people);data['cast']={n:{'info':json.loads((m/(n+'.json')).read_text()),'bin':b64(m/(n+'.bin'))} for n in cast}
 for n in cast:imgs['c_'+n]='data:image/webp;base64,'+b64(m/(n+'.webp'))
 # the figures these people replace stay behind: their meshes (parts 32 to 71 and 76 to 93; the frames and keys of the parts are still what poses a rider) and their two pictures
 raw=find('3d.dat').read_bytes();new=bytearray()
 for i,o in enumerate(data['parts']):
  for k in('s','g'):
   if o.get(k) and (32<=i<=71 or i>=76):del o[k]
   elif o.get(k):v,n,t=o[k];o[k]=[len(new),n,t];new+=raw[v:v+18*n+2*t];new+=bytes(-len(new)%4)
 data['bin']=base64.b64encode(new).decode()
 imgs['actors']=imgs['hero']='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGOICnD7DwAD6AHwSIK9EQAAAABJRU5ErkJggg=='
js='\n'.join([(kit/'carmat.js').read_text(),(kit/'engine.js').read_text(),(kit/'modes.js').read_text(),world]+[(kit/(f+'.js')).read_text() for f in ['rider','bike','post','fx','race','feel','sound','ui','nitrous','main']])   # nitrous: racekit/nitrous.js (the shot's HUD and sound)
js=js.replace('</script','<\\/script')   # lead 24 Dec: a literal </script> in any inlined file (a comment in systems/choices.js) ended the page's script early
if test:js='const ROUTE_TEST='+json.dumps(test)+';\n'+js
title=field('title','Ridge Gate');title=re.sub(r'\s+',' ',title).title()
s=(kit/'game.html').read_text().replace('Ridge Gate',title).replace('/*game*/',js).replace('/*media*/',json.dumps(data,separators=(',',':')))
out=opt.get('out') or (('test-'+names[0]+'.html') if names else 'The-13th-Sign-'+title.replace(' ','-')+'.html')
s=s.replace('<head>','<head><script>'+(Path(__file__).resolve().parent.parent/'systems/preload13.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/held.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js (the pause menu) after them   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
_t=(here/out).with_name('.'+Path(out).name+'.%d.tmp'%__import__('os').getpid());_t.write_text(s);__import__('os').replace(_t,here/out)   # written whole, then renamed into place: a page opened mid-pack never reads half a file (lead, 23 Dec)
for f in('engine','race','main','ui','sound'):
 if here!=kit and (here/(f+'.js')).exists() and (here/(f+'.js')).read_bytes()!=(kit/(f+'.js')).read_bytes():print('note:',f+'.js in this folder is not used; the kit version is packed')
print(out,len(s)//1024,'kB','+ cars' if 'cars' in data else '',*data.get('models',{}),'+ '+' '.join(cast) if cast else '')

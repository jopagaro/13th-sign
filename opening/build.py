"""Packs the opening into one HTML file that opens straight from disk: the classroom, North Hall, Room 207 and the courtyard, joined at their doors."""
import gzip,base64,json,re,sys,io
from pathlib import Path
r=Path(__file__).resolve().parent
preview="--schoolwalk" in sys.argv
args=[arg for arg in sys.argv[1:] if arg!="--schoolwalk"]
root=Path(args[0]) if args else r.parent
sys.path.insert(0,str(root));sys.path.insert(0,str(r));import adapt,adapt2
from people.people import Pack
import os
cast = Pack(Path(os.environ.get('CAST_DIR') or r / 'people'))
read=lambda p:(root/p).read_text()
only=args[1].split(',') if len(args)>1 else ['hall','room','classroom','yard']
page=read('dorm/The-13th-Sign-North-Hall.html')
# the hall's data as its own build packed it (furniture, art, Mrs. Caldwell); the hero in it is the one every scene uses
grab=lambda a,b:page[page.index(a)+len(a):page.index(b,page.index(a))]
words=grab('<script>window.WRITING=',';window.DATA=');data=json.loads(grab(';window.DATA=',';window.ZIP='));z=json.loads(grab(';window.ZIP=',';</script><script type="text/plain"'))
atlas=data.pop('atlas');info=data.pop('info')
def hud(p):
    h=read(p);css=h[h.index('<style>')+7:h.index('</style>')];body=h[h.index('<canvas id="scene"></canvas>')+28:];body=body[:body.index('<script')]
    body=body.strip();assert body.endswith('</div></div>') or body.endswith('</div>');body=re.sub(r'</div>$','',body)          # the stage's own closing tag
    css='\n'.join(l for l in css.split('\n') if not l.startswith(('html,body','#stage','#scene')));return '<style>:host{font-family:Georgia,"Times New Roman",serif;color:#eadfc4}'+css+'#title{display:none!important}button{pointer-events:auto}</style>'+body
src={'hall':(adapt.hall,'dorm/dorm.html'),'room':(adapt.room,'room/dorm.html'),'classroom':(adapt2.classroom,'classroom/classroom.html'),'yard':(adapt2.yard,'courtyard/courtyard.html')}
if 'room' in only and (r/'sunday'/'patch.py').exists():   # Sunday morning: Pembroke's office is a second copy of Room 207's code (sunday/patch.py)
    src['office']=(adapt.room,'room/dorm.html')
    if 'office' not in only:
        only.append('office')
wing={}
if {'hall','yard'} <= set(only):
    sys.path.insert(0,str(r/'wing'))
    import adapter,parts
    src['wing']=(adapter.wing,'classroom/classroom.html')
    if 'wing' not in only:
        only.append('wing')
    description,light=parts.data(root)
    wing={'wing':description}
    z['wingLight']=light
import importlib.util
def _load(path):
    spec=importlib.util.spec_from_file_location(path.parent.name+'_'+path.stem,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
PATCHES=[_load(p) for p in (r/'backstair'/'patch.py',r/'carrow'/'patch.py',r/'sunday'/'patch.py',r/'monday'/'patch.py',r/'chapel'/'patch.py',r/'athletic'/'patch.py',r/'outbuildings'/'patch.py',r/'grounds'/'patch.py',r/'campus'/'patch.py',r/'room207'/'patch.py',r/'furnish'/'patch.py',r/'lodgegate'/'patch.py',r/'materials'/'patch.py',r/'whitcombe'/'patch.py') if p.exists()]   # chapel, athletic, outbuildings, room207: fix-school-2; grounds (school-grounds) right after outbuildings, then campus (campus-look); furnish (school-rooms) then materials (school-materials: shader strings only) LAST
def make_scene(name):
    scene = src[name][0](read)
    for patch in PATCHES:                       # other folders' changes to a scene (backstair/patch.py): a function named after the scene
        if hasattr(patch, name): getattr(patch, name)(scene)
    if cast:
        cast.scene(scene, cast.bones if name in ('classroom', 'wing') else 126)   # the wing is built from the classroom's code
        if name == 'classroom':
            cast.talk(scene)
    if name == 'office': scene.name = 'office'   # built as Room 207 (its people too), named for itself
    return adapt.wrap(scene)

code='const SCENES={};const SCENE_HTML='+json.dumps({k:hud(src[k][1]) for k in only})+';\n'+''.join(make_scene(k) for k in only)
libs=[read(p) for p in ('opening/look.js','audio/sound13.js','systems/sign13.js','systems/choices.js','systems/choices-friday.js','systems/friday.js','systems/dialogue-friday.js','systems/dialogue-friday-two.js','systems/saturday.js','systems/sunday.js','systems/favours.js','systems/interact13.js','systems/marks13.js','systems/signs.js','systems/reactions-friday.js','systems/play13.js','systems/money13.js','systems/races13.js','systems/garage13.js','systems/phone13.js','systems/map13-paper.js','systems/minigames/kit.js','systems/minigames/english.js','systems/minigames/chemistry.js','systems/minigames/art.js','systems/minigames/dodgeball.js','systems/minigames/errands.js','systems/minigames/words-todo.js','systems/minigames/weekend.js','writing/friday-afternoon/dialogue-friday-afternoon.js','writing/saturday/dialogue-saturday.js','writing/sunday/dialogue-sunday.js','props/props13.js','stealth/stealth.js','opening/lodgegate/yardguard.js','opening/lodgegate/lodgegate.js','systems/rep13.js','systems/mischief13.js','systems/fight13.js','systems/prank13.js','systems/steal13.js','stealth/kit.js','stealth/girlshouse.js','stealth/whitcombe.js','entercar/entercar.js')]   # lodgegate: fun-escape (Friday 10:50 PM, past Mr. Briggs's torch); rep13..girlshouse: mischief (fights, pranks, stealing, the girls' house; glue opening/mischief.js)
if (root/'systems'/'dialogue-play.js').exists():libs.append(read('systems/dialogue-play.js'))   # activities: play-design's words for free time, when they exist (they win over systems/minigames/words-todo.js)
# the courtyard: its cars, and getting into the 911 (../entercar): the clips go after the hero's own, as in the courtyard's own build
gz=lambda p:base64.b64encode(gzip.compress((root/p).read_bytes(),9,mtime=0)).decode()
from courtyard.daypack import day_assets
yard={'cars':{k:{'info':json.loads(read('courtyard/media/%s.json'%k)),'bin':gz('courtyard/media/%s.bin'%k)} for k in ('porsche','sedan','suv','v10','coupe','tourer')}}   # the last three: Tripp's, Charlie's and Sebastian's, on Saturday (saturday.js; courtyard/src/race_car.py)
from bike import yard_bike                      # Theo's silver motorcycle, parked in the student car park all Saturday (saturday.js carPark): the game's own superbike as Siberia has it
_bi,_bb=yard_bike(root);yard['cars']['bike']={'info':_bi,'bin':base64.b64encode(gzip.compress(_bb,9,mtime=0)).decode()}
from quadprops import quad_props               # Saturday morning on the quad: the Keep Off the Grass board in Ashby's hands, its empty post, the M6's tyre marks
for _k,(_i,_b) in quad_props().items():yard['cars'][_k]={'info':_i,'bin':base64.b64encode(gzip.compress(_b,9,mtime=0)).decode()}
sys.path.insert(0,str(r/'monday'));from gateprops import monday_props   # Monday at the gates (monday.js): Pembroke's chair and blanket, the service gate's leaves
for _k,(_i,_b) in monday_props().items():yard['cars'][_k]={'info':_i,'bin':base64.b64encode(gzip.compress(_b,9,mtime=0)).decode()}
yard['cars']['aria']={'info':json.loads(read('elysium/media/aria.json')),'bin':gz('elysium/media/aria.bin')}   # Marina's car at the gates: Aria's model in silver, as on the Elysium and observatory pages (elysium/src/bake_car.py)
_things=_load(root/'props'/'things.py')        # the things the dialogue talks about (../props/things.py): in the yard as parked 'cars', and window.THINGS for ../props/hold.js
for _k,(_i,_b) in _things.build().items():yard['cars'][_k]={'info':_i,'bin':base64.b64encode(gzip.compress(_b,9,mtime=0)).decode()}
libs+=[_things.js(),read('props/hold.js')]
if (r/'sunday'/'props.py').exists():          # Sunday morning: Vera's helmet (sunday/props.py)
    for _k,(_i,_b) in _load(r/'sunday'/'props.py').props().items():yard['cars'][_k]={'info':_i,'bin':base64.b64encode(gzip.compress(_b,9,mtime=0)).decode()}
yard.update(day_assets(root))
C=json.loads(read('entercar/media/entercar.json'));raw=(root/'courtyard/media/hero.anim').read_bytes();n0=len(raw)//(info['bones']*48);assert gzip.decompress(base64.b64decode(z['anim']))==raw
for c in (C['in'],C['out']):info['clips'][c['clip']]=[n0+c['first'],c['frames']];info['dur'][c['clip']]=c['dur']
yard.update(ecar=C,car=gz('entercar/media/porsche.bin'));z['anim']=base64.b64encode(gzip.compress(raw+(root/'entercar/media/entercar.anim').read_bytes(),9,mtime=0)).decode()
yardWords=[{'id':t['id'],'messages':t['messages']} for t in json.loads(read('writing/texts-friday-night.json'))['threads'] if t['id']=='charlie-which-one']
esc=lambda s:s.replace('</script','<\\/script')
dump=lambda o:json.dumps(o,separators=(',',':'))
people = {}
if cast:
    people = cast.data()
    libs += cast.libs()
    z.update(ebin=people['eli'].pop('bin'), emorph=people['eli'].pop('morph'),
             mbin=people['motion'].pop('bin'))
    for key in ('s', 't'):
        z[key+'bin'] = people['cast'][key].pop('bin')
        z[key+'anim'] = people['cast'][key].pop('anim')
    z.update(vbin=people['vera'].pop('bin'), vanim=people['vera'].pop('anim'))
    if cast.new:
        z.update(nbin=people['eli']['night'].pop('bin'), nmorph=people['eli']['night'].pop('morph'), eanim=people['eli'].pop('anim'), vmorph=people['vera'].pop('morph'), **{k+'morph': people['cast'][k].pop('morph') for k in ('s', 't')})
        if 'tux' in people['eli']:
            z.update(xbin=people['eli']['tux'].pop('bin'), xmorph=people['eli']['tux'].pop('morph'))   # Eli in black tie (people.js: director.tux)
        if 'open' in people['eli']:
            z.update(obin=people['eli']['open'].pop('bin'), omorph=people['eli']['open'].pop('morph'))   # the bow tie off, the collar open (people.js: director.tux===3)
    data.pop('women', None)
    z.pop('wbin', None)
    z.pop('wanim', None)
entry=(r/'main.js').read_text()+''.join((r/p).read_text() for p in ('afternoon.js','sneak.js','backstair/join.js','saturday.js','blacktie.js','satend.js','sunday.js','monday.js','chapel/join.js','athletic/join.js','reactions.js','lodgegate/escape.js','play.js','mischief.js','whitcombe/join.js','evening.js','pizza.js','economy.js','wayfind.js','chemheist.js') if (r/p).exists())   # they hook into main.js (HOOKS)
if wing:
    entry=(r/'wing'/'director.js').read_text()+entry
# Elliot is in the corridor at night too (people.py): who he is first, then the rest
hallWords=json.loads(words);el=next(t for t in json.loads(read('writing/hall-friday-night.json'))['talk'] if t['id']=='elliot');st=el['state']
hallWords['hall'].append({'id':'elliot','state':[st[1],st[0],*st[2:]],'repeat':el['repeat']})
out=(r/'shell.html').read_text().replace('<!--parts-->','<script>window.PACK='+dump({'info':info,'atlas':atlas,'hall':data,'hallWords':hallWords,'zip':z,'yard':yard,'yardWords':yardWords,**wing, **({'people': people} if people else {})})+';</script>'+''.join('<script>'+esc(l)+'</script>\n' for l in libs+[code,(r/'shell.js').read_text(),(r/'return.js').read_text(),entry]))
if cast:
    out += '<script type="text/plain" id="school-asset-credits">\n' + (r/'people/LICENSES-school.txt').read_text() + '</script>\n'
if preview or cast:
    out = re.sub(r'(?m)^[ 	]+$', '', out)
assert '/Users/' not in out
import os
output = Path(os.environ['OPENING_OUT']) if os.environ.get('OPENING_OUT') else r / ('The-13th-Sign-Schoolwalk.html' if preview else 'The-13th-Sign-Opening.html')   # OPENING_OUT: write the page elsewhere (it opens from any folder beside the game's)
out=out.replace('<head>','<head><script>'+(Path(__file__).resolve().parent.parent/'systems/preload13.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/held.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js (the pause menu) after them   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
tmp=output.with_name('.'+output.name+'.%d.tmp'%os.getpid());tmp.write_text(out);os.replace(tmp,output)   # written whole, then renamed into place: a page opened mid-build never reads half a file (fix-school-2, 23 Dec)
print('wrote', len(out)//1024, 'kB')

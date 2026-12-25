"""characters: the pictures in docs/polish/shots/characters (film.py strips, labelled and stacked).   python3 -B docs/polish/tools/characters/shots.py [part ...]"""
import sys,os,subprocess
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[4];os.chdir(R);OUT=R/'docs/polish/shots/characters';OUT.mkdir(parents=True,exist_ok=True)
TMP=Path('/private/tmp/claude-501/s/722965113166/scratchpad/ch/shots');TMP.mkdir(parents=True,exist_ok=True)
OLD=Path('/private/tmp/claude-501/s/722965113166/scratchpad/ch/before-motion/motion.js')
try:F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',15);FB=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',17)
except Exception:F=FB=ImageFont.load_default()
def strip(scene,views='side',frames=8,env={},tag=''):
    f=TMP/('%s_%s_%s%s.png'%(scene.replace(':','_'),views.replace(',','-'),frames,tag))
    subprocess.run([sys.executable,'-B','docs/polish/tools/characters/film.py',str(f),scene,'--frames',str(frames),'--views',views],check=True,capture_output=True,env={**os.environ,'SEED':'3',**env})
    im=Image.open(f);return im.crop((0,16,im.width,im.height))          # without film.py's title line
def stack(rows,title,out,lw=170,scale=1.):
    W=max(i.width for _,i in rows)+lw;H=sum(i.height for _,i in rows)+34;o=Image.new('RGB',(W,H),(250,249,245));d=ImageDraw.Draw(o);d.text((10,8),title,font=FB,fill=(30,30,30));y=34
    for lab,i in rows:
        o.paste(i,(lw,y));yy=y+10
        for line in lab.split('\n'):d.text((10,yy),line,font=F,fill=(40,40,40));yy+=19
        d.line([(0,y),(W,y)],fill=(210,205,195));y+=i.height
    if scale!=1:o=o.resize((int(W*scale),int(H*scale)),Image.LANCZOS)
    o.save(out,quality=88);print(out,o.size);return o
def pair(scene,views,frames,before_env,title,out,lab=('before','now')):
    stack([(lab[0],strip(scene,views,frames,before_env,'_b')),(lab[1],strip(scene,views,frames))],title,OUT/out)
parts=sys.argv[1:] or ['pairs','moves','wave2']
if 'pairs' in parts:
    B={'MOTION':str(OLD),'NOLOOK':'1','NONOTICE':'1'}
    pair('walkfront','front',8,B,"Eli's walk from the front, before and now: unchanged (feet under his hips, no hip sway)",'before-now-gait-front.png')
    pair('walkfront','side',8,B,"Eli's walk from the side, before and now: unchanged",'before-now-gait-side.png')
    pair('talk','front',8,B,'In a conversation: before, Eli stares ahead; now he turns his head to whoever is speaking (and no fidgets while it lasts)','before-now-talk.png')
    pair('notice','front',8,B,'Eli walks past a schoolboy standing about: before, nothing; now the boy looks up at him for a moment, then back','before-now-notice.png')
    pair('idle','front,side',9,B,'Standing still for 12 s: before, a fixed idle loop; now breathing, a small weight shift in the chest, glances (no hip movement)','before-now-idle.png')
MOVES=[('fights (Eli)',[('guard','m:guard:2'),('jab','m:jab:1.2'),('cross','m:cross:1.3'),('hook','m:hook:1.4'),('kick','m:kick:1.6'),('block','m:block:1.3'),('shove','shove'),('hitHead','m:hitHead:1.2'),('hitGut','m:hitGut:1.2'),('stagger','m:stagger:1.6'),('pratfall\n(fall, lie, get up,\ndust off)','elifall')]),
 ('two people',[('headlock\n+ noogie','headlock'),('wedgie','wedgie'),('pushInto\n(the hedge)','pushInto'),('grapple','grapple'),('pickpocket','pickpocket')]),
 ('pranks, stealing, sneaking',[('plant','plant'),('throw','throw'),('setOff','m:setOff:2'),('pickup','m:pickup:1.8'),('lockerOpen','m:lockerOpen:2.6'),('sneakTake','m:sneakTake:2.4'),('peek','peek'),('hide (wall)','m:hide:2.6'),('vault','vault')]),
 ('school',[('sitDesk + write','write'),('bench\n(chemistry)','bench'),('paint','paint'),('carry','carry'),('carryOne','m:carryOne:2.4')]),
 ('gestures',[('shrug','m:shrug:1.8'),('nod','m:nod:1.8'),('shake','m:shake:1.8'),('point','m:point:2'),('wave','m:wave:2'),('checkTime','m:checkTime:3'),('phoneOpen','m:phoneOpen:2.6'),('dust','m:dust:2'),('crossArms','m:crossArms:2.6'),('scoff','m:scoff:1.8')]),
 ('the same on a schoolboy (crowd engine)',[('guard, jab, cross,\nhit, kick','npcfight'),('shrug, crossArms,\nscoff, point','npcgest'),('pratfall','pratfall'),('hitGut','c:hitGut:1.2'),('sitDesk','c:sitDesk:2.6'),('peek','c:peek:2.2')])]
if 'moves' in parts:
    sheets=[]
    for i,(title,L) in enumerate(MOVES):
        rows=[(lab,strip(sc,'side',8)) for lab,sc in L]
        sheets.append(stack(rows,'Moves: '+title+'  (MOVES13.play(who, name), side view, start to end)',OUT/('moves-%d-%s.png'%(i+1,title.split(' (')[0].replace(' ','-').replace(',','')))))
    W=max(s.width for s in sheets);H=sum(s.height for s in sheets);o=Image.new('RGB',(W,H),(250,249,245));y=0
    for s in sheets:o.paste(s,(0,y));y+=s.height
    o=o.resize((W//2,H//2),Image.LANCZOS);o.save(OUT/'contact.jpg',quality=82);print(OUT/'contact.jpg',o.size)
if 'wave2' in parts:
    W2=Path('/private/tmp/claude-501/s/722965113166/scratchpad/ch/before-clubs')
    pair('snap180','front',10,{'MOTION':str(W2/'motion.js')},"Eli, when a page turns him round in one frame (a walk-in, a talk-to turn): before, the body snaps and the legs cross; now he turns over ~0.4 s and steps round",'before-now-snap-turn-eli.png')
    pair('npcsnap','side',10,{'NPCSTEP':str(W2/'npcstep.js')},"A club or school person set facing another way by the story: before, a snap; now a turn with a step on the spot (and a blink)",'before-now-snap-turn-npc.png')
    pair('talking','side',10,{'NOTALK':'1'},"A line of dialogue (Tripp, then Eli): before, nobody moves; now Tripp talks with his hands and ends the question in a shrug, Eli nods",'before-now-talking.png')
    stack([('lean (wall, car)\nschoolboy',strip('c:lean:3','side',8)),('lean, Eli',strip('m:lean:3','side',8)),('sitTable',strip('c:sitTable:3.5','side',8)),('sitBench',strip('c:sitBench:3.5','side',8)),('sitBed, Eli',strip('m:sitBed:3.5','side',8))],'Moves: sitting and leaning  (MOVES13.play(who, \'sitBar\' | \'sitBench\' | \'sitBed\' | \'sitTable\' | \'lean\'))',OUT/'moves-7-sit-lean.png')
if 'club' in parts or 'wave2' in parts:
    ES={'CSET':'siberia/cast/m','NPCLOOK':'marcus'};AF={'CSET':'altair-one/cast/f','NPCLOOK':'aria'}
    stack([('Siberia: jab',strip('c:jab:1.2','side',8,ES,'_sib')),('Siberia: hitHead',strip('c:hitHead:1.2','side',8,ES,'_sib')),('Siberia: pratfall',strip('c:pratfall:6','side',8,ES,'_sib')),('Siberia: sitBar',strip('c:sitBar:3','side',8,ES,'_sib')),
           ('Altair (women):\nhitHead',strip('c:hitHead:1.2','side',8,AF,'_alt')),('Altair: checkTime',strip('c:checkTime:3','side',8,AF,'_alt'))],'Moves on the clubs\' own people (new clips in their sets)',OUT/'moves-8-club-sets.png')

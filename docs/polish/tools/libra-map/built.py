exec(open('/private/tmp/claude-501/s/722965113166/scratchpad/lm/proj.py').read())
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt, matplotlib.patheffects as pe, textwrap
from PIL import ImageEnhance
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/libra-map/'
img2=ImageEnhance.Brightness(img).enhance(1.35)
halo=[pe.withStroke(linewidth=3.2,foreground='black')]
def KUat(s):
    i=int(np.argmin(abs(KUp[:,0]-s)));return KUp[i,1:4]
def HLat(m):
    i=int(np.argmin(abs(HLp[:,0]-0)));j=int(round(m/10));return np.array(lib['HL'][min(j,len(lib['HL'])-1)][1:4])
def Lib(s): return KUat(s) if s<=6215 else HLat(s-6215)
fig=plt.figure(figsize=(24,15),dpi=100);fig.patch.set_facecolor('#f4efe4')
ax=fig.add_axes([0.005,0.29,0.66,0.594]);ax.imshow(img2);ax.set_xlim(0,W);ax.set_ylim(H,0);ax.set_xticks([]);ax.set_yticks([])
def line(pts,c,lw=5,ls='-',z=6,a=1):
    q=P(pts);ax.plot(q[:,0],q[:,1],'-',color='black',lw=lw+3,alpha=.6*a,zorder=z,solid_capstyle='round');ax.plot(q[:,0],q[:,1],ls,color=c,lw=lw,zorder=z+1,alpha=a,solid_capstyle='round')
    return q
def lab(p,t,dx=0,dy=0,fs=12,c='white',ha='left',w='bold'):
    q=P([p])[0];ax.text(q[0]+dx,q[1]+dy,t,fontsize=fs,color=c,ha=ha,va='center',weight=w,path_effects=halo,zorder=20)
def num(p,n,c='#e63b2e',dx=0,dy=0):
    q=P([p])[0];ax.plot(q[0]+dx,q[1]+dy,'o',ms=25,mfc=c,mec='white',mew=2.5,zorder=21);ax.text(q[0]+dx,q[1]+dy,str(n),ha='center',va='center',fontsize=13,weight='bold',color='white',zorder=22)
# other pages' roads
a=np.array(ar['pts']);a=a[(a[:,0]>2900)&(a[:,0]<4300)];line(np.c_[a[:,1:3],np.full(len(a),-243)],'#c77dff',3,'--',4)
k=KUp[(KUp[:,0]>6215)&(KUp[:,0]<7200)];line(k[:,1:4],'#9aa7b4',4,'-',4)
h=np.array(WY['harbor']);hh=h[(h[:,0]>=150)&(h[:,0]<=1190)];line(hh[:,1:4],'#4cc9f0',3.5,':',5)
# Libra built: KU to 6215 then HL
kb=KUp[(KUp[:,0]>=4700)&(KUp[:,0]<=6215)];line(kb[:,1:4],'#ffb703',6,'-',8)
hl=HLp[np.array(lib['HL'])[:,0]<=760];line(hl,'#ffb703',6,'-',8)
hp=HLp[np.array(lib['HL'])[:,0]>=670];line(hp[np.array(lib['HL'])[np.array(lib['HL'])[:,0]>=670][:,0]<=760],'#fb5607',6,'-',9)
# labels
lab([534,4815,-200],'ASCENSION BRIDGE\n(from Ascension Head)',14,0,13)
lab([300,4880,-243],'ferry hall (clock tower)',0,-28,10.5,'#ddd',ha='center',w='normal')
lab([1000,4900,-243],"Aries' Embarcadero (sea level, under the bluff)",0,16,10.5,'#d8b4fe',ha='center',w='normal')
lab(KUat(6700),"Keep Up's road: down the\nramp into downtown",22,0,11,'#d0d8e0',w='normal')
lab(KUat(7150),'downtown: Meridian, Union, Altair',0,22,10.5,'#d0d8e0',ha='center',w='normal')
lab([369,5300,-210],'Lantern Street\n(10 PM race only)',-12,0,11,'#90e0ef',ha='right',w='normal')
lab([600,5497,-243],'Vallejo Street (race, harbor way)',0,18,10.5,'#90e0ef',ha='center',w='normal')
lab([369,5500,-243],'Lantern Foot',-8,-14,10.5,'#90e0ef',ha='right',w='normal')
lab(HLat(250),'CLIFF AVENUE  (flat: +17 m in 390 m)',0,-22,12,'#ffd166',ha='center')
lab(HLat(700),'BEAUMONT STREET',0,22,12,'#ffd166',ha='center')
lab(HLat(540),'the sweep\n(180° hairpin)',30,0,11,'#ffd166')
lab(HLat(868),'the Belvedere',-10,-16,10.5,'#ffd166',ha='right',w='normal')
lab(HLat(761),'No. 13',0,-18,12,'white',ha='center')
lab([150,5150,-180],'HARBOUR HEIGHTS',0,0,15,'#b7e4c7',ha='center')
lab([-80,5100,-243],'empty filler ground and\nloose boxes toward Elysium →',0,0,10,'#ccc',ha='center',w='normal')
# numbered marks
marks=[(1,6185,0,-30),(2,6190,-34,8),(3,6215,30,-5),(4,6400,0,30),(5,6650,0,0),(6,6745,0,0),(7,6845,0,0),(8,6887,0,0),(9,6974.5,0,0)]
for n,s,dx,dy in marks: num(Lib(s),n,dx=dx,dy=dy)
ax.text(10,885,'Top-down render of the Libra page itself (headless Chrome, 24 Dec), turned so north is up. ~1.4 km across.',fontsize=10,color='#eee',path_effects=halo)
# north arrow + scale
ax.annotate('N',xy=(1560,40),xytext=(1560,110),ha='center',fontsize=16,color='white',weight='bold',arrowprops=dict(arrowstyle='-|>',color='white',lw=2.5),path_effects=halo)
p0=P([[200,4800,-200]])[0];p1=P([[100,4800,-200]])[0];sc=abs(p1[0]-p0[0])*2
ax.plot([1360,1360+sc],[860,860],'w-',lw=4);ax.text(1360+sc/2,840,'200 m',color='white',ha='center',fontsize=11,path_effects=halo)
fig.text(.006,.955,'Libra, the drive to the Beaumonts\u2019: the route as built, after the bridge',fontsize=29,family='serif',color='#2a2418')
fig.text(.006,.905,'Orange: the page\u2019s road (Keep Up\u2019s line to Bridge Plaza, then routes/shared/heights-line.js). Red-orange: the last 90 m, where the game drives the car itself.\nGrey: Keep Up\u2019s road on into downtown. Blue dotted: the 10 PM race\u2019s streets (Lantern St, Vallejo St). Purple dashed: Aries\u2019 waterfront road.',fontsize=13,color='#4a4234')
items=[
 ('1','6185 m','Traffic going your way is deleted','Cars on the bridge ahead of you are removed from 30 m before the plaza (story.js driveStep). They vanish in view.'),
 ('2','6190 m','A race sign on a dinner drive','A big green gantry over the ramp: \u2191 THE HILL / HARBOR \u2197 (the 10 PM race\u2019s fork sign). At 7:25 it points at nothing you are doing.'),
 ('3','6215 m','The unmarked left turn','Everything says straight on: chevrons, the PORT AURELIA arch, the lit road down into the city. The route swerves left through a gap in the parapet across a dark paved plaza. No sign, no junction markings.'),
 ('4','6255\u20136645 m','Cliff Avenue goes the wrong way','390 m east along the bluff, away from the city, nearly flat. Houses on one side, the bay on the other. A blank grey block at its start.'),
 ('5','~6650 m','A lamp post in the lane','A street lamp on a stone plinth stands in the middle of the road where Cliff Avenue meets the sweep.'),
 ('6','6645\u20136845 m','The sweep turns you back','A 180\u00b0 hairpin. Plain dark boxes and blank walls above it. You end up driving back toward the bridge, 100 m north of the road you just took.'),
 ('7','6845 m','Gate piers in the road','Stone piers at the top of the sweep; the camera passes through one.'),
 ('8','6887 m','The game takes the wheel','The auto-park starts 87 m short of the house: a 33-minute time jump (7:25 \u2192 7:58) and a title card over a parked car\u2019s roof.'),
 ('9','6974.5 m','No. 13','The kerb under the awning: only ~280 m from where you left the bridge, after 760 m of road.'),
]
H_=fig.get_figheight()
exec(open('/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/pisces-map/now.py').read().split('P=np.load')[0].replace('import json, numpy as np, matplotlib; matplotlib.use(\'Agg\'); import matplotlib.pyplot as plt',''))
CLd=json.load(open(R+'map3d/data/city-lines.json'))
ia=fig.add_axes([0.672,0.655,0.12,0.30]);im2,e2=crop(-1.3,0.9,-5.5,0.35);ia.imshow(im2,extent=e2);ia.set_xlim(-1.3,0.9);ia.set_ylim(-5.5,0.35);ia.set_xticks([]);ia.set_yticks([])
rt=[r for r in CLd['routes'] if r['name']=='The drive to dinner'][0]
for pt in rt['parts']:
    q=np.array(pt['P'])[:,:2];ia.plot(q[:,0],q[:,1],'-',color='white',lw=5);ia.plot(q[:,0],q[:,1],'-',color='#fb8500',lw=3)
ia.plot([-0.75,0.25,0.25,-0.75,-0.75],[-5.3,-5.3,-4.7,-4.7,-5.3],'-',color='#e63b2e',lw=1.6)
for t,p,ha in [('Lodge Gate',(0.04,-0.15),'left'),('Blackwood Pass',(0.05,-1.3),'left'),('tunnels',(0.05,-2.9),'left'),('Ascension Head',(-0.47,-3.55),'left'),('bridge',(-0.47,-4.3),'left'),('this map',(0.27,-5.05),'left')]:
    ia.text(*p,t,fontsize=8.5,weight='bold',ha=ha,path_effects=[pe.withStroke(linewidth=2.5,foreground='white')])
fig.text(.797,.94,'The whole drive, 7:25 PM',fontsize=15,weight='bold',color='#2a2418',va='top')
fig.text(.797,.915,'\n'.join(textwrap.wrap('About 7 km, 5 minutes at the pilot\'s 25 m/s. Lodge Gate, Blackwood Pass, the two tunnels, Ascension Head and the bridge are Keep Up\'s Friday road metre for metre, and drive well (frames 1-21 of the drive sheet). Everything the user objects to is in the last 800 m, after the bridge (red box, enlarged on the left).',52)),fontsize=11.5,color='#3a3428',va='top',linespacing=1.3)
y=.62
fig.text(.675,y,'After the bridge, in metres along the drive',fontsize=18,weight='bold',color='#2a2418');y-=.5/H_
for n,m,head,body in items:
    fig.text(.675,y,n,fontsize=14,weight='bold',color='white',bbox=dict(boxstyle='circle,pad=.3',fc='#e63b2e',ec='none'),va='top')
    fig.text(.697,y,f'{m}  \u00b7  {head}',fontsize=13.5,weight='bold',color='#2a2418',va='top')
    L=textwrap.wrap(body,84);fig.text(.697,y-.27/H_,'\n'.join(L),fontsize=11,color='#3a3428',va='top',linespacing=1.25);y-=(.40+.21*len(L)+.10)/H_
fig.text(.006,.062,'\n'.join(textwrap.wrap('Joins: Keep Up\u2019s line metre for metre to 6215. At Bridge Plaza it leaves Keep Up\u2019s road; it never meets Aries\u2019 Embarcadero (31 m below the bluff), Lantern Street or downtown. The last 110 m of Beaumont Street are the street the house page (beaumont/street.js) shows out of its front door, so the walk-in joins. beaumont-street/ is an old design study (a European street running north\u2013south, the house on its west side) and matches nothing in the game.',150)),fontsize=11,color='#6b2d0e',va='top')
D2='/private/tmp/claude-501/s/722965113166/scratchpad/lm/drive/'
for i,(f,cap) in enumerate([('d06215-plaza-turn','3 · 6215 m: the route turns left into the dark gap on the left'),('d06640-sweep-in','5 · 6640 m: a lamp on a plinth in the lane'),('d06930','8 · 6930 m: the game has taken the wheel'),('out','8 · 7:58 PM card over a parked car’s roof')]):
    a2=fig.add_axes([0.005+i*0.166,0.085,0.162,0.18]);a2.imshow(Image.open(D2+f+'.png'));a2.set_xticks([]);a2.set_yticks([]);a2.set_title(cap,fontsize=10.5,loc='left',color='#2a2418')
fig.savefig(OUT+'built-route.png',dpi=100);print('ok')

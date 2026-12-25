import json,numpy as np, matplotlib.patheffects as pe, textwrap
exec(open('/private/tmp/claude-501/s/722965113166/scratchpad/pm/tools/now.py').read())
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/pisces-map/'
import os; os.makedirs(OUT,exist_ok=True)
OCEAN=np.array([99,146,177])/255
C=CL['routes']; R_=lambda n,p: np.array(C[n-1]['parts'][p]['P'])[:,:2]
halo=[pe.withStroke(linewidth=3.5,foreground='white')]
def base(title,sub,ext=(-9.4,2.1,-7.25,0.75),FH=13.5):
    fig=plt.figure(figsize=(22,FH),dpi=100); fig.patch.set_facecolor('#f4efe4')
    ax=fig.add_axes([0.01,0.02,0.64,0.85]); ax.set_facecolor(OCEAN)
    img,e=crop(-5.9,5.3,-9.7,4.55); ax.imshow(img,extent=e,alpha=.78,zorder=1)
    ax.set_xlim(ext[0],ext[1]); ax.set_ylim(ext[2],ext[3]); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    ax.plot([ext[0]+.3,ext[0]+1.3],[ext[2]+.25]*2,'k-',lw=3,zorder=9); ax.text(ext[0]+.8,ext[2]+.33,'1 km',ha='center',fontsize=12,zorder=9)
    ax.text(-7.7,-1.0,'PACIFIC OCEAN\n(beyond the approved map)',fontsize=15,color='#e8f0f6',ha='center',style='italic',zorder=2)
    fig.text(.012,.95,title,fontsize=30,family='serif',color='#2a2418'); fig.text(.012,.895,sub,fontsize=14,color='#4a4234')
    return fig,ax
def lab(ax,p,t,dx=0,dy=0,fs=12,c='#111',ha='left',w='bold'):
    ax.text(p[0]+dx,p[1]+dy,t,fontsize=fs,color=c,ha=ha,va='center',weight=w,path_effects=halo,zorder=12)
def num(ax,p,n,c):
    ax.plot(*p,'o',ms=24,mfc=c,mec='white',mew=2.5,zorder=13); ax.text(*p,str(n),ha='center',va='center',fontsize=14,weight='bold',color='white',zorder=14)
def panel(fig,title,items,y0=.86):
    H=fig.get_figheight(); fig.text(.665,y0,title,fontsize=19,weight='bold',color='#2a2418'); y=y0-.5/H
    for n,c,head,body in items:
        fig.text(.665,y,str(n),fontsize=15,weight='bold',color='white',bbox=dict(boxstyle='circle,pad=.25',fc=c,ec='none'),va='top')
        fig.text(.69,y,head,fontsize=13.5,weight='bold',color='#2a2418',va='top')
        L=textwrap.wrap(body,70); fig.text(.69,y-.28/H,'\n'.join(L),fontsize=11.5,color='#3a3428',va='top',linespacing=1.3); y-=(.43+.235*len(L)+.12)/H
    return y
P=np.load('/private/tmp/claude-501/s/722965113166/scratchpad/pm/data/pis_campus.npy'); s=P[:,0]; XY=P[:,1:3]
seg=lambda a,b: XY[(s>=a)&(s<=b)]
M=dict(top=-10792,fog=-6930,docks=-6630,shed=-4790,water=-4620,tunnel=-2870,coast=-2570,sea=350,JB=560,head=2228,tun2=2850,lodge=5880)
KC=np.load('/private/tmp/claude-501/s/722965113166/scratchpad/pm/data/ku_campus.npy')
kseg=lambda a,b,rev=False:(lambda q: q[::-1] if rev else q)(KC[(KC[:,0]>=a)&(KC[:,0]<=b)][:,1:3])

# ================= NOW vs WORLD =================
fig,ax=base('The Long Way Home now, against the approved world map',
 'Solid: where the race page really lays its road, fixed to the world by the one part it shares with it (Ascension Bridge). Dashed purple: where the story says you are.\nBackground: world-proposed-v2b (approved geography). The two only agree from the sea fog on: the Presidio shore, the bridge and Ascension Head. Everything before is out in the Pacific.')
legs=[('top','fog','#7b4a12','Conrad\u2019s road down (31 corners), 2:00'),('fog','docks','#9aa0a8','fog bank (the 1st cut)'),('docks','shed','#c0392b','the docks: the page\u2019s own Kessler St copy'),
      ('shed','water','#5a4a3a','PIER 9 shed (2nd cut)'),('water','tunnel','#e67e22','the waterfront + a stand-in Altair'),('tunnel','coast','#333333','headland tunnel (3:05 to 4:40 inside it)'),
      ('coast','sea','#1e8449','\u201cOcean Beach\u201d coast: really the Presidio shore of the strait'),('sea','JB','#9aa0a8','sea fog (4:56 to 6:05)'),('JB','head','#1f4e9c','the bridge: Keep Up\u2019s, matches the world'),
      ('head','lodge','#8e44ad','Going Home\u2019s OLD pass line')]
for a,b,c,t in legs:
    q=seg(M[a],M[b]); ax.plot(q[:,0],q[:,1],'-',color='white',lw=7,zorder=6); ax.plot(q[:,0],q[:,1],'-',color=c,lw=4,zorder=7)
# story path (dashed)
story=[R_(23,0),np.array([PL['SIBERIA']]),R_(23,1),R_(23,2)]
for q in [R_(23,0),R_(23,1),R_(23,2)]: ax.plot(q[:,0],q[:,1],'--',color='#7d3c98',lw=2.6,zorder=8,dashes=(5,3))
ga,sb=R_(23,0)[-1],PL['SIBERIA']
ax.annotate('',xy=sb,xytext=ga,arrowprops=dict(arrowstyle='->',color='#c0392b',lw=3,ls=(0,(4,3)),connectionstyle='arc3,rad=.35'),zorder=9)
lab(ax,(ga+sb)/2,'the \u201cfog bank\u201d: a 6 km jump across\nthe strait, no bridge (a cut)',-.05,-.35,13,'#b03a2e',ha='right')
# labels for page legs
P_=lambda v: XY[int(np.argmin(abs(s-v)))]
lab(ax,P_(-9800),'1  Conrad\u2019s road down + the summit:\nlaid 3\u20134 km out in the Pacific;\nthe real dome is on Blackwell\u2019s Mtn',.25,.45,12,'#7b4a12')
lab(ax,P_(-6000),'2  \u201cthe docks\u201d: in the ocean,\nnot the real Siberia/Kessler St',0,-.42,12,'#c0392b',ha='center')
lab(ax,P_(-3900),'3  \u201cthe waterfront\u201d, a black-box\nAltair: offshore of the city',-.1,-.52,12,'#d35400',ha='center')
lab(ax,P_(-2700),'tunnel',-.05,.2,11,'#333',ha='right')
lab(ax,P_(-1200),'4  \u201cOcean Beach\u201d: runs along the strait,\nthe bridge in view the whole way',0,.42,12,'#1e8449',ha='center')
lab(ax,P_(1500),'5  bridge \u2714',.1,0,12,'#1f4e9c')
lab(ax,P_(4300),'6  the pass: Going Home\u2019s old line,\nnot Keep Up\u2019s; it winds east over\nthe bay and ends 3.9 km south\nof the real Lodge Gate',-.75,.55,12,'#8e44ad',ha='right')
lab(ax,R_(23,0)[0],'dome (story start)',.08,.08,11,'#7d3c98'); lab(ax,ga,'Conrad\u2019s gatehouse',-.08,.1,11,'#7d3c98',ha='right')
lab(ax,sb,'Siberia (real)',.08,-.08,11,'#7d3c98'); lab(ax,(0,-.06),'Lodge Gate (real)',.1,.1,11,'#7d3c98')
y=panel(fig,'What is wrong, leg by leg',[
 (1,'#7b4a12','2:00  Conrad\u2019s mountain','The page drives Conrad\u2019s 31 corners down the WEST face, away from the city, toward Conrad\u2019s gatehouse. The approved way down to the city is the old state road (SE face) to Ascension Head. The summit stands alone in a sea of fog; the dome is a grey ball, not the observatory.'),
 (2,'#c0392b','2:20  fog bank \u2192 the docks','A cut: you leave the mountain on the north side and come out on Kessler Street across the strait, with no bridge. Against the no-cuts rule. The docks are this page\u2019s own copy of Kessler Street, not Scorpio/Gemini\u2019s Siberia.'),
 (3,'#e67e22','2:38  pier shed \u2192 waterfront','A second cut (12 minutes inside PIER 9). Altair is a black box on a promenade; the real Altair is on Marlowe Street downtown, beside Siberia.'),
 (4,'#1e8449','3:05\u20134:55  tunnel \u2192 \u201cOcean Beach\u201d','An hour and a half passes inside a 300 m tunnel. The coast is not the ocean beach: it is the strait shore, so Ascension Bridge is across the water for 3 km. The city side is bare gold hills (the map has the Presidio woods and the city there). This leg sits almost exactly where the approved map wants a Presidio road.'),
 (5,'#1f4e9c','6:05\u20136:40  sea fog \u2192 the bridge','Matches the world (Keep Up\u2019s bridge and Ascension Head). But looking north at dawn, the north end shows a flat black slab of land and pale cliff walls with straight edges (land edges no other race looks at).'),
 (6,'#8e44ad','6:50\u20137:20  tunnels \u2192 pass \u2192 Lodge Gate','Going Home\u2019s old pass line, not Keep Up\u2019s Friday road: the bridge stays in view below, the ground ends in hard edges, the sunrise is a white glare. The end itself (turnout short of the Lodge Gate, Monday\u2019s service gate) is fine.'),
])
fig.savefig(OUT+'route-now-vs-world.png',dpi=100); plt.close(fig)

# ================= PROPOSED =================
fig,ax=base('The Long Way Home: proposed route (needs the user\u2019s yes)',
 'One continuous drive on the current roads, no cuts. Down the old state road, south over the bridge in fog, through the real city at 3 AM, out through the Presidio\nto the strait shore at first light, back north over the bridge at dawn, up Keep Up\u2019s pass to the Lodge Gate at sunrise. Dashed = new road to draw, to the approved plan.',
 ext=(-4.6,1.4,-7.0,0.35),FH=16)
OLD=R_(21,0); BR=R_(21,1); KUC=np.array(CL['streets']['KUCITY']); AR=R_(2,0)[:59]
NEW=np.array([PL['QUAY'],(-2.62,-5.76),(-2.95,-5.75),(-3.3,-5.74),(-3.62,-5.70),(-3.86,-5.62),P_(M['tunnel'])])
NEW=np.array(NEW,float)
for _ in range(4):
    a=NEW[:-1];b=NEW[1:];NEW=np.vstack([NEW[:1],np.c_[.75*a+.25*b,.25*a+.75*b].reshape(-1,2),NEW[-1:]])
COAST=seg(M['tunnel'],-650); EMB=np.vstack([COAST[-1:],R_(2,0)[112:182]]); BRN=seg(M['JB'],M['head']); PASS=kseg(60,4872,True)
legs=[(1,'#1f4e9c',OLD,'-'),(2,'#5d6d7e',BR,'-'),(3,'#c0392b',KUC,'-'),(4,'#922b21',AR,'-'),(5,'#e67e22',NEW,'--'),(6,'#1e8449',COAST,'-'),(7,'#16a085',EMB,'-'),(8,'#2e86c1',BRN,'-'),(9,'#7d3c98',PASS,'-')]
for n,c,q,ls in legs:
    ax.plot(q[:,0],q[:,1],'-',color='white',lw=8,zorder=6); ax.plot(q[:,0],q[:,1],ls,color=c,lw=4.5,zorder=7,**({'dashes':(4,2)} if ls=='--' else {}))
    # direction arrow
    i=len(q)//2; ax.annotate('',xy=q[min(i+2,len(q)-1)],xytext=q[i],arrowprops=dict(arrowstyle='-|>',color=c,lw=2,mutation_scale=22),zorder=8)
pos={1:OLD[len(OLD)//2]+[-.22,0],2:BR[len(BR)//2]+[-.2,0],3:KUC[len(KUC)//2]+[.12,-.12],4:AR[20]+[-.2,-.02],5:NEW[len(NEW)//2]+[0,-.2],6:COAST[len(COAST)//4]+[-.1,.3],7:EMB[len(EMB)//2]+[0,.2],8:BRN[len(BRN)//2]+[.2,0],9:PASS[len(PASS)//2]+[.22,0]}
for n,c,q,ls in legs: num(ax,pos[n],n,c)
lab(ax,OLD[0],'observatory gate, 2:00',.08,.05,12); lab(ax,(0,-.06),'Lodge Gate turnout, 7:20',.08,.12,12)
lab(ax,PL['ALTAIR'],'Altair',.07,-.06,11); lab(ax,PL['SIBERIA'],'Siberia',-.07,-.06,11,ha='right'); lab(ax,PL['ORPHEUS'],'Orpheus quay',-.07,.07,11,ha='right')
lab(ax,P_(M['tunnel']),'headland tunnel',-.05,-.12,11,ha='right'); lab(ax,P_(-2200),'Coralie\u2019s beach',0,.13,10.5); lab(ax,P_(-1533),'Grant\u2019s gate',0,.13,10.5); lab(ax,P_(-700),'Alexander',0,.13,10.5)
lab(ax,BR[0],'Ascension Head',.08,0,11); lab(ax,BR[-1],'Bridge Plaza',.06,-.1,11)
panel(fig,'The route, in order',[
 (1,'#1f4e9c','2:00  Down the old state road','2.9 km, current road (Capricorn\u2019s far side / the Pisces road). From the observatory gate down the south-east face to Ascension Head. Moonlight, the city\u2019s lights across the strait, fog coming up the woods. Conrad\u2019s and Scarlett\u2019s lines stay; \u201cnineteen\u201d becomes a corner of this road.'),
 (2,'#5d6d7e','2:15  South over Ascension Bridge, in the fog bank','1.5 km, Keep Up\u2019s bridge. The fog bank is a real one now, lying on the strait: little to see but the tower lamps, which keeps the dawn crossing (8) the big view.'),
 (3,'#c0392b','2:20  Downtown to Altair','2.7 km, Keep Up\u2019s road (Friday quality). Bridge Plaza, Meridian, Union, City Hall, Marlowe Street: the real Altair and its 3 AM crowd (the waterfront\u2019s Altair beat moves here).'),
 (4,'#922b21','2:35  Kessler Street, Siberia, the docks','About 1 km, the start of Aries\u2019 road. Past Siberia\u2019s door, the cranes over CT5, Slip Road to the quay at Orpheus. Gemma and the bikes come out here.'),
 (5,'#e67e22','2:50  The harbour front (NEW road)','About 1.8 km, drawn to the approved plan: west along the inner harbour under the Presidio woods (moorings, promenade lamps, the old waterfront leg\u2019s bars) to the headland tunnel. The only new road.'),
 (6,'#1e8449','3:05  The tunnel, the Presidio beach, the cliffs','2.3 km, this page\u2019s own legs, kept where they are (they already sit on the map\u2019s Presidio shore). Coralie\u2019s fire, Grant and the dogs, Alexander\u2019s GT, first light, the bridge ahead. Rename \u201cOcean Beach\u201d; give the inland side the Presidio woods, not bare hills.'),
 (7,'#16a085','4:55  The Embarcadero in the sea fog','1.3 km, Aries\u2019 Embarcadero (current), east past the piers and the Ferry Terminal to Bridge Plaza. Replaces the last 0.9 km of the page\u2019s coast, which runs through the city blocks behind the Embarcadero.'),
 (8,'#2e86c1','6:05  North over the bridge at dawn','1.5 km, as now: Ashby\u2019s call, Owen\u2019s texts, 6:20 on the bridge, round Ascension Head.'),
 (9,'#7d3c98','6:45  Tunnels, Blackwood Pass, the Lodge Gate','About 4.9 km, Keep Up\u2019s road backwards (as the race home and Virgo), in place of Going Home\u2019s old line: Friday\u2019s redwoods, Summit Gas, the Academy gates. Vera out of the last tunnel; the sun at 7:18; the turnout short of the Lodge Gate, where Monday starts.'),
],y0=.86)
fig.text(.665,.02,'About 20 km in all (now 16.3). Crossing the bridge twice is the price of no cuts:\nonce unseen in the fog, once at dawn. Shorter option: swap legs 3\u20134 for Aries\u2019 road\nbackwards from Bridge Plaza (the Embarcadero, Harbour Avenue, the quay at Orpheus):\nabout 1.5 km shorter, but Altair and Siberia\u2019s door drop out.',fontsize=11.5,color='#6b2d0e')
fig.savefig(OUT+'proposed-route.png',dpi=100); plt.close(fig)
print('ok')

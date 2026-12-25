# pisces-build: the built Long Way Home over the approved map, in pisces-map's style. python3 map.py <line.json from line.cjs>
import sys,json,numpy as np, matplotlib.patheffects as pe, textwrap
T='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/pisces-map/'
import os; os.chdir('/private/tmp/claude-501/s/722965113166/scratchpad/pm'); exec(open(T+'now.py').read())   # now.py loads data/*.npy (pisces-map's working data)
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/pisces-build/'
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

o=json.load(open(sys.argv[1]));Q=o['pts']
LEG=[('old','#1f4e9c'),('bridge','#5d6d7e'),('town','#c0392b'),('kess','#922b21'),('harb','#e67e22'),('tunnel','#145a32'),('coast','#1e8449'),('emb','#16a085'),('back','#7d3c98')]
XY={k:np.array([[(-1-p[1])/1000,(-65-p[2])/1000] for p in Q if p[4]==k]) for k,_ in LEG}
S={k:np.array([p[0] for p in Q if p[4]==k]) for k,_ in LEG}
def at(s):p=min(Q,key=lambda p:abs(p[0]-s));return np.array([(-1-p[1])/1000,(-65-p[2])/1000])
fig,ax=base('The Long Way Home as built (pisces-build, 24 Dec)',
 'The race page\u2019s own road, every metre, over the approved world map (world-proposed-v2b). One drive, no cuts: 20.7 km from the observatory gate to the\nturnout short of the Lodge Gate. Northbound legs 8\u20139 reuse the southbound bridge in the other direction (drawn in purple over it).',
 ext=(-4.6,1.4,-7.0,0.35),FH=16)
for k,c in LEG:
    q=XY[k]
    if not len(q):continue
    ax.plot(q[:,0],q[:,1],'-',color='white',lw=8 if k!='back' else 6,zorder=6);ax.plot(q[:,0],q[:,1],'--' if k=='harb' else '-',color=c,lw=4.5 if k!='back' else 3,zorder=7 if k!='back' else 8,**({'dashes':(4,2)} if k=='harb' else {}))
    i=len(q)//2;ax.annotate('',xy=q[min(i+6,len(q)-1)],xytext=q[i],arrowprops=dict(arrowstyle='-|>',color=c,lw=2,mutation_scale=22),zorder=9)
B=o.get('marks',{})
pos=[(1,'old',[-.22,0]),(2,'bridge',[-.2,0]),(3,'town',[.14,-.1]),(4,'kess',[-.2,-.02]),(5,'harb',[0,-.2]),(6,'coast',[-.1,.28]),(7,'emb',[0,.2]),(9,'back',[.25,.0])]
for n,k,d in pos:
    q=XY[k];c=dict(LEG)[k]
    if len(q):num(ax,q[len(q)//(3 if k=='back' else 2)]+d,n,c)
lab(ax,XY['old'][0],'observatory gate 2:00',.08,.05,12);lab(ax,XY['back'][-1],'turnout short of the Lodge Gate 7:19',.08,.12,12)
lab(ax,PL['ALTAIR'],'Altair',.07,-.06,11);lab(ax,PL['SIBERIA'],'Siberia',-.07,-.06,11,ha='right');lab(ax,PL['ORPHEUS'],'Orpheus quay',-.07,.07,11,ha='right')
lab(ax,XY['tunnel'][0],'headland bore',-.05,-.12,11,ha='right');lab(ax,XY['emb'][-1],'Pier St / Front St up to Bridge Plaza',.06,-.1,10.5)
L=lambda k:(S[k].max()-S[k].min())/1000 if len(S[k]) else 0
panel(fig,'As built, in order (clock paced by distance)',[
 (1,'#1f4e9c','2:00  The old state road  %.1f km'%L('old'),'Capricorn\u2019s DOWN road from the observatory gate to Ascension Head, into the head through its 1911 bore. Conrad, Nineteen at a hairpin, Scarlett.'),
 (2,'#5d6d7e','2:28  Ascension Bridge south  %.1f km'%L('bridge'),'Keep Up\u2019s bridge (kroad, via pku.js), in a fog bank lying on the strait.'),
 (3,'#c0392b','2:50  Downtown to Altair  %.1f km'%L('town'),'Keep Up\u2019s own downtown, drawn by its own code; Altair\u2019s 3 AM crowd on its pavement. Aria, Bianca, Leonardo at the door.'),
 (4,'#922b21','3:25  Kessler Street and the docks  %.1f km'%L('kess'),'Aries\u2019 line: Siberia\u2019s door (Going Home\u2019s street()), the yards and cranes, Slip Road to the quay. Gemma and her two.'),
 (5,'#e67e22','3:45  The harbour front (NEW)  %.1f km'%L('harb'),'The approved dashed line: moorings, promenade lamps, the bars, the Presidio woods (routes/shared/harbourfront.js).'),
 (6,'#1e8449','4:35  The bore and Presidio Beach  %.1f km'%(L('tunnel')+L('coast')),'The page\u2019s own legs where they were: Coralie at twenty to five, Grant and the dogs, Alexander, first light.'),
 (7,'#16a085','4:52  The Embarcadero  %.1f km'%L('emb'),'Aries\u2019 Embarcadero in sea fog, then up Pier and Front Streets to Keep Up at Bridge Plaza (it stands 33 m above the Embarcadero).'),
 (8,'#7d3c98','6:05  North at dawn, home  %.1f km'%L('back'),'Keep Up\u2019s road backwards: Bridge Plaza, the bridge (6:20), the head, the tunnels, Blackwood Pass, Summit Gas, the Academy; Vera; the sun at 7:18.'),
],y0=.86)
fig.savefig(OUT+'map-now.png',dpi=100);plt.close(fig);print('ok')

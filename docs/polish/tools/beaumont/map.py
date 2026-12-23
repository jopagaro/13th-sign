# Audit map: Libra's road and the 10 PM race, now and proposed (docs/polish/audit-beaumont.md). python3 map.py
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle,Circle,FancyArrowPatch
from geo import *
OUT='../../shots/beaumont/'
def line_pts(start,h0,segs,z0):
    """segs: [(length, turn_degrees, grade%)]: an eased turn over the length (positive right), like route.js bends."""
    x,y=start;h=h0;z=z0;P=[(x,y,z)]
    for L,d,g in segs:
        for i in range(int(L)):
            hh=h+d*sm(0,L,i+.5);x+=sin(radians(hh));y+=cos(radians(hh));z+=g*.01;P.append((x,y,z))
        h+=d
    return P,h
# ---- proposed drive (ML): Keep Up's line to the plaza (6200), left onto Cliff Avenue, west along the bluff, the sweep up (right 180), Beaumont Street east
T0=6195;p=atK(T0)
cliff,h=line_pts((p[0],p[1]),0,[(45,-90,1.0),(430,0,2.5),(200,180,12),(165,0,0),(24,0,0),(110,0,-3)],p[2])
# marks along it (metres from the plaza)
L=lambda m:cliff[min(int(m),len(cliff)-1)]
M={'plaza':0,'cliff_w':475,'sweep_top':675,'kerb':675+163.5,'house':675+165,'T':675+165+12+95}
def plot(ax,full=True):
    ax.set_facecolor('#0b1426')
    ax.add_patch(Rectangle((-800,3000),4200,1868,color='#10264a',zorder=0))
    ax.text(1500,4700,'THE BAY',color='#4c6fa8',fontsize=11,ha='center',style='italic',clip_on=True)
    ax.add_patch(Rectangle((-800,4868),4200,2400,color='#1b2233',zorder=0))
    # south shore (headland) rough
    ax.add_patch(Rectangle((-800,3000),1500,600,color='#1d2a22',zorder=0))
    # Keep Up's yards (city.js ctyYards) and ferry hall (bridge.js briTerminal)
    for a,b,c,d in [[250,4958,508,5036],[250,5036,512,5190],[240,5190,560,5276],[560,4940,676,5071],[640,5071,1240,5090],[676,4954,1240,5071],[574,5146,674,5302]]:
        ax.add_patch(Rectangle((a,b),c-a,d-b,fill=False,ec='#5a5a48',lw=.7,ls=':',zorder=1))
    ax.add_patch(Rectangle((223,4877),156,30,color='#8a7a5a',zorder=2));ax.text(301,4855,'ferry hall',color='#c8b88a',fontsize=7,ha='center')
    k=[atK(s) for s in range(4500,9330,5)]
    ax.plot([q[0] for q in k],[q[1] for q in k],color='#d8d0b8',lw=2.2,zorder=3)
    br=[atK(s) for s in range(4880,6171,10)];ax.plot([q[0] for q in br],[q[1] for q in br],color='#e0603a',lw=4,zorder=4)
    for c in [6880,7180,7310,7440,7570,7890,8010,8130,8250,8745,9030,9160]:
        for e in (-1,1):
            a=atK(c,e*14);b=atK(c,e*130);ax.plot([a[0],b[0]],[a[1],b[1]],color='#77705f',lw=1,zorder=2)
    H,Lh,_,_=hill();ax.plot([q[0] for q in H],[q[1] for q in H],color='#c8a040',lw=1.8,zorder=3)
    # Orpheus Street (Scorpio's, right of Union at 8745, ~240 m to the quay)
    a=atK(8745,14);b=atK(8745,250);ax.plot([a[0],b[0]],[a[1],b[1]],color='#d04080',lw=2,zorder=3)
    o=atK(8745,40);ax.add_patch(Circle((o[0],o[1]),14,color='#ff5fa2',zorder=5));ax.text(o[0]+25,o[1]-10,'Orpheus',color='#ff9cc8',fontsize=8,clip_on=True)
    for s,t,dx,dy in [(6170,'bridge end (KU 6170)',25,-25),(7000,'Meridian St',20,20),(8300,'Union St',25,0),(8900,'Altair',25,0)]:
        q=atK(s);ax.text(q[0]+dx,q[1]+dy,t,color='#d8d0b8',fontsize=7,clip_on=True)
    q=H[420];ax.text(q[0]-60,q[1]-45,'Signal Hill (tram route, Libra only)',color='#e0c060',fontsize=7,clip_on=True)
fig,axs=plt.subplots(1,2,figsize=(16,8.5),dpi=110)
# ---- now
ax=axs[0];plot(ax)
ML=[atK(s) for s in range(4600,4797)];
st=[]; t=atK(4796)
# Beaumont Street now: turn left at KU 4796, west along y ~ 3541
ax.plot([529,300],[3541,3541],color='#5fe08a',lw=3,zorder=6);ax.add_patch(Circle((371.9,3541),12,color='#5fe08a',zorder=7))
ax.text(300,3480,'Beaumont St NOW (KU 4796, before the bridge)',color='#8ff0b0',fontsize=8,clip_on=True)
ax.annotate('10 PM race: over the bridge,\nfork at KU 6200 (race m 1588)',xy=(540,4300),xytext=(700,4100),color='#ffd27a',fontsize=8,arrowprops=dict(arrowstyle='->',color='#ffd27a'))
ax.set_xlim(-300,2600);ax.set_ylim(3300,6300);ax.set_aspect('equal');ax.set_title('Now: the street is on the south shore, before Ascension Bridge',color='w')
# ---- proposed
ax=axs[1];plot(ax)
ax.plot([q[0] for q in cliff[:M['sweep_top']]],[q[1] for q in cliff[:M['sweep_top']]],color='#7fd0ff',lw=2.4,zorder=6)
ax.plot([q[0] for q in cliff[M['sweep_top']:]],[q[1] for q in cliff[M['sweep_top']:]],color='#5fe08a',lw=3.2,zorder=6)
hs=L(M['house']);ax.add_patch(Circle((hs[0],hs[1]-10),11,color='#5fe08a',zorder=7));ax.text(hs[0]-40,hs[1]-45,'No. 13',color='#8ff0b0',fontsize=8,clip_on=True)
tq=L(M['T']);ax.add_patch(Circle((tq[0]+14,tq[1]),14,fill=False,ec='#5fe08a',lw=1.5,zorder=7));ax.text(tq[0]+30,tq[1]+10,'the Belvedere\n(turning circle, lookout)',color='#8ff0b0',fontsize=7,clip_on=True)
ax.plot([tq[0]-30,tq[0]-30],[tq[1],tq[1]+170],color='#5fe08a',lw=1.6,ls='--',zorder=6);ax.text(tq[0]-28,tq[1]+175,'Lantern St (14%, stepped)',color='#8ff0b0',fontsize=7,ha='center')
ax.text(L(560)[0]-210,L(560)[1]+40,'Beaumont St',color='#8ff0b0',fontsize=9,clip_on=True)
ax.text(L(250)[0]-60,L(250)[1]-28,'Cliff Avenue (bluff)',color='#a8e0ff',fontsize=8,clip_on=True)
ax.add_patch(Rectangle((-120,4930),640,330,fill=False,ec='#5fe08a',lw=1,ls='--',zorder=2));ax.text(-110,5275,'AURELIA HEIGHTS (replaces the west yards)',color='#8ff0b0',fontsize=8,clip_on=True)
p=atK(6200);ax.add_patch(Circle((p[0],p[1]),10,color='#ffffff',zorder=8));ax.text(p[0]+18,p[1]-30,'Bridge Plaza (T at KU 6195)',color='w',fontsize=8,clip_on=True)
f=atK(6255);ax.add_patch(Circle((f[0],f[1]),8,color='#ffd27a',zorder=8));ax.text(f[0]+18,f[1]+5,'fork (KU ~6255)',color='#ffd27a',fontsize=8,clip_on=True)
ax.set_xlim(-300,2600);ax.set_ylim(3300,6300);ax.set_aspect('equal');ax.set_title('Proposed: Aurelia Heights, west of the bridge\'s city end',color='w')
for a in axs:a.tick_params(colors='#888');[s.set_color('#444') for s in a.spines.values()]
fig.patch.set_facecolor('#060a14');plt.tight_layout();plt.savefig(OUT+'map-now-vs-proposed.png',facecolor=fig.get_facecolor())
# zoom on the proposed district
fig,ax=plt.subplots(figsize=(11,8),dpi=110);plot(ax)
ax.plot([q[0] for q in cliff],[q[1] for q in cliff],color='#5fe08a',lw=3,zorder=6)
for m,t,dx,dy in [(0,'plaza 0 m',10,-30),(475,'475: foot of the sweep',-10,-30),(675,'675: top of the sweep',-40,25),(M['house'],'No. 13 (kerb 838.5, door 840)',-40,-45),(M['T'],'T / Belvedere ~947',-20,25)]:
    q=L(m);ax.plot(q[0],q[1],'o',color='#ffd27a',zorder=9);ax.text(q[0]+dx,q[1]+dy,t+'  z %.0f'%q[2],color='#ffd27a',fontsize=8,clip_on=True)
ax.add_patch(Circle((hs[0],hs[1]-14),12,color='#5fe08a',zorder=7))
H,_,_,_=hill(6255);ax.plot([q[0] for q in H],[q[1] for q in H],color='#ffb040',lw=1.2,ls='--',zorder=3);ax.text(H[300][0],H[300][1]+15,'Signal Hill, moved to leave at KU 6255',color='#ffb040',fontsize=7,clip_on=True)
ax.set_xlim(-150,1100);ax.set_ylim(4700,5400);ax.set_aspect('equal');ax.set_title('Proposed Aurelia Heights: Cliff Avenue, Beaumont Street, Bridge Plaza (world metres, x east, y north)',color='w')
ax.tick_params(colors='#888');fig.patch.set_facecolor('#060a14');plt.tight_layout();plt.savefig(OUT+'map-proposed-heights.png',facecolor=fig.get_facecolor())
for k,v in M.items():
    q=L(v);print(k,v,[round(c,1) for c in q])
print('ML total to kerb (KU metres)',6200+M['kerb'])

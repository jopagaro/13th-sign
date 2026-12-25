exec(open('/private/tmp/claude-501/s/722965113166/scratchpad/lm/proj.py').read())
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt, matplotlib.patheffects as pe, textwrap
from PIL import ImageEnhance
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/libra-map/'
PR='/private/tmp/claude-501/s/722965113166/scratchpad/lm/prop/'
img2=ImageEnhance.Brightness(img).enhance(1.35)
halo=[pe.withStroke(linewidth=3.2,foreground='black')]
def KUat(s):
    i=int(np.argmin(abs(KUp[:,0]-s)));return KUp[i,1:4]
HB=np.array(WY['harbor'])
def Wat(i):
    j=int(np.argmin(abs(HB[:,0]-i)));return HB[j,1:4]
fig=plt.figure(figsize=(24,17),dpi=100);fig.patch.set_facecolor('#f4efe4')
ax=fig.add_axes([0.005,0.36,0.66,0.524]);ax.imshow(img2);ax.set_xlim(0,W);ax.set_ylim(H,0);ax.set_xticks([]);ax.set_yticks([])
def line(pts,c,lw=5,ls='-',z=6,a=1,arrow=False):
    q=P(pts);ax.plot(q[:,0],q[:,1],'-',color='black',lw=lw+3,alpha=.6*a,zorder=z,solid_capstyle='round');ax.plot(q[:,0],q[:,1],ls,color=c,lw=lw,zorder=z+1,alpha=a,solid_capstyle='round')
    if arrow:
        for k in range(len(q)//3,len(q)-2,max(4,len(q)//3)):ax.annotate('',xy=q[k+1],xytext=q[k-1],arrowprops=dict(arrowstyle='-|>',color=c,lw=2,mutation_scale=24),zorder=z+2)
    return q
def lab(p,t,dx=0,dy=0,fs=12,c='white',ha='left',w='bold'):
    q=P([p])[0];ax.text(q[0]+dx,q[1]+dy,t,fontsize=fs,color=c,ha=ha,va='center',weight=w,path_effects=halo,zorder=20)
def num(p,n,c,dx=0,dy=0):
    q=P([p])[0];ax.plot(q[0]+dx,q[1]+dy,'o',ms=27,mfc=c,mec='white',mew=2.5,zorder=21);ax.text(q[0]+dx,q[1]+dy,str(n),ha='center',va='center',fontsize=12.5,weight='bold',color='white',zorder=22)
# today's route, faint
hl=HLp[np.array(lib['HL'])[:,0]<=760];line(hl,'#ffb703',3,'--',4,.55)
lab(np.array(lib['HL'])[25][1:4],'today\u2019s loop (Cliff Avenue, the sweep):\nstays in the world, no longer the route',0,-26,10,'#ffd166',ha='center',w='normal')
# proposed
k=KUp[(KUp[:,0]>=4700)&(KUp[:,0]<=6880)];k=np.vstack([k[:,1:4],KUat(6880)]);line(k,'#06d6a0',6.5,'-',8,arrow=True)
h=HB[(HB[:,0]>=60)&(HB[:,0]<=1183)][::-1];h=np.vstack([KUat(6880),h[:,1:4]]);line(h,'#06d6a0',6.5,'-',8,arrow=True)
# marks
num(KUat(6215),'1','#118ab2',-34,0);num(KUat(6880),'2','#ef476f',0,-34);num(Wat(609),'3','#ef476f',-30,10);num(Wat(181),'4','#ef476f',-34,0);num(Wat(61),'P','#073b4c',34,0)
lab(KUat(6400),'Keep Up\u2019s ramp\ndown into downtown',24,0,11.5,'#b9fbe5')
lab(Wat(900),'Vallejo Street',0,20,12,'#b9fbe5',ha='center')
lab(Wat(400),'Lantern Street\n15 % climb, cable-car rails',14,0,11.5,'#b9fbe5')
lab(Wat(120),'Beaumont St',0,22,11.5,'#b9fbe5',ha='center')
lab(Wat(61),'No. 13',0,-24,12,'white',ha='center')
lab([534,4815,-200],'ASCENSION BRIDGE',14,0,13)
lab([150,5150,-180],'HARBOUR HEIGHTS',60,40,15,'#b7e4c7',ha='center')
lab(KUat(7150),'on to Meridian, Union, Altair',0,22,10.5,'#d0d8e0',ha='center',w='normal')
ax.annotate('N',xy=(1560,40),xytext=(1560,110),ha='center',fontsize=16,color='white',weight='bold',arrowprops=dict(arrowstyle='-|>',color='white',lw=2.5),path_effects=halo)
p0=P([[200,4800,-200]])[0];p1=P([[100,4800,-200]])[0];sc=abs(p1[0]-p0[0])*2
ax.plot([1360,1360+sc],[860,860],'w-',lw=4);ax.text(1360+sc/2,840,'200 m',color='white',ha='center',fontsize=11,path_effects=halo)
ax.text(10,885,'Base: top-down render of the Libra page as it is today, north up. Green: the proposed drive. Every street on it is already built.',fontsize=10,color='#eee',path_effects=halo)
fig.text(.006,.955,'Libra, the drive to the Beaumonts\u2019: proposed route (needs the user\u2019s yes)',fontsize=29,family='serif',color='#2a2418')
fig.text(.006,.905,'Off the bridge, straight on down into the city, left on Vallejo Street, left up Lantern Street into Harbour Heights, right at the top into Beaumont Street,\nand you park at No. 13 yourself. No new road: the city, Vallejo Street and Lantern Street are already built (Keep Up\u2019s city and the 10 PM race\u2019s streets).',fontsize=13,color='#4a4234')
for i,(f,cap) in enumerate([('p1-plaza-straight-on','1 \u00b7 Bridge Plaza: straight on'),('p5-turn-left-vallejo','2 \u00b7 left at the lights'),('p7-vallejo-west','Vallejo Street'),('p8-lantern-foot-left','3 \u00b7 Lantern Foot: left, up'),('p10-lantern-top','Lantern Street, near the top'),('p11-belvedere','4 \u00b7 the Belvedere: bay ahead, right'),('p14-pull-in','P \u00b7 No. 13 on the left')]):
    a2=fig.add_axes([0.005+(i%4)*0.166,0.19-(i//4)*0.16,0.162,0.129]);a2.imshow(Image.open(PR+f+'.png'));a2.set_xticks([]);a2.set_yticks([]);a2.set_title(cap,fontsize=10,loc='left',color='#2a2418')
fig.text(.672,.07,'Stills: cameras on today\u2019s streets in the Libra page.\nFrom Vallejo Street on, the 10 PM race was loaded, so its HUD shows.\n Lantern Foot has a blank, windowless box house (Lantern Foot still) to dress.',fontsize=10.5,color='#6b2d0e')
H_=fig.get_figheight();y=.875
fig.text(.675,y,'The drive after the bridge, turn by turn',fontsize=18,weight='bold',color='#2a2418');y-=.5/H_
items=[('1','#118ab2','Bridge Plaza (6215 m): straight on','Down Keep Up\u2019s ramp into downtown, the way the road, chevrons and PORT AURELIA arch already point. Close or plant the gap in the parapet; take the race\u2019s HILL / HARBOR gantry off the 7:25 drive. Sign over the ramp: \u2193 DOWNTOWN \u00b7 HARBOUR HEIGHTS. ~665 m.'),
 ('2','#ef476f','Vallejo Street (Keep Up 6880): LEFT','The crossroads with lights (already there). Street sign VALLEJO ST and a fingerpost \u2190 HARBOUR HEIGHTS \u00b7 BEAUMONT ST; the objective arrow and minimap turn here. ~575 m west along Vallejo (the race\u2019s harbor street, driven the other way).'),
 ('3','#ef476f','Lantern Foot: LEFT, up the hill','A T-junction: Lantern Street climbs north at 15 % with the cable-car rails. Fingerpost \u2191 HARBOUR HEIGHTS; the Heights\u2019 lit houses step up ahead. ~430 m; +63 m of climb, so the Heights read as a hill.'),
 ('4','#ef476f','The Belvedere: RIGHT','At the top the street opens on the bay and the lit bridge. Sign BEAUMONT ST \u2192. No. 13\u2019s floodlit cream front and green awning are visible on the left 110 m down.'),
 ('P','#073b4c','Park yourself at No. 13','A lit gap at the kerb under the awning, the valet in the road waving you in. The player stops the car; no auto-park, no card over a car roof. The walk starts where the car stops, on the same street the house page shows out of its front door.')]
for n,c,head,body in items:
    fig.text(.675,y,n,fontsize=13,weight='bold',color='white',bbox=dict(boxstyle='circle,pad=.32',fc=c,ec='none'),va='top')
    fig.text(.697,y,head,fontsize=13.5,weight='bold',color='#2a2418',va='top')
    L=textwrap.wrap(body,80);fig.text(.697,y-.27/H_,'\n'.join(L),fontsize=11,color='#3a3428',va='top',linespacing=1.25);y-=(.40+.21*len(L)+.13)/H_
y-=.01
fig.text(.675,y,'\n'.join(textwrap.wrap('After the plaza about 1.8 km instead of 0.76 km (the whole drive ~8 km, ~6 min). New: no road. Changed: Libra\u2019s drive line (route.js ML: Keep Up\u2019s line on to 6880, then the harbor way reversed), signs at 1\u20134, traffic allowed down into the city instead of deleted, the auto-park replaced by a stop zone, the Lantern Foot box house dressed.',92)),fontsize=11,color='#2a2418',va='top',linespacing=1.25);y-=.085
fig.text(.675,y,'One thing to decide: which way the car faces',fontsize=13.5,weight='bold',color='#9d0208',va='top');y-=.022
fig.text(.675,y,'\n'.join(textwrap.wrap('Coming this way, No. 13 is on your LEFT, so the Porsche ends up nose-east at its kerb. Today it is parked nose-west (it came up the sweep), and the 10 PM pages are built on that: the front-steps scene (steps.js), the view out of the house\u2019s front door (beaumont/street.js) and the race pull-out. Either (a) park nose-east and give the 10 PM pull-out a scripted turn in the street (recommended), or (b) keep nose-west and have the player turn round at the head of the sweep before pulling in on the right (nothing else changes, but it is a fiddly last 100 m).',92)),fontsize=11,color='#3a3428',va='top',linespacing=1.25);y-=.12
fig.text(.675,y,'Shorter alternative (one)',fontsize=13.5,weight='bold',color='#2a2418',va='top');y-=.022
fig.text(.675,y,'\n'.join(textwrap.wrap('Keep today\u2019s 760 m (left at Bridge Plaza, Cliff Avenue, the sweep, Beaumont Street) but make it read: a real junction with a sign \u2190 HARBOUR HEIGHTS \u00b7 BEAUMONT ST at the plaza, the lamp and gate pier out of the lane, the blank blocks dressed, and the player parks. No car-facing knock-on. It does not go through the city, which is what the user asked for.',92)),fontsize=11,color='#3a3428',va='top',linespacing=1.25)
fig.savefig(OUT+'proposed-route.png',dpi=100);print('ok')

# libra-build: map-now.png, the drive to dinner as built (routes/libra/drive.js DRV.L), on libra-map's aerial and projection (north up as on its map)
# python3 map_now.py <drvline.json from ev.mjs> <out.png>
import sys,json;exec(open('/private/tmp/claude-501/s/722965113166/scratchpad/lm/proj.py').read())
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt, matplotlib.patheffects as pe
from PIL import ImageEnhance
raw=open(sys.argv[1]).read();D=json.loads(raw[:raw.rindex('}')+1])
T=np.array(D['T']);sp=D['spot'];T=T[:int(np.argmin(np.hypot(T[:,0]-sp[0],T[:,1]-sp[1]-3.9)))+1];img2=ImageEnhance.Brightness(img).enhance(1.35);halo=[pe.withStroke(linewidth=3.2,foreground='black')]
fig=plt.figure(figsize=(16,9),dpi=100);ax=fig.add_axes([0,0,1,1]);ax.imshow(img2);ax.set_xlim(0,W);ax.set_ylim(H,0);ax.set_xticks([]);ax.set_yticks([])
q=P(T);ax.plot(q[:,0],q[:,1],'-',color='black',lw=9,alpha=.6,solid_capstyle='round');ax.plot(q[:,0],q[:,1],'-',color='#06d6a0',lw=6,solid_capstyle='round')
for k in range(8,len(q)-3,22):ax.annotate('',xy=q[k+2],xytext=q[k],arrowprops=dict(arrowstyle='-|>',color='#06d6a0',lw=2,mutation_scale=26))
def lab(p,t,dx=0,dy=0,fs=13,c='white',ha='left'):
    u=P([p])[0];ax.text(u[0]+dx,u[1]+dy,t,fontsize=fs,color=c,ha=ha,va='center',weight='bold',path_effects=halo,zorder=20)
def num(p,n,c='#e63b2e',dx=0,dy=0):
    u=P([p])[0];ax.plot(u[0]+dx,u[1]+dy,'o',ms=26,mfc=c,mec='white',mew=2.5,zorder=21);ax.text(u[0]+dx,u[1]+dy,str(n),ha='center',va='center',fontsize=13,weight='bold',color='white',zorder=22)
M=D['marks'];num(D['plaza'],1);lab(D['plaza'],'Bridge Plaza: straight on down the ramp\n(\u2193 DOWNTOWN \u00b7 HARBOUR HEIGHTS)',22,0)
num(M['J0'],2);lab(M['J0'],'Vallejo St crossroads: LEFT',22,0)
num(M['FOOT'],3);lab(M['FOOT'],'Lantern Foot: LEFT, up the hill',22,18)
num(M['BEL'],4);lab(M['BEL'],'The Belvedere: RIGHT\ninto Beaumont St',-24,-6,ha='right')
num(D['spot'],5,'#2a9d55');lab(D['spot'],'No. 13: he parks it himself,\nnose east, under the awning',22,40)
ax.text(20,30,'The drive to dinner, as built (24 Dec): Keep Up\u2019s road to Bridge Plaza, then downtown, Vallejo St, Lantern St, Beaumont St',fontsize=14,weight='bold',color='white',path_effects=halo)
ax.text(W-40,60,'N\n\u2191',fontsize=18,weight='bold',color='white',ha='center',path_effects=halo)
fig.savefig(sys.argv[2],dpi=100);print('wrote',sys.argv[2])

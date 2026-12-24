# friday-siberia: the drive to Siberia, old (98e8f65) against now, over the 3D world map's city, top-down.
#   python3 drawmap.py <bg.png> <out.png>      (bg: mapshot.mjs top-down still, centre (-1300,-6650), 0.6 px/m, 2400x2700)
import sys, math, numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import patheffects as pe
from PIL import Image
from geo import old, new, OLD_MAP, at, head

BG, OUT = sys.argv[1], sys.argv[2]
BGW = sys.argv[3] if len(sys.argv) > 3 else None
F, CX, CY, W, H = 0.6, -1300, -6650, 2400, 2700
X0, X1, Y0, Y1 = CX - W / 2 / F, CX + W / 2 / F, CY - H / 2 / F, CY + H / 2 / F
im = np.asarray(Image.open(BG).convert('RGB')).astype(float) / 255
im[:120, :360] = im[:120, 380:740]          # cover the map page's own title
im = im * .72 + .28                                          # lighten so the two lines read
XC0, XC1, YC0, YC1 = -3150, 450, -8800, -4380                # the part of the frame shown
OLDC, NEWC, INK = '#d9480f', '#1c4fd8', '#222222'
halo = [pe.withStroke(linewidth=5, foreground='white')]
halo2 = [pe.withStroke(linewidth=3.5, foreground='white')]

fig = plt.figure(figsize=(32, 25.5), dpi=100)
ax = fig.add_axes([0.01, 0.01, 0.66, 0.92])
ax.imshow(im, extent=[X0, X1, Y0, Y1], origin='upper', interpolation='lanczos')
ax.set_xlim(XC0, XC1); ax.set_ylim(YC0, YC1); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
for s_ in ax.spines.values(): s_.set_color('#555'); s_.set_linewidth(1.5)

def seg(a, lo, hi): m = (a[:, 0] >= lo) & (a[:, 0] <= hi); return a[m]
OLDDOOR, NEWDOOR, START = 2941, 4490, -250
o = seg(OLD_MAP, START, OLDDOOR); n = seg(new, START, NEWDOOR)
ax.plot(o[:, 1], o[:, 2], color='white', lw=11, solid_capstyle='round', zorder=3)
ax.plot(o[:, 1], o[:, 2], color=OLDC, lw=6.5, ls=(0, (2.2, 1.2)), zorder=4)
ax.plot(n[:, 1], n[:, 2], color='white', lw=11, solid_capstyle='round', zorder=3)
ax.plot(n[:, 1], n[:, 2], color=NEWC, lw=6.5, zorder=4)

def arrow(a, s, c):
    p, q = at(a, s), at(a, s + 12)
    ax.annotate('', xy=q, xytext=p, arrowprops=dict(arrowstyle='-|>,head_length=1.1,head_width=.7', color=c, lw=0), zorder=6)
for s in (450, 1250, 2150): arrow(OLD_MAP, s, OLDC)
for s in (300, 1000, 2600, 3400, 4120): arrow(new, s, NEWC)

def km(a, c, total, side):
    for k in range(1, int(total // 1000) + 1):
        p = at(a, START + 1000 * k)
        ax.plot(*p, 'o', ms=27, mfc='white', mec=c, mew=3.5, zorder=7)
        ax.text(*p, f'{k}', color=c, fontsize=19, fontweight='bold', ha='center', va='center', zorder=8)
km(OLD_MAP, OLDC, OLDDOOR - START, 1); km(new, NEWC, NEWDOOR - START, 1)

def place(a, s, text, c, dx, dy, ha='left', dot=True, size=18, weight='normal', style='normal'):
    p = at(a, s) if a is not None else np.array(s)
    if dot: ax.plot(*p, 'o', ms=10, mfc=c, mec='white', mew=2, zorder=9)
    ax.annotate(text, p, (dx, dy), textcoords='offset points', ha=ha, va='center', color=c, fontsize=size, fontweight=weight, fontstyle=style, path_effects=halo, zorder=10)

from geo import ku
kk = ku[(ku[:, 0] >= 4700) & (ku[:, 0] <= 8900)]
ax.plot(kk[:, 1], kk[:, 2], color='#555', lw=4, alpha=.75, zorder=2)
ax.annotate("Keep Up's road into town\n(ends at Altair)", at(ku, 7450), (16, 0), textcoords='offset points', fontsize=15, color='#444', fontstyle='italic', path_effects=halo, zorder=10)
# today's drive (blue)
place(new, START, 'START  the Long Pier\'s freight shed\n(Aries ends here)', NEWC, -16, 10, ha='right', weight='bold')
place(new, 30, 'the quay', NEWC, 14, -4, size=16)
place(new, 330, 'the waterfront', NEWC, 0, 22, ha='center', dot=False, size=16)
place(new, 640, 'under Ascension Bridge', NEWC, -14, 26, ha='right', size=16)
place(new, 1060, 'Ramp Street\n(plain shop rows)', NEWC, 16, 0, size=16)
place(new, 1394, 'CHINATOWN GATE\n(at 1.6 km)', '#b40000', 18, 0, weight='bold')
place(new, 1550, 'Lantern Row, the\nChinese quarter', NEWC, 16, -6, dot=False, size=16)
place(new, 2000, 'the Old Quarter\n(Lux cinema, diner)', NEWC, 16, 0, size=16)
place(new, 2700, 'Broadway (shops)', NEWC, 0, -24, ha='center', size=16)
place(new, 3330, 'Canal Street (shops)', NEWC, 20, -26, size=16)
place(new, 3700, 'canal drawbridge', NEWC, 4, 34, ha='center', size=16)
place(new, 4040, 'Warehouse Row', NEWC, 22, -16, size=16)
place(new, 4260, 'container docks', NEWC, 20, -22, size=16)
place(new, NEWDOOR, 'SIBERIA\n(Kessler Street)', NEWC, -20, 24, ha='right', weight='bold')

# the old drive (orange), as the approved map v2b set it down
place(OLD_MAP, START, 'OLD START  a "pier shed" standing\non Marlowe Street, where Altair is', OLDC, 70, 62, weight='bold')
ax.annotate('', at(OLD_MAP, START), (68, 52), textcoords='offset points', arrowprops=dict(arrowstyle='-', color=OLDC, lw=2), zorder=9)
place(OLD_MAP, 345, 'Financial District\n(theatre, bank, fountain, streetcar)', OLDC, -18, -10, ha='right', size=16)
place(OLD_MAP, 964, 'CHINATOWN GATE\n(at 1.2 km)', '#b40000', 18, 6, weight='bold')
place(OLD_MAP, 1110, 'Lantern Row, the Chinese quarter', OLDC, 18, -8, dot=False, size=16)
place(OLD_MAP, 1330, 'the Old Quarter', OLDC, 18, 0, size=16)
place(OLD_MAP, 1700, 'under the freeway\n(car parks, containers)', OLDC, 20, 0, size=16)
place(OLD_MAP, 1876, 'canal drawbridge', OLDC, -18, 0, ha='right', size=16)
place(OLD_MAP, 2300, 'Warehouse Row', OLDC, -18, 0, ha='right', size=16)
place(OLD_MAP, 2700, 'container docks\n(stacks on both sides)', OLDC, 22, 18, size=16)
place(OLD_MAP, OLDDOOR, 'OLD SIBERIA  its own street,\n2.3 km from the map\'s Siberia', OLDC, 22, -22, weight='bold')

# the approved map's places (ink)
P = {'ALTAIR': (-2267, -6220), 'Orpheus': (-2322, -6004), 'City Hall': (-2041, -5922), 'Ascension Bridge': (-534, -4700),
     'the Long Pier': (72, -4640), 'Ferry Terminal': (-1120, -4980), 'Container Terminal 5': (-2796, -6684),
     'North Yard': (-2854, -7229), 'Coal Road': (-2504, -7383), 'Little Italy': (-312, -5946)}
for k, p in P.items():
    if k in ('Ascension Bridge', 'the Long Pier'): continue
    ax.plot(*p, 's', ms=10, mfc=INK, mec='white', mew=1.5, zorder=9)
off = {'ALTAIR': (16, 8, 'left'), 'Orpheus': (-14, 10, 'right'), 'City Hall': (14, -10, 'left'), 'Ferry Terminal': (0, -20, 'center'),
       'Container Terminal 5': (-12, -18, 'right'), 'North Yard': (-14, 0, 'right'), 'Coal Road': (-14, -8, 'right'), 'Little Italy': (14, 0, 'left')}
for k, (dx, dy, ha) in off.items():
    ax.annotate(k, P[k], (dx, dy), textcoords='offset points', ha=ha, va='center', fontsize=17, color=INK, fontweight='bold' if k == 'ALTAIR' else 'normal', path_effects=halo, zorder=10)
area = lambda xy, t, sz=26, c='#2a4f6e', st='italic': ax.text(*xy, t, fontsize=sz, color=c, fontstyle=st, ha='center', va='center', path_effects=halo2, zorder=5)
area((-1500, -4560), 'THE  STRAIT', 30)
area((-2900, -6050), 'the inner\nharbour', 22)
area((-1620, -5480), 'DOWNTOWN', 30, '#334', 'normal')
area((-1100, -8250), 'PORT  AURELIA', 34, '#554', 'normal')
area((-2730, -7550), 'the docks', 22, '#554')
ax.annotate('Ascension Bridge\n(to the mountain)', (-575, -4520), (0, 0), textcoords='offset points', ha='right', fontsize=18, color='#8a1f11', fontweight='bold', path_effects=halo, zorder=10)
ax.annotate('the Long Pier', (85, -4440), (0, 0), textcoords='offset points', ha='center', fontsize=17, color=INK, path_effects=halo, zorder=10)

# north arrow (on a card that also hides the map page's own title) and scale
ax.add_patch(plt.Rectangle((-3150, -4810), 430, 430, fc='white', ec='#888', lw=1.5, alpha=.92, zorder=9))
ax.annotate('', xy=(-2950, -4520), xytext=(-2950, -4760), arrowprops=dict(arrowstyle='-|>,head_length=1.6,head_width=.9', color=INK, lw=4), zorder=10)
ax.text(-2950, -4450, 'N', fontsize=30, fontweight='bold', ha='center', va='center', color=INK, path_effects=halo, zorder=10)
ax.plot([-700, 300], [-8680, -8680], color=INK, lw=6, solid_capstyle='butt', zorder=10)
for x_ in (-700, -200, 300): ax.plot([x_, x_], [-8700, -8650], color=INK, lw=3, zorder=10)
ax.text(-200, -8620, '0          500 m          1 km', fontsize=17, ha='center', color=INK, path_effects=halo, zorder=10)

# title and the side panel
fig.text(0.012, 0.968, 'The drive to Siberia (Friday, 12:40 AM): the old road and today\'s, on the approved world map', fontsize=34, fontweight='bold', color=INK)
fig.text(0.012, 0.945, 'Top-down, north up, one scale. Background: the 3D world map\'s city (map3d). Numbered circles: kilometres from where the car starts.', fontsize=20, color='#444')
T = fig.add_axes([0.685, 0.01, 0.305, 0.92]); T.axis('off')
y = .985
def tx(t, c=INK, sz=18, w='normal', dy=None, st='normal'):
    global y; T.text(0, y, t, fontsize=sz, color=c, fontweight=w, fontstyle=st, va='top', transform=T.transAxes); y -= (t.count('\n') + 1) * .0118 * sz / 19 + .014
T.plot([0, .12], [y - .008, y - .008], color=OLDC, lw=7, ls=(0, (2.2, 1.2)), transform=T.transAxes, clip_on=False); T.text(.15, y, 'BEFORE (commit 98e8f65)', fontsize=24, color=OLDC, fontweight='bold', va='top', transform=T.transAxes); y -= .04
tx('3.2 km from the car to the door (3.3 km of road), ~3 min', w='bold')
tx('The page built its own city. The approved map (v2b) set it\ndown dotted from Altair\'s kerb, like this, and noted that it\ndid not reach the map\'s Siberia.')
tx('Pier shed (on a downtown street) → Financial District\n→ CHINATOWN GATE at 1.2 km → Lantern Row → Old Quarter\n→ under the freeway → canal drawbridge → Warehouse Row\n→ container docks → its own Siberia')
y -= .015
T.plot([0, .12], [y - .008, y - .008], color=NEWC, lw=7, transform=T.transAxes, clip_on=False); T.text(.15, y, 'NOW (this round)', fontsize=24, color=NEWC, fontweight='bold', va='top', transform=T.transAxes); y -= .04
tx('4.7 km from the car to the door (4.9 km of road), ~4 min', w='bold')
tx('On the map\'s own streets, from the real Long Pier (where\nAries ends) to the real Siberia on Kessler Street (where\nGemini starts).')
tx('Long Pier shed → the quay → the waterfront → under the\nbridge → Ramp Street → CHINATOWN GATE at 1.6 km\n→ Lantern Row → Old Quarter → Broadway → Canal Street\n→ canal drawbridge → Warehouse Row → container docks\n→ Kessler Street → Siberia\'s door')
y -= .015
tx('WHAT ACTUALLY CHANGED', w='bold', sz=21)
tx('• The gate, Lantern Row and its lanterns are the same set\n   pieces in both; today they come 0.4 km later.')
tx('• Warehouse Row and the container docks are still there\n   today, but shorter: 0.6 km against 0.85 km before.')
tx('• The extra 1.5 km is plain city: the waterfront, Ramp\n   Street, Broadway and Canal Street (1.3 km of shop\n   streets between the Old Quarter and the drawbridge).')
tx('• Gone: the Financial District\'s set pieces and the stretch\n   under the freeway.')
tx('• Why the old road can\'t simply go back on the map:\n   downtown lies between the Long Pier and Siberia, and on\n   the map\'s streets the shortest way round is about 4 km.')
if BGW:
    fw, wcx, wcy = 500 / (20000 * math.tan(math.radians(20))), -500, -3000
    wim = np.asarray(Image.open(BGW).convert('RGB')).astype(float) / 255
    A = fig.add_axes([0.70, 0.02, 0.28, 0.28])
    A.imshow(wim, extent=[wcx - 450 / fw, wcx + 450 / fw, wcy - 500 / fw, wcy + 500 / fw], origin='upper')
    A.set_xlim(wcx - 450 / fw, wcx + 450 / fw); A.set_ylim(wcy - 360 / fw, wcy + (500 - 110) / fw); A.set_xticks([]); A.set_yticks([])
    A.add_patch(plt.Rectangle((XC0, YC0), XC1 - XC0, YC1 - YC0, fill=False, ec='#c00', lw=3, zorder=5))
    A.plot(o[:, 1], o[:, 2], color=OLDC, lw=2.5, zorder=4); A.plot(n[:, 1], n[:, 2], color=NEWC, lw=2.5, zorder=4)
    for t_, xy, c in [('Redwood Academy', (60, -230), INK), ('Ascension Bridge', (-540, -4450), '#8a1f11'), ('Port Aurelia', (1300, -7600), INK),
                      ('THE BAY', (3400, -3400), '#2a4f6e'), ('the strait', (-3000, -4500), '#2a4f6e'), ('this map', (XC1 + 120, YC1 - 400), '#c00')]:
        A.text(*xy, t_, fontsize=14, color=c, ha='left' if t_ == 'this map' else 'center', va='center', path_effects=halo2, zorder=6)
    A.plot(60, 0, 's', ms=8, mfc='#5a1a10', mec='white')
    A.set_title('Where it sits in the whole approved world', fontsize=17, color=INK, loc='left')
fig.savefig(OUT, dpi=100)
print('saved', OUT)

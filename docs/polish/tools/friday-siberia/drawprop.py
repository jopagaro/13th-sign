# friday-siberia: the proposed middle ground on the map: today's start at the Long Pier, then the old road (98e8f65) to Siberia's door, drawn to plan.
#   python3 drawprop.py <bg.png> <out.png>
import sys, math, numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import patheffects as pe
from PIL import Image
from geo import old, new, at, ku
from fit import fit
BG, OUT = sys.argv[1], sys.argv[2]
F, CX, CY, W, H = 0.6, -1300, -6650, 2400, 2700
X0, X1, Y0, Y1 = CX - W / 2 / F, CX + W / 2 / F, CY - H / 2 / F, CY + H / 2 / F
im = np.asarray(Image.open(BG).convert('RGB')).astype(float) / 255 * .7 + .3
XC0, XC1, YC0, YC1 = -2900, 420, -6800, -4380
PC, NOWC, INK = '#7a1fa2', '#3b5bdb', '#222'
halo = [pe.withStroke(linewidth=5, foreground='white')]; halo2 = [pe.withStroke(linewidth=3.5, foreground='white')]
JOIN, LEAD = 115, 365                                      # today's road to the shore (s -250..115), then the old road from its s 0
door = at(new, 4490)
C, k, th = fit(old, 0, 2941, at(new, JOIN), door)
fig = plt.figure(figsize=(30, 17.6), dpi=100)
ax = fig.add_axes([0.01, 0.01, 0.68, 0.86])
ax.imshow(im, extent=[X0, X1, Y0, Y1], origin='upper', interpolation='lanczos')
ax.set_xlim(XC0, XC1); ax.set_ylim(YC0, YC1); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
kk = ku[(ku[:, 0] >= 4700) & (ku[:, 0] <= 8900)]; ax.plot(kk[:, 1], kk[:, 2], color='#555', lw=4, alpha=.7, zorder=2)
ax.annotate("Keep Up's road into town\n(ends at Altair)", at(ku, 7450), (16, 0), textcoords='offset points', fontsize=15, color='#444', fontstyle='italic', path_effects=halo, zorder=10)
n = new[(new[:, 0] >= -250) & (new[:, 0] <= 4490)]
ax.plot(n[:, 1], n[:, 2], color=NOWC, lw=3, alpha=.45, zorder=3)
lead = new[(new[:, 0] >= -250) & (new[:, 0] <= JOIN)]; c = C[(C[:, 0] >= 0) & (C[:, 0] <= 2941)]
for a, ls in [(lead, '-'), (c, (0, (2.2, 1.2)))]:
    ax.plot(a[:, 1], a[:, 2], color='white', lw=12, solid_capstyle='round', zorder=4); ax.plot(a[:, 1], a[:, 2], color=PC, lw=7, ls=ls, zorder=5)
for s in (450, 1250, 2150, 2700):
    ax.annotate('', xy=at(C, s + 12), xytext=at(C, s), arrowprops=dict(arrowstyle='-|>,head_length=1.1,head_width=.7', color=PC, lw=0), zorder=6)
for kk_ in range(1, 4):
    p = at(C, 1000 * kk_ - LEAD); ax.plot(*p, 'o', ms=28, mfc='white', mec=PC, mew=3.5, zorder=7)
    ax.text(*p, f'{kk_}', color=PC, fontsize=19, fontweight='bold', ha='center', va='center', zorder=8)
def place(p, text, c, dx, dy, ha='left', dot=True, size=18, weight='normal'):
    if dot: ax.plot(*p, 'o', ms=10, mfc=c, mec='white', mew=2, zorder=9)
    ax.annotate(text, p, (dx, dy), textcoords='offset points', ha=ha, va='center', color=c, fontsize=size, fontweight=weight, path_effects=halo, zorder=10)
place(at(new, -250), "START  the Long Pier's freight shed\n(as today: Aries ends here)", PC, -16, 10, 'right', weight='bold')
place(at(new, 30), 'the quay\n(as today)', PC, -14, 0, 'right', size=16)
place(at(C, 130), 'Marlowe Street', PC, 0, -24, 'center', size=16)
place(at(C, 560), 'Financial District\n(theatre, bank, fountain, streetcar)', PC, 18, 0, size=16)
place(at(C, 964), 'CHINATOWN GATE (at 1.3 km)', '#b40000', 22, -22, weight='bold')
place(at(C, 1110), 'Lantern Row, the Chinese quarter', PC, -30, 26, 'center', dot=False, size=16)
place(at(C, 1400), 'the Old Quarter', PC, 10, -24, size=16)
place(at(C, 1700), 'under the freeway', PC, 0, -24, 'center', size=16)
place(at(C, 1876), 'canal drawbridge', PC, 0, 24, 'center', size=16)
place(at(C, 2300), 'Warehouse Row', PC, 0, -24, 'center', size=16)
place(at(C, 2700), 'container docks', PC, 16, 0, size=16)
place(door, "SIBERIA'S DOOR\n(Kessler Street, as today)", PC, 22, -24, 'left', weight='bold')
P = {'ALTAIR': ((-2267, -6220), (16, -6, 'left')), 'Orpheus': ((-2322, -6004), (-14, 10, 'right')), 'City Hall': ((-2041, -5922), (-10, 22, 'right')),
     'Ferry Terminal': ((-1120, -4980), (0, -20, 'center')), 'Container Terminal 5': ((-2796, -6684), (14, 0, 'left')), 'Little Italy': ((-312, -5946), (14, 0, 'left')),
     "today's Old Quarter pin": ((-640.6, -5915.9), (0, -22, 'center'))}
for kx, (p, (dx, dy, ha)) in P.items():
    ax.plot(*p, 's', ms=10, mfc=INK, mec='white', mew=1.5, zorder=9)
    ax.annotate(kx, p, (dx, dy), textcoords='offset points', ha=ha, va='center', fontsize=16, color=INK, fontweight='bold' if kx == 'ALTAIR' else 'normal', path_effects=halo, zorder=10)
ax.text(-1500, -4560, 'THE  STRAIT', fontsize=30, color='#2a4f6e', fontstyle='italic', ha='center', path_effects=halo2, zorder=5)
ax.text(-2700, -6050, 'the inner\nharbour', fontsize=22, color='#2a4f6e', fontstyle='italic', ha='center', path_effects=halo2, zorder=5)
ax.text(-1650, -5380, 'DOWNTOWN', fontsize=28, color='#334', ha='center', path_effects=halo2, zorder=5)
ax.annotate('Ascension Bridge', (-575, -4500), (0, 0), textcoords='offset points', ha='right', fontsize=18, color='#8a1f11', fontweight='bold', path_effects=halo, zorder=10)
ax.add_patch(plt.Rectangle((-2900, -4720), 300, 340, fc='white', ec='#888', lw=1.5, alpha=.92, zorder=9))
ax.annotate('', xy=(-2750, -4450), xytext=(-2750, -4660), arrowprops=dict(arrowstyle='-|>,head_length=1.6,head_width=.9', color=INK, lw=4), zorder=10)
ax.text(-2750, -4415, 'N', fontsize=28, fontweight='bold', ha='center', va='center', color=INK, zorder=10)
ax.plot([-700, 300], [-6720, -6720], color=INK, lw=6, solid_capstyle='butt', zorder=10)
for x_ in (-700, -200, 300): ax.plot([x_, x_], [-6740, -6700], color=INK, lw=3, zorder=10)
ax.text(-200, -6670, '0          500 m          1 km', fontsize=16, ha='center', color=INK, path_effects=halo, zorder=10)
fig.text(0.012, 0.952, 'Proposal (for a yes before anything moves): the old drive to Siberia, between the real Long Pier and the real Siberia', fontsize=30, fontweight='bold', color=INK)
fig.text(0.012, 0.92, "Purple: the proposed road. Solid = on the map's own streets; dotted = drawn to plan (the page builds its own streets there, as it did before this round). Faint blue: today's road.", fontsize=19, color='#444')
T = fig.add_axes([0.70, 0.01, 0.29, 0.86]); T.axis('off'); y = .99
def tx(t, c=INK, sz=18, w='normal'):
    global y; T.text(0, y, t, fontsize=sz, color=c, fontweight=w, va='top', transform=T.transAxes); y -= (t.count('\n') + 1) * .0178 * sz / 18 + .018
tx('THE PROPOSED ROAD', PC, 24, 'bold')
tx('About 3.3 km from the car to the door (3.4 km of road),\n~3 min. Before: 3.2 km. Today: 4.7 km.', w='bold')
tx("1. Today's start: the Long Pier's shed, the quay, and the\n    turn onto the shore road (0.36 km).")
tx('2. The old road from 98e8f65, unchanged: Marlowe Street,\n    the Financial District, the CHINATOWN GATE at 1.3 km,\n    Lantern Row, the Old Quarter, under the freeway, the\n    canal drawbridge, Warehouse Row, the container docks.')
tx("3. Siberia's door on Kessler Street, the same front as\n    Gemini and Going Home, with today's marquee, queue,\n    smokers, hot-dog cart and steam.")
y -= .01
tx('KEPT FROM TODAY', PC, 21, 'bold')
tx("The wet-street lighting and Friday's rain clearing as you\ngo; the night-streets dressing; the far world over the bay\nfrom the quay; the new cars; Siberia's street.")
y -= .01
tx('ON THE MAP', PC, 21, 'bold')
tx("Both ends sit exactly where the approved map has them.\nThe middle is the old page's own city: laid between the\ntwo ends it crosses the south of downtown, and it is about\na tenth longer drawn here than driven. Keep Up crosses it\nnear City Hall and runs beside its docks into Altair; no\nother drive uses its streets.\nRamp Street (today's) goes; the Old Quarter pin moves\nabout 300 m to the old quarter on this line.")
y -= .01
tx('WHY NOT THE OLD ROAD ON THE REAL STREETS', PC, 19, 'bold')
tx("Downtown lies between the Long Pier and Siberia. On the\nmap's streets the shortest way round is about 4 km, so the\n3.2 km old road can't sit on them without moving Siberia\nor the Long Pier.")
fig.savefig(OUT, dpi=100); print('saved', OUT, 'scale %.3f rot %.1f' % (k, th))

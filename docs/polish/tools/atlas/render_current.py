"""world-current.png: every road as its own page has it, set down in one frame (campus km, x east, y north). See frames.py for how."""
import json, os, numpy as np
from common import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'map')
W = json.load(open(os.path.join(HERE, 'data', 'world-current.json')))
def P(k, a=None, b=None):
    pts = [p for p in W[k]['pts'] if (a is None or p[0] >= a) and (b is None or p[0] <= b)]
    return np.array([[p[1] / 1000, p[2] / 1000] for p in pts])
def at(k, s):
    p = min(W[k]['pts'], key=lambda q: abs(q[0] - s)); return np.array([p[1] / 1000, p[2] / 1000])
X0, X1, Y0, Y1 = -3.4, 6.2, -11.0, 7.0
fig = plt.figure(figsize=(24, 20.5), dpi=100); fig.patch.set_facecolor('#f4efe4')
ax = fig.add_axes([0.015, 0.02, 0.43, 0.86]); ax.set_xlim(X0, X1); ax.set_ylim(Y0, Y1); ax.set_aspect('equal'); ax.set_facecolor('#efe9dc')
for s in ax.spines.values(): s.set_color('#b9ad95')
ax.set_xticks(range(-3, 7)); ax.set_yticks(range(-11, 8)); ax.tick_params(labelsize=8, colors='#8a7f6a'); ax.grid(color='#ded5c3', lw=.6)
ax.set_xlabel('km east of the quad (campus frame, docs/CAMPUS.md)', family=SANS, fontsize=10, color='#6b604c')
fig.text(.015, .955, 'The world as the pages have it now', family=SERIF, fontsize=34, color='#2a2418')
fig.text(.015, .93, 'Every road traced from its own code (docs/polish/tools/atlas/trace.cjs) and set down in one frame, campus kilometres, north up.', family=SANS2, fontsize=13, color='#4a4234')
fig.text(.015, .912, 'Pages that share a frame are drawn in it; a page with a frame of its own is set down where the story hands over to it, at that page\u2019s own heading. Where roads should meet, they don\u2019t.', family=SANS2, fontsize=13, color='#4a4234')
STY = {  # page: (colour, label, width)
 'keep-up': (DAY['fri'], 'Keep Up', 3.2), 'aries': (DAY['fri'], 'Aries', 2.2), 'altair-to-siberia': (DAY['fri'], 'The drive to Siberia', 2.2), 'gemini': (DAY['fri'], 'Gemini', 2.0),
 'going-home': ('#1f4f9a', 'Going Home (= Virgo, Long Way Home legs 5\u20136)', 2.6), 'regents': (DAY['sat'], 'The Regents', 3.0), 'cancer': (DAY['sat'], 'Cancer', 2.2), 'taurus': (DAY['sat'], 'Taurus', 2.0),
 'sagittarius': (DAY['sat'], 'Sagittarius', 2.6), 'libra': ('#c2410c', 'Libra drive (Keep Up’s road, then its own turn)', 3.0), 'aquarius': (DAY['sun'], 'Aquarius', 2.4), 'capricorn': (DAY['sun'], 'Capricorn', 2.6), 'observatory-road': ('#0f766e', 'Pisces road', 2.4)}
for k, (c, n, w) in STY.items():
    p = P(k, 4650) if k == 'libra' else P(k); ax.plot(p[:, 0], p[:, 1], color='white', lw=w + 2.6, solid_capstyle='round', zorder=4); ax.plot(p[:, 0], p[:, 1], color=c, lw=w, solid_capstyle='round', zorder=5)
# Libra's own turn from Keep Up's line: Beaumont Street (route.js: off Keep Up at 4796, kerb at 4976)
b0, b1 = at('keep-up', 4796), at('libra', 4978)
# the school
ax.add_patch(plt.Rectangle((-.08, -.06), .17, .1, color='#7a3f34', zorder=8)); text(ax, -.15, .25, 'Redwood Academy', 14, '#5b2a20', SERIF, 'bold', ha='right')
def pin(p, s, dx=.1, dy=0, size=10, color='#2a2418', mk='o', mc='#2a2418', **k):
    ax.plot(*p, mk, ms=6, color=mc, mec='white', mew=1.2, zorder=12); text(ax, p[0] + dx, p[1] + dy, s, size, color, va='center', **k)
pin(at('keep-up', 545), 'Summit Gas', -.12, 0, ha='right')
pin(at('keep-up', 3620), 'Mountain tunnels', .12)
pin(at('keep-up', 4880), 'Ascension Bridge (Keep Up, Libra, Leo, Virgo\u2019s copy)', .12, .05, 9.5)
pin(at('keep-up', 6170), 'bridge, city end', .12, 0, 9)
pin(at('keep-up', 8900), 'Altair (Keep Up)', .12)
pin(at('libra', 4978), '13 Beaumont Street', -.12, -.12, 11, '#b91c1c', ha='right', weight='bold', mc='#b91c1c')
pin(at('regents', 356), 'Front Gates', .05, .2, 10)
pin(at('regents', 3000), 'Hale Farm', .05, -.17)
pin(at('regents', 4700), 'Ellery Cove (Regents, Rivalry, Aquarius)', .15, -.32, 10)
pin(at('aquarius', 0), 'Naomi\u2019s garage \u201cby the docks\u201d', .12, -.05, 10, '#166534', weight='bold', mc='#166534')
pin(at('aquarius', 3160), 'Vista Point', .12)
pin(at('going-home', 0), 'Kessler St / Siberia (Going Home)', -.05, .32, 9.5, '#1f4f9a', mc='#1f4f9a', ha='right')
pin(at('going-home', 1090), 'Ascension Bridge (Going Home)', -.15, .12, 9.5, '#1f4f9a', mc='#1f4f9a', ha='right')
pin(at('cancer', 0), 'Solarium', .12)
pin(at('cancer', 2020), 'lighthouse', .12, -.1)
pin(at('sagittarius', 0), 'Sterling Vineyard (Taurus, Sagittarius)', .12, .1)
pin(at('sagittarius', 2390), 'Highway 1 junction', .12)
pin(at('sagittarius', 7250), 'Sagittarius\u2019 headland', .12, 0, 9)
pin(at('capricorn', 0), 'Conrad\u2019s gatehouse', .12)
pin(at('capricorn', 4465), 'the dome (observatory)', -.1, .3, 10, '#0f766e', mc='#0f766e')
pin(at('capricorn', 7200), 'Capricorn\u2019s \u201ccity\u201d', -.12, .12, 10, ha='right')
pin(at('observatory-road', 0), 'Elysium (Pisces road start)', -.12, -.15, 10, '#0f766e', ha='right', mc='#0f766e')
pin(at('aries', 2640), 'Ascension Bridge (Aries)', .12, 0, 9.5)
pin(at('aries', 4000), 'Long Pier', .12)
pin(at('altair-to-siberia', 2940), 'Siberia (drive)', -.12, 0, 9.5, ha='right')
pin(at('gemini', 1400), 'Gemini\u2019s docks lap', .15, 0, 9.5)
# route names along their lines
for k, s, dx, dy in [('keep-up', 2000, .15, 0), ('regents', 2200, 0, .22), ('sagittarius', 5000, .15, 0), ('taurus', 1500, 0, -.25), ('cancer', 1400, .12, .1), ('aquarius', 1500, .15, -.1), ('capricorn', 2000, .18, 0),
                  ('going-home', 3200, .15, 0), ('aries', 1500, .12, 0), ('altair-to-siberia', 1500, -.12, 0), ('libra', 4400, .25, .05), ('observatory-road', 1000, -.2, -.45)]:
    c, n, w = STY[k]; p = at(k, s); text(ax, p[0] + dx, p[1] + dy, n, 11.5, c, SANS2, 'bold', ha='right' if dx < 0 else 'left')
# contradictions: numbered red rings
C = [(1, at('libra', 4900)), (2, at('keep-up', 4800) + [.35, .1]), (3, at('aquarius', 0)), (4, at('going-home', 1600)), (5, at('sagittarius', 1000)), (6, at('capricorn', -4100)), (7, at('capricorn', 7000)),
     (8, at('aries', 2640)), (9, at('altair-to-siberia', 0) + [-.2, -.25]), (10, at('cancer', 1000)), (11, at('observatory-road', 600)), (12, at('regents', 356) + [.35, -.3])]
for i, p in C:
    ax.add_patch(plt.Circle(p, .17, fill=False, ec='#c81e1e', lw=2.2, zorder=20)); text(ax, p[0], p[1], str(i), 11, '#c81e1e', SANS2, 'bold', ha='center', va='center', zorder=21)
ax.annotate('', xy=(1.0, -9.8), xytext=(0.0, -9.8), arrowprops=dict(arrowstyle='-', lw=3, color='#2a2418')); text(ax, .5, -9.62, '1 km', 10, ha='center')
ax.annotate('N', xy=(5.7, 6.6), xytext=(5.7, 5.9), ha='center', fontsize=16, family=SERIF, arrowprops=dict(arrowstyle='-|>', lw=2, color='#2a2418'))
# the panel of contradictions
L = [
 ('Beaumont Street is on the school side of the bridge.', 'Libra turns off Keep Up\u2019s road at 4796 m, 84 m before Ascension Bridge, onto a shelf called Harbour Heights. The user wants the townhouses in a very nice part of the city, across the bridge. Libra\u2019s own hill.js calls Signal Hill (city end) \u201cthe last of Harbour Heights\u2019 old streets\u201d.'),
 ('\u201cHarbour Heights\u201d names the bridge\u2019s north end.', 'Keep Up and Leo (the roundabout board) call the stretch between the last tunnel and the bridge Harbour Heights; Going Home and Virgo call it Headland Road.'),
 ('Naomi\u2019s garage is \u201cby the docks\u201d but on the school side.', 'Aquarius shares the Regents\u2019 frame, so its garage sits 2.4 km south of the school on the bay shore, yet it is dressed as a container port with cranes, and \u201cthe docks\u201d everywhere else are Port Aurelia\u2019s (Gemini, Scorpio, Going Home). The drive from the school to it is not played.'),
 ('Going Home is not Keep Up the other way.', 'Set down at the Lodge Gate (its last 400 m are Keep Up\u2019s lane), its bridge lands 1.5 km east of the school and Kessler Street by Ellery Cove. Keep Up\u2019s bridge is 3.7 km south. Its city is 0.5 km of approach; Keep Up has 2.6 km of downtown.'),
 ('The Saturday loop does not close.', 'Sagittarius, set down at the Front Gates, puts the vineyard 6 km north of the school; Cancer, carried on from the Cove, puts the Solarium beyond the Cove. Sagittarius\u2019 junction says the highway goes south \u201cto the Solarium and Ellery Cove\u201d.'),
 ('Three heights for the Front Gates.', 'Regents: 260 m above the Cove. Sagittarius: 160 m above its bay. Capricorn: 42 m above the sea, and its school beyond the gates is a stand-in box, not the shared model.'),
 ('Capricorn comes down into a city that is not Port Aurelia.', 'Its far side ends on \u201cthe city\u2019s first street\u201d north of the school, then joins Elysium \u201cin the city\u201d. Port Aurelia is across Ascension Bridge, 5 km south.'),
 ('Aries\u2019 bridge is 3.7 km from Keep Up\u2019s.', 'Leaving Altair the way Keep Up arrives, Aries passes \u201cAscension Bridge\u201d at 2.6 km, but on a different line. The city\u2019s pages do not agree on which way the bay is from Altair.'),
 ('The drive to Siberia starts in a pier shed on Marlowe Street.', 'In the Friday run Aries ends at the Long Pier, 4 km from Altair; the next page comes out of the pier\u2019s shed onto Altair\u2019s own block.'),
 ('The coast road turns the bay into the open sea without passing the strait.', 'The Regents hand over looking at the bay; Cancer opens on the ocean. Nothing between them shows the bridge or the strait, which is the only way from the bay to the sea.'),
 ('Elysium sits at the foot of Conrad\u2019s mountain.', 'Set down at Capricorn\u2019s upper gate, the Pisces road\u2019s start (Elysium) lands beside Capricorn\u2019s \u201ccity\u201d. The observatory\u2019s terrace paints the city to the north-east. Sunday\u2019s script: \u201cSchool is twenty minutes away, up Blackwood Pass.\u201d'),
 ('One gate, three roads, two bays.', 'CAMPUS.md: the Front Gates lead to the bay road and Ellery Cove. Capricorn forks off it \u201cover the hills\u201d; Sagittarius climbs \u201cSchool Hill\u201d from another bay and names its shore \u201cThe Bay Road\u201d.'),
]
y = .862; fig.text(.47, y + .008, 'CONTRADICTIONS', family=SANS2, fontsize=15, weight='bold', color='#c81e1e')
for i, (h, b) in enumerate(L):
    import textwrap
    fig.text(.47, y - .012, str(i + 1), family=SANS2, fontsize=17, weight='bold', color='#c81e1e')
    fig.text(.49, y - .012, h, family=SANS2, fontsize=14, weight='bold', color='#2a2418')
    lines = textwrap.wrap(b, 118); fig.text(.49, y - .03, '\n'.join(lines), family=SANS2, fontsize=11.5, color='#3d3628', va='top', linespacing=1.35)
    y -= .036 + .0108 * len(lines)
y -= .01
fig.text(.47, y, 'Also found', family=SANS2, fontsize=14, weight='bold', color='#2a2418')
also = ['Marlowe Street (altair-street/street.js) ends two blocks from the bridge; Keep Up has 2.6 km of downtown between them.',
        'Two Vista Points: Aquarius\u2019 turnout over the bay, and Sagittarius\u2019 VISTA POINT board on the coast highway.',
        'The Long Way Home\u2019s coast leg (Grant\u2019s gate, Coralie\u2019s beach) comes after the city waterfront and before the bridge north: on the city side.',
        'The school\u2019s trees: redwoods on the night roads; maples and broadleaf round the front on the day pages; Capricorn\u2019s stand-in school.',
        'Not drawn (they overlap others): Leo, Libra\u2019s race, Scorpio, the Long Way Home\u2019s legs 1\u20134.']
fig.text(.49, y - .008, '\n'.join('\u2022 ' + a for a in also), family=SANS2, fontsize=11.5, color='#3d3628', va='top', linespacing=1.5)
# legend
lx, ly = .455, .897
for i, (c, n) in enumerate([(DAY['fri'], 'Friday'), (DAY['sat'], 'Saturday'), (DAY['sun'], 'Sunday'), ('#c2410c', 'Libra\u2019s drive'), ('#1f4f9a', 'Going Home / Virgo'), ('#0f766e', 'Pisces road')]):
    fig.lines.append(plt.Line2D([lx, lx + .025], [ly, ly], color=c, lw=4, transform=fig.transFigure)); fig.text(lx + .03, ly, n, family=SANS2, fontsize=11, va='center')
    lx += .04 + .0036 * len(n)
fig.savefig(os.path.join(OUT, 'world-current.png'), facecolor=fig.get_facecolor()); print('ok')

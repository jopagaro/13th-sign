"""transitions: the join table for docs/polish/transitions-inventory.md from joins.json, chrome.txt, wk-old.txt, wk-new.txt (+ the verdicts below)."""
import json, re, sys
from pathlib import Path
H = Path(__file__).resolve().parent
J = json.loads((H / 'joins.json').read_text())
def lines(n): return {l.split()[0]: l for l in (H / n).read_text().splitlines() if l.strip()} if (H / n).exists() else {}
ch, old, new = lines('chrome.txt'), lines('wk-old.txt'), lines('wk-new.txt')
def num(rx, s, d=None):
    m = re.search(rx, s or ''); return float(m.group(1)) if m else d
# how the two pictures meet, read from the code (docs/polish/transitions-inventory.md explains each): match | near | partial | jump
V = {
 'FR1': ('match', 'crane over the car park wall to the clock tower | the same tower view, down to the Porsche at the Lodge Gate'),
 'FR2': ('partial', 'race finish camera, the car at Altair\u2019s kerb | in-car camera, he switches off and gets out (same kerb, same car)'),
 'FR3': ('partial', 'he gets in at the kerb, in-car view | crane down the grid at the same kerb'),
 'FR4': ('match', 'finish camera at the Long Pier | the cruise holds that framing 1.1 s, then swings to the chase camera'),
 'FR5': ('match', 'over his shoulder just inside Siberia\u2019s door (or at the bike curtain) | Siberia\u2019s door check from that camera'),
 'FR6': ('match', 'round 2: the roller door goes up, the camera goes out through the curtain to the foot of the ramp, looking up | Gemini opens there; the bike comes through past the camera, up to the street'),
 'FR7': ('match', 'round 2: after the flag he rides down the ramp and through the curtain; the camera ends on the ramp looking down at it | Siberia opens on that picture and goes on through the curtain to the bikes'),
 'FR8': ('match', 'round 2: Eli on the landing at the shut street door, over his shoulder, the doorman at the left | Going Home opens on the same landing (built to Siberia’s metres); the door opens, he walks to the Porsche'),
 'FR9': ('match', 'backed into the bay, camera down to the school\u2019s first picture | that picture; he gets out'),
 'SA1': ('match', 'crane to the clock tower | the tower view, cars pull out through the Lodge Gate'),
 'SA2': ('match', 'the camera out over the water | the same sea view, cars rolling'),
 'SA3': ('partial', 'round 2: Cancer’s last high crane | Taurus opens on the same crane mirrored for its road (the road’s curve and the cars line up; sea on one side, hillside on the other)'),
 'SA4': ('near', 'he sits back down at the table | everyone at the same table, walking camera (16:30 to 17:00)'),
 'SA5': ('match', 'round 2: Eli at his mark by the bay, the yard camera | the Opening’s yard camera at the same distance (only the light differs: blue shade at 5:16, gold at 5:20)'),
 'SA6': ('match', 'get-in and crane to the tower | Keep Up\u2019s tower view down to the car at the gate'),
 'SA7': ('match', 'in at the Beaumonts\u2019 front door, camera arcs to the house\u2019s first picture | that picture'),
 'SA8': ('partial', 'inside the hall looking at the doors as they open | from the street by the Porsche looking back at them (reverse angle)'),
 'SA9': ('match', 'both cars at Orpheus\u2019s kerb, he stands at his mark | Scorpio\u2019s arrival shot at that kerb'),
 'SA10': ('match', 'round 2: the camera turns from the bikes up to City Hall’s column and roofs | Leo opens on the same picture of the square, then comes round to him'),
 'SA11': ('partial', 'Eli alone outside Altair | Vera rides up outside Altair (23:59 to 01:00)'),
 'SA12': ('match', 'back to the Porsche in its bay | the yard holds that picture, then comes round behind him'),
 'SU1': ('partial', 'round 2: the car park’s last picture | Aquarius opens with the car at the same spot and size, the road running the same way (redwood lane, then shore road)'),
 'SU2': ('match', 'Ellery Cove, Odell\u2019s key, join shot | Rivalry\u2019s arrival shot'),
 'SU3': ('match', 'Vera rides off, picture on Eli | Eli by the left gate pier where she was'),
 'SU4': ('near', 'round 2: close behind the Porsche at night, the city ahead | the same framing of the Porsche parked at Elysium’s kerb, then he gets out (moving, then stopped)'),
 'SU5': ('near', 'he gets in, camera behind the car down the street | the cruise from that kerb, chase camera'),
 'SU6': ('near', 'parked in the summit lot, kit finish camera | in front of the two cars, the dome beyond'),
 'SU7': ('partial', 'he gets in, camera past the car to the gate | crane down the grid at the gate'),
 'SU8': ('match', 'up the lane, camera to the tower | the tower view, then the lane'),
}
rank = {'jump': 3, 'partial': 2, 'near': 1, 'match': 0}
rows = []
for j in J:
    i = j['id']; o, n, c = old.get(i, ''), new.get(i, ''), ch.get(i, '')
    wo = num(r'READY \w+ after ([\d.]+)', o); wod = num(r'DONE ([\d.]+)', o); wn = num(r'READY \w+ after ([\d.]+)', n); wnd = num(r'DONE ([\d.]+)', n)
    cs = num(r'shown ([\d.]+)s', c); park = num(r'PARKED after ([\d.]+)', n); ahead = num(r'opened ([\d.]+) s ahead', n)
    fm = re.search(r'"max":(\d+),"n":(\d+),"long":(\d+)', n); pk = num(r'peak (\d+) MB', n); pko = num(r'peak (\d+) MB', o)
    if 'timeout' in o: wo = None
    rows.append(dict(id=i, j=j, v=V.get(i, ('?', ''))[0], how=V.get(i, ('', '?'))[1].replace(' | ', ' → '), wo=wo, wod=wod, wn=wn, wnd=wnd, cs=cs, park=park, ahead=ahead,
                     fr=(int(fm.group(1)), int(fm.group(3)), int(fm.group(2))) if fm else None, pk=pk, pko=pko, otimeout='timeout' in o))
rows.sort(key=lambda r: (-rank.get(r['v'], 0), -(r['wod'] or 31)))
f = lambda x, u='s': (('%.0f %s' if u == 'MB' else '%.1f %s') % (x, u)) if x is not None else '–'
out = ['| # | join (story order id) | how the pictures meet now | frames | Chrome: end to next shown | WebKit before: ready / shown | WebKit now: ready / shown | next page opened ahead (parked after) | played scene while it loaded: worst frame, frames over 50 ms | memory peak, both scenes (before / now) |',
       '|---|---|---|---|---|---|---|---|---|---|']
for k, r in enumerate(rows, 1):
    j = r['j']; nm = '%s **%s**: %s `%s` \u2192 %s `%s` (%s)' % ('', r['id'], j['a'].split('/')[-1].replace('The-13th-Sign-', '').replace('.html', ''), j['last'], j['b'].split('/')[-1].replace('The-13th-Sign-', '').replace('.html', ''), j['next'], j['time'])
    wo = ('timed out (30 s)' if r['otimeout'] else f(r['wo']) + ' / ' + f(r['wod']))
    out.append('| %d | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (k, nm.strip(), r['how'], r['v'], f(r['cs']), wo, f(r['wn']) + ' / ' + f(r['wnd']),
        (f(r['ahead']) + ' (' + f(r['park']) + ')') if r['park'] else '–', ('%d ms, %d of %d' % r['fr']) if r['fr'] else '–', '%s / %s' % (f(r['pko'], 'MB'), f(r['pk'], 'MB'))))
print('\n'.join(out))
vals = [r['wod'] for r in rows if r['wod']]; nv = [r['wnd'] for r in rows if r['wnd']]
print('\nWebKit, hand-off to the next scene fully shown: before median %.1f s (max %.1f s), now median %.2f s (max %.2f s), %d joins measured.' % (sorted(vals)[len(vals)//2], max(vals), sorted(nv)[len(nv)//2] if nv else 0, max(nv) if nv else 0, len(nv)), file=sys.stderr)

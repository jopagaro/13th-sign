"""One self-contained page showing every area worked on this polish round: python3 -B build.py -> docs/polish/OVERVIEW.html"""
from pathlib import Path
from PIL import Image
import base64, io, html
P = Path(__file__).resolve().parents[2]          # docs/polish
S = P/'shots'
LIVE, WIP = 'In the game now', 'Still being worked on'
SECTIONS = [
 ('The whole game at a glance', [
  ('Every scene, rebuilt and loading', LIVE, 'All 24 parts of the game, each loaded in the Mac app\'s engine with no errors after this round\'s rebuild.', ['final-interim-sheet.jpg']),
  ('The world map', LIVE, 'The approved map: the school in the redwoods, the observatory up the mountain, Ascension Bridge, the coast road under the bridge to Big Sur and the gold hills, and Port Aurelia across the water.', ['../map/now/top-day.png', '../map/now/sw-night.png']),
 ]),
 ('Friday night', [
  ('Altair One (the first club)', LIVE, 'Same vibe you liked, made richer: lighting, booths, bar and dressing. Before on the left, now on the right.', ['altair-before-now.jpg']),
  ('Aries and the city streets', LIVE, 'The night streets dressed: lit loading docks on Warehouse Row, murals, sidewalks with hydrants and bus shelters, a lit finish at the Long Pier.', ['night-streets/sheet-aries.jpg']),
  ('The Long Pier hand-off', LIVE, 'Aries now ends where the drive to Siberia begins: one shared, lit pier. The box over the road is gone; you leave in the open between two lit LONG PIER gates.', ['continuity/longpier/longpier-open-before-now.jpg']),
  ('The drive to Siberia', WIP, 'Your choice: today\'s road stays. Next, a Japanese PS2/PS3-racer night look (neon, lit cranes, skyline) and a road between old and new: real asphalt with some rain sheen. The pictures show the old road against today\'s.', ['friday-siberia/old-vs-new.jpg', 'night-streets/sheet-drive.jpg']),
  ('Siberia (the second club) and its door', LIVE, 'The club interior, same vibe, and the street outside at 2 AM: the marquee, the queue, the doorman, the taxis.', ['siberia-before-now.jpg', 'night-streets/sheet-siberia-doors.jpg']),
  ('Keep Up (down the mountain)', WIP, 'Being brought back to the old Friday quality: lit redwoods, a well-lit city on the way down, smooth driving. The version you played and liked is kept as the minimum.', []),
 ]),
 ('Redwood Academy (the school)', [
  ('The school in the redwoods', LIVE, 'Redwoods all round the school, as it should be.', ['academy-redwoods-now.jpg']),
  ('The new areas', LIVE, 'Main\'s new east front, the forecourt with the founder\'s statue, redwoods in the quad, North Hall\'s rebuilt back, the Kitchen Court, the west lawn and Whitcombe House, the redwood avenue to the Front Gates, the Long Room, the clock room and the gym.', ['school-2/final/sheet.jpg']),
  ('The school layout', LIVE, 'Every building and room, the doors you can walk through, and how to reach each new room.', ['school-2/school-layout.png']),
  ('Grounds and planting', LIVE, 'Ferns and fallen redwoods, sun shafts and mist, flower beds and climbing roses, the cricket pavilion, signposts and the service yard.', ['school-grounds/sheet-new-places.jpg']),
  ('Walls, stone, roofs and glass', LIVE, 'Every brick its own colour with weathering and moss, carved stone, mossy slate roofs, cobbles, and windows reflecting the redwoods.', ['school-materials/final-out-a.jpg']),
  ('Rooms and paintings', LIVE, 'Real paintings in the offices, carpets, books, desks and lamps.', ['school-rooms/contact-all.jpg']),
  ('Carrow House', LIVE, 'Dark mahogany, green leather, brass and portraits.', ['carrow-before-now.jpg']),
  ('The roads into the school', LIVE, 'Each road in and out of the school lines up with its gate.', ['approaches/after/sheet-gates.jpg']),
 ]),
 ('Saturday', [
  ('The coast road (Cancer)', LIVE, 'Under the bridge, through the Big Sur stretch, then gold hills, with a clearer far shore.', ['coast/can-final.jpg', 'farworld/sheet-round2.jpg']),
  ('Libra (after dinner)', LIVE, 'The new road from Beaumont through two city neighbourhoods.', ['show-libra.jpg']),
  ('Ascension Head (the bridge head)', LIVE, 'A natural rocky shore with surf and firs instead of a floating block, and cliffs that are dark at night.', ['head/head-sheet-2.jpg']),
 ]),
 ('Sunday', [
  ('The vineyard landscape', LIVE, 'Golden hills, oak woodland, Blackwell\'s Mountain, vines that follow the land, the farm road, the creek and its bridge.', ['vineyard/set-pieces.jpg', 'show-vineyard-race.jpg']),
  ('The vineyard estate', LIVE, 'The Sterling house, the winery, the barrel barn, the entrance gate, the gate lodge and the farm.', ['vineyard-buildings/sheet-1-house-winery.jpg', 'vineyard-buildings/sheet-2-entrance-farm.jpg']),
  ('The dinner and Hank\'s grapes', LIVE, 'The long table for twelve, the cake, the canopy and the dog; Hank\'s wooden and plastic grape bins; and the 5 PM dinner matching it.', ['vineyard-table/before-now.jpg', 'vineyard-table/now-bins-sagittarius.jpg']),
  ('Highway 1 roadside (Sagittarius)', LIVE, 'A farm stand, Willet Creek Ranch, a road-crew yard and a signposted fishing pier, and the page loads much faster.', ['valley/after/sp.jpg']),
  ('The Boatyards', LIVE, 'A working boatyard: sheds, moored boats, a travel-lift, murky harbour water, people at work.', ['boatyards/yard-before-now.jpg']),
  ('Naomi\'s garage, outside', LIVE, 'A rural garage with character: the paint bay, workshop, containers, chandlery and huts.', ['boatyard-buildings/before-now-garage.jpg']),
  ('Naomi\'s garage, inside', LIVE, 'A sealed concrete floor, a real steel two-post lift, cooler light and an old cream fridge.', ['garage-interior/before-now-scenes.jpg']),
  ('The Rivalry race', LIVE, 'Farmland, stone walls, oak woodland and the abbey along the road.', ['boatyards/rivalry-before-now.jpg']),
  ('The observatory summit and Elysium', LIVE, 'No more stripes on the hills, a kerbed car park, dense native planting, stone terrace walls and gravel walks; Elysium\'s front entrance dressed.', ['mountain/land8-sum.jpg', 'mountain/ely-front-before-now.jpg']),
 ]),
 ('Cars and racing', [
  ('The cars', LIVE, 'Better paint, glass, lights and rendering, by day and night.', ['cars2/final.jpg', 'cars-models/ingame-rivals-1.jpg']),
  ('Racing feel', LIVE, 'Manual gears (G, then E/Q to shift), redline without overheating, tyre and brake effects, race starts and finishes, and a broadcast replay (R on the result card).', ['cars-fx/before-after-drift-chase.jpg', 'r-feel/sheets/replay-taurus.jpg']),
 ]),
 ('Speed and transitions', [
  ('Scene changes', LIVE, 'Before: a long, blurry, ghosted blend. Now: a sharp held picture, then a quick 0.3 s fade into the live scene. The main lag causes are fixed too; the school and clubs are being sped up next.', ['perf-joins/join-altair-one-to-aries-webkit.jpg']),
 ]),
]
def img(rel):
    p = (S/rel).resolve(); im = Image.open(p).convert('RGB'); im.thumbnail((1600, 2400))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80); return base64.b64encode(b.getvalue()).decode()
toc = ''.join(f'<a href="#s{i}">{html.escape(t)}</a>' for i,(t,_) in enumerate(SECTIONS))
body = []
for i,(title, items) in enumerate(SECTIONS):
    body.append(f'<h2 id="s{i}">{html.escape(title)}</h2>')
    for name, status, text, imgs in items:
        tag = 'live' if status == LIVE else 'wip'
        pics = ''.join(f'<img loading="lazy" src="data:image/jpeg;base64,{img(r)}" alt="{html.escape(name)}">' for r in imgs)
        body.append(f'<section><div class="hd"><h3>{html.escape(name)}</h3><span class="{tag}">{status}</span></div><p>{html.escape(text)}</p>{pics}</section>')
page = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>The 13th Sign: polish round overview</title><style>
body{{margin:0;background:#111214;color:#e8e4da;font:16px/1.5 Georgia,serif}}
header{{padding:32px 40px 8px;max-width:1300px;margin:auto}} h1{{font-weight:normal;color:#d9b45a;margin:0 0 6px;letter-spacing:.04em}}
.sub{{color:#a9a395;max-width:900px}} nav{{position:sticky;top:0;background:#111214ee;padding:10px 40px;border-bottom:1px solid #2a2a2e;z-index:2;text-align:center}}
nav a{{color:#d9b45a;text-decoration:none;margin:0 12px;font-size:14px;letter-spacing:.05em}}
main{{max-width:1300px;margin:auto;padding:0 40px 80px}} h2{{color:#d9b45a;font-weight:normal;border-bottom:1px solid #333;padding-bottom:6px;margin-top:48px;scroll-margin-top:60px}}
section{{background:#18191c;border:1px solid #26272b;border-radius:8px;padding:18px 20px;margin:18px 0}}
.hd{{display:flex;justify-content:space-between;align-items:center;gap:12px}} h3{{margin:0;font-weight:normal;font-size:20px}}
.live,.wip{{font:12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:20px;white-space:nowrap}} .live{{background:#1f3a26;color:#9be3a8}} .wip{{background:#3d3218;color:#f1cd74}}
p{{color:#c9c4b8;margin:8px 0 14px}} img{{display:block;width:100%;height:auto;border-radius:4px;margin:10px 0}}
</style></head><body><header><h1>The 13th Sign: what this polish round changed</h1>
<p class="sub">Every area worked on, grouped by day, before and now where we have both. Green means it is in the game now (the browser version, PLAY.html); yellow means an agent is still on it. The Mac app still has this morning's copy and gets everything at the final rebuild. Every version is saved: the game before these rounds is tag <b>pre-polish-23dec</b>, the last save is <b>polish-wave4-23dec</b>.</p></header>
<nav>{toc}</nav><main>{"".join(body)}</main></body></html>'''
out = P/'OVERVIEW.html'; out.write_text(page); print(out, round(out.stat().st_size/1e6,1), 'MB')

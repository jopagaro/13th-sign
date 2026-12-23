# The 13th Sign: the world as a 3D map

**Open `map3d/The-13th-Sign-World-Map.html`.** It is the only file to open. It is one self-contained page (about 4 MB) that works straight from disk with WebGL2 and no server. You can also share it as a page.

Everything else in this folder is a source file or a tool.

## What the page shows

- **The land**:
  - the redwood mountain with the Academy on its plateau (about 270 m up);
  - the gold hills and their oaks;
  - the interior valley with Sterling Vineyard's rows;
  - the Big Sur cliffs and their sea stacks;
  - the bay, the strait and the Pacific;
  - Port Aurelia: downtown, Harbour Heights, Signal Hill, the Marina, the docks with their cranes, and the waterfront piers.
- **The landmarks**: Ascension Bridge and its viaduct over the coast road below Ascension Head, the school (at 2× scale), the observatory, the lighthouse, the Solarium, the Boatyards, Summit Gas, the tunnels, Elysium, Altair, Siberia, Orpheus, Hale Farm, Ellery Cove and Vista Point.
- **The 23 drives of the weekend**, numbered in story order. Friday is blue, Saturday orange and Sunday green.
  - Dotted lines are a drive the story does not play yet, or the Libra race's other way.
  - Click a road or a name to see what it is and a picture from the game.
- **Controls**:

| Control | What it does |
|---|---|
| Drag | Move |
| Right-drag (or shift-drag) | Turn |
| Scroll or pinch | Zoom |
| Tour the weekend (`T`) | Flies through the weekend in order, at each scene's hour |
| ☰ | The weekend's list, with a switch for each day |
| 👁 | Set views |
| Moon (`N`) | Night: city lights, the lit bridge, the school's windows |
| Compass | Turns north back up |

- **Hash options** (used for the stills): `#still` (no UI), `view=sw|top|school|bridge|city|cove|coast|valley`, `night=1`, `labels=0`, `dbg=fog,lines,trees,...` (turns passes off).

## The geography

The source of truth is `docs/polish/WORLD-ATLAS.md` §0 (v2) and `docs/polish/map/world-proposed-v2.png` (and `world-proposed-v2b.png`, with downtown where the game builds it), plus the fix agents' `docs/polish/done-*.md`. In short:

- **Lodge Gate road**: down Blackwood Pass, through the two tunnels, out at Ascension Head, over the bridge into the city.
- **Front Gates road**: down the bay road to Ellery Cove.
- **Coast road**: from the Cove it rounds the East Head and passes the Boatyards. It then runs along the shore under the tunnels and goes right under the bridge's north approach. After that come about 1.5 km of Big Sur cliffs, then the gold hills to the Solarium, the lighthouse and the valley.
- **Beaumont Street** is in Harbour Heights across the bridge (`routes/shared/heights-line.js`, traced).
- **Libra's 10 PM race** is fix-libra's real line, traced from `routes/shared/ways-line.js` (`WAYS`). From No. 13 it runs down Beaumont Street past the Belvedere and down Lantern Street to Lantern Foot. There it parts: the hill way goes through Little Italy, round the Piazza past San Lorenzo and along Broadway; the harbor way (dotted) takes Front Street, the Embarcadero, the Market Hall, Market and Union. Both end at Orpheus, and neither uses the bridge.
- **Port Aurelia is where the game builds it** (the lead's call, 23 Dec: the map follows the game; no city page moves). Downtown is south-west of the bridge's foot. Keep Up's downtown runs from Bridge Plaza (Keep Up 6215) to Altair (8900). Orpheus, Siberia and the docks are tied to it by Scorpio's own `KCITY.place`: Keep Up's metre 8745 is the crossing of Kessler Street and Orpheus's street. Kessler Street runs on along Keep Up's heading there, with Siberia's door 272 m down it. Orpheus's street runs right, to the quay at 236 m. Gemini's lap (the docks: CT5, North Yard, the Coal Road) is Scorpio's world, run the other way. The water beyond Orpheus's quay and along the container terminal (`routes/libra/ocity.js` `OC_WATER`) is drawn as an inner harbour that opens west to the Pacific, with the Presidio on the strip between it and the strait.
- **Traced from code:** Keep Up (scene 1), and on its road the race home (5), Leo (15: Keep Up backwards from City Hall square at 8470, round the island at 4807, back to Altair) and Virgo (16); Gemini (4); Scorpio (14); Libra's two ways (13); and the Regents, Aquarius, the Rivalry and Capricorn's climb.
- **Dotted** means not traced, or not placed by the game's shared frame:
  - Aries (2) and the drive to Siberia (3) build their own compressed cities. They are set down from Altair's kerb with Keep Up's heading, as their pages begin. They run 2.5 km and 4.4 km south and do not meet Scorpio's Siberia (130 m from Altair) or Ascension Bridge.
  - Libra's harbor way (13, the second choice).
  - The Long Way Home's city legs (23).
  - The roads from the far side to Elysium (21, 22).
  - The Old Quarter pin is placed by hand.
- **The pin check:** `PINCHECK=1 python3 -B map3d/build.py` prints each scene's start and end against the nearest pin. All are within 60 m except the drive to Siberia, which ends 1.9 km from any pin.

## How it is built

```
node map3d/tools/trace.cjs        # 1. run every road page's own code in a vm, sample its road every 10 m -> map3d/data/<page>.json
python3 map3d/tools/frames.py     # 2. set each page down in the campus frame                            -> map3d/data/world.json
python3 map3d/tools/city.py       # 2b. the city pages where the game builds them (KCITY.place)           -> map3d/data/city.json
python3 -B map3d/build.py         # 3. land, cover, trees, city, roads, scenes, pictures -> map3d/The-13th-Sign-World-Map.html
```

All of them run from the repo root. Step 3 takes about 10 s; `--preview` writes a quick top-down check to `docs/polish/shots/map3d/preview.png` instead.

### Pipeline files

- `tools/trace.cjs` is the atlas tracer (`docs/polish/tools/atlas/trace.cjs`). It also samples Harbour Heights' line (`HL`) and Libra's two ways (`WAYS`: lines, forks, street names).
  - Scorpio's trace is Gemini's lap in Gemini's frame, because its Keep Up parts need GL. `tools/city.py` rebuilds Scorpio from that lap: Orpheus's street, the lap backwards (`g = 3930 − s`), Kessler Street, then Keep Up backwards from 8745.
  - Leo's trace is not used: its line is Keep Up's road.
- `tools/city.py` places downtown, the docks and the city pages. It also writes the inner harbour's outline and the cranes on the container quay.
- `tools/frames.py` sets the pages into one frame:
  - Keep Up's world maps to campus as (x, y) → (−1 − x, −65 − y), with z + 268.
  - The Regents', the Rivalry's and Aquarius' frames come from `docs/map/mountain.py`.
- `build.py` does the rest:
  - **The land** is drawn as polygons with a height formula, close to the atlas's `render_v2.py`. It has the East Head, the Big Sur ridge, the valley floor, the school's plateau at 268 m and the observatory's knoll at 440 m. The coast is shaped from a blurred land mask.
  - **Roads.** Traced roads keep their own heights. Plan roads (the city's streets, the coast road, the valley) are draped on the land, pinned to the traced roads where they meet, and carved in. The coast road is held low under the bridge and along the Big Sur cliffs.
  - **Cover** is two RGBA maps: redwood, oak, vineyard, city; and sand, the Presidio, fields, near a road.
  - **Trees**: about 70,000 instances in five kinds (coast redwood, live oak, Monterey cypress, blue gum, street tree).
  - **The city**: about 100,000 instanced boxes on Port Aurelia's grid (rotated −9°), by district. The Heights' painted row houses follow the traced streets.
  - `ROUTES` lists the 23 drives: number, day, name, time, line and parts. `PLACES`, `AREAS` and `VIEWS` are the labels and the set views. `SHOT` maps each to a picture in `docs/polish/shots/**`; the pictures are embedded at 480×270.
- The page itself is in `source/`:
  - `page.html.tmpl` is the page's frame and UI. It is **not** the map, so don't open it.
  - `map.css` is the game's HUD style: Georgia, cream and gold on navy.
  - `map.js` is the renderer. It is raw WebGL2:
    - the terrain comes from a height texture;
    - one shadow map is baked once, because the sun is fixed;
    - the trees, the buildings and the landmark meshes are built in code;
    - the water reads its depth from the height map;
    - the route lines are drawn in screen space;
    - the lamps are glow sprites, mirrored in the water;
    - the labels are HTML, culled for overlap and for being hidden by hills.
- `tools/shoot.mjs` renders stills in headless Chrome. Run it through the slot limiter:

  ```
  bash docs/polish/tools/slot.sh node map3d/tools/shoot.mjs --dpr 2 --out docs/polish/map 'sw-day|still&view=sw' 'sw-night|still&view=sw&night=1'
  ```

  Each job is `name|hash|js`.

## When roads change

| What changed | What to do |
|---|---|
| A road page changed (its `route.js` or `world.js`) | Run steps 1–3. Traced lines and heights follow by themselves. |
| A page moved in the world (a new hand-over point or heading) | Fix its frame in `tools/frames.py`, then run steps 2–3. |
| Keep Up's downtown, Scorpio or Gemini changed | Run steps 1–3. If Scorpio's tie to Keep Up moved (`SC`, `KCITY.c`), update the constants in `tools/city.py`. |
| A road drawn to the plan changed (the coast road, the valley, the Long Way Home's city legs) | Edit its polyline in `build.py`: `COAST`, `LWH_CITY`, and so on, all in campus km. If it is a scene, edit its `ROUTES` entry too. Then run step 3. |
| A place moved | Edit `PLACES` (and `lm` for its model) in `build.py`, then run step 3. |
| A new scene | Add it to `ROUTES` in story order, give it a chip position in `CHIP` (`source/map.js`), and a picture in `SHOT` if there is one. |

Then re-shoot the stills: `docs/polish/map/3d-*.png`.

The 2D atlas render with the same city: `python3 -B map3d/tools/render_v2b.py` writes `docs/polish/map/world-proposed-v2b.png`. It reads the atlas's `render_v2.py` (left untouched) and swaps in the city, the routes and the city names from `map3d/data/city-lines.json`, which `build.py` writes. If `render_v2.py` changes so that a swap no longer matches, it stops and names the line.

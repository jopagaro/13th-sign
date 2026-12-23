# w3-valley: done (23 Dec, wave 3)

Pages: **Taurus** (`routes/taurus/`, Saturday 4 PM, one lap of Sterling Vineyard) and **Sagittarius** (`routes/sagittarius/`, Saturday 5:10 PM: vineyard → Arroyo Grade → Highway 1 → North Bay → School Hill → Front Gates).
I own `routes/shared/day.js` but did not need to change it, so Going Home, Virgo and Aries need no repack for me. No cross-edits to anyone else's files.
No horizon code was touched (`far()` in taurus/land.js and `horizon()` in sagittarius/coast.js are w3-farworld's).

## 1. What makes the reference strong

I shot Keep Up (`shots/valley/ref/ku.jpg`, 10 points down the mountain, over the bridge, downtown) and Scorpio (`ref/sc.jpg`, 8 points round the docks), and read `keep-up/pass.js` (`verge()`, `cutting()`, `lookout()`, `station()`).

- **The frame is full from the kerb out.** Something vertical stands within 10 m of the road almost all the time: redwood trunks, guard rails, stone parapets, lamp standards, fences, containers, gantries. There is never a wide empty band of flat ground between the road and the scenery.
- **Set pieces every couple of hundred metres.** In `verge()` alone: a shuttle stop, a caretaker's cottage with a lit kitchen, a call box, a slip being shored up with barricades and timber, a roadside cross with candles, a spring in the bank. Each has a reason to be there and is hand-placed.
- **A landmark at the vanishing point.** The road aims the eye at something: the tunnel portal, a bridge tower, the skyline, the PORT AURELIA sign, a crane. The far view is layered: near trees, mid slope, distant lit city.
- **Materials with wear.** Wet asphalt with reflections and double yellows; rails, stone, brick and steel each with their own shading. Edges are built: kerbs, rails, parapets, drains.
- **Light and post.** Pools of lamp light, glows, light shafts and mist; strong contrast; bloom and motion blur; nothing is flat grey.
- **Rhythm.** Posts, lamps and trunks tick past at speed, which sells it more than any single object.

## 2. Before: the gaps (`shots/valley/before/tau.jpg`, `before/sag.jpg`)

**Taurus**
- The picture was washed out. The hills and Blackwell's Mountain read as pale sand dunes, the dirt road was a bright flat straw band, and the haze bleached everything past ~500 m.
- Nothing stood near the road: vines 1.7 m high either side, then sky. No posts, poles, trees or buildings within 30 m for most of the lap. Nothing ticked past.
- No set pieces on the lap apart from Hank's tractor. A real October estate has wind machines, owl boxes, block boards, pickers, a pond.
- From above, the vineyard was a quilt of hard orange and green squares.

**Sagittarius**
- The asphalt read blue: the sun was at 4.9°, so the road was lit almost only by the blue sky.
- Highway 1 was the same frame for 5 km: a smooth gold slope on the right with poles, the rail and the sea on the left. Nothing grew or was built on the hill.
- Arroyo Grade's road ran on with no drainage and no rock.
- The North Bay shore was bare.
- School Hill's redwoods stood on grass.

## 3. What I changed

### Taurus
- **Light** (`day.js`, `land.js airOf`):
  - Clearer valley air: haze thickness .00046 → .00030, aerial .60 → .30, mid .45 → .22, haze colour a cooler grey.
  - Deeper sky, a touch more saturation, the sun a bit weaker.
  - The sun is a little lower (SUNE .62 → .54, 31°) for longer shadows and more modelling in the rows.
  - The dirt road is darker (`al*=.74`, was .86) with a stronger grassy crown.
  - Vineyard blocks seen from afar vary at half the old strength, so no quilt (also in Sagittarius' copy of the shader).
  - Hills' straw a little deeper gold (k 15).
- **`estate.js` (new)**, built after the vines and placed from Taurus's own line with its own random stream, so nothing else moves:
  - **Frost fans:** six wind machines, galvanised tower, orange engine box, two-blade prop, 40–60 m in from the lap every 420 m.
  - **Power line:** wooden poles, cross-arms, insulators, sagging wires and transformer cans along the county road in and down the lap's east side.
  - **Owl boxes** on poles every ~150 m.
  - **Block boards** at the lanes: BLOCK 3 · CABERNET SAUVIGNON, etc. These are rows 4–9 of the signs picture (`build.js signs()`).
  - **Heritage valley oaks** left standing in the rows at five places.
  - **Lone oak and bench** at the top of the hill.
  - **The pickers' camp** at 1830: gravel pad, flatbed lorry loaded with bins of dark fruit, stacks of white and blue bins, a blue canopy over a table with a cooler and lugs, the porta-john.
  - **The pond at the dip:** dark water with the sky in it, mud margin, tules and cattails, the pump house and its pipe.
  - **Post-and-rail fence**, dark-stained, along three frontage stretches. These are the posts that tick past at speed.
  - **Stones, weeds and scrub** along the dirt edges.
  - `estatePre()` keeps the rows off these places before `vines()` runs.
- **Vines** (`land.js vines()`):
  - Trellis posts stand clear of the canopy (2.1 m), with a cross-arm on every other one.
  - A rose bush (red or pink) at the head of every other row by the road.
- Taurus README has a new section.

### Sagittarius
- **Light** (`day.js`): the sun is at 8.6° (SUNE .085 → .15). At 5:10 PM in mid-October it is still a hand above the sea. The raking light warms the asphalt, which no longer reads blue, and gilds the hill. The golden-hour sky is unchanged.
- **`valley.js` (new)**, called from `buildRoad()` after the coast, with its own random stream:
  - **Highway 1 hill:**
    - A barbed-wire ranch fence runs the length of the highway 16.5 m out, broken at drives, turnouts, the creek and the gas station.
    - Seven herds of black and red (white-faced) cattle, some grazing and some looking up.
    - Coyote brush in drifts up to 140 m up the slope.
    - Sandstone breaks out where the bank climbs from the road (the cut's face), on both sides in the canyon.
    - Six blue-gum groves close to the road.
    - Alders and willows (bay laurel stand-ins) up Salmon Creek.
    - A lone wind-shaped cypress on the bluff at six places.
    - Fennel and pampas between the rail and the cliff edge.
  - **Arroyo Grade:** six culverts with concrete headwalls and wing walls, the pipe's dark mouth, riprap below and a grated drop inlet on the high side. Poison oak gone red in patches.
  - **North Bay:** tules and cattails along the shore, two rows of old pilings, and a fishing pier with rails, a shingled shed at its end and a skiff tied alongside.
  - **School Hill:** sword ferns at the redwoods' feet.
- `estateTall()` from Taurus (the fans and the power line) is also drawn in Sagittarius, on Taurus's line (`asTaurus`), so the estate looks the same from the yard and the north track.
- Sagittarius README Files table has a new row.

## 4. Sheets

Before and after use the same chase-camera points (pilot-driven):
- **Reference:** `docs/polish/shots/valley/ref/ku.jpg`, `ref/sc.jpg`
- **Taurus:** `shots/valley/before/tau.jpg` → `after/tau2.jpg`. The last row also has the road in, the table and an aerial.
- **Sagittarius:** `shots/valley/before/sag.jpg` → `after/sag2.jpg`. The pair sheet is `after/sag-ba.jpg`.
- **Set-piece views:** `shots/valley/after/tv.jpg` (camp, pond, oak, hilltop, rows, aerial), `after/sv.jpg` (cattle, creek, culvert, gums, fennel, pier + Taurus fence, fan, roses), `after/sv4.jpg` (cattle moved down, cut rocks, gums, tules, ferns), `after/sv5.jpg` (pier and tules from above), `after/g4.jpg` (the Front Gates with and without the far world: identical).
- **Tools:** `docs/polish/tools/valley/` (`shoot.mjs`, `run.sh`, `sheet.py`, `check.sh`, which parses every inline script of a built page, and the plan files).

## 5. Tests and sizes
- `node systems/test.mjs`: all 36 passed.
- `node routes/road-story.test.cjs --drive`: Keep Up passed (lost and won). It then stops on **Aries**, which is not my page and not in my diff: `SyntaxError: Identifier 'walkR' has already been declared` at `routes/aries/landmarks.js:382` (`walkR` is also declared at :122 in the same scope). This test covers only the Friday roads; Taurus and Sagittarius are not in it.
- **Pilots on the final builds** (`shots/valley/after/ftau*`, `fsag*`):
  - Taurus finishes 1st in 0:58.15, 35 m ahead.
  - Sagittarius reaches the line (s 9440/9440) and runs into its after-race phase (`r.end` 2.5).
- **Parse and load:** every inline script passes `node --check` (`tools/valley/check.sh`). Both pages smoke-load to `window.ready` with no page errors:
  - Taurus in ~5.5 s.
  - Sagittarius in 24–85 s; that range is a machine shared by three browsers.
- Early in the session, the new `estate()` clashed with route.js's `const estate` and broke both pages. It was renamed `estateDress()` within minutes and is fixed in every build since.
- **Sizes:**
  - Taurus 38.09 MB → 38.14 MB; quads 726k → 739k.
  - Sagittarius 38.94 MB → 39.45 MB; quads ~2.35 M.
  - Each pack also picks up another agent's castkit walker (f_w5 / f_w3).
  - Both are well inside the Mac app's limit.

## 6. What's left
- **One Sagittarius finish frame looked wrong** (`after/fsag2-d0001.jpg`): the camera seemed to be under the terrain in the after-finish roll (`story.js rollCam`, arcMix from `W.rollFrom`). The same run on the pre-wave page (`after/bsag2-d0001.jpg`), my earlier after run (`after/sag2-d0001.jpg`) and a static view at the gates (`after/g4.jpg`) all look right. The stored camera at that moment was 2.9 m above the ground. It looks like a timing-dependent pass of the camera's arc on a loaded machine, not geometry. I changed no camera or terrain code. Worth one look by whoever owns the Sagittarius story.
- **Taurus at speed** still reads as dirt road + vine smear: the kit's motion blur at 56 m/s takes the near rows. The new verticals (poles, fence, fans, oaks) help, but the lap is open country by nature; it will never be as enclosed as Keep Up's forest.
- **Blackwell's Mountain** still goes pale when you look into the sun: backlit haze. Its far range is w3-farworld's.
- **The 911 leans raspberry** in Taurus's sun. That is the car material (cars-shade's note); not changed.
- **Highway 1** could still use a few hand-made set pieces like Keep Up's (a farm stand, a ranch house with a barn on the hill, a Caltrans yard). The fence, herds, groves and rocks break the monotony but are spread thin.
- **North Bay pier** stands below the bluff (the shore is 38 m from the road and 15 m down), so from the chase camera only its outer end and shed show; it reads from the high views and the Gull Rock pull-off.
- **Cattle** were first placed too far up the hill to read; they now graze at 44–64 m, in the camera's view of the slope.
- **Taurus' camp and pond** are off the race line's main view (16 m and 46 m out); they read best on the drive past, less at full speed.

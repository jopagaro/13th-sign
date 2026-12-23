# done: fix-aquarius (Naomi's garage, the Boatyards, the Aquarius page)

Page rebuilt: `routes/aquarius/The-13th-Sign-Aquarius.html` (40.6 MB, was 41.3 MB). Before/after pairs: `docs/polish/shots/aquarius/ba-*.jpg`. All after shots: `shots/aquarius/after/`. Scratch scripts: `docs/polish/tools/aquarius/` (`shoot.mjs` = the Sunday shooter writing to `shots/aquarius`, `j1..j7.json` jobs, `geo.cjs` = node loader of route+land for checking heights).

## The map: where the garage is, and the drive in
- The garage is now on **the Boatyards**, on the bay shore at the foot of Blackwood Pass, next to the tunnels turn-off. Naomi's shop is the old machine shop of a boatyard, on the boatyard lane, with the boat basin across the lane.
- **Deviation from the lead's line (Front Gates → Ellery Cove → shore road):** the opening page (not mine) ends `sun-car-park` by driving out of the **Lodge Gate** onto the city road, and the page's own frame already put the bay on the right of a road coming down from the pass. So the drive in is now **Lodge Gate → down the pass → the shore road along the bay → the Boatyards**, and the opening is unchanged. The map's dotted route 17 (Cove → Boatyards) should be redrawn from the pass to the Boatyards. If the lead wants the Front Gates/Cove approach, the opening's last shot has to change too.
- `route.js`: the road starts at -1300 (was -700). Three small zero-sum bends and new grades before the corner. The race road from 0 on is unchanged (checked: 700, 3160, 4000 and 7586 at the same points).
- The drive was played with a scripted driver: about 1180 m in 78 s at 15 m/s, lane held, and it parks itself at the garage. Beat `door`. Objective: "Naomi's garage · the Boatyards, along the shore road".

## The Boatyards (`mountain.js`, `land.js`)
- `industry()` (white boxes on grass) is gone and `boatyards()` replaces it. On the left: redwoods, live oaks and bay laurel up the hill. On the right: bay water at the page's own level, `WZ` (`waterD()`, `bayWater()`), with riprap and a timber rail. There are utility poles and wires, a houseboat pier, moored boats, cottages and a chandlery. The hardstand has a timber bulkhead and the big boat shed, which carries the yard's old ghost sign PIER NINE · MARINE & MACHINE WORKS. There are also a slipway with a work boat, a small shed, the blue travel-lift with a hull in its slings, and six hulls on stands. A sign says THE BOATYARDS ← AKIYAMA MOTO. At the corner: a quay along the basin with bollards, a float with fingers and a gangway, boats in the basin, seven boat sheds on the far bank, and hulls on stands on the lane's left.
- The ground goes down under the water at the shore. No trees stand in the water.

## Naomi's garage (`garage.js`, `furniture.js` from `furnish.py`)
- The shop is now 20 × 13 m and 5 m to the eaves (was a 36 × 20 × 8.6 m white hangar). Outside: barn-red board walls with white trim, a rusty corrugated roof, a loft door in each gable, and six-pane windows. The roll-up door has a hazard-striped frame and bollards. The AKIYAMA MOTO board stands on the eaves under three gooseneck lamps. MOTO is in red neon in the window. The small door is propped open. There are a meter box, drums, pallets and spare cones, plus oil stains on the apron.
- Yard: concrete slabs sit on the ground, cut round the shop, so no grass comes through. The concrete is greyer. There are the cones and a plank fence. Past the van: three hulls on stands and a container. The yard's trees are live oaks.
- Inside: warm light per vertex (`shopLight()` via a `LIT` hook in `day.js`'s kit), with pools under three enamel lamps and a tube over the bench. The day comes in at the door; the corners are darker. The pale floor stays (it is a story point). Walls: a bottle-green dado with battened timber above. The roof has king-post trusses.
  - Work area: the lift now stands across the shop, posts either side of the car (before, the posts were at the car's nose and tail). Also the bench with pegboard, vice, grinder and radio cassette, shelving, and two tool chests.
  - Bikes: ten machines on the back wall, set at different angles, under a shelf of fairings and helmets. One is on the bike table and one under a dust sheet. There is an engine on a stand.
  - Along the walls: the tyre rack with exhausts over it, the compressor and its hose, a fridge, posters, and the whiteboard.
  - Sofa and crates: Poly Haven Sofa 02 and Wooden Crate 02, both CC0 and already in `props/pack`.
- People, bikes, blocks, the car's yard limits, the camera and Eli's race-start spot all moved to fit.

## Dialogue and the props it names
- `writing/sunday/SCRIPT.md`: Vera says "…at her garage. The Boatyards, at the bottom of the pass." (was "By the docks."). `sun-garage-door` now reads "A steel door in an old boatyard on the bay." Rebuilt with `build.py`; `--check` ok.
- New pieces:
  - Naomi's notepad is in her hand during `sun-naomi` and tilts to write on the `naomi-writes` cues.
  - The Porsche key goes from Odell's hand to Eli's at the Cove.
  - The 911's parts sit on a trolley by the door: pads, tyres, springs, as on the whiteboard and the "two of three" choice.
- Already there: the tape eject piece and the camera on the hooks board. Both still work.

## The race and the ride down (`land.js`, `mountain.js`, `day.js`)
- Redwoods: the tiered crown from `sagittarius/school.js` is ported. Far ones use a fuller low-cost crown.
- Oaks: Taurus's coast and valley oaks are ported: `oakArt()`, material 28, and its shading and shadow cut in `day.js`. Small oaks get denser crowns.
- Firs are darker Douglas-fir green. Most broadleaf in the redwoods is dark (bay laurel, tanoak); gold maples are rare.
- The gravel at Vista Point and the summit is darker and lies on the ground. No tufts grow on the turnout.
- Vista Point: the hill on the right of the turnout fell away too little, so `the-view` looked at a yellow hillside. It now shows the bay and the city.
- More bay haze over the drive in.

## Tests
- Drive in, played with a scripted driver: it parks, and `door` starts. `sun-garage-door` plays.
- Race, `pilot.js` clean: 84.9 s and a win by 20 m. The README had 84.9 s and 23 m, so pace is unchanged.
- `aquarius` and `aquarius-after` start and render. No page exceptions in any run.

## Cross-edit
- `systems/sunday.js`: the garage step's objective string only. Logged in CROSS-EDITS.md.

## Still open
- The bikes are still the kit's one superbike mesh, in different paints and angles.
- The walkers still wear their shoes; the socks story is not shown.
- Theo's branch (aquarius-after) has no prop.
- Not checked in the Mac app: memory, and `WEBGL_provoking_vertex`.
- The world map/atlas line for route 17 needs the lead.

## Note for the next pass: keep it rural
The user approved the Boatyards location and wants the garage to read as a rural-ish garage. Keep it that way. Do not push it toward industrial or dockside:
- Leave the barn-red timber shop, the live oaks and redwoods, and the plank fence as they are.
- Do not add cranes, container stacks, warehouses or a brick quay street. This rules out the audit's "converted brick dock warehouse / Kessler docks kit" idea.
- The one container in the yard and the hulls on stands are the limit; if anything, thin them out.
- The open items above (the bike mesh, socks, Theo's branch, Mac app checks) are neutral on this.

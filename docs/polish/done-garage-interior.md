# Naomi's garage, inside (garage-interior, polish wave 4, 23 Dec 2026)

The job: everything inside Naomi's garage at the Boatyards (Sunday, Aquarius). It is a lived-in rural shop where a gifted mechanic works and races. The floor stays clean ("Naomi did the floor"). The clutter goes on the walls, the benches, the shelves, the fridge and the roof. People, doors, walk paths and the scene cameras are unchanged.

## Files

- `routes/aquarius/garage-dress.js`. This file is mine.
  - `gdDress()`: my pass on the inside.
  - `gdChest`, `gdTable` and `gdEngine`: new versions of three big pieces from garage.js.
  - `gdArt()`: the pictures.
  - `shopLife()`: w4-boatyards' first pass, handed over with this file and kept word for word. See "Incident" below.
- `routes/aquarius/garage-props.py`, which writes `garage-props.js` (GPROPS, 229 kB). These are props from the game's own prop pack (Poly Haven, CC0, `props/CREDITS.md`): three brass goblets used as trophies, and the books used as shop manuals. Nothing was downloaded.
- Cross-edits, all logged in CROSS-EDITS.md:
  - `files.txt`: `garage-props` goes before `garage-dress`.
  - `build.js` buildRoad: `if(typeof gdDress==='function')gdDress();` after `garage();`.
  - `garage.js` (inside, handed to me): two guards. One is for the roll cabs. The other is for the bike table and engine stand. The old code stays as the fallback, with the same places and the same GA.props.
- Tools are in `docs/polish/tools/garage-interior/`:
  - `plan.mjs`: the scene's own cameras.
  - `both.py`: before/now jobs.
  - `shoot.mjs`: jshoot with absolute page paths allowed.
  - `sheet.py`: contact sheets.
  - The test pack is built from the live files into my scratchpad (`gtest/mk.sh`). The tracked page was not packed by me.

## What's new inside

- **Light:**
  - Six fluorescent fittings hang on chains from the tie beams, two tubes each, one fitting a little dim. They also light the shop: they are pushed into SHOPLAMPS with a `tube` flag (power .32, radius 3.6), so shopLight() lights the bay from them, and garage.js's lamp loop draws no enamel shade for a tube (one guard).
  - A sheet of daylight comes in at the roll-up door. It is only drawn when the door is up and the sun actually comes in by that wall; in these shots it doesn't, so it is not visible.
- **Her racing:**
  - **The lap board** by the roll-up door: HARBOR GRADE → top. Her times come down 1:28.1, 1:27.0, then **1:26.4 circled "best"**, which is the "minute twenty-six" in road: aquarius. Odell 1:38 and Pru 1:41 (V-Rods). In red: "lean later!", which matches Naomi's "You lean late." It reads clearly in the sun-naomi two-shot.
  - A trophy shelf over the hooks: four brass cups on black plinths with brass plates, and two riders' cups on marble feet.
  - Three race photos above the shelf: her knee down on the Grade in the white helmet with the red line, a podium, and the summit lay-by with the mast.
  - The BLACKWOOD HILL CLIMB · 600 CLASS · 1ST · 2005 banner over the fairing shelf.
  - Her white and red leathers on a hanger, with knee pucks, behind the machines.
  - Two spare wheels on hooks.
  - Two helmets and gloves on pegs over the front roll cab.
- **The work:**
  - Shop manuals and box files over the desk, and a cork board of job sheets with pins.
  - A louvred panel of parts bins.
  - A parts washer against the back wall, lid up, with brush and tap. It is in GA.props, so people walk round it.
  - A socket tray, five spanners and a torque wrench on the bench. Faded rags over the bench edge and the cab's handle.
  - A paper-towel roll, outlets with conduit, and a unit heater up in the corner.
  - A yellow-lined lift bay. The epoxy is turned up the walls a hand's width (cove), so the floor meets the walls cleanly instead of in a seam.
- **The waiting:** a drip coffee maker with its pot, three mugs and the sugar tin on the fridge, by the sofa.
- **Replaced pieces** (same places):
  - Roll cabs: deep red enamel, seven drawers with dark reveals and full-width aluminium pulls, a black top mat, casters, a side handle, a maker's plate, scuffs and stickers; on the back, a power strip with its cord and a magnetic tray.
  - Bike table: now a scissor bike lift with a tread-bar deck, tie-down rings and a foot pump. Same deck height, so the eleventh machine still stands on it.
  - Engine: now an inline four on a stand with casters. It has the crankcase and covers, black finned barrels, the head, the cam cover, exhaust and inlet stubs, and the sump.

Every object the script names here can be seen:
- the steel door
- twelve machines, one up on the lift table
- the 911 on the lift, in the afternoon
- the bench (brakes, tyres and springs on the trolley and the whiteboard)
- the hooks and the broom
- SOCKS ONLY
- the shoes on the mat
- the tape
- the spreadsheet (shopLife's computer)

## Second pass (the lead's floor / lift / light, 23 Dec evening)

- **Floor:**
  - The white void is now pale-grey sealed concrete: FLOOR .66, with a fine aggregate in k 23.
  - Its sheen now gives back light only where there is light (`ao²`), so the lamp pools read on it and the corners stay dark. Before, it was a warm glare everywhere.
  - Saw-cut joints in a 3.3 m grid.
  - Faint tyre marks from the roll-up door to the lift.
  - A stain where the 911 stands and one by the bench. The drain is garage.js's.
  - I kept it pale, not mid-grey. The script says "White floor" and "Naomi did the floor", so it should still read as light and freshly done.
- **Lift (gdLift, gdArms):**
  - Dark blue-grey channel columns on grey base plates with anchor bolts. The red bases are gone.
  - Each column has a hydraulic cylinder, a chrome ram, a sheave, chains, and a lock ladder in its slot.
  - Overhead bar with a black foam safety bumper, a limit switch and the equaliser cables.
  - The power unit has a motor, a reservoir, and a control box with a green button and a lowering lever. Its hose runs up and over.
  - Carriages and two-stage telescopic swing arms with round rubber pads. The pads are in the same places, so the car sits as before.
  - The yellow toy drain is now a dark waste-oil tank with a funnel. The creeper is muted.
- **Light (gdLight):**
  - Base level .13. Walls and corners fall to about half.
  - The six fluorescent fittings give tighter, cooler pools; the enamel lamps give warm ones.
  - Day comes in at the roll-up door's mouth, deeper than before, and at the five windows.
  - The global indoor tint is less orange.
- **Fridge (gdFridge):** an old cream two-door with a rounded top, freezer and main doors with chrome handles, a kick grille, magnets holding a menu, a photo, an entry form and a drawing. The coffee maker still sits on top.
- **Sofa leather:** not done. furn() hard-codes the matte material. It is a nit for later.

## Shots (`docs/polish/shots/garage-interior/`)

- `before-now-scenes.jpg`: the scene's own cameras:
  - sun-naomi, both sides
  - sun-hooks
  - the afternoon wait from the sofa, empty and with the 911 up
  - the car on the lift
  - the walk-in camera at the sofa and the back wall
- `before-now-room.jpg`: six room views (as w4-boatyards' y-20…25).
- `raw/`: every frame. `before-*` is the tracked page packed at 17:36; `now-*` is the first pass; `now2-*` is the second (final), which is what the sheets show.

## Harsh critic: what still isn't right (after pass 2)

- **The floor** is no longer a void. It reads as concrete with joints, a sheen near the lamps, a stain under the 911 and tyre tracks.
  - The yellow bay lines are now the loudest thing on it. They could be thinner, or faded to ochre.
  - The light pools are visible but soft. Vertex lighting on the floor's grid limits how tight they can be.
- **The light** has real falloff now: darker corners and the roof, cool fittings, warm enamel lamps, day at the door.
  - The board-and-batten walls are still warm and evenly bright. From the sofa it still reads more "bright barn" than "moody shop".
  - A stronger pass needs per-pixel light in day.js, not per-vertex.
- **The lift** finally reads as a real two-post lift: dark columns, cylinders, chains, arms with pads, a bumper bar and a power unit.
  - The lock ladder and chains are thin and get lost from the sofa at f 46.
- **The fridge** is the right shape, but at the sofa's distance its cream body still sits low and narrow beside the tyre rack. It could pass for a filing cabinet until you are close.
- **The engine on its stand** is still a big pale block in the sun-hooks foreground, the weakest object in that close-up.
- **The rear of the roll cab** is the largest shape in the wait shot and is a plain red panel.
- **The machines** along the back are still the kit's few bike meshes, so the row repeats.
- **The sofa** is still flat matte (leather wasn't done: furn() hard-codes k 22).

## Incident

At about 17:45 I wrote garage-dress.js fresh. I didn't know w4-boatyards had just created it with `shopLife()` moved in, so shopLife was overwritten for about an hour. It is restored word for word from the 17:36 pack. The tracked page (packed 17:44:50) always had it. This is logged in CROSS-EDITS for w4-boatyards in case shopLife changed during the move.

## Tests

- `node systems/test.mjs`: all 37 passed (rerun after pass 2).
- The test pack loads (`ready 1`) with no exceptions logged by the shooter (pass 2 included).

## Nits for later

- The engine on its stand reads well from across the shop, but in the hooks close-up its polished cam cover is a big pale box at the frame's edge.
- The rag over the bench's front edge is a flat card. The fairings on the high shelf are solid half-cylinders. The lift's lock rack is a white strip.
- The tyre-rack wall, the fridge stickers and the whiteboard are untouched from earlier passes.

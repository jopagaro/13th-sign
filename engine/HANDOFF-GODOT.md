# Handoff: Friday night in Godot (branch `godot-world`)

Updated 20 Dec 2026. The game runs in Godot 4.8 (`engine/`). The web pages are no longer the game.

## How to play it
Open `engine/` in Godot 4.8 and press Play. The project starts Friday in the classroom. From a terminal in this worktree:

    Godot --path engine

To start partway through the night, add `-- from=<step>`. The steps, in order:
classroom, hall, room, sneak, courtyard, keep-up, altair-street, altair, leaving, aries, cruise, siberia, gemini, going-home, race-home, service-entrance, bed.

Controls: WASD or the arrows move or drive, E gets in and out, Shift runs or boosts.

The converted art (`assets/roads`, `places`, `people`, `cars`) is not in git, for size and licence reasons. Rebuild it with the export tools in `engine/tools/` from the web game's files.

## What is done
Friday plays in one Godot scene without loading screens or fades. Road sections meet at joins, and shader cuts hide overlapping stretches as the story progresses (`_scenery` in `scripts/world.gd`).

- School → Keep Up → Altair's street and club
- → Aries race → Long Pier
- → the drive behind Aria to Siberia (she leads and waits, and you park at the kerb)
- → walk into Siberia, find Gemma
- → Gemini race on Marcus's bike → back inside
- → 3:15 AM: Siberia moves, with Eli inside, to the start of Going Home
- → race home over the bridge, through the tunnel onto Keep Up's pass, and in through the school gates
- → service yard → North Hall stairs → Room 207 → bed → the ending

At 3:15 AM the club and Eli move roughly 4.3 km together to meet the route home. Simply aligning Going Home to the fixed club would leave a 3.76 km gap at its tunnel join with Keep Up. Fixing that seam requires a connected road layout and corresponding scenery, race centerline and tunnel join.

**Fixed in this round:**
- Siberia's door is open, and the club sits at street level.
- Siberia's entrance had a strip of floor with no collision. `tools/extend_floor.py` fixes it in the asset.
- You can see into the corridor from the street.
- Marcus's bike is at the kerb.
- Aria's car has its own light (it read as black before).
- Gemini's loop no longer starts the race at the wrong place.
- The follow camera now checks for walls from Eli's head, so it shouldn't sit behind walls. This is not yet checked in a picture.

## Campaign continuity

A strict, single-process Godot 4.8 run started in the classroom and reached all 17 steps in order. Eli walked the teaching wing and North Hall, waited for Vera's text, snuck out, boarded the Porsche, raced to Altair, met the group, followed Aria to Siberia, met Gemma, raced her on Marcus's bike, returned to the club for the 3:15 beat, raced back onto campus, and went to bed in Room 207. The test waited for Vera's final text thread before exiting. This run verifies story progression, movement, race handoffs and scripted interactions. Rendering still needs a visual pass.

- The classroom aisle is now walkable without stepping onto desks. Waypoints pause while Eli listens to Ms. Sinclair.
- The courtyard capture had a wall covering the teaching wing stair arch. The exporter now opens that one wall while preserving the surrounding surface and UVs. To regenerate a local courtyard, run `python3 engine/tools/place_glb.py engine/assets/places/courtyard`, then `Godot --headless --path engine --import`.
- Eli's live Porsche now starts at its parking space. Previously only its driving coordinates had been set, leaving its model and the interaction at world origin until driven.

## Known rough spots (polish round, after sync)
- The lighting, glow and fog from the web version haven't been rebuilt. Siberia especially looks flatter than on the web.
- The outside wall of Siberia is a plain stand-in that differs per road.
- Doubled doors, a stray tree inside a hallway, and flickering surfaces. These happen where copied geometry overlaps (two copies of the same thing).
- Clipping through walls has been reported. The camera fix above is the first step, and the next is checking the halls and clubs for missing collision. Tell us where it happened.
- No rider is shown on Marcus's bike. Classmates stand instead of sitting. Aria and Gemma use stand-in figures.
- Room 207's window shows daylight at 3:40 AM. The camera ends up outside the room's wall near the bed.

## Where to pick up
1. Replace the 3:15 AM Siberia relocation with a physical route from the club to the return tunnel, then run the whole campaign again.
2. Check the camera and walls in a rendered campaign run, especially stair landings and Room 207.
3. Begin the art pass after the route is settled. Start with Siberia's lighting and doubled geometry.

## Testing notes for the next session

From the repo root, run `python3 engine/tools/test_friday.py`. Pass `--godot /path/to/Godot` to choose the executable. Build and import the local assets first. The runner combines the three routes under `tools/fixtures/`, starts the default campaign, fails on stalls, and checks the complete step order and final text.

- `world.gd` takes test args after `--`:
  - `from=<step>`, `pilot=1` (autodrives races), `follow=1` (autodrives the cruise and roads).
  - `walk=` takes `;`-separated points. `@place` switches which place's coordinates the points use.
  - `walk_file=<path>` reads one point or command per line and ignores comments. With `from=<step>`, `strict=1 until=<step|ending> quit_after=<seconds>` stops on stalled waypoints or a timeout.
  - Walk commands include `use`, `exit_vehicle`, `to_car`, `to_mbike`, `dialogue_<id>`, `wait_race_<step>`, `wait_<step>`, and `follow_until_<step>`.
  - Pictures: `snap_every=`, `out=`, `quit_after=`.
- Keep test windows off the screen. Run them positioned off-screen, and the snap code forces a draw.

# campus-look: the newer outdoor spaces (24 Dec 2026)

The user, playing: "the new build common spaces outside should be better looking its a bit hard to look at". The lead, after the plan: "go for it i want as good as possible".

## What was hard to look at (before, `docs/polish/shots/campus-look/before/`)

- **Forecourt / Main's east front**: 600 m² of one flat, pale gravel (k 101 at 1.35× by day) running straight into the foot of a 70 m façade of 13 identical bays; nothing to stop the eye but a small gilt-looking founder. By night a flat blue-grey field: the two lamp posts glowed but lit nothing.
- **Gravel walks** (west walk, Whitcombe's walk): nearly white beside the dark red duff and the lawn, the harshest contrast in the school; laid 2 mm over the lawn (flicker at range).
- **Service lane and yard**: plain tarmac, untouched by any shadow (the lane is outside the yard's 56 m sun-shadow map).
- **At dusk and night, everywhere new**: every lamp, lantern and porch light out here is a glow only (the yard's 40 real lights are all used in the quad and car park), so the ground under them stayed dark: no pools, no lit doorways, nothing to read the space by.
- **No contact shadows**: benches, lamp posts, urns, the founder's plinth, the avenue's redwoods and the walls' feet all sat on the ground without touching it.

The quad and avenue by day were already close to the bar; the avenue lacked tree shadows past ~80 m in the morning.

## What changed (all in the yard scene, dressing and look only)

Files: `opening/campus/patch.py`, `opening/campus/look.js` (new, mine), wired into `opening/build.py` PATCHES after grounds.

1. **Far sun/moon shadow** (patch.py): a second static shadow map (4096², 360 m across, centred on the campus) baked with the near one whenever the hour changes, read where the near map ends (blended over its last 3%). The avenue, service lane, the far forecourt and the west get the redwoods' and walls' shadows. No per-frame draw.
2. **Gravel** (k 101): darker, warmer, in pebbles (albedo ≈ .30 by day, was ≈ .52).
3. **The forecourt's ground** (new k 130, one quad, the old gravel quad's material): raked gravel with wheel ruts round the founder and along the drive and the avenue's mouth, lawn panels in the corners behind a stone kerb (outside the carriage ring and the drive), a flagged walk from the porch steps to the circle, flags under the two benches.
4. **Main's east front**: a planted bed along its foot either side of the porch (stone kerb, clipped box hedge, lavender in front, roses/phlox/foxgloves behind, clipped yew cones between the bays), climbing roses up the two pilasters by the porch, stone urns with box balls at the steps. All off the walk areas.
5. **The founder**: old bronze (k 131: dark, verdigris where the rain runs, rubbed bright on top) instead of the shared gilt-bronze.
6. **Service lane and yard tarmac** (k 34, north of the ring only): patched, oil-stained, a wheel track, moss and grit at the walls' feet.
7. **Walk edges**: flush stone edging along the west walk and Whitcombe's walk; the walks lifted to 14 mm (no flicker).
8. **Night**: warm pools of light under every glow-only lamp and lantern out here (avenue, forecourt, west lawn, Whitcombe, Kitchen Court, service yard), and lit faces: Main's porch and door, Whitcombe's door, the kitchen door, North Hall's west door, the founder's plinth. One blended pass (light multiplies what is there, plus a small warm share).
9. **Contact shadows**, day and night: soft darkening under benches, lamp posts, urns, yews, the plinth, gate piers, the bed's kerb, walls' feet, and every avenue redwood.

Nothing that stands or is walked moved; no new occluder or lamp is kept (the yard's caps). Wayfinding's signs and plaques untouched.

## Round 2 (after the lead's "as good as possible")

10. **Whitcombe's window boxes**: white painted boxes under the eight lawn-front windows (both floors), geraniums and alyssum, trailing ivy.
11. **The avenue**: redwood needles drifted against both kerbs, a paler worn line where the wheels run.
12. **More lit doors at night**: the kitchen door, North Hall's west door, Mr. Briggs's workshop, the laundry's yard door; the pools and the founder's wash made stronger after the round-1 sheet.

## Pictures

- Same cameras, eye height, Fri 4:00 PM / 6:40 PM / 9:30 PM and Sat 9:50 AM: `docs/polish/shots/campus-look/before/`, `after-round1/`, `after/` (final).
- `docs/polish/shots/campus-look/sheet.jpg` (before over final after, by area and time); `sheet-round1.jpg` (before over round 1). The quad row is the bar, and is unchanged.
- Tools: `docs/polish/tools/campus-look/` (views.js cameras, run.sh, run2.sh, build.py test build, perf.js, sheet.py).

## Frame time

`perf.js`: the yard's own draw at six cameras (Fri 4 PM and 9:30 PM), 40 frames each, two rounds, the two builds interleaved twice in one browser. Sum of medians 112.5 ms → 117.3 ms (+4%); single cameras moved −22% to +34% between runs, the quad (untouched) included, so the difference is inside the headless noise. What it costs: one extra shadow lookup outside the near map, the forecourt's shader branch, one small blended pass (≈120 quads), and ~600 more cut-out flower cards. The far shadow map is baked only when the hour changes (64 MB of GPU memory).

## Checks

systems/test.mjs 58 pass; stealth/test.mjs 81 pass; road-story --drive exit 0; parsecheck on the Opening build: 59 scripts; the build reaches window.ready with no page errors (default start). With the shooter's free camera at Friday 3:30, `wBasis` in wayfinding's new opening/wayfind.js throws (also in a build without campus-look: not mine).

## Not done / left

- The real Opening is **not packed** (the user is playing; same hold as wayfinding and hitch). opening/build.py includes the patch, so the next build has it.
- Dusk (6:40 PM) uses the yard's dusk preset, which reads almost as night; that is the shared yard light, not changed here.
- The founder figure is still a few prisms; only his material changed. A sourced statue would be the next step.

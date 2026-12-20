# The 13th Sign handover

## Start here

The user's current priority is a continuous, playable world that supports the story. Let Eli leave class, descend the teaching tower, cross Redwood Academy, and enter North Hall. Let him park, get out, and walk through club doors in both directions. Progress the story at those real places. The user explicitly redirected work away from small art, signage, HUD and shader changes. Longer term they want an original mid-2000s console look with expressive school characters and a strong street racing world. The approved plot, schedule and character decisions are in [CAMPAIGN.md](CAMPAIGN.md).

The current game is the `wt-game` worktree on branch `dorm-demo`. Start with [PLAY.html](../PLAY.html). The latest gameplay checkpoint is local commit `4cf24b3`. GitHub's last verified commit is [4793c44](https://github.com/jopagaro/13th-sign/commit/4793c44860f25bd3d5ee7864d97dc95bdae68315), one gameplay commit behind. The user asked for that remote checkpoint before changes. The campus and Siberia subagents hit their usage limits during the last session. Their completed files are accounted for below, and no Siberia integration patch was delivered.

| Entry in PLAY.html | Current behavior |
| --- | --- |
| **Play from the start** | Plays Friday using the existing opening. The classroom still opens directly into North Hall. The campaign now uses the joined Altair page. Later races and the return to Room 207 are already wired. |
| **Walk through Altair** | Starts in the Porsche on Marlowe Street. Walk into the club, meet Vera and Aria, walk back out and get into the Porsche. This isolated playthrough continues into Aries and preserves the main save. |
| **Altair to Room 207** | Starts inside the joined Altair page and continues Friday from there as an isolated run. |
| **Teaching wing preview** | Starts in English class and adds the physical classroom doorway, teaching corridor and three tower stair flights. It reaches the ground-floor west doors. The doors do not connect to the quad yet. |
| **Classroom cast study** | Separate playable older opening at [art/look/school/The-13th-Sign-Opening.html](../art/look/school/The-13th-Sign-Opening.html#alone&m=friday&s=classroom). It has Eli's revised rig and body, the distinct students and teachers, and Vera's uniform. It was opened for the user in Chrome. Darius and the recent connected-world changes are absent. |

## Joined Altair in the main campaign

The authoritative mission table is [systems/friday.js](../systems/friday.js). The `altair-street`, `altair` and `leaving` steps all point to `altair-one/The-13th-Sign-Altair-One.html`. The packer adapts the existing renderers into one WebGL context. The opening uses the same general approach for other interior doors. The club and exterior keep their standalone pages as separate menu entries.

- [altair-one/build.py](../altair-one/build.py) packs the current interior and exterior sources and the shared character assets. [adapt.py](../altair-one/adapt.py) uses exact source matches. If a new edit breaks a match, inspect the intended scene change and repair the adapter.
- [stage.js](../altair-one/stage.js) maps position, heading and camera across a door. It draws the adjoining space through the opening while the player moves between the renderers.
- [night.js](../altair-one/night.js) coordinates opening the door, Vera's optional conversation, Aria leaving with Eli and the conversation at the cars. Approaching Aria's side of the street or the driver's door triggers the outside exchange. The Ducati is gone on the return. Aria's red car comes from the current street vehicle pack.
- Story flags remain `dlg.altair-vera-won`, `dlg.altair-vera-lost` and `dlg.leaving`. The first pair determines what Eli tells Charlie later. The last flag survives the handoff to Aries. Continue on the `leaving` step with `dlg.leaving` set restores the objective to get back in the Porsche and does not repeat the conversation.
- The road-to-street arrival and the street-to-Aries transfer still use page changes. The continuous part currently covers the street and club. A complete desk-to-bed keyboard run remains open.

## Teaching wing preview

The recovered wing geometry and baked light are in [opening/wing/](../opening/wing/). The regular opening builds from the same shared files. Passing `--schoolwalk` adds the wing and writes a separate HTML file. Its save uses the same mission step names. In the preview, `hall` resumes upstairs in the wing when the player has yet to reach Room 207. The normal `hall` resumes in North Hall.

- [opening/wing/adapter.py](../opening/wing/adapter.py) reuses the classroom renderer. The runtime fixes handle already decoded animation and mesh arrays and supply a valid camera during render warm-up.
- [opening/wing/director.js](../opening/wing/director.js) installs the light volume, connects the classroom threshold and updates the stair objective. [opening/shell.js](../opening/shell.js) checks doorway headroom relative to the floor height, which matters because the classroom-side wing threshold is above the quad.
- The browser test waited for Vera's conversation, positioned Eli near the classroom door, crossed with movement input, and followed the actual collision and stair height down from 8.1 m to 0.3 m. Direct resume at the `hall` step also rendered successfully. The route from Eli's desk to the door still needs a full keyboard pass.
- The west doors are the physical end of the preview. A screenshot of the endpoint is [opening/wing/ground-floor.jpg](../opening/wing/ground-floor.jpg). The default campaign keeps the old opening until the campus crossing is complete.

## Build and verify

Run from `wt-game`. Built single-file HTML pages embed the mission data. When the mission table changes, rebuild the opening, joined Altair, Siberia and all five road pages used by Friday.

```sh
python3 -B opening/build.py
python3 -B opening/build.py --schoolwalk
python3 -B altair-one/build.py
python3 -B siberia/build.py
(cd routes/keep-up && python3 -B ../../racekit/pack.py --out The-13th-Sign-Keep-Up.html)
(cd routes/aries && python3 -B ../../racekit/pack.py --out The-13th-Sign-Aries.html)
(cd routes/altair-to-siberia && python3 -B ../../racekit/pack.py --out The-13th-Sign-Altair-to-Siberia.html)
(cd routes/gemini && python3 -B ../../racekit/pack.py --out The-13th-Sign-Gemini.html)
(cd routes/going-home && python3 -B ../../racekit/pack.py --out The-13th-Sign-Going-Home.html)
node systems/test.mjs
node routes/road-story.test.cjs --drive
git diff --check
```

The last run passed **33 mission tests and nine simulated drives**, covering both outcomes of each race and the drive to Siberia. These tests exercise mission state and physics. Browser coverage was separate.

The muted Chrome launcher is in the adjacent character handoff. The path below assumes that local folder is present and Chromium Headless Shell is installed. The launcher creates a numbered test profile in the working directory. Keep profiles and logs out of Git.

```sh
launcher=../character-work/handoff/scratch/agents/launch-gpu.mjs
LIVE=1 node "$launcher" PLAY.html altair-one/walk-check.js
LIVE=1 node "$launcher" PLAY.html altair-one/check-resume.js
LIVE=1 node "$launcher" PLAY.html opening/wing/check.js
PROBE_OUT=/private/tmp LIVE=1 node "$launcher" PLAY.html altair-one/check-door.js
```

- The Altair keyboard pass started in the vestibule, walked to Vera and Aria, exited the same door, and got in the Porsche. It entered Aries with both dialogue flags. It did not reposition Eli. The doorway probe separately verified entry and exit after positioning Eli near each door. WebGL reported zero errors at its tested checkpoints.
- The Altair resume test writes a saved outside conversation, opens the current exit step, and checks the restored dialogue state and boarding objective.
- The wing probe uses scripted steering. It checks the door crossing, location and stair floor height. Set `PROBE_OUT` to an existing directory if you want its image.

## What to build next

1. **Teaching wing to daytime quad to North Hall.** The adjacent local archive has the earlier courtyard day implementation under `character-work/handoff/scratch/agents/campus/deliver/try/courtyard/`. Its `courtyard.patch` passed `git apply --check` from the current game worktree. Inspect the additional courtyard media that ship with it before applying. Wire the west door at about `(20.65, 0, 0.3)`. The exact mapping and the North Hall porch details are in `character-work/handoff/agents/schoolwalk.md`, around lines 181–198. The yard wrapper currently clips around the North Hall porch. Extend the doorway mask and clip plane for the tower. Test seeing through both doorways, collision on either side and the full walk from the desk to Room 207. Keep Caldwell's night patrol and the alternate service entrance working. Promote the preview only after the daytime walk is complete.
2. **Park and walk into Siberia.** The drive has a working parking bay. The next step opens the club on a separate page. Connect the real bay and entrance using the same doorway pattern if the renderers can share a context, or build the entrance walk as a testable intermediate step. Preserve Gemma's key conversation, the optional Theo, queue and barman talks, the Gemini return and Charlie's room check warning. See `routes/altair-to-siberia/`, `siberia/` and the local `character-work/handoff/agents/carjoins.md`. The last agent left no new Siberia files.
3. **Then merge the distinct cast into the current opening.** The earlier preview and build hooks live in `character-work/handoff/scratch/agents/wiring/swap/`. The long-form notes are in `character-work/handoff/agents/wiring.md` and `school-cast.md`. Preserve approved faces and clothes. Darius has an approved A1 low fade and an earlier single-person lab export, but a full-cast merge is unverified. Keep the current service entrance, patrol, bedtime dialogue and Vera phone ending. Check walking, stairs, sitting and car animations in motion before proposing the swap.

The earlier Marlowe Street, race paint, classroom lighting and HUD studies remain under [art/look](../art/look/). They are available for comparison when the user returns to art. The approved Ridge Gate race in `game/` should remain as-is.

## macOS demo app

The app source and packer are in [mac-demo](../mac-demo/README.md). Build it with `python3 -B mac-demo/build.py`. The generated bundle contains the packed game files and opens a native scene picker. The native picker opens the campaign, joined Altair scene, teaching wing, updated cast study and Aries. It launches each packed scene in Chrome, with the default browser as a fallback. The first embedded WebKit build displayed a blank window and was replaced. Saves belong to the browser. Keep generated app bundles out of Git.

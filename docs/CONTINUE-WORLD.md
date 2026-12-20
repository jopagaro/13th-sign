# The 13th Sign and the connected world

## Pick up here

The user wants story and world integration first. Make Friday a space Eli can actually move through. Walk across campus, through doors and up or down the stairs. Keep places, cars and story beats in the right order. The user explicitly redirected work away from signs, HUD tweaks and small shader details. The broader visual direction remains an original 2000s console game with expressive school characters and a better street racing world. Follow the approved story in `wt-game/docs/CAMPAIGN.md`.

The verified GitHub checkpoint is [43e5942 on dorm-demo](https://github.com/jopagaro/13th-sign/commit/43e594229eb17508f1833cfc948b450bd605b92c). That commit contains Friday from English class to Room 207, a working service entrance, both club visits, the race branches and the writing. The user asked for this backup before changes. GitHub confirmed the remote ref. Edits since then are local.

## Current local work

`wt-game/altair-one/` is a local prototype that shares one WebGL context and connects Marlowe Street and Altair through the physical door. I copied its earlier prototype from `character-work/handoff/scratch/agents/clubdoors/altair-one/` and adapted its source transformer to the current street and club scripts. It builds successfully from `wt-game` with `python3 -B altair-one/build.py`. The main game still points to the separate street and club pages. The current artifact is `altair-one/The-13th-Sign-Altair-One.html`.

Start an isolated campaign visit by opening the joined HTML with `#alone&m=friday&s=altair-street`. Resume at the bar with `#alone&m=friday&s=altair`, or on the way back out with `#alone&m=friday&s=leaving`. Test the complete path from getting out of the Porsche to getting back in and reaching Aries. Test the same doorway in both directions, the optional Vera conversation, Aria following Eli, the parked red cars, the absent Ducati and the save on entering Aries. Use a muted headless browser. The inherited launcher is `character-work/handoff/scratch/agents/launch-gpu.mjs`. The earlier comparison work used Metal in headless Chromium. Check for GL errors and capture what Eli sees at the door.

Important details to check before switching the campaign over:

- The prototype overrides scene URLs locally. Set all three campaign scene paths to the joined page only once traversal works. Keep the older standalone scenes accessible.
- Aria's car is supplied by the current street's `vehicles.bin`. The copied prototype's separate `aria-car.*` is redundant.
- The copied prototype uses its own women and men packs. Check against the current approved cast and hair before enabling it. The street's seven shadow uniform slots need to match the count of actors sent by the draw call.
- The current bedroom checks `dlg.altair-vera-won` or `dlg.altair-vera-lost`. Preserve those flags. The new segment should retain `dlg.leaving` on the handoff to Aries.
- Test a saved arrival, saved exit and a lost Keep Up race. Keep the temporary comparison folders out of any campaign commit.

## Next playable connection

The classroom currently opens into North Hall directly. The intended walk leaves a separate teaching wing, descends its stairs and crosses the quad before entering North Hall. See `agents/schoolwalk.md` and its saved code in `scratch/agents/schoolwalk/opening/`. Integrate it with the current `wt-game/opening/` and preserve the working Friday night service entrance, patrol, bedtime and Vera text. After that, match the Keep Up parking position to Marlowe Street and connect the Siberia road and club. See `agents/carjoins.md` and `agents/clubdoors.md`.

## Parked artwork experiments

`wt-game/art/look/` contains local-only Marlowe Street, Aries, classroom light and HUD comparisons. No campaign file imports them. The old classroom repeats recolored versions of Eli. The existing distinct-cast and new-rig study is in `scratch/agents/wiring/swap/` with matched stills under `wt-game/art/look/school/frames/`. Keep the approved faces and appearance decisions. Resume the cast pass once the movement through the opening works.

## User playtest

I opened the existing playable cast preview in Google Chrome at the start of English class. The published copy is `art/look/school/The-13th-Sign-Opening.html` and the launch hash was `#alone&m=friday&s=classroom`. This is the distinct-cast prototype from the handoff. It includes Eli's revised body, the revised student and teacher cast, and Vera in uniform. Darius and the latest connected-world changes are absent. Chrome accepted the launch command. The regular campaign remains available via `wt-game/PLAY.html`.

The new doorway test body is `wt-game/altair-one/check-door.js` for the project's headless launcher, with `PLAY.html` as the initial path and `PROBE_OUT` set to the desired screenshot directory. It positions Eli at the doorway, then exercises the interaction and collision checks.

## Doorway verification and launch link

Muted Chromium verified both directions of the Altair doorway on the same page. The mission updated from `altair-street` to `altair` on the way in and to `leaving` on the way out. WebGL returned zero errors at all three checkpoints. The probe used keyboard movement after positioning Eli near the door and simulated completing the two club tasks before testing the return. It was not a complete walk from the bar. Captures are `wt-game/altair-one/altair-door-{open,entered,left}.jpg`. I added **Walk through Altair** to the local Play menu. It uses an isolated save. Play from the start still uses the checkpoint's separate club and street scenes.

I added a conversation trigger that also works from the driver's door, allowing a player to walk around the Porsche on either side. The next test checks the dialogue and actual transfer into Aries.

The final muted Chromium check passed. It crossed into `altair`, came back through the same door into `leaving`, played the outdoor conversation, sat Eli in the Porsche and navigated into a live `aries` campaign step with `dlg.leaving=1`. The test drove keyboard input through the doorway, repositioned Eli for the outdoor conversation and used the normal boarding interaction. It simulated the two interior club objectives, so a full keyboard run from the bar through the return is still open. Run that next before changing the default campaign paths. All 33 existing mission tests passed as well.

The next unbuilt leg is the separate classroom wing into the afternoon quad. Start with `agents/schoolwalk.md` lines 181–198 for the door coordinates and the absolute-height camera fix. The current school-cast preview is based on an earlier opening. Applying the model pack to the current opening should preserve the checkpoint's service entrance, final dialogue and text ending. A1 Darius had an earlier single-person lab export, but no verified full-cast merge was completed during this pass.

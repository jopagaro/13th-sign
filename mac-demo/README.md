# The 13th Sign for Mac

Build the demo with `python3 -B mac-demo/build.py` from the game root. It uses the installed macOS Swift toolchain and writes **The 13th Sign.app** next to the worktree. Use `--output PATH` to put it elsewhere. The app includes the packed campaign, standalone scenes and the updated classroom cast study. Copy the whole app bundle if you move it. The build uses an ad hoc signature for local use.

Double-click the app to open the Play menu. The window shows five buttons. Keyboard shortcuts open Altair (⌘2), the teaching wing (⌘3), the updated cast (⌘4) and Aries (⌘5). ⌘1 opens the Play menu. Open the app with the `--altair` argument to start outside Altair. Walking uses WASD, Shift to run, E to interact and Tab for the phone. Use the arrow keys to turn or click the game to look with the mouse.

The Mac app is a scene launcher. It opens the bundled WebGL scenes in Chrome or the default browser when Chrome is unavailable. Saves belong to the browser. The teaching wing preview ends at the west doors. Altair's street and interior connect through the same physical door. The cast study is based on the earlier school opening.

Run the built executable with `--verify` to check that all five launch URLs resolve to game files inside the app. Browser gameplay checks are in [the world handover](../docs/CONTINUE-WORLD.md).

Scenes join without black. When a scene goes on to the next page, the app loads that page in a second view under the one being played. The first scene keeps moving. When the new one has drawn its first frames, the app crossfades the two over 0.3 s (the page says so only once its frames come at an even pace and its canvas shows a real picture) and closes the old view (`beginJoin`, `finishJoin` in `main.swift`; the page side is `Sign13.join` in `../systems/sign13.js`). Both scenes are in memory for those few seconds.

`--check` runs silently: an invisible window (fully transparent, no Dock icon, clicks pass through). A window pushed below the desktop, as it was before, counts as hidden, and WebKit stops drawing. Commands: `wait N`, `until JS`, `shot FILE`, `rec SECONDS FOLDER` (ten blended pictures a second, both views during a join), `go PAGE`, or JavaScript for the scene being shown. During a join it prints when the new scene was ready, the longest frame of the old scene meanwhile, and the peak memory of both.

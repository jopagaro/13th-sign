# The 13th Sign for Mac

Build the demo with `python3 -B mac-demo/build.py` from the game root. It uses the installed macOS Swift toolchain and writes **The 13th Sign.app** next to the worktree. Use `--output PATH` to put it elsewhere. The app includes the packed campaign, standalone scenes and the updated classroom cast study. Copy the whole app bundle if you move it. The build uses an ad hoc signature for local use.

Double-click the app to open the Play menu. The **Game** menu has shortcuts for Altair (⌘2), the teaching wing (⌘3), the updated cast (⌘4) and Aries (⌘5). ⌘1 returns to the Play menu and ⌘[ goes back. Open the app with the `--altair` argument to start outside Altair. Walking uses WASD, Shift to run, E to interact and Tab for the phone. Use the arrow keys to turn if mouse capture is unavailable in the embedded player. The Game menu can open the current scene in Chrome.

The app uses the same WebGL scenes as the browser build. Its saves are kept separately from Chrome. The teaching wing preview ends at the west doors. Altair's street and interior connect through the same physical door. The cast study is based on the earlier school opening.

To exercise the embedded WebKit player, run the built executable with `--verify`. This checks the five launch targets, WebGL availability and the expected Friday mission steps. Browser gameplay checks are in [the world handover](../docs/CONTINUE-WORLD.md).

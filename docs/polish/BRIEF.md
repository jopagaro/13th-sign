# Polish round, 23 Dec 2026: shared brief for every agent

The game is **The 13th Sign**, a 2006-style WebGL racing + on-foot story game set in Northern California, one weekend (Friday night to Monday morning). The master is the git worktree
`/Users/johnpaulroche/coding projects/Racing/wt-master` (branch `master-build`). The user has just played the **whole game start to finish** and asked for a huge polish round.
Start with `README.md`, `PLAY.html` (the scene list in story order), `docs/CAMPUS.md`, `docs/CAMPAIGN.md`, `docs/map/README.md`, each page's own `README.md`, and `systems/{friday,saturday,sunday}.js` (the mission tables).

## What the user said (their words, lightly cleaned)

> I just finished a playthrough of the entire game, and it was fine, but there's a lot of things we have to address.
> - One agent looks for any time there's **clipping or glitching that the player moves with**.
> - A bunch of agents on **the art**. The art needs to be **more solid**. It needs to **disappear less**. It needs to be the **Bully aesthetic** of the game, but also **Northern California**, and just make the quality higher. Like the **polygonal trees** and everything. Everything just needs to look much better.
> - An agent for **the cars**: make the cars look better, better rendering.
> - Agents to make sure **the entire map makes sense**: one for **the school** specifically, another for **the roads**, and make sure the **continuity** of the game makes sense. You drive out one exit of the school and it goes **up into the mountains to the observatory**. You go **down into the city**.
> - A huge problem: going to **Bianca's townhouse** (Beaumont Street, the Libra dinner), the townhouses are **before the bridge**, when before they didn't even exist. The townhouses should be in a **very nice part of the city**, and they need to **look a lot better**.
> - I need **a rendering of the map of the world**, and we reorganize it based on where the roads go. You go **down the coast**; you can either go **across the Ascension Bridge** (basically the Golden Gate Bridge), or you can go **up into the mountains** when you're leaving the school.
> - The school in some renderings is **completely surrounded by redwoods**, which is what it's supposed to be; in others it's surrounded by **just normal trees**, which is wrong. It's supposed to be stuck **up in the redwoods**.
> - You go down to the coast side, which goes **under the Ascension Bridge**, and you're on the **north coast with the lighthouse**. If you keep going you can go **up through the mountains on the other side, around the mountain, to the interior**, which is where **the vineyard** is.
> - **The garages** we go to (Naomi's, Sunday) don't make any sense and look horrible.
> - **The city looks really good**; the quality fell off significantly by **Sunday**, and **Saturday is much worse than Friday**.
> - An agent to **render things that are referenced in dialogue**: e.g. you can't see the walkie-talkies when they hand them out from "dad's boat", so you have no idea what the kid is talking about. Many things in the dialogue make no sense because you can't see what's going on.
> - "This is a huge polish round. Everything needs to get refined. Visually the map needs to make more sense."

## Standing decisions (do not undo)

- **One continuous world, no cuts**: no fades to black, no page-load cards; doors open, stairs and grounds are walked (`docs/CONTINUE-WORLD.md`).
- **Art direction**: school and characters = Bully (PS2, 2006) look with an ethereal warm haze (like the Keep Up race start in front of the school: warm windows, wet reflections, soft haze). Racing = more hyper-real/cinematic. Painted cartoon-era procedural bricks, not photo textures. Prefer licensed, artist-made assets (see `art/CREDITS.md`, `props/CREDITS.md`) over code-built ones when a good one exists.
- The race-start school (Georgian east front) and the walked school (Gothic quad) are one building per `docs/CAMPUS.md`.
- Aria's car is red everywhere. Story, timeline and cast are approved; don't rewrite plot. Dialogue voice bible: `writing/VOICE.md`.
- **Mac app limit**: the Mac app (WebKit) kills a scene above 8 GB. Shaders with `flat` need `WEBGL_provoking_vertex` set to FIRST (see `opening/shell.js`). Keep page sizes and memory sane.
- Never commit `game/Ridge-Gate.blend` changes. Do **not** git commit or push; the lead agent does that.

## Tools

- Built pages are single-file HTML (e.g. `routes/<name>/The-13th-Sign-*.html`), opened with `#alone&m=<day>&s=<step>` (see PLAY.html). Add `?test` for test hooks where a page has them.
- Headless Chrome with GPU (Metal) is at `~/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`.
  Working examples of driving it over the DevTools pipe: `docs/map/shoot.mjs` (takes over the race camera via `camera()` / `at()` and shoots views), `racekit/shots.mjs`, `../character-work/handoff/scratch/agents/launch-gpu.mjs`.
- **Always wrap any headless browser run in the slot limiter**: `bash docs/polish/tools/slot.sh node your-script.mjs ...` (max 3 pages machine-wide; 16 GB RAM, a dozen agents share it). One page at a time per agent, viewport 1280x720 or smaller, kill the browser when done, and delete any `testprofile*`/`.profile*` folders you create.
- Put screenshots in `docs/polish/shots/<your-area>/` (git-ignored). Put scratch scripts in `docs/polish/tools/<your-area>/` or the scratchpad, not inside game folders.
- Look at your screenshots (the Read tool shows images). Judge by what is on screen, not only by code.

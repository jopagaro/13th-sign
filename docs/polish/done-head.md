# w3-head: one Ascension Head everywhere (23 Dec)

Ascension Head is the north end of Ascension Bridge: Leo's roundabout, the headland, tunnel 2's portal and the bridge. Keep Up builds the real one. Until now, Capricorn's far side, the Pisces road and the Long Way Home each built their own, different one. All three now draw Keep Up's, through one shared piece.

## 1. The shared piece (`routes/going-home/kroad-src/glue.js`, `gen.py` → `kroad.js`)

The piece is generated from Keep Up's own code, as part of `KROAD`; nothing in it is a copy. `KROAD.buildHead()` builds:
- the road from KU 4560 to 6172;
- the last 70 m of tunnel 2 behind its portal, shut by the dark (or `HEAD.bore` metres of it, for a host that drives on in);
- `tunHeadland` (the land, cypresses, overlook and lamps). Saturday's coast road under the side span (`tunCoastRoad`) is off by default (`HEAD.coast`): it lies on Keep Up's shore, and in a host's sea it showed as a dark band across the water;
- the whole bridge: anchorages, towers, cables, deck and furniture;
- **Leo's island** (`headIsland`): the same place and size as `routes/leo/places.js buildIsland`;
- **the old state road** (`headArmBuild`). It leaves the main road on the overlook's side just north of the island (KU 4770, left), through a bell-mouth with a visible junction: a parapet gap, kerbs, a give-way line and an "Old State Road / Observatory 4 mi" fingerpost. It runs up a cutting between stone wing walls to a 1911 portal, then a 46 m bore. `turn .35` lays it SSW, nearly parallel to tunnel 2, with its portal beside the harbour tunnel's. Keep Up's land is cut for it (`HL` → `headCut`, the trees skip it, one lamp moves).

`KROAD.drawHead(VP, eye, air, t, flip, res, {car, light})` draws the piece in the host's frame (`placePart`):
- `air` passes the host's fog colour and distance;
- `light` = {day, sun, sunc, amb} passes the host's sun and sky. gen.py's envPr patch relights Keep Up's stone, leaves and steel with it when `hday.w > 0`, so the piece takes golden hour, night, fog and dawn;
- the lamp halos dim with the day;
- the car's headlights light the piece.
Every chunk of the piece is in range wherever the host's eye is (Keep Up's s-ranges are for its own road); only distance and the view cull.

Helpers for hosts:
- `headEnd()`, `headArmK(u,v)` and `headArmUV(p)`: the arm.
- `headLand(p)` and `headLandZ(p)`: the piece's land under a host point, so hosts sink their own ground under it and meet it at its edges.
- `headWay()`: the way through for a road off the bridge and up the old state road, a metre at a time from KU 4872. It runs round the island on its west side, so the island is on the traveller's left, as a roundabout should be.
- `kProj` and `kHeight`.

Names:
- Everything is inside `KROAD`. The only new top-level names are `KROAD_HEADONLY`, in the new `routes/going-home/khead.js`, and the hosts' own prefixed `CAPHEAD`/`headX`, `PRH`/`prhX` and `LWH`/`lwhX`.
- A head-only host lists `../going-home/khead` before kroad, so kroad's copy of Keep Up's route.js leaves the host's `raceStep` alone.

**Nothing new runs in `KROAD.build()`.** Keep Up, Going Home, Virgo and Libra look exactly as before, without the island. Their island would sit in the main carriageway, and moving their race line is not mine. `KX.j` and `cars[].ku` are kept for w3-links.

**Textures.** The piece samples road, forest and bark, already in the kit, plus its own small sign sheet painted at run time (`kheadsigns`, 1024×456). None of Keep Up's own textures are packed. `racekit/pack.py` now keeps road, forest and bark for any page that lists `going-home/kroad`, even under `--skip`, so the old build scripts' `--skip hall,forest,bark` for Capricorn still works.

## 2. The pages

**Capricorn far side** (`routes/capricorn`): `head.js` (CAPHEAD).
- The old state road now comes down to the piece's 1911 bore. It is placed by `headEnd()`, and the page's own stone headwall portal sits where the road leaves the piece's land, at about s 7037.
- The far side's last stretch is lowered to suit: Z1 is about 41 m, was 96.
- The page's own bridge and strait set piece (`bridge()`) is replaced by `headBuild()`.
- Ground sinks under the piece and blends over 120 m. The far world gets a frame from the placed piece.
- The view at the end looks along the real bridge to the city.

**Pisces road** (`observatory/road`, builds `The-13th-Sign-Pisces-Road.html`): `head.js` (PRH).
- In the fog, the line runs off the deck at 2428, round the island and up the old state road into its bore. The page's own lined bore continues to its portal on the hillside.
- Before that, the ramp and the deck are Keep Up's bridge: BR marks moved, heights from Keep Up's.
- Marks from 2714 on are unchanged.

**The Long Way Home** (`routes/pisces`, builds `The-13th-Sign-Pisces.html`): `head.js` (LWH, `lwhRelay`).
- From 930, Keep Up's deck replaces Going Home's old bridge, toll plaza and tunnel-1 portal.
- At 2228 the line runs off the deck, round the island and up the old state road and its bore (to 2388). The page's own bore then carries it back onto the old line, re-joined at 2760, to 5 mm, with matching heading and grade.
- Everything after 2760 is where it was: tunnel 2, Blackwood Pass, Vera's join (`M.tun2[0]+30`) and the Lodge Gate.
- M.tun1 is now 2342–2760, so the dawn clock key there moves 138 m earlier.
- The toll plaza's "Blackwood Pass / Redwood Academy 3 mi" sign now stands just out of tunnel 1 (2790).
- The piece is lit by the page's dawn (`lightAt`): purple sky, lamps on, the stone lit by the sky.

**Leo**: unchanged. Its island is the same place and size as the piece's (measured; `leo-top-*.jpg`), so there was nothing to swap.

## 2b. Round 2 (the lead's notes on head-sheet.jpg)

- **No more floating block.** `headShore()` runs in buildHead, so only on pages that host the head (`HEAD.shore`). Round the land's edges it adds:
  - a skirt that falls steeply from the edge and then lies back into a talus apron under the water, with benches and a ragged edge (noise on the distance);
  - surf where it meets the sea, using the same material as Keep Up's surf;
  - boulders at the waterline;
  - firs along the top 70 m, so the forest runs over the edge.

  It leaves a lane open where a host's road leaves along the old state road. On hosts, the headland's west and far faces also lie back further (`HSOFT` = 46 m, a gen.py patch on the HL and HT far blends), so the skirt continues a slope instead of a cliff. Keep Up's own pages are unchanged (HSOFT stays 0).
- **No more white rock at night.** envPr gains `hnite`. drawHead sets it from the host's light: `light.nite`, or else 1 − 1.6·day. It clamps the head's rock, land and stone (k 42/14/10/16/18) to the host's ambient, keeping only 7% of Keep Up's moonlit colour, so lamp light still shows faintly.
  - Capricorn uses its own day/night.
  - The Pisces road now passes its night ambient (`nite:1`).
  - The Long Way Home clamps by its dawn.
  - Pages that are Keep Up's road pass no light, so they keep Keep Up's look.
- Sheet: `docs/polish/shots/head/head-sheet-2.jpg` (round 1 above, now below). `head-sheet.jpg` still compares HEAD with now.

## 3. Page sizes (bytes)

| page | HEAD (abe8fd8) | now | of which mine |
|---|---|---|---|
| Capricorn | 29,055,772 | 31,931,032 | about +2.1 MB (kroad + forest/bark kept; the rest is others' shared changes landing today) |
| Pisces road | 22,803,051 | 23,238,991 | about 0 (kroad replaces the page's old bridge and tunnels; road/forest/bark were already packed) |
| Long Way Home | 40,811,247 | 41,919,538 | about +0.6 MB (KU's kroad; Going Home's landmarks were already in) |
| Going Home | 27,082,978 | 27,575,872 | ≈ +3 KB (kroad.js grew 2.6 KB with the head code) |
| Virgo | 43,255,240 | 44,082,699 | ≈ +3 KB |
| Aries | 23,850,153 | 24,297,227 | 0 (acity regenerated unchanged) |
| Altair-to-Siberia | — | 36,173,602 | 0 |

The last repack added about 465 KB to every page from shared racekit/systems changes by other agents, not this piece.

## 4. Checks

- `node systems/test.mjs`: all 37 passed.
- `node routes/road-story.test.cjs`: clean. `--drive`: runs through. Home and Gemini are as before; they use Going Home's road, which the piece doesn't touch.
- **Pilots** (`docs/polish/tools/sunday-fix/pilots.json`; log `docs/polish/shots/head/pilots.log`):
  - Capricorn: won in 155.26 s, gap 14, 0 hits, 0 drops (was 155.3, gap 14).
  - Pisces road: 0 hits, 0 drops. As before, it runs on past G, since the story parks the car.
  - Long Way Home: won in 375.7 s, 0 hits, 0 drops (was 370.4). The extra 5 s is the roundabout and the old road's narrow 1911 bore.
- Smoke (after the last gen.py and repack): every repacked page loaded to `window.ready` with no exceptions: Going Home, Virgo, Aries, Altair-to-Siberia, Capricorn, Pisces road, Long Way Home.

## 5. Shots (`docs/polish/shots/head/`)

Shooter: `docs/polish/tools/head/rshoot.mjs`, through `slot.sh`. `docs/polish/tools/head/smoke-all.sh` smoke-loads all seven pages and reshoots the three head pages in one slot. The "before" shots come from the HEAD pages, extracted with `git show`.
- Pisces road: `pr-before-{deck,high,head}.jpg` and `pr-after-{deck,high,head}.jpg`, on the bridge looking at the head, high over it, and at the roundabout looking up the old state road.
- Long Way Home: `lwh-before-*.jpg` and `lwh-after-*.jpg`, the same three, at dawn.
- Capricorn: `ca-before-{road,high,view}.jpg` and `ca-after-*.jpg`, down the old state road to the head, high over it, and the view from the end along the bridge.
- Leo's island from above: `leo-top-*.jpg`. Long Way Home out of tunnel 1 (the Blackwood Pass sign): `lwh-after-pass.jpg`.
- **Before/now sheet: `docs/polish/shots/head/head-sheet.jpg`** (made by `docs/polish/tools/head/sheet.py`).

## 6. What's left
- Round 2: from a distance the head still reads as a high, flat-topped rock with steep sides (Keep Up's own headland is like that), but it now stands on a sloping shore with surf and talus, not on the water. The faces inside Keep Up's land, the 90 m HL and HT cliffs, are Keep Up's; I only made their outer blend lie back on hosts.
- On the Pisces road's aerial, the bridge's north side span shows no deck next to the anchorage. It was the same in round 1, probably distance culling in fog. It isn't visible from the road.

- **The arm on Keep Up, Going Home and Virgo** (w3-links' request, CROSS-EDITS line 294) is not done. It needs `HEADON` round tunHeadland in `KROAD.build()` plus the `kheadsigns` sheet in their draw, and Keep Up's own page needs the same in `routes/keep-up/tunnels.js`, which is not mine. Without it, Keep Up's road shows no turn-off where the other pages leave by the old state road. The island has the same gap: only head-only hosts have it.
- **Seen from high up**, the head's land ends in steep faces down to the sea at its edges (Keep Up's peninsula). From the roads it reads well; from an aerial it looks like a block.
- **Capricorn**: the last kilometre of the far side was lowered by about 55 m to meet the 1911 bore. Re-check the walk/drive camera there against the movement session's shots.
- **Long Way Home**: the dawn clock key moved 138 m earlier with tunnel 1's new start. Re-check the dawn timing table (`TW`) if the sky at the first tunnel now looks early.
- A stray `routes/pisces/The-13th-Sign-The-Long-Way-Home.html` (17:44, untracked) is not from my packs, which all use `--out The-13th-Sign-Pisces.html`. I left it for its owner or the lead to delete.
- At night the piece keeps Keep Up's own moonlit stone, because relighting only runs when `day > 0`. In Capricorn's dark dusk, the head's rock reads brighter than the page's land around it.
- Other agents' build scripts still pass Capricorn `--skip hall,forest,bark`. pack.py now ignores forest and bark for kroad pages, so the scripts work as they are.

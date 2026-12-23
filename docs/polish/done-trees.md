# fix-trees: done (23 Dec)

## What changed

**One shared tree set: `routes/shared/trees.js`** (new; usage note at the top). It is built on first use, works through either geometry kit (day kit with `MATS`, or the night kit), and seeds every tree from where it stands, so other random draws on a page don't move.
- **Species:** redwood (Sagittarius algorithm, more tiers, darker fluted bark, root flare, dead stubs, leader) plus farRedwood; Douglas-fir; Monterey pine; Monterey cypress (from Cancer); blue-gum eucalyptus (pale smooth bole, shed-bark ribbons, hanging silver-green clumps); coast live oak and valley oak (both rebuilt from one frame and crown: a full rounded crown of overlapping masses, live oaks low and dark, valley oaks taller with weeping edges, so they no longer read as acacias); London plane; bay laurel; coyote brush and manzanita; fern; `grove()` for jittered planting.
- **School woods:** `schoolTree()` and `schoolWoods(P)` plant redwoods 40–86 m in three rings round the campus: 7.5 m spacing up to 26 m out, 11 m up to 120 m, 22 m beyond. Near trees are full models, far ones are farRedwood, and about 15% of the middle ring is fir. Ferns grow underneath. The lane, avenue, front lawns and all roads within 700 m are kept clear. On day pages the trees fade by dither between 1080 and 1500 m, so nothing pops.
- **Wind:** vertex sway weighted toward spray tips, with flutter and gusts. Added by `docs/polish/tools/trees/wind.py` (safe to run twice) to the env shaders of Regents, Cancer, Rivalry, Taurus, Sagittarius, Capricorn, Aquarius, Keep Up, Leo and Libra.

**Swapped in (all logged in CROSS-EDITS.md):**
- **Shared academy, used by Keep Up, Pisces, Leo, Libra and Capricorn:** `keep-up/academy.js` `tree()` and the far wood go through TREES.
- **Regents and Rivalry:** `academy.js` queues trees during `schoolByDay`, the same way Sagittarius does, then flushes them. This fixes the double-transform bug that lost the school's own redwoods.
- **Sagittarius:** `redwood`/`farRedwood` (×1.2 taller).
- **Taurus:**
  - Oaks, hero oaks included, are live oaks on slopes and valley oaks on flats.
  - Far stand-in oaks are rounder.
  - Eucalyptus windbreaks run along farm-road segments, away from vines.
- **Cancer:** oaks are live oaks; 40% of the roadside cypress are Monterey pines.
- **Capricorn:** oaks, firs and gate redwoods.
- **Keep Up city:** `ctyTree()` crown is 18 smaller clumps on an upright oval instead of 7 big quads.

## Shots (`docs/polish/shots/trees/before|after/`, same cameras)
- `ku-*`: school wall of redwoods behind the gates.
- `reg-*` and `rivs-*`: the Regents and Rivalry campus woods. Rivalry before was a few spruces on a lawn; after is old-growth redwoods.
- `tau-*`, `sag-*`, `can-*`, `cap-*`.
- `riv-*`: Ellery Cove. That's the start, not the school.

## Sizes and load
Every rebuilt page loads, with `ready` true and no errors: Keep Up, Regents, Rivalry, Sagittarius, Taurus, Cancer, Capricorn, Pisces, Leo, Libra and Aquarius. Sizes are within +0.1 MB of HEAD. Sagittarius is 2 MB smaller and Capricorn 1.3 MB larger, from other agents' work. Rivalry is 45.4 MB against its README's 45 MB ceiling (HEAD was 45.36 MB).

Scene quads:

| Page | Before | After |
|---|---|---|
| Regents | 493k | ~860k |
| Rivalry | 486k | 857k |
| Sagittarius | 1.32M | 1.78M (then trimmed further) |

Frame time stayed at the 16.7 ms vsync cap. The Regents high aerial was 18.7 ms before the trim.

Built with each README's command: `--skip hall,forest,bark` for Taurus, Capricorn and Sagittarius; squeeze for Regents, Leo and Rivalry; `--out` for Rivalry and Pisces. I deleted stray `The-13th-Sign-The-Rivalry.html` and `The-13th-Sign-The-Long-Way-Home.html` that a plain pack had written.

## v2 (lead's second pass)
- **Oaks no longer read as acacias.**
  - Every broadleaf crown (`liveOak`, `valleyOak`, `farOak`) now has a solid core. Each crown mass is a lumpy low-poly dome wrapped in the densest middle of a leaf picture (the oak atlas k 28 where the page paints one), darker underneath. The leaf clumps sit over it, so a crown stays a dark rounded mass at any distance.
  - Live oaks are lower and wider: trunk 1.1 m, 5–6 limbs reaching 0.72r, crown down near the ground.
  - Valley oaks are slightly lower too.
- **Cancer:**
  - The inland hillsides are live-oak groves of 2–4 trees, merging. 15% are Monterey pine, and there is no cypress inland.
  - The groves in the hollows have 3–7 oaks.
  - Cancer's `cypress()` goes through `TREES.cypress`. Cypress and pine pads have solid needle cores (flat wind-shorn slabs).
  - Cypress stays on the bluff, at Cypress Point, at the lighthouse and in the windbreaks.
- **Taurus and Capricorn:** far oaks within 650 m of a road are `TREES.farOak` domes (Taurus max 1400, Capricorn max 1200). Beyond that the painted cards stay; they were the acacia look.
- **Aquarius:** non-hero oaks go to TREES (`files.txt` +trees).
- **Sagittarius:** `windCypress` goes to `TREES.cypress`.
- **Going Home and Virgo:** `kroad-src/gen.py` (fix-night) already reads Keep Up's `files.txt`, so `../shared/trees` comes in inside KROAD. I regenerated `kroad.js` with the current `trees.js` and repacked both. Going Home's campus now sits in the same redwood wall (`shots/trees/v2/gh-*`).
  - In both the current build and a build without trees, Going Home shows no school buildings or road surface from those cameras before the car gets near. That is fix-night's part loading, not trees.
  - HEAD's build showed them.
- **Night city planes:** these were done earlier as the `ctyTree` crown. I left Aries' palms; they are already 38-frond models.
- **Quads:**

  | Page | Before | After |
  |---|---|---|
  | Cancer | 569k | 1.13M |
  | Taurus | 425k | 687k |
  | Capricorn | 620k | 953k |
  | Sagittarius | 1.78M | 2.21M (it shares Taurus' `country()`) |
  | Aquarius | 876k | 958k |

  Sagittarius took 68 s to be ready on a busy machine (was 30–40 s). If that matters, lower the farOak cap in `taurus/land.js` (1400).

  Page sizes are unchanged (±10 kB).
- **Shots:** `docs/polish/shots/trees/v2/` (can, tau, cap, sag, aq, gh) and `before/gh-*`.

## Left / for others
- **Lawn under the school woods:** on the Regents (`regents/land.js` ~116 `gS<440?1.1`) the ground under the woods is bright mown lawn. It should be needle litter or duff (fix-satday/fix-school). The WOOD table is unchanged.
- **Rivalry campus:** in my campus shots no school buildings show at the Lodge lane, only the woods. Worth a check by fix-school / fix-sunday.
- **Not done:**
  - The night city has no broadleaf atlas, so `TREES.plane` isn't used at night; only the `ctyTree` crown was improved.
  - Aries palms are still Aries'.
  - Shadows don't sway.
  - Taurus `oakArt` whole-tree painting is unchanged.

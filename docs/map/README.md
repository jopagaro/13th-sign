# Map of Redwood Academy

`redwood-academy-day.png` (Saturday, 11 AM) and `redwood-academy-night.png` (Friday, 11 PM): the school, its two gates and the roads
that leave them. The school is a 3D model, rendered by day and by night: roofs, the south faces of the buildings with their windows,
shadows from the sun or the moon, lamps and lit windows at night. Labels, pins and routes are placed by campus coordinates.

| Panel | What it shows | Where it comes from |
|---|---|---|
| The campus | x -112..168, y -124..70 (campus metres, `docs/CAMPUS.md`), seen from the south, tilted 22° from overhead | `render.py`, buildings from CAMPUS.md |
| Front Gates | the end of the avenue, 392 m from the steps (the 260 m between is left out) | `render.py` |
| The drive | outside the Lodge Gate to the Academy gates at 392 m, at half the scale: the two houses of the Academy, the chapel on the drive, hedges and lanterns | `render.py`, placed on Keep Up's own road as `routes/keep-up/pass.js` places them |
| Down the mountain | both roads to the bay: Keep Up over the bridge to Port Aurelia, the Regents to Ellery Cove | `mountain.py`; roads traced from their code, the land and water drawn to fit them |
| The same place in the game | photographs taken in the race pages with the race camera moved | `shoot.mjs` |

## Making them again

From the repository root:

    node docs/map/trace.cjs          # the race roads, from their route code, into docs/map/data/
    python3 docs/map/render.py       # the campus, the Front Gates and the drive, day and night (about 5 minutes) -> docs/map/out/
    python3 docs/map/mountain.py     # the inset
    node docs/map/shoot.mjs          # optional: photographs from the game (hidden headless Chrome)
    python3 docs/map/poster.py       # the two posters

`python3 docs/map/render.py anchors` only rewrites the label positions; `render.py day` or `night` renders one.

## When the school or the roads change

- Buildings, walls, paving, trees and lamps are in `campus()` in `render.py`, in campus coordinates; label positions are `ANCHORS` at its foot.
- The drive outside the Lodge Gate is `drive()`: positions are Keep Up's (metres along its road, metres to the right going down), so it follows `trace.cjs`.
- The Regents' road is set down at the Front Gates (campus 428, -5.8), turned to leave eastward, starting from its own `A.gate`. If the Regents route
  is rebuilt to start elsewhere, change `FRONT` and `roads()` in `mountain.py` and the red route and pin 3 in `poster.py`.
- What the pins say is `PINS` in `poster.py`.

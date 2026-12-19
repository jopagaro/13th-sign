# Cars

Articulated car models for the race engine, in the same units, axes, vertex format and material ids as the 911 in `game/media/3d.dat`
(metres, +Y forward, +Z up, origin on the ground at mid length). No badges or real plates.

| Name | What | Triangles | Body colour |
| --- | --- | --- | --- |
| `aria` | Aria's red mid-engined berlinetta | 41,000 | paint (recolourable) |
| `v10` | silver V10 coupe, black roof, four exhausts | 43,300 | fixed silver |
| `tourer` | racing green grand tourer, chrome, tan hide | 42,800 | paint (recolourable) |
| `saloon` | executive saloon, traffic | 17,900 | paint |
| `offroad` | upright 4x4, traffic | 16,200 | paint |
| `taxi` | yellow cab with lit roof sign, traffic | 17,800 | fixed yellow |

The 911 is about 78,000, or 117,000 with its driver. `saloon` and `offroad` are the parked courtyard cars (`courtyard/src/make_cars.py`,
copied as `src/parked_kit.py`) with separate wheels; their windows are dark and opaque. The other three hero cars have see-through glass, a cabin and a driver.

## Use in a road built on racekit

```js
opponents:[{name:'Aria',kind:'car',mesh:'aria',pace:1.0,lane:.8}],
traffic:{density:1,kinds:['saloon','offroad','taxi','saloon']},
```

`racekit/pack.py` finds the names and packs `media/<name>.json` + `.dat`; nothing else to add. Leave `color` out to keep the model's own colour.

## Files

`media/<name>.json`: `parts` (as `parts.json`: n name, p parent, m 3x4 matrix, s solid and g glass `[byte offset, vertices, indices]`, 16-bit indices
right after the vertices), `wheelR`, `wheelbase`, `size`, `lamps.head/tail` (both sides listed), `optional` (part indices that may be skipped: `driver`,
and `pods`, Aria's raised lamps). Steering hubs are called `Hub • front`; the child of any `Hub` is a wheel that spins round X.
Material 6 parts brighten with the `brake` uniform, 7 are lamps, 5 is glass, 4 is body paint.

## Rebuild

```
blender --background --factory-startup --disable-autoexec --python src/build.py -- aria      (or v10, tourer)
blender --background --factory-startup --disable-autoexec --python src/traffic.py -- saloon offroad taxi
```

`core.py` is the race's own helper file, `kit.py` the lofted body and glasshouse, `gt.py` the shared front-engined coupe driven by the tables in `v10.py` and `tourer.py`.

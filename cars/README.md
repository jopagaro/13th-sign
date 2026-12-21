# Cars

Articulated car models for the race engine, in the same units, axes, vertex format and material ids as the 911 in `game/media/3d.dat`
(metres, +Y forward, +Z up, origin on the ground at mid length). No badges or real plates.

| Name | What | Triangles | Body colour |
| --- | --- | --- | --- |
| `aria` | Aria's red mid-engined berlinetta | 41,000 | paint (recolourable) |
| `v10` | silver V10 coupe, black roof, four exhausts | 46,000 | fixed silver |
| `coupe` | Charlie's strong blue compact sports coupe: flared arches, two grille openings, slim slanted lamps, plate recess, four exhausts | 49,900 | paint (recolourable) |
| `tourer` | racing green grand tourer, chrome, tan hide | 46,400 | paint (recolourable) |
| `saloon` | executive saloon, traffic | 26,600 | paint |
| `offroad` | upright 4x4, traffic | 24,700 | paint |
| `taxi` | yellow cab with lit roof sign, traffic | 25,400 | fixed yellow |

The 911 is about 78,000, or 117,000 with its driver. `saloon` and `offroad` are the parked courtyard cars (`courtyard/src/make_cars.py`,
copied as `src/parked_kit.py`) with separate wheels; their windows are dark and opaque unless the road asks for people (below); about 7,000 of their triangles are the cabin, drawn only then. The other hero cars have see-through glass, a cabin and a driver.

## Use in a road built on racekit

```js
opponents:[{name:'Aria',kind:'car',mesh:'aria',pace:1.0,lane:.8}],
traffic:{density:1,kinds:['saloon','offroad','taxi','saloon']},
```

`racekit/pack.py` finds the names and packs `media/<name>.json` + `.dat`; nothing else to add. Leave `color` out to keep the model's own colour.

## People in the cars

Off by default. A road switches it on in `world.js`, and `racekit/pack.py` then packs what it needs (about 1.8 MB more in the page):

```js
const ROUTE={..., people:true,
 opponents:[{name:'Aria',kind:'car',mesh:'aria'},{name:'Regent',kind:'car',mesh:'v10',driver:'man2'}]};
```

To try it on any road: `pack.py --test '{"people":true}'`. Without it nothing changes.

The drivers are the new cast, made by `castkit/race.py` and kept in `racekit/media/cast` (see the end of `racekit/README.md`): `eli`, `aria`, and `man1`, `woman`, `man2` for rivals and traffic in turn. `driver:'name'` on an opponent picks one.

- Switched on, the engine leaves out the old dark figures (`optional.driver`), opens the windows of the traffic (`optional.blinds`), shows its cabin (`optional.cabin`) and adds cabin light to the people only (`CABIN` in `engine.js`). The 911's body is not touched.
- Parked cars (from `parkedInView()` or a road's own list) stay empty.
- `seat` in a car's json moves the driver from the 911's seat to this one, `who` is its usual driver.
- The three courtyard cars of `racekit/media/cars.bin` (`sedan`, `suv`, `towncar`) keep dark windows.

`media/people.*` and `src/people.py` are the drivers of before. No road packs them any more; only `routes/regents/src/crowd.py` still reads them.

## Files

`media/<name>.json`: `parts` (as `parts.json`: n name, p parent, m 3x4 matrix, s solid and g glass `[byte offset, vertices, indices]`, 16-bit indices
right after the vertices), `wheelR`, `wheelbase`, `size`, `lamps.head/tail` (both sides listed), `optional` (part indices that may be skipped: `driver`,
`pods`, Aria's raised lamps, and the traffic's `blinds` and `cabin`), `hide` (the ones left out unless the road has people), `seat`, `who`.
`media/people.json`, `.dat`, `.png`: the drivers, in the same vertex format. Steering hubs are called `Hub • front`; the child of any `Hub` is a wheel that spins round X.
Material 6 parts brighten with the `brake` uniform, 7 are lamps, 5 is glass, 4 is body paint.

## Rebuild

```
blender --background --factory-startup --disable-autoexec --python src/build.py -- aria      (or v10, tourer, coupe)
blender --background --factory-startup --disable-autoexec --python src/traffic.py -- saloon offroad taxi
```

`core.py` is the race's own helper file, `kit.py` the lofted body and glasshouse, `gt.py` the shared front-engined coupe driven by the tables in `v10.py`, `tourer.py` and `coupe.py`. A table may also set a bonnet bulge (`DOME`), blistered arches (`DENT`), where the points of the bonnet lie (`TOPX`), the steering wheel (`STW`) and the front seats (`SY`); `seat` follows from them, so a driver from the people kit sits in the seat. Also: extra corners low on the side for the sill line (`SKIRT`), an opening in the shell for the plate recess (`HOLE`), the bottom of the door line (`DBOT`), no black sill strip (`SILL=None`), and a third `WHEEL` value for the wheel's material number.

The drivers, from the folder that holds `wt-game/` and `character-work/` (three steps, any scratch folder for `<work>`):

```
blender --background --factory-startup --disable-autoexec character-work/friends/theo/theo.blend --python wt-game/cars/src/people.py -- dump <work>
python3 wt-game/cars/src/people.py pose <work>
blender --background --factory-startup --disable-autoexec --python wt-game/cars/src/people.py -- <work>
```

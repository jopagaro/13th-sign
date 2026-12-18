# Last Ferry

Third-person racing and romance in an unnamed Northern California bay city, circa 2006. Working title • Art direction and implementation brief • 01

**Casting rule.** Invent the people. Match the degree of simplification, precision and expressiveness of the supplied faces. The images are a rendering and craft benchmark only. Never trace facial landmarks, transfer a likeness, extract a head texture or cast somebody by matching hair, wardrobe and features from the same still.

**Start here.** Build the moment when an old Porsche pulls away from a brick academy, passes through a wall of fog, and comes out above a blue city just as a rival’s record kicks in. The player should recognize who just overtook them from a pair of taillights and four bars of music.

## 01 / Instructions for the game agent

Stay in third person on foot, behind the car and behind the rider. Use directed in-engine cutscenes for the awkward, funny, flirtatious moments between races. Make a playable late-PS2-era drama with fashion-editorial faces, hand-painted shading, romantic coastal light and expensive little rooms. The cleanest thing in town is the test facility. The dirtiest thing at the Academy is the inside of the protagonist’s car.

**Owner direction.** The Academy, a classic Porsche revived through errands, the redwoods, the coast, the dense unnamed city, dating, car and motorcycle racing, club nights, a Russian organized-crime connection and personally chosen rival soundtracks are the premise. Keep the Academy’s institutional level unstated. The protagonist, rivals, dates and club cast are explicitly adults, 21+. Communicate adulthood through casting, employment, independence and bios. Let the stone sign say simply THE ACADEMY.

**Proposed decisions.** The name, specific year, cast, car trims, routes, numbers and sample dialogue below are replaceable starting points. Keep stable IDs when the creator changes names, songs or artwork. Rendering values are targets for a modern engine. No original engine, source model, texture resolution or capture platform can be inferred with certainty from the supplied stills.

**First delivery.** Prove one face in three lights, one drivable bend, one moving conversation and one opponent-specific song transition. Deliver playable controls, a replayable scene, stills from the actual build and a list of placeholders. Defer citywide production until the face, speed and night exposure work together.

### Order of authority

1. Latest explicit creator direction and the approved reference for this exact shot or cue.
2. A character’s approved model sheet, vehicle, voice and persistent story state.
3. The four references below, each restricted to the job assigned to it.
4. This brief’s proposed targets and broader aesthetic names. Resolve a conflict locally. A new hotel photograph can change the bar without silently changing everyone’s face.

## 02 / Diagnose the four references

**Read the following descriptions as observations.** Retain the design principle in each one. Vary the actual face, hairstyle, makeup, clothing, pose and props.

### R01 · Two faces at the winter market

![R01 • Face contrast, massed hair and a warm background](refs/01-pair.webp)

**Keep.** Nearly front-on heads at conversational distance. Fine dark upper lashes, shaped brows, low-contrast cheek shading and a compact highlight on the nose. The left character reads as a long vertical shape with a center part, high zip collar and silver hoops. The right reads as a wide cloud of curls, short spirals framing the cheek, a warm red vertical stripe and two broad cream lapels. They remain different at thumbnail scale.

**Build.** Sculpt the facial silhouette first. Paint the lash roots and lip edge into the face map. Give the hair a solid sculpted core. Add broad overlapping ribbons and a few alpha-cut tips only along the outline. Separate the dark crown from the background with a warm band of lights. The scarf, lapels and earring are more useful than hundreds of individual strands.

### R02 · The passenger and the driver

![R02 • Cabin composition, value separation and motion outside the window](refs/02-cabin.webp)

**Keep.** A large near profile, another face in the middle distance, a pale seat, wood at elbow height and a green horizontal blur outside. The windshield pillar and roof form a frame. A dark jacket keeps the pale jaw legible. A tiny glance can carry the entire line.

**Build.** Mount the camera to the cabin across the centerline. Try a 38–48 mm equivalent lens first. Put the near eye around the upper-right third. Keep the second face against a clear piece of window. Scroll actual guardrails and trees past at different speeds. Hold focus on both characters. Vary the window-side light as the car passes trees. Keep the performers sharp. Make a bespoke camera socket per vehicle and check left-hand drive continuity.

### R03 · The reverse angle

![R03 • Profile geometry, eye acting and a foreground shoulder](refs/03-reverse.webp)

**Keep.** The nose bridge, brow edge, cheek plane, narrow eye opening and squared chin make the face legible. The single falling lock is a signature. The foreground shoulder occupies real space. Soft bulbs behind the head bring the eye back to a sharply shaped eyebrow.

**Build.** Test the head in silhouette at 0°, 45° and 90°. Shape the nose in geometry. Keep the mouth seam in the texture plus a real opening for speech. Pose one eyebrow, an eye shift, then half a smile. Use original casting, clothing combinations and gestures. Ignore the source prop, dialogue, social-media overlay, black bars and compression artifacts.

### R04 · The cobalt bar

![R04 • Warm glass, deep black surfaces and recessed blue illumination](refs/04-lounge.webp)

**Keep.** Almost the entire room is dark. A diagonal chain of warm luminous glass cubes runs from the viewer into depth. Recessed blue rectangles make the room feel longer. Bottles and small pools of light imply people just outside the frame. There is room for a private conversation even when the sound system is loud.

**Build.** Make the counter from a black reflective slab, a second strip of smoked mirror and a thin bevel. Place small groups of differently sized ribbed glass candle holders in an irregular rhythm. Build two rectangular bottle niches with concealed light strips. Bake blue spill onto the recesses. Use warm face lights where people sit. Reserve the brightest whites for the nearest glass edges. A reflection probe plus a short, soft reflection mask is sufficient. Walk the full length in third person before decorating the back wall.

**Translation rule.** R01–03 govern character treatment and blocking. R04 is a photographic lighting and interior reference. Translate its construction into the same simple meshes and painted materials. The earlier gala comic informs invitations, chapter art and wardrobe. Keep its outlines off the live 3D faces.

## 03 / Character construction

**Style name for production searches.** Late-sixth-generation console character art, texture-painted semi-realism, fashion illustration proportions, sculpted hair clumps and machinima-style shot blocking. The stylization is in shapes and painted features. Facial tones roll smoothly across the cheeks. Hard comic shadow bands would change the look.

| Part | Authoring direction | Reject when |
|---|---|---|
| Body | Start at 7.5–8 heads high. Vary torso length, shoulder slope, build, stance and stride. Let a coat alter the outline. | Every rival looks like the same rig wearing a different wig. |
| Head | Define temple, brow, cheek wedge, jaw hinge and chin. Give each person a distinct side profile, nose length and eye spacing. Smooth vertex normals across cheeks. | A three-quarter turn loses the bridge or produces a needle chin. |
| Eyes | Paint the upper lid heavier than the lower. Use an off-white sclera, a dark iris rim and a small controlled catchlight. Animate gaze independently from the head. | Eyes glow in the club or stare straight through a partner. |
| Skin | Paint base color, blush, lip value, subtle eye-socket shade and soft ear warmth. Keep the moving light broad. Test a range of complexions in the same exposure. | Pores, waxy highlights or baked directional shadows overpower the expression. |
| Hair | Block a cap, 6–12 primary locks or curl clusters, then silhouette pieces. Paint wide highlights following the flow. Weight tips to 2–4 simple joints. | Strands shimmer, curls collapse from the rear or the crown reads as a helmet. |
| Clothes | Model lapels, ribbed collars, coat hems and puffer bands. Paint minor wrinkles, seams and knit direction. Keep jewelry geometric and sparse. | Cloth reads like wet metal, or all detail disappears behind the camera. |
| Hands | Silhouette separate thumbs and index fingers. Make poses for wheel, shifter, key, flip phone, helmet clasp and jacket cuff. | The same grip works for every object or fingers pass through a steering wheel. |

### Face approval before production

1. Design three original adults from a blank head. For each, vary at least four structural choices among cranial width, brow slope, cheek placement, nasal projection, eye spacing, mouth width, jaw taper and chin depth. Keep proportions plausible and independent of gender stereotypes. Vary age cues deliberately.
2. Show each in a neutral gray material, bald, with the same lens and light. Look for three distinct people in profile and at conversation distance. If hair is doing all the work, revise the mesh.
3. Render a color pass with a soft cheek gradient, a darker upper lash edge and an intentional brow shape. Hold the face at 180 pixels high. The gaze, mouth seam, nose plane and one asymmetric expression should survive. Avoid sharpening the whole face to recover a lost eye.
4. Make a contact sheet of front, three-quarter and profile views, then a six-second listening reaction under the warm lamps and another in the bar. Judge the clarity of the gaze, clean planes and believable acting. Similarity to anyone in the references earns no credit.
5. Lock a unique turnaround for each approved character. A new mood image can influence lighting or emotional tone without re-casting them.

### A practical first asset budget

These are visible-detail targets for testing. Use the engine’s profiler to choose the real budgets.

| Asset | Starter triangle budget | Surface treatment |
|---|---|---|
| Speaking character | 12–20k total including hair and clothing. Reserve 3–5k for head and ears. | 512² face, 512² hair, 1024² outfit. Keep a larger painting master. |
| Supporting pedestrian | 3–6k near, 1–2k far | Shared clothing atlas, swappable silhouette and head. |
| Player car | 24–40k exterior plus 10–18k near cabin | Separate paint, trim, glass, lamps and wheel masks. A 1024² material atlas plus decals. |
| Bike and rider | 15–24k bike plus hero rider | Spend geometry on wheel gaps, fork, tank, hands, boots and exposed engine silhouette. |
| Repeated room pieces | Start at 128–256 texture pixels per meter | Tile trim and wall panels. Use unique wear at hand height and thresholds. |

**Face animation minimum.** Independent blinks, gaze, inner and outer brows, jaw, left and right mouth corners, upper lip and 6–8 speech shapes. Start eye travel 2–4 frames before the head at 24 fps. Record neutral listening poses. A skeptic looks away before answering. A confident driver holds the look a beat too long. Let expressions relax asymmetrically.

**Wardrobe continuity.** Each lead needs a daytime layer, an evening change and a driving or riding configuration. Carry one identifying detail through all three. Remove bulky hair volume under helmets with a fitted variant. Animate hanging earrings and loose locks only enough to punctuate turns. Save the chosen outfit, wetness and helmet state when entering a scene.


## 04 / One city, seven kinds of light

Give each place a social use, road shape, sound and light source. Connect them by actual streets. The farther downhill you go, the more invitations matter. A radio mast above the trees, two suspension towers and a green clock on the ferry building locate the player without a map.

| Place | Palette, dominant to accent | Build the room and the road |
|---|---|---|
| The Academy · collegiate Americana | #202C25 #6A3033 #BA9059 #EBD9B6 | Redwood trunks taller than the bell tower. Salt-streaked brick, slate, bronze, ivy, wet gravel. Inside, worn oak paneling, brass mail slots, old racing trophies, a burnt-out library lamp and a CRT checkout desk. Slow courtyards feed a service loop. |
| Ridge Road · coastal forest | #152628 #3B5443 #859D99 #EAB765 | Fern walls, red bark, blue fog in ravines, irregular amber pools under sodium lamps. At the turnout, a scratched phone booth faces the bay. Blind crests, cambered bends and brief views through the trees. |
| Coast Highway · Gen X Soft Club | #527781 #B7C8C3 #ECE3CD #9A543E | A glass motel with low walnut furniture, pale linen, smoked glass and an espresso bar. Muted sea colors, brushed steel guardrails, tan cliffs and cream convertibles. Long sweepers give drivers time to look at each other. |
| Financial blocks · metropolitan glamour | #141D2B #425369 #BC9165 #A62F42 | San Francisco grades, Manhattan-height street walls and LA hotel forecourts. Brass revolving doors, amber elevator numbers, mirrored lobbies, taxis below. Climb two blocks, crest into the skyline, drop under the viaduct. |
| The Sounding · Gen X Soft Club and Cyberia | #070B12 #142343 #365DB4 #F6E8BD | Upstairs is R04’s quiet cobalt bar. Downstairs, the bass room is low, dark and full of CRT scan glow, frosted cable ducts, a scratched aluminum booth, flyers and silhouettes. The service exit opens onto a wet loading ramp. |
| Bay Test Annex · DORFic and Frutiger Aero | #E6E8E4 #899498 #F06422 #85C6C8 | Outside, matte white barriers, orange safety marks, numbered bays and clear-span industrial roofs. Inside, a product demo lounge with translucent aqua partitions, glassy desktop icons, a water dispenser and sunny atrium plants. Banked test loop behind it. |
| South Quay · motorcycle workshop | #202427 #534D42 #934733 #D7AA62 | Corrugated steel, single-tube fluorescent pools, old calendars, helmets drying above a radiator, a narrow office with faded family photos. Long dock straights feed tight service turns beneath freight conveyors. |

**What “Cyberia” means here.** Interpret it as a turn-of-the-millennium underground computer and music club with late-night network culture. Leave the dense wiring and projected graphics downstairs. Use an old video mixer, raster text and low-resolution camera feeds. Reserve the wall-sized attention-grabbing graphic for a single timed projection. Keep the rest of the city grounded.

**Geography.** Academy → Ridge Road → coast motel → harbor tunnel → downtown → nightclub. From the docks, a causeway reaches the test annex and a freight road climbs back into the trees. Use rough lengths of 45–90 seconds between early landmarks. On the first downhill run, show the distant hotel and then let the player recognize its windows from inside. Fog hides the scale compression. Winter at the Academy can mean cold rain, mist and string lights. The mountain weather in R01 is optional.

### The same world at different speeds

- On foot, reward close inspection with engraved locker plates, paper invitations, folded road maps, parking receipts and a handwritten number on the inside of a matchbook.
- At 45 mph, group storefronts by awning color and silhouette. Give turns recognizable foreground objects such as the ferry clock or a row of blue fuel pumps.
- At 100 mph, the next bend must read from the road edge, light rhythm and guardrail. At 45 m/s, two seconds of preview requires 90 m. If a crest hides it, telegraph the turn before the crest.
- Follow the period through small behaviors. A flip phone vibrates on wood. A missed call leaves a voicemail. Somebody writes the meeting place on a CD wallet. Build a CD changer and an analog clock before making a generic holographic map.

## 05 / Render the references in motion

**Goal.** The silhouette should look hand-shaped, the textures a little soft and the road completely legible. Preserve the image at modern output resolution. Offer a separate lower-resolution render option. The JPEG noise, portrait crops and black bars in the supplied captures are incidental.

### Starting render recipe

1. Start with a neutral sky, one directional light and a broad ground or sky fill. Bake indirect light on static interiors. Use probes or equivalent ambient samples on moving vehicles and faces. Keep a contact shadow beneath the tires.
2. Paint large color changes in diffuse textures. Use soft occlusion under the chin, collar, wheel arches and trim. Limit fine normal detail to materials that need it. Reserve sharp moving highlights for metal, glass, jewelry, eyes and clear coat.
3. For the face shader, try a softened diffuse response with a floor of indirect light. A starting diffuse weight is clamp((dot(N,L) + 0.28) / 1.28, 0, 1). Apply it to direct light, add ambient separately and use smooth normals. Reduce wrap if the nose loses its side plane.
4. Keep car paint readable with two broad reflection shapes, usually a sky strip over a darker tree or building strip. Use local cubemaps or probes blended along the road. Let brake lamps light the rear bumper and give wet pavement a short, broken reflection under each lamp.
5. Use atmospheric depth in layers. Keep the first corner crisp, cool and soften the second, dissolve the far hills. Use stronger haze in the ravine than at the exposed ridge. Let the city emerge through a break in the fog.
6. Apply bloom mainly to the hottest practical lights. At 720p, begin with a soft 3–6 pixel halo. Keep eyes, white shirts and road paint below the glow threshold. Set exposure by zone and transition smoothly over about one second, with a small temporary glare at tunnel exits.
7. Start with a 1280×720 internal 3D image, with an optional 960×540 soft mode. Render UI and text at display resolution. Test at 60 fps for racing. Keep camera motion smooth in cutscenes even if poses are held for dramatic timing. Favor stable mipmaps over noisy retro filters.

### Diagnose bad renders

| If the result looks like… | Change this first |
|---|---|
| A photoreal luxury-car commercial | Simplify reflection detail and skin response, paint clear value groups, exaggerate the silhouette. |
| A faceted 1990s game | Smooth the cheeks and fenders, add selective bevels, use filtered painted textures and remove vertex wobble. |
| An anime fighter | Remove the ink shell and hard lighting ramps, reduce eye height, restore lip and nose structure. |
| A modern neon cyberpunk city | Turn off most emissive signs. Return ordinary offices, taxis and dark floors. Let one storefront dominate each block. |
| A flat blue club | Kill the blue ambient wash. Light the recesses, restore black ceiling space and place one warm glass edge near camera. |
| A mobile avatar editor | Break facial symmetry, vary skulls, hairlines and posture, reduce lip gloss and replace the universal beauty light. |
| A brown filter over every district | Reset to neutral daylight. Put warmth into timber, lamps and wardrobe. Leave cool sky and gray concrete in the shadows. |

## 06 / Third-person control and directed scenes

Use the same models, wardrobe, vehicle state and lighting in play and in cinematics. Camera figures below use horizontal field of view at 16:9. Treat them as first-pass tuning.

| Mode | Starting setup | Behavior |
|---|---|---|
| Walking | 65° HFOV, 2.9 m behind, 1.5 m above ground, shoulder offset 0.35 m | Turn the chest toward a nearby speaker. Pull the camera in through doors. Restore the old distance smoothly after obstructions. |
| Car | 70° at rest to 82° at high speed, 4.7 m behind the rear axle and 1.6 m above road | Keep the car low in frame. Aim ahead along velocity. Blend toward steering before a bend. Let acceleration pull the camera back at most 0.55 m. |
| Motorcycle | 72–84°, 3.6 m behind rear axle and 1.45 m high | Show rider, rear tire and a patch of road before the bike. Follow a small fraction of lean. Cap horizon roll at 5° and offer zero roll. |
| Passenger conversation | Cabin sockets, 38–48 mm equivalent | Use a fixed interior two-shot. The outside moves. Use during a scripted drive or straight rolling start with driving temporarily controlled by the game. |
| Close exchange | 55–80 mm equivalent, eye height | Put part of the listener in the foreground. Motivate reverses with a glance or withheld answer. Preserve eyelines and screen direction. |

**Camera behavior.** Keep chase view during all player-controlled corners, overtakes and landings. Use swept collision tests, damped follow, a look-back button and a quick recenter. Offer fixed FOV, reduced shake and motion blur off. Never let an automatic cinematic make the player miss a braking point. A finish-line shot can start after the car crosses the line.

### A 22-second cutscene to build first

| Time | Direction | Dialogue and sound |
|---|---|---|
| 0–4 s | From behind the player, approach the coupe under the market lights. Cut to a hand setting an old relay on the roof. Keep the market in the same screen direction. | A distant generator, two boots on gravel, the tiny metallic tap. |
| 4–8 s | R01 two-shot. Claire in her camel coat looks at Simone before addressing the player. | “He said he could get it running.” A half-beat. “I said by Friday.” |
| 8–12 s | R03 reverse. Her shoulder masks the bottom left. One raised brow. | Player looks at the lit clock. “It’s eleven forty.” |
| 12–17 s | Match the hand taking the relay to a key turning after a short time cut. R02 passenger composition. The tach needle catches. | Starter, a cough, the flat-six settling. Passenger, quietly, “Plenty of time.” |
| 17–22 s | Tail lamp fills frame, then pull into the exact chase socket behind the Porsche. The rival’s coupe turns onto the downhill road. | Rival’s track enters on the first downbeat. Hand back steering before the first gate. |

**Scene workflow.** Add a row to scene_refs.csv for each new reference. Identify the one property to borrow, its scope and what to ignore. Use an establishing shot, relationship shot, reaction and exit when useful. Load the destination before the last shot. Skip must apply the same inventory, relationship, spawn and music state as playing through. Keep subtitles optional, with warm yellow fill, dark outline, two lines maximum and user-adjustable size.


## 07 / Cast the rival, then choose the machine

Build each rival around a recognizable decision. Who brakes early? Who likes being followed? Who knows the ferry schedule? Keep their signature readable from behind. Recurring rivals can be dates, friends, antagonists or several over time.

**Player · 23 · PLAYER.** An inherited, slightly neglected 1980s Porsche 911 Carrera coupe. Faded wine paint, one primer-gray mirror, warm ivory interior, black wheel centers and a slightly crooked rear script. The lighter passenger door came from another car. An unmarked CD in the glove compartment is the first clue to the nightclub. Let the owner’s repairs gradually remove or preserve the imperfections.

### Suggested adult roster

| Rival and intention | Silhouette and vehicle | Racing tell | Music direction until owner assigns a track |
|---|---|---|---|
| CLAIRE · Claire Bell, 23. Academy rowing captain. Has the only key to the old boathouse. | Narrow dark bob, camel coat, oxblood gloves. Deep green BMW E30 M3, upright glasshouse and gold mesh wheels. | Protects the inside early. Leaves an outside line at the bell tower. | Piano-led deep house, restrained until the final ascent. |
| SIMONE · Simone Vale, 25. Night photographer chasing the last light before the fog rolls in. | Close-cropped coils, amber acetate glasses, teal suede jacket. Pearl Nissan 300ZX twin-turbo with a broad black rear panel. | Smooth entry, late throttle, very fast through long coastal sweepers. | Liquid drum and bass, glassy keys, an open rolling bass line. |
| INEZ · Inez Mora, 24. Sets up telemetry at the annex and collects failed prototypes. | Cropped copper hair, white windbreaker with a single safety-orange seam. Silver Honda S2000 with asymmetric test markings. | Brakes at the same two signs every lap. Beats impatient drivers on exit. | Precise breaks, garage percussion, tightly cut vocal fragments. |
| NADIA · Nadia Orlova, 27. Runs the club’s late set and wants her own venue. | Swept-back auburn updo, asymmetrical ivory blouse, long onyx pendant. Black Mercedes-Benz SL500 with cream leather and a wood rail. | Heavy car, early brake, devastating straight-line recovery. | Intimate vocal deep house. Let a single warm chord connect the upstairs bar to the race. |
| VERA · Vera Antonova, 26. Independent bike builder. Her brother owes a crew money. | Blunt fringe, off-white leather with one red shoulder, smoke visor. Red Ducati 996 with twin high exhausts. | Tucks on straights and commits early to a clean arc. Struggles if forced to switch lines twice. | Dark jungle, chopped breaks, quiet half-time intro under the visor click. |
| KIT · Kit Lin, 23. Courier who knows every unlocked dock gate. | Narrow braid, reflective piping, short blue jacket. Blue Yamaha YZF-R6, white tail and small amber indicators. | Takes narrow connectors, changes direction quickly, gives up speed in long uphill sections. | Bright, fast melodic drum and bass. Carry one synth hit into the finish cue. |
| LEON · Leon Markov, 31. Collects for a Russian organized-crime crew behind the freight office. | Heavy leather, neat pale collar, quiet voice. Graphite Honda CBR1100XX, broad fairing and one repaired mirror. | Presses close in mirrors on straights. Takes a wide line at the weighbridge. | Sparse industrial breaks and a low mechanical pulse. |

Use the vehicle names as proportion and handling references. For a first build, use unbadged original meshes with silhouettes that fit the period. Keep the Porsche as the explicit hero reference. Centralize vehicle IDs so later approved models can replace stand-ins. Give the Russian crew specific individual loyalties. Vera, the club staff and the dock community have reasons of their own to help or oppose them.

### Race, flirt, meet again

**Opening.** Walk to the motor shed. Trade an archive delivery for a parts-room key. Help Claire retrieve a timing box at the boathouse for access to a spare relay. Get the battery from the grounds cart with the groundskeeper’s permission. Finish the repair in a short interactive scene. The first ignition turns the walking hub into a driving hub. Leave each errand location visible from the first lap.

**Romance.** Let the player pursue multiple relationships. A race gets someone’s attention. A follow-up choice gives them a reason to remember you. Track race respect, reciprocal interest, promises and invitations separately for each person. Allow a rematch, a date, a friendship or a refusal. A win can lead to a cold reception if the player broke a promise. A loss can lead to a better scene.

| Encounter | If you win | If you lose | What changes next time |
|---|---|---|---|
| Claire at the gate | She asks whether you cut through the boathouse. Tell her or bluff. | She waits just beyond the line and offers to show the corner. | Remember the shortcut conversation. Next time she covers it. |
| Simone at the coast | Stop for the photograph you promised or chase a second challenger. | Ride along as she gets the shot. | A print appears on the dash if you kept your word. |
| Nadia after closing | Choose a rooftop conversation or a second set downstairs. | She lets you pick the record on the drive back. | Use that pick as a callback if the creator supplies it. |
| Vera at the docks | She lends a bike for the return leg if you rode clean. | She points out where you tried to turn and brake too late. | Unlock a practice run either way. |

## 08 / Make cars and motorcycles feel different

**Handling target.** Accessible arcade driving with weight, suspension and predictable traction. Use a fixed physics step, speed-sensitive input and consistent units. Express tuning with labeled curves and compare at the same tires, weather and road. These are game approximations.

### Cars

- Map throttle to drive torque by gear and speed. Smooth controller inputs and ease steering authority down at high speed. Support automatic or manual shifting. Feed actual engine speed to tachometer, sound and shift animation.
- Give each axle a grip limit shared by braking, acceleration and cornering. Blend to a controllable slide as demand exceeds grip. Rear slip should build progressively. Ease steering back toward velocity for a mild optional assist.
- Let the Porsche feel light at the nose. Early braking settles it. Lifting abruptly mid-corner introduces a small rear rotation. Clean throttle on exit rewards commitment. Preserve that personality after upgrades.
- Use roll, brake dive, tire scrub and steering effort before smoke. Give the heavier convertible slower transitions and stronger visual dive. A short-wheelbase coupe should settle faster. A handbrake tap rotates the rear progressively.
- Parts change a decision. Short gearing helps on the ridge and costs top speed. A softer setup maintains contact over crests. Strong brakes move the useful braking point. Show the difference through split times and feel.

### Motorcycles

- Simulate a stable two-wheel path with separate front and rear contacts. At parking speed blend in assisted balance. At road speed the stick requests a turn and the chassis leans over time. Do not rotate a car mesh onto its side.
- For a first target bank on level ground, use lean = atan(v² × curvature / g), with v in m/s, signed curvature in 1/m and g ≈ 9.81 m/s². At 20 m/s on a 50 m radius, that is about 39°. Clamp lean to grip and cap achievable curvature consistently. Use a faster roll response for Kit than Leon. Do not bank the camera by that amount.
- Animate the rider looking through the turn, moving the shoulders inside, one knee opening and then returning. Hands follow bars, boots stay on pegs and suspension compresses separately. Show a brief steering input at turn-in. Test mirror clearance and hand contact at both locks.
- Combine braking and cornering demand. Front braking compresses the fork. Rear braking adds modest stability when upright. At high lean, excessive input pushes the bike wide before loss of grip. Under throttle at lean, telegraph rear movement with tire sound and a small line change.
- Give bikes narrow legal gaps, a tuck input on straights, and quicker acceleration. Cars can hold rougher shoulder lines. In mixed races offer parallel opportunities with similar travel time. Protect the rider from tiny curb seams. Recover major crashes at the last clear gate facing the route.
- First bike lesson at South Quay covers a slow slalom, braking markers, a constant-radius bend and a straight with a tuck. Then race Vera at dusk. Put a visor, fuel cap and exhaust note in the introduction before displaying a name.

### Rival driving

Give every route a center path, track widths, safe speeds, optional passing lines and readable checkpoint gates. Apply a rival’s characteristic braking margin, preferred line and aggression. Make mistakes legible. If catch-up is needed, adjust future risk within a small range. Keep an opponent visible in the rearview mirror physically honest.

## 09 / The owner supplies the soundtrack

**Primary rule.** When the player races a named rival, that rival’s assigned record takes priority over district music, the player’s car stereo and generic genre recommendations. A genre note is a creative placeholder. Never silently replace an owner-selected song with a genre match. No music files are bundled.

### How to add songs

1. Put authorized recordings under audio/ in the project or use the engine’s imported equivalents. Keep the original recording intact. Add a unique track_id and the actual relative file path to tracks.csv. Enter cue points in seconds. Leave unknown BPM and loop markers empty. An empty file means unassigned.
2. In music_rules.csv, assign that track_id to a rival and event. Use one row per selection. The same recording can appear in different races with different starting positions. Use a higher priority for a rematch or a location-specific exception.
3. If the owner says “play this whenever I race Vera,” bind it to VERA / race / * / *. The two wildcards mean any route and any meeting. If they say “this only on the second dock race,” keep the default and add VERA / race / DOCK / 2.
4. A plain list is enough for the creator. Example request — “Nadia, every race, file night-drive.wav, enter at 00:42, carry through the finish. On the second club race use set-two.wav instead.” The agent converts times, checks files and reports the resulting mapping.

### Playback contract

| Event | Music behavior |
|---|---|
| Meet | Play an optional short motif from the parked car or club. Filter high frequencies through closed doors. If absent, let the engine, crowd and dialogue lead. |
| Grid | Resolve the rival and race ID once, preload, and schedule the chosen entry point at GO. Keep music under the starter or countdown. |
| Race | Stream the chosen master in stereo. Keep engine, tire slip and navigation discernible. No song changes as district or current leaderboard position changes. |
| Overtake | An optional brief musical accent only if provided. Avoid a new track every time the lead changes. |
| Finish | Carry the current track across the line for an exit shot, then fade into a supplied result cue or ambience. Respect an explicit hard cut. |
| Dialogue | Lower music roughly 6–9 dB while a speaker is active. Use a short attack and gentle recovery. Do not restart a song when switching camera angles. |
| Restart and pause | Restart from the same selected cue unless resume is requested. Pause and resume the audio clock with gameplay. A skipped cutscene must never launch a second player. |

**Selection order.** A creator-locked scene cue wins for its defined span. Then a rival+route+meeting rule, rival+route, rival+meeting, rival default, event default, district fallback and finally ambience. Within a tier sort by priority descending. For a tied playlist, rotate through eligible tracks without immediate repeats. Save the selection with the race instance. In a pack race pick the featured rival from the event data. Let an explicitly mapped stage change override that choice only at the declared gate.

**File checks.** Validate path, supported codec, duration, unique IDs and 0 ≤ entry < duration. Require both loop points or neither. Check loop start < loop end ≤ duration. If no loop is supplied play through, then advance the playlist or repeat the full track with a short fade. Do not guess a beat grid, tempo-shift a master or generate a replacement. Missing assigned audio should produce a named warning and a playable ambience fallback. Test music-off, independent volume sliders and a streamer-safe option with an approved alternate list.

**Mix.** Route score, world speakers, dialogue, engines and effects independently. Limit duplicate playback when a club track becomes the race song. Crossfade the same clock from muffled spatial sound to full stereo over about one second. Keep the turbo, flat-six, high-revving four and twin distinct by load and RPM. A rival with a muted music channel should still be recognizable.


### Import convention for the included sheets

- tracks.csv is the recording library. Replace each empty file field with the real project-relative path. The optional BPM is for timing only. The ID stays stable if the audio is replaced. A missing file represents an intentional empty slot during planning.
- music_rules.csv maps a recording to an event. A blank entry_s uses default_entry_s from the recording. A number overrides it. Use * for any route or meeting. Meeting numbers start at 1 and advance on a new encounter, never on restart. An exact scene_id wins only for that scene’s duration. The finish field accepts carry, fade or cut.
- scene_refs.csv sets reference scope. Multiple rows can point to one scene. Store future images alongside the originals with new IDs. The first four files are supplied references, with usage guidance proposed here. Keep files and songs as external inputs to the build until imported intentionally.
- The sheets describe behavior for an agent to implement. They contain no game engine code, music or licensed vehicle models.

## 10 / What the first playable build must prove

**Build in small passes.** First a graybox loop and handling. Then one final-quality face, the Porsche and a room. Then dialogue, music and consequences. The world can grow after this route feels good twice.

| Pass | Playable target | Evidence to return |
|---|---|---|
| 01 · Walk | Cross a courtyard, take a key, find the relay and battery, return to the motor shed. | Controller and keyboard footage, a saved parts state and a test with one item missing. |
| 02 · Drive | Start the Porsche, complete a 75–100 second downhill race against Claire, reach an overlook. | Full uninterrupted chase footage with a bend, crest, tunnel and overtake. Show a loss as well as a win. |
| 03 · Talk | Stage the market exchange and a quiet post-race cabin shot. Unlock a return invitation or a practice run. | Same faces in daylight, tungsten and blue. Compare plane clarity and expression against R01–03, with original identities. Test scene skip twice. |
| 04 · Ride | A short dock lesson and mixed race against Vera. | Show a slalom, brake dive, a lean transition, a recovery and a clear bike-only line. |
| 05 · Listen | Enter the cobalt bar. Start a named race and restart it. Use a different owner-selected song for a rematch when provided. | Display the selected rule, track ID, position and fallback reason in a developer view. Show one music instance throughout. |

### Visual approval checklist

- In a 320-pixel-wide screenshot, can you distinguish the leads by outer shape, the cars by lamps and the rooms by their light sources?
- With the HUD off, can you tell whether you are at the Academy, the test annex or the club within two seconds? Without music, can you still identify the rival’s driving style?
- Do the face and jacket survive the transition from a bright courtyard into the dark club? Does the car still sit on the pavement at night?
- Does a seated profile hold up when the gaze shifts? Are fingers on controls, feet on pegs and hair outside the seat? Can both faces be seen without a pillar clipping the lens?
- Can you read two seconds of route at the fastest point, restart without double music and skip a conversation without losing a promised meeting?
- Capture matching frames across revisions. Change one variable at a time. Keep an approved baseline for each lead and location.

### Adding new inspiration without losing the look

Give the agent the raw image, the scene ID and one sentence. Example — “Use this only for the reflection pattern in the club’s rear elevator. Keep Nadia’s approved coat, the existing cabin camera and the dark exposure.” The agent records scope, keep, ignore, priority and status in scene_refs.csv. Until approved, test on a copy of the scene. Never overwrite the approved character globally to accommodate one reference.

**Suggested handoff line.** Read this brief and inspect the four files under refs/. Start with the first playable sequence. Treat later art as shot-specific unless I say otherwise. Use the exact music I assign by rival. Show me the real third-person footage, a cabin exchange and the current song selection before you expand the map.


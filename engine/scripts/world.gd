## Friday night as one place: the Keep Up road with Redwood Academy standing at its start, the quad, the teaching wing,
## the English classroom, North Hall and Room 207 set together through their real doors. Walk as Eli (W/S, A/D, Shift),
## get into the Porsche with E, drive out of the gates onto the pass and back in again: nothing loads, nothing fades.
## Test runs: -- walk=x,y;x,y;...  (Eli walks the school's web coordinates, pictures at each point)
##            -- drive=1            (the Porsche leaves the car park, drives up the road, turns and comes home)
##            -- cams=ex,ey,ez,tx,ty,tz;...   (still pictures, school web coordinates)     out=<dir>
extends Node3D

const MAX_STEP_UP := .34
const MAX_STEP_DOWN := .45
const FOOT_CLEARANCE := [.38, .76, 1.3]

const SCHOOL_AT := 83.8   # the school's gate line sits this far behind the road's start (Godot z), turned round to face it

var road: Road
var school: Node3D
var places := {}
var doors: Array = []
var eli: Person
var car: Vehicle
var cam: Camera3D
var env_school: Environment
var env_road: Environment
var we: WorldEnvironment
var moon: DirectionalLight3D
var hud: Label
var args := {}

var mode := "foot"
var pos := Vector3.ZERO        # Eli's feet, world
var yaw := 0.0                 # Godot angle: forward = (-sin, 0, -cos)
var cpos := Vector3.ZERO       # the car, world
var cyaw := 0.0
var cv := 0.0
var steer := 0.0
var s_now := -40.0
var lamps: Array = []

# test runs
var route: Array = []
var fixed: Array = []
var shot_n := 0
var wait := 0
var stuck := 0.0
var last_d := 1e9
var ticks := 0
var log_every := 0.0
var last_hit := ""

# the story
var mission: Mission
var race: RaceRun
var bike: Vehicle
var vera_wait := 1.5           # where Vera's bike waits on the road before Keep Up (s)
var people := {}               # name -> Person standing in the world for this step
var boxes := {}                # place -> its local AABB (which building Eli is in)

# the rest of the night, chained road to road (see _lay_roads)
var roads := {}                # name -> Road that is drawn
var paths := {}                # name -> Road the car follows: the drawn ones, and the joined ones (cruise: back off the pier; home: through the tunnel)
var path: Road                 # the one it follows now
var road_s := {}               # name -> the s the eye was at last frame on that road
var cuts := {}                 # where one road gives way to the next: frames whose y runs on from the old road into the new
var aria_car: Vehicle
var mbike: Vehicle             # Marcus's motorcycle
var gemma_bike: Vehicle
var veh: Vehicle               # what Eli drives or rides now
var rival: Vehicle             # the race's other one
var guide_s := 0.0             # the cruise: Aria's car, s on the cruise path, and its speed
var guide_v := 0.0
var staged := ""
var drawn := 0
var drawn_from := -1
var last_draw_tick := 0

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	RenderingServer.frame_post_draw.connect(func(): drawn += 1; last_draw_tick = ticks)
	if not InputMap.has_action("use"):
		InputMap.add_action("use"); var ek := InputEventKey.new(); ek.physical_keycode = KEY_E; InputMap.action_add_event("use", ek)
	road = Road.new(); add_child(road); road.load_road("keep-up")
	school = Node3D.new(); school.name = "School"; add_child(school)
	school.transform = Transform3D(Basis(Vector3.UP, PI), Vector3(0, 0, SCHOOL_AT))
	# each place in the quad's own web frame, through the door pairs of the web walk (opening/The-13th-Sign-Schoolwalk.html)
	_put("courtyard", 0.0, [0, 0, 0])
	_put("wing", 0.0, [-.32, 0, 0])              # wing west doors (20.72,0) = quad (20.40,0)
	_put("classroom", 0.0, [25.94, 7.0, 8.1])    # classroom door (2.8,-.2) = wing door 12 (29.06,6.8) on the upper floor
	_put("hall", PI / 2, [-34.0, 6.35, 3.06])    # North Hall porch door (-6.35,-12, floor -3.06) = quad (-22,0)
	_put("room", PI, [-62.4, 13.81, 3.06])       # Room 207's door (4.1,5.5) = North Hall upper corridor (1.96,32.5)
	_altair()
	_lay_roads()
	_environment()
	eli = Person.new().setup("eli"); add_child(eli)
	car = Vehicle.new().setup("e911", Color(.66, .055, .06)); add_child(car)
	for side in [-.645, .645]:
		var l := SpotLight3D.new(); l.light_color = Color(1, .93, .76); l.light_energy = 9.0; l.spot_range = 70; l.spot_angle = 24; l.spot_attenuation = .6
		l.shadow_enabled = true; l.position = Vector3(side, .69, -2.0); l.rotation_degrees.x = -3.5; car.add_child(l); lamps.append(l)
	var key := OmniLight3D.new(); key.light_cull_mask = 2; key.omni_range = 9; key.light_energy = 1.4; key.position = Vector3(1.2, 3.2, 3.6); car.add_child(key)
	for m in car.find_children("*", "MeshInstance3D", true, false): m.layers = 3
	_parked()
	var pc: Dictionary = places.courtyard.data.porsche
	cpos = at_school(pc.x, pc.y, 0); cyaw = _yaw_from_web(float(pc.h))
	_put_car(car, cpos, cyaw)
	var st: Array = places.courtyard.data.start
	pos = at_school(st[0], st[1], 0); yaw = _yaw_from_web(float(st[2]))
	cam = Camera3D.new(); cam.near = .05; cam.far = 9000; cam.fov = 60; add_child(cam); cam.current = true
	_hud()
	veh = car; path = road
	aria_car = Vehicle.new().setup("aria", Color(.66, .055, .06)); add_child(aria_car)   # Aria's car stays red
	var ak := OmniLight3D.new(); ak.light_cull_mask = 2; ak.omni_range = 9; ak.light_energy = 1.4   # the same key light the Porsche has
	ak.position = Vector3(1.2, 3.2, 3.6); aria_car.add_child(ak)
	mbike = Vehicle.new().setup("d996", Color(.5, .05, .04)); add_child(mbike)
	gemma_bike = Vehicle.new().setup("d996", Color(.024, .114, .64)); add_child(gemma_bike)
	for v in [aria_car, mbike, gemma_bike]:
		v.visible = false
		for m in v.find_children("*", "MeshInstance3D", true, false): m.layers = 3
	bike = Vehicle.new().setup("d996"); add_child(bike)
	for m in bike.find_children("*", "MeshInstance3D", true, false): m.layers = 3
	var vl := SpotLight3D.new(); vl.light_color = Color(.82, .9, 1); vl.light_energy = 7.0; vl.spot_range = 55; vl.spot_angle = 20; vl.shadow_enabled = true
	vl.position = Vector3(0, .8, -.9); vl.rotation_degrees.x = -4; bike.add_child(vl)
	bike.global_transform = road.surface(vera_wait, 1.25, 0)
	for n in places:
		if boxes.has(n): continue
		var bb := AABB(); var first := true
		for mi in places[n].find_children("*", "MeshInstance3D", true, false):
			var b: AABB = places[n].global_transform.affine_inverse() * mi.global_transform * mi.get_aabb()
			bb = b if first else bb.merge(b); first = false
		boxes[n] = bb
	if args.has("from") or not (args.has("walk") or args.has("drive") or args.has("cams")):
		mission = Mission.new().setup(self); add_child(mission); mission.start(args.get("from", "classroom"))
	if mission == null: _scenery("classroom")
	if args.has("race_at"):   # test runs: the race already under way at this s (the step must be keep-up)
		mode = "car"; eli.visible = false; race = RaceRun.new(road, float(args.race_at), -1.4, 40.0); race.clock = 0.0
	if args.has("walk_file"):
		var filename: String = args.walk_file
		if not FileAccess.file_exists(filename):
			push_error("Cannot read test route: " + filename)
			get_tree().quit(1)
			return
		var tokens := PackedStringArray()
		for raw_line in FileAccess.get_file_as_string(filename).split("\n", false):
			var line := raw_line.strip_edges()
			if not line.is_empty() and not line.begins_with("#"): tokens.append(line)
		args["walk"] = ";".join(tokens)
	if args.has("walk"):
		var frame := ""
		for c in args.walk.split(";"):
			if c.begins_with("@"): frame = c.substr(1); continue   # points after @<place> are in that place's web metres
			if not c.contains(","): route.append(c); continue
			var f: PackedStringArray = c.split(",")
			if frame == "": route.append(at_school(float(f[0]), float(f[1]), 0))
			else: route.append([frame, float(f[0]), float(f[1])])
		if not args.has("from"): pos = route.pop_front()   # with a story step, the step itself puts Eli where he is
	if args.has("drive"):
		mode = "car"; eli.visible = false
		for w in [[-6, -50], [0, -56], [0, -70]]: route.append(at_school(w[0], w[1], 0))
		for s in [20, 80, 160, 240]: route.append(road.at(s, -1.4))
		route.append("turn")
		for s in [180, 100, 30, -2]: route.append(road.at(s, 1.4))
		for w in [[0, -66], [0, -56], [-4, -50], [-9, -48.6]]: route.append(at_school(w[0], w[1], 0))
	if args.has("cams"):
		for c in args.cams.split(";"):
			var f: PackedStringArray = c.split(",")
			var pl: String = args.get("cam_place", "")
			if args.has("cam_road"):   # s, x, height ... on that road (its own metres)
				var rd: Road = paths[args.cam_road]
				fixed.append([rd.at(float(f[0]), float(f[1]), float(f[2])), rd.at(float(f[3]), float(f[4]), float(f[5]))]); continue
			if pl == "": fixed.append([at_school(float(f[0]), float(f[1]), float(f[2])), at_school(float(f[3]), float(f[4]), float(f[5]))])
			else: fixed.append([in_place(pl, float(f[0]), float(f[1]), float(f[2])), in_place(pl, float(f[3]), float(f[4]), float(f[5]))])

## Altair's street where Keep Up ends: the street's road (centre x = 0, along +y) laid on the last metres of the pass road,
## the Porsche's kerbside spot (4.52, 21.5) at the stop mark; the club behind its front door (club door (0.54,-4.6) = street door (12.1,24.96))
const ALTAIR_S := 8900.0
func _altair() -> void:
	var f := (road.at(ALTAIR_S + 5) - road.at(ALTAIR_S)).normalized(); var th := atan2(-f.x, -f.z)
	var b := Basis(Vector3.UP, th)
	var street := Place.new(); add_child(street); street.load_place("altair_street", "night")
	street.transform = Transform3D(b, road.at(ALTAIR_S) - b * Place.web([0, 21.5, 0]))
	street.set_frame(); places["altair_street"] = street; doors.append_array(street.doors)
	var club := Place.new(); street.add_child(club); club.load_place("altair", "night")
	club.transform = Transform3D(Basis(Vector3.UP, -PI / 2), Place.web([16.7, 25.5, .15]))
	club.set_frame(); places["altair"] = club; doors.append_array(club.doors)

func _put(n: String, turn: float, o: Array) -> void:
	var p := Place.new(); school.add_child(p); p.load_place(n, "night")
	p.transform = Transform3D(Basis(Vector3.UP, turn), Place.web(o))
	p.set_frame(); places[n] = p; doors.append_array(p.doors)

## a point given in the quad's web coordinates, in the world
func at_school(x: float, y: float, z: float) -> Vector3: return school.to_global(Place.web([x, y, z]))
## web heading (clockwise from the quad's north) to a world yaw
func _yaw_from_web(h: float) -> float: return -h + school.rotation.y

func _parked() -> void:
	var names := {porsche = "e911", sedan = "saloon", suv = "offroad"}
	var first := true
	for c in places.courtyard.data.get("cars", []):
		if first and c.mesh == "porsche": first = false; continue   # Eli's red Porsche: the one he drives, not a parked car
		var p: Array = c.paint; var col := Color(.66, .055, .06) if float(p[0]) < 0 else Color(p[0], p[1], p[2]).linear_to_srgb()
		var v := Vehicle.new().setup(names.get(c.mesh, "saloon"), col); school.add_child(v)
		v.position = Place.web([c.x, c.y, 0]); v.rotation.y = -float(c.h)
		var body := StaticBody3D.new(); var cs := CollisionShape3D.new(); var bx := BoxShape3D.new(); bx.size = Vector3(1.85, 1.3, 4.4)
		cs.shape = bx; cs.position.y = .65; body.add_child(cs); v.add_child(body)

func _environment() -> void:
	env_school = places.courtyard.environment()
	env_road = Environment.new(); var e := env_road
	var sky := Sky.new(); var sm_ := ShaderMaterial.new(); sm_.shader = load("res://shaders/night_sky.gdshader")
	sm_.set_shader_parameter("bay", load("res://assets/roads/keep-up/bay.jpg")); sky.sky_material = sm_
	e.background_mode = Environment.BG_SKY; e.sky = sky
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color(.16, .19, .3); e.ambient_light_energy = .5
	e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_AGX; e.tonemap_exposure = 1.05
	e.glow_enabled = true; e.glow_intensity = .55; e.glow_bloom = .04; e.glow_hdr_threshold = .9
	e.ssr_enabled = true; e.ssr_max_steps = 96; e.ssao_enabled = true; e.ssao_radius = .9; e.ssao_intensity = 1.4
	env_school.sky = env_road.sky; env_school.background_mode = Environment.BG_SKY   # one sky over the school and the pass
	we = WorldEnvironment.new(); we.environment = env_school; add_child(we)
	moon = places.courtyard.sun(); add_child(moon)

func _hud() -> void:
	var layer := CanvasLayer.new(); add_child(layer)
	hud = Label.new(); hud.position = Vector2(28, 22); hud.add_theme_font_size_override("font_size", 22)
	hud.add_theme_color_override("font_color", Color(.95, .9, .78)); hud.add_theme_constant_override("outline_size", 6)
	hud.add_theme_color_override("font_outline_color", Color(0, 0, 0, .8)); layer.add_child(hud)

# ---------------- where things stand ----------------

func _ray(a: Vector3, b: Vector3) -> Dictionary:
	var q := PhysicsRayQueryParameters3D.create(a, b); return get_world_3d().direct_space_state.intersect_ray(q)

## nearest metre of the road to a world point: [s, x right of the centre]
func road_sx(p: Vector3) -> Vector2: return path.sx_of(p, s_now)

## ground under a point: the school's solid surfaces first, the road out on the pass
func ground(p: Vector3, reach := .55) -> float:
	var h := _ray(p + Vector3.UP * reach, p - Vector3.UP * 2.5)
	if h: return h.position.y
	if where(p) in ["siberia", "altair", "hall", "room", "wing", "classroom"]: return p.y   # a floor with no collision under it: keep level
	var sx := road_sx(p); return path.at(sx.x, sx.y).y

## walls: how far one can go from p along d (horizontal) at knee and chest height
func _blocked(p: Vector3, d: Vector3, heights: Array, reach: float) -> Dictionary:
	for hgt in heights:
		var r := _ray(p + Vector3.UP * hgt, p + Vector3.UP * hgt + d.normalized() * reach)
		if r: return r
	return {}

# ---------------- moving ----------------

func _physics_process(dt: float) -> void:
	ticks += 1
	if not fixed.is_empty(): return
	var listening := mode == "foot" and mission != null and mission.talking and mission.sid() == "classroom"
	var a := {f = 0.0, t = 0.0} if listening else _act()
	if race: _race(a, dt)
	elif mode == "foot": _walk(a, dt)
	else: _drive(a, dt)
	var rc: Dictionary = RACES.get(mission.sid() if mission else "", {})
	if not rc.is_empty() and race == null and mode == "car" and veh == (mbike if rc.get("bike", false) else car) and not mission.flags.has("race.%s.done" % mission.sid()):
		var sx := road_sx(cpos); var lo: float = rc.get("from", -4.0)
		var lp = path.data.get("loop")
		if lp and sx.x > float(lp) - 100: sx.x -= float(lp)   # the docks loop: its last metres are its first
		if sx.x > lo and sx.x < 30 and absf(sx.y) < path.half_at(sx.x) + 3.5 and _heading_out() and (cv > .4 or lo > -5):
			var hh := path.half_at(sx.x) - .6
			race = RaceRun.new(path, sx.x, clampf(sx.y, -hh, hh), maxf(cv, 0)); race.clock = -3.0 if cv < 3 else 0.0
			race.solo = String(rc.rival) == ""
			rival = {vera = bike, aria = aria_car, gemma = gemma_bike}.get(String(rc.rival))
			if rival and String(rc.rival) != "vera":
				var rs := path.sx_of(rival.global_position, sx.x); race.o.s = rs.x; race.o.x = rs.y
			mission.show_title(rc.title[0], rc.title[1], 3.0)
	if Input.is_action_just_pressed("use") or a.get("use", false): _use()

func _act() -> Dictionary:
	if route.is_empty() or not (args.has("walk") or args.has("drive")):
		if args.has("follow") and race == null and mode == "car": return _follow()
		if args.has("from") and args.has("walk") and race == null and mode == "car": return {f = .6, t = 0.0}
		return {f = Input.get_action_strength("gas") - Input.get_action_strength("brake"), t = Input.get_action_strength("right") - Input.get_action_strength("left"), run = Input.is_action_pressed("boost")}
	# autopilot towards the next point
	var me := pos if mode == "foot" else cpos
	if route[0] is String and (route[0] == "wait_race" or String(route[0]).begins_with("wait_race_")) and mission:
		var command := String(route[0])
		if command == "wait_race":
			command += "_" + mission.sid()
			route[0] = command
		var race_id := command.trim_prefix("wait_race_")
		if mission.flags.has("race.%s.done" % race_id) and race == null: route.pop_front()
		else: return _follow() if race == null and mode == "car" else {f = 0.0, t = 0.0}
		if route.is_empty(): return {f = 0.0, t = 0.0}
	if route[0] is String and route[0] in ["to_car", "to_mbike"]:   # walk up beside it
		var v: Vehicle = car if route[0] == "to_car" else mbike
		route[0] = v.global_position + v.global_basis.x * -1.3
	if route[0] is String:
		var cmd: String = route.pop_front()
		if cmd == "turn": cyaw += PI; cv = 0
		elif cmd == "use": _use()
		elif cmd == "exit_vehicle" and mode == "car":
			_use()
			if mode == "car": route.push_front(cmd)
		elif cmd.begins_with("follow_until_") and mission:
			var target := cmd.trim_prefix("follow_until_")
			if ORDER.find(mission.sid()) < ORDER.find(target):
				route.push_front(cmd)
				if race == null and mode == "car": return _follow()
		elif cmd.begins_with("dialogue_") and mission:
			if not mission.flags.has("dlg." + cmd.substr(9)): route.push_front(cmd)
		elif cmd.begins_with("wait") and mission:   # wait_<step>: until the night reaches that step (any other name: while the step is that)
			var w := cmd.substr(5)
			if (ORDER.find(mission.sid()) < ORDER.find(w)) if w in ORDER else mission.sid() == w: route.push_front(cmd)
		return {f = 0.0, t = 0.0}
	var tgt: Vector3 = in_place(route[0][0], route[0][1], route[0][2]) if route[0] is Array else route[0]   # worked out each frame: Siberia moves
	var d := tgt - me; d.y = 0
	var fwd := Vector3(-sin(yaw if mode == "foot" else cyaw), 0, -cos(yaw if mode == "foot" else cyaw))
	var ang := fwd.signed_angle_to(d.normalized(), Vector3.UP)
	var reached := d.length() < (.4 if mode == "foot" else 6.0)
	if reached:
		_snap("p%02d" % shot_n); route.pop_front(); last_d = 1e9; stuck = 0
		if route.is_empty() and not args.has("from"): print("route done"); get_tree().quit()
		return {f = 0.0, t = 0.0}
	stuck = 0.0 if d.length() < last_d - .02 else stuck + 1.0 / 60
	last_d = minf(last_d, d.length())
	if stuck > 5:
		print("STUCK at ", me, " heading for ", tgt, " (", d.length(), " m short)  last hit: ", last_hit, "  ground ", ground(me + (tgt - me).normalized() * .4)); _snap("stuck%02d" % shot_n); route.pop_front(); stuck = 0; last_d = 1e9
		if args.has("strict"):
			get_tree().quit(1)
		elif route.is_empty(): get_tree().quit()
	var sp := clampf(1.2 - absf(ang) * 1.6, 0.0, 1.0) if mode == "foot" else clampf(1.2 - absf(ang), .25, 1.0)
	return {f = sp, t = clampf(-ang * 2.5, -1, 1), run = false}

func _walk(a: Dictionary, dt: float) -> void:
	yaw -= float(a.t) * 2.2 * dt
	var sp: float = (4.6 if a.get("run", false) else 1.9) * float(a.f)
	var fwd := Vector3(-sin(yaw), 0, -cos(yaw)); var step := fwd * sp * dt
	if step.length() > 0:
		var hit := _blocked(pos, step, FOOT_CLEARANCE, step.length() + .3)
		if hit:
			last_hit = "%s @ %s n=%s" % [hit.collider.get_parent().name, hit.position, hit.normal]
			var n: Vector3 = hit.normal; n.y = 0; n = n.normalized()
			var slid := step - n * step.dot(n)
			if slid.length() > step.length() * .2 and not _blocked(pos, slid, FOOT_CLEARANCE, slid.length() + .3): step = slid
			else:
				# head-on into a jamb or a corner: ease round it, the way one steps aside in a doorway
				var found := false
				for ang in [.35, -.35, .7, -.7, 1.1, -1.1]:
					var tryv := step.rotated(Vector3.UP, ang)
					if not _blocked(pos, tryv, FOOT_CLEARANCE, tryv.length() + .3): step = tryv * .8; found = true; break
				if not found: step = Vector3.ZERO
	var nxt := pos + step
	var g := ground(nxt, MAX_STEP_UP)
	if args.has("dbg") and ticks % 20 == 0: print("walk ", places.siberia.to_local(pos), " g-y ", snappedf(g - pos.y, .01), " step ", snappedf(step.length(), .001), " hit ", _ray(nxt + Vector3.UP * .55, nxt - Vector3.UP * 2.5).get("collider", null), " ", _ray(nxt + Vector3.UP * .55, nxt - Vector3.UP * 2.5).get("position", null))
	# up a step or down a step, never off a ledge or a landing into the stairwell
	if g - pos.y <= MAX_STEP_UP and pos.y - g <= MAX_STEP_DOWN: pos = Vector3(nxt.x, g, nxt.z)
	elif step.length() > 0:
		for ang in [.5, -.5, 1.0, -1.0]:
			var alt := pos + step.rotated(Vector3.UP, ang) * .8; var ga := ground(alt, MAX_STEP_UP)
			if ga - pos.y <= MAX_STEP_UP and pos.y - ga <= MAX_STEP_DOWN and not _blocked(pos, alt - pos, FOOT_CLEARANCE, (alt - pos).length() + .3): pos = Vector3(alt.x, ga, alt.z); break
	eli.move(absf(sp))
	for d in doors: d.near(pos)

func _drive(a: Dictionary, dt: float) -> void:
	var f := float(a.f)
	if f > 0: cv += (9.5 - cv * .11) * f * dt
	elif f < 0: cv = cv - 16 * dt if cv > 0 else maxf(-7, cv - 5 * dt)
	else: cv = move_toward(cv, 0, 2.2 * dt)
	steer = lerpf(steer, float(a.t), 1 - exp(-8 * dt))
	cyaw -= steer * clampf(absf(cv) / 7, 0, 1) * (1.9 / (1 + absf(cv) * .045)) * signf(cv) * dt
	var fwd := Vector3(-sin(cyaw), 0, -cos(cyaw)); var step := fwd * cv * dt
	var hit := _blocked(cpos, step * signf(cv), [.55], absf(cv * dt) + 2.3)
	if hit: cv *= -.25; step = Vector3.ZERO
	var nxt := cpos + step
	var sx := road_sx(nxt)
	if (path != road or sx.x > -6) and sx.x > path.start + 2 and absf(sx.y) > path.half_at(sx.x) + 2.2 and where(nxt) == "road":   # out on the roads the verges hold the car
		cv *= .985; nxt -= path.surface(sx.x, 0, 0).basis.x * (absf(sx.y) - path.half_at(sx.x) - 2.2) * signf(sx.y)
	cpos = Vector3(nxt.x, ground(nxt, 1.2), nxt.z)
	for d in doors: d.near(cpos)

func _heading_out() -> bool:
	var sx := road_sx(cpos); return Vector3(-sin(cyaw), 0, -cos(cyaw)).dot((path.at(sx.x + 5) - path.at(sx.x)).normalized()) > .3

## Keep Up as race.js runs it, on the road itself; the car comes back to Eli's hands when it is over
func _race(a: Dictionary, dt: float) -> void:
	var f := float(a.get("f", 0)); var t := float(a.get("t", 0))
	var ra := {gas = maxf(f, 0), brake = maxf(-f, 0), right = maxf(t, 0), left = maxf(-t, 0), boost = a.get("run", false), slide = Input.is_action_pressed("slide")}
	if args.has("pilot"): ra = _pilot()
	race.advance(dt, ra)
	var rd: Road = race.road
	var tr := rd.surface(race.r.s, race.r.x, race.r.yaw)
	cpos = tr.origin; cyaw = tr.basis.get_euler().y; cv = race.r.v; steer = race.r.turn
	if rival:
		rival.global_transform = rd.surface(race.o.s, race.o.x, race.o.y); rival.pose(race.o.s, 0, race.o.lean if rival != aria_car else 0.0)
	if race.over():
		var sid := mission.sid(); var rc: Dictionary = RACES[sid]
		mission.flags["race.%s.done" % sid] = 1; mission.flags["race.%s.won" % sid] = 1 if race.r.won else 0
		mission.show_title(String(rc.won) if race.r.won else String(rc.lost), "%.1f s" % race.r.finish_time, 4.0)
		race = null

## routes/keep-up/pilot.js (for test runs): steady laps without a driver
func _pilot() -> Dictionary:
	var s: float = race.r.s; var x: float = race.r.x; var v: float = race.r.v; var k := 0.0; var road: Road = race.road
	for j in range(0, 90, 6):
		var c := absf(road.heading(s + j + 8) - road.heading(s + j)) / 8; var vm := sqrt(17 / c) if c > .004 else 99.0
		k = maxf(k, (v - sqrt(vm * vm + 2 * 13 * j)) / 4)
	var hh := road.half_at(s) - 1.1
	var target := (-.6 + 1.3 * sin(s * .011) + .5 * sin(s * .022)) if s < 4760 or road != self.road else (1.6 + 1.2 * sin(s * .009))
	var cvv := (road.heading(s + 26) - road.heading(s + 2)) / 24; target = clampf(target + clampf(cvv * 150, -2.2, 2.2), -hh, hh)
	var d := clampf((target - x) * .455 - .144 * race.r.vel + (road.heading(s + 16) - road.heading(s - 1)) * 2.71, -1, 1)
	return {left = maxf(0, -d), right = maxf(0, d), gas = 1.0 if k <= 0 else 0.0, brake = minf(1, k) if k > 0 else 0.0, boost = false, slide = false}

# ---------------- the story's side of the world ----------------

## which place Eli (or the car) is in: the rooms first, then the quad; out on the road it is "road"
func where(p: Vector3) -> String:
	for n in ["classroom", "room", "hall", "wing", "altair", "siberia"]:
		var lp: Vector3 = places[n].to_local(p) + Vector3.UP * .3
		if boxes[n].has_point(lp): return n
	if boxes.courtyard.has_point(places.courtyard.to_local(p) + Vector3.UP * .3): return "courtyard"
	if boxes.altair_street.has_point(places.altair_street.to_local(p) + Vector3.UP * .3): return "altair_street"
	return "road"

func in_place(n: String, x: float, y: float, z := 0.0) -> Vector3: return places[n].to_global(Place.web([x, y, z]))
func place_yaw(n: String, h: float) -> float: return -h + places[n].global_rotation.y

func _person(who: String, n: String, x: float, y: float, h: float, clip := "idle", z := 0.0) -> void:
	var p: Person = people.get(who)
	if p == null: p = Person.new().setup(who); add_child(p); people[who] = p
	p.visible = true; p.position = in_place(n, x, y, z); p.rotation.y = place_yaw(n, h) + PI; p.play(clip)

func _clear_people() -> void:
	for p in people.values(): p.visible = false

## afternoon or night over the whole school
func set_hour(h: String) -> void:
	var c: Place = places.courtyard; c.set_hour(h)
	var day := h != "night"
	env_school = c.environment()
	if not day: env_school.sky = env_road.sky; env_school.background_mode = Environment.BG_SKY
	we.environment = env_school
	moon.queue_free(); moon = c.sun(); add_child(moon)
	for n in ["hall", "wing", "room", "classroom"]:
		places[n].mat.set_shader_parameter("day", 1.0 if day else 0.0)
		for l in places[n].lights: l.visible = not day or n != "room"

## what each step sets up where it begins: the time of day, who is about, where Eli stands
func on_step(id: String) -> void:
	print("STEP ", id, "  t=", snappedf(run_t, .1))
	_clear_people()
	path = paths[PATH_OF.get(id, "keep-up")]; s_now = -1e9
	if id == args.get("from", "") and staged == "": staged = id; _stage(id)
	_scenery(id)
	match id:
		"classroom":
			set_hour("afternoon")
			pos = in_place("classroom", -1.91, 3.78); yaw = place_yaw("classroom", 0)    # in the aisle by his desk (ELI = column 0, row 1)
			for d in [["vera", .85, 3.73, "sit"], ["charlie", -2.55, 2.28, "sit"], ["julian", -.85, 3.73, "sit"], ["darius", -2.55, 5.18, "sit"]]:
				_person(d[0], "classroom", d[1], d[2], 0, d[3])
			_person("sinclair", "classroom", .9, 9.25, PI, "idle")
		"hall":
			set_hour("afternoon")
			_person("caldwell", "hall", .15, 21.5, PI, "idle")
		"room":
			set_hour("night")
			if where(pos) != "room": pos = in_place("room", 3.6, 3.0); yaw = place_yaw("room", PI)
			_person("charlie", "room", 5.16, 3.25, PI / 2, "sit")
		"sneak", "courtyard":
			_person("caldwell", "hall", .15, 21.5, PI, "idle")
		"keep-up":
			pass
		"altair-street":
			_put_car(aria_car, in_place("altair_street", 4.52, 12.3), place_yaw("altair_street", 0))
			_person("vera", "altair", -2.16, 12.35, 1.47, "idle")
			_person("s04", "altair", 1.3, 5.52, PI, "talk"); _person("s05", "altair", 1.27, 6.46, 0, "talk")
			_person("s06", "altair", 1.31, 11.55, -PI / 2, "idle")   # Aria (her own figure has not been made yet)
		"altair":
			_person("vera", "altair", -2.16, 12.35, 1.47, "idle")
			_person("s04", "altair", 1.3, 5.52, PI, "talk"); _person("s05", "altair", 1.27, 6.46, 0, "talk")
			_person("s06", "altair", 1.31, 11.55, -PI / 2, "idle")
		"leaving":
			_person("s06", "altair_street", 6.2, 19.6, PI, "idle")
		"aries":
			if not aria_car.visible: _put_car(aria_car, in_place("altair_street", 4.52, 12.3), place_yaw("altair_street", 0))
		"cruise":
			guide_s = paths.cruise.sx_of(aria_car.global_position).x; guide_v = 0.0
		"siberia":
			_person("s06", "siberia", 1.6, -13.6, PI * .9, "idle", .85)      # Aria at the door (her own figure has not been made yet)
			_person("s07", "siberia", -3.75, 15.35, PI / 2, "idle")     # Gemma, by the bikes
			_person("s08", "siberia", 2.4, 8.0, -PI / 2, "talk")        # Theo
			_person("s09", "siberia", 4.6, 12.0, -PI / 2, "idle")       # behind the bar
			mbike.visible = true; _put_car(mbike, roads.gemini.surface(SIB_GEMINI + 7, 4.4, 0).origin, _yaw_on(roads.gemini, SIB_GEMINI + 7))   # at the kerb just past the door
			gemma_bike.visible = true; _put_car(gemma_bike, roads.gemini.surface(1.5, -1.6, 0).origin, _yaw_on(roads.gemini, 1.5))
		"gemini":
			_person("s06", "siberia", 1.6, -13.6, PI * .9, "idle", .85)
		"going-home":
			set_hour("night")
			_siberia_jump()
		"race-home":
			pass
		"service-entrance", "bed":
			set_hour("night")
			_person("charlie", "room", 5.16, 1.4, PI / 2, "sit")

func on_cue(cue: String) -> void:
	match cue:
		"vera-leaves":
			if people.has("vera"): people.vera.visible = false

## is the step finished, by what Eli has done in the world
func step_done(id: String, m: Mission) -> bool:
	var at := where(pos if mode == "foot" else cpos)
	match id:
		"classroom": return m.flags.has("dlg.classroom") and at != "classroom"
		"hall": return at == "room"
		"room": return m.delivered.has("vera-gates")
		"sneak": return at == "courtyard"
		"courtyard": return mode == "car"
		"keep-up": return m.flags.has("race.keep-up.done") and mode == "foot" or m.flags.has("race.keep-up.done") and where(cpos) == "altair_street" and absf(cv) < .5
		"altair-street": return at == "altair"
		"altair":
			var near := func(x: float, y: float, r: float) -> bool: return pos.distance_to(in_place("altair", x, y)) < r
			if near.call(.6, 6.0, 1.6): m.tick("friends")
			if near.call(-1.35, 11.75, 1.3) and not m.flags.has("vera.talked"):
				m.flags["vera.talked"] = 1; m.say("altair-vera-won" if m.flags.get("race.keep-up.won", 0) else "altair-vera-lost")
			if near.call(.74, 11.3, 1.2) and m.ticked.has("friends"): m.tick("aria")
			return m.ticked.has("friends") and m.ticked.has("aria") and m.flags.has("vera.talked")
		"leaving":
			if at == "altair_street" and not m.flags.has("dlg.altair-out") and not m.talking: m.say("altair-out")
			return mode == "car" and m.flags.has("dlg.altair-out")
		"aries": return m.flags.has("race.aries.done")
		"cruise":
			var sx := road_sx(cpos)
			return mode == "car" and sx.x > SIB_CRUISE - 22 and sx.x < SIB_CRUISE + 16 and sx.y > 3.2 and absf(cv) < .6
		"siberia":
			if where(pos) == "siberia" and not m.flags.has("sib.in"): m.flags["sib.in"] = 1; _scenery("siberia")
			if mode == "foot" and not m.flags.has("dlg.siberia-door") and not m.talking and pos.distance_to(in_place("siberia", 0, -13.2)) < 2.6: m.say("siberia-door")
			if mode == "foot" and not m.ticked.has("gemma") and pos.distance_to(in_place("siberia", -3.75, 15.35)) < 2.6:
				m.tick("gemma"); m.say("siberia-gemma")
			return m.ticked.has("gemma") and mode == "car" and veh == mbike
		"gemini": return m.flags.has("race.gemini.done") and at == "siberia"
		"going-home": return m.delivered.has("charlie-room-checks")
		"race-home": return m.flags.has("race.race-home.done") and (mode == "foot" or at == "courtyard")
		"service-entrance": return at == "room"
		"bed": return m.flags.has("in.bed")
	return false

func _use() -> void:
	if mission and mission.sid() == "bed" and mode == "foot" and pos.distance_to(in_place("room", 2.6, 1.2, 0)) < 1.6:
		mission.flags["in.bed"] = 1; return
	if mode == "foot":
		var sid := mission.sid() if mission else ""
		var near: Vehicle = null
		for v in [car, mbike]:
			if v == mbike and not sid in ["siberia", "gemini"]: continue
			if v.visible and pos.distance_to(v.global_position) < 3.2: near = v
		if near:
			veh = near; mode = "car"; eli.visible = false; cpos = near.global_position; cyaw = near.global_rotation.y; cv = 0
	elif mode == "car" and absf(cv) < 1.0:
		mode = "foot"; eli.visible = true
		pos = cpos + Vector3(-cos(cyaw), 0, sin(cyaw)) * (-1.4 if veh == car else -.9); pos.y = ground(pos); yaw = cyaw

# ---------------- drawing ----------------

var run_t := 0.0
var snap_t := 0.0
func _process(_dt: float) -> void:
	if not fixed.is_empty(): _still(); return
	run_t += _dt
	if args.has("snap_every") and run_t - snap_t >= float(args.snap_every): snap_t = run_t; _snap("t%03d" % int(run_t))
	if args.has("until") and mission:
		var target: String = args.until
		var ending_text: String = mission.data.meta.get("end", {}).get("texts", "vera-home")
		if mission.sid() == target or (target == "ending" and mission.ended and mission.delivered.has(ending_text)):
			print("REACHED ", target, "  t=", snappedf(run_t, .1))
			get_tree().quit()
			return
	if args.has("quit_after") and run_t > float(args.quit_after):
		if args.has("strict") and args.has("until"):
			push_error("Timed out at %s while waiting for %s. Next route item: %s" % [
				mission.sid() if mission else "free walk", args.until, route[0] if not route.is_empty() else "none"])
			get_tree().quit(1)
		else: get_tree().quit()
	var me := pos if mode == "foot" else cpos
	var sx := road_sx(me); s_now = sx.x
	var at_school := path == road and s_now < 70
	we.environment = env_school if at_school else env_road
	moon.visible = at_school
	eli.position = pos; eli.rotation.y = yaw + PI
	if mode == "car" and race == null:
		veh.global_transform = Transform3D(Basis(Vector3.UP, cyaw), cpos)
		if absf(cv) > .2: veh.pose(sx.x, steer, -steer * clampf(cv / 20, 0, 1) * .5 if veh != car else 0.0)
	elif race: veh.global_transform = Transform3D(Basis(Vector3.UP, cyaw), cpos); veh.pose(race.r.s, steer, -race.r.roll * 6 if veh != car else 0.0)
	if mission and mission.sid() == "cruise": _guide(_dt)
	var c_yaw := yaw if mode == "foot" else cyaw
	var back := Vector3(sin(c_yaw), 0, cos(c_yaw))
	var e: Vector3; var at: Vector3
	if mode == "foot": e = pos + back * 3.2 + Vector3.UP * 1.9; at = pos - back * 2.0 + Vector3.UP * 1.3
	else: e = cpos + back * 6.6 + Vector3.UP * 2.3; at = cpos - back * 7.0 + Vector3.UP * .7
	var head := (pos + Vector3.UP * 1.6) if mode == "foot" else (cpos + Vector3.UP * 1.4)
	var ahead := _ray(head, at)   # a wall just in front: look at it, not past it
	if ahead: at = ahead.position + (head - at).normalized() * .2
	var clear := _ray(head, e)   # indoors the camera comes in close rather than through the wall
	if clear: e = clear.position + (head - e).normalized() * .3
	if e.distance_to(at) > .05: cam.look_at_from_position(e, at, Vector3.UP)
	for p in places.values(): p.set_eye(cam.global_position)
	for n in roads: _feed(n, me)
	var air := path.air_at(maxf(s_now, path.start)); m_air(air)
	if race:
		var rc: Dictionary = RACES[mission.sid()]
		if race.solo:
			var lim := float(rc.get("limit", 0)); hud.text = "%d km/h   gear %d\n%d:%02d" % [race.r.v * 3.6, race.r.gear, int(race.r.time) / 60, int(race.r.time) % 60]
			if lim > 0: hud.text += "   room check in %d s" % maxi(0, int(lim - race.r.time))
		else: hud.text = "%d km/h   gear %d\n%s %s  %d m" % [race.r.v * 3.6, race.r.gear, "behind" if race.o.s > race.r.s else "ahead of", rc.who, absf(race.o.s - race.r.s)]
		return
	hud.text = ("on foot — E to get in" if mode == "foot" and (pos.distance_to(car.global_position) < 3.2 or mbike.visible and pos.distance_to(mbike.global_position) < 3.2) else "") + \
		("%d km/h" % absf(cv * 3.6) if mode == "car" else "")

func m_air(air: Array) -> void:
	var skym: ShaderMaterial = env_road.sky.sky_material; skym.set_shader_parameter("air", Vector4(air[1], air[2], air[3], air[0]))

func _snap(tag: String) -> void:
	if not args.has("out"): return
	if drawn < 30 or ticks - last_draw_tick > 10:   # the system has stopped drawing this window (it is covered): draw the frame ourselves
		for i in 3: RenderingServer.force_draw(false)
	get_viewport().get_texture().get_image().save_jpg("%s/world-%s.jpg" % [args.out, tag], .85)
	print("saved ", tag, "  drawn ", drawn, "  ticks ", ticks, "  at ", pos if mode == "foot" else cpos, "  s=", snappedf(s_now, .1)); shot_n += 1

func _still() -> void:
	cam.look_at_from_position(fixed[0][0], fixed[0][1], Vector3.UP)
	for p in places.values(): p.set_eye(cam.global_position)
	var sx := road_sx(fixed[0][0]); s_now = sx.x
	for n in roads: _feed(n, fixed[0][0])
	m_air(path.air_at(maxf(sx.x, path.start)))
	we.environment = env_school if path == road and sx.x < 70 else env_road
	wait += 1
	if wait < 40: return
	wait = 0   # frames really drawn with the camera here (a window the system is not drawing keeps the old picture)
	drawn_from = -1; _snap("cam%d" % shot_n); fixed.pop_front()
	if fixed.is_empty(): get_tree().quit()


# ---------------- the rest of the night, road to road ----------------
## Each road of the web game was made in a map of its own; here they are laid end to end where the story goes from one to
## the next, each road drawn only where it is the one in front of you (cuts: half the world on one side of a line across the
## road), and the real places standing where the roads had painted stand-ins:
##   Keep Up ends in Altair's street; the Aries race starts from the Porsche's spot at the kerb and runs on past the street's end.
##   Coming back off the Long Pier, the drive to Siberia takes over the waterfront road; Siberia stands at its kerb.
##   The docks race (Gemini) goes round from Siberia's door and back to it.
##   The way home is laid so that its second tunnel is Keep Up's first one: out of that tunnel it is Keep Up's own pass, the
##   gates and the car park. Siberia stands at the start of that road for the drive home: it is moved there while Eli is inside
##   it (an hour and a quarter goes by in there), the one place the night is not laid out like a map.
const RACES := {
	"keep-up": {rival = "vera", who = "Vera", title = ["Keep Up", "Blackwood Pass"], won = "You kept up", lost = "Vera wins"},
	"aries": {rival = "aria", who = "Aria", title = ["Aries", "The waterfront"], won = "You beat Aria", lost = "Aria wins", from = -30.0},
	"gemini": {rival = "gemma", who = "Gemma", title = ["Gemini", "The docks"], won = "You beat Gemma", lost = "Gemma wins", from = -30.0, bike = true},
	"race-home": {rival = "", who = "", title = ["Going Home", "Kessler Street"], won = "Home", lost = "Home", from = -40.0, limit = 175.0},
}
const PATH_OF := {"aries": "aries", "cruise": "cruise", "siberia": "cruise", "gemini": "gemini", "going-home": "home", "race-home": "home"}
const ORDER := ["classroom", "hall", "room", "sneak", "courtyard", "keep-up", "altair-street", "altair", "leaving", "aries", "cruise", "siberia", "gemini", "going-home", "race-home", "service-entrance", "bed"]
const ARIES_PIER := 3800       # coming back off the Long Pier, the drive to Siberia leaves the waterfront road here
const CRUISE_J := 250          # ... at this metre of its own road
const SIB_CRUISE := 2944.0     # Siberia's door on the drive there (right-hand side), on the docks loop, on the way home (left)
const SIB_GEMINI := -9.0
const SIB_HOME := -21.8
const HOME_J := 2870           # the way home: this metre of its second tunnel is ...
const KEEP_J := 4090           # ... this metre of Keep Up's first one, driven the other way
const AHEAD := Vector4(-6000, 6000, 0, 9000)
const BEHIND := Vector4(-6000, 6000, -9000, 0)
const SIB_BOX := Vector4(-1.3, 1.3, -12.8, 0.0)   # Siberia's doorway, in its own frame: each road keeps its own front of the building, open here
const SIB_Z := Vector2(.88, 3.83)
const FACADE := {"altair-to-siberia": 9.25, "gemini": 8.25, "going-home": 11.6}   # how far from the road's centre its Siberia wall stands
var sib_on := "cruise"

func _road(n: String) -> Road:
	var r := Road.new(); add_child(r); r.load_road(n); roads[n] = r; paths[n] = r; return r

## a frame at p looking along fwd (level): its web y runs along fwd
func _cut(n: String, p: Vector3, fwd: Vector3) -> Node3D:
	var f := Vector3(fwd.x, 0, fwd.z).normalized(); var c := Node3D.new(); add_child(c)
	c.global_transform = Transform3D(Basis(Vector3.UP, atan2(-f.x, -f.z)), p); cuts[n] = c; return c

func _yaw_on(rd: Road, sv: float) -> float: return rd.surface(sv, 0, 0).basis.get_euler().y

func _put_car(v: Vehicle, p: Vector3, y: float) -> void:
	v.visible = true; v.global_transform = Transform3D(Basis(Vector3.UP, y), p)

func _lay_roads() -> void:
	roads["keep-up"] = road; paths["keep-up"] = road
	var st: Place = places.altair_street
	var bb := AABB(); var first := true
	for mi in st.find_children("*", "MeshInstance3D", true, false):
		if mi.get_parent() is Place and mi.get_parent() != st: continue
		var b: AABB = st.global_transform.affine_inverse() * mi.global_transform * mi.get_aabb()
		bb = b if first else bb.merge(b); first = false
	boxes["altair_street"] = bb
	var end_y := -bb.position.z - .5          # the far end of Altair's street (web y)
	var fwd := st.global_basis * Vector3(0, 0, -1)
	# Aries from the Porsche's spot, carrying on the way the street runs
	var aries := _road("aries"); aries.align(0.0, 0.0, st.to_global(Place.web([0, 21.5, 0])), fwd)
	_cut("altair", st.to_global(Place.web([0, end_y, 0])), fwd)
	road.hole(0, cuts.altair, AHEAD); aries.hole(0, cuts.altair, BEHIND)
	# off the pier: the drive to Siberia, turned to run back along the waterfront
	var cruise := _road("altair-to-siberia")
	var back := aries.at(ARIES_PIER - 6) - aries.at(ARIES_PIER)
	cruise.align(CRUISE_J, 0.0, aries.at(ARIES_PIER), back)
	_cut("pier", aries.at(ARIES_PIER), back)
	cruise.hole(0, cuts.pier, BEHIND)
	paths["cruise"] = Road.new().stitch([[aries, 4300, ARIES_PIER], [cruise, CRUISE_J, cruise.track.size() + cruise.start - 2]], CRUISE_J - (4300 - ARIES_PIER), cruise.data.route, cruise.finish)
	add_child(paths.cruise)
	# Siberia at the kerb of the drive there
	var sib := Place.new(); add_child(sib); sib.load_place("siberia", "night"); places["siberia"] = sib; doors.append_array(sib.doors)
	_sit_siberia(cruise, SIB_CRUISE, 1.0)
	cruise.hole(1, sib, SIB_BOX, SIB_Z)
	# the docks loop, from Siberia's door
	var gem := _road("gemini")
	var door := sib.to_global(Place.web([0, -12, .85]))
	gem.align(SIB_GEMINI, 0.0, door - Vector3.UP * .15, sib.global_basis * Vector3(-1, 0, 0))
	var off := gem.at(SIB_GEMINI, _facade(gem, SIB_GEMINI, 1.0)) - gem.at(SIB_GEMINI, 0); gem.position -= Vector3(off.x, 0, off.z); gem.set_frame()
	gem.hole(0, sib, SIB_BOX, SIB_Z)
	# the way home: its second tunnel laid in Keep Up's first
	var home := _road("going-home")
	home.align(HOME_J, 0.0, road.at(KEEP_J), road.at(KEEP_J - 6) - road.at(KEEP_J))
	_cut("tunnel", road.at(KEEP_J), road.at(KEEP_J - 6) - road.at(KEEP_J))
	home.hole(1, cuts.tunnel, AHEAD)
	var rt: Dictionary = home.data.route.duplicate(); rt["stop"] = HOME_J + KEEP_J + 2
	paths["home"] = Road.new().stitch([[home, home.start, HOME_J], [road, KEEP_J, road.start]], home.start, rt, HOME_J + KEEP_J - 30)
	add_child(paths.home)

## how far right of the centre a road's buildings stand at s (side 1 right, -1 left): found by a ray against nothing here,
## so from the road's own width: the kerb and a pavement
func _facade(rd: Road, sv: float, side: float) -> float:
	for n in roads:
		if roads[n] == rd: return side * float(FACADE.get(n, rd.half_at(sv) + 3.6))
	return side * (rd.half_at(sv) + 3.6)

## Siberia's front door (its (0,-12)) at the facade line of road rd at s, the building behind it
func _sit_siberia(rd: Road, sv: float, side: float) -> void:
	var sib: Place = places.siberia
	var door := rd.at(sv, _facade(rd, sv, side)) + Vector3.UP * .15
	var out := rd.at(sv, 0) - door; out.y = 0; out = out.normalized()     # from the door towards the road: Siberia's -y
	var b := Basis(Vector3.UP, atan2(out.x, out.z))
	sib.transform = Transform3D(b, door - b * Place.web([0, -12, .85])); sib.set_frame()   # the door's landing (.85 up: the club is half below the street) at the pavement

## 3:15 AM: while Eli is inside, Siberia (and the Porsche at its kerb) stand at the start of the road home
func _siberia_jump() -> void:
	if sib_on == "home": return
	var sib: Place = places.siberia
	var was := sib.global_transform
	_sit_siberia(roads["going-home"], SIB_HOME, -1.0); sib_on = "home"
	var moved := sib.global_transform * was.affine_inverse()
	if where(moved * pos) == "siberia" or mode == "foot":
		pos = moved * pos; yaw += moved.basis.get_euler().y
	if where(pos) != "siberia": pos = in_place("siberia", 0, 2); yaw = place_yaw("siberia", PI)
	for p in people.values():
		if p.visible: p.global_transform = moved * p.global_transform
	roads["going-home"].hole(0, sib, SIB_BOX, SIB_Z)
	var spot: Transform3D = roads["going-home"].surface(SIB_HOME + 6, -2.6, 0)   # by the kerb on Siberia's side, pointing home
	_put_car(car, spot.origin, spot.basis.get_euler().y)
	if mode == "car" and veh == mbike: mode = "foot"; eli.visible = true
	veh = car; mbike.visible = false; gemma_bike.visible = false

## which roads are drawn, and which of their stretches, for the step the night is at
func _scenery(id: String) -> void:
	var i := maxi(0, ORDER.find(id)); var at := func(n: String) -> int: return ORDER.find(n)
	var inside: bool = mission != null and mission.flags.has("sib.in")
	roads["keep-up"].visible = i <= at.call("aries") or i >= at.call("going-home")
	roads.aries.visible = i >= at.call("keep-up") and i <= at.call("cruise")
	roads["altair-to-siberia"].visible = i >= at.call("aries") and (i < at.call("siberia") or i == at.call("siberia") and not inside)
	roads.gemini.visible = i == at.call("siberia") and inside or i == at.call("gemini")
	roads["going-home"].visible = i >= at.call("going-home") and i <= at.call("race-home")
	for n in ["altair_street", "altair"]: places[n].visible = i <= at.call("aries")
	if i >= at.call("cruise"): roads.aries.hole(1, cuts.pier, AHEAD)
	else: roads.aries.no_hole(1)
	if i >= at.call("going-home"): road.hole(1, cuts.tunnel, BEHIND)
	else: road.no_hole(1)
	for n in roads: road_s.erase(n)

## the cruise: Aria leads, about 34 m ahead, waits if he falls 150 m back, and pulls in at Siberia's kerb past the door
func _guide(dt: float) -> void:
	var pth: Road = paths.cruise
	var gap := guide_s - s_now; var park := SIB_CRUISE + 14.0
	var want := 0.0 if gap > 150 else clampf(14.5 + (34 - gap) * .25, 0, 17.5)
	want = minf(want, sqrt(maxf(0, park - guide_s) * 5.0))
	guide_v = move_toward(guide_v, want, 4.0 * dt); guide_s += guide_v * dt
	var x := lerpf(2.1, 6.2, smoothstep(park - 70, park, guide_s))
	var tr := pth.surface(guide_s, x, 0)
	var b := aria_car.global_basis.orthonormalized().slerp(tr.basis.orthonormalized(), 1 - exp(-2.5 * dt))
	aria_car.global_transform = Transform3D(b, tr.origin); if guide_v > .2: aria_car.pose(guide_s, 0, 0)

## per frame, for each road that is drawn: which of its pieces, and what its shaders want to know (where the car is, on that road)
func _feed(n: String, me: Vector3) -> void:
	var rd: Road = roads[n]
	if not rd.visible: return
	var sx := rd.sx_of(me, road_s.get(n, -1e9)); road_s[n] = sx.x
	rd.show_for(maxf(sx.x, rd.start))
	var air := rd.air_at(maxf(sx.x, rd.start))
	var lp := rd.to_local(cpos); var w := Vector3(lp.x, -lp.z, lp.y)
	var f := rd.global_basis.inverse() * Vector3(-sin(cyaw), 0, -cos(cyaw)); var wf := Vector3(f.x, -f.z, f.y - .015).normalized()
	var yaw_rel := atan2(wf.x, wf.y) - rd.heading(sx.x)
	for m in [rd.env_mat, rd.add_mat]:
		m.set_shader_parameter("air", Vector4(air[1], air[2], air[3], air[0]))
		m.set_shader_parameter("car", Vector4(sx.y, sx.x, yaw_rel, 0)); m.set_shader_parameter("bike", Vector4(0, -9999, 0, 0))
		m.set_shader_parameter("time", run_t); m.set_shader_parameter("brake", 0.0)
		m.set_shader_parameter("hp", w + wf * 1.9 + Vector3(0, 0, .72)); m.set_shader_parameter("hdir", wf)
		m.set_shader_parameter("carP", w + Vector3(0, 0, .68)); m.set_shader_parameter("carD", Vector3(wf.x * .998, wf.y * .998, -.045))
	rd.halo_mat.set_shader_parameter("far", air[0])

## test runs started part-way through the night (-- from=<step>): where everyone is when that step begins
func _stage(id: String) -> void:
	match id:
		"altair-street":
			cpos = in_place("altair_street", 4.52, 21.5); cyaw = place_yaw("altair_street", 0); _put_car(car, cpos, cyaw)
			mode = "foot"; eli.visible = true; pos = in_place("altair_street", 3.3, 20.95, .15); yaw = place_yaw("altair_street", -PI / 2)
		"aries":
			mode = "car"; eli.visible = false; veh = car
			cpos = in_place("altair_street", 4.52, 21.5); cyaw = place_yaw("altair_street", 0)
		"cruise":
			var a: Road = roads.aries
			mode = "car"; eli.visible = false; veh = car
			var t := a.surface(4118, 1.8, PI); cpos = t.origin; cyaw = t.basis.get_euler().y
			_put_car(aria_car, a.surface(4127, -1.8, 0).origin, _yaw_on(a, 4127))
		"siberia":
			var c: Road = roads["altair-to-siberia"]
			var t := c.surface(SIB_CRUISE - 8, 6.0, 0); _put_car(car, t.origin, t.basis.get_euler().y); cpos = t.origin; cyaw = t.basis.get_euler().y
			_put_car(aria_car, c.surface(SIB_CRUISE + 14, 6.2, 0).origin, _yaw_on(c, SIB_CRUISE + 14))
			mode = "foot"; eli.visible = true; pos = in_place("siberia", -1.2, -15.0, .85); yaw = place_yaw("siberia", 0)
		"gemini":
			var c: Road = roads["altair-to-siberia"]
			var t := c.surface(SIB_CRUISE - 8, 6.0, 0); _put_car(car, t.origin, t.basis.get_euler().y)
			mission.flags["sib.in"] = 1; mission.ticked["gemma"] = true
			mbike.visible = true; gemma_bike.visible = true
			var g: Road = roads.gemini; var b := g.surface(-3, 1.6, 0)
			_put_car(mbike, b.origin, b.basis.get_euler().y); _put_car(gemma_bike, g.surface(1.5, -1.6, 0).origin, _yaw_on(g, 1.5))
			mode = "car"; eli.visible = false; veh = mbike; cpos = b.origin; cyaw = b.basis.get_euler().y
		"going-home":
			mode = "foot"; eli.visible = true; pos = in_place("siberia", 0, 2); yaw = place_yaw("siberia", PI)
		"race-home":
			_siberia_jump()
			mode = "car"; eli.visible = false; veh = car; cpos = car.global_position; cyaw = car.global_rotation.y
		"service-entrance":
			mode = "foot"; eli.visible = true; pos = at_school(-8, -44, 0); yaw = _yaw_from_web(PI)

## test runs (-- follow=1): drive along the step's road in the right-hand lane; on the drive to Siberia, pull in at its kerb
func _follow() -> Dictionary:
	if mission and not mission.sid() in ["aries", "cruise", "gemini", "race-home", "keep-up"]: return {f = -1.0 if cv > .3 else 0.0, t = 0.0}
	var sx := road_sx(cpos); var lane := 2.0; var want := 16.0
	if mission and mission.sid() == "cruise":
		var stop_s := SIB_CRUISE - 8
		if sx.x > stop_s - 70: lane = 6.0
		want = minf(want, sqrt(maxf(0, stop_s - sx.x) * 3.0))
	if path.finish > 0 and sx.x > path.track.size() + path.start - 30: want = 0.0
	var tgt := path.at(sx.x + 10 + absf(cv) * .6, lane); var d := tgt - cpos; d.y = 0
	var ang := Vector3(-sin(cyaw), 0, -cos(cyaw)).signed_angle_to(d.normalized(), Vector3.UP)
	return {f = clampf((want - cv) * .3, -1, 1), t = clampf(-ang * 2.5, -1, 1), run = false}

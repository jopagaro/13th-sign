## A race of the web game in Godot. The handling, Vera's duel and the chase camera are the web code (racekit race.js), line for line.
## Command line after "--": shots=<s,s,...> out=<folder> saves pictures along the road and quits; pilot drives by itself.
extends Node3D

@export var road_name := "keep-up"
const H := 1.0 / 120.0
var road: Road
var car: Vehicle
var bike: Vehicle
var cam: Camera3D
var env: WorldEnvironment
var lamps: Array = []
var hud: Label
var big: Label
var r := {}
var o := {}
var clock := -3.5
var cam_mode := 0
var acc := 0.0
var args := {}
var shots: Array = []
var shot_wait := 0
var DUEL := {}
var corner := 640.0

static func sm(a: float, b: float, x: float) -> float:
	var q := clampf((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
static func ease_(x: float, t: float, k: float, d: float) -> float:
	return lerpf(x, t, 1 - exp(-d * k))

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	Engine.physics_ticks_per_second = 120
	road = Road.new(); add_child(road); road.load_road(road_name)
	var rt: Dictionary = road.data.route
	corner = float(rt.get("corner", 404))
	var duel = rt.opponents[0].get("duel") if rt.has("opponents") and rt.opponents.size() else null
	if duel: DUEL = duel
	car = Vehicle.new().setup("e911", Color(.66, .055, .06)); add_child(car)
	# the web game lights the player's car with its own key light; here a light that touches only the cars (layer 2)
	for m in car.find_children("*", "MeshInstance3D", true, false): m.layers = 3
	var key := OmniLight3D.new(); key.light_cull_mask = 2; key.omni_range = 9; key.light_energy = 2.2; key.light_color = Color(1, .9, .82)
	key.position = Vector3(1.2, 3.2, 3.6); car.add_child(key)
	var rim := OmniLight3D.new(); rim.light_cull_mask = 2; rim.omni_range = 8; rim.light_energy = 1.2; rim.light_color = Color(.6, .7, 1)
	rim.position = Vector3(-2.2, 1.6, -1.5); car.add_child(rim)
	bike = Vehicle.new().setup("d996"); add_child(bike)
	for m in bike.find_children("*", "MeshInstance3D", true, false): m.layers = 3
	var bk := OmniLight3D.new(); bk.light_cull_mask = 2; bk.omni_range = 5; bk.light_energy = 1.4; bk.position = Vector3(.8, 2.2, 2.0); bike.add_child(bk)
	for side in [-.645, .645]:
		var l := SpotLight3D.new(); l.light_color = Color(1, .93, .76); l.light_energy = 9.0; l.spot_range = 70; l.spot_angle = 24; l.spot_attenuation = .6
		l.shadow_enabled = true; l.position = Vector3(side, .69, -2.0); l.rotation_degrees.x = -3.5; car.add_child(l); lamps.append(l)
	var vl := SpotLight3D.new(); vl.light_color = Color(.82, .9, 1); vl.light_energy = 7.0; vl.spot_range = 55; vl.spot_angle = 20; vl.shadow_enabled = true
	vl.position = Vector3(0, .8, -.9); vl.rotation_degrees.x = -4; bike.add_child(vl)
	cam = Camera3D.new(); cam.near = .045; cam.far = 9000; add_child(cam); cam.current = true
	_environment()
	_hud()
	r = {s = 0.0, x = float(rt.get("startX", -1.37)), v = 0.0, yaw = 0.0, roll = 0.0, vel = 0.0, turn = 0.0, boost = 1.0, fire = 0.0, time = 0.0, brake = 0.0, gear = 1,
		rpm = 1050.0, shift = 0.0, damage = 0.0, skid = 0.0, end = 0.0, won = false, place = 1, form = .95}
	o = {s = -.14, x = 1.25, v = 0.0, y = 0.0, lean = 0.0, br = 0.0, side = 0, lane = 0.0, amp = 1.0, ph = 0.0, lim = 3.98, near = 8.0, clear = 1.55, sidew = 1.7}
	if args.has("debug"):
		var dbg := Shader.new(); dbg.code = "shader_type spatial;render_mode unshaded;void fragment(){ALBEDO=vec3(1.,0.,1.);}"
		road.env_mat.shader = dbg
		print("groups with nodes: ", road.groups.filter(func(g): return g.has("node")).size())
	if args.has("shots"):
		for v in args.shots.split(","): shots.append(float(v))
		clock = 30.0

func _environment() -> void:
	env = WorldEnvironment.new(); var e := Environment.new(); env.environment = e
	var sky := Sky.new(); var sm_ := ShaderMaterial.new(); sm_.shader = load("res://shaders/night_sky.gdshader")
	sm_.set_shader_parameter("bay", load("res://assets/roads/%s/bay.jpg" % road_name)); sky.sky_material = sm_
	e.background_mode = Environment.BG_SKY; e.sky = sky
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color(.16, .19, .3); e.ambient_light_energy = .5
	e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_AGX; e.tonemap_exposure = 1.05
	e.glow_enabled = true; e.glow_intensity = .55; e.glow_bloom = .04; e.glow_hdr_threshold = .9; e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	e.ssr_enabled = true; e.ssr_max_steps = 96; e.ssr_fade_in = .2; e.ssr_fade_out = 2.0; e.ssr_depth_tolerance = .25
	e.ssao_enabled = true; e.ssao_radius = .9; e.ssao_intensity = 1.4
	add_child(env)
	var moon := DirectionalLight3D.new(); moon.light_color = Color(.55, .64, .9); moon.light_energy = .18; moon.shadow_enabled = true
	moon.rotation = Vector3(-.85, 2.4, 0); add_child(moon)

func _hud() -> void:
	var layer := CanvasLayer.new(); add_child(layer)
	hud = Label.new(); hud.position = Vector2(28, 22); hud.add_theme_font_size_override("font_size", 22)
	hud.add_theme_color_override("font_color", Color(.95, .9, .78)); hud.add_theme_constant_override("outline_size", 6); hud.add_theme_color_override("font_outline_color", Color(0, 0, 0, .8))
	layer.add_child(hud)
	big = Label.new(); big.set_anchors_preset(Control.PRESET_CENTER); big.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	big.add_theme_font_size_override("font_size", 64); big.add_theme_color_override("font_color", Color(.97, .81, .58))
	big.add_theme_constant_override("outline_size", 10); big.add_theme_color_override("font_outline_color", Color(0, 0, 0, .85))
	big.position = Vector2(-300, -120); big.size = Vector2(600, 100); layer.add_child(big)

func _input(ev: InputEvent) -> void:
	if ev.is_action_pressed("camera"): cam_mode = (cam_mode + 1) % 4
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE: get_tree().quit()

func _act() -> Dictionary:
	if args.has("pilot"): return _pilot()
	return {gas = Input.get_action_strength("gas"), brake = Input.get_action_strength("brake"), left = Input.get_action_strength("left"),
		right = Input.get_action_strength("right"), boost = Input.is_action_pressed("boost"), slide = Input.is_action_pressed("slide")}

## routes/keep-up/pilot.js, without traffic
func _pilot() -> Dictionary:
	var s: float = r.s; var x: float = r.x; var v: float = r.v; var k := 0.0
	for j in range(0, 90, 6):
		var c := absf(road.heading(s + j + 8) - road.heading(s + j)) / 8; var vm := sqrt(17 / c) if c > .004 else 99.0
		k = maxf(k, (v - sqrt(vm * vm + 2 * 13 * j)) / 4)
	var hh := road.half_at(s) - 1.1
	var target := (-.6 + 1.3 * sin(s * .011) + .5 * sin(s * .022)) if s < 4760 else (1.6 + 1.2 * sin(s * .009))
	var cv := (road.heading(s + 26) - road.heading(s + 2)) / 24; target = clampf(target + clampf(cv * 150, -2.2, 2.2), -hh, hh)
	var d := clampf((target - x) * .455 - .144 * r.vel + (road.heading(s + 16) - road.heading(s - 1)) * 2.71, -1, 1)
	return {left = maxf(0, -d), right = maxf(0, d), gas = 1.0 if k <= 0 else 0.0, brake = minf(1, k) if k > 0 else 0.0, boost = false, slide = false}

func _physics_process(_dt: float) -> void:
	if not shots.is_empty(): return
	clock += H
	if clock >= 0 and r.end == 0: _step(_act())
	elif r.end > 0: r.end += H; _step({})

## racekit race.js raceStep: the player's car, then the duel rival
func _step(a: Dictionary) -> void:
	var s: float = r.s; var x: float = r.x; var v: float = r.v; var ended: bool = r.end > 0
	var half := road.half_at(s)
	var W := {rail = half, inn = half - .01, soft = half - .43}
	if ended:
		a = {}; var stop: float = float(road.data.route.get("stop", road.finish + 120)); _roll_to(r, stop)
	else: r.time += H
	var curve := (road.heading(s + 8) - road.heading(s - 3)) / 11
	var k := clampf(float(a.get("right", 0)) - float(a.get("left", 0)), -1, 1)
	var throttle := clampf(float(a.get("gas", 0)), 0, 1); var brake := clampf(float(a.get("brake", 0)), 0, 1)
	var hand: bool = a.get("slide", false) and v > 9
	r.turn = ease_(r.turn, k, 11 if hand else 8, H); r.brake = ease_(r.brake, maxf(brake, 1.0 if hand else 0.0), 17, H)
	var boost: bool = a.get("boost", false) and r.boost > 0 and v > 8 and throttle > 0 and brake == 0
	r.fire = ease_(r.fire, 1.0 if boost else 0.0, 10, H); r.boost = clampf(r.boost + (-.26 if boost else (.068 if hand else 0.0)) * H, 0, 1)
	r.skid = ease_(r.skid, 1.0 if hand else clampf((absf(r.turn) * v - 34) * .052 + brake * .32, 0, 1), 10, H)
	r.shift = maxf(0, r.shift - H); r.damage = maxf(0, r.damage - 2 * H)
	var lim: Array = [0, 15.4, 26, 37, 48, 61.4]; var g: int = r.gear
	if r.shift == 0 and (v > lim[g] and g < 5 or g > 1 and v < lim[g - 1] * .86):
		r.gear += 1 if v > lim[g] else -1; r.shift = .18
	r.rpm = ease_(r.rpm, minf(7400, 980 + v / lim[r.gear] * 5560 + throttle * 410 + 820 * r.skid), 15, H)
	var force: float = throttle * (2.2 if r.shift > 0 else 10.4 - 4.1 * v / 60) - 1.3 - v * v * .00168 - 16 * brake + (8.35 if boost else 0.0) - r.skid * 4.21 - 14 * maxf(0, absf(x) - W.soft)
	if not ended: r.v = clampf(r.v + H * force, 0, 68 if boost else maxf(59.2, v - H * 6))
	var yaw_t: float = r.turn * (.245 + (.29 if hand else 0.0)) - curve * v * .19
	r.yaw = ease_(r.yaw, yaw_t, 6 if hand else 10, H)
	var tv: float = sin(r.yaw) * minf(34, v * .945) - .108 * curve * v * v
	r.vel = ease_(r.vel, tv, 3.4 if hand else 8.7, H)
	r.roll = ease_(r.roll, r.turn * .032 + curve * v * .065, 5, H)
	r.x += r.vel * H
	if absf(r.x) > W.rail:
		r.x = W.inn * signf(r.x)
		if r.damage <= 0: r.v *= .78; r.damage = 1
		r.vel = -signf(r.x) * maxf(2, absf(r.vel) * .42); r.yaw = -.12 * signf(r.x)
	r.s += H * r.v * (1 - r.skid * .075) * cos(r.yaw * .64)
	_rival(ended)
	# the player against Vera (racekit reach() for a car and a bike)
	var ds: float = r.s - o.s
	if absf(ds) < 2.66 and absf(r.x - o.x) < 1.17:
		var side := -1.0 if r.x < o.x else 1.0
		o.x = clampf(r.x - side * 1.22, -half - .03, half + .03); r.vel = side * 3.35
		if r.damage == 0: r.v *= .88; r.damage = .55
	if not ended and maxf(r.s, o.s) >= road.finish:
		r.won = r.s > o.s; r.end = .001; r.finish_time = r.time

func _roll_to(q: Dictionary, mark: float) -> void:
	var left: float = mark - float(q.s); var need: float = q.v * q.v / (2 * maxf(.4, left))
	if left < .4 or q.v < .4 and left < 3: q.v = 0.0
	else: q.v = maxf(q.v - H * (need * 1.04 if need > 3.5 else 1.2), minf(minf(q.v + 4 * H, 12), sqrt(6 * left)))

func _rival(ended: bool) -> void:
	var b: float = o.s; var bx: float = o.x; var bv: float = o.v; var s: float = r.s; var x: float = r.x
	if ended:
		var stop: float = float(road.data.route.get("stop", road.finish + 120)); _roll_to(o, stop + (9.0 if o.s > s else -9.0))
	var bc := (road.heading(b + 16) - road.heading(b - 2)) / 18
	var lim: float = maxf(.9, road.half_at(b) - .63)
	var aim: float = o.lane + o.amp * (1.1 * sin(.017 * b + 1 + o.ph) + .7 * cos(.029 * b + o.ph)) + clampf(bc * 116, -1.55, 1.55)
	if ended: aim = lim - .1
	if absf(b - s) < o.near and absf(aim - x) < o.clear: aim = x + (-o.sidew if bx < x else o.sidew)
	if not DUEL.is_empty() and not ended:
		var gap := b - s
		if gap > -32 and gap < 46:
			if o.side == 0 or absf(x - o.side * 3) < 1.3 and absf(gap) > 9: o.side = -1 if x > 0 or x == 0 and bx < x else 1
			aim = lerpf(aim, o.side * minf(3.5, lim), (1 - sm(26, 46, gap)) * sm(-32, -18, gap))
		else: o.side = 0
	o.x = ease_(bx, clampf(aim, -lim, lim), 2.63, H)
	o.y = ease_(o.y, atan2((o.x - bx) / H, maxf(5, bv)), 7, H)
	o.lean = ease_(o.lean, clampf(bc * bv * bv * .036 + o.y * .46, -.71, .71), 6, H)
	var pace: float = 51.0 - minf(26, absf(bc) * corner) + minf(5, maxf(-8, (s - b) * .195)) + sin(b * .017) * 1.24
	if not DUEL.is_empty(): pace = _duel_pace()
	if not ended: o.v = clampf(bv + H * clampf((pace - bv) * 1.95, -13, 9.85 - bv * .082), 0, 62)
	o.br = ease_(o.br, 1.0 if pace < bv - 1.5 else 0.0, 9, H)
	o.s += o.v * H

func _road_pace(s: float) -> float:
	return 51 - minf(26, absf(road.heading(s + 16) - road.heading(s - 2)) / 18 * corner)

## race.js duelPace: Vera keeps to the script of gaps until `free`, then rides her own race
func _duel_pace() -> float:
	var D := DUEL; var ref: float = _road_pace(o.s); var gap: float = o.s - r.s; var T: Array = D.script
	if r.time > 3: r.form = ease_(r.form, clampf(r.v / _road_pace(r.s), .6, 1.15), 1.0 / float(D.get("memory", 12)), H)
	var form: float = clampf(r.form, .78, 1.12); var i := 0
	while i < T.size() - 2 and r.s > T[i + 1][0]: i += 1
	var a = T[i]; var b = T[i + 1]
	var want: float = lerpf(a[1], b[1], clampf((r.s - a[0]) / (b[0] - a[0]), 0, 1)); var f: float = sm(D.free - 250, D.free + 150, r.s)
	var led: float = ref * maxf(form, lerpf(.95, form, sm(12, 40, gap)) if gap > 0 else 0.0) + clampf((want - gap) * .24, -8, 8)
	var P := float(D.get("pace", .95))
	var own: float = ref * lerpf(P, form, float(D.get("mercy", .9)) if form < P else float(D.get("chase", .4))) + clampf(-gap * .035, -4, 2.5) + 3 * sm(35, 90, -gap)
	return clampf(lerpf(led, own, f), ref * lerpf(.7, .5, sm(130, 260, gap)), ref * 1.1 + 7 * sm(25, 110, -gap) + 4 * (1 - f))

func _process(_dt: float) -> void:
	if not shots.is_empty(): _shot_step(); return
	_place()
	var gap: float = o.s - r.s
	hud.text = "%d km/h   gear %d\n%s Vera  %d m\n%.0f m to Altair" % [r.v * 3.6, r.gear, "behind" if gap > 0 else "ahead of", absf(gap), maxf(0, road.finish - r.s)]
	if clock < 0: big.text = str(int(ceil(-clock))) if clock > -3 else "KEEP UP"
	elif clock < 1.2: big.text = "GO"
	elif r.end > 0: big.text = "YOU WIN" if r.won else "VERA WINS"
	else: big.text = ""

func _place() -> void:
	var s: float = r.s
	road.show_for(s)
	car.global_transform = road.surface(s, r.x, r.yaw) * Transform3D(Basis(Vector3(0, 0, -1), -r.roll * .5), Vector3.ZERO)
	car.pose(s, r.turn, 0)
	bike.global_transform = road.surface(o.s, o.x, o.y)
	bike.pose(o.s, 0, o.lean)
	for l in lamps: l.light_energy = 9.0
	var air := road.air_at(s)
	var vis = [road.env_mat, road.add_mat]
	for m in vis:
		m.set_shader_parameter("air", Vector4(air[1], air[2], air[3], air[0]))
		m.set_shader_parameter("car", Vector4(r.x, s, r.yaw, 0)); m.set_shader_parameter("bike", Vector4(o.x, o.s, o.y, 0))
		m.set_shader_parameter("brake", r.brake); m.set_shader_parameter("time", clock)
	road.halo_mat.set_shader_parameter("far", air[0])
	var skym: ShaderMaterial = env.environment.sky.sky_material
	skym.set_shader_parameter("air", Vector4(air[1], air[2], air[3], air[0]))
	var c := road.at_web(8000); var e := road.at_web(s)
	var cg := Vector2(c.x - e.x, c.y - e.y).normalized()
	skym.set_shader_parameter("cg", Vector3(cg.x, cg.y, 1.05 - .75 * sm(2560, 2760, s) if s < 3600 else (.5 if s < 4720 else 1.15)))
	_camera()

## race.js take(): the chase camera and its three other views
func _camera() -> void:
	var s: float = r.s; var x: float = r.x; var h: float = r.yaw; var v: float = r.v
	var shift: float = sin(clock * 91) * r.damage * .079
	var f: float = 45 + v * .115 + 5 * r.fire; var hc: float = 2.26 + .007 * v + shift
	var d := road.heading(s + 15) - road.heading(s)
	var behind: float = 6.58 + .018 * v + r.fire * .55
	var pos := road.at(s - behind, x - 1.28 * h - .93 * d, hc); var look := road.at(s + 7, x * .83 + h * 1.12, .72)
	var roll: float = r.roll + r.damage * .022 * sin(clock * 83)
	match cam_mode:
		1: pos = road.at(s - 4.7, x - .77 * h, 1.43 + shift); look = road.at(s + 8, x * .93 + h * 1.25, .79); f += 6
		2: pos = road.at(s - 9, x * .55, 14.3); look = road.at(s + 4, x * .46, .16); f = 57
		3: pos = road.at(s + .63, x - .22 + h * .45, 1.121 + shift); look = road.at(s + 10, x + 4 * h, .76); f = 66 + v * .085
	cam.fov = f
	cam.look_at_from_position(pos, look, Vector3.UP)
	cam.rotate_object_local(Vector3(0, 0, 1), -roll * (.3 if cam_mode == 2 else 1.0))

## pictures along the road for comparing with the web game: the car stands at each s, a frame settles, then it is saved
func _shot_step() -> void:
	var s: float = shots[0]
	r.s = s; r.x = -1.37; r.v = 30; o.s = s + 12; o.x = 1.3; o.v = 30
	_place()
	shot_wait += 1
	if shot_wait < 25: return
	shot_wait = 0
	var img := get_viewport().get_texture().get_image()
	var out: String = args.get("out", OS.get_user_data_dir())
	img.save_jpg("%s/godot-%s-%05d.jpg" % [out, road_name, int(s)], .88)
	print("saved ", s)
	shots.pop_front()
	if shots.is_empty(): get_tree().quit()

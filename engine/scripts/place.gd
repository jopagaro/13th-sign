## A place of the web game (the quad, the wing, the classroom ...) built from engine/assets/places/<name>:
## its geometry with the web's own surfaces, lit by Godot: one light per lamp, the moon or sun with shadows, fog and reflections.
class_name Place
extends Node3D

var data: Dictionary
var mat: ShaderMaterial
var hour := "night"
var lights: Array = []
var props_mat: ShaderMaterial
var see_mats: Array = []
## per-place settings for Godot's side (lamp_scale, lamp_range, sun_dir [web], sun_color, sun_energy, ambient, ambient_energy, exposure, fog, sky_color)
var look: Dictionary = {}

func _tex(names: Array) -> Texture:
	var dir := "res://assets/places/%s/" % name
	if names.size() == 1: return load(dir + names[0])
	var imgs: Array[Image] = []
	for n in names:
		var im: Image = (load(dir + n) as Texture2D).get_image(); im.decompress(); im.convert(Image.FORMAT_RGBA8)
		if imgs.size() and im.get_size() != imgs[0].get_size(): im.resize(imgs[0].get_width(), imgs[0].get_height())
		im.generate_mipmaps(); imgs.append(im)
	var arr := Texture2DArray.new(); arr.create_from_images(imgs); return arr

## a place captured from the web walk (tools/capture_glb.py): the page's own uniform values and pictures go to the shaders as they are
func _load_captured(dir: String) -> Place:
	var mats := [mat]
	if ResourceLoader.exists("res://shaders/props.gdshader"):
		props_mat = ShaderMaterial.new(); props_mat.shader = load("res://shaders/props.gdshader"); mats.append(props_mat)
	for m in mats:
		for n in data.uniforms:
			var u: Dictionary = data.uniforms[n]; var v = u.v
			if v is Array:
				var f := PackedFloat32Array(); for x in v: f.append(float(x))
				match u.f:
					"uniform2fv": m.set_shader_parameter(n, Vector2(f[0], f[1]) if f.size() == 2 else f)
					"uniform3fv": m.set_shader_parameter(n, Vector3(f[0], f[1], f[2]) if f.size() == 3 else f)
					"uniform4fv": m.set_shader_parameter(n, Vector4(f[0], f[1], f[2], f[3]) if f.size() == 4 else f)
					_: m.set_shader_parameter(n, f[0] if f.size() == 1 else f)
			else: m.set_shader_parameter(n, v)
		for n in data.samplers:
			if data.samplers[n].size(): m.set_shader_parameter(n, _tex(data.samplers[n]))
	var scene: Node3D = load(dir + "place.glb").instantiate(); add_child(scene)
	for mi in scene.find_children("*", "MeshInstance3D", true, false):
		var props: bool = mi.name.begins_with("props") and props_mat != null
		mi.material_override = props_mat if props else mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED
	for l in data.lamps:
		if float(l.i) > 100.0: continue  # the web's far-off sun, not a lamp
		var o := OmniLight3D.new(); o.position = web(l.p); var c: Array = l.c; o.light_color = Color(c[0], c[1], c[2])
		o.light_energy = float(l.i) * float(look.get("lamp_scale", .4)); o.omni_range = float(look.get("lamp_range", 10.0)); o.omni_attenuation = 1.2
		o.shadow_enabled = true; add_child(o); lights.append(o)
	for l in look.get("lamps", []):
		var o := OmniLight3D.new(); o.position = web(l.p); var c: Array = l.get("c", [1, .85, .65]); o.light_color = Color(c[0], c[1], c[2])
		o.light_energy = float(l.get("i", 3.0)); o.omni_range = float(l.get("r", 8.0)); o.omni_attenuation = 1.2; o.shadow_enabled = true
		add_child(o); lights.append(o)
	_solid(scene)
	# see-through layers (wire mesh, curtains, light beams): drawn, never walked into
	if ResourceLoader.exists(dir + "see.glb"):
		var see: Node3D = load(dir + "see.glb").instantiate(); add_child(see)
		for mi in see.find_children("*", "MeshInstance3D", true, false):
			var shf := "res://shaders/place_%s_%s.gdshader" % [name, "add" if String(mi.name).begins_with("add") else "see"]
			if not ResourceLoader.exists(shf): mi.queue_free(); continue
			var m := ShaderMaterial.new(); m.shader = load(shf)
			m.set_shader_parameter("decor", mat.get_shader_parameter("decor")); mi.material_override = m
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; see_mats.append(m)
	return self

## things one walks on and bumps into; the captured page's smaller draws are its door leaves: they swing open instead
var doors: Array = []
func _solid(scene: Node3D) -> void:
	var main := ""; var most := 0; var by := {}
	for mi in scene.find_children("world_*", "MeshInstance3D", true, false):
		var b: String = String(mi.name).split("_")[1]; by[b] = int(by.get(b, 0)) + 1
	for b in by: if by[b] > most: most = by[b]; main = b
	for mi in scene.find_children("*", "MeshInstance3D", true, false):
		var nm := String(mi.name)
		if nm.begins_with("props") or nm.split("_")[1] == main: _collide(mi)
		else:
			var nm2 := String(mi.name); var hinge = null; var outer := false
			for k in look.get("hinges", {}):
				if nm2.begins_with(k): hinge = look.hinges[k]
			for k in look.get("outer", []):
				if nm2.begins_with(k): outer = true
			var d := Door.new().wrap(mi, outer)
			if hinge != null: d.rehinge(web([hinge[0], hinge[1], 0]))
			doors.append(d)

func _collide(mi: MeshInstance3D) -> void:
	var body := StaticBody3D.new(); var cs := CollisionShape3D.new(); cs.shape = mi.mesh.create_trimesh_shape()
	(cs.shape as ConcavePolygonShape3D).backface_collision = true
	body.add_child(cs); mi.add_child(body)

## where the place stands in the joined world: its shaders read positions back in the place's own frame
func set_frame() -> void:
	var m := Projection(global_transform); var inv := Projection(global_transform.affine_inverse())
	for x in [mat, props_mat] + see_mats:
		if x: x.set_shader_parameter("place_m", m); x.set_shader_parameter("place_inv", inv)

## the web eye position, which several web shaders read: call each frame with the camera (world position)
func set_eye(cam_world: Vector3) -> void:
	var cam_pos := to_local(cam_world) if is_inside_tree() else cam_world
	var e := Vector3(cam_pos.x, -cam_pos.z, cam_pos.y)
	mat.set_shader_parameter("eye", e)
	if props_mat: props_mat.set_shader_parameter("eye", e)
	for x in see_mats: x.set_shader_parameter("eye", e)

static func web(p) -> Vector3: return Vector3(float(p[0]), float(p[2]), -float(p[1]))

func load_place(place: String, at_hour := "night") -> Place:
	name = place; hour = at_hour
	var dir := "res://assets/places/%s/" % place
	data = JSON.parse_string(FileAccess.get_file_as_string(dir + "scene.json"))
	mat = ShaderMaterial.new(); mat.shader = load("res://shaders/place_%s.gdshader" % place)
	if FileAccess.file_exists(dir + "godot.json"): look = JSON.parse_string(FileAccess.get_file_as_string(dir + "godot.json"))
	if data.has("samplers"): return _load_captured(dir)
	for t in ["decor", "leaf", "nz"]:
		if ResourceLoader.exists(dir + t + ".png"): mat.set_shader_parameter(t, load(dir + t + ".png"))
	var imgs: Array[Image] = []
	for i in range(16):
		var f := dir + "surf%d.webp" % i
		if not ResourceLoader.exists(f): break
		var im: Image = (load(f) as Texture2D).get_image(); im.decompress(); im.convert(Image.FORMAT_RGBA8)
		if imgs.size() and im.get_size() != imgs[0].get_size(): im.resize(imgs[0].get_width(), imgs[0].get_height())
		im.generate_mipmaps(); imgs.append(im)
	if imgs.size():
		var arr := Texture2DArray.new(); arr.create_from_images(imgs); mat.set_shader_parameter("surf", arr)
	var sk: Array = data.get("surfK", [])
	var pk := PackedFloat32Array(); for v in sk: pk.append(float(v))
	while pk.size() < 6: pk.append(1.0)
	mat.set_shader_parameter("surfK", pk)
	var scene: Node3D = load(dir + "place.glb").instantiate(); add_child(scene)
	for m in scene.find_children("*", "MeshInstance3D", true, false):
		m.material_override = mat
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED
	set_hour(at_hour)
	_lamps()
	for m in scene.find_children("*", "MeshInstance3D", true, false):
		if String(m.name).begins_with("fill"): m.queue_free()   # the web's stand-in for the rooms behind a door: the real ones stand there now
		elif String(m.name).begins_with("leaf"): doors.append(Door.new().wrap(m, true))
		elif String(m.name).begins_with("gate"): var gd := Door.new().wrap(m, true); gd.reach = 26.0; doors.append(gd)
		elif not String(m.name).begins_with("cut"): _collide(m)
	return self

func set_hour(h: String) -> void:
	hour = h
	var H: Dictionary = data.hours[h]
	var d: Array = H.dir
	mat.set_shader_parameter("MOON", Vector3(d[0], d[1], d[2]))
	mat.set_shader_parameter("MOONC", _v(H.sunC)); mat.set_shader_parameter("ZEN", _v(H.zen)); mat.set_shader_parameter("HOR", _v(H.hor))
	mat.set_shader_parameter("day", float(H.day)); mat.set_shader_parameter("wetK", float(H.wet))
	mat.set_shader_parameter("winK", float(H.win)); mat.set_shader_parameter("lampK", float(H.lamp))

func _v(a) -> Vector3: return Vector3(float(a[0]), float(a[1]), float(a[2]))

## web lamps: p, intensity i, colour c; light falls off to nothing at 15 m (courtyard LIGHT atten)
func _lamps() -> void:
	for l in data.lamps:
		if float(l.i) > 100.0: continue  # the web's far-off sun, not a lamp
		var o := OmniLight3D.new(); o.position = web(l.p)
		var c: Array = l.c; o.light_color = Color(c[0], c[1], c[2])
		o.light_energy = float(l.i) * .42; o.omni_range = 17.0; o.omni_attenuation = 1.15
		o.shadow_enabled = float(l.i) > 4.0; o.light_volumetric_fog_energy = 1.4; o.light_specular = .8
		add_child(o); lights.append(o)

func sun() -> DirectionalLight3D:
	if not data.has("hours"):
		var s0 := DirectionalLight3D.new(); var sd: Array = look.get("sun_dir", [-.845, -.226, .485]); var d0 := web(sd).normalized()
		s0.look_at_from_position(Vector3.ZERO, -d0, Vector3.UP); var sc: Array = look.get("sun_color", [1, .85, .62]); s0.light_color = Color(sc[0], sc[1], sc[2])
		s0.light_energy = float(look.get("sun_energy", 2.0)); s0.shadow_enabled = true; s0.directional_shadow_max_distance = 60
		return s0
	var H: Dictionary = data.hours[hour]
	var s := DirectionalLight3D.new(); var d := web(H.dir).normalized()
	s.look_at_from_position(Vector3.ZERO, -d, Vector3.UP if absf(d.y) < .99 else Vector3.FORWARD)
	var c: Array = H.sunC; s.light_color = Color(c[0], c[1], c[2]).clamp() 
	s.light_energy = 1.6 if float(H.day) > .5 else .22
	s.shadow_enabled = true; s.directional_shadow_max_distance = 120; s.shadow_blur = 1.5
	return s

func environment() -> Environment:
	if not data.has("hours"):
		var e0 := Environment.new(); var sk: Array = look.get("sky_color", [.55, .62, .72])
		e0.background_mode = Environment.BG_COLOR; e0.background_color = Color(sk[0], sk[1], sk[2])
		var am: Array = look.get("ambient", [.3, .28, .25]); e0.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
		e0.ambient_light_color = Color(am[0], am[1], am[2]); e0.ambient_light_energy = float(look.get("ambient_energy", 1.0))
		e0.tonemap_mode = Environment.TONE_MAPPER_AGX; e0.tonemap_exposure = float(look.get("exposure", 1.0))
		e0.glow_enabled = true; e0.glow_intensity = .35; e0.glow_hdr_threshold = 1.1
		e0.ssr_enabled = true; e0.ssr_max_steps = 64; e0.ssao_enabled = true; e0.ssao_radius = .8; e0.ssao_intensity = 1.6
		e0.ssil_enabled = true; e0.sdfgi_enabled = bool(look.get("sdfgi", true)); e0.sdfgi_use_occlusion = true
		e0.volumetric_fog_enabled = bool(look.get("fog", false)); e0.volumetric_fog_density = .01
		return e0
	var H: Dictionary = data.hours[hour]; var day := float(H.day) > .5
	var e := Environment.new()
	var sky := Sky.new(); var sm := ShaderMaterial.new(); sm.shader = load("res://shaders/place_sky.gdshader")
	sm.set_shader_parameter("MOON", Vector3(H.dir[0], H.dir[1], H.dir[2])); sm.set_shader_parameter("day", 1.0 if day else 0.0)
	sm.set_shader_parameter("MOONC", _v(H.sunC)); sm.set_shader_parameter("ZEN", _v(H.zen)); sm.set_shader_parameter("HOR", _v(H.hor))
	sm.set_shader_parameter("nz", mat.get_shader_parameter("nz"))
	sky.sky_material = sm; e.background_mode = Environment.BG_SKY; e.sky = sky
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	var a: Array = H.amb1; e.ambient_light_color = Color(a[0], a[1], a[2]); e.ambient_light_energy = 1.0 if day else 1.4
	e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_AGX; e.tonemap_exposure = float(H.ex) * (.55 if day else .62)
	e.glow_enabled = true; e.glow_intensity = .45; e.glow_bloom = .03; e.glow_hdr_threshold = 1.0
	e.ssr_enabled = true; e.ssr_max_steps = 96; e.ssr_fade_in = .2; e.ssr_depth_tolerance = .25
	e.ssao_enabled = true; e.ssao_radius = 1.2; e.ssao_intensity = 1.6
	e.ssil_enabled = true; e.ssil_intensity = 1.2
	e.volumetric_fog_enabled = true; var f: Array = H.fog
	e.volumetric_fog_albedo = Color(f[0], f[1], f[2]).lightened(.4); e.volumetric_fog_density = float(H.fogD[0]) * 2.2
	e.volumetric_fog_emission = Color(f[0], f[1], f[2]) * .25; e.volumetric_fog_emission_energy = 1.0
	return e

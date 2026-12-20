## A car or motorcycle from engine/assets/cars, with the web game's materials and its moving parts:
## wheels (children of a 'Hub') roll, front hubs steer, a motorcycle's frame leans.
class_name Vehicle
extends Node3D

var model: Node3D
var hubs: Array = []          # [node, rest, front]
var wheels: Array = []        # [node, rest, radius]
var lean_part: Node3D
var lean_rest: Transform3D
var paint := Color(0, 0, 0, 0)
var brake_mats: Array = []
static var _shared := {}

static func mat(name: String, paint: Color) -> Material:
	var key := name + str(paint)
	if _shared.has(key): return _shared[key]
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true; m.vertex_color_is_srgb = true
	m.roughness = .7
	var k := name.trim_prefix("k").to_int() if name.begins_with("k") else -1
	match k:
		1: m.roughness = .42; m.metallic_specular = .6
		2: m.metallic = 1.0; m.roughness = .16
		3: m.roughness = .34; m.metallic_specular = .6
		4:
			m.roughness = .22; m.metallic = .35; m.clearcoat_enabled = true; m.clearcoat = 1.0; m.clearcoat_roughness = .05
			if paint.a > 0: m.vertex_color_use_as_albedo = false; m.albedo_color = paint
		6: m.emission_enabled = true; m.emission = Color(.9, .05, .02); m.emission_energy_multiplier = .6
		7: m.emission_enabled = true; m.emission = Color(1, .92, .8); m.emission_energy_multiplier = 2.5
		8, 9: m.roughness = .62
	if name == "glass" or k == 5:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.vertex_color_use_as_albedo = false; m.albedo_color = Color(.02, .035, .05, .45); m.roughness = .03; m.metallic_specular = 1.0
	_shared[key] = m
	return m

func setup(car_name: String, colour := Color(0, 0, 0, 0)) -> Vehicle:
	paint = colour
	model = load("res://assets/cars/%s.glb" % car_name).instantiate()
	add_child(model)
	for mi in model.find_children("*", "MeshInstance3D", true, false):
		for i in mi.mesh.get_surface_count():
			var src = mi.mesh.surface_get_material(i)
			mi.set_surface_override_material(i, mat(src.resource_name if src else "k0", paint))
	for n in model.find_children("*", "Node3D", true, false):
		var nm := String(n.name)
		if nm.begins_with("Hub"):
			hubs.append([n, n.transform, nm.contains("front")])
			for c in n.get_children():
				if c is Node3D: wheels.append([c, c.transform, .318])
		if nm.contains("rear wheel") or nm.contains("front wheel"): wheels.append([n, n.transform, .304])
		if nm.contains("banking frame"): lean_part = n; lean_rest = n.transform
	return self

func pose(rolled: float, steer: float, lean := 0.0) -> void:
	for h in hubs:
		h[0].transform = h[1] * Transform3D(Basis(Vector3.UP, -steer * .23) if h[2] else Basis(), Vector3.ZERO)
	for w in wheels:
		w[0].transform = w[1] * Transform3D(Basis(Vector3.RIGHT, -rolled / w[2]), Vector3.ZERO)
	if lean_part: lean_part.transform = lean_rest * Transform3D(Basis(Vector3(0, 0, -1), lean), Vector3.ZERO)

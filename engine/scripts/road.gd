## One road of the web game, rebuilt in Godot: its exported mesh and lamps, and the same along-the-road maths
## (s = metres along the road, x = metres right of the centre line) the races are written in.
class_name Road
extends Node3D

var data: Dictionary
var start := 0
var finish := 0.0
var track := PackedVector3Array()     # web axes (x, y forward, z up), one point a metre
var hd := PackedFloat32Array()
var half := PackedFloat32Array()
var air_table: Array = []
var groups: Array = []
var env_mat: ShaderMaterial
var add_mat: ShaderMaterial
var halos: MultiMeshInstance3D
var halo_mat: ShaderMaterial

static func web(p: Vector3) -> Vector3:
	return Vector3(p.x, p.z, -p.y)

func load_road(name: String) -> void:
	var dir := "res://assets/roads/%s/" % name
	data = JSON.parse_string(FileAccess.get_file_as_string(dir + "road.json"))
	start = int(data.start); finish = float(data.finish)
	for p in data.track: track.append(Vector3(p[0], p[1], p[2]))
	for h in data.heading: hd.append(h)
	for h in data.half: half.append(h)
	air_table = data.air if data.air != null else []
	groups = JSON.parse_string(FileAccess.get_file_as_string(dir + "groups.json"))
	var tex := {}
	for f in DirAccess.get_files_at(dir):   # every picture the road exported, as t_<name>
		if f.ends_with(".import"): f = f.trim_suffix(".import")
		var ext := f.get_extension()
		if ext in ["jpg", "png", "webp"] and not tex.has(f.get_basename()): tex[f.get_basename()] = load(dir + f)
	if not tex.has("signs"): tex["signs"] = tex.get("hall")
	var sh := name.replace("-", "")   # keep-up -> shaders/road_keepup.gdshader and road_keepup_add.gdshader
	env_mat = ShaderMaterial.new(); env_mat.shader = load("res://shaders/road_%s.gdshader" % sh)
	add_mat = ShaderMaterial.new(); add_mat.shader = load("res://shaders/road_%s_add.gdshader" % sh)
	for m in [env_mat, add_mat]:
		for t in tex: m.set_shader_parameter("t_" + t, tex[t])
	var scene: Node3D = load(dir + "road.glb").instantiate()
	add_child(scene)
	var by_name := {}
	for g in groups: by_name[g.name] = g
	for mi in scene.find_children("*", "MeshInstance3D", true, false):
		var g = by_name.get(String(mi.name))
		if g == null: continue
		mi.material_override = add_mat if int(g.blend) else env_mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if int(g.blend) else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if float(g.far) > 0: mi.visibility_range_end = float(g.far) + 60.0
		g["node"] = mi
	_build_halos(data.glows)

func _build_halos(gs: Array) -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true; mm.use_custom_data = true
	var q := QuadMesh.new(); q.size = Vector2(1, 1); mm.mesh = q
	mm.instance_count = gs.size()
	for i in gs.size():
		var g = gs[i]
		if g.p[0] == null or g.p[1] == null or g.p[2] == null: mm.set_instance_custom_data(i, Color(1, 1e9, -1e9, 0)); continue
		mm.set_instance_transform(i, Transform3D(Basis(), web(Vector3(float(g.p[0]), float(g.p[1]), float(g.p[2])))))
		mm.set_instance_color(i, Color(g.c[0], g.c[1], g.c[2], g.r))
		mm.set_instance_custom_data(i, Color(float(g["range"]), max(float(g["from"]), -1e8), min(float(g["to"]), 1e8), 0))
	halos = MultiMeshInstance3D.new(); halos.multimesh = mm
	halo_mat = ShaderMaterial.new(); halo_mat.shader = load("res://shaders/halo.gdshader")
	halos.material_override = halo_mat
	halos.custom_aabb = AABB(Vector3(-1e5, -1e4, -1e5), Vector3(2e5, 2e4, 2e5))
	halos.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(halos)

## pieces of road built for one stretch only (the pass winds back on itself): shown while the car is on that stretch
func show_for(s: float) -> void:
	if halo_mat == null: return
	for g in groups:
		var n = g.get("node")
		if n: n.visible = s >= float(g.frm) and s <= float(g.to)
	halo_mat.set_shader_parameter("cur_s", s)

func idx(s: float) -> int:
	return clampi(int(floorf(s)) - start, 0, track.size() - 2)

## a point on the road, in the world (the road may stand anywhere in the joined world)
func at(s: float, x := 0.0, z := 0.0) -> Vector3:
	return global_transform * local_at(s, x, z) if is_inside_tree() else local_at(s, x, z)

## the same point in the road's own frame (Godot axes)
func local_at(s: float, x := 0.0, z := 0.0) -> Vector3:
	var i := idx(s); var a := track[i]; var b := track[i + 1]; var q := s - floorf(s)
	return web(Vector3(lerpf(a.x, b.x, q) + x * (b.y - a.y), lerpf(a.y, b.y, q) - x * (b.x - a.x), lerpf(a.z, b.z, q) + z))

## stand the road so that metre s (x right of its centre) is at world point p, running towards world direction fwd
func align(s: float, x: float, p: Vector3, fwd: Vector3) -> void:
	var L := local_at(s, x); var F := local_at(s + 6, x) - L
	var th := atan2(-fwd.x, -fwd.z) - atan2(-F.x, -F.z); var b := Basis(Vector3.UP, th)
	transform = Transform3D(b, p - b * L); set_frame()

## shaders read positions back in the road's own frame; holes: where a real place stands, the road's stand-in is not drawn
func set_frame() -> void:
	if env_mat == null: return
	for m in [env_mat, add_mat]:
		m.set_shader_parameter("place_m", Projection(global_transform)); m.set_shader_parameter("place_inv", Projection(global_transform.affine_inverse()))

## hole i: nothing of this road is drawn inside box (x min, x max, y min, y max: web metres of frame), between heights z (frame up)
func hole(i: int, frame: Node3D, box: Vector4, z := Vector2(-1e6, 1e6)) -> void:
	if env_mat == null: return
	for m in [env_mat, add_mat]:
		m.set_shader_parameter("hole_inv%d" % i, Projection(frame.global_transform.affine_inverse()))
		m.set_shader_parameter("hole_box%d" % i, box); m.set_shader_parameter("hole_z%d" % i, z)

func no_hole(i: int) -> void:
	if env_mat == null: return
	for m in [env_mat, add_mat]: m.set_shader_parameter("hole_box%d" % i, Vector4(1, -1, 1, -1))

## nearest metre of the road to a world point: (s, x right of the centre). hint: the s it was at last time
func sx_of(p: Vector3, hint := -1e9) -> Vector2:
	var lp := to_local(p); var w := Vector2(lp.x, -lp.z); var best := 1e18; var bi := 0
	var n := track.size() - 2; var lo := 0; var hi := n
	var i0 := idx(hint) if hint > -1e8 else -1
	if i0 >= 0 and Vector2(track[i0].x - w.x, track[i0].y - w.y).length() < 50: lo = maxi(0, i0 - 60); hi = mini(n, i0 + 60)
	else:   # far from where it was: every tenth metre first, then close in
		for i in range(0, n + 1, 10):
			var d := Vector2(track[i].x - w.x, track[i].y - w.y).length_squared()
			if d < best: best = d; bi = i
		lo = maxi(0, bi - 12); hi = mini(n, bi + 12); best = 1e18
	for i in range(lo, hi + 1):
		var d := Vector2(track[i].x - w.x, track[i].y - w.y).length_squared()
		if d < best: best = d; bi = i
	var a := track[bi]; var b := track[bi + 1]; var t := Vector2(b.x - a.x, b.y - a.y).normalized()
	var rel := Vector2(w.x - a.x, w.y - a.y)
	return Vector2(start + bi + rel.dot(t), rel.dot(Vector2(t.y, -t.x)))

## a road made of stretches of others laid end to end, s running on from one to the next: only the maths, nothing drawn.
## It stands at the world's origin. parts: [[road, s from, s to], ...] (to < from: that stretch is driven backwards).
func stitch(parts: Array, s0: int, route: Dictionary, fin: float) -> Road:
	start = s0; finish = fin; data = {route = route}
	var airs: Array = []
	for k in parts.size():
		var rd: Road = parts[k][0]; var a := int(parts[k][1]); var b := int(parts[k][2]); var st := 1 if b >= a else -1
		var sv := a if k == 0 else a + st
		while true:
			var q := rd.at(sv); track.append(Vector3(q.x, -q.z, q.y)); half.append(rd.half_at(sv)); airs.append(rd.air_at(sv))
			if sv == b: break
			sv += st
	var last := 0.0
	for i in track.size():
		var a := track[maxi(0, i - 2)]; var b := track[mini(track.size() - 1, i + 2)]
		var h := atan2(b.x - a.x, b.y - a.y)
		if i > 0: h = last + wrapf(h - last, -PI, PI)
		hd.append(h); last = h
	hd.append(last)
	for i in range(0, airs.size(), 10): air_table.append([airs[i][0], airs[i][1], airs[i][2], airs[i][3]])
	return self

func at_web(s: float, x := 0.0, z := 0.0) -> Vector3:
	var p := at(s, x, z); return Vector3(p.x, -p.z, p.y)

func heading(s: float) -> float:
	var t := clampf(s - start, 0, hd.size() - 2); var i := int(t)
	return lerpf(hd[i], hd[i + 1], t - i)

func height(s: float) -> float:
	var i := idx(s); return lerpf(track[i].z, track[i + 1].z, s - floorf(s))

func half_at(s: float) -> float:
	return half[clampi(int(s) - start, 0, half.size() - 1)]

## where a vehicle stands: on the road at s, x, turned yaw from the road's heading, pitched with its slope
func surface(s: float, x: float, yaw: float) -> Transform3D:
	var b := Basis(Vector3.UP, -(heading(s) + yaw)) * Basis(Vector3.RIGHT, atan((height(s + 1) - height(s - 1)) * .5))
	var t := Transform3D(b, local_at(s, x))
	return global_transform * t if is_inside_tree() else t

## [how far one can see, fog r, g, b]
func air_at(s: float) -> Array:
	if air_table.is_empty(): return [300.0, .083, .108, .176]
	var t: float = clampf((s - start) / 10.0, 0, air_table.size() - 1.001); var i: int = int(t); var q: float = t - i
	var a: Array = air_table[i]; var b: Array = air_table[i + 1]
	return [lerpf(a[0], b[0], q), lerpf(a[1], b[1], q), lerpf(a[2], b[2], q), lerpf(a[3], b[3], q)]

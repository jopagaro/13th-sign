## Walk a place on foot as Eli. -- views=0,1,2 out=<dir> saves pictures from those spots and quits.
extends Node3D

@export var place_name := "courtyard"
var place: Place
var cam: Camera3D
var eli: Person
var pos := Vector2(-18.5, 0)   # web x, y
var head := PI / 2             # web heading: clockwise from north (+y)
var args := {}
var views := [[-18.5, 0, PI / 2], [0, -8, 0], [0, -21, PI], [-6, -44, -PI / 2], [12, 12, -2.4]]
var queue: Array = []
var wait := 0
var cars: Array = []
var fixed: Array = []
var shot_n := 0

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1); args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	place_name = args.get("place", place_name)
	place = Place.new(); add_child(place); place.load_place(place_name, args.get("hour", "night"))
	var we := WorldEnvironment.new(); we.environment = place.environment(); add_child(we)
	add_child(place.sun())
	eli = Person.new().setup("eli"); add_child(eli)
	_cars()
	cam = Camera3D.new(); cam.fov = 58; cam.near = .05; cam.far = 1500; add_child(cam); cam.current = true
	if place.data.has("start"): var s: Array = place.data.start; pos = Vector2(s[0], s[1]); head = s[2]
	if place.data.has("cars"): pass
	if args.has("cams"):
		for c in args.cams.split(";"):
			var f: PackedStringArray = c.split(","); fixed.append([Place.web([float(f[0]), float(f[1]), float(f[2])]), Place.web([float(f[3]), float(f[4]), float(f[5])])])
		eli.visible = false
	if args.has("views"):
		for v in args.views.split(","): queue.append(int(v))

func _cars() -> void:
	var names := {porsche = "e911", sedan = "saloon", suv = "offroad"}
	for c in place.data.get("cars", []):
		var p: Array = c.paint; var col := Color(.66, .055, .06) if float(p[0]) < 0 else Color(p[0], p[1], p[2]).linear_to_srgb()
		var v := Vehicle.new().setup(names.get(c.mesh, "saloon"), col); add_child(v)
		v.position = Place.web([c.x, c.y, 0]); v.rotation.y = -float(c.h)
		cars.append(v)

func _process(dt: float) -> void:
	if not fixed.is_empty():
		cam.look_at_from_position(fixed[0][0], fixed[0][1], Vector3.UP); place.set_eye(cam.global_position)
		wait += 1
		if wait < 40: return
		wait = 0
		get_viewport().get_texture().get_image().save_jpg("%s/godot-%s-cam%d.jpg" % [args.get("out", OS.get_user_data_dir()), place_name, shot_n], .88)
		print("saved cam ", shot_n); shot_n += 1; fixed.pop_front()
		if fixed.is_empty(): get_tree().quit()
		return
	if not queue.is_empty():
		var v: Array = views[queue[0]]; pos = Vector2(v[0], v[1]); head = v[2]
	else:
		var f := Input.get_action_strength("gas") - Input.get_action_strength("brake")
		var t := Input.get_action_strength("right") - Input.get_action_strength("left")
		head += t * 2.2 * dt
		var sp := 4.6 if Input.is_action_pressed("boost") else 1.9
		pos += Vector2(sin(head), cos(head)) * f * sp * dt
		eli.move(absf(f) * sp)
	eli.position = Place.web([pos.x, pos.y, 0]); eli.rotation.y = -head + PI
	var back := Vector2(sin(head), cos(head))
	var e := Place.web([pos.x - back.x * 3.4, pos.y - back.y * 3.4, 2.0]); var at := Place.web([pos.x + back.x * 2.0, pos.y + back.y * 2.0, 1.3])
	cam.look_at_from_position(e, at, Vector3.UP)
	place.set_eye(e)
	if queue.is_empty(): return
	wait += 1
	if wait < 30: return
	wait = 0
	var img := get_viewport().get_texture().get_image()
	img.save_jpg("%s/godot-%s-%d.jpg" % [args.get("out", OS.get_user_data_dir()), place_name, queue[0]], .88)
	print("saved ", queue[0]); queue.pop_front()
	if queue.is_empty(): get_tree().quit()

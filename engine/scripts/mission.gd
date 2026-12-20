## Friday, October 13 2006, as the web game's systems/friday.js plays it (data in assets/story/friday.json, made by
## tools/export_story.mjs), run inside the one joined world: each step begins where the last one ended, and is over when
## Eli has done the thing in the world itself (left the room, reached the car, finished the race). Chapter titles are laid
## over the live picture: nothing goes black and nothing loads.
class_name Mission
extends CanvasLayer

signal step_began(id: String)

var data: Dictionary
var steps: Array = []
var i := -1
var world: Node
var flags := {}
var delivered := {}
var ticked := {}
var clock := "15:15"
var timers: Array = []        # [seconds left, Callable]
var talking := false
var ended := false

var obj: Label
var sub: Label
var title: Label
var title_sub: Label
var phone: VBoxContainer
var clock_l: Label
var title_t := 0.0

const WHO := {VERA = "Vera", ELI = "Eli", CHARLIE = "Charlie", JULIAN = "Julian", SINCLAIR = "Ms. Sinclair", ARIA = "Aria"}

func setup(w: Node) -> Mission:
	world = w
	data = JSON.parse_string(FileAccess.get_file_as_string("res://assets/story/friday.json"))
	steps = data.steps
	layer = 5
	obj = _label(Vector2(28, 96), 20, Color(.97, .86, .62)); add_child(obj)
	clock_l = _label(Vector2(28, 128), 17, Color(.8, .78, .72)); add_child(clock_l)
	sub = _label(Vector2(0, 0), 26, Color(1, .97, .9)); sub.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; sub.size = Vector2(1200, 80); sub.position = Vector2(-600, -150); add_child(sub)
	title = _label(Vector2(0, 0), 66, Color(.97, .81, .58)); title.set_anchors_preset(Control.PRESET_CENTER)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; title.size = Vector2(1000, 90); title.position = Vector2(-500, -140); add_child(title)
	title_sub = _label(Vector2(0, 0), 22, Color(.9, .86, .78)); title_sub.set_anchors_preset(Control.PRESET_CENTER)
	title_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; title_sub.size = Vector2(1000, 40); title_sub.position = Vector2(-500, -50); add_child(title_sub)
	phone = VBoxContainer.new(); phone.set_anchors_preset(Control.PRESET_TOP_RIGHT); phone.position = Vector2(-380, 30); phone.size = Vector2(350, 400)
	add_child(phone)
	return self

func _label(p: Vector2, size: int, c: Color) -> Label:
	var l := Label.new(); l.position = p; l.add_theme_font_size_override("font_size", size); l.add_theme_color_override("font_color", c)
	l.add_theme_constant_override("outline_size", 7); l.add_theme_color_override("font_outline_color", Color(0, 0, 0, .85)); return l

func step() -> Dictionary: return steps[i] if i >= 0 and i < steps.size() else {}
func sid() -> String: return String(step().get("id", ""))

func start(from := "classroom") -> void:
	for j in steps.size():
		if steps[j].id == from: _begin(j); return
	_begin(0)

func _begin(j: int) -> void:
	i = j; var s := step(); timers.clear()
	clock = String(s.time)
	if String(s.title) != "": show_title(String(s.title), String(s.place))
	world.on_step(String(s.id))
	step_began.emit(String(s.id))
	match String(s.id):
		"classroom":
			after(3.2, func(): say("classroom", func(): flags["dlg.classroom"] = 1))
		"room":
			after(1.2, func(): say("dorm-friday", func(): texts("vera-gates")))
		"going-home":
			texts("charlie-room-checks")

func next() -> void:
	if i + 1 >= steps.size(): _the_end(); return
	_begin(i + 1)

## a step whose place has not come over from the web game yet: said plainly, and the night waits there
func not_here(what: String) -> void:
	show_title(String(step().get("title", "")) if String(step().get("title", "")) != "" else String(step().get("place", "")), what, 6.0)

func _the_end() -> void:
	ended = true; var e: Dictionary = data.meta.get("end", {})
	show_title(String(e.get("title", "The 13th Sign")), String(e.get("sub", "Friday night")), 1e9)
	texts(String(e.get("texts", "vera-home")))

func show_title(t: String, under := "", secs := 4.0) -> void:
	title.text = t; title_sub.text = under; title_t = secs; title.modulate.a = 1; title_sub.modulate.a = 1

func after(secs: float, f: Callable) -> void: timers.append([secs, f])

## one of the web game's dialogue scenes, line by line under the picture; cues are beats with nothing said
func say(id: String, then := Callable()) -> void:
	var lines: Array = data.dialogue.get(id, [])
	talking = true
	var t := 0.0
	for ln in lines:
		t += float(ln.get("pause", 300)) / 1000.0
		if ln.has("cue"):
			var cue: String = ln.cue; after(t, func(): world.on_cue(cue)); continue
		var who: String = WHO.get(String(ln.who), String(ln.who).capitalize()); var txt: String = ln.text
		after(t, func(): sub.text = "%s:  %s" % [who, txt])
		t += clampf(.9 + txt.length() * .055, 1.6, 4.5)
	after(t, func():
		sub.text = ""; talking = false; flags["dlg." + id] = 1
		if then.is_valid(): then.call())

## a text thread arriving on Eli's phone, each message after its delay
func texts(id: String) -> void:
	var list: Array = data.texts.get(id, [])
	var t := 0.0
	for m in list:
		t += float(m.get("delay", 1500)) / 1000.0
		var who: String = String(m.from).capitalize(); var txt: String = m.text
		after(t, func(): _bubble(who, txt))
	after(t + .1, func(): delivered[id] = true)

func _bubble(who: String, txt: String) -> void:
	var l := _label(Vector2.ZERO, 19, Color(.92, .95, 1)); l.text = "%s: %s" % [who, txt]; phone.add_child(l)
	var tw := l.create_tween(); tw.tween_interval(16.0); tw.tween_property(l, "modulate:a", 0.0, 2.0); tw.tween_callback(l.queue_free)
	while phone.get_child_count() > 7: phone.get_child(0).free()

func objective() -> String:
	var s := step(); if s.is_empty(): return ""
	match String(s.id):
		"classroom": return "Leave the classroom" if flags.has("dlg.classroom") else "English class"
		"room": return "Sneak out of North Hall" if delivered.has("vera-gates") else "Wait for Vera to text"
		"going-home": return "Get back to school" if delivered.has("charlie-room-checks") else "Your phone is buzzing"
	for t in s.get("tasks", []):
		if not ticked.has(t.id): return "%s  ·  %s" % [String(s.objective), String(t.text)]
	return String(s.objective)

func tick(id: String) -> void: ticked[id] = true

func _process(dt: float) -> void:
	for t in timers.duplicate():
		t[0] -= dt
		if t[0] <= 0: timers.erase(t); (t[1] as Callable).call()
	if title_t > 0:
		title_t -= dt; var a := clampf(title_t / .8, 0, 1); title.modulate.a = a; title_sub.modulate.a = a
	if ended: obj.text = ""; return
	obj.text = objective(); clock_l.text = _clock12(clock)
	if not talking and world.step_done(sid(), self): next()

static func _clock12(hm: String) -> String:
	var p := hm.split(":"); var h := int(p[0]); var m := p[1]
	return "%d:%s %s" % [(h + 11) % 12 + 1, m, "PM" if h >= 12 else "AM"]

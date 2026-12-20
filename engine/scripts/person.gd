## Somebody from engine/assets/people: the web game's figure, clothes coloured by its look, playing the web game's clips.
class_name Person
extends Node3D

var model: Node3D
var anim: AnimationPlayer
var info: Dictionary
var clip := ""

func setup(who: String) -> Person:
	name = who
	model = load("res://assets/people/%s.glb" % who).instantiate(); add_child(model)
	info = JSON.parse_string(FileAccess.get_file_as_string("res://assets/people/%s.json" % who))
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/person.gdshader")
	var tex := "res://assets/people/%s_0.png" % who
	if ResourceLoader.exists(tex): m.set_shader_parameter("atlas", load(tex))
	var look: Dictionary = info.get("look", {})
	for part in ["sweater", "hair", "skin", "trousers", "shirt", "shoe", "metal"]:
		if look.has(part): var c: Array = look[part]; m.set_shader_parameter(part, Vector3(c[0], c[1], c[2]))
	for mi in model.find_children("*", "MeshInstance3D", true, false): mi.material_override = m
	anim = model.find_children("*", "AnimationPlayer", true, false).front() if model.find_children("*", "AnimationPlayer", true, false).size() else null
	if anim:
		for a in anim.get_animation_list():
			if a in ["idle", "stand", "talk", "sit", "sittalk", "sitx", "lean", "walk", "walkf", "run", "sprint"]: anim.get_animation(a).loop_mode = Animation.LOOP_LINEAR
	play("idle")
	return self

func play(c: String, speed := 1.0) -> void:
	if not anim or not anim.has_animation(c): return
	if c != clip: anim.play(c, .25); clip = c
	anim.speed_scale = speed

## pick idle / walk / run by ground speed (m/s), the feet matching the clip's stride
func move(v: float) -> void:
	var st: Dictionary = info.get("stride", {}); var du: Dictionary = info.get("dur", {})
	if v < .15: play("idle"); return
	var c := "walk" if v < 2.6 else ("run" if v < 5.0 else "sprint")
	var natural: float = float(st.get(c, 1.3)) / float(du.get(c, 1.0))
	play(c, clampf(v / natural, .5, 1.8))

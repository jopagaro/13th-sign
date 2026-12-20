## Test bench for any exported road: race_scene.gd with the road picked on the command line (-- road=<folder> shots=... out=...).
## Also feeds the uniforms some ported road shaders have beyond race_scene's (where the player's lamps are).
extends "res://scripts/race_scene.gd"

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("road="): road_name = a.substr(5)
	super._ready()

func _place() -> void:
	super._place()
	var s: float = r.s
	var h: float = road.heading(s) + r.yaw
	var p := road.at_web(s + 1.9, r.x, .72)
	var dir := Vector3(sin(h), cos(h), (road.height(s + 2) - road.height(s - 2)) / 4.0 - .015).normalized()
	for m in [road.env_mat, road.add_mat]:
		m.set_shader_parameter("hp", p); m.set_shader_parameter("hdir", dir)
		m.set_shader_parameter("carP", road.at_web(s, r.x, .68)); m.set_shader_parameter("carD", Vector3(sin(h) * .998, cos(h) * .998, -.045))

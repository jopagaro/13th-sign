## A door leaf of a captured place: hinged on one upright edge, it swings away from whoever comes near and closes behind them.
class_name Door
extends Node3D

var leaf: MeshInstance3D
var open := 0.0
var want := 0.0
var side := 1.0
## how close one comes before it opens (the gates open for a car well before it arrives)
var reach := 2.4

## outer: one leaf of a pair, hinged on the edge away from the pair's middle (where the frame is)
func wrap(mi: MeshInstance3D, outer := false) -> Door:
	var bb := mi.get_aabb(); var par := mi.get_parent()
	var wide_x := bb.size.x >= bb.size.z
	var lo := Vector3(bb.position.x, bb.position.y, bb.position.z + bb.size.z * .5) if wide_x else Vector3(bb.position.x + bb.size.x * .5, bb.position.y, bb.position.z)
	var hi := lo + (Vector3(bb.size.x, 0, 0) if wide_x else Vector3(0, 0, bb.size.z))
	var hinge := lo
	# the quad's paired leaves meet on its centre line (web y = 0): each hinges on its far edge
	if outer and not wide_x: hinge = lo if absf(lo.z) > absf(hi.z) else hi
	if outer and wide_x: hinge = lo if absf(lo.x) > absf(hi.x) else hi   # the front gates meet at x = 0
	par.add_child(self); position = mi.transform * hinge
	mi.reparent(self, true); leaf = mi
	name = "door_" + String(mi.name)
	return self

## move the hinge to a known point (in the place's frame), keeping the leaf where it is
func rehinge(p: Vector3) -> void:
	var lt := leaf.global_transform; position = Vector3(p.x, position.y, p.z); leaf.global_transform = lt

func near(world_pos: Vector3) -> void:
	var d := global_position - world_pos; d.y = 0
	var close := d.length() < reach
	if close and want == 0.0:
		# swing away from the walker: pick the side whose open leaf points away from them
		var n := global_transform.basis.x.cross(Vector3.UP)
		side = 1.0 if n.dot(d) > 0 else -1.0
	want = 1.0 if close else 0.0

func _process(dt: float) -> void:
	open = move_toward(open, want, dt * 1.6)
	rotation.y = side * open * deg_to_rad(95) * (open * (2.0 - open))

## One race on one road, as racekit race.js runs it: the player's car (r) and the duel rival (o) in metres along the road (s)
## and right of its centre (x). The same maths as scripts/race_scene.gd, without its camera and screen, so the joined world
## can start a race where the road begins and hand the car back when it is over.
class_name RaceRun
extends RefCounted

const H := 1.0 / 120.0
var road: Road
var r := {}
var o := {}
var DUEL := {}
var corner := 640.0
var clock := -3.5
var acc := 0.0
var solo := false       # no rival (the drive home against the clock)

func stop_mark() -> float:
	var st := float(road.data.route.get("stop", 0))
	return st if st > 0 else road.finish + 120

static func sm(a: float, b: float, x: float) -> float:
	var q := clampf((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
static func ease_(x: float, t: float, k: float, d: float) -> float:
	return lerpf(x, t, 1 - exp(-d * k))

func _init(rd: Road, s := 0.0, x := -1.37, v := 0.0) -> void:
	road = rd
	var rt: Dictionary = road.data.route
	corner = float(rt.get("corner", 404))
	var duel = rt.opponents[0].get("duel") if rt.has("opponents") and rt.opponents.size() else null
	if duel: DUEL = duel
	r = {s = s, x = x, v = v, yaw = 0.0, roll = 0.0, vel = 0.0, turn = 0.0, boost = 1.0, fire = 0.0, time = 0.0, brake = 0.0, gear = 1,
		rpm = 1050.0, shift = 0.0, damage = 0.0, skid = 0.0, end = 0.0, won = false, place = 1, form = .95, finish_time = 0.0}
	o = {s = s - .14 + 1.5, x = 1.25, v = 0.0, y = 0.0, lean = 0.0, br = 0.0, side = 0, lane = 0.0, amp = 1.0, ph = 0.0, lim = 3.98, near = 8.0, clear = 1.55, sidew = 1.7}

## run for dt seconds of real time with the player's controls a (gas, brake, left, right, boost, slide)
func advance(dt: float, a: Dictionary) -> void:
	acc += dt
	while acc >= H:
		acc -= H; clock += H
		if clock >= 0 and r.end == 0: _step(a)
		elif r.end > 0: r.end += H; _step({})

func over() -> bool: return r.end > 4.0 and r.v < .5

func _step(a: Dictionary) -> void:
	var s: float = r.s; var x: float = r.x; var v: float = r.v; var ended: bool = r.end > 0
	var half := road.half_at(s)
	var W := {rail = half, inn = half - .01, soft = half - .43}
	if ended:
		a = {}; _roll_to(r, stop_mark())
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
	if solo: o.s = -1e5
	else: _rival(ended)
	var ds: float = r.s - o.s
	if not solo and absf(ds) < 2.66 and absf(r.x - o.x) < 1.17:
		var side := -1.0 if r.x < o.x else 1.0
		o.x = clampf(r.x - side * 1.22, -half - .03, half + .03); r.vel = side * 3.35
		if r.damage == 0: r.v *= .88; r.damage = .55
	if not ended and maxf(r.s, o.s) >= road.finish:
		r.won = r.s > o.s or solo; r.end = .001; r.finish_time = r.time

func _roll_to(q: Dictionary, mark: float) -> void:
	var left: float = mark - float(q.s); var need: float = q.v * q.v / (2 * maxf(.4, left))
	if left < .4 or q.v < .4 and left < 3: q.v = 0.0
	else: q.v = maxf(q.v - H * (need * 1.04 if need > 3.5 else 1.2), minf(minf(q.v + 4 * H, 12), sqrt(6 * left)))

func _rival(ended: bool) -> void:
	var b: float = o.s; var bx: float = o.x; var bv: float = o.v; var s: float = r.s; var x: float = r.x
	if ended:
		_roll_to(o, stop_mark() + (9.0 if o.s > s else -9.0))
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

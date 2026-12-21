"""Close a gap in a captured place's floor: in one mesh of place.glb, the vertices of flat (z-facing) triangles at height z whose
web y equals y_from (within 1 mm) and x lies in x0..x1 are moved to y_to, so that floor reaches on to the next piece.
Siberia: the entrance corridor floor stopped at y -7.5 while the bottom stair ends at -7.8, leaving a 0.3 m hole one fell through:
python3 tools/extend_floor.py assets/places/siberia/place.glb world_1_-1000 0 -7.5 -7.8 -1.31 1.31"""
import json, struct, sys
import numpy as np
path, mesh = sys.argv[1], sys.argv[2]; z, y_from, y_to, x0, x1 = map(float, sys.argv[3:8])
b = bytearray(open(path, 'rb').read())
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
moved = 0
for node in J['nodes']:
    if node.get('name') != mesh: continue
    t = np.array(node.get('translation', [0, 0, 0]), dtype=np.float32)
    for pr in J['meshes'][node['mesh']]['primitives']:
        a = J['accessors'][pr['attributes']['POSITION']]; bv = J['bufferViews'][a['bufferView']]
        po = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = (bv.get('byteStride') or 12) // 4; n = a['count']
        R = np.frombuffer(bytes(b[po:po + n * st * 4]), dtype=np.float32).reshape(n, st).copy()
        P = R[:, :3] + t; W = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)   # web axes, three vertices a triangle
        tri = W.reshape(-1, 3, 3); flat = np.all(np.abs(tri[:, :, 2] - z) < 1e-3, 1)
        for k in np.nonzero(flat)[0]:
            for v in range(3):
                i = 3 * k + v; w = W[i]
                if abs(w[1] - y_from) < 1e-3 and x0 <= w[0] <= x1:
                    R[i, 2] = -y_to - t[2]; moved += 1   # Godot z = -web y
        b[po:po + n * st * 4] = R.tobytes()
        mn, mx = R[:, :3].min(0), R[:, :3].max(0)
        a['min'] = [float(min(a['min'][i], mn[i])) for i in range(3)]; a['max'] = [float(max(a['max'][i], mx[i])) for i in range(3)]
js = json.dumps(J, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
out = b[:12] + struct.pack('<I', len(js)) + b[16:20] + js + b[20 + jl:]
out[8:12] = struct.pack('<I', len(out))
open(path, 'wb').write(out)
print('moved', moved, 'vertices')

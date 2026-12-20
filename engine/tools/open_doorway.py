"""Open a doorway in a captured place: triangles of place.glb inside a box (web metres: x0 x1 y0 y1 z0 z1) that face along y
(a wall across the opening) are folded to nothing, so the opening can be seen and walked through.
python3 tools/open_doorway.py assets/places/siberia/place.glb -1.25 1.25 -12.7 -11.1 .05 2.95"""
import json, struct, sys
import numpy as np
path = sys.argv[1]; x0, x1, y0, y1, z0, z1 = map(float, sys.argv[2:8])
b = bytearray(open(path, 'rb').read())
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
    return a, bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0), bv.get('byteStride')
gone = 0
for node in J['nodes']:
    if 'mesh' not in node: continue
    assert 'matrix' not in node and not node.get('rotation') and not node.get('scale'), 'only placed by translation'
    t = np.array(node.get('translation', [0, 0, 0]), dtype=np.float32)
    for pr in J['meshes'][node['mesh']]['primitives']:
        pa, po, ps = acc(pr['attributes']['POSITION']); n = pa['count']
        P = np.frombuffer(bytes(b[po:po + n * (ps or 12)]), dtype=np.float32).reshape(n, (ps or 12) // 4)[:, :3] + t
        st = (ps or 12) // 4
        W = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)   # web axes; the triangles are not indexed: three vertices each
        tri = W.reshape(-1, 3, 3); c = tri.mean(1); nrm = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        ny = np.abs(nrm[:, 1]) / np.maximum(np.linalg.norm(nrm, axis=1), 1e-9)
        m = (c[:, 0] > x0) & (c[:, 0] < x1) & (c[:, 1] > y0) & (c[:, 1] < y1) & (c[:, 2] > z0) & (c[:, 2] < z1) & (ny > .7)
        if m.any():
            R = np.frombuffer(bytes(b[po:po + n * st * 4]), dtype=np.float32).reshape(n, st).copy()
            for k in np.nonzero(m)[0]: R[3 * k + 1, :3] = R[3 * k, :3]; R[3 * k + 2, :3] = R[3 * k, :3]
            b[po:po + n * st * 4] = R.tobytes(); gone += int(m.sum())
open(path, 'wb').write(b)
print('folded', gone, 'triangles')

"""Rebuild the 911 (game/src/car.py) or the bike (moto.py, or cars/src/bikes.py) without Blender and splice its meshes into game/media/3d.dat.

game/src/build.py makes the whole 3d.dat in Blender (car, bike, people, phone, keyframes). Only the car's and the bike's meshes are
rebuilt here; every other part (the people, the phone, the lettering, every matrix and key) is copied byte for byte, and the part list
keeps its order, so pack.py's part numbers and engine.js's RIGS stay right.

    python3 cars/tools/rig3d.py check car                compare a rebuild of car.py with the shipped 3d.dat
    python3 cars/tools/rig3d.py write car [--src F]      rebuild and splice (game/media/3d.dat + parts.json; the old ones to <scratch>)
    (same for bike)

--src F: run F in place of game/src/car.py (or moto.py), e.g. a copy with more detail. A part whose name the source no longer makes is
left as it was; a name new to 3d.dat is an error (new parts would shift the numbers).
"""
import sys, os, struct, json, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
import nobpy, datio

ROOT = os.path.dirname(os.path.dirname(HERE)); GAME = os.path.join(ROOT, 'game')


def build(which, src=None):
    nobpy.install(); import bpy
    g = {'__file__': os.path.join(GAME, 'src', 'core.py'), '__name__': '__rig3d__'}
    srcdir = os.path.join(GAME, 'src'); cwd = os.getcwd(); os.chdir(srcdir)
    exec(compile(open('core.py').read(), 'core.py', 'exec'), g)
    if which == 'bike' and src is None: src = os.path.join(srcdir, 'moto.py')
    if which == 'car' and src is None: src = os.path.join(srcdir, 'car.py')
    for extra in ([] if which == 'car' else [os.path.join(srcdir, 'car.py')]):
        exec(compile(open(extra).read(), extra, 'exec'), g)
    before = set(id(o) for o in g['sc'].objects)
    exec(compile(open(src).read(), src, 'exec'), g)
    os.chdir(cwd)
    # game/src/export.py's material ids (only the materials these sources make)
    names = 'metal:2 polish:2 iron:3 gold:3 cherry:4 scarlet:4 glass:5 redlight:6 stop:6 amber:7 lamp:7 headlamp:7 leather:8 saddle:8 navy:9 ivory:9'.split()
    specs = {g[k]: int(v) for k, v in (n.split(':') for n in names) if k in g}
    specs.update(g.get('EXTRA_SPECS', {}))
    sat = g['sat']; glass = g['glass']; carbon = g['carbon']
    def matinfo(m):
        c = [int(255 * sat((1.055 * t ** (1 / 2.4) - .055))) for t in m.diffuse_color[:3]]
        return (*c, specs.get(m, 16 if m.name.startswith('VDO') else 1 if m == carbon else 0))
    out = {}
    for o in g['sc'].objects:
        if o.type != 'MESH' or id(o) in before: continue
        d = o.data; d.calc_loop_triangles(); d.calc_normals_split(); normals = d.loops; uv = d.uv_layers.active
        e = {}
        for trans in (False, True):
            vs = {}; ind = []
            for tri in d.loop_triangles:
                m = d.materials[tri.material_index]
                if (m == glass) != trans: continue
                color = matinfo(m)
                for k in tri.loops:
                    l = normals[k]; co = d.vertices[l.vertex_index].co
                    u, v = uv.data[k].uv if uv and color[-1] >= 10 else (0, 0)
                    q = struct.pack('<hhhbbbBHHBBBB', *(int(j * 9000) for j in co), *(int(j * 126) for j in l.normal), 0, int(sat(u) * 65535), int(sat(1 - v) * 65535), *color)
                    ind.append(vs.setdefault(q, len(vs)))
            if ind:
                assert len(vs) < 65536, (o.name, len(vs))
                e['g' if trans else 's'] = (np.frombuffer(b''.join(vs), datio.VT).copy(), np.array(ind, '<u2'))
        # an object named '@...' gives its mesh to its parent, an empty of 3d.dat (e.g. calipers on 'Hub • front': they steer, not spin)
        key = o.parent.name if o.name.startswith('@') and o.parent is not None else o.name
        assert key not in out, ('two meshes for', key)
        out[key] = e
    return out


def main():
    cmd, which = sys.argv[1], sys.argv[2]; src = os.path.abspath(sys.argv[sys.argv.index('--src') + 1]) if '--src' in sys.argv else None
    root = 0 if which == 'car' else 20
    jp, dp = os.path.join(GAME, 'media', 'parts.json'), os.path.join(GAME, 'media', '3d.dat')
    new = build(which, src)
    import fcntl; lock = open(os.path.join(GAME, 'media', '.3d.lock'), 'w'); fcntl.flock(lock, fcntl.LOCK_EX)   # car and bike may be spliced by two people at once
    meta, P = datio.load(jp, dp)
    def under(i):
        j = i
        while P[j]['p'] >= 0: j = P[j]['p']
        return j == root
    mine = [i for i in range(len(P)) if under(i)]
    names = {P[i]['n']: i for i in mine}
    unknown = [n for n in new if n not in names and new[n]]
    if cmd == 'check':
        for i in mine:
            a = P[i]; b = new.get(a['n'])
            for k in ('s', 'g'):
                if k in a or (b and k in b):
                    sa = datio.summary(a).get(k); sb = datio.summary(b).get(k) if b else None
                    line = '%2d %-44s %s' % (i, a['n'], k)
                    if sa and sb and sa['nv'] == sb['nv']:
                        va, ia = a[k]; vb, ib = b[k]
                        line += ' same tris %s, pos diff %d, nrm diff>1 %d of %d' % (sa['nt'] == sb['nt'], (va['p'] != vb['p']).any(1).sum(), (np.abs(va['n'].astype(int) - vb['n'].astype(int)) > 1).any(1).sum(), sa['nv'])
                    else: line += ' shipped %s | rebuilt %s' % (sa, sb)
                    print(line)
        print('made but not in 3d.dat:', unknown)
        return
    if unknown: sys.exit('new part names (would shift part numbers): %s' % unknown)
    scratch = os.environ.get('SCRATCH', '/private/tmp')
    for f in (jp, dp): shutil.copy(f, os.path.join(scratch, os.path.basename(f) + '.before-' + which))
    lst = json.load(open(jp))
    for n, e in new.items():
        i = names[n]
        for k in ('s', 'g'):
            P[i].pop(k, None)
            if k in e: P[i][k] = e[k]
        print('replaced', i, n, {k: (len(v), len(ix) // 3) for k, (v, ix) in e.items()})
    if os.environ.get('OUT'):   # a trial: write parts.json + 3d.dat into the folder OUT, leave game/media alone
        jp, dp = os.path.join(os.environ['OUT'], 'parts.json'), os.path.join(os.environ['OUT'], '3d.dat')
    tris, size = datio.write(lst, P, jp, dp)
    print('3d.dat', size, 'bytes')


if __name__ == '__main__':
    main()

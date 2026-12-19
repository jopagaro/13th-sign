"""Step 1 (Blender 3.6, run with --background --factory-startup --disable-autoexec).

For every prop in props.json: import the Poly Haven glTF, keep the wanted objects, turn it to face +Y,
put the origin on the floor (or ceiling / wall for hanging pieces), reduce the triangle count, give the
reduced mesh one fresh UV layout, and bake onto it from the artist's full model:
  col   the artist's base colour
  light soft light from above (carries the artist's normal-map relief: tufting, carving, mouldings)
  aux   R = gloss (1 - roughness), G = metal, B = glow
  nrm   tangent-space normals of the artist's model (its sculpted and normal-mapped relief) on the reduced mesh
  mask  where the bake found the artist's surface
Raw results go to <work>/proc for p2_pack.py. Also renders original and reduced side by side in <work>/pairs.

  Blender ... --python p1_process.py -- props.json <downloads dir> <work dir> [prop names...]
  env QUICK=1 skips the bakes (shape check only); OVERRIDE='{"tris":3000}' and TAG=_x are for trying settings.
"""
import bpy, bmesh, sys, os, json, re, math
import numpy as np
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:]
CFG, DL, WORK, ONLY = args[0], args[1], args[2], args[3:]
QUICK = bool(os.environ.get('QUICK'))
OVER = json.loads(os.environ.get('OVERRIDE', '{}'))
TAG = os.environ.get('TAG', '')
for d in ('proc', 'pairs'):
    os.makedirs(os.path.join(WORK, d), exist_ok=True)
props = json.load(open(CFG))['props']


def tri_count(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)


def activate(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def join(obs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = name
    return o


def match(d, key, default=None):
    """value of the first entry of dict d whose key is a substring of key ('*' matches anything)"""
    for k, v in (d or {}).items():
        if k != '*' and k in key:
            return v
    return (d or {}).get('*', default)


def bake_material(m, mode, p):
    """a copy of material m rewired so that an EMIT or DIFFUSE bake gives the wanted map"""
    b = m.copy(); nt = b.node_tree
    bs = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    outn = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    b.blend_method = 'OPAQUE'
    src = lambda nm: (bs.inputs[nm].links[0].from_socket if bs.inputs[nm].links else None)
    if mode == 'light':
        for nm in ('Base Color', 'Metallic', 'Roughness', 'Alpha', 'Emission', 'Transmission', 'Emission Strength', 'Specular'):
            for l in list(bs.inputs[nm].links):
                nt.links.remove(l)
        bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Metallic'].default_value = 0; bs.inputs['Roughness'].default_value = 1
        bs.inputs['Alpha'].default_value = 1; bs.inputs['Transmission'].default_value = 0; bs.inputs['Emission Strength'].default_value = 0; bs.inputs['Specular'].default_value = 0
        nt.links.new(bs.outputs[0], outn.inputs[0])
        return b
    em = nt.nodes.new('ShaderNodeEmission')
    if mode == 'mask':      # white wherever a ray from the reduced mesh finds the artist's surface
        nt.links.new(em.outputs[0], outn.inputs[0])
        return b
    col = src('Base Color'); ems = src('Emission')
    base = ems if (ems and not col) else col
    if mode == 'col':
        paint = match(p.get('paint'), m.name)
        if paint:       # a flat colour instead of the artist's (clear lantern glass -> lit amber panes)
            em.inputs[0].default_value = (*paint, 1)
        elif base:
            nt.links.new(base, em.inputs[0])
        else:
            c = list(bs.inputs['Base Color'].default_value)
            e = list(bs.inputs['Emission'].default_value)
            if max(e[:3]) > 0 and bs.inputs['Emission Strength'].default_value > 0:
                c = e
            em.inputs[0].default_value = c
    else:  # aux
        comb = nt.nodes.new('ShaderNodeCombineXYZ')
        r = src('Roughness'); inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
        if r:
            nt.links.new(r, inv.inputs[1])
        else:
            inv.inputs[1].default_value = bs.inputs['Roughness'].default_value
        nt.links.new(inv.outputs[0], comb.inputs[0])
        mt = src('Metallic')
        if mt:
            nt.links.new(mt, comb.inputs[1])
        else:
            comb.inputs[1].default_value = bs.inputs['Metallic'].default_value
        glow = match(p.get('emis'), m.name, 0)
        bright = match(p.get('emis_bright'), m.name)
        if bright and base:
            bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(base, bw.inputs[0])
            mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
            mr.inputs[1].default_value = bright[0]; mr.inputs[2].default_value = bright[0] + .12; mr.inputs[3].default_value = 0; mr.inputs[4].default_value = bright[1]
            nt.links.new(bw.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], comb.inputs[2])
        else:
            comb.inputs[2].default_value = glow
        nt.links.new(comb.outputs[0], em.inputs[0])
    nt.links.new(em.outputs[0], outn.inputs[0])
    return b


def process(p):
    p = {**p, **OVER}
    name, src = p['name'], p['src']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d = os.path.join(DL, src)
    gl = [f for f in os.listdir(d) if f.endswith('.gltf')][0]
    bpy.ops.import_scene.gltf(filepath=os.path.join(d, gl))
    rx = re.compile(p.get('objs', '.'))
    obs = [o for o in bpy.data.objects if o.type == 'MESH' and rx.search(o.name)]
    for o in list(bpy.data.objects):
        if o not in obs and o.type == 'MESH':
            bpy.data.objects.remove(o)
    for o in obs:
        activate(o)
        bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
        if o.data.shape_keys:
            o.shape_key_clear()
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # remove unwanted materials' faces (glass panes mostly)
    for o in obs:
        drop = [i for i, m in enumerate(o.data.materials) if m and any(s in m.name for s in p.get('drop', []))]
        if drop:
            bm = bmesh.new(); bm.from_mesh(o.data)
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in drop], context='FACES')
            bm.to_mesh(o.data); bm.free()
    obs = [o for o in obs if len(o.data.polygons)]
    # face +Y, real size, origin at the anchor
    R = Matrix.Rotation(math.radians(p.get('rot', 180)), 4, 'Z') @ Matrix.Scale(p.get('scale', 1), 4)
    for o in obs:
        o.data.transform(R)
    pts = np.array([v.co[:] for o in obs for v in o.data.vertices])
    mn, mx = pts.min(0), pts.max(0)
    anchor = p.get('anchor', 'floor')
    c = [-(mn[0] + mx[0]) / 2, -(mn[1] + mx[1]) / 2, -mn[2]]
    if anchor == 'hang':
        c[2] = -mx[2]
    if anchor == 'wall':
        c[1] = -mn[1]; c[2] = -(mn[2] + mx[2]) / 2
    for o in obs:
        o.data.transform(Matrix.Translation(c))
        o.data.update()
    src_tris = sum(tri_count(o) for o in obs)

    # ---- the artist's model, joined, kept for the bakes and the comparison ----
    his = []
    for o in obs:
        h = o.copy(); h.data = o.data.copy(); bpy.context.scene.collection.objects.link(h); his.append(h)
    hi = join(his, 'hi')

    # ---- reduce ----
    per = p.get('per_obj')
    for o in obs:
        activate(o)
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)      # the importer splits vertices at seams; weld them so nothing cracks
        if p.get('unsub'):
            # most of these meshes are subdivided quads: put the quads back and step the subdivision down, which keeps tubes and turned shapes clean
            bmesh.ops.join_triangles(bm, faces=bm.faces, cmp_seam=False, cmp_sharp=False, cmp_uvs=False, cmp_vcols=False, cmp_materials=False, angle_face_threshold=math.radians(40), angle_shape_threshold=math.radians(40))
        bm.to_mesh(o.data); bm.free()
        if p.get('unsub'):
            md = o.modifiers.new('u', 'DECIMATE'); md.decimate_type = 'UNSUBDIV'; md.iterations = p['unsub']
            bpy.ops.object.modifier_apply(modifier='u')
        if p.get('planar'):
            md = o.modifiers.new('p', 'DECIMATE'); md.decimate_type = 'DISSOLVE'; md.angle_limit = math.radians(p['planar'])
            bpy.ops.object.modifier_apply(modifier='p')
    total = sum(tri_count(o) for o in obs)
    for o in obs:
        activate(o)
        n = tri_count(o)
        ratio = match(per, o.name, n) / n if per else p['tris'] / total
        if ratio < .98 and n > 12:
            md = o.modifiers.new('d', 'DECIMATE'); md.decimate_type = 'COLLAPSE'; md.ratio = ratio; md.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier='d')
    lo = join(obs, 'lo')
    activate(lo)
    md = lo.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    bm = bmesh.new(); bm.from_mesh(lo.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-9], context='FACES')      # slivers left by the collapse
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(lo.data); bm.free()
    bpy.ops.object.shade_smooth()
    lo.data.use_auto_smooth = True; lo.data.auto_smooth_angle = math.radians(p.get('smooth', 45))
    if p.get('nrm', 'transfer' if p.get('smooth', 45) >= 60 else 'weighted') == 'transfer':
        # soft things (upholstery, busts, turned brass): shade the reduced mesh with the artist's normals, so round stays round
        md = lo.modifiers.new('n', 'DATA_TRANSFER'); md.object = hi; md.use_loop_data = True; md.data_types_loops = {'CUSTOM_NORMAL'}; md.loop_mapping = 'NEAREST_POLYNOR'
        bpy.ops.object.modifier_apply(modifier='n')
    elif p.get('nrm') != 'auto':
        # joinery: let the big flat faces rule the normals, so panels stay flat and only the small bevels roll
        md = lo.modifiers.new('n', 'WEIGHTED_NORMAL'); md.mode = 'FACE_AREA'; md.weight = 80; md.keep_sharp = True
        bpy.ops.object.modifier_apply(modifier='n')
    # one fresh UV layout for the whole piece
    for l in list(lo.data.uv_layers):
        lo.data.uv_layers.remove(l)
    lo.data.uv_layers.new(name='atlas')
    S = p['size']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(p.get('uv_angle', 66)), island_margin=p.get('uv_margin', 3.0 / S), area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')

    me = lo.data; me.calc_normals_split(); me.calc_loop_triangles()
    uvl = me.uv_layers.active.data
    N = len(me.loop_triangles)
    pos = np.zeros((N, 3, 3), 'f4'); nrm = np.zeros((N, 3, 3), 'f4'); uv = np.zeros((N, 3, 2), 'f4')
    for i, t in enumerate(me.loop_triangles):
        for k in range(3):
            pos[i, k] = me.vertices[t.vertices[k]].co; nrm[i, k] = me.loops[t.loops[k]].normal; uv[i, k] = uvl[t.loops[k]].uv
    mn, mx = pos.reshape(-1, 3).min(0), pos.reshape(-1, 3).max(0)
    size = float(max(mx - mn))
    # height profile down the middle (front to back), for placing things and people on it
    prof = []
    for k in range(13):
        y = mx[1] - (mx[1] - mn[1]) * k / 12
        hit = lo.ray_cast(Vector((0, y, mx[2] + 1)), Vector((0, 0, -1)))
        prof.append([round(float(y), 3), round(float(hit[1].z), 3) if hit[0] else None])

    # ---- bakes: artist's model -> reduced mesh ----
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
    world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
    wt = world.node_tree; bg = wt.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1)
    # light from above is stronger than from below, so the artist's normal-map relief bakes in as soft top light
    tc = wt.nodes.new('ShaderNodeTexCoord'); sx = wt.nodes.new('ShaderNodeSeparateXYZ'); mr = wt.nodes.new('ShaderNodeMapRange')
    mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; mr.inputs[3].default_value = .3; mr.inputs[4].default_value = 1.5
    wt.links.new(tc.outputs['Generated'], sx.inputs[0]); wt.links.new(sx.outputs['Z'], mr.inputs[0]); sky = wt.links.new(mr.outputs[0], bg.inputs[1])
    lom = bpy.data.materials.new('lo'); lom.use_nodes = True
    lo.data.materials.clear(); lo.data.materials.append(lom)
    for poly in lo.data.polygons:
        poly.material_index = 0
    nt = lom.node_tree; tn = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tn
    orig = list(hi.data.materials); imgs = {}
    ext = p.get('cage', min(.02, max(.003, .012 * size)))
    if not QUICK:
        for mode, res, spp in (('col', S, 1), ('mask', S, 1), ('aux', max(32, S // 2), 1), ('light', max(64, S // 2), p.get('spp', 48)), ('nrm', S, 4)):
            img = bpy.data.images.new(mode, res, res, alpha=True, float_buffer=True)
            tn.image = img; imgs[mode] = img
            for i, m in enumerate(orig):
                hi.data.materials[i] = m if mode == 'nrm' else bake_material(m, mode, p)
            sc.cycles.samples = spp
            bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
            bt = {'light': 'DIFFUSE', 'nrm': 'NORMAL'}.get(mode, 'EMIT')
            kw = dict(pass_filter={'DIRECT', 'INDIRECT'}) if mode == 'light' else dict(normal_space='TANGENT') if mode == 'nrm' else {}
            bpy.ops.object.bake(type=bt, use_selected_to_active=True, cage_extrusion=ext, max_ray_distance=ext * 3, use_clear=True, margin=6, margin_type='EXTEND', **kw)
            a = np.empty(res * res * 4, 'f4'); img.pixels.foreach_get(a)
            np.save(os.path.join(WORK, 'proc', '%s_%s.npy' % (name, mode)), a.reshape(res, res, 4)[::-1].astype('f2'))      # top row first
        for i, m in enumerate(orig):
            hi.data.materials[i] = m
    info = dict(name=name, src=src, src_tris=src_tris, tris=N, mn=[round(float(v), 4) for v in mn], mx=[round(float(v), 4) for v in mx], profile=prof, anchor=anchor, size=S)
    if not QUICK:
        np.savez(os.path.join(WORK, 'proc', name + '.npz'), pos=pos, nrm=nrm, uv=uv)
        json.dump(info, open(os.path.join(WORK, 'proc', name + '.json'), 'w'), indent=1)

    # ---- comparison render: the artist's model on the left, the reduced one with its baked texture on the right ----
    bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .6
    if not QUICK:
        tn.image = imgs['col']
        a = nt.nodes.new('ShaderNodeTexImage'); a.image = imgs['light']
        mixn = nt.nodes.new('ShaderNodeMixRGB'); mixn.blend_type = 'MULTIPLY'; mixn.inputs[0].default_value = .8
        nt.links.new(tn.outputs[0], mixn.inputs[1]); nt.links.new(a.outputs[0], mixn.inputs[2]); nt.links.new(mixn.outputs[0], bs.inputs['Base Color'])
    else:
        bs.inputs['Base Color'].default_value = (.5, .45, .4, 1)
    w = float(mx[0] - mn[0]); gap = w / 2 + size * .12
    hi.location.x = gap; lo.location.x = -gap      # the camera looks from +Y, so +X is on the left
    zc = float(mn[2] + mx[2]) / 2
    bpy.ops.mesh.primitive_plane_add(size=size * 30, location=(0, 0, float(mn[2]) - (0 if anchor == 'floor' else size * .3)))
    g = bpy.context.object; gm = bpy.data.materials.new('g'); gm.diffuse_color = (.35, .35, .36, 1); g.data.materials.append(gm)
    wt.links.remove(sky); bg.inputs[0].default_value = (.55, .57, .62, 1); bg.inputs[1].default_value = .7
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3; sun.angle = .3
    so = bpy.data.objects.new('s', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(150))
    cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    span = 2 * gap + w
    dist = max(span * 1.25, size * 1.5) * 2.1
    az = math.radians(28); el = math.radians(16)
    co.location = (dist * math.sin(az) * math.cos(el), dist * math.cos(az) * math.cos(el), zc + dist * math.sin(el))
    co.rotation_euler = (Vector((0, 0, zc)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = 1000; sc.render.resolution_y = 560; sc.cycles.samples = 24; sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88
    sc.render.filepath = os.path.join(WORK, 'pairs', name + TAG + '.jpg')
    sc.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)
    print('DONE', name, src_tris, '->', N)


for p in props:
    if ONLY and p['name'] not in ONLY:
        continue
    try:
        process(p)
    except Exception as e:
        import traceback
        traceback.print_exc()
        print('FAILED', p['name'], e)

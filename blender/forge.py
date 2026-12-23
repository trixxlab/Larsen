# Passage dans Blender : maillage fin, réduction, dépliage, cuisson des textures, export compact pour le jeu.
import bpy, bmesh, json, zlib, io, os, time, math
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from sculpt import noise, step
F = np.float32
T0 = time.time()
def log(*a): print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 1; s.cycles.use_denoising = False; s.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); s.world = w; return s
hx = lambda h: np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255])
YUP = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)  # jeu → Blender

class Mat:
    """Matière : couleur, variation, brillance, métal, lueur, grain de surface, usure des arêtes."""
    def __init__(s, c, c2=None, g=0.3, m=0.0, e=0.0, grain=0.0, scale=60.0, wear=0.0, wc=None, dirt=0.35, vary=0.5, gv=0.12): s.c, s.c2, s.g, s.m, s.e, s.grain, s.scale, s.wear, s.wc, s.dirt, s.vary, s.gv = hx(c), hx(c if c2 is None else c2), g, m, e, grain, scale, wear, hx(c if wc is None else wc), dirt, vary, gv

def shade(M, mats, tint=None):
    """Couleur et matière par sommet, à partir de la courbure du champ : creux sales, arêtes usées."""
    v, m = M['v'], M['m']; n = len(v); col = np.zeros((n, 3)); orm = np.zeros((n, 3)); gr = np.zeros((n, 2)); n1 = noise(*v.T, 9.0, 3) * 0.5; n2 = noise(*v.T, 55.0, 2) * 0.6
    cav = np.clip(-M['fine'] * 1.6, 0, 1) * 0.6 + np.clip(-M['wide'] * 0.45, 0, 1) * 0.6; edg = np.clip(M['fine'] * 2.2 - 0.25, 0, 1)
    for i in np.unique(m):
        a = mats[int(i)]; q = m == i; t = np.clip(0.5 + n1[q] * a.vary, 0, 1)[:, None]; c = a.c * (1 - t) + a.c2 * t; w = np.clip(edg[q] * (1 + n2[q] * 0.8) * a.wear, 0, 1)[:, None]; c = c * (1 - w) + a.wc * w; c = c * (1 - np.clip(cav[q], 0, 1) * a.dirt)[:, None] * (1 + n2[q] * 0.05)[:, None]
        col[q] = c; orm[q, 0] = np.clip(a.g + n1[q] * a.gv - cav[q] * 0.2 + w[:, 0] * 0.15, 0, 1); orm[q, 1] = a.m; orm[q, 2] = a.e; gr[q, 0] = a.grain; gr[q, 1] = a.scale / 400
    if tint is not None: tint(v, m, col, orm)
    return np.clip(col, 0, 1), orm, gr

def mesh(name, v, faces, col=None, orm=None, gr=None, coll=None):
    me = bpy.data.meshes.new(name); v = np.asarray(v, float) @ YUP.T
    if isinstance(faces, np.ndarray):
        k = faces.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(F).ravel()); me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel()); me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', np.arange(0, faces.size, k, dtype=np.int32)); me.update(calc_edges=True); me.validate()
    else: me.from_pydata(v.tolist(), [], faces); me.update()
    if col is not None: put(me, 'col', col); put(me, 'orm', orm); put(me, 'gr', np.pad(gr if gr is not None else np.zeros((len(v), 2)), ((0, 0), (0, 1))))
    o = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(o); me.shade_smooth(); return o
def put(me, name, c, domain='POINT'):
    a = me.color_attributes.get(name) or me.color_attributes.new(name, 'FLOAT_COLOR', domain); d = np.ones((len(c), 4), F); d[:, :3] = c; a.data.foreach_set('color', d.ravel())
def only(o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in (o if isinstance(o, (list, tuple)) else [o]): x.select_set(True)
    bpy.context.view_layer.objects.active = o[0] if isinstance(o, (list, tuple)) else o
def modify(o, kind, **k):
    m = o.modifiers.new('m', kind)
    for a, b in k.items(): setattr(m, a, b)
    only(o); bpy.ops.object.modifier_apply(modifier='m'); return o
def ntri(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
def reduce(o, tris, name, keep=None):
    """Copie allégée : plusieurs passes de réduction, en gardant plus de matière dans les zones peintes par keep."""
    d = o.copy(); d.data = o.data.copy(); d.name = name; bpy.context.scene.collection.objects.link(d); n = ntri(d)
    if n > 60000: modify(d, 'DECIMATE', ratio=max(tris * 6, 40000) / n)
    if keep is not None:
        g = d.vertex_groups.new(name='k'); co = np.zeros(len(d.data.vertices) * 3, F); d.data.vertices.foreach_get('co', co); w = keep(co.reshape(-1, 3).astype(float) @ YUP)
        for i, x in enumerate(w): g.add([i], float(x), 'REPLACE')
        modify(d, 'DECIMATE', ratio=tris / ntri(d), vertex_group='k', vertex_group_factor=1.0, invert_vertex_group=True)
    else: modify(d, 'DECIMATE', ratio=tris / ntri(d))
    modify(d, 'TRIANGULATE'); d.data.shade_smooth(); return d
def marque(o, k):
    """Numérote les sommets d'une pièce, pour retrouver ses poids d'ossature après assemblage."""
    a = o.data.attributes.get('piece') or o.data.attributes.new('piece', 'INT', 'POINT'); a.data.foreach_set('value', np.full(len(o.data.vertices), k, np.int32)); return o
def marques(o): a = np.zeros(len(o.data.vertices), np.int32); o.data.attributes['piece'].data.foreach_get('value', a); return a
def join(objs, name):
    only(objs); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name; return o
def unwrap(o, angle=60, margin=0.004, scale=None):
    """Dépliage ; scale(centre) agrandit certaines îles (le visage, par exemple)."""
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=margin, area_weight=0.6, correct_aspect=False)
    if scale: # agrandir puis re-ranger les îles
        bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; uv = np.zeros(len(me.loops) * 2, F); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); vi = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3, F); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) @ YUP
        key = {}; par = list(range(len(uv)))
        def find(a):
            while par[a] != a: par[a] = par[par[a]]; a = par[a]
            return a
        for i, (a, b, c) in enumerate(zip(vi, np.round(uv[:, 0] * 4e4).astype(int), np.round(uv[:, 1] * 4e4).astype(int))):
            j = key.setdefault((a, b, c), i)
            if j != i: par[find(i)] = find(j)
        for p in me.polygons:
            l = list(p.loop_indices)
            for x in l[1:]: par[find(x)] = find(l[0])
        r = np.array([find(i) for i in range(len(uv))]); w = scale(co[vi])
        for k in np.unique(r): q = r == k; s = w[q].mean(); c = uv[q].mean(0); uv[q] = c + (uv[q] - c) * s
        me.uv_layers.active.data.foreach_set('uv', uv.astype(F).ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=margin, rotate=True, shape_method='CONCAVE' if len(o.data.polygons) < 9000 else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT')

def baker(kind, bevel=0.0):
    """Matière Blender utilisée pour la cuisson et pour les rendus d'aperçu."""
    m = bpy.data.materials.new(kind); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial')
    def attr(n): a = N.new('ShaderNodeAttribute'); a.attribute_name = n; return a
    if kind in ('col', 'orm'):
        e = N.new('ShaderNodeEmission'); a = attr(kind); c = a.outputs['Color']
        if bevel and kind == 'col': # arêtes usées repérées par l'écart entre la normale adoucie et la vraie
            b = N.new('ShaderNodeBevel'); b.samples = 6; b.inputs['Radius'].default_value = bevel; g = N.new('ShaderNodeNewGeometry'); d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; L.new(b.outputs[0], d.inputs[0]); L.new(g.outputs['Normal'], d.inputs[1]); r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0.985; r.inputs['From Max'].default_value = 0.80; L.new(d.outputs['Value'], r.inputs['Value'])
            t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 9; t.inputs['Detail'].default_value = 6; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], t.inputs['Vector']); tr = N.new('ShaderNodeMapRange'); tr.inputs['From Min'].default_value = 0.42; tr.inputs['From Max'].default_value = 0.62; L.new(t.outputs[0], tr.inputs['Value'])
            w = attr('wear'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(r.outputs[0], mu.inputs[0]); L.new(tr.outputs[0], mu.inputs[1]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mu2 = N.new('ShaderNodeMath'); mu2.operation = 'MULTIPLY'; L.new(mu.outputs[0], mu2.inputs[0]); L.new(w.outputs['Alpha'], mu2.inputs[1]); L.new(mu2.outputs[0], mx.inputs['Factor']); L.new(c, mx.inputs[6]); L.new(w.outputs['Color'], mx.inputs[7])
            t2 = N.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 5; t2.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], t2.inputs['Vector']); r2 = N.new('ShaderNodeMapRange'); r2.inputs['From Min'].default_value = 0.3; r2.inputs['From Max'].default_value = 0.7; r2.inputs['To Min'].default_value = 0.72; r2.inputs['To Max'].default_value = 1.12; L.new(t2.outputs[0], r2.inputs['Value']); h = N.new('ShaderNodeVectorMath'); h.operation = 'SCALE'; L.new(mx.outputs[2], h.inputs[0]); L.new(r2.outputs[0], h.inputs['Scale']); c = h.outputs[0]
        L.new(c, e.inputs['Color']); L.new(e.outputs[0], out.inputs[0])
    else:
        d = N.new('ShaderNodeBsdfDiffuse'); a = attr('gr'); sp = N.new('ShaderNodeSeparateColor'); L.new(a.outputs['Color'], sp.inputs[0]); sc = N.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 400; L.new(sp.outputs[1], sc.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 3; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], t.inputs['Vector']); L.new(sc.outputs[0], t.inputs['Scale']); b = N.new('ShaderNodeBump'); b.inputs['Distance'].default_value = 0.004; L.new(sp.outputs[0], b.inputs['Strength']); L.new(t.outputs[0], b.inputs['Height'])
        if bevel: v = N.new('ShaderNodeBevel'); v.samples = 8; v.inputs['Radius'].default_value = bevel; L.new(v.outputs[0], b.inputs['Normal'])
        L.new(b.outputs[0], d.inputs['Normal']); L.new(d.outputs[0], out.inputs[0])
    return m
def bake(low, highs, size, extr=0.012, far=0.03, ao=24, aod=0.5, bevel=0.0, margin=10):
    """Cuit couleur, matière, normales (repère objet du jeu) et occlusion sur le maillage léger."""
    s = bpy.context.scene; s.render.bake.margin = margin; s.render.bake.margin_type = 'EXTEND'; own = not highs; src = [low] if own else highs; R = {}; s.world.light_settings.distance = aod
    tm = bpy.data.materials.new('cible'); tm.use_nodes = True; tn = tm.node_tree.nodes.new('ShaderNodeTexImage'); tm.node_tree.nodes.active = tn
    for k in ('col', 'orm', 'nrm', 'ao'):
        im = bpy.data.images.new(k, size, size, alpha=False, float_buffer=True, is_data=True); m = baker('nrm' if k == 'ao' else k, bevel)
        for o in src: o.data.materials.clear(); o.data.materials.append(m)
        if own: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
        else: low.data.materials.clear(); low.data.materials.append(tm); tn.image = im
        only([low]); [o.select_set(True) for o in src]; bpy.context.view_layer.objects.active = low; s.cycles.samples = ao if k == 'ao' else (8 if bevel else 4); kw = dict(use_clear=True, margin=margin)
        if not own: kw.update(use_selected_to_active=True, cage_extrusion=extr, max_ray_distance=far)
        if k == 'nrm': kw.update(type='NORMAL', normal_space='OBJECT', normal_r='POS_X', normal_g='POS_Z', normal_b='NEG_Y')
        else: kw.update(type='AO' if k == 'ao' else 'EMIT')
        bpy.ops.object.bake(**kw); a = np.zeros(size * size * 4, F); im.pixels.foreach_get(a); R[k] = a.reshape(size, size, 4)[::-1, :, :3].copy(); bpy.data.images.remove(im); log('cuisson', low.name, k)
    return R
def webp(a, q): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, use_sharp_yuv=True); return b.getvalue()
def images(R, half=True, q=(84, 90, 82)):
    """Trois images : couleur (occlusion pré-mêlée en partie), normales, matière (occlusion, brillance, métal ou lueur)."""
    ao = R['ao'].mean(2, keepdims=True); ao = ao / max(1e-3, np.percentile(ao, 99.5)); ao = np.clip(ao, 0, 1); g, me, em = R['orm'][..., 0], R['orm'][..., 1], R['orm'][..., 2]; b = np.where(em > 0.05, 0.55 + 0.45 * np.clip(em, 0, 1), np.clip(me, 0, 1) * 0.45); o = np.stack([ao[..., 0], g, b], 2)
    if half: h = o.shape[0] // 2; o = o.reshape(h, 2, h, 2, 3).mean((1, 3))
    return [webp(R['col'], q[0]), webp(R['nrm'], q[1]), webp(o, q[2])]

def corners(o):
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); vi = np.zeros(nl, np.int32); me.loops.foreach_get('vertex_index', vi); uv = np.zeros(nl * 2, F); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); co = np.zeros(len(me.vertices) * 3, F); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3).astype(float) @ YUP; tr = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tr); return co, vi, uv, tr
def order(ix, nv):
    """Réordonne triangles et sommets pour la mémoire de la carte graphique et la compression (parcours par voisinage)."""
    t = ix.reshape(-1, 3); adj = [[] for _ in range(nv)]
    for i, q in enumerate(t):
        for a in q: adj[a].append(i)
    done = np.zeros(len(t), bool); out = []; from collections import deque
    for s in range(len(t)):
        if done[s]: continue
        Q = deque([s]); done[s] = True
        while Q:
            i = Q.popleft(); out.append(i)
            for a in t[i]:
                for j in adj[a]:
                    if not done[j]: done[j] = True; Q.append(j)
    t = t[out]; mp = np.full(nv, -1); k = 0
    for a in t.ravel():
        if mp[a] < 0: mp[a] = k; k += 1
    return mp[t].ravel(), mp
def geometry(o, weights=None, extra=None):
    """Sommets uniques (position + dépliage), quantifiés sur 16 bits, os et poids sur 8 bits."""
    co, vi, uv, tr = corners(o); key = np.stack([vi, np.round(uv[:, 0] * 16383).astype(int), np.round(uv[:, 1] * 16383).astype(int)], 1); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); ix, mp = order(inv[tr], len(u)); inv2 = np.argsort(mp); u = u[inv2]; p = co[u[:, 0]]; lo, hi = p.min(0), p.max(0); sc = np.maximum(hi - lo, 1e-6)
    g = dict(name=o.name, nv=len(u), ni=len(ix), lo=lo.round(5).tolist(), sc=sc.round(5).tolist()); B = [np.round((p - lo) / sc * 65535).astype('<u2'), np.round(np.stack([u[:, 1], 16383 - u[:, 2]], 1) / 16383 * 65535).astype('<u2')]
    if weights is not None: w = weights(p, u[:, 0]); t = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, t, 1); q = q / q.sum(1, keepdims=True); q8 = np.round(q * 255).astype(int); q8[:, 0] += 255 - q8.sum(1); B += [t.astype(np.uint8), q8.astype(np.uint8)]; g['skin'] = 1
    if extra is not None: e = extra(u[:, 0], p); B.append(e); g['extra'] = int(e.shape[1])
    g['bytes'] = [int(b.shape[1]) * b.itemsize for b in B]; return g, B, ix
def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1)
def pack(path, parts, sets):
    """Fichier unique : entête JSON, géométrie en plans d'octets différenciés puis compressée, images WebP telles quelles."""
    head = dict(m=[], i=[]); geo = []
    for g, B, ix in parts:
        head['m'].append(g)
        for b in B: q = planes(b).T; geo.append(np.diff(q.astype(np.int16), axis=1, prepend=0).astype(np.uint8).tobytes())
        d = np.diff(ix.astype(np.int64), prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1).astype('<u4'); geo.append(planes(z[:, None]).T[:3].tobytes())
    z = zlib.compress(b''.join(geo), 9); head['g'] = len(z); im = b''
    for name, l in sets: head['i'].append([name, [len(x) for x in l]]); im += b''.join(l)
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(b'LRS1' + len(h).to_bytes(4, 'little') + h + z + im); log(path.split('/')[-1], round((8 + len(h) + len(z) + len(im)) / 1024), 'Ko ; géométrie', round(len(z) / 1024), 'Ko ;', sum(g['ni'] // 3 for g, _, _ in parts), 'triangles')

def preview(path, objs, R, cam, tgt, res=(700, 900), fov=35, samples=24):
    """Rendu de contrôle du maillage léger avec ses textures cuites."""
    s = bpy.context.scene; m = bpy.data.materials.new('vue'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; n = R['col'].shape[0]
    def img(k, a): im = bpy.data.images.new('v' + k, a.shape[1], a.shape[0], alpha=False, float_buffer=True, is_data=True); q = np.ones(a.shape[:2] + (4,), F); q[..., :3] = a[::-1]; im.pixels.foreach_set(q.ravel()); t = N.new('ShaderNodeTexImage'); t.image = im; return t
    c = img('c', np.clip(R['col'], 0, 1) ** 2.2 * R['ao']); L.new(c.outputs[0], b.inputs['Base Color']); o = img('o', R['orm']); sp = N.new('ShaderNodeSeparateColor'); L.new(o.outputs[0], sp.inputs[0]); inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 0.95; L.new(sp.outputs[0], inv.inputs[1]); L.new(inv.outputs[0], b.inputs['Roughness']); L.new(sp.outputs[1], b.inputs['Metallic']); L.new(c.outputs[0], b.inputs['Emission Color']); e = N.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = 6; L.new(sp.outputs[2], e.inputs[0]); L.new(e.outputs[0], b.inputs['Emission Strength'])
    nn = R['nrm'] * 2 - 1; nb = np.stack([nn[..., 0], -nn[..., 2], nn[..., 1]], 2) * 0.5 + 0.5; nt = img('n', nb); nm = N.new('ShaderNodeNormalMap'); nm.space = 'OBJECT'; L.new(nt.outputs[0], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal'])
    for x in bpy.data.objects: x.hide_render = x not in objs
    for x in objs: x.data.materials.clear(); x.data.materials.append(m)
    C = lambda p: Vector((p[0], -p[2], p[1])); made = []
    for p, col, w, sz in [((1.8, 3, 3), (1, .92, .85), 160, 1.2), ((-2.5, 1.8, -1.6), (1, .3, .1), 230, .8), ((2.6, 1.6, -1.6), (.25, .5, 1), 230, .8)]:
        l = bpy.data.lights.new('l', 'AREA'); l.energy = w; l.color = col; l.size = sz; x = bpy.data.objects.new('l', l); x.location = C(p) + C(tgt) * 0.5; x.rotation_euler = (C(tgt) - x.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(x); made.append(x)
    k = bpy.data.cameras.new('k'); k.angle = math.radians(fov); x = bpy.data.objects.new('k', k); x.location = C(cam); x.rotation_euler = (C(tgt) - C(cam)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(x); s.camera = x; made.append(x); s.render.resolution_x, s.render.resolution_y = res; s.cycles.samples = samples; s.cycles.use_denoising = True; s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.03, .03, .045, 1); s.render.filepath = path
    try: bpy.ops.render.render(write_still=True)
    except RuntimeError: s.cycles.use_denoising = False; bpy.ops.render.render(write_still=True)
    for x in made: bpy.data.objects.remove(x)
    log('aperçu', path.split('/')[-1])

def save(path, objs, sets, extra=()):
    """Fichier .blend de travail : maillages du jeu, matière branchée et images empaquetées (les sculptures fines se régénèrent)."""
    import tempfile; s = bpy.context.scene; tmp = tempfile.mkdtemp(); keep = set(objs) | set(extra)
    for x in list(bpy.data.objects):
        if x not in keep: bpy.data.objects.remove(x)
    for name, l in sets:
        m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; T = []
        for k, data in zip(('couleur', 'normales', 'matiere'), l):
            f = os.path.join(tmp, f'{name}-{k}.webp'); open(f, 'wb').write(data); im = bpy.data.images.load(f); im.name = f'{name}-{k}'; im.colorspace_settings.name = 'sRGB' if k == 'couleur' else 'Non-Color'; im.pack(); t = N.new('ShaderNodeTexImage'); t.image = im; t.location = (-900, 300 - len(T) * 300); T.append(t)
        def math_(op, a, v): n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = True; n.inputs[1].default_value = v; L.new(a, n.inputs[0]); return n.outputs[0]
        L.new(T[0].outputs[0], b.inputs['Base Color']); sp = N.new('ShaderNodeSeparateColor'); L.new(T[2].outputs[0], sp.inputs[0]); inv = N.new('ShaderNodeInvert'); L.new(sp.outputs[1], inv.inputs['Color']); L.new(inv.outputs[0], b.inputs['Roughness'])
        me = N.new('ShaderNodeMath'); me.operation = 'MULTIPLY'; L.new(math_('MULTIPLY', sp.outputs[2], 2.22), me.inputs[0]); L.new(math_('LESS_THAN', sp.outputs[2], 0.5), me.inputs[1]); L.new(me.outputs[0], b.inputs['Metallic']); L.new(T[0].outputs[0], b.inputs['Emission Color']); e = N.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = 12; L.new(math_('SUBTRACT', sp.outputs[2], 0.55), e.inputs[0]); L.new(e.outputs[0], b.inputs['Emission Strength'])
        # normales du jeu (y vers le haut) → repère de Blender (z vers le haut)
        se = N.new('ShaderNodeSeparateColor'); co = N.new('ShaderNodeCombineColor'); L.new(T[1].outputs[0], se.inputs[0]); i2 = N.new('ShaderNodeMath'); i2.operation = 'SUBTRACT'; i2.inputs[0].default_value = 1; L.new(se.outputs[2], i2.inputs[1]); L.new(se.outputs[0], co.inputs[0]); L.new(i2.outputs[0], co.inputs[1]); L.new(se.outputs[1], co.inputs[2]); nm = N.new('ShaderNodeNormalMap'); nm.space = 'OBJECT'; L.new(co.outputs[0], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal'])
        for x in objs:
            if x.type == 'MESH' and (len(sets) == 1 or x.get('planche') == name): x.data.materials.clear(); x.data.materials.append(m)
    for x in objs:
        for a in [a.name for a in x.data.attributes if a.name in ('col', 'orm', 'gr', 'wear', 'part', 'piece')] if x.type == 'MESH' else []: x.data.attributes.remove(x.data.attributes[a])
        x.hide_render = False
    bpy.ops.outliner.orphans_purge(do_recursive=True); os.makedirs(os.path.dirname(path), exist_ok=True); s.render.resolution_x, s.render.resolution_y = 1280, 1280; s.cycles.samples = 64; bpy.ops.wm.save_as_mainfile(filepath=path, compress=True, copy=True); log('enregistré', os.path.basename(path), os.path.getsize(path) // 1024, 'Ko')
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fichiers')

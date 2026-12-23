# Rendus de présentation : vignettes détourées de la loge et contrôles, à partir des textures cuites.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
def matiere(R):
    """Matière Blender branchée sur les images cuites d'un modèle."""
    m = bpy.data.materials.new('vue'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    def img(k, a): im = bpy.data.images.new('v' + k, a.shape[1], a.shape[0], alpha=False, float_buffer=True, is_data=True); q = np.ones(a.shape[:2] + (4,), F); q[..., :3] = a[::-1]; im.pixels.foreach_set(q.ravel()); t = N.new('ShaderNodeTexImage'); t.image = im; return t
    def op(k, v, a): e = N.new('ShaderNodeMath'); e.operation = k; e.inputs[0].default_value = v; e.inputs[1].default_value = v; L.new(a, e.inputs[1 if k == 'SUBTRACT' else 0]); return e.outputs[0]
    c = img('c', np.clip(R['col'], 0, 1) ** 2.2 * R['ao']); L.new(c.outputs[0], b.inputs['Base Color']); o = img('o', R['orm']); sp = N.new('ShaderNodeSeparateColor'); L.new(o.outputs[0], sp.inputs[0]); L.new(op('SUBTRACT', 0.95, sp.outputs[0]), b.inputs['Roughness']); L.new(sp.outputs[1], b.inputs['Metallic']); L.new(c.outputs[0], b.inputs['Emission Color']); L.new(op('MULTIPLY', 6, sp.outputs[2]), b.inputs['Emission Strength'])
    nn = R['nrm'] * 2 - 1; nt = img('n', np.stack([nn[..., 0], -nn[..., 2], nn[..., 1]], 2) * 0.5 + 0.5); nm = N.new('ShaderNodeNormalMap'); nm.space = 'OBJECT'; L.new(nt.outputs[0], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal']); return m
def rendu(path, pairs, cam, tgt, res=(700, 420), fov=35, samples=24, clair=False, roll=0.0, teinte=((1, .3, .1), (.25, .5, 1)), q=82):
    """pairs : [(objet, matière)] ; clair : fond transparent, enregistré en WebP."""
    s = bpy.context.scene; C = lambda p: Vector((p[0], -p[2], p[1])); made = []; shown = {o for o, _ in pairs}
    for x in bpy.data.objects: x.hide_render = x not in shown
    for o, m in pairs: o.data.materials.clear(); o.data.materials.append(m)
    d = (C(cam) - C(tgt)).length
    for p, col, w, sz in [((.55, .8, .9), (1, .94, .88), 26, .5), ((-.8, .35, -.45), teinte[0], 34, .4), ((.8, .3, -.45), teinte[1], 34, .4), ((-.6, .1, .8), (.9, .92, 1), 7, .7)]:
        l = bpy.data.lights.new('l', 'AREA'); l.energy = w * d * d; l.color = col; l.size = sz * d; x = bpy.data.objects.new('l', l); x.location = C(tgt) + C(p) * d; x.rotation_euler = (C(tgt) - x.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(x); made.append(x)
    k = bpy.data.cameras.new('k'); k.angle = math.radians(fov); x = bpy.data.objects.new('k', k); x.location = C(cam); x.rotation_euler = ((C(tgt) - C(cam)).to_track_quat('-Z', 'Y') @ __import__('mathutils').Quaternion((0, 0, 1), roll)).to_euler(); s.collection.objects.link(x); s.camera = x; made.append(x)
    s.render.resolution_x, s.render.resolution_y = res; s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.film_transparent = clair; s.world.use_nodes = True; bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.10, .10, .13, 1) if clair else (.03, .03, .045, 1); bg.inputs[1].default_value = 1
    f = path if not path.endswith('.webp') else path[:-5] + '.png'; s.render.filepath = f; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if clair else 'RGB'
    try: bpy.ops.render.render(write_still=True)
    except RuntimeError: s.cycles.use_denoising = False; bpy.ops.render.render(write_still=True)
    if f != path: Image.open(f).save(path, 'WEBP', quality=q, method=6); os.remove(f)
    for x in made: bpy.data.objects.remove(x)
    s.render.film_transparent = False; log('rendu', path.split('/')[-1])

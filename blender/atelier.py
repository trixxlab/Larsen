# Modelage « dur » : assemblage de pièces (tubes, profils tournés, plaques, sangles) dans un même maillage coloré.
from forge import *; from sculpt import unit, frame, euler, v3
import bpy, bmesh, math
class M(Mat): pass
STEEL = Mat(0x8d949e, g=0.78, m=0.9, wear=0.6, wc=0xe8eef6); CHROME = Mat(0xc9ced6, g=0.95, m=1.0, wear=0.2, wc=0xffffff); IRON = Mat(0x35373d, g=0.6, m=0.8, wear=0.9, wc=0xa4aab4); BLACK = Mat(0x121115, g=0.42, wear=0.5, wc=0x55525c); RUBBER = Mat(0x0c0b0d, g=0.2); BRASS = Mat(0xb98534, g=0.85, m=0.95, wear=0.6, wc=0xffd98a); GOLD = Mat(0xd6a340, g=0.9, m=1.0, wear=0.4, wc=0xffe6a0); WOOD = Mat(0x5b3a22, g=0.35, wear=0.4, wc=0x94683e); CLOTHG = Mat(0x1d1b20, g=0.1); WHITE = Mat(0xe9e4d8, g=0.35)
def glow(c, e=1.0): return Mat(c, g=0.6, e=e)
def lin(hexa): return hx(hexa)

class Kit:
    def __init__(s): s.v, s.f, s.col, s.orm, s.wear, s.gr, s.n, s.T = [], [], [], [], [], [], 0, [np.eye(4)]
    def push(s, p=(0, 0, 0), R=None, sc=1): m = np.eye(4); m[:3, :3] = (np.eye(3) if R is None else R) @ np.diag(np.ones(3) * sc); m[:3, 3] = p; s.T.append(s.T[-1] @ m); return s
    def pop(s): s.T.pop(); return s
    def add(s, v, f, m, p=(0, 0, 0), R=None, sc=1):
        v = np.asarray(v, float) * np.asarray(sc); v = (v @ np.asarray(R).T if R is not None else v) + np.asarray(p, float); t = s.T[-1]; v = v @ t[:3, :3].T + t[:3, 3]; k = len(v); s.v.append(v); flip = np.linalg.det(t[:3, :3]) * np.prod(np.broadcast_to(sc, 3)) < 0
        s.f += [tuple(i + s.n for i in (q[::-1] if flip else q)) for q in f]; s.col.append(np.tile(m.c, (k, 1))); s.orm.append(np.tile([m.g, m.m, m.e], (k, 1))); s.wear.append(np.tile([*m.wc, m.wear], (k, 1))); s.gr.append(np.tile([m.grain, m.scale / 400, 0], (k, 1))); s.n += k; return s
    # --- pièces ---
    def box(s, c, h, m, R=None, b=0.0, taper=1.0):
        h = np.asarray(h, float)
        if b <= 0:
            V = [(x * h[0] * (taper if y > 0 else 1), y * h[1], z * h[2] * (taper if y > 0 else 1)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; Fc = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; return s.add(V, Fc, m, c, R)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); [setattr(v, 'co', Vector((v.co.x * h[0] * (taper if v.co.y > 0 else 1), v.co.y * h[1], v.co.z * h[2]))) for v in bm.verts]; bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=1, affect='EDGES', profile=0.5); return s.bm(bm, m, c, R)
    def bm(s, bm, m, c=(0, 0, 0), R=None, sc=1): bm.verts.index_update(); V = [tuple(v.co) for v in bm.verts]; Fc = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); return s.add(V, Fc, m, c, R, sc)
    def lathe(s, pts, m, c=(0, 0, 0), R=None, n=20, a0=0.0, a1=2 * math.pi, sc=1):
        """Profil (rayon, hauteur) tourné autour de y, du bas vers le haut, extérieur à droite."""
        full = abs(a1 - a0 - 2 * math.pi) < 1e-6; k = n if full else n + 1; V, Fc, rows = [], [], []
        for r, y in pts:
            if r < 1e-6: rows.append([len(V)] * k); V.append((0, y, 0)); continue
            rows.append(list(range(len(V), len(V) + k))); V += [(r * math.sin(a0 + (a1 - a0) * i / n), y, r * math.cos(a0 + (a1 - a0) * i / n)) for i in range(k)]
        for a, b in zip(rows[:-1], rows[1:]):
            for i in range(n):
                j = (i + 1) % k; q = [a[i], a[j], b[j], b[i]]; q = [x for t, x in enumerate(q) if x != q[t - 1]]
                if len(q) > 2: Fc.append(tuple(q))
        return s.add(V, Fc, m, c, R, sc)
    def cyl(s, a, b, r, m, r2=None, n=12, cap=True, bev=0.0):
        a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); y = unit(b - a); t = v3(1, 0, 0) if abs(y[0]) < 0.8 else v3(0, 0, 1); x = unit(np.cross(y, t)); R = np.stack([x, y, np.cross(x, y)], 1); r2 = r if r2 is None else r2; P = [(r, 0), (r2, L)]
        if bev: P = [(r - bev, 0), (r, bev), (r2, L - bev), (r2 - bev, L)]
        if cap: P = [(0, 0)] + P + [(0, L)]
        return s.lathe(P, m, a, R, n)
    def tube(s, pts, r, m, n=8, closed=False, r1=None, cap=True):
        P = [np.asarray(p, float) for p in pts]; k = len(P); V, Fc = [], []; prev = None; r1 = r if r1 is None else r1
        for i in range(k):
            d = unit((P[(i + 1) % k] if closed or i + 1 < k else P[i]) - (P[i - 1] if closed or i else P[i])); u = np.cross(d, (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0)) if prev is None else prev - d * np.dot(prev, d); u = unit(u); prev = u; w = np.cross(d, u); q = r + (r1 - r) * i / max(1, k - 1)
            V += [P[i] + (u * math.cos(a) + w * math.sin(a)) * q for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
        for i in range(k if closed else k - 1):
            for j in range(n): a, b = i * n, ((i + 1) % k) * n; Fc.append((a + j, a + (j + 1) % n, b + (j + 1) % n, b + j))
        if cap and not closed: Fc += [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))]
        return s.add(V, Fc, m)
    def torus(s, c, r, t, m, R=None, n=24, k=8): return s.tube([np.asarray(c) + (np.eye(3) if R is None else R) @ v3(r * math.sin(a), 0, r * math.cos(a)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)], t, m, k, True)
    def plate(s, pts, z0, z1, m, c=(0, 0, 0), R=None, ch=0.0, chz=0.0, back=0.0, side=None):
        """Plaque découpée dans le plan xy, avec un large biseau taillé sur la face avant (ch : largeur, chz : profondeur)."""
        P = np.asarray(pts, float); area = 0.5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]); P = P if area > 0 else P[::-1]; n = len(P); e = np.roll(P, -1, 0) - P; nr = np.stack([e[:, 1], -e[:, 0]], 1) / (np.linalg.norm(e, axis=1, keepdims=True) + 1e-9); a = np.roll(nr, 1, 0); bi = a + nr; bi /= np.maximum((bi * nr).sum(1, keepdims=True), 0.35)
        bn = -bi / np.linalg.norm(bi, axis=1, keepdims=True); lim = np.full(n, 9.0)  # place disponible vers l'intérieur : les pointes gardent un biseau fin
        for i in range(n):
            A, E2 = P, e; den = bn[i, 0] * E2[:, 1] - bn[i, 1] * E2[:, 0]; w = A - P[i]; t = (w[:, 0] * E2[:, 1] - w[:, 1] * E2[:, 0]) / np.where(np.abs(den) < 1e-9, 1e-9, den); u = (w[:, 0] * bn[i, 1] - w[:, 1] * bn[i, 0]) / np.where(np.abs(den) < 1e-9, 1e-9, den); ok = (t > 1e-6) & (u >= 0) & (u <= 1); ok[i] = ok[i - 1] = False; lim[i] = t[ok].min() if ok.any() else 9.0
        for i in range(n):
            if (a[i] * nr[i]).sum() < 0.2: lim[i] = min(lim[i], min(np.linalg.norm(e[i]), np.linalg.norm(e[i - 1])) * 0.8)
        lim = np.minimum(lim, np.minimum(np.roll(lim, 1) + np.linalg.norm(np.roll(e, 1, 0), axis=1) * 0.8, np.roll(lim, -1) + np.linalg.norm(e, axis=1) * 0.8))
        def ring(d, z): Q = P - bi * np.minimum(d, lim * 0.34)[:, None]; return [(x, y, z) for x, y in Q]
        L = [ring(back, z0), ring(0, z0 + back)] if back else [ring(0, z0)]; L += [ring(0, z1 - chz), ring(ch, z1)] if ch else [ring(0, z1)]; V = [v for r in L for v in r]; Fc = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(L) - 1) for j in range(n)]; Fc += [tuple(range(n))[::-1], tuple(range((len(L) - 1) * n, len(L) * n))]; return s.add(V, Fc, m, c, R)
    def ball(s, c, r, m, n=10, sc=1, R=None): return s.lathe([(0, -r)] + [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, n // 2 + 1)[1:-1]] + [(0, r)], m, c, R, n, sc=sc)
    def bolts(s, pts, d, r, m, h=0.5):
        for p in pts: d = unit(d); s.lathe([(r, 0), (r * 0.8, r * h * 0.8), (0, r * h)], m, p, frame(d, (0, 0, 0), (0.31, 0.2, 0.93) if abs(d[2]) < 0.9 else (0.2, 0.95, 0.1)), 7)
        return s
    def build(s, name, smooth=38):
        v, col, orm, w, gr = (np.concatenate(x) for x in (s.v, s.col, s.orm, s.wear, s.gr)); o = mesh(name, v, s.f, col, orm); me = o.data; put(me, 'gr', gr); a = me.color_attributes.new('wear', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', w.astype(F).ravel()); modify(o, 'TRIANGULATE', min_vertices=5); only(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth)); return o
def spline(pts, k=6):
    """Contour fermé lissé ; un point (x, y, 1) reste une pointe vive."""
    n = len(pts); out = []; P = [np.array(p[:2], float) for p in pts]; S = [len(p) > 2 and p[2] for p in pts]
    for i in range(n):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]; t0 = (c - b) * 0.9 if S[i] else (c - a) * 0.5; t1 = (c - b) * 0.9 if S[(i + 1) % n] else (d - b) * 0.5
        for q in range(k): t = q / k; out.append((2 * t ** 3 - 3 * t ** 2 + 1) * b + (t ** 3 - 2 * t ** 2 + t) * t0 + (-2 * t ** 3 + 3 * t ** 2) * c + (t ** 3 - t ** 2) * t1)
    return out
def atlas(objs, name, size, angle=66, margin=0.003, scale=None, bevel=0.004, ao=48, aod=0.5, spread=None, quality=(84, 88, 80)):
    """Déplie plusieurs objets dans une même planche, cuit, puis rend les objets séparés et leurs images."""
    keep = [(o.name, len(o.data.vertices)) for o in objs]
    for i, o in enumerate(objs): a = o.data.attributes.new('part', 'INT', 'POINT'); a.data.foreach_set('value', np.full(len(o.data.vertices), i, np.int32))
    if spread: # écarte les objets pendant la cuisson pour qu'ils ne s'ombrent pas entre eux
        for i, o in enumerate(objs): o.data.transform(Matrix.Translation((i * spread, 0, 0)))
    w = join(objs, name); unwrap(w, angle, margin, scale); log(name, 'déplié', ntri(w), 'triangles'); R = bake(w, [], size, bevel=bevel, ao=ao, aod=aod, margin=6); return w, R, keep
def split(w, keep, spread=None):
    out = []
    for i, (n, _) in enumerate(keep):
        o = w.copy(); o.data = w.data.copy(); bpy.context.scene.collection.objects.link(o); a = np.zeros(len(o.data.vertices), np.int32); o.data.attributes['part'].data.foreach_get('value', a); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[int(k)] for k in np.flatnonzero(a != i)], context='VERTS'); bm.to_mesh(o.data); bm.free(); o.name = n
        if spread: o.data.transform(Matrix.Translation((-i * spread, 0, 0)))
        out.append(o)
    return out

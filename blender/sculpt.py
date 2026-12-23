# Sculpture par champs de distance : on ajoute, soude, creuse et habille des volumes, puis on en tire une peau.
# Repère du jeu : x à droite de l'écran, y en haut, z vers le public. Unité : mètre.
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, label, distance_transform_edt
F = np.float32
v3 = lambda *a: np.array(a, dtype=np.float64)
unit = lambda a: np.asarray(a, float) / (np.linalg.norm(a) + 1e-12)

def euler(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def frame(a, b, pole):
    """Repère d'un os : y de b vers a, z tourné vers pole (même convention que le jeu)."""
    y = unit(np.subtract(a, b)); z = unit(np.asarray(pole, float) - y * np.dot(pole, y)); return np.stack([np.cross(y, z), y, z], 1)

# --- volumes : (centre, demi-boîte, matrice, fonction locale) ---
class P:
    def __init__(s, f, half, c=(0, 0, 0), R=None): s.f, s.half, s.c, s.R = f, np.asarray(half, float), np.asarray(c, float), (np.eye(3) if R is None else np.asarray(R, float))
    def at(s, M, o=(0, 0, 0)): return P(s.f, s.half, np.asarray(M) @ s.c + np.asarray(o), np.asarray(M) @ s.R)
    def box(s): e = np.abs(s.R) @ s.half; return s.c - e, s.c + e
    def __call__(s, X, Y, Z):
        x, y, z = X - F(s.c[0]), Y - F(s.c[1]), Z - F(s.c[2])
        if not np.allclose(s.R, np.eye(3)): r = s.R.astype(F); x, y, z = r[0, 0] * x + r[1, 0] * y + r[2, 0] * z, r[0, 1] * x + r[1, 1] * y + r[2, 1] * z, r[0, 2] * x + r[1, 2] * y + r[2, 2] * z
        return s.f(x, y, z)
    # combinaisons de régions
    def __and__(s, o): return Q(s, o, max)
    def __or__(s, o): return Q(s, o, min)
    def __sub__(s, o): return Q(s, o, 'sub')
class Q(P):
    def __init__(s, a, b, op): s.a, s.b, s.op = a, b, op
    def at(s, M, o=(0, 0, 0)): return Q(s.a.at(M, o), s.b.at(M, o), s.op)
    def box(s):
        (a, b), (c, d) = s.a.box(), s.b.box()
        return (a, b) if s.op == 'sub' else (np.maximum(a, c), np.minimum(b, d)) if s.op is max else (np.minimum(a, c), np.maximum(b, d))
    def __call__(s, X, Y, Z): u, v = s.a(X, Y, Z), s.b(X, Y, Z); return np.maximum(u, -v) if s.op == 'sub' else np.maximum(u, v) if s.op is max else np.minimum(u, v)
BIG = 9.0
def ell(c, r, R=None):
    r = np.asarray(r, float)
    def f(x, y, z): k0 = np.sqrt((x / F(r[0])) ** 2 + (y / F(r[1])) ** 2 + (z / F(r[2])) ** 2); k1 = np.sqrt((x / F(r[0] ** 2)) ** 2 + (y / F(r[1] ** 2)) ** 2 + (z / F(r[2] ** 2)) ** 2); return k0 * (k0 - 1) / (k1 + F(1e-6))
    return P(f, r, c, R)
ball = lambda c, r: ell(c, (r, r, r))
def box(c, h, r=0.0, R=None):
    h = np.asarray(h, float)
    def f(x, y, z): a, b, d = np.abs(x) - F(h[0] - r), np.abs(y) - F(h[1] - r), np.abs(z) - F(h[2] - r); return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2 + np.maximum(d, 0) ** 2) + np.minimum(np.maximum(a, np.maximum(b, d)), 0) - F(r)
    return P(f, h, c, R)
def cap(a, b, ra, rb=None):
    """Cône arrondi entre deux points."""
    a, b = np.asarray(a, float), np.asarray(b, float); rb = ra if rb is None else rb; L = np.linalg.norm(b - a) + 1e-9; y = (b - a) / L; t = v3(1, 0, 0) if abs(y[0]) < 0.8 else v3(0, 0, 1); x = unit(np.cross(y, t)); R = np.stack([x, y, np.cross(x, y)], 1); m = max(ra, rb)
    def f(x, y, z): q = np.clip((y + F(L / 2)) / F(L), 0, 1); return np.sqrt(x * x + (y + F(L / 2) - q * F(L)) ** 2 + z * z) - (F(ra) + q * F(rb - ra))
    return P(f, (m, L / 2 + m, m), (a + b) / 2, R)
def cyl(c, r, h, R=None, e=0.0, r2=None):
    r2 = r if r2 is None else r2
    def f(x, y, z): q = np.clip((y + F(h)) / F(2 * h), 0, 1); a = np.sqrt(x * x + z * z) - (F(r - e) + q * F(r2 - r)); b = np.abs(y) - F(h - e); return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - F(e)
    m = max(r, r2); return P(f, (m, h, m), c, R)
def torus(c, r, t, R=None, sq=1.0): return P(lambda x, y, z: np.sqrt((np.sqrt(x * x + z * z) - F(r)) ** 2 + (y / F(sq)) ** 2) - F(t), (r + t, t * max(sq, 1), r + t), c, R)
def slab(axis, lo, hi):
    c = np.zeros(3); h = np.full(3, BIG); c[axis] = (lo + hi) / 2; h[axis] = (hi - lo) / 2; H = F(h[axis]); return P(lambda *p: np.abs(p[axis]) - H, h, c)
def half(p, n):
    """Demi-espace : intérieur du côté opposé à n."""
    n = unit(n); return P(lambda x, y, z: x * F(n[0]) + y * F(n[1]) + z * F(n[2]), (BIG,) * 3, p)
def fn(f, lo, hi): lo, hi = np.asarray(lo, float), np.asarray(hi, float); c = (lo + hi) / 2; return P(lambda x, y, z: f(x + F(c[0]), y + F(c[1]), z + F(c[2])), (hi - lo) / 2, c)

# bruit de valeur 3D rapide (table périodique interpolée)
_T = gaussian_filter(np.random.default_rng(7).standard_normal((48, 48, 48)), 0.9, mode='wrap').astype(F); _T /= _T.std()
def noise(x, y, z, f=10.0, o=1):
    x, y, z = np.broadcast_arrays(x, y, z); s = 0; a = 1
    for i in range(o): s = s + a * map_coordinates(_T, [np.mod(x * F(f) + 11.3 * i, 48), np.mod(y * F(f) + 5.7 * i, 48), np.mod(z * F(f) + 23.1 * i, 48)], order=1, mode='grid-wrap', output=F); a *= 0.5; f *= 2.03
    return s
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / F(k); return np.minimum(a, b) - h * h * F(k * 0.25)
def smax(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / F(k); return np.maximum(a, b) + h * h * F(k * 0.25)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

class Sculpt:
    def __init__(s, lo, hi, h):
        s.lo, s.h = np.asarray(lo, float), h; s.n = np.ceil((np.asarray(hi, float) - s.lo) / h).astype(int) + 1; s.D = np.full(s.n, F(0.12)); s.M = np.zeros(s.n, np.uint8)
        s.ax = [(s.lo[i] + np.arange(s.n[i]) * h).astype(F) for i in range(3)]; s.keep = {}; s.sep = {}
    def tissu(s, name, lo, hi):
        """Pièce de vêtement sculptée à part (jamais soudée au corps), sur la même grille."""
        if name in s.sep: return s.sep[name]
        i0 = np.clip(np.floor((np.asarray(lo, float) - s.lo) / s.h).astype(int), 0, s.n - 2); i1 = np.clip(np.ceil((np.asarray(hi, float) - s.lo) / s.h).astype(int) + 1, i0 + 2, s.n); T = Sculpt(s.lo + i0 * s.h, s.lo + (i1 - 1) * s.h, s.h); T.lo = s.lo + i0 * s.h; T.n = i1 - i0; T.D = np.full(T.n, F(0.12)); T.M = np.zeros(T.n, np.uint8); T.ax = [s.ax[k][i0[k]:i1[k]] for k in range(3)]; T.bloc = tuple(slice(a, b) for a, b in zip(i0, i1)); s.sep[name] = T; return T
    def reunis(s, name='taille'):
        """Garde la silhouette corps + vêtements, pour poser une ceinture par-dessus."""
        K = s.D.copy()
        for T in s.sep.values(): K[T.bloc] = np.minimum(K[T.bloc], T.D)
        s.keep[name] = K; return s
    def cut_out(s, p, m):
        a, b = p.box(); i0 = np.clip(np.floor((a - m - s.lo) / s.h).astype(int), 0, s.n); i1 = np.clip(np.ceil((b + m - s.lo) / s.h).astype(int) + 1, 0, s.n)
        if (i1 <= i0).any(): return None, None
        q = tuple(slice(x, y) for x, y in zip(i0, i1)); return q, (s.ax[0][q[0]][:, None, None], s.ax[1][q[1]][None, :, None], s.ax[2][q[2]][None, None, :])
    def add(s, p, mat, k=0.0, m=0.03):
        q, g = s.cut_out(p, max(m, k * 1.2))
        if q is None: return s
        d = np.broadcast_to(p(*g), s.D[q].shape).astype(F); o = s.D[q]; s.M[q] = np.where(d < o, np.uint8(mat), s.M[q]); s.D[q] = smin(o, d, k) if k > 0 else np.minimum(o, d); return s
    def cut(s, p, k=0.0, mat=None):
        q, g = s.cut_out(p, max(0.03, k * 1.2))
        if q is None: return s
        d = -np.broadcast_to(p(*g), s.D[q].shape).astype(F); o = s.D[q]
        if mat is not None: s.M[q] = np.where(d > o - F(s.h), np.uint8(mat), s.M[q])
        s.D[q] = smax(o, d, k) if k > 0 else np.maximum(o, d); return s
    def save(s, name): s.keep[name] = s.D.copy(); return s
    def wrap(s, region, t, mat, base=None, k=0.004, ku=0.0, disp=None):
        """Habille la surface d'une couche d'épaisseur t, limitée à une région : vêtements, ceintures, cols."""
        q, g = s.cut_out(region, 0.03)
        if q is None: return s
        B = s.D if base is None else s.keep[base]; r = np.broadcast_to(region(*g), s.D[q].shape).astype(F); th = F(t) if disp is None else F(t) + disp(*g); d = smax(B[q] - th, r, k); o = s.D[q]
        s.M[q] = np.where(d < o, np.uint8(mat), s.M[q]); s.D[q] = smin(o, d, ku) if ku > 0 else np.minimum(o, d); return s
    def semelle(s, region, bas, haut, t, mat, base, talon=None, creux=None):
        """Semelle : contour de la chaussure au ras de la tige (instantané base), élargi de t et tiré droit de bas à haut ; creux : cambrure entre talon et avant-pied."""
        q, g = s.cut_out(region, 0.01)
        if q is None: return s
        iy = int(np.clip(round((haut + 0.006 - s.lo[1]) / s.h), 0, s.n[1] - 1)); C = s.keep[base][q[0], iy, q[2]][:, None, :]; y = g[1]; r = np.broadcast_to(region(*g), s.D[q].shape).astype(F)
        gorge = F(0.0035) * np.exp(-((y - F(haut - 0.008)) / F(0.0022)) ** 2); d = np.maximum(smax(C - F(t) + gorge, np.maximum(y - F(haut), F(bas) - y), 0.005), r)
        if creux is not None: d = smax(d, -np.broadcast_to(creux(*g), d.shape).astype(F), 0.004)
        o = s.D[q]; s.M[q] = np.where(d < o, np.uint8(mat), s.M[q]); s.D[q] = np.minimum(o, d.astype(F)); return s
    def push(s, region, amt, soft=0.01, only=None):
        """Déplace la surface (amt > 0 : relief) dans une région aux bords fondus ; amt : nombre ou fonction."""
        q, g = s.cut_out(region, soft + 0.01)
        if q is None: return s
        w = step(soft, -soft, np.broadcast_to(region(*g), s.D[q].shape)); a = amt(*g) if callable(amt) else F(amt)
        if only is not None: w = w * np.isin(s.M[q], only)
        s.D[q] = s.D[q] - (w * a).astype(F); return s
    def paint(s, region, mat, only=None, deep=0.03):
        q, g = s.cut_out(region, 0.0)
        if q is None: return s
        w = (np.broadcast_to(region(*g), s.D[q].shape) < 0) & (np.abs(s.D[q]) < deep)
        if only is not None: w &= np.isin(s.M[q], only)
        s.M[q] = np.where(w, np.uint8(mat), s.M[q]); return s
    def tube(s, pts, r, mat, k=0.0, closed=False, cut=False, r1=None):
        pts = [np.asarray(p, float) for p in pts]; pts = pts + [pts[0]] if closed else pts; n = len(pts) - 1; r1 = r if r1 is None else r1
        for i in range(n):
            a, b = r + (r1 - r) * i / n, r + (r1 - r) * (i + 1) / n; c = cap(pts[i], pts[i + 1], a, b); s.cut(c, k, mat) if cut else s.add(c, mat, k)
        return s
    def val(s, p, name=None): B = s.D if name is None else s.keep[name]; p = np.atleast_2d(p); return map_coordinates(B, ((p - s.lo) / s.h).T, order=1, mode='nearest')
    def snap(s, p, d, name=None, far=0.6):
        """Lance un rayon de p dans la direction d ; rend le point de surface et sa normale."""
        p, d = np.asarray(p, float).copy(), unit(d); t = 0
        while t < far:
            v = float(s.val(p, name)[0])
            if v < s.h * 0.15: break
            v = max(v * 0.7, s.h * 0.3); p += d * v; t += v
        return p, s.grad(p, name)
    def grad(s, p, name=None): e = s.h * 1.5; return unit([float((s.val(p + e * a, name) - s.val(p - e * a, name))[0]) for a in np.eye(3)])
    def mesh(s):
        """Peau quadrangulaire (surface nets) + matière, courbure et occlusion fine par sommet."""
        D, h = s.D, s.h; g = max(0.0042, 2.2 * h); L, _ = label(D >= g); d = distance_transform_edt(L != L[0, 0, 0]) * h; D[(D >= 0) & (d > g * 1.7)] = F(-h); del L, d  # cavités et interstices invisibles : bouchés
        S = D < 0; S[[0, -1]] = S[:, [0, -1]] = S[:, :, [0, -1]] = False; c = np.zeros(tuple(s.n - 1), np.uint8)
        for i in (0, 1):
            for j in (0, 1):
                for k in (0, 1): c += S[i:s.n[0] - 1 + i, j:s.n[1] - 1 + j, k:s.n[2] - 1 + k]
        act = np.flatnonzero((c > 0) & (c < 8)); I = np.stack(np.unravel_index(act, c.shape), 1); ids = np.full(c.shape, -1, np.int32); ids.ravel()[act] = np.arange(len(act)); del c
        off = np.array([[i, j, k] for i in (0, 1) for j in (0, 1) for k in (0, 1)]); V = np.stack([D[I[:, 0] + o[0], I[:, 1] + o[1], I[:, 2] + o[2]] for o in off], 1); acc = np.zeros((len(I), 3)); cnt = np.zeros(len(I))
        for a in range(8):
            for b in range(a + 1, 8):
                if np.abs(off[a] - off[b]).sum() != 1: continue
                x = (V[:, a] < 0) != (V[:, b] < 0); t = np.where(x, V[:, a] / np.where(x, V[:, a] - V[:, b], 1), 0); acc += x[:, None] * (off[a] + t[:, None] * (off[b] - off[a])); cnt += x
        pos = s.lo + (I + acc / np.maximum(cnt, 1)[:, None]) * h; Fq = []
        for ax in range(3):
            u, w = [(1, 2), (2, 0), (0, 1)][ax]; A = [slice(None)] * 3; B = A.copy(); A[ax] = slice(0, -1); B[ax] = slice(1, None); e = np.stack(np.nonzero(S[tuple(A)] != S[tuple(B)]), 1); ok = (e[:, u] > 0) & (e[:, w] > 0) & (e[:, u] < s.n[u] - 1) & (e[:, w] < s.n[w] - 1); e = e[ok]; ins = S[e[:, 0], e[:, 1], e[:, 2]]
            def cell(du, dw): f = e.copy(); f[:, u] -= du; f[:, w] -= dw; return ids[f[:, 0], f[:, 1], f[:, 2]]
            q = np.stack([cell(1, 1), cell(0, 1), cell(0, 0), cell(1, 0)], 1); q[~ins] = q[~ins][:, ::-1]; Fq.append(q)
        quads = np.concatenate(Fq); g = ((pos - s.lo) / h); lin = lambda B: map_coordinates(B, g.T, order=1, mode='nearest')
        fine = lin(gaussian_filter(D, 1.6)) / h; wide = lin(gaussian_filter(D, 5.0)) / h
        # matière : majorité légèrement sous la peau
        n = np.stack([lin(np.gradient(D, axis=a)) if False else (map_coordinates(D, (g + np.eye(3)[a]).T, order=1, mode='nearest') - map_coordinates(D, (g - np.eye(3)[a]).T, order=1, mode='nearest')) for a in range(3)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        r = np.rint(g - n * 0.6).astype(int); r = np.clip(r, 0, s.n - 1); m = s.M[r[:, 0], r[:, 1], r[:, 2]]
        return dict(v=pos, q=quads, n=n, m=m, fine=fine, wide=wide, h=h)

# Le public : six silhouettes sur une même ossature, matières par face (pas de texture). Usage : python public.py [apercu]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from forge import *; from corps import grooves, folds
from sculpt import box as sbox; from decors import curve, OUT, TMP; from atelier import split
from scipy.spatial import cKDTree
sg = (-1, 1); SKIN, SHIRT, PANTS, HAIR, VEST, LEA, PATCH, METAL, CAP, PHONE, SHOE = range(1, 12)
# articulations, pose de repos : bras écartés vers le bas, face vers +z
OS = ['pelvis', 'chest', 'head', 'arm0', 'arm1', 'fore0', 'fore1', 'thigh0', 'thigh1', 'shin0', 'shin1', 'hair', 'phone']
def joints():
    J = dict(pelvis=v3(0, 0.95, 0), chest=v3(0, 1.10, 0), head=v3(0, 1.47, -0.005), hair=v3(0, 1.52, -0.07))
    for i, s in enumerate(sg): S = v3(s * 0.185, 1.405, -0.005); E_ = S + 0.275 * unit((s * 0.45, -0.89, 0)); W = E_ + 0.25 * unit((s * 0.28, -0.95, 0.10)); J[f'arm{i}'], J[f'fore{i}'], J[f'wrist{i}'] = S, E_, W; J[f'thigh{i}'], J[f'shin{i}'], J[f'ankle{i}'] = v3(s * 0.09, 0.90, 0), v3(s * 0.105, 0.49, 0.012), v3(s * 0.115, 0.08, -0.015)
    return J
J = joints(); SEG = dict(pelvis=[(0, 0.86, 0), (0, 1.02, 0), 0.13], chest=[(0, 1.14, 0), (0, 1.36, 0), 0.15], head=[(0, 1.47, 0), (0, 1.66, 0.01), 0.09], hair=[(0, 1.46, -0.10), (0, 1.16, -0.13), 0.06], **{f'{a}{i}': [J[f'{a}{i}'], J[f'{b}{i}'], r] for i in (0, 1) for a, b, r in (('arm', 'fore', 0.045), ('fore', 'wrist', 0.045), ('thigh', 'shin', 0.08), ('shin', 'ankle', 0.055))})

def main(S, i, kind, w=1.0):
    """Main au bout de l'avant-bras : cornes, poing ou paume."""
    s = sg[i]; W = J[f'wrist{i}']; d = unit(W - J[f'fore{i}']); f = v3(0, 0, 1); x = unit(np.cross(d, f)); f = np.cross(x, d); P = lambda a, b, c: W + d * b + x * a + f * c; R = frame(W + d, W, f); S.add(ell(P(0, 0.045, 0), (0.036, 0.046, 0.022), R), SKIN, 0.02)
    if kind == 'cornes':
        for a in (-0.026, 0.026): S.add(cap(P(a, 0.075, 0), P(a * 1.35, 0.165, 0), 0.0115, 0.009), SKIN, 0.006)
        for a in (-0.009, 0.009): S.add(cap(P(a, 0.080, 0.006), P(a, 0.062, 0.030), 0.0125), SKIN, 0.006)
        S.add(cap(P(-0.036, 0.03, 0.014), P(0.004, 0.062, 0.040), 0.011), SKIN, 0.006)
    elif kind == 'poing': S.add(ell(P(0, 0.070, 0.008), (0.040, 0.036, 0.034), R), SKIN, 0.014); S.add(cap(P(-0.034, 0.045, 0.02), P(0.012, 0.070, 0.042), 0.0125), SKIN, 0.008)
    else:
        for q in range(4): a = (q - 1.5) * 0.0185; S.add(cap(P(a, 0.075, 0), P(a * 1.7, 0.150 - abs(q - 1.4) * 0.012, 0.004), 0.0105, 0.0085), SKIN, 0.006)
        S.add(cap(P(-0.030, 0.03, 0.006), P(-0.068, 0.085, 0.012), 0.012, 0.009), SKIN, 0.01)
    if i == 1: S.add(box(P(0, 0.115, 0.034), (0.038, 0.075, 0.006), 0.004, R), PHONE, 0.0)
def base(S, w=1.0, belly=0.0, fem=False, hands=('paume', 'poing'), sleeve=0.16, bulk=1.0):
    b = bulk; hipw = 1.10 if fem else 1.0
    S.add(ell((0, 1.27, -0.005), (0.155 * w, 0.175, 0.105 * b)), SHIRT); S.add(cap((-0.145 * w, 1.40, -0.012), (0.145 * w, 1.40, -0.012), 0.056 * b), SHIRT, 0.07); S.add(ell((0, 1.10, 0.01 + belly * 0.4), ((0.118 if fem else 0.140) * w + belly * 0.4, 0.15, 0.092 * b + belly)), SHIRT, 0.07)
    if fem: S.add(ell((0, 1.285, 0.062), (0.112, 0.062, 0.058)), SHIRT, 0.03)
    S.add(ell((0, 0.94, -0.005), (0.150 * hipw * w, 0.105, 0.108 * b * hipw)), PANTS, 0.04); S.add(cap((0, 1.40, -0.018), (0, 1.53, 0), 0.054 * b, 0.050 * b), SKIN, 0.03)
    for i, s in enumerate(sg):
        A, E_, W = J[f'arm{i}'], J[f'fore{i}'], J[f'wrist{i}']; d = unit(E_ - A); S.add(ell(A + d * 0.03, (0.056 * b, 0.075 * b, 0.058 * b), frame(A, E_, (0, 0, 1))), SHIRT, 0.04); S.add(cap(A, E_, 0.043 * b, 0.036 * b), SKIN, 0.03); S.add(cap(E_, W, 0.037 * b, 0.026 * b), SKIN, 0.02); S.add(cap(A, A + d * sleeve, 0.056 * b, 0.057 * b), SHIRT, 0.012)
        H, K, N = J[f'thigh{i}'], J[f'shin{i}'], J[f'ankle{i}']; S.add(cap(H, K, 0.088 * b * hipw, 0.060 * b), PANTS, 0.04); S.add(cap(K, N, 0.058 * b, 0.050), PANTS, 0.02); Y = euler(0, s * 0.25, 0); S.add(ell(N + Y @ v3(0, -0.038, 0.055), (0.044, 0.042, 0.112), Y), SHOE, 0.012); S.cut(slab(1, -0.2, 0.0)); main(S, i, hands[i])
    S.push(sbox((0, 1.2, 0), (0.3, 0.24, 0.3)), folds((0, 1.0, 0), (0, 1.40, 0), 5, 0.007, 2), 0.02, [SHIRT]); S.push(sbox((0, 0.5, 0), (0.3, 0.42, 0.3)), folds((0, 0.1, 0), (0, 0.9, 0), 8, 0.006, 4), 0.02, [PANTS]); S.wrap(sbox((0, 1.012, 0), (0.4, 0.018, 0.3)), 0.010, LEA)
def tete(S, sc=1.0, jaw=1.0):
    S.add(ell((0, 1.635, -0.006), (0.077 * sc, 0.094 * sc, 0.095 * sc)), SKIN); S.add(ell((0, 1.565, 0.022), (0.058 * jaw, 0.066, 0.064)), SKIN, 0.03); S.add(cap((0, 1.625, 0.085), (0, 1.585, 0.105), 0.010, 0.013), SKIN, 0.012)
    for s in sg: S.add(ell((s * 0.079, 1.600, -0.006), (0.010, 0.028, 0.018)), SKIN, 0.008); S.cut(ell((s * 0.032, 1.622, 0.088), (0.018, 0.011, 0.014)), 0.012)
def meches(S, n, r, L, spread, thick=0.030, k=0.012, back=0.0, wav=0.01, side=1.05):
    """Mèches qui tombent du crâne, en éventail dans le dos et sur les côtés."""
    S.add(ell((0, 1.655, -0.020), (0.092, 0.092, 0.104)), HAIR, 0.006); S.cut(sbox((0, 1.60, 0.112), (0.056, 0.075, 0.05), 0.03), 0.02) if side < 1.2 else None
    for q in range(n): a = np.pi + (q / (n - 1) - 0.5) * 2 * side * np.pi * 0.62; sx, cz = np.sin(a), np.cos(a); z = 0.012 * (-1) ** q; S.tube(curve([(sx * 0.066, 1.700, cz * 0.070 - 0.01), (sx * 0.100, 1.60, cz * 0.108), (sx * (r + z), 1.46, cz * (r + z) - back * 0.5), (sx * (r * spread) + wav * np.sin(q * 2.1), 1.46 - L * (0.75 + 0.25 * np.cos(q * 1.7)), cz * (r * spread) - back)], 4), thick, HAIR, k, r1=0.010)
    S.push(sbox((0, 1.45, -0.05), (0.3, 0.32, 0.25)), grooves(26, 0.0045, n), 0.01, [HAIR])
def veste(S, mat, y0=1.03, open_=0.045, t=0.014, bras=0.0, back=True):
    S.save('b'); R_ = sbox((0, (y0 + 1.47) / 2, 0), (0.215, (1.47 - y0) / 2, 0.3)) - sbox((0, 1.2, 0.2), (open_, 0.5, 0.16)); S.wrap(R_, t, mat, 'b', 0.004, 0, lambda x, y, z: noise(x, y, z, 14, 2) * F(0.004))
    if bras:
        for i in (0, 1): A, E_, W = J[f'arm{i}'], J[f'fore{i}'], J[f'wrist{i}']; S.wrap(cap(A, E_ + (W - E_) * bras, 0.085), t * 0.9, mat, 'b', 0.004, 0, folds(A, W, 10, 0.006, i))
    S.wrap(cap((-0.06, 1.445, -0.03), (0.06, 1.445, -0.03), 0.045) - sbox((0, 1.45, 0.10), (0.05, 0.1, 0.09)), t * 1.9, mat, 'b', 0.004)
    if back:
        S.paint(sbox((0, 1.265, -0.2), (0.090, 0.075, 0.16), 0.02), PATCH, [mat]); S.paint(sbox((0, 1.375, -0.2), (0.105, 0.016, 0.16), 0.008), PATCH, [mat]); S.paint(sbox((0, 1.145, -0.2), (0.085, 0.014, 0.16), 0.008), PATCH, [mat])
def bracelet(S, i, t=0.10, h=0.030, mat=LEA): A, W = J[f'fore{i}'], J[f'wrist{i}']; c = A + (W - A) * (1 - t); S.wrap(cyl(c, 0.08, h, frame(W, A, (0, 0, 1))), 0.009, mat)

def chevelu(S): base(S, 1.0, hands=('paume', 'cornes')); tete(S); meches(S, 11, 0.128, 0.33, 1.12, 0.034); veste(S, VEST); bracelet(S, 1); bracelet(S, 0, 0.12, 0.02)
def costaud(S):
    base(S, 1.18, 0.055, hands=('poing', 'poing'), sleeve=0.05, bulk=1.22); tete(S, 1.06, 1.2); S.add(ell((0, 1.545, 0.060), (0.062, 0.070, 0.045)), HAIR, 0.02); S.add(ell((0, 1.475, 0.080), (0.045, 0.062, 0.030)), HAIR, 0.02); S.push(sbox((0, 1.52, 0.08), (0.1, 0.12, 0.08)), grooves(30, 0.004), 0.01, [HAIR]); S.wrap(ell((0, 1.72, -0.012), (0.12, 0.062, 0.13)), 0.007, CAP); S.add(cap((0.0, 1.655, -0.105), (0.03, 1.56, -0.135), 0.020, 0.007), CAP, 0.008); S.add(cap((0.0, 1.655, -0.105), (-0.028, 1.58, -0.13), 0.018, 0.006), CAP, 0.008); veste(S, VEST, 1.05, 0.075, 0.016)
def casquette(S):
    base(S, 0.95, hands=('paume', 'poing'), sleeve=0.26); tete(S); S.add(ell((0, 1.625, -0.012), (0.085, 0.085, 0.100)), HAIR, 0.004); S.cut(sbox((0, 1.59, 0.11), (0.06, 0.07, 0.05), 0.02), 0.012); S.wrap(ell((0, 1.735, -0.012), (0.125, 0.088, 0.135)), 0.010, CAP); S.add(ell((0, 1.655, -0.130), (0.066, 0.008, 0.072), euler(-0.35, 0, 0)), CAP, 0.008); S.add(ball((0, 1.743, -0.012), 0.010), CAP, 0.003)
    for i in (0, 1): A, E_, W = J[f'arm{i}'], J[f'fore{i}'], J[f'wrist{i}']; S.save('b'); S.wrap(cap(A, W, 0.075), 0.014, SHIRT, 'b', 0.004, 0, folds(A, W, 9, 0.006, i))
    S.add(ell((0, 1.445, -0.075), (0.095, 0.060, 0.060)), SHIRT, 0.03); S.paint(sbox((0, 1.24, -0.2), (0.085, 0.085, 0.16), 0.02), PATCH, [SHIRT])
def queue(S):
    base(S, 0.86, fem=True, hands=('paume', 'cornes'), sleeve=0.02, bulk=0.86); tete(S, 0.96, 0.86); S.add(ell((0, 1.648, -0.018), (0.084, 0.092, 0.100)), HAIR, 0.006); S.cut(sbox((0, 1.60, 0.112), (0.052, 0.072, 0.05), 0.03), 0.02); S.add(ell((0, 1.700, -0.110), (0.026, 0.026, 0.026)), LEA, 0.006)
    for q in range(5): a = (q - 2) * 0.22; S.tube(curve([(0, 1.705, -0.118), (a * 0.10, 1.70, -0.185), (a * 0.22, 1.54, -0.215 - 0.01 * (q % 2)), (a * 0.26, 1.30 - 0.03 * (q % 3), -0.185)], 5), 0.028, HAIR, 0.010, r1=0.009)
    S.push(sbox((0, 1.5, -0.16), (0.12, 0.28, 0.10)), grooves(40, 0.003, 2), 0.01, [HAIR]); [bracelet(S, i, 0.14 + 0.1 * i, 0.035) for i in (0, 1)]; S.paint(sbox((0, 1.24, -0.2), (0.06, 0.05, 0.16), 0.02), PATCH, [SHIRT])
def longue(S): base(S, 0.88, fem=True, hands=('paume', 'paume'), sleeve=0.10, bulk=0.88); tete(S, 0.96, 0.86); veste(S, LEA, 1.04, 0.05, 0.013, 0.72, False); meches(S, 13, 0.122, 0.44, 1.02, 0.033, back=0.03, wav=0.02, side=1.12)
def crete(S):
    base(S, 0.98, hands=('poing', 'cornes'), sleeve=0.12); tete(S); S.wrap(ell((0, 1.68, -0.02), (0.11, 0.075, 0.12)), 0.003, HAIR)
    for q in range(9): a = -0.55 + q * 0.31; c = v3(0, 1.640 + 0.088 * np.cos(a), -0.008 - 0.094 * np.sin(a)); n = unit((0, np.cos(a), -np.sin(a))); S.add(cap(c, c + n * (0.115 - 0.05 * abs(q - 3.2) / 5), 0.017, 0.005), HAIR, 0.007)
    veste(S, LEA, 1.02, 0.05, 0.014, 0.85); 
    for i, s in enumerate(sg):
        for q in range(4): p, n = S.snap((s * (0.07 + q * 0.036), 1.62, -0.03 + 0.01 * q), (0, -1, 0)); S.add(cap(p - n * 0.006, p + n * 0.030, 0.0105, 0.0015), METAL, 0.002)
        bracelet(S, i, 0.10, 0.034, METAL)
CH = dict(chevelu=chevelu, costaud=costaud, casquette=casquette, queue=queue, longue=longue, crete=crete)

def poids(mv, mm):
    tr = cKDTree(mv)
    def f(p):
        D = np.zeros((len(p), len(OS)))
        for j, n in enumerate(OS[:-1]): a, b, r = SEG[n]; a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); D[:, j] = np.linalg.norm(p - a - t[:, None] * ab, axis=1) - r
        m = mm[tr.query(p)[1]]; hj = OS.index('hair'); D[:, hj] = D[:, -1] = 9; W = np.exp(-np.maximum(D, -0.05) / 0.016); W /= W.sum(1, keepdims=True); hd = OS.index('head')
        q = (m == HAIR); u = np.clip((1.56 - p[:, 1]) / 0.22, 0, 1)[q] * np.clip((-p[:, 2][q] + 0.06) / 0.10, 0.25, 1); W[q] = 0; W[q, hd] = 1 - u; W[q, hj] = u; q = (m == CAP); W[q] = 0; W[q, hd] = 1; q = p[:, 1] > 1.545; W[q & (m != HAIR)] = 0; W[q & (m != HAIR), hd] = 1
        for i, s in enumerate(sg):  # un côté n'entraîne jamais l'autre ; mains et téléphone suivent l'avant-bras
            for n in ('arm', 'fore', 'thigh', 'shin'): W[(p[:, 0] * s) < -0.01, OS.index(f'{n}{i}')] = 0
            q = (p[:, 0] * s > 0) & (np.linalg.norm(p - J[f'wrist{i}'], axis=1) < 0.215) & (p[:, 1] < J[f'wrist{i}'][1] + 0.03) & (np.abs(p[:, 0]) > 0.24); W[q] = 0; W[q, OS.index(f'fore{i}')] = 1
        q = m == PHONE; W[q] = 0; W[q, OS.index('phone')] = 1
        t = np.argsort(-W, 1)[:, 2:]; np.put_along_axis(W, t, 0, 1); return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    return f
# masque de matières : trois canaux donnent huit teintes franches que le jeu recolore pour chaque spectateur ; « métal » sert de drapeau (cheveux plutôt que cuir, veste plutôt que pantalon)
def teinte(c, x=0, g=0.3): return Mat(c, g=g, m=x, dirt=0, vary=0, gv=0.05)
MASQ = {SKIN: teinte(0xff0000, g=0.38), SHIRT: teinte(0x00ff00, g=0.12), PANTS: teinte(0x0000ff, g=0.15), VEST: teinte(0x0000ff, 1, 0.18), HAIR: teinte(0x000000, 1, 0.45), LEA: teinte(0x000000, 0, 0.72), SHOE: teinte(0x000000, 0, 0.5), PATCH: teinte(0xffff00, g=0.2), CAP: teinte(0x00ffff, g=0.15), METAL: teinte(0xff00ff, g=0.9), PHONE: teinte(0xffffff, g=0.9)}
def build(only_=None, view=False):
    fresh(); hi, lo, W, off = [], [], [], []
    for n, f in CH.items():
        if only_ and n != only_: continue
        S = Sculpt((-0.52, -0.02, -0.34), (0.52, 1.86, 0.24), 0.0062); f(S); M_ = S.mesh(); del S; W.append(poids(M_['v'], M_['m'])); c, o, g = shade(M_, MASQ); H = mesh(n + '_fin', M_['v'], M_['q'], c, o, g); L = [reduce(H, 2300, n), reduce(H, 640, n + '2')]; x = len(off) * 1.3; off.append(x); [q.data.transform(Matrix.Translation((x, 0, 0))) for q in (H, *L)]; hi.append(H); lo += L; log(n, len(M_['v']), 'points,', ntri(L[0]), 'et', ntri(L[1]), 'triangles')
    keep = [(q.name, 0) for q in lo]
    for i, q in enumerate(lo): at = q.data.attributes.new('part', 'INT', 'POINT'); at.data.foreach_set('value', np.full(len(q.data.vertices), i, np.int32))
    # la tête et le haut du corps prennent plus de place sur la planche que les jambes ; la version légère, vue de loin, tient dans un coin
    w = join(lo, 'public_s'); pt = np.zeros(len(w.data.vertices), np.int32); w.data.attributes['part'].data.foreach_get('value', pt); vi = np.zeros(len(w.data.loops), np.int32); w.data.loops.foreach_get('vertex_index', vi); leger = pt[vi] % 2
    unwrap(w, 66, 0.002, lambda p: np.where(p[:, 1] < 0.85, 0.55, np.where(p[:, 1] > 1.45, 1.35, 1.0)) * np.where(leger, 0.45, 1)); R = bake(w, hi, 2048 if only_ is None else 1024, 0.012, 0.030, 20, 0.25, margin=5)
    R['col'] = np.clip(R['col'], 0, 1); h = R['nrm'].shape[0] // 2; im = images(R, q=(80, 82, 84)); im[1] = webp(R['nrm'].reshape(h, 2, h, 2, 3).mean((1, 3)), 84); out = split(w, keep); w.hide_render = True; parts = []
    for i, o in enumerate(out): o.data.transform(Matrix.Translation((-off[i // 2], 0, 0))); parts.append(geometry(o, W[i // 2]))
    if only_ is None:
        pack(os.path.join(OUT, 'public.bin'), parts, [('public', im)])
        for i, o in enumerate(out): o.location.x = i * 0.9
        for q in hi: bpy.data.objects.remove(q)
        save(os.path.join(SRC, 'public.blend'), out, [('public', im)])
    return parts, out, R
if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else None)

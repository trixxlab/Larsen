# Les quatre musiciens de Fonte Noire : anatomie, vêtements, masques. Usage : python corps.py <nom> [apercu]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from forge import *; import poids
LEN = dict(thigh=0.47, shin=0.46, arm=0.31, fore=0.30); sg = (-1, 1)
BN = ['pelvis', 'chest', 'head', 'thigh0', 'thigh1', 'shin0', 'shin1', 'foot0', 'foot1', 'arm0', 'arm1', 'fore0', 'fore1', 'hand0', 'hand1', 'f0', 'f1', 'f2', 'f3', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']; BI = {n: i for i, n in enumerate(BN)}
# matières (numéros)
SKIN, CLOTH, LEA, LEA2, MET, MET2, BOOT, HAIR, GLOW, BONE, FUR, CLOTH2, DARK, PANT = range(1, 15)

def rest(w):
    """Pose de repos : bras écartés et coudes pliés, comme quand on tient une guitare."""
    B = {}; Cc = v3(0, 1.17, 0); B['pelvis'] = (v3(0, 1.05, 0), np.eye(3)); B['chest'] = (Cc, np.eye(3)); B['head'] = (v3(0, 1.625, 0), np.eye(3)); J = {}
    for i, s in enumerate(sg):
        S = v3(s * 0.2 * w, 1.56, 0); E = S + LEN['arm'] * unit((s * 0.52, -0.84, -0.06)); W = E + LEN['fore'] * unit((s * 0.12, -0.52, 0.84)); hip = v3(s * 0.085 * w, 0.99, 0); an = v3(s * 0.17, 0.085, -0.02); d = an - hip; L = np.linalg.norm(d); d /= L; x = (LEN['thigh'] ** 2 - LEN['shin'] ** 2 + L * L) / (2 * L); h = np.sqrt(max(0, LEN['thigh'] ** 2 - x * x)); po = v3(s * 0.35, 0, 1); K = hip + d * x + unit(po - d * np.dot(po, d)) * h
        ep = unit((s * 0.9, -0.75, 0.15)) if i else unit((-0.8, -0.2, -0.75)); hp = unit((s * 0.5, 0.86, 0.3)); B[f'arm{i}'] = (S, frame(S, E, ep)); B[f'fore{i}'] = (E, frame(E, W, hp)); B[f'hand{i}'] = (W, frame(E, W, hp)); B[f'thigh{i}'] = (hip, frame(hip, K, po)); B[f'shin{i}'] = (K, frame(K, an, po)); yaw = s * 0.30; B[f'foot{i}'] = (an, euler(0, yaw, 0)); J[i] = dict(S=S, E=E, W=W, hip=hip, K=K, an=an, s=s)
    return B, J

def rest4(w):
    """Batteur : deux grands bras levés vers les cymbales, deux bras plus bas vers les caisses."""
    B, J = rest(w)
    for i in range(4):
        s = sg[i % 2]; hp = unit((s * 0.4, 0.8, 0.45))
        if i < 2: S = v3(s * 0.2 * w, 1.56, 0); E = S + LEN['arm'] * unit((s * 0.92, -0.10, 0.12)); W = E + LEN['fore'] * unit((s * 0.35, 0.62, 0.72)); hp = unit((s * 0.3, 0.6, -0.7)); ep = unit((s * 0.6, -0.8, 0.1)); K = (f'arm{i}', f'fore{i}', f'hand{i}')
        else: S = v3(s * 0.165 * w, 1.375, 0.0); E = S + LEN['arm'] * unit((s * 0.62, -0.78, 0.02)); W = E + LEN['fore'] * unit((s * 0.05, -0.10, 0.99)); ep = unit((s * 0.9, -0.5, -0.4)); K = (f'c{i - 2}', f'c{i}', f'c{i + 2}')
        B[K[0]] = (S, frame(S, E, ep)); B[K[1]] = (E, frame(E, W, hp)); B[K[2]] = (W, frame(E, W, hp)); J[i] = {**J[i % 2], 'S': S, 'E': E, 'W': W}
    return B, J
def anatomy(S, w, J, bulk=1.0, ripped=0.0, belly=0.0):
    k = 0.045
    S.add(ell((0, 1.42, -0.005), (0.158 * w, 0.185, 0.108 * bulk)), SKIN); S.add(cap((-0.135 * w, 1.528, -0.012), (0.135 * w, 1.528, -0.012), 0.056 * bulk), SKIN, 0.07); S.add(ell((0, 1.2, 0.0), (0.122 * w, 0.17, 0.092 * bulk + belly)), SKIN, 0.07); S.add(ell((0, 1.05, -0.005), (0.148 * w, 0.115, 0.108 * bulk)), SKIN, 0.06)
    S.add(cap((0, 1.54, -0.018), (0, 1.72, -0.005), 0.062 * bulk, 0.056 * bulk), SKIN, 0.04)
    for i, s in enumerate(sg):
        j = J[i]; S.add(cap((s * 0.040, 1.668, -0.028), (s * 0.165 * w, 1.572, -0.016), 0.036 * bulk, 0.026 * bulk), SKIN, 0.055); S.add(ell((s * 0.07 * w, 1.0, -0.052), (0.088 * w, 0.1, 0.085)), SKIN, 0.05); d = unit(j['E'] - j['S']); f = unit(j['W'] - j['E']); R = frame(j['S'], j['E'], (0, 0, 1))
        S.add(ell(j['S'] + d * 0.045 + v3(s * 0.004, 0, 0), (0.058 * bulk, 0.088 * bulk, 0.062 * bulk), R), SKIN, 0.045); S.add(cap(j['S'], j['E'], 0.047 * bulk, 0.040 * bulk ** 0.6), SKIN, k); S.add(ell(j['S'] + d * 0.17 + R[:, 2] * 0.018, (0.042 * bulk, 0.086, 0.043 * bulk), R), SKIN, 0.026); S.add(ell(j['S'] + d * 0.15 - R[:, 2] * 0.020, (0.044 * bulk, 0.10, 0.042 * bulk), R), SKIN, 0.026)
        Q2 = frame(j['E'], j['W'], (0, 0, 1)); S.add(cap(j['E'], j['W'], 0.041 * bulk ** 0.6, 0.027 * bulk ** 0.5), SKIN, 0.03); S.add(ell(j['E'] + f * 0.085, (0.047 * bulk, 0.105, 0.043 * bulk), Q2), SKIN, 0.03)
        t = unit(j['K'] - j['hip']); T = frame(j['hip'], j['K'], (s * .35, 0, 1)); S.add(cap(j['hip'], j['K'], 0.086 * w, 0.054), SKIN, 0.05); S.add(ell(j['hip'] + t * 0.22 + T[:, 2] * 0.022, (0.068 * w, 0.19, 0.055), T), SKIN, 0.04); S.add(ball(j['K'] + T[:, 2] * 0.012, 0.052), SKIN, 0.03); c = unit(j['an'] - j['K']); T2 = frame(j['K'], j['an'], (s * .35, 0, 1)); S.add(cap(j['K'], j['an'], 0.050, 0.036), SKIN, 0.03); S.add(ell(j['K'] + c * 0.15 - T2[:, 2] * 0.026, (0.047, 0.115, 0.045), T2), SKIN, 0.035)
    if ripped:
        for s in sg:
            S.add(ell((s * 0.076 * w, 1.458, 0.068 * bulk), (0.086 * w, 0.060, 0.050), euler(0, s * 0.35, s * 0.22)), SKIN, 0.012); S.cut(cap((s * 0.016, 1.398, 0.120 * bulk), (s * 0.135 * w, 1.422, 0.082 * bulk), 0.007), 0.024)
            for r, y in enumerate((1.345, 1.285, 1.225, 1.16)): S.add(ell((s * 0.033 * w, y, 0.088 * bulk - r * 0.003), (0.031 * w, 0.029, 0.020), euler(-0.1 + r * 0.05, s * 0.2, 0)), SKIN, 0.009)
            for r in range(4): S.add(ell((s * (0.106 - r * 0.004) * w, 1.372 - r * 0.040, 0.062 * bulk), (0.030, 0.0155, 0.022), euler(0, s * 0.8, s * -0.5)), SKIN, 0.022)
            S.add(ell((s * 0.115 * w, 1.40, -0.045), (0.055 * w, 0.14, 0.055), euler(0, 0, s * 0.18)), SKIN, 0.03); S.tube([(s * 0.015, 1.545, 0.062 * bulk), (s * 0.08, 1.572, 0.05 * bulk), (s * 0.16 * w, 1.585, 0.01)], 0.0075, SKIN, 0.02); S.tube([(s * 0.012, 1.55, 0.05), (s * 0.03, 1.60, 0.052), (s * 0.052, 1.68, 0.02)], 0.010, SKIN, 0.02)
        S.cut(cap((0, 1.50, 0.12 * bulk), (0, 1.14, 0.108 * bulk), 0.004), 0.018); S.cut(ball((0, 1.185, 0.106 * bulk), 0.007), 0.012)
    S.save('corps')

def folds(a, b, n=9, amp=0.006, seed=0, ends=1.0):
    """Plis de tissu en anneaux irréguliers autour d'un membre, plus marqués aux extrémités."""
    a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); d = (b - a) / L
    def f(x, y, z): t = ((x - F(a[0])) * F(d[0]) + (y - F(a[1])) * F(d[1]) + (z - F(a[2])) * F(d[2])) / F(L); k = noise(x + seed, y, z, 11, 2); r = np.sin((t * n + k * 0.55) * 6.283) * 0.5 + noise(x, y + seed, z, 26, 1) * 0.35; e = 0.35 + F(ends) * (np.abs(np.clip(t, 0, 1) - 0.5) * 2) ** 2; return (r * e * F(amp)).astype(F)
    return f
def boots(S, j, top=0.36, mat=BOOT, buckles=3, met=MET, toe=False, sol=DARK, bas=0.0, cambre=True):
    s, an, K = j['s'], j['an'], j['K']; Y = euler(0, s * 0.30, 0); o = v3(an[0], 0, an[2]); L = lambda *p: Y @ v3(*p) + o; ax = unit(K - an)
    S.add(cap(an + ax * 0.0, an + ax * top, 0.052, 0.062), mat, 0.02); S.add(ell(L(0, 0.052, 0.085), (0.050, 0.044, 0.105), Y), mat, 0.03); S.add(ell(L(0, 0.05, -0.02), (0.044, 0.050, 0.055), Y), mat, 0.03); S.add(cap(L(0, 0.09, 0.03), L(0, 0.062, 0.12), 0.040, 0.036), mat, 0.03); pi = box(L(0, 0, 0.05), (0.088, 0.25, 0.19), 0.0, Y); S.cut(slab(1, -0.2, 0.028) & pi); S.push(cap(an, an + ax * top, 0.09), folds(an, an + ax * top, 6, 0.004, s, 0.2), 0.02, [mat])
    S.save('botte'); S.semelle(pi, bas, 0.034, 0.0055, sol, 'botte', creux=cap(L(-0.12, bas - 0.006, 0.022), L(0.12, bas - 0.006, 0.022), 0.0175) if cambre else None)
    if toe: S.wrap(ell(L(0, 0.05, 0.155), (0.06, 0.06, 0.065), Y), 0.005, met)
    c = an + ax * (top - 0.012); S.wrap(cyl(c, 0.12, 0.018, frame(K, an, (0, 0, 1))), 0.008, LEA2)
    for q in range(buckles): c = an + ax * (0.05 + q * (top - 0.11) / max(1, buckles - 1)); S.wrap(cyl(c, 0.12, 0.0095, frame(K, an, (0, 0.1 * (-1) ** q, 1))), 0.006, LEA2, ku=0.002); p, n = S.snap(c + v3(s * 0.05, 0, 0.2), v3(-s * 0.05, 0, -0.2)); S.add(box(p, (0.014, 0.015, 0.005), 0.002, frame((0, 1, 0), (0, 0, 0), n)), met); S.cut(box(p + n * 0.004, (0.008, 0.009, 0.006), 0.001, frame((0, 1, 0), (0, 0, 0), n)))
def belt(S, y, h, t, mat, tilt=0.0, base=None, met=MET, buckle=1.0, zc=0.0): 
    S.wrap(box((0, y, zc), (0.4, h, 0.3), 0, euler(0, 0, tilt)), t, mat, base, ku=0.002)
    if buckle: p, n = S.snap((0.0, y, 0.35), (0, 0, -1)); b = buckle; S.add(box(p, (0.034 * b, 0.026 * b, 0.007), 0.004), met, 0.002); S.cut(box(p + v3(0, 0, 0.006), (0.024 * b, 0.016 * b, 0.007), 0.003)); S.add(box(p + v3(0.004, 0, 0.002), (0.028 * b, 0.0035, 0.004), 0.002), met)
def strap(S, pts, hw, t, mat, base=None):
    """Sangle suivant la surface entre des points."""
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.asarray(a, float), np.asarray(b, float); m = (a + b) / 2; y = unit(b - a); n = S.grad(m, base); z = unit(n - y * np.dot(n, y)); S.wrap(box(m, (hw, np.linalg.norm(b - a) / 2 + 0.006, 0.05), 0.0, np.stack([np.cross(y, z), y, z], 1)), t, mat, base, ku=0.002)
def studs(S, pts, r, mat, h=0.6):
    for p in pts: S.add(ell(p, (r, r, r * h) if not isinstance(p, tuple) else (r, r, r)), mat, 0.001)
def spike(S, p, n, r, L, mat): n = unit(n); S.add(cap(np.asarray(p) - n * r * 0.4, np.asarray(p) + n * L, r, 0.0016), mat, 0.004); S.add(cyl(np.asarray(p) + n * 0.002, r * 1.35, 0.004, frame(n, (0, 0, 0), (0.3, 0.9, 0.31)), 0.002), mat, 0.002)
def tails(S, w, mat, lining, y0=1.06, y1=0.42, flare=0.17, gap=0.05, t=0.010, seed=0.0, front=0.05, ragged=0.03, hanche=0.10):
    """Basques du manteau : coque évasée fendue dans le dos, avec de vrais plis, sculptée à part du corps."""
    C = S.tissu('pan', (-0.50, y1 - 0.09, -0.52), (0.50, y0 + 0.02, front + 0.08)); H = lambda k: F(hanche) * step(0.02, 0.20, k) * (1 - 0.6 * step(0.35, 0.95, k))
    def f(x, y, z):
        k = np.clip((F(y0) - y) / F(y0 - y1), 0, 1.15); a = np.arctan2(x, -z); zz = z + F(0.01) + k * F(0.07); fl = np.sin(a * 7 + F(seed) + noise(x, y * 0.3, z, 6) * 0.8) * (k * F(0.018)) + noise(x + F(seed), y * 0.5, z, 16) * F(0.004) * k; r = np.sqrt((x / F(0.158 * w)) ** 2 + (zz / F(0.125)) ** 2); R0 = 1 + H(k) + k * F(flare / 0.14) * (0.75 + 0.25 * np.cos(a)); d = np.abs((r - R0) * F(0.135) - fl) - F(t / 2); e = y - F(y0); b = F(y1) + noise(a * 0.5, F(seed), F(0.0), 9, 2) * F(ragged) - y; sl = F(gap) * np.clip(k * 1.6 - 0.25, 0, 1) - np.abs(x) - (z > 0.0) * 9.0; fr = z - F(front) - k * F(0.02); return np.maximum(np.maximum(np.maximum(d, e), np.maximum(b, sl)), fr)
    C.add(fn(f, (-0.48, y1 - 0.06, -0.50), (0.48, y0, front + 0.06)), mat)
    C.doublure = (mat, lining, 0.158 * w); C.pli = (poids.PAN, y0, y1); S.reunis(); return C

# ------------------------------------------------------------------ mains
def hand(kind, t, glove, h, mats, bulk=1.0):
    """Main dans son propre repère : poignet à l'origine, doigts vers -y, dos vers +z, pouce du côté t."""
    S = Sculpt((-0.075, -0.19, -0.125), (0.075, 0.06, 0.05), h); b = bulk; A = dict(fret=[(56, 60, 34), (58, 62, 32), (60, 62, 32), (56, 58, 32)], pick=[(48, 78, 46), (52, 80, 50), (56, 82, 50), (60, 80, 50)], fist=[(70, 92, 62), (72, 94, 62), (74, 94, 62), (76, 92, 60)])[kind]
    S.add(box((0, -0.05, 0), (0.038 * b, 0.044, 0.014 * b), 0.013), SKIN); S.add(cap((0, 0.05, 0), (0, -0.02, 0), 0.029 * b, 0.026 * b), SKIN, 0.025); S.add(ell((t * 0.022, -0.035, -0.012), (0.020, 0.030, 0.015)), SKIN, 0.015); tips = []
    for q in range(4):
        x = t * (0.029 - q * 0.0193) * b; p = v3(x, -0.090 + (0.003 if q in (0, 2) else 0.010 if q == 3 else 0), 0.003); a = 0; L = [(0.044, 0.028, 0.021), (0.047, 0.031, 0.022), (0.044, 0.029, 0.021), (0.035, 0.022, 0.018)][q]; S.add(ell(p + v3(0, 0.004, 0.006), (0.0105, 0.013, 0.010)), SKIN, 0.008); r = (0.0104 if q < 3 else 0.0090) * b
        for m in range(3): a += np.radians(A[q][m]); sp = (1.5 - q) * 0.06 * t if m == 0 else 0; n = p + L[m] * v3(np.sin(sp), -np.cos(a), -np.sin(a)); S.add(cap(p, n, r * (1 - m * 0.10), r * (0.93 - m * 0.10)), SKIN, 0.004); p = n
        S.add(ell(p + v3(0, np.cos(a) * 0.004 + np.sin(a) * 0.006, np.sin(a) * 0.004 - np.cos(a) * 0.006), (0.006, 0.0065, 0.003), euler(a, 0, 0)), BONE, 0.001); tips.append(p)
    T = dict(fret=[(t * 0.028, -0.020, -0.010), (t * 0.040, -0.024, -0.042), (t * 0.030, -0.026, -0.074), (t * 0.018, -0.030, -0.100)], pick=[(t * 0.030, -0.022, -0.010), (t * 0.047, -0.055, -0.030), (t * 0.043, -0.085, -0.048), (t * 0.034, -0.106, -0.056)], fist=[(t * 0.030, -0.022, -0.012), (t * 0.045, -0.052, -0.036), (t * 0.026, -0.074, -0.058), (t * 0.004, -0.082, -0.064)])[kind]
    for m in range(3): S.add(cap(T[m], T[m + 1], 0.0135 - m * 0.0012, 0.0122 - m * 0.0013), SKIN, 0.006)
    if glove:
        S.save('nu'); G = box((0, -0.045, 0), (0.09, 0.072, 0.09)) - box((0, -0.16, 0), (0.2, 0.041, 0.2)); S.wrap(G, 0.0028, LEA, 'nu', 0.002)
        for q in range(4): x = t * (0.029 - q * 0.0193) * b; S.wrap(box((x, -0.112, -0.014), (0.0102, 0.014, 0.034)), 0.0026, LEA, 'nu', 0.002)
        S.wrap(slab(1, -0.004, 0.016), 0.006, LEA2, ku=0.002); S.add(box((t * -0.004, 0.006, 0.030), (0.011, 0.010, 0.0035), 0.002), MET)
        for q in range(4): S.add(ell((t * (0.029 - q * 0.0193) * b, -0.086, 0.0165 * b), (0.0062, 0.0062, 0.0055)), MET, 0.001)
    if kind == 'pick': S.add(ell(((T[3][0] + tips[0][0]) / 2, -0.118, -0.050), (0.0022, 0.017, 0.013), euler(0.4, 0, 0)), GLOW)
    return S.mesh()

# ------------------------------------------------------------------ têtes (origine à la base du crâne)
def skull(S, sc=1.0, jaw=1.0):
    S.add(ell((0, 0.205, -0.014), (0.080, 0.094, 0.099)), SKIN); S.add(ell((0, 0.135, 0.022), (0.064 * jaw, 0.074, 0.070)), SKIN, 0.03); S.add(ell((0, 0.075, 0.066), (0.030 * jaw, 0.021, 0.021)), SKIN, 0.03); S.add(cap((0, -0.10, -0.02), (0, 0.10, -0.012), 0.063 * jaw, 0.055 * jaw), SKIN, 0.03)
    for s in sg:
        S.add(cap((s * 0.062 * jaw, 0.115, -0.005), (s * 0.026 * jaw, 0.073, 0.062), 0.018), SKIN, 0.025); S.add(ell((s * 0.047, 0.152, 0.062), (0.022, 0.014, 0.018)), SKIN, 0.02); S.add(ell((s * 0.083, 0.165, -0.012), (0.010, 0.031, 0.019), euler(0.15, s * 0.4, 0)), SKIN, 0.008); S.cut(ell((s * 0.034, 0.182, 0.089), (0.021, 0.013, 0.018)), 0.016); S.add(ball((s * 0.033, 0.181, 0.068), 0.0135), DARK, 0.0); S.tube([(s * 0.018, -0.09, 0.05), (s * 0.035, 0.0, 0.034), (s * 0.062, 0.105, -0.018)], 0.010, SKIN, 0.02)
    S.add(cap((0, 0.193, 0.088), (0, 0.145, 0.108), 0.0095, 0.0125), SKIN, 0.014); S.add(ell((0, 0.105, 0.089), (0.023, 0.0062, 0.010)), SKIN, 0.006); S.add(ell((0, 0.095, 0.086), (0.020, 0.0075, 0.010)), SKIN, 0.006); S.cut(box((0, 0.1005, 0.100), (0.021, 0.0012, 0.012)), 0.004); S.save('peau')
def grooves(freq, amp, seed=0): 
    def f(x, y, z): a = np.arctan2(x, z); return (np.sin(a * freq + noise(x + F(seed), y * 0.35, z, 14) * 1.6) * 0.6 + np.sin(a * freq * 2.3 + noise(x, y * 0.4, z, 20) * 2) * 0.4) * F(amp)
    return f
def hairline(S, cover=0.0, amp=0.0035):
    S.wrap(ell((0, 0.215, -0.035 + cover), (0.13, 0.125, 0.115)) - box((0, 0.10, 0.10), (0.2, 0.11, 0.085), 0.03, euler(-0.5, 0, 0)), 0.010, HAIR, 'peau', 0.008); S.push(ell((0, 0.19, -0.02), (0.14, 0.16, 0.15)), grooves(30, amp), 0.01, [HAIR])

def head_vesper0(S):
    skull(S); hairline(S); m = (box((0, 0.197, 0.10), (0.092, 0.036, 0.075), 0.02) | ell((0, 0.165, 0.10), (0.030, 0.032, 0.06))) | ell((0, 0.236, 0.075), (0.045, 0.032, 0.05)); S.wrap(m, 0.0065, MET, 'peau', 0.004, 0.0)
    for s in sg:
        S.add(cap((s * 0.055, 0.214, 0.078), (s * 0.083, 0.258, 0.052), 0.0125, 0.0085), MET, 0.010); S.tube([(s * 0.083, 0.256, 0.052), (s * 0.103, 0.300, 0.022), (s * 0.108, 0.352, -0.012)], 0.0095, MET, 0.006, r1=0.002); S.tube([(s * 0.079, 0.232, 0.060), (s * 0.108, 0.262, 0.024), (s * 0.124, 0.300, -0.012)], 0.0075, MET, 0.006, r1=0.0018)
        S.cut(ell((s * 0.034, 0.184, 0.098), (0.0205, 0.0088, 0.03), euler(0, 0, s * 0.30)), 0.003); S.add(ell((s * 0.034, 0.184, 0.083), (0.020, 0.0085, 0.011), euler(0, 0, s * 0.30)), GLOW); S.tube([(s * 0.012, 0.192, 0.106), (s * 0.035, 0.203, 0.100), (s * 0.068, 0.216, 0.077)], 0.0055, MET, 0.004); S.tube([(s * 0.008, 0.214, 0.099), (s * 0.026, 0.236, 0.090), (s * 0.05, 0.243, 0.074), (s * 0.044, 0.226, 0.084), (s * 0.03, 0.222, 0.092)], 0.0028, MET2, 0.001); S.tube([(s * 0.014, 0.155, 0.112), (s * 0.034, 0.160, 0.093), (s * 0.062, 0.176, 0.068), (s * 0.078, 0.196, 0.038)], 0.0038, MET2, 0.002)
        S.add(torus((s * 0.087, 0.134, -0.008), 0.009, 0.0022, euler(1.57, 0, 0)), MET)
    S.tube([(0, 0.165, 0.121), (0, 0.205, 0.102), (0, 0.255, 0.086), (0, 0.272, 0.070)], 0.0048, MET, 0.004); S.add(ell((0, 0.236, 0.096), (0.008, 0.011, 0.006)), GLOW)
def beard(S):
    for p, r in [((0, 0.045, 0.070), (0.060, 0.062, 0.042)), ((0, -0.02, 0.085), (0.050, 0.075, 0.036)), ((0, -0.10, 0.085), (0.034, 0.075, 0.026))]: S.add(ell(p, r), HAIR, 0.03)
    for s in sg: S.add(cap((s * 0.066, 0.125, 0.018), (s * 0.044, 0.045, 0.062), 0.020, 0.026), HAIR, 0.02); S.tube([(s * 0.028, 0.0, 0.105), (s * 0.034, -0.07, 0.115), (s * 0.030, -0.15, 0.108), (s * 0.026, -0.215, 0.100)], 0.0165, HAIR, 0.006, r1=0.008); S.tube([(s * 0.006, 0.117, 0.108), (s * 0.034, 0.098, 0.106), (s * 0.052, 0.055, 0.102)], 0.0125, HAIR, 0.006, r1=0.005)
    S.push(box((0, -0.05, 0.08), (0.13, 0.20, 0.09)), grooves(46, 0.0042, 3), 0.01, [HAIR]); 
    for s in sg:
        for y, x in ((-0.06, 0.0335), (-0.135, 0.031), (-0.195, 0.027)): S.add(cyl((s * x, y, 0.113 - max(0, -y - 0.1) * 0.12), 0.0205 - (0.004 if y < -0.17 else 0), 0.009, euler(-0.05, 0, 0), 0.003), MET, 0.001)
# ------------------------------------------------------------------ fiches
W = dict(vesper=0.94, magne=1.24, ivoire=0.88, tonnerre=1.12)
TETE = dict(magne=((-0.29, -0.24, -0.20), (0.29, 0.50, 0.20)), ivoire=((-0.16, -0.16, -0.16), (0.16, 0.47, 0.40)), tonnerre=((-0.29, -0.16, -0.26), (0.29, 0.53, 0.24)), vesper=((-0.20, -0.16, -0.18), (0.20, 0.44, 0.17))); TETE_H = dict(magne=1.25, ivoire=1.1, tonnerre=1.25)
TRIS = dict(magne=15000, ivoire=11500, tonnerre=14000, vesper=11500); TRIS_T = dict(magne=6500, ivoire=5200, tonnerre=8000, vesper=4600)
def palette0(n):
    skin = dict(vesper=(0xc99478, 0xb97c60), magne=(0xb67f5f, 0x9c6446), ivoire=(0xa9aeb6, 0x8d929c), tonnerre=(0xbd8866, 0xa56d4c))[n]; brass, gun, sil = dict(c=0xb98534, c2=0x7f5a24, g=0.80, m=0.92, wear=0.75, wc=0xffd98a, dirt=0.75, vary=0.7, gv=0.16), dict(c=0x4b4e55, c2=0x33343a, g=0.70, m=0.88, wear=0.8, wc=0xb9bec8, dirt=0.7, vary=0.8, gv=0.2), dict(c=0x9aa3ae, c2=0x6c747e, g=0.80, m=0.92, wear=0.7, wc=0xf0f6ff, dirt=0.75, vary=0.7, gv=0.16)
    P = {SKIN: Mat(*skin, g=0.36, grain=0.10, scale=260, dirt=0.45, vary=0.35), DARK: Mat(0x0b0a0c, g=0.4), BONE: Mat(0xe2d8bf, 0xb9a57d, g=0.42, grain=0.12, scale=120, dirt=0.95, wear=0.3, wc=0xf6efdc, vary=0.8)}
    lea = lambda c, c2, wc, g=0.50: Mat(c, c2, g=g, grain=0.20, scale=170, wear=0.55, wc=wc, dirt=0.55, vary=0.7, gv=0.16); clo = lambda c, c2: Mat(c, c2, g=0.16, grain=0.14, scale=330, dirt=0.5, vary=0.6)
    if n == 'vesper': P.update({CLOTH: lea(0x4a0f16, 0x2c080d, 0x9a4038, 0.58), CLOTH2: lea(0x15101a, 0x0c090f, 0x4a4050, 0.62), LEA: lea(0x2a160f, 0x1a0d09, 0x7a4a30), LEA2: lea(0x17131a, 0x0d0b10, 0x4c4452), MET: Mat(**brass), MET2: Mat(0x5a3f1e, 0x3a2914, g=0.7, m=0.85, wear=0.9, wc=0xe0b060, dirt=0.7), BOOT: lea(0x141116, 0x0b090c, 0x4a4450, 0.68), HAIR: Mat(0x7a1a0c, 0x4a0d07, g=0.45, dirt=0.7), GLOW: Mat(0xffb030, g=0.8, e=1.0), PANT: lea(0x18151b, 0x100d12, 0x45404a, 0.55), FUR: Mat(0x333333)})
    if n == 'magne': P.update({CLOTH: clo(0x24211f, 0x171514), CLOTH2: clo(0x3a2a20, 0x261a13), LEA: lea(0x5a3820, 0x3a2213, 0xa8764a, 0.42), LEA2: lea(0x2a1a10, 0x1a100a, 0x7a5236), MET: Mat(**gun), MET2: Mat(0x2b2c31, 0x1c1d21, g=0.62, m=0.85, wear=0.95, wc=0x9aa0ab, dirt=0.6), BOOT: lea(0x231812, 0x140d09, 0x6a4a34, 0.45), HAIR: Mat(0x5c3a20, 0x38220f, g=0.35, dirt=0.8, wear=0.4, wc=0x9a6a3c), GLOW: Mat(0xff5a1a, g=0.8, e=1.0), PANT: clo(0x2c2c30, 0x1c1c20), FUR: Mat(0x444444)})
    if n == 'ivoire': P.update({CLOTH: clo(0x1a2028, 0x0f1318), CLOTH2: Mat(0x9c958a, 0x6f685e, g=0.14, grain=0.16, scale=300, dirt=0.8, vary=0.9), LEA: lea(0x20232a, 0x14161b, 0x59606c), LEA2: lea(0x2e2620, 0x1c1713, 0x6e5e50), MET: Mat(**sil), MET2: Mat(0x4a4e55, g=0.7, m=0.9), BOOT: lea(0x14161b, 0x0b0c10, 0x474e5a, 0.62), HAIR: Mat(0xc3ccd8, 0x97a1b0, g=0.5, dirt=0.6), GLOW: Mat(0x5fe0ff, g=0.8, e=1.0), PANT: lea(0x181b21, 0x0f1115, 0x424954), FUR: Mat(0x14161d, 0x262b38, g=0.55, dirt=0.6, wear=0.5, wc=0x5a6478, vary=1.0, gv=0.2)})
    if n == 'tonnerre': P.update({CLOTH: clo(0x201820, 0x141014), CLOTH2: clo(0x3a2030, 0x24141e), LEA: lea(0x3a2114, 0x23130b, 0x86583a, 0.48), LEA2: lea(0x1e1512, 0x120c0a, 0x5a4438), MET: Mat(**{**brass, 'c': 0x9a6f3a, 'c2': 0x63451f}), MET2: Mat(0x4a3a28, g=0.6, m=0.85), BOOT: lea(0x20170f, 0x120c08, 0x664a30, 0.42), HAIR: Mat(0x17131c, 0x0c0a10, g=0.5, dirt=0.6), GLOW: Mat(0xc060ff, g=0.8, e=1.0), PANT: lea(0x1d1a20, 0x121014, 0x48424e, 0.45), FUR: Mat(0x6a5236, 0x35281a, g=0.18, grain=0.2, scale=90, dirt=0.9, wear=0.5, wc=0xa58a60, vary=1.0)})
    return P
def runes(v, m, col, orm):
    """Tatouages incandescents du batteur."""
    x, y, z = v.T; f = np.zeros(len(v)); on = (m == SKIN); T = [[(0.03, 1.50), (0.10, 1.53), (0.17, 1.55), (0.21, 1.50)], [(0.05, 1.44), (0.13, 1.475), (0.19, 1.45)], [(0.02, 1.33), (0.075, 1.36), (0.13, 1.33)], [(0.035, 1.27), (0.09, 1.30), (0.13, 1.26)], [(0.03, 1.21), (0.08, 1.235), (0.115, 1.20)], [(0.10, 1.53), (0.13, 1.475)], [(0.075, 1.36), (0.09, 1.30), (0.08, 1.235)]]
    for l in T:
        for a, b in zip(l[:-1], l[1:]): a, b = np.array(a), np.array(b); d = b - a; q = np.clip(((np.abs(x) - a[0]) * d[0] + (y - a[1]) * d[1]) / (d @ d), 0, 1); r = np.hypot(np.abs(x) - a[0] - q * d[0], y - a[1] - q * d[1]); f = np.maximum(f, step(0.0046, 0.0022, r) * (z > 0.0))
    f = f * on; k = f[:, None]; col[:] = col * (1 - k) + hx(0xb050ff) * k; orm[:, 2] = np.maximum(orm[:, 2], f * 0.55); s = step(0.013, 0.004, 0.012 - f * 0.012) * 0

def weights_for(B, w):
    seg = {'pelvis': ((0, 0.98, 0), (0, 1.10, 0), 0.13 * w), 'chest': ((0, 1.24, 0), (0, 1.52, 0), 0.15 * w), 'head': ((0, 1.68, 0.0), (0, 1.85, 0), 0.10)}
    for i in (0, 1): S, E, Wr = B[f'arm{i}'][0], B[f'fore{i}'][0], B[f'hand{i}'][0]; fd = unit(Wr - E); K, an, hip = B[f'shin{i}'][0], B[f'foot{i}'][0], B[f'thigh{i}'][0]; seg[f'arm{i}'] = (S + unit(E - S) * 0.05, E, 0.05); seg[f'fore{i}'] = (E, Wr, 0.045); seg[f'thigh{i}'] = (hip + unit(K - hip) * 0.10, K, 0.08); seg[f'shin{i}'] = (K, an + unit(K - an) * 0.05, 0.05); seg[f'foot{i}'] = (an + v3(0, -0.02, 0), an + B[f'foot{i}'][1] @ v3(0, -0.04, 0.15), 0.045)
    par = {'pelvis': ['chest', 'thigh0', 'thigh1'], 'chest': ['pelvis', 'head', 'arm0', 'arm1'], 'head': ['chest']}
    for i in (0, 1): par[f'thigh{i}'] = ['pelvis', f'shin{i}']; par[f'shin{i}'] = [f'thigh{i}', f'foot{i}']; par[f'foot{i}'] = [f'shin{i}']; par[f'arm{i}'] = ['chest', f'fore{i}']; par[f'fore{i}'] = [f'arm{i}']
    if 'c5' in B:
        for i in (0, 1): S, E, Wr = B[f'c{i}'][0], B[f'c{i + 2}'][0], B[f'c{i + 4}'][0]; seg[f'c{i}'] = (S + unit(E - S) * 0.05, E, 0.05); seg[f'c{i + 2}'] = (E, Wr, 0.045); par[f'c{i}'] = ['chest', f'c{i + 2}']; par[f'c{i + 2}'] = [f'c{i}']; par['chest'].append(f'c{i}')
    N = list(seg); A = np.zeros((len(N), len(N)), bool)
    for a in N: A[N.index(a), [N.index(b) for b in par[a]] + [N.index(a)]] = True
    def f(p, blend=0.055):
        D = np.zeros((len(p), len(N)))
        for i, n in enumerate(N): a, b, r = seg[n]; a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; q = np.clip((p - a) @ d / (d @ d), 0, 1); D[:, i] = np.linalg.norm(p - a - q[:, None] * d, axis=1) - r
        k = D.argmin(1); m = D[np.arange(len(p)), k]; wt = np.clip(1 - (D - m[:, None]) / blend, 0, 1) ** 2 * A[k]; O = np.zeros((len(p), len(BN)))
        for i, n in enumerate(N): O[:, BI[n]] = wt[:, i]
        return O / O.sum(1, keepdims=True)
    return f
def habits(sep, P, teinte, hi, lo, sc=1.0):
    """Vêtements sculptés à part : maillage fin, maillage léger, et numéro de pièce pour l'ossature."""
    plis = [None]; out = []
    for o in lo: marque(o, 0)
    for nm, T in sep.items():
        m = T.mesh()
        if getattr(T, 'doublure', None): # face intérieure : la surface regarde vers le corps
            a, b, rx = T.doublure; v = m['v']; d = np.stack([v[:, 0] / rx ** 2, v[:, 1] * 0, (v[:, 2] + 0.05) / 0.125 ** 2], 1); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; m['m'] = np.where((m['m'] == a) & ((m['n'] * d).sum(1) < -0.12), np.uint8(b), m['m'])
        c, o, g = shade(m, P, teinte); hi.append(mesh(nm, m['v'], m['q'], c, o, g)); hi[-1]['piece_k'] = len(plis); q = reduce(hi[-1], int(getattr(T, 'tris', 4200) * sc), 'l_' + nm); lo.append(marque(q, len(plis))); plis.append(T.pli); out.append(m); log('pièce', nm, ntri(q))
    return plis, out
def cuit(low, hi, pcs, *a):
    """Cuisson pièces écartées : le tissu ne déteint pas sur la peau voisine."""
    co = np.zeros(len(pcs) * 3, F); low.data.vertices.foreach_get('co', co); d = co.reshape(-1, 3).copy(); d[:, 0] += pcs * 3.0; low.data.vertices.foreach_set('co', d.ravel()); low.data.update()
    H = [o for o in hi if o.get('piece_k')]
    for o in H: o.data.transform(Matrix.Translation((3.0 * o['piece_k'], 0, 0)))
    R = bake(low, hi, *a); low.data.vertices.foreach_set('co', co); low.data.update(); [o.data.transform(Matrix.Translation((-3.0 * o['piece_k'], 0, 0))) for o in H]; return R
def poids_tissus(p, pc, plis, O):
    for i, pl in enumerate(plis):
        if pl is None: continue
        q = pc == i
        if q.any(): O[q] = poids.basque(p[q], pl[1]) if pl[0] == poids.PAN else poids.jupe(p[q], *pl[1:]) if pl[0] == poids.JUPE else np.eye(len(BN))[BI[pl[1]]][None]
    return O
def plumes(L, fine):
    """Plumes : fines pour la cuisson (barbes gravées), en huit facettes pour le jeu."""
    V, Q, C = [], [], []; nu, nx = (16, 9) if fine else (4, 3); us = np.linspace(0, 1, nu + 1); xs = np.linspace(-1, 1, nx)
    for p, T, l, k in L:
        b = sum(len(v) for v in V); g = []
        for u in us:
            wd = 0.0185 * k * max(0.06, np.sin(np.pi * min(1, 0.10 + 0.88 * u)) ** 0.65)
            for x in xs: z = -0.030 * u * u - abs(x) ** 1.5 * wd * 0.35 + (0.0007 * np.sin((u * 60 + abs(x) * 9)) + 0.0011 * (abs(x) < 0.15) if fine else 0); g.append(p + T @ v3(x * wd, -u * l, z)); C.append((u, x))
        V.append(np.array(g)); Q += [(b + i * nx + j, b + i * nx + j + 1, b + (i + 1) * nx + j + 1, b + (i + 1) * nx + j) for i in range(nu) for j in range(nx - 1)]
    V = np.concatenate(V); C = np.array(C); n = noise(*V.T, 30, 2)[:, None] * 0.12; col = hx(0x12141b) * (1 - C[:, :1] * 0.5) + hx(0x3a4360) * C[:, :1] * 0.5 + n * 0.25; e = (np.abs(C[:, 1:]) < 0.15) * 0.25; col = col * (1 - e) + hx(0x8a8fa0) * e; orm = np.zeros_like(col); orm[:, 0] = 0.55 + n[:, 0]; return V, np.array(Q)[:, ::-1], np.clip(col, 0, 1), orm

def build(n, fast=False, view=True):
    import musiciens as mu; fresh(); w = W[n]; quatre = n == 'tonnerre'; B, J = rest4(w) if quatre else rest(w); P = mu.palette(n); mains = ['hand0', 'hand1'] + (['c4', 'c5'] if quatre else []); tb = TETE.get(n, ((-0.25, -0.24, -0.20), (0.25, 0.40, 0.36))); teinte = mu.TEINTE.get(n); hb = 0.0055 if fast else 0.0032; hh = 0.003 if fast else 0.0017; X = 0.70 if n in ('magne', 'ivoire') else 0.84 if quatre else 0.62; Y1 = 1.84 if n != 'tonnerre' else 1.98; Z1 = 0.56 if quatre else 0.46
    S = Sculpt((-X, -0.02, -0.46), (X, Y1, Z1), hb); getattr(mu, n)(S, w, J); S.cut(slab(1, 1.70, 3) & box((0, 1.8, 0.02), (0.085, 0.3, 0.12))); log(n, 'corps sculpté', S.n); pl = getattr(S, 'plumes', None); sep = S.sep; b = S.mesh(); del S; log('peau', len(b['v']))
    H = Sculpt(*tb, hh * TETE_H.get(n, 1)); getattr(mu, 'head_' + n)(H); plt = getattr(H, 'plumes', None); H.cut(slab(1, -9, -0.08) & box((0, 0, -0.1), (1, 1, 0.13))) ; hd = H.mesh(); del H; hd['v'] = hd['v'] + B['head'][0]; log('tête', len(hd['v'])); objs = []; kinds = ('fist',) * 4 if quatre else ('pick', 'fret'); hs = []
    for i, hb_ in enumerate(mains): m = hand(kinds[i], 1 if i % 2 == 0 else -1, True, 0.0022 if fast else 0.0013, P, {'magne': 1.16, 'ivoire': 0.95}.get(n, 1.03)); m['loc'] = m['v']; o, R = B[hb_]; m['v'] = m['v'] @ R.T + o; m['n'] = m['n'] @ R.T; hs.append(m)
    hi = []; sc = 0.5 if fast else 1
    for nm, M in [('corps', b), ('tete', hd)] + [(f'main{i}', h) for i, h in enumerate(hs)]: c, o, g = shade(M, P, teinte if nm == 'corps' else None); hi.append(mesh(nm, M['v'], M['q'], c, o, g))
    lo = [reduce(o, t, 'l_' + o.name) for o, t in zip(hi, [int(k * sc) for k in (TRIS[n], TRIS_T[n], 1200, 1200, 1200, 1200)])]; log('réduit', [ntri(o) for o in lo])
    if pl: hi.append(mesh('plumes', *plumes(pl, True))); lo.append(mesh('l_plumes', *plumes(pl, False))); log(len(pl), 'plumes')
    plis, _ = habits(sep, P, None, hi, lo, sc)
    for k, T in enumerate(sep.values()): # plumes cousues sur un vêtement : elles en partagent les os
        if getattr(T, 'plumes', None): hi.append(mesh('plumes_p', *plumes(T.plumes, True))); hi[-1]['piece_k'] = k + 1; lo.append(marque(mesh('l_plumes_p', *plumes(T.plumes, False)), k + 1)); log(len(T.plumes), 'plumes du bas')
    if plt: L_ = [(p + B['head'][0], *q) for p, *q in plt]; plis.append((poids.RIGIDE, 'head')); hi.append(mesh('plumes_t', *plumes(L_, True))); hi[-1]['piece_k'] = len(plis) - 1; lo.append(marque(mesh('l_plumes_t', *plumes(L_, False)), len(plis) - 1))
    del sep
    f = weights_for(B, w); low = join(lo, n); unwrap(low, 62, 0.0035, lambda p: np.where(p[:, 1] > 1.60, 1.5, np.where((np.abs(p[:, 0]) > 0.24) & (p[:, 2] > 0.2), 1.25, 1.0)) * np.where((p[:, 1] < 1.0) & (p[:, 2] < -0.02), 0.85, 1.0)); log('déplié')
    pcs = marques(low); size = 512 if fast else 1536; R = cuit(low, hi, pcs, size, 0.010, 0.026, 8 if fast else 40, 0.45)
    inv = [(B[k][0], B[k][1]) for k in mains]
    def weights(p, iv=None):
        O = f(p); pc = pcs if iv is None else pcs[iv]
        h = p[:, 1] > 1.70; h &= (np.abs(p[:, 0]) < 0.30) & (n != 'magne' or True) & ~((np.abs(p[:, 0]) > 0.075) & (p[:, 2] < -0.15) & (n == 'magne')) & ~((np.abs(p[:, 0]) > 0.13) & (p[:, 1] < 1.80) & (n in ('ivoire', 'vesper', 'tonnerre'))); O[h] = 0; O[h, BI['head']] = 1
        for i, hb_ in enumerate(mains):
            l = (p - inv[i][0]) @ inv[i][1]; s = np.clip((0.035 - l[:, 1]) / 0.03, 0, 1); q = (np.abs(l[:, 0]) < 0.08) & (np.abs(l[:, 2]) < 0.125) & (l[:, 1] < 0.035) & (l[:, 1] > -0.2); s = s * q; O *= (1 - s)[:, None]; O[:, BI[hb_]] += s
            if i == 1 and not quatre:
                b1 = np.maximum(np.clip((-0.086 - l[:, 1]) / 0.012, 0, 1), np.clip((-0.026 - l[:, 2]) / 0.012, 0, 1) * (l[:, 1] < -0.058)) * q; fi = np.clip(np.round((0.029 + l[:, 0]) / 0.0193), 0, 3).astype(int); r = np.arange(len(p)); O[r, BI['f0'] + fi] += O[:, BI['hand1']] * b1; O[:, BI['hand1']] *= 1 - b1
        return poids_tissus(p, pc, plis, O)
    skin_blend(low, B, weights, n)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); os.makedirs(out, exist_ok=True); rows = [[round(float(x), 5) for x in np.concatenate([B[k][1].T.ravel(), B[k][0]])] for k in BN if k in B]
    g = geometry(low, weights); g[0]['bones'] = rows; pack(os.path.join(out, n + '.bin'), [g], [(n, im := images(R))])
    np.savez_compressed(os.path.join(TMP, n + '-bake.npz'), **{k: (np.clip(v, 0, 1) * 255).astype(np.uint8) for k, v in R.items()}) if TMP else None
    if view: VW(n, low, R)
    if not fast: save(os.path.join(SRC, n + '.blend'), [low], [(n, im)], [bpy.data.objects[n + '_squelette']])
    return low, hi, R
def skin_blend(low, B, weights, n):
    """Squelette et poids dans le fichier Blender, pour pouvoir poser le personnage à la main."""
    a = bpy.data.armatures.new(n + '_os'); o = bpy.data.objects.new(n + '_squelette', a); bpy.context.scene.collection.objects.link(o); only(o); bpy.ops.object.mode_set(mode='EDIT'); L = dict(pelvis=-0.12, chest=-0.42, head=-0.22, thigh=0.47, shin=0.46, foot=0.1, arm=0.31, fore=0.30, hand=0.16); par = dict(chest='pelvis', head='chest', thigh='pelvis', shin='thigh', foot='shin', arm='chest', fore='arm', hand='fore')
    for k in BN:
        if k not in B: continue
        b = a.edit_bones.new(k); p, R = B[k]; base = ('arm' if k in ('c0', 'c1') else 'fore' if k in ('c2', 'c3') else 'hand') if k[0] == 'c' and k[1:].isdigit() else k.rstrip('01'); e = p - R[:, 1] * L[base]; b.head = p @ YUP.T; b.tail = e @ YUP.T; q = {'c0': 'chest', 'c1': 'chest', 'c2': 'c0', 'c3': 'c1', 'c4': 'c2', 'c5': 'c3'}.get(k) or par.get(base)
        if q: b.parent = a.edit_bones[q if q in a.edit_bones else q + k[-1]]
    bpy.ops.object.mode_set(mode='OBJECT'); co = np.zeros(len(low.data.vertices) * 3, F); low.data.vertices.foreach_get('co', co); O = weights(co.reshape(-1, 3).astype(float) @ YUP); O[:, BI['pelvis']] += O[:, BI['c0']:].sum(1) * (n != 'tonnerre'); O[:, BI['hand1']] += O[:, BI['f0']:BI['c0']].sum(1)
    for k in B:
        g = low.vertex_groups.new(name=k); c = O[:, BI[k]]
        for i in np.flatnonzero(c > 0.004): g.add([int(i)], float(c[i]), 'REPLACE')
    m = low.modifiers.new('Squelette', 'ARMATURE'); m.object = o; low.parent = o
TMP = os.environ.get('LARSEN_TMP', '')
def VW(n, low, R):
    bpy.data.objects[n + '_squelette'].hide_render = True
    preview(os.path.join(TMP, n + '-face.png'), [low], R, (0.55, 1.35, 3.3), (0, 0.98, 0), (620, 900), 36); preview(os.path.join(TMP, n + '-tete.png'), [low], R, (0.35, 1.78, 1.35), (0, 1.62, 0), (620, 620), 34); preview(os.path.join(TMP, n + '-dos.png'), [low], R, (-1.3, 1.5, -3.0), (0, 0.98, 0), (520, 900), 36)
if __name__ == '__main__': build(sys.argv[1], 'vite' in sys.argv)

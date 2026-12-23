# Les quatre musiciens de Fonte Noire : anatomie, vêtements, masques. Usage : python corps.py <nom> [apercu]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from forge import *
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
def boots(S, j, top=0.36, mat=BOOT, buckles=3, met=MET, toe=False):
    s, an, K = j['s'], j['an'], j['K']; Y = euler(0, s * 0.30, 0); o = v3(an[0], 0, an[2]); L = lambda *p: Y @ v3(*p) + o; ax = unit(K - an)
    S.add(cap(an + ax * 0.0, an + ax * top, 0.052, 0.062), mat, 0.02); S.add(ell(L(0, 0.052, 0.085), (0.050, 0.044, 0.105), Y), mat, 0.03); S.add(ell(L(0, 0.05, -0.02), (0.044, 0.050, 0.055), Y), mat, 0.03); S.add(cap(L(0, 0.09, 0.03), L(0, 0.062, 0.12), 0.040, 0.036), mat, 0.03); S.cut(slab(1, -0.2, 0.028)); S.push(cap(an, an + ax * top, 0.09), folds(an, an + ax * top, 6, 0.004, s, 0.2), 0.02, [mat])
    S.save('botte'); S.wrap(box(L(0, 0.018, 0.105), (0.09, 0.017, 0.125), 0.004, Y), 0.0065, DARK, 'botte', 0.003); S.wrap(box(L(0, 0.0, 0.105), (0.09, 0.020, 0.115), 0.0, Y) & slab(1, 0.0, 0.03), 0.030, DARK, 'botte', 0.004); S.wrap(box(L(0, 0.018, -0.045), (0.09, 0.024, 0.048), 0.004, Y), 0.0075, DARK, 'botte', 0.003)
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
def tails(S, w, mat, lining, y0=1.06, y1=0.42, flare=0.17, gap=0.05, t=0.010, seed=0.0, front=0.05, ragged=0.03):
    """Basques du manteau : coque évasée fendue dans le dos, avec de vrais plis."""
    def f(x, y, z):
        k = np.clip((F(y0) - y) / F(y0 - y1), 0, 1.15); a = np.arctan2(x, -z); zz = z + F(0.01) + k * F(0.07); fl = np.sin(a * 7 + F(seed) + noise(x, y * 0.3, z, 6) * 0.8) * (k * F(0.018)) + noise(x + F(seed), y * 0.5, z, 16) * F(0.004) * k; r = np.sqrt((x / F(0.158 * w)) ** 2 + (zz / F(0.125)) ** 2); R0 = 1 + k * F(flare / 0.14) * (0.75 + 0.25 * np.cos(a)); d = np.abs((r - R0) * F(0.135) - fl) - F(t / 2); e = y - F(y0); b = F(y1) + noise(a * 0.5, F(seed), F(0.0), 9, 2) * F(ragged) - y; sl = F(gap) * np.clip(k * 1.6 - 0.25, 0, 1) - np.abs(x) - (z > 0.0) * 9.0; fr = z - F(front) - k * F(0.02); return np.maximum(np.maximum(np.maximum(d, e), np.maximum(b, sl)), fr)
    S.add(fn(f, (-0.42, y1 - 0.06, -0.46), (0.42, y0, 0.12)), mat, 0.006)
    def g(x, y, z): k = np.clip((F(y0) - y) / F(y0 - y1), 0, 1.15); a = np.arctan2(x, -z); zz = z + F(0.01) + k * F(0.07); r = np.sqrt((x / F(0.158 * w)) ** 2 + (zz / F(0.125)) ** 2); R0 = 1 + k * F(flare / 0.14) * (0.75 + 0.25 * np.cos(a)); fl = np.sin(a * 7 + F(seed) + noise(x, y * 0.3, z, 6) * 0.8) * (k * F(0.018)); return (r - R0) * F(0.135) - fl
    S.paint(fn(g, (-0.42, y1 - 0.06, -0.46), (0.42, y0 - 0.03, 0.12)), lining, [mat])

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

def head_vesper(S):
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
def head_magne(S):
    skull(S, 1, 1.12); hairline(S); beard(S); V = ell((0, 0.205, -0.004), (0.108, 0.118, 0.122)); I = ell((0, 0.205, -0.008), (0.098, 0.110, 0.112)); S.add((V - I) & box((0, 0.27, 0), (0.2, 0.068, 0.2)), MET2, 0.0)
    f = (cyl((0, 0.185, 0.0), 0.119, 0.068, None, 0.006) - cyl((0, 0.185, 0.0), 0.109, 0.2)) & box((0, 0.18, 0.10), (0.2, 0.2, 0.108)); S.add(f, MET, 0.004); S.cut(cap((-0.066, 0.196, 0.13), (0.066, 0.196, 0.13), 0.0072) & box((0, 0.196, 0.13), (0.2, 0.1, 0.05)), 0.002); S.add(cyl((0, 0.196, 0.0), 0.1115, 0.0125) & box((0, 0.196, 0.10), (0.092, 0.02, 0.09)), GLOW); S.tube([(-0.105, 0.222, 0.062), (-0.066, 0.222, 0.103), (0, 0.226, 0.123), (0.066, 0.222, 0.103), (0.105, 0.222, 0.062)], 0.0085, MET2, 0.004); S.tube([(0, 0.232, 0.120), (0, 0.29, 0.085), (0, 0.325, 0.02), (0, 0.318, -0.06), (0, 0.27, -0.112)], 0.0115, MET2, 0.005)
    for s in sg:
        for q in range(5): S.cut(cap((s * (0.016 + q * 0.013), 0.166 - q * 0.002, 0.12), (s * (0.020 + q * 0.014), 0.142, 0.12), 0.0028) & box((0, 0.15, 0.12), (0.1, 0.1, 0.05)), 0.001, DARK)
        S.add(cyl((s * 0.116, 0.200, 0.008), 0.024, 0.009, euler(0, 0, 1.5708), 0.003), MET2, 0.002); S.add(ball((s * 0.127, 0.200, 0.008), 0.009), MET, 0.002)
        for q in range(4): a = 0.35 + q * 0.36; S.add(ball((s * np.sin(a) * 0.1195, 0.244, np.cos(a) * 0.1195), 0.0048), MET2); S.add(ball((s * np.sin(a) * 0.1195, 0.124, np.cos(a) * 0.1195), 0.0048), MET2)
def head_ivoire(S):
    skull(S, 1, 0.92); hairline(S, 0, 0.003); S.wrap(box((0, 0.17, 0.09), (0.088, 0.075, 0.075), 0.03), 0.0075, BONE, 'peau', 0.004); C = [(0, 0.158, 0.085), (0, 0.150, 0.150), (0, 0.128, 0.215), (0, 0.088, 0.275), (0, 0.038, 0.312)]; R = [0.040, 0.033, 0.025, 0.016, 0.005]
    for a, b, r, q in zip(C[:-1], C[1:], R[:-1], R[1:]): S.add(cap(a, b, r, q), BONE, 0.012)
    for s in sg:
        S.tube([(s * 0.034, 0.145, 0.098), (s * 0.029, 0.133, 0.155), (s * 0.021, 0.110, 0.218), (s * 0.011, 0.073, 0.274)], 0.0026, DARK, 0.002, cut=True); S.add(torus((s * 0.040, 0.192, 0.094), 0.0225, 0.0062, euler(1.5708, 0, 0) @ euler(0, 0, -s * 0.45)), MET, 0.002); S.add(ell((s * 0.0395, 0.192, 0.088), (0.0205, 0.0205, 0.011), euler(0, s * 0.45, 0)), GLOW); S.cut(cap((s * 0.020, 0.160, 0.140), (s * 0.034, 0.156, 0.128), 0.0042), 0.002, DARK); S.tube([(s * 0.018, 0.206, 0.108), (s * 0.034, 0.224, 0.100), (s * 0.062, 0.226, 0.080)], 0.007, BONE, 0.006)
        for q in range(4): S.cut(cap((s * 0.012, 0.242 + q * 0.008, 0.098 - q * 0.004), (s * (0.045 - q * 0.007), 0.246 + q * 0.009, 0.080 - q * 0.003), 0.0016), 0.001, DARK)
    S.wrap(box((0, 0.20, -0.02), (0.2, 0.0095, 0.11)), 0.014, LEA2, 'peau', 0.003); S.tube([(0, 0.175, 0.125), (0, 0.215, 0.106), (0, 0.262, 0.088)], 0.0052, BONE, 0.006); S.push(box((0, 0.16, 0.18), (0.1, 0.13, 0.15)), lambda x, y, z: noise(x, y, z, 42, 2) * F(0.0009), 0.01, [BONE])
def horn(S, s, turns=1.32, r0=0.036, R=0.082, c=(0.098, 0.225, -0.035), out=0.075):
    pts, rs = [], []; n = 46
    for i in range(n + 1): u = i / n; a = 0.9 + u * turns * 6.283; q = R * (1 - 0.62 * u); pts.append(v3(s * (c[0] - 0.022 + u * out + 0.02 * np.sin(a)), c[1] + np.sin(a) * q - 0.01, c[2] - np.cos(a) * q + 0.03)); rs.append(r0 * (1 - u) ** 0.8 + 0.004)
    for i in range(n): S.add(cap(pts[i], pts[i + 1], rs[i] * (1.07 if i % 2 else 0.93), rs[i + 1]), FUR, 0.004)
def head_tonnerre(S):
    skull(S, 1, 1.05); hairline(S); S.wrap(ell((0, 0.205, 0.085), (0.085, 0.080, 0.085)), 0.010, BONE, 'peau', 0.004)
    for a, b, r, q in [((0, 0.200, 0.080), (0, 0.140, 0.118), 0.052, 0.038), ((0, 0.140, 0.118), (0, 0.068, 0.142), 0.038, 0.027), ((0, 0.068, 0.142), (0, 0.036, 0.146), 0.027, 0.022)]: S.add(cap(a, b, r, q), BONE, 0.022)
    for s in sg:
        S.add(cap((s * 0.030, 0.226, 0.094), (s * 0.076, 0.214, 0.060), 0.017, 0.015), BONE, 0.012); S.add(cap((s * 0.066, 0.186, 0.072), (s * 0.034, 0.112, 0.124), 0.012, 0.009), BONE, 0.012); S.cut(ell((s * 0.046, 0.190, 0.108), (0.0195, 0.0170, 0.030), euler(0, s * 0.5, s * -0.25)), 0.008, DARK); S.add(ball((s * 0.044, 0.189, 0.082), 0.0100), GLOW); S.cut(ell((s * 0.0115, 0.076, 0.168), (0.0062, 0.021, 0.016), euler(0.2, 0, s * 0.18)), 0.004, DARK)
        for q in range(4): S.add(cap((s * (0.0055 + q * 0.0082), 0.028 + q * 0.006, 0.160 - q * 0.0085), (s * (0.0055 + q * 0.0078), 0.010 + q * 0.006, 0.160 - q * 0.0085), 0.0044, 0.0030), BONE, 0.001)
        S.tube([(s * 0.004, 0.262, 0.098), (s * 0.012, 0.236, 0.115), (s * 0.006, 0.205, 0.124), (s * 0.014, 0.172, 0.134)], 0.0013, DARK, 0.001, cut=True); horn(S, s); S.add(cap((s * 0.050, 0.262, 0.030), (s * 0.095, 0.262, 0.022), 0.030, 0.034), FUR, 0.012)
    S.push(box((0, 0.15, 0.1), (0.12, 0.16, 0.10)), lambda x, y, z: noise(x, y, z, 40, 2) * F(0.0011), 0.01, [BONE])

# ------------------------------------------------------------------ silhouettes
def vesper(S, w, J):
    anatomy(S, w, J, 0.94, 0.4); 
    for j in J.values(): S.wrap(cap(j['hip'], j['K'], 0.16, 0.10) | cap(j['K'], j['an'], 0.10) | box((0, 1.04, 0), (0.3, 0.085, 0.2)), 0.007, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.13), folds(j['hip'], j['K'], 7, 0.0045, j['s']), 0.02, [PANT]); S.tube([S.snap(j['hip'] + (j['K'] - j['hip']) * u + v3(j['s'] * 0.3, 0, 0.02), v3(-j['s'], 0, 0))[0] for u in np.linspace(0.15, 0.95, 12)], 0.0032, MET, 0.001); boots(S, j, 0.37, BOOT, 5)
    S.wrap(box((0, 1.30, 0), (0.3, 0.20, 0.3)), 0.006, LEA2, 'corps', 0.004); tails(S, w, CLOTH, CLOTH2, 1.10, 0.34, 0.20, 0.045, 0.010, 0.4, 0.03)
    op = fn(lambda x, y, z: (F(0.028) + np.clip(y - F(1.10), 0, 1) * F(0.13) - np.abs(x)) * 0.9 - (z < 0) * F(9), (-0.5, 0.9, -0.5), (0.5, 1.8, 0.5)); S.wrap(box((0, 1.33, 0), (0.24 * w + 0.03, 0.27, 0.3), 0.05) & op, 0.015, CLOTH, 'corps', 0.006, 0.0)
    for j in J.values():
        s = j['s']; e = j['E'] + (j['W'] - j['E']) * 0.80; S.wrap(cap(j['S'] + v3(-s * 0.02, 0.03, 0), j['E'], 0.115, 0.10) | cap(j['E'], e, 0.10, 0.10), 0.013, CLOTH, 'corps', 0.005, 0.02); S.push(cap(j['S'], j['E'], 0.12), folds(j['S'], j['E'], 6, 0.0055, s), 0.03, [CLOTH]); S.push(cap(j['E'], e, 0.11), folds(j['E'], e, 6, 0.005, s + 3), 0.03, [CLOTH]); fd = unit(j['W'] - j['E']); S.wrap(cyl(e - fd * 0.030, 0.13, 0.034, frame(j['E'], j['W'], (0, 0, 1))), 0.022, CLOTH2, 'corps', 0.005); S.tube([S.snap(e - fd * 0.062 + (np.cos(a) * frame(j['E'], j['W'], (0, 0, 1))[:, 0] + np.sin(a) * frame(j['E'], j['W'], (0, 0, 1))[:, 2]) * 0.2, -(np.cos(a) * frame(j['E'], j['W'], (0, 0, 1))[:, 0] + np.sin(a) * frame(j['E'], j['W'], (0, 0, 1))[:, 2]))[0] for a in np.linspace(0, 6.283, 17)], 0.0035, MET)
        # revers, passepoil et col montant
        S.tube([(s * 0.036, 1.10, 0.118), (s * 0.048, 1.22, 0.119), (s * 0.066, 1.36, 0.125), (s * 0.082, 1.47, 0.117), (s * 0.078, 1.56, 0.083)], 0.017, CLOTH2, 0.004, r1=0.026); S.tube([S.snap((s * (0.040 + max(0, y - 1.1) * 0.13), y, 0.4), (0, 0, -1))[0] for y in np.linspace(1.09, 1.50, 14)], 0.0034, MET, 0.001)
        for y in np.linspace(1.13, 1.40, 5): p, n = S.snap((s * (0.074 + (y - 1.1) * 0.16), y, 0.4), (0, 0, -1)); S.add(ell(p, (0.0095, 0.0095, 0.005), frame((0, 1, 0), (0, 0, 0), n)), MET, 0.001)
        S.wrap(ell(j['S'] + v3(s * 0.012, 0.022, 0), (0.088, 0.060, 0.090), euler(0, 0, -s * 0.5)), 0.028, MET2, 'corps', 0.006)
        for q in range(3): p, n = S.snap(j['S'] + v3(s * (0.02 + q * 0.035), 0.2, (q - 1) * 0.02), (0, -1, 0)); spike(S, p, n + v3(s * 0.25, 0.3, 0), 0.0125, 0.055 + 0.012 * (q == 1), MET)
    def collar(x, y, z): a = np.arctan2(x, z); h = F(0.085) + (1 - np.cos(a)) * F(0.030); k = np.clip((y - F(1.575)) / F(0.12), 0, 1.4); r = np.sqrt((x / F(1.05)) ** 2 + (z + F(0.018)) ** 2) - (F(0.082) + k * F(0.030)); op = F(0.42) - np.abs(a); return np.maximum(np.maximum(np.abs(r) - F(0.0055), np.maximum(y - F(1.580) - h, F(1.55) - y)), op * F(0.09))
    S.add(fn(collar, (-0.16, 1.54, -0.18), (0.16, 1.73, 0.15)), CLOTH2, 0.004); belt(S, 1.075, 0.022, 0.012, LEA, 0.05, None, MET, 1.15); belt(S, 1.03, 0.014, 0.012, LEA2, -0.16, None, MET, 0)
    for q, y in enumerate(np.linspace(1.16, 1.31, 4)): S.tube([S.snap((x, y + abs(x) * 0.15, 0.4), (0, 0, -1))[0] for x in np.linspace(-0.032, 0.032, 5)], 0.0036, MET, 0.001)
    S.tube([(-0.055, 1.565, 0.078), (-0.035, 1.51, 0.112), (0, 1.475, 0.124), (0.035, 1.51, 0.112), (0.055, 1.565, 0.078)], 0.0032, MET); S.add(ell((0, 1.462, 0.126), (0.014, 0.019, 0.007)), MET, 0.002); S.add(ell((0, 1.462, 0.132), (0.008, 0.012, 0.004)), GLOW)
def magne(S, w, J):
    anatomy(S, w, J, 1.22, 0.5, 0.022)
    S.wrap(box((0, 1.27, 0), (0.22 * w, 0.235, 0.3)) | cap((-0.13 * w, 1.55, 0), (0.13 * w, 1.55, 0), 0.10), 0.007, CLOTH, 'corps', 0.005); S.cut(ell((0, 1.60, 0.10), (0.075, 0.075, 0.09)), 0.004)
    S.wrap(box((0, 1.27, 0), (0.22 * w, 0.235, 0.3)) - ell((0, 1.62, 0.10), (0.085, 0.085, 0.12)), 0.007, CLOTH, 'corps', 0.005)
    for j in J.values():
        s = j['s']; S.wrap(cap(j['hip'], j['K'], 0.17, 0.12) | cap(j['K'], j['an'], 0.12) | box((0, 1.04, 0), (0.3, 0.085, 0.24)), 0.012, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.15), folds(j['hip'], j['K'], 6, 0.007, s), 0.02, [PANT]); boots(S, j, 0.30, BOOT, 3, MET, True); T = frame(j['K'], j['an'], (s * .35, 0, 1)); S.wrap(ell(j['K'] + T[:, 2] * 0.045, (0.075, 0.095, 0.06), T), 0.018, MET, 'corps', 0.005); S.add(ball(S.snap(j['K'] + T[:, 2] * 0.3, -T[:, 2])[0], 0.016), MET2, 0.004)
        # épaulières de fer en écailles
        for q in range(3): c = j['S'] + unit(j['E'] - j['S']) * (0.0 + q * 0.050) + v3(s * 0.008, 0.012 - q * 0.004, 0); S.wrap(ell(c, (0.105 - q * 0.006, 0.050, 0.110 - q * 0.006), frame(j['S'], j['E'], (0, 0, 1)) @ euler(0, 0, -s * 0.15)), 0.034 - q * 0.009, MET if q % 2 == 0 else MET2, 'corps', 0.006)
        for q in range(5): a = -1.1 + q * 0.55; p, n = S.snap(j['S'] + v3(s * 0.10, 0.02, 0) + v3(s * 0.3 * np.cos(a), 0.10, 0.3 * np.sin(a)), -v3(s * np.cos(a), 0.25, np.sin(a))); S.add(ball(p, 0.0085), MET2, 0.001)
        p, n = S.snap(j['S'] + v3(s * 0.03, 0.3, 0), (0, -1, 0)); spike(S, p, v3(s * 0.45, 1, 0), 0.020, 0.075, MET)
        fd = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); S.wrap(cyl(j['E'] + fd * 0.165, 0.14, 0.085, T), 0.011, LEA, 'corps', 0.004); [S.wrap(cyl(j['E'] + fd * u, 0.14, 0.010, T), 0.016, LEA2, 'corps', 0.003) for u in (0.105, 0.165, 0.225)]
        for u in (0.105, 0.165, 0.225):
            for a in np.linspace(0, 6.283, 9)[:-1]: q = np.cos(a) * T[:, 0] + np.sin(a) * T[:, 2]; S.add(ball(S.snap(j['E'] + fd * u + q * 0.15, -q)[0], 0.0062), MET, 0.001)
    ap = fn(lambda x, y, z: np.maximum(np.abs(x) - (F(0.105) + np.clip(F(1.30) - y, 0, 1) * F(0.16)), np.maximum(y - F(1.47), F(0.64) - y)) - (z < 0) * -F(9), (-0.3, 0.6, 0.0), (0.3, 1.5, 0.5)); S.wrap(ap & slab(1, 0.98, 1.6), 0.016, LEA, 'corps', 0.005)
    def skirt(x, y, z): k = np.clip((F(1.02) - y) / F(0.38), 0, 1.1); r = np.sqrt((x / F(0.176 * w)) ** 2 + ((z + F(0.004)) / F(0.166)) ** 2); d = np.abs((r - 1 - k * F(0.50)) * F(0.17) - np.sin(np.arctan2(x, z) * 8 + noise(x, y * .3, z, 6)) * k * F(0.009)) - F(0.005); return np.maximum(np.maximum(d, np.maximum(y - F(1.03), F(0.64) + noise(x, z, y * 0, 12, 2) * F(0.018) - y)), np.abs(np.arctan2(x, z)) * F(0.17) - F(0.155))
    S.add(fn(skirt, (-0.40, 0.60, -0.05), (0.40, 1.03, 0.40)), LEA, 0.004)
    for s in sg: strap(S, [S.snap((s * x, y, 0.45), (0, 0, -1), 'corps')[0] for x, y in ((0.088, 1.45), (0.098, 1.51), (0.108, 1.565))], 0.017, 0.020, LEA2, 'corps'); p, n = S.snap((s * 0.086, 1.445, 0.45), (0, 0, -1)); S.add(cyl(p, 0.019, 0.006, frame(n, (0, 0, 0), (0, 1, 0)), 0.002), MET, 0.001)
    belt(S, 1.055, 0.034, 0.024, LEA2, 0.0, 'corps', MET, 1.5, 0.0); q, n = S.snap((0, 1.36, 0.45), (0, 0, -1)); A = [(-0.045, 0.026), (0.030, 0.026), (0.062, 0.018), (0.030, 0.006), (0.014, 0.0), (0.012, -0.016), (0.030, -0.028), (-0.030, -0.028), (-0.012, -0.016), (-0.014, 0.0), (-0.036, 0.008)]; S.tube([q + v3(x * 1.05, y * 1.15, -abs(x) * 0.25 + 0.001) for x, y in A], 0.0038, MET, 0.001, True)
def ivoire(S, w, J):
    anatomy(S, w, J, 0.90, 0.0)
    for j in J.values():
        s = j['s']; S.wrap(cap(j['hip'], j['K'], 0.16, 0.10) | cap(j['K'], j['an'], 0.10) | box((0, 1.04, 0), (0.3, 0.085, 0.2)), 0.007, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.13), folds(j['hip'], j['K'], 9, 0.0045, s), 0.02, [PANT]); boots(S, j, 0.38, BOOT, 6)
    S.wrap(box((0, 1.31, 0), (0.24 * w, 0.27, 0.3)), 0.009, CLOTH, 'corps', 0.005); S.push(box((0, 1.30, 0), (0.24, 0.20, 0.25)), folds((0, 1.05, 0), (0, 1.5, 0), 7, 0.004, 5), 0.03, [CLOTH]); tails(S, w, CLOTH, CLOTH2, 1.10, 0.26, 0.24, 0.02, 0.009, 2.2, 0.055, 0.075)
    for j in J.values(): # bandages sur les bras
        s = j['s']; e = j['W'] - unit(j['W'] - j['E']) * 0.012
        for a, b, n, sd in ((j['S'], j['E'], 9, 0), (j['E'], e, 10, 5)):
            d = unit(b - a); L = np.linalg.norm(b - a); T = frame(a, b, (0, 0, 1)); S.wrap(cap(a, b, 0.11, 0.09), 0.004, CLOTH2, 'corps', 0.004)
            for q in range(n): c = a + d * L * (q + 0.5) / n; S.wrap(cyl(c, 0.12, L / n * 0.62, T @ euler(0.28 * (-1) ** (q + sd), 0, 0.16 * ((q * 7 + sd) % 3 - 1))), 0.0065 + 0.002 * (q % 2), CLOTH2, 'corps', 0.002)
        S.wrap(cyl(j['E'] + unit(e - j['E']) * 0.20, 0.12, 0.030, frame(j['E'], j['W'], (0, 0, 1))), 0.012, LEA, 'corps', 0.003)
    # mantelet de plumes : lames séparées, couchées sur les épaules, rang par rang
    rng = np.random.default_rng(4); S.plumes = []
    for row in range(6):
        r = 0.075 + row * 0.034; n = 13 + row * 5
        for q in range(n):
            a = (q + (row % 2) * 0.5) / n * 6.283 + rng.uniform(-0.05, 0.05); fa = abs(((a + np.pi) % 6.283) - np.pi)
            if fa < 0.42 + (row < 2) * 0.12: continue
            d = v3(np.sin(a) * 1.5, 0, np.cos(a) * 0.92); p, nn = S.snap(v3(0, 1.80, -0.012) + d * r, (0, -1, 0))
            if p[1] < 1.36: continue
            t = unit(d * 0.55 + v3(0, -0.62, 0)); t = unit(t - nn * np.dot(t, nn) + nn * rng.uniform(0.14, 0.30)); L = 0.085 + row * 0.013 + rng.uniform(-0.012, 0.02); S.plumes.append((p + nn * (0.004 + (5 - row) * 0.0016), frame((0, 0, 0), t, unit(nn + rng.normal(0, 0.10, 3))), L, rng.uniform(0.8, 1.15)))
    belt(S, 1.08, 0.018, 0.013, LEA, 0.06, None, MET, 0.9); belt(S, 1.11, 0.010, 0.015, LEA2, -0.08, None, MET, 0)
    for q in range(7): p, n = S.snap((-0.09 + q * 0.03, 1.06 - abs(q - 3) * -0.004, 0.4), (0, 0, -1)); L = 0.05 + (q % 3) * 0.018; S.tube([p, p + v3(0, -L, 0.006)], 0.0018, LEA2); S.add(cap(p + v3(0, -L, 0.006), p + v3(0.004 * (-1) ** q, -L - 0.030, 0.010), 0.0065, 0.0022), BONE, 0.001)
    S.tube([S.snap((np.sin(a) * 0.078, 1.50 - np.cos(a) * 0.055, 0.4), (0, 0, -1))[0] for a in np.linspace(-2.0, 2.0, 15)], 0.0030, LEA2)
    for a in np.linspace(-1.2, 1.2, 7): p, n = S.snap((np.sin(a) * 0.078, 1.50 - np.cos(a) * 0.055, 0.4), (0, 0, -1)); S.add(cap(p, p + v3(np.sin(a) * 0.012, -0.030, 0.004), 0.0068, 0.0018), BONE, 0.001)
def tonnerre(S, w, J):
    anatomy(S, w, J, 1.12, 1.0)
    for j in J.values():
        s = j['s']; S.wrap(cap(j['hip'], j['K'], 0.17, 0.12) | cap(j['K'], j['an'], 0.12) | box((0, 1.03, 0), (0.3, 0.075, 0.24)), 0.010, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.15), folds(j['hip'], j['K'], 7, 0.006, s), 0.02, [PANT]); boots(S, j, 0.24, BOOT, 2); T = frame(j['K'], j['an'], (s * .35, 0, 1)); c = j['an'] + unit(j['K'] - j['an']) * 0.25; S.wrap(cyl(c, 0.14, 0.040, T), 0.026, FUR, 'corps', 0.012); S.push(cyl(c, 0.14, 0.06, T), lambda x, y, z: noise(x * 1.6, y * 0.45, z * 1.6, 70, 2) * F(0.007), 0.01, [FUR])
        fd = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); S.wrap(cyl(j['E'] + fd * 0.20, 0.12, 0.062, T), 0.008, LEA, 'corps', 0.004); [S.wrap(cyl(j['E'] + fd * u, 0.12, 0.007, T), 0.013, MET, 'corps', 0.002) for u in (0.143, 0.257)]
        for a in np.linspace(0, 6.283, 8)[:-1]: q = np.cos(a) * T[:, 0] + np.sin(a) * T[:, 2]; p, n = S.snap(j['E'] + fd * 0.20 + q * 0.15, -q); spike(S, p, n, 0.0085, 0.026, MET)
        d = unit(j['E'] - j['S']); T = frame(j['S'], j['E'], (0, 0, 1)); S.wrap(cyl(j['S'] + d * 0.115, 0.12, 0.013, T @ euler(0.1, 0, 0)), 0.007, MET, 'corps', 0.003); S.wrap(cyl(j['S'] + d * 0.143, 0.12, 0.005, T @ euler(-0.1, 0, 0)), 0.006, MET, 'corps', 0.003)
    # peau de bête à la taille, baudrier et ceinture
    def pelt(x, y, z): k = np.clip((F(1.09) - y) / F(0.30), 0, 1.1); r = np.sqrt((x / F(0.170 * w)) ** 2 + ((z + F(0.004)) / F(0.140)) ** 2); d = np.abs((r - 1 - k * F(0.30)) * F(0.15)) - F(0.014) - noise(x * 1.6, y * 0.4, z * 1.6, 60, 2) * F(0.0075); return np.maximum(d, np.maximum(y - F(1.10), F(0.80) + noise(x, z, y * 0, 16, 2) * F(0.045) - y)) - F(0)
    S.add(fn(pelt, (-0.36, 0.70, -0.28), (0.36, 1.10, 0.28)), FUR, 0.006); belt(S, 1.10, 0.030, 0.020, LEA, 0.03, 'corps', MET, 1.4)
    for a, b in (((-0.13 * w, 1.555), (0.115 * w, 1.16)), ((0.13 * w, 1.555), (-0.115 * w, 1.16))): P0 = [S.snap((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.45), (0, 0, -1), 'corps')[0] for u in np.linspace(0, 1, 9)]; strap(S, P0, 0.0165, 0.009, LEA, 'corps'); [S.add(ball(S.snap(p + v3(0, 0, 0.2), (0, 0, -1))[0], 0.0068), MET, 0.001) for p in P0[1:-1]]
    c, n = S.snap((0, 1.365, 0.45), (0, 0, -1)); S.add(torus(c + v3(0, 0, 0.002), 0.030, 0.0068, euler(1.5708, 0, 0)), MET, 0.002)

# ------------------------------------------------------------------ fiches
W = dict(vesper=0.94, magne=1.24, ivoire=0.88, tonnerre=1.12)
def palette(n):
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
    N = list(seg); A = np.zeros((len(N), len(N)), bool)
    for a in N: A[N.index(a), [N.index(b) for b in par[a]] + [N.index(a)]] = True
    def f(p, blend=0.055):
        D = np.zeros((len(p), len(N)))
        for i, n in enumerate(N): a, b, r = seg[n]; a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; q = np.clip((p - a) @ d / (d @ d), 0, 1); D[:, i] = np.linalg.norm(p - a - q[:, None] * d, axis=1) - r
        k = D.argmin(1); m = D[np.arange(len(p)), k]; wt = np.clip(1 - (D - m[:, None]) / blend, 0, 1) ** 2 * A[k]; O = np.zeros((len(p), len(BN)))
        for i, n in enumerate(N): O[:, BI[n]] = wt[:, i]
        return O / O.sum(1, keepdims=True)
    return f
def coat_weights(p, O, y0, w):
    """Basques : six os de tissu (trois colonnes, deux étages) qui prennent le relais du bassin."""
    k = np.clip((y0 - 0.04 - p[:, 1]) / 0.62, 0, 1); a = np.arctan2(p[:, 0], -p[:, 2] - k * 0.05); c = np.clip(a / 1.0 + 1, 0, 2); lo = np.floor(np.minimum(c, 1.999)).astype(int); fr = c - lo; up = np.clip(1.6 - k * 2.4, 0, 1); hold = np.clip(1 - k * 5, 0, 1); O[:] = 0; r = np.arange(len(p)); O[r, BI['pelvis']] = hold
    for q, f in ((lo, 1 - fr), (lo + 1, fr)): O[r, BI['c0'] + q] += (1 - hold) * f * up; O[r, BI['c0'] + 3 + q] += (1 - hold) * f * (1 - up)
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
    fresh(); w = W[n]; B, J = rest(w); P = palette(n); hb = 0.0055 if fast else 0.0032; hh = 0.003 if fast else 0.0017; X = 0.62 if n != 'magne' else 0.70; coat = n in ('vesper', 'ivoire')
    S = Sculpt((-X, -0.02, -0.46), (X, 1.80 if n != 'vesper' else 1.80, 0.46), hb); globals()[n](S, w, J); S.cut(slab(1, 1.70, 3)); log(n, 'corps sculpté', S.n); pl = getattr(S, 'plumes', None); b = S.mesh(); del S; log('peau', len(b['v']))
    H = Sculpt((-0.25, -0.24, -0.20), (0.25, 0.40, 0.36), hh); globals()['head_' + n](H); H.cut(slab(1, -9, -0.08) & box((0, 0, -0.1), (1, 1, 0.13))) ; hd = H.mesh(); del H; hd['v'] = hd['v'] + B['head'][0]; log('tête', len(hd['v'])); objs = []; kinds = ('fist', 'fist') if n == 'tonnerre' else ('pick', 'fret'); hs = []
    for i in (0, 1): m = hand(kinds[i], 1 if i == 0 else -1, True, 0.0022 if fast else 0.0013, P, {'magne': 1.16, 'ivoire': 0.95}.get(n, 1.03)); m['loc'] = m['v']; o, R = B[f'hand{i}']; m['v'] = m['v'] @ R.T + o; m['n'] = m['n'] @ R.T; hs.append(m)
    hi = []; sc = 0.5 if fast else 1
    for nm, M in (('corps', b), ('tete', hd), ('main0', hs[0]), ('main1', hs[1])): c, o, g = shade(M, P, runes if n == 'tonnerre' and nm == 'corps' else None); hi.append(mesh(nm, M['v'], M['q'], c, o, g))
    lo = [reduce(o, t, 'l_' + o.name) for o, t in zip(hi, (int(9500 * sc), int((5200 if n == 'tonnerre' else 4200) * sc), int(1300 * sc), int(1300 * sc)))]; log('réduit', [ntri(o) for o in lo])
    if pl: hi.append(mesh('plumes', *plumes(pl, True))); lo.append(mesh('l_plumes', *plumes(pl, False))); log(len(pl), 'plumes')
    f = weights_for(B, w); low = join(lo, n); unwrap(low, 62, 0.0035, lambda p: np.where(p[:, 1] > 1.60, 1.5, np.where((np.abs(p[:, 0]) > 0.24) & (p[:, 2] > 0.2), 1.25, 1.0)) * np.where((p[:, 1] < 1.0) & (p[:, 2] < -0.02), 0.85, 1.0)); log('déplié')
    size = 512 if fast else 1024; R = bake(low, hi, size, 0.010, 0.026, 8 if fast else 40, 0.45)
    inv = {i: (B[f'hand{i}'][0], B[f'hand{i}'][1]) for i in (0, 1)}
    def weights(p):
        O = f(p)
        if coat: k = (p[:, 2] < 0.075) & (p[:, 1] < 1.07) & (np.minimum(np.linalg.norm((p - v3(0, 0.6, 0.0)) * [1, 0, 1], axis=1), 9) > 0); q = k & (D_coat(p, B, w) > 0.028); O[q] = coat_weights(p[q], O[q], 1.09, w)
        for i in (0, 1):
            l = (p - inv[i][0]) @ inv[i][1]; s = np.clip((0.035 - l[:, 1]) / 0.03, 0, 1); q = (np.abs(l[:, 0]) < 0.08) & (np.abs(l[:, 2]) < 0.125) & (l[:, 1] < 0.035) & (l[:, 1] > -0.2); s = s * q; O *= (1 - s)[:, None]; O[:, BI[f'hand{i}']] += s
            if i and n != 'tonnerre':
                b1 = np.maximum(np.clip((-0.086 - l[:, 1]) / 0.012, 0, 1), np.clip((-0.026 - l[:, 2]) / 0.012, 0, 1) * (l[:, 1] < -0.058)) * q; fi = np.clip(np.round((0.029 + l[:, 0]) / 0.0193), 0, 3).astype(int); r = np.arange(len(p)); O[r, BI['f0'] + fi] += O[:, BI['hand1']] * b1; O[:, BI['hand1']] *= 1 - b1
        return O
    skin_blend(low, B, weights, n)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); os.makedirs(out, exist_ok=True); rows = [[round(float(x), 5) for x in np.concatenate([B[k][1].T.ravel(), B[k][0]])] for k in BN if k in B]
    g = geometry(low, weights); g[0]['bones'] = rows; pack(os.path.join(out, n + '.bin'), [g], [(n, im := images(R))])
    np.savez_compressed(os.path.join(TMP, n + '-bake.npz'), **{k: (np.clip(v, 0, 1) * 255).astype(np.uint8) for k, v in R.items()}) if TMP else None
    if view: VW(n, low, R)
    if not fast: save(os.path.join(SRC, n + '.blend'), [low], [(n, im)], [bpy.data.objects[n + '_squelette']])
    return low, hi, R
def D_coat(p, B, w):
    """Distance aux jambes : ce qui en est loin appartient aux basques."""
    m = np.full(len(p), 9.0)
    for i in (0, 1):
        for a, b, r in ((B[f'thigh{i}'][0], B[f'shin{i}'][0], 0.085 * w), (B[f'shin{i}'][0], B[f'foot{i}'][0], 0.058)): d = b - a; q = np.clip((p - a) @ d / (d @ d), 0, 1); m = np.minimum(m, np.linalg.norm(p - a - q[:, None] * d, axis=1) - (r + (0.054 - 0.085 * w) * q * (r > 0.06)))
    return np.minimum(m, np.where(p[:, 1] > 0.98, np.hypot(p[:, 0] / w, p[:, 2] * 1.3) - 0.150, 9))
def skin_blend(low, B, weights, n):
    """Squelette et poids dans le fichier Blender, pour pouvoir poser le personnage à la main."""
    a = bpy.data.armatures.new(n + '_os'); o = bpy.data.objects.new(n + '_squelette', a); bpy.context.scene.collection.objects.link(o); only(o); bpy.ops.object.mode_set(mode='EDIT'); L = dict(pelvis=-0.12, chest=-0.42, head=-0.22, thigh=0.47, shin=0.46, foot=0.1, arm=0.31, fore=0.30, hand=0.16); par = dict(chest='pelvis', head='chest', thigh='pelvis', shin='thigh', foot='shin', arm='chest', fore='arm', hand='fore')
    for k in BN:
        if k not in B: continue
        b = a.edit_bones.new(k); p, R = B[k]; base = k.rstrip('01'); e = p - R[:, 1] * L[base]; b.head = p @ YUP.T; b.tail = e @ YUP.T; q = par.get(base)
        if q: b.parent = a.edit_bones[q if q in a.edit_bones else q + k[-1]]
    bpy.ops.object.mode_set(mode='OBJECT'); co = np.zeros(len(low.data.vertices) * 3, F); low.data.vertices.foreach_get('co', co); O = weights(co.reshape(-1, 3).astype(float) @ YUP); O[:, BI['pelvis']] += O[:, BI['c0']:].sum(1); O[:, BI['hand1']] += O[:, BI['f0']:BI['c0']].sum(1)
    for k in B:
        g = low.vertex_groups.new(name=k); c = O[:, BI[k]]
        for i in np.flatnonzero(c > 0.004): g.add([int(i)], float(c[i]), 'REPLACE')
    m = low.modifiers.new('Squelette', 'ARMATURE'); m.object = o; low.parent = o
TMP = os.environ.get('LARSEN_TMP', '')
def VW(n, low, R):
    bpy.data.objects[n + '_squelette'].hide_render = True
    preview(os.path.join(TMP, n + '-face.png'), [low], R, (0.55, 1.35, 3.3), (0, 0.98, 0), (620, 900), 36); preview(os.path.join(TMP, n + '-tete.png'), [low], R, (0.35, 1.78, 1.35), (0, 1.62, 0), (620, 620), 34); preview(os.path.join(TMP, n + '-dos.png'), [low], R, (-1.3, 1.5, -3.0), (0, 0.98, 0), (520, 900), 36)
if __name__ == '__main__': build(sys.argv[1], 'vite' in sys.argv)

# La garde-robe de la loge : couvre-chefs, visage, cou et dos. Usage : python accessoires.py <nom> [apercu]
# Origines : tête = centre du tour de crâne ; visage = entre les yeux, au ras du visage ; cou = os du torse (y = 1,17) ; dos = milieu du dos, entre les omoplates.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from forge import *; from atelier import *; from vitrine import matiere, rendu; from guitares import cr, lerp3, teinter, contour, galbe, crane
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '..', 'public', 'models'); VIG = os.path.join(ICI, '..', 'public', 'loge'); SRC = os.path.join(ICI, 'fichiers'); TMP = os.environ.get('LARSEN_TMP', '/tmp'); TAU = 2 * math.pi; sg = (-1, 1); VITE = False
GEM = lambda c: Mat(c, g=0.98, m=0.2); CUIR = Mat(0x1c181d, 0x100d11, g=0.5, grain=0.25, scale=150, wear=0.7, wc=0x6a5e66); VERRE = lambda c: Mat(c, g=0.97, m=0.55)
OVAL = (1.0, 1, 1.16)

# ------------------------------------------------------------------ tête
def couronne():
    K = Kit(); n = 48; ro = 0.104; V, Fc = [], []; ht = lambda a: 0.052 + 0.062 * max(0, math.cos(a * 8)) ** 1.4
    for i in range(n):
        a = i / n * TAU; h = ht(a); f = 1 + 0.10 * h / 0.11
        for r, y in ((ro, -0.012), (ro * f, h - 0.012), (ro * f - 0.007, h - 0.012), (ro - 0.007, -0.012)): V.append((math.sin(a) * r, y, math.cos(a) * r * 1.12))
    for i in range(n): j = (i + 1) % n; Fc += [(i * 4 + q, j * 4 + q, j * 4 + (q + 1) % 4, i * 4 + (q + 1) % 4) for q in range(4)]
    K.add(V, Fc, GOLD); [K.tube([(math.sin(a) * ro * 1.03, y, math.cos(a) * ro * 1.15) for a in np.linspace(0, TAU, 40, endpoint=False)], 0.0055, GOLD, 8, True) for y in (-0.010, 0.030)]
    for i in range(8): a = i / 8 * TAU; d = v3(math.sin(a), 0, math.cos(a) * 1.12); K.ball(d * ro * 1.11 + v3(0, 0.108, 0), 0.0095, WHITE if i % 2 else GEM(0xd01030), 12); K.ball(d * ro * 1.05 + v3(0, 0.010, 0), 0.0105, GEM((0xd01030, 0x1060e0, 0x10b060, 0xe0a010)[i % 4]), 10, sc=(1, 1, 0.7), R=euler(0, a, 0)); a += TAU / 16; d = v3(math.sin(a), 0, math.cos(a) * 1.12); K.ball(d * ro * 1.05 + v3(0, 0.010, 0), 0.0060, WHITE, 8)
    K.lathe([(0.094, 0.0), (0.097, 0.040), (0.080, 0.072), (0.040, 0.086), (0, 0.088)], Mat(0x8a0a2a, 0x5a0618, g=0.15, grain=0.5, scale=200), sc=(1, 1, 1.12), n=28); return K, None
def hautdeforme():
    K = Kit(); m = Mat(0x17141a, 0x0c0a0e, g=0.35, grain=0.35, scale=260, wear=0.6, wc=0x5a525e); K.lathe([(0.100, 0.0), (0.101, 0.06), (0.108, 0.13), (0.122, 0.185), (0.123, 0.190), (0.112, 0.196), (0.05, 0.199), (0, 0.199)], m, sc=OVAL, n=40)
    n = 44; V = []; [V.append((math.sin(a) * r, y + 0.030 * abs(math.sin(a)) ** 2 * (r > 0.12) * (r - 0.1) / 0.08 - 0.012 * abs(math.cos(a)) * (r > 0.12), math.cos(a) * r * 1.16)) for a in np.linspace(0, TAU, n, endpoint=False) for r, y in ((0.099, 0.004), (0.150, 0.004), (0.186, 0.012), (0.190, 0.008), (0.186, 0.004), (0.150, -0.004), (0.099, -0.004))]; K.add(V, [(i * 7 + q, ((i + 1) % n) * 7 + q, ((i + 1) % n) * 7 + (q + 1) % 7, i * 7 + (q + 1) % 7) for i in range(n) for q in range(7)], m)
    K.lathe([(0.1035, 0.006), (0.106, 0.010), (0.107, 0.048), (0.104, 0.052)], Mat(0x5a1016, 0x3a080c, g=0.5, grain=0.3, scale=120, wear=0.6, wc=0xa05040), sc=OVAL, n=40)
    for i in range(12): a = i / 12 * TAU + 0.26; d = v3(math.sin(a), 0, math.cos(a) * 1.16); K.lathe([(0.0135, 0), (0.012, 0.003), (0.0045, 0.0045), (0, 0.0045)], CHROME, d * 0.1065 + v3(0, 0.029, 0), frame(d, (0, 0, 0), (0.1, 1, 0.1)), 14)
    for s, c, a in ((1, 0xd01828, 0.35), (1, 0x18181c, 0.05)): K.box((-0.072 + a * 0.03, 0.090 + a * 0.01, 0.106 + (a < 0.2) * 0.004), (0.020, 0.030, 0.0010), WHITE, euler(-0.05, -0.55, a)); K.plate([(math.sin(t) ** 3 * 0.0085, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * 0.00055) for t in np.linspace(0, TAU, 20, endpoint=False)], 0, 0.0016, Mat(c, g=0.5), (-0.0725 + a * 0.03, 0.090 + a * 0.01, 0.1068 + (a < 0.2) * 0.004), euler(-0.05, -0.55, a))
    for i, (c, l, b) in enumerate(((0xe0a020, 0.17, 0.55), (0xc02030, 0.20, 0.35), (0x1a8a8a, 0.15, 0.80))): P = cr([(0.104, 0.030, 0.0), (0.122, 0.09, -0.02), (0.132 + b * 0.03, 0.03 + l * 0.75, -0.055 - b * 0.04), (0.125 + b * 0.06, 0.03 + l, -0.11 - b * 0.05)], 5); m2 = Mat(c, g=0.4, vary=1); [K.box((P[j] + P[j + 1]) / 2, (0.0022, np.linalg.norm(P[j + 1] - P[j]) * 0.55, 0.019 * math.sin(math.pi * min(0.97, 0.15 + j / len(P))) ** 0.6), m2, frame(P[j + 1], P[j], (0.2, 0, 1))) for j in range(len(P) - 1)]; K.tube(P, 0.0018, CREMEUX, 5)
    return K, None
CREMEUX = Mat(0xf0e6cc, g=0.4)
def viking():
    K = Kit(); fer = Mat(0x7a7e86, 0x54575e, g=0.72, m=0.95, wear=0.8, wc=0xe0e6ee, grain=0.12, scale=60); K.lathe([(0.106, -0.012), (0.108, 0.010), (0.106, 0.045), (0.094, 0.085), (0.066, 0.115), (0.030, 0.130), (0, 0.133)], fer, sc=OVAL, n=36); K.lathe([(0.108, -0.016), (0.114, -0.012), (0.114, 0.012), (0.108, 0.016)], BRASS, sc=OVAL, n=36)
    for R in (None, euler(0, math.pi / 2, 0)): K.tube([(0 if R is None else math.cos(t) * 0.110, math.sin(t) * 0.130 + 0.006, math.cos(t) * 0.110 * 1.18 if R is None else 0) for t in np.linspace(0.05, math.pi - 0.05, 22)], 0.0095, BRASS, 8)
    for i in range(20): a = i / 20 * TAU; d = v3(math.sin(a), 0, math.cos(a) * 1.16); K.bolts([d * 0.1135], d, 0.0055, BRASS, 0.7)
    K.box((0, -0.045, 0.132), (0.0115, 0.042, 0.0055), BRASS, None, 0.003); K.ball((0, 0.140, 0), 0.014, BRASS, 12); co = Mat(0xe0d2ae, 0x9a7e50, g=0.55, dirt=0.8, vary=1)
    for s in sg:
        P = cr([(s * 0.095, 0.040, 0), (s * 0.150, 0.048, 0.004), (s * 0.205, 0.085, 0.012), (s * 0.228, 0.155, 0.018), (s * 0.205, 0.235, 0.016)], 7); n = len(P); [K.tube([P[i], P[i + 1]], 0.032 * (1 - i / n) ** 0.75 + 0.002, co if i < n * 0.62 else Mat(0x3a2a1c, g=0.6), 14, r1=0.032 * (1 - (i + 1) / n) ** 0.75 + 0.002, cap=False) for i in range(n - 1)]; K.lathe([(0.034, 0), (0.038, 0.004), (0.038, 0.018), (0.034, 0.022)], BRASS, (s * 0.098, 0.0405, 0), euler(0, 0, -s * math.pi / 2 * 0.94), 18)
    return K, None
def cone():
    K = Kit(); o = Mat(0xff5a0c, 0xe84a06, g=0.45, dirt=0.6, wear=0.4, wc=0xffa070); b = Mat(0xf2f2f4, g=0.75); K.box((0, 0.004, 0), (0.150, 0.010, 0.150), Mat(0x1a1a1e, g=0.3, dirt=0.6), None, 0.008); P = lambda y: 0.108 - y * 0.298; ys = [0.012, 0.085, 0.145, 0.195, 0.235, 0.300]
    for i, (a, c) in enumerate(zip(ys[:-1], ys[1:])): K.lathe([(P(a), a), (P(c), c)], b if i % 2 else o, n=32)
    K.lathe([(P(0.300), 0.300), (0.016, 0.306), (0.012, 0.304), (0.011, 0.25), (0, 0.25)], o, n=24); K.lathe([(0.118, 0.012), (0.112, 0.022), (0.106, 0.026)], o, n=32); return K, None
def gyrophare():
    K = Kit(); K.lathe([(0.078, 0), (0.080, 0.004), (0.080, 0.022), (0.070, 0.028), (0, 0.028)], CHROME, n=32); K.lathe([(0.100, -0.030), (0.094, -0.004), (0.078, 0.002)], NOIR_, sc=OVAL, n=32); K.lathe([(0.066, 0.026), (0.066, 0.090), (0.060, 0.108), (0.040, 0.120), (0, 0.123)], glow(0x1a5aff, 0.75), n=32); [K.lathe([(0.0665, y), (0.0685, y + 0.002), (0.0685, y + 0.005), (0.0665, y + 0.007)], VERRE(0x3a7aff), n=32) for y in (0.036, 0.052, 0.068, 0.084)]
    K.tube(cr([(0.092, -0.020, -0.05), (0.110, -0.06, -0.08), (0.098, -0.12, -0.09), (0.112, -0.17, -0.08)], 6), 0.0042, NOIR_, 7); [K.box((s * 0.050, 0.014, 0.068), (0.012, 0.005, 0.012), Mat(0xe02020, g=0.8), euler(0, s * 0.6, 0), 0.002) for s in sg]; return K, None
NOIR_ = Mat(0x121115, g=0.5, wear=0.4, wc=0x55525c)
def helice():
    K = Kit(); C = (0xe02028, 0xffd01a, 0x1a6ae0, 0x18b050, 0xff7a14, 0x8a2ad0, 0xe02028, 0xffd01a); [K.lathe([(0.102, 0), (0.1035, 0.030), (0.092, 0.066), (0.064, 0.094), (0.030, 0.108), (0, 0.111)], Mat(c, g=0.12, grain=0.5, scale=240), sc=OVAL, n=5, a0=i / 8 * TAU, a1=(i + 1) / 8 * TAU) for i, c in enumerate(C)]; K.lathe([(0.102, -0.006), (0.107, 0.0), (0.107, 0.010), (0.103, 0.014)], Mat(0xf2f0ea, g=0.2), sc=OVAL, n=36)
    [K.tube([(math.sin(i / 8 * TAU) * r, y, math.cos(i / 8 * TAU) * r * 1.16) for r, y in ((0.1045, 0.008), (0.1045, 0.031), (0.0932, 0.067), (0.065, 0.095), (0.030, 0.1095), (0, 0.112))], 0.0018, Mat(0xf2f0ea, g=0.2), 5) for i in range(8)]; K.cyl((0, 0.108, 0), (0, 0.150, 0), 0.0050, CHROME, n=10)
    M2 = Kit(); M2.lathe([(0, -0.012), (0.012, -0.010), (0.014, 0), (0.010, 0.010), (0, 0.014)], Mat(0xe02028, g=0.8), n=14)
    for s in sg: Vp = [(s * x, 0.004 * math.sin(x * 20) + z * 0.45 * s, z) for x, w in ((0.008, 0.008), (0.035, 0.020), (0.075, 0.027), (0.108, 0.020), (0.118, 0.006)) for z in (-w, w)]; F2 = [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(4)]; M2.add(Vp + [(x, y - 0.004, z) for x, y, z in Vp], [f[::1 if s > 0 else -1] for f in F2] + [tuple(i + 10 for i in f)[::-1 if s > 0 else 1] for f in F2], Mat(0xffd01a if s > 0 else 0x1a6ae0, g=0.8))
    return K, None, M2, (0, 0.152, 0)
def halo():
    K = Kit(); o = glow(0xffd860, 1.0); K.tube([(math.sin(a) * 0.105, 0.135, math.cos(a) * 0.115 - 0.01) for a in np.linspace(0, TAU, 40, endpoint=False)], 0.0085, o, 10, True); K.cyl((0, 0.06, -0.110), (0, 0.133, -0.122), 0.0022, CHROME, n=6); r = Mat(0xb00c14, 0x5a060a, g=0.9)
    for s in sg: P = cr([(s * 0.055, 0.060, 0.050), (s * 0.075, 0.090, 0.062), (s * 0.098, 0.118, 0.058), (s * 0.098, 0.152, 0.040)], 6); n = len(P); [K.tube([P[i], P[i + 1]], 0.019 * (1 - i / n) + 0.001, r, 12, r1=0.019 * (1 - (i + 1) / n) + 0.001, cap=False) for i in range(n - 1)]
    K.tube([(math.sin(a) * 0.100, 0.052 + 0.0 * a, math.cos(a) * 0.112) for a in np.linspace(-1.9, 1.9, 20)], 0.0045, NOIR_, 7); return K, None
def cowboy():
    S = Sculpt((-0.24, -0.05, -0.24), (0.24, 0.20, 0.24), 0.0040 if VITE else 0.0021); S.add(ell((0, 0.030, 0), (0.106, 0.115, 0.122)), 1); S.add(ell((0, 0.105, 0.0), (0.082, 0.045, 0.108)), 1, 0.03); S.cut(ell((0, 0.165, -0.010), (0.024, 0.040, 0.105)), 0.035); [S.cut(ell((s * 0.070, 0.135, 0.075), (0.022, 0.040, 0.050), euler(0, -s * 0.5, 0)), 0.03) for s in sg]; S.cut(slab(1, -1, 0.0), 0.004)
    S.add(fn(lambda x, y, z: np.maximum(np.abs(y - (np.abs(x) / F(0.2)) ** 2 * F(0.075) + (z / F(0.22)) ** 2 * F(0.012)) - F(0.0042), np.sqrt((x / F(0.205)) ** 2 + (z / F(0.225)) ** 2) * F(0.2) - F(0.2)), (-0.22, -0.03, -0.235), (0.22, 0.12, 0.235)), 1, 0.012); S.wrap(box((0, 0.018, 0), (0.13, 0.0115, 0.14)), 0.0055, 2, None, 0.002)
    for i in range(16): a = i / 16 * TAU; d = v3(math.sin(a), 0, math.cos(a)); p, n = S.snap(v3(0, 0.018, 0) + d * 0.15, -d); S.add(ell(p, (0.0085, 0.0085, 0.0045), frame((0, 1, 0), (0, 0, 0), n)), 3, 0.001)
    def t(v, m, col, orm): x, y, z = v.T; q = m == 1; e = np.sqrt((x / 0.205) ** 2 + (z / 0.225) ** 2) > 0.975; teinter(col, q & e, 0xf4e4c0)
    return None, (S, {1: Mat(0xff5aa8, 0xe03a88, g=0.30, grain=0.35, scale=240, dirt=0.4), 2: Mat(0x1a1418, g=0.6), 3: CHROME}, t, 4200)
def canard():
    S = Sculpt((-0.12, -0.02, -0.15), (0.12, 0.22, 0.15), 0.0034 if VITE else 0.0018); S.add(ell((0, 0.052, -0.012), (0.082, 0.056, 0.104)), 1); S.add(cap((0, 0.075, -0.085), (0, 0.115, -0.130), 0.030, 0.008), 1, 0.03); S.add(ball((0, 0.140, 0.040), 0.054), 1, 0.02); [S.add(ell((s * 0.076, 0.062, -0.025), (0.018, 0.034, 0.060), euler(0.35, 0, s * 0.2)), 1, 0.010) for s in sg]; S.add(ell((0, 0.128, 0.098), (0.030, 0.0085, 0.028), euler(-0.15, 0, 0)), 2, 0.003); S.add(ell((0, 0.118, 0.092), (0.024, 0.0070, 0.022), euler(0.15, 0, 0)), 2, 0.002)
    for s in sg: S.add(box((s * 0.024, 0.154, 0.090), (0.0205, 0.0125, 0.0045), 0.004, euler(0, s * 0.30, 0)), 3, 0.0); S.add(cap((s * 0.044, 0.158, 0.082), (s * 0.054, 0.158, 0.035), 0.0030), 3, 0.001)
    S.add(cap((-0.006, 0.160, 0.094), (0.006, 0.160, 0.094), 0.0032), 3); S.cut(slab(1, -1, 0.0), 0.003); return None, (S, {1: Mat(0xffd41a, 0xf6b80a, g=0.93, dirt=0.3), 2: Mat(0xff6a14, g=0.9), 3: Mat(0x0a0a0c, g=0.98)}, None, 2600)

# ------------------------------------------------------------------ visage
def lunettes(P, monture, verre, x=0.037, r=1.0, branche=None, ep=0.0060, tour=0.0042):
    K = Kit()
    for s in sg:
        Q = [(s * x + s * px * r, py * r) for px, py in P]; K.plate(Q, 0.002, 0.0055, verre, R=None); K.tube([(a, b, 0.004) for a, b in Q], tour, monture, 7, True); K.tube(cr([(s * (x + 0.030 * r), 0.006, 0.002), (s * 0.080, 0.007, -0.008), (s * 0.086, 0.006, -0.050), (s * 0.084, -0.002, -0.110)], 5), 0.0034, branche or monture, 7)
    K.tube(cr([(-x + 0.024 * r, 0.006, 0.004), (0, 0.012, 0.008), (x - 0.024 * r, 0.006, 0.004)], 5), 0.0034, monture, 7); return K
def coeurs(): return lunettes([(math.sin(t) ** 3 * 0.031, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * 0.00195 + 0.003) for t in np.linspace(0, TAU, 32, endpoint=False)], GOLD, VERRE(0xff2a6a), tour=0.0036), None
def etoiles(): return lunettes([(math.sin(a) * q, math.cos(a) * q) for i in range(10) for a, q in [(i * TAU / 10, 0.038 if i % 2 == 0 else 0.0185)]], Mat(0xff4ab8, g=0.9, m=0.4), VERRE(0x5a1ad0), x=0.040, tour=0.0044), None
def pixel():
    K = Kit(); b = Mat(0x08080a, g=0.85); w = Mat(0xffffff, g=0.8); u = 0.0092; M_ = ['1111111111111111', '1111111..1111111', '.12121....12121.', '.11211....11211.', '..1111.....111..']
    for j, l in enumerate(M_): [K.box(((i - 7.5) * u, 0.020 - j * u, 0.004), (u / 2, u / 2, 0.0045), w if c == '2' else b) for i, c in enumerate(l) if c != '.']
    [K.box((s * (8.4 * u), 0.020, -0.045), (u * 0.45, u / 2, 0.052), b) for s in sg]; return K, None
def groucho():
    K = lunettes([(math.sin(a) * 0.028, math.cos(a) * 0.026) for a in np.linspace(0, TAU, 26, endpoint=False)], NOIR_, VERRE(0x9ab0c0), tour=0.0050); p = Mat(0xf0a88a, 0xe08a70, g=0.5); K.ball((0, -0.026, 0.026), 0.021, p, 16, sc=(1, 1, 1.1)); K.tube(cr([(0, 0.008, 0.004), (0, -0.008, 0.014), (0, -0.026, 0.024)], 5), 0.0115, p, 12, r1=0.018); [K.ball((s * 0.016, -0.030, 0.018), 0.0120, p, 12) for s in sg]; h = Mat(0x120c0a, 0x2a1c14, g=0.3, grain=0.8, scale=260)
    for s in sg: K.tube(cr([(0, -0.050, 0.024), (s * 0.022, -0.051, 0.025), (s * 0.046, -0.060, 0.014), (s * 0.060, -0.050, 0.004)], 5), 0.0125, h, 10, r1=0.003); K.tube(cr([(s * 0.010, 0.034, 0.008), (s * 0.036, 0.046, 0.008), (s * 0.064, 0.034, -0.002)], 5), 0.0085, h, 8, r1=0.004)
    return K, None
def visiere():
    K = Kit(); m = Mat(0xc8ccd6, g=0.9, m=0.9, wear=0.4, wc=0xffffff); arc = lambda r, y, a0=-1.25, a1=1.25: [(math.sin(a) * r * 0.95, y, math.cos(a) * r - 0.075) for a in np.linspace(a0, a1, 22)]
    for y0, y1, r, mt in ((0.011, 0.026, 0.092, m), (-0.010, 0.011, 0.089, glow(0xff1a14, 1.0)), (-0.026, -0.010, 0.092, m)): A1, A2 = arc(r, y0), arc(r, y1); n = len(A1); K.add(A1 + A2, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mt)
    [K.tube(arc(0.0935, y), 0.0034, m, 7) for y in (0.027, -0.027)]; [K.tube(arc(0.0905, y), 0.0024, NOIR_, 6) for y in (0.011, -0.010)]; [K.cyl((s * 0.081, 0, -0.048), (s * 0.096, 0, -0.050), 0.022, m, n=20, bev=0.004) for s in sg]; return K, None
def nezrouge(): K = Kit(); K.ball((0, -0.026, 0.026), 0.029, glow(0xff1420, 0.25), 20); K.tube([(math.sin(a) * 0.092, -0.024, math.cos(a) * 0.10 - 0.10) for a in np.linspace(0.35, TAU - 0.35, 30)], 0.0014, WHITE, 5); return K, None

# ------------------------------------------------------------------ cou et torse (repère du torse, silhouette w = 1)
TOR = lambda a, y: v3(math.sin(a) * (0.165 if y > 0.2 else 0.150), y, math.cos(a) * 0.125)
def maillons(K, P, r, t, m):
    P = [np.asarray(p, float) for p in P]
    for i in range(len(P) - 1): c, d = (P[i] + P[i + 1]) / 2, unit(P[i + 1] - P[i]); T = frame(d, (0, 0, 0), c * [1, 0, 1] + v3(0, 0.02, 0)); K.push(c, T @ (euler(math.pi / 2, 0, 0) if i % 2 else euler(0, 0, math.pi / 2))); K.torus((0, 0, 0), r, t, m, None, 12, 7); K.pop()
def chaine():
    K = Kit(); P = cr([(-0.075, 0.400, -0.075), (-0.118, 0.405, 0.0), (-0.108, 0.330, 0.105), (-0.055, 0.225, 0.148), (0, 0.190, 0.152), (0.055, 0.225, 0.148), (0.108, 0.330, 0.105), (0.118, 0.405, 0.0), (0.075, 0.400, -0.075), (0, 0.402, -0.095)], 5); maillons(K, P + [P[0]], 0.0165, 0.0058, GOLD); c = (0, 0.112, 0.160); T = euler(math.pi / 2, 0, 0)
    K.lathe([(0.072, -0.004), (0.074, 0.0), (0.072, 0.004), (0.028, 0.0045), (0.027, 0.0055), (0, 0.0055)], GOLD, c, T, 44); [K.lathe([(r, 0.0040), (r + 0.0009, 0.0052), (r + 0.0018, 0.0040)], GOLD, c, T, 44) for r in np.linspace(0.031, 0.067, 11)]; K.lathe([(0.0265, 0.0054), (0.0255, 0.0062), (0, 0.0062)], Mat(0xc01020, g=0.6), c, T, 30); K.lathe([(0.0055, 0.0060), (0.004, 0.0085), (0, 0.0085)], CHROME, c, T, 14); K.torus((0, 0.190, 0.158), 0.011, 0.0038, GOLD, euler(math.pi / 2, 0, 0), 14, 7); return K, None
def boa():
    S = Sculpt((-0.30, -0.36, -0.20), (0.30, 0.52, 0.28), 0.0075 if VITE else 0.0040)
    for s in sg: P = cr([(0, 0.415, -0.110), (s * 0.105, 0.425, -0.060), (s * 0.135, 0.400, 0.045), (s * 0.120, 0.290, 0.135), (s * 0.128, 0.120, 0.150), (s * 0.150, -0.060, 0.150), (s * 0.158, -0.24, 0.145)], 7); n = len(P); [S.add(cap(P[i], P[i + 1], 0.034 + 0.006 * math.sin(i * 1.9 + s)), 1, 0.01) for i in range(n - 1)]
    S.push(box((0, 0.1, 0), (0.4, 0.6, 0.4)), lambda x, y, z: noise(x, y, z, 34, 2) * F(0.0055), 0.05)
    def t(v, m, col, orm): n = noise(*v.T, 26, 2); col[:] = lerp3(hx(0xff2a9a), hx(0xff9ad0), np.clip(0.4 + n * 0.4, 0, 1)[:, None])
    return None, (S, {1: Mat(0xff4aa8, g=0.1)}, t, 2600, 0.045)
def pointes():
    K = Kit(); c = CUIR
    for s in sg:
        K.push((s * 0.205, 0.400, 0.0), euler(0, 0, -s * 0.42)); [K.lathe([(0.118 - q * 0.004, -0.030 - q * 0.030), (0.110 - q * 0.004, 0.006 - q * 0.030), (0.085 - q * 0.002, 0.030 - q * 0.030), (0.040, 0.042 - q * 0.030), (0, 0.045 - q * 0.030)], c, sc=(0.82, 1, 1.0), n=26) for q in (2, 1, 0)]
        [K.lathe([(0.119 - q * 0.004, -0.032 - q * 0.030), (0.122 - q * 0.004, -0.028 - q * 0.030), (0.119 - q * 0.004, -0.022 - q * 0.030)], CHROME, sc=(0.82, 1, 1.0), n=30) for q in (2, 1, 0)]; n = 0
        for r, y, k, L in ((0.0, 0.044, 1, 0.125), (0.052, 0.036, 6, 0.090), (0.094, 0.012, 10, 0.062)): [K.lathe([(0.0145, 0), (0.0125, 0.005), (0.0095, 0.008), (0.0006, L)], CHROME, (math.sin(a) * r * 0.82, y - 0.004, math.cos(a) * r), frame(v3(math.sin(a) * r * 9, 1 - r * 3, math.cos(a) * r * 9), (0, 0, 0), (0.3, 0.1, 0.95)), 12) for a in [i / k * TAU + 0.3 for i in range(k)]]
        K.pop()
    K.tube(cr([(-0.150, 0.415, 0.050), (-0.080, 0.340, 0.135), (0.080, 0.310, 0.140), (0.150, 0.415, 0.050)], 6), 0.0095, c, 8); K.box((0, 0.322, 0.146), (0.024, 0.018, 0.006), CHROME, euler(-0.3, 0, -0.15), 0.003); return K, None
def noeud():
    K = Kit(); r = Mat(0xe0182a, 0xb80e1e, g=0.55); K.push((0, 0.375, 0.118), euler(-0.35, 0, 0))
    for s in sg: V = []; [V.append((s * x, (h + 0.004 * math.sin(j * 2.1) * (x > 0.05)) * math.cos(b), 0.030 * math.sin(b) * (0.35 + x * 6) * (1 + 0.15 * math.sin(b * 3)))) for x, h in ((0.012, 0.020), (0.040, 0.036), (0.080, 0.056), (0.122, 0.070), (0.128, 0.066)) for j, b in enumerate(np.linspace(0, TAU, 16, endpoint=False))]; K.add(V, [(i * 16 + j, i * 16 + (j + 1) % 16, (i + 1) * 16 + (j + 1) % 16, (i + 1) * 16 + j)[::s] for i in range(4) for j in range(16)] + [tuple(range(64, 80))[::s]], r); [K.lathe([(0.0095, 0), (0.0090, 0.0016), (0, 0.0020)], WHITE, (s * x, y, 0.030 * math.sqrt(max(0, 1 - (y / h) ** 2)) * (0.35 + x * 6) - 0.0005), euler(math.pi / 2, 0, 0) @ euler(0, 0, 0), 14) for x, y, h in ((0.045, 0.004, 0.038), (0.080, 0.028, 0.056), (0.082, -0.026, 0.057), (0.110, 0.002, 0.066), (0.112, 0.046, 0.067), (0.112, -0.044, 0.067))]
    K.box((0, 0, 0.004), (0.018, 0.024, 0.020), r, None, 0.008); K.pop(); K.tube([(math.sin(a) * 0.078, 0.395 - 0.02 * math.cos(a), math.cos(a) * 0.082 - 0.012) for a in np.linspace(0, TAU, 28, endpoint=False)], 0.0085, r, 7, True); return K, None
def bouee():
    S = Sculpt((-0.36, -0.26, -0.32), (0.36, 0.22, 0.46), 0.0070 if VITE else 0.0036); S.add(torus((0, -0.075, 0.010), 0.212, 0.072, None), 1); S.cut(fn(lambda x, y, z: np.sqrt((x / F(1.10)) ** 2 + z * z) - F(0.150), (-0.18, -0.2, -0.16), (0.18, 0.05, 0.17)), 0.01); S.add(cap((0, -0.045, 0.260), (0, 0.045, 0.295), 0.044, 0.036), 1, 0.03); S.add(ball((0, 0.090, 0.312), 0.060), 1, 0.02); S.add(ell((0, 0.078, 0.378), (0.034, 0.0105, 0.034)), 2, 0.004); S.add(ell((0, 0.066, 0.372), (0.028, 0.0085, 0.028)), 2, 0.003); S.add(cap((0, -0.05, -0.245), (0, 0.010, -0.295), 0.038, 0.012), 1, 0.03)
    for s in sg: S.add(ball((s * 0.034, 0.108, 0.352), 0.0165), 3); S.add(ball((s * 0.037, 0.110, 0.364), 0.0085), 4); S.add(ell((s * 0.245, -0.035, 0.010), (0.030, 0.045, 0.085), euler(0.3, 0, -s * 0.35)), 1, 0.012)
    S.add(cyl((0.12, -0.012, 0.185), 0.010, 0.010, euler(0.3, 0, 0.1), 0.003), 3, 0.002); S.push(slab(1, -0.079, -0.071), F(0.0016), 0.002, [1])
    def t(v, m, col, orm): x, y, z = v.T; a = np.arctan2(x, z); q = (m == 1) & (y < 0.012) & (np.abs(a) > 0.32) & (np.abs(a) < 2.85) & (np.abs(np.mod(a * 6 / math.pi, 1) - 0.5) < 0.17); teinter(col, q, 0xffffff)
    return None, (S, {1: Mat(0xffd41a, 0xf8bc0c, g=0.95, dirt=0.3), 2: Mat(0xff6a14, g=0.92), 3: Mat(0xffffff, g=0.95), 4: Mat(0x0a0a0c, g=0.98)}, t, 3200)
def fraise():
    K = Kit(); b = Mat(0xf8f6f0, 0xe4e0d8, g=0.2, dirt=0.7); n = 168; L = [(0.078, 0.0), (0.105, 0.004), (0.150, 0.006), (0.176, 0.004)]; c = v3(0, 0.420, -0.004)
    for q in range(2): V = [c + v3(math.sin(a) * r, y - q * 0.030 + (0.017 * min(1, (r - 0.07) / 0.05)) * math.sin(a * 24 + q * 1.6), math.cos(a) * r * 1.03 + 0.010) + v3(0, 0.030 * -math.cos(a) * (r / 0.17), 0) for a in np.linspace(0, TAU, n, endpoint=False) for r, y in L]; Fq = [(i * 4 + j, ((i + 1) % n) * 4 + j, ((i + 1) % n) * 4 + j + 1, i * 4 + j + 1) for i in range(n) for j in range(3)]; K.add(V, [f[::-1] for f in Fq], b); K.add([v - v3(0, 0.0022, 0) for v in V], Fq, b); K.tube([V[i * 4 + 3] for i in range(n)], 0.0022, GOLD, 4, True)
    return K, None

# ------------------------------------------------------------------ dos
def aile(kind):
    """Une aile droite ; le jeu dessine l'autre en miroir et les fait battre."""
    K = Kit()
    if kind == 'chauve':
        p = Mat(0x3a0a12, 0x1c060a, g=0.45, grain=0.35, scale=90, dirt=0.6); o = Mat(0x17131a, g=0.55, wear=0.5, wc=0x5a525e); A = v3(0.02, 0, 0); E = v3(0.20, 0.200, -0.05); Wr = v3(0.42, 0.300, -0.06); T = [v3(0.86, 0.140, -0.02), v3(0.74, -0.130, 0.0), v3(0.50, -0.270, 0.01), v3(0.24, -0.300, 0.01), v3(0.03, -0.190, 0)]
        K.tube([A, (A + E) / 2 + v3(-0.01, 0.02, 0), E], 0.019, o, 9, r1=0.014); K.tube([E, Wr], 0.014, o, 9, r1=0.012); K.ball(E, 0.018, o, 10); K.ball(Wr, 0.017, o, 10); K.lathe([(0.012, 0), (0.008, 0.02), (0.0005, 0.065)], CREMEUX, Wr, frame((0.3, 1, 0.2), (0, 0, 0), (0, 0, 1)), 10); O_ = [Wr, Wr, Wr, E, A]
        F_ = [[o0 + (t - o0) * u + v3(0, 0.030 * math.sin(u * math.pi), 0.020 * math.sin(u * math.pi)) for u in np.linspace(0, 1, 9)] for o0, t in zip(O_, T)]; [K.tube(f, 0.0085, o, 7, r1=0.0025) for f in F_]
        for f, g in zip(F_[:-1], F_[1:]):
            m = 7; V = []; [V.append(f[i] * (1 - s) + g[i] * s + v3(0, 0.26 * math.sin(s * math.pi) * (i / 8) ** 2.2 * np.linalg.norm(f[8] - g[8]), -0.045 * math.sin(s * math.pi) * (i / 8))) for i in range(9) for s in np.linspace(0, 1, m)]; Fq = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(8) for j in range(m - 1)]; K.add(V, Fq, p); K.add([v - v3(0, 0, 0.004) for v in V], [q[::-1] for q in Fq], p)
    else:
        b = Mat(0xfaf8f2, 0xe0dcd2, g=0.25, dirt=0.4, vary=0.6); K.tube(cr([(0.02, -0.02, 0), (0.12, 0.14, -0.03), (0.30, 0.260, -0.05), (0.50, 0.250, -0.05), (0.62, 0.180, -0.04)], 6), 0.026, b, 10, r1=0.010); B_ = cr([(0.03, -0.03, 0), (0.12, 0.13, -0.03), (0.30, 0.250, -0.05), (0.50, 0.240, -0.05), (0.62, 0.180, -0.04)], 10); n = len(B_)
        for row, (k, L0, w) in enumerate(((21, 0.40, 0.034), (19, 0.25, 0.030), (17, 0.14, 0.026))):
            for i in range(k):
                u = i / (k - 1); p = B_[min(n - 1, int(u * (n - 1)))]; a = -1.75 + u * 1.55; d = v3(math.cos(a), math.sin(a), 0); L = L0 * (0.62 + 0.50 * math.sin(math.pi * (0.25 + 0.6 * u))); sd = v3(-d[1], d[0], 0); z = 0.010 * row + 0.0028 * (i % 2); V, m = [], 5
                for q in range(m): t = q / (m - 1); ww = w * math.sin(math.pi * min(0.985, 0.18 + 0.80 * t)) ** 0.55; c = p + d * L * t + v3(0, -0.03 * t * t, z + 0.012 * t); V += [c - sd * ww, c + v3(0, 0, 0.0045), c + sd * ww, c - v3(0, 0, 0.0045)]
                K.add(V, [(q * 4 + j, q * 4 + (j + 1) % 4, q * 4 + 4 + (j + 1) % 4, q * 4 + 4 + j)[::-1] for q in range(m - 1) for j in range(4)] + [(0, 1, 2, 3)], b); K.tube([p + v3(0, 0, z + 0.004), p + d * L * 0.9 + v3(0, -0.024, z + 0.015)], 0.0016, CREMEUX, 4)
    return K, None
chauve, ange = (lambda: aile('chauve')), (lambda: aile('ange'))
def reacteur():
    K = Kit(); r = Mat(0xd8e0ea, 0xb4bcc8, g=0.8, m=0.5, wear=0.7, wc=0x5a5e66); o = Mat(0xe02818, g=0.8, wear=0.6, wc=0x4a4a50)
    for s in sg: K.push((s * 0.092, 0, -0.085)); K.lathe([(0.030, -0.230), (0.040, -0.226), (0.048, -0.205), (0.030, -0.170), (0.062, -0.150), (0.072, -0.135), (0.073, 0.110)], r, n=26); K.lathe([(0.073, 0.110), (0.070, 0.150), (0.052, 0.200), (0.024, 0.236), (0, 0.246)], o, n=26); K.lathe([(0.034, -0.226), (0.026, -0.190), (0, -0.185)][::-1], glow(0xff7a1a, 0.9), n=20); [K.lathe([(0.073, y), (0.0775, y + 0.003), (0.0775, y + 0.012), (0.073, y + 0.015)], IRON, n=26) for y in (-0.125, 0.0, 0.095)]; K.pop()
    for s in sg: K.plate([(s * 0.158, -0.180), (s * 0.245, -0.235), (s * 0.240, -0.120), (s * 0.158, 0.040)], -0.090, -0.082, o, ch=0.004, chz=0.002)
    K.box((0, 0.020, -0.030), (0.085, 0.120, 0.022), IRON, None, 0.010); K.box((0, 0.060, -0.100), (0.030, 0.050, 0.030), NOIR_, None, 0.008); [K.lathe([(0.016, 0), (0.016, 0.004), (0, 0.004)], glow((0x2aff6a, 0xff3020)[i], 0.8), (0, 0.080 - i * 0.040, -0.131), euler(-math.pi / 2, 0, 0), 14) for i in range(2)]; [K.tube(cr([(s * 0.020, 0.10, -0.10), (s * 0.05, 0.16, -0.12), (s * 0.09, 0.13, -0.165)], 6), 0.0075, Mat(0xd8a018, g=0.6), 8) for s in sg]; return K, None
def ampli():
    K = Kit(); b = Mat(0x141317, g=0.35, grain=0.5, scale=160, wear=0.6, wc=0x4a4650); K.box((0, -0.075, -0.115), (0.185, 0.185, 0.085), b, None, 0.012); K.box((0, 0.185, -0.110), (0.185, 0.062, 0.078), b, None, 0.012); g = Mat(0x26242a, g=0.3, grain=0.9, scale=300); K.box((0, -0.075, -0.202), (0.165, 0.165, 0.004), g)
    for x in sg:
        for y in (-0.155, 0.005): K.push((x * 0.080, y, -0.206), euler(-math.pi / 2, 0, 0)); K.lathe([(0.074, 0), (0.074, 0.004), (0.068, 0.004), (0.028, -0.010), (0.026, 0.002), (0, 0.010)], NOIR_, n=26); K.lathe([(0.074, 0.002), (0.077, 0.004), (0.072, 0.007)], CHROME, n=26); K.pop()
        [K.box((x * 0.180, y, z), (0.012, 0.012, 0.012), CHROME, None, 0.004) for y in (-0.255, 0.105) for z in (-0.195, -0.035)]
    K.box((0, 0.185, -0.189), (0.165, 0.040, 0.003), GOLD); [K.lathe([(0.011, 0), (0.010, 0.010), (0, 0.011)], NOIR_, (-0.120 + i * 0.034, 0.172, -0.192), euler(-math.pi / 2, 0, 0), 14) for i in range(7)]; K.ball((0.140, 0.172, -0.194), 0.009, glow(0xff2010, 1.0), 10); K.box((0, 0.206, -0.193), (0.070, 0.012, 0.002), WHITE); K.tube(cr([(-0.09, 0.246, -0.110), (-0.07, 0.270, -0.110), (0.07, 0.270, -0.110), (0.09, 0.246, -0.110)], 5), 0.0085, CUIR, 8); return K, None
def sabres():
    K = Kit(); lame = Mat(0xd0d6e0, 0xaab2c0, g=0.95, m=1, wear=0.2, wc=0xffffff)
    for i, s in enumerate(sg):
        K.push((0, 0.02, -0.045 - i * 0.030), euler(0, 0, s * 0.72)); K.tube([(0.018 * math.sin((y + 0.4) * 2.2), y, 0) for y in np.linspace(-0.42, 0.24, 14)], 0.0165, Mat((0x8a0c14, 0x14141a)[i], g=0.93), 10); K.lathe([(0.0175, 0), (0.0195, 0.004), (0.0195, 0.030), (0.0175, 0.034)], GOLD, (0.016, 0.205, 0), n=14); K.lathe([(0.034, 0), (0.036, 0.002), (0.036, 0.008), (0.034, 0.010), (0, 0.010)], GOLD, (0.0175, 0.244, 0), n=22); K.cyl((0.0175, 0.250, 0), (0.026, 0.430, 0), 0.0125, WHITE, n=12)
        for q in range(11): y = 0.262 + q * 0.0155; [K.box((0.018 + q * 0.00075, y, z), (0.0125, 0.0032, 0.002), Mat(0x14141a, g=0.3), euler(0, 0, 0.55 * (-1) ** q)) for z in (-0.0125, 0.0125)]
        K.lathe([(0.0135, 0), (0.0140, 0.012), (0, 0.016)], GOLD, (0.0265, 0.428, 0), n=14); K.pop()
    K.tube(cr([(-0.150, 0.170, 0.0), (0.0, 0.03, -0.075), (0.150, -0.120, 0.0)], 6), 0.011, CUIR, 8); return K, None
def ballons():
    K = Kit(); rng = np.random.default_rng(4); C = (0xe01828, 0xffc81a, 0x1a7ae0, 0x18b050, 0xff6ab0, 0x8a2ad0, 0xff7a14); o = v3(0, 0.02, -0.06)
    for i, (x, y, z) in enumerate(((0.0, 0.98, -0.16), (-0.19, 0.86, -0.10), (0.19, 0.88, -0.14), (-0.10, 0.80, -0.30), (0.10, 0.78, -0.02), (0.02, 0.70, -0.22), (-0.24, 0.70, -0.22))): c = v3(x, y, z); m = Mat(C[i], g=0.95, m=0.1); K.push(c, euler(rng.uniform(-0.15, 0.15), 0, -x * 0.6)); K.lathe([(0, -0.128), (0.010, -0.126), (0.030, -0.108), (0.070, -0.055), (0.092, 0.005), (0.088, 0.050), (0.062, 0.088), (0.030, 0.104), (0, 0.108)], m, n=22); K.lathe([(0.0, -0.140), (0.012, -0.138), (0.005, -0.126)], m, n=10); K.pop(); K.tube(cr([c + v3(x * 0.1, -0.135, 0), (c + o) / 2 + v3(x * 0.25, -0.05, 0.02), o], 5), 0.0016, WHITE, 4)
    K.box((0, 0.0, -0.040), (0.030, 0.030, 0.030), CUIR, None, 0.006); return K, None
TETE = ('couronne', 'hautdeforme', 'viking', 'cone', 'cowboy', 'helice', 'canard', 'gyrophare', 'halo'); VISAGE = ('coeurs', 'etoiles', 'pixel', 'groucho', 'visiere', 'nezrouge'); COU = ('chaine', 'boa', 'pointes', 'noeud', 'bouee', 'fraise'); DOS = ('chauve', 'ange', 'reacteur', 'ampli', 'sabres', 'ballons')

def forger(n, vite=False):
    global VITE; VITE = vite; fresh(); r = globals()[n](); K, S = r[0], r[1]; size = 256 if vite else 512; poil = None; parts = []
    if K is not None: o = K.build(n); lo, R, _ = atlas([o], n, size, 66, 0.004, None, 0.0012, 8 if vite else 32, 0.15)
    else:
        S, P, t, tr = S[0], S[1], S[2], S[3:]; M_ = S.mesh(); c, o, g = shade(M_, P, t); hi = mesh('fin', M_['v'], M_['q'], c, o, g); lo = reduce(hi, tr[0], n); unwrap(lo, 62, 0.004); R = bake(lo, [hi], size, 0.008, 0.022, 8 if vite else 32, 0.2); bpy.data.objects.remove(hi)
        if len(tr) > 1: poil = lambda iv, p: (lambda N: np.concatenate([np.round(np.clip(N[iv] * 0.5 + 0.5, 0, 1) * 255), np.full((len(iv), 1), round(tr[1] / 0.1 * 255))], 1).astype(np.uint8))((lambda a: (lo.data.vertices.foreach_get('normal', a), a.reshape(-1, 3) @ YUP)[1])(np.zeros(len(lo.data.vertices) * 3, F)))
    log(n, ntri(lo), 'triangles'); V = matiere(R); pr = [(lo, V)]; q = (80, 86, 78); g = geometry(lo, None, poil); g[0]['name'] = 'a'; parts = [g]; sets = [('a', images(R, q=q))]
    if len(r) > 2: m2 = r[2].build('mobile'); m2, R2, _ = atlas([m2], 'mobile', 128, 66, 0.01, None, 0.001, 8, 0.1); g2 = geometry(m2); g2[0]['name'] = 'mobile'; g2[0]['pos'] = list(r[3]); parts.append(g2); sets.append(('mobile', images(R2, q=q))); m2.data.transform(Matrix.Translation((r[3][0], -r[3][2], r[3][1]))); pr.append((m2, matiere(R2)))
    if not vite: pack(os.path.join(OUT, 'ac-' + n + '.bin'), parts, sets)
    if n in DOS and n in ('chauve', 'ange'): o2 = lo.copy(); o2.data = lo.data.copy(); bpy.context.scene.collection.objects.link(o2); o2.scale = (-1, 1, 1); bpy.context.view_layer.update(); pr.append((o2, V))
    co = np.concatenate([np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]) @ YUP for o, _ in pr]); a, b = co.min(0), co.max(0); c = (a + b) / 2; e = max(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * 0.6); dos = n in ('ampli', 'reacteur', 'sabres'); d = v3(0.42, 0.28, 1.0) if not dos else v3(-0.42, 0.22, -1.0); d = v3(0.0, 0.05, 1) if n in ('chauve', 'ange') else d; cam = c + unit(d) * e * 2.15
    rendu(os.path.join(TMP, 'ac-' + n + '.png'), pr, cam, c, (420, 420), 34, 10) if vite else (rendu(os.path.join(VIG, 'ac-' + n + '.webp'), pr, cam, c, (300, 300), 34, 32, True), save(os.path.join(SRC, 'accessoire-' + n + '.blend'), [o for o, _ in pr[:2 if len(r) > 2 else 1]], sets))
if __name__ == '__main__': [forger(n, 'apercu' in sys.argv) for n in (sys.argv[1].split(',') if sys.argv[1] != 'tout' else TETE + VISAGE + COU + DOS)]

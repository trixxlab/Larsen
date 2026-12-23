# Les seize guitares de la loge : un vrai corps sculpté chacune, et toute la quincaillerie. Usage : python guitares.py <nom> [apercu]
# Repère du jeu : corde grave en haut (y > 0), manche vers +x, face vers +z. Main droite vers x = -0,05, chevalet vers x = -0,15.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from forge import *; from atelier import *; from vitrine import matiere, rendu
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '..', 'public', 'models'); VIG = os.path.join(ICI, '..', 'public', 'loge'); SRC = os.path.join(ICI, 'fichiers'); TMP = os.environ.get('LARSEN_TMP', '/tmp')
W = 0.05; F0 = W / 2 + 0.014; FZ = F0 + 0.0075; XN = 0.86; TAU = 2 * math.pi; sg = (-1, 1)
fx = lambda k: XN - (XN - 0.13) * (1 - 2 ** (-k / 12)) * 1.24
PERLE = Mat(0xe8e2d4, 0xc8d0d8, g=0.75, m=0.15, vary=1.0); CREME = Mat(0xe6d8b4, g=0.45); NOIRE = Mat(0x0e0d10, g=0.62, wear=0.3, wc=0x55525c); NICKEL = Mat(0xb4b0a6, 0x8c887e, g=0.82, m=1.0, wear=0.3, wc=0xf4f0e6)
ERABLE = Mat(0xc8955a, 0xa8763e, g=0.55, wear=0.3, wc=0x6a4522); ACAJOU = Mat(0x4a2414, 0x34180d, g=0.5, wear=0.3, wc=0x7a4a2e); PALIS = Mat(0x24150e, 0x170d08, g=0.38, vary=1.0); EBENE = Mat(0x0f0c0c, 0x090707, g=0.45)

# ------------------------------------------------------------------ outils de forme
def contour(pts):
    """Distance signée à un contour fermé du plan xy, pour des tableaux quelconques."""
    P = np.asarray([p[:2] for p in pts], F); Q2 = np.roll(P, -1, 0)
    def f(x, y):
        x, y = np.broadcast_arrays(np.asarray(x, F), np.asarray(y, F)); d = np.full(x.shape, F(9)); s = np.zeros(x.shape, bool)
        for a, b in zip(P, Q2):
            e = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e + F(1e-12)), 0, 1); d = np.minimum(d, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
            if a[1] != b[1]: s ^= ((a[1] <= y) != (b[1] <= y)) & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])
        return (np.where(s, -1, 1) * np.sqrt(d)).astype(F)
    f.lo, f.hi = P.min(0), P.max(0); return f
def galbe(pts, z0, z1, r=0.008, arc=0.0, w=0.10, dos=0.0, mince=None):
    """Corps découpé : tranche arrondie (r), table bombée (arc : creux au bord, sur la largeur w), dos adouci."""
    c = contour(pts); zc, h = (z0 + z1) / 2, (z1 - z0) / 2
    def g(x, y, z):
        d = c(x[..., 0], y[..., 0])[..., None]; t = F(arc) * step(-w, 0, d); u = F(dos) * step(-w, 0, d); e = 0 if mince is None else mince(d, x, y); a = d + F(r); b = np.where(z > zc, z - (F(zc + h) - t) + e, (F(zc - h) + u) - z + e) + F(r); return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - F(r)
    return fn(g, (c.lo[0] - 0.004, c.lo[1] - 0.004, z0 - 0.004), (c.hi[0] + 0.004, c.hi[1] + 0.004, z1 + 0.004))
def dessin(pts, z0, z1): return galbe(pts, z0, z1, 0.0)
sym = lambda P: P + [(x, -y, *r) for x, y, *r in P[::-1]]
def rot(P, a, c=(0, 0), k=1): ca, sa = math.cos(a), math.sin(a); return [(c[0] + k * (x * ca - y * sa), c[1] + k * (x * sa + y * ca), *r) for x, y, *r in P]
lerp3 = lambda a, b, t: a * (1 - t) + b * t
def teinter(col, q, c, k=1.0): k = np.clip(np.broadcast_to(np.asarray(k, float), (len(col),)) * q, 0, 1)[:, None]; col[:] = col * (1 - k) + (hx(c) if isinstance(c, int) else c) * k

# ------------------------------------------------------------------ quincaillerie
def manche(K, nk=ACAJOU, fb=PALIS, bord=CREME, rep='points', ink=PERLE, n=22, y=0.0, frettes=NICKEL, x1=XN, filet=True, plat=1.0):
    """Manche galbé, talon, touche avec filets, frettes couronnées, repères sur la touche et sur la tranche, sillet."""
    V = []
    for x in np.linspace(0.10, x1, 9):
        t = 1 + 0.55 * step(0.24, 0.12, x); r = 0.0270 - 0.0025 * (x - 0.1) / 0.76
        for a in np.linspace(0, math.pi, 9): V.append((x, y - math.cos(a) * r, F0 - 0.012 - math.sin(a) ** 0.85 * 0.0205 * t * plat))
    K.add(V, [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(8) for j in range(8)], nk)
    m, l = (0.112 + x1) / 2, (x1 - 0.112) / 2; K.box((m, y, F0 - 0.002), (l, 0.0272, 0.0095), fb, b=0.0025)
    if filet: [K.box((m, y + s * 0.0278, F0 + 0.0005), (l + 0.0012, 0.0012, 0.0066), bord) for s in sg]; K.box((0.111, y, F0 + 0.0005), (0.0014, 0.0285, 0.0066), bord)
    for k in range(1, n + 1):
        x = fx(k)
        if x > 0.116: K.box((x, y, FZ + 0.0002), (0.0014, 0.0272, 0.0014), frettes, b=0.0006)
    for k in (3, 5, 7, 9, 12, 15, 17, 19, 21):
        if fx(k) < 0.12: continue
        x = (fx(k) + fx(k - 1)) / 2; q = (fx(k - 1) - fx(k)) * 0.34; z0, z1 = FZ - 0.001, FZ + 0.0006
        if rep == 'points': [K.lathe([(0, 0), (0.0042, 0), (0.0042, 0.0016), (0, 0.0016)], ink, (x, y + d, z0), euler(math.pi / 2, 0, 0), 12) for d in ((0.0,) if k != 12 else (-0.012, 0.012))]
        elif rep == 'blocs': K.plate([(-q, -0.017), (q, -0.017), (q, 0.017), (-q, 0.017)], z0, z1, ink, (x, y, 0))
        elif rep == 'trapezes': K.plate([(-q, -0.010), (q, -0.019), (q, 0.019), (-q, 0.010)], z0, z1, ink, (x, y, 0))
        elif rep == 'dents': K.plate([(-q, -0.022), (q, -0.022), (q * 0.2, 0.020)], z0, z1, ink, (x, y, 0))
        elif rep == 'eclairs': K.plate([(-q, -0.002), (q * 0.1, -0.004), (-q * 0.3, -0.018), (q, 0.003), (0, 0.004), (q * 0.4, 0.018)], z0, z1, ink, (x, y, 0))
        elif rep == 'os': K.plate([(-q, 0.005), (-q, -0.005), (-q * .6, -0.003), (q * .6, -0.003), (q, -0.005), (q, 0.005), (q * .6, 0.003), (-q * .6, 0.003)], z0, z1, ink, (x, y, 0))
        elif rep == 'croix': K.plate([(-q, -0.003), (q * .1, -0.003), (q * .1, -0.012), (q * .5, -0.012), (q * .5, -0.003), (q, -0.003), (q, 0.003), (q * .5, 0.003), (q * .5, 0.012), (q * .1, 0.012), (q * .1, 0.003), (-q, 0.003)], z0, z1, ink, (x, y, 0))
        elif rep == 'etoiles': K.plate([(math.cos(a) * r, math.sin(a) * r) for i in range(10) for a, r in [(i * TAU / 10, 0.0095 if i % 2 == 0 else 0.0042)]], z0, z1, ink, (x, y, 0))
        elif rep == 'ecailles': K.plate([(math.cos(a) * 0.012, math.sin(a) * 0.018) for a in np.linspace(-1.6, 1.6, 9)], z0, z1, ink, (x - q * .5, y, 0))
        [K.lathe([(0, 0), (0.0016, 0), (0, 0.0008)], bord if fb is not ERABLE else NOIRE, (x, y + 0.0290, F0), None, 8)]
    K.box((x1 + 0.003, y, FZ + 0.0006), (0.0032, 0.0268, 0.0046), CREME, b=0.001)
def tete(K, pts, m, fond=None, trim=CHROME, meca=(), y=0.0, x1=XN, bouton='metal', cale=NOIRE, ns=6, filet=None, ep=0.0085, liser=0.86, cordes=True, angle=0.17):
    """Tête inclinée : placage, filet, cache du tirant, mécaniques à bain d'huile et cordes jusqu'aux axes."""
    H = spline(pts, 6); C = np.mean(H, 0); T = euler(0, angle, 0); K.push((x1 + 0.006, y, 0.012), T); K.plate(H, -ep, ep, m, ch=0.004, chz=0.0025, back=0.003)
    if filet: K.plate([(C[0] + (a - C[0]) * 0.965, C[1] + (b - C[1]) * 0.945) for a, b in H], ep - 0.001, ep + 0.0008, filet)
    if fond: K.plate([(C[0] + (a - C[0]) * (0.93 if filet else liser), C[1] + (b - C[1]) * (0.89 if filet else liser)) for a, b in H], ep - 0.001, ep + 0.0015, fond)
    if cale: K.plate(spline([(0.012, -0.007), (0.045, -0.005), (0.060, 0, 1), (0.045, 0.005), (0.012, 0.007)], 4), ep, ep + 0.0035, cale); K.bolts([(0.018, 0, ep + 0.003), (0.050, 0, ep + 0.003)], (0, 0, 1), 0.0015, trim)
    for i, (a, b, d) in enumerate(meca):
        K.lathe([(0.0092, 0), (0.0092, 0.0018), (0.0062, 0.0036), (0.0050, 0.004), (0.0042, 0.008), (0.0036, 0.011), (0.0046, 0.0155), (0.0040, 0.0175), (0, 0.0175)], trim, (a, b, ep + 0.001), euler(math.pi / 2, 0, 0), 12); K.box((a, b, -ep - 0.006), (0.0075, 0.0095, 0.0065), trim, b=0.002); K.cyl((a, b, -ep - 0.005), (a, b + d * 0.036, -ep - 0.005), 0.0027, trim, n=8); c = (a, b + d * 0.045, -ep - 0.005)
        if bouton == 'metal': K.box(c, (0.0090, 0.0095, 0.0036), trim, b=0.0022)
        elif bouton == 'perle': K.box(c, (0.0092, 0.0095, 0.0040), PERLE, b=0.0028)
        elif bouton == 'tulipe': K.lathe([(0, -0.010), (0.0040, -0.0085), (0.0062, 0.0), (0.0095, 0.007), (0.0060, 0.0110), (0, 0.0115)], CREME, c, euler(0, 0, 0 if d > 0 else math.pi), 10, sc=(1, 1, 0.45))
        elif bouton == 'crane': K.ball(c, 0.0095, Mat(0xe2d8bf, 0xb9a57d, g=0.42), 10, sc=(1, 1.05, 0.8)); [K.ball((c[0] + q * 0.0034, c[1] + d * 0.002, c[2] + 0.0068), 0.0026, NOIRE, 6) for q in sg]
        elif bouton == 'de': K.box(c, (0.0088, 0.0088, 0.0088), Mat(0xc01420, g=0.8), b=0.002); [K.ball((c[0] + p * 0.0042, c[1] + q * 0.0042, c[2] + 0.0086), 0.0014, WHITE, 6) for p, q in ((-1, -1), (0, 0), (1, 1))]
        if cordes and i < ns: yy = (ns - 1) / 2 * 0.0084 - i * 0.0084 if meca[0][1] > 0 else i * 0.0084 - (ns - 1) / 2 * 0.0084; K.cyl((-0.004, yy, FZ - 0.012 + 0.0055), (a, b - d * 0.004, ep + 0.0115), 0.0007, NICKEL, n=4, cap=False); K.torus((a, b, ep + 0.0115), 0.0043, 0.0009, NICKEL, None, 10, 4)
    K.pop()
EN_LIGNE = lambda x0=0.045, dx=0.030, y0=0.030, dy=-0.002: [(x0 + (5 - i) * 0 + i * dx, y0 + i * dy, 1) for i in range(6)]
TROIS = lambda x0=0.052, dx=0.050, y0=0.040, dy=0.0: [(x0 + (i % 3 if i < 3 else 5 - i) * dx, (y0 + dy * (i % 3 if i < 3 else 5 - i)) * (1 if i < 3 else -1), 1 if i < 3 else -1) for i in range(6)]
def micro(K, x, k='humbucker', trim=CHROME, y=0.0, a=0.0, ns=6, z=W / 2, cadre=NOIRE, cap=None):
    K.push((x, y, z), euler(0, 0, a)); d = 0.0088
    if k in ('humbucker', 'zebre', 'dore', 'capot'):
        K.box((0, 0, 0.004), (0.0225, 0.0440, 0.0045), cadre, b=0.002); K.bolts([(0, s * 0.0405, 0.008) for s in sg], (0, 0, 1), 0.0022, trim)
        if k in ('dore', 'capot'): K.box((0, 0, 0.0105), (0.0175, 0.0335, 0.0080), GOLD if k == 'dore' else NICKEL, b=0.0032); [K.lathe([(0.0024, 0), (0.0022, 0.0009), (0, 0.0009)], trim, (0.0085, (i - 2.5) * d, 0.0182), euler(math.pi / 2, 0, 0), 8) for i in range(6)]
        else:
            for s, m in zip(sg, (cap or NOIRE, CREME if k == 'zebre' else (cap or NOIRE))): K.box((s * 0.0088, 0, 0.0105), (0.0082, 0.0335, 0.0080), m, b=0.0022); [K.lathe([(0.0024, 0), (0.0022, 0.0011), (0, 0.0011)], trim, (s * 0.0088, (i - 2.5) * d, 0.0182), euler(math.pi / 2, 0, 0), 8) for i in range(6)]
    elif k == 'actif': K.box((0, 0, 0.009), (0.0190, 0.0420, 0.0105), cap or Mat(0x141316, g=0.3), b=0.0035); K.box((0.002, 0.020, 0.0196), (0.004, 0.010, 0.0003), PERLE)
    elif k == 'simple': K.lathe([(0.0088, 0), (0.0088, 0.013), (0.0075, 0.0148), (0, 0.0148)], cap or WHITE, (0, 0, 0), euler(math.pi / 2, 0, 0), 20, sc=(1.0, 1, 4.2)); [K.lathe([(0.0025, 0), (0.0025, 0.0015), (0, 0.0015)], NICKEL, (0, (i - 2.5) * d, 0.0146), euler(math.pi / 2, 0, 0), 8) for i in range(6)]
    elif k == 'p90': K.box((0, 0, 0.008), (0.0205, 0.0420, 0.0095), cap or CREME, b=0.004); [K.lathe([(0.0026, 0), (0.0024, 0.0010), (0, 0.0010)], NICKEL, (0, (i - 2.5) * d, 0.0173), euler(math.pi / 2, 0, 0), 8) for i in range(6)]
    K.pop()
def cordes(K, a, b=0.118, y=0.0, ns=6, za=W / 2 + 0.0225, double=False):
    for i in range(ns):
        q = (i - (ns - 1) / 2) * 0.0088; r = 0.00055 + 0.00065 * i / (ns - 1)
        for o in ((-0.0011, 0.0011) if double else (0,)): K.cyl((a, y + q + o, za), (XN, y + q * 0.955 + o, FZ + 0.0052), r, NICKEL if i < 3 else Mat(0xa89a80, g=0.7, m=0.9), n=5, cap=False)
def chevalet(K, k='tom', trim=CHROME, bx=-0.150, y=0.0, z=W / 2, ns=6, tige=NOIRE, double=False):
    P = [(i - (ns - 1) / 2) * 0.0088 for i in range(ns)]
    if k == 'tom':
        for s in sg: K.cyl((bx, y + s * 0.041, z), (bx, y + s * 0.041, z + 0.011), 0.0032, trim, n=8); K.lathe([(0.0068, 0), (0.0068, 0.0022), (0.003, 0.003)], trim, (bx, y + s * 0.041, z + 0.007), euler(math.pi / 2, 0, 0), 14); K.lathe([(0.0095, 0), (0.0095, 0.003), (0.006, 0.005), (0.006, 0.014), (0.0078, 0.016), (0, 0.017)], trim, (bx - 0.048, y + s * 0.041, z), euler(math.pi / 2, 0, 0), 14)
        K.box((bx, y, z + 0.0125), (0.0062, 0.0465, 0.0042), trim, b=0.0022); [K.box((bx, y + q, z + 0.0185), (0.0050, 0.0026, 0.0035), NICKEL, b=0.0012, taper=0.8) for q in P]
        K.cyl((bx - 0.048, y - 0.046, z + 0.0115), (bx - 0.048, y + 0.046, z + 0.0115), 0.0065, trim, n=12, bev=0.002); [K.cyl((bx - 0.044, y + q, z + 0.013), (bx - 0.002, y + q, z + 0.0225), 0.0008, NICKEL, n=4, cap=False) for q in P]
    elif k == 'floyd':
        K.box((bx + 0.002, y, z + 0.0055), (0.026, 0.0480, 0.0035), trim, b=0.0015); K.box((bx + 0.024, y, z + 0.004), (0.008, 0.0500, 0.004), trim, b=0.0015); K.box((bx - 0.030, y, z + 0.0125), (0.006, 0.0420, 0.0085), trim, euler(0, 0.35, 0), 0.002)
        for q in P: K.box((bx + 0.002, y + q, z + 0.0145), (0.019, 0.0040, 0.0060), trim, b=0.0016); K.box((bx + 0.018, y + q, z + 0.0200), (0.0055, 0.0036, 0.0030), NICKEL, b=0.0010); K.cyl((bx - 0.020, y + q, z + 0.016), (bx - 0.040, y + q, z + 0.021), 0.0017, NOIRE, n=6); K.lathe([(0.0036, 0), (0.0036, 0.006), (0, 0.006)], trim, (bx - 0.036, y + q, z + 0.021), None, 8)
        for s in sg: K.cyl((bx + 0.026, y + s * 0.040, z), (bx + 0.026, y + s * 0.040, z + 0.011), 0.0042, trim, n=10, bev=0.001)
        K.cyl((bx + 0.010, y - 0.052, z + 0.004), (bx + 0.010, y - 0.052, z + 0.016), 0.0050, trim, n=10); K.tube([(bx + 0.010, y - 0.052, z + 0.014), (bx + 0.012, y - 0.054, z + 0.034), (bx + 0.030, y - 0.064, z + 0.046), (bx + 0.090, y - 0.090, z + 0.047), (bx + 0.140, y - 0.108, z + 0.044)], 0.0027, trim, 8); K.cyl((bx + 0.136, y - 0.106, z + 0.044), (bx + 0.158, y - 0.114, z + 0.043), 0.0048, tige, 0.0040, 10, bev=0.001)
    else:
        K.box((bx - 0.004, y, z + 0.0022), (0.024, 0.0460, 0.0024), trim, b=0.001); K.box((bx - 0.026, y, z + 0.009), (0.0022, 0.0460, 0.0090), trim, b=0.001); K.bolts([(bx - 0.018, y + s * 0.040, z + 0.004) for s in sg], (0, 0, 1), 0.0028, NICKEL)
        for q in P: K.box((bx + 0.004, y + q, z + 0.0130), (0.013, 0.0040, 0.0065), trim, b=0.0016); K.cyl((bx - 0.024, y + q, z + 0.012), (bx - 0.008, y + q, z + 0.012), 0.0014, NICKEL, n=6)
def potard(K, x, y, k='metal', m=CHROME, z=W / 2, a=0.6):
    T = euler(math.pi / 2, 0, 0)
    if k == 'metal': K.lathe([(0.0098, 0), (0.0098, 0.0125), (0.0082, 0.0150), (0, 0.0142)], m, (x, y, z), T, 18); [K.box((x + math.cos(b) * 0.0098, y + math.sin(b) * 0.0098, z + 0.0065), (0.0009, 0.0009, 0.0050), m, euler(0, 0, b)) for b in np.linspace(0, TAU, 13)[:-1]]
    elif k == 'chapeau': K.lathe([(0.0140, 0), (0.0136, 0.0030), (0.0092, 0.0052), (0.0084, 0.0125), (0.0066, 0.0140), (0, 0.0136)], m, (x, y, z), T, 20)
    elif k == 'baril': K.lathe([(0.0122, 0), (0.0114, 0.0120), (0.0102, 0.0134), (0, 0.0128)], m, (x, y, z), T, 20); K.lathe([(0.0088, 0), (0.0088, 0.0008), (0, 0.0008)], GOLD, (x, y, z + 0.0130), T, 16)
    elif k == 'crane': os_ = Mat(0xe2d8bf, 0xb9a57d, g=0.42, dirt=0.9); K.ball((x, y + 0.002, z + 0.009), 0.0115, os_, 12, sc=(1, 1.05, 0.9)); K.box((x, y - 0.0085, z + 0.008), (0.0062, 0.0042, 0.0062), os_, b=0.002); [K.ball((x + s * 0.0044, y + 0.001, z + 0.0178), 0.0031, NOIRE, 8) for s in sg]
    elif k == 'de': K.box((x, y, z + 0.0095), (0.0098, 0.0098, 0.0095), Mat(0xc01420, g=0.85), euler(0, 0, 0.3), 0.0022); [K.ball((x + p * 0.0048, y + q * 0.0048, z + 0.0190), 0.0017, WHITE, 6) for p, q in ((-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1))]
    if k in ('metal', 'chapeau'): K.box((x + math.cos(a) * 0.0052, y + math.sin(a) * 0.0052, z + 0.0146), (0.0030, 0.0007, 0.0006), WHITE if m is not WHITE else NOIRE, euler(0, 0, a))
def inter(K, x, y, m=CHROME, z=W / 2, bout=CREME): T = euler(math.pi / 2, 0, 0); K.lathe([(0.0098, 0), (0.0098, 0.002), (0.0070, 0.0035), (0.0046, 0.0050), (0.0046, 0.0080), (0, 0.0080)], m, (x, y, z), T, 14); K.cyl((x, y, z + 0.006), (x + 0.004, y + 0.004, z + 0.022), 0.0014, m, n=6); K.ball((x + 0.0045, y + 0.0045, z + 0.0235), 0.0036, bout, 8)
def attaches(K, p, m=CHROME, d=(-1, 0, 0)):
    for q, e in p: q = poser(q, e); K.lathe([(0.0090, 0), (0.0090, 0.002), (0.0050, 0.004), (0.0040, 0.013), (0.0078, 0.016), (0.0078, 0.018), (0, 0.0195)], m, q, frame(e, (0, 0, 0), (0.31, 0.2, 0.93) if abs(e[2]) < 0.9 else (0.2, 0.95, 0.1)), 12)
def prise(K, x, y, m=CHROME, a=0.0, z=0.0): K.push(poser((x, y, z), (-math.cos(a), -math.sin(a), 0)), euler(0, 0, a)); K.lathe([(0.0150, 0), (0.0145, 0.0018), (0.0070, 0.0024), (0.0068, 0.0065), (0.0045, 0.0065), (0.0045, 0.0)], m, (0, 0, 0), euler(0, 0, math.pi / 2), 16); K.pop()
def vis(K, pts, m=NICKEL, r=0.0030, z=W / 2): K.bolts([(x, y, z) for x, y in pts], (0, 0, 1), r, m)
def sculpture(lo=(-0.54, -0.44, -0.10), hi=(0.44, 0.42, 0.10), h=0.0018):
    global SC; SC = Sculpt(lo, hi, FIN_ or h); return SC
def poser(p, e):
    """Point de la surface du corps en venant de l'extérieur, le long de e."""
    e = unit(e); q, _ = SC.snap(np.asarray(p, float) + e * 0.12, -e, far=0.30); return q if np.linalg.norm(q - np.asarray(p, float)) < 0.17 else np.asarray(p, float)
SC = None
FIN_ = None; A, B, C_, D, E_, G_, H_, I_ = range(1, 9)

# ------------------------------------------------------------------ les seize
def fleche():
    """Crête de feu : flèche asymétrique noire, flammes de hot-rod, chevalet flottant et accastillage doré."""
    P = spline([(0.17, 0.046), (0.150, 0.085), (0.03, 0.150), (-0.20, 0.250), (-0.52, 0.375, 1), (-0.455, 0.235), (-0.275, 0.080), (-0.235, 0.0), (-0.262, -0.070), (-0.40, -0.215), (-0.425, -0.315, 1), (-0.17, -0.225), (0.03, -0.150), (0.150, -0.085), (0.17, -0.046)], 8); c = contour(P); S = sculpture(); S.add(galbe(P, -0.025, 0.025, 0.004, 0.012, 0.030, 0.006), A)
    def teinte(v, m, col, orm):
        x, y, z = v.T; d = c(x, y); n = noise(x, y, z * 0, 9, 2) * 0.022; a = np.abs(y); u = -(x - 0.17) * 0.86 + a * 0.52; w = a * 0.86 + (x - 0.17) * 0.52 + noise(x * 0.6, y, z * 0, 8, 2) * 0.016; L = 0.17 + 0.20 * (0.5 + 0.5 * np.sin(np.floor(w * 21) * 2.4)); g = np.abs((w * 21) % 1 - 0.5) * 2; t = (L * (1 - g ** 1.6) - (u - 0.10)) * 1.6 + n
        k = step(-0.004, 0.004, t); f = np.clip((0.44 - u) / 0.36, 0, 1)[:, None]; fl = lerp3(hx(0xb00c08), hx(0xff6a08), np.clip(f * 2, 0, 1)); fl = lerp3(fl, hx(0xffd23a), np.clip(f * 2 - 0.9, 0, 1)); col[:] = lerp3(col, fl, k[:, None]); teinter(col, step(0.0065, 0.0040, np.abs(t)) * (t > -0.003), 0xffe9a0, 0.85); teinter(col, (np.abs(d + 0.0135) < 0.0022) & (z > 0), 0xe8b84a); orm[:, 0] = 0.94
    K = Kit(); manche(K, ACAJOU, EBENE, CREME, 'dents', GOLD, 24); g = GOLD
    tete(K, [(0, -0.028), (0.03, -0.046), (0.10, -0.056), (0.285, -0.120, 1), (0.235, -0.030), (0.215, 0.030), (0.262, 0.060, 1), (0.10, 0.048), (0.03, 0.044), (0, 0.028)], NOIRE, Mat(0x8a0a0a, 0xd8480a, g=0.9), g, EN_LIGNE(0.040, 0.029, 0.030, 0.0015), bouton='metal', cale=g)
    micro(K, 0.066, 'zebre', g); micro(K, -0.052, 'zebre', g); chevalet(K, 'floyd', g); cordes(K, -0.128)
    for x, y in ((-0.265, -0.115), (-0.310, -0.155), (-0.355, -0.195)): potard(K, x, y, 'metal', g, 0.022)
    inter(K, -0.215, -0.085, g, 0.024, NOIRE); attaches(K, [((-0.46, 0.33, 0), (-0.7, 0.7, 0)), ((0.13, 0.10, -0.006), (0.5, 0.85, 0))], g); prise(K, -0.41, -0.268, g, 0.2); return S, {A: Mat(0x0a090c, 0x050407, g=0.94, dirt=0.1, vary=0.2)}, teinte, K
def etoile():
    """Miss Disco : étoile à cinq branches entièrement carrelée de miroirs, comme une boule à facettes."""
    P = [(-0.055 + math.cos(a) * r, math.sin(a) * r) for i in range(10) for a, r in [((i + 1) * TAU / 10, 0.395 if i % 2 == 0 else 0.205)]]; P = [(x if x < 0.17 else x, y) for x, y in P]; P2 = spline([(x, y, 1) if i % 2 == 0 else (x, y) for i, (x, y) in enumerate(P)], 6); c = contour(P2); S = sculpture(); S.add(galbe(P2, -0.025, 0.025, 0.003, 0.010, 0.05, 0.010), A); S.add(box((0.10, 0, 0), (0.075, 0.046, 0.0235), 0.004), A); q = 0.0205
    def cell(x, y): i, j = np.floor(x / F(q)), np.floor(y / F(q)); return i, j, x / F(q) - i - F(0.5), y / F(q) - j - F(0.5)
    hs = lambda i, j, k: np.mod(np.sin(i * F(12.9898) + j * F(78.233) + F(k * 37.7)) * F(4373.5), 1)
    S.push(dessin(P2, -0.03, 0.03), lambda x, y, z: (lambda i, j, a, b: ((a * (hs(i, j, 1) - F(0.5)) + b * (hs(i, j, 2) - F(0.5))) * F(0.0056) - (np.maximum(np.abs(a), np.abs(b)) > F(0.455)) * F(0.0013)) * (np.abs(z) > F(0.010)))(*cell(x, y)), 0.006, [A])
    def teinte(v, m, col, orm):
        x, y, z = v.T; i, j, a, b = cell(x, y); r = hs(i, j, 3); lt = np.array([hx(k) for k in (0xeef2ff, 0xc8d4ee, 0xf6d8f0, 0xbfe8f4, 0xfff0c8, 0x9aa6c8)])[(r * 5.99).astype(int)]; col[:] = lt * (0.62 + 0.38 * hs(i, j, 4))[:, None]; teinter(col, np.maximum(np.abs(a), np.abs(b)) > 0.455, 0x1a1a22); orm[:, 0] = np.where(np.maximum(np.abs(a), np.abs(b)) > 0.455, 0.4, 0.97); orm[:, 1] = 1; d = c(x, y); e = (np.abs(z) < 0.0125) & (d > -0.006); teinter(col, e, 0xd8d8e4)
    K = Kit(); manche(K, Mat(0x1a1420, g=0.9), Mat(0x15101a, g=0.6), CHROME, 'etoiles', Mat(0xff6ad0, 0x8affff, g=0.9, m=0.2, vary=1), 22); tete(K, [(0, -0.028), (0.03, -0.055), (0.16, -0.062), (0.245, -0.085, 1), (0.225, 0.0), (0.245, 0.085, 1), (0.16, 0.062), (0.03, 0.055), (0, 0.028)], CHROME, Mat(0xff4ab8, 0x7a3af0, g=0.95, m=0.4, vary=1.0), CHROME, TROIS(), bouton='perle', cale=CHROME)
    micro(K, 0.066, 'capot', CHROME, cadre=CHROME); micro(K, -0.052, 'capot', CHROME, cadre=CHROME); chevalet(K, 'tom'); cordes(K, -0.150)
    for x, y in ((-0.125, -0.175), (-0.165, -0.225), (-0.080, -0.135)): potard(K, x, y, 'chapeau', Mat(0xff5ac0, g=0.9, m=0.3), 0.024)
    inter(K, 0.07, 0.115, CHROME, 0.022, Mat(0xff5ac0, g=0.8)); attaches(K, [((-0.445, 0.0, 0), (-1, 0, 0)), ((0.235, 0.215, 0), (0.6, 0.8, 0))]); prise(K, -0.225, -0.315, CHROME, 0.94); return S, {A: Mat(0xdfe6f6, g=0.96, m=1.0, dirt=0.05, vary=0)}, teinte, K
def lame():
    """Lame de fond : superstrat à cornes profondes, érable ondé bleu lagon, finition d'atelier."""
    P = spline([(0.172, 0.046), (0.188, 0.072), (0.250, 0.122), (0.340, 0.196, 1), (0.250, 0.206), (0.130, 0.176), (0.010, 0.152), (-0.10, 0.162), (-0.22, 0.202), (-0.330, 0.192), (-0.398, 0.105), (-0.408, 0.0), (-0.392, -0.118), (-0.318, -0.206), (-0.200, -0.216), (-0.080, -0.172), (0.020, -0.150), (0.110, -0.160), (0.188, -0.186), (0.266, -0.200, 1), (0.226, -0.120), (0.186, -0.066), (0.172, -0.046)], 8); c = contour(P); S = sculpture(); S.add(galbe(P, -0.025, 0.027, 0.007, 0.015, 0.075, 0.006), A); S.cut(ell((-0.21, 0.27, -0.045), (0.20, 0.12, 0.030)), 0.02)
    S.push(box((0, 0, 0.0), (0.6, 0.5, 0.0045)), F(-0.0004), 0.0006, [A])
    def teinte(v, m, col, orm):
        x, y, z = v.T; d = c(x, y); u = x + y * 0.10 + noise(x * 0.5, y * 0.5, z * 0, 7, 2) * 0.016; o = np.sin(u * 330 + noise(x, y, z * 0, 16, 2) * 1.3) * 0.5 + 0.5; o = o * (0.55 + 0.45 * np.clip(noise(x * 0.6, y * 2.5, z * 0, 9, 1) + 0.6, 0, 1)); e = step(-0.085, -0.004, d)[:, None]; base = lerp3(hx(0x063a6e), hx(0x2ac8dc), o[:, None]); bord = lerp3(hx(0x02060f), hx(0x08234a), o[:, None]); t = z > 0.004; col[t] = lerp3(base, bord, e)[t]; col[~t] = (hx(0x5a2f1a) * (0.8 + 0.25 * noise(x * 0.25, y * 3, z * 3, 40, 2)[:, None]))[~t]; teinter(col, np.abs(z - 0.0045) < 0.0020, 0xe9dcb8); orm[:, 0] = np.where(t, 0.97, 0.6)
    K = Kit(); manche(K, ERABLE, EBENE, CREME, 'points', PERLE, 24); tete(K, [(0, -0.028), (0.03, -0.040), (0.09, -0.046), (0.170, -0.058), (0.232, -0.088, 1), (0.262, -0.010), (0.255, 0.048), (0.20, 0.052), (0.05, 0.046), (0, 0.028)], ERABLE, None, NOIRE, EN_LIGNE(0.040, 0.034, 0.030, 0.001), bouton='metal')
    micro(K, 0.070, 'humbucker', CHROME, cap=Mat(0x16151a, g=0.5)); micro(K, 0.012, 'simple', cap=NOIRE); micro(K, -0.056, 'humbucker', CHROME, a=0.10); chevalet(K, 'floyd', NOIRE); cordes(K, -0.128)
    for x, y in ((-0.170, -0.120), (-0.228, -0.146)): potard(K, x, y, 'metal', NOIRE, 0.018)
    K.box((-0.110, -0.106, 0.0245), (0.030, 0.0022, 0.0012), NOIRE, euler(0, 0, 0.30)); K.box((-0.100, -0.103, 0.0295), (0.0030, 0.0020, 0.0060), WHITE, euler(0, 0, 0.30), 0.001); attaches(K, [((-0.408, 0.0, 0), (-1, 0, 0)), ((0.300, 0.198, 0), (0.3, 0.95, 0))], NOIRE); prise(K, -0.372, -0.150, NOIRE, 0.55); return S, {A: Mat(0x2ac8dc, g=0.95, dirt=0.1, vary=0.1)}, teinte, K
def siamoise():
    """Siamoise : deux manches, dix-huit cordes, rouge cerise et cornes pointues."""
    P = spline([(0.170, 0.046), (0.190, 0.085), (0.262, 0.150), (0.318, 0.232, 1), (0.205, 0.212), (0.100, 0.176), (0.0, 0.166), (-0.11, 0.186), (-0.25, 0.226), (-0.375, 0.190), (-0.432, 0.080), (-0.440, -0.075), (-0.430, -0.240), (-0.370, -0.345), (-0.245, -0.378), (-0.11, -0.336), (0.0, -0.318), (0.100, -0.330), (0.205, -0.366), (0.318, -0.388, 1), (0.262, -0.306), (0.190, -0.238), (0.170, -0.200), (0.150, -0.150), (0.140, -0.078), (0.150, -0.004)], 8); c = contour(P); S = sculpture(); S.add(galbe(P, -0.020, 0.025, 0.003, 0.013, 0.026, 0.012), A)
    def teinte(v, m, col, orm): x, y, z = v.T; g = noise(x * 0.18, y * 2.2, z, 34, 3)[:, None]; col[:] = col * (0.92 + 0.22 * g); orm[:, 0] = 0.93
    K = Kit(); pg = Mat(0x100f12, g=0.85); lis = Mat(0xe8e0d0, g=0.6)
    for y, d in ((0.0, False), (-0.155, True)):
        manche(K, ACAJOU, PALIS, CREME, 'trapezes', PERLE, 22, y); mc = TROIS(0.045, 0.045, 0.040) if not d else [(0.038 + i * 0.027, s * 0.041, s) for s in sg[::-1] for i in range(6)]; l = 0.0 if not d else 0.035
        tete(K, [(0, -0.028), (0.03, -0.054), (0.15 + l, -0.062), (0.205 + l, -0.074, 1), (0.200 + l, -0.030), (0.180 + l, 0.0), (0.200 + l, 0.030), (0.205 + l, 0.074, 1), (0.15 + l, 0.062), (0.03, 0.054), (0, 0.028)], NOIRE, None, NICKEL, mc, y, bouton='tulipe', cale=CREME, ns=6); micro(K, 0.060, 'capot', NICKEL, y, cadre=NOIRE); micro(K, -0.058, 'capot', NICKEL, y, cadre=NOIRE); chevalet(K, 'tom', NICKEL, y=y); cordes(K, -0.150, y=y, double=d)
    out = spline([(0.118, -0.036), (0.105, 0.062), (0.03, 0.074), (-0.085, 0.066), (-0.095, 0.030), (-0.095, -0.120), (-0.088, -0.200), (0.02, -0.222), (0.105, -0.212), (0.118, -0.120)], 6); K.plate(out, 0.0235, 0.0262, lis); K.plate([(x * 0.985, -0.075 + (y + 0.075) * 0.985) for x, y in out], 0.0255, 0.0270, pg); vis(K, [(0.096, 0.055), (-0.080, 0.056), (-0.080, -0.192), (0.094, -0.204)], z=0.0268)
    for x, y in ((-0.265, -0.045), (-0.325, -0.075), (-0.265, -0.265), (-0.325, -0.290)): potard(K, x, y, 'baril', NOIRE, 0.023)
    inter(K, -0.250, 0.110, NICKEL, 0.022); inter(K, -0.300, -0.178, NICKEL, 0.024); attaches(K, [((-0.441, -0.07, 0), (-1, 0, 0)), ((0.255, 0.215, 0), (0.2, 1, 0))], NICKEL); prise(K, -0.395, -0.320, NICKEL, 0.75); return S, {A: Mat(0x8c1210, 0x5c0a0a, g=0.93, dirt=0.25, vary=0.5)}, teinte, K
def fendeuse():
    """Fendeuse : double tranchant forgé, runes gravées au feu, manche gainé de cuir et boucherie comprise."""
    up = [(-0.245, 0.060), (-0.262, 0.130), (-0.330, 0.220), (-0.415, 0.290, 1), (-0.300, 0.352), (-0.140, 0.385), (0.020, 0.380), (0.170, 0.338), (0.262, 0.262, 1), (0.170, 0.205), (0.100, 0.130), (0.082, 0.060)]; dn = [(x * 0.90 - 0.02, -y * 0.90, *r) for x, y, *r in up]; S = sculpture()
    for P in (up, dn):
        P = spline(P, 7); c = contour(P); s = 1 if P is not dn and np.mean(P, 0)[1] > 0 else -1
        S.add(galbe(P, -0.024, 0.024, 0.0006, mince=lambda d, x, y, s=s: np.maximum(F(0.0225) - np.maximum(F(0), (F(0.375 if s > 0 else 0.336) - np.abs(y) - x * x * F(0.9)) * F(0.30)), 0) + step(0.0, -0.016, d) * 0 + (np.abs(y) > 0.10) * F(0.008)), A)
    S.add(box((-0.075, 0, 0), (0.185, 0.068, 0.027), 0.010), B, 0.0); S.add(cap((-0.255, 0, 0), (-0.42, 0, 0), 0.030, 0.0025), A, 0.004)
    for s in sg: S.add(box((-0.075, s * 0.071, 0), (0.180, 0.007, 0.030), 0.004), C_)
    for x in (-0.262, 0.112): S.add(box((x, 0, 0), (0.011, 0.074, 0.030), 0.005), C_)
    runes = [((0, 0), (0, 1)), ((0, 1), (.5, .7)), ((0, .6), (.5, .3))], [((0, 0), (0, 1)), ((0, 1), (.5, 1)), ((0, .5), (.5, .5))], [((0, 0), (.3, 1)), ((.3, 1), (.6, 0)), ((.12, .4), (.48, .4))], [((0, 0), (0, 1)), ((.5, 0), (.5, 1)), ((0, .7), (.5, .3))], [((0, 0), (0, 1)), ((0, 1), (.5, .75)), ((.5, .75), (0, .5)), ((0, .5), (.5, .25)), ((.5, .25), (0, 0))], [((0, 0), (.5, .5)), ((.5, .5), (0, 1)), ((.5, 0), (0, .5)), ((0, .5), (.5, 1))]
    for s in sg:
        for i, R in enumerate(runes):
            o = v3(-0.215 + i * 0.047, s * (0.145 if s > 0 else 0.128), 0); [S.cut(cap(o + v3(a[0] * 0.036, s * (a[1] * 0.040) if s > 0 else -(1 - a[1]) * 0.040, 0.0165), o + v3(b[0] * 0.036, s * (b[1] * 0.040) if s > 0 else -(1 - b[1]) * 0.040, 0.0172), 0.0021), 0.0008, D) for a, b in R]
    def teinte(v, m, col, orm): x, y, z = v.T; q = m == A; b = noise(x, y, z, 30, 3); teinter(col, q & (b > 0.9), 0x5a2a18, np.clip(b - 0.9, 0, 0.5)); e = q & (np.abs(z) < 0.005) & (np.abs(y) > 0.2); teinter(col, e, 0xf0f4fa, 0.7); orm[e, 0] = 0.95; w = m == B; g = noise(x * 0.3, y * 4, z * 4, 26, 2); col[w] = col[w] * (0.9 + 0.18 * g[w, None])
    K = Kit(); manche(K, Mat(0x4a2c18, g=0.35, grain=0.3, scale=120), PALIS, IRON, 'eclairs', Mat(0xb8b0a0, g=0.7, m=0.8), 22); fer = Mat(0x6a6e76, 0x4a4c52, g=0.7, m=0.95, wear=0.9, wc=0xd8dee8)
    tete(K, [(0, -0.028), (0.03, -0.050), (0.115, -0.050), (0.150, -0.120, 1), (0.215, -0.085), (0.245, 0.0), (0.215, 0.085), (0.150, 0.120, 1), (0.115, 0.050), (0.03, 0.050), (0, 0.028)], fer, None, fer, TROIS(0.040, 0.038, 0.034), bouton='crane', cale=None)
    micro(K, 0.050, 'actif'); micro(K, -0.058, 'actif'); chevalet(K, 'tom', IRON, z=0.027); cordes(K, -0.150)
    K.bolts([(x, s * 0.071, 0.030) for s in sg for x in np.linspace(-0.235, 0.085, 7)], (0, 0, 1), 0.0062, fer, 0.7); K.bolts([(x, y, 0.029) for x in (-0.262, 0.112) for y in (-0.045, 0.045)], (0, 0, 1), 0.0062, fer, 0.7)
    for y in (-0.042, 0.042): potard(K, -0.226, y, 'crane', z=0.026)
    attaches(K, [((-0.300, 0.0, 0.018), (-0.3, 0, 1)), ((0.090, 0.150, 0), (0.8, 0.6, 0))], fer); prise(K, -0.23, -0.10, fer, 0.6); return S, {A: Mat(0x8a9098, 0x565a62, g=0.74, m=0.97, wear=0.9, wc=0xe8eef6, dirt=0.9, vary=1.0, gv=0.3), B: Mat(0x5b341c, 0x3a200f, g=0.4, wear=0.6, wc=0x9a6a40), C_: Mat(0x3c3e45, 0x25262b, g=0.62, m=0.9, wear=1.0, wc=0xa8aeba), D: Mat(0xff5a14, 0xffa030, g=0.3, e=0.8)}, teinte, K
def vertebre():
    """Vertèbre : colonne, côtes et sternum véritables, avec un crâne en guise de tête."""
    S = sculpture((-0.50, -0.30, -0.10), (0.42, 0.30, 0.10)); S.add(box((-0.03, 0, -0.004), (0.19, 0.036, 0.0265), 0.012), A); S.add(ell((-0.215, 0, 0), (0.055, 0.052, 0.027)), A, 0.02)
    for i in range(6):
        x = 0.115 - i * 0.052; R = (0.130, 0.176, 0.205, 0.214, 0.198, 0.160)[i]
        for s in sg:
            pts = [v3(x + 0.010, s * 0.030, 0.012), v3(x + 0.004, s * R * 0.45, 0.024), v3(x - 0.012, s * R * 0.85, 0.014), v3(x - 0.034, s * R, -0.010), v3(x - 0.046, s * R * 0.82, -0.032), v3(x - 0.030, s * R * 0.42, -0.040), v3(x - 0.012, s * 0.028, -0.030)]; Q3 = [np.asarray(p) for p in cr(pts, 5)]; [S.add(cap(a, b, 0.0095, 0.0095), A, 0.006) for a, b in zip(Q3[:-1], Q3[1:])]
    for s in sg: S.add(ell((-0.290, s * 0.070, 0.0), (0.075, 0.075, 0.020), euler(0, 0, s * 0.5)), A, 0.02); S.cut(ell((-0.300, s * 0.076, 0), (0.030, 0.026, 0.05), euler(0, 0, s * 0.5)), 0.012, B); S.add(cap((-0.340, s * 0.125, 0), (-0.395, s * 0.160, 0), 0.016, 0.011), A, 0.02); S.add(ball((-0.402, s * 0.166, 0), 0.020), A, 0.014)
    for x in np.linspace(0.10, -0.19, 7): S.cut(cap((x, -0.040, 0.026), (x, 0.040, 0.026), 0.0022), 0.004)
    S.push(box((0, 0, 0), (0.6, 0.4, 0.2)), lambda x, y, z: noise(x * 0.5, y, z, 34, 3) * F(0.0009), 0.01)
    def teinte(v, m, col, orm): x, y, z = v.T; n = noise(x, y, z, 14, 3); teinter(col, np.ones(len(v), bool), 0x6a4a26, np.clip(n * 0.5 - 0.1, 0, 0.55)); q = noise(x * 0.4, y * 2, z * 2, 60, 1) > 1.5; teinter(col, q, 0x3a2612, 0.7)
    K = Kit(); os_ = Mat(0xded2b4, 0xb09a6e, g=0.45, dirt=0.9, wear=0.2, wc=0xfaf2dc, vary=1.0); manche(K, os_, Mat(0x1c1410, g=0.35), os_, 'os', os_, 22, frettes=IRON)
    for i in range(15): # vertèbres du manche
        x = 0.215 + i * 0.044; k = 1 - i * 0.02
        for s in sg: K.cyl((x, s * 0.022, 0.012), (x - 0.010, s * (0.022 + 0.026 * k), 0.004), 0.0065 * k, os_, 0.0030, 8)
        K.cyl((x, 0, 0.002), (x - 0.014, 0, -0.026 * k), 0.0080, os_, 0.0030, 8); K.lathe([(0.0200, -0.014), (0.0236, -0.010), (0.0205, 0), (0.0236, 0.010), (0.0200, 0.014)], os_, (x, 0, 0.018), euler(0, 0, math.pi / 2) , 14, sc=(0.55, 1, 1))
    crane(K, (XN + 0.105, 0, 0.004), 0.100, os_); [K.lathe([(0.0092, 0), (0.0062, 0.0036), (0.0042, 0.008), (0.0036, 0.011), (0.0046, 0.0155), (0, 0.0175)], IRON, (a, b, 0.012), euler(math.pi / 2, 0, 0), 10) or K.cyl((a, b, 0.004), (a, b * 1.75, 0.004), 0.0030, IRON, n=6) or K.ball((a, b * 1.9, 0.004), 0.0095, os_, 8) for a, b in [(XN + 0.020 + i * 0.020, s * 0.032) for i in range(3) for s in sg]]
    micro(K, 0.060, 'actif', z=0.0235); micro(K, -0.052, 'actif', z=0.0235); chevalet(K, 'tom', IRON); cordes(K, -0.150)
    for x, y in ((-0.252, -0.040), (-0.252, 0.040)): potard(K, x, y, 'crane', z=0.016)
    attaches(K, [((-0.300, 0.0, 0.0), (-1, 0, 0)), ((0.10, 0.100, 0.026), (0.2, 0.2, 1))], IRON); prise(K, -0.285, -0.140, IRON, 1.2); return S, {A: Mat(0xded2b4, 0xb9a57d, g=0.42, grain=0.12, scale=120, dirt=1.0, wear=0.35, wc=0xfcf4e0, vary=0.9), B: Mat(0x2a1a10, g=0.2)}, teinte, K
def cr(P, k):
    """Courbe lisse passant par les points."""
    P = [np.asarray(p, float) for p in P]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for q in range(k): t = q / k; o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]
def crane(K, c, r, m, oeil=None):
    """Petit crâne sculpté, regard vers +z, menton vers +x."""
    S = Sculpt((-1.3, -1.0, -1.0), (1.35, 1.0, 1.05), 0.045); S.add(ell((-0.25, 0, 0), (0.88, 0.72, 0.72)), 1); S.add(ell((0.52, 0, 0.25), (0.46, 0.44, 0.40)), 1, 0.25)
    for s in sg: S.add(ell((0.22, s * 0.50, 0.32), (0.22, 0.18, 0.24)), 1, 0.2); S.cut(ell((0.10, s * 0.29, 0.72), (0.22, 0.20, 0.32), euler(0, 0, s * 0.3)), 0.08); S.cut(cap((0.40, s * 0.05, 0.75), (0.50, s * 0.09, 0.72), 0.06), 0.04)
    for q in range(6): S.cut(cap((0.66, -0.30 + q * 0.12, 0.70), (1.0, -0.26 + q * 0.104, 0.55), 0.022), 0.02)
    S.cut(cap((0.82, -0.40, 0.55), (0.82, 0.40, 0.55), 0.03), 0.03); M_ = S.mesh(); o = mesh('cr', M_['v'], M_['q']); lo = reduce(o, 900, 'crl'); me = lo.data; V = np.array([tuple(v.co) for v in me.vertices]) @ YUP; Fc = [tuple(p.vertices) for p in me.polygons]; K.add(V * r, Fc, m, c); bpy.data.objects.remove(o); bpy.data.objects.remove(lo)
    for s in sg: K.ball(np.asarray(c) + v3(0.10, s * 0.28, 0.46) * r, 0.13 * r, oeil or glow(0xff3010, 0.9), 8)
def thon():
    """Thon rouge : le poisson entier, écailles, nageoires jaunes, et le manche dans la gueule."""
    P = spline([(0.205, 0.040), (0.150, 0.098), (0.050, 0.150), (-0.080, 0.172), (-0.210, 0.140), (-0.330, 0.062), (-0.392, 0.022), (-0.392, -0.022), (-0.330, -0.070), (-0.210, -0.150), (-0.080, -0.182), (0.050, -0.160), (0.150, -0.106), (0.205, -0.046)], 8); c = contour(P); S = sculpture()
    S.add(galbe(P, -0.036, 0.0270, 0.012, 0.020, 0.085, 0.024), A); S.add(galbe(spline([(-0.375, 0.030), (-0.430, 0.105), (-0.525, 0.235, 1), (-0.490, 0.110), (-0.462, 0.0), (-0.490, -0.110), (-0.525, -0.235, 1), (-0.430, -0.105), (-0.375, -0.030)], 8), -0.007, 0.007, 0.004), B, 0.012)
    nag = [([(0.050, 0.140), (0.000, 0.230), (-0.055, 0.290, 1), (-0.070, 0.215), (-0.120, 0.160)], B), ([(-0.125, 0.160), (-0.165, 0.220), (-0.240, 0.300, 1), (-0.215, 0.200), (-0.200, 0.140)], C_), ([(-0.125, -0.168), (-0.165, -0.228), (-0.240, -0.310, 1), (-0.215, -0.208), (-0.200, -0.146)], C_), ([(0.055, -0.150), (0.020, -0.210), (-0.030, -0.245, 1), (-0.030, -0.190), (-0.015, -0.162)], B)]
    for p, m in nag: S.add(galbe(spline(p, 7), -0.0055, 0.0055, 0.003), m, 0.010)
    for i in range(7): x = -0.235 - i * 0.022; h = 0.128 - i * 0.0155; [S.add(galbe([(x + 0.010, s * (h - 0.018)), (x - 0.006, s * (h + 0.026)), (x - 0.010, s * (h - 0.018))], -0.004, 0.004, 0.002), C_, 0.003) for s in sg]
    S.add(ball((0.118, 0.064, 0.012), 0.0235), D, 0.003); S.add(ell((0.118, 0.064, 0.024), (0.0135, 0.0135, 0.0125)), E_); S.cut(cap((0.205, -0.050, 0.03), (0.128, -0.052, 0.034), 0.0040), 0.004, G_)
    S.tube([(0.060 + math.cos(a) * 0.030 - 0.020, math.sin(a) * 0.112 - 0.004, 0.020) for a in np.linspace(-0.95, 0.95, 14)], 0.0035, G_, 0.004, cut=True); S.add(galbe(spline([(0.020, -0.066), (-0.060, -0.080), (-0.150, -0.112, 1), (-0.070, -0.108), (0.015, -0.090)], 7), 0.0, 0.0300, 0.004), B, 0.003)
    q = 0.0165
    def ec(x, y): j = np.floor(y / F(q * 0.5)); u = x / F(q) + np.mod(j, 2) * F(0.5); a = u - np.floor(u) - F(0.5); b = y / F(q * 0.5) - j; return np.sqrt((a * F(1.4) + F(0.25)) ** 2 + (b - F(0.5)) ** 2 * F(0.9))
    S.push(dessin(P, -0.05, 0.05), lambda x, y, z: -np.clip(np.abs(ec(x, y) - F(0.52)) * F(-9) + 1, 0, 1) * F(0.0010) * (x < 0.035), 0.008, [A]); [S.push(dessin(p, -0.03, 0.03), lambda x, y, z: np.sin((x * F(0.6) + np.abs(y)) * F(620)) * F(0.0006), 0.004, [m]) for p, m in [(spline(n[0], 5), n[1]) for n in nag]]
    def teinte(v, m, col, orm):
        x, y, z = v.T; q2 = m == A; t = step(-0.030, 0.060, y + noise(x, y, z * 0, 9, 2) * 0.012)[:, None]; dos = lerp3(hx(0x0c2a5c), hx(0x061228), step(0.06, 0.16, y)[:, None]); ven = lerp3(hx(0xf2f4f8), hx(0x9ab0c8), step(-0.15, 0.0, y)[:, None]); k = lerp3(ven, dos, t); r = (np.abs(((x * 11 + y * 4) % 1) - 0.5) < 0.10) & (y < 0.0); k[r] = k[r] * 0.86; col[q2] = (k * (0.9 + 0.12 * noise(x, y, z, 60, 1)[:, None]))[q2]; ir = np.clip(np.sin(x * 40 + y * 60) * 0.5 + 0.5, 0, 1)[:, None] * 0.18; col[q2] = (col + hx(0x30ffe0) * ir * (1 - t) * 0.5 + hx(0x7a50ff) * ir * t * 0.6)[q2]; orm[q2, 0] = 0.93; orm[q2, 1] = 0.35
    K = Kit(); manche(K, Mat(0x16283c, g=0.8), EBENE, Mat(0x9ab0c8, g=0.8, m=0.8), 'ecailles', Mat(0xf6c62a, g=0.8, m=0.4), 22)
    tete(K, [(0, -0.028), (0.03, -0.052), (0.10, -0.062), (0.165, -0.036), (0.195, -0.022), (0.268, -0.085, 1), (0.246, 0.0), (0.268, 0.085, 1), (0.195, 0.022), (0.165, 0.036), (0.10, 0.062), (0.03, 0.052), (0, 0.028)], Mat(0x5a7898, 0x16305a, g=0.92, m=0.5, vary=1), None, CHROME, TROIS(0.036, 0.040, 0.038, 0.0), bouton='perle', cale=None)
    micro(K, 0.050, 'capot', CHROME, z=0.0255, cadre=CHROME); micro(K, -0.058, 'capot', CHROME, z=0.0255, cadre=CHROME); chevalet(K, 'tom', z=0.0255); cordes(K, -0.150)
    for x, y in ((-0.120, -0.075), (-0.175, -0.080)): potard(K, x, y, 'chapeau', Mat(0xf6c62a, g=0.85), 0.024)
    K.torus((0.158, -0.062, 0.028), 0.015, 0.0022, STEEL, euler(math.pi / 2, 0, 0) @ euler(0.5, 0, 0.4), 16, 6); attaches(K, [((-0.465, 0.0, 0.0), (-1, 0, 0)), ((0.120, 0.128, 0.0), (0.5, 0.85, 0))]); prise(K, -0.24, -0.142, CHROME, 1.2)
    return S, {A: Mat(0x9ab0c8, g=0.92, m=0.3, dirt=0.4), B: Mat(0x1a3a66, 0x0e2444, g=0.8, m=0.2), C_: Mat(0xf6c62a, 0xe08a12, g=0.7), D: Mat(0xf4e6a8, 0xd8b850, g=0.96), E_: Mat(0x06070a, g=0.98), G_: Mat(0x5a1418, g=0.6)}, teinte, K
def bucheronne():
    """Bûcheronne : une tronçonneuse. Le guide sert de manche, la chaîne tourne autour."""
    P = spline([(0.150, 0.080), (0.060, 0.118), (-0.060, 0.120), (-0.200, 0.110), (-0.300, 0.085), (-0.330, 0.0), (-0.310, -0.110), (-0.200, -0.152), (-0.030, -0.158), (0.110, -0.130), (0.158, -0.070)], 8); S = sculpture(); S.add(galbe(P, -0.034, 0.0255, 0.010, 0.006, 0.04, 0.008), A); S.add(galbe([(0.150, 0.075), (0.150, -0.070), (0.080, -0.120), (0.060, 0.100)], -0.036, 0.0275, 0.004), B, 0.002)
    S.tube(cr([(-0.300, 0.070, 0), (-0.370, 0.100, 0), (-0.455, 0.080, 0), (-0.478, 0.0, 0), (-0.450, -0.085, 0), (-0.370, -0.112, 0), (-0.300, -0.090, 0)], 6), 0.0185, B, 0.006); S.tube(cr([(0.075, 0.110, -0.004), (0.090, 0.200, -0.004), (0.020, 0.262, -0.004), (-0.090, 0.268, -0.004), (-0.170, 0.215, -0.004), (-0.180, 0.110, -0.004)], 7), 0.0155, B, 0.006)
    for x in np.linspace(-0.080, 0.000, 9): S.cut(torus((x, 0.268 - max(0, x + 0.02) * 0.12, -0.004), 0.0165, 0.0022, euler(0, 0, 1.57)), 0.001)
    for i in range(6): S.cut(box((-0.290 + i * 0.016, 0.040 - i * 0.0, 0.026), (0.0036, 0.038, 0.006), 0.003), 0.001, D)
    S.add(box((-0.215, -0.100, 0.018), (0.070, 0.040, 0.020), 0.010), C_, 0.004); [S.cut(box((-0.265 + i * 0.0145, -0.100, 0.038), (0.0032, 0.030, 0.006), 0.002), 0.001, D) for i in range(8)]; S.add(cyl((0.02, -0.108, 0.018), 0.036, 0.012, euler(1.5708, 0, 0), 0.004), B, 0.003); [S.cut(cap((0.02 + math.cos(a) * 0.012, -0.108 + math.sin(a) * 0.012, 0.031), (0.02 + math.cos(a) * 0.028, -0.108 + math.sin(a) * 0.028, 0.031), 0.0030), 0.001, D) for a in np.linspace(0, TAU, 9)[:-1]]
    def teinte(v, m, col, orm):
        x, y, z = v.T; q = (m == A) & (z > 0); n = noise(x, y, z, 22, 3); teinter(col, (m == A) & (n > 1.1), 0x3a2010, np.clip(n - 1.1, 0, 0.8)); b = q & (y < -0.040) & (y > -0.052) & (x < 0.05) & (x > -0.13); teinter(col, b, 0xf0ece0); e = (m == A) & (noise(x * 0.4, y * 2.2, z, 28, 2) > 1.75); teinter(col, e, 0x8c1410, 0.9)
    K = Kit(); acier = Mat(0xa8aeb8, 0x868c96, g=0.72, m=0.95, wear=0.8, wc=0xf0f4fa, grain=0.15, scale=40); G = spline([(0.10, 0.048), (0.80, 0.046), (0.905, 0.036), (0.945, 0.0), (0.905, -0.036), (0.80, -0.046), (0.10, -0.048)], 8); K.plate(G, 0.004, 0.016, acier, ch=0.004, chz=0.002, back=0.002); manche(K, acier, EBENE, acier, 'blocs', Mat(0xff7a14, g=0.8), 22, plat=0.25)
    dents = Mat(0x4a4c52, 0x2c2d32, g=0.75, m=0.95, wear=1, wc=0xe0e6ee); L_ = [np.array(p) for p in G if p[0] > 0.12]; d = np.r_[0, np.cumsum([np.linalg.norm(b - a) for a, b in zip(L_[:-1], L_[1:])])]; n = 74
    for i in range(n):
        u = (i + 0.5) / n * d[-1]; j = min(len(L_) - 2, int(np.searchsorted(d, u) - 1)); f = (u - d[j]) / (d[j + 1] - d[j]); p = L_[j] * (1 - f) + L_[j + 1] * f; t = unit(L_[j + 1] - L_[j]); nr = np.array([-t[1], t[0]]); p = p + nr * 0.002; R = np.stack([[t[0], t[1], 0], [nr[0], nr[1], 0], [0, 0, 1]], 1); R = R if np.linalg.det(R) > 0 else np.stack([[t[0], t[1], 0], [nr[0], nr[1], 0], [0, 0, -1]], 1); K.box((*p, 0.010), (0.0062, 0.0036, 0.0048), dents, R, 0.0012); K.cyl((*(p - t * 0.004), 0.003), (*(p - t * 0.004), 0.0172), 0.0017, STEEL, n=6)
        if i % 3 == 0: K.add([(-0.0065, 0.002, -0.0045), (0.0060, 0.002, -0.0045), (0.0070, 0.0115, -0.0045), (-0.0040, 0.0070, -0.0045), (-0.0065, 0.002, 0.0045), (0.0060, 0.002, 0.0045), (0.0070, 0.0115, 0.0045), (-0.0040, 0.0070, 0.0045)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], STEEL, (*p, 0.010), R)
    micro(K, 0.066, 'actif'); micro(K, -0.052, 'actif', cap=Mat(0x1a1a1e, g=0.4)); chevalet(K, 'fixe', IRON); cordes(K, -0.146)
    for i in range(6): K.lathe([(0.0055, 0), (0.0055, 0.012), (0.0045, 0.014), (0, 0.014)], IRON, (-0.182, (i - 2.5) * 0.0118, 0.038), euler(0, 0, math.pi / 2), 10)
    K.cyl((-0.100, -0.150, -0.004), (-0.100, -0.176, -0.004), 0.017, IRON, n=16, bev=0.003); K.cyl((-0.060, 0.112, 0.004), (-0.060, 0.132, 0.004), 0.019, NOIRE, n=16, bev=0.004); K.box((0.020, -0.052, 0.027), (0.018, 0.008, 0.003), Mat(0xc01420, g=0.6), None, 0.002); K.box((-0.245, 0.066, 0.030), (0.026, 0.010, 0.006), NOIRE, None, 0.003); K.cyl((0.110, -0.086, 0.025), (0.110, -0.086, 0.034), 0.010, STEEL, n=6); K.cyl((0.075, -0.092, 0.025), (0.075, -0.092, 0.034), 0.010, STEEL, n=6)
    for x, y in ((-0.110, -0.090), (-0.075, -0.128)): potard(K, x, y, 'metal', NOIRE, 0.0245)
    attaches(K, [((-0.496, 0.0, 0), (-1, 0, 0)), ((0.088, 0.225, 0), (0.7, 0.7, 0))], STEEL); prise(K, -0.32, -0.05, STEEL, 0.0, -0.01); return S, {A: Mat(0xf05a0c, 0xd84a06, g=0.62, wear=0.8, wc=0x9a9ea6, dirt=0.7), B: Mat(0x17161a, 0x0f0e11, g=0.35, grain=0.35, scale=140), C_: Mat(0x9a9ea8, g=0.6, m=0.9, wear=0.6, wc=0xffffff, dirt=0.9), D: Mat(0x070708, g=0.2)}, teinte, K
def serrano():
    """Serrano : un jambon entier, tranche luisante, couenne dorée, ficelle et sabot au bout du manche."""
    P = spline([(0.190, 0.040), (0.110, 0.075), (0.010, 0.140), (-0.120, 0.196), (-0.260, 0.205), (-0.370, 0.150), (-0.425, 0.030), (-0.410, -0.100), (-0.330, -0.200), (-0.200, -0.235), (-0.070, -0.200), (0.040, -0.120), (0.120, -0.070), (0.190, -0.042)], 8); c = contour(P); S = sculpture(); S.add(galbe(P, -0.075, 0.0250, 0.020, 0.012, 0.030, 0.050), A)
    S.push(box((0, 0, -0.03), (0.6, 0.5, 0.042)), lambda x, y, z: noise(x, y, z, 11, 2) * F(0.0035), 0.01, [A]); S.push(box((0, 0, 0.03), (0.6, 0.5, 0.02)), lambda x, y, z: noise(x * 0.5, y, z, 24, 3) * F(0.0009), 0.006, [A]); S.add(cyl((-0.265, 0.055, 0.0225), 0.026, 0.0075, euler(1.5708, 0, 0), 0.003), B, 0.003); S.cut(ell((-0.265, 0.055, 0.032), (0.013, 0.013, 0.010)), 0.003, C_)
    for x0, a in ((-0.02, 0.12), (-0.105, -0.10), (-0.205, 0.10), (-0.310, -0.12)): # ficelle
        pts = [(x0 + math.sin(a) * y, y, 0.0262 - 0.0 * abs(y)) for y in np.linspace(-0.3, 0.3, 80)]; pts = [p for p in pts if c(np.float32(p[0]), np.float32(p[1])) < -0.004 and abs(p[1]) > 0.052]; [S.add(cap(p, q, 0.0042), D, 0.001) for p, q in zip(pts[:-1], pts[1:]) if abs(q[1] - p[1]) < 0.02]; e = [p for p in ((x0 + math.sin(a) * y, y) for y in np.linspace(-0.3, 0.3, 200)) if c(np.float32(p[0]), np.float32(p[1])) < 0]
        for p in (e[0], e[-1]): S.tube([(p[0], p[1] * 0.985, 0.022), (p[0], p[1] * 1.01, 0.006), (p[0], p[1] * 1.005, -0.030), (p[0], p[1] * 0.93, -0.058)], 0.0042, D, 0.001)
    def teinte(v, m, col, orm):
        x, y, z = v.T; d = c(x, y); q = (m == A) & (z > 0.012); n = noise(x, y, z * 0, 12, 3) * 0.010; dd = d + n; cou = hx(0xa85a1e) * (0.75 + 0.3 * noise(x, y, z, 16, 3)[:, None]); col[m == A] = cou[m == A]; mar = np.abs(noise(x * 0.8, y * 1.6, z * 0, 10, 2) + 0.35 * noise(x, y, z * 0, 34, 1)); vi = lerp3(hx(0x8e1420), hx(0xc4303a), np.clip(0.5 + noise(x * 0.6, y, z * 0, 14, 2) * 0.5, 0, 1)[:, None]); gr = np.clip(1.15 - mar * 5.5, 0, 1)[:, None]; vi = lerp3(vi, hx(0xf3c9bd), gr * 0.85); bord = step(-0.030, -0.018, dd)[:, None]; vi = lerp3(vi, hx(0xf6e2c4), bord); co = step(-0.009, -0.004, dd)[:, None]; vi = lerp3(vi, hx(0xa85a1e), co); r = np.hypot(x + 0.265, y - 0.055); vi = lerp3(vi, hx(0xf0dcc8), (step(0.036, 0.030, r) * 0.7)[:, None]); col[q] = vi[q]; orm[q, 0] = (0.80 + 0.1 * noise(x, y, z, 20, 1))[q]
    K = Kit(); manche(K, Mat(0xe8dcc0, 0xc8b48a, g=0.5, dirt=0.8), PALIS, CREME, 'os', Mat(0xf0e4cc, g=0.5), 22); so = Mat(0x17120f, 0x0c0908, g=0.7, wear=0.5, wc=0x5a4a3a)
    tete(K, [(0, -0.028), (0.03, -0.046), (0.12, -0.046), (0.150, -0.058), (0.235, -0.056), (0.262, -0.026), (0.218, -0.003, 1), (0.262, 0.022), (0.235, 0.056), (0.150, 0.058), (0.12, 0.046), (0.03, 0.046), (0, 0.028)], Mat(0xc88a4a, 0x8a5426, g=0.5, dirt=0.8, vary=1), None, BRASS, TROIS(0.032, 0.038, 0.032), bouton='tulipe', cale=None, ep=0.012); K.push((XN + 0.006, 0, 0.012), euler(0, 0.17, 0)); [K.plate(spline([(0.150, s * 0.006), (0.150, s * 0.058), (0.235, s * 0.056), (0.264, s * 0.026), (0.220, s * 0.005)], 6), -0.015, 0.017, so, ch=0.008, chz=0.005, back=0.004) for s in sg]; K.pop()
    micro(K, 0.060, 'p90', z=0.0245); micro(K, -0.052, 'p90', z=0.0245); chevalet(K, 'tom', BRASS); cordes(K, -0.150)
    for i, (x, y) in enumerate(((-0.150, -0.135), (-0.215, -0.150), (-0.280, -0.140))): K.ball((x, y, 0.030), 0.0135, Mat(0x5a7a1e, 0x3c5a12, g=0.85), 14, sc=(1.15, 1, 0.9)); K.ball((x, y, 0.0425), 0.0042, Mat(0xc8241c, g=0.8), 8) # olives en guise de boutons
    K.cyl((-0.330, 0.105, 0.024), (-0.330, 0.105, 0.027), 0.024, WHITE, n=24); K.cyl((-0.330, 0.105, 0.0265), (-0.330, 0.105, 0.0278), 0.019, Mat(0xb01418, g=0.5), n=24)
    attaches(K, [((-0.426, 0.0, -0.02), (-1, 0, 0)), ((0.080, 0.095, -0.01), (0.5, 0.85, 0))], BRASS); prise(K, -0.345, -0.190, BRASS, 0.8, -0.02); return S, {A: Mat(0xa85a1e, 0x7a3a10, g=0.62, dirt=0.6), B: Mat(0xf0e2c4, 0xd8c498, g=0.5), C_: Mat(0x9a3a24, g=0.5), D: Mat(0xe8dcc4, 0xc0ac86, g=0.15, grain=0.5, scale=300)}, teinte, K
def concession():
    """Concession à vie : cercueil verni, poignées de laiton, capiton violet et croix de service."""
    P = [(0.165, 0.062), (0.075, 0.190), (-0.440, 0.125), (-0.440, -0.125), (0.075, -0.190), (0.165, -0.062)]; c = contour(P); S = sculpture(); S.add(galbe(P, -0.032, 0.0245, 0.003), A); S.cut(galbe([(-0.02 + (x + 0.02) * 0.84, y * 0.80) for x, y in P], 0.018, 0.05, 0.002), 0.001); S.wrap(galbe([(-0.02 + (x + 0.02) * 0.86, y * 0.82) for x, y in P], 0.0, 0.030, 0.002), 0.0020, B)
    S.push(galbe([(-0.02 + (x + 0.02) * 0.84, y * 0.80) for x, y in P], 0.0, 0.05), lambda x, y, z: (lambda u, w: (np.abs(np.sin(u)) * np.abs(np.sin(w))) ** F(0.55) * F(0.0062) - F(0.0012))((x + y) * F(52), (x - y) * F(52)), 0.004, [B]); [S.push(galbe([(x * k0 + (1 - k0) * -0.02, y * k0) for x, y in P], -0.03, 0.03), F(d), 0.002, [A]) for k0, d in ((0.965, 0.0), (0.93, -0.0014))]
    def teinte(v, m, col, orm): x, y, z = v.T; q = m == A; g = noise(x * 0.22, y * 2.6, z * 2.6, 30, 3); col[q] = (col * (0.92 + 0.20 * g[:, None]))[q]; w = m == B; s = np.abs(np.sin((x + y) * 52)) * np.abs(np.sin((x - y) * 52)); col[w] = (col * (0.45 + 0.75 * s[:, None] ** 0.5))[w]
    K = Kit(); lt = GOLD; manche(K, NOIRE, EBENE, GOLD, 'croix', GOLD, 22); tete(K, [(0, -0.028), (0.050, -0.068, 1), (0.215, -0.044, 1), (0.215, 0.044, 1), (0.050, 0.068, 1), (0, 0.028)], Mat(0x3a1a0c, 0x240f06, g=0.92), Mat(0x5a1a8a, 0x3a0c5e, g=0.5), lt, TROIS(0.048, 0.050, 0.036, -0.003), bouton='crane', cale=lt, liser=0.80)
    micro(K, 0.050, 'dore', lt, cadre=NOIRE); micro(K, -0.058, 'dore', lt, cadre=NOIRE); chevalet(K, 'tom', lt); cordes(K, -0.150)
    for x in (-0.330, -0.120): # poignées
        for s in sg: y = s * (0.139 + (x + 0.330) * 0.126 + 0.004); a = s * 0.126; [K.lathe([(0.0125, 0), (0.0120, 0.003), (0.0060, 0.006), (0.0050, 0.014), (0, 0.016)], lt, (x + q * 0.042, y + a * q * 0.042, -0.004), euler(0 if s > 0 else math.pi, 0, 0), 12) for q in sg]; K.tube(cr([(x - 0.042, y - a * 0.042 + s * 0.012, -0.004), (x - 0.036, y + s * 0.034, -0.004), (x, y + s * 0.040, -0.004), (x + 0.036, y + s * 0.034, -0.004), (x + 0.042, y + a * 0.042 + s * 0.012, -0.004)], 4), 0.0055, lt, 8)
    K.box((-0.330, 0, 0.0255), (0.060, 0.0075, 0.0042), lt, None, 0.002); K.box((-0.305, 0, 0.0255), (0.0075, 0.034, 0.0042), lt, None, 0.002); vis(K, [(-0.425, s * 0.108) for s in sg] + [(0.068, s * 0.168) for s in sg] + [(-0.18, s * 0.144) for s in sg], lt, 0.0060, 0.0240)
    for x, y in ((-0.180, -0.100), (-0.235, -0.094)): potard(K, x, y, 'crane', z=0.022)
    attaches(K, [((-0.440, 0.0, -0.006), (-1, 0, 0)), ((0.120, 0.126, -0.006), (0.8, 0.6, 0))], lt); prise(K, -0.441, -0.075, lt, 0.0, -0.006); return S, {A: Mat(0x4a200e, 0x2e1207, g=0.95, dirt=0.4, wear=0.15, wc=0x8a5a34), B: Mat(0x7a2ab4, 0x5a1a8e, g=0.55, dirt=0.3)}, teinte, K
def tension():
    """Haute tension : éclair jaune, tubes au néon, bobine de cuivre et isolateurs de porcelaine."""
    P = [(0.170, 0.050), (0.110, 0.120), (0.020, 0.262), (-0.235, 0.262), (-0.170, 0.108), (-0.300, 0.108), (-0.520, -0.075, ), (-0.265, -0.052), (-0.330, -0.300), (-0.020, -0.120), (0.110, -0.092), (0.170, -0.050)]; c = contour(P); S = sculpture(); S.add(galbe(P, -0.025, 0.025, 0.0015, 0.013, 0.022, 0.008), A); S.push(galbe(P, -0.03, 0.03), lambda x, y, z: -step(0.0030, 0.0015, np.abs(c(x[..., 0], y[..., 0])[..., None] + F(0.034))) * F(0.0020) * (z > 0), 0.002, [A])
    def teinte(v, m, col, orm): x, y, z = v.T; d = c(x, y); k = np.clip((y + 0.30) / 0.56, 0, 1)[:, None]; col[:] = lerp3(hx(0xff8a08), hx(0xffe628), k); teinter(col, d > -0.0215, 0x0c0b10); teinter(col, (np.abs(d + 0.034) < 0.0026) & (z > 0), 0x9af0ff); q = (np.abs(d + 0.034) < 0.0026) & (z > 0); orm[q, 2] = 0.9; orm[:, 0] = 0.92; teinter(col, z < 0.004, 0x121016)
    K = Kit(); manche(K, NOIRE, EBENE, Mat(0xffe628, g=0.7), 'eclairs', glow(0x7ae8ff, 0.7), 24); tete(K, [(0, -0.028), (0.030, -0.062, 1), (0.120, -0.050), (0.100, -0.092, 1), (0.300, -0.022, 1), (0.205, -0.006), (0.262, 0.070, 1), (0.120, 0.044), (0.040, 0.060, 1), (0, 0.028)], Mat(0xffd81a, 0xffa010, g=0.92), None, NOIRE, EN_LIGNE(0.045, 0.027, 0.034, 0.002), bouton='metal', cale=NOIRE)
    micro(K, 0.060, 'actif'); micro(K, -0.052, 'actif'); chevalet(K, 'floyd', NOIRE, tige=Mat(0x7ae8ff, g=0.6, e=0.6)); cordes(K, -0.128); cu = Mat(0xc8703a, 0x9a4a20, g=0.85, m=1.0); po = Mat(0xf2efe6, g=0.9)
    for x, y in ((-0.070, 0.160), (0.015, 0.160)): K.lathe([(0.017, 0), (0.017, 0.004), (0.012, 0.006), (0.012, 0.010), (0.016, 0.012), (0.016, 0.016), (0.011, 0.018), (0.011, 0.022), (0.014, 0.024), (0.012, 0.030), (0, 0.031)], po, (x, y, 0.022), euler(math.pi / 2, 0, 0), 18); K.ball((x, y, 0.057), 0.008, CHROME, 10)
    K.tube(cr([(-0.070, 0.160, 0.058), (-0.050, 0.172, 0.064), (-0.030, 0.150, 0.066), (-0.010, 0.168, 0.066), (0.015, 0.160, 0.058)], 3), 0.0018, glow(0xaaf4ff, 1.0), 6)
    for i in range(16): K.torus((-0.265 + i * 0.0062, 0.050, 0.034), 0.0145, 0.0027, cu, euler(0, 0, math.pi / 2), 14, 6)
    K.cyl((-0.275, 0.050, 0.034), (-0.163, 0.050, 0.034), 0.010, NOIRE, n=12); [K.box((x, 0.050, 0.030), (0.006, 0.018, 0.012), po, None, 0.003) for x in (-0.278, -0.160)]
    for x, y in ((-0.215, -0.072), (-0.250, -0.120), (-0.275, -0.172)): potard(K, x, y, 'metal', NOIRE, 0.024)
    attaches(K, [((-0.500, -0.066, 0), (-1, 0.1, 0)), ((0.050, 0.215, 0), (0.85, 0.5, 0))], NOIRE); prise(K, -0.310, -0.215, NOIRE, 0.25); return S, {A: Mat(0xffd81a, 0xffb010, g=0.92, dirt=0.15)}, teinte, K
def trone():
    """Le Trône : lunette de toilettes en porcelaine, charnières chromées, chasse d'eau à chaînette et ventouse."""
    S = sculpture(); th = np.linspace(0, TAU, 73)[:-1]; egg = lambda a, b, cx: [(cx + math.cos(t) * a * (1.0 if math.cos(t) < 0 else 0.94), math.sin(t) * b * (1 - 0.10 * math.cos(t))) for t in th]; E1, E2 = egg(0.300, 0.236, -0.118), egg(0.196, 0.140, -0.098); S.add(galbe(E1, -0.026, 0.0245, 0.012, 0.012, 0.045, 0.006) - galbe(E2, -0.05, 0.05, 0.0), A); c2 = contour(E2)
    S.push(galbe(E1, -0.03, 0.03), lambda x, y, z: -step(0.030, 0.0, c2(x[..., 0], y[..., 0])[..., None]) * F(0.007) * (z > 0), 0.002, [A]); S.add(box((-0.070, 0, -0.004), (0.250, 0.050, 0.0285), 0.010), B, 0.0); [S.add(box((x, 0, -0.014), (0.022, 0.19, 0.010), 0.004), B) for x in (-0.20, 0.03)]
    [S.add(box((x, s * 0.180, -0.030), (0.017, 0.012, 0.008), 0.005), C_, 0.002) for x in (-0.24, 0.02) for s in sg]
    def teinte(v, m, col, orm): x, y, z = v.T; w = m == B; g = noise(x * 0.2, y * 3, z * 3, 28, 3); col[w] = (col * (0.9 + 0.2 * g[:, None]))[w]
    K = Kit(); manche(K, ERABLE, PALIS, CREME, 'blocs', PERLE, 22); tete(K, [(0, -0.028), (0.03, -0.055), (0.14, -0.060), (0.195, -0.048), (0.210, 0.0), (0.195, 0.048), (0.14, 0.060), (0.03, 0.055), (0, 0.028)], Mat(0xf4f2ec, g=0.96), None, CHROME, TROIS(0.045, 0.045, 0.040), bouton='perle', cale=NOIRE)
    K.push((XN + 0.205, 0, 0.022), euler(0, 0.17, 0) @ euler(0, 0, -math.pi / 2)); K.cyl((0, -0.02, 0), (0, 0.060, 0), 0.0085, ERABLE, n=12); K.lathe([(0.012, 0.050), (0.014, 0.058), (0.022, 0.066), (0.038, 0.076), (0.042, 0.092), (0.036, 0.096), (0.038, 0.104), (0.030, 0.104), (0.028, 0.080), (0, 0.075)], Mat(0xb0301c, 0x8a2010, g=0.45, dirt=0.6), (0, 0, 0), None, 22); K.pop()
    micro(K, 0.060, 'capot', CHROME, cadre=CHROME); micro(K, -0.058, 'capot', CHROME, cadre=CHROME); chevalet(K, 'tom'); cordes(K, -0.150)
    for s in sg: K.box((-0.412, s * 0.080, 0.0), (0.020, 0.022, 0.012), CHROME, None, 0.005); K.cyl((-0.432, s * 0.080 - 0.026, 0), (-0.432, s * 0.080 + 0.026, 0), 0.0105, CHROME, n=16, bev=0.003); K.bolts([(-0.412, s * 0.080, 0.012)], (0, 0, 1), 0.007, CHROME)
    for i in range(11): K.torus((-0.300 + math.sin(i * 0.5) * 0.004, -0.205 - i * 0.0115, 0.020 + 0.0 * i), 0.0066, 0.0016, NICKEL, euler(1.57, 0, 0) if i % 2 else euler(0, 0, 1.57), 10, 5)
    K.lathe([(0.003, 0.034), (0.008, 0.030), (0.0095, 0.016), (0.0075, 0.004), (0.011, -0.012), (0.008, -0.026), (0, -0.030)][::-1], Mat(0xf6f3ea, g=0.95), (-0.300, -0.362, 0.020), None, 16)
    K.push((-0.250, 0.250, 0.0), euler(0, 0, 0.12)); K.cyl((-0.052, 0, 0), (0.052, 0, 0), 0.034, Mat(0xf4f1ec, g=0.05, grain=0.4, scale=200), n=26, bev=0.003); K.cyl((-0.053, 0, 0), (0.053, 0, 0), 0.0125, Mat(0xa8804e, g=0.1), n=16); K.cyl((-0.066, 0, 0), (0.066, 0, 0), 0.0060, CHROME, n=12); [K.tube([(s * 0.064, 0, 0), (s * 0.066, -0.020, 0), (s * 0.058, -0.046, -0.004)], 0.0050, CHROME, 8) for s in sg]; K.box((0.0, 0.0, 0.0345), (0.050, 0.020, 0.0006), Mat(0xf4f1ec, g=0.05)); K.pop()
    for x, y in ((-0.190, -0.032), (-0.225, 0.032)): potard(K, x, y, 'chapeau', WHITE, 0.0245)
    attaches(K, [((-0.440, 0.0, 0.0), (-1, 0, 0)), ((0.100, 0.155, 0.0), (0.7, 0.7, 0))]); prise(K, -0.330, -0.170, CHROME, 0.75); return S, {A: Mat(0xf6f5f0, 0xe8e6de, g=0.98, dirt=0.45, vary=0.3), B: Mat(0x6a3f22, 0x4a2a14, g=0.6, wear=0.4, wc=0x9a7048), C_: Mat(0x8a8a90, g=0.2)}, teinte, K
def brasero():
    """Braséro : barbecue portatif, braises vivantes, grille chromée et saucisses à point."""
    S = sculpture(); cx = -0.125; S.add(cyl((cx, 0, -0.012), 0.250, 0.026, euler(1.5708, 0, 0), 0.012), A); S.cut(cyl((cx, 0, 0.022), 0.228, 0.026, euler(1.5708, 0, 0), 0.004), 0.002); S.add(torus((cx, 0, 0.013), 0.241, 0.0115, euler(1.5708, 0, 0)), A, 0.004); S.add(box((-0.020, 0, -0.006), (0.200, 0.036, 0.029), 0.008), B); rng = np.random.default_rng(5)
    for _ in range(170):
        a, r = rng.uniform(0, TAU), 0.215 * math.sqrt(rng.uniform(0, 1)); x, y = cx + math.cos(a) * r, math.sin(a) * r
        if abs(y) < 0.040: continue
        S.add(box((x, y, -0.003 + rng.uniform(-0.004, 0.004)), tuple(rng.uniform(0.008, 0.0155, 3)), 0.004, euler(*rng.uniform(0, 3, 3))), C_, 0.0)
    def teinte(v, m, col, orm):
        x, y, z = v.T; q = m == C_; n = noise(x, y, z, 26, 3); k = np.clip(0.75 - (z + 0.004) * 70 + n * 0.35, 0, 1); br = lerp3(hx(0x2a2422), hx(0xe83a08), np.clip(k * 1.8, 0, 1)[:, None]); br = lerp3(br, hx(0xffb030), np.clip(k * 2.2 - 1.2, 0, 1)[:, None]); col[q] = br[q]; orm[q, 2] = np.clip(k * 1.3 - 0.25, 0, 0.9)[q]; ce = q & (n > 1.1); teinter(col, ce, 0xb0a8a0, 0.6)
    K = Kit(); manche(K, ERABLE, EBENE, CHROME, 'eclairs', glow(0xff6a14, 0.5), 22); tete(K, [(0, -0.028), (0.03, -0.050), (0.150, -0.050), (0.180, -0.030), (0.300, -0.024), (0.312, 0.0), (0.300, 0.024), (0.180, 0.030), (0.150, 0.050), (0.03, 0.050), (0, 0.028)], STEEL, None, CHROME, TROIS(0.040, 0.043, 0.036), bouton='metal', cale=None); K.push((XN + 0.006, 0, 0.012), euler(0, 0.17, 0)); K.box((0.245, 0, 0), (0.050, 0.0175, 0.013), WOOD, None, 0.006); K.torus((0.306, 0, 0), 0.010, 0.0025, CHROME, euler(1.57, 0, 0), 12, 6); K.pop()
    for i in range(-9, 10):
        y = i * 0.0232
        if abs(y) < 0.044: continue
        l = math.sqrt(0.238 ** 2 - y * y); K.cyl((cx - l, y, 0.0165), (cx + l, y, 0.0165), 0.0026, CHROME, n=6)
    for x in (-0.125, ): [K.cyl((x, s * 0.040, 0.0125), (x, s * 0.236, 0.0125), 0.0030, CHROME, n=6) for s in sg]
    sau = Mat(0x9a3a18, 0x5a1c0c, g=0.86, dirt=0.4, vary=1.0, wear=0.5, wc=0x2a0c06)
    for x, y, a in ((-0.205, 0.125, 0.35), (-0.150, 0.165, 0.30), (-0.215, -0.120, -0.30), (0.005, 0.105, -0.55)): d = v3(math.cos(a), math.sin(a), 0); n = v3(-math.sin(a), math.cos(a), 0); P = [v3(x, y, 0.031) + d * t * 0.062 + n * 0.010 * (1 - t * t) for t in np.linspace(-1, 1, 11)]; [K.ball(p, 0.0135, sau, 12) for p in (P[0], P[-1])]; K.tube(P, 0.0135, sau, 12); [K.box(P[j] + v3(0, 0, 0.0125), (0.0016, 0.0100, 0.0016), Mat(0x1a0a06, g=0.4), euler(0, 0, a + 0.9)) for j in (2, 4, 6, 8)]
    K.plate(spline([(-0.055, -0.085), (0.000, -0.075), (0.052, -0.095), (0.058, -0.140), (0.015, -0.165), (-0.040, -0.150), (-0.070, -0.120)], 6), 0.018, 0.033, Mat(0x7a3418, 0x4a1c0c, g=0.75, vary=1), ch=0.007, chz=0.006); [K.box((-0.005 + j * 0.026, -0.120, 0.0332), (0.0024, 0.034, 0.0012), Mat(0x1a0a06, g=0.4), euler(0, 0, 0.5)) for j in (-1, 0, 1)]; K.torus((0.030, -0.120, 0.033), 0.010, 0.0030, Mat(0xf0e4cc, g=0.5), euler(1.57, 0, 0), 12, 6)
    [K.tube(cr([(cx + math.cos(a - 0.22) * 0.250, math.sin(a - 0.22) * 0.250, 0.004), (cx + math.cos(a - 0.18) * 0.288, math.sin(a - 0.18) * 0.288, 0.006), (cx + math.cos(a + 0.18) * 0.288, math.sin(a + 0.18) * 0.288, 0.006), (cx + math.cos(a + 0.22) * 0.250, math.sin(a + 0.22) * 0.250, 0.004)], 5), 0.0055, CHROME, 8) or K.cyl((cx + math.cos(a - 0.12) * 0.291, math.sin(a - 0.12) * 0.291, 0.006), (cx + math.cos(a + 0.12) * 0.291, math.sin(a + 0.12) * 0.291, 0.006), 0.0115, WOOD, n=14, bev=0.003) for a in (math.pi / 2, -math.pi / 2)]
    K.lathe([(0.020, 0), (0.020, 0.006), (0.017, 0.008), (0, 0.008)], CHROME, (-0.300, 0.080, 0.018), euler(math.pi / 2, 0, 0), 20); K.lathe([(0.0165, 0), (0.0165, 0.001), (0, 0.001)], WHITE, (-0.300, 0.080, 0.0255), euler(math.pi / 2, 0, 0), 20); K.box((-0.297, 0.084, 0.0272), (0.0080, 0.0010, 0.0006), Mat(0xc01420), euler(0, 0, 0.8))
    micro(K, 0.060, 'actif', z=0.022); micro(K, -0.052, 'actif', z=0.022); chevalet(K, 'tom', z=0.023); cordes(K, -0.150)
    for x, y in ((-0.268, -0.070), (-0.305, -0.040)): potard(K, x, y, 'chapeau', Mat(0xc01420, g=0.8), 0.018)
    attaches(K, [((-0.375, 0.0, -0.01), (-1, 0, 0)), ((0.060, 0.170, -0.01), (0.7, 0.7, 0))]); prise(K, -0.320, -0.160, CHROME, 0.7, -0.012); return S, {A: Mat(0x9c1412, 0x7a0c0c, g=0.95, dirt=0.4, wear=0.3, wc=0x2a2a2e), B: Mat(0x2a2a30, 0x1c1c20, g=0.6, m=0.8, wear=0.9, wc=0x9aa0aa), C_: Mat(0x2a2422, g=0.1)}, teinte, K
def veuve():
    """Veuve noire : l'araignée au grand complet, huit pattes, sablier rouge et regard qui brille."""
    S = sculpture((-0.52, -0.42, -0.10), (0.40, 0.42, 0.10)); S.add(ell((-0.235, 0, -0.006), (0.180, 0.158, 0.060)), A); S.add(ell((0.045, 0, -0.004), (0.130, 0.100, 0.048)), A, 0.02); S.cut(slab(2, 0.0245, 0.2), 0.006); S.add(ell((-0.415, 0, 0), (0.030, 0.026, 0.020)), A, 0.02)
    for i, (x0, a, l1, l2, x2) in enumerate(((0.110, 0.90, 0.145, 0.235, 0.330), (0.065, 1.25, 0.155, 0.225, 0.120), (0.010, 1.95, 0.160, 0.215, -0.330), (-0.040, 2.30, 0.165, 0.250, -0.465))):
        for s in sg: r = v3(x0, s * 0.070, 0.0); k = r + v3(math.cos(a), s * math.sin(a), 0.10) * l1; k[2] = 0.024; f = v3(x2, s * (0.355, 0.385, 0.385, 0.330)[i], -0.030); m = (k + f) / 2 + v3((x2 > 0) * 0.02 - (x2 < 0) * 0.02, s * 0.022, 0.012); S.add(cap(r, k, 0.0150, 0.0105), A, 0.006); S.add(ball(k, 0.0135), A, 0.006); S.add(cap(k, m, 0.0100, 0.0075), A, 0.004); S.add(ball(m, 0.0088), B, 0.003); S.add(cap(m, f, 0.0072, 0.0018), A, 0.004)
    for s in sg: S.add(cap((0.150, s * 0.050, 0.0), (0.205, s * 0.075, 0.004), 0.014, 0.010), A, 0.01); S.add(cap((0.205, s * 0.075, 0.004), (0.235, s * 0.040, 0.004), 0.0085, 0.0016), B, 0.004)
    for x, y, r in ((0.118, 0.046, 0.0125), (0.118, -0.046, 0.0125), (0.094, 0.062, 0.0095), (0.094, -0.062, 0.0095), (0.068, 0.076, 0.0075), (0.068, -0.076, 0.0075)): S.add(ball((x, y, 0.020), r), C_, 0.001)
    P = spline([(-0.215, 0.040, 1), (-0.250, 0.010), (-0.285, 0.044), (-0.350, 0.052, 1), (-0.335, 0.0), (-0.350, -0.052, 1), (-0.285, -0.044), (-0.250, -0.010), (-0.215, -0.040, 1), (-0.222, 0.0)], 5); c = contour(P)
    S.push(box((0, 0, -0.03), (0.6, 0.5, 0.05)), lambda x, y, z: noise(x, y * 2, z * 2, 110, 1) * F(0.0006), 0.01, [A])
    def teinte(v, m, col, orm): x, y, z = v.T; d = c(x, y); q = (z > 0.01) & (m == A); teinter(col, q & (d < 0), 0xe01018); orm[q & (d < 0), 2] = 0.55; r = np.hypot(x + 0.235, y); g = (m == A) & (x < -0.07) & (np.abs(np.sin(r * 95)) > 0.985); teinter(col, g, 0x4a4450, 0.7); orm[m == A, 0] = 0.96
    K = Kit(); r = Mat(0x8a0c12, g=0.9); manche(K, NOIRE, EBENE, r, 'dents', glow(0xff1a20, 0.5), 24); w = NICKEL; H = [(0, -0.028), (0.03, -0.050), (0.110, -0.105, 1), (0.180, -0.040), (0.290, 0.0, 1), (0.180, 0.040), (0.110, 0.105, 1), (0.03, 0.050), (0, 0.028)]; tete(K, H, NOIRE, None, r, TROIS(0.040, 0.034, 0.034, 0.004), bouton='metal', cale=None)
    K.push((XN + 0.006, 0, 0.0215), euler(0, 0.17, 0)); O = v3(0.125, 0, 0); T = [v3(math.cos(a) * l, math.sin(a) * l, 0) for a, l in ((0, 0.150), (0.65, 0.072), (1.75, 0.092), (2.75, 0.095), (-2.75, 0.095), (-1.75, 0.092), (-0.65, 0.072))]; [K.cyl(O, O + t, 0.0011, w, n=4) for t in T]; [K.cyl(O + a * k, O + b * k, 0.0009, w, n=4) for k in (0.35, 0.62, 0.88) for a, b in zip(T, T[1:] + T[:1])]; K.pop()
    micro(K, 0.050, 'actif', cap=Mat(0x120d10, g=0.6)); micro(K, -0.052, 'actif', cap=Mat(0x120d10, g=0.6)); chevalet(K, 'tom', NOIRE); cordes(K, -0.150)
    for x, y in ((-0.265, -0.090), (-0.315, -0.082)): potard(K, x, y, 'chapeau', r, 0.023)
    attaches(K, [((-0.444, 0.0, 0.0), (-1, 0, 0)), ((0.030, 0.095, 0.0), (0.0, 1, 0))], NOIRE); prise(K, -0.36, -0.115, NOIRE, 0.8); return S, {A: Mat(0x0c0a0e, 0x060508, g=0.96, dirt=0.1, vary=0.3), B: Mat(0x8a0c12, 0x4a0608, g=0.85), C_: Mat(0xff1a14, g=0.9, e=0.85)}, teinte, K
def cavendish():
    """Cavendish : banane à moitié épluchée, les peaux font les cornes."""
    S = sculpture(); ax = cr([(0.185, 0.0, 0.0), (0.060, 0.012, 0.0), (-0.090, 0.0, 0.0), (-0.230, -0.055, 0.0), (-0.350, -0.150, 0.0), (-0.425, -0.265, 0.0)], 9); n = len(ax) - 1; rr = lambda u: 0.112 * (math.sin(math.pi * min(1, 0.20 + u * 0.74)) ** 0.55) * (1.0 if u < 0.80 else 1 - (u - 0.80) * 3.6)
    for i in range(n): u, w = i / n, (i + 1) / n; S.add(cap(ax[i], ax[i + 1], rr(u), rr(w)), A if u > 0.42 else B, 0.004)
    S.add(cap(ax[-1], ax[-1] + v3(-0.030, -0.075, 0), 0.028, 0.021), A, 0.03); S.add(cap(ax[-1] + v3(-0.030, -0.075, 0), ax[-1] + v3(-0.034, -0.090, 0), 0.0215, 0.020), D, 0.004); S.cut(slab(2, 0.0245, 0.3), 0.010); S.cut(slab(2, -0.3, -0.052), 0.02)
    for s, P in ((1, [(-0.105, 0.060, 0.000), (-0.040, 0.165, -0.004), (0.070, 0.225, -0.006), (0.190, 0.232, -0.010), (0.300, 0.185, -0.018)]), (-1, [(-0.120, -0.080, 0.000), (-0.050, -0.185, -0.004), (0.060, -0.232, -0.006), (0.170, -0.225, -0.012), (0.262, -0.170, -0.022)])): # peaux rabattues
        Q3 = cr(P, 8); m = len(Q3) - 1
        for i in range(m): u = i / m; w0 = 0.052 * math.sin(math.pi * (0.24 + 0.70 * u)) ** 0.8; d = unit(Q3[i + 1] - Q3[i]); S.add(box((Q3[i] + Q3[i + 1]) / 2, (w0, np.linalg.norm(Q3[i + 1] - Q3[i]) * 0.9, 0.0062), 0.005, np.stack([np.cross(d, (0, 0, 1)), d, (0, 0, 1)], 1)), A, 0.010)
    for q in (-0.5, 0.5): pts = [ax[i] + v3(0, q * rr(i / n) * 1.0, 0.0245) for i in range(int(n * 0.46), int(n * 0.92))]; S.tube(pts, 0.0035, A, 0.012)
    S.add(cyl((-0.262, -0.108, 0.0255), 0.024, 0.0016, euler(1.5708, 0, 0), 0.0), C_)
    def teinte(v, m, col, orm):
        x, y, z = v.T; q = m == A; n1 = noise(x, y, z, 16, 3); n2 = noise(x * 0.5, y, z, 50, 2); teinter(col, q & (n1 > 1.0), 0x5a3408, np.clip((n1 - 1.0) * 3, 0, 0.9)); teinter(col, q & (n2 > 1.5), 0x3a2006, 0.8); teinter(col, q, 0x8ea01a, np.clip((-y - 0.24) * 6, 0, 0.6)); b = m == B; f = np.clip(noise(x * 0.2, y * 3, z * 3, 26, 2) * 0.12 + 1, 0.8, 1.1); col[b] = (col * f[:, None])[b]; c = m == C_; r = np.hypot(x + 0.262, y + 0.108); teinter(col, c & (r < 0.0205) & (r > 0.0175), 0xffe628); teinter(col, c & (np.abs(y + 0.108) < 0.005) & (r < 0.014), 0xffffff)
    K = Kit(); manche(K, Mat(0xf0e2b0, g=0.5), PALIS, CREME, 'points', Mat(0xffd81a, g=0.8), 22); tete(K, [(0, -0.028), (0.03, -0.046), (0.12, -0.054), (0.20, -0.036), (0.262, 0.010), (0.300, 0.062), (0.312, 0.058), (0.318, 0.080), (0.290, 0.092), (0.225, 0.070), (0.14, 0.052), (0.03, 0.046), (0, 0.028)], Mat(0xffcf1a, 0xe8a80c, g=0.7, dirt=0.4), None, NICKEL, TROIS(0.036, 0.045, 0.038, -0.001), bouton='tulipe', cale=None)
    micro(K, 0.055, 'simple', cap=CREME); micro(K, 0.000, 'simple', cap=CREME); micro(K, -0.055, 'simple', cap=CREME, a=0.12); chevalet(K, 'fixe', NICKEL); cordes(K, -0.146)
    for x, y in ((-0.195, -0.085), (-0.225, -0.050)): potard(K, x, y, 'chapeau', CREME, 0.0235)
    attaches(K, [((-0.440, -0.300, 0.0), (-0.8, -0.2, 0)), ((0.200, 0.255, -0.008), (0.2, 1, 0))], NICKEL); prise(K, -0.355, -0.235, NICKEL, 0.8); return S, {A: Mat(0xffcf1a, 0xf2b010, g=0.55, dirt=0.5, wear=0.3, wc=0x8a5a10), B: Mat(0xf6ecc6, 0xe8d8a0, g=0.35, dirt=0.4), C_: Mat(0x1448c0, g=0.85), D: Mat(0x4a3010, 0x2a1a08, g=0.2)}, teinte, K
def blaster():
    """Ghetto-blaster : radiocassette complet, haut-parleurs, vumètres allumés, antenne et poignée."""
    S = sculpture(); S.add(box((-0.150, -0.045, -0.004), (0.300, 0.200, 0.0285), 0.012), A); S.cut(box((-0.150, -0.045, 0.027), (0.284, 0.184, 0.0045), 0.002), 0.001); S.add(box((-0.02, 0, 0), (0.165, 0.040, 0.0245), 0.004), B); HP = ((-0.335, -0.075, 0.100), (0.045, -0.140, 0.082))
    for x, y, r in HP: S.add(cyl((x, y, 0.018), r, 0.010, euler(1.5708, 0, 0), 0.003), C_, 0.0); S.cut(cyl((x, y, 0.035), r * 0.90, 0.020, euler(1.5708, 0, 0), 0.0, r * 0.90), 0.001); S.add(torus((x, y, 0.0165), r * 0.80, r * 0.085, euler(1.5708, 0, 0)), B); S.add(fn(lambda X, Y, Z, x=x, y=y, r=r: (lambda q: np.maximum(np.abs(Z - (F(0.0065) + q * F(0.14))) - F(0.0022), q - F(r * 0.76)))(np.sqrt((X - F(x)) ** 2 + (Y - F(y)) ** 2)), (x - r, y - r, 0.0), (x + r, y + r, 0.03)), D); S.add(ell((x, y, 0.010), (r * 0.28, r * 0.28, 0.012)), C_)
    S.add(box((-0.150, -0.150, 0.019), (0.082, 0.056, 0.008), 0.003), B); S.cut(box((-0.150, -0.143, 0.030), (0.064, 0.036, 0.0068), 0.002), 0.001, D); [S.add(cyl((-0.150 + s * 0.026, -0.143, 0.0235), 0.0095, 0.003, euler(1.5708, 0, 0), 0.001), E_) for s in sg]
    def teinte(v, m, col, orm): x, y, z = v.T; q = m == D; r = np.minimum(*[np.hypot(x - a, y - b) / c for a, b, c in HP]); teinter(col, q & (np.abs(np.sin(r * 60)) < 0.25), 0x2a282e, 0.6)
    K = Kit(); manche(K, NOIRE, EBENE, CHROME, 'blocs', glow(0x3aff9a, 0.5), 22); tete(K, [(0, -0.028), (0.025, -0.058, 1), (0.205, -0.058, 1), (0.205, 0.058, 1), (0.025, 0.058, 1), (0, 0.028)], Mat(0xb8bcc6, g=0.8, m=0.9), NOIRE, CHROME, TROIS(0.046, 0.048, 0.038), bouton='metal', cale=None, liser=0.84)
    [K.torus((x, y, 0.026), r * 1.0, 0.0042, CHROME, euler(1.57, 0, 0), 36, 8) or K.bolts([(x + math.cos(a) * r * 1.0, y + math.sin(a) * r * 1.0, 0.029) for a in np.linspace(0.4, TAU + 0.4, 7)[:-1]], (0, 0, 1), 0.0036, NOIRE) for x, y, r in HP]
    for i in range(14): # vumètres
        x = -0.262 + i * 0.0155; h = (3, 5, 7, 6, 8, 9, 7, 5, 6, 8, 6, 4, 3, 2)[i]; [K.box((x, 0.062 + j * 0.0085, 0.0245), (0.0058, 0.0030, 0.0018), glow(0x2aff7a if j < 5 else 0xffd02a if j < 7 else 0xff3a1a, 0.9) if j < h else Mat(0x18241c, g=0.5)) for j in range(9)]
    for i in range(6): K.box((0.000 + i * 0.024, 0.100, 0.026), (0.0098, 0.0135, 0.0060), Mat((0xd8dce4, 0xd8dce4, 0xd8dce4, 0xd8dce4, 0xe02020, 0x2a6ae0)[i], g=0.7, m=0.3), euler(-0.12, 0, 0), 0.003)
    K.box((-0.150, 0.150, 0.0235), (0.110, 0.0010, 0.0022), WHITE); K.box((0.070, 0.070, 0.0245), (0.060, 0.0075, 0.003), Mat(0xffe9b0, g=0.5, e=0.5)); K.box((0.085, 0.070, 0.0280), (0.0014, 0.0085, 0.002), Mat(0xe02020, e=0.4)); [K.box((0.018 + j * 0.0095, 0.071, 0.0278), (0.0005, 0.0030 + 0.0020 * (j % 3 == 0), 0.0005), NOIRE) for j in range(12)]
    K.tube(cr([(-0.420, 0.150, -0.004), (-0.415, 0.215, -0.004), (-0.370, 0.232, -0.004), (0.070, 0.232, -0.004), (0.115, 0.215, -0.004), (0.120, 0.150, -0.004)], 5), 0.0095, CHROME, 10); K.cyl((-0.330, 0.232, -0.004), (0.030, 0.232, -0.004), 0.0135, NOIRE, n=14, bev=0.004); K.cyl((-0.430, 0.150, -0.020), (-0.505, 0.385, -0.020), 0.0036, CHROME, 0.0018, 8); K.ball((-0.506, 0.388, -0.020), 0.0060, CHROME, 8)
    micro(K, 0.056, 'actif', z=0.0235); micro(K, -0.052, 'actif', z=0.0235); chevalet(K, 'fixe', CHROME); cordes(K, -0.146)
    for x, y in ((-0.235, 0.028), (-0.275, 0.028), (-0.315, 0.040)): potard(K, x, y, 'metal', CHROME, 0.0215)
    attaches(K, [((-0.450, -0.02, 0.0), (-1, 0, 0)), ((0.118, 0.160, -0.02), (0.3, 1, 0))]); prise(K, -0.450, -0.160, CHROME, 0.0, -0.006); return S, {A: Mat(0xc8ccd4, 0xaeb2bc, g=0.75, m=0.85, wear=0.4, wc=0x5a5c64, grain=0.06, scale=60), B: Mat(0x151418, 0x0e0d10, g=0.5, wear=0.4, wc=0x4a4850), C_: Mat(0xb0b4be, g=0.9, m=1.0), D: Mat(0x0c0b0e, 0x141216, g=0.35), E_: Mat(0xf0ece0, g=0.6)}, teinte, K
TOUTES = dict(fleche=fleche, etoile=etoile, lame=lame, siamoise=siamoise, fendeuse=fendeuse, vertebre=vertebre, thon=thon, bucheronne=bucheronne, serrano=serrano, concession=concession, tension=tension, trone=trone, brasero=brasero, veuve=veuve, cavendish=cavendish, blaster=blaster)

def forger(n, vite=False):
    global FIN_
    FIN_ = 0.0035 if vite else None; fresh(); S, P, teinte, K = TOUTES[n](); hw = K.build('q_' + n); log(n, 'quincaillerie', ntri(hw)); M_ = S.mesh(); c, o, g = shade(M_, P, teinte); hi = mesh('fin', M_['v'], M_['q'], c, o, g); lo = reduce(hi, 1800 if vite else 3600, 'c_' + n); unwrap(lo, 62, 0.003); log(n, 'corps', len(M_['v']), ntri(lo)); s1, s2 = (512, 384) if vite else (1024, 768)
    hw.hide_render = True; Rc = bake(lo, [hi], s1, 0.006, 0.02, 8 if vite else 32, 0.22); bpy.data.objects.remove(hi); hw.hide_render = False; w, Rq, _ = atlas([hw], 'q_' + n, s2, 66, 0.003, None, 0.0012, 10 if vite else 32, 0.12); q = (80, 86, 78)
    if not vite: pack(os.path.join(OUT, 'gt-' + n + '.bin'), [geometry(lo), geometry(w)], [('corps', images(Rc, q=q)), ('quinc', images(Rq, q=q))])
    pr = [(lo, matiere(Rc)), (w, matiere(Rq))]; lo.location = w.location = (0, 0, 0)
    if vite: rendu(os.path.join(TMP, 'gt-' + n + '.png'), pr, (0.20, 0.30, 2.45), (0.30, -0.01, 0), (1000, 500), 40, 10)
    else: rendu(os.path.join(TMP, 'gt-' + n + '.png'), pr, (0.20, 0.30, 2.45), (0.30, -0.01, 0), (1500, 750), 40, 24); rendu(os.path.join(VIG, 'gt-' + n + '.webp'), pr, (0.26, 0.10, 2.30), (0.27, -0.01, 0), (400, 400), 34, 32, True, -0.86); save(os.path.join(SRC, 'guitare-' + n + '.blend'), [lo, w], [('corps', images(Rc, q=q)), ('quinc', images(Rq, q=q))])
if __name__ == '__main__': [forger(n, 'apercu' in sys.argv) for n in (sys.argv[1].split(',') if sys.argv[1] != 'toutes' else TOUTES)]

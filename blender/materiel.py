# Instruments, batterie, amplis, structure de scène. Usage : python materiel.py instruments|batterie|scene
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); TMP = os.environ.get('LARSEN_TMP', '')
TAU = 2 * math.pi

# ------------------------------------------------------------------ instruments : corde grave en haut, manche vers +x, face vers +z
SHAPE = {
  'vesper': [(0.17, 0.045), (0.215, 0.075), (0.30, 0.155), (0.385, 0.285, 1), (0.255, 0.215), (0.12, 0.150), (0.02, 0.135), (-0.075, 0.20), (-0.175, 0.355, 1), (-0.165, 0.20), (-0.175, 0.095), (-0.27, 0.055), (-0.455, 0.045, 1), (-0.30, -0.025), (-0.205, -0.085), (-0.215, -0.19), (-0.275, -0.375, 1), (-0.13, -0.225), (0.0, -0.150), (0.10, -0.150), (0.20, -0.19), (0.315, -0.265, 1), (0.255, -0.13), (0.195, -0.065), (0.17, -0.045)],
  'magne': [(0.18, 0.05), (0.215, 0.095), (0.265, 0.205, 1), (0.185, 0.215), (0.09, 0.165), (0.0, 0.135), (-0.09, 0.155), (-0.17, 0.235), (-0.225, 0.345, 1), (-0.345, 0.255), (-0.375, 0.13), (-0.425, 0.0, 1), (-0.375, -0.13), (-0.345, -0.255), (-0.225, -0.345, 1), (-0.17, -0.235), (-0.09, -0.160), (0.0, -0.135), (0.09, -0.165), (0.185, -0.205), (0.245, -0.175, 1), (0.205, -0.09), (0.18, -0.05)],
  'ivoire': [(0.17, 0.045), (0.24, 0.085), (0.36, 0.17), (0.475, 0.225, 1), (0.36, 0.235), (0.19, 0.185), (0.05, 0.145), (-0.08, 0.155), (-0.205, 0.225), (-0.365, 0.325, 1), (-0.31, 0.175), (-0.30, 0.05), (-0.335, -0.09), (-0.375, -0.24, 1), (-0.245, -0.215), (-0.12, -0.165), (0.01, -0.13), (0.13, -0.155), (0.245, -0.205), (0.375, -0.225, 1), (0.27, -0.12), (0.195, -0.06), (0.17, -0.045)]}
HEADS = {'vesper': [(0, -0.028), (0.03, -0.045), (0.10, -0.060), (0.235, -0.100, 1), (0.215, -0.035), (0.285, 0.035, 1), (0.16, 0.040), (0.06, 0.044), (0.0, 0.028)], 'magne': [(0, -0.028), (0.04, -0.062), (0.19, -0.070), (0.255, -0.045, 1), (0.235, 0.0), (0.255, 0.045, 1), (0.19, 0.070), (0.04, 0.062), (0, 0.028)], 'ivoire': [(0, -0.028), (0.03, -0.055), (0.13, -0.065), (0.30, -0.015, 1), (0.21, 0.028), (0.235, 0.105, 1), (0.10, 0.075), (0.03, 0.050), (0, 0.028)]}
def instrument(n):
    K = Kit(); bass = n == 'ivoire'; L, W, ns = (0.86, 0.05, 4) if bass else (0.70, 0.05, 6); F0, F1 = W / 2 + 0.014, 0.0215
    main = dict(vesper=Mat(0x9a0d18, 0x5a060c, g=0.93, m=0.25, wear=0.35, wc=0x2a0a0a), magne=Mat(0x3f454d, 0x2a2d33, g=0.62, m=0.85, wear=1.0, wc=0xb7bec9, grain=0.25, scale=70), ivoire=Mat(0xe6e1d2, 0xbfb59c, g=0.72, wear=0.4, wc=0x8a7a5a))[n]; trim = dict(vesper=BRASS, magne=IRON, ivoire=CHROME)[n]; dark = Mat(0x100d11, g=0.75, wear=0.4, wc=0x4a424c); ink = dict(vesper=0xffb030, magne=0xff5a1a, ivoire=0x5fe0ff)[n]
    out = spline(SHAPE[n], 5); K.plate(out, -W / 2, W / 2, main, ch=0.030, chz=0.016, back=0.010); C = np.mean(out, 0)
    K.plate([(x * 0.985 + C[0] * 0.015, y * 0.985 + C[1] * 0.015) for x, y in out], -W / 2 + 0.018, -W / 2 + 0.026, trim)  # filet
    inner = [((x - C[0]) * 0.60 + C[0] * 0.7, (y - C[1]) * 0.56 + C[1]) for x, y in out]; K.plate(inner, W / 2 - 0.004, W / 2 + 0.0035, dark, ch=0.004, chz=0.002)
    for i in range(0, len(inner), 5): x, y = inner[i]; K.bolts([(x * 0.95, y * 0.93, W / 2 + 0.003)], (0, 0, 1), 0.0035, trim)
    # manche, touche, frettes, repères
    nk = Mat(0x3a2415, g=0.5, wear=0.3, wc=0x7a5334); fb = Mat(0x17100d, 0x0f0a08, g=0.4); V, Fc = [], []; X0 = -0.005; X1 = 0.16 + L
    for x in np.linspace(0.12, X1, 7):
        for a in np.linspace(0, math.pi, 7): V.append((x, -math.cos(a) * 0.026, F0 - 0.012 - math.sin(a) * 0.021))
    Fc = [(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(6) for j in range(6)]; K.add(V, [q[::-1] for q in Fc], nk); K.box(((0.115 + X1) / 2, 0, F0), ((X1 - 0.115) / 2, 0.0275, 0.0075), fb, b=0.002); K.box(((0.115 + X1) / 2, 0.0282, F0 + 0.001), ((X1 - 0.115) / 2, 0.0012, 0.006), Mat(0xe0d8c0, g=0.5)); K.box(((0.115 + X1) / 2, -0.0282, F0 + 0.001), ((X1 - 0.115) / 2, 0.0012, 0.006), Mat(0xe0d8c0, g=0.5))
    fz = F0 + 0.0075; sc = 0.13; fx = lambda k: X1 - (X1 - sc) * (1 - 2 ** (-k / 12)) * 1.24
    for k in range(1, 25):
        x = fx(k)
        if x > 0.118: K.box((x, 0, fz + 0.0006), (0.0013, 0.0268, 0.0013), CHROME)
    for k in (3, 5, 7, 9, 12, 15, 17, 19, 21):
        x = (fx(k) + fx(k - 1)) / 2; q = (fx(k - 1) - fx(k)) * 0.30; K.plate(dict(vesper=[(-q, 0), (0, -0.012), (q, 0), (0, 0.012)], magne=[(-q, -0.014), (q, -0.006), (q, 0.014), (-q, 0.006)], ivoire=[(-q, 0.002), (q * 0.6, -0.016), (q, -0.004), (-q * 0.4, 0.016)])[n], fz - 0.001, fz + 0.0007, glow(ink, 0.55), (x, 0, 0))
    K.box((X1 + 0.004, 0, fz + 0.001), (0.004, 0.027, 0.004), Mat(0xe8e0c8, g=0.5))
    # tête et mécaniques
    H = spline(HEADS[n], 5); T = euler(0, 0.16, 0); K.push((X1 + 0.006, 0, 0.012), T); K.plate(H, -0.010, 0.010, main, ch=0.007, chz=0.004, back=0.003); K.plate([(x * 0.80 + 0.018, y * 0.74) for x, y in H], 0.009, 0.0118, dark)
    pos = [(0.045 + i * 0.030, 0.030 - i * 0.002, 1) for i in range(6)] if n == 'vesper' else [(0.05 + (i % 3) * 0.052, (0.040 if i < 3 else -0.040), 1 if i < 3 else -1) for i in range(6)] if n == 'magne' else [(0.05, 0.036, 1), (0.105, 0.036, 1), (0.05, -0.036, -1), (0.105, -0.030, -1)]
    for x, y, d in pos: K.cyl((x, y, 0.008), (x, y, 0.026), 0.0062, trim, 0.0045, 10); K.lathe([(0.0001, 0), (0.0095, 0), (0.0095, 0.002), (0.006, 0.004)], trim, (x, y, 0.010), euler(math.pi / 2, 0, 0), 12); K.cyl((x, y, -0.013), (x, y + d * 0.050, -0.013), 0.0032, trim, n=6); K.box((x, y + d * 0.056, -0.013), (0.0085, 0.0095, 0.0032), trim, b=0.0015)
    K.pop()
    # micros, chevalet, boutons
    for x in ((0.066, -0.052) if not bass else (0.050, -0.070)):
        K.box((x, 0, W / 2 + 0.010), (0.021, 0.047, 0.013), dark, b=0.002); K.box((x, 0, W / 2 + 0.005), (0.026, 0.055, 0.004), trim, b=0.0015)
        for i in range(ns):
            y = (i - (ns - 1) / 2) * (0.0088 if not bass else 0.0125)
            for q in (-0.009, 0.009): K.cyl((x + q, y, W / 2 + 0.022), (x + q, y, W / 2 + 0.0252), 0.0031, CHROME, n=8)
        K.bolts([(x, 0.051, W / 2 + 0.008), (x, -0.051, W / 2 + 0.008)], (0, 0, 1), 0.003, CHROME)
    bx = -0.150; K.box((bx, 0, W / 2 + 0.006), (0.026, 0.050, 0.005), trim, b=0.0015)
    for i in range(ns): y = (i - (ns - 1) / 2) * (0.0088 if not bass else 0.0125); K.box((bx + 0.004, y, W / 2 + 0.0165), (0.013, 0.0040, 0.0065), CHROME, b=0.0012); K.cyl((bx - 0.022, y, W / 2 + 0.014), (bx - 0.009, y, W / 2 + 0.015), 0.0018, CHROME, n=6); K.cyl((bx + 0.008, y, W / 2 + 0.0225), (0.118, y * 0.96, fz + 0.0055), 0.0008, CHROME, n=4, cap=False)
    K.cyl((bx - 0.03, -0.046, W / 2 + 0.010), (bx - 0.03, 0.046, W / 2 + 0.010), 0.006, trim, n=10, bev=0.001)
    if n == 'vesper': K.tube([(bx + 0.02, -0.040, W / 2 + 0.012), (bx + 0.025, -0.046, W / 2 + 0.040), (bx + 0.06, -0.062, W / 2 + 0.052), (bx + 0.14, -0.092, W / 2 + 0.050)], 0.0030, CHROME, 7); K.ball((bx + 0.145, -0.094, W / 2 + 0.050), 0.0065, dark, 8)
    for i, (x, y) in enumerate(dict(vesper=[(-0.135, -0.155), (-0.185, -0.185), (-0.215, -0.23)], magne=[(-0.20, -0.17), (-0.255, -0.175), (-0.25, -0.225)], ivoire=[(-0.20, -0.125), (-0.25, -0.145), (-0.30, -0.165)])[n]): K.lathe([(0.0125, 0), (0.0125, 0.002), (0.0095, 0.003), (0.0088, 0.014), (0.0075, 0.0155), (0, 0.0155)], trim, (x, y, W / 2 + 0.001), euler(math.pi / 2, 0, 0), 16); K.box((x, y + 0.005, W / 2 + 0.017), (0.0009, 0.0035, 0.0009), WHITE)
    K.lathe([(0.009, 0), (0.009, 0.004), (0.005, 0.004), (0.004, 0.018), (0.0065, 0.020), (0, 0.0215)], trim, (-0.36 if not bass else -0.31, 0.0, -0.005), euler(0, 0, math.pi / 2), 10)
    if n == 'magne': [K.bolts([(x, y, W / 2 - 0.002)], (0, 0, 1), 0.007, STEEL, 0.6) for x, y in out[2::7]]
    if n == 'vesper':
        for q in (0.9, 0.72): K.tube([((x - C[0]) * q + C[0] * 0.8, (y - C[1]) * q + C[1], W / 2 - 0.013 + (0.9 - q) * 0.05) for x, y in out], 0.0016, BRASS, 5, True)
    if n == 'ivoire':
        for q in range(5): a = np.array(out[45]) * (0.55 + q * 0.09); K.tube([(a[0] + 0.03, a[1] - 0.02, W / 2 + 0.002), (a[0], a[1], W / 2 + 0.003), (a[0] - 0.02, a[1] + 0.035, W / 2)], 0.0022, Mat(0x6a5a3a, g=0.3), 5)
    return K.build('g_' + n)

# ------------------------------------------------------------------ batterie (origine au sol, public vers +z)
def shell(K, c, r, h, R, lac, lugs=8, front=False, head=WHITE):
    K.push(c, R); g = h / 2; K.lathe([(r * 0.985, -g), (r, -g + 0.004), (r, g - 0.004), (r * 0.985, g)], lac, n=30)
    for s in (-1, 1):
        P = [(r * 0.992, 0.004), (r * 1.045, 0.006), (r * 1.045, -0.010), (r * 1.070, -0.013), (r * 1.070, -0.017), (r * 1.01, -0.017)] if not front else [(r * 0.955, 0.012), (r * 1.050, 0.014), (r * 1.062, 0.006), (r * 1.062, -0.022), (r * 1.01, -0.026)]
        K.lathe([(a, s * (g + b)) for a, b in (P if s < 0 else P[::-1])], lac if front else CHROME, n=30); K.lathe([(0, g + 0.001), (r * 0.985, g + 0.001)] if s > 0 else [(r * 0.985, -g - 0.001), (0, -g - 0.001)], head if s > 0 else Mat(0x111014, g=0.5), n=30)
    for i in range(lugs):
        a = (i + 0.5) / lugs * TAU; d = v3(math.sin(a), 0, math.cos(a)); T = frame((0, 1, 0), (0, 0, 0), d); K.box(d * (r + 0.009), (0.0095, min(0.030, h * 0.22), 0.011), CHROME, T, 0.003); K.cyl(d * (r * 1.055) + v3(0, -g - 0.012, 0), d * (r * 1.055) + v3(0, g + 0.012, 0), 0.0033, CHROME, n=4, cap=False)
        for s in (-1, 1): K.box(d * (r * 1.055) + v3(0, s * (g + 0.013), 0), (0.0055, 0.006, 0.0055), CHROME, T, 0.001)
        if front and i % 2 == 0: K.box(d * (r * 1.05) + v3(0, g + 0.004, 0), (0.016, 0.017, 0.010), CHROME, T, 0.004)
    K.pop()
def stand(K, x, z, h, boom=None, tri=0.24, a0=0.4):
    for i in range(3): a = a0 + i * TAU / 3; d = v3(math.sin(a), 0, math.cos(a)); K.tube([v3(x, 0.30, z) + d * 0.015, v3(x, 0.12, z) + d * tri * 0.62, v3(x, 0.02, z) + d * tri], 0.0065, CHROME, 6); K.cyl(v3(x, 0.13, z), v3(x, 0.13, z) + d * tri * 0.60, 0.004, CHROME, n=5); K.ball(v3(x, 0.014, z) + d * tri, 0.014, RUBBER, 8)
    m = h if boom is None else h * 0.72; K.cyl((x, 0.08, z), (x, m * 0.62, z), 0.0125, CHROME, n=10); K.cyl((x, m * 0.55, z), (x, m, z), 0.0095, CHROME, n=10); K.lathe([(0.0125, 0), (0.020, 0.004), (0.020, 0.032), (0.0125, 0.036)], CHROME, (x, m * 0.60, z), n=12); K.cyl((x, m * 0.615, z), (x + 0.042, m * 0.615, z), 0.0045, CHROME, n=6); K.box((x + 0.046, m * 0.615, z), (0.004, 0.012, 0.006), CHROME, b=0.001)
    if boom is not None: e = np.asarray(boom, float); b = v3(x, m, z); d = unit(e - b); K.ball(b, 0.020, CHROME, 10); K.cyl(b - d * 0.16, e, 0.0075, CHROME, n=8); K.cyl(b - d * 0.22, b - d * 0.13, 0.020, IRON, n=12, bev=0.003)
def cymbal(n, r, m, cup=0.23, bend=0.10, china=False):
    K = Kit(); P = []; k = 14
    for i in range(k + 1): u = i / k; x = r * u; y = 0.020 * (1 - (u / cup) ** 2) + r * bend * 0.35 if u < cup else r * bend * 0.35 * (1 - ((u - cup) / (1 - cup)) ** 1.7); y += (0.0011 * (i % 2) if cup < u < 0.97 else 0); y += (max(0, u - 0.80) * r * 1.15 if china else 0); P.append((max(x, 0.0001), y))
    top = P[::-1]; K.lathe(top, m, n=36); K.lathe([(x, y - 0.0022) for x, y in P[::4] + P[-1:]], m, n=36); K.lathe([(r, P[-1][1] - 0.0022), (r + 0.0006, P[-1][1] - 0.001), (r, P[-1][1])], m, n=36)
    K.lathe([(0.018, 0), (0.018, 0.010), (0.007, 0.012), (0.007, 0.030), (0.011, 0.031), (0.011, 0.043), (0, 0.045)], Mat(0x8a1a1a, g=0.1), (0, r * bend * 0.35 + 0.020, 0), n=12); return K.build(n, 60)
def kit():
    K = Kit(); lac = Mat(0x6a0d16, 0x2c0509, g=0.94, m=0.35, wear=0.1, wc=0x2a0a0a, vary=1); U = lambda rx=0, rz=0: euler(rx, 0, rz)
    shell(K, (-0.24, 0.62, 0.36), 0.170, 0.135, U(0.12), Mat(0x9aa0aa, g=0.9, m=1.0, wear=0.2, wc=0xffffff), 10); shell(K, (-0.20, 0.86, 0.72), 0.150, 0.190, U(0.42, -0.10), lac, 6); shell(K, (0.16, 0.86, 0.72), 0.165, 0.210, U(0.42, 0.10), lac, 6); shell(K, (0.56, 0.52, 0.34), 0.215, 0.360, U(0.08), lac, 8)
    for s in (-1, 1):
        shell(K, (s * 0.36, 0.345, 0.92), 0.330, 0.440, U(math.pi / 2), lac, 10, True, Mat(0x0d0b10, g=0.55)); 
        for q in (-1, 1): K.cyl((s * 0.36 + q * 0.25, 0.20, 1.02), (s * 0.36 + q * 0.36, 0.0, 1.14), 0.009, CHROME, n=8); K.ball((s * 0.36 + q * 0.36, 0.012, 1.14), 0.016, RUBBER, 8)
        # pédales
        K.box((s * 0.33, 0.012, 0.50), (0.060, 0.008, 0.17), IRON, None, 0.004); K.box((s * 0.33, 0.055, 0.50), (0.042, 0.006, 0.145), STEEL, euler(-0.22, 0, 0), 0.003); [K.cyl((s * 0.33 + q * 0.052, 0.015, 0.645), (s * 0.33 + q * 0.046, 0.215, 0.665), 0.007, CHROME, n=8) for q in (-1, 1)]; K.cyl((s * 0.33 - 0.060, 0.21, 0.665), (s * 0.33 + 0.060, 0.21, 0.665), 0.006, CHROME, n=8); K.cyl((s * 0.33, 0.21, 0.665), (s * 0.33, 0.37, 0.640), 0.004, CHROME, n=6); K.ball((s * 0.33, 0.38, 0.652), 0.026, Mat(0xd8d0c0, g=0.1), 10); K.lathe([(0.018, 0), (0.024, 0.004), (0.024, 0.016), (0.018, 0.020)], CHROME, (s * 0.33 - 0.010, 0.21, 0.665), euler(0, 0, -1.5708), 14)
        for i in range(4): K.torus((s * 0.33 + s * 0.052, 0.075 + i * 0.034, 0.648 + i * 0.004), 0.011, 0.0028, CHROME, euler(0, (i % 2) * 1.57, 0) @ euler(1.5708, 0, 0), 8, 5)
    # portique tubulaire et cornes
    K.tube([(-1.02, 0.02, 0.56), (-1.02, 0.95, 0.56), (-0.92, 1.03, 0.66), (-0.60, 1.05, 0.96), (0.0, 1.05, 1.10), (0.60, 1.05, 0.96), (0.92, 1.03, 0.66), (1.02, 0.95, 0.50), (1.02, 0.02, 0.50)], 0.019, STEEL, 10)
    for x, z in ((-0.60, 0.96), (0.0, 1.10), (0.60, 0.96), (-1.02, 0.56), (1.02, 0.50)): K.box((x, 1.05 if abs(x) < 1 else 0.60, z), (0.030, 0.028, 0.030), IRON, None, 0.006)
    for x in (-0.60, 0.60): K.cyl((x, 0.02, 0.96), (x, 1.05, 0.96), 0.017, STEEL, n=10)
    for s in (-1, 1): K.tube([(s * 0.94, 1.03, 0.64), (s * 1.10, 1.10, 0.74), (s * 1.26, 1.28, 0.78), (s * 1.30, 1.50, 0.70), (s * 1.24, 1.68, 0.62)], 0.036, Mat(0xcfc3a4, 0x9a8a64, g=0.4, wear=0.3), 10, r1=0.003)
    for i in range(9): u = i / 8; x = -0.52 + u * 1.04; K.torus((x, 0.995 - 0.075 * math.sin(u * math.pi) ** 1, 1.045 + 0.055 * math.sin(u * math.pi)), 0.021, 0.0052, IRON, euler(0, 0, 0.2 if i % 2 else 1.57), 10, 6)
    K.cyl((-0.20, 0.80, 0.80), (-0.10, 1.04, 1.07), 0.009, CHROME, n=8); K.cyl((0.16, 0.80, 0.82), (0.10, 1.04, 1.07), 0.009, CHROME, n=8)
    for i in range(3): a = 0.5 + i * TAU / 3; d = v3(math.sin(a), 0, math.cos(a)); K.cyl(v3(0.56, 0, 0.34) + d * 0.235 + v3(0, 0.30, 0), v3(0.56, 0.01, 0.34) + d * 0.255, 0.007, CHROME, n=6)
    stand(K, -0.24, 0.36, 0.52, tri=0.20, a0=1.0); stand(K, -0.62, 0.40, 0.90, tri=0.20); stand(K, 0.86, 0.42, 1.00)
    for x, y, z in ((-0.62, 1.30, 0.85), (0.62, 1.32, 0.85), (-0.95, 1.36, 0.55)): K.cyl((x * 0.97, 1.05, z + (0.08 if abs(x) < 0.9 else 0.02)), (x, y + 0.02, z), 0.0085, CHROME, n=8); K.ball((x * 0.97, 1.06, z + (0.08 if abs(x) < 0.9 else 0.02)), 0.018, IRON, 8)
    # siège
    K.lathe([(0, 0.36), (0.175, 0.36), (0.190, 0.385), (0.185, 0.43), (0.12, 0.45), (0, 0.45)], Mat(0x1a1216, g=0.5, grain=0.2, scale=120, wear=0.4, wc=0x5a4a50), (0, 0.10, -0.16), n=26); stand(K, 0, -0.16, 0.50, tri=0.26); K.lathe([(0.191, 0), (0.196, 0.004), (0.196, 0.012), (0.191, 0.016)], CHROME, (0, 0.475, -0.16), n=26)
    B = Mat(0xd8a038, 0xa8741e, g=0.92, m=1.0, wear=0.3, wc=0xffe9b0, dirt=0.4); D = Mat(0x8a6428, 0x5a3e18, g=0.75, m=1.0, wear=0.5, wc=0xffd98a); st = Kit(); st.cyl((0, -0.06, 0), (0, 0.30, 0), 0.0078, Mat(0xdcb77c, g=0.5, wear=0.3, wc=0x9a7038), 0.0052, 8); st.ball((0, 0.31, 0), 0.0095, Mat(0xf0dcae, g=0.5), 8, (1, 1.5, 1))
    return [K.build('kit'), cymbal('cy_h', 0.170, B, 0.26, 0.10), cymbal('cy_c', 0.240, B), cymbal('cy_d', 0.250, B), cymbal('cy_r', 0.265, D, 0.20, 0.09), cymbal('cy_x', 0.230, D, 0.24, 0.14, True), st.build('stick')]

# ------------------------------------------------------------------ scène
FN = [(-0.5, 0.24), (0.32, 0.24), (0.66, 0.14), (0.32, 0.05), (0.15, 0.0), (0.13, -0.14), (0.32, -0.25), (-0.32, -0.25), (-0.13, -0.14), (-0.15, 0.0), (-0.40, 0.08)]  # l'enclume de Fonte Noire
def cab():
    K = Kit(); tl = Mat(0x141217, 0x0c0b0e, g=0.35, grain=0.35, scale=150, wear=0.6, wc=0x4a4650); K.box((0, 0, 0), (0.39, 0.40, 0.20), tl, None, 0.014); K.box((0, 0, 0.192), (0.362, 0.372, 0.012), Mat(0x9a7a3c, g=0.6, m=0.6), None, 0.003); K.box((0, 0, 0.197), (0.352, 0.362, 0.010), Mat(0x1b181d, 0x141116, g=0.12, grain=0.6, scale=330))
    for x in (-0.17, 0.17):
        for y in (-0.17, 0.17): K.lathe([(0, 0.004), (0.036, 0.012), (0.050, 0.004), (0.118, 0.018), (0.132, 0.024), (0.142, 0.022), (0.150, 0.010), (0.153, 0.0)][::-1], Mat(0x26232a, g=0.5, wear=0.6, wc=0x5a5664), (x, y, 0.205), euler(math.pi / 2, 0, 0), 18); K.torus((x, y, 0.224), 0.137, 0.0035, STEEL, euler(math.pi / 2, 0, 0), 18, 4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1): K.box((sx * 0.372, sy * 0.382, sz * 0.182), (0.022, 0.022, 0.022), IRON, None, 0.010)
    K.box((0, 0.352, 0.212), (0.075, 0.022, 0.004), Mat(0xc89a3c, g=0.8, m=0.9), None, 0.002); K.plate([(x * 0.05, y * 0.05) for x, y in FN], 0.215, 0.2185, Mat(0x111111, g=0.5), (0, 0.352, 0)); return K.build('cab')
def ampli():
    K = Kit(); tl = Mat(0x141217, 0x0c0b0e, g=0.35, grain=0.35, scale=150, wear=0.6, wc=0x4a4650); K.box((0, 0, 0), (0.39, 0.13, 0.18), tl, None, 0.014); K.box((0, -0.050, 0.176), (0.362, 0.054, 0.010), Mat(0xc3933a, 0xa67a2c, g=0.75, m=0.9, wear=0.3, wc=0xffe09a), None, 0.002); K.box((0, 0.058, 0.177), (0.362, 0.046, 0.010), Mat(0x17151a, g=0.12, grain=0.6, scale=330))
    for i in range(8): x = -0.27 + i * 0.066; K.lathe([(0.0195, 0), (0.0195, 0.004), (0.0155, 0.006), (0.0135, 0.022), (0, 0.023)], BLACK, (x, -0.052, 0.186), euler(math.pi / 2, 0, 0), 14); K.box((x + 0.004, -0.043, 0.2095), (0.0012, 0.007, 0.0008), WHITE, euler(0, 0, -0.5 + i * 0.3)); [K.box((x + math.sin(a) * 0.026, -0.052 + math.cos(a) * 0.026, 0.1865), (0.001, 0.0025, 0.0006), BLACK, euler(0, 0, -a)) for a in np.linspace(-2.2, 2.2, 7)]
    K.ball((0.300, -0.052, 0.189), 0.0135, glow(0xff3010, 1.0), 10); K.box((0.336, -0.052, 0.190), (0.010, 0.016, 0.006), BLACK, None, 0.002); K.plate([(x * 0.16, y * 0.13) for x, y in FN], 0.185, 0.191, GOLD, (0, 0.058, 0)); K.tube([(-0.10, 0.128, 0), (-0.09, 0.158, 0), (0.09, 0.158, 0), (0.10, 0.128, 0)], 0.011, RUBBER, 8)
    for sx in (-1, 1):
        for sy in (-1, 1): K.box((sx * 0.374, sy * 0.114, 0.164), (0.020, 0.020, 0.020), IRON, None, 0.009)
    return K.build('ampli')
def truss():
    """Un tronçon de poutre de deux mètres, répété par le jeu."""
    K = Kit(); al = Mat(0x7c828c, 0x5e636c, g=0.72, m=0.9, wear=0.5, wc=0xdde3ec); q = 0.16
    for y in (-q, q):
        for z in (-q, q): K.cyl((-1, y, z), (1, y, z), 0.025, al, n=8, cap=False); [K.cyl((s * 0.985, y, z), (s * 1.0, y, z), 0.034, IRON, n=8) for s in (-1, 1)]
    for i in range(6):
        a, b = -1 + i / 3, -1 + (i + 1) / 3; e = 1 if i % 2 else -1
        for z in (-q, q): K.cyl((a, -q * e, z), (b, q * e, z), 0.0105, al, n=5, cap=False)
        for y in (-q, q): K.cyl((a, y, -q * e), (b, y, q * e), 0.0105, al, n=5, cap=False)
    return K.build('truss')
def lyre():
    K = Kit(); K.box((0, 0.17, 0), (0.115, 0.055, 0.085), BLACK, None, 0.012); K.box((0, 0.17, 0.0855), (0.045, 0.018, 0.002), glow(0x3aa0ff, 0.5)); K.cyl((0, 0.22, 0), (0, 0.29, 0), 0.030, IRON, n=10); K.box((0, 0.30, 0), (0.05, 0.020, 0.030), IRON, None, 0.006)
    for s in (-1, 1): K.box((s * 0.125, 0.055, 0), (0.016, 0.105, 0.045), BLACK, None, 0.008); K.cyl((s * 0.105, 0, 0), (s * 0.146, 0, 0), 0.026, IRON, n=14, bev=0.003)
    H = Kit(); H.lathe([(0, 0.13), (0.055, 0.125), (0.088, 0.09), (0.095, 0.02), (0.090, -0.09), (0.098, -0.10), (0.098, -0.135), (0.084, -0.138)][::-1], BLACK, n=22); H.lathe([(0.084, -0.128), (0.060, -0.122), (0.0, -0.118)][::1], glow(0xffffff, 1.0), n=22); [H.box((math.sin(a) * 0.096, 0.055, math.cos(a) * 0.096), (0.004, 0.045, 0.010), IRON, euler(0, a, 0)) for a in np.linspace(0, TAU, 13)[:-1]]
    return [K.build('lyre'), H.build('projo')]
def retour():
    K = Kit(); tl = Mat(0x121115, g=0.35, grain=0.3, scale=150, wear=0.7, wc=0x4c4852); P = [(-0.20, 0), (0.22, 0), (0.22, 0.10), (-0.06, 0.36), (-0.20, 0.30)]; K.plate(P, -0.31, 0.31, tl, ch=0.010, chz=0.010, back=0.010); R = frame((0, 0, 0), unit(v3(0.28, -0.26, 0)), unit((0.26, 0.28, 0))); c = v3(0.080, 0.23, 0); K.box(c + v3(0.002, 0.002, 0), (0.285, 0.172, 0.008), Mat(0x1c1b20, g=0.45, m=0.5, grain=0.8, scale=360), R, 0.004); K.box(c + unit((0.26, 0.28, 0)) * 0.012, (0.05, 0.010, 0.002), Mat(0xc89a3c, g=0.8, m=0.9), R)
    for y in (-0.10, 0.10): K.cyl((-0.21, 0.16, y), (-0.205, 0.16, y), 0.02, IRON, n=10)
    return K.build('retour')
def array():
    """Une enceinte de la grappe suspendue."""
    K = Kit(); K.box((0, 0, 0), (0.55, 0.155, 0.28), Mat(0x141318, g=0.35, grain=0.3, scale=150, wear=0.6, wc=0x4a4650), None, 0.018); K.box((0, 0, 0.278), (0.525, 0.135, 0.008), Mat(0x202026, g=0.4, m=0.5, grain=0.9, scale=300)); K.box((0, 0, 0.283), (0.10, 0.120, 0.008), BLACK, None, 0.006)
    for s in (-1, 1): K.box((s * 0.56, 0, 0), (0.012, 0.10, 0.16), IRON, None, 0.004); K.cyl((s * 0.565, 0.13, 0.08), (s * 0.565, -0.16, 0.08), 0.012, STEEL, n=8); K.lathe([(0.10, 0), (0.098, 0.004), (0.03, -0.004), (0, 0.006)], BLACK, (s * 0.32, 0, 0.286), euler(math.pi / 2, 0, 0), 20)
    return K.build('array')
def estrade():
    """Podium de la batterie, avec escaliers, tôles et enclume."""
    K = Kit(); pl = Mat(0x1f1e23, 0x151418, g=0.5, m=0.55, wear=0.8, wc=0x77747e, grain=0.12, scale=60); K.box((0, 1.10, -1.75), (2.15, 0.035, 1.50), Mat(0x26252a, g=0.45, m=0.6, wear=1.0, wc=0x8a8892, grain=0.2, scale=50), None, 0.010); K.box((0, 1.085, -0.262), (2.16, 0.030, 0.022), STEEL, None, 0.006)
    for i in range(6):
        x = -1.75 + i * 0.70; K.box((x, 0.53, -0.300), (0.330, 0.500, 0.020), pl, None, 0.012); K.box((x, 0.53, -0.288), (0.270, 0.430, 0.015), Mat(0x0e0d10, g=0.4, m=0.6, grain=0.9, scale=240), None, 0.006); K.bolts([(x + a * 0.305, 0.53 + b * 0.47, -0.280) for a in (-1, 1) for b in (-1, 0, 1)], (0, 0, 1), 0.012, STEEL)
    for i in range(7): x = -2.10 + i * 0.70; K.box((x, 0.53, -0.285), (0.022, 0.53, 0.030), STEEL, None, 0.006)
    for s in (-1, 1): K.box((s * 2.13, 0.53, -1.75), (0.020, 0.53, 1.45), pl, None, 0.01); [K.box((s * (2.36 + q * 0.26), 0.98 - q * 0.27, -1.4), (0.15, 0.020, 0.45), Mat(0x2a2930, g=0.5, m=0.7, wear=1, wc=0x9a98a2), None, 0.006) for q in range(4)]; [K.tube([(s * 2.20, 1.05, z), (s * 3.24, 0.02, z)], 0.028, IRON, 8) for z in (-1.82, -0.98)]
    K.plate([(x * 1.05, y * 1.05) for x, y in FN], -0.275, -0.235, Mat(0x3a3b42, g=0.7, m=0.9, wear=0.8, wc=0xc0c4cc), (0, 0.56, 0), ch=0.025, chz=0.015); K.plate([(x * 0.86 + 0.01, y * 0.80) for x, y in FN], -0.24, -0.228, glow(0xff8a30, 0.6), (0, 0.56, 0)); return K.build('estrade')
def nez():
    """Nez de scène, caissons de graves et cheminées à flammes."""
    K = Kit(); wd = Mat(0x1b1613, 0x120e0c, g=0.35, wear=0.5, wc=0x5a4a3c); K.box((0, -0.035, 3.10), (6.6, 0.035, 0.10), Mat(0x3a3b42, g=0.6, m=0.85, wear=0.9, wc=0xb0b4be), None, 0.010); K.box((0, -0.62, 3.02), (6.6, 0.56, 0.05), wd)
    for i in range(12): x = -6.05 + i * 1.10; K.box((x, -0.63, 3.13), (0.50, 0.46, 0.085), Mat(0x121115, g=0.35, grain=0.3, scale=120, wear=0.6, wc=0x4a4650), None, 0.020); K.box((x, -0.63, 3.212), (0.45, 0.41, 0.006), Mat(0x1a1a1f, g=0.4, m=0.5, grain=0.9, scale=200)); K.box((x, -0.27, 3.222), (0.06, 0.018, 0.004), Mat(0xc89a3c, g=0.8, m=0.9))
    for x in (-5.2, -3.9, -2.1, 2.1, 3.9, 5.2): z = 0.8 if abs(x) > 3 else -0.02; K.box((x, 0.035, z), (0.15, 0.035, 0.13), IRON, None, 0.008); K.lathe([(0.070, 0), (0.066, 0.10), (0.078, 0.115), (0.060, 0.115), (0.050, 0.03), (0, 0.03)], IRON, (x, 0.06, z), n=16); [K.box((x + s * 0.12, 0.072, z), (0.022, 0.004, 0.10), Mat(0xd8a018, g=0.3, wear=0.6, wc=0x222222)) for s in (-1, 1)]
    return K.build('nez')
def pied():
    """Pied de micro à chaînes."""
    K = Kit(); K.lathe([(0, 0), (0.155, 0), (0.155, 0.010), (0.140, 0.020), (0.030, 0.030), (0.016, 0.05), (0, 0.05)], IRON, n=26); K.cyl((0, 0.03, 0), (0, 0.92, 0), 0.014, STEEL, n=10); K.cyl((0, 0.88, 0), (0, 1.46, 0), 0.0095, CHROME, n=10); K.lathe([(0.014, 0), (0.023, 0.006), (0.023, 0.05), (0.014, 0.056)], IRON, (0, 0.88, 0), n=14); K.tube([(0, 1.45, 0), (0, 1.49, 0.01), (0, 1.52, -0.03)], 0.011, BLACK, 8); K.cyl((0, 1.505, 0.075), (0, 1.535, -0.075), 0.0125, BLACK, 0.017, 14); K.ball((0, 1.542, -0.108), 0.030, Mat(0x9a9ea6, g=0.6, m=0.9, grain=0.9, scale=390), 14, (1, 1, 1.15))
    for i in range(34): a = i * 0.62; y = 0.12 + i * 0.022; K.torus((math.sin(a) * 0.022, y, math.cos(a) * 0.022), 0.015, 0.0042, STEEL, euler(0, a, 0) @ euler(0.6 if i % 2 else -0.6, 0, 0) @ euler(0, 0, 1.2), 8, 5)
    return K.build('pied')
def caisse():
    K = Kit(); al = Mat(0x9a9ea8, g=0.7, m=0.9, wear=0.5, wc=0xf0f4fa); K.box((0, 0.36, 0), (0.55, 0.33, 0.36), Mat(0x17161a, 0x101013, g=0.35, grain=0.25, scale=120, wear=0.8, wc=0x5a5862), None, 0.006)
    for y in (0.035, 0.44, 0.685):
        for z in (-0.355, 0.355): K.box((0, y, z), (0.555, 0.018, 0.010), al, None, 0.004)
        for x in (-0.545, 0.545): K.box((x, y, 0), (0.010, 0.018, 0.36), al, None, 0.004)
    for x in (-0.545, 0.545):
        for z in (-0.355, 0.355): K.box((x, 0.36, z), (0.014, 0.33, 0.014), al, None, 0.005); [K.ball((x, y, z), 0.028, al, 10) for y in (0.05, 0.67)]
    for x in (-0.28, 0.28): K.box((x, 0.44, 0.362), (0.055, 0.060, 0.008), al, None, 0.004); K.box((x, 0.43, 0.372), (0.022, 0.035, 0.006), IRON, None, 0.002)
    K.plate([(x * 0.24, y * 0.24) for x, y in FN], 0.360, 0.3625, WHITE, (0, 0.22, 0)); return K.build('caisse')

def go(what):
    fresh(); S = dict(instruments=(lambda: [instrument(n) for n in ('vesper', 'magne', 'ivoire')], 1024, 3.0, 0.0016, 0.25, 'g'), batterie=(kit, 1024, 3.0, 0.002, 0.5, 'kit'), scene=(lambda: [cab(), ampli(), truss(), *lyre(), retour(), array(), pied(), caisse()], 1024, 4.0, 0.005, 0.5, 'scene'), decor=(lambda: [estrade(), nez()], 1024, 16.0, 0.006, 0.9, 'socle'))[what]; objs = S[0](); log(what, {o.name: ntri(o) for o in objs}); fast = 'vite' in sys.argv; w, R, keep = atlas(objs, what, S[1] // 2 if fast else S[1], bevel=S[3], aod=S[4], spread=S[2], ao=12 if fast else 48, margin=0.0025); out = split(w, keep, S[2]); w.hide_render = True
    pack(os.path.join(OUT, S[5] + '.bin'), [geometry(o) for o in out], [(S[5], im := images(R, q=(84, 88, 80)))]); np.savez_compressed(os.path.join(TMP, S[5] + '-bake.npz'), **{k: (np.clip(v, 0, 1) * 255).astype(np.uint8) for k, v in R.items()}); return w, out, R, im
VIEWS = dict(instruments=[('vesper', 'g_vesper', (0.1, 0.25, 1.9), (0.28, 0, 0), 42), ('magne', 'g_magne', (0.1, 0.25, 1.9), (0.28, 0, 0), 42), ('ivoire', 'g_ivoire', (0.1, 0.25, 1.9), (0.28, 0, 0), 46)], batterie=[('kit', 'kit', (0.7, 1.7, 3.2), (0, 0.72, 0.6), 42)], scene=[('cab', 'cab', (0.5, 0.2, 1.7), (0, 0, 0), 36), ('ampli', 'ampli', (0.3, 0.2, 1.3), (0, 0, 0), 38), ('caisse', 'caisse', (1, 1, 2), (0, .3, 0), 36)], decor=[('estrade', 'estrade', (1.5, 1.8, 4.5), (0, .5, -1), 50)])
if __name__ == '__main__':
    w, out, R, im = go(sys.argv[1])
    for f, n, c, t, fov in VIEWS[sys.argv[1]]: preview(os.path.join(TMP, 'm-' + f + '.png'), [next(o for o in out if o.name.split('.')[0] == n)], R, c, t, (900, 560) if sys.argv[1] in ('instruments', 'batterie', 'decor') else (520, 560), fov, 12)
    if 'vite' not in sys.argv:
        for i, o in enumerate(out): o.location.x = i * 2.5
        save(os.path.join(SRC, sys.argv[1] + '.blend'), out, [(sys.argv[1], im)])

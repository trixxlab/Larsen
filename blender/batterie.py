# Batterie du Bouc : fûts noirs fissurés de braise, portique en colonne vertébrale, serres sur les grosses caisses, totem cornu et gong.
# Les points de frappe sont ceux de src/band.js (this.at). Usage : python batterie.py [vite]
import materiel as MA; from materiel import *; from decors import ring, curve, cracks, OSS, BONE, G as LU, A as OS_, C as CO_, D as NO_
from sculpt import *; from sculpt import box as sbox, cyl as scyl, ball as sball, torus as storus
LAC = Mat(0x1c1518, 0x0a0708, g=0.90, m=0.30, wear=0.5, wc=0x8a2a20, vary=1.0, dirt=0.4); FEU = Mat(0xff5a1c, g=0.6, e=1.0); FER = Mat(0x3c3a42, 0x201f25, g=0.72, m=0.9, wear=1.0, wc=0xb8b4c4, dirt=0.6)
def fissures(K, c, r, h, R, seed, n=9):
    """Veines de braise courant sur un fût."""
    g = np.random.default_rng(seed); c = np.asarray(c, float)
    for _ in range(n):
        a, y = g.uniform(0, TAU), g.uniform(-0.4, 0.4) * h; da = g.choice((-1, 1)); P = []
        for q in range(g.integers(5, 9)): P.append(c + R @ v3((r + 0.0012) * math.sin(a), y, (r + 0.0012) * math.cos(a))); a += da * g.uniform(0.03, 0.10) * 0.2 / r; y = float(np.clip(y + g.uniform(-0.035, 0.045), -0.43 * h, 0.43 * h))
        K.tube(P, 0.0030, FEU, 4, r1=0.0010)
def cercle(K, c, r, h, R, m=FEU):
    for y in (-0.5, 0.5): K.torus(np.asarray(c) + R @ v3(0, y * (h - 0.050), 0), r + 0.0025, 0.0036, m, R, 30, 5)
def fut(K, c, r, h, R, lugs, seed, **k): MA.shell(K, c, r, h, R, LAC, lugs, **k); fissures(K, c, r, h, R, seed, 7 + int(r * 20)); cercle(K, c, r, h, R)
def kit():
    K = Kit(); U = lambda rx=0, rz=0: euler(rx, 0, rz); caisse = Mat(0x9aa0aa, g=0.9, m=1.0, wear=0.2, wc=0xffffff); MA.shell(K, (-0.24, 0.62, 0.36), 0.170, 0.135, U(0.12), caisse, 10); cercle(K, (-0.24, 0.62, 0.36), 0.170, 0.135, U(0.12))
    fut(K, (-0.20, 0.86, 0.72), 0.150, 0.190, U(0.42, -0.10), 6, 1); fut(K, (0.16, 0.86, 0.72), 0.165, 0.210, U(0.42, 0.10), 6, 2); fut(K, (0.56, 0.52, 0.34), 0.215, 0.360, U(0.08), 8, 3); fut(K, (0.98, 0.56, 0.06), 0.235, 0.420, U(0.10, 0.10), 8, 4); fut(K, (-0.98, 0.60, 0.10), 0.205, 0.340, U(0.10, -0.10), 8, 5)
    for i, (x, r) in enumerate(((-0.72, 0.090), (-0.52, 0.100), (0.50, 0.100), (0.71, 0.092))): fut(K, (x, 1.02, 0.86 - abs(x) * 0.18), r, 0.17, U(0.62, -x * 0.35), 5, 10 + i)
    for s in (-1, 1):
        MA.shell(K, (s * 0.36, 0.345, 0.92), 0.330, 0.440, U(math.pi / 2), LAC, 10, True, Mat(0x0d0b10, g=0.55)); fissures(K, (s * 0.36, 0.345, 0.92), 0.330, 0.440, U(math.pi / 2), 20 + s, 20)
        for q in (-1, 1): K.cyl((s * 0.36 + q * 0.25, 0.20, 1.02), (s * 0.36 + q * 0.36, 0.0, 1.14), 0.011, FER, n=8); K.lathe([(0, 0), (0.022, 0), (0.015, 0.03), (0, 0.06)], FER, (s * 0.36 + q * 0.36, 0.0, 1.14), None, 8)
        K.box((s * 0.33, 0.012, 0.50), (0.060, 0.008, 0.17), IRON, None, 0.004); K.box((s * 0.33, 0.055, 0.50), (0.042, 0.006, 0.145), STEEL, euler(-0.22, 0, 0), 0.003); [K.cyl((s * 0.33 + q * 0.052, 0.015, 0.645), (s * 0.33 + q * 0.046, 0.215, 0.665), 0.007, CHROME, n=8) for q in (-1, 1)]; K.cyl((s * 0.33 - 0.060, 0.21, 0.665), (s * 0.33 + 0.060, 0.21, 0.665), 0.006, CHROME, n=8); K.cyl((s * 0.33, 0.21, 0.665), (s * 0.33, 0.37, 0.640), 0.004, CHROME, n=6); K.ball((s * 0.33, 0.38, 0.652), 0.026, Mat(0xd8d0c0, g=0.1), 10)
        # montants du portique, bagués
        for x, z in ((s * 0.60, 0.97), (s * 1.02, 0.54)): K.cyl((x, 0.0, z), (x, 1.05, z), 0.019, FER, n=10); [K.lathe([(0.020, 0), (0.031, 0.006), (0.031, 0.026), (0.020, 0.032)], GOLD, (x, y, z), None, 12) for y in (0.16, 0.52, 0.90)]; K.lathe([(0, 0), (0.060, 0), (0.052, 0.012), (0.022, 0.030), (0, 0.030)], FER, (x, 0, z), None, 12)
    K.cyl((-0.20, 0.80, 0.80), (-0.10, 1.04, 1.07), 0.010, FER, n=8); K.cyl((0.16, 0.80, 0.82), (0.10, 1.04, 1.07), 0.010, FER, n=8); [K.cyl((x, 0.98, 0.86 - abs(x) * 0.18), (x * 0.98, 1.05, 1.0 - abs(x) * 0.10), 0.009, FER, n=7) for x in (-0.72, -0.52, 0.50, 0.71)]
    for c in ((0.56, 0.34), (0.98, 0.06), (-0.98, 0.10)):
        for i in range(3): a = 0.5 + i * TAU / 3; d = v3(math.sin(a), 0, math.cos(a)); K.cyl(v3(c[0], 0, c[1]) + d * 0.235 + v3(0, 0.34, 0), v3(c[0], 0.01, c[1]) + d * 0.262, 0.0085, FER, n=6)
    stand(K, -0.24, 0.36, 0.52, tri=0.20, a0=1.0); stand(K, -0.62, 0.40, 0.90, tri=0.20); stand(K, 0.86, 0.42, 1.00)
    for x, y, z in ((-0.62, 1.30, 0.85), (0.62, 1.32, 0.85), (-0.95, 1.36, 0.55)): dz = 0.08 if abs(x) < 0.9 else 0.02; K.cyl((x * 0.97, 1.05, z + dz), (x, y + 0.02, z), 0.0095, CHROME, n=8); K.ball((x * 0.97, 1.06, z + dz), 0.020, GOLD, 8)
    K.lathe([(0, 0.36), (0.175, 0.36), (0.190, 0.385), (0.185, 0.43), (0.12, 0.45), (0, 0.45)], Mat(0x3a1014, g=0.5, grain=0.2, scale=120, wear=0.4, wc=0x9a5a50), (0, 0.10, -0.16), n=26); stand(K, 0, -0.16, 0.50, tri=0.26); K.torus((0, 0.483, -0.16), 0.190, 0.006, GOLD, None, 26, 6)
    # gong martelé, suspendu derrière le batteur
    Z = euler(math.pi / 2, 0, 0); g = Kit(); GO = Mat(0xb87a2c, 0x6a4014, g=0.80, m=1.0, wear=0.6, wc=0xffdc98, dirt=0.9, vary=1.2); g.lathe([(0, -0.012), (0.44, -0.012), (0.475, -0.030), (0.482, -0.030), (0.482, 0.0), (0.455, 0.016), (0.400, 0.018), (0.385, 0.030), (0.355, 0.030), (0.345, 0.018), (0.20, 0.018), (0.185, 0.030), (0.165, 0.034), (0.150, 0.050), (0.09, 0.066), (0, 0.070)], GO, (0, 0, 0), Z, 44)
    NR = Mat(0x1a0d08, 0x0c0604, g=0.4)
    for i in range(16): a = i / 16 * TAU; Rz = euler(0, 0, -a); g.plate([(-0.016, -0.050), (0.0, -0.066), (0.016, -0.050), (0.010, 0.0), (0.020, 0.045), (0, 0.060), (-0.020, 0.045), (-0.010, 0.0)], 0, 0.0055, FEU if i % 2 else NR, v3(math.sin(a) * 0.272, math.cos(a) * 0.272, 0.0165), Rz)
    g.torus((0, 0, 0.026), 0.370, 0.0055, FEU, Z, 44, 5); g.plate([(x * 0.115, y * 0.115) for x, y in MA.FN], 0.058, 0.080, NR, (0, 0, 0)); [g.tube([(s * 0.20, 0.42, 0), (s * 0.215, 0.56, 0)], 0.009, FER, 6) for s in (-1, 1)]
    B = Mat(0xd8a038, 0xa8741e, g=0.92, m=1.0, wear=0.3, wc=0xffe9b0, dirt=0.5); D = Mat(0x8a6428, 0x4a3014, g=0.75, m=1.0, wear=0.6, wc=0xffd98a); st = Kit(); st.cyl((0, -0.06, 0), (0, 0.30, 0), 0.0092, Mat(0xe8d8b4, 0xb09a6c, g=0.5, wear=0.3, wc=0xfff4da), 0.0060, 8); st.ball((0, 0.31, 0), 0.0115, Mat(0xf0e4c4, g=0.5), 8, (1, 1.5, 1)); st.torus((0, -0.03, 0), 0.0100, 0.0030, FEU, None, 10, 5)
    return [K.build('kit'), g.build('gong'), cymbal('cy_h', 0.170, B, 0.26, 0.10), cymbal('cy_c', 0.240, B), cymbal('cy_d', 0.250, B), cymbal('cy_r', 0.265, D, 0.20, 0.09), cymbal('cy_x', 0.230, D, 0.24, 0.14, True), st.build('stick')]
def ossature(S):
    """Portique vertébral, cornes, côtes, serres et totem."""
    P = curve([(-1.02, 0.98, 0.54), (-0.94, 1.045, 0.64), (-0.62, 1.070, 0.97), (0.0, 1.085, 1.12), (0.62, 1.070, 0.97), (0.94, 1.045, 0.64), (1.02, 0.98, 0.54)], 24); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(P), axis=0), axis=1))]; n = 31; q = [v3(*[np.interp(L[-1] * i / n, L, np.array(P)[:, k]) for k in range(3)]) for i in range(n + 1)]; S.tube(P, 0.019, OS_)
    for i in range(1, n): d = unit(q[i + 1 if i < n else i] - q[i - 1]); R = frame(q[i] + d, q[i], (0, 1, 0)); o = unit(np.cross(d, (0, 1, 0))); o = o if o[2] > 0 else -o; S.add(scyl(q[i], 0.031, 0.019, R, 0.008), OS_, 0.012); S.add(cap(q[i], q[i] + v3(0, 0.068, 0) - o * 0.012, 0.015, 0.003), OS_, 0.012); S.add(cap(q[i], q[i] + o * 0.062 + v3(0, 0.010, 0), 0.014, 0.003), OS_, 0.012); S.add(cap(q[i], q[i] - v3(0, 0.050, 0) + o * 0.010, 0.013, 0.004), OS_, 0.010)
    for s in (-1, 1):
        ring(S, curve([(s * 0.98, 1.01, 0.60), (s * 1.12, 1.05, 0.74), (s * 1.27, 1.20, 0.80), (s * 1.33, 1.43, 0.72), (s * 1.24, 1.66, 0.62)], 11), 0.056, 0.004, CO_, 0.004, 0.05); ring(S, curve([(s * 1.00, 0.98, 0.58), (s * 1.12, 0.90, 0.70), (s * 1.24, 0.92, 0.84), (s * 1.28, 1.02, 0.94)], 8), 0.034, 0.003, CO_, 0.003, 0.05); S.add(sball((s * 0.99, 1.0, 0.58), 0.058), OS_, 0.02)
        for k, x in enumerate((0.10, 0.235, 0.375, 0.50)): S.tube(curve([(s * x, 1.07, 1.11 - x * 0.16), (s * (x + 0.05), 1.00, 1.20 - x * 0.16), (s * (x + 0.045), 0.88 + k * 0.012, 1.18 - x * 0.18), (s * (x - 0.005), 0.79 + k * 0.022, 1.10 - x * 0.18)], 7), 0.0155, OS_, 0.008, r1=0.004)
        for k in range(9): # serres agrippées au cercle de la grosse caisse
            a = 0.35 + k / 9 * TAU; e = v3(math.sin(a), math.cos(a), 0); c = v3(s * 0.36, 0.345, 0)
            if (c + e * 0.35)[1] < 0.03 or (abs((c + e * 0.35)[0]) < 0.10 and 0.25 < (c + e * 0.35)[1] < 0.75): continue
            S.add(sball(c + e * 0.355 + v3(0, 0, 1.075), 0.027), OS_, 0.012); S.tube(curve([c + e * 0.360 + v3(0, 0, 1.07), c + e * 0.372 + v3(0, 0, 1.155), c + e * 0.325 + v3(0, 0, 1.200), c + e * 0.262 + v3(0, 0, 1.185)], 6), 0.021, CO_, 0.006, r1=0.003)
    # totem : crâne de démon entre les deux caisses
    o = v3(0, 0.535, 1.205); T = lambda *p: o + v3(*p); S.add(ell(T(0, 0.045, -0.02), (0.098, 0.088, 0.080)), OS_); S.add(cap(T(0, 0.0, 0.02), T(0, -0.125, 0.050), 0.062, 0.036), OS_, 0.04); S.add(sball(T(0, -0.115, 0.055), 0.030), OS_, 0.02); S.tube(curve([T(-0.080, 0.045, 0.045), T(-0.045, 0.026, 0.086), T(0, 0.008, 0.092), T(0.045, 0.026, 0.086), T(0.080, 0.045, 0.045)], 6), 0.019, OS_, 0.014)
    for s in (-1, 1):
        S.cut(ell(T(s * 0.044, -0.004, 0.068), (0.029, 0.021, 0.034), euler(0, s * 0.3, s * 0.35)), 0.008, NO_); S.add(sball(T(s * 0.041, -0.004, 0.045), 0.0175), LU); S.cut(ell(T(s * 0.012, -0.072, 0.092), (0.0075, 0.020, 0.018), euler(0.2, 0, s * 0.2)), 0.004, NO_); S.tube(curve([T(s * 0.082, 0.010, 0.010), T(s * 0.074, -0.050, 0.034), T(s * 0.040, -0.092, 0.058)], 6), 0.0150, OS_, 0.012)
        for k in range(5): S.add(cap(T(s * (0.007 + k * 0.0115), -0.138 + k * 0.007, 0.078 - k * 0.007), T(s * (0.007 + k * 0.012), -0.168 + k * 0.007 - 0.026 * (k == 2), 0.078 - k * 0.007), 0.0068, 0.0025), CO_, 0.002)
        S.tube(curve([T(s * 0.080, -0.060, -0.010), T(s * 0.066, -0.170, 0.012), T(s * 0.030, -0.222, 0.046), T(0, -0.230, 0.054)], 7), 0.018, OS_, 0.010); [S.add(cap(T(s * (0.012 + k * 0.013), -0.214 + k * 0.007, 0.058 - k * 0.009), T(s * (0.012 + k * 0.013), -0.184 + k * 0.008 + 0.014 * (k == 1), 0.060 - k * 0.009), 0.0065, 0.0022), CO_, 0.002) for k in range(4)]
        ring(S, curve([T(s * 0.066, 0.085, -0.010), T(s * 0.160, 0.165, 0.000), T(s * 0.290, 0.180, 0.020), T(s * 0.385, 0.255, 0.030), T(s * 0.400, 0.370, 0.000)], 11), 0.041, 0.003, CO_, 0.004, 0.06); ring(S, curve([T(s * 0.086, 0.030, -0.010), T(s * 0.150, 0.045, 0.020), T(s * 0.200, 0.020, 0.060)], 7), 0.022, 0.002, CO_, 0.003); S.add(cap(T(s * 0.032, 0.120, 0.010), T(s * 0.045, 0.195, 0.0), 0.017, 0.002), CO_, 0.006)
    S.tube([T(0.004, 0.120, 0.055), T(-0.010, 0.090, 0.068), T(0.008, 0.060, 0.078), T(-0.004, 0.034, 0.090)], 0.0032, NO_, 0.002, cut=True); S.push(sbox((0, 0.8, 0.9), (1.5, 1.2, 0.8)), lambda x, y, z: noise(x, y, z, 34, 3) * F(0.0014), 0.02)
def cadre(S):
    """Arche d'os du gong (origine au centre du gong)."""
    for s in (-1, 1):
        ring(S, curve([(s * 0.44, -1.62, 0.0), (s * 0.66, -1.20, -0.02), (s * 0.74, -0.45, -0.02), (s * 0.68, 0.25, -0.02), (s * 0.40, 0.62, 0.0), (s * 0.12, 0.70, 0.0)], 12), 0.062, 0.030, OS_, 0.005, 0.035, 0.8); S.add(sball((s * 0.44, -1.60, 0), 0.085), OS_, 0.03); S.add(scyl((s * 0.44, -1.64, 0), 0.13, 0.03, None, 0.012), OS_, 0.03)
        for y, a in ((-0.75, 0.2), (-0.30, 0.45), (0.12, 0.8), (0.44, 1.25)): x = float(np.interp(y, [-1.2, -0.45, 0.25, 0.62], [0.66, 0.74, 0.68, 0.40])); p = v3(s * x, y, -0.01); d = v3(s * math.cos(a), math.sin(a), 0); S.add(cap(p, p + d * 0.17 + v3(0, 0.05, 0), 0.032, 0.003), CO_, 0.012)
        S.tube(curve([(s * 0.20, 0.690, 0.02), (s * 0.205, 0.62, 0.03), (s * 0.215, 0.56, 0.01)], 5), 0.018, OS_, 0.008)
    S.add(ell((0, 0.735, 0.02), (0.085, 0.080, 0.075)), OS_, 0.02); S.add(cap((0, 0.70, 0.05), (0, 0.63, 0.09), 0.052, 0.030), OS_, 0.03)
    for s in (-1, 1): S.cut(ell((s * 0.036, 0.722, 0.092), (0.023, 0.018, 0.026), euler(0, 0, s * 0.3)), 0.006, NO_); S.add(sball((s * 0.034, 0.722, 0.072), 0.014), LU); ring(S, curve([(s * 0.055, 0.785, 0.0), (s * 0.150, 0.860, 0.0), (s * 0.270, 0.850, 0.0), (s * 0.340, 0.930, 0.0)], 9), 0.030, 0.002, CO_); S.cut(ell((s * 0.009, 0.664, 0.112), (0.006, 0.013, 0.014)), 0.003, NO_); [S.add(cap((s * (0.006 + k * 0.010), 0.612 + k * 0.006, 0.105 - k * 0.006), (s * (0.006 + k * 0.010), 0.590 + k * 0.006, 0.106 - k * 0.006), 0.0055, 0.002), CO_, 0.002) for k in range(3)]
    S.push(sbox((0, -0.4, 0), (1.2, 1.6, 0.4)), lambda x, y, z: noise(x, y, z, 26, 3) * F(0.0020), 0.02)
def go():
    fresh(); fast = 'vite' in sys.argv; qs = 2 if fast else 1; P_ = {**BONE, OS_: Mat(0xdccfac, 0x92794f, g=0.42, grain=0.25, scale=110, dirt=1.0, wear=0.5, wc=0xfff2d6, vary=1.0), CO_: Mat(0x3e3029, 0x1c1411, g=0.62, wear=0.8, wc=0xe0c49a, dirt=0.7, vary=1.0), LU: Mat(0xff5a1c, g=0.6, e=1.0)}; hi, lo, off, x = [], [], [], 0
    for n, f, a, b, h, t in (('os', ossature, (-1.40, -0.02, 0.46), (1.40, 1.74, 1.36), 0.0046, 13500), ('cadre', cadre, (-0.98, -1.70, -0.16), (0.98, 0.98, 0.20), 0.0060, 3600)):
        S = Sculpt(a, b, h * (1.6 if fast else 1)); f(S); M_ = S.mesh(); del S; c, o, g = shade(M_, P_); w = b[0] - a[0]; x += w / 2 + 0.1; off.append(x); H = mesh(n + '_fin', M_['v'], M_['q'], c, o, g); L = reduce(H, t // qs, n); [q.data.transform(Matrix.Translation((x, 0, 0))) for q in (H, L)]; x += w / 2 + 0.1; hi.append(H); lo.append(L); log(n, len(M_['v']), 'points →', ntri(L))
    keep = [(q.name, 0) for q in lo]
    for i, q in enumerate(lo): at = q.data.attributes.new('part', 'INT', 'POINT'); at.data.foreach_set('value', np.full(len(q.data.vertices), i, np.int32))
    w = join(lo, 'kit_s'); unwrap(w, 62, 0.003); R = bake(w, hi, 1024 // qs, 0.008, 0.020, 8 if fast else 36, 0.3); si = images(R); os_ = split(w, keep); [q.data.transform(Matrix.Translation((-d, 0, 0))) for q, d in zip(os_, off)]; w.hide_render = True
    objs = kit(); log({o.name: ntri(o) for o in objs}); w2, R2, k2 = atlas(objs, 'kit_k', 1024 // qs, bevel=0.002, aod=0.5, spread=3.0, ao=12 if fast else 48, margin=0.0022); ki = images(R2, q=(84, 88, 80)); out = split(w2, k2, 3.0); w2.hide_render = True; G_ = []
    for l, s in ((out, 'k'), (os_, 's')):
        for o in l: g = geometry(o); g[0]['t'] = s; o['planche'] = s; G_.append(g)
    pack(os.path.join(OUT, 'kit.bin'), G_, [('k', ki), ('s', si)]); return out, os_, R2, R, (ki, si), fast
if __name__ == '__main__':
    out, os_, R2, R, im, fast = go(); K_ = next(o for o in out if o.name.split('.')[0] == 'kit')
    if TMP:
        preview(os.path.join(TMP, 'm-kit.png'), [K_], R2, (0.9, 1.7, 4.0), (0, 0.72, 0.6), (900, 560), 42, 12); preview(os.path.join(TMP, 'm-os.png'), [os_[0]], R, (0.5, 1.5, 3.9), (0, 0.80, 0.7), (900, 560), 42, 12); preview(os.path.join(TMP, 'm-cadre.png'), [os_[1]], R, (0.3, 0.2, 4.4), (0, -0.35, 0), (520, 560), 38, 12); preview(os.path.join(TMP, 'm-gong.png'), [next(o for o in out if o.name.split('.')[0] == 'gong')], R2, (0.3, 0.2, 1.9), (0, 0, 0), (520, 560), 38, 12)
    if not fast: save(os.path.join(SRC, 'batterie.blend'), out + os_, [('k', im[0]), ('s', im[1])])

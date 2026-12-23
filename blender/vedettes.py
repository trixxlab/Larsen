# Les cinq guitaristes au choix : Coq'n'Roll, Grille-Pain, Papy Décibel, Pieuvra et Brushing. Usage : python vedettes.py <nom> [apercu]
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corps import *; from vitrine import matiere, rendu
from scipy.spatial import cKDTree
WHT, CRETE, PATTE, FUR2, X1, X2, X3 = range(15, 22); TAU = 6.283185307
def cr(P, k):
    P = [np.asarray(p, float) for p in P]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for q in range(k): t = q / k; o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]
def fil(S, pts, r, mat, k=0.0, r1=None, n=5, cut=False): return S.tube(cr(pts, n), r, mat, k, r1=r1, cut=cut)
def sur(S, x, y, base=None, z=0.45): return S.snap((x, y, z), (0, 0, -1), base)
def anneaux(S, a, b, n, r, t, mat, k=0.003, r1=None):
    """Gaine annelée entre deux points."""
    a, b = np.asarray(a, float), np.asarray(b, float); R = frame(a, b, (0.1, 0.2, 1)); r1 = r if r1 is None else r1
    S.add(cap(a, b, r * 0.92, r1 * 0.92), mat)
    for i in range(n): u = (i + 0.5) / n; S.add(torus(a + (b - a) * u, r + (r1 - r) * u, t, R), mat, k)
def pied(j): Y = euler(0, j['s'] * 0.30, 0); o = v3(j['an'][0], 0, j['an'][2]); return Y, lambda *p: Y @ v3(*p) + o
def yeux(S, x, y, z, r, iris, pup=0.42, look=(0, 0), fente=None):
    for s in sg:
        S.add(ball((s * x, y, z), r), WHT); d = unit((s * 0.12 + look[0], look[1], 1)); c = v3(s * x, y, z) + d * r * 0.62; S.add(ball(c, r * 0.52), iris); S.add(ball(c + d * r * (0.52 - pup * 0.62), r * pup * 0.80) if fente is None else ell(c + d * r * 0.36, (r * fente[0], r * fente[1], r * 0.24)), DARK)

# ------------------------------------------------------------------ Coq'n'Roll
def coq(S, w, J):
    anatomy(S, w, J, 1.02, 0.0, 0.012)
    for j in J.values():
        s, K, an, hip = j['s'], j['K'], j['an'], j['hip']; ax = unit(an - K); S.cut(cap(K + ax * 0.10, an + ax * 0.12, 0.085), 0.02); T = frame(hip, K, (s * .35, 0, 1)); R = frame(K, an, (s * .35, 0, 1))
        S.add(ell(hip + (K - hip) * 0.46, (0.108, 0.27, 0.118), T), FUR, 0.03); S.add(cap(K - ax * 0.02, K + ax * 0.10, 0.066, 0.036), FUR, 0.03); S.add(cap(K + ax * 0.08, an, 0.0235, 0.0205), PATTE, 0.012); S.add(ball(an, 0.027), PATTE, 0.02)
        for q in range(11): c = K + ax * (0.13 + q * 0.026); S.add(ell(c + R[:, 2] * 0.006, (0.0245, 0.0125, 0.0230), R @ euler(0.25, 0, 0)), PATTE, 0.001)
        S.add(cap(K + ax * 0.30 - R[:, 2] * 0.015, K + ax * 0.325 - R[:, 2] * 0.085, 0.013, 0.0015), MET, 0.006); Y, L = pied(j)
        for a, l in ((-0.62, 0.150), (0.0, 0.185), (0.62, 0.150), (math.pi, 0.088)):
            d = lambda r, h: L(math.sin(a) * r, h, math.cos(a) * r - 0.005); P0 = [d(0.0, 0.060), d(l * 0.38, 0.050), d(l * 0.72, 0.034), d(l, 0.024)]; Rr = (0.0225, 0.0185, 0.0165, 0.0145); [S.add(cap(P0[i], P0[i + 1], Rr[i], Rr[i + 1]), PATTE, 0.008) for i in range(3)]; [S.add(ball(d(l * u, h), r), PATTE, 0.006) for u, h, r in ((0.40, 0.047, 0.0215), (0.74, 0.032, 0.0190))]
            S.add(cap(d(l, 0.026), d(l + 0.030, 0.020), 0.0110, 0.0065), DARK, 0.003); S.add(cap(d(l + 0.030, 0.020), d(l + 0.055, 0.004), 0.0065, 0.0012), DARK, 0.002)
    S.wrap(box((0, 1.00, 0), (0.3, 0.115, 0.25)), 0.014, FUR, 'corps', 0.01)
    # poitrail emplumé, perfecto clouté, ceinture de balles
    S.wrap(box((0, 1.33, 0.1), (0.16, 0.24, 0.12), 0.03), 0.016, FUR2, 'corps', 0.01); S.push(box((0, 1.33, 0.1), (0.16, 0.24, 0.12)), lambda x, y, z: np.abs(np.sin(y * 105 + np.sin(x * 120) * 1.2)) * F(0.004), 0.02, [FUR2]); S.save('plastron')
    op = fn(lambda x, y, z: (F(0.050) + np.clip(y - F(1.12), 0, 1) * F(0.16) - np.abs(x - F(0.01))) * F(0.9) - (z < 0) * F(9), (-0.5, 0.9, -0.5), (0.5, 1.8, 0.5)); S.wrap(box((0, 1.335, 0), (0.24 * w + 0.03, 0.235, 0.3), 0.04) & op, 0.024, LEA, 'corps', 0.006, 0.0)
    for j in J.values():
        s = j['s']; e = j['E'] + (j['W'] - j['E']) * 0.86; S.wrap(cap(j['S'] + v3(-s * 0.02, 0.03, 0), j['E'], 0.125, 0.11) | cap(j['E'], e, 0.11, 0.10), 0.018, LEA, 'corps', 0.005, 0.02); S.push(cap(j['S'], j['E'], 0.13), folds(j['S'], j['E'], 6, 0.008, s), 0.03, [LEA]); S.push(cap(j['E'], e, 0.12), folds(j['E'], e, 6, 0.007, s + 3), 0.02, [LEA])
        fil(S, [(s * 0.060, 1.105, 0.135), (s * 0.074, 1.22, 0.140), (s * 0.100, 1.36, 0.140), (s * 0.130, 1.47, 0.116)], 0.020, LEA2, 0.004, 0.030); S.add(ell((s * 0.112, 1.452, 0.128), (0.050, 0.058, 0.010), euler(-0.25, s * 0.35, s * 0.6)), LEA2, 0.004)
        fil(S, [sur(S, s * x, y)[0] for x, y in ((0.052, 1.10), (0.066, 1.20), (0.090, 1.33))], 0.0042, MET, 0.001, n=6); p, n = sur(S, s * 0.135, 1.24); S.add(box(p, (0.036, 0.0045, 0.004), 0.002, frame((0, 1, 0), (0, 0, 0), n) @ euler(0, 0, s * 0.5)), MET, 0.001)
        S.wrap(cyl(e - unit(j['W'] - j['E']) * 0.012, 0.14, 0.014, frame(j['E'], j['W'], (0, 0, 1))), 0.008, LEA2, None, 0.003)
        for r in range(4): # clous d'épaule
            for q in range(5): p, n = S.snap(j['S'] + v3(s * (-0.030 + r * 0.030), 0.25, -0.060 + q * 0.030), (0, -1, 0)); S.add(cap(p - n * 0.002, p + n * 0.013, 0.0085, 0.0015), MET, 0.001)
        for q in range(4): p, n = S.snap(j['S'] + (j['E'] - j['S']) * (0.42 + q * 0.16) + v3(s * 0.25, 0.12, 0), v3(-s, -0.45, 0)); spike(S, p, n, 0.0085, 0.028, MET)
    belt(S, 1.075, 0.022, 0.012, LEA2, 0.0, None, MET, 1.25)
    for a in np.linspace(0, TAU, 45)[:-1]:
        d = v3(math.sin(a), 0, math.cos(a))
        if abs(math.sin(a)) < 0.22 and math.cos(a) > 0: continue
        p, n = S.snap(v3(0, 1.035 - 0.012 * math.cos(a), 0) + d * 0.32, -d); S.add(cap(p + v3(0, -0.020, 0) + n * 0.004, p + v3(0, 0.010, 0) + n * 0.004, 0.0068), X1, 0.001); S.add(cap(p + v3(0, 0.010, 0) + n * 0.004, p + v3(0, 0.027, 0) + n * 0.004, 0.0056, 0.0010), MET2, 0.001)
    S.plumes = P_ = []; rng = np.random.default_rng(3)
    for row in range(11): # camail doré
        y = 1.835 - row * 0.034; r = 0.098 + row * 0.0125; n = 17 + row * 3
        for q in range(n):
            a = (q + (row % 2) * 0.5) / n * TAU + rng.uniform(-0.06, 0.06); d = v3(math.sin(a) * (1.0 + row * 0.055), 0, math.cos(a) * 0.96); p = v3(0, y, -0.012) + d * r; s0, _ = S.snap(v3(p[0], 1.95, p[2]), (0, -1, 0)); p[1] = max(p[1], s0[1] + 0.012) if s0[1] > 1.40 else p[1]; nn = unit(d + v3(0, 0.35, 0)); t = unit(v3(0, -1, 0) + d * (0.25 + row * 0.055)); t = unit(t - nn * np.dot(t, nn) * 0.8); u = row / 10
            P_.append((p, frame((0, 0, 0), t, unit(nn + rng.normal(0, 0.10, 3))), 0.095 + 0.0085 * row + rng.uniform(-0.01, 0.02), rng.uniform(1.10, 1.45), lerp3(hx(0xffb21e), hx(0xe0480c), np.clip(u * 0.8 + rng.uniform(-0.15, 0.15), 0, 1)), lerp3(hx(0xffd45a), hx(0x8a1408), np.clip(u + rng.uniform(-0.2, 0.2), 0, 1))))
    S.faux = Q_ = []
    for i in range(19): # queue en faucille
        u = (i / 18) * 2 - 1; r2 = i % 3; a = u * 0.95; L = 0.78 + 0.16 * (r2 == 1) - 0.18 * abs(u) + rng.uniform(-0.04, 0.04); b = v3(u * 0.075, 1.075 + 0.02 * r2, -0.125 - 0.012 * r2); e = (1.5 + 0.3 * (r2 == 1) - 0.45 * abs(u)); d0 = v3(math.sin(a) * 0.62, e, -0.80); P0 = [b]; d = unit(d0)
        for k in range(10): d = unit(d + v3(math.sin(a) * 0.05, -0.215 - 0.03 * r2, -0.055)); P0.append(P0[-1] + d * L / 10)
        c1, c2 = [(0x0a5a4a, 0x0c2a5a), (0x123a8a, 0x0a6a5a), (0xb01a10, 0x5a0a0a), (0xe08a14, 0xa8300c)][(i * 7) % 4 if r2 != 1 else i % 2]; Q_.append((P0, 0.040 + 0.012 * (r2 == 1) + rng.uniform(-0.004, 0.004), hx(c1), hx(c2)))
def head_coq(S):
    S.add(cap((0, -0.12, -0.02), (0, 0.14, -0.012), 0.082, 0.078), FUR); S.add(ell((0, 0.205, -0.005), (0.096, 0.100, 0.108)), FUR, 0.02); S.add(ell((0, 0.205, 0.040), (0.092, 0.074, 0.074)), SKIN, 0.008); S.push(box((0, 0.2, 0.05), (0.12, 0.10, 0.10)), lambda x, y, z: noise(x, y, z, 90, 2) * F(0.0009), 0.01, [SKIN])
    for A_, R_ in (([(0, 0.196, 0.075), (0, 0.192, 0.130), (0, 0.172, 0.178), (0, 0.138, 0.208), (0, 0.112, 0.212)], (0.050, 0.041, 0.030, 0.014, 0.003)), ([(0, 0.140, 0.070), (0, 0.108, 0.120), (0, 0.088, 0.152), (0, 0.078, 0.172)], (0.038, 0.029, 0.019, 0.004))):
        for a, b, r, q in zip(A_[:-1], A_[1:], R_[:-1], R_[1:]): S.add(cap(a, b, r, q), BONE, 0.012)
    S.cut(cap((0, 0.134, 0.115), (0, 0.120, 0.215), 0.013, 0.020), 0.006, CRETE); S.cut(ell((0, 0.142, 0.115), (0.050, 0.012, 0.05), euler(0.55, 0, 0)), 0.004, CRETE); S.add(cap((0, 0.118, 0.095), (0, 0.112, 0.150), 0.015, 0.009), CRETE, 0.002)
    yeux(S, 0.056, 0.232, 0.076, 0.0335, X3, 0.40, (0, -0.05))
    for s in sg:
        S.cut(ell((s * 0.017, 0.206, 0.158), (0.0050, 0.0036, 0.010), euler(0.4, 0, 0)), 0.002, DARK); S.add(cap((s * 0.020, 0.248, 0.112), (s * 0.096, 0.282, 0.062), 0.0150, 0.0110), SKIN, 0.010); S.add(ell((s * 0.058, 0.210, 0.094), (0.032, 0.012, 0.020), euler(0, s * 0.4, s * 0.1)), SKIN, 0.008)
        fil(S, [(s * 0.022, 0.108, 0.105), (s * 0.030, 0.060, 0.118), (s * 0.028, 0.010, 0.116)], 0.0145, CRETE, 0.012, 0.027); S.add(ell((s * 0.097, 0.165, 0.018), (0.012, 0.031, 0.022)), WHT, 0.004); S.add(torus((s * 0.112, 0.128, 0.018), 0.019, 0.0036, euler(1.57, 0, 0)), MET); S.add(torus((s * 0.108, 0.150, 0.004), 0.010, 0.0024, euler(1.57, 0.4, 0)), MET)
    for i, (a, l) in enumerate(((1.02, 0.105), (0.66, 0.150), (0.30, 0.178), (-0.06, 0.182), (-0.42, 0.162), (-0.80, 0.128), (-1.18, 0.088))): # crête punk
        d = v3(0, math.cos(a), math.sin(a)); b = v3(0, 0.222, 0.002) + d * 0.070; e = b + d * (l + 0.035) + v3(0, 0, -0.030); m = (b + e) / 2 + d * 0.0; [S.add(ell(b + (e - b) * u, (0.0190 * (1.05 - u * 0.75), 0.040, 0.033 * (1.12 - u)), frame(e, b, (0, 0.2, 1))), CRETE, 0.014) for u in (0.12, 0.32, 0.52, 0.70, 0.86)]
    S.push(box((0, 0.36, 0), (0.05, 0.20, 0.25)), lambda x, y, z: noise(x, y, z, 70, 2) * F(0.0014), 0.01, [CRETE])

# ------------------------------------------------------------------ Grille-Pain
def grillepain(S, w, J):
    S.add(box((0, 1.385, 0), (0.178 * w, 0.158, 0.118), 0.050), CLOTH); S.save('coffre'); S.add(cyl((0, 1.55, 0), 0.075, 0.018, None, 0.006), MET, 0.004); anneaux(S, (0, 1.72, 0), (0, 1.56, 0), 6, 0.048, 0.011, LEA)
    for y, h in ((1.262, 0.0075), (1.500, 0.0075), (1.482, 0.003)): S.wrap(box((0, y, 0), (0.4, h, 0.3)), 0.0075, MET, 'coffre', 0.003)
    S.add(box((0, 1.378, 0.112), (0.118, 0.092, 0.014), 0.010), MET2, 0.002); S.cut(box((0, 1.378, 0.129), (0.110, 0.084, 0.004), 0.004), 0.001); g = v3(-0.050, 1.402, 0.130); S.add(torus(g, 0.042, 0.0070, euler(1.5708, 0, 0)), MET); S.add(cyl(g, 0.039, 0.0030, euler(1.5708, 0, 0)), GLOW); S.add(cap(g + v3(0.004, -0.010, 0.0045), g + v3(-0.022, 0.018, 0.0045), 0.0024, 0.0010), DARK); S.add(ball(g + v3(0.004, -0.010, 0.004), 0.0055), DARK)
    for x, y in ((0.030, 1.418), (0.078, 1.418)): S.add(cyl((x, y, 0.128), 0.0175, 0.0100, euler(1.5708, 0, 0), 0.003), MET, 0.001); S.cut(box((x, y + 0.008, 0.139), (0.0015, 0.007, 0.003)), 0.0005, DARK)
    for q in range(5): S.add(ball((-0.076 + q * 0.022, 1.330, 0.126), 0.0070), GLOW if q < 3 else DARK, 0.0)
    for q in range(6): S.cut(box((0.054, 1.375 - q * 0.0125, 0.126), (0.036, 0.0030, 0.008), 0.002), 0.001, DARK)
    for sx in sg:
        for sy in (1.292, 1.464): S.add(ball((sx * 0.106, sy, 0.126), 0.0052), MET, 0.001)
    anneaux(S, (0, 1.25, 0), (0, 1.075, 0), 7, 0.088, 0.0145, LEA); S.add(box((0, 1.020, 0), (0.138 * w, 0.056, 0.098), 0.034), CLOTH); S.wrap(box((0, 1.045, 0), (0.4, 0.010, 0.3)), 0.008, MET, None, 0.003); S.add(cyl((0, 1.030, 0.100), 0.024, 0.006, euler(1.5708, 0, 0), 0.002), MET); S.add(ell((0, 1.030, 0.106), (0.008, 0.014, 0.004)), GLOW)
    for j in J.values():
        s = j['s']; f = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); S.add(ball(j['S'], 0.064), MET, 0.004); S.add(ell(j['S'] + v3(s * 0.014, 0.020, 0), (0.082, 0.066, 0.084), euler(0, 0, -s * 0.45)) - box(j['S'] + v3(0, -0.085, 0), (0.2, 0.070, 0.2)), CLOTH, 0.0); S.wrap(box(j['S'] + v3(0, -0.012, 0), (0.12, 0.006, 0.12)), 0.004, MET, None, 0.002); anneaux(S, j['S'] + unit(j['E'] - j['S']) * 0.06, j['E'], 9, 0.037, 0.0085, LEA)
        S.add(ball(j['E'], 0.045), MET, 0.002); a, b = j['E'] + f * 0.045, j['W'] - f * 0.030; S.add(cap(a, b, 0.050, 0.041), CLOTH, 0.003); [S.add(cyl(a + (b - a) * u, 0.056 - 0.008 * u, 0.0065, T, 0.002), MET, 0.001) for u in (0.0, 0.5, 1.0)]; S.add(cyl(j['W'] - f * 0.012, 0.030, 0.018, T), LEA)
        for u in (0.22, 0.30, 0.38): c = a + (b - a) * u; S.add(box(c + T[:, 2] * 0.049, (0.016, 0.0045, 0.006), 0.002, T), DARK, 0.0005)
        t = unit(j['K'] - j['hip']); R = frame(j['K'], j['an'], (s * .35, 0, 1)); c = unit(j['an'] - j['K']); anneaux(S, j['hip'] + v3(0, 0.02, 0), j['K'], 11, 0.058, 0.0125, LEA, r1=0.048); S.add(ball(j['K'], 0.056), MET, 0.002); S.add(ell(j['K'] + R[:, 2] * 0.028, (0.050, 0.060, 0.036), R), CLOTH, 0.002)
        a, b = j['K'] + c * 0.060, j['an'] - c * 0.050; S.add(cap(a, b, 0.056, 0.064), CLOTH, 0.002); [S.add(cyl(a + (b - a) * u, r, 0.0080, R, 0.003), MET, 0.001) for u, r in ((0.0, 0.0600), (1.0, 0.0705))]; S.add(box((a + b) / 2 + R[:, 2] * 0.058, (0.018, 0.090, 0.008), 0.004, R), MET, 0.002); Y, L = pied(j) # fers à repasser
        S.add(ell(L(0, 0.0, 0.062), (0.078, 0.034, 0.185), Y) & slab(1, 0.0, 0.2), MET, 0.0); S.add(ell(L(0, 0.040, 0.030), (0.064, 0.050, 0.135), Y), CLOTH, 0.002); S.add(cap(j['an'], L(0, 0.05, -0.01), 0.040, 0.050), LEA, 0.006); fil(S, [L(0, 0.066, 0.115), L(0, 0.118, 0.115), L(0, 0.126, 0.060), L(0, 0.110, 0.020)], 0.0135, DARK, 0.004); S.add(cyl(L(0, 0.094, 0.062), 0.017, 0.008, Y, 0.002), MET); S.add(ball(L(0.0, 0.050, 0.152), 0.008), GLOW)
def head_grillepain(S):
    c = (0, 0.182, 0.0); S.add(box(c, (0.190, 0.126, 0.112), 0.058), MET); S.add(box((0, 0.066, 0), (0.176, 0.020, 0.100), 0.016), DARK, 0.003); S.wrap(box((0, 0.092, 0), (0.4, 0.004, 0.3)), 0.004, CLOTH); S.wrap(box((0, 0.262, 0), (0.4, 0.0035, 0.3)), 0.004, CLOTH); S.save('t'); anneaux(S, (0, 0.06, 0), (0, -0.12, 0), 6, 0.050, 0.011, LEA)
    for z in (-0.040, 0.040):
        S.add(box((0, 0.300, z), (0.140, 0.010, 0.026), 0.006), DARK, 0.002); S.cut(box((0, 0.300, z), (0.128, 0.100, 0.0150), 0.004), 0.001, DARK)
        for q in range(7): S.add(cap((-0.118, 0.215 + q * 0.0125, z - 0.011), (0.118, 0.215 + q * 0.0125, z - 0.011), 0.0024), GLOW); S.add(cap((-0.118, 0.215 + q * 0.0125, z + 0.011), (0.118, 0.215 + q * 0.0125, z + 0.011), 0.0024), GLOW)
    for s in sg:
        e = v3(s * 0.074, 0.205, 0.108); S.add(cyl(e, 0.049, 0.012, euler(1.5708, 0, 0), 0.004), DARK, 0.002); S.add(torus(e + v3(0, 0, 0.012), 0.043, 0.0070, euler(1.5708, 0, 0)), MET); S.add(ell(e + v3(0, 0, 0.004), (0.040, 0.040, 0.020)), GLOW); S.add(ell(e + v3(-s * 0.008, -0.004, 0.020), (0.0125, 0.0150, 0.008)), DARK); S.add(ell(e + v3(0, 0.022, 0.012), (0.050, 0.028, 0.021), euler(0, 0, s * 0.30)) - box(e + v3(0, -0.018, 0.02), (0.09, 0.024, 0.05), 0, euler(0, 0, s * 0.30)), CLOTH, 0.0)
    S.add(box((0, 0.112, 0.104), (0.104, 0.030, 0.016), 0.014), DARK, 0.002) # sourire en grille
    for q in range(-5, 6): S.add(box((q * 0.0175, 0.112 + abs(q) * 0.0012, 0.117), (0.0066, 0.0200 - abs(q) * 0.0012, 0.0050), 0.0022), WHT, 0.0)
    S.cut(box((0, 0.112, 0.124), (0.11, 0.0018, 0.006)), 0.0006, DARK); S.cut(box((0.192, 0.190, 0.0), (0.020, 0.070, 0.0065)), 0.001, DARK); S.add(box((0.206, 0.232, 0.0), (0.020, 0.012, 0.026), 0.007), DARK, 0.001); S.add(cyl((0.192, 0.112, 0.044), 0.020, 0.010, euler(0, 0, 1.5708), 0.003), CLOTH, 0.001); S.add(cyl((-0.194, 0.182, 0), 0.036, 0.008, euler(0, 0, 1.5708), 0.003), DARK, 0.002); [S.cut(cyl((-0.203, 0.182, 0), r, 0.004, euler(0, 0, 1.5708)) - cyl((-0.203, 0.182, 0), r - 0.004, 0.02, euler(0, 0, 1.5708)), 0.0005) for r in (0.030, 0.020, 0.010)]
    fil(S, [(0.06, 0.080, -0.105), (0.075, 0.060, -0.150), (0.055, 0.020, -0.185), (0.010, 0.030, -0.200), (-0.030, 0.075, -0.190)], 0.0095, LEA, 0.002, n=7); S.add(box((-0.045, 0.092, -0.186), (0.022, 0.016, 0.014), 0.006, euler(0, 0, 0.8)), LEA, 0.002); [S.add(cap((-0.060, 0.100 + q * 0.008, -0.186 + q * 0.006), (-0.082, 0.122 + q * 0.008, -0.186 + q * 0.006), 0.0036), MET) for q in sg]
def tartine():
    """La tranche qui saute sur le temps, avec sa tête de mort grillée."""
    S = Sculpt((-0.16, -0.14, -0.04), (0.16, 0.15, 0.04), 0.0022); sh = (box((0, -0.010, 0), (0.108, 0.098, 0.0135), 0.013) | ell((-0.060, 0.082, 0), (0.062, 0.045, 0.40)) & slab(2, -0.0135, 0.0135)) | ell((0.060, 0.082, 0), (0.062, 0.045, 0.40)) & slab(2, -0.0135, 0.0135); S.add(sh, 1, 0.0); S.push(box((0, 0, 0), (0.2, 0.2, 0.05)), lambda x, y, z: noise(x, y, z, 60, 2) * F(0.0012), 0.01)
    def t(v, m, col, orm):
        x, y, z = v.T; f = np.abs(z) > 0.0085; d = np.maximum(np.abs(x) / 0.112, np.abs(y + 0.0) / 0.112); n = noise(x, y, z, 24, 3); mie = lerp3(hx(0xf2cf8a), hx(0xc0762a), np.clip(0.35 + n * 0.35, 0, 1)[:, None]); q = f & (d < 0.90); col[q] = mie[q]; r = np.hypot(x, (y - 0.018) * 1.05); k = (r < 0.058) | ((np.abs(x) < 0.030) & (y < -0.020) & (y > -0.062)); k &= ~((np.hypot(np.abs(x) - 0.024, y - 0.012) < 0.016) | ((np.hypot(x, y + 0.018) < 0.008)) | ((np.abs(np.abs(x) - 0.010) < 0.0025) & (y < -0.036))); col[q & k] = hx(0x4a200a)
    M_ = S.mesh(); c, o, g = shade(M_, {1: Mat(0x7a3a12, 0x5a260a, g=0.12, grain=0.4, scale=200)}, t); hi = mesh('th', M_['v'], M_['q'], c, o, g); lo = reduce(hi, 420, 'toast'); unwrap(lo, 62, 0.01); return lo, hi

# ------------------------------------------------------------------ Papy Décibel
def papy(S, w, J):
    anatomy(S, w, J, 0.84, 0.0, 0.040); S.add(ell((0, 1.19, 0.055), (0.115, 0.115, 0.075)), SKIN, 0.04); S.save('corps')
    S.wrap(box((0, 1.27, 0), (0.17, 0.225, 0.3)) - ell((0, 1.56, 0.10), (0.085, 0.13, 0.12)), 0.0065, CLOTH2, 'corps', 0.005); S.push(box((0, 1.2, 0), (0.2, 0.16, 0.25)), folds((0, 1.02, 0), (0, 1.42, 0), 5, 0.004, 2), 0.03, [CLOTH2])
    for j in J.values():
        s = j['s']; c = unit(j['an'] - j['K']); S.wrap(cap(j['hip'] + v3(0, 0.04, 0), j['hip'] + (j['K'] - j['hip']) * 0.40, 0.16, 0.15) | box((0, 1.03, 0), (0.3, 0.075, 0.2)), 0.017, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.16), folds(j['hip'], j['K'], 9, 0.006, s), 0.02, [PANT]); S.wrap(cap(j['K'] + c * 0.22, j['an'], 0.11), 0.0085, LEA, 'corps', 0.004, 0.0); S.push(cap(j['K'] + c * 0.18, j['an'], 0.10), folds(j['K'], j['an'], 14, 0.0045, s), 0.02, [LEA]); Y, L = pied(j)
        S.add(ell(L(0, 0.050, 0.060), (0.064, 0.055, 0.130), Y), FUR2, 0.01); S.add(ell(L(0, 0.052, -0.045), (0.052, 0.048, 0.055), Y), FUR2, 0.02); S.cut(slab(1, -0.2, 0.004)); S.add(ball(L(0, 0.062, 0.178), 0.0135), X1, 0.002) # pantoufles lapin
        for q in sg: S.add(ell(L(q * 0.026, 0.092, 0.140), (0.0105, 0.0115, 0.008), Y), DARK, 0.0); S.add(cap(L(q * 0.022, 0.095, 0.085), L(q * 0.046, 0.158, 0.022), 0.0150, 0.0115), FUR2, 0.006); S.add(ell(L(q * 0.036, 0.133, 0.056), (0.0062, 0.032, 0.006), Y @ euler(-0.8, 0, -q * 0.3)), X1, 0.002)
    op = fn(lambda x, y, z: (F(0.092) + np.clip(y - F(1.10), 0, 1) * F(0.05) - np.abs(x)) * F(0.9) - (z < 0) * F(9), (-0.5, 0.9, -0.5), (0.5, 1.8, 0.5)); S.wrap(box((0, 1.33, 0), (0.25 * w + 0.03, 0.27, 0.3), 0.05) & op, 0.020, CLOTH, 'corps', 0.006, 0.0); tails(S, w * 1.10, CLOTH, CLOTH2, 1.12, 0.30, 0.16, 0.0, 0.013, 1.1, 0.075, 0.0)
    for j in J.values():
        s = j['s']; f = unit(j['W'] - j['E']); e = j['E'] + (j['W'] - j['E']) * 0.70; S.wrap(cap(j['S'] + v3(-s * 0.02, 0.03, 0), j['E'], 0.13, 0.13) | cap(j['E'], e, 0.13, 0.14), 0.024, CLOTH, 'corps', 0.005, 0.02); S.add(cap(j['E'], e, 0.060, 0.074), CLOTH, 0.02); S.push(cap(j['S'], j['E'], 0.13), folds(j['S'], j['E'], 5, 0.008, s), 0.03, [CLOTH]); S.push(cap(j['E'], e, 0.12), folds(j['E'], e, 5, 0.007, s + 3), 0.02, [CLOTH]); S.add(torus(e, 0.066, 0.020, frame(j['E'], j['W'], (0, 0, 1))), FUR, 0.006)
        fil(S, [(s * 0.104, 1.115, 0.118), (s * 0.108, 1.24, 0.128), (s * 0.112, 1.37, 0.122), (s * 0.106, 1.49, 0.098), (s * 0.092, 1.575, 0.048), (s * 0.052, 1.605, -0.045), (0, 1.612, -0.072)], 0.025, FUR, 0.004, 0.030, 6); fil(S, [(s * 0.118, 1.10, 0.098), (s * 0.150, 0.92, 0.105), (s * 0.182, 0.70, 0.090), (s * 0.215, 0.50, 0.070), (s * 0.235, 0.34, 0.050)], 0.022, FUR, 0.004, None, 6)
    pts = [S.snap(v3(0, 1.115, 0) + v3(math.sin(a), 0, math.cos(a)) * 0.35, -v3(math.sin(a), 0, math.cos(a)))[0] for a in np.linspace(0.42, TAU - 0.42, 34)]; S.tube(pts, 0.0125, X2, 0.003); a, b = pts[0], pts[-1]; fil(S, [a, (0.05, 1.112, 0.158), (0.0, 1.105, 0.170), (-0.05, 1.112, 0.158), b], 0.0115, X2, 0.002); S.add(ball((0.0, 1.103, 0.172), 0.020), X2, 0.006)
    for s, l in ((-1, 0.20), (1, 0.26)): fil(S, [(0, 1.10, 0.176), (s * 0.028, 1.06, 0.186), (s * 0.042, 1.10 - l * 0.6, 0.176), (s * 0.044, 1.10 - l, 0.168)], 0.0095, X2, 0.002); S.add(cap((s * 0.044, 1.10 - l, 0.168), (s * 0.046, 1.06 - l, 0.166), 0.0125, 0.019), X2, 0.003)
    fil(S, [(-0.068, 1.565, 0.050), (-0.055, 1.48, 0.090), (0, 1.405, 0.118), (0.055, 1.48, 0.090), (0.068, 1.565, 0.050)], 0.0035, MET, n=8); S.add(cyl((0, 1.392, 0.124), 0.026, 0.004, euler(1.40, 0, 0), 0.001), MET, 0.001); S.cut(cap((-0.012, 1.388, 0.132), (0.012, 1.396, 0.132), 0.0025), 0.001, DARK)
def head_papy(S):
    skull(S, 1, 0.94); S.add(ell((0, 0.236, -0.020), (0.086, 0.082, 0.104)), SKIN, 0.03); S.save('peau'); S.wrap((ell((0, 0.175, -0.04), (0.13, 0.070, 0.115)) - box((0, 0.17, 0.10), (0.2, 0.12, 0.092), 0.02)), 0.013, HAIR, 'peau', 0.008); S.push(ell((0, 0.17, -0.03), (0.14, 0.10, 0.15)), grooves(30, 0.004), 0.01, [HAIR]); beard(S)
    S.add(ell((0, 0.150, 0.118), (0.0225, 0.0235, 0.024)), SKIN, 0.010); [S.add(ell((s * 0.020, 0.146, 0.108), (0.012, 0.011, 0.014)), SKIN, 0.006) for s in sg]; yeux(S, 0.0355, 0.186, 0.082, 0.0185, X3, 0.34, (0.0, 0.0))
    for s in sg:
        S.add(ell((s * 0.036, 0.172, 0.092), (0.021, 0.0068, 0.013), euler(0, 0, s * -0.1)), SKIN, 0.006); fil(S, [(s * 0.012, 0.212, 0.106), (s * 0.036, 0.232, 0.104), (s * 0.066, 0.222, 0.086), (s * 0.092, 0.200, 0.074)], 0.0125, HAIR, 0.004, 0.0035); S.add(ell((s * 0.093, 0.165, -0.010), (0.010, 0.040, 0.025), euler(0.15, s * 0.5, 0)), SKIN, 0.008); [S.cut(cap((s * 0.020, 0.262 + q * 0.012, 0.086 - q * 0.007), (s * 0.052, 0.258 + q * 0.013, 0.074 - q * 0.007), 0.0016), 0.003) for q in range(3)]
    S.add(cap((0.097, 0.165, 0.004), (0.122, 0.160, 0.006), 0.0095), DARK, 0.001); S.add(cap((0.122, 0.160, 0.006), (0.137, 0.157, 0.007), 0.0065), MET, 0.001); fil(S, [(0.136, 0.157, 0.007), (0.150, 0.110, 0.012), (0.128, 0.030, 0.000), (0.105, -0.060, -0.010), (0.085, -0.130, -0.03)], 0.0046, DARK, 0.001, n=7)

# ------------------------------------------------------------------ Pieuvra
def pieuvra(S, w, J):
    anatomy(S, w, J, 0.80, 0.0)
    for s in sg: S.add(ell((s * 0.062, 1.420, 0.062), (0.060, 0.058, 0.056)), SKIN, 0.016); S.add(ell((s * 0.092, 0.985, -0.010), (0.078, 0.115, 0.092)), SKIN, 0.04)
    S.save('corps'); S.wrap(box((0, 1.20, 0), (0.146, 0.265, 0.3)) - ell((0, 1.500, 0.14), (0.062, 0.082, 0.14)), 0.0085, CLOTH, 'corps', 0.005); tails(S, w * 1.02, CLOTH, CLOTH2, 1.09, 0.13, 0.17, 0.0, 0.011, 0.7, 0.045, 0.012)
    def jupe(x, y, z): k = np.clip((F(1.04) - y) / F(0.30), 0, 1.1); r = np.sqrt((x / F(0.158 * w)) ** 2 + ((z + F(0.004)) / F(0.128)) ** 2); d = np.abs((r - F(1.06) - k * F(0.42)) * F(0.14) - np.sin(np.arctan2(x, z) * 9) * k * F(0.008)) - F(0.0095); return np.maximum(np.maximum(d, np.maximum(y - F(1.05), F(0.76) + x * F(0.55) - y)), F(-0.03) - z)
    S.add(fn(jupe, (-0.36, 0.55, -0.04), (0.36, 1.06, 0.36)), CLOTH, 0.004); belt(S, 1.095, 0.016, 0.012, X1, 0.0, None, MET, 0.0)
    for q in range(9): a = (q / 9) * TAU; p, n = sur(S, math.sin(a) * 0.026, 1.095 + math.cos(a) * 0.026); S.add(ell(p, (0.011, 0.011, 0.007)), WHT if q % 2 else MET, 0.001)
    p, n = sur(S, 0, 1.095); S.add(ell(p, (0.017, 0.017, 0.011)), GLOW)
    for j in J.values():
        s = j['s']; f = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); a = j['S'] + (j['E'] - j['S']) * 0.52; S.wrap(cap(a, j['E'], 0.10) | cap(j['E'], j['W'] + f * 0.02, 0.10), 0.0055, X1, 'corps', 0.003); R2 = frame(j['S'], j['E'], (0, 0, 1)); S.wrap(cyl(a, 0.12, 0.010, R2), 0.010, MET, None, 0.003); [S.add(ball(S.snap(a + (R2[:, 0] * math.cos(b) + R2[:, 2] * math.sin(b)) * 0.15, -(R2[:, 0] * math.cos(b) + R2[:, 2] * math.sin(b)))[0], 0.0085), WHT, 0.001) for b in np.linspace(0, TAU, 13)[:-1]]
        for q in range(6): # ventouses le long de l'avant-bras
            for z in sg: c = j['E'] + f * (0.045 + q * 0.040); d = unit(T[:, 0] * s + T[:, 2] * z * 0.45); p, n = S.snap(c + d * 0.13, -d); r = 0.0125 - q * 0.0008; S.add(torus(p + n * 0.001, r, 0.0046, frame(n, (0, 0, 0), (0.31, 0.2, 0.93))), X2, 0.002); S.cut(ell(p + n * 0.003, (r * 0.7, r * 0.7, r * 0.7)), 0.002, CRETE)
        boots(S, j, 0.40, BOOT, 0, MET); Y, L = pied(j); S.add(box(L(0, 0.014, 0.085), (0.050, 0.034, 0.090), 0.014, Y), X2, 0.004); S.add(cap(L(0, 0.05, -0.045), L(0, -0.005, -0.060), 0.032, 0.022), X2, 0.004); S.cut(slab(1, -0.3, -0.012)); fil(S, [L(0, 0.13, 0.036), L(0, 0.20, 0.046), L(0, 0.30, 0.052)], 0.0045, MET, 0.001)
        fil(S, [(s * 0.040, 1.468, 0.108), (s * 0.075, 1.530, 0.075), (s * 0.110, 1.590, 0.010)], 0.0095, CLOTH, 0.003)
    for a in np.linspace(0, TAU, 27)[:-1]: d = v3(math.sin(a), 0, math.cos(a)); p, n = S.snap(v3(0, 1.600 - 0.028 * (1 + math.cos(a)) * 0.6, -0.012) + d * 0.2, -d); S.add(ball(p + n * 0.004, 0.0105), WHT, 0.001)
def head_pieuvra(S):
    S.add(ell((0, 0.155, 0.008), (0.090, 0.108, 0.092)), SKIN); S.add(cap((0, -0.10, -0.02), (0, 0.10, -0.012), 0.052, 0.050), SKIN, 0.03); S.add(ell((0, 0.300, -0.040), (0.142, 0.150, 0.150), euler(-0.35, 0, 0)), SKIN, 0.05); S.add(ell((0, 0.430, -0.115), (0.128, 0.150, 0.132), euler(-0.6, 0, 0)), SKIN, 0.06); S.add(ell((0, 0.070, 0.055), (0.036, 0.024, 0.030)), SKIN, 0.03)
    S.push(ell((0, 0.36, -0.08), (0.17, 0.26, 0.24)), lambda x, y, z: noise(x, y, z, 15, 2) * F(0.0035) + np.clip(noise(x + 3, y, z, 42, 1) - F(0.9), 0, 1) * F(0.004), 0.03, [SKIN]); yeux(S, 0.049, 0.182, 0.070, 0.034, X3, 0.30, (0, -0.02), (0.36, 0.15)); S.add(ell((0, 0.140, 0.100), (0.0125, 0.0105, 0.012)), SKIN, 0.012)
    for s in sg:
        S.add(ell((s * 0.051, 0.198, 0.074), (0.0400, 0.0255, 0.0350), euler(0.25, 0, s * 0.18)) - box((s * 0.051, 0.168, 0.09), (0.06, 0.022, 0.06), 0, euler(0, 0, s * 0.18)), CLOTH2, 0.0); S.add(ell((s * 0.047, 0.160, 0.082), (0.034, 0.0100, 0.022), euler(0, 0, s * 0.1)), SKIN, 0.006); fil(S, [(s * 0.016, 0.226, 0.100), (s * 0.052, 0.250, 0.094), (s * 0.096, 0.236, 0.060)], 0.0044, CRETE, 0.002, 0.0015)
        for q in range(6): a = v3(s * (0.026 + q * 0.0125), 0.189 + q * 0.0022, 0.104 - q * q * 0.0011); S.add(cap(a, a + v3(s * (0.002 + q * 0.0055), 0.021 - q * 0.0012, 0.021 - q * 0.0028), 0.0026, 0.0008), DARK, 0.001)
        S.add(ell((s * 0.0125, 0.0985, 0.0985), (0.0200, 0.0085, 0.0125), euler(0, 0, -s * 0.22)), CRETE, 0.006); fil(S, [(s * 0.090, 0.150, 0.0), (s * 0.128, 0.156, -0.012), (s * 0.158, 0.176, -0.028)], 0.024, SKIN, 0.02, 0.019); S.cut(ell((s * 0.168, 0.184, -0.034), (0.016, 0.018, 0.018)), 0.006, CRETE)
        S.add(torus((s * 0.138, 0.104, -0.010), 0.024, 0.0040, euler(1.57, 0.2, 0)), MET); [S.add(ball((s * 0.138, 0.074 - q * 0.019, -0.010), 0.0088 - q * 0.001), WHT if q % 2 else MET) for q in range(3)]; S.add(ell((s * 0.056, 0.128, 0.076), (0.020, 0.012, 0.016)), SKIN, 0.012)
    S.add(ell((0, 0.082, 0.0965), (0.0285, 0.0120, 0.0145)), CRETE, 0.006); S.cut(ell((0, 0.0905, 0.114), (0.024, 0.0034, 0.012)), 0.003, DARK); S.add(box((0, 0.0915, 0.1005), (0.018, 0.0030, 0.004), 0.002), WHT, 0.0); S.add(ball((0.040, 0.104, 0.086), 0.0030), DARK)

# ------------------------------------------------------------------ Brushing, le yéti
def brushing(S, w, J):
    anatomy(S, w, J, 1.24, 0.0, 0.040); S.push(box((0, 1.25, 0), (0.5, 0.5, 0.4)), lambda x, y, z: noise(x, y, z, 9, 3) * F(0.006), 0.05, [SKIN]); S.wrap(box((0, 1.55, 0), (0.8, 0.47, 0.6)), 0.014, FUR, 'corps', 0.01)
    for s in sg: S.add(ell((s * 0.090, 1.440, 0.080), (0.105, 0.080, 0.062)), FUR, 0.03)
    S.save('poil'); op = fn(lambda x, y, z: (F(0.088) + np.clip(y - F(1.12), 0, 1) * F(0.13) - np.abs(x)) * F(0.9) - (z < 0) * F(9), (-0.6, 0.9, -0.6), (0.6, 1.8, 0.6)); em = [cap(j['S'] + v3(j['s'] * 0.040, 0.02, 0), j['E'], 0.135) for j in J.values()]; S.wrap(((box((0, 1.325, 0), (0.24 * w, 0.255, 0.35), 0.05) & op) - em[0]) - em[1], 0.017, CLOTH, 'poil', 0.006, 0.0)
    for j in J.values():
        s, K, an, hip = j['s'], j['K'], j['an'], j['hip']; ax = unit(an - K); R = frame(K, an, (s * .35, 0, 1)); fil(S, [(s * 0.098, 1.10, 0.165), (s * 0.106, 1.22, 0.172), (s * 0.128, 1.38, 0.168), (s * 0.150, 1.50, 0.120), (s * 0.132, 1.60, 0.030)], 0.0095, MET, 0.003, None, 7)
        S.wrap(cap(hip, K, 0.18, 0.13) | box((0, 1.01, 0), (0.4, 0.085, 0.3)), 0.012, PANT, 'corps', 0.004); S.add(cap(hip, K, 0.110, 0.074), PANT, 0.02); e = an + v3(0, 0.0, 0) - ax * 0.005; S.add(cyl((K + ax * 0.02 + e) / 2, 0.076, np.linalg.norm(e - K) / 2, R @ euler(math.pi, 0, 0), 0.006, 0.150), PANT, 0.02); S.push(cap(hip, e, 0.20), lambda x, y, z: np.sin(np.arctan2(x - F(an[0]), z - F(an[2])) * 9) * np.clip((F(0.55) - y) * 2, 0, 1) * F(0.008), 0.03, [PANT]); S.push(cap(hip, K, 0.16), folds(hip, K, 5, 0.006, s), 0.02, [PANT])
        for q in range(9): p, n = S.snap(hip + (K - hip) * (0.1 + q * 0.11) + v3(s * 0.35, 0, 0), (-s, 0, 0)); S.add(ell(p, (0.008, 0.012, 0.012)), MET, 0.001)
        for q in range(8): p, n = S.snap(K + (e - K) * (0.08 + q * 0.115) + v3(s * 0.35, 0, 0), (-s, 0, 0)); S.add(ell(p, (0.008, 0.012, 0.012)), MET, 0.001)
        Y, L = pied(j); S.add(ell(L(0, 0.070, 0.105), (0.072, 0.050, 0.120), Y), BOOT, 0.01); S.add(box(L(0, 0.018, 0.085), (0.076, 0.040, 0.140), 0.016, Y), X2, 0.0); S.cut(slab(1, -0.3, -0.018)); [S.add(box(L(0, y, 0.085), (0.079, 0.0045, 0.143), 0.004, Y), MET, 0.001) for y in (0.006, 0.030)]
        for q in range(5): a = q / 5 * TAU; S.add(cap(L(0, 0.112, 0.130), L(math.sin(a) * 0.030, 0.104 + math.cos(a) * 0.012, 0.142 + math.cos(a) * 0.026), 0.0100, 0.0020), MET, 0.003)
    belt(S, 1.070, 0.036, 0.018, LEA, 0.0, None, MET, 0.0); p, n = sur(S, 0, 1.07); S.add(ell(p, (0.062, 0.046, 0.013)), MET, 0.002); [S.add(cap(p + v3(0, 0, 0.010), p + v3(math.sin(a) * 0.038, math.cos(a) * 0.034, 0.009), 0.0085, 0.0015), X2, 0.002) for a in np.linspace(0, TAU, 6)[:-1]]
    ch = [(-0.125, 1.600, 0.055), (-0.115, 1.50, 0.140), (-0.060, 1.385, 0.182), (0, 1.345, 0.186), (0.060, 1.385, 0.182), (0.115, 1.50, 0.140), (0.125, 1.600, 0.055)]; P0 = cr(ch, 6)
    for i, (a, b) in enumerate(zip(P0[:-1], P0[1:])): c = (a + b) / 2; n = S.grad(c, 'poil'); q, _ = S.snap(c + n * 0.10, -n, 'poil'); T = frame(b, a, n); S.add(torus(q + n * 0.012, 0.0145, 0.0048, T @ euler(1.5708, 0, 0) if i % 2 else T @ euler(0, 0, 1.5708)), MET, 0.0)
    b = sur(S, 0, 1.275, 'poil')[0] + v3(0, 0, 0.040); S.add(ball(b, 0.050), X1, 0.0); S.add(cyl(b + v3(0, 0.053, 0), 0.014, 0.007, None, 0.002), MET); S.push(ball(b, 0.06), lambda x, y, z: (lambda la, lo: F(-0.0016) * ((np.abs(np.mod(la, 1) - F(0.5)) > F(0.42)) | (np.abs(np.mod(lo, 1) - F(0.5)) > F(0.42))))(np.arcsin(np.clip((y - F(b[1])) / F(0.05), -1, 1)) * F(3.6), np.arctan2(x - F(b[0]), z - F(b[2])) * F(3.2)), 0.004, [X1])
def head_brushing(S):
    S.add(ell((0, 0.185, -0.015), (0.152, 0.165, 0.140)), FUR); S.add(cap((0, -0.12, -0.02), (0, 0.10, -0.015), 0.115, 0.115), FUR, 0.04); [S.add(ell((s * 0.120, 0.110, 0.040), (0.060, 0.085, 0.060)), FUR, 0.03) for s in sg]; S.push(box((0, 0.18, 0), (0.25, 0.30, 0.25)), lambda x, y, z: noise(x, y, z, 13, 3) * F(0.005), 0.05, [FUR])
    S.add(ell((0, 0.168, 0.082), (0.104, 0.092, 0.060)), SKIN, 0.008); S.add(ell((0, 0.095, 0.102), (0.082, 0.052, 0.050)), SKIN, 0.03); S.save('peau'); yeux(S, 0.040, 0.198, 0.122, 0.0225, X3, 0.36, (0, -0.03)); S.add(cap((-0.074, 0.232, 0.118), (0.074, 0.232, 0.118), 0.0195), SKIN, 0.016); S.add(ell((0, 0.158, 0.146), (0.034, 0.020, 0.018)), SKIN, 0.012); [S.cut(ell((s * 0.014, 0.153, 0.164), (0.0075, 0.0055, 0.008)), 0.003, DARK) for s in sg]
    S.cut(ell((0, 0.100, 0.150), (0.066, 0.021, 0.030)), 0.006, CRETE) # large sourire
    for q in range(-4, 5): S.add(box((q * 0.0132, 0.110 - abs(q) * 0.0008, 0.142 - q * q * 0.0011), (0.0060, 0.0095, 0.0055), 0.0025), WHT, 0.001)
    for s in sg:
        S.add(cap((s * 0.040, 0.080, 0.142), (s * 0.044, 0.122, 0.160), 0.0105, 0.0022), BONE, 0.002); S.add(cap((s * 0.018, 0.236, 0.140), (s * 0.078, 0.254, 0.104), 0.0130, 0.0070), HAIR, 0.004); S.add(ell((s * 0.158, 0.185, -0.005), (0.018, 0.038, 0.030), euler(0, s * 0.5, 0)), SKIN, 0.006); S.add(torus((s * 0.176, 0.150, 0.0), 0.017, 0.0036, euler(1.57, 0, 0)), MET)
        fil(S, [(s * 0.118, 0.250, 0.055), (s * 0.128, 0.170, 0.066), (s * 0.108, 0.098, 0.082)], 0.026, HAIR, 0.008, 0.015)
    for (a, b, r, q) in (((0, 0.300, 0.060), (0, 0.365, 0.150), 0.085, 0.080), ((0, 0.365, 0.150), (0, 0.440, 0.140), 0.080, 0.084), ((0, 0.440, 0.140), (0, 0.440, 0.030), 0.084, 0.090), ((0, 0.440, 0.030), (0, 0.360, -0.080), 0.090, 0.088), ((0, 0.360, -0.080), (0, 0.240, -0.130), 0.088, 0.070), ((0, 0.240, -0.130), (0, 0.130, -0.140), 0.070, 0.040)): S.add(cap(a, b, r, q), HAIR, 0.03) # banane laquée
    S.add(ell((0, 0.330, 0.02), (0.140, 0.085, 0.115)), HAIR, 0.04); S.push(box((0, 0.33, 0), (0.22, 0.25, 0.28)), lambda x, y, z: (np.sin(x * F(210) + np.sin(y * 14 + z * 11) * F(2.2)) * F(0.0034) + np.sin(x * F(95) + z * 9) * F(0.0035)), 0.02, [HAIR])

# ------------------------------------------------------------------ motifs peints
def leopard(v, m, col, orm):
    x, y, z = v.T; q = m == CLOTH; P = v[q] * [1, 1.0, 1]; g = np.random.default_rng(8); C = g.uniform([-0.6, 0.2, -0.5], [0.6, 1.7, 0.4], (17000, 3)); T = cKDTree(C); d, i = T.query(P, k=2); r = 0.012 + 0.008 * np.random.default_rng(1).uniform(size=len(C))[i[:, 0]]; k = noise(*(P * 1.0).T, 60, 2) * 0.004; e = d[:, 0] + k; an = np.sin(np.arctan2(P[:, 1] - C[i[:, 0], 1], P[:, 0] + P[:, 2] - C[i[:, 0], 0] - C[i[:, 0], 2]) * 2 + i[:, 0]) > -0.55; c = np.tile(hx(0xd8963a), (len(P), 1)); c = c * (0.92 + 0.10 * noise(*P.T, 30, 2)[:, None]); c[e < r] = hx(0x9a5a1c); c[(np.abs(e - r) < 0.0042) & an] = hx(0x1a0e08); col[q] = c
    q = m == PANT; P = v[q]; u, w = P[:, 0] + P[:, 2] * np.sign(P[:, 0]) * 0.7, P[:, 1]; a, b = np.mod(u / 0.042 + np.floor(w / 0.040) * 0.5, 1) - 0.5, np.mod(w / 0.040, 1) - 0.5; a, b = a * 2.6, b * 2.6 + 0.15; h = (a * a + b * b - 0.55) ** 3 - a * a * b ** 3 * 1.4; c = np.tile(hx(0xf4efe8), (len(P), 1)); c[h < 0] = hx(0xd8142a); col[q] = c
    q = (m == LEA) & (np.abs(y - 0.245) < 0.022) & (np.abs(np.abs(y - 0.245) - 0.012) < 0.006); col[q] = hx(0xc01c22); q = m == SKIN; n = noise(x, y, z, 46, 1); k = np.clip(n - 1.6, 0, 1)[:, None] * q[:, None]; col[:] = col * (1 - k) + hx(0x8a5236) * k
def paillettes(v, m, col, orm):
    x, y, z = v.T; q = m == CLOTH; an = np.arctan2(x, z) * np.hypot(x, z) if False else np.where(np.abs(x) > np.abs(z), z, x); s = 0.0105; j = np.floor(y / (s * 0.8)); u = an / s + np.mod(j, 2) * 0.5; i = np.floor(u); a, b = u - i - 0.5, y / (s * 0.8) - j - 0.5; h = np.mod(np.sin(i * 12.99 + j * 78.23) * 4373.5, 1); r = np.hypot(a, b); c = lerp3(hx(0x0a6a5e), hx(0x3af0c0), (h ** 2)[:, None]); c = np.where((h > 0.93)[:, None], hx(0xeafff6), c) * np.where(r < 0.46, 1.0, 0.35)[:, None]; col[q] = c[q]; orm[q, 0] = np.where(r < 0.46, 0.80 + 0.18 * h, 0.4)[q]; orm[q, 1] = 0.75
    q = m == SKIN; t = np.clip((y - 1.80) / 0.35, 0, 1)[:, None]; c = lerp3(col, hx(0x6a1ab0), t * 0.75); P = v[q]; g = np.random.default_rng(5); C = g.uniform([-0.6, 0.5, -0.4], [0.6, 2.3, 0.4], (2600, 3)); d, i = cKDTree(C).query(P); rr = 0.010 + 0.012 * g.uniform(size=len(C))[i]; k = step(0.002, -0.002, d - rr)[:, None] * np.where(P[:, 1:2] > 1.82, 0.8, 0.28); cc = c[q]; cc = cc * (1 - k) + hx(0xff7ac8) * k; ring = (np.abs(d - rr) < 0.0025)[:, None] * k; cc = cc * (1 - ring * 0.6) + hx(0x3a0a6a) * ring * 0.6; col[q] = cc
def satin(v, m, col, orm): x, y, z = v.T; q = m == FUR; n = noise(x, y, z, 5, 2); t = np.clip(0.45 + n * 0.35 + (y - 1.3) * 0.3, 0, 1)[:, None]; c = lerp3(hx(0x8ad8ea), hx(0xf6fbff), t); col[q] = c[q] * 0.95; q = m == HAIR; k = np.clip((y - 1.90) / 0.22, 0, 1)[:, None]; c = lerp3(hx(0xe0187a), hx(0xffa01e), k); col[q] = (c * (0.80 + 0.30 * np.abs(np.sin(x * 105 + np.sin(y * 14 + z * 11) * 1.1)))[:, None])[q]
def poulet(v, m, col, orm): x, y, z = v.T; q = m == FUR; n = noise(x, y, z, 14, 3); c = lerp3(hx(0x7a2a0c), hx(0xf08a18), np.clip(0.4 + n * 0.35 + (y - 1.0) * 0.6, 0, 1)[:, None]); col[q] = c[q]

# ------------------------------------------------------------------ fiches
lerp3 = lambda a, b, t: a * (1 - t) + b * t
lea = lambda c, c2, wc, g=0.55: Mat(c, c2, g=g, grain=0.20, scale=170, wear=0.55, wc=wc, dirt=0.55, vary=0.7, gv=0.16); clo = lambda c, c2, g=0.16: Mat(c, c2, g=g, grain=0.14, scale=330, dirt=0.5, vary=0.6); po = lambda c, c2: Mat(c, c2, g=0.10, dirt=0.6, vary=0.9)
CHR = Mat(0xd4d9e2, 0xb0b6c2, g=0.94, m=1.0, wear=0.2, wc=0xffffff, dirt=0.7); ORF = Mat(0xe0a838, 0xa87418, g=0.88, m=0.95, wear=0.5, wc=0xffe8a8, dirt=0.7); BASE = {DARK: Mat(0x0b0a0c, g=0.85, vary=0.1), WHT: Mat(0xf4f0e8, 0xe4ddd0, g=0.9, dirt=0.25, vary=0.2), BONE: Mat(0xe2d8bf, 0xb9a57d, g=0.42, grain=0.12, scale=120, dirt=0.95, vary=0.8), MET: CHR, MET2: Mat(0x5a5c64, 0x3a3b42, g=0.7, m=0.9, wear=0.8, wc=0xc0c6d0)}
FICHES = {
 'coq': dict(gros=1.24, w=1.02, X=0.62, z0=-0.46, mains=(False, 1.0, Mat(0xf0a81e, 0xc87a0e, g=0.5, grain=0.5, scale=150, dirt=0.8)), tete=((-0.20, -0.16, -0.24), (0.20, 0.50, 0.28)), teinte=poulet, tris=(9000, 5200, 1300), queue=1, poil={FUR: 0.022, FUR2: 0.016}, cou=1.66, mats={SKIN: Mat(0xc81a16, 0x9a0e10, g=0.45, dirt=0.5), CRETE: Mat(0xe0141c, 0xa80a14, g=0.55, dirt=0.6, wear=0.4, wc=0xff6a5a), FUR: po(0xe07a18, 0xa8420c), FUR2: po(0xf4d89a, 0xd89a3a), LEA: lea(0x17141a, 0x0c0a0e, 0x5a525e, 0.66), LEA2: lea(0x201a20, 0x120e13, 0x6a5e6a, 0.62), PATTE: Mat(0xf0a81e, 0xc8780e, g=0.5, dirt=0.9, wear=0.3, wc=0xffd878), BONE: Mat(0xf6b428, 0xd08210, g=0.72, dirt=0.6, wear=0.4, wc=0xffe49a), X1: Mat(0xc8902e, 0x9a6a1c, g=0.85, m=0.95), MET2: Mat(0xb06a3a, 0x7a421e, g=0.8, m=0.95), X3: Mat(0xffa010, 0xe06a08, g=0.9), PANT: clo(0x201c24, 0x121014)}),
 'grillepain': dict(gros=1.2, w=1.06, X=0.66, z0=-0.40, mains=(False, 1.10, Mat(0x3c3e46, 0x26272d, g=0.72, m=0.9, wear=0.9, wc=0xd0d6e0)), tete=((-0.25, -0.16, -0.23), (0.25, 0.34, 0.17)), teinte=None, tris=(10500, 5200, 1300), cou=1.68, mats={CLOTH: Mat(0xc8161c, 0xa80e14, g=0.95, dirt=0.35, wear=0.5, wc=0x3a3a40), LEA: Mat(0x26262c, 0x18181c, g=0.45, m=0.3, wear=0.6, wc=0x8a8e98), GLOW: Mat(0xff7a14, 0xffa020, g=0.6, e=0.85), DARK: Mat(0x101014, g=0.7, vary=0.2)}),
 'papy': dict(gros=1.2, w=0.92, X=0.62, z0=-0.50, mains=(False, 0.96, None), tete=((-0.20, -0.26, -0.20), (0.20, 0.36, 0.20)), teinte=leopard, tris=(10500, 5600, 1300), pan=1.11, poil={FUR: 0.030, FUR2: 0.012}, cou=1.68, mats={SKIN: Mat(0xe0ac90, 0xc98a70, g=0.38, grain=0.10, scale=260, dirt=0.65, vary=0.5), HAIR: Mat(0xe8e6e0, 0xb8b6b0, g=0.30, dirt=0.9, vary=0.8), CLOTH: clo(0xd8963a, 0xc07a28, 0.24), CLOTH2: clo(0xe8e4da, 0xc8c2b4), FUR: po(0xf4ead6, 0xd8c8a4), FUR2: po(0xff9ac4, 0xf06aa0), PANT: clo(0xf4efe8, 0xe4dcd0), LEA: clo(0xd8d4cc, 0xb0aca4), X1: Mat(0xe0407a, g=0.6), X2: Mat(0x8a1420, 0x6a0c18, g=0.3, grain=0.5, scale=120), MET: ORF, X3: Mat(0x4a8ac0, 0x2a5a8a, g=0.9)}),
 'pieuvra': dict(gros=1.12, w=0.86, X=0.58, z0=-0.46, mains=(False, 0.90, Mat(0x5a1a9a, 0x3a0c6e, g=0.72, dirt=0.4)), tete=((-0.21, -0.16, -0.30), (0.21, 0.62, 0.18)), teinte=paillettes, tris=(10000, 6200, 1300), pan=1.08, cou=1.68, mats={SKIN: Mat(0xe04a9a, 0xb82a86, g=0.78, dirt=0.45, vary=0.6), CLOTH: Mat(0x18c0a0, 0x0a7a6a, g=0.9, m=0.7), CLOTH2: Mat(0x2ae0e0, 0x1a9ad0, g=0.9, m=0.6), CRETE: Mat(0xd0103a, 0xa80a30, g=0.88), X1: Mat(0x5a1a9a, 0x3a0c6e, g=0.78, dirt=0.4), X2: Mat(0xffa8d8, 0xf07ab8, g=0.8), BOOT: Mat(0x4a1488, 0x2c0a5a, g=0.95, dirt=0.3), MET: ORF, GLOW: Mat(0x5affd0, 0x2ad0ff, g=0.6, e=0.8), WHT: Mat(0xfaf4ee, 0xe8e0ea, g=0.95, vary=0.2), X3: Mat(0xffc81e, 0xe08a0a, g=0.9), DARK: Mat(0x120614, g=0.9)}),
 'brushing': dict(gros=1.08, w=1.20, X=0.72, z0=-0.46, mains=(False, 1.20, Mat(0x3a6ab8, 0x2a4a8a, g=0.45, dirt=0.6)), tete=((-0.24, -0.18, -0.26), (0.24, 0.58, 0.27)), teinte=satin, tris=(10000, 6000, 1300), poil={FUR: 0.052}, cou=1.71, mats={SKIN: Mat(0x4a7ac8, 0x34589a, g=0.42, grain=0.2, scale=140, dirt=0.7), FUR: po(0xd8f0f8, 0x9adcf0), HAIR: Mat(0xff3a8a, 0xffa01e, g=0.55, dirt=0.8), CLOTH: Mat(0x5a1ab0, 0x3c0e80, g=0.72, dirt=0.4), PANT: Mat(0xe8b02a, 0xc08414, g=0.80, m=0.55, dirt=0.5), LEA: lea(0xf0ece4, 0xd0cac0, 0xffffff, 0.7), BOOT: Mat(0xf0eef0, 0xd8d4dc, g=0.92), X1: Mat(0xe8eef8, 0xb8c4d8, g=0.97, m=1.0, vary=1), X2: Mat(0xe0187a, 0xb00e5c, g=0.9), MET: ORF, CRETE: Mat(0x6a0c18, 0x4a0810, g=0.7), X3: Mat(0x2ac8ff, 0x1a8ad0, g=0.9)}),
}
def lames(L, fine):
    """Plumes colorées : (pied, repère, longueur, largeur, couleur, pointe)."""
    V, Q, C = [], [], []; nu, nx = (14, 7) if fine else (4, 3); us, xs = np.linspace(0, 1, nu + 1), np.linspace(-1, 1, nx); b = 0
    for p, T, l, k, c1, c2 in L:
        for u in us:
            wd = 0.0200 * k * max(0.04, math.sin(math.pi * min(1, 0.10 + 0.89 * u ** 1.25)) ** 0.62)
            for x in xs: V.append(p + T @ v3(x * wd, -u * l, -0.022 * u * u + 0.006 - abs(x) ** 1.5 * wd * 0.45 + (0.0008 * math.sin(u * 70 + abs(x) * 9) + 0.0012 * (abs(x) < 0.15) if fine else 0))); r = abs(math.sin((u * 26 + abs(x) * 3.2) * 1.7)); c = lerp3(c1, c2, u ** 1.4) * (0.86 + 0.16 * r) * (0.72 + 0.28 * min(1, u * 2.2)); C.append(c * 1.25 if abs(x) < 0.12 else c)
        Q += [(b + i * nx + j, b + i * nx + j + 1, b + (i + 1) * nx + j + 1, b + (i + 1) * nx + j) for i in range(nu) for j in range(nx - 1)]; b += (nu + 1) * nx
    C = np.clip(np.array(C), 0, 1); o = np.tile([0.55, 0, 0], (len(C), 1)); return np.array(V), np.array(Q)[:, ::-1], C, o, np.zeros((len(C), 2))
def faucilles(L, fine):
    """Grandes plumes de queue : lames fermées, bombées, le long d'une courbe."""
    V, Q, C = [], [], []; b = 0; nx = 9 if fine else 3; k = 5 if fine else 1
    for P0, w, c1, c2 in L:
        P0 = cr(P0, k) if fine else P0[::2]; n = len(P0); rows = []; prev = None
        for i, p in enumerate(P0):
            u = i / (n - 1); d = unit(P0[min(n - 1, i + 1)] - P0[max(0, i - 1)]); sd = unit(np.cross(d, (0, 0.3, 1.0))) if prev is None else unit(prev - d * np.dot(prev, d)); prev = sd; nr = np.cross(sd, d); wd = w * max(0.06, math.sin(math.pi * min(1, 0.10 + 0.88 * u)) ** 0.55); ring = [(x, 1) for x in np.linspace(-1, 1, nx)] + [(x, -1) for x in np.linspace(1, -1, nx)[1:-1]]; rows.append(len(ring))
            for x, sgn in ring: h = 0.0045 * (1 - x * x) ** 0.5 * sgn + 0.010 * (1 - abs(x)) + (0.0012 * math.sin(u * 160 + abs(x) * 10) if fine else 0); V.append(p + sd * x * wd + nr * h); r = abs(math.sin((u * 60 + abs(x) * 5))); c = lerp3(c1, c2, 0.5 + 0.5 * math.sin(u * 5 + abs(x) * 1.6)) * (0.75 + 0.35 * r); C.append(hx(0xd8b060) if abs(x) < 0.08 else c)
        m = rows[0]; Q += [(b + i * m + j, b + i * m + (j + 1) % m, b + (i + 1) * m + (j + 1) % m, b + (i + 1) * m + j) for i in range(n - 1) for j in range(m)]; b += n * m
    C = np.clip(np.array(C), 0, 1); o = np.tile([0.80, 0.25, 0], (len(C), 1)); return np.array(V), np.array(Q), C, o, np.zeros((len(C), 2))

def build(n, fast=False):
    fresh(); f0 = FICHES[n]; w = f0['w']; B, J = rest(w); P = {**BASE, **f0['mats']}; hb = 0.0055 if fast else 0.0031; hh = 0.0032 if fast else 0.0016; X = f0['X']; kinds = ('pick', 'fret'); hs = []; sc = 0.6 if fast else 1; t = f0['tris']; miss = [i for i in range(1, 22) if i not in P]; P.update({i: Mat(0xff00ff) for i in miss})
    S = Sculpt((-X, -0.03, f0['z0']), (X, 1.80, 0.46), hb); globals()[n](S, w, J); S.cut(slab(1, f0['cou'], 3)); log(n, 'corps sculpté', S.n); pl, fx_ = getattr(S, 'plumes', None), getattr(S, 'faux', None); b = S.mesh(); del S
    H = Sculpt(*f0['tete'], hh); globals()['head_' + n](H); H.cut(slab(1, -9, f0['tete'][0][1] + 0.06)); hd = H.mesh(); del H; hd['v'] = hd['v'] * f0['gros'] + B['head'][0]; log('tête', len(hd['v'])); hi, objs = [], []
    g0, bulk, pal = f0['mains']; Pm = {**P, **({SKIN: pal} if pal else {}), BONE: Mat(0x2a1a14, g=0.7) if n in ('coq', 'brushing') else Mat(0xd01040, g=0.9) if n == 'pieuvra' else Mat(0xd8b8a8, g=0.6)}
    for i in (0, 1): m = hand(kinds[i], 1 if i == 0 else -1, g0, 0.0022 if fast else 0.0013, P, bulk); o, R = B[f'hand{i}']; m['v'] = m['v'] @ R.T + o; m['n'] = m['n'] @ R.T; hs.append(m)
    furs = f0.get('poil', {}); FV, FL = [], []
    for nm, M_, pp in (('corps', b, P), ('tete', hd, P), ('main0', hs[0], Pm), ('main1', hs[1], Pm)):
        c, o, g = shade(M_, pp, f0['teinte']); hi.append(mesh(nm, M_['v'], M_['q'], c, o, g)); l = np.zeros(len(M_['v']))
        if nm in ('corps', 'tete'): [l.__setitem__(M_['m'] == k, v) for k, v in furs.items()]
        FV.append(M_['v'][::3]); FL.append(l[::3])
    tr = cKDTree(np.concatenate(FV)); FL = np.concatenate(FL)
    lo = [reduce(o, k, 'l_' + o.name) for o, k in zip(hi, (int(t[0] * sc), int(t[1] * sc), int(t[2] * sc), int(t[2] * sc)))]; log('réduit', [ntri(o) for o in lo])
    if pl: hi.append(mesh('lames', *lames(pl, True))); lo.append(mesh('l_lames', *lames(pl, False)))
    if fx_: hi.append(mesh('faux', *faucilles(fx_, True))); lo.append(mesh('l_faux', *faucilles(fx_, False)))
    f = weights_for(B, w); low = join(lo, n); unwrap(low, 62, 0.0032, lambda p: np.where(p[:, 1] > 1.62, 1.45, 1.0) * np.where((np.abs(p[:, 0]) > 0.24) & (p[:, 2] > 0.2), 1.2, 1.0)); log('déplié', ntri(low)); size = 640 if fast else 1024; R = bake(low, hi, size, 0.010, 0.026, 8 if fast else 36, 0.45)
    inv = {i: (B[f'hand{i}'][0], B[f'hand{i}'][1]) for i in (0, 1)}; hb0 = B['head'][0]
    def weights(p):
        O = f(p); h = (p[:, 1] > f0['cou'] + 0.02) & (np.abs(p[:, 0]) < 0.30) & (p[:, 2] > -0.34)
        if n != 'coq': O[h] = 0; O[h, BI['head']] = 1
        if f0.get('pan'): q = (p[:, 2] < 0.075) & (p[:, 1] < f0['pan'] - 0.03) & (D_coat(p, B, w) > 0.028); O[q] = coat_weights(p[q], O[q], f0['pan'], w)
        if f0.get('queue'): q = (p[:, 2] < -0.105) & (p[:, 1] > 0.80) & (np.abs(p[:, 0]) < 0.50) & ((p[:, 2] < -0.19) | (p[:, 1] < 1.14)); q &= ~((p[:, 1] < 1.02) & (p[:, 2] > -0.14)); c = np.clip(p[q, 0] / 0.12 + 1, 0, 2); a = np.floor(np.minimum(c, 1.999)).astype(int); O[q] = 0; r = np.flatnonzero(q); O[r, BI['c0'] + a] = 1 - (c - a); O[r, BI['c0'] + a + 1] = c - a
        for i in (0, 1):
            l = (p - inv[i][0]) @ inv[i][1]; s = np.clip((0.035 - l[:, 1]) / 0.03, 0, 1); q = (np.abs(l[:, 0]) < 0.08) & (np.abs(l[:, 2]) < 0.125) & (l[:, 1] < 0.035) & (l[:, 1] > -0.2); s = s * q; O *= (1 - s)[:, None]; O[:, BI[f'hand{i}']] += s
            if i: b1 = np.maximum(np.clip((-0.086 - l[:, 1]) / 0.012, 0, 1), np.clip((-0.026 - l[:, 2]) / 0.012, 0, 1) * (l[:, 1] < -0.058)) * q; fi = np.clip(np.round((0.029 + l[:, 0]) / 0.0193), 0, 3).astype(int); r = np.arange(len(p)); O[r, BI['f0'] + fi] += O[:, BI['hand1']] * b1; O[:, BI['hand1']] *= 1 - b1
        return O
    def pelage(iv, p): # normale et longueur du poil, sur quatre octets
        me = low.data; N = np.zeros(len(me.vertices) * 3, F); me.vertices.foreach_get('normal', N); N = (N.reshape(-1, 3) @ YUP)[iv]; d, i = tr.query(p, k=4); l = FL[i].mean(1) * (d[:, 0] < 0.02); return np.concatenate([np.round(np.clip(N * 0.5 + 0.5, 0, 1) * 255), np.round(np.clip(l / 0.1, 0, 1) * 255)[:, None]], 1).astype(np.uint8)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); V = matiere(R); pr = [(low, V)]
    if not fast:
        skin_blend(low, B, weights, n); rows = [[round(float(x), 5) for x in np.concatenate([B[k][1].T.ravel(), B[k][0]])] for k in BN if k in B]; g = geometry(low, weights, pelage if furs else None); g[0]['bones'] = rows; parts, sets = [g], [(n, im := images(R))]
        if n == 'grillepain': tl, th = tartine(); Rt = bake(tl, [th], 256, 0.004, 0.012, 24, 0.1); parts.append(geometry(tl)); sets.append(('toast', images(Rt))); bpy.data.objects.remove(th); tl.hide_render = True
        pack(os.path.join(out, n + '.bin'), parts, sets); bpy.data.objects[n + '_squelette'].hide_render = True
    T = os.environ.get('LARSEN_TMP', '/tmp'); k = 10 if fast else 24
    rendu(os.path.join(T, n + '-face.png'), pr, (0.55, 1.35, 3.7), (0, 1.02, 0), (520, 860) if fast else (780, 1290), 36, k); rendu(os.path.join(T, n + '-tete.png'), pr, (0.45, 1.86, 1.55), (0, 1.78, 0), (520, 520) if fast else (900, 900), 34, k); rendu(os.path.join(T, n + '-dos.png'), pr, (-1.9, 1.6, -3.0), (0, 1.02, 0), (420, 700) if fast else (640, 1060), 38, k)
    if not fast: save(os.path.join(SRC, n + '.blend'), [low], [(n, im)], [bpy.data.objects[n + '_squelette']])
if __name__ == '__main__': build(sys.argv[1], 'apercu' in sys.argv)

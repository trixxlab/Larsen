# Les quatre musiciens de Fonte Noire, version 3.1 : le Forgeron (magne), la Corneille (ivoire), le Bouc à quatre bras (tonnerre) et le Chevalier-dragon (vesper).
# Sculptures seulement ; l'anatomie, les mains, la cuisson et l'export restent dans corps.py. Usage : python corps.py <nom> [vite]
from corps import *; import corps, math
ORN, GEM, PLATE, PLATE2, MAIL, CHAIN, RUNE = range(15, 22); TAU = 2 * math.pi

# ------------------------------------------------------------------ outils d'orfèvrerie
class Bord(P):
    """Liseré : bande de largeur e à l'intérieur du contour d'une région."""
    def __init__(s, a, e): s.a, s.e = a, e
    def box(s): return s.a.box()
    def __call__(s, X, Y, Z): return np.abs(s.a(X, Y, Z) + F(s.e)) - F(s.e)
class Serre(P):
    """Région rétrécie de e."""
    def __init__(s, a, e): s.a, s.e = a, e
    def box(s): return s.a.box()
    def __call__(s, X, Y, Z): return s.a(X, Y, Z) + F(s.e)
def cr(L, k):
    L = [np.asarray(p, float) for p in L]; o = []
    for i in range(len(L) - 1):
        a, b, c, d = L[max(0, i - 1)], L[i], L[i + 1], L[min(len(L) - 1, i + 2)]
        for q in range(k): t = q / k; o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [L[-1]]
def fil(S, pts, r, mat, k=0.0, r1=None, n=5, cut=False): return S.tube(cr(pts, n), r, mat, k, r1=r1, cut=cut)
def sur(S, x, y, base=None, z=0.45): return S.snap((x, y, z), (0, 0, -1), base)
def dos(S, x, y, base=None): return S.snap((x, y, -0.45), (0, 0, 1), base)
def filigrane(freq, amp, seed=0.0, w=0.22):
    """Arabesques en relief : lignes de niveau d'un bruit doux."""
    def f(x, y, z): n = noise(np.abs(x) + F(seed), y, z * 0.6, freq, 1); return (np.exp(-(n / F(w)) ** 2) * F(amp) + np.exp(-((n - F(1.0)) / F(w * 0.8)) ** 2) * F(amp * 0.6)).astype(F)
    return f
def mailles(p=0.0165, amp=0.0026):
    """Cotte de mailles : anneaux en quinconce autour du torse."""
    def f(x, y, z): a = np.arctan2(x, z) * F(0.15 / p * 6.283 / 6.283); u = np.arctan2(x, z) * F(0.15 / p); v = y / F(p); r = np.floor(v); u = u + 0.5 * np.mod(r, 2); du = np.abs(np.mod(u, 1) - 0.5); dv = np.abs(np.mod(v, 1) - 0.5); d = np.sqrt(du ** 2 + dv ** 2); return ((1 - np.clip(np.abs(d - F(0.33)) * 5, 0, 1)) * F(amp) - F(amp * 0.4)).astype(F)
    return f
def plaque(S, reg, t, mat, base='corps', bord=None, k=0.005, eb=0.007, tb=0.006):
    """Plaque d'armure et son ourlet en relief."""
    S.wrap(reg, t, mat, base, k)
    if bord is not None: S.wrap(Bord(reg, eb), t + tb, bord, base, 0.003, 0.002)
def rivets(S, pts, r, mat, h=0.55):
    for p, n in pts: S.add(ell(p + n * r * 0.1, (r, r, r * h), frame((0, 1, 0) if abs(n[1]) < 0.9 else (1, 0, 0), (0, 0, 0), n)), mat, 0.0008)
def chaine(S, pts, r, mat, t=None, n=6):
    """Maillons alternés le long d'une courbe."""
    C_ = np.array(cr(pts, n)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]; k = max(2, int(L[-1] / (r * 1.62))); t = r * 0.30 if t is None else t
    for i in range(k + 1): u = L[-1] * i / k; p = np.array([np.interp(u, L, C_[:, a]) for a in range(3)]); q = np.array([np.interp(min(L[-1], u + 0.004), L, C_[:, a]) - np.interp(max(0, u - 0.004), L, C_[:, a]) for a in range(3)]); R = frame(q, (0, 0, 0), (0.05, 0.1, 1)); R = R @ (euler(1.5708, 0, 0) if i % 2 else euler(0, 0, 1.5708)); S.add(torus(p, r, t, R, 1.0), mat, 0.0006)
def crane(S, c, sc, mat=BONE, noir=DARK, R=None, lueur=None):
    """Petit crâne d'ornement, face vers +z."""
    R = np.eye(3) if R is None else R; A = lambda *p: np.asarray(c) + R @ (v3(*p) * sc); S.add(ell(A(0, 0.25, 0), np.array([0.62, 0.62, 0.62]) * sc, R), mat); S.add(ell(A(0, -0.30, 0.12), np.array([0.40, 0.42, 0.42]) * sc, R), mat, 0.12 * sc)
    for s in sg: S.cut(ell(A(s * 0.26, 0.10, 0.52), np.array([0.18, 0.17, 0.26]) * sc, R), 0.05 * sc, noir); S.cut(ell(A(s * 0.52, -0.22, 0.30), np.array([0.14, 0.22, 0.22]) * sc, R), 0.06 * sc)
    if lueur: [S.add(ball(A(s * 0.26, 0.10, 0.40), 0.11 * sc), lueur) for s in sg]
    S.cut(ell(A(0, -0.12, 0.62), np.array([0.07, 0.11, 0.14]) * sc, R), 0.02 * sc, noir)
    for q in range(4): S.cut(cap(A(-0.18 + q * 0.12, -0.42, 0.56), A(-0.18 + q * 0.12, -0.62, 0.50), 0.022 * sc), 0.01 * sc, noir)
def corne(S, pts, r0, r1, mat, bague=None, ann=0.06, n=8, k=0.003, pw=0.85):
    C_ = cr(pts, n); m = len(C_) - 1; r = [r1 + (r0 - r1) * (1 - i / m) ** pw for i in range(m + 1)]
    for i in range(m): S.add(cap(C_[i], C_[i + 1], r[i] * (1 + ann * (1 if i % 2 else -1)), r[i + 1]), mat, k)
    if bague:
        for u in bague: i = int(u * m); S.add(cyl(C_[i], r[i] * 1.22, r[i] * 0.42, frame(C_[i + 1], C_[i], (0.1, 0.2, 1)), 0.003), ORN, 0.001)
def greve(S, j, mat, bord, base='corps', a=0.10, b=0.40, t=0.016, w=0.075):
    """Jambière de métal sur le devant du tibia."""
    T = frame(j['K'], j['an'], (j['s'] * .35, 0, 1)); d = unit(j['an'] - j['K']); c = j['K'] + d * (a + b) / 2 + T[:, 2] * 0.05; reg = box(c, (w, (b - a) / 2, 0.065), 0.03, T); plaque(S, reg, t, mat, base, bord); return T, d
def genou(S, j, mat, mat2, base='corps', r=0.085):
    T = frame(j['K'], j['an'], (j['s'] * .35, 0, 1)); S.wrap(ell(j['K'] + T[:, 2] * 0.045, (r, r * 1.2, 0.07), T), 0.022, mat, base, 0.005); S.wrap(Bord(ell(j['K'] + T[:, 2] * 0.045, (r, r * 1.2, 0.07), T), 0.008), 0.028, mat2, base, 0.003); p, n = S.snap(j['K'] + T[:, 2] * 0.3, -T[:, 2]); spike(S, p, n, 0.016, 0.040, mat2)

# ------------------------------------------------------------------ le Forgeron
def magne(S, w, J):
    anatomy(S, w, J, 1.26, 0.6, 0.020)
    # cotte de mailles et col de cuir
    S.wrap(box((0, 1.27, 0), (0.22 * w, 0.235, 0.3)) | cap((-0.15 * w, 1.55, 0), (0.15 * w, 1.55, 0), 0.10), 0.009, MAIL, 'corps', 0.005); S.push(box((0, 1.27, 0), (0.32, 0.32, 0.32)), mailles(), 0.01, [MAIL]); S.wrap(cyl((0, 1.612, -0.008), 0.15, 0.034, euler(0.16, 0, 0)), 0.018, LEA2, 'corps', 0.005, 0.003); [S.add(ball(S.snap(v3(math.sin(a) * 0.3, 1.615 + math.cos(a) * 0.0, math.cos(a) * 0.3 - 0.008), -v3(math.sin(a), 0, math.cos(a)))[0], 0.0085), ORN, 0.001) for a in np.linspace(0, TAU, 15)[:-1]]
    # plastron-fourneau : tôle épaisse, ourlet, porte ronde à barreaux, ouïes incandescentes
    cui = box((0, 1.375, 0.14), (0.150 * w, 0.150, 0.17), 0.05) - ell((0, 1.60, 0.12), (0.075, 0.070, 0.12)); plaque(S, cui, 0.018, PLATE, 'corps', PLATE2, 0.006, 0.010, 0.007); c, n = sur(S, 0, 1.392); R = frame((0, 1, 0), (0, 0, 0), n); Z = R @ euler(1.5708, 0, 0)
    S.add(cyl(c - n * 0.006, 0.070, 0.016, Z, 0.005), PLATE2, 0.004); S.cut(cyl(c + n * 0.012, 0.050, 0.020, Z), 0.002, DARK); S.add(cyl(c - n * 0.006, 0.050, 0.004, Z), GLOW); S.push(cyl(c - n * 0.004, 0.049, 0.012, Z), lambda x, y, z: noise(x, y, z, 60, 2) * F(0.0025), 0.004, [GLOW]); S.add(torus(c + n * 0.011, 0.055, 0.0075, Z), ORN, 0.002)
    for q in range(-2, 3): h = math.sqrt(max(0, 0.050 ** 2 - (q * 0.0175) ** 2)); S.add(cap(c + R @ v3(q * 0.0175, -h, 0.010), c + R @ v3(q * 0.0175, h, 0.010), 0.0042), PLATE2, 0.002)
    S.add(cap(c + R @ v3(-0.05, 0, 0.012), c + R @ v3(0.05, 0, 0.012), 0.0042), PLATE2, 0.002); rivets(S, [(c + R @ v3(math.cos(a) * 0.064, math.sin(a) * 0.064, 0.010), n) for a in np.linspace(0, TAU, 11)[:-1]], 0.0058, ORN)
    for s in sg:
        for q in range(3): a, _ = sur(S, s * (0.092 - q * 0.004), 1.445 - q * 0.030); b, _ = sur(S, s * (0.146 - q * 0.008), 1.462 - q * 0.036); S.cut(cap(a, b, 0.0062), 0.002, GLOW)
        rivets(S, [sur(S, s * x, y) for x, y in ((0.155, 1.50), (0.166, 1.42), (0.162, 1.34), (0.140, 1.26), (0.075, 1.242), (0.052, 1.508))], 0.0072, ORN)
    # dos : plaque et deux cheminées de forge
    db = box((0, 1.40, -0.16), (0.135 * w, 0.145, 0.15), 0.04); plaque(S, db, 0.018, PLATE, 'corps', PLATE2, 0.006, 0.010, 0.007)
    for s in sg:
        a = v3(s * 0.085, 1.34, -0.150); fil(S, [a, (s * 0.092, 1.46, -0.178), (s * 0.110, 1.60, -0.200), (s * 0.135, 1.695, -0.215)], 0.030, PLATE2, 0.006, 0.034, 6); e = v3(s * 0.135, 1.695, -0.215); d = unit(v3(s * 0.025, 0.095, -0.015)); Q_ = frame(d, (0, 0, 0), (0, 0, 1)); S.add(cyl(e - d * 0.018, 0.043, 0.013, Q_, 0.004), ORN, 0.002); S.add(cyl(e - d * 0.120, 0.038, 0.010, Q_, 0.003), ORN, 0.002); S.cut(cyl(e + d * 0.022, 0.026, 0.040, Q_), 0.002, GLOW); [S.add(cap(a + v3(s * 0.0, 0.03 + q * 0.03, -0.006), a + v3(s * 0.0, 0.034 + q * 0.03, -0.006), 0.036), PLATE, 0.002) for q in range(2)]
    # sangles de cuir croisées sur les flancs
    for s in sg: P0 = [S.snap((s * x, y, 0.45), (0, 0, -1), 'corps')[0] for x, y in ((0.120, 1.255), (0.110, 1.20), (0.098, 1.145), (0.090, 1.09))]; strap(S, P0, 0.017, 0.017, LEA2, 'corps'); rivets(S, [sur(S, s * 0.112, 1.215), sur(S, s * 0.098, 1.150)], 0.0062, ORN)
    for j in J.values():
        s = j['s']; big = s < 0
        # jambes : cuir épais, genouillères à pointe, jambières rivetées, bottes ferrées
        S.wrap(cap(j['hip'], j['K'], 0.17, 0.12) | cap(j['K'], j['an'], 0.12) | box((0, 1.04, 0), (0.3, 0.085, 0.24)), 0.012, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.15), folds(j['hip'], j['K'], 6, 0.007, s), 0.02, [PANT]); boots(S, j, 0.30, BOOT, 0, MET, True); T, d = greve(S, j, PLATE, PLATE2, 'corps', 0.095, 0.365, 0.022, 0.062); genou(S, j, PLATE2, ORN)
        S.push(box(j['K'] + d * 0.23 + T[:, 2] * 0.05, (0.05, 0.11, 0.06), 0.02, T), filigrane(26, 0.0032, 3), 0.01, [PLATE]); rivets(S, [S.snap(j['K'] + d * u + T[:, 0] * x + T[:, 2] * 0.2, -T[:, 2]) for u in (0.12, 0.345) for x in (-0.040, 0.040)], 0.0062, ORN)
        # épaules : trois écailles emboîtées ; la gauche porte l'enclume et des pointes
        for q in range(4 if big else 3): c = j['S'] + unit(j['E'] - j['S']) * (-0.012 + q * 0.046) + v3(s * 0.010, 0.020 - q * 0.004, 0); k = 1.16 if big else 1.0; reg = ell(c, ((0.110 - q * 0.008) * k, 0.046, (0.116 - q * 0.008) * k), frame(j['S'], j['E'], (0, 0, 1)) @ euler(0, 0, -s * 0.15)); S.wrap(reg, (0.048 if big else 0.038) - q * 0.0095, PLATE if q % 2 == 0 else PLATE2, 'corps', 0.005); S.wrap(Bord(reg, 0.0055), (0.053 if big else 0.043) - q * 0.0095, ORN if q == 0 else PLATE2, 'corps', 0.003, 0.002)
        top, tn = S.snap(j['S'] + v3(s * 0.045, 0.3, 0.004), (0, -1, 0))
        if big: [spike(S, *(lambda r_: (r_[0], unit(r_[1] + v3(s * 0.35, 0.5, 0))))(S.snap(j['S'] + v3(s * (0.015 + 0.035 * q), 0.3, 0.05 - 0.05 * abs(q - 1) * (1 if q else -1)), (0, -1, 0))), 0.021 - 0.002 * abs(q - 1), 0.085 + 0.03 * (q == 1), ORN) for q in range(3)]
        else: crane(S, top + tn * 0.012, 0.040, BONE, DARK, frame((0, 1, 0.2), (0, 0, 0), unit(v3(s * 0.55, 0.35, 0.8))), GLOW)
        rivets(S, [S.snap(j['S'] + v3(s * 0.10, 0.02, 0) + v3(s * 0.3 * math.cos(a), 0.10, 0.3 * math.sin(a)), -v3(s * math.cos(a), 0.25, math.sin(a))) for a in np.linspace(-1.2, 1.2, 6)], 0.0078, ORN)
        # bracelets de force et gantelets à lames
        fd = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); ad = unit(j['E'] - j['S']); S.wrap(cyl(j['S'] + ad * 0.218, 0.14, 0.014, frame(j['S'], j['E'], (0, 0, 1))), 0.009, LEA2, 'corps', 0.003); S.wrap(cyl(j['E'] + fd * 0.160, 0.14, 0.092, T), 0.012, LEA, 'corps', 0.004); [S.wrap(cyl(j['E'] + fd * u, 0.14, 0.011, T), 0.018, PLATE2, 'corps', 0.003) for u in (0.085, 0.235)]
        reg = cyl(j['E'] + fd * 0.160, 0.14, 0.060, T) & half(j['E'] - T[:, 2] * 0.0 + T[:, 0] * 0, -T[:, 2]); plaque(S, reg, 0.022, PLATE, 'corps', ORN, 0.004, 0.006, 0.005)
        for q, u in enumerate((0.120, 0.160, 0.200)): p, n = S.snap(j['E'] + fd * u + T[:, 2] * 0.15, -T[:, 2]); spike(S, p, n - fd * 0.3, 0.0115, 0.034, ORN)
    # tablier de cuir à lames d'acier : pièce à part
    C = S.tissu('jupe', (-0.42, 0.52, -0.10), (0.42, 1.06, 0.42)); C.pli = (poids.JUPE, 1.03, 0.60); C.tris = 2200
    def skirt(x, y, z): k = np.clip((F(1.03) - y) / F(0.38), 0, 1.25); r = np.sqrt((x / F(0.180 * w)) ** 2 + ((z + F(0.004)) / F(0.176)) ** 2); d = np.abs((r - 1 - k * F(0.44)) * F(0.17) - np.sin(np.arctan2(x, z) * 8 + noise(x, y * .3, z, 6)) * k * F(0.008)) - F(0.0055); return np.maximum(np.maximum(d, np.maximum(y - F(1.035), F(0.60) + noise(x, z, y * 0, 12, 2) * F(0.016) - y)), np.abs(np.arctan2(x, z)) * F(0.17) - F(0.225))
    C.add(fn(skirt, (-0.40, 0.55, -0.08), (0.40, 1.04, 0.40)), LEA); C.save('cuir')
    for q in range(-2, 3): # tassettes : cinq lames rivetées
        a = q * 0.42; d = v3(math.sin(a), 0, math.cos(a)); L = 0.150 - abs(q) * 0.016; c = v3(0, 0.985 - L * 0.55, 0) + d * 0.235; R = np.stack([np.cross((0, 1, 0), d), (0, 1, 0), d], 1); reg = box(c, (0.040, L * 0.55, 0.12), 0.012, R); plaque(C, reg, 0.010, PLATE, 'cuir', PLATE2, 0.003, 0.0055, 0.004); rivets(C, [C.snap(v3(0, y, 0) + d * 0.42, -d) for y in (0.975, 0.975 - L * 0.88)], 0.0068, ORN)
    S.reunis(); belt(S, 1.045, 0.036, 0.013, LEA2, 0.0, 'taille', MET, 0.0)
    rivets(S, [S.snap(v3(math.sin(a) * 0.4, 1.045, math.cos(a) * 0.4), -v3(math.sin(a), 0, math.cos(a))) for a in np.r_[np.linspace(0.42, 1.5, 6), -np.linspace(0.42, 1.5, 6)]], 0.0085, ORN)
    # boucle-enclume
    q, n = sur(S, 0, 1.045); S.add(box(q, (0.074, 0.050, 0.010), 0.008), PLATE2, 0.002); A = [(-0.052, 0.024), (0.030, 0.024), (0.062, 0.014), (0.030, 0.004), (0.015, -0.002), (0.013, -0.014), (0.032, -0.027), (-0.032, -0.027), (-0.013, -0.014), (-0.015, -0.002), (-0.040, 0.008)]; S.tube([q + v3(x, y, 0.011) for x, y in A], 0.0042, ORN, 0.001, True); S.add(box(q + v3(0, 0.012, 0.009), (0.036, 0.009, 0.005), 0.002), ORN); S.add(box(q + v3(0, -0.012, 0.009), (0.011, 0.012, 0.005), 0.002), ORN)
    # marteau et sacoches à la ceinture
    a, n = S.snap((0.45, 1.02, 0.03), (-1, 0, 0)); S.add(cap(a + v3(0.022, 0.03, 0.0), a + v3(0.035, -0.20, 0.02), 0.011), LEA, 0.001); S.add(box(a + v3(0.024, 0.045, 0.0), (0.022, 0.026, 0.052), 0.007), PLATE, 0.002); S.add(torus(a + v3(0.012, 0.005, 0), 0.020, 0.005, euler(0, 0, 0.1)), LEA2, 0.001)
    for z in (0.045, -0.045): a, n = S.snap((-0.45, 0.99, z), (1, 0, 0)); S.add(box(a + v3(-0.012, -0.01, 0), (0.022, 0.040, 0.034), 0.012), LEA, 0.004); S.add(box(a + v3(-0.018, 0.012, 0), (0.021, 0.020, 0.036), 0.009), LEA2, 0.002); S.add(ball(a + v3(-0.041, -0.002, 0), 0.0065), ORN, 0.001)
def head_magne(S):
    skull(S, 1, 1.12); hairline(S); beard(S)
    V = ell((0, 0.205, -0.004), (0.111, 0.124, 0.126)); I = ell((0, 0.205, -0.008), (0.099, 0.111, 0.113)); S.add((V - I) & box((0, 0.262, 0), (0.2, 0.078, 0.2)), PLATE, 0.0)
    f = (cyl((0, 0.170, 0.0), 0.121, 0.088, None, 0.006) - cyl((0, 0.170, 0.0), 0.110, 0.2)) & box((0, 0.170, 0.095), (0.2, 0.2, 0.115)); S.add(f, PLATE2, 0.005)
    # visière : deux fentes en V et une grille de fourneau
    S.add(cyl((0, 0.185, 0.0), 0.1125, 0.040) & box((0, 0.185, 0.10), (0.098, 0.05, 0.09)), GLOW)
    for s in sg:
        S.cut(cap((s * 0.020, 0.190, 0.14), (s * 0.082, 0.214, 0.10), 0.0092) & box((0, 0.196, 0.13), (0.2, 0.1, 0.08)), 0.003, GLOW)
        for q in range(5): x = 0.012 + q * 0.0145; S.cut(cap((s * x, 0.150, 0.14 - q * 0.004), (s * (x + 0.002), 0.110, 0.135 - q * 0.004), 0.0040), 0.0012, GLOW)
        # arcade, joue rivetée, rotule
        fil(S, [(s * 0.004, 0.204, 0.131), (s * 0.045, 0.226, 0.120), (s * 0.088, 0.240, 0.082), (s * 0.114, 0.236, 0.025)], 0.0125, ORN, 0.004, 0.009, 7); fil(S, [(s * 0.010, 0.170, 0.129), (s * 0.055, 0.166, 0.113), (s * 0.100, 0.176, 0.070)], 0.0062, ORN, 0.003, None, 6); S.add(cyl((s * 0.118, 0.195, 0.004), 0.031, 0.011, euler(0, 0, 1.5708), 0.004), PLATE, 0.002); S.add(torus((s * 0.128, 0.195, 0.004), 0.022, 0.0042, euler(0, 0, 1.5708)), ORN, 0.001); S.add(ball((s * 0.130, 0.195, 0.004), 0.0115), ORN, 0.002)
        for q in range(4): a = 0.45 + q * 0.33; S.add(ball((s * math.sin(a) * 0.1215, 0.090, math.cos(a) * 0.1215), 0.0055), ORN, 0.0008)
        # cornes de taureau, cerclées
        S.add(cyl((s * 0.098, 0.268, -0.012), 0.044, 0.016, euler(0, 0, -s * 1.05), 0.005), PLATE2, 0.004); corne(S, [(s * 0.095, 0.268, -0.012), (s * 0.165, 0.292, -0.012), (s * 0.228, 0.330, 0.010), (s * 0.252, 0.400, 0.038), (s * 0.232, 0.470, 0.058)], 0.039, 0.004, BONE, (0.10, 0.36, 0.80), 0.045, 9)
    # crête à dents
    fil(S, [(0, 0.224, 0.128), (0, 0.292, 0.098), (0, 0.334, 0.026), (0, 0.326, -0.062), (0, 0.262, -0.122)], 0.0135, PLATE2, 0.005, None, 7); C_ = cr([(0, 0.240, 0.126), (0, 0.300, 0.096), (0, 0.342, 0.026), (0, 0.332, -0.062), (0, 0.272, -0.122)], 4)
    for i in range(1, 16, 2): n = unit(C_[i] - v3(0, 0.20, 0)); S.add(cap(C_[i], C_[i] + n * 0.030, 0.0105, 0.003), ORN, 0.003)
    S.push(box((0, 0.28, 0), (0.12, 0.10, 0.14)), filigrane(30, 0.0022, 5), 0.01, [PLATE])

# ------------------------------------------------------------------ la Corneille
def ivoire(S, w, J):
    anatomy(S, w, J, 0.92, 0.0)
    for j in J.values():
        s = j['s']; S.wrap(cap(j['hip'], j['K'], 0.16, 0.10) | cap(j['K'], j['an'], 0.10) | box((0, 1.04, 0), (0.3, 0.085, 0.2)), 0.007, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.13), folds(j['hip'], j['K'], 9, 0.0045, s), 0.02, [PANT]); boots(S, j, 0.40, BOOT, 6, ORN); T = frame(j['hip'], j['K'], (s * .35, 0, 1)); d = unit(j['K'] - j['hip'])
        for u in (0.20, 0.26): S.wrap(cyl(j['hip'] + d * u, 0.13, 0.010, T @ euler(0.10 * s, 0, 0.05)), 0.009, LEA, 'corps', 0.003)
        p, n = S.snap(j['hip'] + d * 0.23 + v3(s * 0.3, 0, 0.05), v3(-s, 0, -0.15)); S.add(box(p + n * 0.008, (0.026, 0.046, 0.014), 0.006, frame(-d, (0, 0, 0), n)), LEA2, 0.003)
    # veste ajustée, boutonnée de biais, broderies d'argent
    S.wrap(box((0, 1.31, 0), (0.24 * w, 0.27, 0.3)), 0.010, CLOTH, 'corps', 0.005); S.push(box((0, 1.30, 0), (0.24, 0.20, 0.25)), folds((0, 1.05, 0), (0, 1.5, 0), 7, 0.0035, 5), 0.03, [CLOTH]); S.push(box((0, 1.30, 0.12), (0.075, 0.20, 0.12), 0.03), filigrane(24, 0.0028, 9), 0.015, [CLOTH])
    C = tails(S, w, CLOTH, CLOTH2, 1.10, 0.24, 0.25, 0.02, 0.011, 2.2, 0.060, 0.050, 0.12); C.tris = 3000
    # grand col montant, ouvert
    def col(x, y, z): a = np.arctan2(x, z + F(0.018)); h = F(0.125) + (1 - np.cos(a)) * F(0.045); k = np.clip((y - F(1.565)) / F(0.14), 0, 1.5); r = np.sqrt((x / F(1.08)) ** 2 + (z + F(0.018)) ** 2) - (F(0.080) + k * F(0.048)); return np.maximum(np.maximum(np.abs(r) - F(0.0055), np.maximum(y - F(1.575) - h, F(1.545) - y)), (F(0.50) + k * F(0.22) - np.abs(a)) * F(0.09))
    S.add(fn(col, (-0.20, 1.53, -0.21), (0.20, 1.78, 0.18)), LEA, 0.004); S.push(box((0, 1.66, -0.10), (0.18, 0.09, 0.14)), filigrane(22, 0.0026, 4, 0.16), 0.02, [LEA])
    for j in J.values(): # manches bouffantes serrées, bandelettes, brassards griffus
        s = j['s']; e = j['W'] - unit(j['W'] - j['E']) * 0.012; m = j['S'] + (j['E'] - j['S']) * 0.72; S.wrap(cap(j['S'] + v3(-s * 0.02, 0.02, 0), m, 0.12, 0.11), 0.012, CLOTH, 'corps', 0.005, 0.02); S.push(cap(j['S'], m, 0.12), folds(j['S'], m, 6, 0.006, s), 0.03, [CLOTH]); S.wrap(cyl(m, 0.12, 0.010, frame(j['S'], j['E'], (0, 0, 1))), 0.017, LEA, 'corps', 0.003)
        for a, b, n, sd in ((m, j['E'], 3, 0), (j['E'], e, 10, 5)):
            d = unit(b - a); L = np.linalg.norm(b - a); T = frame(a, b, (0, 0, 1)); S.wrap(cap(a, b, 0.09, 0.09), 0.004, CLOTH2, 'corps', 0.004)
            for q in range(n): c = a + d * L * (q + 0.5) / n; S.wrap(cyl(c, 0.12, L / n * 0.62, T @ euler(0.28 * (-1) ** (q + sd), 0, 0.16 * ((q * 7 + sd) % 3 - 1))), 0.0065 + 0.002 * (q % 2), CLOTH2, 'corps', 0.002)
        fd = unit(e - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); reg = cyl(j['E'] + fd * 0.185, 0.12, 0.060, T); plaque(S, reg, 0.012, LEA, 'corps', ORN, 0.004, 0.005, 0.004)
        for q, u in enumerate((0.145, 0.185, 0.225)): p, n = S.snap(j['E'] + fd * u + T[:, 2] * 0.15, -T[:, 2]); S.add(cap(p, p + n * 0.030 - fd * 0.020, 0.0085, 0.0012), BONE, 0.003)
    # cage thoracique d'os, portée comme une armure
    S.save('veste'); fil(S, [sur(S, 0, y, 'veste')[0] + v3(0, 0, 0.008) for y in (1.50, 1.44, 1.37, 1.30, 1.23)], 0.0150, BONE, 0.004, 0.010, 5)
    for s in sg:
        for q in range(5):
            y = 1.488 - q * 0.056; X_ = [(0.004, y), (0.040, y + 0.012), (0.082 - q * 0.002, y + 0.006), (0.116 - q * 0.004, y - 0.022), (0.128 - q * 0.005, y - 0.046)]; pts = [sur(S, s * x, yy, 'veste')[0] + sur(S, s * x, yy, 'veste')[1] * 0.007 for x, yy in X_[:4]]; e, n = S.snap((s * 0.175, X_[4][1], 0.050), (-s, 0, -0.1), 'veste', 0.12); fil(S, pts + [e + n * 0.003], 0.0128 - q * 0.0007, BONE, 0.004, 0.0062, 6)
    p, n = sur(S, 0, 1.475); S.add(ell(p + v3(0, 0, 0.010), (0.022, 0.028, 0.013)), ORN, 0.003); S.add(ell(p + v3(0, 0, 0.019), (0.013, 0.018, 0.009)), GLOW)
    # mantelet de plumes : rangs serrés couchés sur les épaules, plus un rang dressé
    rng = np.random.default_rng(4); S.plumes = []
    for row in range(7):
        r = 0.072 + row * 0.033; n = 14 + row * 5
        for q in range(n):
            a = (q + (row % 2) * 0.5) / n * 6.283 + rng.uniform(-0.05, 0.05); fa = abs(((a + np.pi) % 6.283) - np.pi)
            if fa < 0.40 + (row < 2) * 0.12: continue
            d = v3(np.sin(a) * 1.5, 0, np.cos(a) * 0.92); p, nn = S.snap(v3(0, 1.80, -0.012) + d * r, (0, -1, 0))
            if p[1] < 1.33 or p[1] > 1.66: continue
            t = unit(d * 0.55 + v3(0, -0.62, 0)); t = unit(t - nn * np.dot(t, nn) + nn * rng.uniform(0.16, 0.36)); L = 0.095 + row * 0.015 + rng.uniform(-0.012, 0.024); S.plumes.append((p + nn * (0.004 + (6 - row) * 0.0016), frame((0, 0, 0), t, unit(nn + rng.normal(0, 0.10, 3))), L, rng.uniform(0.9, 1.3)))
    for j in J.values():
        for q in range(9): s = j['s']; a = -1.1 + q * 0.28; p, nn = S.snap(j['S'] + v3(s * 0.035, 0.3, math.sin(a) * 0.075), (0, -1, 0)); t = unit(v3(s * 0.9, 0.42 - abs(a) * 0.2, math.sin(a) * 0.9)); S.plumes.append((p, frame((0, 0, 0), t, unit(v3(-s * 0.3, 1, 0.1))), 0.150 - abs(a) * 0.03 + rng.uniform(-0.01, 0.02), 1.25))
    # bas du manteau frangé de plumes : elles suivent les basques
    C.plumes = []
    for row in range(3):
        for q in range(30 - row * 2):
            a = -1.62 + (q + 0.5 * (row % 2)) / (29 - row * 2) * 3.24; y = 0.40 + row * 0.085 + rng.uniform(-0.015, 0.015); d = v3(math.sin(a), 0, -math.cos(a)); p, nn = C.snap(v3(0, y, -0.06) + d * 0.52, -d, far=0.5)
            if np.dot(nn, d) < 0.2 or np.hypot(p[0], p[2] + 0.06) < 0.16: continue
            t = unit(v3(0, -1, 0) + d * 0.28 + v3(rng.normal(0, 0.10), 0, 0)); C.plumes.append((p + nn * (0.004 + row * 0.003), frame((0, 0, 0), t, unit(nn + rng.normal(0, 0.10, 3))), 0.165 + rng.uniform(-0.02, 0.03), rng.uniform(1.2, 1.6)))
    # ceintures, fioles, os, chaînes d'argent
    belt(S, 1.08, 0.020, 0.013, LEA, 0.06, 'taille', ORN, 0.95); belt(S, 1.035, 0.011, 0.015, LEA2, -0.14, 'taille', MET, 0); S.reunis('tout')
    for q, x in enumerate((-0.105, -0.072, 0.080, 0.112)): p, n = sur(S, x, 1.045, 'tout'); a = p + v3(0, -0.022, 0.012); S.add(cap(a + v3(0, 0.014, 0), a + v3(0, -0.030, 0), 0.0125), GEM, 0.001); S.add(cyl(a + v3(0, 0.024, 0), 0.0105, 0.007, None, 0.002), ORN, 0.001); S.add(cyl(a + v3(0, -0.036, 0), 0.0125, 0.005, None, 0.002), ORN, 0.001)
    for q in range(6): p, n = sur(S, -0.045 + q * 0.018, 1.052, 'tout'); L = 0.05 + (q % 3) * 0.018; S.tube([p, p + v3(0, -L, 0.006)], 0.0018, LEA2); S.add(cap(p + v3(0, -L, 0.006), p + v3(0.004 * (-1) ** q, -L - 0.030, 0.010), 0.0065, 0.0022), BONE, 0.001)
    for s, dy in ((1, 0.0), (-1, 0.022)): chaine(S, [sur(S, s * x, y + dy * (x > 0.01))[0] + v3(0, 0, 0.007) for x, y in ((0.060, 1.545), (0.082, 1.46), (0.070, 1.36), (0.020, 1.300), (-0.030, 1.315))], 0.0088, CHAIN)
def head_ivoire(S):
    skull(S, 1, 0.92); hairline(S, 0, 0.003); S.wrap(box((0, 0.180, 0.085), (0.092, 0.092, 0.085), 0.03), 0.010, BONE, 'peau', 0.004)
    # crâne de corbeau : front bombé, long bec crochu, narines, sutures
    S.add(ell((0, 0.245, 0.020), (0.084, 0.066, 0.092)), BONE, 0.03); C_ = cr([(0, 0.180, 0.080), (0, 0.172, 0.150), (0, 0.154, 0.225), (0, 0.118, 0.300), (0, 0.062, 0.352), (0, 0.010, 0.366)], 5); R = np.interp(np.linspace(0, 1, len(C_)), [0, 0.25, 0.5, 0.75, 1], [0.047, 0.038, 0.028, 0.017, 0.0035])
    for a, b, r, q in zip(C_[:-1], C_[1:], R[:-1], R[1:]): S.add(cap(a, b, r, q), BONE, 0.012)
    fil(S, [(0, 0.128, 0.100), (0, 0.112, 0.165), (0, 0.090, 0.230), (0, 0.062, 0.285)], 0.026, BONE, 0.006, 0.006, 6); fil(S, [(0, 0.222, 0.108), (0, 0.206, 0.170), (0, 0.180, 0.240), (0, 0.136, 0.312)], 0.0085, BONE, 0.008, 0.004, 6)
    for s in sg:
        fil(S, [(s * 0.050, 0.150, 0.090), (s * 0.034, 0.138, 0.155), (s * 0.025, 0.116, 0.222), (s * 0.012, 0.080, 0.292)], 0.0042, DARK, 0.002, 0.002, 6, True); S.cut(ell((s * 0.030, 0.182, 0.158), (0.012, 0.009, 0.026), euler(0.25, 0, 0)), 0.004, DARK)
        # lunettes de cuivre à verre luisant
        G = euler(0, s * 0.45, 0); S.add(cyl((s * 0.046, 0.205, 0.088), 0.032, 0.020, G @ euler(1.5708, 0, 0), 0.004), ORN, 0.003); S.cut(cyl((s * 0.053, 0.205, 0.104), 0.0225, 0.014, G @ euler(1.5708, 0, 0)), 0.002, DARK); S.add(ell((s * 0.0485, 0.205, 0.092), (0.023, 0.023, 0.011), G), GLOW); [S.add(ball(v3(s * 0.0545, 0.205, 0.1075) + G @ v3(math.cos(a) * 0.0275, math.sin(a) * 0.0275, 0), 0.0036), MET, 0.0006) for a in np.linspace(0, TAU, 9)[:-1]]
        fil(S, [(s * 0.012, 0.238, 0.112), (s * 0.040, 0.250, 0.104), (s * 0.078, 0.246, 0.070), (s * 0.094, 0.232, 0.030)], 0.0105, BONE, 0.006, 0.006, 6)
        for q in range(4): S.cut(cap((s * 0.010, 0.268 + q * 0.010, 0.098 - q * 0.010), (s * (0.046 - q * 0.007), 0.274 + q * 0.011, 0.078 - q * 0.009), 0.0018), 0.001, DARK)
        corne(S, [(s * 0.050, 0.285, 0.030), (s * 0.075, 0.335, 0.010), (s * 0.082, 0.395, -0.030), (s * 0.070, 0.440, -0.075)], 0.017, 0.002, BONE, (0.12,), 0.05, 7)
    S.push(box((0, 0.17, 0.17), (0.1, 0.16, 0.20)), lambda x, y, z: noise(x, y, z, 42, 2) * F(0.0010), 0.01, [BONE]); S.push(box((0, 0.165, 0.20), (0.05, 0.09, 0.10)), filigrane(34, 0.0016, 2, 0.16), 0.012, [BONE]); S.wrap(box((0, 0.20, -0.02), (0.2, 0.0110, 0.11)), 0.014, LEA2, 'peau', 0.003)
    # crête de grandes plumes couchées vers l'arrière
    rng = np.random.default_rng(9); S.plumes = []
    for row in range(3):
        for q in range(11 - row * 2): a = (q / (10 - row * 2) - 0.5) * 2.1; p = v3(math.sin(a) * 0.078, 0.262 + math.cos(a) * 0.045 - row * 0.012, 0.030 - row * 0.045); t = unit(v3(math.sin(a) * 0.75, 0.75 * math.cos(a) + 0.10 - row * 0.18, -0.85)); S.plumes.append((p, frame((0, 0, 0), t, unit(v3(math.sin(a), math.cos(a), 0.7))), 0.20 - abs(a) * 0.035 + row * 0.02 + rng.uniform(-0.015, 0.02), 1.35))

# ------------------------------------------------------------------ le Bouc à quatre bras
def bras(S, j, bulk):
    s = j['s']; d = unit(j['E'] - j['S']); f = unit(j['W'] - j['E']); R = frame(j['S'], j['E'], (0, 0, 1)); Q2 = frame(j['E'], j['W'], (0, 0, 1)); S.add(ell(j['S'] + d * 0.045, (0.056 * bulk, 0.084 * bulk, 0.060 * bulk), R), SKIN, 0.045); S.add(cap(j['S'], j['E'], 0.046 * bulk, 0.039 * bulk ** 0.6), SKIN, 0.045); S.add(ell(j['S'] + d * 0.17 + R[:, 2] * 0.018, (0.042 * bulk, 0.086, 0.043 * bulk), R), SKIN, 0.026); S.add(ell(j['S'] + d * 0.15 - R[:, 2] * 0.020, (0.044 * bulk, 0.10, 0.042 * bulk), R), SKIN, 0.026); S.add(cap(j['E'], j['W'], 0.041 * bulk ** 0.6, 0.027 * bulk ** 0.5), SKIN, 0.03); S.add(ell(j['E'] + f * 0.085, (0.047 * bulk, 0.105, 0.043 * bulk), Q2), SKIN, 0.03)
def tonnerre(S, w, J):
    anatomy(S, w, J, 1.16, 1.0)
    for i in (2, 3): j = J[i]; bras(S, j, 1.10); S.add(ell(j['S'] + v3(-j['s'] * 0.045, 0.005, -0.012), (0.075, 0.070, 0.070)), SKIN, 0.05)
    S.save('corps')
    for i in (0, 1):
        j = J[i]; s = j['s']; S.wrap(cap(j['hip'], j['K'], 0.17, 0.12) | cap(j['K'], j['an'], 0.12) | box((0, 1.03, 0), (0.3, 0.075, 0.24)), 0.010, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.15), folds(j['hip'], j['K'], 7, 0.006, s), 0.02, [PANT]); boots(S, j, 0.24, BOOT, 2); T = frame(j['K'], j['an'], (s * .35, 0, 1)); c = j['an'] + unit(j['K'] - j['an']) * 0.25; S.wrap(cyl(c, 0.14, 0.040, T), 0.026, FUR, 'corps', 0.012); S.push(cyl(c, 0.14, 0.06, T), lambda x, y, z: noise(x * 1.6, y * 0.45, z * 1.6, 70, 2) * F(0.007), 0.01, [FUR])
    for i, j in J.items(): # les quatre bras : brassards d'or, bracelets à pointes
        s = j['s']; fd = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); S.wrap(cyl(j['E'] + fd * 0.195, 0.12, 0.068, T), 0.010, LEA, 'corps', 0.004); [S.wrap(cyl(j['E'] + fd * u, 0.12, 0.0085, T), 0.017, ORN, 'corps', 0.002) for u in (0.132, 0.258)]
        for a in np.linspace(0, TAU, 8)[:-1]: q = math.cos(a) * T[:, 0] + math.sin(a) * T[:, 2]; p, n = S.snap(j['E'] + fd * 0.195 + q * 0.15, -q); spike(S, p, n, 0.0095, 0.032, ORN)
        d = unit(j['E'] - j['S']); T = frame(j['S'], j['E'], (0, 0, 1)); S.wrap(cyl(j['S'] + d * 0.200, 0.12, 0.012, T @ euler(0.1, 0, 0)), 0.009, ORN, 'corps', 0.003); S.wrap(cyl(j['S'] + d * 0.228, 0.12, 0.005, T @ euler(-0.1, 0, 0)), 0.008, ORN, 'corps', 0.003)
    # pagne de fourrure : pièce à part
    def pelt(x, y, z): k = np.clip((F(1.09) - y) / F(0.30), 0, 1.1); r = np.sqrt((x / F(0.174 * w)) ** 2 + ((z + F(0.004)) / F(0.146)) ** 2); d = np.abs((r - 1 - k * F(0.30)) * F(0.15)) - F(0.014) - noise(x * 1.6, y * 0.4, z * 1.6, 60, 2) * F(0.0075); return np.maximum(d, np.maximum(y - F(1.10), F(0.80) + noise(x, z, y * 0, 16, 2) * F(0.045) - y)) - F(0)
    C = S.tissu('jupe', (-0.38, 0.68, -0.30), (0.38, 1.12, 0.30)); C.add(fn(pelt, (-0.36, 0.70, -0.28), (0.36, 1.10, 0.28)), FUR); C.pli = (poids.JUPE, 1.10, 0.76); C.tris = 1300; S.reunis(); belt(S, 1.095, 0.032, 0.014, LEA, 0.03, 'taille', ORN, 0); p, n = sur(S, 0, 1.095); crane(S, p + v3(0, 0, 0.012), 0.046, BONE, DARK, None, GLOW)
    # mantelet de fourrure sur les épaules, colliers de crocs, côtes d'os
    mt = (ell((0, 1.585, -0.030), (0.215 * w, 0.085, 0.135)) | cap((-0.19 * w, 1.560, -0.02), (0.19 * w, 1.560, -0.02), 0.085)) - ell((0, 1.545, 0.13), (0.120, 0.120, 0.11)); S.wrap(mt, 0.030, FUR, 'corps', 0.014, 0.006); S.push(box((0, 1.56, -0.02), (0.36, 0.16, 0.24)), lambda x, y, z: noise(x * 1.5, y * 0.5, z * 1.5, 62, 2) * F(0.010), 0.02, [FUR])
    fil(S, [(-0.105, 1.575, 0.060), (-0.085, 1.490, 0.128), (0, 1.440, 0.150), (0.085, 1.490, 0.128), (0.105, 1.575, 0.060)], 0.0058, LEA2, 0.001, None, 7)
    for a in np.linspace(-1, 1, 9): p, n = sur(S, a * 0.092, 1.442 + a * a * 0.055); S.add(cap(p, p + v3(a * 0.018, -0.052 + abs(a) * 0.014, 0.010), 0.0108, 0.0018), BONE, 0.002); S.add(torus(p, 0.0085, 0.0028, euler(1.4, 0, 0)), ORN, 0.001)
    for s in sg:
        for q in range(4): y = 1.330 - q * 0.047; P0 = [sur(S, s * x, yy, 'corps')[0] + v3(0, 0, 0.003) for x, yy in ((0.030, y), (0.070, y + 0.010), (0.108, y - 0.004))]; fil(S, P0, 0.0105 - q * 0.0008, BONE, 0.006, 0.004, 5)
        p, n = S.snap((s * 0.215 * w, 1.90, -0.02), (0, -1, 0)); corne(S, [p, p + v3(s * 0.045, 0.045, -0.005), p + v3(s * 0.070, 0.115, 0.004)], 0.023, 0.002, BONE, (0.10,), 0.05, 6)
        for q in range(2): p, n = S.snap((s * (0.115 + q * 0.055) * w, 1.90, -0.055), (0, -1, 0)); spike(S, p, unit(v3(s * 0.3, 1, -0.35)), 0.017, 0.062, ORN)
    # épines dorsales
    for q in range(7): p, n = dos(S, 0, 1.56 - q * 0.066); S.add(cap(p, p + unit(v3(0, 0.45, -1)) * (0.070 - abs(q - 2) * 0.006), 0.0165, 0.002), BONE, 0.008)
def head_tonnerre(S):
    skull(S, 1, 1.05); hairline(S); S.wrap(ell((0, 0.205, 0.085), (0.088, 0.086, 0.088)), 0.012, BONE, 'peau', 0.004)
    # long crâne de bouc : museau, arcades, fosses, dents, mâchoire
    for a, b, r, q in [((0, 0.205, 0.080), (0, 0.140, 0.128), 0.056, 0.041), ((0, 0.140, 0.128), (0, 0.055, 0.160), 0.041, 0.029), ((0, 0.055, 0.160), (0, 0.012, 0.166), 0.029, 0.023)]: S.add(cap(a, b, r, q), BONE, 0.022)
    S.add(ell((0, 0.262, 0.050), (0.060, 0.044, 0.060)), BONE, 0.02); fil(S, [(0, 0.300, 0.075), (0, 0.235, 0.132), (0, 0.160, 0.170), (0, 0.090, 0.188)], 0.010, BONE, 0.014, 0.005, 6)
    for s in sg:
        S.add(cap((s * 0.026, 0.236, 0.104), (s * 0.086, 0.222, 0.058), 0.020, 0.016), BONE, 0.012); S.add(cap((s * 0.074, 0.190, 0.072), (s * 0.034, 0.100, 0.138), 0.014, 0.010), BONE, 0.012); S.cut(ell((s * 0.050, 0.192, 0.112), (0.0235, 0.0200, 0.034), euler(0, s * 0.5, s * -0.25)), 0.008, DARK); S.add(ball((s * 0.047, 0.190, 0.086), 0.0135), GLOW); S.cut(ell((s * 0.0125, 0.052, 0.190), (0.0072, 0.026, 0.018), euler(0.2, 0, s * 0.18)), 0.004, DARK); S.cut(ell((s * 0.064, 0.128, 0.105), (0.014, 0.030, 0.022), euler(0, 0, s * 0.35)), 0.008, DARK)
        for q in range(6): z = 0.182 - q * 0.0125; x = 0.0065 + q * 0.0075; S.add(cap((s * x, 0.004 + q * 0.0075, z), (s * x, -0.020 + q * 0.0075 - (q == 2) * 0.020, z - 0.002), 0.0052 + 0.001 * (q == 2), 0.0028), BONE, 0.001)
        fil(S, [(s * 0.064, 0.115, 0.030), (s * 0.052, 0.030, 0.078), (s * 0.030, -0.030, 0.135), (s * 0.010, -0.040, 0.165)], 0.0145, BONE, 0.006, 0.010, 6)
        for q in range(4): S.add(cap((s * (0.012 + q * 0.0085), -0.030 + q * 0.006, 0.160 - q * 0.013), (s * (0.012 + q * 0.0085), -0.006 + q * 0.007 + (q == 1) * 0.016, 0.162 - q * 0.013), 0.0050, 0.0018), BONE, 0.001)
        fil(S, [(s * 0.005, 0.300, 0.086), (s * 0.016, 0.268, 0.112), (s * 0.007, 0.232, 0.134), (s * 0.018, 0.192, 0.146), (s * 0.010, 0.150, 0.166)], 0.0018, GLOW, 0.001, 0.0010, 4, True)
        # cornes de bélier doubles : la grande spirale cerclée d'or, la petite droite
        pts = []; n = 58
        for i in range(n + 1): u = i / n; a = 0.95 + u * 1.55 * TAU; q = 0.112 * (1 - 0.66 * u); pts.append(v3(s * (0.112 + u * 0.110 + 0.022 * math.sin(a)), 0.250 + math.sin(a) * q - 0.012, -0.066 - math.cos(a) * q + 0.045))
        rs = [0.047 * (1 - i / n) ** 0.75 + 0.0045 for i in range(n + 1)]; [S.add(cap(pts[i], pts[i + 1], rs[i] * (1.085 if i % 2 else 0.925), rs[i + 1]), HORN, 0.004) for i in range(n)]
        for u in (0.06, 0.30, 0.52): i = int(u * n); S.add(cyl(pts[i], rs[i] * 1.18, rs[i] * 0.30, frame(pts[i + 1], pts[i], (0.1, 0.2, 1)), 0.003), ORN, 0.001)
        S.add(cap((s * 0.048, 0.276, 0.030), (s * 0.112, 0.276, -0.004), 0.032, 0.040), HORN, 0.012); corne(S, [(s * 0.030, 0.290, 0.040), (s * 0.044, 0.360, 0.030), (s * 0.070, 0.430, 0.005), (s * 0.082, 0.500, -0.040)], 0.020, 0.002, HORN, (0.14, 0.5), 0.06, 8)
    p = v3(0, 0.262, 0.120); S.add(ell(p, (0.015, 0.020, 0.012)), ORN, 0.003); S.add(ell(p + v3(0, 0, 0.007), (0.009, 0.013, 0.008)), GLOW)
    S.push(box((0, 0.13, 0.1), (0.12, 0.20, 0.13)), lambda x, y, z: noise(x, y, z, 40, 2) * F(0.0013), 0.01, [BONE])
HORN = MET2

# ------------------------------------------------------------------ le Chevalier-dragon
def vesper(S, w, J):
    anatomy(S, w, J, 0.94, 0.4)
    for j in J.values(): S.wrap(cap(j['hip'], j['K'], 0.16, 0.10) | cap(j['K'], j['an'], 0.10) | box((0, 1.04, 0), (0.3, 0.085, 0.2)), 0.007, PANT, 'corps', 0.004); S.push(cap(j['hip'], j['K'], 0.13), folds(j['hip'], j['K'], 7, 0.0045, j['s']), 0.02, [PANT]); S.tube([S.snap(j['hip'] + (j['K'] - j['hip']) * u + v3(j['s'] * 0.3, 0, 0.02), v3(-j['s'], 0, 0))[0] for u in np.linspace(0.15, 0.95, 12)], 0.0036, MET, 0.001); boots(S, j, 0.40, BOOT, 5); greve(S, j, PLATE, MET, 'botte', 0.10, 0.36, 0.010, 0.050); genou(S, j, PLATE, MET, 'corps', 0.070)
    S.wrap(box((0, 1.30, 0), (0.3, 0.20, 0.3)), 0.006, LEA2, 'corps', 0.004); C = tails(S, w, CLOTH, CLOTH2, 1.10, 0.32, 0.21, 0.040, 0.011, 0.4, 0.035, 0.03, 0.12); C.push(box((0, 0.7, -0.2), (0.5, 0.40, 0.4)), filigrane(13, 0.0022, 6, 0.13), 0.02, [CLOTH])
    op = fn(lambda x, y, z: (F(0.028) + np.clip(y - F(1.10), 0, 1) * F(0.13) - np.abs(x)) * 0.9 - (z < 0) * F(9), (-0.5, 0.9, -0.5), (0.5, 1.8, 0.5)); S.wrap(box((0, 1.33, 0), (0.24 * w + 0.03, 0.27, 0.3), 0.05) & op, 0.015, CLOTH, 'corps', 0.006, 0.0); S.push(box((0, 1.36, -0.13), (0.13, 0.20, 0.13), 0.04), filigrane(17, 0.0034, 11, 0.18), 0.02, [CLOTH])
    for j in J.values():
        s = j['s']; e = j['E'] + (j['W'] - j['E']) * 0.80; S.wrap(cap(j['S'] + v3(-s * 0.02, 0.03, 0), j['E'], 0.115, 0.10) | cap(j['E'], e, 0.10, 0.10), 0.013, CLOTH, 'corps', 0.005, 0.02); S.push(cap(j['S'], j['E'], 0.12), folds(j['S'], j['E'], 6, 0.0055, s), 0.03, [CLOTH]); S.push(cap(j['E'], e, 0.11), folds(j['E'], e, 6, 0.005, s + 3), 0.03, [CLOTH]); fd = unit(j['W'] - j['E']); T = frame(j['E'], j['W'], (0, 0, 1)); S.wrap(cyl(e - fd * 0.030, 0.13, 0.034, T), 0.022, CLOTH2, 'corps', 0.005); S.wrap(cyl(e - fd * 0.064, 0.13, 0.0048, T), 0.026, MET, 'corps', 0.002); S.wrap(cyl(e + fd * 0.002, 0.13, 0.0042, T), 0.025, MET, 'corps', 0.002)
        # revers, passepoil, épaulières en écailles de dragon à trois rangs
        S.tube([(s * 0.036, 1.10, 0.118), (s * 0.048, 1.22, 0.119), (s * 0.066, 1.36, 0.125), (s * 0.082, 1.47, 0.117), (s * 0.078, 1.56, 0.083)], 0.017, CLOTH2, 0.004, r1=0.026); S.tube([S.snap((s * (0.040 + max(0, y - 1.1) * 0.13), y, 0.4), (0, 0, -1))[0] for y in np.linspace(1.09, 1.50, 14)], 0.0034, MET, 0.001)
        rivets(S, [sur(S, s * (0.074 + (y - 1.1) * 0.16), y) for y in np.linspace(1.13, 1.40, 5)], 0.0095, MET)
        for q in range(3): c = j['S'] + unit(j['E'] - j['S']) * (-0.010 + q * 0.044) + v3(s * 0.012, 0.022 - q * 0.004, 0); reg = ell(c, (0.094 - q * 0.006, 0.044, 0.098 - q * 0.006), frame(j['S'], j['E'], (0, 0, 1)) @ euler(0, 0, -s * 0.15)); S.wrap(reg, 0.036 - q * 0.008, PLATE, 'corps', 0.005); S.wrap(Bord(reg, 0.0045), 0.040 - q * 0.008, MET, 'corps', 0.003, 0.002)
        for q in range(3): p, n = S.snap(j['S'] + v3(s * (0.02 + q * 0.035), 0.2, (q - 1) * 0.02), (0, -1, 0)); spike(S, p, n + v3(s * 0.25, 0.3, 0), 0.0135, 0.060 + 0.016 * (q == 1), MET)
        fd = unit(j['W'] - j['E']); chaine(S, [S.snap(j['S'] + v3(s * 0.075, 0.0, 0.3), (0, 0, -1))[0] + v3(0, 0, 0.006), sur(S, s * 0.140, 1.44)[0] + v3(0, 0, 0.010), sur(S, s * 0.085, 1.45)[0] + v3(0, 0, 0.008)], 0.0082, CHAIN)
    def collar(x, y, z): a = np.arctan2(x, z); h = F(0.100) + (1 - np.cos(a)) * F(0.038); k = np.clip((y - F(1.575)) / F(0.12), 0, 1.4); r = np.sqrt((x / F(1.05)) ** 2 + (z + F(0.018)) ** 2) - (F(0.082) + k * F(0.036)); op = F(0.46) - np.abs(a); return np.maximum(np.maximum(np.abs(r) - F(0.0055), np.maximum(y - F(1.580) - h, F(1.55) - y)), op * F(0.09))
    S.add(fn(collar, (-0.17, 1.54, -0.19), (0.17, 1.77, 0.16)), CLOTH2, 0.004); belt(S, 1.075, 0.022, 0.012, LEA, 0.05, 'taille', MET, 1.15); belt(S, 1.03, 0.014, 0.012, LEA2, -0.16, 'taille', MET, 0)
    for q, y in enumerate(np.linspace(1.15, 1.32, 5)): S.tube([S.snap((x, y + abs(x) * 0.15, 0.4), (0, 0, -1))[0] for x in np.linspace(-0.036, 0.036, 5)], 0.0038, MET, 0.001)
    fil(S, [(-0.055, 1.565, 0.078), (-0.035, 1.51, 0.112), (0, 1.475, 0.124), (0.035, 1.51, 0.112), (0.055, 1.565, 0.078)], 0.0032, MET, n=4); S.add(ell((0, 1.462, 0.126), (0.017, 0.023, 0.008)), MET, 0.002); S.add(ell((0, 1.462, 0.133), (0.010, 0.015, 0.005)), GLOW)
def head_vesper(S):
    corps.head_vesper0(S)
    for s in sg: corne(S, [(s * 0.072, 0.250, 0.050), (s * 0.104, 0.300, 0.012), (s * 0.120, 0.360, -0.045), (s * 0.108, 0.415, -0.100)], 0.0155, 0.0018, MET, None, 0.05, 7); fil(S, [(s * 0.070, 0.200, 0.066), (s * 0.104, 0.222, 0.018), (s * 0.136, 0.256, -0.030)], 0.0095, MET, 0.006, 0.0016, 6)

# ------------------------------------------------------------------ teintes
def tatouages(v, m, col, orm):
    """Runes incandescentes : buste et quatre bras."""
    corps.runes(v, m, col, orm); x, y, z = v.T; on = (m == SKIN) & (np.abs(x) > 0.24); n = noise(np.abs(x), y, z, 15, 1); f = np.exp(-(n / 0.085) ** 2) * on * step(0.24, 0.30, np.abs(x)); k = f[:, None]; col[:] = col * (1 - k) + hx(0xb050ff) * k; orm[:, 2] = np.maximum(orm[:, 2], f * 0.55)
def braises(v, m, col, orm):
    """Veines de braise sous la peau du forgeron, sur les bras."""
    x, y, z = v.T; on = (m == SKIN) & (np.abs(x) > 0.27); n = noise(x, y, z, 13, 2); f = np.exp(-(n / 0.07) ** 2) * on; k = f[:, None]; col[:] = col * (1 - k) + hx(0xff6a1a) * k; orm[:, 2] = np.maximum(orm[:, 2], f * 0.50)
TEINTE = dict(magne=braises, tonnerre=tatouages)
def palette(n):
    P_ = corps.palette0(n); gold = Mat(0xc8902e, 0x8f6320, g=0.86, m=0.95, wear=0.7, wc=0xffe09a, dirt=0.75, vary=0.6, gv=0.14); sil = Mat(0xb4bcc8, 0x7a828e, g=0.86, m=0.95, wear=0.6, wc=0xffffff, dirt=0.8, vary=0.6, gv=0.14)
    if n == 'magne': P_.update({ORN: gold, PLATE: Mat(0x5a5f69, 0x33363d, g=0.72, m=0.9, wear=0.95, wc=0xd8dee8, dirt=0.85, vary=0.9, gv=0.22, grain=0.18, scale=80), PLATE2: Mat(0x2c2e35, 0x1a1b20, g=0.70, m=0.88, wear=1.0, wc=0xa8b0bc, dirt=0.7, vary=0.8), MAIL: Mat(0x6a6f78, 0x3c4048, g=0.74, m=0.9, wear=0.7, wc=0xc8d0dc, dirt=1.0), GEM: Mat(0xff5a1a, g=0.8, e=1.0), CHAIN: gold, RUNE: gold})
    if n == 'ivoire': P_.update({ORN: Mat(0xc0a060, 0x86683a, g=0.86, m=0.95, wear=0.7, wc=0xffeec0, dirt=0.8), PLATE: sil, PLATE2: sil, MAIL: sil, CHAIN: sil, GEM: Mat(0x2fa8d8, 0x14608c, g=0.95, e=0.35), RUNE: sil, CLOTH: Mat(0x1c2634, 0x0f141d, g=0.26, grain=0.16, scale=300, dirt=0.55, vary=0.7, wear=0.35, wc=0x5a708c)})
    if n == 'tonnerre': P_.update({ORN: gold, PLATE: gold, PLATE2: gold, MAIL: gold, CHAIN: gold, GEM: Mat(0xc060ff, g=0.8, e=1.0), RUNE: gold, HORN: Mat(0x4a3a2c, 0x241a12, g=0.48, grain=0.3, scale=70, dirt=1.0, wear=0.7, wc=0xc0a47c, vary=1.0), SKIN: Mat(0x8a5a5e, 0x5e3a46, g=0.42, grain=0.10, scale=260, dirt=0.6, vary=0.6)})
    if n == 'vesper': P_.update({ORN: gold, PLATE: Mat(0x7a1018, 0x3e080e, g=0.88, m=0.55, wear=0.8, wc=0xff9a7a, dirt=0.8, vary=0.8), PLATE2: gold, MAIL: gold, CHAIN: gold, GEM: gold, RUNE: gold})
    return P_

# Décors sculptés, un paquet par ambiance. Usage : python decors.py <foundry|comet|nave|storm|fjord|ossuary|desert> [vite]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *; from atelier import *
from sculpt import box as sbox, cyl as scyl, ball as sball, torus as storus
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); TMP = os.environ.get('LARSEN_TMP', ''); FAST = 'vite' in sys.argv
TAU = 2 * math.pi; sg = (-1, 1); A, B_, C, D, G = 1, 2, 3, 4, 5  # matières : principale, creux, métal, sombre, lueur
STONE = Mat(0x5d5c64, 0x3f3e47, g=0.22, grain=0.4, scale=70, dirt=1.0, wear=0.5, wc=0xa3a2ab, vary=1.0); OSS = Mat(0xd8caa6, 0x9d875d, g=0.36, grain=0.25, scale=80, dirt=1.0, wear=0.45, wc=0xf7eed6, vary=1.0); DK = Mat(0x0c0a0c, g=0.25); WD = Mat(0x5a3a22, 0x331f12, g=0.32, grain=0.35, scale=90, dirt=1.0, wear=0.7, wc=0xb1845a, vary=1.0); ORG = Mat(0xc18a38, 0x84571c, g=0.8, m=0.95, wear=0.7, wc=0xffdf9a, dirt=0.7, vary=0.8)
IR = Mat(0x37332f, 0x231f1d, g=0.55, m=0.75, wear=0.9, wc=0x9b9085, grain=0.2, scale=60, vary=0.9); RUST = Mat(0x6a3a20, 0x43241a, g=0.35, m=0.45, wear=0.7, wc=0xb0764a, grain=0.35, scale=55); COP = Mat(0xb4632c, 0x7d3f1a, g=0.85, m=1.0, wear=0.4, wc=0xffc08a)

def curve(P, k=8):
    P = [np.asarray(p, float) for p in P]; out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for q in range(k): t = q / k; out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-1]]
def ring(S, P, r0, r1, m, k=0.004, amp=0.07, pw=0.8, r2=None):
    """Corne annelée le long d'une courbe."""
    n = len(P) - 1; r = [r1 + (r0 - r1) * (1 - i / n) ** pw for i in range(n + 1)]
    for i in range(n): S.add(cap(P[i], P[i + 1], r[i] * (1 + amp * (1 if i % 2 else -1)), r[i + 1]), m, k)
def cracks(S, seed, c, r, n, R, m=B_, w=0.0022):
    """Fêlures : marches au hasard collées à la surface."""
    g = np.random.default_rng(seed)
    for _ in range(n):
        d = unit(g.normal(0, 1, 3)); p, nn = S.snap(np.asarray(c) + d * r, -d, far=r * 1.2); q = [p]; t = unit(np.cross(nn, g.normal(0, 1, 3)))
        for _ in range(R): t = unit(t + g.normal(0, 0.45, 3)); p2, nn = S.snap(q[-1] + t * 0.02 + nn * 0.02, -nn, far=0.06); q.append(p2)
        S.tube(q, w * 1.25, None, 0.002, cut=True, r1=w * 0.3)

# ------------------------------------------------------------------ sculptures (à taille humaine, agrandies par le jeu)
def demon(S):
    """Face de fonte du marteau-pilon."""
    S.add(sbox((0, 0, -0.05), (0.27, 0.215, 0.05), 0.02), A); S.add(ell((0, 0.02, 0.0), (0.185, 0.195, 0.10)), A, 0.04); S.add(cap((0, 0.10, 0.08), (0, -0.035, 0.135), 0.024, 0.040), A, 0.03); S.add(ell((0, -0.085, 0.07), (0.115, 0.06, 0.055)), A, 0.03)
    for s in sg:
        S.tube(curve([(s * 0.012, 0.072, 0.105), (s * 0.07, 0.085, 0.108), (s * 0.13, 0.135, 0.075), (s * 0.175, 0.19, 0.03)], 5), 0.026, A, 0.02, r1=0.010); S.cut(ell((s * 0.072, 0.045, 0.108), (0.040, 0.019, 0.045), euler(0, 0, s * 0.35)), 0.01, D); S.add(ell((s * 0.072, 0.045, 0.078), (0.036, 0.017, 0.012), euler(0, 0, s * 0.35)), G); S.add(ell((s * 0.115, -0.015, 0.075), (0.045, 0.032, 0.035)), A, 0.03); S.cut(sball((s * 0.022, -0.045, 0.172), 0.012), 0.008, D)
        ring(S, curve([(s * 0.13, 0.15, 0.03), (s * 0.22, 0.20, 0.04), (s * 0.285, 0.13, 0.08), (s * 0.26, 0.03, 0.13), (s * 0.205, 0.0, 0.165)], 7), 0.045, 0.006, C); S.add(ell((s * 0.19, 0.02, 0.0), (0.03, 0.06, 0.02), euler(0, 0, -s * 0.5)), A, 0.01)
    S.cut(ell((0, -0.105, 0.115), (0.098, 0.030, 0.06)), 0.012, D); S.add(sbox((0, -0.105, 0.055), (0.095, 0.028, 0.010)), G)
    for i in range(9): x = (i - 4) * 0.021; f = abs(i - 4) == 2; S.add(cap((x, -0.078, 0.112 - abs(x) * 0.35), (x, -0.105 - f * 0.018, 0.120 - abs(x) * 0.35), 0.0095, 0.003), C, 0.002); S.add(cap((x + 0.009, -0.138, 0.110 - abs(x) * 0.3), (x + 0.009, -0.112 + f * 0.012, 0.118 - abs(x) * 0.3), 0.009, 0.003), C, 0.002)
    for s in sg:
        for t in sg: S.add(sball((s * 0.24, t * 0.185, 0.0), 0.017), C, 0.003)
    S.push(sbox((0, 0, 0), (0.4, 0.4, 0.3)), lambda x, y, z: noise(x, y, z, 28, 3) * F(0.0016), 0.01)
def rocher(S):
    S.add(ell((0, 0.02, 0), (0.33, 0.085, 0.26)), A); S.add(cap((0.02, -0.02, 0), (0.0, -0.34, 0.02), 0.20, 0.03), A, 0.08); S.add(cap((0.16, -0.02, 0.05), (0.13, -0.22, 0.04), 0.10, 0.02), A, 0.05); S.add(cap((-0.17, -0.02, -0.04), (-0.15, -0.26, -0.02), 0.10, 0.02), A, 0.05)
    def f(x, y, z): n = noise(x, y * 0.55, z, 9, 3); return np.round(n * 2.2) / F(2.2) * F(0.020) + n * F(0.012) + noise(x, y, z, 45, 2) * F(0.003)
    S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), f, 0.01)
    for a, b, r in [((-0.12, 0.06, 0.05), (-0.17, 0.27, 0.07), 0.034), ((-0.07, 0.06, 0.06), (-0.05, 0.20, 0.10), 0.025), ((-0.17, 0.05, 0.02), (-0.26, 0.17, 0.02), 0.022), ((0.18, 0.05, -0.02), (0.22, 0.20, -0.03), 0.026), ((0.07, -0.18, 0.08), (0.11, -0.33, 0.14), 0.022)]: d = unit(np.subtract(b, a)); L = np.linalg.norm(np.subtract(b, a)); Rr = frame(b, a, (0.3, 0.2, 0.9)); S.add(P(lambda x, y, z, r=r, L=L: np.maximum(np.maximum(np.maximum(np.abs(x), np.abs(x) * F(0.5) + np.abs(z) * F(0.866)) - F(r), np.abs(y) - F(L / 2)), (y + np.maximum(np.abs(x), np.abs(x) * F(0.5) + np.abs(z) * F(0.866)) * F(1.4)) - F(L / 2)), (r * 1.2, L / 2, r * 1.2), (np.add(a, b)) / 2, Rr), G)
def gargouille(S):
    S.add(sbox((0, -0.30, 0.0), (0.17, 0.045, 0.17), 0.01), A); S.add(ell((0, -0.06, -0.02), (0.10, 0.13, 0.085)), A); S.add(ell((0, 0.06, 0.03), (0.125, 0.085, 0.085)), A, 0.04); S.add(cap((0, 0.09, 0.07), (0, 0.16, 0.14), 0.05, 0.046), A, 0.03); S.add(ell((0, 0.185, 0.165), (0.056, 0.055, 0.062)), A, 0.02); S.add(cap((0, 0.165, 0.20), (0, 0.150, 0.245), 0.036, 0.027), A, 0.02); S.cut(sbox((0, 0.142, 0.25), (0.030, 0.006, 0.045)), 0.004, D)
    for s in sg:
        S.add(cap((s * 0.07, -0.16, 0.0), (s * 0.165, -0.10, 0.12), 0.055, 0.042), A, 0.03); S.add(cap((s * 0.165, -0.10, 0.12), (s * 0.12, -0.24, 0.08), 0.040, 0.026), A, 0.015); S.add(cap((s * 0.12, -0.245, 0.09), (s * 0.13, -0.25, 0.16), 0.030, 0.022), A, 0.015); S.add(cap((s * 0.12, 0.085, 0.03), (s * 0.185, -0.03, 0.10), 0.042, 0.032), A, 0.03); S.add(cap((s * 0.185, -0.03, 0.10), (s * 0.10, -0.09, 0.19), 0.031, 0.022), A, 0.012)
        for i in range(4): S.add(cap((s * (0.095 + i * 0.013), -0.09, 0.185), (s * (0.090 + i * 0.018), -0.145, 0.198), 0.010, 0.003), A, 0.006); S.add(cap((s * (0.105 + i * 0.016), -0.255, 0.165), (s * (0.10 + i * 0.020), -0.285, 0.198), 0.011, 0.003), A, 0.006)
        S.cut(ell((s * 0.026, 0.195, 0.216), (0.014, 0.010, 0.014), euler(0, 0, s * 0.3)), 0.004, D); S.add(sball((s * 0.025, 0.194, 0.206), 0.0085), G); S.tube(curve([(s * 0.008, 0.205, 0.222), (s * 0.032, 0.215, 0.212), (s * 0.055, 0.235, 0.18)], 4), 0.010, A, 0.008); ring(S, curve([(s * 0.035, 0.225, 0.155), (s * 0.075, 0.275, 0.13), (s * 0.07, 0.34, 0.15), (s * 0.045, 0.375, 0.185)], 6), 0.019, 0.002, A); S.add(cap((s * 0.05, 0.19, 0.15), (s * 0.115, 0.235, 0.12), 0.017, 0.002), A, 0.008); S.add(cap((s * 0.018, 0.142, 0.250), (s * 0.018, 0.120, 0.254), 0.005, 0.001), A, 0.002)
        W = curve([(s * 0.05, 0.08, -0.05), (s * 0.12, 0.27, -0.10), (s * 0.17, 0.42, -0.07)], 6); S.tube(W, 0.020, A, 0.012, r1=0.012); S.add(cap(W[-1], (s * 0.18, 0.48, -0.03), 0.010, 0.001), A, 0.004)
        for tx, ty in ((0.33, 0.18), (0.31, -0.02), (0.22, -0.15)): S.tube(curve([W[-1], (s * (0.12 + tx * 0.5), (0.42 + ty) / 2 + 0.05, -0.12), (s * tx, ty, -0.11)], 6), 0.010, A, 0.006, r1=0.003)
        def web(x, y, z, s=s): a = (x * F(s)); lim = np.maximum(np.maximum(F(0.05) - a, a - F(0.17) - (F(0.42) - y) * F(0.62)), F(-0.16) - y + np.abs(np.sin(a * 24)) * F(0.04) + np.maximum(a - F(0.21), 0) * F(1.7)); return np.maximum(np.maximum(np.abs(z + F(0.10) + np.sin(a * 22) * F(0.008)) - F(0.0065), lim), y - F(0.42) - (a - F(0.17)) * F(0.8))
        S.add(fn(web, (min(s * 0.03, s * 0.37), -0.20, -0.14), (max(s * 0.03, s * 0.37), 0.43, -0.06)), A, 0.008)
    S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), lambda x, y, z: noise(x, y, z, 22, 3) * F(0.0022), 0.01)
def proue(S):
    """Figure de proue : col en S et tête de dragon taillés dans le chêne, regard vers +z."""
    N = curve([(0, -0.62, -0.10), (0, -0.40, -0.02), (0, -0.16, -0.03), (0, 0.04, -0.09), (0, 0.20, -0.08), (0, 0.28, 0.02)], 8); n = len(N) - 1
    for i in range(n): S.add(cap(N[i], N[i + 1], 0.105 - 0.045 * i / n, 0.105 - 0.045 * (i + 1) / n), A, 0.01)
    S.add(ell((0, 0.29, 0.05), (0.068, 0.062, 0.085)), A, 0.03); S.add(cap((0, 0.29, 0.10), (0, 0.262, 0.255), 0.052, 0.036), A, 0.02); S.add(ell((0, 0.285, 0.265), (0.036, 0.030, 0.026)), A, 0.012); S.cut(P(lambda x, y, z: np.maximum(np.abs(y + (z * F(0.18))) - F(0.010) - np.maximum(z, 0) * F(0.10), F(-0.105) - z), (0.2, 0.06, 0.14), (0, 0.243, 0.215)), 0.006, D); S.tube(curve([(0, 0.238, 0.09), (0, 0.222, 0.18), (0, 0.250, 0.30), (0, 0.285, 0.335)], 6), 0.0085, C, 0.003, r1=0.004)
    for s in sg:
        S.add(ell((s * 0.046, 0.318, 0.105), (0.018, 0.017, 0.022)), G); S.add(storus((s * 0.049, 0.318, 0.105), 0.021, 0.006, euler(0, 0, 1.5708)), C, 0.002); S.tube(curve([(s * 0.018, 0.325, 0.20), (s * 0.045, 0.35, 0.12), (s * 0.072, 0.36, 0.03), (s * 0.085, 0.41, -0.05)], 6), 0.016, A, 0.012, r1=0.005); S.add(storus((s * 0.024, 0.300, 0.272), 0.011, 0.005, euler(1.0, 0, 0)), A, 0.003)
        ring(S, curve([(s * 0.045, 0.335, 0.0), (s * 0.075, 0.42, -0.06), (s * 0.07, 0.50, -0.05), (s * 0.045, 0.545, 0.0)], 7), 0.022, 0.003, C, 0.003)
        for i in range(7): z = 0.265 - i * 0.022; S.add(cap((s * 0.030, 0.262, z), (s * 0.031, 0.240, z), 0.0068, 0.001), C, 0.001); S.add(cap((s * 0.028, 0.212, z - 0.008), (s * 0.029, 0.234, z - 0.008), 0.006, 0.001), C, 0.001)
        for i in range(8): # crinière en volutes
            p = N[-3 - i * 4]; p2 = p + v3(s * 0.035, 0.03, -0.085); S.tube(curve([p + v3(s * 0.055, 0, 0.0), p + v3(s * 0.075, 0.02, -0.05), p2 + v3(s * 0.005, 0.03, -0.01), p2 + v3(s * 0.0, 0.055, 0.015), p2 + v3(-s * 0.005, 0.040, 0.030)], 5), 0.0125, A, 0.006, r1=0.006) if i < 7 else None
        for t in (0, 1): K = [N[i] + v3(s * (0.100 - 0.045 * i / n), 0, 0.0) + v3(0, 0, 0.045 * np.sin(i * 0.62 + t * np.pi)) for i in range(2, n - 5)]; S.tube(K, 0.0085, C if t else A, 0.003)
    S.push(sbox((0, 0, 0), (0.4, 0.8, 0.6)), lambda x, y, z: np.sin((z * 70 + x * 40 + noise(x, y * 0.25, z, 16, 2) * 3.5)) * F(0.0009), 0.01, [A])
def falaise(S):
    """Pan de glace vive, strié et fendu."""
    S.add(sbox((0, 0, -0.10), (0.44, 0.50, 0.10), 0.02), A)
    g = np.random.default_rng(5)
    for i in range(15): x = -0.42 + i * 0.06; h = 0.26 + 0.24 * g.random(); S.add(sbox((x, -0.5 + h, 0.0 + g.uniform(-0.03, 0.05)), (0.038 + 0.02 * g.random(), h, 0.06), 0.004, euler(g.uniform(-0.12, 0.02), g.uniform(-0.6, 0.6), g.uniform(-0.09, 0.09))), A, 0.006)
    S.cut(half((0, 0.45, 0), (-0.25, -1, -0.3)), 0.02); S.push(sbox((0, 0, 0), (0.6, 0.6, 0.4)), lambda x, y, z: np.round(noise(x * 2.2, y * 0.35, z * 2, 11, 2) * 2.5) / F(2.5) * F(0.012) + noise(x, y * 0.3, z, 40, 2) * F(0.003), 0.01); 
    for i in range(7): x = g.uniform(-0.38, 0.38); S.tube([(x + g.normal(0, 0.022), y, 0.13) for y in np.linspace(-0.45, g.uniform(0.0, 0.3), 9)], 0.028, B_, 0.01, cut=True, r1=0.012)
def menhir(S):
    """Pierre runique."""
    S.add(sbox((0, 0, 0), (0.15, 0.42, 0.055), 0.03, euler(0, 0, 0.03)), A); S.cut(half((0, 0.36, 0), (0.5, -1, -0.15)), 0.02); S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), lambda x, y, z: noise(x, y, z, 10, 3) * F(0.012) + noise(x, y, z, 50, 2) * F(0.002), 0.01)
    R = [[(0, -1), (0, 1), (.6, .55), (0, .1)], [(-.5, -1), (-.5, 1), (.5, 0.2), (.5, -1)], [(0, -1), (0, 1)], [(-.5, 1), (.5, 0), (-.5, -1)], [(-.6, .8), (0, -.2), (.6, .8)], [(0, -1), (0, 1), (.7, .4)], [(0, 1), (0, -1), (-.6, -.4)]]
    for i, r in enumerate(R): y = 0.25 - i * 0.090; q = [S.snap((px * 0.030 - 0.005, y + py * 0.032, 0.3), (0, 0, -1))[0] for px, py in [r[0]] + [p for p in r[1:]]]; S.tube(q, 0.0072, G, 0.002, cut=True)
    q = [S.snap((np.cos(a) * 0.108, np.sin(a) * 0.335 - 0.02, 0.3), (0, 0, -1))[0] for a in np.linspace(0, TAU, 40)]; S.tube(q, 0.006, B_, 0.002, cut=True)
def crane(S):
    """Crâne géant cornu, sans mâchoire."""
    S.add(ell((0, 0.15, -0.05), (0.158, 0.165, 0.19)), A); S.add(ell((0, 0.02, 0.05), (0.115, 0.11, 0.10)), A, 0.05); S.add(ell((0, -0.055, 0.085), (0.082, 0.050, 0.062)), A, 0.03); S.add(cap((-0.07, 0.108, 0.125), (0.07, 0.108, 0.125), 0.028), A, 0.03)
    for s in sg:
        S.cut(ell((s * 0.063, 0.060, 0.135), (0.043, 0.036, 0.055), euler(0, 0, -s * 0.22)), 0.012, D); S.tube(curve([(s * 0.015, 0.095, 0.158), (s * 0.06, 0.108, 0.155), (s * 0.115, 0.082, 0.115), (s * 0.135, 0.03, 0.07)], 5), 0.017, A, 0.015); S.tube(curve([(s * 0.05, -0.005, 0.135), (s * 0.10, 0.0, 0.105), (s * 0.140, 0.015, 0.04), (s * 0.148, 0.025, -0.04)], 5), 0.019, A, 0.014); S.cut(ell((s * 0.135, 0.075, 0.045), (0.030, 0.05, 0.045)), 0.015); S.cut(ell((s * 0.013, -0.002, 0.155), (0.013, 0.027, 0.035), euler(0, 0, s * 0.25)), 0.004, D); S.cut(ell((s * 0.078, -0.045, 0.125), (0.018, 0.025, 0.02)), 0.012)
        ring(S, curve([(s * 0.10, 0.23, 0.02), (s * 0.22, 0.30, 0.0), (s * 0.35, 0.27, 0.01), (s * 0.42, 0.36, 0.05), (s * 0.40, 0.50, 0.09), (s * 0.33, 0.585, 0.11)], 9), 0.062, 0.004, C, 0.005, 0.06, 0.7); ring(S, curve([(s * 0.05, 0.285, 0.06), (s * 0.075, 0.36, 0.085), (s * 0.06, 0.43, 0.12)], 6), 0.024, 0.002, C, 0.004)
    S.cut(sbox((0, -0.135, 0.02), (0.2, 0.045, 0.25)), 0.006)
    for i in range(12): a = (i - 5.5) * 0.225; x, z = np.sin(a) * 0.074, 0.062 + np.cos(a) * 0.075; L = 0.040 + 0.016 * (i in (3, 8)); S.add(cap((x, -0.075, z - 0.006), (x * 1.0, -0.083 - L, z), 0.0135, 0.0075 if L < 0.05 else 0.003), C, 0.003)
    cracks(S, 11, (0, 0.13, 0.0), 0.30, 14, 9, w=0.003); S.push(sbox((0, 0, 0), (0.6, 0.8, 0.6)), lambda x, y, z: noise(x, y, z, 20, 3) * F(0.0024), 0.01)
def mandibule(S):
    S.tube(curve([(-0.125, 0.07, -0.06), (-0.122, -0.03, -0.03), (-0.095, -0.055, 0.06), (-0.045, -0.062, 0.125), (0.0, -0.064, 0.138), (0.045, -0.062, 0.125), (0.095, -0.055, 0.06), (0.122, -0.03, -0.03), (0.125, 0.07, -0.06)], 7), 0.026, A, 0.012); S.add(ell((0, -0.072, 0.135), (0.045, 0.028, 0.028)), A, 0.02)
    for i in range(12): a = (i - 5.5) * 0.22; x, z = np.sin(a) * 0.078, 0.050 + np.cos(a) * 0.078; L = 0.036 + 0.014 * (i in (2, 9)); S.add(cap((x, -0.052, z), (x, -0.040 + L, z), 0.0130, 0.0075 if L < 0.045 else 0.003), C, 0.003)
    cracks(S, 4, (0, -0.03, 0.03), 0.25, 5, 6); S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), lambda x, y, z: noise(x, y, z, 24, 3) * F(0.0020), 0.01)
def cote(S):
    P_ = curve([(0.02, 0.86, -0.02), (0.20, 0.92, 0.0), (0.42, 0.80, 0.01), (0.55, 0.52, 0.0), (0.56, 0.20, -0.01), (0.50, 0.0, 0.0)], 9); S.tube(P_, 0.052, A, 0.02, r1=0.030); S.tube([p + v3(0, 0, 0.028) for p in P_[4:]], 0.014, A, 0.02); S.add(sball(P_[0], 0.070), A, 0.03); S.add(sball(P_[-1], 0.045), A, 0.02); cracks(S, 6, P_[20], 0.10, 6, 7, w=0.004); S.push(sbox((0.3, 0.4, 0), (0.6, 0.8, 0.6)), lambda x, y, z: noise(x, y, z, 14, 3) * F(0.0040), 0.01)
def tas(S):
    """Pan de mur : crânes humains empilés."""
    g = np.random.default_rng(8); S.add(sbox((0, 0, -0.05), (0.50, 0.40, 0.05)), B_)
    for r in range(6):
        for c in range(9):
            o = v3(-0.47 + c * 0.120 + (r % 2) * 0.060 - 0.02 + g.normal(0, 0.007), -0.34 + r * 0.136 + g.normal(0, 0.006), 0.02 + g.normal(0, 0.012)); R = euler(g.normal(0.05, 0.12), g.normal(0, 0.28), g.normal(0, 0.10)); q = lambda p: tuple(o + R @ v3(*p))
            if abs(o[0]) > 0.47: continue
            S.add(ell(q((0, 0.018, -0.012)), (0.058, 0.063, 0.070), R), A); S.add(ell(q((0, -0.035, 0.022)), (0.040, 0.034, 0.036), R), A, 0.02)
            for s in sg: S.cut(ell(q((s * 0.0225, 0.004, 0.056)), (0.0155, 0.0145, 0.024), R), 0.004, D); S.add(cap(q((s * 0.045, -0.012, 0.025)), q((s * 0.022, -0.020, 0.050)), 0.0075), A, 0.006)
            S.cut(ell(q((0, -0.022, 0.060)), (0.007, 0.012, 0.018), R), 0.002, D)
            for i in range(5): S.cut(cap(q(((i - 2) * 0.009, -0.052, 0.058)), q(((i - 2) * 0.009, -0.068, 0.052)), 0.0016), 0.001, D)
    S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), lambda x, y, z: noise(x, y, z, 40, 2) * F(0.0016), 0.01)
def mesa(S):
    S.add(P(lambda x, y, z: np.sqrt((x / F(1.35)) ** 2 + z * z) - (F(0.29) - y * F(0.13) + np.maximum(F(-0.08) - y, 0) * F(0.75)), (0.92, 0.40, 0.68), (0, 0, 0)) & slab(1, -0.40, 0.30), A); S.push(sbox((0, 0, 0), (1.0, 0.6, 0.8)), lambda x, y, z: np.sin(y * 48 + noise(x, y, z, 4, 1) * 0.8) * F(0.006) + noise(x, y * 0.18, z, 11, 3) * F(0.026) + noise(x, y, z, 40, 2) * F(0.003), 0.01)
def cactus(S):
    S.add(cap((0, -0.45, 0), (0, 0.42, 0), 0.075, 0.060), A)
    for s, y, h in ((-1, 0.0, 0.20), (1, -0.12, 0.30)): S.tube(curve([(s * 0.04, y, 0), (s * 0.17, y, 0), (s * 0.20, y + 0.08, 0), (s * 0.20, y + h, 0)], 6), 0.046, A, 0.02, r1=0.040)
    def f(x, y, z): a = np.arctan2(z, x); b = np.arctan2(z, np.abs(x) - F(0.20)); return np.where(np.abs(x) < 0.09, np.cos(a * 13), np.cos(b * 11)) * F(0.0065)
    S.push(sbox((0, 0, 0), (0.6, 0.6, 0.6)), f, 0.01)
def boeuf(S):
    S.add(ell((0, 0.12, -0.02), (0.085, 0.075, 0.060)), A); S.add(cap((0, 0.10, 0.0), (0, -0.17, 0.045), 0.068, 0.040), A, 0.04); S.add(ell((0, -0.19, 0.045), (0.040, 0.030, 0.026)), A, 0.02)
    for s in sg: S.cut(ell((s * 0.062, 0.055, 0.035), (0.026, 0.030, 0.035)), 0.008, D); S.add(cap((s * 0.045, 0.10, 0.030), (s * 0.095, 0.07, 0.01), 0.015, 0.011), A, 0.01); S.cut(ell((s * 0.016, -0.165, 0.085), (0.010, 0.036, 0.03)), 0.005, D); ring(S, curve([(s * 0.07, 0.15, -0.01), (s * 0.20, 0.17, 0.0), (s * 0.33, 0.21, 0.02), (s * 0.40, 0.32, 0.05), (s * 0.385, 0.42, 0.07)], 8), 0.036, 0.003, C, 0.004, 0.02)
    cracks(S, 5, (0, 0, 0.02), 0.2, 6, 6); S.push(sbox((0, 0, 0), (0.6, 0.8, 0.6)), lambda x, y, z: noise(x, y, z, 26, 3) * F(0.0016), 0.01)

# ------------------------------------------------------------------ mécanique et architecture
def bati():
    """Bâti du marteau-pilon."""
    K = Kit()
    for s in sg:
        K.plate([(s * x, y) for x, y in spline([(1.62, 0, 1), (3.35, 0, 1), (3.05, 1.2), (2.72, 3.2), (2.62, 6.6), (2.70, 8.4, 1), (1.72, 8.4, 1), (1.76, 3.0), (1.70, 1.2)], 4)], -0.62, 0.62, IR, ch=0.12, chz=0.12, back=0.10); K.box((s * 1.70, 4.2, 0), (0.10, 3.9, 0.34), STEEL, None, 0.02); K.bolts([(s * (2.5 + 0.35 * (y < 2)), y, 0.62) for y in np.linspace(0.5, 7.9, 11)], (0, 0, 1), 0.085, STEEL, 0.6); K.bolts([(s * 1.98, y, 0.62) for y in np.linspace(0.5, 7.9, 11)], (0, 0, 1), 0.06, STEEL, 0.6)
        K.tube([(s * 2.9, 1.2, 0.7), (s * 3.1, 2.4, 0.9), (s * 2.95, 5.0, 0.8), (s * 2.3, 7.2, 0.95), (s * 1.0, 8.7, 0.8)], 0.11, COP, 9); [K.torus((s * x, y, z), 0.13, 0.035, IR, euler(0.3, 0, s * 0.1), 12, 6) for x, y, z in ((3.02, 1.9, 0.82), (3.0, 4.3, 0.83), (2.62, 6.3, 0.87))]
    K.box((0, 8.6, 0), (3.1, 0.70, 0.85), IR, None, 0.10); K.box((0, 7.92, 0), (3.25, 0.11, 0.98), RUST, None, 0.03); K.bolts([(x, 8.6 + t, 0.85) for x in np.linspace(-2.8, 2.8, 9) for t in (-0.45, 0.45)], (0, 0, 1), 0.07, STEEL, 0.6); K.lathe([(0.95, 0), (0.95, 0.2), (0.80, 0.25), (0.80, 2.0), (0.92, 2.05), (0.92, 2.25), (0, 2.35)], IR, (0, 9.3, 0), n=26); K.lathe([(0.34, 0), (0.34, 0.03), (0, 0.03)], WHITE, (0, 8.62, 0.86), euler(1.5708, 0, 0), 24); K.torus((0, 8.62, 0.88), 0.36, 0.05, BRASS, euler(1.5708, 0, 0), 28, 8); K.box((0.09, 8.72, 0.905), (0.018, 0.17, 0.01), Mat(0xc02010, g=0.4), euler(0, 0, -0.7))
    K.box((0, 0.9, 0), (1.55, 0.90, 0.85), IR, None, 0.10, 0.92); K.box((0, 1.95, 0), (1.30, 0.18, 0.72), STEEL, None, 0.04); K.box((0, 1.70, 0), (1.45, 0.08, 0.80), RUST, None, 0.02); K.plate([(x * 1.15, y * 1.15) for x, y in FN], 0.80, 0.90, BRASS, (0, 0.95, 0)); return K.build('bati')
FN = [(-0.5, 0.24), (0.32, 0.24), (0.66, 0.14), (0.32, 0.05), (0.15, 0.0), (0.13, -0.14), (0.32, -0.25), (-0.32, -0.25), (-0.13, -0.14), (-0.15, 0.0), (-0.40, 0.08)]
def belier():
    K = Kit(); K.box((0, 0, 0), (1.40, 1.05, 0.66), IR, None, 0.10); K.box((0, -1.02, 0), (1.52, 0.17, 0.78), STEEL, None, 0.04); K.box((0, 0.98, 0), (1.50, 0.10, 0.74), RUST, None, 0.03); K.cyl((0, 1.0, 0), (0, 6.0, 0), 0.30, CHROME, n=18); K.lathe([(0.52, 0), (0.52, 0.25), (0.34, 0.45), (0.30, 0.45)], IR, (0, 1.05, 0), n=20); [K.box((s * 1.46, 0, 0), (0.08, 0.95, 0.38), STEEL, None, 0.02) for s in sg]; K.bolts([(s * 1.25, y, 0.66) for s in sg for y in (-0.7, -0.25, 0.25, 0.7)], (0, 0, 1), 0.075, STEEL, 0.6); return K.build('belier')
def creuset():
    K = Kit(); K.lathe([(0, -0.95), (0.55, -0.92), (0.92, -0.70), (1.10, 0.35), (1.16, 0.62), (1.26, 0.66), (1.26, 0.82), (1.06, 0.82), (1.00, 0.52), (0, 0.50)], IR, n=26); K.lathe([(1.02, 0.56), (0, 0.58)], glow(0xffa030, 1.0), n=26); K.plate([(-0.32, 0), (0.32, 0), (0.18, 0.42), (-0.18, 0.42)], -0.05, 0.03, IR, (0, 0.80, 1.16), euler(1.2, 0, 0)); K.torus((0, -0.15, 0), 1.03, 0.06, RUST, None, 26, 6); K.bolts([(math.sin(a) * 1.08, -0.15, math.cos(a) * 1.08) for a in np.linspace(0, TAU, 17)[:-1]], (0, 1, 0.01), 0.05, STEEL)
    for s in sg: K.cyl((s * 1.0, 0.1, 0), (s * 1.42, 0.1, 0), 0.13, STEEL, n=14); K.tube([(s * 1.36, 0.1, 0), (s * 1.44, 1.2, 0), (s * 1.0, 2.2, 0), (0, 2.6, 0)], 0.075, RUST, 8)
    K.torus((0, 2.75, 0), 0.20, 0.06, STEEL, euler(1.5708, 0, 0), 16, 8); [K.torus((0, 3.05 + i * 0.27, 0), 0.13, 0.045, IR, euler(0, (i % 2) * 1.57, 0) @ euler(1.5708, 0, 0), 10, 6) for i in range(12)]; return K.build('creuset')
def roue():
    K = Kit(); n = 16; pts = []
    for i in range(n):
        for a, r in ((-0.42, 0.86), (-0.25, 1.0), (0.10, 1.0), (0.27, 0.86)): t = (i + a) / n * TAU; pts.append((math.cos(t) * r, math.sin(t) * r))
    K.lathe([(0.66, -0.10), (0.86, -0.10), (0.86, 0.10), (0.66, 0.10), (0.66, -0.10)], IR, n=32, R=euler(1.5708, 0, 0))
    for i in range(n): t = (i - 0.07) / n * TAU; K.box((math.cos(t) * 0.93, math.sin(t) * 0.93, 0), (0.075, 0.055, 0.09), STEEL, euler(0, 0, t), 0.012)
    for i in range(6): t = i / 6 * TAU; K.box((math.cos(t) * 0.42, math.sin(t) * 0.42, 0), (0.27, 0.05, 0.055), IR, euler(0, 0, t), 0.015); K.bolts([(math.cos(t + 0.5) * 0.76, math.sin(t + 0.5) * 0.76, 0.10)], (0, 0, 1), 0.035, BRASS)
    K.lathe([(0.0, -0.18), (0.20, -0.18), (0.22, -0.10), (0.22, 0.10), (0.20, 0.18), (0.09, 0.20), (0.0, 0.20)], RUST, R=euler(1.5708, 0, 0), n=18); K.torus((0, 0, 0.105), 0.60, 0.018, BRASS, euler(1.5708, 0, 0), 30, 5); return K.build('roue')
def poteau():
    """Pilier riveté d'usine, trois mètres, empilable."""
    K = Kit()
    for s in sg: K.box((0, 0, s * 0.30), (0.34, 1.5, 0.035), IR, None, 0.008); K.box((s * 0.30, 0, 0), (0.030, 1.5, 0.28), RUST, None, 0.006)
    for i in range(5):
        for s in sg: K.box((0, -1.2 + i * 0.6, 0.345), (0.40, 0.030, 0.012), IR, euler(0, 0, s * 0.62), 0.004)
    K.bolts([(s * 0.29, y, 0.335) for s in sg for y in np.linspace(-1.35, 1.35, 10)], (0, 0, 1), 0.032, STEEL); K.box((0, 1.42, 0), (0.42, 0.07, 0.40), IR, None, 0.015); return K.build('poteau')
def travee():
    """Travée gothique complète : deux piliers fasciculés et leur ogive."""
    K = Kit(); st = Mat(0x55545c, 0x3a3942, g=0.20, grain=0.3, scale=45, dirt=1, wear=0.7, wc=0x9b9aa4, vary=1); dk = Mat(0x3a3942, 0x292830, g=0.18, grain=0.3, scale=45, wear=0.7, wc=0x7c7b86); w, h = 5.6, 4.4
    for s in sg:
        x = s * w; K.box((x, -1.0, 0), (0.72, 0.28, 0.72), dk, None, 0.05); K.box((x, -0.62, 0), (0.62, 0.12, 0.62), st, None, 0.04)
        for a in range(8): t = a / 8 * TAU; r = 0.17 if a % 2 else 0.22; d = 0.36 if a % 2 else 0.40; c = v3(x + math.cos(t) * d, 0, math.sin(t) * d); K.lathe([(r * 1.35, -0.50), (r * 1.4, -0.42), (r * 1.1, -0.34), (r, -0.28), (r, h - 0.55), (r * 1.15, h - 0.50), (r * 1.15, h - 0.44), (r, h - 0.40), (r * 1.25, h - 0.18), (r * 1.55, h - 0.05)], st, c, n=9)
        K.cyl((x, -0.5, 0), (x, h - 0.1, 0), 0.36, dk, n=10); K.box((x, h + 0.04, 0), (0.72, 0.10, 0.72), st, None, 0.04); [K.ball((x + math.cos(t) * 0.60, h - 0.22, math.sin(t) * 0.60), 0.10, st, 8, (1, 1.3, 1)) for t in np.linspace(0, TAU, 9)[:-1]]
        R = w * 1.30; cx = s * (w - R); m = math.acos(np.clip(-(cx * s) / R, -1, 1)); P_ = [(cx + s * math.cos(a) * R, h + 0.1 + math.sin(a) * R) for a in np.linspace(0, m, 17)]
        for dz, r in ((0, 0.26), (-0.30, 0.16), (0.30, 0.16)): K.tube([(a - s * (0.18 if dz == 0 else 0), b, dz) for a, b in P_], r, st, 8)
        for i in range(2, 15, 3): a, b = P_[i]; K.lathe([(0.20, 0), (0.24, 0.08), (0.10, 0.22), (0, 0.34)], dk, (a + s * 0.20, b + 0.12, 0), euler(0, 0, -s * 0.5), 8)
        for i in range(0, 16): a, b = P_[i]; a2, b2 = P_[i + 1]; K.box(((a + a2) / 2 + s * 0.22, (b + b2) / 2 + 0.12, 0), (0.30, 0.24, 0.42), dk, euler(0, 0, math.atan2(b2 - b, a2 - a)), 0.03)
    y = P_[-1][1]; K.ball((0, y - 0.25, 0), 0.42, st, 14, (1, 1, 1)); K.lathe([(0, -0.95), (0.10, -0.85), (0.16, -0.62), (0.34, -0.40)], BRASS, (0, y - 0.1, 0), n=12); return K.build('travee')
def candelabre():
    K = Kit(); m = Mat(0x2a2620, 0x1a1714, g=0.6, m=0.8, wear=0.9, wc=0xc79a50); K.lathe([(0, 0), (0.24, 0), (0.24, 0.03), (0.14, 0.07), (0.05, 0.14), (0.035, 0.30), (0.06, 0.36), (0.035, 0.42), (0.028, 0.95), (0.06, 1.0), (0.03, 1.06), (0.03, 1.30)], m, n=16); wax = Mat(0xe8dcc0, 0xd0c09a, g=0.45, dirt=0.4)
    for i in range(7): a = (i - 3) / 3; x = a * 0.42; y = 1.36 - abs(a) * 0.12; K.tube(curve([(0, 1.05 - abs(a) * 0.10, 0), (x * 0.55, 0.95 - abs(a) * 0.08, 0), (x, 1.05 - abs(a) * 0.05, 0), (x, y, 0)], 4), 0.014, m, 7) if i != 3 else None; K.lathe([(0.012, 0), (0.05, 0.025), (0.052, 0.035), (0, 0.030)], m, (x, y, 0), n=10); K.lathe([(0.026, 0), (0.027, 0.02), (0.024, 0.14 + (i * 7 % 5) * 0.02), (0.015, 0.15 + (i * 7 % 5) * 0.02), (0, 0.145 + (i * 7 % 5) * 0.02)], wax, (x, y + 0.03, 0), n=9)
    return K.build('candelabre')
def bobine():
    """Bobine de Tesla, cinq mètres."""
    K = Kit(); K.lathe([(0, -1), (0.95, -1), (0.95, -0.55), (0.80, -0.45), (0.80, -0.30), (0.48, -0.22), (0.48, -0.1)], IR, n=26); [K.box((math.sin(a) * 0.95, -0.75, math.cos(a) * 0.95), (0.10, 0.20, 0.05), RUST, euler(0, a, 0), 0.01) for a in np.linspace(0, TAU, 9)[:-1]]; K.cyl((0, -0.2, 0), (0, 3.75, 0), 0.33, Mat(0x1a1c22, g=0.5), n=20)
    for i in range(40): K.torus((0, 0.05 + i * 0.088, 0), 0.355, 0.036, COP, None, 20, 5)
    for i in range(5): K.torus((0, -0.18 + i * 0.13, 0), 0.62 + i * 0.075, 0.042, COP, None, 26, 6)
    for a in np.linspace(0, TAU, 5)[:-1]: K.cyl((math.sin(a) * 0.80, -0.40, math.cos(a) * 0.80), (math.sin(a) * 0.95, 0.50, math.cos(a) * 0.95), 0.040, WHITE, n=8)
    K.lathe([(0.36, 3.60), (0.55, 3.66), (0.55, 3.74), (0.30, 3.80)], IR, n=22); K.tube([(math.sin(a) * 0.72, 4.05, math.cos(a) * 0.72) for a in np.linspace(0, TAU, 25)[:-1]], 0.27, CHROME, 12, True); K.lathe([(0, 3.78), (0.55, 3.86), (0.60, 4.05), (0.55, 4.24), (0, 4.30)], CHROME, n=22); K.ball((0, 4.62, 0), 0.40, CHROME, 18); K.cyl((0, 4.2, 0), (0, 4.4, 0), 0.10, IR, n=10); K.cyl((0, 4.98, 0), (0, 5.5, 0), 0.035, STEEL, 0.004, 8); return K.build('bobine')
def pylone():
    K = Kit(); w = lambda y: 1.30 - y * 0.105; q = STEEL
    for i in range(7):
        y0, y1 = i * 1.5, (i + 1) * 1.5; a, b = w(y0), w(y1)
        for sx in sg:
            for sz in sg: K.cyl((sx * a, y0, sz * a), (sx * b, y1, sz * b), 0.055, q, n=5, cap=False); K.cyl((sx * a, y0, sz * a), (-sx * b, y1, sz * b), 0.028, q, n=4, cap=False); K.cyl((sx * a, y0, sz * a), (sx * b, y1, -sz * b), 0.028, q, n=4, cap=False)
            K.cyl((sx * b, y1, -b), (sx * b, y1, b), 0.03, q, n=4, cap=False); K.cyl((-b, y1, sx * b), (b, y1, sx * b), 0.03, q, n=4, cap=False)
    for y, L in ((6.0, 3.4), (8.2, 2.7), (10.2, 2.0)):
        for s in sg:
            for z in sg: K.cyl((s * w(y), y, z * w(y) * 0.6), (s * L, y + 0.15, 0), 0.04, q, n=5, cap=False); K.cyl((s * w(y + 0.8), y + 0.8, z * w(y) * 0.6), (s * L, y + 0.15, 0), 0.03, q, n=5, cap=False)
            for i in range(5): K.lathe([(0.02, 0), (0.12, 0.02), (0.05, 0.09), (0.02, 0.10)], Mat(0x3a5a5a, g=0.9), (s * L, y - 0.02 - i * 0.12, 0), n=9)
    return K.build('pylone')
def coque():
    """Drakkar : coque à clins, boucliers, mât et rames ; étrave vers +z, à l'échelle."""
    K = Kit(); w = Mat(0x4c301d, 0x2c1a10, g=0.35, grain=0.35, scale=60, wear=0.8, wc=0xa27850, dirt=1, vary=1); n = 21; L = 4.4
    def sec(u, k): z = (u - 0.5) * 2 * L; f = max(0.02, 1 - abs(u * 2 - 1) ** 2.6); lift = abs(u * 2 - 1) ** 3.2 * 1.7; a = k; return v3(math.sin(a * 1.45) * 1.05 * f, -0.75 + (1 - math.cos(a * 1.45)) * 0.95 + lift, z)
    P_ = 7
    for s in sg:
        for p in range(P_):
            V = []; Fc = []
            for i in range(n):
                u = i / (n - 1); a = sec(u, p / P_); b = sec(u, (p + 1.12) / P_); nr = unit(v3(math.cos(a[1]), 0, 0) + v3(0.2, 0, 0)); V += [a + v3(0.035, 0, 0), b + v3(0.0, 0, 0), b - v3(0.045, 0, 0), a - v3(0.03, 0, 0)]
            for i in range(n - 1):
                for j in range(4): Fc.append((i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j))
            V = [(x * s, y, z) for x, y, z in V]; K.add(V, Fc if s < 0 else [f[::-1] for f in Fc], w)
        for i in range(9): u = 0.17 + i * 0.0825; c = sec(u, 0.96); col = (Mat(0x8a1a16, 0x5a0f0d, g=0.3, wear=0.7, wc=0x9a6a4a), Mat(0xd0b070, 0x8a6a3a, g=0.3, wear=0.6), Mat(0x20303a, 0x141e26, g=0.3, wear=0.7, wc=0x8a9aa4))[i % 3]; R = euler(0, 0, -s * 1.40); K.lathe([(0, 0.055), (0.10, 0.05), (0.30, 0.02), (0.335, 0.0), (0.335, -0.03), (0, -0.02)][::-1], col, (s * (c[0] + 0.10), c[1] - 0.02, c[2]), R, 18); K.torus((s * (c[0] + 0.11), c[1] - 0.02, c[2]), 0.330, 0.018, IRON, R, 20, 5); K.ball((s * (c[0] + 0.15), c[1] - 0.01, c[2]), 0.075, STEEL, 10); K.cyl((s * (c[0] - 0.2), c[1] + 0.05, c[2] + 0.2), (s * (c[0] + 1.9), c[1] - 1.05, c[2] - 0.25), 0.028, WOOD, n=6)
        K.tube([sec(i / (n - 1), 1.10) * v3(s, 1, 1) for i in range(n)], 0.05, w, 7)
    K.tube([sec(i / (n - 1), 0.0) for i in range(n)], 0.085, w, 8); K.cyl((0, -0.6, 0), (0, 4.4, 0), 0.10, w, 0.06, 10); K.cyl((-2.1, 3.7, 0), (2.1, 3.7, 0), 0.065, w, n=9); K.tube(curve([sec(0, 0.4), sec(0, 0.4) + v3(0, 0.7, -0.35), sec(0, 0.4) + v3(0, 1.4, -0.25), sec(0, 0.4) + v3(0, 1.65, 0.10), sec(0, 0.4) + v3(0, 1.40, 0.28), sec(0, 0.4) + v3(0, 1.22, 0.10)], 5), 0.11, w, 9, r1=0.05); return K.build('coque')
def bolide():
    """Dragster : calandre vers +z, moteur apparent, échappements dressés."""
    K = Kit(); lac = Mat(0x17131a, 0x0c0a0f, g=0.96, m=0.45, wear=0.2, wc=0x4a4250); fl = Mat(0xd8480c, 0xffa020, g=0.9, m=0.3, vary=2.0)
    K.plate([(z, y) for z, y in [(-2.1, 0.55), (-2.25, 1.0), (-1.7, 1.28), (0.25, 1.22), (1.9, 1.02), (2.12, 0.86), (2.12, 0.50), (1.5, 0.36), (-1.6, 0.36)]], -0.78, 0.78, lac, (0, 0, 0), np.array([[0, 0, 1], [0, 1, 0], [1, 0, 0]], float) @ np.diag([1, 1, 1]), ch=0.16, chz=0.14, back=0.14)
    K.box((0, 1.50, -0.85), (0.58, 0.24, 0.72), Mat(0x08090c, g=0.98, m=0.3), None, 0.10, 0.84); K.box((0, 1.745, -0.88), (0.50, 0.022, 0.58), lac, None, 0.015); [K.cyl((s * 0.57, 1.27, -0.12), (s * 0.48, 1.74, -0.34), 0.032, lac, n=6) for s in sg]
    for s in sg:
        for z, r, w in ((1.35, 0.42, 0.15), (-1.35, 0.56, 0.24)): K.push((s * (0.86 + w * 0.5), r, z), euler(0, 0, 1.5708)); K.lathe([(r * 0.62, -w), (r * 0.94, -w), (r, -w * 0.7), (r, w * 0.7), (r * 0.94, w), (r * 0.62, w)], Mat(0x101012, g=0.25, grain=0.5, scale=120), n=30); K.lathe([(0, -w * 0.5), (r * 0.62, -w * 0.5), (r * 0.64, 0), (r * 0.62, w * 0.5), (0, w * 0.5)], IRON, n=26); K.torus((0, -s * w * 0.92, 0), r * 0.61, 0.022, CHROME, None, 26, 6); [K.box((math.sin(a) * r * 0.34, -s * w * 0.62, math.cos(a) * r * 0.34), (0.040, 0.035, r * 0.28), CHROME, euler(0, a, 0), 0.012) for a in np.linspace(0, TAU, 6)[:-1]]; K.ball((0, -s * w * 0.75, 0), 0.075, CHROME, 10); [K.box((math.sin(a) * r * 1.0, 0, math.cos(a) * r * 1.0), (0.022, w * 0.7, 0.012), Mat(0x0a0a0b, g=0.2), euler(0, a, 0)) for a in np.linspace(0, TAU, 31)[:-1]]; K.pop()
        K.tube([(s * 1.00, 0.86, 0.72), (s * 1.02, 1.04, 1.1), (s * 1.0, 1.0, 1.6), (s * 0.96, 0.80, 1.9)], 0.10, lac, 8); K.tube([(s * 1.05, 0.96, -2.0), (s * 1.10, 1.24, -1.6), (s * 1.10, 1.27, -1.1), (s * 1.02, 1.02, -0.7)], 0.13, lac, 8); K.box((s * 0.95, 0.42, -0.02), (0.13, 0.045, 0.72), CHROME, None, 0.02)
        K.lathe([(0.165, -0.16), (0.215, -0.02), (0.215, 0.03), (0.185, 0.035)], CHROME, (s * 0.56, 0.86, 2.08), euler(1.5708, 0, 0), 22); K.lathe([(0.186, 0.02), (0.10, 0.045), (0, 0.055)], glow(0xfff2c8, 1.0), (s * 0.56, 0.86, 2.08), euler(1.5708, 0, 0), 22); K.lathe([(0.075, -0.05), (0.09, 0.02), (0, 0.03)], glow(0xffa020, 0.8), (s * 0.80, 0.55, 2.10), euler(1.5708, 0, 0), 12)
        for i in range(4): z = 1.02 - i * 0.24; K.tube(curve([(s * 0.26, 1.20, z), (s * 0.58, 1.18, z), (s * 0.80, 1.32, z - 0.05), (s * 0.92, 1.78, z - 0.16)], 4), 0.050, CHROME, 9); K.lathe([(0.040, -0.02), (0, -0.02)], glow(0xff5a14, 1.0), (s * 0.922, 1.785, z - 0.162), euler(-0.3, 0, -s * 0.25), 9)
        K.box((s * 0.30, 0.86, 2.13), (0.012, 0.18, 0.02), CHROME)
    K.box((0, 1.22, 0.62), (0.30, 0.17, 0.56), IRON, None, 0.04); K.box((0, 1.47, 0.62), (0.21, 0.13, 0.48), CHROME, None, 0.03); [K.box((0, 1.47, 0.20 + i * 0.105), (0.222, 0.115, 0.014), CHROME, None, 0.004) for i in range(9)]; K.lathe([(0.17, 0), (0.17, 0.07), (0, 0.075)], CHROME, (0, 1.47, 1.09), euler(1.5708, 0, 0), 20); K.box((0, 1.70, 0.62), (0.19, 0.10, 0.30), CHROME, None, 0.03); [K.box((0, 1.80, 0.93 - 0.02), (0.155, 0.055, 0.012), BLACK)]; K.box((0, 1.83, 0.60), (0.185, 0.06, 0.32), CHROME, None, 0.03)
    for i in range(11): K.box((-0.30 + i * 0.06, 0.86, 2.135), (0.010, 0.17, 0.014), CHROME)
    K.box((0, 1.05, 2.13), (0.34, 0.022, 0.03), CHROME, None, 0.008); K.box((0, 0.67, 2.13), (0.34, 0.022, 0.03), CHROME, None, 0.008); K.box((0, 0.46, 2.20), (0.86, 0.055, 0.045), CHROME, None, 0.02)
    for s in sg: K.plate([(s * x, y) for x, y in [(0, 0), (0.62, 0.10), (0.30, 0.13), (0.75, 0.26), (0.34, 0.26), (0.55, 0.42), (0, 0.33)]], 0, 0.006, fl, (s * 0.795, 0.62, 0.9), euler(0, s * 1.5708, 0))
    K.box((0, 1.52, -2.10), (0.98, 0.018, 0.22), lac, euler(0.18, 0, 0), 0.010); [K.box((s * 0.62, 1.38, -2.05), (0.018, 0.14, 0.09), CHROME) for s in sg]; return K.build('bolide')
def enseigne():
    """Enseigne au néon : flèche, éclair et ampoules."""
    K = Kit(); m = Mat(0x3a1a1c, 0x24100f, g=0.35, wear=0.9, wc=0x8a7a6a, grain=0.3, scale=60); [K.cyl((s * 0.75, 0, 0), (s * 0.75, 5.2, 0), 0.075, RUST, n=9) for s in sg]; A_ = [(-1.7, -0.75), (1.1, -0.75), (1.1, -1.15), (2.2, 0), (1.1, 1.15), (1.1, 0.75), (-1.7, 0.75)]; K.plate(A_, -0.14, 0.14, m, (0, 4.6, 0), ch=0.04, chz=0.04, back=0.03); K.tube([(x * 0.93 - 0.02, 4.6 + y * 0.90, 0.19) for x, y in A_], 0.032, glow(0xff2a6a, 1.0), 7, True)
    K.plate([(x * 1.15, y * 1.3) for x, y in FN], 0.14, 0.17, IR, (-0.35, 4.62, 0)); K.tube([(x * 1.2 - 0.35, 4.62 + y * 1.38, 0.21) for x, y in FN], 0.026, glow(0x30d8ff, 1.0), 6, True)
    for i in range(7): y = -0.9 + i * 0.3; K.ball((1.36 + 0.6 * (1 - abs(y) / 1.15), 4.6 + y, 0.17), 0.055, glow(0xffd070, 0.9), 8)
    K.box((0, 3.3, 0), (1.15, 0.30, 0.10), m, None, 0.03); K.tube([(-0.95, 3.3, 0.14), (-0.55, 3.42, 0.14), (-0.2, 3.18, 0.14), (0.2, 3.42, 0.14), (0.55, 3.18, 0.14), (0.95, 3.32, 0.14)], 0.024, glow(0xffa020, 1.0), 6); return K.build('enseigne')
def borne():
    K = Kit(); K.cyl((0, 0, 0), (0, 1.0, 0), 0.05, WOOD, 0.045, 7); K.box((0, 0.85, 0.05), (0.05, 0.05, 0.01), glow(0xff8020, 0.8)); return K.build('borne')

# ------------------------------------------------------------------ paquets
BONE = {A: OSS, B_: Mat(0x4a3a24, g=0.15), C: Mat(0xeadfc0, 0xb79f70, g=0.55, wear=0.4, wc=0xffffff, dirt=0.9, vary=1), D: DK, G: glow(0xff3018)}
SET = dict(
    foundry=dict(s=[('demon', demon, (-0.36, -0.26, -0.12), (0.36, 0.28, 0.24), 0.0030, 5200)], p={A: IR, C: Mat(0xa3754a, 0x6a4526, g=0.75, m=0.9, wear=0.8, wc=0xffd9a0, vary=1), D: DK, G: glow(0xff7a20), B_: IR}, k=lambda: [bati(), belier(), creuset(), roue(), poteau()], sp=9.0, b=0.02, ao=1.6),
    nave=dict(s=[('gargouille', gargouille, (-0.40, -0.37, -0.18), (0.40, 0.50, 0.29), 0.0036, 6000)], p={A: STONE, C: STONE, B_: STONE, D: DK, G: glow(0xffa030)}, k=lambda: [travee(), candelabre()], sp=16.0, b=0.012, ao=1.2),
    storm=dict(s=[], k=lambda: [bobine(), pylone()], sp=9.0, b=0.010, ao=0.9),
    fjord=dict(s=[('proue', proue, (-0.16, -0.74, -0.24), (0.16, 0.58, 0.37), 0.0032, 6800), ('falaise', falaise, (-0.52, -0.54, -0.22), (0.52, 0.54, 0.20), 0.0050, 3200), ('menhir', menhir, (-0.21, -0.46, -0.11), (0.21, 0.46, 0.12), 0.0032, 1800)], p={A: WD, B_: Mat(0x241509, g=0.2), C: ORG, D: DK, G: glow(0x50ffb0)}, pr={'falaise': {A: Mat(0x9fd0e6, 0x4f8fb4, g=0.80, grain=0.2, scale=60, dirt=0.9, wear=0.8, wc=0xf4fdff, vary=1.3), B_: Mat(0x2a6a92, 0x184a70, g=0.8, dirt=0.4)}, 'menhir': {A: STONE, B_: Mat(0x26262e, g=0.2), G: glow(0x50ffb0)}}, k=lambda: [coque()], sp=9.0, b=0.010, ao=0.9),
    ossuary=dict(s=[('crane', crane, (-0.48, -0.15, -0.26), (0.48, 0.61, 0.22), 0.0040, 9000), ('mandibule', mandibule, (-0.17, -0.12, -0.11), (0.17, 0.12, 0.19), 0.0028, 2400), ('cote', cote, (-0.07, -0.07, -0.10), (0.64, 1.0, 0.10), 0.0050, 1500), ('tas', tas, (-0.54, -0.42, -0.12), (0.54, 0.44, 0.14), 0.0042, 2300)], p={**BONE, G: glow(0x9040ff)}),
    desert=dict(s=[('mesa', mesa, (-0.95, -0.42, -0.70), (0.95, 0.36, 0.70), 0.0105, 1500), ('cactus', cactus, (-0.29, -0.56, -0.12), (0.29, 0.52, 0.12), 0.0040, 1000), ('boeuf', boeuf, (-0.46, -0.25, -0.12), (0.46, 0.46, 0.13), 0.0034, 2600)], p=BONE, pr={'mesa': {A: Mat(0xa8532c, 0x6a2c1a, g=0.12, grain=0.4, scale=40, dirt=1, wear=0.5, wc=0xe0a070, vary=1.4)}, 'cactus': {A: Mat(0x3a5a34, 0x24401f, g=0.3, dirt=1, wear=0.6, wc=0xa8b878, vary=1)}}, k=lambda: [bolide(), enseigne(), borne()], sp=9.0, b=0.006, ao=0.6))
VIEW = dict(demon=((0.25, 0.15, 1.1), (0, 0, 0)), rocher=((0.4, 0.35, 1.3), (0, -0.05, 0)), gargouille=((0.5, 0.2, 1.4), (0, 0.05, 0)), proue=((1.0, 0.1, 1.6), (0, -0.05, 0.05)), falaise=((0.4, 0.2, 1.8), (0, 0, 0)), menhir=((0.3, 0.1, 1.5), (0, 0, 0)), crane=((0.35, 0.25, 1.65), (0, 0.22, 0)), cote=((0.3, 0.5, 2.0), (0.3, 0.45, 0)), tas=((0.2, 0.1, 1.5), (0, 0, 0)), mesa=((0.4, 0.3, 2.6), (0, 0, 0)), cactus=((0.3, 0.1, 1.7), (0, 0, 0)), boeuf=((0.3, 0.1, 1.4), (0, 0.1, 0)), bati=((3, 7, 17), (0, 5, 0)), creuset=((2, 1.6, 5.5), (0, 0.8, 0)), roue=((0.6, 0.4, 3), (0, 0, 0)), travee=((2, 4, 21), (0, 4.6, 0)), candelabre=((0.5, 1.3, 3), (0, 0.85, 0)), bobine=((2, 3, 10), (0, 2, 0)), pylone=((4, 6, 22), (0, 5.5, 0)), coque=((6, 2.6, 8), (0, 0.8, 0)), bolide=((2.6, 1.7, 5.2), (0, 0.95, 0)), enseigne=((1.5, 3.6, 9), (0, 3.4, 0)))
def go(th):
    fresh(); T = SET[th]; parts, sets, views, objs = [], [], [], []; qs = 2 if FAST else 1
    if T['s']:
        hi, lo = [], []; x = 0; off = []; pds = []; tx = T.get('taille', 1024) // qs
        for n, f, a, b, h, t in T['s']: S = Sculpt(a, b, h * (1.6 if FAST else 1)); f(S); M_ = S.mesh(); del S; P_ = {i: STONE for i in range(1, 6)}; P_.update(T['p']); P_.update(T.get('pr', {}).get(n, {})); c, o, g = shade(M_, P_); w = b[0] - a[0]; x += w / 2 + 0.1; off.append(x); pds.append((x - w / 2 - 0.05, x + w / 2 + 0.05, T.get('poids', {}).get(n, 1.0))); H = mesh(n + '_fin', M_['v'], M_['q'], c, o, g); L = reduce(H, t // qs, n); [q.data.transform(Matrix.Translation((x, 0, 0))) for q in (H, L)]; x += w / 2 + 0.1; hi.append(H); lo.append(L); log(n, len(M_['v']), 'points →', ntri(L))
        keep = [(q.name, 0) for q in lo]
        for i, q in enumerate(lo): at = q.data.attributes.new('part', 'INT', 'POINT'); at.data.foreach_set('value', np.full(len(q.data.vertices), i, np.int32))
        w = join(lo, th + '_s'); unwrap(w, 62, 0.0022 if tx > 1024 else 0.003, (lambda p: np.select([(p[:, 0] >= a) & (p[:, 0] < b) for a, b, _ in pds], [k for *_, k in pds], 1.0)) if 'poids' in T else None); R = bake(w, hi, tx, 0.015, 0.036, 8 if FAST else 36, 0.3); im = images(R); sets.append(('s', im)); out = split(w, keep)
        for q, d in zip(out, off): q.data.transform(Matrix.Translation((-d, 0, 0)))
        w.hide_render = True; parts += [(o, 's') for o in out]; views += [(o, R) for o in out]
    if 'k' in T:
        ks = T['k'](); log({o.name: ntri(o) for o in ks}); w, R, keep = atlas(ks, th + '_k', 1024 // qs, bevel=T['b'], aod=T['ao'], spread=T['sp'], ao=8 if FAST else 40, margin=0.0025); im = images(R, q=(84, 88, 80)); sets.append(('k', im)); out = split(w, keep, T['sp']); w.hide_render = True; parts += [(o, 'k') for o in out]; views += [(o, R) for o in out]
    G_ = []
    for o, s in parts: g = geometry(o); g[0]['t'] = s; G_.append(g); o['planche'] = s
    pack(os.path.join(OUT, 'd-' + th + '.bin'), G_, sets); return parts, sets, views
if __name__ == '__main__':
    if sys.argv[1] == 'comet': import dragon; from decors import SET, VIEW, go  # le dragon complète la fiche
    parts, sets, views = go(sys.argv[1])
    for o, R in views:
        n = o.name.split('.')[0]
        if n in VIEW and TMP: preview(os.path.join(TMP, 'd-' + n + '.png'), [o], R, *VIEW[n], (420, 420), 38, 5)
    if not FAST:
        x = 0
        for o, s in parts: w = max(o.dimensions.x, 0.3); x += w / 2; o.location.x = x; x += w / 2 + 0.3
        save(os.path.join(SRC, 'decor-' + sys.argv[1] + '.blend'), [o for o, _ in parts], sets)

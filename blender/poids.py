# Poids d'ossature des tissus. Manteaux, jupes et tabliers sont des pièces à part (voir Sculpt.tissu) : le manteau suit ses six os et jamais les pieds, la jupe se partage entre les deux cuisses.
import numpy as np
BN = ['pelvis', 'chest', 'head', 'thigh0', 'thigh1', 'shin0', 'shin1', 'foot0', 'foot1', 'arm0', 'arm1', 'fore0', 'fore1', 'hand0', 'hand1', 'f0', 'f1', 'f2', 'f3', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']; BI = {n: i for i, n in enumerate(BN)}
CORPS, PAN, JUPE, RIGIDE = 0, 1, 2, 3
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def basque(p, y0):
    """Six os de tissu (trois colonnes, deux étages) qui prennent le relais du bassin."""
    O = np.zeros((len(p), len(BN))); k = np.clip((y0 - 0.04 - p[:, 1]) / 0.62, 0, 1); a = np.arctan2(p[:, 0], -p[:, 2] - k * 0.05); c = np.clip(a + 1, 0, 2); c = st(0, 1, c % 1) * (c < 2) + np.floor(c); lo = np.floor(np.minimum(c, 1.999)).astype(int); fr = c - lo; up = 1 - st(0.25, 0.70, k); hold = 1 - st(0, 0.26, k); r = np.arange(len(p)); O[r, BI['pelvis']] = hold
    for q, f in ((lo, 1 - fr), (lo + 1, fr)): O[r, BI['c0'] + q] += (1 - hold) * f * up; O[r, BI['c0'] + 3 + q] += (1 - hold) * f * (1 - up)
    return O
def jupe(p, y0, bas, large=0.15, part=0.66):
    """Tissu tenu à la taille : le bassin en haut, puis chaque cuisse de son côté, avec un passage fondu au milieu."""
    O = np.zeros((len(p), len(BN))); k = np.clip((y0 - p[:, 1]) / (y0 - bas), 0, 1); s = st(-large, large, p[:, 0]); g = part * st(0.0, 0.9, k); O[:, BI['pelvis']] = 1 - g; O[:, BI['thigh0']] = g * (1 - s); O[:, BI['thigh1']] = g * s; return O
def queue(p, O):
    """Queue de plumes : raide à la racine, tenue par le bassin, puis libre sur les trois colonnes."""
    q = (p[:, 2] < -0.105) & (p[:, 1] > 0.80) & (np.abs(p[:, 0]) < 0.50) & ((p[:, 2] < -0.19) | (p[:, 1] < 1.14)) & ~((p[:, 1] < 1.02) & (p[:, 2] > -0.14)); t = (st(-0.105, -0.26, p[:, 2]) * q)[:, None]; c = np.clip(p[:, 0] / 0.12 + 1, 0, 2); a = np.floor(np.minimum(c, 1.999)).astype(int); T = np.zeros_like(O); r = np.arange(len(p)); T[r, BI['c0'] + a] = 1 - (c - a); T[r, BI['c0'] + a + 1] += c - a; H = np.zeros_like(O); H[:, BI['pelvis']] = 1; m = np.where(q[:, None] & (p[:, 2:3] < -0.15), H, O); return m * (1 - t) + T * t

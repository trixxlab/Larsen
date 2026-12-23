# Pièces du manche : quatre formes de notes (médiator, galet, vinyle, gemme), chacune avec sa version Fureur et sa cible, et les dents des rails. Pas d'images : le dépliage porte la matière (u) et le relief (v).
# Usage : bv/bin/python manche.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
ACIER, EMAIL, VIS, SILLON, FACETTE = 0, 1, 2, 3, 4
def bez(a, b, c, d, n): t = np.arange(n)[:, None] / n; a, b, c, d = (np.array(p, float) for p in (a, b, c, d)); return a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3
def contour(n):
    """Contour d'un médiator, pointe vers le joueur (z positif), même tracé que le jeu."""
    p = np.concatenate([bez((0, -.43), (.12, -.43), (.44, .05), (.43, .24), n), bez((.43, .24), (.42, .40), (-.42, .40), (-.43, .24), n), bez((-.43, .24), (-.44, .05), (-.12, -.43), (0, -.43), n)]); return np.stack([p[:, 0], -p[:, 1]], 1)
class Piece:
    def __init__(s): s.v, s.f, s.u, s.n = [], [], [], 0
    def rows(s, L, part, close=None):
        """Suite d'anneaux de même taille, de l'extérieur vers l'intérieur ; close : point central."""
        k = len(L[0]); b = s.n
        for i, r in enumerate(L): s.v += [tuple(p) for p in r]; s.u += [((part + .5) / 8, i / max(1, len(L) - 1 + (close is not None)))] * k
        s.n += k * len(L)
        for i in range(len(L) - 1):
            for j in range(k): a, c = b + i * k, b + (i + 1) * k; q = (j + 1) % k; s.f.append((a + j, c + j, c + q, a + q))
        if close is not None:
            s.v.append(tuple(close)); s.u.append(((part + .5) / 8, 1)); a = b + (len(L) - 1) * k; s.f += [(a + j, s.n, a + (j + 1) % k) for j in range(k)]; s.n += 1
        return s
    def build(s, name, smooth=40):
        v = np.array(s.v, float); o = mesh(name, v, s.f, np.full((len(v), 3), .5), np.zeros((len(v), 3))); me = o.data; bm = bmesh.new(); bm.from_mesh(me); vol = bm.calc_volume(signed=True); bm.to_mesh(me) if vol >= 0 else (bmesh.ops.reverse_faces(bm, faces=bm.faces[:]), bm.to_mesh(me)); bm.free()
        uv = (me.uv_layers.active or me.uv_layers.new(name='uv')).data; U = np.array(s.u)
        for l in me.loops: uv[l.index].uv = U[l.vertex_index]
        only(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth)); return o
def anneau(P, k, y, sp=None, amp=0): r = k + (amp * sp if sp is not None else 0); return np.stack([P[:, 0] * r, np.full(len(P), y), P[:, 1] * r], 1)
def rivet(o, x, y, z, r, h, n=7): a = np.linspace(0, 2 * math.pi, n, endpoint=False); R = lambda q, t: np.stack([x + np.sin(a) * q, np.full(n, y + t), z + np.cos(a) * q], 1); o.rows([R(r, 0), R(r * .82, h * .8)], VIS, (x, y + h, z))
def note(n=11):
    P = contour(n); o = Piece(); o.rows([anneau(P, k, y) for k, y in [(.98, 0), (1.05, .035), (1.05, .085), (.985, .150), (.915, .158), (.875, .118)]], ACIER); o.rows([anneau(P, k, y) for k, y in [(.875, .112), (.80, .150), (.60, .190), (.32, .214)]], EMAIL, (0, .222, 0)); return o.build('note')
def fureur(n=20):
    P = contour(n); t = np.arange(len(P)) / len(P); c = np.array([0, .115, .22, .335, .5, .665, .78, .885, 1.0]); d = np.abs(t[:, None] - c[None]).min(1); sp = np.clip(1 - d / .040, 0, 1) ** 1.25; o = Piece()
    o.rows([anneau(P, k, y, sp, m) for k, y, m in [(.96, .02, .16), (1.02, .05, .30), (1.02, .075, .30), (.975, .150, .06), (.915, .165, 0), (.875, .118, 0)]], ACIER); o.rows([anneau(P, k, y) for k, y in [(.875, .112), (.80, .150), (.60, .190), (.32, .214)]], EMAIL, (0, .222, 0)); return o.build('fureur', 32)
def cible(n=14):
    P = contour(n); o = Piece(); L = [anneau(P, k, y) for k, y in [(1.16, 0), (1.17, .040), (1.12, .085), (1.04, .092), (.985, .060), (.975, 0)]]; o.rows(L + [L[0]], ACIER)
    for x, z in [(0, -.385), (.375, -.215), (-.375, -.215), (.215, .19), (-.215, .19), (0, .455)]: rivet(o, x, .080, z, .036, .034)
    return o.build('cible')
RAYON = .435
def rond(n, tour=0): a = 2 * math.pi * (np.arange(n) + tour) / n; return np.stack([np.sin(a), np.cos(a)], 1) * RAYON
def lames(n, k=8, large=.055):
    """Pointes régulières autour d'un rond, pour les notes de Fureur."""
    t = np.arange(n) / n * k; d = np.abs(t - np.round(t)) / k; return np.clip(1 - d / large, 0, 1) ** 1.3
def couronne(o, P, sp, profil): o.rows([anneau(P, k, y, sp, m) for k, y, m in profil], ACIER)
SIMPLE = [(.98, 0, 0), (1.055, .035, 0), (1.06, .080, 0), (1.0, .138, 0), (.93, .146, 0), (.89, .112, 0)]
VIF = [(.96, .02, .10), (1.03, .05, .26), (1.03, .075, .26), (.99, .140, .05), (.925, .150, 0), (.89, .112, 0)]
def galet(nom, fz=0, n=40):
    """Palet bombé, cerclé d'acier, avec un jonc incrusté."""
    P = rond(n); sp = lames(n) if fz else None; o = Piece(); couronne(o, P, sp, VIF if fz else SIMPLE); o.rows([anneau(P, k, y) for k, y in [(.89, .108), (.85, .140), (.815, .156)]], EMAIL)
    o.rows([anneau(P, k, y) for k, y in [(.815, .150), (.80, .172), (.755, .176), (.74, .158)]], ACIER); o.rows([anneau(P, k, y) for k, y in [(.74, .160), (.60, .186), (.34, .206)]], EMAIL, (0, .214, 0)); return o.build(nom, 34)
def vinyle(nom, fz=0, n=48):
    """Disque : tranche fine, sillons, étiquette et téton central."""
    P = rond(n); sp = lames(n) if fz else None; m = .24 if fz else 0; o = Piece(); o.rows([anneau(P, k, y, sp, m * q) for k, y, q in [(.98, .0, .4), (1.08, .030, 1), (1.08, .062, 1), (1.03, .094, .1), (.985, .100, 0)]], ACIER)
    o.rows([anneau(P, k, y) for k, y in [(.985, .096), (.80, .100), (.63, .100)]], SILLON); o.rows([anneau(P, k, y) for k, y in [(.63, .098), (.61, .124), (.36, .130), (.13, .130)]], EMAIL); o.rows([anneau(P, k, y) for k, y in [(.13, .128), (.12, .160), (.06, .172)]], ACIER, (0, .174, 0)); return o.build(nom, 30)
def gemme(nom, fz=0, n=12):
    """Pierre ronde taillée : couronne de facettes et table plate, tenue par des griffes."""
    N = 48; P = rond(N); sp = lames(N) if fz else None; o = Piece(); couronne(o, P, sp, [(.97, 0, 0), (1.06, .03, .26 if fz else 0), (1.06, .062, .26 if fz else 0), (1.0, .084, 0), (.95, .076, 0)])
    A, B, C = rond(n) * .965, rond(n, .5) * .80, rond(n) * .56; b = o.n; L = [np.stack([Q[:, 0], np.full(n, y), Q[:, 1]], 1) for Q, y in [(A, .076), (B, .176), (C, .228)]]
    F = []
    for i in range(n):
        j = (i + 1) % n; F += [(L[0][i], L[1][i], L[0][j]), (L[0][j], L[1][i], L[1][j]), (L[1][i], L[2][i], L[2][j]) if 0 else (L[1][i], L[2][j], L[1][j]), (L[1][(i - 1) % n], L[2][i], L[1][i]), (L[1][i], L[2][i], L[2][j]), (L[2][i], np.array([0, .232, 0]), L[2][j])]
    for q, f in enumerate(F):
        k = o.n; o.v += [tuple(p) for p in f]; o.u += [((FACETTE + .5) / 8, 1 if q % 6 == 5 else .4)] * 3; o.n += 3; o.f.append((k, k + 1, k + 2))
    for i in range(6): a = 2 * math.pi * (i + .5) / 6; rivet(o, math.sin(a) * RAYON * .985, .07, math.cos(a) * RAYON * .985, .040, .060)
    return o.build(nom, 12)
def cible_ronde(nom, rivets, r, h, n=44):
    P = rond(n); o = Piece(); L = [anneau(P, k, y) for k, y in [(1.19, 0), (1.20, .040), (1.15, .088), (1.07, .095), (1.005, .060), (.99, 0)]]; o.rows(L + [L[0]], ACIER)
    for i in range(rivets): a = 2 * math.pi * (i + .5) / rivets; rivet(o, math.sin(a) * RAYON * 1.10, .084, math.cos(a) * RAYON * 1.10, r, h)
    return o.build(nom)
def dent():
    """Griffe forgée posée sur les rails à chaque temps."""
    o = Piece(); a = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)], float); R = lambda x, z, y, dz: np.stack([a[:, 0] * x, np.full(4, y), a[:, 1] * z + dz], 1); o.rows([R(.150, .10, 0, 0), R(.150, .10, .045, 0), R(.125, .075, .070, 0), R(.052, .050, .078, 0), R(.030, .030, .22, -.02)], ACIER, (0, .40, -.06)); return o.build('dent', 25)
if __name__ == '__main__':
    objs = [note(), fureur(), cible(), dent(), galet('galet'), galet('galet_f', 1), cible_ronde('galet_c', 6, .034, .030), vinyle('vinyle'), vinyle('vinyle_f', 1), cible_ronde('vinyle_c', 24, .014, .020), gemme('gemme'), gemme('gemme_f', 1), cible_ronde('gemme_c', 12, .024, .034)]; parts = [geometry(o) for o in objs]; pack(os.path.join(OUT, 'manche.bin'), parts, [])
    for i, o in enumerate(objs): o.location.x = i * 1.2
    save(os.path.join(SRC, 'manche.blend'), objs, [])

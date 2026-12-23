// Relief des guitares : une petite carte d'épaisseur par instrument, pour que le bras passe devant la caisse et jamais au travers.
import * as THREE from 'three';
const N = 72, X0 = -0.66, Y0 = -0.52, PAS = 0.0152, cache = new WeakMap(), VIDE = -9;
function carte(geo) {
  if (cache.has(geo)) return cache.get(geo); const F = new Float32Array(N * N).fill(VIDE), a = geo.attributes.position.array, t = geo.index.array;
  for (let i = 0; i < t.length; i += 3) {
    const A = t[i] * 3, B = t[i + 1] * 3, C = t[i + 2] * 3; if (a[A] > X0 + N * PAS && a[B] > X0 + N * PAS && a[C] > X0 + N * PAS) continue; // le manche ne gêne pas
    const m = Math.min(60, 1 + Math.ceil(Math.max(Math.hypot(a[A] - a[B], a[A + 1] - a[B + 1]), Math.hypot(a[A] - a[C], a[A + 1] - a[C + 1])) / PAS * 1.2));
    for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const p = u / m, q = v / m, r = 1 - p - q, x = Math.floor((a[A] * r + a[B] * p + a[C] * q - X0) / PAS), y = Math.floor((a[A + 1] * r + a[B + 1] * p + a[C + 1] * q - Y0) / PAS); if (x < 0 || y < 0 || x >= N || y >= N) continue; const z = a[A + 2] * r + a[B + 2] * p + a[C + 2] * q, k = y * N + x; if (z > F[k]) F[k] = z; }
  }
  cache.set(geo, F); return F;
}
// fusionne les pièces d'une guitare et bouche les trous : une lunette de toilettes reste un obstacle, même en son milieu
export function relief(meshes) {
  const F = new Float32Array(N * N).fill(VIDE); for (const m of meshes) { const c = carte(m.geometry); for (let i = 0; i < F.length; i++) if (c[i] > F[i]) F[i] = c[i]; }
  for (let y = 0; y < N; y++) { let a = -1; for (let x = 0; x < N; x++) if (F[y * N + x] > VIDE) { if (a >= 0 && x - a > 1) for (let k = a + 1; k < x; k++) F[y * N + k] = Math.max(F[y * N + k], Math.min(F[y * N + a], F[y * N + x])); a = x; } } return F;
}
// hauteur de la face avant sous un point, à un rayon près ; VIDE hors de la caisse
export function face(F, x, y, r = 0) { let z = VIDE; const e = Math.max(PAS, r); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = Math.floor((x + i * e - X0) / PAS), v = Math.floor((y + j * e - Y0) / PAS); if (u >= 0 && v >= 0 && u < N && v < N) z = Math.max(z, F[v * N + u]); } return z; }
const p = new THREE.Vector3(), im = new THREE.Matrix4();
// profondeur d'un segment (rayon ra → rb) dans la caisse, dans le repère de la guitare
export function gene(F, inv, a, b, ra, rb, n = 7, d0 = 0, d1 = 1) { let s = 0; for (let i = 0; i < n; i++) { const u = d0 + (d1 - d0) * i / (n - 1), r = ra + (rb - ra) * u; p.lerpVectors(a, b, u).applyMatrix4(inv); const z = face(F, p.x, p.y, r * 0.7); if (z > VIDE) { const q = z + r - p.z; if (q > 0) s += q; } } return s; }
export const inverse = (pos, q) => im.compose(pos, q, UN).invert(); const UN = new THREE.Vector3(1, 1, 1);

// Ralentir sans changer la hauteur : tranches fenêtrées, recollées là où elles se ressemblent le plus (WSOLA).
// ch : canaux de même durée, tous recollés aux mêmes endroits pour rester en phase ; rate : 0,5 = deux fois plus lent.
export function stretch(ch, rate, sr) {
  const n = ch[0].length, H = Math.round(sr * 0.022), W = 2 * H, R = Math.round(sr * 0.012), Q = 8, S = 4, N = Math.max(W, Math.ceil(n / rate)), win = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W)), out = ch.map(() => new Float32Array(N + W));
  const m = new Float32Array(Math.ceil(n / Q) + 1); for (const c of ch) for (let i = 0; i < m.length; i++) { let s = 0; for (let k = 0; k < Q; k++) s += c[i * Q + k] || 0; m[i] += s; } // version grossière pour chercher le meilleur raccord
  const L = Math.floor(H / Q), P = Math.floor(R / Q); let prev = 0;
  for (let k = 0; k * H < N; k++) {
    const want = Math.round(k * H * rate); let at = want; if (k) { const nat = Math.round((prev + H) / Q), w0 = Math.round(want / Q); let best = -1e9, b = 0; for (let d = -P; d <= P; d++) { const a = w0 + d; if (a < 0) continue; let c = 0, e = 1e-6; for (let i = 0; i < L; i += 2) { const x = m[a + i] || 0; c += x * (m[nat + i] || 0); e += x * x; } c /= Math.sqrt(e); if (c > best) { best = c; b = d; } }
      const f0 = want + b * Q, nt = prev + H, c0 = ch[0]; best = -1e9; at = f0; for (let d = -Q; d <= Q; d++) { const a = f0 + d; if (a < 0) continue; let c = 0, e = 1e-6; for (let i = 0; i < H; i += S) { const x = c0[a + i] || 0; c += x * (c0[nt + i] || 0); e += x * x; } c /= Math.sqrt(e); if (c > best) { best = c; at = a; } } }
    prev = at; ch.forEach((c, j) => { const o = out[j], y = k * H; for (let i = 0; i < W; i++) { const x = c[at + i]; if (x) o[y + i] += x * win[i]; } if (!k) for (let i = 0; i < H; i++) o[i] = c[at + i] || 0; });
  } return out.map(o => o.subarray(0, N));
}

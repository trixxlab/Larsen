// Ce qui rend une partition jouable : densité dosée par difficulté, et roulements quand une même note revient trop vite pour un seul doigt.
// Écarts minimaux (s), part des notes de l'Expert gardée, et plafond de notes par seconde, de Facile à Expert.
export const GAP = [0.48, 0.28, 0.135, 0.058], PART = [0.32, 0.52, 0.77, 1], TOP = [1.8, 3, 5.8, 99], FLOOR = [0.8, 1.3, 0, 0];

// N : notes triées [{ t, w (importance) }] ; renvoie celles que garde la difficulté.
// Le choix se fait par fenêtre, relativement à l'Expert : un cran de difficulté se sent dans chaque passage, jamais seulement en moyenne.
export function thin(N, di, { gap = GAP[di], gapE = GAP[3], win = 4 } = {}) {
  const pick = (L, g, max = 1e9) => { const kept = [], H = new Map(), cell = t => Math.floor(t / g); for (const n of [...L].sort((a, b) => b.w - a.w || a.t - b.t)) { if (kept.length >= max) break; const c = cell(n.t); let ok = true; for (let k = c - 1; k <= c + 1 && ok; k++) for (const m of H.get(k) || []) if (Math.abs(m.t - n.t) < g - 0.004) { ok = false; break; } if (ok) { kept.push(n); (H.get(c) || H.set(c, []).get(c)).push(n); } } return kept.sort((a, b) => a.t - b.t); };
  const E = pick(N, gapE); if (di === 3) return E; const by = new Map(); for (const n of E) { const k = Math.floor(n.t / win); (by.get(k) || by.set(k, []).get(k)).push(n); }
  // le plafond n'est atteint que dans les passages les plus fournis : ailleurs il descend avec la musique, sinon tout un morceau rapide se joue au même débit
  const lens = [...by.values()].map(L => L.length).sort((a, b) => a - b), plein = Math.max(4, lens[Math.floor(lens.length * 0.85)] || 4), out = []; for (const L of by.values()) { const want = Math.min(PART[di] * L.length, TOP[di] * win * Math.min(1, L.length / plein) ** 0.75); out.push(...pick(L, gap, Math.max(1, Math.floor(want), Math.min(Math.floor(FLOOR[di] * win), Math.floor(L.length * (PART[di] + 0.12)))))); }
  out.sort((a, b) => a.t - b.t); return out.filter((n, i) => !i || n.t - out[i - 1].t >= gap - 0.004); // couture entre deux fenêtres
}

// Roulements : la même frette plus vite qu'un doigt sur une seule touche. On tient la frette et on gratte librement.
// SPIN : écart sous lequel un groupe d'au moins quatre notes devient un roulement ; BURST : idem pour un petit groupe de deux ou trois.
const SPIN = [0, 0.29, 0.172, 0.128], BURST = [0, 0, 0.11, 0.1]; export const HOLD = [0.4, 0.34, 0.27, 0.22]; // HOLD : durée couverte par un coup de médiator
export function rolls(N, di) {
  if (!di) return N; const G = []; for (const n of N) { const g = G.at(-1); if (g && n.t - g.t < 0.004) { g.m |= 1 << n.l; g.n.push(n); g.d = Math.max(g.d, n.d); } else G.push({ t: n.t, m: 1 << n.l, n: [n], d: n.d }); } let id = 0;
  for (let i = 0; i < G.length;) { let j = i; const run = th => { let q = i; while (q + 1 < G.length && G[q + 1].m === G[i].m && G[q + 1].t - G[q].t <= th && !(G[q].d > 0)) q++; return q; }; j = run(SPIN[di]); if (j - i < 3) { j = run(BURST[di]); if (j === i) { i++; continue; } } id++; for (let k = i; k <= j; k++) for (const n of G[k].n) { n.r = id; if (k > i) delete n.h; } i = j + 1; }
  return N;
}
// notes comptées comme des attaques : un accord vaut une, pour toutes les mesures d'équilibre
export const attacks = c => { const o = []; for (const n of c) if (!o.length || n.t - o.at(-1) > 0.004) o.push(n.t); return o; };

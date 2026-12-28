// Mesures sur les jugements, indépendantes de la vitesse ou de la cadence de rendu.
export const accuracy = log => log.length ? log.reduce((sum, x) => sum + [0, .7, 1][x[1]], 0) / log.length : 0;
export function median(sorted) {
  const i = sorted.length >> 1;
  return !sorted.length ? 0 : sorted.length % 2 ? sorted[i] : (sorted[i-1] + sorted[i]) / 2;
}
export function offsets(log, speed = 1) {
  return log.filter(x => Number.isFinite(x[2])).map(x => x[2] * 1000 / speed).sort((a,b) => a-b);
}
// Sur les fenêtres de 10 s, viser les pertes de précision répétées.
// Deux frappes « Bien » coûtent 0,6, un raté coûte 1. Les blancs ne sont pas un échec.
export function riff(log, end, width = 10) {
  if (log.length < 6 || end <= 0) return null;
  const L = log.filter(x => x[0] >= 0 && x[0] < end).sort((x,y) => x[0]-y[0]);
  const step = 0.5, max = Math.max(0, end - width);
  let head = 0, tail = 0, loss = 0, misses = 0, best;
  const points = [10, 3, 0];
  for (let t = 0; t < max + step; t += step) {
    const a = Math.min(t, max), z = Math.min(end, a + width);
    while (tail < L.length && L[tail][0] < z) { const q = L[tail++][1]; loss += points[q]; misses += +(q === 0); }
    while (head < tail && L[head][0] < a) { const q = L[head++][1]; loss -= points[q]; misses -= +(q === 0); }
    const count = tail - head;
    if (count < 6 || loss < 10) continue;
    const weight = loss / Math.sqrt(count);
    if (!best || weight > best.weight) best = { a, z, count, misses, weight, pct: Math.round(100 - loss * 10 / count) };
  }
  return best || null;
}
export const beatWindow = (notes, a, z) => notes.filter(n => n.t >= a && n.t < z).map(({ sp, ...n }) => ({...n, d: Math.min(n.d || 0, z - n.t)}));
export const advance = (acc, rate, enabled) => enabled && acc >= .9 && rate < 1 ? Math.min(1, Math.round(rate * 10 + 1) / 10) : rate;

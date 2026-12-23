// Moments forts dans le son et dans les mains : graves relevés, coups de grosse caisse doublés, chute de basse, vibrations.
import { moments, momentAt } from './moments.js'; import { clamp, lastIdx } from './shared.js';
export class Frisson {
  constructor(A, sv) { this.A = A; this.sv = sv; this.M = []; this.K = []; this.now = 0; this.reset(); }
  song(S) { this.M = moments(S); const k = S.drums?.k || []; let l = -1; this.K = k.filter(t => t - l > 0.17 && ((l = t), true)); this.kick = k; this.reset(); }
  reset(t = -9) { this.mi = this.M?.findIndex(m => m.t > t) ?? -1; this.inn = momentAt(this.M || [], t); this.ki = 0; while (this.ki < (this.K?.length || 0) && this.K[this.ki] <= t) this.ki++; this.hk = -1; this.hm = this.inn; this.A.boost?.(this.inn ? this.inn.f * this.force : 0, 0); }
  get force() { return (this.sv.bas ?? 100) / 100; }
  // t : temps du morceau à l'instant où il sort de la carte son ; on programme un quart de seconde d'avance
  tick(t, heard, live) {
    const A = this.A, k = this.force; if (!live) return 0; const z = t + 0.25 * A.rate;
    while (this.mi >= 0 && this.mi < this.M.length && this.M[this.mi].t <= z) { const m = this.M[this.mi++]; if (m.t < t - 0.3) continue; const at = A.when(m.t); A.boost(m.f * k, at); if (m.k !== 'solo' && k > 0) A.drop(at, m.f * k, m.k === 'cassure' ? 1.1 : 0.7); this.off = m.z; }
    if (this.off && this.off <= z) { const nx = this.M[this.mi]; if (!nx || nx.t > this.off + 0.3) A.boost(0, A.when(this.off)); this.off = 0; }
    const m = momentAt(this.M, z); while (this.ki < this.K.length && this.K[this.ki] <= z) { const q = this.K[this.ki++]; if (m && k > 0 && q > t - 0.05 && q >= m.t) A.thump(A.when(q), m.f * k); }
    // vibrations et secousses : calées sur ce que le joueur entend
    const h = momentAt(this.M, heard), i = lastIdx(this.kick, heard); if (h !== this.hm) { this.hm = h; if (h && h.k !== 'solo') { this.now = Math.max(this.now, h.f); this.shake(420, h.f, h.f * 0.6, h.f > 0.5 ? [140, 50, 90] : [90]); } } if (i !== this.hk) { if (h && i > this.hk && this.hk >= 0) { this.now = Math.max(this.now, h.f * 0.45); this.shake(70, h.f * 0.55, 0, null); } this.hk = i; }
    return h;
  }
  shake(ms, strong, weak, pat) { const v = this.sv.vb; if (!v || !this.kind) return; if (this.kind() === 'pad') { let g = null; try { g = [...navigator.getGamepads()].find(Boolean); } catch {} g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => {}); } else if (this.kind() === 'touch' && pat) navigator.vibrate?.(pat); }
}

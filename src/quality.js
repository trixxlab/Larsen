// Niveaux d'image. En automatique, on change de niveau entier ; la netteté ne descend jamais sous un plancher.
import { tr } from './i18n.js';
export const TIERS = {
  low: { name: tr('Bas'), pc: 1, mob: 1.15, px: 1.5e6, msaa: 0, aa: 'fxaa', crowd: 110, smoke: 6, beams: 8, shadow: 0, poils: 6 },
  medium: { name: tr('Moyen'), pc: 1, mob: 1.5, px: 2.3e6, msaa: 2, aa: 'smaa', crowd: 190, smoke: 10, beams: 12, shadow: 768, poils: 9 },
  high: { name: tr('Élevé'), pc: 1.25, mob: 2, px: 4.2e6, msaa: 4, aa: 'smaa', crowd: 280, smoke: 14, beams: 12, shadow: 1280, poils: 12 },
  ultra: { name: 'Ultra', pc: 1.75, mob: 2.5, px: 9e6, msaa: 4, aa: 'smaa', crowd: 400, smoke: 14, beams: 12, shadow: 2048, poils: 16 },
};
export const ORDER = ['low', 'medium', 'high', 'ultra'];
export class Quality {
  constructor(gl, mobile, apply) {
    this.mobile = mobile; this.apply = apply; this.mode = 'auto'; let g = ''; try { const x = gl.getExtension('WEBGL_debug_renderer_info'); g = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch {} this.gpu = g;
    this.i = /swiftshader|llvmpipe|software/i.test(g) ? 0 : mobile || /intel|mali|adreno|powervr/i.test(g) ? 1 : 2; this.retry = 0; this.t = 0; this.n = 0; this.calm = 0; this.fps = 60; this.slow = 0; this.H = new Float32Array(512);
  }
  get id() { return this.mode === 'auto' ? ORDER[this.i] : this.mode; }
  get tier() { return TIERS[this.id]; }
  set(mode) { this.mode = mode; this.reset(); this.apply(); }
  // cadence limitée par échéances : 60 reste 60 en moyenne sur un écran à 120 ou 144 Hz
  due(n, cap) { if (!cap) return true; const k = 1000 / cap; if (n < (this.next || 0) - 1) return false; this.next = Math.max((this.next || n) + k, n + k * 0.25); return true; }
  reset() { this.t = this.n = this.calm = 0; this.slow = 0; this.next = 0; }
  // rapport de pixels : au moins un pixel réel par pixel CSS, sauf écrans géants
  ratio(W, H, dpr) { const q = this.tier, want = this.mobile ? Math.min(dpr, q.mob) : dpr > 1 ? Math.min(dpr * (this.id === 'ultra' ? 1.25 : 1), this.id === 'low' ? 1 : this.id === 'medium' ? 1.25 : 2.5) : q.pc; return Math.min(want, Math.sqrt(q.px / (W * H))); }
  // ms : durée d'une image ; cap : limite choisie ; menu : seul endroit où l'on tente de monter
  tick(ms, cap, menu) {
    if (ms > 250) return this.reset(); this.t += ms; this.H[this.n++ & 511] = ms; if (this.t < 1500) return; const H = this.H.subarray(0, Math.min(512, this.n)).sort(), avg = H[H.length >> 1] * 0.7 + H[Math.floor(H.length * 0.8)] * 0.3; this.fps = 1000 * this.n / this.t; // la médiane compte plus que la moyenne : un à-coup isolé ne fait pas baisser l'image
    this.t = this.n = 0; if (this.mode !== 'auto') return; const goal = 1000 / Math.min(60, cap || 60);
    // À 90 Hz plafonné à 60, l'alternance 11/22 ms est normale. Exiger aussi un vrai déficit de débit.
    const mean = 1000 / this.fps;
    if (avg > goal * 1.22 && mean > goal * 1.10) {
      this.calm = 0;
      if (this.i && ++this.slow >= 2) {
        this.i--;
        this.slow = 0;
        this.retry = 10; // au moins quinze secondes stables avant de retenter
        this.apply();
      }
      return;
    }
    this.slow = 0;
    if (mean > goal * 1.06) { this.calm = 0; return; }
    if (this.retry) { this.retry--; return; }
    if (menu && this.i < (this.mobile ? 2 : 3) && ++this.calm >= 3) {
      this.calm = 0;
      this.i++;
      this.apply();
    }
  }
}

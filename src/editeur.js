// Éditeur de partitions : le morceau défile de bas en haut, cinq (ou quatre) frettes, la forme d'onde à droite.
import { tr } from './i18n.js';
import { beatAt, timeAt } from './analyse.js'; import { clamp } from './shared.js';
export const HUE = ['#ff3f7e', '#ffb82e', '#86e23a', '#2fb9ff', '#a266ff'], SNAPS = [[1, tr('Temps')], [2, '1/2'], [3, '1/3'], [4, '1/4'], [6, '1/6'], [8, '1/8'], [12, '1/12']];
const K = '#120c0e', P = '#f6ead6', lower = (a, x, f = y => y) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (f(a[m]) < x - 1e-4) l = m + 1; else h = m; } return l; }, r3 = x => Math.round(x * 1000) / 1000;
export class Editor {
  // o : { canvas, song, lanes, notes: [[t, l, d, h, sp]], audio, bufs, change() }
  constructor(o) { Object.assign(this, o); this.x = o.canvas.getContext('2d'); this.N = o.notes.map(n => [...n]); this.t = Math.max(0, this.N[0]?.[0] - 1 || 0); this.zoom = 230; this.snap = 4; this.sel = null; this.undo_ = []; this.redo_ = []; this.dirty = false; this.clap = true; this.on = false; this.hover = null; this.sort(); this.baseline = this.N.map(n => [...n]); if (!this.w) this.wave(); this.ev = new AbortController(); this.listen(); }
  wave() {
    // Comme audio.play(), soustraire l'amorce du décodeur. Une attaque isolée
    // peut n'exister que sur la droite ou sur la plus longue des deux pistes.
    const lead = this.bufs.lead || 0, w = this.w = new Float32Array(Math.ceil(this.song.dur * 100));
    for (const x of [this.bufs.g, this.bufs.b]) if (x) {
      const rate = x.sampleRate, start = Math.round(lead * rate);
      for (let k = 0; k < x.numberOfChannels; k++) {
        const d = x.getChannelData(k);
        for (let i = 0; i < w.length; i++) {
          const a = start + Math.floor(i * rate / 100), z = Math.min(d.length, start + Math.floor((i + 1) * rate / 100));
          if (a >= d.length) break;
          let m = w[i]; for (let j = Math.max(0, a); j < z; j++) m = Math.max(m, Math.abs(d[j]));
          w[i] = m;
        }
      }
    }
  }
  sort() { this.N.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  near(t, d = this.snap) { const q = beatAt(this.beats, t); return r3(timeAt(this.beats, Math.round(q * d) / d)); }
  // ─── modifications, toutes annulables ───
  save() { this.undo_.push(this.N.map(n => [...n])); if (this.undo_.length > 200) this.undo_.shift(); this.redo_ = []; this.dirty = true; }
  back() { if (!this.undo_.length) return; this.redo_.push(this.N); this.N = this.undo_.pop(); this.done(); } again() { if (!this.redo_.length) return; this.undo_.push(this.N); this.N = this.redo_.pop(); this.done(); }
  done() {
    this.sort();
    this.dirty = this.N.length !== this.baseline.length ||
      this.N.some((n, i) => n.some((v, j) => v !== this.baseline[i][j]));
    if (this.on) this.next = lower(this.N, this.t, n => n[0]);
    this.change?.(); this.draw();
  }
  inside(t) { return Number.isFinite(t) && t >= 0 && t < this.song.dur; }
  // Pour une nouvelle tenue seulement. Ne pas altérer les autres notes importées.
  fitHold(n, end) {
    const next = this.N.find(x => x[1] === n[1] && x[0] > n[0]);
    const z = Math.min(this.song.dur, end, next ? next[0] - 0.08 : Infinity);
    n[2] = Math.max(0, Math.floor((z - n[0]) * 1000 + 1e-6) / 1000);
  }
  find(t, l, tol = 0.03) { return this.N.findIndex(n => n[1] === l && Math.abs(n[0] - t) < tol); }
  toggle(t, l) { if (!this.inside(t)) return false; const i = this.find(t, l, 0.02); this.save(); if (i >= 0) this.N.splice(i, 1); else { this.trim(t, l); this.N.push([t, l, 0, 0, this.phrase(t)]); this.audio.tick?.(false); } this.done(); return i < 0; }
  phrase(t) { const a = this.N.filter(n => n[4] && n[0] <= t).at(-1), z = this.N.find(n => n[4] && n[0] >= t); return a && z && a[4] === z[4] ? a[4] : 0; }
  trim(t, l) { for (const n of this.N) if (n[1] === l && n[0] < t && n[0] + n[2] > t - 0.05) n[2] = Math.max(0, r3(t - 0.08 - n[0])); }
  tie() { const L = this.picked(); if (!L.length) return; this.save(); const v = L.every(n => n[3]) ? 0 : 1; for (const n of L) n[3] = v; this.done(); }
  fury() { if (!this.sel) return; const L = this.picked(); if (!L.length) return; this.save(); const id = L.every(n => n[4]) ? 0 : 1 + Math.max(0, ...this.N.map(n => n[4] || 0)); for (const n of L) n[4] = id; this.done(); }
  picked() { return this.sel ? this.N.filter(n => n[0] >= this.sel[0] - 0.002 && n[0] <= this.sel[1] + 0.002) : this.N.filter(n => Math.abs(n[0] - this.near(this.t)) < 0.02); }
  erase() { const L = new Set(this.picked()); if (!L.size) return; this.save(); this.N = this.N.filter(n => !L.has(n)); this.done(); }
  copy() {
    const L = this.picked(); if (!L.length) return false;
    const q0 = beatAt(this.beats, this.sel ? this.sel[0] : L[0][0]);
    this.clip = L.map(([t, l, d, h, sp]) => {
      const q = beatAt(this.beats, t);
      return [q - q0, l, d ? beatAt(this.beats, t + d) - q : 0, h, sp];
    });
    this.span = this.sel ? beatAt(this.beats, this.sel[1]) - q0 : 0;
    this.change?.(); return true;
  }
  paste() {
    if (!this.clip?.length) return false;
    const q0 = beatAt(this.beats, this.near(this.t)), at = q => timeAt(this.beats, q0 + q);
    const ids = new Map(), added = [];
    let last = this.N.reduce((m, n) => Math.max(m, n[4] || 0), 0);
    for (const [q, l, d, h, sp] of this.clip) {
      const t = r3(at(q));
      if (!this.inside(t)) continue;
      if (sp && !ids.has(sp)) ids.set(sp, ++last);
      added.push([t, l, d ? r3(at(q + d) - t) : 0, h, ids.get(sp) || 0]);
    }
    // Calculer d'abord la destination, sans vider une plage si rien ne rentre.
    if (!added.length) return false;
    this.save();
    const a = Math.min(at(0), added[0][0]) - 0.01, b = Math.max(at(this.span), added.at(-1)[0]) + 0.01;
    this.N = this.N.filter(n => n[0] < a || n[0] > b);
    this.N = this.N.concat(added); this.sort();
    const first = new Set();
    for (const n of added) {
      if (!first.has(n[1])) { this.trim(n[0], n[1]); first.add(n[1]); }
      if (n[2]) this.fitHold(n, n[0] + n[2]);
    }
    this.done(); return true;
  }
  move(d) { const L = this.picked(); if (!L.length || L.some(n => n[1] + d < 0 || n[1] + d >= this.lanes)) return; this.save(); for (const n of L) n[1] += d; this.done(); }
  // ─── lecture ───
  play() {
    if (this.on) return this.stop();
    const start = () => {
      if (this.loop && this.sel) this.t = this.sel[0];
      this.on = true; this.last = -Infinity;
      this.audio.play(this.bufs, this.t); this.audio.volume(1);
      this.next = lower(this.N, this.t, n => n[0]);
    };
    start();
    const go = () => {
      if (!this.on) return;
      const t = this.audio.time(); if (t >= this.t - 0.2) this.t = Math.max(0, t);
      const cutoff = this.loop && this.sel ? Math.min(t + 0.01, this.sel[1]) : t + 0.01;
      while (this.clap && this.next < this.N.length && this.N[this.next][0] <= cutoff) {
        const p = this.N[this.next++]; if (p[0] - this.last > 0.004) this.audio.tick(false); this.last = p[0];
      }
      if (this.loop && this.sel && t >= this.sel[1]) start();
      else if (!(this.loop && this.sel) && t >= this.song.dur) return this.stop();
      this.draw(); this.frame = requestAnimationFrame(go);
    };
    go(); this.change?.();
  }
  toggleLoop() {
    if (!this.sel || this.sel[1] - this.sel[0] < 0.01) return;
    this.loop = !this.loop;
    if (this.loop) { this.halt(); this.play(); }
    else this.stop();
  }
  clearSelection() {
    if (this.loop) this.halt();
    this.loop = this.selecting = false; this.sel = null;
    this.change?.(); this.draw();
  }
  halt() {
    if (this.frame != null) cancelAnimationFrame(this.frame);
    this.frame = null;
    if (this.on) { this.on = false; this.audio.stop(); }
  }
  stop() { this.halt(); this.t = clamp(this.near(this.t), 0, this.song.dur); this.draw(); this.change?.(); }
  seek(t) { this.t = clamp(t, 0, this.song.dur); if (this.on) { this.halt(); this.change?.(); } this.draw(); }
  step(d) { const q = beatAt(this.beats, this.near(this.t)); this.seek(timeAt(this.beats, Math.max(0, Math.round(q * this.snap) + d) / this.snap)); }
  // ─── souris, doigt, clavier ───
  at(e) { const b = this.canvas.getBoundingClientRect(), k = this.canvas.width / this.dpr / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k; return { x, y, l: Math.floor((x - this.x0) / this.lw), t: this.t + (this.y0 - y) / this.zoom }; }
  listen() {
    const c = this.canvas, on = (e, n, f, o = {}) => e.addEventListener(n, f, { signal: this.ev.signal, ...o }); let d = null;
    let pointer;
    on(c, 'pointerdown', e => { if (d) return; const p = this.at(e); pointer = e.pointerId; c.setPointerCapture(pointer); if (p.x < 64) { d = { map: 1 }; return this.seek((1 - p.y / this.H) * this.song.dur); } if (e.button === 2) { const i = this.hit(p); if (i) { this.save(); i[3] = i[3] ? 0 : 1; this.done(); } return; } if (p.l < 0 || p.l >= this.lanes) { d = { pan: 1, y: p.y, t: this.t }; return; }
      if (e.shiftKey || this.selecting) {
        this.halt(); this.loop = false;
        d = { sel: 1, a: clamp(this.near(p.t), 0, this.song.dur) };
        this.sel = [d.a, d.a]; return this.draw();
      } const n = this.hit(p); d = { n, p, l: p.l, y: p.y, t: this.t, touch: e.pointerType === 'touch', d0: n?.[2] || 0, moved: false }; });
    on(c, 'pointermove', e => { if (d && e.pointerId !== pointer) return; const p = this.at(e); this.hover = p; if (!d) return this.on || this.draw(); if (d.map) return this.seek((1 - p.y / this.H) * this.song.dur); if (d.pan || (d.touch && !d.n)) { if (Math.abs(p.y - d.y) > 6) { d.moved = true; this.seek(d.t + (p.y - d.y) / this.zoom); } return; } if (d.sel) { const z = clamp(this.near(p.t), 0, this.song.dur); this.sel = [Math.min(d.a, z), Math.max(d.a, z)]; return this.draw(); }
      if (Math.abs(p.y - d.y) > 7 || d.moved) { if (!d.moved) { const t = this.near(d.p.t); if (!d.n && (!this.inside(t) || this.find(t, d.l, 0.02) >= 0)) return; d.moved = true; this.save(); if (!d.n) { d.n = [t, d.l, 0, 0, this.phrase(t)]; this.trim(d.n[0], d.l); this.N.push(d.n); } } const z = this.near(p.t); this.fitHold(d.n, z - d.n[0] > 0.2 ? z : d.n[0]); this.draw(); } });
    on(c, 'pointerup', e => {
      if (!d || e.pointerId !== pointer) return;
      if (d.sel) {
        this.selecting = false;
        if (this.sel && this.sel[1] - this.sel[0] < 0.01) this.sel = null;
        this.change?.();
      } else if (!d.map && !d.pan && !d.moved) {
        if (d.n) {
          const index = this.N.indexOf(d.n);
          if (index >= 0) { this.save(); this.N.splice(index, 1); this.done(); }
        } else this.toggle(this.near(d.p.t), d.l);
      } else if (d.n && d.moved) this.done();
      d = null; this.draw();
    });
    on(c, 'pointercancel', e => {
      if (!d || e.pointerId !== pointer) return;
      if (d.n && d.moved) this.back();
      if (d.sel) this.clearSelection();
      d = null; this.draw();
    });
    on(c, 'contextmenu', e => e.preventDefault()); on(c, 'pointerleave', () => { this.hover = null; if (!this.on) this.draw(); });
    on(c, 'wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) { this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.002), 60, 900); return this.draw(); } this.seek(this.t - e.deltaY / this.zoom); }, { passive: false });
    on(window, 'keydown', e => { if (!this.active?.() || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; const m = e.ctrlKey || e.metaKey, c = e.code; let ok = true;
      if (e.repeat && /^(Space|Key[HF]|Digit[1-5]|Numpad[1-5]|F[1-5])$/.test(c)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (m && c === 'KeyZ') e.shiftKey ? this.again() : this.back(); else if (m && c === 'KeyY') this.again(); else if (m && c === 'KeyC') this.copy(); else if (m && c === 'KeyX') { this.copy(); this.erase(); } else if (m && c === 'KeyV') this.paste(); else if (m) ok = false;
      else if (/^(Digit|Numpad)[1-5]$/.test(c)) { const l = +c.at(-1) - 1; if (l < this.lanes) this.toggle(this.near(this.t), l); } else if (/^F[1-5]$/.test(c)) { const l = +c[1] - 1; if (l < this.lanes) this.toggle(this.near(this.t), l); } else if (c === 'Space') this.play(); else if (c === 'ArrowUp') this.step(1); else if (c === 'ArrowDown') this.step(-1); else if (c === 'ArrowLeft') this.move(-1); else if (c === 'ArrowRight') this.move(1); else if (c === 'PageUp') this.seek(this.t + 4); else if (c === 'PageDown') this.seek(this.t - 4); else if (c === 'Home') this.seek(0); else if (c === 'End') this.seek(this.song.dur); else if (c === 'Delete' || c === 'Backspace') this.erase(); else if (c === 'KeyH') this.tie(); else if (c === 'KeyF') this.fury(); else if (c === 'NumpadAdd' || c === 'Equal') { this.zoom = Math.min(900, this.zoom * 1.2); this.draw(); } else if (c === 'NumpadSubtract' || c === 'Minus') { this.zoom = Math.max(60, this.zoom / 1.2); this.draw(); } else if (c === 'Escape' && (this.sel || this.selecting)) { d = null; this.clearSelection(); } else ok = false; if (ok) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true });
  }
  hit(p) { let b = null, m = 13 / this.zoom; for (const n of this.N) if (n[1] === p.l) { const e = Math.abs(n[0] - p.t); if (e < m) { m = e; b = n; } } return b; }
  close() { this.ev.abort(); this.halt(); }
  // ─── dessin ───
  size() { const b = this.canvas.getBoundingClientRect(), d = (this.dpr = Math.min(2, devicePixelRatio || 1)); this.canvas.width = Math.max(1, Math.round(b.width * d)); this.canvas.height = Math.max(1, Math.round(b.height * d)); this.draw(); }
  draw() {
    this.position?.(this.t, this.sel);
    const c = this.x, W = this.canvas.width / (this.dpr || 1), H = (this.H = this.canvas.height / (this.dpr || 1)), n = this.lanes; if (W < 10) return; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.fillStyle = K; c.fillRect(0, 0, W, H); const lw = (this.lw = Math.min(84, (W - 170) / (n + 1.6))), x0 = (this.x0 = Math.round(Math.max(84, (W - lw * n) / 2 - 30))), y0 = (this.y0 = Math.round(H * 0.78)), Z = this.zoom, Y = t => y0 - (t - this.t) * Z, ta = this.t - (H - y0) / Z, tz = this.t + y0 / Z, S = this.song;
    // aperçu du morceau entier, à gauche
    c.fillStyle = '#241a1d'; c.fillRect(0, 0, 60, H); const w = this.w; for (let y = 0; y < H; y += 2) { const i = Math.floor((1 - y / H) * w.length); let m = 0; for (let k = i; k < Math.min(w.length, i + w.length / H * 2); k += 4) m = Math.max(m, w[k]); c.fillStyle = '#5c4a48'; c.fillRect(30 - m * 26, y, m * 52, 1.4); }
    for (const m of S.moments || []) { c.fillStyle = m.k === 'solo' ? '#2fb9ff66' : m.k === 'cassure' ? '#ff3b5288' : '#ffc42e55'; const a = H * (1 - m.z / S.dur), z = H * (1 - m.t / S.dur); c.fillRect(0, a, 5, z - a); } c.fillStyle = P; c.fillRect(0, H * (1 - this.t / S.dur) - 1, 60, 2); const vh = Math.max(4, (tz - ta) / S.dur * H); c.strokeStyle = '#f6ead688'; c.strokeRect(0.5, H * (1 - tz / S.dur), 59, vh);
    // frettes, mesures, sélection
    for (let l = 0; l < n; l++) { c.fillStyle = l % 2 ? '#1f1619' : '#19110f'; c.fillRect(x0 + l * lw, 0, lw, H); } if (this.sel) { c.fillStyle = '#f6ead622'; const a = Y(this.sel[1]), z = Y(this.sel[0]); c.fillRect(x0, a - 4, lw * n, z - a + 8); }
    const B = this.beats; for (let i = Math.max(0, lower(B, ta) - 1); i < B.length - 1 && B[i] < tz; i++) { const big = i % 4 === 0; for (let k = 0; k < this.snap; k++) { const y = Math.round(Y(B[i] + (B[i + 1] - B[i]) * k / this.snap)) + 0.5; if (k && (B[i + 1] - B[i]) / this.snap * Z < 9) continue; c.strokeStyle = k ? '#ffffff14' : big ? '#f6ead6aa' : '#f6ead644'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + lw * n, y); c.stroke(); } if (big) { c.fillStyle = '#b9a99c'; c.font = '600 14px "Barlow Condensed"'; c.textAlign = 'right'; c.fillText(String(i / 4 + 1), x0 - 8, Y(B[i]) + 5); } }
    c.strokeStyle = '#00000088'; for (let l = 0; l <= n; l++) { c.beginPath(); c.moveTo(x0 + l * lw + 0.5, 0); c.lineTo(x0 + l * lw + 0.5, H); c.stroke(); }
    // forme d'onde
    const wx = x0 + lw * n + 46, ww = Math.min(70, (W - wx - 8) / 2 + 20); c.fillStyle = '#8a6a55'; for (let y = 0; y < H; y++) { const t = this.t + (y0 - y) / Z; if (t < 0) continue; const a = Math.floor(t * 100), z = Math.max(a + 1, Math.floor((t + 1 / Z) * 100)); let m = 0; for (let k = a; k < z; k++) m = Math.max(m, w[k] || 0); c.fillRect(wx + ww / 2 - m * ww / 2, y, m * ww, 1); }
    // parties
    c.textAlign = 'left'; c.font = '900 22px "Big Shoulders Display"'; for (const s of S.sections || []) if (s.n && s.t > ta && s.t < tz) { const y = Y(s.t); c.fillStyle = '#ffc42e'; c.fillRect(x0, y - 1, lw * n, 2); const compact = W - wx - ww < 130, x = compact ? x0 + lw * n + 4 : wx + ww + 10; if (compact) { c.fillStyle = '#120c0eed'; c.fillRect(x, y - 13, W - x, 26); c.fillStyle = '#ffc42e'; } c.fillText(s.n, x + 3, y + 7, Math.max(12, W - x - 6)); }
    // notes
    let i0 = lower(this.N, ta - 12, q => q[0]); for (let i = i0; i < this.N.length; i++) { const [t, l, d, h, sp] = this.N[i]; if (t > tz + 0.1) break; const x = x0 + (l + 0.5) * lw, y = Y(t); if (d) { c.fillStyle = HUE[l] + '99'; c.fillRect(x - 5, Y(t + d), 10, d * Z); } if (y > H + 20) continue; const r = lw * 0.40, q = Math.min(12, r * 0.42); c.fillStyle = K; c.beginPath(); c.ellipse(x, y, r + 2.5, q + 2.5, 0, 0, 7); c.fill(); c.fillStyle = HUE[l]; c.beginPath(); c.ellipse(x, y, r, q, 0, 0, 7); c.fill(); c.fillStyle = h ? '#ffffff' : K; c.beginPath(); c.ellipse(x, y, r * (h ? 0.62 : 0.34), q * (h ? 0.62 : 0.4), 0, 0, 7); c.fill(); if (sp) { c.strokeStyle = '#7fe9ff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, r + 1, q + 1, 0, 0, 7); c.stroke(); c.lineWidth = 1; } }
    // note qu'on s'apprête à poser, et tête de lecture
    const p = this.hover; if (p && !this.on && p.l >= 0 && p.l < n && p.x > 64) { const y = Y(this.near(p.t)); c.globalAlpha = 0.4; c.fillStyle = HUE[p.l]; c.beginPath(); c.ellipse(x0 + (p.l + 0.5) * lw, y, lw * 0.4, Math.min(12, lw * 0.17), 0, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = P; c.fillRect(x0 - 14, y0 - 1.5, lw * n + 28, 3); c.beginPath(); c.moveTo(x0 - 24, y0 - 9); c.lineTo(x0 - 10, y0); c.lineTo(x0 - 24, y0 + 9); c.fill();
  }
}

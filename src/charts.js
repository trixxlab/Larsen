// Partitions de la communauté : .chart, .mid, song.ini, dossiers, .zip et .sng. Rien n'est téléchargé : le joueur apporte ses fichiers.
import { tr } from './i18n.js'; import { unzipSync } from 'three/examples/jsm/libs/fflate.module.js';
const AUDIO = /\.(mp3|wav|ogg|opus|flac|m4a|aac|webm|mp4|mov|mkv)$/i, CHART = /\.(chart|mid|midi)$/i; export const isAudio = n => AUDIO.test(n), isChart = n => CHART.test(n);
const base = p => p.split(/[\\/]/).pop(), dir = p => p.split(/[\\/]/).slice(0, -1).join('/'), text = u => { const b = u[0], c = u[1]; return new TextDecoder(b === 0xff && c === 0xfe ? 'utf-16le' : b === 0xfe && c === 0xff ? 'utf-16be' : 'utf-8').decode(u).replace(/^\ufeff/, ''); };

// ─── 1. rassembler les fichiers ───
// conteneur .sng : métadonnées en clair, fichiers masqués par une clé de 16 octets
export function unsng(u) {
  const bad = () => { throw new Error(tr('paquet .sng illisible')); };
  const D = new DataView(u.buffer, u.byteOffset, u.byteLength), S = (a, n) => new TextDecoder().decode(u.subarray(a, a + n));
  const check = (p, len, end = u.length) => { if (!Number.isSafeInteger(len) || len < 0 || p < 0 || p > end - len) bad(); };
  const big = p => { check(p, 8); return Number(D.getBigUint64(p, true)); };
  if (u.length < 26 || S(0, 6) !== 'SNGPKG') bad();
  const key = u.subarray(10, 26), meta = {}, files = {};
  let p = 26;
  const section = () => {
    const bytes = big(p); p += 8; check(p, bytes); const end = p + bytes;
    check(p, 8, end); const count = big(p); p += 8; return { end, count };
  };
  const info = section();
  const readText = () => {
    check(p, 4, info.end); const len = D.getInt32(p, true); p += 4;
    check(p, len, info.end); const s = S(p, len); p += len; return s;
  };
  for (let i = 0; i < info.count; i++) {
    const k = readText().toLowerCase(), v = readText();
    if (k !== '__proto__') meta[k] = v;
  }
  p = info.end;
  const table = section(), start = table.end + 8, size = big(table.end);
  check(start, size);
  for (let i = 0; i < table.count; i++) {
    check(p, 1, table.end); const a = u[p++]; check(p, a + 16, table.end);
    const name = S(p, a), len = big(p + a), at = big(p + a + 8); p += a + 16;
    if (at < start) bad(); check(at, len, start + size);
    const b = u.slice(at, at + len);
    for (let j = 0; j < len; j++) b[j] ^= key[j & 15] ^ (j & 255);
    if (name !== '__proto__') files[name] = b;
  }
  return { files, meta };
}
// liste de fichiers du joueur → [{ chart, ini, audio: [...] }] et fichiers audio seuls
const isArt = n => /(^|\/)(album|cover|folder)\.(png|jpe?g|webp)$/i.test(n);
export async function gather(files) {
  const all = []; for (const f of files) { const path = f.path_ || f.webkitRelativePath || f.name;
    if (/\.zip$/i.test(f.name)) { const z = unzipSync(new Uint8Array(await f.arrayBuffer()), { filter: e => !/(^|\/)(__MACOSX|\.)/.test(e.name) && (isAudio(e.name) || isChart(e.name) || isArt(e.name) || /\.(ini|sng)$/i.test(e.name)) }); for (const [n, u] of Object.entries(z)) if (/\.sng$/i.test(n)) sng(u, path + '/' + n); else all.push({ path: path + '/' + n, file: new File([u], base(n)) }); }
    else if (/\.sng$/i.test(f.name)) sng(new Uint8Array(await f.arrayBuffer()), path); else if (isAudio(path) || isChart(path) || isArt(path) || /\.ini$/i.test(path) || /^(audio|video)\//.test(f.type)) all.push({ path, file: f }); }
  function sng(u, path) { const { files: F, meta } = unsng(u); for (const [n, b] of Object.entries(F)) all.push({ path: path + '/' + n, file: new File([b], base(n)), meta }); }
  const by = new Map(); for (const x of all) { const d = dir(x.path); (by.get(d) || by.set(d, []).get(d)).push(x); } const packs = [], alone = [];
  for (const l of by.values()) { const pic = l.find(x => isArt(x.path)); l.splice(0, l.length, ...l.filter(x => !isArt(x.path))); const au = l.filter(x => !isChart(x.path) && !/\.ini$/i.test(x.path)), ch = l.filter(x => isChart(x.path)).sort((a, b) => /\.chart$/i.test(b.path) - /\.chart$/i.test(a.path)), ini = l.find(x => /\.ini$/i.test(x.path)); if (!ch.length) alone.push(...au.map(x => x.file)); else packs.push({ art: pic?.file, chart: ch[0].file, ini: ini?.file, meta: ch[0].meta, audio: au.map(x => x.file).filter(f => !/^(preview|crowd|video|background|bg)\b/i.test(f.name)) }); }
  return { packs, alone };
}
export function parseIni(t) { const o = {}; for (const l of t.split(/\r?\n/)) { const m = l.match(/^\s*([^=;[]+?)\s*=\s*(.*?)\s*$/); if (m) o[m[1].toLowerCase()] = m[2].replace(/<[^>]+>/g, ''); } return o; }

// ─── 2. lire la partition ───
// tempo : [[tic, microsecondes par noire]] → temps en secondes
function clock(tempo, res) {
  if (tempo.some(([k, u]) => !Number.isFinite(k) || !Number.isFinite(u) || u <= 0)) throw new Error(tr('la partition ne correspond pas à cette musique'));
  const T = [...tempo].sort((a, b) => a[0] - b[0]); if (!T.length || T[0][0] > 0) T.unshift([0, T[0]?.[1] ?? 500000]); let t = 0; const S = T.map(([k, u], i) => { if (i) t += (k - T[i - 1][0]) / res * T[i - 1][1] / 1e6; return [k, t, u / 1e6 / res]; }); return k => { let i = S.length - 1; while (i > 0 && S[i][0] > k) i--; return S[i][1] + (k - S[i][0]) * S[i][2]; }; }
const title = s => s.replace(/^\[|\]$/g, '').replace(/^(section|prc)[ _]/i, '').replace(/_/g, ' ').trim();
// piste brute d'une difficulté : { on: Map(tic → { m, len, flip, hopo, strum, tap, open }), sp: [[a, z]] }
function build(raw, time, res, thr) {
  const K = [...raw.on.keys()].sort((a, b) => a - b), out = []; let pm = 0, pk = -1e9; const sp = raw.sp.sort((a, b) => a[0] - b[0]);
  K.forEach((k, i) => { const g = raw.on.get(k), m = g.m || 1, chord = m & (m - 1); let h = !chord && k - pk <= thr && m !== pm && !(pm & (pm - 1) && pm & m); if (g.flip) h = !h; if (g.hopo) h = true; if (g.strum) h = false; if (g.tap) h = true; if (i === 0 || (m === pm && !g.tap && !g.hopo)) h = false;
    const t = time(k), nx = K[i + 1] != null ? time(K[i + 1]) : 1e9;
    const s = sp.findIndex(([a, z]) => k >= a && k < z) + 1;
    for (let l = 0; l < 5; l++) if (m >> l & 1) {
      const len = g.lengths[l] || 0;
      const d = len > 0 ? Math.min(time(k + len) - t, nx - t - 0.05) : 0;
      out.push([+t.toFixed(3), l, d < 0.16 ? 0 : +d.toFixed(3), h ? 1 : 0, s]);
    }
    pm = m; pk = k;
  }); return out;
}
const at = (map, k) => map.get(k) || map.set(k, { m: 0, lengths: [] }).get(k);
const fret = (g, l, d) => { g.m |= 1 << l; g.lengths[l] = Math.max(g.lengths[l] || 0, d); };
export function parseChart(src) {
  const B = {}; for (const m of src.matchAll(/\[([^\]\r\n]+)\]\s*\{([^}]*)\}/g)) B[m[1].trim()] = m[2].split(/\r?\n/).map(l => l.trim()).filter(Boolean); const song = parseIni((B.Song || []).join('\n').replace(/"/g, '')), res = Number(song.resolution ?? 192), off = Number(song.offset ?? 0), tempo = [], sec = [], ev = n => (B[n] || []).map(l => { const m = l.match(/^(\d+)\s*=\s*(\w+)\s*(.*)$/); return m ? [+m[1], m[2], m[3]] : null; }).filter(Boolean);
  if (!Number.isSafeInteger(res) || res <= 0 || !Number.isFinite(off)) throw new Error(tr('la partition ne correspond pas à cette musique'));
  for (const [k, c, v] of ev('SyncTrack')) if (c === 'B') tempo.push([k, 6e10 / +v]); const T = clock(tempo, res), time = k => T(k) + off; let last = 0; for (const [k, c, v] of ev('Events')) { const s = v.replace(/"/g, '').trim(); if (c === 'E' && /^(section|prc)[ _]/i.test(s)) sec.push([time(k), title(s)]); }
  const track = d => { for (const n of ['Single', 'DoubleGuitar', 'DoubleRhythm', 'DoubleBass']) { const E = ev(d + n); if (!E.length) continue; const raw = { on: new Map(), sp: [] }; for (const [k, c, v] of E) { const [a, b] = v.split(/\s+/).map(Number); if (c === 'N') { last = Math.max(last, k + b); if (Number.isInteger(a) && a >= 0 && a <= 4) fret(at(raw.on, k), a, b); else if (a === 7) fret(at(raw.on, k), 0, b); else if (a === 5) at(raw.on, k).flip = 1; else if (a === 6) at(raw.on, k).tap = 1; } else if (c === 'S' && a === 2) raw.sp.push([k, k + b]); } for (const [k, g] of raw.on) if (!g.m) raw.on.delete(k); if (raw.on.size) return build(raw, time, res, Math.floor(65 / 192 * res)); } return null; };
  const charts = ['Easy', 'Medium', 'Hard', 'Expert'].map(track), dr = {}; for (const d of ['Expert', 'Hard', 'Medium']) { const E = ev(d + 'Drums'); if (!E.length) continue; for (const [k, c, v] of E) { const a = +v.split(/\s+/)[0]; if (c === 'N' && a <= 5) (dr[['k', 's', 'h', 'h', 'c', 'c'][a]] ||= new Set()).add(+time(k).toFixed(3)); } break; }
  return finish({ charts, time, res, last, sec, dr, title: song.name, artist: song.artist, by: song.charter || song.frets });
}
export function parseMidi(ab) {
  const D = new DataView(ab), u = new Uint8Array(ab), S = (a, n) => String.fromCharCode(...u.subarray(a, a + n)); if (S(0, 4) !== 'MThd') throw new Error(tr('fichier MIDI illisible')); const res = D.getUint16(12); if (!res || res & 0x8000) throw new Error(tr('fichier MIDI illisible')); let p = 8 + D.getUint32(4); const tracks = [], tempo = [];
  while (p + 8 <= u.length) { const n = D.getUint32(p + 4), z = Math.min(u.length, p + 8 + n), ok = S(p, 4) === 'MTrk'; let q = p + 8; p = z; if (!ok) continue; const T = { name: '', ev: [], txt: [], sys: [] }; let k = 0, st = 0; const vl = () => { let v = 0, b; do { b = u[q++]; v = v << 7 | b & 127; } while (b & 128 && q < z); return v; };
    while (q < z) { k += vl(); let b = u[q]; if (b & 128) q++; else b = st; if (b === 0xff) { const ty = u[q++], l = vl(); if (ty === 0x51) tempo.push([k, u[q] << 16 | u[q + 1] << 8 | u[q + 2]]); else if (ty === 3) T.name = S(q, l).trim(); else if (ty >= 1 && ty <= 7) T.txt.push([k, text(u.subarray(q, q + l))]); q += l; if (ty === 0x2f) break; } else if (b === 0xf0 || b === 0xf7) { const l = vl(); if (u[q] === 0x50 && u[q + 1] === 0x53) T.sys.push([k, u[q + 4], u[q + 5], u[q + 6]]); q += l; } else { st = b; const c = b >> 4, a = u[q++], v = c === 12 || c === 13 ? 0 : u[q++]; if (c === 9 || c === 8) T.ev.push([k, a, c === 9 && v > 0]); } } tracks.push(T); }
  const time = clock(tempo, res); let last = 0; const spans = T => { const o = new Map(), r = []; for (const [k, n, on] of T.ev) if (on) { if (!o.has(n)) o.set(n, k); } else if (o.has(n)) { r.push([o.get(n), k, n]); o.delete(n); } return r.sort((a, b) => a[0] - b[0]); };
  const find = (...l) => { for (const n of l) { const t = tracks.find(t => t.name.toUpperCase() === n && t.ev.length); if (t) return t; } return null; }, G = find('PART GUITAR', 'T1 GEMS', 'PART GUITAR COOP', 'PART RHYTHM', 'PART BASS') || (tracks.length === 1 ? tracks[0] : null); if (!G) throw new Error(tr('aucune piste de guitare dans ce fichier MIDI'));
  const sp = spans(G), has = n => sp.some(x => x[2] === n), star = sp.filter(x => x[2] === (has(116) ? 116 : 103)).map(([a, z]) => [a, z]), opens = G.txt.some(([, t]) => /ENHANCED_OPENS/i.test(t)), inz = (n, k) => sp.some(([a, z, m]) => m === n && k >= a && k < Math.max(z, a + 1)), tapS = d => { const r = []; let a = null; for (const [k, dd, ty, on] of G.sys) if (ty === 4 && (dd === d || dd === 255)) { if (on) a = k; else if (a != null) { r.push([a, k]); a = null; } } return r; };
  const charts = [60, 72, 84, 96].map((b, d) => { const raw = { on: new Map(), sp: star }, taps = tapS(d); for (const [a, z, n] of sp) { const l = n - b; if ((l >= 0 && l <= 4) || (opens && l === -1)) { const len = z - a; fret(at(raw.on, a), Math.max(0, l), len > res / 3 ? len : 0); last = Math.max(last, z); } } if (!raw.on.size) return null; for (const [k, g] of raw.on) { if (inz(b + 5, k)) g.hopo = 1; if (inz(b + 6, k)) g.strum = 1; if (inz(104, k) || taps.some(([a, z]) => k >= a && k < z)) g.tap = 1; } return build(raw, time, res, Math.floor(170 / 480 * res)); });
  const dr = {}, P = find('PART DRUMS', 'PART REAL_DRUMS_PS'); if (P) for (const [k, n, on] of P.ev) { const a = n - 96; if (on && a >= 0 && a <= 4) (dr[['k', 's', 'h', 'h', 'c'][a]] ||= new Set()).add(+time(k).toFixed(3)); } const sec = []; for (const T of [find('EVENTS'), ...tracks.filter(t => t.name.toUpperCase() === 'EVENTS')].filter(Boolean).slice(0, 1).concat(tracks.filter(t => t.name.toUpperCase() === 'EVENTS')).slice(0, 1)) for (const [k, t] of T.txt) if (/^\[?(section|prc)[ _]/i.test(t.trim())) sec.push([time(k), title(t.trim())]);
  return finish({ charts, time, res, last, sec, dr });
}
function finish({ charts, time, res, last, sec, dr, title, artist, by }) { if (!charts.some(Boolean)) throw new Error(tr('aucune partition de guitare dans ce fichier')); // Une grille de plus de 100 000 temps dépasse largement les 15 minutes lues par Larsen.
  const beats = [];
  if (!Number.isFinite(last) || last / res > 100000) throw new Error(tr('la partition ne correspond pas à cette musique'));
  for (let k = 0; k <= last + res * 8; k += res) {
    const t = +time(k).toFixed(3);
    if (!Number.isFinite(t) || t <= beats.at(-1)) throw new Error(tr('la partition ne correspond pas à cette musique'));
    beats.push(t);
  } return { charts, beats, sec, drums: Object.fromEntries(Object.entries(dr).map(([k, s]) => [k, [...s].sort((a, b) => a - b)])), title, artist, by }; }
export async function readPack(p) {
  const ab = await p.chart.arrayBuffer(), C = /\.chart$/i.test(p.chart.name) ? parseChart(text(new Uint8Array(ab))) : parseMidi(ab), ini = { ...(p.ini ? parseIni(text(new Uint8Array(await p.ini.arrayBuffer()))) : {}), ...(p.meta || {}) }; const d = (+ini.delay || 0) / 1000; if (d) shift(C, d);
  return { ...C, title: ini.name || C.title, artist: ini.artist || C.artist, by: (ini.charter || ini.frets || C.by || '').slice(0, 60) };
}
export function shift(C, d) { const f = x => +(x + d).toFixed(3); C.beats = C.beats.map(f); C.sec = C.sec.map(([t, n]) => [t + d, n]); for (const c of C.charts) c?.forEach(n => { n[0] = f(n[0]); }); for (const k in C.drums) C.drums[k] = C.drums[k].map(f); return C; }
// pistes séparées d'un dossier : la guitare d'un côté, le reste de l'autre
export const stems = l => { const g = l.filter(f => /^guitar\b/i.test(f.name)), b = l.filter(f => !/^guitar\b/i.test(f.name)); return g.length && b.length ? { g, b } : { g: [], b: l }; };

// ─── 3. caler la partition sur l'enregistrement ───
// flux : attaques de l'audio, fps images par seconde ; rend le décalage en secondes et son avance sur « aucun décalage »
export function align(times, flux, fps, max = 15) {
  const F = flux.length, R = Math.round(fps * 0.4), e = new Float32Array(F), pre = new Float64Array(F + 1); for (let f = 0; f < F; f++) pre[f + 1] = pre[f] + flux[f]; let mu = 0; for (let f = 0; f < F; f++) { const a = Math.max(0, f - R), z = Math.min(F, f + R); e[f] = Math.sqrt(Math.max(0, flux[f] - (pre[z] - pre[a]) / (z - a))); mu += e[f] / F; } for (let f = 0; f < F; f++) e[f] -= mu;
  // une note isolée renseigne mieux qu'une rafale régulière ; une note qui tombe hors du morceau ne rapporte rien
  const N = Math.round(max * fps), n = times.length, t = times.map(x => x * fps), w = times.map((x, i) => Math.min(1, 0.25 + Math.min(x - (times[i - 1] ?? -9), (times[i + 1] ?? 1e9) - x) * 3)), sc = new Float64Array(2 * N + 1); for (let o = -N; o <= N; o++) { let s = 0; for (let i = 0; i < n; i++) { const f = Math.round(t[i] + o); if (f > 0 && f < F - 1) s += w[i] * Math.max(e[f], 0.7 * e[f - 1], 0.7 * e[f + 1]); } sc[o + N] = s; }
  let b = 0, z = 1e-6; for (let i = 1; i <= 2 * N; i++) if (sc[i] > sc[b]) b = i; for (let i = N - 4; i <= N + 4; i++) z = Math.max(z, sc[i]); const a = sc[b - 1] ?? 0, c = sc[b + 1] ?? 0, q = a - 2 * sc[b] + c; return { off: (b - N + (q ? clamp1(0.5 * (a - c) / q) : 0)) / fps, gain: sc[b] / z };
}
const clamp1 = x => Math.max(-0.5, Math.min(0.5, x));

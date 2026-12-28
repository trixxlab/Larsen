// Partitions vers Clone Hero et YARG : fichier .chart, paquet .sng, ou .zip. Tout reste sur l'appareil du joueur.
import { tr } from './i18n.js'; import { zipSync, strToU8 } from 'three/examples/jsm/libs/fflate.module.js'; import { beatAt } from './analyse.js';
export const RES = 480; const T32 = 65 / 192, clean = s => String(s || '').replace(/["\r\n{}\[\]]/g, ' ').trim();

// temps du morceau → tics. Le premier temps du fichier peut tomber après zéro : on ajoute une mesure de tête
export function grid(beats, dur) {
  const B = [...beats].filter((t, i, a) => i === 0 || t > a[i - 1] + 0.05), l0 = B[1] - B[0]; let off = 0; while (B[0] < -0.02) { B.shift(); off++; } const down = (4 - off % 4) % 4; // index, dans B, du premier « un »
  let head = 0; if (B[0] > 0.02) { head = Math.max(1, Math.round(B[0] / l0)); } while (B.at(-1) < dur) B.push(2 * B.at(-1) - B.at(-2));
  const b0 = B[0], first = head ? b0 / head : 0, pos = t => head && t < b0 ? t / first : head + beatAt(B, t); return { B, head, first, down: head + down, tick: t => Math.max(0, Math.round(pos(t) * RES)), pos };
}
// ramène une note sur une division musicale quand elle en est à moins de 5 ms
const DV = [4, 3, 8, 6, 12, 16]; function snap(q, len) { let b = q, e = 0.005; for (const d of DV) { const x = Math.round(q * d) / d, c = Math.abs(x - q) * len + (d > 6 ? 0.001 : 0); if (c < e) { e = c; b = x; } } return b; }

// S : morceau ; C : quatre partitions du jeu, [{t, l, d, h, sp}] ; audio : { MusicStream: 'song.mp3', … }
export function toChart(S, C, audio = {}) {
  const g = grid(S.beats || Array.from({ length: Math.ceil(S.dur * S.bpm / 60) + 8 }, (_, i) => S.t0 + (i - 4) * 60 / S.bpm), S.dur), out = [], put = (n, L) => out.push(`[${n}]`, '{', ...L.map(l => '  ' + l), '}');
  put('Song', [['Name', clean(S.title)], ['Artist', clean(S.artist || (S.custom ? '' : 'Fonte Noire'))], ['Charter', clean(S.by || 'Larsen')], ['Genre', clean(S.custom ? 'metal' : S.style)]].map(([k, v]) => `${k} = "${v}"`).concat('Offset = 0', `Resolution = ${RES}`, 'Player2 = bass', 'Difficulty = 0', `PreviewStart = ${Math.round(S.hot || S.dur * 0.3)}`, 'PreviewEnd = 0', 'MediaType = "cd"', Object.entries(audio).map(([k, v]) => `${k} = "${v}"`)));
  // tempo : chaque changement vise l'instant exact du temps suivant, pour que rien ne dérive
  const sync = []; let t = 0, bpm = 0; const all = [...Array.from({ length: g.head }, (_, i) => i * g.first), ...g.B]; const down = g.down % 4; sync.push(`0 = TS ${down || 4}`); if (down) sync.push(`${down * RES} = TS 4`);
  for (let i = 0; i + 1 < all.length; i++) { const next = all[i + 1]; if (!bpm || Math.abs(t + 60 / bpm - next) > 0.0012) { const b = Math.round(60000 / Math.max(0.05, next - t)); if (b / 1000 !== bpm) { bpm = b / 1000; sync.push(`${i * RES} = B ${b}`); } } t += 60 / bpm; }
  put('SyncTrack', sync.sort((a, b) => parseInt(a) - parseInt(b))); put('Events', (S.sections || []).map((s, i) => `${i ? g.tick(s.t) : 0} = E "section ${clean(s.n) || tr('Partie ') + (i + 1)}"`));
  ['Easy', 'Medium', 'Hard', 'Expert'].forEach((name, di) => { const N = C[di]; if (!N?.length) return; const by = new Map(), len = t => { const q = beatAt(g.B, t), i = Math.max(0, Math.min(g.B.length - 2, Math.floor(q))); return g.B[i + 1] - g.B[i]; };
    for (const n of N) { const k = Math.round(snap(g.pos(n.t), len(n.t)) * RES), o = by.get(k) || by.set(k, { l: new Map(), h: 0, sp: 0 }).get(k); o.l.set(n.l, n.d ? Math.max(0, g.tick(n.t + n.d) - k) : 0); if (n.h) o.h = 1; if (n.sp) o.sp = n.sp; }
    const K = [...by.keys()].sort((a, b) => a - b), L = [];
    let pk = -1e9, pm = -1, phrase = null;
    // Une même phrase peut avoir été coupée en deux dans l'éditeur.
    const endPhrase = until => {
      if (!phrase) return;
      const { a, z } = phrase, ticks = Math.min(until - a, Math.max(RES / 8, z - a + 1));
      L.push([a, 'S 2 ' + ticks]); phrase = null;
    };
    for (const k of K) {
      const o = by.get(k), l = [...o.l].sort((a, b) => a[0] - b[0]), m = l.reduce((s, [x]) => s | 1 << x, 0);
      const nat = l.length === 1 && k - pk <= Math.floor(T32 * RES) && m !== pm && !(pm > 0 && pm & (pm - 1) && pm & m);
      for (const [x, d] of l) L.push([k, 'N ' + x + ' ' + d]);
      if (!!o.h !== nat) L.push([k, o.h && pm === m ? 'N 6 0' : 'N 5 0']);
      if (phrase && phrase.id !== o.sp) endPhrase(k);
      if (o.sp) {
        phrase ||= { id: o.sp, a: k };
        phrase.z = k + Math.max(1, ...o.l.values());
      }
      pk = k; pm = m;
    }
    endPhrase(Infinity);
    put(name + 'Single', L.sort((a, b) => a[0] - b[0]).map(([k, v]) => k + ' = ' + v));
  });
  return out.join('\r\n') + '\r\n';
}
export const toIni = (S, by) => ['[song]', `name = ${clean(S.title)}`, `artist = ${clean(S.artist || (S.custom ? '' : 'Fonte Noire'))}`, `charter = ${clean(by || S.by || 'Larsen')}`, `genre = ${clean(S.custom ? 'metal' : S.style)}`, `song_length = ${Math.round(S.dur * 1000)}`, 'delay = 0', `diff_guitar = ${Math.min(6, S.level || 3)}`, 'diff_band = -1', `preview_start_time = ${Math.round((S.hot || S.dur * 0.3) * 1000)}`, ''].join('\r\n');
// conteneur .sng, version 1 : en-tête, métadonnées, table des fichiers, données masquées
export function toSng(meta, files) {
  const enc = new TextEncoder(), key = crypto.getRandomValues(new Uint8Array(16)), M = Object.entries(meta).map(([k, v]) => [enc.encode(k), enc.encode(String(v))]), N = Object.entries(files).map(([n, u]) => [enc.encode(n), u]), ml = 8 + M.reduce((s, [a, b]) => s + 8 + a.length + b.length, 0), nl = 8 + N.reduce((s, [a]) => s + 17 + a.length, 0), dl = N.reduce((s, [, u]) => s + u.length, 0), head = 26 + 8 + ml + 8 + nl + 8, o = new Uint8Array(head + dl), D = new DataView(o.buffer); let p = 0;
  const big = v => { D.setBigUint64(p, BigInt(v), true); p += 8; }, int = v => { D.setInt32(p, v, true); p += 4; }, raw = u => { o.set(u, p); p += u.length; }; raw(enc.encode('SNGPKG')); D.setUint32(p, 1, true); p += 4; raw(key); big(ml); big(M.length); for (const [a, b] of M) { int(a.length); raw(a); int(b.length); raw(b); }
  big(nl); big(N.length); let at = head; for (const [n, u] of N) { o[p++] = n.length; raw(n); big(u.length); big(at); at += u.length; } big(dl); for (const [, u] of N) { for (let i = 0; i < u.length; i++) o[p + i] = u[i] ^ key[i & 15] ^ (i & 255); p += u.length; } return o;
}
export const toZip = files => zipSync(Object.fromEntries(Object.entries(files).map(([n, u]) => [n, typeof u === 'string' ? strToU8(u) : u])), { level: 0 });
// audio que Clone Hero et YARG ne savent pas lire : on l'écrit en WAV
export function wav(buf) { const n = buf.length, c = Math.min(2, buf.numberOfChannels), o = new Uint8Array(44 + n * c * 2), D = new DataView(o.buffer), s = (p, t) => [...t].forEach((x, i) => { o[p + i] = x.charCodeAt(0); }); s(0, 'RIFF'); D.setUint32(4, 36 + n * c * 2, true); s(8, 'WAVEfmt '); D.setUint32(16, 16, true); D.setUint16(20, 1, true); D.setUint16(22, c, true); D.setUint32(24, buf.sampleRate, true); D.setUint32(28, buf.sampleRate * c * 2, true); D.setUint16(32, c * 2, true); D.setUint16(34, 16, true); s(36, 'data'); D.setUint32(40, n * c * 2, true); const ch = Array.from({ length: c }, (_, i) => buf.getChannelData(i)); for (let i = 0, p = 44; i < n; i++) for (let k = 0; k < c; k++, p += 2) D.setInt16(p, Math.max(-1, Math.min(1, ch[k][i])) * 32767, true); return o; }
export const sniff = u => { const s = String.fromCharCode(...u.subarray(0, 12)); return s.startsWith('OggS') ? 'ogg' : s.startsWith('ID3') || (u[0] === 0xff && (u[1] & 0xe0) === 0xe0 && (u[1] & 6)) ? 'mp3' : s.startsWith('RIFF') ? 'wav' : ''; };
// fichiers d'un morceau prêts à ranger : { nom: octets }. son : { b, g } en Blob ou Response ; dec : morceau décodé
export async function pack(S, C, src, dec, art) {
  const files = {}, put = async (name, x, buf) => { let u = new Uint8Array(await x.arrayBuffer()), e = sniff(u); if (!e) { u = wav(buf()); e = 'wav'; } files[`${name}.${e}`] = u; return `${name}.${e}`; }, A = {}; if (src.g) A.GuitarStream = await put('guitar', src.g, () => dec().g); A.MusicStream = await put('song', src.b, () => dec().b);
  files['notes.chart'] = strToU8(toChart(S, C, { MusicStream: A.MusicStream, ...(A.GuitarStream && { GuitarStream: A.GuitarStream }) })); if (art) files[art.type === 'image/png' ? 'album.png' : 'album.jpg'] = new Uint8Array(await art.arrayBuffer()); return files;
}
export const meta = S => Object.fromEntries(toIni(S).split('\r\n').slice(1).filter(Boolean).map(l => { const i = l.indexOf(' = '); return [l.slice(0, i), l.slice(i + 3)]; }));
// en ligne, une page n'a pas le droit d'enregistrer seule : on passe par la demande prévue pour ça, ou on le dit
export const enligne = () => !!globalThis.claude?.use;
export async function give(name, data, type = 'application/octet-stream') {
  if (enligne()) { const d = await Promise.race([globalThis.claude.use('downloads'), new Promise(r => setTimeout(r, 8000, null))]); if (!d) throw new Error(tr('la version en ligne ne peut pas enregistrer de fichier ici, passe par la version PC')); await d.save({ filename: name.replace(/[\\/:*?"<>|]/g, '-'), data: data instanceof Blob ? data : new Blob([data], { type }) }).catch(e => { throw new Error(e?.code === 'declined' ? tr('enregistrement annulé') : e?.code === 'rate_limited' ? tr('une demande est déjà ouverte, réessaie dans un instant') : tr('enregistrement impossible ici, passe par la version PC')); }); return; }
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type })); a.href = u; a.download = name.replace(/[\\/:*?"<>|]/g, '-'); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

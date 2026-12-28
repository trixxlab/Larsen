// Titre et groupe d'un fichier : étiquettes du MP3, sinon nom du fichier.
import { tr } from './i18n.js';
const clean = s => s.replace(/\0+$/g, '').replace(/\0/g, ' ').trim().slice(0, 60);
export function tags(ab) {
  const u = new Uint8Array(ab), o = {}; if (u[0] !== 73 || u[1] !== 68 || u[2] !== 51) return o; const v = u[3], ss = p => (u[p] << 21) | (u[p + 1] << 14) | (u[p + 2] << 7) | u[p + 3], be = p => ((u[p] << 24) | (u[p + 1] << 16) | (u[p + 2] << 8) | u[p + 3]) >>> 0; if (v < 3) return o; const end = Math.min(u.length, 10 + ss(6)); let p = 10; if (u[5] & 64) p += v === 4 ? ss(p) : be(p) + 4;
  while (p + 10 < end && u[p]) { const id = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), n = v === 4 ? ss(p + 4) : be(p + 4); if (!n || p + 10 + n > end) break; const k = { TIT2: 'title', TPE1: 'artist' }[id]; if (k) { const e = u[p + 10], b = u.subarray(p + 11, p + 10 + n); try { o[k] = clean(new TextDecoder(e === 1 && b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : ['windows-1252', 'utf-16', 'utf-16be', 'utf-8'][e] || 'utf-8').decode(b)); } catch {} } p += 10 + n; } return o;
}
export function naming(file, ab) {
  const t = tags(ab); let n = file.replace(/\.\w{2,5}$/, '').replace(/_+/g, ' ').replace(/\s*[([](official|lyrics?|audio|video|clip|hd|hq|4k|remaster(ed)?|mp3|\d+ ?k)[^)\]]*[)\]]/gi, '').replace(/\s+/g, ' ').trim(), a = ''; const m = n.match(/^(.+?)\s+[-–—]\s+(.+)$/); if (m) { a = m[1]; n = m[2]; }
  return { title: t.title || clean(n) || tr('Sans titre'), artist: t.artist || clean(a) };
}

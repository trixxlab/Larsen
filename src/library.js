// Morceaux du joueur, gardés dans son navigateur (IndexedDB). Rien n'est envoyé.
import { tr } from './i18n.js';
let db = null, mem = new Map(); export let kept = true;
const APP = globalThis.__APP, ou = new Map(), type = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', m4a: 'audio/mp4' }; // application : morceau → place dans le dossier
export const lire = async p => { try { return await APP.lire(p); } catch { throw Object.assign(new Error(tr`« ${p.split('/').pop()} » n'est plus dans ton dossier. Remets-le en place, ou retire ce morceau.`), { perdu: 1 }); } };
// Un refus temporaire ne doit pas condamner toutes les sauvegardes suivantes.
function open() {
  if (db) return db;
  const opening = new Promise((ok, ko) => {
    const r = indexedDB.open('larsen2', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('meta', { keyPath: 'id' });
      r.result.createObjectStore('file');
    };
    r.onsuccess = () => {
      const conn = r.result;
      if (db !== opening) return conn.close(); // requête débloquée trop tard
      const clear = () => { if (db === opening) db = null; };
      conn.onversionchange = () => { clear(); conn.close(); };
      conn.onclose = clear;
      ok(conn);
    };
    r.onerror = () => ko(r.error);
    r.onblocked = () => ko(new Error(tr('bloqué')));
  });
  db = opening;
  opening.catch(() => { if (db === opening) db = null; });
  return opening;
}
const run = async (stores, mode, f) => { const d = await open(); return new Promise((ok, ko) => { const t = d.transaction(stores, mode), r = f(t); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error || new Error('stockage')); }); };
export async function all() { try { const l = (await run(['meta'], 'readonly', t => t.objectStore('meta').getAll())).sort((a, b) => a.added - b.added); if (APP) for (const s of l) if (s.path) ou.set(s.id, s.path); return l; } catch { kept = false; return []; } }
const temporary = new Set();
export async function put(meta, file) {
  const local = APP && meta.path;
  if (local) ou.set(meta.id, meta.path); else mem.set(meta.id, file);
  try {
    await run(local ? ['meta'] : ['meta', 'file'], 'readwrite', t => {
      t.objectStore('meta').put(meta);
      if (!local) t.objectStore('file').put(file, meta.id);
    });
  } catch {
    temporary.add(meta.id);
    return (kept = false);
  }
  temporary.delete(meta.id);
  if (!local) globalThis.navigator?.storage?.persist?.().catch(() => {});
  return (kept = true);
}
export async function edit(meta) {
  if (APP && meta.path) ou.set(meta.id, meta.path);
  // Si les données audio n'avaient pas été conservées, les sauver avec la fiche.
  if (temporary.has(meta.id)) return put(meta, mem.get(meta.id));
  try {
    await run(['meta'], 'readwrite', t => t.objectStore('meta').put(meta));
    return true;
  } catch { return false; }
}
export async function file(id) { if (ou.has(id)) { const p = ou.get(id), u = await lire(p); return new Blob([u], { type: type[p.split('.').pop().toLowerCase()] || '' }); } if (mem.has(id)) return mem.get(id); return run(['file'], 'readonly', t => t.objectStore('file').get(id)); }
export async function del(id) {
  try {
    await run(['meta', 'file'], 'readwrite', t => { t.objectStore('meta').delete(id); t.objectStore('file').delete(id); });
  } catch { if (!temporary.has(id)) return false; }
  mem.delete(id); ou.delete(id); temporary.delete(id);
  return true;
}
// empreinte d'un fichier : même fichier → même identifiant, donc mêmes records
export function idOf(ab) { const u = new Uint8Array(ab), n = u.length; let a = 2166136261 ^ n, b = 5381; const s = Math.max(1, Math.floor(n / 40000)); for (let i = 0; i < n; i += s) { a = Math.imul(a ^ u[i], 16777619); b = (Math.imul(b, 33) + u[i]) | 0; } return 'u' + (a >>> 0).toString(36) + (b >>> 0).toString(36); }

// Atelier du joueur : éditeur de partition, export vers Clone Hero et YARG, pochettes. Relie ces modules à l'interface.
import { tr, lang } from './i18n.js';
import { Editor, SNAPS } from './editeur.js'; import * as X from './export.js'; import * as P from './pochette.js'; import { DIFFS } from './chart.js';
const $ = id => document.getElementById(id);
// o : { A, LB, sv, save, song(), chart(s, d), guitar(), sound(s), bare(s), cache, show, screen(), list(), part(), cover(s), count, fail(e), loading(s), test(from), songs() }
export function atelier(o) {
  const { A, LB, sv } = o; let ed = null, song = null, diff = 0, say = 0; const grille = s => { const b = 60 / s.bpm, a = s.t0 - Math.ceil(s.t0 / (4 * b)) * 4 * b; return Array.from({ length: Math.ceil((s.dur - a) / b) + 1 }, (_, i) => a + i * b); };
  const msg = (t, ms = 2600) => { $('edm').textContent = t; clearTimeout(say); say = setTimeout(() => { $('edm').textContent = ''; }, ms); };
  // ─── éditeur ───
  const tuples = c => c.map(n => [n.t, n.l, n.d || 0, n.h ? 1 : 0, n.sp || 0]);
  // Un même geste de sélection sur téléphone et souris, y compris sans touche Maj.
  const label = (fr, en) => lang === 'fr' ? fr : en;
  const select = document.createElement('button'), loop = document.createElement('button');
  const position = document.createElement('span');
  position.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--dim);font-variant-numeric:tabular-nums';
  select.title = label('Glisse sur les frettes pour marquer un passage', 'Drag on the frets to mark a range');
  loop.title = label('Écouter le passage sélectionné en boucle', 'Listen to the selected range on repeat');
  $('edj').parentElement.append(select, loop, position);
  const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + (lang === 'fr' ? ',' : '.') + Math.floor(t * 10) % 10;
  function cursor(t, sel) {
    const text = time(t) + (sel ? '   ·   ' + time(sel[0]) + ' – ' + time(sel[1]) : ' / ' + time(song.dur));
    if (position.textContent !== text) position.textContent = text;
  }
  select.onclick = () => {
    if (ed.sel || ed.selecting) return ed.clearSelection();
    ed.selecting = true; bar(); msg(select.title);
  };
  loop.onclick = () => ed.toggleLoop();
  function bar() {
    if (!ed) return;
    select.textContent = ed.sel || ed.selecting ? label('Désélectionner', 'Clear range') : label('Sélectionner', 'Select range');
    select.setAttribute('aria-pressed', !!(ed.sel || ed.selecting));
    loop.textContent = ed.loop ? label('Fin de boucle', 'End loop') : label('En boucle', 'Loop range');
    loop.disabled = !ed.sel; loop.setAttribute('aria-pressed', !!ed.loop);
    $('edp').textContent = ed.on ? tr('Pause') : tr('Écouter'); $('edu').disabled = !ed.undo_.length; $('edr').disabled = !ed.redo_.length; $('edv').disabled = !ed.clip; $('edt').textContent = song.title; const n = o.count(ed.N.map(x => ({ t: x[0] }))); $('edn').textContent = `${n} note${n > 1 ? 's' : ''}${ed.dirty ? tr(', modifiée') : ''}`;
    for (const [id, items, value] of [['eds', SNAPS, ed.snap], ['edd', DIFFS.map((d, i) => [i, d.name]), diff]]) {
      const group = $(id);
      if (!group.childElementCount) for (const [v, title] of items) {
        const button = document.createElement('button');
        button.dataset.v = v; button.setAttribute('role', 'radio'); button.textContent = title;
        group.append(button);
      }
      for (const b of group.children) b.setAttribute('aria-checked', +b.dataset.v === value);
    }
  }
  let saving = false;
  const temporary = new WeakSet();
  const warning = label('Stockage indisponible. Modifications gardées pour cette session seulement.', 'Storage unavailable. Changes are kept for this session only.');
  async function keepIt() {
    if (!ed?.dirty) return false;
    const k = ed.lanes === 5 ? 'charts' : 'charts4';
    song[k] = [...(song[k] || [null, null, null, null])]; song[k][diff] = ed.N.map(n => [...n]);
    if (song.src === 'com') song.mod = { ...song.mod, [diff]: 1 };
    saving = $('edit').inert = true;
    try {
      if (await o.garde(song)) temporary.delete(song);
      else temporary.add(song);
    } catch { temporary.add(song); }
    finally { saving = $('edit').inert = false; }
    o.cache.clear(); ed.dirty = false;
    return true;
  }
  function open(bufs, t = null) {
    const cv = $('edc'), prev = ed;
    prev?.close();
    const lanes = o.guitar() ? 5 : 4;
    ed = new Editor({ canvas: cv, song, beats: song.beats || grille(song), lanes, notes: tuples(o.chart(song, diff)), audio: A, bufs,
      w: prev?.bufs === bufs ? prev.w : null, change: bar, active: () => !saving && o.screen() === 'edit', position: cursor });
    if (prev?.song === song && prev.lanes === lanes) {
      for (const k of ['zoom', 'snap', 'clip', 'span']) ed[k] = prev[k];
    }
    if (t != null) ed.t = t;
    o.show('edit'); ed.size(); bar(); self.__ed = ed;
    if (temporary.has(song)) msg(warning, 6500);
  }
  let last = null;
  async function edit(t = null) {
    song = o.song(); diff = sv.diff; o.loading(song);
    try { last = await o.sound(song); open(last, t); } catch (e) { o.fail(e); }
  }
  function close() { ed?.close(); ed = last = self.__ed = null; clearTimeout(say); $('edm').textContent = ''; }
  async function quit(keep = true) {
    if (saving || !ed) return;
    const changed = keep && ed.dirty && await keepIt();
    close();
    const list = o.usage() === 'edit';
    if (list) o.songs(); else o.part();
    if (changed) o.did('edit');
    if (temporary.has(song)) $(list ? 'ds' : 'pinf').textContent += ' ' + warning;
    else if (changed && !list) $('pinf').textContent += tr(' Tes changements sont enregistrés.');
  }
  $('pedit').onclick = () => { A.init(); edit(); }; $('edb').onclick = () => quit(true); $('edx').onclick = () => quit(false); $('edp').onclick = () => { ed.play(); bar(); }; $('edu').onclick = () => ed.back(); $('edr').onclick = () => ed.again(); $('edh').onclick = () => ed.tie(); $('edf').onclick = () => { if (!ed.sel) return msg(select.title); ed.fury(); };
  $('edk').onclick = () => { if (ed.copy()) msg(tr`${ed.clip.length} notes copiées.`); }; $('edv').onclick = () => { if (!ed.paste()) msg(label('Aucune note ne tient à cet endroit.', 'No notes fit here.')); };
  $('edq').onclick = () => ed.erase();
  $('eds').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ed.snap = +b.dataset.v; bar(); ed.draw(); } };
  $('edd').onclick = async e => {
    const b = e.target.closest('[data-v]'); if (saving || !b || +b.dataset.v === diff) return;
    const t = ed.t, changed = ed.dirty && await keepIt();
    diff = sv.diff = +b.dataset.v; o.save(); open(last, t);
    if (changed && !temporary.has(song)) msg(tr('Changements enregistrés.'));
  };
  $('edj').onclick = async () => {
    if (saving || !ed) return;
    const t = ed.t;
    if (ed.dirty) await keepIt();
    close(); o.test(t, () => edit(t));
  };
  addEventListener('resize', () => ed?.size());
  // ─── export ───
  function exp() { song = o.song(); const g = song.custom; $('expi').textContent = tr`${song.title} : les quatre difficultés pour guitare cinq frettes, avec le tempo, les parties, les notes liées et la Fureur (Star Power). ${g ? tr('Le paquet complet contient ton fichier audio : garde-le pour toi.') : tr('Morceau original, musique sous licence CC BY 4.0.')}`; $('expm').textContent = ''; $('exps').textContent = g ? tr('Paquet complet, avec ma musique (.sng)') : tr('Paquet complet (.sng)'); o.show('exp'); }
  const four = () => [0, 1, 2, 3].map(d => o.chart(song, d, true)), name = () => `${song.artist || (song.custom ? '' : 'Fonte Noire')}${song.artist || !song.custom ? ' - ' : ''}${song.title}`;
  // plusieurs pistes par côté : on écrit le mélange décodé (un Blob vide force le passage en WAV)
  async function files() { let src, dec = () => A.cache.get(song.id); if (song.custom) { const f = await LB.file(song.id); await o.sound(song); src = !f.b ? { b: f } : f.b.length === 1 && f.g.length <= 1 ? { b: f.b[0], g: f.g[0] } : { b: new Blob(), g: f.g.length ? new Blob() : null }; } else { const g = async k => { const r = await fetch(`./audio/${song.id}-${k}.mp3`); if (!r.ok) throw new Error('audio ' + r.status); return r.blob(); }; src = { b: await g('b'), g: await g('g') }; }
    return X.pack(song, four(), src, dec, await art()); }
  async function art() { if (song.art) return P.unpackArt(song.art); const svg = o.cover(song).match(/<svg[\s\S]*<\/svg>/)?.[0]; if (!svg) return null; try { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.includes('xmlns') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')); i.width = i.height = 512; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(i, 0, 0, 512, 512); return await new Promise(r => c.toBlob(r, 'image/png')); } catch { return null; } }
  const work = async (b, f) => { const t = b.textContent; b.disabled = true; $('expm').textContent = tr('Préparation…'); try { $('expm').textContent = await f(); } catch (e) { console.error(e); $('expm').textContent = tr`L'export n'a pas marché (${e.message}).`; } b.disabled = false; b.textContent = t; };
  $('pexp').onclick = $('exp1').onclick = () => { A.init(); A.ui(); exp(); }; $('expb').onclick = () => (song.custom ? o.part() : o.songs());
  // en ligne : pas d'accès aux sites de pochettes, et seuls certains types de fichiers peuvent être enregistrés
  if (X.enligne()) { for (const k of ['expc', 'exps', 'pcs']) $(k).hidden = true; $('web').parentElement.hidden = true; }
  $('expc').onclick = e => work(e.target, async () => { await X.give(name() + '.chart', X.toChart(song, four()), 'text/plain'); return tr('Partition enregistrée dans tes téléchargements.'); });
  $('exps').onclick = e => work(e.target, async () => { await X.give(name() + '.sng', X.toSng({ ...X.meta(song) }, await files())); return tr('Paquet enregistré. Range le fichier .sng dans le dossier de morceaux de Clone Hero ou de YARG.'); });
  $('expz').onclick = e => work(e.target, async () => { const F = await files(), d = name().replace(/[\\/:*?"<>|]/g, '-') + '/'; await X.give(name() + '.zip', X.toZip(Object.fromEntries([...Object.entries(F), ['song.ini', X.toIni(song)]].map(([k, v]) => [d + k, v]))), 'application/zip'); return tr('Dossier compressé enregistré. Décompresse-le dans ton dossier de morceaux.'); });
  // ─── pochettes ───
  // cherche dans le fichier puis en ligne ; ne bloque jamais l'import
  async function findArt(s, ab, web = sv.web) {
    try { const b = ab && P.inside(ab); if (b) { s.art = await P.fit(b); return 'fichier'; } } catch (e) { console.warn('pochette du fichier :', e.message); } if (!web) return ''; const r = await P.search(s.title, s.artist, s.dur); if (!r) return ''; s.art = await P.fit(r.blob); return 'ligne';
  }
  const paint = () => { $('pcov').innerHTML = o.cover(o.song()); $('pcr').style.display = o.song().art ? '' : 'none'; };
  $('pcs').onclick = async e => { const s = o.song(), b = e.target; b.disabled = true; $('pcm').textContent = tr('Recherche…'); try { const r = await P.search(s.title, s.artist, s.dur); if (r) { s.art = await P.fit(r.blob); LB.edit(o.bare(s)); $('pcm').textContent = tr`Trouvée : ${r.album}.`; } else $('pcm').textContent = tr('Rien de sûr à ce nom. Vérifie le titre et le groupe avec « Renommer », ou choisis une image.'); } catch (e) { console.warn(e); $('pcm').textContent = tr('La recherche en ligne ne répond pas d\'ici. Choisis une image de ton appareil.'); } b.disabled = false; paint(); };
  $('pcf').onchange = async e => { const f = e.target.files[0], s = o.song(); e.target.value = ''; if (!f) return; try { s.art = await P.fit(f, 420); LB.edit(o.bare(s)); $('pcm').textContent = ''; } catch { $('pcm').textContent = tr('Cette image n\'a pas pu être lue.'); } paint(); };
  $('pcr').onclick = () => { const s = o.song(); delete s.art; LB.edit(o.bare(s)); $('pcm').textContent = ''; paint(); };
  return { donne: X.give, findArt, paint, quit, edit, exp, get ed() { return ed; }, back() { const s = o.screen(); if (s === 'edit') { quit(true); return true; } if (s === 'exp') { $('expb').click(); return true; } return false; } };
}

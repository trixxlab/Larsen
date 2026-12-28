// Une réservation par affiche, difficulté et instrument. Une date n'est validée
// qu'une seule fois, même si on retourne au bilan ou si on relance le jeu.
import { lang, num, tr } from './i18n.js';
const fr = lang === 'fr';
export const tours = [
  { title: fr ? 'Bitume brûlant' : 'Burning asphalt', ids: ['pleinphare','meute','marteau'], ink: '#ff7138' },
  { title: fr ? 'Les nuits polaires' : 'Polar nights', ids: ['cendres','proue','neige'], ink: '#87deff' },
  { title: fr ? 'Haute tension' : 'High voltage', ids: ['turbine','orage','comete'], ink: '#ffcb47' },
  { title: fr ? 'La dernière messe' : 'The last mass', ids: ['nef','ossuaire','titan'], ink: '#d9a1ff' }
];
export const keyFor = (id, diff, guitar) => [id, diff, guitar ? 5 : 4].join('-');
export function stats(rows) {
  return rows.reduce((a,x) => ({ score: a.score + x.score, stars: a.stars + x.stars }), { score: 0, stars: 0 });
}
export function stopAt(book, leg, result) {
  const block = book[leg.key] ||= { rows: [], record: 0 };
  if (block.rows.length !== leg.step || leg.step >= 3 || !result.ok) return false;
  block.rows.push({ score: result.score, stars: result.stars });
  if (block.rows.length === 3) block.record = Math.max(block.record, stats(block.rows).score);
  return true;
}
export function tourUI({ $, sv, save, songs, guitar, diffs, artwork, play, back }) {
  const book = sv.tours ||= {};
  let tab = Math.min(3, Math.max(0, sv.tourIndex | 0)), confirm = false;
  const key = () => keyFor(tab, sv.diff, guitar());
  const get = () => book[key()] || { rows: [], record: 0 };
  const time = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function render() {
    confirm = false;
    const t = tours[tab], entry = get(), n = entry.rows.length, summary = stats(entry.rows);
    const set = t.ids.map(id => songs.find(s => s.id === id));
    $('tour').style.setProperty('--ink', t.ink);
    $('tourTabs').innerHTML = tours.map((x, i) => `<button data-index="${i}" aria-pressed="${i === tab}" style="--label:${x.ink}"><small>0${i + 1}</small> ${x.title}</button>`).join('');
    $('tourDiff').innerHTML = diffs.map((x, i) => `<button data-index="${i}" aria-pressed="${i === sv.diff}">${x.name}</button>`).join('');
    $('tourName').textContent = t.title;
    $('tourType').textContent = [guitar() ? tr('Guitare') : tr('Touches directes'), time(set.reduce((a,s) => a+s.dur,0)), n + ' / 3'].join('   •   ');
    $('tourSet').innerHTML = set.map((s, i) => {
      const row = entry.rows[i];
      return `<li class="${i === n ? 'next' : row ? 'done' : ''}"><span>0${i+1}</span><div>${artwork(s)}</div>
       <section><h3></h3><small></small></section><strong>${row ? row.stars+' / 5' : time(s.dur)}</strong></li>`;
    }).join('');
    set.forEach((s,i) => {
      const li = $('tourSet').children[i];
      li.querySelector('h3').textContent = s.title;
      li.querySelector('small').textContent = entry.rows[i] ? num(entry.rows[i].score)+' pts' : s.style+'  ·  '+s.bpm+' bpm';
    });
    $('tourScore').textContent = num(summary.score);
    $('tourStars').textContent = summary.stars+' / 15';
    $('tourBest').textContent = entry.record ? num(entry.record) : '—';
    $('tourHint').textContent = n < 3
      ? (fr ? 'Vise 9 médiators en trois concerts. Chaque date terminée est sauvegardée. Les défis sont en pause.' : 'Earn 9 picks over three gigs. Each completed show is saved. Challenges are off.')
      : summary.stars >= 9 ? (fr ? 'Contrat rempli. Le groupe repart en tête d’affiche !' : 'Contract fulfilled. You’re headlining the next show!')
      : (fr ? 'Tournée terminée. Il te manque '+(9-summary.stars)+' / 9 pour décrocher le contrat.' : 'Tour complete. You fell '+(9-summary.stars)+' picks short of the contract.');
    $('tourPlay').textContent = n === 3 ? (fr ? 'Refaire la tournée' : 'Play tour again') : (fr ? 'Jouer' : 'Play')+'  ·  '+set[n].title;
    $('tourReset').hidden = !n || n === 3;
    $('tourReset').textContent = fr ? 'Repartir de zéro' : 'Start over';
  }
  for(const id of ['tourTabs', 'tourDiff']) $(id).onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (id === 'tourTabs') sv.tourIndex = tab = +b.dataset.index;
    else sv.diff = +b.dataset.index;
    save(); render(); $(id).querySelector('[aria-pressed=true]').focus();
  };
  $('tourBack').onclick = back;
  $('tourReset').onclick = () => {
    if (!confirm) { confirm = true; $('tourReset').textContent = fr ? 'Effacer ces dates ?' : 'Clear this run?'; return; }
    get().rows = []; save(); render(); $('tourPlay').focus();
  };
  $('tourPlay').onclick = () => {
    const run = get(), step = run.rows.length;
    if (step === 3) { run.rows = []; save(); render(); return; }
    play(tours[tab].ids[step], { key: key(), step, guitar: guitar() });
  };
  return { render, finish(leg, result) { if (stopAt(book, leg, result)) save(); return book[leg.key].rows.length; } };
}

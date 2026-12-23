// L'écran de la loge : cinq onglets, une vedette qu'on fait tourner, et tout ce qui se débloque.
import { tr, lang } from './i18n.js';
import { NECKS, GUITARES, TENUES, ECLATS, FEUX, STARS, MODELES, TETES, VISAGES, COUS, DOS, DEPART, PORTE, PALIERS, total } from './loge.js';
import { giver } from './hauts.js'; import { clamp } from './shared.js';
export const ONGLETS = [['star', tr('Guitariste'), 'corps', [['star', '', STARS]]], ['gui', tr('Guitare'), 'guitare', [['modele', tr('Modèle'), MODELES], ['guitare', tr('Finition'), GUITARES]]], ['tete', tr('Tête'), 'tete', [['tete', tr('Sur la tête'), TETES], ['visage', tr('Sur le nez'), VISAGES]]], ['corps', tr('Tenue'), 'corps', [['cou', tr('Cou et épaules'), COUS], ['dos', tr('Dans le dos'), DOS], ['tenue', tr('Couleurs'), TENUES]]], ['piste', tr('Piste'), 'corps', [['neck', tr('Ton manche'), NECKS], ['eclat', tr('Éclats des notes'), ECLATS], ['feu', tr('Feux d\'artifice'), FEUX]]]];
const IMG = { star: '', modele: 'gt-', tete: 'ac-', visage: 'ac-', cou: 'ac-', dos: 'ac-' }, md = n => tr`${n} médiator${n > 1 || (!n && lang === 'en') ? 's' : ''}`, NUL = { id: 'origine', name: tr('La sienne'), t: tr('Celle de Fonte Noire') };

export function vestiaire({ $, sv, save, st, A, HF, applique, pop, calme }) {
  sv.look ||= {}; let tab = 'star', bouge = 0, vx = 0, but = null;
  const L = { rot: 0.35, haut: 0, zoom: 1, vue: 'corps' };
  const look = (id = sv.star) => { const l = (sv.look[id] ||= { tenue: sv.tenue, guitare: sv.guitare, modele: 'origine', tete: '', visage: '', cou: '', dos: '', ...DEPART[id] }); return l; };
  const lit = k => PORTE.includes(k) ? look()[k] : sv[k], ferme = (k, x) => x.hf ? !HF.has(giver[k + ':' + x.id]?.id) : (x.need || 0) > total(sv.best);
  const liste = (k, l) => k === 'modele' && !DEPART[sv.star] ? [NUL, ...l] : l;
  // la vedette change quand son modèle est prêt ; en attendant l'ancienne reste là
  let n = 0; const habille = () => (R.prete = vetir()); async function vetir() { const m = ++n; $('lnom').classList.add('att'); try { await st.band.choisir(sv.star, look()); } catch (e) { console.error(e); if (m === n) { $('lnom').classList.remove('att'); $('lnom').lastElementChild.textContent = tr('Impossible de charger ce guitariste. Vérifie ta connexion.'); } return false; } if (m !== n) return false; applique(look()); $('lnom').classList.remove('att'); nom(); return true; }
  const nom = () => { const s = STARS.find(x => x.id === sv.star); $('lnom').firstElementChild.textContent = s.name; $('lnom').lastElementChild.textContent = s.t; };
  const vue = v => { L.vue = v; L.zoom = 1; if (v === 'dos') but = Math.PI * 0.86; else but = v === 'tete' ? 0.12 : 0.30; };
  function dessine() {
    const T = total(sv.best), nx = PALIERS.filter(x => x.need > T).sort((a, b) => a.need - b.need)[0], o = ONGLETS.find(x => x[0] === tab);
    $('lgt').textContent = tr`${md(T)} gagné${T > 1 ? 's' : ''}. ${nx ? tr`Encore ${nx.need - T} pour débloquer ${nx.name}.` : ''} Le reste s'ouvre avec les hauts faits, et rien ici ne change le jeu.`;
    $('ltabs').innerHTML = ONGLETS.map(([k, t]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${t}</button>`).join('');
    $('lpan').innerHTML = o[3].map(([k, t, l]) => `${t ? `<h3>${t}</h3>` : ''}<div class="lgr ${k}" data-k="${k}" role="radiogroup" aria-label="${t || o[1]}">${liste(k, l).map(x => { const no = ferme(k, x), h = x.hf && giver[k + ':' + x.id], on = x.id === lit(k); return `<button role="radio" data-v="${x.id}" aria-checked="${on}" ${no ? 'aria-disabled="true"' : ''}>${x.css ? `<i style="background:${x.css}"></i>` : k in IMG && x.id && x !== NUL ? `<i class="im" style="background-image:url(${(self.__img || (p => './' + p))(`loge/${IMG[k]}${x.id}.webp`)})"></i>` : `<i class="gl ${k} ${x.id}">${x.g || '♪'}</i>`}<b>${x.name}</b><small>${no ? (h ? tr`${h.name} : ${lang === 'fr' ? h.desc[0].toLowerCase() + h.desc.slice(1) : h.desc}` : tr`${md(x.need - T)} de plus`) : on ? tr('En place') : x.t || (x.id ? tr('Débloqué') : '')}</small></button>`; }).join('')}</div>`).join('');
  }
  function onglet(t, foc) { tab = t; vue(ONGLETS.find(x => x[0] === t)[2]); dessine(); $('lpan').scrollTop = 0; if (foc) $('ltabs').querySelector('[aria-selected=true]').focus({ preventScroll: true }); }
  $('ltabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { A.ui(); onglet(b.dataset.t, 1); } };
  $('lpan').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return; if (b.getAttribute('aria-disabled')) { A.miss(); return pop(b, null, 'no'); } A.ui(); const k = b.parentElement.dataset.k, v = b.dataset.v, y = $('lpan').scrollTop; if (PORTE.includes(k)) look()[k] = v; else sv[k] = v; save();
    if (k === 'star') habille().then(o => o && A.cri(v, 0.7)); else if (PORTE.includes(k)) habille(); else applique(look()); if (k === 'dos') vue('dos'); else if (tab === 'corps') vue('corps'); if (k === 'feu') st.feux.salve(3, 0.9); dessine(); $('lpan').scrollTop = y; $('lpan').querySelector(`[data-k=${k}] [aria-checked=true]`)?.focus({ preventScroll: true });
  };
  // au hasard, parmi ce qui est débloqué
  $('lhas').onclick = () => { A.ui(); const l = look(), pris = a => a[Math.floor(Math.random() * a.length)]; for (const [k, li, vide] of [['modele', MODELES, 0], ['guitare', GUITARES, 0], ['tenue', TENUES, 0], ['tete', TETES, 0.2], ['visage', VISAGES, 0.35], ['cou', COUS, 0.3], ['dos', DOS, 0.3]]) { const c = li.filter(x => x.id && !ferme(k, x)); l[k] = Math.random() < vide || !c.length ? (li[0].id === '' ? '' : c[0]?.id) : (k === 'guitare' || k === 'tenue') && Math.random() < 0.6 ? 'origine' : pris(c).id; } save(); habille(); dessine(); but = L.rot + Math.PI * 2; };
  // tourner au doigt ou à la souris, avancer à la molette
  const z = $('lsc'); let d = null; z.onpointerdown = e => { d = { x: e.clientX, y: e.clientY }; z.setPointerCapture(e.pointerId); but = null; }; z.onpointermove = e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d = { x: e.clientX, y: e.clientY }; L.rot += dx * 0.009; vx = dx * 0.5; L.haut = clamp(L.haut + dy * 0.0016, -0.12, 0.42); bouge = 0; }; z.onpointerup = z.onpointercancel = () => { d = null; }; z.onwheel = e => { L.zoom = clamp(L.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.55, 1.35); };
  z.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (s) { e.preventDefault(); e.stopPropagation(); but = null; vx = s * 9; } };
  const R = {
    prete: null, look, habille, liste: STARS,
    ouvre() { st.band.loge = L; L.haut = 0; onglet(tab); nom(); habille(); }, ferme() { st.band.loge = null; },
    tick(dt) { bouge += dt; if (d) return; if (but != null) { const e = but - L.rot; L.rot += e * (1 - Math.exp(-dt * 5)); if (Math.abs(e) < 0.01) { L.rot = ((L.rot + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; but = null; bouge = 0; } } else { L.rot += vx * dt * 0.55; vx *= Math.exp(-dt * 3); if (!calme() && bouge > 5) L.rot += dt * 0.35 * Math.min(1, (bouge - 5) / 2); } },
  }; return R;
}

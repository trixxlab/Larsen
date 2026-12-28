// Une seule source pour les notes publiées et le site. Une erreur de numérotation
// doit arrêter la construction avant de décaler les traductions ou les permaliens.
import { readFileSync } from 'node:fs';

const numero = n => String(n).padStart(3, '0');
const texte = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const bilingue = (en, fr) => `<span lang="en">${texte(en)}</span><span lang="fr">${texte(fr)}</span>`;

function rubriques(version, langue) {
  const contenu = version.split('### ' + langue + '\n')[1]?.split(/^### /m)[0] || '';
  const blocs = [...contenu.matchAll(/<details>\s*<summary><strong>(\d{3}–\d{3}) · (.+?)<\/strong><\/summary>([\s\S]*?)<\/details>/g)];
  if (blocs.length !== 6) throw Error(`CHANGELOG 3.1.1 · ${langue} · 6 rubriques attendues`);
  return blocs.map(([, plage, titre, bloc], i) => {
    const debut = i * 50 + 1;
    const lignes = [...bloc.matchAll(/^- \*\*(\d{3}) · (.+?)\*\* — (.+)$/gm)];
    if (plage !== numero(debut) + '–' + numero(debut + 49) || lignes.length !== 50)
      throw Error(`CHANGELOG 3.1.1 · ${langue} · rubrique invalide à partir de ${debut}`);
    const fiches = lignes.map(([, id, nom, detail], j) => {
      if (id !== numero(debut + j) || !nom.trim() || !detail.trim())
        throw Error(`CHANGELOG 3.1.1 · ${langue} · fiche ${debut + j} attendue`);
      return { id, nom, detail };
    });
    return { titre, fiches };
  });
}

// HTML statique pour que les 300 fiches et leurs ancres existent dès le chargement.
export function journal() {
  const fichier = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const version = fichier.split(/^## 3\.1\.1\n/m)[1]?.split(/^## /m)[0] || '';
  const en = rubriques(version, 'English version');
  const fr = rubriques(version, 'Version française');
  return en.map(({ titre, fiches }, i) => {
    const items = fiches.map(({ id, nom, detail }, j) => {
      const traduction = fr[i].fiches[j];
      return `<li id="change-${id}">
        <a class="number" href="#change-${id}">${id}</a>
        <div><h3>${bilingue(nom, traduction.nom)}</h3><p>${bilingue(detail, traduction.detail)}</p></div>
      </li>`;
    });
    return `<section aria-labelledby="group-${i + 1}">
      <h2 id="group-${i + 1}">${bilingue(titre, fr[i].titre)}</h2>
      <ol start="${i * 50 + 1}">${items.join('\n')}</ol>
    </section>`;
  }).join('\n');
}

// Déplacements du trio évalués sur le temps du morceau.
// Seuls les appuis et les transitions intègrent le pas de rendu.
import { clamp, lerp, smooth, lastIdx } from './shared.js';
const tour = (t, m) => t - m * Math.floor(t / m);
const passage = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));

// Le tempo décide de l'instant du saut. La gravité fixe le temps de vol.
export function impulsion(age, hauteur) {
  const demi = Math.sqrt(2 * hauteur / 9.81);
  if (!demi || Math.abs(age) > demi + .25) return { h: 0, plie: 0, repli: 0 };
  const h = Math.max(0, hauteur - 4.905 * age * age);
  const plie = .68 * passage(age, -demi - .24, -demi - .09, -demi - .09, -demi + .025)
             + .77 * passage(age, demi - .04, demi + .055, demi + .055, demi + .25);
  return { h, plie, repli: h / hauteur };
}

// Au changement de section le même accent doit être vu des deux côtés de
// la frontière. Les listes de battements des imports peuvent être irrégulières.
export function accent(song, beat, t) {
  const q = Math.round(beat / 16) * 16;
  const centre = song.beats?.[q] ?? ((song.t0 || 0) + q * 60 / (song.bpm || 120));
  const section = song.sections[Math.max(0, lastIdx(song.sections, centre + .002, s => s.t))];
  return { age: t - centre, fort: centre > 1 && section.i > .95 && centre < (song.dur || Infinity) - 2,
    riff: section.play === 'riff', paire: tour(q, 32) === 0 };
}

// 0 : vedette. 1 : rythmique ou adversaire. 2 : basse.
// Les déplacements restent dans leurs couloirs, y compris si le manche
// occupe le milieu de l'écran. Aucune hypothèse sur le nom des sections.
export function intention(role, o, cue) {
  const { t, beat, s, duree, depart, face, duel, large, fureur, coup } = cue;
  const soliste = !role, basse = role === 2, rythme = role === 1;
  const cote = basse ? -1 : 1, extension = large ? 1 : .55;
  const entree = 1 - smooth(depart - .8 + .12 * role, depart + .42 + .12 * role, t);
  const final = passage(duree - t + role * .115, .04, .50, .98, 1.68);
  const calme = s.m === 'cassure';
  const forte = s.m === 'refrain' || s.m === 'final';
  const age = t - s.t;
  const charge = clamp(fureur) * (1 - entree);
  const temps = tour(beat, 16);
  // Premier pas, en décalant la mise en place des trois musiciens.
  o.z -= (basse ? .28 : .46) * entree;
  o.yaw += .31 * cote * entree;
  o.low -= .28 * entree;
  o.bang *= 1 - .7 * entree;

  if (duel) {
    // Une mesure chacun. Le troisième musicien suit la passe des yeux.
    const reponse = Math.sin(beat * Math.PI / 4);
    if (!basse) {
      const moi = reponse * (soliste ? 1 : -1);
      o.z += .39 * moi;
      o.x += (soliste ? 1 : -1) * .14 * Math.max(0, moi) * extension;
      o.yaw -= (soliste ? 1 : -1) * .22 * moi;
      o.look = (soliste ? 1 : -1) * (.28 - .19 * moi);
      o.low += .23 * moi;
    } else o.look -= .41 * reponse;
  } else if (s.m === 'solo' || (!forte && s.play !== 'riff' && s.i >= .78)) {
    // Le duo d'accompagnement dégage le champ du solo.
    if (!soliste) {
      const direction = basse || face ? -1 : 1;
      o.x -= direction * extension * .16;
      o.z -= .32;
      o.yaw += direction * .22;
      o.look += direction * .42;
    } else {
      o.z += .18;
      o.low -= .26;
    }
  } else if (!calme && !forte && s.i > .52 && s.play === 'riff') {
    // Fenêtre de quatre temps pour une réponse de basse.
    const appel = passage(temps, 7, 8.7, 11.6, 13.4);
    if (basse) {
      o.z += .59 * appel;
      o.yaw -= .25 * appel;
      o.look -= .22 * appel;
      o.low += .39 * appel;
    } else {
      o.look += .39 * appel;
      o.yaw += .15 * appel;
    }
  }
  if (forte && !duel) {
    o.z += soliste ? .015 : basse ? .74 : .50;
    if (!soliste) {
      o.x -= cote * .14 * extension;
      o.yaw -= cote * .16;
      o.look = .06 * cote;
    }
  }
  if (calme) {
    const tenue = 1 - smooth(.68, 1.7, age);
    o.bang *= .32 - .26 * tenue;
    o.low += .58 * tenue;
    o.arch -= .39 * tenue;
    o.z -= .16;
  }
  if (s.m === 'reprise') {
    const pas = passage(age - role * .21, -.05, .40, .80, 1.52);
    o.z += .33 * pas;
    o.low += .47 * pas;
    o.yaw += .22 * pas * cote;
  }
  if (!duel && !calme) {
    o.z += charge * (soliste ? .10 : .31);
    o.yaw *= 1 - .74 * charge;
    o.low += charge * .24;
    o.look *= 1 - .62 * charge;
  }

  // La basse saute avec la vedette sur les riffs et la rythmique
  // lui répond pendant les soli. Décalage de l'appel de la rythmique.
  const part = basse || (soliste ? coup.riff : !coup.riff || coup.paire);
  const saut = impulsion(coup.age + (rythme ? .052 : 0), coup.fort && part ? (basse ? .215 : rythme ? .175 : .26) : 0);
  o.jump = saut.h;
  o.repli = saut.repli;
  o.pente = saut.plie;
  o.low = clamp(o.low, .14, 1.30);
  o.tap = (.46 + .50 * s.i) * (1 - final) * (1 - entree) * (calme ? .16 : 1);
  o.tempo = beat * (cue.rapide ? .5 : 1);
  o.pied = rythme ? 0 : 1;
  // Salut de la dernière mesure. On rend la main avant le bilan.
  o.arch = lerp(o.arch, -.89, final);
  o.bang *= 1 - final;
  o.yaw *= 1 - final;
  o.look *= 1 - final;
  o.low = lerp(o.low, 1.19, final);
  o.z = clamp(o.z, -.59, face ? 2.56 : 2.28);
  return o;
}

const transitions = { x: 5.3, z: 5.3, low: 10, yaw: 10, look: 8, arch: 9 };
export function placer(P, role, o, cue, dt) {
  const actif = !o.calme && !cue.loge;
  if (actif) intention(role, o, cue);
  else o.jump = 0;
  const memo = P.marche || (P.marche = {});
  const reset = !P.set || memo.actif !== actif || memo.role !== role ||
    memo.large !== cue.large || memo.face !== cue.face || memo.duel !== cue.duel ||
    cue.t < memo.t - .035 || cue.t > memo.t + .26;
  if (actif) {
    for (const k in transitions) {
      // Aucun changement de couloir à mi-saut.
      const val = !reset && o.jump > 0 && (k === 'x' || k === 'z') ? P.pos[k] : o[k];
      let cible = reset ? val : lerp(memo[k], val, 1 - Math.exp(-dt * transitions[k]));
      // Une brusque reprise derrière le soliste ne doit pas obliger
      // le pied d'appui à traverser tout le plateau en une seule foulée.
      if (!reset && (k === 'x' || k === 'z')) {
        const limite = dt * (k === 'x' ? .74 : .94);
        cible = clamp(cible, P.pos[k] - limite, P.pos[k] + limite);
      }
      memo[k] = o[k] = cible;
    }
    o.low = Math.min(1.65, o.low + o.pente);
    if (reset) P.set = false;
  }
  memo.t = cue.t;
  memo.duel = cue.duel; memo.face = cue.face; memo.large = cue.large;
  memo.actif = actif; memo.role = role;
  memo.repli = o.repli || 0;
  memo.tap = o.tap || 0;
  memo.tempo = o.tempo || 0;
  memo.pied = o.pied;
  return o;
}

// Déroulé de la semelle. La pointe quitte le sol en dernier et se relève
// avant que le talon se pose. Les petits pas lèvent moins les pieds.
export function semelle(u, longueur, repli, marque) {
  const levee = u >= 1 ? 0 : Math.sin(Math.PI * smooth(0, 1, u));
  const pointe = .28 * Math.sin(2 * Math.PI * u) * levee;
  const flexion = pointe + .36 * repli - .17 * marque;
  const hauteur = levee * clamp(.035 + .23 * longueur, .048, .128)
    + .087 * Math.sin(Math.max(0, -flexion));
  return { flexion, hauteur };
}

// Un pied reste au sol. Le côté qui a le plus de terrain à rattraper
// part d'abord, avec priorité au côté extérieur pour les déplacements latéraux.
export function departPas(erreurs, avant, seuil, lateral) {
  const a = erreurs[0], b = erreurs[1];
  if (Math.max(a, b) <= seuil) return -1;
  if (a > b + .06 || b < seuil * .76) return 0;
  if (b > a + .06 || a < seuil * .76) return 1;
  if (avant >= 0) return 1 - avant;
  return lateral > 0 ? 1 : 0;
}

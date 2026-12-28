// Animation du haut du corps. Tout est évalué à l'instant de la partition,
// y compris la préparation des gestes en lecture ralentie ou après un saut.
import { clamp, smooth, lerp, lastIdx } from './shared.js';
const at = n => n[0];
const TAU = 2 * Math.PI;
const mask = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const phase = (beat, period) => beat - period * Math.floor(beat / period);
const form = (p, bass, chord) => clamp(bass ? .10 + p / 20 : chord ? p / 13 : .25 + p / 28);

// Une note basse de Larsen est [temps, hauteur] et ne porte aucune durée.
// Sa durée de geste suit l'intervalle local, même sur une hauteur de zéro.
export function phrase(list, t, bass, chord) {
  const i = lastIdx(list, t, at), n = list[i], next = list[i + 1], prev = list[i - 1];
  const k = bass ? 1 : 2;
  const age = n ? t - n[0] : Infinity, left = next ? next[0] - t : Infinity;
  const gap = n && next ? next[0] - n[0] : Infinity;
  const pitch = n ? n[k] : next ? next[k] : 0;
  const length = n ? Math.min(gap, bass ? clamp(gap * .68, .065, .29) : (n[1] || .12)) : 0;
  const sustain = !bass && length >= .36 ? mask(age,.105,.28,length-.07,length+.045) : 0;
  const damp = chord && n ? 1 - smooth(.095,.21,length) : 0;
  const accent = n ? clamp(n[3] ?? .5) : 0;
  // La main gauche quitte la note précédente avant la prochaine attaque.
  // Une grande distance demande davantage de temps de trajet.
  const fret = form(pitch,bass,chord), after = next ? form(next[k],bass,chord) : fret;
  const delta = Math.abs(after-fret), prep = Math.min(gap * .67,.05 + delta * .135);
  const slide = next ? 1 - smooth(0,prep,left) : 0;
  const active = n ? 1 - smooth(length,length+.115,age) : 0;
  const press = active * (1 - slide);
  const leadIn = next ? 1 - smooth(0,Math.min(.075, gap * .5),left) : 0;
  const focus = Math.max(next ? smooth(.20,.65,delta) * (1 - smooth(.07,.31,left)) : 0,
    prev ? smooth(.20,.65,Math.abs(fret-form(prev[k],bass,chord))) * (1 - smooth(.015,.19,age)) : 0);
  // Aller-retour centré sur l'attaque. La cadence borne le débattement
  // pour que les cordes soient franchies même sur une rafale.
  const direction = i % 2 ? 1 : -1;
  const inTime = Math.min(.058, gap * .47);
  const outTime = Math.min(.067, gap * .45);
  const stroke = Math.min(smooth(0,outTime,age), smooth(0,inTime,left));
  const strength = bass ? .52 : chord ? 1.12 + accent * .36 - damp * .60 : .68 + accent * .2;
  const follow = Math.min(active,1 - smooth(.07,.28,age));
  const played = direction * strength * (bass ? Math.sin(stroke * Math.PI / 2) : stroke);
  // À la fin d'un silence la main s'arme dans le sens opposé au prochain coup.
  const ready = 1 - smooth(.07,.18,left);
  const release = n ? age - length : Infinity;
  const arm = n && next && gap - length > 1.18
    ? mask(release,.11,.48,.72,1.14) * smooth(.09,.43,left) : 0;
  const breath = smooth(.12,.48,release) * smooth(.03,.33,left);
  const pick = lerp(-.34,played,Math.max(follow,ready));
  const attack = n ? mask(age,0,.026,.047,.165) : 0;
  const vibrato = sustain * Math.sin((age === Infinity ? 0 : age) * 34) * (1 - slide);
  return { fret:lerp(fret,after,slide), delta, focus, active, press, pitch, next:next?.[k] ?? pitch,
    leadIn, slide, sustain, vibrato, damp, pick, attack, accent, direction, arm, breath, bass, chord };
}

// Limite d'extension de la main sur le manche. L'épaule est exprimée
// dans le repère de la guitare. Le poignet coulisse sur son axe, ce qui
// évite que la résolution des deux os l'écarte des cordes en bout de manche.
export function reach(x, y, z, shoulder, length) {
  const radial = (shoulder.y - y) ** 2 + (shoulder.z - z) ** 2;
  const extent = Math.sqrt(Math.max(0, length*length-radial));
  return clamp(x,shoulder.x-extent,shoulder.x+extent);
}

// Chaque articulation garde la dernière pression jusqu'au début du démanché.
// L'index et l'annulaire prennent l'accord. Les hauteurs négatives d'une
// mélodie sont rabattues sur les quatre doigts, comme les positives.
export function finger(a, i) {
  const weight = p => {
    const j = ((Math.round(p) % 4) + 4) % 4;
    return a.chord ? (i === 0 || i === 2 ? 1 : i === 3 ? .85 : .07) :
      (i === j ? 1 : i < j ? .31 : 0);
  };
  const bend = Math.max(a.press * weight(a.pitch), a.leadIn * weight(a.next));
  return .19 + .115 * a.active - .44 * bend + a.vibrato * .075 * bend;
}

// Signatures de scène. Les phases reviennent au repos aux raccords des
// mesures, même si le tempo varie. Aucun tirage aléatoire par image.
export function soloist(id, beat, energy) {
  const u = phase(beat,8), v = phase(beat,16), b = phase(beat,4);
  const a = { turn:0, lean:0, roll:0, nod:0, tilt:0, gaze:0, neck:0 };
  switch (id) {
    case 'coq': {
      // Deux coups de bec rapprochés, puis la crête se redresse.
      const tap = mask(u,.10,.39,.45,.72) + .75 * mask(u,.68,.94,1.01,1.29);
      a.nod = .31 * tap - .26 * mask(u,1.14,1.61,2.1,2.92);
      a.lean = .11 * tap; a.tilt = -.15 * mask(u,1.20,1.68,2.3,3.05);
      break;
    }
    case 'grillepain': {
      // L'axe du cou se cale sur deux butées avant le retour au centre.
      const detent = mask(b,.17,.51,1.13,1.48) - mask(b,2.17,2.51,3.13,3.48);
      a.gaze = .35 * detent; a.turn = .13 * detent;
      a.neck = .13 * (1 - Math.cos(TAU*b)) ** 2 * .25;
      break;
    }
    case 'papy': {
      // Pivoter le pavillon du côté positif du crâne vers les gradins.
      const listen=mask(u,3.2,4.2,5.75,7.3);
      a.gaze=-.55*listen; a.tilt=-.22*listen; a.lean=.16*listen; a.nod=-.13*listen;
      break;
    }
    case 'pieuvra': {
      // Onde passant de l'épaule au sommet, puis aux tentacules simulés.
      const w = u*TAU/4;
      a.roll=.16*Math.sin(w); a.turn=.17*Math.cos(w);
      a.tilt=.26*Math.sin(w-.83); a.gaze=.21*Math.cos(w-.83); a.neck=-a.roll*.46;
      break;
    }
    case 'brushing': {
      const toss=mask(u,1.15,2.0,4.3,5.3);
      a.gaze=.42*toss*Math.sin(b*Math.PI); a.tilt=.30*toss*Math.cos(b*Math.PI);
      a.nod=-.19*toss; a.roll=.12*toss*Math.sin(b*Math.PI-.54);
      break;
    }
    case 'vesper': {
      const arc=mask(v,9.25,10.6,11.3,13.4);
      a.turn=-.26*arc; a.roll=.12*arc; a.neck=.28*arc;
      a.gaze=.27*arc; a.nod=-.12*arc;
      break;
    }
    case 'magne': {
      const hammer=mask(b,.03,.43,.56,1.8);
      a.lean=.17*hammer; a.roll=-.15*hammer; a.neck=-.147*hammer;
      a.turn=.16*mask(b,.41,.8,.93,2.15);
      break;
    }
    case 'ivoire': {
      const wing=mask(u,3.25,4.6,5.0,6.85);
      a.neck=.22*wing; a.lean=-.10*wing; a.turn=.20*wing;
      a.gaze=-.33*wing; a.tilt=.32*mask(u,4.12,4.55,5.21,6.18);
      break;
    }
  }
  for(const key in a) a[key] *= energy;
  return a;
}

// La trajectoire de la nuque suit le sternum avec un retard en fraction
// de pulsation. Le relâchement est plus long que la plongée.
export function downbeat(beat, lag) {
  const phaseShift = phase(beat-lag+.27,1);
  return mask(phaseShift,0,.27,.32,.94);
}

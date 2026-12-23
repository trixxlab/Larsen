// Compositions originales. Une section = riff / solo / batterie en tablature texte.
// Riff : m0 étouffé, p0 accord de quinte, s0 note seule, h0 dyade, - tenir, . silence (demi-tons depuis la corde grave)
// Solo : 0 = deux octaves au-dessus ; ~ vibrato, / glissé, ^ tiré, ' lié
export const rep = (s, n) => Array(n).fill(s).join(' ');
export const MIN = [0, 2, 3, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
const deg = (sc, d) => sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
// motif de degrés décalé le long de la gamme
export const seq = (sc, motif, starts, leg = 1) => starts.map(s => motif.map((m, i) => deg(sc, s + m) + (leg && i % 2 ? "'" : '')).join(' ')).join(' ');
// arpège balayé, aller-retour
export const arp = (notes, n) => { const up = [...notes, ...notes.slice(1, -1).reverse()]; return Array.from({ length: n }, (_, i) => up[i % up.length] + (i % 2 ? "'" : '')).join(' '); };

export const D = {
  thrash: { k: 'x.x.x.x.x.x.x.x.', s: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.' },
  thrashC: { k: 'x.x.x.x.x.x.x.x.', s: '..x...x...x...x.', r: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
  mid: { k: 'x..x..x.x.x...x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
  dbl: { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', r: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
  dblC: { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', c: 'x.......x.......', r: '..x.x.x...x.x.x.' },
  power: { k: 'x.xxx.xxx.xxx.xx', s: '....x.......x...', r: 'x...x...x...x...', c: 'x...............' },
  half: { k: 'x.....x...x.....', s: '........x.......', x: 'x...x...x...x...', c: 'x...............' },
  halfD: { k: 'x..xx.xx..x.xxxx', s: '........x.......', x: 'x...x...x...x...', c: 'x...............' },
  gallop: { k: 'x.xxx.xxx.xxx.xx', s: '....x.......x...', h: 'x...x...x...x...', c: 'x...............' },
  rock: { k: 'x.....x.x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
  rockO: { k: 'x.....x.x.x...x.', s: '....x.......x...', o: 'x...x...x...x...', c: 'x...............' },
  doom: { k: 'x.......x.x.....', s: '....x.......x...', o: 'x...x...x...x...', c: 'x...............' },
  doomR: { k: 'x.....x.x.....xx', s: '....x.......x...', r: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
  hats: { h: 'x...x...x...x...', k: 'x...............' },
  toms: { f: 'x..x..x...x.x...', b: '......x.x.....x.', k: 'x...x...x...x...', c: 'x...............' },
  stop: { k: 'x...............', c: 'x...............', s: 'x...............' }, none: {},
};
export const F = { roll: { s: 'x.xxx.xxxxxx....', a: '............xx..', f: '..............xx', k: 'x...x...x...x...' }, toms: { s: 'xxxx............', a: '....xxxx........', b: '........xxxx....', f: '............xxxx', k: 'x.x.x.x.x.x.x.x.' }, snare: { s: 'x.x.x.x.xxxxxxxx', k: 'x...x...x...x...' }, hit: { s: '........x..x..x.', k: 'x.......x..x..x.', c: '........x..x..x.' } };

export const SONGS = [
  // ───────── Thrash, mi mineur, 184 ─────────
  { id: 'marteau', title: 'Marteau-Pilon', style: 'Thrash metal', bpm: 184, low: 40, theme: 'foundry', kit: 0, stars: 3, seed: 11, gain: 70,
    sections: [
      { n: 'Allumage', bars: 4, i: 0.45, dr: D.toms, riff: 'm0 . . m0 . . p6 - - - p5 - - - p1 - m0 . . m0 . . p8 - - - p7 - - - p3 -', fill: F.snare },
      { n: 'Enclume', bars: 8, i: 0.85, dr: D.thrashC, fill: F.roll, riff: 'm0 m0 m0 p6 - m0 m0 p5 - m0 m0 m0 p3 - p1 - m0 m0 m0 p6 - m0 m0 p8 - - m0 m0 p7 - p1 - m0 m0 m0 p6 - m0 m0 p5 - m0 m0 m0 p3 - p1 - p10 - m0 m0 p8 - m0 m0 p7 - p6 - p5 - p1 -' },
      { n: 'Cadence', bars: 8, i: 0.7, dr: D.thrash, fill: F.toms, riff: 'm0 . m0 m0 m0 . m0 m0 p3 - m0 m0 p5 - p4 - m0 . m0 m0 m0 . m0 m0 p8 - p7 - p3 - p1 -' },
      { n: 'Pression', bars: 4, i: 0.75, dr: D.mid, fill: F.snare, riff: 'p0 - - m0 m0 m0 p1 - - m0 m0 m0 p3 - - - p5 - - m0 m0 m0 p6 - - m0 m0 m0 p8 - p7 -' },
      { n: 'Refrain', bars: 8, i: 1, dr: D.dblC, fill: F.roll, play: 'lead', harm: MIN, riff: 'p8 - - - - - - - p10 - - - - - - - p3 - - - - - - - p7 - - - p5 - - - p8 - - - - - - - p10 - - - - - - - p0 - - - - - - - - - - - p1 - - -',
        lead: '7~ - - - 8 - 7 - 10~ - - - 7 - 5 - 3 - 5 - 7~ - - - 2 - 3 - 5 - 2 - 7~ - - - 8 - 10 - 12~ - - - 10 - 14 - 12~ - - - - - - - 7 - 8 - 5 - 3 -' },
      { n: 'Enclume II', bars: 4, i: 0.85, dr: D.thrashC, fill: F.hit, riff: 'm0 m0 m0 p6 - m0 m0 p5 - m0 m0 m0 p3 - p1 - m0 m0 m0 p6 - m0 m0 p8 - - m0 m0 p7 - p1 -' },
      { n: 'Pilon', bars: 8, i: 0.9, dr: D.halfD, fill: F.toms, riff: 'p0 - . m0 m0 . p1 - . . m0 m0 p6 - p5 - p0 - . m0 m0 . p1 - . m0 m0 m0 p3 - p1 -' },
      { n: 'Solo : étincelles', bars: 8, i: 1, dr: D.thrashC, fill: F.roll, play: 'lead', riff: 'm0 . m0 m0 m0 . m0 m0 m0 . m0 m0 p3 - p2 - m1 . m1 m1 m1 . m1 m1 m1 . m1 m1 p5 - p3 -',
        lead: '^12~ - - - - - 10 - 7 - 10 - 12 - 15 - ' + seq(MIN, [2, 1, 0, 1], [9, 8, 7, 6]) + ' ' + '13 - 12 - 8 - 7 - 5~ - - - 3 - 1 - ' + seq(MIN, [0, 1, 2, 3], [0, 2, 4, 6]) + ' ' + seq(HARM, [3, 2, 1, 0], [11, 10, 9, 8, 7, 6, 5, 4]) + ' ' + '^17~ - - - 15 - 13 - 12~ - - - 10 - 8 - ' + arp([0, 3, 7, 12, 15, 19], 12) + ' 24~ - - -' },
      { n: 'Refrain final', bars: 8, i: 1, dr: D.dblC, fill: F.toms, play: 'lead', harm: MIN, riff: 'p8 - - - - - - - p10 - - - - - - - p3 - - - - - - - p7 - - - p5 - - - p8 - - - - - - - p10 - - - - - - - p0 - - - - - - - - - - - p1 - - -',
        lead: '7~ - - - 8 - 7 - 10~ - - - 7 - 5 - 3 - 5 - 7~ - - - 2 - 3 - 5 - 2 - 7~ - - - 8 - 10 - 12~ - - - 10 - 14 - 12 - 10 - 12 - 15~ - - - 13 - 12 - 8 -' },
      { n: 'Dernier coup', bars: 4, i: 0.95, dr: D.thrashC, fill: F.hit, riff: 'm0 m0 m0 p6 - m0 m0 p5 - m0 m0 m0 p3 - p1 - m0 m0 m0 p6 - m0 m0 p8 - - m0 m0 p7 - p1 -' },
      { n: 'Fin', bars: 2, i: 0.5, dr: D.stop, riff: 'p0 - - - - - - - - - - - - - - - - - - - - - - - . . . . . . . .' , once: 1 },
    ] },
  // ───────── Power metal, ré mineur, 200 ─────────
  { id: 'comete', title: 'La Comète écarlate', style: 'Power metal', bpm: 200, low: 38, theme: 'comet', kit: 0, stars: 5, seed: 23, gain: 55, keys: 'choir',
    sections: [
      { n: 'Horizon', bars: 8, i: 0.6, dr: D.toms, fill: F.snare, play: 'lead', harm: MIN, pad: [0, 8, 3, 10], riff: rep('p0 - - - - - - - - - - - - - - -', 1) + ' p8 - - - - - - - - - - - - - - - p3 - - - - - - - - - - - - - - - p10 - - - - - - - - - - - - - - -',
        lead: '12 - 7 - 10 - 12 - 14 - 15~ - - - - - 12 - 8 - 10 - 12 - 7~ - - - - - - - 10 - 7 - 8 - 10 - 15 - 14~ - - - - - 12 - 10 - 14 - 17 - 14~ - - - - - - -' },
      { n: 'Traînée', bars: 8, i: 1, dr: D.dblC, fill: F.roll, play: 'lead', harm: MIN, pad: [0, 8, 3, 10], riff: rep('m0', 12) + ' p0 - p3 - ' + rep('m8', 12) + ' p8 - p7 - ' + rep('m3', 12) + ' p3 - p5 - ' + rep('m10', 8) + ' p10 - - - p7 - - -',
        lead: seq(MIN, [4, 2, 0, 2], [7, 8, 9, 7]) + ' ' + seq(MIN, [2, 1, 0, 1], [9, 8, 7, 6]) + ' 15 - 14 - 12 - 10 - 7~ - - - 8 - 10 - ' + seq(MIN, [0, 1, 2, 1], [6, 7, 8, 9]) },
      { n: 'Couplet', bars: 8, i: 0.75, dr: D.power, fill: F.toms, riff: 'p0 - m0 m0 m0 - m0 m0 p3 - m0 m0 p5 - m0 m0 p8 - m8 m8 m8 - m8 m8 p7 - m8 m8 p5 - p3 - p3 - m3 m3 m3 - m3 m3 p5 - m3 m3 p7 - m3 m3 p10 - m10 m10 p8 - m8 m8 p7 - - - p2 - - -' },
      { n: 'Ascension', bars: 4, i: 0.8, dr: D.mid, fill: F.snare, pad: [8, 10, 5, 7], riff: 'p8 - - - - - m8 m8 p8 - - - p7 - - - p10 - - - - - m10 m10 p10 - - - p8 - - - p5 - - - - - m5 m5 p5 - - - p8 - - - p7 - - - - - - - p7 - p7 - p7 - p7 -' },
      { n: 'Refrain', bars: 8, i: 1, dr: D.dblC, fill: F.roll, play: 'lead', harm: MIN, pad: [3, 10, 0, 8, 3, 10, 8, 7], riff: ['p3', 'p10', 'p0', 'p8', 'p3', 'p10', 'p8', 'p7'].map(p => p + ' -'.repeat(7) + ' ' + rep(p.replace('p', 'm'), 4) + ' ' + p + ' - - -').join(' '),
        lead: '10~ - - - - - 7 - 10 - 12 - 15 - - - 14~ - - - - - 12 - 10 - - - 5 - - - 7~ - - - - - 5 - 7 - 10 - 12 - - - 8~ - - - - - - - 7 - 8 - 10 - 12 - 15~ - - - - - 14 - 15 - 17 - 19 - - - 17~ - - - - - 14 - 10 - - - 14 - - - 12~ - - - 15 - - - 20~ - - - 19 - 17 - 19~ - - - - - - - 13 - 16 - 19 - 22 -' },
      { n: 'Solo : hyperespace', bars: 16, i: 1, dr: D.dbl, fill: F.toms, play: 'lead', pad: [0, 8, 3, 10], riff: rep('m0', 16) + ' ' + rep('m8', 16) + ' ' + rep('m3', 16) + ' ' + rep('m10', 12) + ' p10 - p7 -',
        lead: seq(MIN, [0, 2, 4, 2], [7, 7, 9, 9]) + ' ' + seq(MIN, [0, 2, 4, 2], [5, 5, 7, 7]) + ' ' + seq(MIN, [3, 2, 1, 0], [9, 8, 7, 6]) + ' ' + '22~ - - - 21 - 17 - 14~ - - - 12 - 10 - ' + arp([0, 3, 7, 12, 15, 19, 24], 16) + ' ' + arp([-4, 0, 3, 8, 12, 15, 20], 16) + ' ' + arp([3, 7, 10, 15, 19, 22], 16) + ' ' + '^24~ - - - - - 22 - 21 - 19 - 17 - 14 - ' + '12 - 15 - 19~ - - - - - 17 - 15 - 14 - ' + '15 - 12 - 8~ - - - - - 10 - 12 - 15 - ' + seq(MIN, [0, 1, 2, 3], [2, 3, 4, 5]) + ' ' + seq(MIN, [0, 1, 2, 3], [6, 7, 8, 9]) + ' ' + seq(HARM, [4, 3, 2, 1], [13, 12, 11, 10]) + ' ' + seq(HARM, [4, 3, 2, 1], [11, 10, 9, 8]) + ' ' + '15 - 19 - 22 - 27~ - - - - - 26 - 22 - ' + '^26~ - - - - - - - 24 - 22 - 21 - 22 -' },
      { n: 'Apesanteur', bars: 4, i: 0.5, dr: D.hats, fill: F.snare, pad: [0, 8, 3, 7], play: 'lead', riff: 'p0 - - - - - - - - - - - - - - - p8 - - - - - - - - - - - - - - - p3 - - - - - - - - - - - - - - - p7 - - - - - - - - - - - - - - -', lead: '12~ - - - - - - - 7 - - - 10 - - - 8~ - - - - - - - 12 - - - 15 - - - 14~ - - - - - - - 10 - - - 12 - - - 13~ - - - - - - - 16 - - - 19 - - -' },
      { n: 'Refrain final', bars: 8, i: 1, dr: D.dblC, fill: F.toms, play: 'lead', harm: MIN, pad: [3, 10, 0, 8, 3, 10, 8, 7], riff: ['p3', 'p10', 'p0', 'p8', 'p3', 'p10', 'p8', 'p7'].map(p => p + ' -'.repeat(7) + ' ' + rep(p.replace('p', 'm'), 4) + ' ' + p + ' - - -').join(' '),
        lead: '10~ - - - - - 7 - 10 - 12 - 15 - - - 14~ - - - - - 12 - 10 - - - 5 - - - 7~ - - - - - 5 - 7 - 10 - 12 - - - 8~ - - - - - - - 7 - 8 - 10 - 12 - 15~ - - - - - 14 - 15 - 17 - 19 - - - 17~ - - - - - 14 - 10 - - - 14 - - - 12~ - - - 15 - - - 20~ - - - 19 - 17 - 19~ - - - - - - - 22 - 21 - 22 - 25 -' },
      { n: 'Traînée II', bars: 8, i: 1, dr: D.dblC, fill: F.hit, play: 'lead', harm: MIN, pad: [0, 8, 3, 10], riff: rep('m0', 12) + ' p0 - p3 - ' + rep('m8', 12) + ' p8 - p7 - ' + rep('m3', 12) + ' p3 - p5 - ' + rep('m10', 8) + ' p10 - - - p7 - - -',
        lead: seq(MIN, [4, 2, 0, 2], [7, 8, 9, 7]) + ' ' + seq(MIN, [2, 1, 0, 1], [9, 8, 7, 6]) + ' 15 - 14 - 12 - 10 - 7~ - - - 8 - 10 - ' + seq(MIN, [0, 1, 2, 1], [6, 7, 8, 9]) },
      { n: 'Impact', bars: 3, i: 0.5, dr: D.stop, once: 1, play: 'lead', pad: [0], riff: 'p0' + ' -'.repeat(35) + ' .'.repeat(12), lead: '^24~' + ' -'.repeat(31) + ' .'.repeat(16) },
    ] },
  // ───────── Doom / heavy, do mineur, 84 ─────────
  { id: 'nef', title: 'La Nef de rouille', style: 'Doom épique', bpm: 84, low: 36, theme: 'nave', kit: 1, stars: 2, seed: 37, gain: 62, keys: 'organ',
    sections: [
      { n: 'Vêpres', bars: 4, i: 0.25, dr: D.hats, fill: F.toms, pad: [0, 8, 5, 7], play: 'clean', clean: '0 7 12 15 14 12 7 3 -4 3 8 12 15 12 8 3 5 12 17 20 19 17 12 8 7 11 14 19 17 14 11 7' },
      { n: 'Procession', bars: 4, i: 0.75, dr: D.doom, fill: F.toms, pad: [0, 8, 5, 7], riff: 'p0 - - - - - p3 - p2 - - - p0 - m0 m0 p8 - - - - - p7 - p5 - - - p3 - p2 - p5 - - - - - p8 - p7 - - - p5 - m5 m5 p7 - - - p6 - - - p7 - - - m7 m7 m7 m7' },
      { n: 'Rouille', bars: 8, i: 0.85, dr: D.doomR, fill: F.roll, riff: 'p0 - m0 m0 . m0 p3 - m0 m0 p6 - p5 - p3 - p0 - m0 m0 . m0 p8 - m0 m0 p7 - p3 - p2 - p0 - m0 m0 . m0 p3 - m0 m0 p6 - p5 - p3 - p8 - - m8 p7 - - m7 p5 - p3 - p2 - p1 -' },
      { n: 'Rosace', bars: 4, i: 1, dr: D.doom, fill: F.toms, play: 'lead', pad: [8, 10, 0, 7], harm: MIN, riff: 'p8 - - - - - - - p8 - - - m8 m8 m8 m8 p10 - - - - - - - p10 - - - m10 m10 m10 m10 p0 - - - - - - - p0 - - - p3 - p5 - p7 - - - - - - - p7 - - - m7 m7 m7 m7',
        lead: '7~ - - - - 8 7 5 3~ - - - 5 - 7 - 10~ - - - - 12 10 7 5~ - - - 7 - 10 - 12~ - - - - - 15 - 14 - 12 - 7~ - - - 11~ - - - - - 8 - 7~ - - - - - - -' },
      { n: 'Solo : vitrail', bars: 8, i: 0.95, dr: D.doomR, fill: F.roll, play: 'lead', pad: [0, 8, 5, 7], riff: 'p0 - - - m0 m0 p0 - - - m0 m0 p3 - p2 - p8 - - - m8 m8 p8 - - - m8 m8 p7 - p8 - p5 - - - m5 m5 p5 - - - m5 m5 p8 - p5 - p7 - - - m7 m7 p7 - - - m7 m7 p11 - p7 -',
        lead: '^12~ - - - - - 10 12 15 - 12 - 7~ - - - 8 - 12 - 15~ - - - 14 12 8 7 3~ - - - 5 8 12 17 20~ - - - 19 - 17 - 12 - 8 - 7 8 11 14 17 14 11 8 19~ - - - - - - - 24~ - - - 22 19 15 12 10 12 15 19 ^22~ - - - 20 - 19 - 15 - 12~ - - - 8 12 15 20 24 20 17 12 8 5 8 12 17 20 24~ - - - 20 17 12 8 ^23~ - - - 19 - 17 - 14 15 14 11 8 7 5 2' },
      { n: 'Effondrement', bars: 4, i: 0.95, dr: D.half, fill: F.toms, pad: [0, 1, 0, 6], riff: 'p0 - - - . . m0 m0 p1 - - - p0 - . . p1 - - - . . m1 m1 p3 - - - p1 - . . p0 - - - . . m0 m0 p6 - - - p5 - . . p6 - - - p5 - - - p3 - - - p1 - - -' },
      { n: 'Rosace II', bars: 4, i: 1, dr: D.doom, fill: F.hit, play: 'lead', pad: [8, 10, 0, 7], harm: MIN, riff: 'p8 - - - - - - - p8 - - - m8 m8 m8 m8 p10 - - - - - - - p10 - - - m10 m10 m10 m10 p0 - - - - - - - p0 - - - p3 - p5 - p7 - - - - - - - p7 - - - m7 m7 m7 m7',
        lead: '7~ - - - - 8 7 5 3~ - - - 5 - 7 - 10~ - - - - 12 10 7 5~ - - - 7 - 10 - 12~ - - - - - 15 - 14 - 12 - 7~ - - - 11~ - - - 14 - 17 - 19~ - - - - - - -' },
      { n: 'Amen', bars: 2, i: 0.4, dr: D.stop, once: 1, pad: [0, 0], riff: 'p0' + ' -'.repeat(23) + ' .'.repeat(8) },
    ] },
  // ───────── Heavy classique au galop, mi mineur, 156 ─────────
  { id: 'orage', title: 'Orage magnétique', style: 'Heavy metal', bpm: 156, low: 40, theme: 'storm', kit: 0, stars: 3, seed: 51, gain: 42, keys: 'saw',
    sections: [
      { n: 'Statique', bars: 4, i: 0.5, dr: D.hats, fill: F.snare, play: 'lead', harm: MIN, pad: [0, 10, 8, 10], riff: 'p0 - - - - - - - - - - - - - - - p10 - - - - - - - - - - - - - - - p8 - - - - - - - - - - - - - - - p10 - - - - - - - - - - - - - - -', lead: '7 - 5 - 7 - 12~ - - - - - 10 - 7 - 10 - 7 - 5 - 2~ - - - - - 3 - 5 - 3 - 7 - 8 - 12~ - - - 10 - 8 - 7 - 5 - 10 - 14~ - - - - - - - - - - -' },
      { n: 'Galop', bars: 8, i: 0.85, dr: D.gallop, fill: F.roll, riff: 'p0 - m0 m0 m0 - m0 m0 p3 - m0 m0 p5 - m0 m0 p10 - m10 m10 m10 - m10 m10 p8 - m10 m10 p7 - p5 - p8 - m8 m8 m8 - m8 m8 p7 - m8 m8 p5 - m8 m8 p10 - m10 m10 p8 - m8 m8 p7 - p5 - p3 - p2 -' },
      { n: 'Jumelles', bars: 8, i: 0.95, dr: D.gallop, fill: F.toms, play: 'lead', harm: MIN, pad: [0, 8, 10, 0], riff: 'm0 - m0 m0 m0 - m0 m0 m0 - m0 m0 m0 - m0 m0 m8 - m8 m8 m8 - m8 m8 m8 - m8 m8 m8 - m8 m8 m10 - m10 m10 m10 - m10 m10 m10 - m10 m10 m10 - m10 m10 m0 - m0 m0 m0 - m0 m0 p3 - - - p2 - - -',
        lead: '12 - - 10 12 - 7 - - - 8 - 10 - 12 - 15 - - 14 15 - 12 - - - 8 - 7 - 8 - 14 - - 12 14 - 10 - - - 12 - 14 - 17 - 15 - 14 - 12 - 10 - 12~ - - - - - - -' },
      { n: 'Couplet', bars: 8, i: 0.7, dr: D.rock, fill: F.roll, riff: 'p0 - - - . . p0 - p3 - p5 - . . p3 - p0 - - - . . p0 - p10 - p8 - p7 - - - p0 - - - . . p0 - p3 - p5 - . . p7 - p8 - - - p7 - - - p5 - p3 - p2 - - -' },
      { n: 'Refrain', bars: 8, i: 1, dr: D.rockO, fill: F.snare, play: 'lead', harm: MIN, pad: [8, 10, 0, 3, 8, 10, 0, 0], riff: ['p8', 'p10', 'p0', 'p3', 'p8', 'p10', 'p0', 'p0'].map(p => `${p} - - - - - ${p} - ${p} - - - ${p} - - -`).join(' '),
        lead: '12~ - - - - - 10 - 8 - 10 - 12 - - - 14~ - - - - - 12 - 10 - - - 14 - - - 15~ - - - 14 - 12 - 7~ - - - - - - - 10 - 12 - 10 - 7 - 5 - 3 - 7 - - - 12~ - - - - - 10 - 12 - 15 - 20 - - - 17~ - - - - - 14 - 17 - 19 - 22 - - - 19~ - - - - - - - - - - - 17 - 15 - 12~ - - - - - - - - - - - - - - -' },
      { n: 'Solo : foudre', bars: 8, i: 1, dr: D.gallop, fill: F.toms, play: 'lead', pad: [0, 8, 10, 7], riff: 'm0 - m0 m0 m0 - m0 m0 m0 - m0 m0 p3 - m0 m0 m8 - m8 m8 m8 - m8 m8 m8 - m8 m8 p7 - m8 m8 m10 - m10 m10 m10 - m10 m10 m10 - m10 m10 p8 - m10 m10 m7 - m7 m7 m7 - m7 m7 p11 - - - p7 - - -',
        lead: "^15~ - - - - - 12 - 10 12' 10' 7 10 - 7 - " + seq(MIN, [0, 2, 1, 0], [5, 6, 7, 8]) + ' 17~ - - - 14 - 17 - 22~ - - - 21 - 19 - ' + seq(HARM, [3, 2, 1, 0], [11, 10, 9, 8]) + ' ' + arp([0, 3, 7, 12, 15, 19], 10) + ' 24~ - - - - - 20 - 19 - 15 - 12 - 15 - 20~ - - - 19 - ' + seq(MIN, [4, 2, 0, 2], [6, 7, 8, 9]) + ' ^23~ - - - - - - - 19 - 23 - 26 - 23 -' },
      { n: 'Jumelles II', bars: 8, i: 1, dr: D.gallop, fill: F.toms, play: 'lead', harm: MIN, pad: [0, 8, 10, 0], riff: 'm0 - m0 m0 m0 - m0 m0 m0 - m0 m0 m0 - m0 m0 m8 - m8 m8 m8 - m8 m8 m8 - m8 m8 m8 - m8 m8 m10 - m10 m10 m10 - m10 m10 m10 - m10 m10 m10 - m10 m10 m0 - m0 m0 m0 - m0 m0 p3 - - - p2 - - -',
        lead: '12 - - 10 12 - 7 - - - 8 - 10 - 12 - 15 - - 14 15 - 12 - - - 8 - 7 - 8 - 14 - - 12 14 - 10 - - - 12 - 14 - 17 - 15 - 14 - 12 - 10 - 12~ - - - - - - -' },
      { n: 'Dernier éclair', bars: 4, i: 0.95, dr: D.gallop, fill: F.hit, riff: 'p0 - m0 m0 m0 - m0 m0 p3 - m0 m0 p5 - m0 m0 p10 - m10 m10 p8 - m8 m8 p7 - m7 m7 p5 - p2 -' },
      { n: 'Terre', bars: 2, i: 0.5, dr: D.stop, once: 1, pad: [0], riff: 'p0' + ' -'.repeat(23) + ' .'.repeat(8) },
    ] },
];

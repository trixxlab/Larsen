// L'affiche du concert : une image à garder ou à envoyer, composée sur l'appareil avec la photo, le score et la signature.
import { tr, num } from './i18n.js';
const W = 1080, H = 1350, T = "'Grenze Gotisch',serif", HX = "'Big Shoulders Display','Arial Narrow',sans-serif", B = "'Barlow Condensed','Arial Narrow',sans-serif";
const charge = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const tient = (x, t, px, max, f, w = 900) => { x.font = `${w} ${px}px ${f}`; const l = x.measureText(t).width; if (l > max) x.font = `${w} ${px * max / l}px ${f}`; };
export async function affiche({ photo, titre, groupe, diff, score, stars, acc, serie, nom, date, defis = [], fautes }) {
  await Promise.all([[900, T], [900, HX], [600, B]].map(([w, f]) => document.fonts?.load(`${w} 40px ${f}`))); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), P = '#f6ead6', K = '#120c0e', A = '#ff5a1f';
  x.fillStyle = K; x.fillRect(0, 0, W, H);
  // la photo prend le haut, coupée en biais comme les boutons du jeu
  const im = photo ? await charge(photo) : null; x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 700); x.lineTo(0, 790); x.clip(); if (im) { const k = Math.max(W / im.width, 790 / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (790 - h) / 2, w, h); } else { x.fillStyle = A; x.fillRect(0, 0, W, 790); } const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(18,12,14,.85)'); g.addColorStop(1, 'rgba(18,12,14,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 260); x.restore();
  x.fillStyle = A; x.beginPath(); x.moveTo(0, 790); x.lineTo(W, 700); x.lineTo(W, 716); x.lineTo(0, 806); x.fill(); x.textBaseline = 'alphabetic';
  x.save(); x.translate(56, 142); x.rotate(-0.045); x.fillStyle = A; x.font = `900 128px ${T}`; const lw = x.measureText('Larsen').width; x.beginPath(); x.moveTo(-28, -104); x.lineTo(lw + 44, -104); x.lineTo(lw + 30, 34); x.lineTo(-28, 34); x.fill(); x.fillStyle = K; x.fillText('Larsen', 0, 0); x.restore();
  x.textAlign = 'right'; x.fillStyle = P; x.font = `600 40px ${B}`; x.fillText(date, W - 56, 96);
  x.textAlign = 'left'; x.fillStyle = P; tient(x, titre, 132, W - 112, T); x.fillText(titre, 56, 928); x.font = `600 42px ${B}`; x.fillStyle = '#ffb347'; x.fillText([groupe, diff, ...defis].filter(Boolean).join(', '), 56, 988, W - 112);
  x.fillStyle = P; x.font = `900 168px ${HX}`; const s = num(score); x.fillText(s, 56, 1142); for (let i = 0; i < 5; i++) { const u = 60 + i * 72, v = 1170, o = [[32, 64], [11, 40], [0, 15], [9, 2], [32, 0], [55, 2], [64, 15], [52, 40]]; x.fillStyle = i < stars ? '#ffb347' : '#f6ead633'; x.beginPath(); o.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](u + a, v + b)); x.fill(); }
  x.textAlign = 'right'; const L = [[tr`${acc} %`, tr('Précision')], [num(serie), tr('Meilleure série')]]; if (!fautes) L[0] = [tr('Sans faute'), tr`${acc} %`]; L.forEach(([a, b], i) => { x.fillStyle = P; x.font = `900 64px ${HX}`; x.fillText(a, W - 56, 1080 + i * 118); x.fillStyle = '#c4b5a6'; x.font = `600 34px ${B}`; x.fillText(b, W - 56, 1116 + i * 118); });
  x.fillStyle = '#c4b5a6'; x.textAlign = 'left'; x.font = `600 34px ${B}`; if (nom) { x.save(); x.fillStyle = A; tient(x, nom, 72, 560, HX); x.translate(58, 1316); x.rotate(-0.025); x.fillText(nom, 0, 0); x.restore(); } x.textAlign = 'right'; x.fillText('trixxlab.github.io/Larsen', W - 56, 1312);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.92));
}

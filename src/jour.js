// Le concert du jour : un morceau, un défi et un but, les mêmes pour tout le monde à la même date, tirés de la date seule.
// Tenu plusieurs jours de suite, il compte une série. Rien ne sort de l'appareil.
import { DEFIS } from './extras.js';
export const cle = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rang = k => Math.round(Date.UTC(...k.split('-').map((x, i) => +x - (i === 1 ? 1 : 0))) / 864e5);
// ids : morceaux livrés ; deux jours de suite ne donnent jamais le même morceau ni le même défi
export function duJour(ids, k = cle()) { const n = rang(k), c = Math.floor(n / ids.length), p = [5, 7, 11, 1].filter(x => ids.length % x)[c % 3], G = ['miroir', 'vif', 'brume', 'fil']; return { k, id: ids[(n * p + c * 3) % ids.length], defi: DEFIS.find(d => d.id === G[n % G.length]), but: 3 }; }
// J : { k, n, m } dernier jour tenu, série en cours, meilleure série
export const serie = (J, k = cle()) => (J?.k && rang(k) - rang(J.k) <= 1 ? J.n : 0), tenu = (J, k = cle()) => J?.k === k;
export function gagne(J, k = cle()) { if (tenu(J, k)) return J; const n = serie(J, k) + 1; return { k, n, m: Math.max(n, J?.m || 0) }; }

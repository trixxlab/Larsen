import { tr } from './i18n.js';
// Au programme, du plus abordable au plus rude dans chaque ambiance.
import marteau from './songs/marteau.json';
import proue from './songs/proue.json';
import orage from './songs/orage.json';
import meute from './songs/meute.json';
import nef from './songs/nef.json';
import neige from './songs/neige.json';
import comete from './songs/comete.json';
import turbine from './songs/turbine.json';
import cendres from './songs/cendres.json';
import pleinphare from './songs/pleinphare.json';
import ossuaire from './songs/ossuaire.json';
import titan from './songs/titan.json';
export const SONGS_META = [marteau, proue, orage, meute, nef, neige, comete, turbine, cendres, pleinphare, ossuaire, titan];
// parties et genres dans la langue du jeu
for (const s of SONGS_META) { s.style = tr(s.style); for (const x of s.sections || []) x.n = tr(x.n.replace(/’/g, '\'')); }

// Larsen pour Windows : une fenêtre plein écran, le jeu servi depuis le disque, les morceaux du joueur dans un vrai dossier.
const { app, BrowserWindow, protocol, net, ipcMain, dialog, shell, session, powerSaveBlocker, Menu } = require('electron'); const fs = require('node:fs'), fsp = require('node:fs/promises'), path = require('node:path'), { pathToFileURL } = require('node:url');
const JEU = path.join(__dirname, 'jeu'), ESSAI = process.env.LARSEN_ESSAI; app.setName('Larsen');
// un profil ou un dossier de la version 2 est repris tel quel : records, réglages et morceaux restent là où ils sont
const nom = d => (fs.existsSync(path.join(d, 'Larsen 2')) ? 'Larsen 2' : 'Larsen'); { const d = ESSAI || app.getPath('appData'); app.setPath('userData', path.join(d, ESSAI ? 'profil' : nom(d))); }
 Menu.setApplicationMenu(null); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('disable-pinch'); for (const s of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability']) app.commandLine.appendSwitch(s);
protocol.registerSchemesAsPrivileged([{ scheme: 'larsen', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
let win = null, watch = null, tick = 0; const CFG = () => path.join(app.getPath('userData'), 'dossier.json'), SONS = /\.(mp3|wav|ogg|opus|m4a|aac|flac|mp4|chart|mid|midi|ini|zip|sng|png|jpe?g|webp)$/i;
let dir = ''; const base = () => dir || path.join(ESSAI || app.getPath('music'), nom(ESSAI || app.getPath('music')));
// un chemin venu du jeu ne sort jamais du dossier des morceaux
const inside = (root, p) => { const f = path.resolve(root, String(p)), r = path.relative(root, f); if (!r || r.startsWith('..') || path.isAbsolute(r)) throw new Error('chemin refusé'); return f; };
async function list(root, sub = '', deep = 0, out = []) { let L = []; try { L = await fsp.readdir(path.join(root, sub), { withFileTypes: true }); } catch { return out; } for (const e of L) { if (out.length >= 5000) break; if (e.name.startsWith('.')) continue; const p = sub ? sub + '/' + e.name : e.name; if (e.isDirectory()) { if (deep < 4) await list(root, p, deep + 1, out); } else if (e.isFile() && SONS.test(e.name)) { try { const s = await fsp.stat(path.join(root, p)); out.push({ p, n: e.name, s: s.size, m: Math.round(s.mtimeMs) }); } catch {} } } return out; }
function guard() { watch?.close(); watch = null; try { watch = fs.watch(base(), { recursive: true }, () => { clearTimeout(tick); tick = setTimeout(() => win?.webContents.send('dossier:change'), 1500); }); watch.on('error', () => { watch?.close(); watch = null; }); } catch {} }
async function prepare() { try { dir = JSON.parse(await fsp.readFile(CFG(), 'utf8')).dossier || ''; } catch {} if (dir && !fs.existsSync(dir)) dir = ''; await fsp.mkdir(base(), { recursive: true }).catch(() => {}); guard(); }
const only = f => (e, ...a) => { if (e.senderFrame?.origin !== 'larsen://jeu' && !e.senderFrame?.url.startsWith('larsen://jeu/')) throw new Error('refusé'); return f(...a); };
ipcMain.handle('dossier:ou', only(() => base())); ipcMain.handle('dossier:liste', only(() => list(base()))); ipcMain.handle('dossier:lire', only(async p => { const f = inside(base(), p); if (!SONS.test(f)) throw new Error('type refusé'); return fsp.readFile(f); })); ipcMain.handle('dossier:ouvrir', only(async () => { await fsp.mkdir(base(), { recursive: true }); return shell.openPath(base()); }));
ipcMain.handle('dossier:choisir', only(async t => { const r = await dialog.showOpenDialog(win, { title: String(t || 'Your songs').slice(0, 80), defaultPath: base(), properties: ['openDirectory', 'createDirectory'] }); if (r.canceled || !r.filePaths[0]) return null; dir = r.filePaths[0]; await fsp.writeFile(CFG(), JSON.stringify({ dossier: dir })); guard(); return dir; }));
// fichier déposé sur la fenêtre : on en garde une copie dans le dossier, sans jamais écraser
ipcMain.handle('dossier:poser', only(async (name, data) => { const n = path.basename(String(name)).replace(/[\\/:*?"<>|\x00-\x1f]/g, '-'); if (!SONS.test(n) || !(data instanceof Uint8Array)) throw new Error('type refusé'); const { name: b, ext } = path.parse(n); await fsp.mkdir(base(), { recursive: true }); for (let i = 0; i < 99; i++) { const f = i ? `${b} (${i + 1})${ext}` : n; try { await fsp.writeFile(inside(base(), f), data, { flag: 'wx' }); return f; } catch (e) { if (e.code !== 'EEXIST') throw e; const s = await fsp.stat(inside(base(), f)); if (s.size === data.length && (await fsp.readFile(inside(base(), f))).equals(data)) return f; } } throw new Error('trop de copies'); }));
ipcMain.on('ecran', () => win?.setFullScreen(!win.isFullScreen())); let block = -1; ipcMain.on('veille', (e, on) => { if (on && block < 0) block = powerSaveBlocker.start('prevent-display-sleep'); else if (!on && block >= 0) { powerSaveBlocker.stop(block); block = -1; } });
// réseau : le jeu ne parle qu'aux sites de pochettes, et seulement quand le joueur l'a demandé
const NET = /^https:\/\/(musicbrainz\.org|coverartarchive\.org|archive\.org|([a-z0-9-]+\.)+archive\.org)\//;
// Crédits et journal des versions, ouverts dans le navigateur du joueur.
const LIENS = /^https:\/\/(github\.com\/trixxlab|creativecommons\.org\/licenses)\//i;
const JOURNAL = new Set(['https://trixxlab.github.io/Larsen/changelog/?lang=en', 'https://trixxlab.github.io/Larsen/changelog/?lang=fr']);
const ACCUEIL = 'larsen://jeu/index.html#app';
function create() {
  win = new BrowserWindow({ title: 'Larsen', width: 1600, height: 900, minWidth: 960, minHeight: 540, fullscreen: !process.env.LARSEN_FENETRE, show: false, backgroundColor: '#140d0f', autoHideMenuBar: true, icon: path.join(__dirname, 'larsen.png'), webPreferences: { preload: path.join(__dirname, 'pont.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
  win.once('ready-to-show', () => { win.show(); win.focus(); }); win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (LIENS.test(url) || JOURNAL.has(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // Le changement de langue recharge le jeu. Toute autre destination reste interdite.
  win.webContents.on('will-navigate', e => { if (e.url !== ACCUEIL) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.alt && k.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (k.type === 'keyDown' && ESSAI && k.key === 'F12') win.webContents.openDevTools(); });
  win.webContents.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit') { dialog.showErrorBox('Larsen', `The game stopped and will restart. / Le jeu s'est arrêté et va redémarrer. (${d.reason})`); win?.reload(); } }); win.loadURL(ACCUEIL);
}
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    protocol.handle('larsen', async q => { try { const u = new URL(q.url); if (u.host !== 'jeu') return new Response('', { status: 404 }); const f = inside(JEU, '.' + decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)), s = await fsp.stat(f), r = await net.fetch(pathToFileURL(f).href), h = new Headers(r.headers); h.set('content-length', String(s.size)); return new Response(r.body, { status: 200, headers: h }); } catch { return new Response('', { status: 404 }); } });
    const S = session.defaultSession; S.setSpellCheckerEnabled(false); S.setSpellCheckerLanguages([]); S.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !(/^(larsen|blob|data|devtools|file):/.test(d.url) || NET.test(d.url)) })); S.setPermissionRequestHandler((w, p, cb) => cb(['fullscreen', 'persistent-storage', 'keyboardLock', 'screen-wake-lock'].includes(p)));
    S.on('will-download', (e, it) => { const d = app.getPath('downloads'), { name, ext } = path.parse(it.getFilename()); let f = path.join(ESSAI || d, name + ext); for (let i = 2; fs.existsSync(f); i++) f = path.join(ESSAI || d, `${name} (${i})${ext}`); it.setSavePath(f); });
    await prepare(); create();
  }); app.on('window-all-closed', () => app.quit());
}

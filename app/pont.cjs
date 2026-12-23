// Seul passage entre le jeu et l'ordinateur : le dossier des morceaux, le plein écran et la mise en veille.
const { contextBridge, ipcRenderer: i } = require('electron');
contextBridge.exposeInMainWorld('__APP', { ou: () => i.invoke('dossier:ou'), liste: () => i.invoke('dossier:liste'), lire: p => i.invoke('dossier:lire', p), poser: (n, d) => i.invoke('dossier:poser', n, d), ouvrir: () => i.invoke('dossier:ouvrir'), choisir: t => i.invoke('dossier:choisir', t), surveille: f => { i.on('dossier:change', () => f()); }, ecran: () => i.send('ecran'), veille: on => i.send('veille', !!on) });

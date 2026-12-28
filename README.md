# Larsen

**English** · [Français](README.fr.md)

A free, open-source metal rhythm game for PC and phones. A furious rooster in a top hat plays lead guitar, a masked band plays along, and any song you own can become a playable track.

[![A few seconds of the opening film: the rooster on stage, raising his guitar](images/film.webp)](https://trixxlab.github.io/Larsen/#film)

### [▶ Play in your browser](https://trixxlab.github.io/Larsen/play/) · [Website](https://trixxlab.github.io/Larsen/) · [Watch the film with sound](https://trixxlab.github.io/Larsen/#film)

![The rooster playing La Comète écarlate on a five-fret highway](images/concert.jpg)

| Title screen | Battle |
|---|---|
| ![Title screen](images/title.jpg) | ![Two highways, rooster against Octo Diva](images/battle.jpg) |
| **Chart editor** | **Dressing room** |
| ![Chart editor](images/editor.jpg) | ![Dressing room](images/dressing-room.jpg) |

> **Photosensitivity warning.** The concerts contain flashes and blinking lights. Settings, Picture, "Reduce flashes and shaking" softens them.

## Play

**In your browser:** [trixxlab.github.io/Larsen/play](https://trixxlab.github.io/Larsen/play/), on a PC or a phone. Nothing to install.

**Windows:** download `Larsen-Windows.zip` from the [latest release](../../releases/latest), extract it and run `Larsen.exe`. There is nothing to install.

> **Blue "Windows protected your PC" screen?** Windows shows it for programs that carry no paid signature and that few people have downloaded yet. It does not mean a virus was found.
> - To start the game: click **More info**, then **Run anyway**.
> - To avoid the screen: before extracting, right-click the zip, choose **Properties**, tick **Unblock**, then **OK**.
> - Only download Larsen from this page. If you would rather not run the `.exe`, start the game from source, as shown below.

**From source** (any system, needs [Node.js](https://nodejs.org) 22 or later):

```
npm install
npm run dev
```

Then open the address shown. Add `-- --host` to reach it from a phone on the same Wi-Fi.

The game starts in English. The FR button on the title screen switches it to French.

### Controls

| | Frets | Strum | Fury |
|---|---|---|---|
| Keyboard | F1 to F5, or 1 to 5 | Enter | Space |
| Wired Xbox 360 guitar | fret buttons | strum bar | tilt the guitar, or Back |
| Gamepad | A B Y X LB | D-pad up or down | Select |
| Phone | tap the string when the note reaches the pick | | tap the Fury button |

Hold the fret, then strum. Notes with a white top play without strumming. Every key can be changed, a direct-keys mode plays without strumming at all, and the highway can be mirrored for left-handed players.

### Guitars

Plug a wired Xbox 360 guitar into a USB port: on Windows the game recognises it, with its whammy bar and tilt sensor. For any other guitar, use Settings, Controls, "Set up my guitar step by step".

This support follows the public documentation of the controllers and was tested with simulated guitars only. If yours misbehaves, please open an issue and say which model it is.

## What is in it

- **Twelve original songs** of 3 to 4 min 30, seven stages, four difficulties, and a highway that speeds up when the music does.
- **Battle:** pull the crowd to your side, against seven computer rivals or a second player on the same screen.
- **Signed scores:** put your name on the wall of records after a show.
- **A chart editor** for every song, built-in or imported, with undo, copy and paste, and a "Try from here" button.
- **A crowd with opinions:** fans hold up signs with your name, but play badly enough and things start flying at the stage. Both can be turned off.
- **Gig of the day:** one song and one challenge a day, with a streak, a next goal after each show and a concert poster to keep.
- **Set list** you can sort and search, with a curve that shows how intense each song gets.
- **Practice** at 50 to 100 % speed without changing the pitch, challenges, 54 achievements, eight guitarists to dress up. Unlocks are cosmetic only.
- **Timing you control:** the game can follow your timing, follow it during the song only, or never adjust.
- Stage effects such as camera moves, crowd claps and controller vibration can each be turned off.

## Your own music

[Import models and limitations](apprentissage/README.md)

"Add my music" listens to MP3, WAV, OGG, FLAC or M4A files and writes the four charts by itself, on your device. Nothing is uploaded. Only add music you have the right to use.

Under **Chart**, compare the available **Precision**, **Stage** and **Live** profiles. Precision filters stray notes. By default the fast-run lock preserves Stage attacks within 110 ms of another attack before difficulty scaling. For older automatic charts, choose **Analyse with the new model**. Manual edits take priority.

**Earlier benchmark (3.1.0).** These results cover the previous engine, evaluated on two metal songs against hand-written charts with a 45 ms tolerance.

| | Notes in the chart that are really played | Played notes found |
|---|---|---|
| Fast power metal, Normal | 85 % | |
| Fast power metal, Expert | 84 % | 72 % |
| Long instrumental, Normal | 76 % | |
| Long instrumental, Expert | 72 % | 75 % |

It does best on clear rhythm guitar, and worst where several guitars, bass and keys share the lead, or when there is no guitar at all. When you want an exact chart:

- load a community chart (`.chart`, `.mid`, `.zip`, `.sng` or a whole folder) on top of your song: the game lines it up with your recording and writes any missing difficulty;
- or fix the notes yourself in the chart editor.

Charts can be exported for [Clone Hero](https://clonehero.net) and [YARG](https://yarg.in). Exported packages contain the music itself: do not share one if the music is not yours.

## Build

| Command | Result |
|---|---|
| `npm test` | Run game and audio analysis tests |
| `npm run build` | `dist/`, a static site to host anywhere |
| `npm run windows` | `dist-app/Larsen-Windows.zip`, built on the official Electron release (checksum verified) |
| `npm run site` | `_site/`, the website (`site/`) with the browser version of the game in `play/` |
| `npm run audio` | renders the twelve songs again (a few minutes, needs `ffmpeg`) |

## Code map

| Path | Role |
|---|---|
| `src/main.js` | Screens and game flow |
| `src/game.js`, `guitar.js`, `duel.js` | Rules and score, five-fret guitar, battle |
| `src/input.js`, `manette.js` | Keyboard, touch, gamepads and guitars |
| `src/analyse.js`, `ears.js`, `net.js`, `weights.js`, `gpu.js` | Listening to a song: spectra, a small neural network (165,000 weights, CPU or WebGPU), tempo, charts for each difficulty |
| `src/charts.js`, `export.js`, `editeur.js` | Community charts, export, chart editor |
| `src/stage.js`, `band.js`, `public.js`, `pancartes.js`, `themes.js`, `dragon.js`, `highway.js`, `post.js` | Stage, musicians, crowd, fan signs, sets, bone dragon, highway, image effects |
| `src/jour.js`, `affiche.js`, `hauts.js`, `palmares.js` | Gig of the day, concert poster, achievements, records |
| `src/i18n.js`, `en.js` | Languages. French is the source text, `en.js` is the English table |
| `studio/` | Song scores in text form, synthesiser, training of the listening network (`studio/train`), and `enveloppes.py`, which reads the menu music to move the speakers |
| `blender/` | Models as `.blend` files, and the Python scripts that build them |
| `app/` | Windows program |
| `site/` | Website, with a playable riff that runs on the game's own code |

Comments in the code are in French.

## Contributing

Bug reports, translations, guitar reports and pull requests are welcome. Never attach copyrighted songs or charts of commercial songs to an issue or a pull request.

## Licences

| What | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Twelve songs, charts, models, stages, cover art | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), credit "Larsen, trixxlab" |
| Three menu tracks and the opening film (`public/menu/`), with the excerpts shown here and on the website | © 2026 trixxlab, all rights reserved. Shared with the game only |
| Third-party code and fonts | [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) |

Details, and credits for the sound collections used to train the listening network, are in [LICENCE-musiques-et-modeles.txt](LICENCE-musiques-et-modeles.txt). The game was made with the help of artificial intelligence tools.

Larsen is an independent project. It is not affiliated with or endorsed by Activision (Guitar Hero), Harmonix (Rock Band), Microsoft (Xbox), Clone Hero, YARG or MetaBrainz. No commercial song or chart ships with the game.

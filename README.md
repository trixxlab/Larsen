# Larsen 3.1.1 · Precision

**English** · [Français](README.fr.md)

Play lead guitar in a metal band fronted by a rooster in a top hat. Larsen is a free, open-source rhythm game for computers and phones. Take twelve original songs on tour or turn your own MP3s into playable charts.

**[Play in your browser](https://trixxlab.github.io/Larsen/?lang=en#play) · [Download the Windows x64 ZIP · 298.5 MiB](https://github.com/trixxlab/Larsen/releases/download/v3.1.1/Larsen-Windows.zip)**

[![Coq’n’Roll plays La Comète écarlate on a five-fret highway in front of a bone dragon](site/public/media/v311/concert-en.jpg)](https://trixxlab.github.io/Larsen/?lang=en#play)

[Website](https://trixxlab.github.io/Larsen/?lang=en) · [Watch the opening film](https://trixxlab.github.io/Larsen/?lang=en#film) · [Release notes and ZIP checksum](https://github.com/trixxlab/Larsen/releases/tag/v3.1.1) · [Version history](CHANGELOG.md)

> **Photosensitivity warning.** Shows contain flashing lights. To soften them, turn on **Settings → Picture → Reduce flashes and shaking**.

## Start playing

The browser version runs on a computer or phone without installation. On Windows, extract **all** of [Larsen-Windows.zip](https://github.com/trixxlab/Larsen/releases/download/v3.1.1/Larsen-Windows.zip) and run `Larsen.exe`. The app recognises existing Larsen and Larsen 2 Windows profiles, including scores, settings and songs. The Windows app initially follows your system language, using English unless it detects French. Use **EN / FR** on the title screen to change it.

| Controller | Frets | Strum | Fury |
|---|---|---|---|
| Keyboard | F1–F5 or 1–5 | Enter | Space |
| Gamepad | A B Y X LB | D-pad up or down | Select |
| Wired Xbox 360 guitar | Fret buttons | Strum bar | Tilt or Back |
| Touchscreen | Tap the string as the note lands | Automatic | Tap Fury or enable swipe up |

Hold the fret, then strum. For a chain of white-topped notes, strum the first and change frets for the rest. You can remap the keys, play without strumming, mirror the highway for left-handed play and adjust timing assistance.

On Windows, plug a wired Xbox 360 guitar into USB. For other models, try **Settings → Controls → Set up my guitar step by step**. Guitar support, including whammy and tilt, has only been tested with simulated devices. If you have trouble, [tell us the model](https://github.com/trixxlab/Larsen/issues/new).

## What’s new in 3.1.1

**[Browse all 300 changes in the changelog](https://trixxlab.github.io/Larsen/changelog/?lang=en)**

| Four tours, three shows each | Club career |
|---|---|
| ![The High voltage tour with its three songs, difficulty and progress](site/public/media/v311/tour-en.jpg) | ![The Career tab in the Club offers ten challenges per song](site/public/media/v311/club-en.jpg) |
| **Battle against Octo Diva** | **Automatic charts** |
| ![Two note highways side by side in a battle against Octo Diva](site/public/media/v311/battle-en.jpg) | ![Automatic chart comparison for Marteau-Pilon](site/public/media/v311/precision-en.jpg) |

- **Take the band on tour.** Earn nine of the fifteen possible picks to fulfil your contract. Resume at the next show with your score and picks saved separately for each instrument and difficulty.
- **Try the Club.** Set a goal, pick a passage and mix ten arrangements with ten rules. Try a 25-second Sprint, or pass one instrument between two players. Club records stay separate from solo scores.
- **Practise the hardest ten seconds.** The results screen finds the passage where you lost the most accuracy. Loop it at 50–100% speed without changing pitch, set a target and let the tempo adapt. During a solo show, pause and choose **Practice here**.
- **Watch the band trade solos.** The guitarists anticipate fret changes, the drummer follows moving cymbals and the crowd claps on the beat. Updated instruments, lighting and note shapes make the stage and highway easier to read.
- **Hear your timing.** Choose Stage, Headphones, Phone or Night. Optional cues distinguish early and late hits. Listening to the guitar alone requires separate audio tracks.
- **Try a rematch.** Battles now handle two controllers independently. Sustains, solo bonuses and final scores also have more precise timing and scoring rules.

Choose from eight guitarists, seven stages and four difficulties. Play the daily gig, challenge seven computer rivals or a friend on the same screen, sign the record board and unlock cosmetics through 54 achievements. You can switch off camera moves, crowd effects and controller rumble independently.

## Turn your music into a chart

1. Choose **Add my music** and open an MP3, WAV, OGG, FLAC or M4A file you have the right to use. Larsen builds four difficulties on your device. Your audio stays local. Optional cover searches send the title and band name to MusicBrainz.
2. Open **Chart** and compare **Precision**, **Stage** and **Live** where available. To revisit an older automatic import, select **Analyse with the new model**. Manual edits take priority and community charts are left alone.
3. **Precision** filters stray notes. The fast-run lock is on by default. It preserves Stage attacks within 110 ms of another attack before the chart is simplified for difficulty. This can keep some unwanted notes too. When the lock changes the result, you can toggle it for that song.

Precision was trained for 100 additional passes. The [model notes](apprentissage/README.md) explain the evaluation and its limits. Overlapping instruments can still confuse the detector. In the editor, select a passage, loop it, correct notes and try the result. Undo and grid-aware paste also work on the built-in songs.

![Marteau-Pilon in the chart editor with the waveform and notes on a timing grid](site/public/media/v311/editor-en.jpg)

You can also load a community chart from a `.chart`, `.mid`, `.zip`, `.sng` or a folder. Larsen aligns it to your recording and fills in missing difficulties. Packages exported for [Clone Hero](https://clonehero.net) or [YARG](https://yarg.in) include the audio. Only share music you have permission to distribute.

## Build from source

With [Node.js](https://nodejs.org/en) 22.12 or later, run these commands from the project root.

```sh
npm ci
npm run dev
```

Open the address printed in the terminal. Use `npm run dev -- --host` to test on a phone on the same trusted Wi-Fi network.

| Command | Result |
|---|---|
| `npm test` | Run gameplay, graphics, sound and chart analysis tests |
| `npm run build` | Build the browser game in `dist/` |
| `npm run windows` | Build `dist-app/Larsen-Windows.zip` using the official Electron archive after verifying its checksum |
| `npm run site` | Build the website in `_site/` with the game in `_site/play/` |
| `npm run audio` | Render the twelve songs again with FFmpeg |

## Code map

| Path | Role |
|---|---|
| `src/main.js`, `src/game.js`, `src/guitar.js`, `src/duel.js` | Screens, scoring, five-fret guitar and battles |
| `src/input.js`, `src/manette.js` | Keyboard, touch, gamepads and guitars |
| `src/tour.js`, `src/club.js`, `src/trainer.js`, `src/reprise.js` | Tours, challenges, practice and riff selection |
| `src/analyse.js`, `src/adaptateur.js`, `src/precision.js`, `apprentissage/` | Audio analysis, Stage, Precision and training tools |
| `src/charts.js`, `src/editeur.js`, `src/export.js` | Community charts, editor and export |
| `src/stage.js`, `src/highway.js`, `src/gestes.js`, `src/danse.js`, `src/tonnerre.js` | Stage, highway, musician gestures, movement and drums |
| `src/audio.js`, `src/regie.js`, `src/bruitages.js`, `studio/` | Playback, mixer, effects, song scores and synthesiser |
| `src/jour.js`, `src/affiche.js`, `src/hauts.js`, `src/palmares.js` | Daily gig, posters, achievements and records |
| `src/i18n.js`, `src/en.js`, `site/fr.js` | Game and website translations |
| `blender/`, `public/models/` | Blender sources and scripts, game models |
| `app/`, `site/`, `tests/` | Windows app, website with a playable riff, automated tests |

## Contributing

[Report a bug](https://github.com/trixxlab/Larsen/issues/new), suggest a translation or open a pull request. Code comments are in French. Never attach copyrighted songs or charts of commercial songs to an issue or a pull request.

## Licences

| Material | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Twelve songs, charts, models, stages and cover art | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with credit to “Larsen, trixxlab” |
| Three menu tracks, opening film and its excerpts | © 2026 trixxlab, all rights reserved. Shared only with the unmodified game |
| Third-party code and fonts | [Third-party notices](THIRD-PARTY-NOTICES.txt) |

See [music, model and training credits](LICENCE-musiques-et-modeles.txt) for details. The code, music, images and models were made with the help of artificial intelligence tools.

Larsen is an independent project. It is not affiliated with or endorsed by Activision (Guitar Hero), Harmonix (Rock Band), Microsoft (Xbox), Clone Hero, YARG or MetaBrainz. No commercial recording or chart ships with the game.

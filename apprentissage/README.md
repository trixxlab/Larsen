# Import models

The game runs locally with the parameters in `src/`. Building and playing do not require Python or a training run. Run `npm ci`, then `npm test` from the project root.

- `weights.js` powers the original listening network. See the [credits](../LICENCE-musiques-et-modeles.txt).
- `general.js` and `adaptation.js` support Stage. The training splits for the Larsen catalogue are in `lots.json`.
- `controle-poids.js` powers the additional Precision filter. With fast runs locked, Stage attacks up to 110 ms apart are retained before difficulty scaling. The lock can preserve unwanted notes too.

## Training and evaluation

The scripts are research tools. To train on the bundled catalogue, install NumPy and SciPy, put FFmpeg on the path, then run these commands from the project root with fresh output directories.

```sh
python apprentissage/preparer.py ../mesures
python apprentissage/entrainer.py ../mesures ../general
python apprentissage/exporter.py ../general ../general.js
```

The adaptation and Precision experiments additionally used a private gameplay capture. The video, extracted audio, per-note labels and feature matrices are excluded. The optical measurement script depends on the geometry and timing of that capture. It needs calibration for other inputs. Reproducing those exact weights requires the original training data.

`candidats.mjs` builds examples for `precision.py`. The [training log](resultats/precision/journal.json) records the additional 100 passes and aggregate validation metrics. These measure agreement with reference attacks, not fret accuracy or performance on an unseen song. The held-out sections of the recording belong to the same song. Use independent tracks for generalisation tests.

## En français

Les paramètres sont fournis avec le jeu. Les scripts permettent de travailler sur les morceaux de Larsen. La capture privée, son audio, les repères individuels et les matrices ne sont pas publiés. Le journal des passes 101 à 200 mesure la détection des attaques sur les lots de validation. Ces résultats ne mesurent ni la justesse des frettes ni les performances sur un titre inédit.

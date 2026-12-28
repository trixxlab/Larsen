# Larsen

[English](README.md) · **Français**

Un jeu de rythme metal, libre et gratuit, pour PC et téléphone. Un coq furieux en haut-de-forme tient la guitare, un groupe masqué l'accompagne, et n'importe quel morceau que tu possèdes peut devenir jouable.

[![Quelques secondes du film d'ouverture : le coq sur scène lève sa guitare](images/film.webp)](https://trixxlab.github.io/Larsen/#film)

### [▶ Jouer dans le navigateur](https://trixxlab.github.io/Larsen/play/) · [Site](https://trixxlab.github.io/Larsen/) · [Voir le film avec le son](https://trixxlab.github.io/Larsen/#film)

![Le coq joue La Comète écarlate sur un manche à cinq frettes](images/concert.jpg)

| Accueil | Battle |
|---|---|
| ![Écran d'accueil](images/title.jpg) | ![Deux manches, le coq contre Pieuvra Diva](images/battle.jpg) |
| **Éditeur de partition** | **Loge** |
| ![Éditeur de partition](images/editor.jpg) | ![Loge](images/dressing-room.jpg) |

> **Attention, lumières vives.** Les concerts contiennent des flashs et des lumières clignotantes. Réglages, Image, « Réduire les flashs et les secousses » les adoucit.

## Jouer

**Dans le navigateur :** [trixxlab.github.io/Larsen/play](https://trixxlab.github.io/Larsen/play/), sur PC ou téléphone. Rien à installer.

**Windows :** télécharge `Larsen-Windows.zip` dans la [dernière version](../../releases/latest), extrais-le et lance `Larsen.exe`. Rien à installer.

> **Un écran bleu « Windows a protégé votre ordinateur » ?** Windows l'affiche pour les programmes sans signature payante et encore peu téléchargés. Cela ne veut pas dire qu'un virus a été trouvé.
> - Pour lancer le jeu : clique sur **Informations complémentaires**, puis **Exécuter quand même**.
> - Pour éviter cet écran : avant d'extraire, clic droit sur le zip, **Propriétés**, coche **Débloquer**, puis **OK**.
> - Ne télécharge Larsen que depuis cette page. Si tu préfères ne pas lancer le `.exe`, démarre le jeu depuis le code, comme expliqué plus bas.

**Depuis le code** (tout système, avec [Node.js](https://nodejs.org) 22 ou plus) :

```
npm install
npm run dev
```

Ouvre ensuite l'adresse affichée. Ajoute `-- --host` pour y accéder depuis un téléphone sur le même Wi-Fi.

Le jeu démarre en anglais. Le bouton FR de l'accueil le passe en français.

### Commandes

| | Frettes | Gratter | Fureur |
|---|---|---|---|
| Clavier | F1 à F5, ou 1 à 5 | Entrée | Espace |
| Guitare Xbox 360 filaire | boutons du manche | barre de grattage | lever le manche, ou Back |
| Manette | A B Y X LB | croix haut ou bas | Select |
| Téléphone | toucher la corde quand la note atteint le médiator | | toucher le bouton Fureur |

Tiens la frette, puis gratte. Les notes à dessus blanc passent sans gratter. Toutes les touches se changent, un mode « touches directes » se joue sans gratter du tout, et le manche s'inverse pour les gauchers.

### Guitares

Branche une guitare Xbox 360 filaire en USB : sous Windows, le jeu la reconnaît, avec son vibrato et son capteur d'inclinaison. Pour une autre guitare, passe par Réglages, Commandes, « Régler ma guitare pas à pas ».

Cette prise en charge suit la documentation publique des manettes et n'a été testée qu'avec des guitares simulées. Si la tienne se comporte mal, ouvre un ticket en donnant son modèle.

## Ce qu'il y a dedans

- **Douze morceaux originaux** de 3 à 4 min 30, sept décors, quatre difficultés, et une piste qui accélère quand la musique accélère.
- **Battle :** tire la foule de ton côté, contre sept rivaux ou un deuxième joueur sur le même écran.
- **Scores signés :** inscris ton nom au mur des records après un concert.
- **Un éditeur de partition** pour tous les morceaux, livrés ou importés, avec annuler, copier-coller et « Essayer d'ici ».
- **Un public qui a des avis :** il brandit des pancartes à ton nom, mais joue assez mal et des objets volent vers la scène. Les deux se coupent.
- **Concert du jour :** un morceau et un défi par jour, avec une série à tenir, un prochain objectif après chaque concert et une affiche à garder.
- **Un programme** qui se trie et se fouille, avec une courbe qui montre l'intensité de chaque morceau.
- **Répétition** de 50 à 100 % de la vitesse sans changer la hauteur, défis, 54 hauts faits, huit guitaristes à habiller. Tout ce qui se débloque est cosmétique.
- **Un calage que tu maîtrises :** le jeu peut suivre ton retard, le suivre pendant le morceau seulement, ou ne jamais s'ajuster.
- Les effets de scène, comme les mouvements de caméra, les mains du public ou les vibrations, se coupent un par un.

## Ta musique

[Méthode et limites des modèles](apprentissage/README.md)

« Ajouter ma musique » écoute des fichiers MP3, WAV, OGG, FLAC ou M4A et écrit seul les quatre partitions, sur ton appareil. Rien n'est envoyé. N'ajoute que des musiques que tu as le droit d'utiliser.

Dans **Partition**, compare les profils **Précision**, **Scène** et **Live** disponibles. Précision filtre les notes parasites. Le verrou des rafales préserve par défaut les attaques que Scène place à 110 ms ou moins d’une autre, avant simplification par difficulté. Pour un ancien import automatique, choisis **Analyser avec le nouveau modèle**. Les corrections manuelles restent prioritaires.

**Mesures de la version 3.1.0.** Ces résultats concernent le moteur précédent, évalué sur deux titres de metal avec des partitions manuelles et une tolérance de 45 ms.

| | Notes écrites réellement jouées | Notes jouées retrouvées |
|---|---|---|
| Power metal rapide, Normal | 85 % | |
| Power metal rapide, Expert | 84 % | 72 % |
| Long instrumental, Normal | 76 % | |
| Long instrumental, Expert | 72 % | 75 % |

Il réussit le mieux les guitares rythmiques nettes, et le moins bien les passages où plusieurs guitares, une basse et des claviers se partagent la mélodie, ou les morceaux sans guitare. Pour une partition exacte :

- charge une partition de la communauté (`.chart`, `.mid`, `.zip`, `.sng` ou un dossier entier) sur ton morceau : le jeu la recale sur ton enregistrement et écrit les difficultés absentes ;
- ou corrige les notes toi-même dans l'éditeur.

Les partitions s'exportent vers [Clone Hero](https://clonehero.net) et [YARG](https://yarg.in). Un paquet exporté contient la musique elle-même : ne le partage pas si elle n'est pas à toi.

## Fabriquer le jeu

| Commande | Résultat |
|---|---|
| `npm test` | Exécuter les tests du jeu et de l’analyse musicale |
| `npm run build` | `dist/`, un site statique à héberger où tu veux |
| `npm run windows` | `dist-app/Larsen-Windows.zip`, à partir de la version officielle d'Electron (empreinte vérifiée) |
| `npm run site` | `_site/`, le site (`site/`) avec la version navigateur du jeu dans `play/` |
| `npm run audio` | rejoue les douze morceaux (quelques minutes, avec `ffmpeg`) |

Le plan du code est dans le [README anglais](README.md#code-map).

## Participer

Bugs, traductions, retours sur les guitares et contributions sont les bienvenus. Ne joins jamais de musique protégée ni de partition d'un titre du commerce.

## Licences

| Quoi | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Douze morceaux, partitions, modèles, décors, pochettes | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), en citant « Larsen, trixxlab » |
| Trois musiques du menu et film d'ouverture (`public/menu/`) | © 2026 trixxlab, tous droits réservés. Partagés avec le jeu uniquement |
| Code et polices d'autres auteurs | [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) |

Le détail, et les crédits des recueils de sons qui ont servi à entraîner l'oreille, sont dans [LICENCE-musiques-et-modeles.txt](LICENCE-musiques-et-modeles.txt). Le jeu a été réalisé avec l'aide d'outils d'intelligence artificielle.

Larsen est un projet indépendant, ni affilié à, ni approuvé par Activision (Guitar Hero), Harmonix (Rock Band), Microsoft (Xbox), Clone Hero, YARG ou MetaBrainz. Aucun titre ni aucune partition du commerce n'est livré avec le jeu.

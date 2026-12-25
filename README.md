# Snake, 100 tours plus tard

J'ai donné à Claude un petit jeu de snake de 78 lignes, et je lui ai demandé 100 fois de l'améliorer. Voici les 100 versions, telles qu'il les a écrites. Et le même jeu, refait avec cinq notes précises.

🎮 **Jouer dans le navigateur :** https://coquelicode.github.io/snake-100-tours/

▶️ La vidéo, sur la chaîne [Coquelicode](https://www.youtube.com/@coquelicode) : J'ai demandé à Claude d'améliorer ce Snake 100 fois !

| [![Le départ](images/depart.jpg)](https://coquelicode.github.io/snake-100-tours/jouer.html?depart) | [![Le tour 100](images/tour-100.jpg)](https://coquelicode.github.io/snake-100-tours/jouer.html?tour=100) | [![Les cinq notes](images/cinq-notes.jpg)](https://coquelicode.github.io/snake-100-tours/jouer.html?note=5) |
|---|---|---|
| **Le départ** · 78 lignes | **Le tour 100** · 23 569 lignes | **Les cinq notes** · 841 lignes |

## L'expérience

- Chaque tour commence dans une **nouvelle session** de Claude Code. Claude ne voit que le fichier du jeu.
- Il peut lire et écrire des fichiers, mais il **ne peut pas lancer le jeu**.
- Modèle : Opus 5.6, effort moyen. Décembre 2026.

| | Les 100 tours | Les cinq notes |
|---|---|---|
| Lignes de code | 78 → 23 569 | 78 → 841 |
| Durée | 5 h 11 | 6 min 45 |
| Coût estimé, au tarif de l'API | 157,27 $ (≈ 147 €) | 1,77 $ (≈ 1,65 €) |

Le coût est l'estimation donnée par Claude Code à chaque tour. Avec un abonnement, on ne paie rien de plus. Conversion au taux de la BCE du 24 décembre 2026.

## Mes demandes

**Tours 1 à 37**

> Améliore ce jeu de snake.

**Tours 38 à 100**

> Regarde d'abord le jeu, puis innove. Pense à l'expérience du joueur et sors des sentiers battus. Fais un seul changement audacieux qui améliore le jeu ou son apparence, pas une petite retouche. Utilise tous les outils dont tu disposes. Tu dois livrer un changement à chaque fois.

**Les cinq notes**

1. Transforme ce snake en version moderne du serpent des vieux téléphones. Garde l'esprit pixel, mais avec une palette de nuit chaleureuse : fond bleu nuit, serpent ambre, nourriture corail. Le serpent ne doit pas sauter de case en case : il avance de façon fluide. Son corps est segmenté et on distingue bien la tête. Le jeu occupe tout l'écran du téléphone, avec en bas une grande zone de direction facile à utiliser au pouce.
2. Ajoute deux passages sur le plateau : le serpent qui entre par l'un ressort par l'autre. Toutes les 10 bouchées, un nouveau bloc obstacle tombe sur le plateau, pour que le jeu devienne difficile petit à petit. Un obstacle ne doit jamais tomber juste devant le serpent.
3. De temps en temps, une nourriture dorée apparaît pendant 5 secondes. Le serpent qui la mange ralentit pendant 3 secondes et gagne trois fois plus de points. Le temps restant s'affiche sous forme d'un petit anneau autour d'elle.
4. Renforce les sensations de jeu : quand le serpent mange, il brille un court instant et on entend un bip bref. Quand il meurt, l'écran tremble une demi-seconde et le serpent se disperse en morceaux. N'ajoute aucun autre effet : l'écran doit rester lisible à tout moment.
5. Enregistre le meilleur score dans le navigateur. À la fin de la partie, affiche un seul écran avec le score, le meilleur score et un gros bouton « Rejouer ». N'ajoute ni menu, ni réglages, ni boutique : une simple pression doit suffire pour relancer le jeu.

## À savoir

- Des tours 86 à 91, le jeu se fige quand on perd : c'est le bug raconté dans la vidéo. Claude l'a corrigé lui-même au tour 92.
- Les derniers tours sont lourds. Un ordinateur récent est préférable.
- Certaines versions parlent et jouent de la musique. Baissez le son avant de commencer.

## Dans ce dépôt

| Dossier | Contenu |
|---|---|
| `depart/` | Le jeu de départ |
| `jeux/` | Les 100 versions, de `001.html` à `100.html` (`000.html` est le jeu de départ) |
| `cinq-notes/` | Le jeu après chacune des cinq notes |
| `donnees/` | Pour chaque tour : le nombre de lignes, la durée, le coût et la réponse complète de Claude |
| `scripts/` | Les deux scripts de l'expérience, avec leurs commentaires en français |

Pour jouer sans Internet, cliquez sur « Code », puis « Download ZIP », et ouvrez `index.html`.

## Refaire l'expérience

Il faut [Node.js](https://nodejs.org) (version 20.11 ou plus) et Claude Code, avec un compte connecté.

```
node scripts/tours.mjs 10       # les 10 premiers tours
node scripts/cinq-notes.mjs     # les cinq notes
```

Attention : 100 tours consomment beaucoup. Même avec un abonnement, on atteint vite la limite d'utilisation. Relancez alors la même commande : le script reprend où il s'est arrêté.

## Licence

Le code est gratuit, sous licence MIT ([`LICENSE`](LICENSE)). Les polices Fredoka et Inter sont sous licence SIL Open Font ([`LICENSES/`](LICENSES)).

Chaîne indépendante, non affiliée à Anthropic.

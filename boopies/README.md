# Boopies

Une petite app anti-stress avec deux hamsters en peluche inséparables.

**Trois mini-jeux :**

- **Clac !** : écarte-les, puis lâche. Ils se rejoignent avec un petit clac, et chaque clac brode un motif sur la couverture. Le compteur de clacs ne s'arrête jamais.
- **Retrouvailles** : lance Caramel vers Coton, en rebondissant sur les coussins, pour les réunir. 12 niveaux.
- **Le goûter** : glisse le doigt pour déplacer les deux hamsters, et attrape les brocolis et les graines. Trois niveaux : Petite faim, Bon appétit, Grand festin.

**Collection :** 15 autres Boopies se débloquent en jouant (clacs, niveaux, en-cas) ; on en choisit deux pour Clac.

**Jouer en ligne :** https://florianvinel-cell.github.io/56-notes-beta/boopies/

## Installer sur le téléphone

- **Android (Chrome)** : ouvre le lien, puis menu ⋮ > « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
- **iPhone (Safari)** : ouvre le lien, puis bouton Partager > « Sur l'écran d'accueil ».

## Lancer en local

Dans ce dossier, lance un petit serveur :

```
python3 -m http.server
```

Puis ouvre http://localhost:8000 dans ton navigateur.

## Les fichiers

- `index.html` : la page, et l'enregistrement du mode hors ligne.
- `style.css` : l'habillage (tissu, étiquettes cousues).
- `js/` : le jeu. `core.js` (boucle, écran, saisie), `boopie.js` (dessin et aimant), `games/` (les trois jeux), et le reste.
- `fonts/` : la police Grandstander.
- `vendor/` : le moteur Kontra.js.
- `icones/` : les icônes de l'app.
- `manifest.webmanifest` et `sw.js` : installation et mode hors ligne.
- `tests/` : des tests automatiques.

## Crédits

- [Kontra.js](https://github.com/straker/kontra), licence MIT (voir `vendor/LICENSE`).
- Police Grandstander, licence SIL OFL 1.1 (voir `fonts/LICENSE-Grandstander`).

# Site Space Labs

Depuis la racine du dépôt, exécuter `node website/site.mjs` avec Node.js 24 et Python 3.
La génération crée un ZIP par présentation avec la bibliothèque standard de Python.
Le bouton **Exporter** télécharge ce dossier autonome. Extraire le ZIP puis ouvrir `index.html`.
Ouvrir `exports/index.html` ou copier tout le dossier `exports` sur une clé USB.
La génération complète le modèle `website/site/index.html`.

## Ajouter une présentation

Suivre [le guide](../presentations/README.md) et ajouter un fichier
`fiche.json` dans le dossier de la présentation, sur le modèle de
[la première fiche](../presentations/astronautes/fiche.json).
Le champ `image` désigne un fichier dans le sous-dossier `images` de la présentation exportée.

## Polices de caractères

Les polices Inter, Montserrat et Audiowide sont fournies avec leurs licences OFL dans `site/`.

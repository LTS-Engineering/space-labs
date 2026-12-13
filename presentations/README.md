# Présentations

Chaque présentation se trouve dans son propre dossier sous `presentations/`. Le Markdown sert à modifier les textes. Le HTML statique conserve la navigation, la carte interactive, les vidéos et le son pendant la projection hors ligne.

## Exporter pour projeter hors ligne

Depuis la racine du dépôt, avec Node.js 20 ou plus récent :

```sh
node exporter.mjs astronautes
```

Ouvrir `exports/astronautes/index.html` dans un navigateur. Pour utiliser une clé USB ou un autre ordinateur, copier le dossier `exports/astronautes/` entier. L’ordinateur de projection a seulement besoin d’un navigateur. La commande remplace l’export précédent.

## Ajouter une présentation

Créer un dossier `presentations/<nom>` avec un nom court en minuscules, par exemple `volcans`. Ce dossier contient ses propres sources, images, médias et un fichier `generer.mjs`. Le générateur reçoit un dossier de sortie et y écrit un `index.html` et les fichiers nécessaires à la projection. Le dossier [astronautes](astronautes/) sert d’exemple.

```sh
node exporter.mjs volcans
```

## Réutilisation dans l’enseignement

Le contenu pédagogique original est sous **CC BY 4.0** et le code sous **MIT**. Les notices accompagnent chaque export. Les médias tiers gardent leurs propres conditions. [Licences du dépôt](../LICENCES.md) · [Crédits des médias du diaporama](astronautes/LISEZ-MOI.md#origine-des-médias)

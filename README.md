# Présentations

Chaque présentation se trouve dans son propre dossier sous `presentations/`. Le dépôt contient les sources modifiables et les médias nécessaires à la projection. Git conserve les fichiers directement.

Le format est le Markdown pour les sources et le HTML statique pour la projection hors ligne et l’hébergement. Le HTML garde la navigation, la carte interactive, les vidéos et le son.

## Réutilisation dans l’enseignement

Le contenu pédagogique original est sous **CC BY 4.0** et le code sous **MIT**. Les deux notices accompagnent chaque export. Les médias tiers gardent leurs propres conditions, indiquées dans le guide de chaque présentation. Voir [les licences](LICENCES.md).

## Exporter pour projeter hors ligne

Depuis la racine du dépôt, avec Node.js 20 ou plus récent :

```sh
node exporter.mjs astronautes
```

Ouvrir `exports/astronautes/index.html` dans un navigateur. Pour utiliser une clé USB ou un autre ordinateur, copier le dossier `exports/astronautes` entier. L’ordinateur de projection a seulement besoin d’un navigateur. L’export remplace la version générée précédente dans `exports/`.

## Ajouter une présentation

Créer un dossier `presentations/<nom>` avec un nom court en minuscules, par exemple `volcans`. Ce dossier contient ses propres sources, images, médias et un fichier `generer.mjs`. Le générateur reçoit un dossier de sortie et doit y écrire un `index.html` ainsi que les fichiers dont la page a besoin. Le dossier `presentations/astronautes` sert d’exemple.

```sh
node exporter.mjs volcans
```

## Ajouter un lien depuis lts-dev

Placer le contenu du dossier exporté sur un hébergement statique en conservant les chemins relatifs. Par exemple, si le dossier est servi dans `/presentations/astronautes/`, le lien depuis lts-dev peut pointer vers `/presentations/astronautes/index.html` sur le même site, ou vers l’URL complète si l’hébergement est ailleurs. Le même export fonctionne dans un navigateur depuis un fichier local et sous une URL.

Les crédits de chaque présentation accompagnent son export. Pour préparer la mise en ligne d’« Un jour chez les astronautes », voir les [conditions et sources des médias](presentations/astronautes/LISEZ-MOI.md#origine-des-médias). Les droits de republication des visuels issus du PowerPoint d’origine restent à vérifier.

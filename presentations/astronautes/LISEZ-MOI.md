# Un jour chez les astronautes

## Projeter hors ligne

1. Ouvrir `index.html` dans Edge, Chrome ou Firefox. Les dossiers `images` et `medias` doivent rester à côté du fichier.
2. Utiliser les flèches ← et → du clavier pour avancer. **F** bascule le plein écran. **N** affiche ou masque les notes sur l’écran de projection. Cliquer sur ▶ dans chaque vidéo pour la lancer.
3. Sur « Les astronautes », cliquer sur la bulle « Les pays de l’ISS ». Choisir un drapeau pour voir les portraits et le nombre de visiteurs du pays. Les flèches permettent de feuilleter les portraits des pays les plus représentés. La touche **Échap** referme la carte.

Pour imprimer les diapositives ou en faire un PDF, utiliser **Ctrl+P** dans le navigateur. Les affiches des vidéos servent d’illustrations sur papier.

## Modifier le diaporama

Dans le dépôt Git, `presentations/astronautes/astronautes.md` est le fichier source. Un titre `##` commence une diapositive, `![Description](images/fichier.jpg)` ajoute une image et un commentaire `<!-- Notes: … -->` contient les notes de présentation. Les balises vidéo pointent vers des fichiers locaux remplaçables.

Pour mettre à jour le diaporama après une modification, lancer `node exporter.mjs astronautes` depuis la racine du dépôt. Le navigateur ouvre directement le HTML exporté.

Le commentaire `<!-- Moment: … -->` indique le repère à éclairer sur la frise. Les valeurs sont `départ`, `matin`, `midi`, `après-midi` et `soir`. Les pictogrammes de la frise sont définis dans `projection.css`.

Le commentaire `<!-- Trombinoscope -->` ajoute la carte qui ouvre le registre de `visiteurs-iss.json`. Ce fichier contient les noms, pays, portraits et crédits. Après toute modification du registre, relancer l’export.

## Origine des médias

Les textes et activités originaux sont sous **CC BY 4.0**. Voir `LICENCES.md` dans le dépôt ou à côté du HTML exporté. Les conditions ci-dessous s’appliquent aux éléments tiers.

| Diapositive | Fichier local et source | Lien du PowerPoint |
|---|---|---|
| 5 · Visite | `visite.mp4` · Sunita Williams, Kevin Ford et NASA. [Visite de Harmony, Tranquility et Unity, via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Suni_Williams_Space_Station_Tour_-_Harmony,_Tranquility,_Unity.webm) | [Montage de Wisdom Land](https://www.youtube.com/watch?v=nQrmEba2HzQ) |
| 7 · Repas | `repas.mp4` · Chris Hadfield prépare son repas à bord. [Agence spatiale canadienne et NASA](https://www.asc-csa.gc.ca/fra/multimedia/recherche/video/17836) | [Chris Hadfield et Traci Des Jardins préparent un burrito, à partir de 5 min 43 s](https://www.youtube.com/watch?v=f8-UKqGZ_hs&t=343s) |
| 8 · Sortie | `sortie.mp4` · Première sortie de David Saint-Jacques. [Agence spatiale canadienne et NASA](https://www.asc-csa.gc.ca/fra/multimedia/recherche/video/18293) | [Reportage de France 24 sur la sortie de Thomas Pesquet](https://www.youtube.com/watch?v=iYJNPSsBfeo) |
| 9 · Coucher | `sommeil.mp4` · Extrait de la vidéo originale. [Agence spatiale canadienne et NASA](https://www.asc-csa.gc.ca/fra/multimedia/recherche/video/18315) | [Dormir dans l’espace](https://www.youtube.com/watch?v=VSlgwl58nRs) |
| 10 · Bonne nuit | `ambiance.mp3` · Bruit de fond du laboratoire américain, enregistré par Chris Hadfield. [Aperçu public sous CC0, Freesound](https://freesound.org/people/ColChrisHadfield/sounds/172547/) | [Bruit d’ambiance en boucle](https://www.youtube.com/watch?v=SzSkCCs34MU) |

- **Visuels d’origine.** Les fichiers `images/image*` ont été repris du PowerPoint fourni. L’identité de leurs ayants droit et leurs conditions de republication restent à vérifier avant de les inclure dans un export public.
- **Extraits et affiches.** Les vidéos ont été raccourcies et les affiches sont des images tirées de ces extraits. La visite de Sunita Williams est indiquée comme relevant du domaine public aux États-Unis. Pour le repas, la sortie et le coucher, l’Agence spatiale canadienne prévoit un droit de reproduction pédagogique sous conditions pour ses contenus. Les droits éventuels de tiers et les conditions propres à une republication restent applicables. [Règles de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) · [Droits de reproduction de l’Agence spatiale canadienne](https://www.asc-csa.gc.ca/fra/avis.asp)
- **Trombinoscope.** Les 298 entrées, classées par le pays sous lequel la NASA compte chaque personne, suivent le [registre des visiteurs de l’ISS](https://www.nasa.gov/international-space-station/space-station-visitors-by-country/) au 1er octobre 2026. Les portraits affichés dans des cadres sont recadrés à l’écran. Le fichier `visiteurs-iss.json` conserve les crédits, les licences et les liens vers les fichiers sources, notamment pour les images sous CC BY-SA. Les drapeaux et la carte sont indiqués comme relevant du domaine public par leurs sources. [Licence des drapeaux, Flagpedia](https://flagpedia.net/about#license) · [Carte du monde, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:BlankMap_World_simple.svg)

## Pistes pour la classe

- **Durée.** Prévoir 10 à 12 minutes, échanges compris. Pour les plus petits, garder le décollage, la visite, le repas et le coucher. La sortie peut servir de prolongement.
- **Observation.** Donner la question avant de lancer chaque vidéo et laisser quelques secondes après pour répondre. Un geste ou un détail montré du doigt compte comme une réponse.
- **Repas.** Garder ton idée de classement pour une activité avec des objets ou des images d’aliments. Pendant le diaporama, l’expérience mentale de la miette qui flotte suffit.
- **Retour au calme.** Faire écouter l’enregistrement sur « Bonne nuit, les astronautes ! ». Sur la diapositive de conclusion, faire mimer ou remettre dans l’ordre trois moments de la journée.

# Site Space Labs

Depuis la racine du dépôt, exécuter `node website/site.mjs` avec Node.js 24.
Ouvrir `exports/index.html` ou copier tout le dossier `exports` sur une clé USB.
La génération complète le modèle `website/site/index.html`.

## Ajouter une présentation

Suivre [le guide](../presentations/README.md) et ajouter un fichier
`fiche.json` dans le dossier de la présentation, sur le modèle de
[la première fiche](../presentations/astronautes/fiche.json).
Le champ `image` désigne un fichier dans le sous-dossier `images` de la présentation exportée.

## Déploiement sur IONOS

Dans IONOS, associer `edu.lts-dev.org` à un dossier existant dédié, distinct du site principal.
Vérifier les droits de diffusion des médias avant d’activer la publication.

Dans GitHub, ouvrir **Settings → Environments → education** et renseigner les secrets suivants.
Les secrets d’organisation déjà accessibles à ce dépôt peuvent aussi être utilisés.

| Secret | Valeur |
| --- | --- |
| `IONOS_SFTP_HOST` | Nom du serveur SFTP IONOS |
| `IONOS_SFTP_USERNAME` | Utilisateur SFTP |
| `IONOS_SFTP_PASSWORD` | Mot de passe du compte |
| `IONOS_SFTP_KNOWN_HOSTS` | Entrée OpenSSH vérifiée pour cet hôte, comme sur le site principal |
| `IONOS_REMOTE_PATH` | Chemin absolu ou relatif du dossier dédié vu depuis SFTP, par exemple `/htdocs/edu` |

Le [workflow](../.github/workflows/deploy.yml) se lance à chaque push sur `main`
ou depuis **Actions → Déployer Space Labs → Run workflow** sur `main`.
Il vérifie le dossier SFTP en déposant un fichier temporaire, en contrôlant son contenu sur https://edu.lts-dev.org/ puis en le retirant. Si ce test échoue, il contrôle aussi le dossier de connexion SFTP. Dans les deux cas, le fichier doit être introuvable sur le site principal. Il publie ensuite les ressources, les présentations du catalogue et enfin l’accueil.
Les fichiers homonymes sont remplacés. Aucune suppression distante n’est effectuée.
Pour retirer une ancienne présentation du serveur, supprimer son dossier séparément.

Les polices Inter, Montserrat et Audiowide sont fournies avec leurs licences OFL dans `site/`.

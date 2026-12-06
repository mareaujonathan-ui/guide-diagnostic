# Guide de diagnostic

Application de **diagnostic assisté** : immatriculation ou VIN → effet client → codes défauts → contrôles guidés avec saisie obligatoire des mesures, comparaison aux valeurs constructeur, compte rendu, et pannes déjà rencontrées sur le même moteur. Guidage, en mode **Apprenti** (explications, valeur attendue cachée tant que la mesure n'est pas notée) ou **Atelier** (tout affiché directement).

> **Avant toute modification (pour toutes les conversations Claude qui travaillent sur ce guide)** : repartir de la dernière version en ligne sur GitHub (récupérer `data.js`, `app.js`, `index.html`, `sw.js` depuis le dépôt), ne jamais republier une ancienne copie, et augmenter le numéro de cache dans `sw.js` à chaque publication. Les valeurs de véhicules (`VALEURS_DEFAUT`) doivent indiquer leur source (ServiceBox, Dialogys, Autodata, relevé formateur).

## Contenu
| Fichier | Rôle |
|---|---|
| `index.html` | L'application |
| `config.js` | Adresse de la feuille Google (à remplir après l'installation Google) |
| `dtc.js` | Codes défauts : génériques (SAE J2012), type de défaut (ISO 14229), codes constructeur relevés |
| `app.js` | Fonctionnement de l'application |
| `data.js` | Les guides (7 symptômes) : questions, mesures, valeurs indicatives, conclusions. À modifier pour ajouter ou corriger un guide |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Installation sur téléphone / écran tactile et fonctionnement hors connexion |
| `Code.gs` | Partie Google (historique des diagnostics + valeurs constructeur partagées) |

## 1. Mise en ligne sur GitHub
1. Créer un dépôt (ex. `guide-diagnostic`) et y déposer tous les fichiers sauf `Code.gs` (« Add file → Upload files »).
2. Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)` → Save.
3. Au bout d'une minute, l'adresse `https://<ton-compte>.github.io/guide-diagnostic/` fonctionne.
4. Sur Android (Chrome) : menu ⋮ → « Ajouter à l'écran d'accueil » / « Installer l'application ».

## 2. Partie Google
1. Créer une feuille Google (compte CCI), puis Extensions → Apps Script, coller `Code.gs`.
2. Changer `CODE_PAR_DEFAUT` (code administrateur), enregistrer, exécuter `initialiser` et autoriser.
3. Déployer → Nouveau déploiement → Application Web : exécuter en tant que **Moi**, accès **Tout le monde**.
4. Copier l'adresse `…/exec` dans `config.js` sur GitHub (tous les appareils la reçoivent).

Un mail est envoyé au propriétaire de la feuille à chaque diagnostic enregistré.

Onglets créés : **Diagnostics** (chaque diagnostic enregistré), **Valeurs** (valeurs constructeur par véhicule), **Vehicules** (liste des véhicules de l'atelier).

## 3. Valeurs constructeur
Onglet « Valeurs » de l'appli (code administrateur) : pour chaque véhicule, saisir la valeur relevée dans ServiceBox, Dialogys ou Autodata. Elle s'affiche alors **en vert** dans le guide pour ce véhicule ; sinon c'est la valeur indicative générale **en orange** (proposition, à confirmer).

## Mise à jour
Après modification d'un fichier, changer `guide-diag-v1` en `v2` dans `sw.js` pour que les appareils récupèrent la nouvelle version.

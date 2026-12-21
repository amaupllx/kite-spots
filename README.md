# KiteSpots 🪁

Application web locale (React + TypeScript + Vite) pour savoir, depuis ton adresse en Suisse,
quels spots de kite sont praticables pour chaque jour des 7 prochains jours.

## Fonctionnalités

- **Profil utilisateur** (stocké dans le navigateur) : poids, niveau, type de planche, liste des
  ailes possédées, temps de trajet max, adresse de départ (géocodée).
- **Sélection du jour** (aujourd'hui → J+6) et **rayon** optionnel autour de l'adresse.
- **Mode Semaine / Période** : choisis toute la semaine ou un intervalle de jours, l'app
  classe les **meilleures sessions de 3 h** (une par spot et par jour) tous spots confondus.
- **Interface bilingue FR / EN** (bouton en haut à droite, choix mémorisé).
- **Temps de trajet** en voiture vers chaque spot (OSRM), filtrés par le trajet max.
- **Option transports publics** : pour la session choisie, correspondances arrivant au spot
  entre 1 h 30 et 30 min avant le début (marche comprise), avec le détail des trains / bus
  et le tracé sur la carte.
- **Note /5** par spot et par heure : force du vent, direction vs orientation du spot,
  rafales, pluie, orage, niveau requis.
- **Taille d'aile conseillée** choisie **uniquement parmi tes ailes** (règle poids × k / vent,
  k selon la planche), avec indication idéale / surtoilé / sous-toilé.
- **Détail horaire (heures de jour uniquement)** : vent moyen, rafales, direction, aile,
  température de l'air, probabilité et cumul de pluie.
- **Plusieurs zones de navigation**, au choix dans le profil (et via le nom de zone sous le
  titre) : **Suisse romande**, **Île d'Yeu** (Ker Châlon, Grande Conche, plage des Vieilles) et
  **baie de Dakhla** (lagune PK25, Speed Spot, Dune Blanche, Lassarga, Oum Labouir). Chaque zone
  a son fuseau horaire et sa propre cascade de modèles : AROME HD → ICON-EU → ECMWF à Yeu,
  ECMWF (second avis GFS) à Dakhla. Hors de la zone de ton adresse, les trajets partent d'un
  logement type (Port-Joinville, Dakhla ville) ; les transports publics restent réservés à la
  Suisse. Eau des spots en mer : modèle marin d'Open-Meteo. Les coordonnées des nouveaux spots
  sont approximatives : vérifie la réglementation locale (à Yeu, kite autorisé en juillet–août
  uniquement à la Grande Conche).
- **Indicateur de fiabilité** : chaque heure compare le modèle principal à un second avis
  (AROME jusqu'à ~48 h, puis ECMWF). Pastille verte / orange / rouge selon l'écart de vent
  (≤ 3 nds ou 20 %) et de direction (≤ 30°), et résumé « Modèles d'accord / en désaccord »
  sur la carte du spot. Au-delà de 5 jours, un seul modèle : pas de pastille.
- **Température de l'eau** : simulations Alplakes (Eawag) pour les lacs couverts,
  sinon estimation saisonnière.
- **Étoiles Windguru** (0 à 3) à côté de la note : badge moyen sur la session et colonne WG
  dans le tableau horaire. Les **seuils d'étoiles du spot** (limit1/2/3) viennent de l'API
  interne de Windguru (non documentée, usage personnel en local, cache 24 h), mais elles sont
  calculées sur le **vent de notre cascade de modèles** (ICON-CH1 → ICON-CH2 → ECMWF) et non
  plus sur GFS 13 km. Identifiants dans `src/data/spots.ts` (`windguru`).
- **Spots favoris** et carte interactive (Leaflet / OpenStreetMap) : le spot sélectionné passe
  en rouge et l'itinéraire routier depuis ton adresse est tracé.

## Widget iPhone (Scriptable)

`widget/kitespots.js` affiche sur l'écran d'accueil (ou l'écran verrouillé) les **meilleures
sessions des 3 prochains jours** dans ta zone, avec la même note que l'app : spot, jour, créneau,
vent et direction, aile conseillée et pastille d'accord des modèles. Toucher une session ouvre
l'app directement sur ce spot et ce jour.

1. Installe l'app gratuite **Scriptable** (App Store).
2. Crée un nouveau script, colle le contenu de `widget/kitespots.js` et adapte `CONFIG` en haut
   (poids, planche, niveau, ailes, zone par défaut).
3. Ajoute un widget Scriptable sur l'écran d'accueil (petit, moyen ou grand) ou sur l'écran
   verrouillé, choisis ce script et, si tu veux, un **paramètre** :
   - `yeu`, `dakhla` ou `suisse` pour la zone ;
   - `suisse:yvonand,cheyres` pour ne suivre que certains spots (identifiants dans
     `src/data/regions.ts` et `src/data/spots.ts`).

La liste des spots est lue sur le site (`spots.json`, généré au build), donc le widget suit
automatiquement les spots ajoutés dans l'app. Rafraîchissement environ toutes les heures (iOS
décide du moment exact) ; en cas de coupure réseau, les dernières données sont réutilisées.

## Lancer en local

Prérequis : Node.js ≥ 20.

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:5173.

> Le serveur de dev Vite sert aussi de proxy pour OSRM, Nominatim et Alplakes
> (ces APIs ne renvoient pas toutes les en-têtes CORS). `npm run build` produit un
> build statique, mais il faudra alors un proxy équivalent devant.

## Version en ligne (GitHub Pages)

Chaque `git push` sur `main` déploie automatiquement le site sur
https://amaupllx.github.io/kite-spots/ (workflow `.github/workflows/deploy.yml`).

GitHub Pages ne sert que des fichiers statiques, sans le relais de `npm run dev` :
la version en ligne appelle OSRM et Nominatim directement, affiche une **estimation
saisonnière** de la température de l'eau (Alplakes refuse les appels directs) et
**n'affiche pas les étoiles Windguru**. En local (`npm run dev`), tout est disponible.
Le profil et les favoris restent stockés dans le navigateur de chaque visiteur.

## Sources de données (gratuites, sans clé)

| Donnée | Source |
| --- | --- |
| Vent, rafales | [Open-Meteo](https://open-meteo.com) : cascade MétéoSuisse ICON-CH1 (1 km, ≈ 0–33 h) → ICON-CH2 (2 km, ≈ 5 j) → ECMWF IFS (9 km) ; second avis Météo-France AROME HD (1,3 km, ≈ 48 h) puis ECMWF |
| Température, pluie, lever/coucher du soleil | [Open-Meteo](https://open-meteo.com) (choix automatique du meilleur modèle) |
| Température de l'eau | [Alplakes](https://www.alplakes.eawag.ch) – Eawag (lacs suisses), [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) (mer) |
| Temps de trajet | [OSRM](https://project-osrm.org) (serveur de démo public) |
| Horaires transports publics | [transport.opendata.ch](https://transport.opendata.ch) |
| Seuils des étoiles Windguru | windguru.net (API interne, usage personnel) |
| Géocodage d'adresse | [Nominatim](https://nominatim.org) – OpenStreetMap |

## Structure

```
src/
  data/spots.ts          liste des spots (coordonnées, directions favorables, niveau)
  lib/rating.ts          notation horaire/journalière + choix de l'aile
  lib/geo.ts             distances, directions, formatage
  services/              appels API (météo, trajets, géocodage, eau)
  components/            UI (cartes de spot, tableau horaire, profil, carte)
  i18n.tsx               traductions FR / EN
```

Pour ajouter un spot, complète `src/data/spots.ts` : `directions` contient les plages de
directions d'où le vent doit venir (en degrés, sens horaire).

⚠️ Les notes sont indicatives. Vérifie toujours les conditions sur place et la
réglementation locale (zones autorisées, distance au rivage, réserves naturelles).

# BVG / VBB Berlin

Prochains départs BVG / VBB à Berlin (bus, tram, métro, S-Bahn) dans Gladys.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **BVG / VBB Berlin** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** :

- **Identifiant de l'arrêt** : l'identifiant VBB de votre arrêt (défaut `900100003`, Alexanderplatz). L'action **Chercher un arrêt** le trouve à partir du nom.
- **Temps de marche** : les départs plus proches sont ignorés.
- **Lignes** et **Modes de transport** : limitent les départs affichés.
- **Seuil de retard** : retard à partir duquel le déclencheur _Départ retardé_ se déclenche.
- **Intervalle de rafraîchissement** : 60 s minimum.

L'action **Tester l'API VBB** vérifie la connexion. Les données viennent de l'API publique gratuite transport.rest (cloud, ni compte ni clé) ; le service ne couvre que Berlin-Brandebourg (VBB).

## Utilisation

L'intégration crée un appareil **BVG / VBB** par arrêt avec quatre capteurs : minutes avant le prochain départ, son retard, sa ligne et sa direction.

## Scènes et tableaux de bord

- **Déclencheurs** : _Départ retardé_ et _Départ supprimé_, filtrables par arrêt et ligne ; variables : ligne, direction, retard, minutes.
- **Action** : _Lire le prochain départ_ (éventuellement d'une ligne) renvoie trouvé, minutes, ligne, direction et retard aux actions suivantes de la scène.
- **Widget** : _Prochains départs_ liste les prochains départs avec leurs retards et un bouton d'actualisation.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-bvg-vbb-berlin/issues).

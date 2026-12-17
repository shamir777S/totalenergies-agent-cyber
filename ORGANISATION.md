# Notre organisation

Nous réalisons ce TP à trois, Yannick, Youssef et AMIN. Le rendu est prévu dimanche 20 décembre à 23 h 30. Nous avons réparti le travail par sujet, avec un test commun pour vérifier que les différentes parties fonctionnent ensemble.

## Répartition du travail

| Membre | Partie prise en charge | Contribution au rendu |
|---|---|---|
| Yannick | Gouvernance et stratégie | Objectifs métier, analyse des risques, responsabilités et assemblage du rapport |
| Youssef | Agent et modèle IA | Skill, génération structurée, orchestration et essais du modèle |
| AMIN | Notion et Streamlit | Six bases reliées, cockpit, décisions humaines et captures |

Nous utilisons les branches `yannick-gouvernance`, `youssef-agent` et `amin-cockpit-notion`. La branche `main` regroupe les versions relues. Nos changements passent par une pull request et une relecture par un autre membre.

Youssef et AMIN partagent le même schéma JSON et les mêmes noms de propriétés Notion. Nous nous prévenons avant de modifier ces éléments, car un changement peut affecter les deux parties. Nous conservons les clés API dans les fichiers locaux `.env`.

## Nos étapes avant le rendu

| Date | Étape |
|---|---|
| Jeudi 17 décembre | Connexion au modèle, premiers échanges entre agents et questions au professeur |
| Vendredi 18 décembre | Parcours complet avec la revue humaine et Notion |
| Samedi 19 décembre | Tests communs, captures et rédaction |
| Dimanche 20 décembre | Relecture du rapport et dépôt avant 23 h 30 |

Pour la démonstration, Yannick présente le risque retenu et son impact métier. Youssef montre les échanges entre les agents et l’exigence proposée. AMIN réalise la correction ou le rejet, puis vérifie la même décision dans Notion et dans le JSON. Nous relisons ensemble le parcours pour pouvoir expliquer les choix techniques et les arbitrages.

## Travail partagé sur GitHub

Après acceptation de l’invitation, nous clonons le dépôt et récupérons notre branche.

```bash
git clone https://github.com/shamir777S/totalenergies-agent-cyber.git
cd totalenergies-agent-cyber
git fetch origin
git switch yannick-gouvernance
```

Le nom de la dernière commande correspond à la branche de chacun. Nous exécutons `npm run check` et `npm test` avant de proposer une intégration. Pour la démonstration finale, une seule machine porte le jeu de données et la connexion Notion afin de garder une version cohérente des décisions.

# Organisation du groupe

Rendu prévu dimanche 20 décembre 2026 à 23 h 30, selon la consigne orale. Le groupe vérifie le lien de dépôt et les modalités finales auprès du professeur.

## Yannick

Branche `yannick-gouvernance`.

- Créer le dépôt GitHub privé et inviter Youssef et AMIN avec leurs identifiants GitHub.
- Justifier les objectifs métier, les risques prioritaires et les mesures proposées.
- Vérifier les sources réglementaires et distinguer exigences légales et objectifs internes.
- Expliquer la place du relecteur et les limites de l’agent.
- Assembler le rapport de 3 à 5 pages à partir des contributions du groupe.
- Vérifier le dossier final, son accès par le correcteur et le dépôt.

## Youssef

Branche `youssef-agent`.

- Lire et ajuster `.agents/skills/total-data-security-audit/SKILL.md`.
- Reprendre `src/agent.ts` et `src/schema.ts`, connecter un modèle réel et tester les sorties structurées.
- Vérifier les quatre axes Data Security et les limites de l’analyse.
- Tester l’outil de publication avec AMIN.
- Fournir la preuve de génération et une courte explication de l’architecture pour le rapport.

## AMIN

Branche `amin-cockpit-notion`.

- Configurer une intégration API Notion et une page dédiée au TP.
- Vérifier `src/bootstrap.ts`, `src/notion.ts` et la création des six bases reliées.
- Reprendre `app.py` et vérifier les quatre vues.
- Tester les trois décisions, le commentaire obligatoire pour rejet et la synchronisation.
- Capturer les six bases, les quatre vues et le parcours de correction ou rejet.

## Coordination GitHub

Le propriétaire invite les deux autres membres avec un accès permettant de contribuer au code. Chaque membre crée ou utilise sa branche, pousse régulièrement et ouvre une pull request vers `main`. Un autre membre relit les changements avant leur intégration. Le groupe évite les modifications simultanées du même fichier.

Youssef et AMIN se coordonnent sur `src/schema.ts`, `src/notion.ts`, les propriétés Notion et le format du JSON. Tout changement de format doit être communiqué avant intégration.

Pour démarrer après avoir accepté l’invitation, cloner le dépôt depuis son bouton Code, puis utiliser sa branche.

```bash
git switch main
git pull
git switch -c NOM-DE-SA-BRANCHE
```

Si la branche existe déjà sur GitHub, utiliser `git fetch` puis `git switch NOM-DE-SA-BRANCHE`.

Avant une pull request, lancer `npm run check` et `npm test`. Les dépendances restent installées localement. Les clés API ne sont jamais partagées dans GitHub ou dans une capture.

## Calendrier proposé

| Échéance | Résultat attendu |
|---|---|
| Mardi 15 décembre | Accès GitHub, installation locale et accord sur le format des données |
| Jeudi 17 décembre | Agent et Notion connectés, questions restantes posées au professeur |
| Vendredi 18 décembre | Parcours complet fonctionnel avec un modèle réel |
| Samedi 19 décembre | Tests communs, captures réelles et contributions au rapport |
| Dimanche 20 décembre | Relecture commune, archive et dépôt avant 23 h 30 |

## Démonstration commune

Yannick présente le risque et son impact métier. Youssef lance la génération et montre la proposition À valider. AMIN effectue une correction ou un rejet, puis montre la même exigence dans Notion et dans le JSON. Chacun doit pouvoir expliquer le parcours complet.

## État de départ

Le code et les données pédagogiques sont préparés. Le mode démonstration utilise un modèle simulé. La création dans un vrai espace Notion, la connexion au modèle réel, les captures et le rapport doivent encore être réalisés et vérifiés par le groupe.

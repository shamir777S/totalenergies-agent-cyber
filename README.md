# Agent de stratégie et d’alignement cyber

## [Dépôt GitHub du groupe](https://github.com/shamir777S/totalenergies-agent-cyber/tree/yannick-gouvernance)

**Branche du rendu · `yannick-gouvernance`**  
<https://github.com/shamir777S/totalenergies-agent-cyber/tree/yannick-gouvernance>

Le dépôt est privé. Le ZIP joint au rendu contient le code complet, les captures et les preuves d’exécution. On peut les consulter sans compte GitHub.

Nous sommes Yannick SANON, Youssef Bouazza et Amine Boulemzzaoud, étudiants en M2 Gouvernance de la cybersécurité à EPITA. Nous développons ce projet dans le cadre du TP sur TotalEnergies. Notre objectif est de passer d’une alerte de veille à une exigence de protection des données, puis à une décision humaine traçable.

## Accéder directement aux résultats

Le [rapport de quatre pages](Rapport-TotalEnergies.pdf) explique nos choix. La [démonstration](Demonstration.pdf) réunit 16 captures. Pour suivre la correction manuelle, commencer à la page 12 puis comparer les deux colonnes de la page 14. Le [guide](GUIDE.md) et les [résultats des essais](preuves/resultats-essais.md) donnent le détail des deux parcours.

Depuis l’archive décompressée, `python3 verifier_preuves.py` contrôle les traces sans connexion ni dépendance externe. Le fichier `veille_ds.json` à la racine reprend l’état final sans les références de synchronisation de notre espace. Le dossier `preuves` contient l’état observé lors de la démonstration. Garder cette copie intacte pour la comparaison.

## Notre choix d’architecture

Nous avons réparti le traitement entre trois agents. L’agent de veille qualifie la source et transmet sa synthèse à l’agent Data Security. Ce deuxième agent propose une exigence selon les quatre axes du skill. Le troisième agent relit cette proposition et signale les réserves au relecteur humain. Chaque échange conserve l’entrée, la sortie, le modèle et les horaires de l’appel.

Le service TypeScript utilise le Vercel AI SDK. Streamlit présente les sources, les relations entre les six bases, la revue humaine et les échéances. Nous utilisons l’API Notion pour publier les exigences et enregistrer les décisions. Nos sources publiques et nos scénarios sont dans `veille_ds.json`. Les actifs, les budgets et les scores internes sont fictifs.

## Notre environnement

Nous utilisons Node.js 22 et Python 3.14 pour les essais locaux. Les dépendances sont figées dans `package-lock.json` et `requirements.txt`.

```bash
npm ci
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Sous Windows, l’activation correspond à `.venv\Scripts\Activate.ps1`. La configuration reste dans `.env`. Nous remplaçons la valeur d’exemple de `SERVICE_TOKEN` dans `.env` par une valeur aléatoire générée avec `python3 -c "import secrets; print(secrets.token_hex(32))"`. Seuls le service local et le cockpit utilisent ce jeton.

Le service et le cockpit tournent dans deux terminaux distincts depuis la racine du dépôt.

```bash
npm start
```

```bash
source .venv/bin/activate
streamlit run app.py --server.address 127.0.0.1
```

Le service écoute sur `127.0.0.1:8787`. Nous gardons ce prototype sur la machine de démonstration. Un déploiement partagé demanderait notamment une authentification nominative pour les relecteurs.

## Connexion au modèle

Le mode `AGENT_MODE=demo` sert aux tests déterministes. Le mode `live` appelle réellement un modèle via une API compatible. Les trois rôles peuvent utiliser la même instance de modèle, avec des instructions et des entrées différentes.

Notre configuration locale utilise un modèle Qwen3 de 4 milliards de paramètres. Un serveur compatible, comme llama.cpp ou Ollama, expose le modèle séparément du projet. Les poids du modèle restent hors de GitHub.

```text
AGENT_MODE=live
LLM_BASE_URL=http://127.0.0.1:11434/v1
LLM_MODEL=qwen3:4b
LLM_API_KEY=local
```

Le serveur doit prendre en charge les sorties structurées et les appels d’outils. Nous utilisons HTTPS pour un fournisseur distant et des données synthétiques pour les essais. L’outil de publication reçoit une proposition déjà validée par le schéma. Les identifiants de source et le statut initial sont fixés par le service.

## Connexion à Notion

Pour démarrer un essai connecté dans un dossier neuf, nous dupliquons `seed.json` sous le nom `essai.json` et ajoutons `DATA_FILE=essai.json` au fichier `.env` avant toute initialisation. Le fichier fourni à la racine reste ainsi intact. Le dossier preuves de l’archive conserve l’état du test connecté. Nous préparons une page Notion dédiée au TP et une intégration interne avec lecture, insertion et mise à jour. La page est partagée avec cette intégration. Ses paramètres `NOTION_TOKEN` et `NOTION_PARENT_PAGE_ID` restent dans `.env`.

Le service est arrêté pendant l’initialisation des bases.

```bash
npm run notion:setup
```

Le script crée les six bases, leurs relations et les premières entrées. `notion_ids.json` conserve les identifiants locaux. L’API utilise la version `2025-09-03` et les `data_source_id`. Après une interruption pendant la création d’une base, nous vérifions les bases déjà présentes avant de reprendre l’initialisation.

Notre application porte les décisions de revue. Nous évitons de modifier simultanément une exigence dans Notion et dans le cockpit. La configuration Notion est partagée par un canal distinct du dépôt. Une seule machine porte la démonstration commune.

## Notre parcours de test

Dans le fil de veille, nous sélectionnons TXT-001 puis lançons une analyse. La vue de validation affiche l’exigence, ses quatre axes et les échanges entre les trois agents. L’exigence reste au statut « À valider » après la relecture automatique.

Le relecteur peut valider, corriger ou rejeter la proposition. Un rejet nécessite un commentaire. La décision et la révision sont enregistrées localement avant la synchronisation Notion. Un échec conserve l’état « À synchroniser ». La reprise recherche la même clé UID pour limiter les doublons.

Le bouton de concordance relit la page depuis l’API Notion et compare le libellé, le statut, le commentaire et la révision. La fiche EXG-07a5a098 illustre cette comparaison aux pages 12 à 15 de la démonstration.

## Nos vérifications

```bash
npm run check
npm test
```

Les tests automatisés utilisent un modèle et une API Notion simulés. Pour l’essai ci-dessous, arrêter le service, activer le mode réel et utiliser un jeu d’essai dédié. La commande génère une nouvelle exigence et écrit les échanges dans `preuves/echanges-reels.json`.

```bash
npm run test:live
```

Un seul service possède le JSON. Après un arrêt brutal, nous vérifions que le processus est arrêté avant de retirer un éventuel dossier de verrou résiduel. `seed.json` conserve notre jeu initial. Les preuves d’essai précisent le modèle et la portée de l’exécution, notamment si Notion était connecté.

## Travail de groupe

Notre répartition est dans [ORGANISATION.md](ORGANISATION.md). La partie gouvernance est dans [gouvernance-strategie.md](gouvernance-strategie.md). Le rapport et le guide de démonstration présentent nos résultats et les limites rencontrées.

Les fichiers `.env`, les clés, les dépendances installées et les poids du modèle restent hors du dépôt. Le projet utilise directement l’API Notion. Il ne dépend d’aucun serveur MCP tiers.

## Références techniques

- Vercel AI SDK — https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Notion API — https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03
- Agent Skills — https://agentskills.io/specification
- Exemple communiqué en cours — https://github.com/scortalabs/epitalab

# Agent de stratégie et d’alignement cyber

Nous sommes Yannick, Youssef et AMIN, étudiants en M2 Gouvernance de la cybersécurité à EPITA. Nous réalisons ce projet dans le cadre du TP sur TotalEnergies. Nous cherchons à passer d’une alerte de veille à une exigence de protection des données, puis à une décision humaine traçable.

## Notre fonctionnement

Nous répartissons le traitement entre trois agents. L’agent de veille qualifie la source et transmet sa synthèse à l’agent Data Security. Celui-ci propose une exigence selon les quatre axes du skill. L’agent de contrôle relit ensuite la proposition et signale les réserves au relecteur humain. Le journal conserve les entrées, les réponses, le modèle et les horaires de chaque échange.

Notre service utilise le Vercel AI SDK. Streamlit présente les sources, les relations entre les six bases, la revue humaine et les échéances. L’API Notion sert à publier les exigences et enregistrer les décisions. Les actifs et les budgets du cas sont fictifs.

## Notre environnement local

Nous utilisons Node.js 22 et Python 3.14 pour les essais. Les dépendances sont figées dans les fichiers du projet.

```bash
npm ci
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Nous configurons `SERVICE_TOKEN` dans `.env` avec une valeur aléatoire d’au moins 16 caractères. Le service et le cockpit lisent ce même fichier. Nous démarrons les deux composants dans des terminaux distincts depuis la racine du dépôt.

```bash
npm start
```

```bash
source .venv/bin/activate
streamlit run app.py --server.address 127.0.0.1
```

Le service écoute sur `127.0.0.1:8787`. Nous gardons ce prototype sur la machine de démonstration. Un déploiement partagé demanderait notamment une authentification nominative pour les relecteurs.

## Connexion à l’IA

Le mode `demo` sert aux tests déterministes. Le mode `live` appelle réellement un modèle via une API compatible. Les trois rôles peuvent utiliser la même instance de modèle, avec des instructions et des entrées différentes.

Notre essai local utilise Qwen3 4B, exposé par llama.cpp sur une interface compatible. Ollama constitue une autre possibilité pour reproduire ce type de configuration. Les poids restent hors de GitHub.

```text
AGENT_MODE=live
LLM_BASE_URL=http://127.0.0.1:11434/v1
LLM_MODEL=qwen3:4b
LLM_API_KEY=local
```

Le serveur prend en charge les sorties structurées et les appels d’outils. Nous utilisons HTTPS pour un fournisseur distant et des données synthétiques pour les essais. L’outil de publication reçoit uniquement la proposition préparée. Les identifiants de source et le statut initial sont fixés par le service.

## Notre connexion Notion

Nous utilisons une intégration interne et une page dédiée au TP. Les paramètres `NOTION_TOKEN` et `NOTION_PARENT_PAGE_ID` restent dans `.env`. Le service est arrêté pendant l’initialisation.

```bash
npm run notion:setup
```

Le script crée les six bases, leurs relations et les premières entrées. L’API utilise la version `2025-09-03` et les `data_source_id`. Après une interruption pendant la création d’une base, nous vérifions les bases présentes avant de relancer.

La décision locale est conservée avant la synchronisation Notion. Un échec garde l’état « À synchroniser ». Le bouton de concordance relit la page depuis l’API et compare le libellé, le statut, le commentaire et la révision. Nos captures doivent montrer le même identifiant dans les deux systèmes.

## Nos essais

```bash
npm run check
npm test
npm run test:live
```

Les tests automatisés utilisent un modèle et une API Notion simulés. L’essai réel exige `AGENT_MODE=live` et conserve ses échanges dans `preuves/echanges-reels.json`. Les essais précisent si Notion était connecté. Nous évaluons aussi la qualité des réponses, car un échange techniquement réussi peut produire une recommandation à corriger.

Un seul service possède le JSON. Nous vérifions qu’il est arrêté avant de retirer un éventuel verrou résiduel. `seed.json` conserve le jeu initial. Les clés, `.env`, les dépendances installées et les poids du modèle restent hors du dépôt.

## Notre travail de groupe

Notre répartition est dans [ORGANISATION.md](ORGANISATION.md) et notre analyse dans [gouvernance-strategie.md](gouvernance-strategie.md). Nous préparons le rapport à partir des résultats observés et des limites rencontrées. Une seule machine porte la démonstration commune.

## Références techniques

- Vercel AI SDK — https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Notion API — https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03
- Agent Skills — https://agentskills.io/specification
- Exemple communiqué en cours — https://github.com/scortalabs/epitalab

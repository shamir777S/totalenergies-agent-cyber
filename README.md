# Agent de stratégie et d’alignement cyber

TP M2 Gouvernance de la cybersécurité EPITA. Groupe Yannick SANON, Youssef BOUAZZA et AMIN BOULLEMZAOUD.

Le projet transforme une source de veille en proposition d’exigence Data Security, puis la soumet à une revue humaine. Le cas TotalEnergies utilise des actifs, budgets et risques fictifs. Les sources publiques sont référencées dans `veille_ds.json`.

## État du projet

La base de code comprend le skill, le service Vercel AI SDK, les quatre vues Streamlit et un script de création des six bases Notion. Par défaut, le SDK utilise un modèle simulé et les décisions sont conservées localement. Les premiers tests automatisés couvrent la correction, le rejet et une reprise après panne Notion simulée.

À terminer en groupe avant le rendu du dimanche 20 décembre 2026 à 23 h 30, selon la consigne orale du professeur.

- Configurer un modèle réel et vérifier ses sorties.
- Créer les bases dans une page Notion dédiée et tester les API réelles.
- Vérifier les quatre vues Streamlit dans le navigateur.
- Capturer un parcours complet avec correction ou rejet et concordance Notion/JSON.
- Rédiger le rapport de 3 à 5 pages et relire le rendu.

## Répartition

Voir [ORGANISATION.md](ORGANISATION.md). Yannick coordonne la gouvernance et le rapport. Youssef prend l’agent. AMIN prend Notion et Streamlit.

## Installation locale

Prérequis Node.js 22 et Python 3.11 ou plus récent. Les versions Python figées ont été installées sur Python 3.14 pour les premiers essais.

Depuis le dossier du dépôt, installer les dépendances.

```bash
npm ci
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Sous Windows, activer l’environnement avec `.venv\Scripts\Activate.ps1` dans PowerShell et copier le fichier avec `Copy-Item .env.example .env`.

Dans `.env`, remplacer `SERVICE_TOKEN` par une valeur aléatoire d’au moins 16 caractères. Le service et Streamlit lisent le même fichier. Le mode `AGENT_MODE=demo` fonctionne sans clé de modèle ni connexion Notion.

Lancer le service depuis un premier terminal.

```bash
npm start
```

Dans un second terminal, activer le même environnement Python et lancer le cockpit.

```bash
source .venv/bin/activate
streamlit run app.py --server.address 127.0.0.1
```

Ouvrir l’adresse locale indiquée par Streamlit. Le service Node écoute uniquement sur `127.0.0.1:8787`. Cet outil est un prototype local. Une exposition à d’autres utilisateurs nécessite une authentification nominative et une revue de déploiement.

## Connexion réelle à Notion

1. Créer une intégration interne Notion limitée à une page dédiée au TP, avec lecture, insertion et mise à jour.
2. Donner à cette intégration l’accès à cette page.
3. Configurer `NOTION_TOKEN` et `NOTION_PARENT_PAGE_ID` dans `.env`.
4. Arrêter le service Node s’il est lancé, puis exécuter la commande ci-dessous.

```bash
npm run notion:setup
```

Le script crée les six bases, ajoute leurs propriétés Relation, puis insère les lignes dans l’ordre des dépendances. Les identifiants sont conservés dans `notion_ids.json` et les identifiants de pages sont ajoutés au JSON local. Relancer ensuite le service et Streamlit.

L’API est figée sur la version `2025-09-03`, avec des `data_source_id`. Si une création de base expire avant de recevoir sa réponse, vérifier les bases déjà créées dans Notion avant de relancer, afin d’éviter une base orpheline en double.

Les six bases correspondent à `textes`, `exigences`, `controles`, `risques`, `jurisprudence` et `lots_action`. L’application est propriétaire des décisions de revue. Éviter de modifier simultanément les mêmes exigences directement dans Notion.

## Modèle réel

Youssef configure un fournisseur autorisé exposant une API de chat compatible. L’exemple `.env` pointe vers Ollama local. Installer et lancer Ollama séparément, puis télécharger un modèle compatible avec les sorties structurées et les appels d’outils. Les capacités et la mémoire nécessaires dépendent du modèle.

```text
AGENT_MODE=live
LLM_BASE_URL=http://127.0.0.1:11434/v1
LLM_MODEL=qwen2.5:7b
LLM_API_KEY=local
```

Un fournisseur distant doit utiliser HTTPS. Utiliser uniquement les données synthétiques du TP. L’agent charge le skill depuis le disque, appelle `generateObject`, valide la proposition, puis utilise `generateText` et un outil `publierExigence`. Le service fixe l’identifiant source et le statut initial. L’outil publie seulement la proposition courante.

## Parcours de démonstration

1. Dans Fil de veille, sélectionner TXT-001 et générer une exigence.
2. Dans Validation humaine, retrouver l’identifiant généré. Vérifier le statut À valider, les quatre axes, l’origine et les limites.
3. Renseigner un relecteur, modifier le libellé et choisir Corriger. Pour Rejeter, un commentaire est obligatoire.
4. Vérifier le nouveau statut dans l’entrée JSON affichée.
5. En mode Notion connecté, utiliser Vérifier la concordance avec Notion. Ce bouton relit la page depuis l’API et compare libellé, statut, commentaire et révision.
6. Capturer l’exigence dans la vraie interface Notion et les données locales. Conserver le même identifiant dans les preuves.

Si Notion échoue, la décision locale est conservée avec À synchroniser. Le bouton de reprise réessaie l’écriture. Une clé UID stable limite les doublons lors des reprises. Le journal conserve le libellé initial et les décisions. Une révision dépassée bloque les décisions concurrentes.

Le projet utilise l’API Notion directement. Aucun serveur MCP tiers n’est nécessaire à ce parcours. Les textes consultés restent des données non fiables et ne peuvent pas choisir des identifiants de pages ou déclencher une remédiation.

## Vérification

```bash
npm run check
npm test
```

Les tests utilisent des répertoires temporaires et une API Notion simulée. Ils ne constituent pas une preuve d’exécution réelle dans Notion.

Un seul service peut posséder `veille_ds.json`. Après un arrêt brutal, vérifier que le processus est arrêté avant de supprimer manuellement un éventuel dossier `veille_ds.json.lock` résiduel. Garder `seed.json` comme référence pour les données initiales. Une remise à zéro du JSON après création des bases Notion exige une vérification des identifiants et de la synchronisation.

## Structure

```text
.agents/skills/total-data-security-audit/SKILL.md
src/agent.ts        analyse structurée et outil de publication
src/notion.ts       échanges API Notion et propriétés
src/bootstrap.ts    création des six bases et relations
src/server.ts       API locale protégée par jeton
src/service.ts      décisions humaines
src/store.ts        écritures JSON et verrou
src/schema.ts       validation des données
app.py              quatre vues Streamlit
veille_ds.json      données et décisions courantes
seed.json           jeu initial
captures/           captures réelles à ajouter
```

Ne jamais committer `.env`, des clés, des journaux réels ou des données internes d’entreprise. Les identifiants techniques dans `notion_ids.json` restent locaux. Pour travailler ensemble sur un espace Notion commun, AMIN organise la configuration hors du dépôt. Chaque membre privilégie sa copie locale du JSON et l’équipe désigne une seule machine pour la démonstration finale.

## Références

- Vercel AI SDK — https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Notion API — https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03
- Agent Skills — https://agentskills.io/specification
- Exemple communiqué par le professeur — https://github.com/scortalabs/epitalab

Le rapport et les captures de validation réelle seront ajoutés par le groupe.

# Nos essais avec un modèle réel

Nous avons testé les trois agents avec Qwen3 4B, au format GGUF Q4_K_M, exécuté localement par llama.cpp sur processeur. Le Vercel AI SDK a appelé le modèle pour chaque rôle, puis pour l’outil de publication. Les fichiers JSON conservent les réponses réellement reçues. Le modèle a été téléchargé depuis le dépôt officiel Qwen/Qwen3-4B-GGUF sur Hugging Face.

## Les échanges observés

| Agent | Premier essai | Second essai |
|---|---|---|
| Veille vers Data Security | 51,1 s | 34,7 s |
| Data Security vers Contrôle | 148,0 s | 131,8 s |
| Contrôle vers le relecteur | 88,1 s | 61,7 s |

Nous avons vérifié que la synthèse produite par le premier agent est exactement celle reçue par le deuxième. La proposition du deuxième est également celle reçue par le troisième. L’exigence est restée au statut « À valider » après les trois appels. L’appel d’outil de publication a été exécuté en mode local.

## Ce que ces essais ont montré

Dans le premier essai, le modèle a interprété le caractère fictif du scénario comme une absence de risque. Nous avons précisé dans le skill que les actifs du scénario étaient considérés comme présents pour l’exercice. Le second essai a produit une exigence liée à l’authentification de Ray, mais les mesures par axe sont restées trop générales et ont renvoyé systématiquement au juridique. L’avis du troisième agent contenait encore des réserves peu précises.

Nous retenons donc que les échanges techniques fonctionnent, mais que la qualité de l’analyse exige encore une relecture et un meilleur cadrage. La revue automatique ne remplace pas l’examen métier. Un modèle plus performant et des exemples d’analyse par axe devront être comparés avant tout usage réel.

## Essai de revue dans Streamlit

L’exigence `EXG-96f0cf8c` a été ouverte dans le cockpit. Le test de rejet sans commentaire a été bloqué. Une correction a ensuite précisé la vérification d’exposition sous 48 heures, le filtrage des interfaces, la revue du compte de service et la validation opérationnelle. Le statut est passé à « Corrigée », avec une révision égale à 1.

La saisie du relecteur « Test technique du groupe » identifie cet essai de l’interface. Elle ne constitue pas une décision opérationnelle de TotalEnergies. Les entrées et sorties sont consultables dans les trois panneaux d’échanges du cockpit. Le JSON après revue et son historique sont conservés dans `revue-humaine.json` et `veille-apres-revue.json`.

## Portée de la preuve

Notion n’était pas connecté pendant les essais. Les tests démontrent l’inférence réelle, les transmissions entre trois rôles, l’appel d’outil local et la correction dans Streamlit. La synchronisation réelle des six bases et la concordance avec Notion restent à vérifier après configuration de l’intégration.

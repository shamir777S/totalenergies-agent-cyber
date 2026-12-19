# Ce que nos essais ont montré

Nous avons testé les trois rôles avec Qwen3 4B en local. Les premiers essais, sans Notion, nous ont permis de repérer une confusion entre scénario fictif et absence de risque. Nous avons précisé dans le skill que les actifs du cas sont considérés comme présents pour l’exercice.

## Deux parcours connectés le 19 décembre 2026

Le service a appelé le modèle pour chaque rôle via le Vercel AI SDK. L’appel d’outil de publication intervient ensuite. Les durées ci-dessous proviennent des traces et excluent la publication et le temps de revue.

| Étape | Ray · EXG-96899657 | Colonial Pipeline · EXG-07a5a098 |
|---|---:|---:|
| Veille | 29,4 s | 30,6 s |
| Data Security | 96,3 s | 106,3 s |
| Contrôle | 66,2 s | 39,0 s |

Dans chaque cas, le deuxième agent a reçu la sortie du premier et le troisième a reçu la proposition du deuxième. Le système a conservé le statut « À valider » jusqu’à la revue. Les fichiers avant.json et demonstration.json contiennent les propositions initiales.

Pour Ray, le test automatisé de Streamlit a précisé les vérifications à mener sous 48 heures. Les deux lectures de la fiche Notion figurent dans lecture-0.json et lecture-1.json. Le fichier verification.txt conserve le résultat de ce test.

Pour Colonial Pipeline, Yannick a corrigé la fiche à 13 h 44, heure de Paris. L’équipe sauvegarde dispose de 30 jours pour effectuer l’exercice de restauration. La R&D mesure le délai de reprise et vérifie l’intégrité des données. Nous avons relu la page Notion et comparé ses valeurs au JSON. La même fiche est passée de la révision 0 à la révision 1. Le fichier decision.json conserve le résultat, y compris le commentaire du relecteur.

## Ce que nous avons contrôlé

La relecture des six bases a permis de retrouver 26 fiches et 41 liens entre fiches. Le script verifier_preuves.py permet de refaire les comparaisons à partir des fichiers livrés. Le skill est celui du projet, sans ajout de skill tiers. La vérification de son empreinte permet de retrouver la version utilisée. Nous n’avons pas réalisé d’audit indépendant du modèle ou du fournisseur.

Une limite subsiste. L’agent de contrôle a lui aussi commis une erreur sur la réalité de l’incident Colonial Pipeline. Il faut relire les sources, même lorsque le format de la réponse et les échanges entre agents sont corrects. Les deux essais démontrent la traçabilité de la décision. Ils ne mesurent ni un gain de productivité ni la capacité réelle de reprise d’une infrastructure.

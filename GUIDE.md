# Démonstration du TP TotalEnergies

Yannick SANON · Youssef Bouazza · Amine Boulemzzaoud — EPITA Paris, M2 Gouvernance de la cybersécurité

## La correction en deux minutes

Nous sommes partis du retour d’expérience de Colonial Pipeline. La question pour notre équipe R&D était simple. Si le Data Lake devient indisponible, comment savoir quand les calculs pourront reprendre ?

Dans [Demonstration.pdf](Demonstration.pdf), les numéros de page correspondent aux captures du dossier `captures`.

| Page | Ce qu’on peut vérifier |
|---|---|
| 12 | L’exigence EXG-07a5a098, issue de TXT-004, arrive au statut « À valider ». |
| 16 | L’agent de veille transmet sa synthèse à Data Security. Le troisième agent relit la proposition et rend son avis. Les entrées et sorties sont dans [demonstration.json](preuves/demonstration.json). |
| 13 | Yannick a corrigé le libellé dans Streamlit. Il a précisé le délai de 30 jours pour réaliser l’exercice, les deux équipes et la preuve attendue. La révision passe de 0 à 1. |
| 14 | Le cockpit compare le JSON à une nouvelle lecture de l’API Notion. On retrouve le libellé, le commentaire, le statut « Corrigée » et la révision 1 des deux côtés. |
| 15 | Dans Notion, la fiche porte le même identifiant. [decision.json](preuves/decision.json) réunit les deux versions, la réponse distante et l’historique de la décision. |

La durée de reprise sera mesurée le jour du test. Les 30 jours représentent le délai pour l’organiser et l’effectuer. Dans les données brutes, les 180 jours, le responsable et la preuve proposés par le modèle restent visibles. Le champ « Détails » de Notion conserve aussi la suggestion initiale. Nous avons retenu le libellé corrigé pour la suite.

Le troisième agent a qualifié à tort l’événement de fictif. Le [Department of Energy](https://www.energy.gov/ceser/colonial-pipeline-cyber-incident) documente l’incident. Nous avons imaginé ses conséquences possibles sur la R&D dans le cadre du TP.

## Retrouver la cartographie et les essais

Les pages 01 à 06 présentent les bases Notion. Les quatre vues Streamlit correspondent aux pages 07 à 10. Dans la matrice, on peut suivre TXT-001, EXG-001, CTL-001, RSQ-001 et LOT-001. Le précédent CNIL complète l’analyse du risque. Les chiffres évoluent entre les captures, prises au fil des deux essais.

Les pages 09 et 11 concernent un test automatisé sur Ray. Les fichiers [lecture-0.json](preuves/lecture-0.json) et [lecture-1.json](preuves/lecture-1.json) permettent de retrouver la même page Notion avant et après correction. La revue manuelle porte sur Colonial Pipeline.

Pour vérifier la cohérence des fichiers fournis, décompresser l’archive et lancer `python3 verifier_preuves.py` depuis sa racine. Cette vérification fonctionne hors ligne. Elle ne modifie aucun fichier et ne sollicite ni le modèle ni Notion.

## Rejouer une revue

1. Suivre le [README](README.md) dans une copie de travail. Le mode `demo` utilise une simulation locale. Pour reproduire une publication, utiliser le mode `live`, un modèle compatible et une intégration sur une nouvelle page Notion dédiée à l’essai.
2. Dans **Fil de veille**, sélectionner TXT-004 et cliquer sur **Générer une exigence**. Conserver le nouvel identifiant. La formulation du modèle peut varier.
3. Dans **Validation humaine**, ouvrir cette nouvelle fiche, examiner les échanges et consulter la source. Saisir le nom du relecteur. Pour corriger, modifier le libellé et expliquer le choix. Pour rejeter, le commentaire est obligatoire.
4. Après la décision, cliquer sur **Vérifier la concordance avec Notion**. En cas d’échec, vérifier les droits et reprendre la synchronisation de la même fiche. Une nouvelle génération créerait une autre exigence.

Pour documenter le parcours sur Mac, Maj + Cmd + 4 permet de cadrer uniquement le contenu utile. Conserver la proposition avant décision, la fiche après revue, la comparaison et la fiche Notion avec son identifiant. Écarter les clés, les onglets et la barre de favoris.

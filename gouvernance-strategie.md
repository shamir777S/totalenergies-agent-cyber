# Gouvernance et stratégie du projet TotalEnergies

Yannick — M2 Gouvernance de la cybersécurité, EPITA

## Pourquoi mettre en place cet agent

Dans ce TP, nous cherchons à faciliter le traitement de la veille cyber pour le cas TotalEnergies. Les équipes doivent pouvoir repérer les alertes qui concernent leurs données, comprendre les conséquences possibles et décider des mesures à prendre. Nous répartissons cette préparation entre trois agents. Le premier qualifie la source de veille, le deuxième propose une exigence et le troisième relit cette proposition avant la revue humaine. Leurs échanges sont conservés pour suivre le raisonnement et repérer les désaccords.

Nous avons retenu trois priorités métier. La première est de protéger les données d’exploration et de R&D, qui représentent un patrimoine important pour l’entreprise. La deuxième est de maintenir l’accès aux données nécessaires aux activités. La troisième est d’accompagner les usages de l’IA en tenant compte des contraintes de sécurité et de conformité.

Les actifs et les situations décrits dans notre projet sont des hypothèses pédagogiques. Nous ne disposons pas de l’inventaire réel ni des configurations internes de TotalEnergies. Une alerte sur un produit ne suffit donc pas à affirmer que l’entreprise est exposée.

## Relier les risques aux enjeux métier

Nous partons des conséquences pour l’activité pour choisir les mesures à examiner en priorité.

| Scénario du TP | Conséquence métier envisagée | Mesures à examiner |
|---|---|---|
| Exfiltration de données sismiques depuis un service de calcul compromis | Perte de confidentialité du patrimoine d’exploration et exposition du savoir-faire | Revue des droits, cloisonnement des accès et surveillance des exports |
| Indisponibilité du Data Lake après un rançongiciel | Interruption des traitements et retard dans les travaux des équipes | Sauvegardes isolées et tests de restauration |
| Déploiement d’un système IA sans qualification réglementaire documentée | Obligations mal identifiées et retard possible du projet | Analyse de l’usage, des responsabilités et du cadre applicable |

Dans le premier scénario, la question est de savoir si le service concerné peut réellement accéder aux données sensibles et les exporter. Cette vérification permet de justifier la priorité donnée à la mesure. Elle évite aussi de mobiliser les équipes sur une vulnérabilité qui ne concernerait pas leur environnement.

Le statut d’OIV est fourni par l’énoncé. Nous le prenons comme une donnée du cas. Le juridique et les responsables de la sécurité doivent néanmoins confirmer le périmètre concerné et les obligations applicables avant de valider une exigence présentée comme réglementaire. Nous conservons cette vérification pour les textes NIS2 et AI Act utilisés dans la veille.

## Garder une responsabilité humaine sur la décision

L’agent propose une exigence au statut « À valider ». Il indique la source, son analyse sur les quatre axes Data Security, un responsable proposé et la preuve attendue. Ces éléments doivent aider le relecteur à comprendre pourquoi la mesure est suggérée.

La revue porte sur trois questions. La source concerne-t-elle notre périmètre ? La mesure répond-elle au risque identifié ? Peut-elle être mise en œuvre dans les conditions proposées ? Selon ses réponses, le relecteur valide, corrige ou rejette l’exigence. Pour un rejet, il doit expliquer sa décision dans un commentaire.

Dans le cas étudié, nous répartissons les responsabilités de la façon suivante. 

| Rôle dans l’entreprise | Responsabilité proposée |
|---|---|
| Analyste cyber ou responsable de veille | Vérifier la source et les informations techniques |
| RSSI ou responsable Data Security | Examiner la mesure et proposer sa priorité |
| Responsable métier ou propriétaire des données | Confirmer l’impact sur l’activité et les contraintes opérationnelles |
| Juridique ou conformité | Vérifier l’applicabilité des obligations |
| Responsable du lot d’action | Organiser les travaux et apporter les preuves de réalisation |

Une fois l’exigence revue, sa mise en œuvre nécessite encore une décision opérationnelle. Sur un système industriel, le responsable doit notamment examiner les effets d’un changement sur la disponibilité et les conditions d’intervention. Dans le prototype, la revue enregistre le relecteur, la décision et la révision. Le nom du relecteur est saisi manuellement. Un usage en entreprise demanderait une authentification nominative pour attribuer les décisions avec davantage de fiabilité.

## Prioriser les actions et mesurer l’apport de l’agent

Pour comparer les scénarios du TP, nous utilisons une vraisemblance et un impact notés de 1 à 5. Leur produit donne un score indicatif. Nous accompagnons ce score d’une justification, car il dépend de l’exposition, des données accessibles et des conséquences pour le métier.

Quand ces informations manquent, nous proposons d’abord une action de qualification. Pour le scénario d’exfiltration, une cible de 48 heures peut être retenue pour vérifier l’exposition du service et ses droits d’accès. Ce délai est une proposition interne à soumettre au responsable. La correction technique est ensuite planifiée selon le résultat et les contraintes du site.

Le cockpit suit les exigences en attente et les échéances des lots. Pour mesurer le gain apporté par l’agent, nous proposons aussi de comparer le temps de préparation d’une analyse avec et sans assistance, puis le temps nécessaire à sa revue. Nous observerions la part des exigences corrigées ou rejetées et les motifs associés. Ces indicateurs restent à mesurer lors des essais. Un nombre élevé de corrections pourrait révéler un manque de contexte ou des instructions à améliorer.

## Maîtriser les risques liés à l’automatisation

Une source de veille peut être incomplète, trompeuse ou contenir des instructions malveillantes. Le modèle peut également proposer une mesure mal adaptée. Nous conservons donc la référence de la source et les limites de l’analyse pour permettre au relecteur de les vérifier.

L’agent travaille sur les données synthétiques du TP. Son outil de publication est limité à la proposition préparée, avec un statut initial fixé par le service. Les décisions de revue sont conservées dans le JSON local et synchronisées avec Notion. Si cette synchronisation échoue, l’écart doit rester visible jusqu’à sa résolution.

Avant de retenir un fournisseur IA pour un usage réel, nous examinerions les données transmises, leur conservation, leur éventuelle réutilisation, leur localisation et les conditions contractuelles. Le choix dépendrait de la sensibilité du cas d’usage et des garanties vérifiées. Les clés d’accès restent hors du dépôt GitHub.

Enfin, nous prévoyons de refaire les essais après une modification du modèle, du skill ou du connecteur. La vérification doit notamment porter sur le statut initial « À valider », le commentaire obligatoire en cas de rejet et la concordance entre Notion et le fichier local. Le 19 décembre, nous avons retrouvé les 26 fiches et leurs 41 liens dans les six bases Notion. Les deux essais connectés ont permis de vérifier la transmission des propositions et la prise en compte des corrections.

Sur Colonial Pipeline, l’agent proposait un délai de 180 jours sans préciser comment démontrer la reprise. En relisant la proposition, nous avons fixé un exercice sous 30 jours et demandé un procès-verbal à la R&D. Pour le RSSI, la prochaine décision dépendra du temps réellement mesuré et de l’écart avec la durée d’interruption acceptable pour le métier. Le statut « Corrigée » ne permet pas à lui seul de réduire la note du risque.

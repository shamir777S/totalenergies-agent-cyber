# Démonstration du TP TotalEnergies

Yannick SANON · Youssef Bouazza · Amine Boulemzzaoud — EPITA Paris

## Lire le résultat sans configuration

Le rapport présente notre analyse en quatre pages. Le PDF Demonstration regroupe les captures réelles. Les fichiers de preuve donnent le détail des réponses et permettent de contrôler les valeurs sans accès à notre espace privé.

1. Les captures 01 à 06 montrent les six bases. Dans la matrice 08, le chemin TXT-001, EXG-001, CTL-001, RSQ-001 et LOT-001 permet de suivre le risque sur les données sismiques. Le précédent CNIL est relié au risque. Les colonnes hors écran se retrouvent dans le JSON.
2. La capture 07 présente la veille. Dans preuves/avant.json, les trois objets echanges_agents de l’exigence Ray conservent les entrées et sorties. Le deuxième reprend la synthèse du premier. Le troisième reçoit la proposition du deuxième.
3. Les captures 09 et 11 montrent la correction automatisée du cas Ray. Dans lecture-0.json et lecture-1.json, la propriété notion.page_id reste identique. Le statut et le commentaire changent. La capture 10 présente les lots et leurs échéances.
4. Le cas Colonial Pipeline sert à la revue du contenu. La capture 12 conserve la demande avant décision. La sortie brute de Qwen figure dans demonstration.json. La mention d’un événement fictif dans l’avis du troisième agent est erronée. Seule la transposition au cas TotalEnergies est fictive.

## Rejouer une revue dans Streamlit

Après installation selon README.md, choisir TXT-004 dans le fil de veille puis Générer une exigence. Conserver l’identifiant affiché. En mode demo, les réponses sont simulées. Le mode live avec le modèle local et une intégration Notion dédiée reproduit le parcours connecté. Les formulations du modèle peuvent varier.

Dans Validation humaine, sélectionner la nouvelle fiche au statut À valider, ouvrir les échanges et vérifier la source. Renseigner le nom du relecteur. Pour corriger, préciser dans le libellé l’équipe, l’action, le délai et la preuve attendue. Justifier le choix dans le commentaire. Pour rejeter, le commentaire est obligatoire. Une décision enregistrée clôt cette révision.

Après Corriger ou Rejeter, cliquer sur Vérifier la concordance avec Notion. Comparer les deux colonnes et l’identifiant de page. Si la synchronisation échoue, vérifier les droits et réessayer la synchronisation de la même fiche. Ne pas relancer une génération pour réparer une écriture.

Pour documenter une nouvelle exécution sur Mac, utiliser Maj + Cmd + 4 avant la décision puis sur les deux colonnes après relecture. Inclure le statut et la révision. Conserver également une capture de la fiche Notion avec son UID. Exclure les secrets, les onglets et la barre privée.

La capture 16 montre les trois transmissions du second essai. Les trois rôles se succèdent dans le même service. Le détail des instructions se trouve dans src/orchestration.ts et .agents/skills/total-data-security-audit/SKILL.md. Ce dernier est rédigé pour le TP. Nous n’avons importé aucun skill externe. Le contrôle de son empreinte dans les traces permet de reconnaître la version employée, sans constituer un audit indépendant.

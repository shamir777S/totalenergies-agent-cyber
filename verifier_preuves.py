"""Vérification hors ligne des pièces du TP, depuis le dossier extrait ou son ZIP."""

import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile, BadZipFile


RELATIONS = {
    "textes": (),
    "exigences": ("textes",),
    "controles": ("exigences",),
    "risques": ("textes", "controles"),
    "jurisprudence": ("textes", "risques"),
    "lots_action": ("controles", "risques"),
}


def verifier(condition, message):
    if not condition:
        raise ValueError(message)


def verifier_bases(donnees, bilan):
    index = {nom: {r["id"]: r for r in donnees[nom]} for nom in RELATIONS}
    comptes = {}
    for nom, cibles in RELATIONS.items():
        lignes = index[nom]
        verifier(lignes and len(lignes) == len(donnees[nom]), f"{nom} vide ou UID dupliqué")
        liens = 0
        for uid, ligne in lignes.items():
            for cible in cibles:
                ids = ligne[cible]
                verifier(ids and len(ids) == len(set(ids)) and set(ids) <= index[cible].keys(),
                         f"{uid} vers {cible} — relation vide, dupliquée ou introuvable")
                liens += len(ids)
        comptes[nom] = {"lignes": len(lignes), "liens": liens}
    verifier(comptes == bilan, "Les décomptes diffèrent du relevé final de Notion")
    total = sum(v["lignes"] for v in comptes.values())
    liens = sum(v["liens"] for v in comptes.values())
    print(f"OK   6 bases, {total} fiches, {liens} relations")
    return index


def comparer(lecture, ligne):
    distant = lecture["notion"]
    verifier(lecture["local"] == ligne, "Le relevé local diffère du fichier de référence")
    for champ, cle in (("libelle", "libelle"), ("statut", "statut"), ("revision", "revision"),
                       ("commentaire_relecteur", "commentaire"), ("notion_page_id", "page_id")):
        verifier(ligne[champ] == distant[cle], f"Écart avec la lecture Notion pour {champ}")


def controler(lire):
    def preuve(nom):
        return json.loads(lire(f"preuves/{nom}.json"))

    donnees = preuve("veille_ds")
    decision = preuve("decision")
    index = verifier_bases(donnees, decision["bases"])
    empreinte = hashlib.sha256(lire(".agents/skills/total-data-security-audit/SKILL.md")).hexdigest()

    for uid, texte, fichier in [("EXG-96899657", "TXT-001", "avant"),
                                  ("EXG-07a5a098", "TXT-004", "demonstration")]:
        debut = preuve(fichier)["exigence"]
        fin = index["exigences"][uid]
        verifier(debut["id"] == uid and debut["textes"] == fin["textes"] == [texte], "Source incorrecte")
        verifier(debut["skill_sha256"] == fin["skill_sha256"] == empreinte, "Version du SKILL.md différente")
        messages = debut["echanges_agents"]
        veille, analyse, controle = messages
        trajet = [(m["emetteur"], m["destinataire"]) for m in messages]
        verifier(trajet == [("Veille", "Data Security"), ("Data Security", "Contrôle"),
                            ("Contrôle", "Relecteur humain")], "Ordre des agents incorrect")
        verifier(all(m["execution_id"] == debut["execution_id"] == fin["execution_id"] for m in messages),
                 "Les messages ne proviennent pas de la même exécution")
        verifier(veille["entree"]["source"] == index["textes"][texte] and veille["sortie"]["source_id"] == texte,
                 "Référence de veille incohérente")
        verifier(veille["sortie"] == analyse["entree"]["veille"] == controle["entree"]["veille"],
                 "Synthèse de veille différente à la réception")
        verifier(analyse["sortie"] == controle["entree"]["proposition"], "Proposition modifiée avant contrôle")
        verifier(analyse["sortie"]["libelle"] == debut["libelle"] == fin["libelle_initial"]
                 and analyse["sortie"]["axes"] == debut["axes"]
                 and set(debut["axes"]) == {"stockage", "acces_iam", "chiffrement", "exfiltration"},
                 "Libellé initial ou analyse des quatre axes incohérents")
        verifier(controle["sortie"] == fin["controle_agent"] and messages == fin["echanges_agents"],
                 "Trace des agents modifiée après la revue")
        creation, revue = [e for e in donnees["historique"] if e["exigence_id"] == uid]
        verifier(creation["action"] == "génération" and creation["echanges_agents"] == messages,
                 "Historique de génération incohérent")
        verifier(debut["statut"] == "À valider" and debut["revision"] == 0 and fin["statut"] == "Corrigée"
                 and fin["revision"] == 1 and fin["libelle"] != debut["libelle"]
                 and debut["notion_page_id"] == fin["notion_page_id"] and fin["sync_statut"] == "Synchronisée",
                 "Transition de révision incorrecte")
        for etape, ligne in [("avant", debut), ("apres", fin)]:
            verifier(revue[etape] == {k: ligne[k] for k in ("libelle", "statut", "revision")},
                     f"Décision incohérente à l’étape {etape}")
        verifier(revue["commentaire"] == fin["commentaire_relecteur"] and revue["relecteur"] == fin["relecteur"]
                 and revue["date"] == fin["revue_le"], "Écart entre la revue et le journal")
        if fichier == "avant":
            comparer(preuve("lecture-0"), debut)
            comparer(preuve("lecture-1"), fin)
        else:
            comparer(decision, fin)
            verifier(decision["concordance"] is True and decision["historique"] == [revue]
                     and decision["notion"]["id"] == uid and decision["notion"]["relecteur"] == fin["relecteur"]
                     and fin["relecteur"].strip().casefold() == "yannick sanon", "Relecture nominative incohérente")
        print(f"OK   {uid} — 3 agents, révision 0 → 1, lecture Notion concordante ({fin['relecteur']})")
    print("Cohérence des fichiers fournis uniquement. Aucune requête à Notion ni au modèle.")


if __name__ == "__main__":
    if len(sys.argv) > 2:
        sys.exit("Usage : python3 verifier_preuves.py [dossier extrait ou fichier ZIP]")
    chemin = Path(sys.argv[1]) if len(sys.argv) == 2 else Path(__file__).resolve().parent
    try:
        if chemin.is_dir():
            controler(lambda nom: (chemin / nom).read_bytes())
        else:
            with ZipFile(chemin) as archive:
                controler(archive.read)
    except (OSError, BadZipFile, ValueError, TypeError, KeyError) as erreur:
        sys.exit(f"ÉCHEC   {erreur}")

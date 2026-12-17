import type { Row } from './schema.js';

export function demoProposal(source: Row) {
  const regulatory = source.nature === 'Réglementation';
  const measure = regulatory
    ? 'Qualifier les obligations du texte pour le Data Lake IA, documenter les écarts et soumettre le plan au responsable sous 20 jours.'
    : 'Vérifier l’exposition du service concerné, limiter ses accès au Data Lake et tester les flux sortants sous 7 jours.';
  const axes = Object.fromEntries(['stockage', 'acces_iam', 'chiffrement', 'exfiltration'].map((name) => [name, {
    conclusion: 'À confirmer',
    justification: `Le texte ${source.id} doit être rapproché de l’inventaire fictif pour l’axe ${name}.`,
    mesure: name === 'chiffrement'
      ? 'Vérifier les droits sur les clés et la séparation entre identité de calcul et administration KMS.'
      : 'Vérifier les accès, les journaux et la configuration dans un environnement de test autorisé.',
  }]));
  return {
    libelle: measure, statut: 'À valider', gravite: source.gravite,
    objectif_metier: 'Protéger le patrimoine de données et maintenir les traitements IA utiles aux métiers.',
    responsable: regulatory ? 'Juridique et responsable IA' : 'Responsable plateforme IA',
    delai_jours: regulatory ? 20 : 7,
    preuve_attendue: 'Fiche d’applicabilité, matrice des accès et compte rendu de tests validés par le responsable.',
    axes,
    applicabilite: 'Périmètre OIV donné par le TP. NIS2 et AI Act à qualifier selon entité, usage et calendrier. Aucun délai légal déduit automatiquement.',
    limites: ['Génération déterministe de démonstration, sans appel à un modèle réel.', 'Inventaire et exposition de TotalEnergies non connus.'],
  };
}


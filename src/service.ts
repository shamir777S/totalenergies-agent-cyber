import { load, save, exclusive } from './store.js';
import { decisionSchema } from './schema.js';
import { syncRequirement } from './agent.js';

export class ConflictError extends Error {}

export async function decide(id: string, input: unknown) {
  const decision = decisionSchema.parse(input);
  return exclusive(async () => {
    const data = await load();
    const row = data.exigences.find((item) => item.id === id);
    if (!row) throw new Error('Exigence inconnue.');
    if (row.revision !== decision.revision) throw new ConflictError('Cette exigence a changé. Recharger avant de décider.');
    if (row.statut !== 'À valider') throw new ConflictError('Cette exigence a déjà été revue.');
    if (decision.decision === 'Corrigée' && decision.libelle!.trim() === row.libelle.trim()) {
      throw new Error('Modifier le libellé avant de choisir Corriger.');
    }
    const before = { libelle: row.libelle, statut: row.statut, revision: row.revision };
    row.libelle_initial ||= row.libelle;
    if (decision.decision === 'Corrigée') row.libelle = decision.libelle!.trim();
    row.statut = decision.decision;
    row.commentaire_relecteur = decision.commentaire.trim();
    row.relecteur = decision.relecteur.trim();
    if (row.relecteur.length < 2) throw new Error('Renseigner le nom du relecteur.');
    row.revision += 1;
    row.revue_le = new Date().toISOString();
    row.sync_statut = 'À synchroniser';
    data.historique.push({
      action: 'décision humaine', exigence_id: id, date: row.revue_le,
      relecteur: row.relecteur, avant: before,
      apres: { libelle: row.libelle, statut: row.statut, revision: row.revision }, commentaire: row.commentaire_relecteur,
    });
    // Journal local durable avant l'appel distant. Une panne conserve la décision et son état en attente.
    await save(data);
    await syncRequirement(data, row);
    return row;
  });
}

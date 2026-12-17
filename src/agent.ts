import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { generateText, tool } from 'ai';
import { z } from 'zod';
import { proposalSchema, type Dataset, type Row } from './schema.js';
import { load, save, exclusive } from './store.js';
import { getIds, upsert } from './notion.js';
import { modelFor } from './model.js';
import { orchestrate } from './orchestration.js';

export const skillPath = '.agents/skills/total-data-security-audit/SKILL.md';

export async function syncRequirement(data: Dataset, row: Row) {
  if (!process.env.NOTION_TOKEN) {
    row.sync_statut = 'Local';
    await save(data);
    return { mode: 'local', statut: row.sync_statut };
  }
  try {
    const result = await upsert('exigences', row, data, await getIds());
    row.notion_page_id = result.page_id;
    row.notion_url = result.url;
    row.sync_statut = 'Synchronisée';
    row.sync_erreur = '';
    row.sync_date = new Date().toISOString();
  } catch (error) {
    row.sync_statut = 'À synchroniser';
    row.sync_erreur = error instanceof Error ? error.message : 'Erreur de synchronisation.';
  }
  await save(data);
  return { mode: 'notion', statut: row.sync_statut, page_id: row.notion_page_id };
}

export async function analyse(textId: string, generationKey: string) {
  const snapshot = await load();
  const source = snapshot.textes.find((item) => item.id === textId);
  if (!source) throw new Error('Texte inconnu.');
  const skill = await readFile(skillPath, 'utf8');
  const skillHash = createHash('sha256').update(skill).digest('hex');
  const workflow = await orchestrate(source, snapshot.contexte, skill);
  const validated = proposalSchema.parse(workflow.proposal);
  const row = await exclusive(async () => {
    const data = await load();
    const previous = data.exigences.find((item) => item.generation_key === generationKey);
    if (previous) return previous;
    const proposal: Row = {
      ...validated, echanges_agents: workflow.messages, controle_agent: workflow.review, execution_id: workflow.runId, modele: process.env.LLM_MODEL || 'simulé', id: `EXG-${randomUUID().slice(0, 8)}`, textes: [source.id],
      libelle_initial: validated.libelle, generation_key: generationKey,
      statut: 'À valider', revision: 0, commentaire_relecteur: '', relecteur: '',
      origine: (process.env.AGENT_MODE || 'demo') === 'demo' ? 'SDK Vercel — modèle simulé' : 'SDK Vercel — modèle réel',
      skill_sha256: skillHash, cree_le: new Date().toISOString(), sync_statut: 'À synchroniser',
    };
    data.exigences.push(proposal);
    data.historique.push({ action: 'génération', exigence_id: proposal.id, date: proposal.cree_le, skill_sha256: skillHash, origine: proposal.origine, execution_id: workflow.runId, echanges_agents: workflow.messages });
    await save(data);
    return proposal;
  });
  // L'outil ne reçoit aucun identifiant ni contenu libre du modèle. La proposition est déjà validée et liée au texte.
  const publishTool = tool({
    description: 'Publier uniquement la proposition courante pour revue humaine dans la base Exigences.',
    inputSchema: z.object({}).strict(),
    execute: async () => exclusive(async () => {
      const data = await load();
      const current = data.exigences.find((item) => item.id === row.id)!;
      return syncRequirement(data, current);
    }),
  });
  let toolError = '';
  try {
    const result = await generateText({
      model: modelFor(undefined, true),
      system: 'Appeler une fois publierExigence pour publier la proposition préparée. Aucun autre outil autorisé.',
      prompt: 'Publier la proposition courante pour revue humaine.',
      tools: { publierExigence: publishTool }, toolChoice: { type: 'tool', toolName: 'publierExigence' },
      maxRetries: 1, abortSignal: AbortSignal.timeout(180000),
    });
    if (result.toolResults.length !== 1) toolError = 'Appel outil non confirmé. Utiliser Réessayer la synchronisation.';
  } catch {
    toolError = 'Proposition conservée localement. Appel outil interrompu, synchronisation à reprendre.';
  }
  const final = (await load()).exigences.find((item) => item.id === row.id)!;
  return { exigence: final, tool_error: toolError };
}

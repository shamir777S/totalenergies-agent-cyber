import 'dotenv/config';
import { writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { analyse } from './agent.js';
import { acquireProcessLock } from './store.js';

if (process.env.AGENT_MODE !== 'live') throw new Error('Cet essai exige AGENT_MODE=live.');
const release = await acquireProcessLock();
try {
  const result = await analyse(process.argv[2] || 'TXT-001', randomUUID());
  await mkdir('preuves', { recursive: true });
  await writeFile('preuves/echanges-reels.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({
    exigence_id: result.exigence.id, modele: result.exigence.modele,
    agents: result.exigence.echanges_agents.map((message: any) => ({
      de: message.emetteur, vers: message.destinataire, duree_ms: message.duree_ms,
      tokens_entree: message.tokens_entree, tokens_sortie: message.tokens_sortie,
    })),
    statut: result.exigence.statut, publication: result.exigence.sync_statut,
    erreur_outil: result.tool_error,
  }, null, 2));
} finally { await release(); }

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Les essais écrivent uniquement dans un répertoire temporaire, jamais dans le jeu livré.
test('génération SDK, correction humaine, reprise et refus des décisions invalides', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'total-cyber-'));
  process.env.DATA_FILE = join(temporary, 'veille.json');
  process.env.NOTION_IDS_FILE = join(temporary, 'ids.json');
  process.env.AGENT_MODE = 'demo';
  delete process.env.NOTION_TOKEN;
  await copyFile('seed.json', process.env.DATA_FILE);
  const { analyse } = await import('../src/agent.js');
  const { decide } = await import('../src/service.js');
  const { load } = await import('../src/store.js');
  try {
    const result = await analyse('TXT-001', 'test-generation-001');
    const draft = result.exigence;
    assert.equal(draft.statut, 'À valider');
    assert.equal(draft.sync_statut, 'Local');
    assert.equal(draft.skill_sha256.length, 64);
    assert.equal(Object.keys(draft.axes).length, 4);
    assert.equal(draft.echanges_agents.length, 3);
    assert.deepEqual(draft.echanges_agents[1].entree.veille, draft.echanges_agents[0].sortie);
    assert.deepEqual(draft.echanges_agents[2].entree.proposition, draft.echanges_agents[1].sortie);
    assert.equal(draft.echanges_agents[2].destinataire, 'Relecteur humain');
    assert.equal(result.tool_error, '');
    const retry = await analyse('TXT-001', 'test-generation-001');
    assert.equal(retry.exigence.id, draft.id);
    assert.equal((await load()).exigences.length, 4);
    await assert.rejects(() => decide(draft.id, { revision: 0, decision: 'Rejetée', relecteur: 'Test', commentaire: '  ' }));
    assert.equal((await load()).exigences.at(-1)!.statut, 'À valider');
    await assert.rejects(() => decide(draft.id, { revision: 0, decision: 'Corrigée', relecteur: 'Test', libelle: draft.libelle }));
    const corrected = await decide(draft.id, {
      revision: 0, decision: 'Corrigée', relecteur: 'Relecteur test',
      libelle: 'Vérifier l’exposition de Ray sous 48 heures puis faire approuver la fenêtre de maintenance avant tout changement.',
      commentaire: 'Le délai de qualification est ramené à 48 h. La production valide toute intervention.',
    });
    assert.equal(corrected.statut, 'Corrigée');
    assert.equal(corrected.revision, 1);
    assert.equal(corrected.libelle_initial, draft.libelle);
    await assert.rejects(() => decide(draft.id, { revision: 0, decision: 'Validée', relecteur: 'Autre test' }));
    const rejected = await decide('EXG-003', { revision: 0, decision: 'Rejetée', relecteur: 'Test', commentaire: 'Usage du modèle insuffisamment documenté.' });
    assert.equal(rejected.statut, 'Rejetée');
    assert.equal((await load()).historique.filter((event) => event.action === 'décision humaine').length, 2);
    JSON.parse(await readFile(process.env.DATA_FILE, 'utf8'));
  } finally { await rm(temporary, { recursive: true, force: true }); }
});

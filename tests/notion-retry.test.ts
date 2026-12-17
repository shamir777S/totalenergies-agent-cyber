import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('décision conservée pendant une panne Notion, puis PATCH de reprise sans doublon', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'total-notion-'));
  process.env.DATA_FILE = join(temporary, 'veille.json');
  process.env.NOTION_IDS_FILE = join(temporary, 'ids.json');
  process.env.NOTION_TOKEN = 'token-de-test-sans-valeur';
  await copyFile('seed.json', process.env.DATA_FILE);
  await writeFile(process.env.NOTION_IDS_FILE, JSON.stringify({ exigences: { data_source_id: 'test-source' } }));
  const { decide } = await import('../src/service.js');
  const { load } = await import('../src/store.js');
  const { syncRequirement } = await import('../src/agent.js');
  const originalFetch = globalThis.fetch;
  let createCount = 0;
  let patchCount = 0;
  let stored: any;
  try {
    globalThis.fetch = async () => new Response('{}', { status: 503 });
    const row = await decide('EXG-003', { revision: 0, decision: 'Rejetée', commentaire: 'Qualification à compléter.', relecteur: 'Test' });
    assert.equal(row.statut, 'Rejetée');
    assert.equal(row.sync_statut, 'À synchroniser');
    globalThis.fetch = async (url, options) => {
      if (String(url).endsWith('/query')) return Response.json({ results: stored ? [{ id: 'page-test' }] : [] });
      if (options?.method === 'POST') { createCount++; stored = JSON.parse(String(options.body)); }
      if (options?.method === 'PATCH') { patchCount++; stored = JSON.parse(String(options.body)); }
      return Response.json({ id: 'page-test', url: 'https://notion.so/page-test' });
    };
    // La relation vers le texte source doit posséder son identifiant distant.
    const data = await load();
    data.textes.find((item) => item.id === 'TXT-003')!.notion_page_id = 'texte-test';
    const current = data.exigences.find((item) => item.id === 'EXG-003')!;
    await syncRequirement(data, current);
    assert.equal(current.sync_statut, 'Synchronisée');
    await syncRequirement(data, current);
    assert.equal(createCount, 1);
    assert.equal(patchCount, 1);
    assert.equal(stored.properties['Statut validation'].select.name, 'Rejetée');
    assert.equal(stored.properties['Commentaire relecteur'].rich_text[0].text.content, 'Qualification à compléter.');
    assert.equal(stored.properties.Textes.relation[0].id, 'texte-test');
  } finally {
    globalThis.fetch = originalFetch;
    await rm(temporary, { recursive: true, force: true });
  }
});

import 'dotenv/config';
import { atomicWrite, idsPath, load, save, acquireProcessLock } from './store.js';
import { tables, type Table } from './schema.js';
import { getIds, notionRequest, relations, relationNames, upsert, type NotionIds } from './notion.js';

const names: Record<Table, string> = {
  textes: 'Textes', exigences: 'Exigences', controles: 'Contrôles', risques: 'Risques',
  jurisprudence: 'Jurisprudence', lots_action: "Lots d’action",
};
function schema(table: Table): Record<string, any> {
  const properties: Record<string, any> = { Libellé: { title: {} }, UID: { rich_text: {} }, Détails: { rich_text: {} } };
  if (table === 'textes') Object.assign(properties, {
    URL: { url: {} }, Nature: { rich_text: {} },
    Gravité: { select: { options: ['Critique', 'Haute', 'Moyenne'].map((name) => ({ name })) } },
  });
  if (table === 'exigences') Object.assign(properties, {
    'Statut validation': { select: { options: ['À valider', 'Validée', 'Corrigée', 'Rejetée'].map((name) => ({ name })) } },
    'Commentaire relecteur': { rich_text: {} }, Relecteur: { rich_text: {} }, Révision: { number: {} },
    'Objectif métier': { rich_text: {} }, 'Analyse quatre axes': { rich_text: {} }, 'Origine génération': { rich_text: {} },
  });
  if (table === 'lots_action') Object.assign(properties, {
    Responsable: { rich_text: {} }, Échéance: { date: {} }, 'Avancement %': { number: { format: 'number' } },
  });
  return properties;
}

async function main() {
  if (!process.env.NOTION_TOKEN || !process.env.NOTION_PARENT_PAGE_ID) throw new Error('Configurer NOTION_TOKEN et NOTION_PARENT_PAGE_ID dans .env.');
  const release = await acquireProcessLock();
  try {
    let ids = {} as NotionIds;
    try { ids = await getIds(); } catch { /* Premier lancement. */ }
    for (const table of tables) {
      if (ids[table]) continue;
      const database = await notionRequest('databases', 'POST', {
        parent: { type: 'page_id', page_id: process.env.NOTION_PARENT_PAGE_ID },
        title: [{ type: 'text', text: { content: names[table] } }],
        initial_data_source: { properties: schema(table) },
      });
      ids[table] = { database_id: database.id, data_source_id: database.data_sources[0].id, url: database.url };
      await atomicWrite(idsPath, ids);
      console.log(`Base créée : ${names[table]}`);
    }
    for (const table of tables) {
      const props: Record<string, any> = {};
      for (const [field, target] of Object.entries(relations[table] || {})) {
        props[relationNames[field]] = {
          relation: { data_source_id: ids[target].data_source_id, type: 'single_property', single_property: {} },
        };
      }
      if (Object.keys(props).length) await notionRequest(`data_sources/${ids[table].data_source_id}`, 'PATCH', { properties: props });
    }
    const data = await load();
    // L'ordre résout les dépendances des relations avant l'insertion de chaque ligne.
    for (const table of tables) {
      for (const row of data[table]) {
        const result = await upsert(table, row, data, ids);
        row.notion_page_id = result.page_id;
        row.notion_url = result.url;
        row.sync_statut = 'Synchronisée';
        await save(data);
      }
      console.log(`Données reliées : ${names[table]}`);
    }
    console.log('Initialisation terminée. Démarrer maintenant le service et Streamlit.');
  } finally { await release(); }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });

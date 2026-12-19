import { readFile } from 'node:fs/promises';
import { idsPath } from './store.js';
import type { Row, Table, Dataset } from './schema.js';

export type NotionIds = Record<Table, { database_id: string; data_source_id: string; url: string }>;
export const relations: Partial<Record<Table, Record<string, Table>>> = {
  exigences: { textes: 'textes' },
  controles: { exigences: 'exigences' },
  risques: { textes: 'textes', controles: 'controles' },
  jurisprudence: { textes: 'textes', risques: 'risques' },
  lots_action: { controles: 'controles', risques: 'risques' },
};
export const relationNames: Record<string, string> = {
  textes: 'Textes', exigences: 'Exigences', controles: 'Contrôles', risques: 'Risques',
};

export async function notionRequest(path: string, method = 'GET', body?: unknown): Promise<any> {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error('NOTION_TOKEN absent.');
  const response = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': process.env.NOTION_VERSION || '2025-09-03',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    // Ne jamais recopier une réponse fournisseur pouvant contenir du contenu sensible.
    throw new Error(`Notion HTTP ${response.status}. Vérifier les droits et la configuration.`);
  }
  return response.json();
}

export async function getIds(): Promise<NotionIds> {
  try { return JSON.parse(await readFile(idsPath, 'utf8')); }
  catch { throw new Error('Initialiser les six bases avec npm run notion:setup.'); }
}

const rich = (content: string) => (content.match(/.{1,1900}/gsu) || ['']).map(part => ({ type: 'text', text: { content: part } }));
export function properties(table: Table, row: Row, allRows: Dataset): Record<string, any> {
  const props: Record<string, any> = {
    Libellé: { title: rich(row.libelle) },
    UID: { rich_text: rich(row.id) },
    Détails: { rich_text: rich(row.contenu || row.description || row.preuve_attendue || row.applicabilite || '') },
  };
  if (table === 'textes') {
    props.URL = { url: row.url };
    props.Gravité = { select: { name: row.gravite } };
    props.Nature = { rich_text: rich(row.nature) };
  }
  if (table === 'exigences') {
    props['Statut validation'] = { select: { name: row.statut } };
    props['Commentaire relecteur'] = { rich_text: rich(row.commentaire_relecteur || '') };
    props.Relecteur = { rich_text: rich(row.relecteur || '') };
    props.Révision = { number: row.revision || 0 };
    props['Objectif métier'] = { rich_text: rich(row.objectif_metier || '') };
    props['Analyse quatre axes'] = { rich_text: rich(JSON.stringify(row.axes || {})) };
    props['Origine génération'] = { rich_text: rich(row.origine || 'Exemple pédagogique') };
  }
  if (table === 'lots_action') {
    props.Responsable = { rich_text: rich(row.responsable) };
    props.Échéance = { date: { start: row.echeance } };
    props['Avancement %'] = { number: row.avancement };
  }
  for (const [field, target] of Object.entries(relations[table] || {})) {
    props[relationNames[field]] = {
      relation: (row[field] || []).map((id: string) => {
        const linked = allRows[target].find((item) => item.id === id);
        if (!linked?.notion_page_id) throw new Error(`Relation Notion manquante pour ${id}.`);
        return { id: linked.notion_page_id };
      }),
    };
  }
  return props;
}

export async function upsert(table: Table, row: Row, allRows: Dataset, ids: NotionIds) {
  const dataSourceId = ids[table].data_source_id;
  const props = properties(table, row, allRows);
  // UID stable : une réponse POST perdue ne provoque pas un doublon lors de la reprise.
  let pageId = row.notion_page_id;
  if (!pageId) {
    const found = await notionRequest(`data_sources/${dataSourceId}/query`, 'POST', {
      filter: { property: 'UID', rich_text: { equals: row.id } }, page_size: 2,
    });
    if (found.results.length > 1) throw new Error(`UID Notion dupliqué : ${row.id}.`);
    pageId = found.results[0]?.id;
  }
  const result = pageId
    ? await notionRequest(`pages/${pageId}`, 'PATCH', { properties: props })
    : await notionRequest('pages', 'POST', {
      parent: { type: 'data_source_id', data_source_id: dataSourceId }, properties: props,
    });
  return { page_id: result.id, url: result.url };
}

export async function verifyPage(row: Row) {
  if (!row.notion_page_id) throw new Error('Cette exigence ne possède pas encore de page Notion.');
  const page = await notionRequest(`pages/${row.notion_page_id}`);
  return {
    page_id: page.id, url: page.url,
    libelle: page.properties.Libellé.title.map((item: any) => item.plain_text).join(''),
    statut: page.properties['Statut validation'].select?.name,
    commentaire: page.properties['Commentaire relecteur'].rich_text.map((item: any) => item.plain_text).join(''),
    revision: page.properties.Révision.number,
  };
}

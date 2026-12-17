import 'dotenv/config';
import { createServer, type IncomingMessage } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { analyse, syncRequirement } from './agent.js';
import { decide, ConflictError } from './service.js';
import { load, exclusive, acquireProcessLock } from './store.js';
import { getIds, verifyPage } from './notion.js';

async function body(request: IncomingMessage) {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 32000) throw new Error('Requête trop volumineuse.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}
function authorized(request: IncomingMessage) {
  const expected = Buffer.from(`Bearer ${process.env.SERVICE_TOKEN}`);
  const actual = Buffer.from(request.headers.authorization || '');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
async function main() {
  if (!process.env.SERVICE_TOKEN || process.env.SERVICE_TOKEN.length < 16) throw new Error('Configurer SERVICE_TOKEN avec au moins 16 caractères.');
  const release = await acquireProcessLock();
  let activeAnalysis = false;
  const server = createServer(async (request, response) => {
    const send = (status: number, result: unknown) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(result));
    };
    if (!authorized(request)) { send(401, { error: 'Authentification requise.' }); return; }
    const path = new URL(request.url || '/', 'http://localhost').pathname;
    try {
      if (path === '/api/data' && request.method === 'GET') {
        let notionBases = {};
        try { notionBases = await getIds(); } catch { /* Mode local. */ }
        send(200, { data: await load(), mode: process.env.AGENT_MODE || 'demo', notion: !!process.env.NOTION_TOKEN, notion_bases: notionBases });
      } else if (path === '/api/analyse' && request.method === 'POST') {
        const input = z.object({ texte_id: z.string().min(1), generation_key: z.string().min(8).max(100) }).strict().parse(await body(request));
        if (activeAnalysis) { send(409, { error: 'Une analyse est déjà en cours.' }); return; }
        activeAnalysis = true;
        try { send(200, await analyse(input.texte_id, input.generation_key)); }
        finally { activeAnalysis = false; }
      } else if (/^\/api\/exigences\/[^/]+\/decision$/.test(path) && request.method === 'POST') {
        send(200, await decide(path.split('/')[3], await body(request)));
      } else if (/^\/api\/exigences\/[^/]+\/sync$/.test(path) && request.method === 'POST') {
        send(200, await exclusive(async () => {
          const data = await load();
          const row = data.exigences.find((item) => item.id === path.split('/')[3]);
          if (!row) throw new Error('Exigence inconnue.');
          return syncRequirement(data, row);
        }));
      } else if (/^\/api\/exigences\/[^/]+\/proof$/.test(path) && request.method === 'GET') {
        const data = await load();
        const row = data.exigences.find((item) => item.id === path.split('/')[3]);
        if (!row) throw new Error('Exigence inconnue.');
        const notion = await verifyPage(row);
        send(200, { local: row, notion, concordance: row.libelle === notion.libelle && row.statut === notion.statut && row.revision === notion.revision && row.commentaire_relecteur === notion.commentaire });
      } else { send(404, { error: 'Route inconnue.' }); }
    } catch (error) {
      const status = error instanceof ConflictError ? 409 : 400;
      send(status, { error: error instanceof Error ? error.message.slice(0, 500) : 'Erreur de traitement.' });
    }
  });
  server.listen(Number(process.env.AGENT_PORT || 8787), '127.0.0.1', () => console.log('Service disponible sur 127.0.0.1, authentification activée.'));
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => server.close(async () => { await release(); process.exit(0); }));
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });

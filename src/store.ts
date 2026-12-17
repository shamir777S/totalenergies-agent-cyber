import { readFile, writeFile, rename, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Dataset } from './schema.js';

export const dataPath = resolve(process.env.DATA_FILE || 'veille_ds.json');
export const idsPath = resolve(process.env.NOTION_IDS_FILE || 'notion_ids.json');
let queue: Promise<unknown> = Promise.resolve();

// Une seule instance serveur possède le JSON. Les requêtes concurrentes sont sérialisées.
export function exclusive<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation);
  queue = result.catch(() => undefined);
  return result;
}

export async function atomicWrite(path: string, value: unknown) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
  await rename(temporary, path);
}

export async function load(): Promise<Dataset> {
  return JSON.parse(await readFile(dataPath, 'utf8'));
}
export async function save(data: Dataset) { await atomicWrite(dataPath, data); }

export async function acquireProcessLock() {
  const path = `${dataPath}.lock`;
  try { await mkdir(path); }
  catch { throw new Error('Un service possède déjà le fichier, ou un verrou résiduel doit être vérifié.'); }
  await writeFile(`${path}/owner.json`, JSON.stringify({ pid: process.pid, date: new Date().toISOString() }));
  const release = async () => { await rm(path, { recursive: true, force: true }); };
  return release;
}

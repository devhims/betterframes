import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import digests from '../data/free-study-digests.json' with {type:'json'};

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

export async function prepareFreeStudies(free: {collection:string;module?:string}[]) {
  const allowed = new Set(free.filter(item => item.collection === 'imported').map(item => item.module));
  const queue = Object.entries(digests);
  for (const [path, checksum] of queue) {
    if (!allowed.has(path) || !/^\/registry\/(studies|presets)\/[a-z0-9-]+\.mjs$/.test(path) || !/^[a-f0-9]{64}$/.test(checksum)) {
      throw Error('Invalid Free release pin: ' + path);
    }
  }

  async function prepare([path, checksum]: [string,string]) {
    const target = resolve(publicRoot, '.' + path);
    try {
      if (digest(await readFile(target)) === checksum) return;
    } catch (error) {
      if (!(error instanceof Error) || !("code" in error) || error.code !== 'ENOENT') throw error;
    }
    let bytes;
    if (process.env.BETTERFRAMES_FREE_REGISTRY_DIR) {
      bytes = await readFile(resolve(process.env.BETTERFRAMES_FREE_REGISTRY_DIR, '.' + path));
    } else {
      const response = await fetch(new URL(path, 'https://betterframes.dev'), {signal: AbortSignal.timeout(30000)});
      if (!response.ok) throw Error('Free release unavailable: ' + path + ' (HTTP ' + response.status + ')');
      bytes = Buffer.from(await response.arrayBuffer());
    }
    if (digest(bytes) !== checksum) throw Error('Free release checksum mismatch: ' + path);
    await mkdir(dirname(target), {recursive:true});
    const temp = target + '.' + randomUUID() + '.tmp';
    try {
      await writeFile(temp, bytes);
      await rename(temp, target);
    } finally {
      await rm(temp, {force:true});
    }
  }

  async function worker() {
    while (queue.length) await prepare(queue.pop()!);
  }
  await Promise.all(Array.from({length: Math.min(queue.length, 6)}, worker));
}

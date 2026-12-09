import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import digests from '../data/free-module-digests.json' with {type:'json'};

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

export async function prepareFreeModules(free: {module?:string}[]) {
  const allowed = new Set(free.map(item => item.module));
  const queue = Object.entries(digests);
  for (const [path, checksum] of queue) {
    if (!allowed.has(path) || !/^\/registry\/(modules|presets)\/[a-z0-9-]+\.mjs$/.test(path) || !/^[a-f0-9]{64}$/.test(checksum)) {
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
    async function download(source: string) {
      if (process.env.BETTERFRAMES_FREE_REGISTRY_DIR) {
        try {
          return await readFile(resolve(process.env.BETTERFRAMES_FREE_REGISTRY_DIR, '.' + source));
        } catch (error) {
          if (error instanceof Error && "code" in error && error.code === 'ENOENT') return null;
          throw error;
        }
      }
      const response = await fetch(new URL(source, 'https://betterframes.dev'), {signal: AbortSignal.timeout(30000)});
      if (response.status === 404) return null;
      if (!response.ok) throw Error('Free release unavailable: ' + source + ' (HTTP ' + response.status + ')');
      return Buffer.from(await response.arrayBuffer());
    }
    let bytes: Buffer | null = null;
    let siteError: unknown;
    try {
      bytes = await download(path);
    } catch (error) {
      if (process.env.BETTERFRAMES_FREE_REGISTRY_DIR) throw error;
      siteError = error;
    }
    // Production can still serve an older revision while a PR is being built.
    // A site timeout must also let the builder try the immutable object.
    if (!process.env.BETTERFRAMES_FREE_REGISTRY_DIR && (!bytes || digest(bytes) !== checksum)) {
      const url = new URL('/free-modules/' + checksum + '.mjs', 'https://media.betterframes.dev');
      try {
        const response = await fetch(url, {headers: {'User-Agent': 'BetterFrames-RegistryBuilder/1.0'}, signal: AbortSignal.timeout(30000)});
        if (response.ok) bytes = Buffer.from(await response.arrayBuffer());
        else if (response.status !== 404) throw Error('HTTP ' + response.status);
      } catch (error) {
        throw Error('Could not download the verified Free revision for ' + path, {cause: error});
      }
    }
    if (!bytes && siteError) throw Error('Free release unavailable: ' + path, {cause: siteError});
    if (!bytes) throw Error('Free release unavailable: ' + path + ' (HTTP 404)');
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

import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import digests from '../data/free-module-digests.json' with {type:'json'};
import renamed from '../data/free-module-renames.json' with {type:'json'};
import rules from '../data/leftover-rules.json' with {type:'json'};

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

// One-time bridge for the module folder rename (/registry/studies/ to /registry/modules/). Until a
// deploy serves the modules at their new paths, a missing module is read at its old path, checked
// against its old checksum, and rewritten with data/leftover-rules.json, the same ordered rules the
// rename tool used, so it matches the new checksum byte for byte. Remove this,
// data/free-module-renames.json and data/leftover-rules.json once that deploy is live.
const compiled = (rules as [string, string][]).map(([pattern, replacement]) => [new RegExp(pattern, 'g'), replacement] as const);
const mediaUrl = /https:\/\/media\.betterframes\.dev\/[^\s"'`)<>]*/g;
const applyRules = (text: string) => compiled.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), text);
export function renameLeftovers(text: string) {
  let out = '', last = 0;
  for (const url of text.matchAll(mediaUrl)) {
    out += applyRules(text.slice(last, url.index)) + url[0];
    last = url.index + url[0].length;
  }
  return out + applyRules(text.slice(last));
}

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
    let bytes = await download(path);
    const previous = (renamed as Record<string, {from:string; checksum:string}>)[path];
    if ((!bytes || digest(bytes) !== checksum) && previous) {
      const old = await download(previous.from);
      if (!old) throw Error('Free release unavailable: ' + path + ' (also missing as ' + previous.from + ')');
      if (digest(old) !== previous.checksum) throw Error('Free release checksum mismatch: ' + previous.from);
      bytes = Buffer.from(renameLeftovers(old.toString('utf8')), 'utf8');
    }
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

import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { buildShadcnRegistry } from './shadcn-registry.ts';
import { catalogComponents, reviewedFilms } from './pro-catalog.ts';
import { prepareFreeModules } from './prepare-free-modules.ts';
import {catalogMedia} from '../lib/preview-media.ts';
import tiers from '../data/component-tiers.json' with {type:'json'};
import {components as primitives} from '../components/mockups/primitive-catalog.ts';
import archivedIds from '../data/component-archive.json' with {type:'json'};

const directory = new URL('../public/registry/', import.meta.url);
const index = JSON.parse(await readFile(new URL('index.json', directory), 'utf8'));
const components = catalogComponents(index.components);
const archived = new Set(archivedIds);
const ids = new Set();
for (const item of components) {
  if (ids.has(item.id) || archived.has(item.id) || tiers[item.id] !== item.tier) {
    throw Error('Invalid catalog entry: ' + item.id);
  }
  ids.add(item.id);
  if (item.tier === 'free') {
    const validPaths = ['registry', 'registry/modules', 'registry/presets'].map(dir => '/' + dir + '/' + item.id + '.mjs');
    if (!validPaths.includes(item.module)) throw Error('Unexpected Free module path for ' + item.id);
  } else if (item.tier !== 'pro' || ['module','assets','defaults','files'].some(key => key in item)) {
    throw Error('Invalid Pro preview: ' + item.id);
  }
}
for (const [id, tier] of Object.entries(tiers)) {
  if (tier === 'pro' && !archived.has(id) && !ids.has(id) && !primitives.some(item => item.slug === id)) throw Error('Missing Pro preview: ' + id);
}
const free = components.filter(item => item.tier === 'free');
await prepareFreeModules(free);
await build({
  entryPoints: [fileURLToPath(new URL('../components/motion/recorded-player.ts', import.meta.url))],
  outfile: fileURLToPath(new URL('modules/recorded-player.mjs', directory)),
  format: 'esm', platform: 'browser', target: 'es2022',
});
await buildShadcnRegistry(free, archived);
async function writeIndex(filename, data) {
  const target = new URL(filename, directory);
  const text = JSON.stringify(data, null, 2) + '\n';
  try {
    if (await readFile(target, 'utf8') === text) return;
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== 'ENOENT') throw error;
  }
  const temp = new URL(filename + '.' + randomUUID() + '.tmp', directory);
  try {
    await writeFile(temp, text);
    await rename(temp, target);
  } finally {
    await rm(temp, {force:true});
  }
}
await writeIndex('index.json', {...index, components});
await writeIndex('reviewed-films.json', reviewedFilms(components));

// CDN-backed redirects preserve previously shared preview links on static hosts
// that honor the _redirects format. The local servers use the same manifest.
const redirects = Object.entries(catalogMedia).map(([path,record]) => path+' '+record.url+' 302');
await writeFile(new URL('../public/_redirects',import.meta.url),redirects.join('\n')+'\n');

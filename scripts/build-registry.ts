import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { motionLibrary } from '../components/motion/scenes/index.ts';
import { fontCatalog } from '../lib/font-catalog.ts';
import { buildShadcnRegistry } from './shadcn-registry.ts';
import { catalogComponents, reviewedFilms } from './pro-catalog.ts';
import { prepareFreeStudies } from './prepare-free-studies.ts';
import previewMedia from '../data/preview-media.json' with {type:'json'};
import tiers from '../data/component-tiers.json' with {type:'json'};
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
    const validPaths = ['registry', 'registry/studies', 'registry/presets'].map(dir => '/' + dir + '/' + item.id + '.mjs');
    if (!validPaths.includes(item.module)) throw Error('Unexpected Free module path for ' + item.id);
  } else if (item.tier !== 'pro' || ['module','assets','defaults','files'].some(key => key in item)) {
    throw Error('Invalid Pro preview: ' + item.id);
  }
}
for (const [id, tier] of Object.entries(tiers)) {
  if (tier === 'pro' && !archived.has(id) && !ids.has(id)) throw Error('Missing Pro preview: ' + id);
}
const free = components.filter(item => item.tier === 'free');
await prepareFreeStudies(free);
const license = await readFile(new URL('../node_modules/vgpu/LICENSE', import.meta.url), 'utf8');
await Promise.all(motionLibrary.map(async ({ component }) => {
  const { id } = component;
  if (tiers[id] !== 'free') throw Error('Move the paid scene to pro before building: ' + id);
  const face = component.typeface && fontCatalog.find(font => font.name === component.typeface);
  if (component.typeface && !face) throw Error('Unknown catalog typeface: ' + component.typeface);
  const fontDefines: Record<string,string> = {};
  let fontLicense = '';
  if (face) {
    const bytes = await readFile(new URL('../public' + face.src, import.meta.url));
    fontDefines.__BF_FONT_ASSETS__ = JSON.stringify({[face.src]:'data:font/woff2;base64,' + bytes.toString('base64')});
    fontLicense = '\n/*!\n' + await readFile(new URL('../public' + face.license, import.meta.url), 'utf8') + '\n*/';
  }
  await build({
    entryPoints: [fileURLToPath(new URL('../components/motion/scenes/' + id + '.ts', import.meta.url))],
    outfile: fileURLToPath(new URL(id + '.mjs', directory)),
    bundle: true, format: 'esm', target: 'es2022', platform: 'browser', legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"', ...fontDefines },
    banner: { js: '// ' + component.name + ' · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.' + fontLicense + (component.effectsRenderer === 'vgpu / WebGPU' ? '\n/* vgpu\n' + license + '*/' : '') },
  });
}));
await build({
  entryPoints: [fileURLToPath(new URL('../components/motion/recorded-player.ts', import.meta.url))],
  outfile: fileURLToPath(new URL('studies/recorded-player.mjs', directory)),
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
const redirects = Object.entries(previewMedia).map(([path,record]) => path+' '+record.url+' 302');
await writeFile(new URL('../public/_redirects',import.meta.url),redirects.join('\n')+'\n');

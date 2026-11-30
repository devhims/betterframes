import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { authoredFiles, motionFiles } from './installer-files.mjs';
import { placeholderArt } from './placeholder-art.mjs';
import artworkSizes from '../data/artwork-sizes.json' with {type:'json'};
import artworkEmbeds from '../data/artwork-embeds.json' with {type:'json'};
import approvedLogos from '../data/approved-inline-logos.json' with {type:'json'};
import fontLicenses from '../data/font-licenses.json' with {type:'json'};
const artwork = {sizes:artworkSizes, embeds:artworkEmbeds, approved:approvedLogos};
import { components as primitives } from '../components/mockups/primitive-catalog.ts';

const publicRoot = new URL('../public/', import.meta.url);
const output = new URL('r/', publicRoot);
const root = new URL('../', import.meta.url);
type InstallerFile = {path: string; type: string; target: string; content: string};

// Inspect the distributed modules, including subpath imports such as react/jsx-runtime.
async function readPackageImports(components: {module:string; id:string; peers?:string[]}[]) {
  const { metafile } = await build({
    absWorkingDir: fileURLToPath(publicRoot),
    entryPoints: components.map(item => item.module.slice(1)),
    bundle: true, format: 'esm', packages: 'external', outdir: 'r',
    write: false, metafile: true,
  });
  return new Map(components.map(item => {
    const { imports } = metafile.inputs[item.module.slice(1)];
    const packages = imports.map(({ path, external }) => {
      if (!external || !/^(?:@[\w.-]+\/)?[\w-][\w.-]*(?:\/|$)/.test(path)) {
        throw new Error('Unexpected import in ' + item.id + ': ' + path);
      }
      return path.split('/').slice(0, path.startsWith('@') ? 2 : 1).join('/');
    });
    const peers = [...new Set(packages)].sort();
    if (peers.join() !== [...(item.peers ?? [])].sort().join()) {
      throw new Error('Update the peers for ' + item.id + ' to match its imports: ' + peers.join(', '));
    }
    return [item.id, peers];
  }));
}

export async function buildShadcnRegistry(components, archived) {
  await mkdir(output, { recursive: true });
  const items: {name:string; type:string; title:string; description:string; dependencies:string[]; files:Omit<InstallerFile,"content">[]}[] = [];
  async function writeItem(id, title, description, dependencies:string[], files:InstallerFile[], docs?:string) {
    if (items.some(item => item.name === id)) throw new Error('Duplicate registry item: ' + id);
    const metadata = { name: id, type: 'registry:component', title, description, dependencies };
    const item = { $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...metadata, files, docs };
    await writeFile(new URL(id + '.json', output), JSON.stringify(item) + '\n');
    items.push({ ...metadata, files: files.map(({ content, ...file }) => file) });
  }

  const packageImports = await readPackageImports(components);
  for (const item of components) {
    const source = await readFile(new URL(item.module.slice(1), publicRoot), 'utf8');
    // React and its JSX runtime are supplied by the host React app.
    const dependencies = packageImports.get(item.id)!.filter(peer => peer !== 'react');
    let files = await authoredFiles(root, item.id) ?? motionFiles(item, source);
    // Installed copies use generated placeholders and embedded logos and fonts; the website preview keeps
    // the film artwork. The flag drives the page note, so it must match what the installer does.
    const context = {...artwork, id:item.id, licenses:new Set<string>(), placeholders:0};
    files = files.map(file => ({...file, content: placeholderArt(file.content, context)}));
    if (Boolean(context.placeholders) !== Boolean(item.placeholderImages)) throw Error('placeholderImages does not match the installer for ' + item.id);
    if (context.licenses.size) files.push({path:item.id + '-font-license.txt', type:'registry:file', target:'@components/betterframes/' + item.id + '-font-license.txt',
      content:[...context.licenses].sort().map(key => fontLicenses[key]).join('\n\n' + '-'.repeat(72) + '\n\n')});
    const presetDocs=item.presets?'Set the preset property to one of '+item.presets.map(option=>option.id).join(', ')+'.':'';
    const fontDocs=item.typeface?'Call await prepare() before drawing the first frame to load the bundled '+item.typeface+' font.':'';
    const docs=[fontDocs,presetDocs].filter(Boolean).join(' ')||undefined;
    await writeItem(item.id, item.name, item.description, dependencies,
      files, docs);
  }

  for (const { slug, name, blurb, pro } of primitives) {
    if (pro || archived.has(slug) || components.some(item => item.id === slug)) continue;
    const files = await authoredFiles(root, slug);
    if (!files) throw Error('Missing primitive source for ' + slug);
    await writeItem(slug, name, blurb, [], files);
  }

  const published = new Set(['registry.json', ...items.map(item => item.name + '.json')]);
  for (const file of await readdir(output)) {
    if (published.has(file)) continue;
    if (!/^[a-z0-9-]+\.json$/.test(file)) {
      throw Error('Unexpected file in generated Free installer directory: ' + file);
    }
    await rm(new URL(file, output));
  }
  await writeFile(new URL('registry.json', output), JSON.stringify({
    $schema: 'https://ui.shadcn.com/schema/registry.json', name: '@betterframes', items,
    homepage: process.env.SITE_URL || 'https://betterframes.dev',
  }, null, 2) + '\n');
}

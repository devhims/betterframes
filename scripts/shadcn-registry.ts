import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { components as primitives } from '../components/mockups/primitive-catalog.ts';

const publicRoot = new URL('../public/', import.meta.url);
const output = new URL('r/', publicRoot);
const mockupRoot = new URL('../components/mockups/', import.meta.url);

function componentFile(filename, content) {
  return {
    path: filename, type: 'registry:file',
    target: '@components/betterframes/' + filename, content,
  };
}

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
  const items: {name:string; type:string; title:string; description:string; dependencies:string[]; files:Omit<ReturnType<typeof componentFile>,"content">[]}[] = [];
  async function writeItem(id, title, description, dependencies:string[], files:ReturnType<typeof componentFile>[], docs?:string) {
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
    const content = item.format === 'react' ? '"use client";\n' + source : source;
    const assets = item.assets
      ? 'For the supplied artwork and fonts, extract ' + item.assets + ' from the Better Frames site into your public directory.'
      : undefined;
    const presetDocs=item.presets?'Set the preset property to one of '+item.presets.map(option=>option.id).join(', ')+'.':'';
    const fontDocs=item.typeface?'Call await prepare() before drawing the first frame to load the bundled '+item.typeface+' font.':'';
    const docs=[assets,fontDocs,presetDocs].filter(Boolean).join(' ')||undefined;
    await writeItem(item.id, item.name, item.description, dependencies,
      [componentFile(item.id + '.mjs', content)], docs);
  }

  // Reuse the same JSX and animation CSS as the homepage previews.
  const styles = await readFile(new URL('primitives.css', mockupRoot), 'utf8');
  for (const { slug, name, blurb, pro } of primitives) {
    if (pro || archived.has(slug)) continue;
    const exportName = slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('');
    const result = await build({
      stdin: { contents: `import { ${exportName} } from './primitives.tsx';
        export default function Preview() {
          return <div className="betterframes-preview"><div className="pv"><${exportName}/></div></div>;
        }`, loader: 'jsx', resolveDir: fileURLToPath(mockupRoot) },
      bundle: true, write: false, format: 'esm', jsx: 'automatic', external: ['react'],
    });
    const content = 'import "./betterframes-previews.css";\n' + result.outputFiles[0].text;
    await writeItem(slug, name, blurb, [], [
      componentFile(slug + '.mjs', content), componentFile('betterframes-previews.css', styles),
    ]);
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

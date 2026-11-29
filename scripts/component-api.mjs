// Read the same TypeScript signatures and dependencies that ship to the consumer.
// Only documentation crosses the Pro release boundary.
import ts from 'typescript';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const site = fileURLToPath(new URL('../', import.meta.url));
const [tier, registry] = process.argv.slice(2);
if (!['free', 'pro'].includes(tier) || !registry) throw Error('Expected tier and registry directory');
const json = async file => JSON.parse(await readFile(file, 'utf8'));
const catalog = tier === 'free'
  ? (await json(path.join(site, 'public/registry/index.json'))).components.filter(item => item.tier === tier)
  : await json(path.join(site, 'data/pro-previews.json'));
const packages = await Promise.all(catalog.map(item => json(path.join(registry, item.id + '.json'))));
const sources = new Map();
const virtualRoot = path.join(site, '.component-types');
for (const pkg of packages) {
  for (const file of pkg.files.filter(file => /\.tsx?$/.test(file.path))) {
    sources.set(path.join(virtualRoot, file.path), file.content);
  }
}
const options = {jsx:ts.JsxEmit.ReactJSX, moduleResolution:ts.ModuleResolutionKind.Bundler, module:ts.ModuleKind.ESNext, strict:true, skipLibCheck:true};
const host = ts.createCompilerHost(options);
const diskRead = host.readFile, diskExists = host.fileExists, diskDir = host.directoryExists;
host.fileExists = file => sources.has(file) || diskExists(file);
host.readFile = file => sources.get(file) ?? diskRead(file);
host.directoryExists = dir => dir === virtualRoot || diskDir(dir);
const program = ts.createProgram([...sources.keys()], options, host);
const checker = program.getTypeChecker();
const docs = {};
for (const pkg of packages) {
  const source = program.getSourceFile(path.join(virtualRoot, pkg.name + '.tsx'));
  const entry = source.statements.find(node => ts.isFunctionDeclaration(node) && node.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword));
  if (!entry) throw Error('Missing default component in ' + pkg.name);
  const param = entry.parameters[0];
  const props = {};
  const required = [];
  if (param) {
    const type = checker.getTypeAtLocation(param);
    if (type.flags & ts.TypeFlags.Any) throw Error('Unresolved props for ' + pkg.name);
    for (const prop of checker.getPropertiesOfType(type)) {
      const raw = checker.getTypeOfSymbolAtLocation(prop, param);
      if (!(prop.flags & ts.SymbolFlags.Optional)) required.push(prop.name);
      props[prop.name] = checker.typeToString(raw, param, ts.TypeFormatFlags.NoTruncation)
        .replace(/ \| undefined$/, '').replace(/import\("[^"]+"\)\./g, '');
    }
  }
  docs[pkg.name] = {props, ...(required.length && {required}), ...(pkg.docs?.includes('.zip') && {requiresAssets:true}), dependencies:pkg.dependencies ?? [], fileCount:pkg.files.length,
    prepare: /export\s*\{[^}]*\bprepare\b[^}]*\}/.test(source.text)};
}
const destination = path.join(site, tier === 'free' ? '.private/free-component-api.json' : 'data/pro-component-api.json');
await mkdir(path.dirname(destination), {recursive:true});
await writeFile(destination, JSON.stringify(docs, null, 2) + '\n');

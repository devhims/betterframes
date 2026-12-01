// Write WebP film posters for the media host. Publish them with `npm run previews:publish`.
// Each poster's widths share one content hash, so the catalog only needs a base URL and the widths.
import {createHash} from 'node:crypto';
import {access, mkdir, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, '.private/preview-renders/film-posters');
await mkdir(out, {recursive: true});
const index = {};
let written = 0;
// Film poster sources are kept outside git and the deployed site: YouTube thumbnails in
// .private/film-poster-sources and the recorded films' stills in its recorded-films folder.
const sources = {posters: '.private/film-poster-sources', 'recorded-films': '.private/film-poster-sources/recorded-films'};
for (const dir of Object.values(sources)) {
  // Without the sources this script would write an index with no film posters, and every card would fall back.
  if (!await access(path.join(root, dir)).then(() => true, () => false)) {
    console.error(`Missing ${dir}. Add the source images there before generating film posters.`);
    process.exit(1);
  }
}
for (const [folder, dir] of Object.entries(sources)) {
  const files = (await readdir(path.join(root, dir))).filter(name => name.endsWith('.jpg')).sort();
  for (const name of files) {
    const source = path.join(root, dir, name);
    const {width} = await sharp(source).metadata();
    const widths = [...new Set([192, 384, 768].map(size => Math.min(width, size)))];
    const variants = await Promise.all(widths.map(size =>
      sharp(source).resize({width: size}).webp({quality: 68}).toBuffer()));
    const hash = createHash('sha256');
    for (const variant of variants) hash.update(variant);
    const base = folder + '-' + path.basename(name, '.jpg') + '.' + hash.digest('hex').slice(0, 20);
    await Promise.all(variants.map(async (bytes, i) => {
      const target = path.join(out, base + '.' + widths[i] + '.webp');
      if (await access(target).then(() => true, () => false)) return;
      await writeFile(target, bytes);
      written++;
    }));
    index['/' + folder + '/' + name] = {name: base, widths};
  }
}
// One poster per line keeps diffs readable when a poster changes.
const lines = Object.entries(index).map(([source, entry]) => '  ' + JSON.stringify(source) + ': ' + JSON.stringify(entry));
await writeFile(path.join(root, 'data/film-posters.json'), '{\n' + lines.join(',\n') + '\n}\n');
console.log(`Wrote ${written} WebP files for ${Object.keys(index).length} film posters.`);

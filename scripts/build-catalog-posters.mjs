import {createHash} from 'node:crypto';
import {mkdir, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const out = path.join(publicDir, 'catalog-posters');
await mkdir(out, {recursive: true});
const manifest = {};
for (const folder of ['posters', 'study-film-previews']) {
  const files = (await readdir(path.join(publicDir, folder))).filter(name => name.endsWith('.jpg')).sort();
  for (const name of files) {
    const source = path.join(publicDir, folder, name);
    const {width} = await sharp(source).metadata();
    const widths = [...new Set([192, 384, 768].map(size => Math.min(width, size)))];
    const variants = await Promise.all(widths.map(size =>
      sharp(source).resize({width: size}).webp({quality: 68}).toBuffer()));
    const hash = createHash('sha256');
    for (const variant of variants) hash.update(variant);
    const base = folder + '-' + path.basename(name, '.jpg') + '.' + hash.digest('hex').slice(0, 20);
    await Promise.all(variants.map((bytes, index) => writeFile(path.join(out, base + '.' + widths[index] + '.webp'), bytes)));
    manifest['/' + folder + '/' + name] = {base: '/catalog-posters/' + base, widths};
  }
}
await writeFile(path.join(out, 'index.json'), JSON.stringify(manifest));

// Write WebP card posters for the rendered component previews. Publish them with `npm run previews:publish`.
import {mkdir, readdir, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const renders = fileURLToPath(new URL('../.private/preview-renders/', import.meta.url));
const source = path.join(renders, 'component-previews');
const out = path.join(renders, 'component-posters');
// Grid cards are at most about 380 CSS pixels wide. Interface text stays legible at quality 80.
// Detail pages show the poster large, so each poster also gets a WebP at its full source width.
const sizes = [384, 768];

await mkdir(out, {recursive: true});
const names = (await readdir(source)).filter(name => /^[a-z0-9-]+\.(png|jpg)$/.test(name)).sort();
let written = 0;
for (const name of names) {
  const file = path.join(source, name);
  const {mtimeMs} = await stat(file);
  const {width} = await sharp(file).metadata();
  for (const size of new Set([...sizes.map(size => Math.min(width, size)), width])) {
    const target = path.join(out, path.parse(name).name + '.' + size + '.webp');
    const existing = await stat(target).catch(() => null);
    if (existing && existing.mtimeMs >= mtimeMs) continue;
    await sharp(file).resize({width: size}).webp({quality: 80}).toFile(target);
    written++;
  }
}
// The page backdrop is stretched across the viewport, so it keeps full width at a higher quality.
const backdrop = path.join(source, 'fabric-studio-background.png'), backdropTarget = path.join(out, 'fabric-studio-background-backdrop.webp');
const backdropCurrent = await stat(backdropTarget).catch(() => null);
if (!backdropCurrent || backdropCurrent.mtimeMs < (await stat(backdrop)).mtimeMs) {
  await sharp(backdrop).webp({quality: 92}).toFile(backdropTarget);
  written++;
}
console.log(`Wrote ${written} WebP posters for ${names.length} component previews.`);

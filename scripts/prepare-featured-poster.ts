import {createHash} from 'node:crypto';
import {mkdir, readdir, unlink, writeFile} from 'node:fs/promises';
import {basename, join} from 'node:path';
import reviewed from '../public/registry/reviewed-films.json' with {type:'json'};
import {featuredFilmId} from '../lib/featured-film.ts';
import {posterDirectory} from '../lib/featured-poster.ts';
import {catalogMedia, filmPoster} from '../lib/preview-media.ts';

// Keep the published, content-hashed filenames, but serve the homepage LCP
// image from the existing document connection instead of the media host.
const directory = join('public', posterDirectory);
await mkdir(directory, {recursive:true});
for (const name of await readdir(directory)) {
  if (/^[\w-]+\.[a-f0-9]{20}\.\d+\.webp$/.test(name)) await unlink(join(directory, name));
}

const recording = reviewed.find(film => film.id === featuredFilmId && film.video);
const {cardPoster} = filmPoster(recording?.poster ?? '/posters/' + featuredFilmId + '.jpg');

async function download(url: string) {
  const path = new URL(url).pathname;
  const response = await fetch(url, {signal: AbortSignal.timeout(10000)});
  if (!response.ok) throw Error(path + ' HTTP ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(bytes).digest('hex') !== catalogMedia[path].sha256) {
    throw Error('Poster checksum mismatch: ' + path);
  }
  return {name: basename(path), bytes};
}

if (cardPoster) {
  // Don't publish partial sets when any download fails verification.
  const files = await Promise.all(cardPoster.widths.map(width =>
    download(cardPoster.base + '.' + width + '.webp')
  )).catch(error => {
    console.warn('Using media host for the featured poster:', error);
    return [];
  });
  for (const {name, bytes} of files) await writeFile(join(directory, name), bytes);
}

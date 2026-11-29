// Logical paths are shared by the renderers. Only verified versioned URLs reach the catalog.
import media from '../data/preview-media.json' with {type:'json'};
import filmPosters from '../data/film-posters.json' with {type:'json'};

// Public aliases cover catalog media. Historical comparison paths belong to the local viewer.
export const catalogMedia = Object.fromEntries(
  Object.entries(media).filter(([path]) => !path.startsWith('/component-review/'))
);

export function publishedPreview(path: string): string {
  const record = media[path];
  if (!record) throw Error('Publish this preview before building the catalog: ' + path);
  return record.url;
}

// Card posters are WebP variants named <preview>.<width>.webp beside each component preview poster.
const logicalPaths = new Map(Object.entries(media).map(([path, record]) => [record.url, path]));
const posterVariants = new Map<string, {width:number; url:string}[]>();
for (const [path, record] of Object.entries(media)) {
  const match = path.match(/^\/component-posters\/([a-z0-9-]+)\.([0-9]+)\.webp$/);
  if (!match) continue;
  const variants = posterVariants.get(match[1]) ?? [];
  variants.push({width: Number(match[2]), url: record.url});
  posterVariants.set(match[1], variants.sort((a, b) => a.width - b.width));
}

// Use the published WebP variants when they exist. Otherwise keep the original poster.
export function cardPoster(url: string) {
  const name = logicalPaths.get(url)?.match(/^\/component-previews\/([a-z0-9-]+)\.(?:png|jpg)$/)?.[1];
  const variants = name ? posterVariants.get(name) : undefined;
  if (!variants) return {poster: url};
  const large = variants.at(-1)!, small = variants.length > 1 ? variants[0] : null;
  // Cards build the srcset, so the page carries each URL once.
  return {poster: large.url, posterWidth: large.width, ...(small && {posterSmall: small.url})};
}


// Film posters are WebP sets on the media host. A set is used only once every width is published,
// so a new poster keeps its original JPG until `npm run previews:publish` runs.
export function filmPoster(source: string) {
  const entry = (filmPosters as Record<string, {name: string; widths: number[]}>)[source.split('?')[0]];
  const urls = entry?.widths.map(width => media['/film-posters/' + entry.name + '.' + width + '.webp']?.url);
  if (!entry || !urls?.every(Boolean)) return {poster: source, cardPoster: null};
  const largest = urls.at(-1)!;
  return {poster: largest, cardPoster: {base: largest.slice(0, -('.' + entry.widths.at(-1) + '.webp').length), widths: entry.widths}};
}

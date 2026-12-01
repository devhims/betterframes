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

function publishedVariants(url: string) {
  const name = logicalPaths.get(url)?.match(/^\/component-previews\/([a-z0-9-]+)\.(?:png|jpg)$/)?.[1];
  return name ? posterVariants.get(name) : undefined;
}

// Cards use the 384 and 768 px variants when they exist. Otherwise they keep the original poster.
export function cardPoster(url: string) {
  const variants = publishedVariants(url)?.filter(({width}) => width <= 768);
  if (!variants?.length) return {poster: url};
  const large = variants.at(-1)!, small = variants.length > 1 ? variants[0] : null;
  // Cards build the srcset, so the page carries each URL once.
  return {poster: large.url, posterWidth: large.width, ...(small && {posterSmall: small.url})};
}

// Detail pages show one large poster as the video poster, which has no srcset, so use the widest variant.
export function detailPoster(url: string) {
  return publishedVariants(url)?.at(-1)?.url ?? url;
}


// Film posters are WebP sets on the media host. A set is used only once every width is published.
// Until then the film shows the fallback, which defaults to the source image.
export function filmPoster(source: string, fallback = source) {
  const entry = (filmPosters as Record<string, {name: string; widths: number[]}>)[source.split('?')[0]];
  const urls = entry?.widths.map(width => media['/film-posters/' + entry.name + '.' + width + '.webp']?.url);
  if (!entry || !urls?.every(Boolean)) return {poster: fallback, cardPoster: null};
  const largest = urls.at(-1)!;
  return {poster: largest, cardPoster: {base: largest.slice(0, -('.' + entry.widths.at(-1) + '.webp').length), widths: entry.widths}};
}

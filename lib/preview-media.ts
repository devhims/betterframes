// Logical paths are shared by the renderers. Only verified versioned URLs reach the catalog.
import media from '../data/preview-media.json' with {type:'json'};

// Public aliases cover catalog media. Historical comparison paths belong to the local viewer.
export const catalogMedia = Object.fromEntries(
  Object.entries(media).filter(([path]) => !path.startsWith('/component-review/'))
);

export function publishedPreview(path: string): string {
  const record = media[path];
  if (!record) throw Error('Publish this preview before building the catalog: ' + path);
  return record.url;
}

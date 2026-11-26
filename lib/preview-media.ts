// Logical paths are shared by the renderers. Only verified versioned URLs reach the catalog.
import media from '../data/preview-media.json' with {type:'json'};

export function publishedPreview(path: string): string {
  const record = media[path];
  if (!record) throw Error('Publish this preview before building the catalog: ' + path);
  return record.url;
}

import type {ComponentEntry} from './catalog-types.ts';
import {catalogMedia} from './preview-media.ts';

// An alternate film needs its own poster, clip and deep link. Keep the base
// component's card and source credits intact on its original film page.
export function filmPresets(item: ComponentEntry) {
  return (item.presets ?? []).flatMap(preset => {
    const source = preset.source;
    if (!source?.id || source.id === item.source?.id || !source.page) return [];
    const poster = catalogMedia['/component-previews/' + item.id + '--' + preset.id + '.png'];
    if (!poster) return [];
    return [{
      name: preset.name, clip: preset.clip, poster: poster.url,
      preview: item.preview + '?preset=' + encodeURIComponent(preset.id),
      source: {...source, id:source.id, page:source.page, title:source.title ?? source.film, company:source.company ?? source.creator}
    }];
  });
}

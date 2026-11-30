import type {ComponentEntry, ReviewedFilm, SourceCredit} from './catalog-types.ts';
import {sourceTime} from './source-link.ts';
import {canonicalFilmId} from './film-editions.ts';

// Registry source IDs identify individual films, including when a component
// has been studied in more than one film. Count each film once per component.
export function homepageCatalog<T extends {id:string}>(films: T[], registry: {id:string; name:string; fps?:number; sources?:SourceCredit[]; source?:SourceCredit | null}[]) {
  const partsByFilm = new Map<string, {slug:string; at:number | null}[]>(films.map(film => [film.id, []]));
  const components: {slug:string; name:string; films:number}[] = [];
  for (const item of registry) {
    const credits = new Map<string,number | null>();
    for (const source of item.sources ?? (item.source ? [item.source] : [])) {
      const id = partsByFilm.has(source.id) ? source.id : canonicalFilmId(source.id);
      if (!partsByFilm.has(id)) continue;
      // A time in an alternate cut is valid only on that cut's player.
      const at = id === source.id ? sourceTime(source, item.fps) : null;
      const previous = credits.get(id);
      if (previous == null || (at != null && at < previous)) credits.set(id, at);
    }
    if (!credits.size) continue;
    components.push({slug:item.id, name:item.name, films:credits.size});
    for (const [filmId, at] of credits) partsByFilm.get(filmId)!.push({slug:item.id, at});
  }
  components.sort((a,b) => a.name.localeCompare(b.name));
  return {
    films: films.map(film => ({
      ...film,
      parts: partsByFilm.get(film.id)!.sort((a,b) => (a.at ?? Infinity) - (b.at ?? Infinity)),
    })),
    components,
  };
}

// The reviewed-film index already resolves aliases such as the Base44 cut to its
// film page. Only films with their own recording belong alongside the YouTube rows.
export function recordedFilmSummaries(reviewedFilms: ReviewedFilm[], registry: ComponentEntry[]) {
  const byId = new Map(registry.map(component => [component.id, component]));
  return reviewedFilms.filter(film => film.video && film.components.length).map(film => {
    const components = film.components.map(id => byId.get(id)!);
    const credit = components[0].sources.find(source => source.id === film.id);
    const styles = new Set(components.flatMap(c => [c.category, ...(c.appearance || []), ...(c.motion || [])]));
    const seconds = Math.round(film.seconds ?? 0);
    return {
      id:film.id, page:film.page, product:film.title, title:film.title,
      company:credit?.company || '', channel:credit?.creator || '', category:film.category ?? '',
      style:[...styles].join(', '), note:film.scope, date:'', views:null,
      seconds:film.seconds ?? 0, duration:Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0'),
      poster:film.poster, storyboard:film.storyboard,
    };
  });
}

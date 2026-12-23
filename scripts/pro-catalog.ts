import type {ComponentEntry, ReviewedFilm} from '../lib/catalog-types.ts';
// Rebuild the paid portion from the public metadata export; Free entries are maintained in this checkout.
import {existsSync} from 'node:fs';
import previews from '../data/pro-previews.json' with {type:'json'};
import reviews from '../data/film-segments.json' with {type:'json'};
import recordedFilms from '../data/recorded-films.json' with {type:'json'};
import brands from '../data/film-brands.json' with {type:'json'};
import additional from '../data/additional-film-credits.json' with {type:'json'};
import legacyTransitions from '../data/legacy-transition-roles.json' with {type:'json'};
import editorialUses from '../data/component-use-cases.json' with {type:'json'};
import {filmCompany, readFilmCatalog} from '../lib/film-credits.ts';
import {canonicalComponentType} from '../lib/component-type.ts';
import {publishedPreview} from '../lib/preview-media.ts';
import {filmPresets} from '../lib/film-presets.ts';

const transitionIds = new Set(legacyTransitions);
const csv = new URL('../data/films.csv', import.meta.url);
const byFilm = new Map((existsSync(csv) ? readFilmCatalog(csv) : []).map(row =>
  [new URL(row.youtube_url).searchParams.get('v'), {title:row.title, company:filmCompany(row)}]));

function credit(source) {
  const film = byFilm.get(source.id);
  return {...source, title:film?.title ?? source.title ?? source.film,
    company:film?.company ?? source.company ?? brands[source.id] ?? source.creator ?? null};
}

// Discard report links from older snapshots and exports before publishing the catalog.
function publicEntry<T extends {id:string}>(entry: T & {motionReview?:unknown; presetReview?:unknown; reuseReview?:unknown}) {
  const {motionReview, presetReview, reuseReview, ...item} = entry;
  return item;
}

export function catalogComponents(existing, exported: ComponentEntry[] = previews) {
  const components = existing.filter(item => item.tier === 'free').map(publicEntry);
  for (const {catalogPosition, ...item} of exported.map(publicEntry)) {
    if (item.tier !== 'pro') throw Error('Invalid tier in Pro export: ' + item.id);
    item.type = canonicalComponentType(item.type);
    item.poster = publishedPreview(item.poster);
    item.clip = publishedPreview(item.clip);
    item.useCases = editorialUses[item.id] ?? item.useCases;
    if (!item.useCases?.length) throw Error('Missing editorial use for ' + item.id);
    if (item.source && byFilm.has(item.source.id)) {
      item.source = credit(item.source);
      item.sources = item.sources.map(s => byFilm.has(s.id) ? credit(s) : s);
    }
    for (const [id, {shots}] of Object.entries(additional)) {
      if (!shots[item.id] || item.sources.some(s => s.id === id)) continue;
      const film = recordedFilms.find(s => s.id === id);
      const source = film ? {id, film:film.title, video:film.video, page:film.page}
        : {id, film:byFilm.get(id)?.title, video:'https://www.youtube.com/watch?v=' + id, page:'/films/' + id + '/'};
      if (!source.film) throw Error('Missing credited film: ' + id);
      item.sources = [...item.sources, {...credit(source), ...shots[item.id]}];
    }
    if (item.presets) item.presets = item.presets.map(({id,name,tier,clip,frames,source}) => ({
      id,name,tier,clip:publishedPreview(clip),...(frames && {frames}),...(source && {source}),
    }));
    components.splice(catalogPosition ?? components.length, 0, item);
  }
  // Preserve older role labels and make handoffs discoverable across both tiers.
  for (const item of components) {
    const roles = item.roles ?? [];
    if ((roles.includes('Scene transition') || transitionIds.has(item.id)) && !roles.includes('Transition')) {
      item.roles = [...roles, 'Transition'];
    }
  }
  return components;
}

export function reviewedFilms(components) {
  const chapters = new Map(Object.entries(reviews).map(([id, review]) =>
    [id, new Set<string>('sequences' in review ? review.sequences.map(row => row.layerId) : [])] as const));
  const films = new Map<string,ReviewedFilm>(recordedFilms.map(film => {
    const id = film.id === '005' ? 'base44-superagent' : film.id;
    return [id, {...film, ...(id !== film.id && {id, catalogId:film.id}), components:[]}];
  }));
  for (const item of components) {
    for (const source of [...(item.sources ?? []), ...filmPresets(item).map(p => p.source)]) {
      if (!films.has(source.id)) films.set(source.id, {id:source.id, title:source.title,
        company:source.company, page:source.page, scope:'Source shot review', components:[]});
      const film = films.get(source.id)!;
      const ids = chapters.get(source.id)?.has(item.id) ? (film.sequences ??= []) : film.components;
      if (!ids.includes(item.id)) ids.push(item.id);
    }
  }
  return [...films.values()].sort((a,b) => a.title.localeCompare(b.title));
}

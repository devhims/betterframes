import type {ComponentEntry, ReviewedFilm} from '../lib/catalog-types.ts';
// Rebuild the paid portion from the public metadata export; Free entries are maintained in this checkout.
import {existsSync} from 'node:fs';
import previews from '../data/pro-previews.json' with {type:'json'};
import studies from '../data/source-studies.json' with {type:'json'};
import brands from '../data/study-brands.json' with {type:'json'};
import additional from '../data/additional-film-credits.json' with {type:'json'};
import editorialUses from '../data/component-use-cases.json' with {type:'json'};
import {filmCompany, readFilmCatalog} from '../lib/film-credits.ts';
import {canonicalComponentType} from '../lib/component-type.ts';
import {publishedPreview} from '../lib/preview-media.ts';

const csv = new URL('../data/films.csv', import.meta.url);
const byFilm = new Map((existsSync(csv) ? readFilmCatalog(csv) : []).map(row =>
  [new URL(row.youtube_url).searchParams.get('v'), {title:row.title, company:filmCompany(row)}]));

function credit(source) {
  const film = byFilm.get(source.id);
  return {...source, title:film?.title ?? source.title ?? source.film,
    company:film?.company ?? source.company ?? brands[source.id] ?? source.creator ?? null};
}

function reviewLink(path) {
  return path.replace('/component-review/', '/reviews/').replace(/\.html(?=#|$)/, '/');
}

export function catalogComponents(existing, exported: ComponentEntry[] = previews) {
  const components = existing.filter(item => item.tier === 'free');
  for (const {catalogPosition, ...item} of exported) {
    if (item.tier !== 'pro') throw Error('Invalid tier in Pro export: ' + item.id);
    item.type = canonicalComponentType(item.type);
    item.poster = publishedPreview(item.poster);
    item.clip = publishedPreview(item.clip);
    item.useCases = editorialUses[item.id] ?? item.useCases;
    if (!item.useCases?.length) throw Error('Missing editorial use for ' + item.id);
    if (item.collection === 'project' && item.source && byFilm.has(item.source.id)) {
      item.source = credit(item.source);
      item.sources = item.sources.map(s => byFilm.has(s.id) ? credit(s) : s);
    }
    for (const [id, {shots}] of Object.entries(additional)) {
      if (!shots[item.id] || item.sources.some(s => s.id === id)) continue;
      const study = studies.find(s => s.id === id);
      const source = study ? {id, film:study.title, video:study.video, page:study.page}
        : {id, film:byFilm.get(id)?.title, video:'https://www.youtube.com/watch?v=' + id, page:'/film/' + id + '/'};
      if (!source.film) throw Error('Missing credited film: ' + id);
      item.sources = [...item.sources, {...credit(source), ...shots[item.id]}];
    }
    if (item.presets) item.presets = item.presets.map(({id,name,tier,clip,frames,source}) => ({
      id,name,tier,clip:publishedPreview(clip),...(frames && {frames}),...(source && {source}),
    }));
    if (item.motionReview) item.motionReview = {...item.motionReview, href:reviewLink(item.motionReview.href)};
    if (item.presetReview) item.presetReview = reviewLink(item.presetReview);
    if (item.reuseReview) item.reuseReview = reviewLink(item.reuseReview);
    components.splice(catalogPosition ?? components.length, 0, item);
  }
  return components;
}

export function reviewedFilms(components) {
  const films = new Map<string,ReviewedFilm>(studies.map(study => {
    const id = study.id === '005' ? 'base44-superagent-study' : study.id;
    return [id, {...study, ...(id !== study.id && {id, catalogId:study.id}), components:[]}];
  }));
  for (const item of components) {
    for (const source of item.sources ?? []) {
      if (!films.has(source.id)) films.set(source.id, {id:source.id, title:source.title,
        company:source.company, page:source.page, scope:'Source shot study', components:[]});
      const ids = films.get(source.id)!.components;
      if (!ids.includes(item.id)) ids.push(item.id);
    }
  }
  return [...films.values()].sort((a,b) => a.title.localeCompare(b.title));
}

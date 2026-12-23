import type {ComponentEntry, ReviewedFilm} from './catalog-types.ts';
import {sourceTime} from './source-link';
import {filmPresets} from './film-presets.ts';
import path from 'node:path';
import { readFilmCatalog, filmCompany } from './film-credits.ts';
import { recordedFilmSummaries } from './homepage-catalog.ts';
import { canonicalFilmId, mergeFilmEditions } from './film-editions.ts';
import reviewedFilms from '../public/registry/reviewed-films.json';
import registry from '../public/registry/index.json';
import filmPlayback from '../data/film-playback.json';
import previewMedia from '../data/preview-media.json';
import channels from './channels.json';
import {featuredFilmId} from './featured-film.ts';
import {cardPoster, filmPoster, publishedPreview} from './preview-media.ts';

// YouTube reports that this publisher permits playback only on its watch page.
const externalPlaybackOnly = new Set(filmPlayback.watchPageOnly);
export const filmClip = id => externalPlaybackOnly.has(id) ? null : previewMedia['/film-previews/'+id+'.mp4']?.url ?? null;
// Cards use the lighter 480p cut once it is published. The featured card keeps the 720p clip.
export const filmCardClip = id => externalPlaybackOnly.has(id) ? null : previewMedia['/film-card-previews/'+id+'.mp4']?.url ?? filmClip(id);

export function getFilms() {
  return readFilmCatalog(path.join(process.cwd(), 'data/films.csv')).map(r => {
    const id = new URL(r.youtube_url).searchParams.get('v');
    if (!id || !/^[\w-]{11}$/.test(id)) throw new Error('Invalid video URL: ' + r.youtube_url);
    return {
      id, product: r.product, title: r.title, company: filmCompany(r),
      ycCompanyUrl: r.yc_company_url || null,
      channel: r.channel, channelId: r.channel_id || channels[r.channel], category: r.product_category,
      style: r.motion_graphics_style, note: r.storyboard_note, date: r.published_date,
      duration: r.duration_mm_ss, seconds: Number(r.duration_seconds), views: Number(r.views),
      likes: r.likes === '' ? null : Number(r.likes),
      comments: r.comments === '' ? null : Number(r.comments), checked: r.metrics_checked_at_utc,
      url: r.youtube_url, rank: Number(r.rank_by_views),
      embeddable: !externalPlaybackOnly.has(id),
      previewClip: filmClip(id),
      // Films ship only published WebP posters. The source thumbnails stay in .private/film-poster-sources.
      ...filmPoster('/posters/'+id+'.jpg', 'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'),
    };
  });
}

// Only send the fields used to display, search, and sort the library.
export function getFilmSummaries() {
  const published = getFilms().map(film => ({
    id: film.id, product: film.product, title: film.title, company: film.company,
    channel: film.channel, category: film.category, style: film.style, note: film.note, date: film.date,
    duration: film.duration, seconds: film.seconds, views: film.views, poster: film.poster, cardPoster: film.cardPoster,
    previewClip: filmCardClip(film.id),
    ...(film.id === featuredFilmId && {featureClip: film.previewClip}),
  }));
  const recorded = recordedFilmSummaries(reviewedFilms, registry.components).map(film => ({
    ...film, ...(film.poster ? filmPoster(film.poster) : {cardPoster: null}), previewClip: filmCardClip(film.id),
  }));
  return mergeFilmEditions([...published, ...recorded]);
}

// Films with their own recording rather than a YouTube upload. They share the film page and
// play the recording from the media host. The address comes from the film's title.
export function getRecordedFilms() {
  return (reviewedFilms as ReviewedFilm[]).filter(film => film.video && film.page?.startsWith('/films/')).map(film => {
    const credit = (registry.components as ComponentEntry[]).flatMap(c => c.sources ?? []).find(source => source.id === film.id);
    const seconds = Math.round(film.seconds ?? 0);
    return {
      id: film.id, slug: film.page!.split('/')[2], page: film.page!, product: film.title, title: film.title,
      company: credit?.company || '', ycCompanyUrl: null as string | null, channel: credit?.creator || '', channelId: undefined as string | undefined,
      category: film.category ?? '', style: '', note: film.scope, date: '', duration: Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0'),
      seconds: film.seconds ?? 0, views: null as number | null, likes: null as number | null, comments: null as number | null, checked: '',
      url: null as string | null, rank: 0, embeddable: false, previewClip: filmClip(film.id), video: publishedPreview(film.video!),
      ...filmPoster(film.poster ?? '/posters/'+film.id+'.jpg'),
      // The Base44 cut keeps the link to its interactive sequence.
      related: film.id === 'base44-superagent' ? [{page: '/components/base44/', title: 'Play the greeting, reply, and prompt sequence'}] : [],
    };
  });
}

export function getAlternateCuts(id) {
  return reviewedFilms.filter(film => film.id !== id && canonicalFilmId(film.id) === id)
    .map(({title, page}) => ({title, page}));
}

// Prefer the timestamp from the cut being watched. On a canonical film page,
// also include components credited exclusively to an alternate cut.
export type FilmComponentCard = Pick<ComponentEntry,'id' | 'name' | 'preview' | 'poster' | 'clip' | 'tier'> & {
  posterWidth?: number;
  posterSmall?: string;
  sourcePage?: string;
  at: number | null;
  alternate: boolean;
};
export function getFilmComponents(id: string) {
  const cards: FilmComponentCard[] = [];
  const sequences = new Set((reviewedFilms as ReviewedFilm[]).find(film => film.id === id)?.sequences);
  for (const item of registry.components as ComponentEntry[]) {
    if (sequences.has(item.id)) continue;
    const variant = filmPresets(item).find(p => p.source.id === id);
    if (variant) {
      cards.push({id:item.id, name:variant.name, preview:variant.preview, ...cardPoster(variant.poster),
        clip:variant.clip, tier:item.tier, sourcePage:variant.source.page,
        at:sourceTime(variant.source, item.fps), alternate:false});
      continue;
    }
    const sources = item.sources ?? (item.source ? [item.source] : []);
    const source = sources.find(s => s.id === id) ?? sources.find(s => canonicalFilmId(s.id) === id);
    if (!source) continue;
    const {name, preview, poster, clip, tier} = item;
    cards.push({id:item.id, name, preview, ...cardPoster(poster), clip, tier, sourcePage:source.page,
      at:source.reference ? null : sourceTime(source, item.fps), alternate:source.id !== id});
  }
  return cards.sort((a,b) => Number(a.alternate) - Number(b.alternate) ||
    (a.at ?? Infinity) - (b.at ?? Infinity) || a.name.localeCompare(b.name));
}

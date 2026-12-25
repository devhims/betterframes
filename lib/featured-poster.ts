import {existsSync} from 'node:fs';
import {basename, join} from 'node:path';
import {featuredFilmId} from './featured-film.ts';

export const posterDirectory = 'featured-posters';
type Film = {id:string; cardPoster:{base:string; widths:number[]} | null};

// Only use a complete set for this exact revision. Dev and offline builds can
// still use the published srcset when the local copies aren't available.
export function withHomepagePoster<T extends Film>(film: T, root = 'public') {
  const card = film.cardPoster;
  if (film.id !== featuredFilmId || !card?.widths.length) return film;
  const base = '/' + posterDirectory + '/' + basename(card.base);
  if (!card.widths.every(width => existsSync(join(root, base + '.' + width + '.webp')))) return film;
  return {...film, poster: base + '.' + card.widths.at(-1) + '.webp', cardPoster: {...card, base}};
}

// These recordings share a launch with another catalog entry. Their source pages
// and component timings still refer to the individual cuts.
const editions = new Map([
  ['base44-superagent-study', 'mHUVjd8-BF8'],
  ['v2-remix', 'v2-launch'],
]);

export const canonicalFilmId = (id: string) => editions.get(id) ?? id;

export function mergeFilmEditions<T extends {id:string; title?:string; alternateTitles?:string[]}>(films:T[]): (T & {alternateTitles?:string[]})[] {
  const byId = new Map(films.map(film => [film.id, film]));
  for (const [editionId, originalId] of editions) {
    const edition = byId.get(editionId);
    const original = byId.get(originalId);
    if (!edition || !original) continue;
    byId.set(originalId, {...original, alternateTitles: [...(original.alternateTitles ?? []), edition.title ?? edition.id]});
    byId.delete(editionId);
  }
  return [...byId.values()];
}

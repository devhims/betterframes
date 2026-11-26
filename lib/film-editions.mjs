// These recordings share a launch with another catalog entry. Their source pages
// and component timings still refer to the individual cuts.
const editions = new Map([
  ['base44-superagent-study', 'mHUVjd8-BF8'],
  ['v2-remix', 'v2-launch'],
]);

export const canonicalFilmId = id => editions.get(id) ?? id;

export function mergeFilmEditions(films) {
  const byId = new Map(films.map(film => [film.id, film]));
  for (const [editionId, originalId] of editions) {
    const edition = byId.get(editionId);
    const original = byId.get(originalId);
    if (!edition || !original) continue;
    byId.set(originalId, {...original, alternateTitles: [...(original.alternateTitles ?? []), edition.title]});
    byId.delete(editionId);
  }
  return [...byId.values()];
}

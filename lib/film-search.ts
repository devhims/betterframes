const stylePatterns = {
  'Typography': /typograph|kinetic/i,
  'Interfaces': /interface|editor|dashboard|workflow/i,
  'Image collage': /collage|cutout|montage|imagery|image (layers|grid|transform)|album.art/i,
  '3D & devices': /3d|device|phone|render|perspective/i,
  'Illustration & icons': /illustrat|vector|icon|character/i,
  'Abstract graphics': /abstract|gradient|light|shapes/i,
};

export const motionStyles = Object.keys(stylePatterns);
export const sortLabels = {
  views: 'Most viewed',
  date: 'Newest first',
  length: 'Shortest first',
  name: 'Product A–Z',
};
export const defaultFilters = { query: '', company: '', style: '', sort: 'views' };
export const pageSize = 12;

const compareFilms = {
  views: (a, b) => b.views - a.views,
  date: (a, b) => b.date.localeCompare(a.date),
  length: (a, b) => a.seconds - b.seconds,
  name: (a, b) => a.product.localeCompare(b.product),
};

export function searchFilms(films, { query, company, style, sort, builtWith = [] }: {query:string; company:string; style:string; sort:string; builtWith?:string[]}, componentsBySlug?: Record<string,{name:string}>) {
  const term = query.trim().toLowerCase();
  return films.filter(film => {
    if (company && film.company !== company) return false;
    if (style && !stylePatterns[style].test(film.style)) return false;
    if (!builtWith.every(slug => film.parts?.some(part => part.slug === slug))) return false;
    const fields = [film.product, film.title, film.channel, film.company, film.category, film.style, ...(film.alternateTitles ?? [])];
    if (componentsBySlug) fields.push(...film.parts.map(p => componentsBySlug[p.slug].name));
    return fields.join(' ').toLowerCase().includes(term);
  }).sort(compareFilms[sort]);
}

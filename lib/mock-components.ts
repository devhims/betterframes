import { components } from '../components/mockups/primitive-catalog.ts';
export { components };

// Placeholder component library for the homepage mockups.
// Films are tagged from keywords in their motion style and storyboard note, so the
// links are plausible but not curated. Replace with real tags before launch.

// The homepage mockups, in the order the switcher shows them.
export const mockups = [
  { slug: 'a', label: 'A · Breakdown', title: 'Catalog with a film breakdown' },
  { slug: 'b', label: 'B · Index', title: 'Index and live preview' },
  { slug: 'c', label: 'C · Built with', title: 'Filter the catalog by component' },
  { slug: 'd', label: 'D · Shelves', title: 'Search-first with component shelves' },
  { slug: 'e', label: 'E · Combined', title: 'Search hero, film of the week, then the catalog' },
  { slug: 'f', label: 'F · Liquid', title: 'The combined homepage on liquid glass' },
];

export const componentBySlug = Object.fromEntries(components.map(c => [c.slug, c]));

const rules: [RegExp, string[]][] = [
  [/typograph|kinetic|type|word|headline|title/i, ['split-text', 'blur-in']],
  [/prompt|chat|ask|typed|types|search/i, ['prompt-box', 'typewriter']],
  [/interface|editor|dashboard|app|workflow|ui\b/i, ['cursor-click', 'sliding-tab-indicator']],
  [/number|count|chart|stat|data|metric/i, ['number-ticker']],
  [/collage|cutout|photo|montage|imagery|album/i, ['collage-drop', 'card-fan']],
  [/card|tile|panel|window/i, ['card-fan', 'stacked-panel-reveal']],
  [/logo|icon|ring of/i, ['logo-marquee']],
  [/ribbon|line|path|thread/i, ['ribbon-path-draw']],
  [/wipe|transition|cut to|gives way/i, ['mask-wipe']],
  [/3d|device|phone|render|perspective|laptop/i, ['perspective-device-tilt', 'nested-frame-zoom']],
  [/light|glow|gradient|abstract|shape/i, ['light-sweep']],
];

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Two to four components per film, each with the second it first appears.
export function componentsForFilm(film) {
  const text = `${film.style} ${film.note || ''}`;
  const picked: string[] = [];
  for (const [pattern, slugs] of rules) {
    if (pattern.test(text)) for (const slug of slugs) if (!picked.includes(slug)) picked.push(slug);
  }
  let h = hash(film.id);
  while (picked.length < 2) {
    const slug = components[h % components.length].slug;
    if (!picked.includes(slug)) picked.push(slug);
    h = hash(String(h));
  }
  const count = 2 + (hash(film.id + 'n') % 3);
  const chosen = picked.slice(0, Math.min(count, picked.length));
  const seconds = film.seconds || 40;
  return chosen.map((slug, i) => ({ slug, at: Math.round((seconds * (i + 0.6)) / (chosen.length + 0.4)) }));
}

export function clock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// Everything a mockup needs, ready to pass to a client component.
export function mockCatalog(films) {
  const list = films.map(film => ({
    id: film.id, product: film.product, title: film.title, channel: film.channel, company: film.company,
    style: film.style, note: film.note,
    category: film.category, duration: film.duration, seconds: film.seconds, views: film.views,
    date: film.date, poster: film.poster, storyboard: film.storyboard, previewClip: film.previewClip,
    parts: componentsForFilm(film),
  }));
  const counts = Object.fromEntries(components.map(c => [c.slug, 0]));
  for (const film of list) for (const part of film.parts) counts[part.slug] += 1;
  return { films: list, components: components.map(c => ({ ...c, films: counts[c.slug] })) };
}

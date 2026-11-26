'use client';

import { useWebMCP } from 'use-webmcp-tool';
import { defaultFilters, motionStyles, pageSize, searchFilms, sortLabels } from '../lib/film-search';
import { filmPath } from '../lib/format';

export default function CatalogSearchTool({ films, companies, applyFilters, componentsBySlug }: {films: Parameters<typeof searchFilms>[0]; companies:string[]; applyFilters:(filters:typeof defaultFilters & {builtWith?:string[]})=>void; componentsBySlug?: Record<string,{name:string}>}) {
  const properties: Record<string, {type:string; description?:string; enum?: string[]; uniqueItems?:boolean; items?:{type:string;enum:string[]}}> = {
    query: { type: 'string', description: 'Text to match in a product, title, channel, company, category, or motion style.' },
    company: { type: 'string', enum: companies },
    style: { type: 'string', enum: motionStyles },
    sort: { type: 'string', enum: Object.keys(sortLabels), description: 'views: most viewed (default), date: newest, length: shortest, name: product A–Z.' },
  };

  if (componentsBySlug) properties.builtWith = {
    type:'array', uniqueItems:true, items:{type:'string', enum:Object.keys(componentsBySlug)},
    description:'Component IDs. Return films credited for every selected component.',
  };

  useWebMCP({
    name: 'search_films',
    description: 'Search launch films and film studies in Better Frames. Replaces the visible catalog filters. Omit filters to search the entire catalog. Returns the total and the first 12 matches with titles, durations, and page URLs.',
    inputSchema: { type: 'object', properties, additionalProperties: false },
    execute(input) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw new Error('Pass an object with optional query, company, style, and sort fields.');
      }
      for (const [key, value] of Object.entries(input)) {
        if (!Object.hasOwn(properties, key)) throw new Error('Unknown search field: ' + key);
        if (key === 'builtWith') {
          if (!componentsBySlug || !Array.isArray(value) || new Set(value).size !== value.length ||
              !value.every(slug => typeof slug === 'string' && Object.hasOwn(componentsBySlug, slug))) {
            throw new Error('Choose distinct component IDs from the builtWith options.');
          }
          continue;
        }
        if (typeof value !== 'string') throw new Error(key + ' must be a string.');
        if (properties[key].enum && !properties[key].enum.includes(value)) {
          throw new Error('Choose a ' + key + ' from the options in the tool schema.');
        }
      }
      const filters = { ...defaultFilters, ...input };
      const matches = searchFilms(films, filters, componentsBySlug);
      applyFilters(filters);
      return {
        total: matches.length,
        films: matches.slice(0, pageSize).map(film => ({
          title: film.title, duration: film.duration, url: new URL(filmPath(film), window.location.origin).href,
        })),
      };
    },
  });
  return null;
}

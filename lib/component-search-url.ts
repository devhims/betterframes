import { canonicalComponentType } from './component-type.ts';

const parameters = {
  query: 'q', company: 'company', film: 'film', motion: 'motion', tier: 'tier',
  category: 'category', appearance: 'appearance', role: 'role', format: 'format', type: 'type',
};

export function readComponentSearch(search: string | URLSearchParams = '') {
  const params = new URLSearchParams(search);
  const filters = Object.fromEntries(Object.entries(parameters).map(([field, key]) => [field, params.get(key) || '']));
  filters.type = canonicalComponentType(filters.type);
  return filters;
}

export function componentSearchParams(filters: Record<string,string>, params = new URLSearchParams()) {
  for (const [field, key] of Object.entries(parameters)) {
    if (filters[field]) params.set(key, filters[field]);
    else params.delete(key);
  }
  return params;
}

export function componentSearchUrl(href: string, filters: Record<string,string>) {
  const url = new URL(href);
  componentSearchParams(filters, url.searchParams);
  return url.href;
}

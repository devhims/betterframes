import type {ComponentEntry, SourceCredit, PreviewPreset} from './catalog-types.ts';
// These terms describe the visible shot, independently of its source film.
type SearchableComponent = Pick<ComponentEntry,"name"> & Partial<Omit<ComponentEntry,"sources" | "presets">> & {presets?: Partial<PreviewPreset>[]; sources?: Partial<SourceCredit>[]};
const aliases: Record<string,string[]> = {
  'Restrained': ['quiet', 'subtle', 'understated', 'calm'],
  'Minimal': ['minimalist', 'minimalism', 'clean', 'sparse'],
  'Playful': ['whimsical', 'fun'],
  'Editorial': ['magazine style'],
  'Monochrome': ['monochromatic', 'black and white'],
  'Diagrammatic': ['schematic'],
  'Pixel art': ['pixel graphics'],
  'Photographic': ['photography', 'photo', 'live action'],
  'Dimensional': ['3d', 'three dimensional'],
  '3D motion': ['3d', 'three dimensional'],
  'Glossy': ['polished surfaces', 'reflective'],
  'Dark UI': ['dark mode', 'dark interface'],
  'Light UI': ['light mode', 'light interface'],
  'Luminous': ['glowing', 'glow'],
  'Bold typography': ['bold type', 'oversized type'],
  'Cinematic': ['filmic'],
  'Dashboard': ['analytics ui', 'data driven'],
  'Camera zoom': ['zooming', 'push in', 'pull back', 'close up'],
  'Camera pan': ['panning', 'tracking shot'],
  'Typewriter': ['typing', 'typed'],
  'Text reveal': ['text entrance'],
  'Count up': ['counting', 'counter', 'number ticker'],
  'Line draw': ['path trace', 'drawing'],
  'Stagger': ['staggered', 'staggering', 'sequential'],
  'Rotation': ['rotating', 'spin'],
  'Orbit': ['orbiting'],
  'Scroll': ['scrolling'],
  'Slide': ['sliding'],
  'Scale': ['scaling', 'resize'],
  'Pixelation': ['pixelated', 'mosaic'],
  'Opening title': ['intro', 'opener', 'opening'],
  'Product reveal': ['product launch', 'feature reveal'],
  'End card': ['outro', 'closing card', 'end slate'],
  'Call to action': ['cta'],
  'Developer workflow': ['developer demo', 'coding demo'],
  'UI walkthrough': ['interface demo', 'software walkthrough'],
  'Proof point': ['evidence'],
  'Metric highlight': ['kpi', 'data driven'],
  'Background': ['backdrop'],
  'Transition': ['handoff'],
  'Scene transition': ['handoff'],
  'Section title': ['intertitle'],
};

const stopWords = new Set('a an the and or with in of to on as at by from for is that which it me i want need find show something some like looking feels feel style styled shot shots component components please'.split(' '));
const equivalentWords: Record<string,string> = {
  typographic: 'typography', type: 'typography',
  completes: 'complete', completing: 'complete', completed: 'complete',
  finish: 'complete', finished: 'complete', finishes: 'complete', finishing: 'complete', done: 'complete',
  approving: 'approve', approves: 'approve', approved: 'approve', approval: 'approve',
  attribution: 'attribute', attributed: 'attribute', attributing: 'attribute',
  comparing: 'compare', comparison: 'compare', compared: 'compare',
  booking: 'book', booked: 'book', choosing: 'choose',
};
const genericTerms = new Set(['react', 'canvas', 'free', 'pro', 'dark', 'light', 'ui', 'animation', 'animated', 'video']);
// A credit containing "AI" or "launch" alone says little about what is on screen.
const genericCreditWords = new Set(['ai', 'app', 'product', 'launch', 'introducing', 'introduction', 'film', ...genericTerms]);
const visualTerms = new Set(Object.entries(aliases).flatMap(([label, synonyms]) => [
  label.toLowerCase(), ...synonyms,
]));
const phrases = new Set([...visualTerms].filter(term => term.includes(' ')));

function normalize(text:string) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function wordKey(word:string): string {
  if (Object.hasOwn(equivalentWords, word)) return equivalentWords[word];
  return word.length > 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

function queryTerms(phrase: string) {
  const words = phrase.split(' ');
  const terms = new Set<string>();
  for (let i = 0; i < words.length; i++) {
    let term = words[i];
    // Keep "product reveal" together so any other kind of reveal is a partial match.
    for (const length of [3, 2]) {
      if (i + length > words.length) continue;
      const candidate = words.slice(i, i + length).join(' ');
      if (phrases.has(candidate)) {
        term = candidate;
        i += length - 1;
        break;
      }
    }
    if (term && !stopWords.has(term)) terms.add(term);
  }
  return [...terms];
}

interface SearchDocument {
  name:string;
  sourceNames:Set<string>;
  weights:Map<string,number>;
  intents:{label:string; keys:Set<string>}[];
}
const cache = new WeakMap<SearchableComponent, SearchDocument>();
function documentFor(item: SearchableComponent) {
  const cached = cache.get(item);
  if (cached) return cached;
  const weights = new Map<string,number>();
  function add(value: string | null | undefined, weight: number) {
    if (!value) return;
    const words = normalize(value).split(' ');
    for (let i = 0; i < words.length; i++) {
      for (let length = 1; length <= 3 && i + length <= words.length; length++) {
        const term = words.slice(i, i + length).join(' ');
        if (length > 1 && !phrases.has(term)) continue;
        // Credits and copy can mention a different shot. Prefer visual metadata
        // for recognized style, motion and role terms.
        if (weight < 5 && visualTerms.has(term)) continue;
        if (weight === 3 && genericCreditWords.has(term)) continue;
        const key = wordKey(term);
        weights.set(key, Math.max(weight, weights.get(key) || 0));
      }
    }
  }

  add(item.name, 9);
  for (const label of [...(item.appearance || []), ...(item.roles || []), ...(item.motion || [])]) {
    add(label, 8);
    for (const alias of aliases[label] || []) add(alias, 8);
  }
  const sourceNames = new Set<string>();
  for (const source of item.sources || []) {
    for (const value of [source.title, source.film, source.company, source.creator].filter((v): v is string => Boolean(v))) {
      sourceNames.add(normalize(value));
      add(value, 3);
    }
  }
  for (const value of [item.company, item.type, item.category, item.format, item.tier]) add(value, 6);
  for (const preset of item.presets || []) {
    for (const value of [preset.name, preset.id, preset.sourceName, preset.tier]) add(value, 5);
  }
  for (const tag of item.tags || []) add(tag, 5);
  const intents = (item.useCases || []).map(label => {
    add(label, 7);
    return {label, keys: new Set(queryTerms(normalize(label)).map(wordKey))};
  });
  add(item.description, 4);
  add(item.origin, 1);

  const doc = {name: normalize(item.name), sourceNames, weights, intents};
  cache.set(item, doc);
  return doc;
}

function accepts(item: SearchableComponent, {type, category, tier, film, company, motion, appearance, role, format}: Record<string,string>) {
  if ((type && item.type !== type) || (category && item.category !== category) ||
      (format && item.format !== format) || (tier && item.tier !== tier && !item.presets?.some(p => p.tier === tier)) ||
      (motion && !item.motion?.includes(motion)) || (role && !item.roles?.includes(role)) ||
      (appearance && !item.appearance?.includes(appearance))) return false;
  if (!film && !company) return true;
  if (!item.sources?.length) return !film && item.company === company;
  return item.sources.some(s => (!film || s.title === film || s.film === film) && (!company || s.company === company));
}

export function rankComponents<T extends SearchableComponent>(items: T[], filters: Record<string,string> = {}) {
  const phrase = normalize(filters.query || '');
  const terms = queryTerms(phrase);
  const ranked: {item:T; matched:string[]; missing:string[]; score:number; matchedUseCase?:string}[] = [];
  for (const item of items) {
    if (!accepts(item, filters)) continue;
    if (!terms.length) {
      ranked.push({item, matched: [], missing: [], score: 0});
      continue;
    }
    const doc = documentFor(item);
    const matched: string[] = [];
    const missing: string[] = [];
    const exactName = doc.name === phrase;
    const startsTitle = doc.name.startsWith(phrase);
    const titlePrefix = startsTitle || doc.name.includes(' ' + phrase);
    const exactSource = doc.sourceNames.has(phrase) && !visualTerms.has(phrase);
    let strength = 0;
    for (const term of terms) {
      const weight = doc.weights.get(wordKey(term));
      if (weight || titlePrefix || exactSource) {
        matched.push(term);
        strength += weight || 1;
      } else {
        missing.push(term);
      }
    }
    if (matched.length < Math.ceil(terms.length / 2)) continue;
    if (missing.length && matched.every(term => genericTerms.has(term))) continue;
    const coverage = matched.length / terms.length;
    // Reward words that describe one editorial use together. A style-only
    // search can still rank by its appearance, role and motion metadata.
    const matchingIntent = terms.length >= 2 ? doc.intents.find(({keys}) =>
      terms.every(term => keys.has(wordKey(term)))) : undefined;
    const intentBonus = matchingIntent ? 8 + 5 * terms.length / matchingIntent.keys.size : 0;
    const titleBonus = exactName ? 1000 : startsTitle ? 30 : titlePrefix ? 15 : 0;
    const score = titleBonus + (exactSource ? 100 : 0) +
      100 * coverage + strength / terms.length + intentBonus + (doc.name.includes(phrase) ? 1 : 0);
    ranked.push({item, matched, missing, score, matchedUseCase: matchingIntent?.label});
  }
  return ranked.sort((a, b) => b.score - a.score);
}

export function searchComponents<T extends SearchableComponent>(items:T[], filters:Record<string,string>) {
  return rankComponents(items, filters).map(result => result.item);
}

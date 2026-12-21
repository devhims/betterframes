import type {ComponentEntry} from './catalog-types.ts';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {rankComponents, searchComponents} from './component-search.ts';
import {componentSearchUrl, readComponentSearch} from './component-search-url.ts';

const {components}: {components:ComponentEntry[]} = JSON.parse(readFileSync(new URL('../public/registry/index.json', import.meta.url), 'utf8'));
const search = (query, filters = {}) => rankComponents(components, {query, ...filters});

test('a partial title finds the component while typing and respects its released tier', () => {
  const id = 'sequential-use-case-highlights';
  const prefixMatches = search('seq');
  assert.equal(prefixMatches.find(({item}) => item.id === id)?.score, prefixMatches[0].score);
  for (const query of ['Sequential use ca', 'use-case highl', 'sequential use case highlights']) {
    assert.equal(search(query)[0]?.item.id, id, query);
  }
  assert.equal(search('seq', {tier:'free'}).some(({item}) => item.id === id), prefixMatches.find(r => r.item.id === id)?.item.tier === 'free');
});

test('each searchable shot has visual and editorial metadata and resolves by its title', () => {
  for (const item of components) {
    assert.ok(item.appearance?.length && item.roles?.length, item.id);
    assert.equal(search(item.name)[0]?.item.id, item.id);
    assert.ok(item.useCases?.length, item.id);
    for (const query of item.useCases) assert.equal(search(query)[0]?.item.id, item.id, query);
  }
});

test('editorial outcomes resolve under paraphrasing and respect required filters', () => {
  for (const [query, id] of [
    ['an operation finished', 'deployment-status-card'],
    ['where revenue came from', 'content-attribution-report'],
    ['human approval for creative work', 'creative-approval-card'],
  ]) {
    const [first] = search(query);
    assert.equal(first.item.id, id);
    assert.ok(first.matchedUseCase && first.item.useCases?.includes(first.matchedUseCase));
  }
  const approval = components.find(item => item.id === 'creative-approval-card')!;
  assert.equal(search('human approval for creative work', {tier:'free'}).some(r => r.item.id === approval.id), approval.tier === 'free' || !!approval.presets?.some(p => p.tier === 'free'));
});

test('shared catalog links round-trip every search field and leave the current route intact', () => {
  const filters = {query:'café + R&D?', company:'A & B', film:'One / Two', motion:'Line draw', tier:'free',
    category:'Data', appearance:'Dark UI', role:'Proof point', format:'canvas', type:'Chart'};
  for (const path of ['/components/']) {
    const base = 'https://catalog.example' + path + '?ref=email#main';
    const url = new URL(componentSearchUrl(base, filters));
    assert.equal(url.pathname, path);
    assert.equal(url.searchParams.get('q'), filters.query);
    assert.deepEqual(readComponentSearch(url.search), filters);
    assert.equal(componentSearchUrl(url.href, readComponentSearch()), base);
  }
});

test('a natural-language brief uses appearance, role and motion together', () => {
  const [first] = search('a quiet editorial opener with staggered type');
  assert.equal(first.item.name, 'Staggered Letter Reveal');
  assert.deepEqual(first.matched, ['quiet', 'editorial', 'opener', 'staggered', 'type']);
  assert.deepEqual(first.missing, []);
});

test('a full match precedes a partial match and each reports the fit', () => {
  const results = search('playful 3D product reveal');
  assert.equal(results[0].item.name, '3D Keyboard Announcement');
  assert.deepEqual(results[0].missing, []);
  const laptop = results.find(({item}) => item.name === '3D Laptop Product Reveal');
  assert.ok(laptop);
  assert.deepEqual(laptop.matched, ['3d', 'product reveal']);
  assert.deepEqual(laptop.missing, ['playful']);
});

test('an unrelated subject cannot qualify on format alone or a substring', () => {
  assert.deepEqual(search('React unicorn'), []);
  const fixture = [{name: 'Mail', format: 'react', sources: [{title: 'AI Launch'}]}];
  assert.deepEqual(rankComponents(fixture, {query: 'AI'}), []);
  assert.equal(searchComponents(fixture, {query: 'AI Launch'})[0], fixture[0]);
});

test('strict filters must match the same film credit and an available tier', () => {
  const item = {name: 'Cards', tier: 'pro', format: 'react', appearance: ['Minimal'], roles: ['Explainer'],
    presets: [{tier: 'free'}], sources: [{title: 'One', company: 'A'}, {title: 'Two', company: 'B'}]};
  const filters = {film: 'Two', company: 'B', tier: 'free', format: 'react', appearance: 'Minimal', role: 'Explainer'};
  assert.deepEqual(searchComponents([item], filters), [item]);
  for (const mismatch of [{company: 'A'}, {format: 'canvas'}, {appearance: 'Playful'}, {role: 'End card'}]) {
    assert.deepEqual(searchComponents([item], {...filters, ...mismatch}), []);
  }
});

test('catalog filter values select exactly the credited components in the full catalog and the Free tier', () => {
  const values: Record<string,(item:ComponentEntry)=>(string|null|undefined)[]> = {
    company: item => item.sources.length ? item.sources.map(source => source.company) : [item.company],
    film: item => item.sources.map(source => source.title),
    category: item => [item.category],
    tier: item => [item.tier, ...(item.presets || []).map(preset => preset.tier)],
    appearance: item => item.appearance,
    motion: item => item.motion,
    role: item => item.roles,
    format: item => [item.format],
    type: item => [item.type],
  };
  for (const scope of [components, components.filter(item => item.tier === 'free')]) {
    for (const [field, getValues] of Object.entries(values)) {
      for (const value of new Set(scope.flatMap(getValues).filter((v): v is string => Boolean(v)))) {
        const expected = scope.filter(item => getValues(item).includes(value));
        assert.deepEqual(searchComponents(scope, {[field]: value}).map(item => item.id),
          expected.map(item => item.id), field + ' = ' + value);
      }
    }
  }
});

test('legacy type labels reopen the combined filter', () => {
  for (const [oldLabel, label] of [['Word reveal','Word Reveal'], ['Task queue','Task Queue']]) {
    const filters = readComponentSearch(new URLSearchParams({type:oldLabel}));
    assert.equal(filters.type, label);
    assert.ok(!components.some(component => component.type === oldLabel));
    assert.ok(components.filter(component => component.type === label).length >= 2);
  }
});

test('the Transition role spans layout, input, content and scene changes without absorbing every reveal', () => {
  const results = search('', {role:'Transition'}).map(r => r.item.id);
  for (const id of ['rolling-name-insert','business-listing-to-claim-receipt','product-rows-to-shelf',
    'shopping-answer-reveal','chart-to-profile-editor','product-arc-to-verification-badge',
    'badge-to-wordmark','historical-rows-to-forecast-sheet',
    'badge-to-search-caret','tile-to-workspace','mosaic-pixel-transition']) {
    assert.ok(results.includes(id), id);
  }
  for (const id of ['discovery-topic-ring','two-beat-typed-heading','flowing-ribbon-background']) {
    assert.ok(!results.includes(id), id);
  }
  for (const item of components) {
    if (item.roles.includes('Scene transition')) assert.ok(results.includes(item.id), item.id);
    assert.equal(item.roles.filter(role => role === 'Transition').length, Number(results.includes(item.id)), item.id);
  }
  const filters = {role:'Transition', category:'Data & Proof', film:'Introducing Businesses in ChatGPT in beta'};
  assert.deepEqual(search('chart', filters).map(r => r.item.id), ['chart-to-profile-editor']);
});

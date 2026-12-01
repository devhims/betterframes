import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';
import {readFilmCatalog} from './film-credits.ts';
import {defaultFilters, searchFilms} from './film-search.ts';
import {homepageCatalog, recordedFilmSummaries} from './homepage-catalog.ts';
import {canonicalFilmId, mergeFilmEditions} from './film-editions.ts';
import filmPosters from '../data/film-posters.json' with {type:'json'};

const film = (id, company = 'Studio') => ({id, company, product:id, style:'Typography', views:0});

test('Built with counts distinct source films, takes their earliest time and intersects selections', () => {
  const {films, components} = homepageCatalog([film('one'), film('two', 'Other'), film('three')], [
    {id:'letters', name:'Letters', sources:[
      {id:'one', startSeconds:4}, {id:'one', startSeconds:0}, {id:'two'},
    ]},
    {id:'pan', name:'Pan', fps:24, source:{id:'one', startFrame:36}},
    {id:'elsewhere', name:'Elsewhere', sources:[{id:'outside-the-catalog', company:'Studio'}]},
  ]);
  assert.deepEqual(components, [{slug:'letters', name:'Letters', films:2}, {slug:'pan', name:'Pan', films:1}]);
  assert.deepEqual(films.map(f => f.parts), [
    [{slug:'letters', at:0}, {slug:'pan', at:1.5}], [{slug:'letters', at:null}], [],
  ]);
  const matches = (builtWith, company = '') => searchFilms(films, {...defaultFilters, builtWith, company}).map(f => f.id);
  assert.deepEqual(matches(['letters','pan']), ['one']);
  assert.deepEqual(matches(['letters'], 'Other'), ['two']);
  assert.deepEqual(matches(['pan'], 'Other'), []);
  assert.deepEqual(matches([]), ['one','two','three']);
});

test('each live homepage option returns precisely the films in its registry credits', () => {
  const {components: registry} = JSON.parse(readFileSync(new URL('../public/registry/index.json', import.meta.url), 'utf8'));
  const rows = readFilmCatalog(new URL('../data/films.csv', import.meta.url));
  const catalogFilms = rows.map(row => film(new URL(row.youtube_url).searchParams.get('v')!));
  const reviewed = JSON.parse(readFileSync(new URL('../public/registry/reviewed-films.json', import.meta.url), 'utf8'));
  const recorded = recordedFilmSummaries(reviewed, registry);
  const allFilms = [...catalogFilms, ...recorded];
  const {films, components} = homepageCatalog(mergeFilmEditions(allFilms), registry);
  assert.equal(new Set(films.map(f => f.id)).size, films.length);
  assert.equal(films.length, allFilms.length - 2);
  assert.deepEqual(searchFilms(films, {...defaultFilters, query:'Launch remix'}).map(f => f.id), ['v2-launch']);
  assert.ok(films.some(f => f.id === 'ref-ramp') && films.some(f => f.id === 'TaFObXdED08'));
  for (const film of recorded) {
    assert.ok(film.seconds > 0 && film.duration, film.id);
    // Recorded films ship only published posters; their sources stay in .private, like the YouTube films'.
    assert.ok(film.poster && filmPosters[film.poster], film.id);
    assert.equal(film.storyboard, undefined, film.id);
    assert.equal(film.page, reviewed.find(r => r.id === film.id).page);
  }
  assert.equal(components.length, registry.filter(c => c.sources.length).length);
  for (const item of registry) {
    for (const source of item.sources) assert.ok(allFilms.some(f => f.id === source.id), item.id + ' / ' + source.id);
    const expected = films.filter(f => item.sources.some(source => canonicalFilmId(source.id) === f.id)).map(f => f.id);
    assert.equal(components.find(c => c.slug === item.id)?.films ?? 0, expected.length, item.name);
    assert.deepEqual(searchFilms(films, {...defaultFilters, builtWith:[item.id]}).map(f => f.id), expected, item.name);
  }
});

test('alternate film cuts retain their own credits and timing', () => {
  const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
  const {components} = read('../public/registry/index.json');
  const source = (component, id) => components.find(c => c.id === component).sources.find(s => s.id === id);
  assert.equal(source('ai-orb-greeting', 'mHUVjd8-BF8').sampleSeconds, 5);
  assert.equal(source('ai-orb-greeting', 'base44-superagent').startFrame, 218);
  assert.equal(source('video-to-context-title-reveal', 'v2-remix').startSeconds, 0);
  assert.equal(source('video-agent-workflow-demo', 'v2-remix').startSeconds, 3.023);
  for (const component of components.filter(c => c.sources.some(s => s.id === 'ref-ramp'))) {
    assert.ok(!source(component.id, 'TaFObXdED08'));
  }
});

test('catalog films and alternate cuts have eight-second openings on the media domain', () => {
  const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
  const rows = readFilmCatalog(new URL('../data/films.csv', import.meta.url));
  const recorded = read('../public/registry/reviewed-films.json').filter(f => f.video && f.components.length);
  const ids = rows.map(row => new URL(row.youtube_url).searchParams.get('v')!).concat(recorded.map(f => f.id));
  const {watchPageOnly} = read('../data/film-playback.json');
  const media = read('../data/preview-media.json');
  for (const id of ids) {
    const record = media['/film-previews/'+id+'.mp4'];
    if (watchPageOnly.includes(id)) {
      assert.equal(record, undefined, id);
    } else {
      assert.ok(record?.url.startsWith('https://media.betterframes.dev/film-previews/'+id+'.'), id);
      assert.ok(record.frames > 1 && Math.abs(record.frames/record.fps - 8) <= 1/record.fps, id);
    }
  }
});

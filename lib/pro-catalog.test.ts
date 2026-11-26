import assert from 'node:assert/strict';
import test from 'node:test';
import previews from '../data/pro-previews.json' with {type:'json'};
import media from '../data/preview-media.json' with {type:'json'};
import {catalogComponents, reviewedFilms} from '../scripts/pro-catalog.ts';

test('a refreshed Pro export adds new cuts, replaces old metadata and updates film credits', () => {
  const original = previews.find(item => item.id === 'question-wordmark-end-card');
  assert.ok(original?.source);
  const sourceId = original.source.id;
  const free = {id:'free-example', tier:'free', sources:[]};
  const revised = {...original, name:'Updated cut'};
  const newCut = {...original, id:'new-cut', preview:'/components/new-cut/'};
  const previous = [free, {...original, name:'Old cut'}, {...original, id:'retired'}];
  const result = catalogComponents(previous, [revised, newCut]);
  assert.deepEqual(result.map(item => item.id), [free.id, original.id, newCut.id]);
  assert.equal(result[1].name, revised.name);
  assert.equal(result[2].clip, media[newCut.clip].url);
  assert.deepEqual(reviewedFilms(result).find(film => film.id === sourceId)?.components,
    [original.id, newCut.id]);
});

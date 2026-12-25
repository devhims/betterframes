import assert from 'node:assert/strict';
import test from 'node:test';
import media from '../data/preview-media.json' with {type:'json'};
import {catalogComponents, reviewedFilms} from '../scripts/pro-catalog.ts';

test('a refreshed Pro export adds new cuts, replaces old metadata and updates film credits', () => {
  const original = {id:'question-and-wordmark-end-card', name:'End card', tier:'pro', type:'End card', category:'Text', description:'', tags:[], appearance:[], motion:[], roles:[], format:'canvas',
    fps:30,frames:30,posterFrame:0,poster:'/component-previews/question-and-wordmark-end-card.png',clip:'/component-previews/question-and-wordmark-end-card.mp4',preview:'/components/question-and-wordmark-end-card/',
    useCases:['End a film'], source:{id:'test-film',title:'Test film'}, sources:[{id:'test-film',title:'Test film'}]};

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

test('catalog rebuilds preserve specific roles and add Transition once across releases', () => {
  const entries = [
    {id:'historical-rows-to-forecast-sheet', tier:'free', roles:['Spreadsheet reflow']},
    {id:'older-handoff', tier:'free', roles:['Scene transition']},
    {id:'still', tier:'free', roles:['Background']},
  ];
  const once = catalogComponents(entries, []);
  const twice = catalogComponents(once, []);
  assert.deepEqual(twice, once);
  assert.deepEqual(once.map(item => item.roles), [
    ['Spreadsheet reflow', 'Transition'], ['Scene transition', 'Transition'], ['Background'],
  ]);
  assert.deepEqual(entries[0].roles, ['Spreadsheet reflow']);
});

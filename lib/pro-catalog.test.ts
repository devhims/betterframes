import assert from 'node:assert/strict';
import test from 'node:test';
import media from '../data/preview-media.json' with {type:'json'};
import {catalogComponents, reviewedFilms} from '../scripts/pro-catalog.ts';

test('a refreshed Pro export adds new cuts, replaces old metadata and updates film credits', () => {
  const original = {id:'question-wordmark-end-card', name:'End card', tier:'pro', type:'End card', category:'Text', description:'', tags:[], appearance:[], motion:[], roles:[], format:'canvas', collection:'project',
    fps:30,frames:30,posterFrame:0,poster:'/component-previews/question-wordmark-end-card.png',clip:'/component-previews/question-wordmark-end-card.mp4',preview:'/components/question-wordmark-end-card/',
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

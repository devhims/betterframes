import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with {type:'json'};
import credits from '../public/registry/reviewed-films.json' with {type:'json'};
import {readFilmHash, segmentHash} from './film-segment.ts';

test('wwIt5ZvROrs separates sequences, source links and a curated standalone shortlist', () => {
  const review = reviews.wwIt5ZvROrs;
  const film = credits.find(row => row.id === 'wwIt5ZvROrs');
  assert.ok(film && review.objective.trim());
  const rows = [...review.segments, ...review.sequences];
  const standalone = review.segments.filter(row => row.preview);
  assert.equal(standalone.length, 30);
  assert.equal(standalone.filter(row => row.pick).length, 13);
  assert.equal(review.sequences.length, 7);
  assert.deepEqual(new Set(film.components), new Set(standalone.map(row => row.layerId)));
  for (const row of [...standalone, ...review.sequences]) {
    assert.equal(readFilmHash(segmentHash(row, rows), rows).row, row);
  }
  for (const chapter of review.sequences) {
    assert.ok(chapter.layers.length > 1);
    for (const id of chapter.layers) {
      assert.ok(id === 'setup' || standalone.some(row => row.layerId === id), id);
    }
  }
  assert.deepEqual(new Set('sequences' in film ? film.sequences : []),
    new Set(review.sequences.map(row => row.layerId)));
});

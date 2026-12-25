import media from '../data/preview-media.json' with {type:'json'};
import previews from '../data/pro-previews.json' with {type:'json'};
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

test('wwIt5ZvROrs standalone and sequence media stay pinned to their own frame ranges', () => {
  const review = reviews.wwIt5ZvROrs;
  const catalog = previews.filter(item => item.source?.id === 'wwIt5ZvROrs');
  const rows = [...review.segments.filter(row => row.preview), ...review.sequences];
  const ids = new Set(rows.map(row => row.layerId));
  assert.equal(ids.size, rows.length);
  for (const id of ids) {
    const movie = media['/component-previews/' + id + '.mp4'];
    const poster = media['/component-previews/' + id + '.png'];
    for (const asset of [movie, poster]) {
      assert.ok(asset && asset.url.includes('/' + id + '.' + asset.sha256.slice(0, 20) + '.'), id);
    }
    const entry = catalog.find(item => item.id === id);
    if (entry) {
      assert.equal(movie.frames, entry.frames, id);
      assert.ok(Math.abs(movie.fps - entry.fps) < 0.001, id);
    } else {
      const edit = review.sequences.find(row => row.layerId === id);
      assert.ok(edit, id);
      assert.ok(Math.abs((edit.end - edit.start) * movie.fps - movie.frames) < 0.51, id);
    }
  }
});

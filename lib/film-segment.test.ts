import test from 'node:test';
import assert from 'node:assert/strict';
import {filmHash, readFilmHash, segmentHash} from './film-segment.ts';

test('shared film times link to the selected layer and preserve older links', () => {
  const rows = [
    {start: 1.5, preview: '/components/wash/'},
    {start: 1.5, preview: '/components/foreground/'},
    {start: 4, preview: '/components/end/'}
  ];
  for (const row of rows) {
    assert.equal(readFilmHash(segmentHash(row, rows), rows).row, row);
  }
  assert.equal(filmHash(1.5, 'foreground', rows), segmentHash(rows[1], rows));
  assert.equal(segmentHash(rows[2], rows), '#t=4');
  assert.equal(readFilmHash('#t=1.5', rows).row, rows[0]);
  assert.equal(readFilmHash('#t=1.5&component=missing', rows).row, rows[0]);
  assert.deepEqual(readFilmHash('#t=2', rows), {time: 2, row: null});
});

import {sourceLink} from './source-link.ts';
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

test('source credits preserve the selected layer without changing ordinary film links', () => {
  const source = {page:'/films/demo/', startFrame: 45};
  assert.equal(sourceLink(source,30),'/films/demo/#t=1.5');
  const link=sourceLink({...source, layerId:'foreground'},30);
  assert.equal(link,'/films/demo/#t=1.5&component=foreground');
  const rows=[{start:1.5,preview:'/components/wash/'},{start:1.5,preview:'/components/foreground/'}];
  assert.equal(readFilmHash(link.slice(link.indexOf('#')),rows).row,rows[1]);
});

test('review layers and sequences seek independently before a catalog preview exists', () => {
  const rows = [
    {start:0, layerId:'wall'},
    {start:0, layerId:'wash'},
    {start:0, layerId:'opening'},
    {start:13.96, layerId:'customize'}
  ];
  for (const row of rows) assert.equal(readFilmHash(segmentHash(row,rows), rows).row, row);
  assert.equal(readFilmHash('#t=0', rows).row, rows[0]);
});

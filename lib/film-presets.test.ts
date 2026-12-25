import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {filmPresets} from './film-presets.ts';

test('alternate film cards use the matching preset clip, poster and source clock', () => {
  const index = JSON.parse(readFileSync(new URL('../public/registry/index.json', import.meta.url), 'utf8'));
  const item = index.components.find(c => c.id === 'selected-verb-headline');
  const card = filmPresets(item).find(p => p.source.id === 'YewAJPawE7I');
  assert.ok(card);
  assert.equal(card.source.startSeconds, 1155 / 24);
  assert.equal(card.preview, '/components/selected-verb-headline/?preset=collaborative');
  assert.match(card.clip, /selected-verb-headline--collaborative\.[a-f0-9]+\.mp4$/);
  assert.match(card.poster, /selected-verb-headline--collaborative\.[a-f0-9]+\.png$/);
  assert.deepEqual(filmPresets({...item, presets:[]}), []);
  assert.equal(item.source.id, 'Gy1jSeSzAhk');
});

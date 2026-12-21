import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {featuredFilmId} from './featured-film.ts';
import {posterDirectory, withHomepagePoster} from './featured-poster.ts';

test('only the featured film switches to a complete, matching local poster set', t => {
  const root = mkdtempSync(join(tmpdir(), 'featured-poster-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const folder = join(root, posterDirectory);
  mkdirSync(folder);
  const name = 'posters-example.0123456789abcdef0123';
  const base = 'https://media.betterframes.dev/film-posters/' + name;
  const cardPoster = {base, widths:[192, 384, 768]};
  const film = {id:featuredFilmId, cardPoster, poster:base + '.768.webp', featureClip:'https://media.betterframes.dev/preview.mp4'};

  assert.equal(withHomepagePoster(film, root), film);
  writeFileSync(join(folder, name + '.192.webp'), 'small');
  writeFileSync(join(folder, name + '.768.webp'), 'large');
  assert.equal(withHomepagePoster(film, root), film);
  writeFileSync(join(folder, name + '.384.webp'), 'medium');

  const local = '/featured-posters/' + name;
  assert.deepEqual(withHomepagePoster(film, root), {
    ...film, poster: local + '.768.webp', cardPoster:{...cardPoster, base:local},
  });
  const other = {...film, id:'other'};
  assert.equal(withHomepagePoster(other, root), other);
  const updated = {...film, cardPoster:{...cardPoster, base:base + '-new'}};
  assert.equal(withHomepagePoster(updated, root), updated);
  const fallback = {...film, cardPoster:null};
  assert.equal(withHomepagePoster(fallback, root), fallback);
});

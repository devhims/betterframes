import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';

const root = new URL('../public/',import.meta.url);
const exists = path => existsSync(new URL(path.replace(/^\//,''),root));
const json = path => JSON.parse(readFileSync(new URL(path,root), 'utf8'));
const {components} = json('registry/index.json');
const media: Record<string, {url:string; sha256:string}> = json('../data/preview-media.json');
const published = new Set(Object.values(media).map(r => r.url));
const installs = new Set(json('r/registry.json').items.map(i=>i.name));
const tiers = json('../data/component-tiers.json');

test('published previews use immutable media URLs and stay outside the public web root', () => {
  for (const [logical, record] of Object.entries(media)) {
    if (logical.startsWith('/film-posters/')) {
      // Film poster names already carry a hash of every width in the set, so any change renames the set.
      assert.match(logical, /^\/film-posters\/[\w-]+\.[0-9a-f]{20}\.[0-9]+\.webp$/);
      assert.equal(record.url, 'https://media.betterframes.dev'+logical);
      continue;
    }
    const ext = logical.lastIndexOf('.');
    assert.equal(record.url, 'https://media.betterframes.dev'+logical.slice(0,ext)+'.'+record.sha256.slice(0,20)+logical.slice(ext));
    assert.ok(!exists(logical),logical);
  }
});

test('all public components and presets have recordings and Free entries have installable code', () => {
  for (const item of components) {
    assert.ok(published.has(item.poster), item.id);
    assert.ok(published.has(item.clip), item.id);
    for (const preset of item.presets || []) assert.ok(published.has(preset.clip),preset.id);
    if (item.tier === 'free') {
      assert.ok(installs.has(item.id) && exists(item.module), item.id);
      continue;
    }
    assert.equal(item.module, undefined, item.id);
    assert.equal(item.assets, undefined, item.id);
    assert.equal(item.defaults, undefined, item.id);
  }
});

test('paid modules, including retired presets, have no public install or source file', () => {
  for (const [id,tier] of Object.entries(tiers)) {
    if (tier !== 'pro') continue;
    assert.ok(!installs.has(id),id);
    for (const path of ['r/'+id+'.json', ...['registry/','registry/modules/','registry/presets/'].map(dir=>dir+id+'.mjs')]) {
      assert.ok(!exists(path),path);
    }
  }
});

test('all recorded film comparisons have playable media paths', () => {
  for (const item of Object.values(json('registry/modules/pro-previews.json') as Record<string,{fps:number; clip:string; presets?:Record<string,string>}>)) {
    assert.ok(item.fps > 0 && published.has(item.clip),item.clip);
    for (const clip of Object.values(item.presets || {})) assert.ok(published.has(clip),clip);
  }
});

test('the public registries and standalone files exclude archived components', () => {
  const archived = new Set<string>(json('../data/component-archive.json'));
  const recordings = json('registry/modules/pro-previews.json');
  const layouts = ['registry/','registry/modules/','registry/presets/'];
  for (const id of archived) {
    assert.ok(!components.some(item => item.id === id) && !installs.has(id) && !Object.hasOwn(recordings,id), id);
    const files = [...layouts.map(dir => dir+id+'.mjs'), 'r/'+id+'.json', 'component-review/clips/'+id+'.mp4',
      ...['jpg','png','mp4'].map(ext => 'component-previews/'+id+'.'+ext)];
    for (const file of files) assert.ok(!exists(file), file);
  }
});

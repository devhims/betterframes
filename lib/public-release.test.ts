import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, extname } from 'node:path';
import test from 'node:test';
import { components as primitives } from '../components/mockups/primitive-catalog.ts';
import tiers from '../data/component-tiers.json' with {type:'json'};
import digests from '../data/free-module-digests.json' with {type:'json'};
import archived from '../data/component-archive.json' with {type:'json'};
import {placeholderArt} from '../scripts/placeholder-art.mjs';
import artworkSizes from '../data/artwork-sizes.json' with {type:'json'};
import artworkEmbeds from '../data/artwork-embeds.json' with {type:'json'};
import approvedLogos from '../data/approved-inline-logos.json' with {type:'json'};

const root = new URL('../', import.meta.url);
const json = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const catalog = json('public/registry/index.json').components;
const free = catalog.filter(entry => entry.tier === 'free');

test('only released Free modules and primitives produce installers', () => {
  const entries = json('public/r/registry.json').items;
  const names = [...free.map(item => item.id),
    ...primitives.filter(p => !p.pro && !archived.includes(p.slug) && !free.some(item => item.id === p.slug)).map(p => p.slug)].sort();
  assert.deepEqual(entries.map(item => item.name).sort(), names);
  assert.deepEqual(readdirSync(new URL('public/r/', root)).sort(), ['registry', ...names].map(n => n + '.json').sort());
  for (const id of names) {
    const body = json('public/r/' + id + '.json');
    assert.equal(body.name, id);
    const [entry] = body.files;
    assert.equal(entry.path, id + '.tsx');
    assert.match(entry.content, /export default function /);
    for (const file of body.files) {
      assert.equal(file.target, '@components/betterframes/' + file.path);
      assert.doesNotMatch(file.path, /\.mjs$/);
      const authored = new URL('registry-src/' + id + '/' + file.path, root);
      if (existsSync(authored)) assert.equal(file.content, readFileSync(authored, 'utf8'), file.path);
    }
    const renderer = body.files.find(file => file.path === id + '-renderer.js');
    if (renderer) {
      const item = free.find(row => row.id === id);
      const preview = readFileSync(new URL('public' + item.module, root), 'utf8');
      // Installers swap film artwork for placeholders; every other byte matches the site preview.
      const context = {sizes:artworkSizes, embeds:artworkEmbeds, approved:approvedLogos, id, licenses:new Set(), placeholders:0};
      assert.equal(renderer.content, placeholderArt(preview, context), id);
      assert.doesNotMatch(renderer.content, /(?<![\w.-])\/(?:component-art|film-assets|video2ctx|fonts)\//, id);
    }
  }
  for (const id of readdirSync(new URL('registry-src/', root))) assert.ok(names.includes(id), id);
});

test('the Git snapshot excludes paid source, generated installers and externally pinned releases',
  {skip: !existsSync(new URL('.git', root))}, () => {
    const tracked = new Set(execFileSync('git', ['ls-files', '-z'], {cwd:root, encoding:'utf8'}).split('\0').filter(Boolean));
    for (const path of Object.keys(digests)) assert.ok(!tracked.has('public' + path), path);
    for (const path of tracked) {
      assert.doesNotMatch(path, /^(?:pro|source|betterframes-pro|\.private|public\/(?:r|reference-films)|scripts\/source-content)\//);
      if (/\.(?:m?js|jsx|tsx?|wgsl|zip|json)$/.test(path)) {
        assert.notEqual(tiers[basename(path, extname(path))], 'pro', path);
      }
    }
  });

test('film review routes, comparison assets and report links stay out of the public catalog', () => {
  for (const path of ['app/reviews', 'public/reviews', 'public/component-review']) {
    assert.ok(!existsSync(new URL(path, root)), path);
  }
  for (const item of [...catalog, ...json('data/pro-previews.json')]) {
    for (const key of ['motionReview', 'presetReview', 'reuseReview']) {
      assert.ok(!Object.hasOwn(item,key), item.id + ' exposes ' + key);
    }
  }
});

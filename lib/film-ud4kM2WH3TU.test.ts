import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('ud4kM2WH3TU keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['ud4kM2WH3TU'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'ud4kM2WH3TU');
  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok(m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap);
    assert.ok(m.largestMotionGap >= m.revisedMotionGap && m.largestMotionGap <= 255);
    assert.ok(m.comparedFrames > 0 && m.comparedFrames <= m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.largestChangeDifferenceFrame >= 0 && m.largestChangeDifferenceFrame < m.comparedFrames);
    assert.equal(m.sourceStartFrame, Math.round(row.start * review.fps));
    assert.ok('preview' in row && row.preview);
    const entry = catalog.find((item) => item.preview === row.preview);
    assert.ok(entry, row.name);
    const source = entry.source;
    assert.ok(
      source && typeof source.startSeconds === 'number' && typeof source.endSeconds === 'number'
    );
    assert.ok(Math.abs(row.start - source.startSeconds) * review.fps < 0.51, row.name);
    assert.ok(Math.abs(row.end - source.endSeconds) * review.fps < 0.51, row.name);
    for (const path of [entry.clip, entry.poster]) {
      const file = media[path];
      assert.ok(file && file.url.endsWith('.' + file.sha256.slice(0, 20) + path.slice(-4)), path);
    }
    assert.equal(media[entry.clip].frames, entry.frames);
    assert.ok(Math.abs(media[entry.clip].fps - entry.fps) < 0.001);
  }
});

test('verified previews use the reviewed encodes and film timing for overhead-instrument-ring', () => {
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/overhead-instrument-ring/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 12);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/overhead-instrument-ring.mp4'].sha256, '0c71fcfaa6a08e736a6b38dd858cbddd031cfb251fbef3eb2c140280bc3fb130');
    assert.equal(media['/component-previews/overhead-instrument-ring.png'].sha256, '141ce0b428ed72d721596137214d159b44c4ac659b83b4aa9e94fd8240eec193');
    assert.ok(row.motionReview.revisedMotionGap < 4.155);
    assert.ok(row.motionReview.revisedMotionGap < 0.832);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.note, "Six distinct keyboard cases, real key spacing and pedal positions follow the opening iris and overhead pullback. The title remains centered as the instruments turn.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/stage-to-color-collection-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 27);
    assert.equal(row.motionReview.referencePeakFrame, 27);
    assert.equal(media['/component-previews/stage-to-color-collection-grid.mp4'].sha256, 'ff80f78dbbe2cdbc503e175bcd4f6d81902347bc67cf3f80d7f6eeda827074d4');
    assert.equal(media['/component-previews/stage-to-color-collection-grid.png'].sha256, '8c211cc7348a9b5ef2f8937cbacbe359cc5922441894c420465959bb312a1189');
    assert.ok(row.motionReview.revisedMotionGap < 1.271);
    assert.equal(row.motionReview.comparedFrames, 242);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.note, "The six instruments share their cases, stands and pedals with the audition strip. Stage lighting gives way to colored panels at frame 27 before the moving crop.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-panel-to-model-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.mp4'].sha256, 'e9d63e4984f50fb9707ac04db54cc4b7da02ebdd5c2902c1cbc6aa71e3df7654');
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.png'].sha256, '207bdac681ff86c1cb5c0bb0d83553407a43a386ab061f0e223b5e1118d9ba33');
    assert.ok(row.motionReview.revisedMotionGap < 3.437);
    assert.equal(row.motionReview.comparedFrames, 226);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.note, "The panel cuts to a cabinet with a rounded lid, recessed keys, a woven grille and a floor pedal at frame 95. The camera eases into the close-up.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-audition-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/preset-audition-strip.mp4'].sha256, '2f04c06cd4deb6f3e538b6d6e6022ae94da98789cbb16ca16232a2d1d145bfe6');
    assert.equal(media['/component-previews/preset-audition-strip.png'].sha256, '5f11ac2c6e146fadddcff68a4c0b6152219ba42e3f6a8f66bde2408730e88cb2');
    assert.ok(row.motionReview.revisedMotionGap < 2.369);
    assert.equal(row.motionReview.comparedFrames, 341);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.note, "The six editable presets use the same instrument geometry as the stage shots. Panel dividers cross center at frames 61, 127, 190, 261 and 325.");
  }
});

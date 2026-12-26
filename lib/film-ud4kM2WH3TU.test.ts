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
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/overhead-instrument-ring.mp4'].sha256, '6837d68fe9b3fb0176cd1b0a8c40a2511ae7ce04ba06a81d1f61bab82519c20c');
    assert.equal(media['/component-previews/overhead-instrument-ring.png'].sha256, '65632705bdb20f27989f9422b6e51cd4b60457cbe24325942e9b7707385cace9');
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/stage-to-color-collection-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 204);
    assert.equal(row.motionReview.referencePeakFrame, 27);
    assert.equal(media['/component-previews/stage-to-color-collection-grid.mp4'].sha256, '2d83b6d0cc3e5e1a35ee646381d8c5a796110b046fd2fdfe74b515b5d9d0cb1c');
    assert.equal(media['/component-previews/stage-to-color-collection-grid.png'].sha256, '89706d287995ee8e1493d566d83b4f31a4a8928186fa780acecb11451abf5d11');
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-panel-to-model-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.mp4'].sha256, 'ec282f29558047762d8a0ab574120d2f5f51ec3eadcec53fa9c876df7970b361');
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.png'].sha256, '869dcb2913ba089198d0eefe44c0787c3414aaa21895b99d1403d9cc3757668b');
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-audition-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 7);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/preset-audition-strip.mp4'].sha256, 'bc7378e82d2a4d127c804e262339a9e5764502011eaf705bab633c30da795b1d');
    assert.equal(media['/component-previews/preset-audition-strip.png'].sha256, 'c7cf8cfaa10654efcc8a4a262f411c590df2bde2432eb27568b35552948f22ab');
  }
});

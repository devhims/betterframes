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
    assert.equal(media['/component-previews/overhead-instrument-ring.mp4'].sha256, '5a7167ba59dabfed0709d18f9735a01e583d31be56e92a4afa10fd81b6f10fbb');
    assert.equal(media['/component-previews/overhead-instrument-ring.png'].sha256, 'e4f266c779676343035b5139f7c309658701f81c999811d79700c32e5b8f2505');
    assert.ok(row.motionReview.revisedMotionGap < 4.155);
    assert.equal(row.note, "The opening brightens on every frame through frame 12. The lead keyboard descends before the camera climbs, the side models enter and the warm floor turns blue, then amber. The keyboard geometry is simplified.");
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
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.mp4'].sha256, 'eeec3ae30a9e250617feb41420ffa2c5d3e6c56a522ad7f4ca4182167bb2d329');
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.png'].sha256, '339c0819924504e3b6c1b087eb7ec0c7fc654dfeebe47e60513b0ed276c69640');
    assert.equal(row.note, "The model enlarges out of the selector. The label retains its edge against moving textures.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-audition-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 7);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/preset-audition-strip.mp4'].sha256, 'b45be7e9c023e73f57407f10558fa11fbe6046020bd641e772135f4ac756e7b2');
    assert.equal(media['/component-previews/preset-audition-strip.png'].sha256, 'b23144b8de4371f60cf78eebae6b8be6ae4874c120dd9315689e3c8974fd33c3');
    assert.equal(row.note, "The audition moves across the preset strip with local contrast behind the captions.");
  }
});

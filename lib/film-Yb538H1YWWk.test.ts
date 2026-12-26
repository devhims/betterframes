import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('Yb538H1YWWk keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['Yb538H1YWWk'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'Yb538H1YWWk');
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

test('verified previews use the reviewed encodes and film timing for world-anchored-survey-reveal', () => {
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/world-anchored-survey-reveal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 379);
    assert.equal(row.motionReview.referencePeakFrame, 411);
    assert.equal(media['/component-previews/world-anchored-survey-reveal.mp4'].sha256, '1d387824f799cc77bc5a98b34f7ebe5aac59c298bd55b6a75e4421be09ba1971');
    assert.equal(media['/component-previews/world-anchored-survey-reveal.png'].sha256, 'c32487fa3530ba845aa2b62be1f88414645d692b9b8ba316d54184d9aa7c2680');
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/district-to-survey-site/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 42);
    assert.equal(row.motionReview.referencePeakFrame, 42);
    assert.equal(media['/component-previews/district-to-survey-site.mp4'].sha256, 'ec7c1c9134360b3e0c8cb169e1ed7d692eb97d421fb718078752c973931a8d64');
    assert.equal(media['/component-previews/district-to-survey-site.png'].sha256, '9356813a9d3798d6a8b8fd886d21cc9ee7114ae48bcc744741b9f41eae919b37');
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/descending-courtyard-pass/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 57);
    assert.equal(row.motionReview.referencePeakFrame, 166);
    assert.equal(media['/component-previews/descending-courtyard-pass.mp4'].sha256, '364fca141824112828486a4688c7cdbc7b315b5ddfc5402e085e28ce1f79cf9d');
    assert.equal(media['/component-previews/descending-courtyard-pass.png'].sha256, '5b29bc5a86e18f6c7b6e0842f8d05089a3c869dd187781c2c7917acb78a3a766');
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/descending-mast-detail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 74);
    assert.equal(row.motionReview.referencePeakFrame, 181);
    assert.equal(media['/component-previews/descending-mast-detail.mp4'].sha256, '17ac7a3a8876c6d5b9c9874bc4989b4adc37843d3aa5c621b19d7bf917f16dcc');
    assert.equal(media['/component-previews/descending-mast-detail.png'].sha256, 'abf9818993fc74f0f304402e433892cb16439a77ac2ade9096361a923c26c9d7');
  }
});

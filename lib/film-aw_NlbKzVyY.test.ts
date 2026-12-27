import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('aw_NlbKzVyY keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['aw_NlbKzVyY'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'aw_NlbKzVyY');
  assert.equal(candidates.length, 3);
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

test('verified previews use the reviewed encodes and film timing for canvas-pigment-reveal', () => {
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/canvas-pigment-reveal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 98);
    assert.equal(row.motionReview.referencePeakFrame, 99);
    assert.equal(media['/component-previews/canvas-pigment-reveal.mp4'].sha256, 'c1f02ca6caac11c391b4a04d47382660927a58ad6ce4a1f9654241af734e1022');
    assert.equal(media['/component-previews/canvas-pigment-reveal.png'].sha256, 'fa06de03b4c46744ca388438360a640005ca32460a3ade2c239e959d959ec9f1');
    assert.equal(row.motionReview.previousMotionGap, 1.018);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 1.054);
    assert.equal(row.note, "Slowed the pigment and kept paper visible along the title strokes until the new line takes over.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/design-direction-branches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 369);
    assert.equal(media['/component-previews/design-direction-branches.mp4'].sha256, '283c7695d790045ba023ee6f52adf6f9b3e6a3a84b8784058bd9e497ef494b5a');
    assert.equal(media['/component-previews/design-direction-branches.png'].sha256, 'c17ea7d27948a36bfe205ed25a0e0e5a19a35ee2a1450ccae07d6bad327df856');
    assert.ok(row.motionReview.revisedMotionGap < 3.974);
    assert.ok(row.motionReview.revisedMotionGap < 1.656);
    assert.equal(row.motionReview.previousMotionGap, 1.621);
    assert.equal(row.motionReview.comparedFrames, 378);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 378);
    assert.equal(row.motionReview.revisedMotionGap, 1.569);
    assert.equal(row.note, "Kept the upper picture strip visible during the build and rounded the selection outline.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/template-shelf-extraction/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 113);
    assert.equal(row.motionReview.referencePeakFrame, 113);
    assert.equal(media['/component-previews/template-shelf-extraction.mp4'].sha256, '2870f314a29e7435081cea9e4392a679080cf0463ef3d7b1613583e6c2af1391');
    assert.equal(media['/component-previews/template-shelf-extraction.png'].sha256, '2e8853d5d3c6649a3e1501347a1a416450c37c41bd2301c555c0154e43ac245c');
    assert.ok(row.motionReview.revisedMotionGap < 5.836);
    assert.equal(row.motionReview.previousMotionGap, 5.978);
    assert.equal(row.motionReview.comparedFrames, 124);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 124);
    assert.equal(row.motionReview.revisedMotionGap, 4.745);
    assert.equal(row.note, "Extended the shelf rows and softened the staggered strips as the extracted page fills the frame.");
  }
});

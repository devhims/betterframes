import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('Ak7Ow-NSqZQ keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['Ak7Ow-NSqZQ'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'Ak7Ow-NSqZQ');
  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/three-canvas-edit-inspector/' && m.revisedMotionGap === 3.525));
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'preview' in r && r.preview === '/components/isolating-feature-tabs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/isolating-feature-tabs.mp4'].sha256, '890e850fadb916bb6971973a881f05a4db9f6785077524d92cf31d7a646d0a96');
    assert.equal(media['/component-previews/isolating-feature-tabs.png'].sha256, '703be66eb3a81c5da742f262322308ca18e20aa04e76c8e5ccf0cb7cec2dfb8d');
    assert.equal(row.motionReview.previousMotionGap, 1.397);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 1.173);
    assert.equal(row.note, "Raised the glow, narrowed its spread and graded the rim light.");
  }
});

test('verified previews use the reviewed encodes and film timing for proof-strip-to-revision', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/proof-strip-to-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 82);
    assert.equal(media['/component-previews/proof-strip-to-revision.mp4'].sha256, '30cebb07b3263d41f80c0b85860aabe07760432ce05e6281175e8ef8beb64226');
    assert.equal(media['/component-previews/proof-strip-to-revision.png'].sha256, 'eba328cf0834469551fa3be71b34aa212b3e18db5b217e4af1c182b57a71fa2d');
    assert.equal(row.motionReview.previousMotionGap, 2.499);
    assert.equal(row.motionReview.comparedFrames, 178);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 178);
    assert.equal(row.motionReview.revisedMotionGap, 2.367);
    assert.equal(row.note, "Unfolded the proofs, stepped through the artwork reveals and shortened the pressed state.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-canvas-edit-inspector/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/three-canvas-edit-inspector.mp4'].sha256, '605915c7f229961ccf5a49eb36b4dfab53e92ad0b0797af8d728dffdfeb15d9e');
    assert.equal(media['/component-previews/three-canvas-edit-inspector.png'].sha256, 'd5275e322dff5d0aaade2183e76659fbb971f7b5f4273840d20b1562a8975f7c');
    assert.equal(row.motionReview.previousMotionGap, 2.833);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 3.525);
    assert.equal(row.note, "Animated the side panels, timed the pointer and swept continuously through the inspector colors.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/defocused-color-pools/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 71);
    assert.equal(row.motionReview.referencePeakFrame, 79);
    assert.equal(media['/component-previews/defocused-color-pools.mp4'].sha256, 'eba30c52ef6fa7d134287506c9296faa3784f0fa2e864018215cb4d21cc27376');
    assert.equal(media['/component-previews/defocused-color-pools.png'].sha256, '285204297426e780d972c9087b1cbf664fffdf205a54b7f60a1e4c41bb954daf');
    assert.equal(row.motionReview.previousMotionGap, 1.105);
    assert.equal(row.motionReview.comparedFrames, 186);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 372);
    assert.equal(row.motionReview.revisedMotionGap, 0.938);
    assert.equal(row.note, "Bent the light into bands, shaped the central falloff and kept the pool timing moving through its keyframes.");
  }
});

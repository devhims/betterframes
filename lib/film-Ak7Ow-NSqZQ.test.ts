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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'preview' in r && r.preview === '/components/isolating-feature-tabs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/isolating-feature-tabs.mp4'].sha256, '54facb62bc8c679e9373d61a2eb39af8a5155a4779baec0a30e14fc6a0420547');
    assert.equal(media['/component-previews/isolating-feature-tabs.png'].sha256, 'ad15e519d03b085abf99cf18eb7de1d0c255118fbf2235e426f5a7229cef63d9');
    assert.ok(row.motionReview.revisedMotionGap < 1.198);
    assert.equal(row.motionReview.previousMotionGap, 1.248);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 0.958);
    assert.equal(row.note, "Separated the opening shadows and made the ground and halo colors replaceable.");
  }
});

test('verified previews use the reviewed encodes and film timing for proof-strip-to-revision', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/proof-strip-to-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 82);
    assert.equal(media['/component-previews/proof-strip-to-revision.mp4'].sha256, '9d35e6f2913f9f9e790a852f9c6de8c289d5db1e33a6727adc979fa146c7d285');
    assert.equal(media['/component-previews/proof-strip-to-revision.png'].sha256, '3a855b2481d08e15a388c4cbd3541c5794153d5d9f5bd28008574666aa04e61c');
    assert.equal(row.motionReview.previousMotionGap, 2.368);
    assert.equal(row.motionReview.comparedFrames, 178);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 178);
    assert.equal(row.motionReview.revisedMotionGap, 2.321);
    assert.equal(row.note, "Staggered the rise of the proofs while preserving the gaps between them.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-canvas-edit-inspector/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/three-canvas-edit-inspector.mp4'].sha256, '87ff1418dff6113fff3247bcc5480613b92d5af90f6ce2f49365a164a66f97de');
    assert.equal(media['/component-previews/three-canvas-edit-inspector.png'].sha256, '7db1803ce9504b875c66eb3b59cd05ae94b9ccb1ed8b74dccbdb631fb53147da');
    assert.ok(row.motionReview.revisedMotionGap < 2.833);
    assert.equal(row.motionReview.previousMotionGap, 2.362);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 2.183);
    assert.equal(row.note, "Cleared the posters into a grey transition and filled in the left canvas.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/defocused-color-pools/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 124);
    assert.equal(row.motionReview.referencePeakFrame, 79);
    assert.equal(media['/component-previews/defocused-color-pools.mp4'].sha256, '52c84207e15c8322b9fbdebca9bbd9f2cb804919c9767d944fd3adcd6d1c9a01');
    assert.equal(media['/component-previews/defocused-color-pools.png'].sha256, 'c6678c64a5cd1fc0162ed1523144645c10a35d1e5c1469a44291ef7999b742f4');
    assert.equal(row.motionReview.previousMotionGap, 0.95);
    assert.equal(row.motionReview.comparedFrames, 186);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 372);
    assert.equal(row.motionReview.revisedMotionGap, 0.923);
    assert.equal(row.note, "Increased the travel of the light band and defined the dark shoulder.");
  }
});

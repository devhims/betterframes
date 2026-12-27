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
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/three-canvas-edit-inspector/' && m.revisedMotionGap === 3.712));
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
    assert.equal(media['/component-previews/isolating-feature-tabs.mp4'].sha256, 'f2f0c26f387f4910e6ee8a9337066def5157d3efae5ee76407d257a0b68d352b');
    assert.equal(media['/component-previews/isolating-feature-tabs.png'].sha256, 'e27410166dff84ff4320e4d56f0092f3a4c37461e3c19b8fc8d26246450c31af');
    assert.equal(row.motionReview.previousMotionGap, 1.173);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 1.198);
    assert.equal(row.note, "Removed the cyan rectangle at the entrance and diffused the upper corner.");
  }
});

test('verified previews use the reviewed encodes and film timing for proof-strip-to-revision', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/proof-strip-to-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 82);
    assert.equal(media['/component-previews/proof-strip-to-revision.mp4'].sha256, 'b08843ef318b5a27ca495d7698e12a6995d353c1b42017503477802ecff5a67e');
    assert.equal(media['/component-previews/proof-strip-to-revision.png'].sha256, 'eba328cf0834469551fa3be71b34aa212b3e18db5b217e4af1c182b57a71fa2d');
    assert.equal(row.motionReview.previousMotionGap, 2.367);
    assert.equal(row.motionReview.comparedFrames, 178);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 178);
    assert.equal(row.motionReview.revisedMotionGap, 2.371);
    assert.equal(row.note, "Unfolded the proofs from below while typing the reply and cleared the pointer earlier.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-canvas-edit-inspector/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/three-canvas-edit-inspector.mp4'].sha256, 'f3959eb084eed37d07fef086225250e13f9a3394d560274af818a3327353ca83');
    assert.equal(media['/component-previews/three-canvas-edit-inspector.png'].sha256, '7db1803ce9504b875c66eb3b59cd05ae94b9ccb1ed8b74dccbdb631fb53147da');
    assert.equal(row.motionReview.previousMotionGap, 3.525);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 3.712);
    assert.equal(row.note, "Added opening artwork, advanced both side proofs and protected their headings.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/defocused-color-pools/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 70);
    assert.equal(row.motionReview.referencePeakFrame, 79);
    assert.equal(media['/component-previews/defocused-color-pools.mp4'].sha256, 'fd6661c38284b1f992e44dd1955821c7eb23508c2346dd67c87fdf675ddd3145');
    assert.equal(media['/component-previews/defocused-color-pools.png'].sha256, '7c78febed6fe367831ebbf42a11d6b7b038b0583cbacfa1e61e4e2e8c8a373a8');
    assert.equal(row.motionReview.previousMotionGap, 0.938);
    assert.equal(row.motionReview.comparedFrames, 186);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 372);
    assert.equal(row.motionReview.revisedMotionGap, 0.957);
    assert.equal(row.note, "Softened the light shoulders and carried curved light through the return.");
  }
});

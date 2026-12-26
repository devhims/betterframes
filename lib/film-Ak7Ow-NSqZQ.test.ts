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
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/isolating-feature-tabs.mp4'].sha256, 'c95f05e5b85026a0c79c5d8dca0b5c098776c5dcf251aecfe1aa682d7b653143');
    assert.equal(media['/component-previews/isolating-feature-tabs.png'].sha256, 'ee8017588d9138f78b6bb818bafe48ebc37b489501019c3928931e4f722acab8');
    assert.equal(row.motionReview.previousMotionGap, 0.955);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 1.397);
    assert.equal(row.note, "Adjusted the opening shadow and the glow behind the selected tab.");
  }
});

test('verified previews use the reviewed encodes and film timing for proof-strip-to-revision', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/proof-strip-to-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 82);
    assert.equal(row.motionReview.referencePeakFrame, 82);
    assert.equal(media['/component-previews/proof-strip-to-revision.mp4'].sha256, 'fa04dbfa9debe54ba7c7403128e7a236e4de7c11aa1cd70d8963e7b507b0e20f');
    assert.equal(media['/component-previews/proof-strip-to-revision.png'].sha256, 'c661d7a7a5944ae3ea97895079dee1e360875fc053c287db3794a3dd8944561f');
    assert.equal(row.motionReview.previousMotionGap, 2.952);
    assert.equal(row.motionReview.comparedFrames, 178);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 178);
    assert.equal(row.motionReview.revisedMotionGap, 2.499);
    assert.equal(row.note, "Brought in the proof placeholders earlier and held the revised image until the reveal.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-canvas-edit-inspector/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/three-canvas-edit-inspector.mp4'].sha256, '838d89ed73231f54e59fb31b641cc48427c5242edffa6e6a379ce86cd8c3aa6e');
    assert.equal(media['/component-previews/three-canvas-edit-inspector.png'].sha256, '7695ec4ebae350bcf45d8ef324dca21816872882e26d99a55419b6141c039643');
    assert.equal(row.motionReview.previousMotionGap, 2.727);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 2.833);
    assert.equal(row.note, "Adjusted the three panel entrances and framing, with a labeled color inspector on the center canvas.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/defocused-color-pools/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 72);
    assert.equal(row.motionReview.referencePeakFrame, 79);
    assert.equal(media['/component-previews/defocused-color-pools.mp4'].sha256, '55f512715f3d2df873eab6a2eca902ce8d1562f519e599702c9d619e0e6a6af5');
    assert.equal(media['/component-previews/defocused-color-pools.png'].sha256, '68d9ded4de8e95b81593b7eedf4b615df027c9cfabecacc7083e4a970ea1b22a');
    assert.equal(row.motionReview.previousMotionGap, 1.181);
    assert.equal(row.motionReview.comparedFrames, 186);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 372);
    assert.equal(row.motionReview.revisedMotionGap, 1.105);
    assert.equal(row.note, "Retuned the two drifting light pools and the lower wash. The loop continues after the reference cut.");
  }
});

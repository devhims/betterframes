import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('_NdM9YzpmQc keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['_NdM9YzpmQc'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '_NdM9YzpmQc');
  assert.equal(candidates.length, 5);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/prompt-to-restyle-strength/' && m.revisedMotionGap === 1.99));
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

test('verified previews use the reviewed encodes and film timing for two-pin-photo-relight', () => {
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/two-pin-photo-relight/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 23);
    assert.equal(media['/component-previews/two-pin-photo-relight.mp4'].sha256, 'b8ad1528828a8c48540879c6c2403c61711e2bfea9f1dd62edef5b26bdd31474');
    assert.equal(media['/component-previews/two-pin-photo-relight.png'].sha256, '2a6e2a0353ede3d2612db7bf17a9d9e18f44bbc030803ef07376763d7ee7f76f');
    assert.equal(row.motionReview.previousMotionGap, 2.006);
    assert.equal(row.motionReview.comparedFrames, 297);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 297);
    assert.equal(row.motionReview.revisedMotionGap, 1.821);
    assert.equal(row.note, "Coupled the second pin to the light and pointer through the drag, and retimed the color picker and pullback.");
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/scrubbed-photo-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 139);
    assert.equal(row.motionReview.referencePeakFrame, 140);
    assert.equal(media['/component-previews/scrubbed-photo-comparison.mp4'].sha256, '70335a08a756d9a4c6c6dfdb1de90ee4cd211455677088b3ce5c764a73881d83');
    assert.equal(media['/component-previews/scrubbed-photo-comparison.png'].sha256, '85e9c28ee3a75ca00b6d7ace02eb3f252bfcdedefb25105ed96bb37411314243');
    assert.equal(row.motionReview.previousMotionGap, 1.846);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.378);
    assert.equal(row.note, "Used the same full-frame cover crop on both photos, removed the stretched border strips and outlined the divider.");
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-restyle-strength/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 186);
    assert.equal(row.motionReview.referencePeakFrame, 192);
    assert.equal(media['/component-previews/prompt-to-restyle-strength.mp4'].sha256, 'bdc2fc2a4fe3d9336fb931c5510b05e9cf9a5e9fe6fff99046efe246adfe8dc1');
    assert.equal(media['/component-previews/prompt-to-restyle-strength.png'].sha256, 'c87b49c00efb3398f32f23374c29d274861f30e86083bc8bf8827b6835a488de');
    assert.equal(row.motionReview.previousMotionGap, 1.569);
    assert.equal(row.motionReview.comparedFrames, 193);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 193);
    assert.equal(row.motionReview.revisedMotionGap, 1.99);
    assert.equal(row.note, "Opened the composer sooner, separated the lighting and night treatment, moved the slider earlier and held the crop.");
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/brush-away-related-elements/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/brush-away-related-elements.mp4'].sha256, 'da0cb23bc8c6b6cf3fcffc3d080f10ab231384c615cefe6d43c84be4ad2eb31a');
    assert.equal(media['/component-previews/brush-away-related-elements.png'].sha256, 'e5ce98c43ab3b3ad61bb138378c4369921a14e88d19606b10585ebf79fd19ccc');
    assert.equal(row.motionReview.previousMotionGap, 2.652);
    assert.equal(row.motionReview.comparedFrames, 256);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 256);
    assert.equal(row.motionReview.revisedMotionGap, 2.426);
    assert.equal(row.note, "Kept the photograph beyond the edge during the close-up, extended the stem masks and cleared the selected objects at frame 217.");
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/assisted-edit-to-layer-stack/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/assisted-edit-to-layer-stack.mp4'].sha256, '3975f5196a6ac2b995ab079357de84bebaca79957d09b9354ee9a953eb4c001e');
    assert.equal(media['/component-previews/assisted-edit-to-layer-stack.png'].sha256, '2924ac960505244f9d9a045c16aa89c4953b6b812b72988c787a37c7b4099f88');
    assert.equal(row.motionReview.previousMotionGap, 1.545);
    assert.equal(row.motionReview.comparedFrames, 279);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 279);
    assert.equal(row.motionReview.revisedMotionGap, 1.54);
    assert.equal(row.note, "Dragged the adjustment layer with the pointer, timed the color change to the drop and restored the full-frame exit.");
  }
});

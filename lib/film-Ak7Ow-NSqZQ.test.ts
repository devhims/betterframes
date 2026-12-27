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
    assert.equal(media['/component-previews/isolating-feature-tabs.mp4'].sha256, '068a50d4270cb41f1d426e86a32e388deaa767d181340935a81b70e4cb10ad0a');
    assert.equal(media['/component-previews/isolating-feature-tabs.png'].sha256, '4b052e64568f156557648d7b1ff8be47c1c535896974f2335f7e08beb7a57a79');
    assert.ok(row.motionReview.revisedMotionGap < 1.198);
    assert.equal(row.motionReview.previousMotionGap, 0.958);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 0.892);
    assert.equal(row.note, "Broadened the active tab shadow and strengthened the green backlight.");
  }
});

test('verified previews use the reviewed encodes and film timing for proof-strip-to-revision', () => {
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/proof-strip-to-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 82);
    assert.equal(media['/component-previews/proof-strip-to-revision.mp4'].sha256, '00f80e8ed075612dcb0bd1d849152f9d2ff22e0bb6beca1877e12b8dc2a83ba2');
    assert.equal(media['/component-previews/proof-strip-to-revision.png'].sha256, '3a855b2481d08e15a388c4cbd3541c5794153d5d9f5bd28008574666aa04e61c');
    assert.equal(row.motionReview.previousMotionGap, 2.321);
    assert.equal(row.motionReview.comparedFrames, 178);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 178);
    assert.equal(row.motionReview.revisedMotionGap, 2.27);
    assert.equal(row.note, "Varied the proof typography and changed the glow under the prompt.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-canvas-edit-inspector/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/three-canvas-edit-inspector.mp4'].sha256, 'bb926c805837748fc171b8c0e36ea9b417daec78b9d6981837f532e115d784e8');
    assert.equal(media['/component-previews/three-canvas-edit-inspector.png'].sha256, '6c99cbfd140d8fe82d649efc996ba058a841559a2f6bb370abf9ec7710e1dda0');
    assert.ok(row.motionReview.revisedMotionGap < 2.833);
    assert.equal(row.motionReview.previousMotionGap, 2.183);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 2.175);
    assert.equal(row.note, "Gave the editable poster designs distinct lettering and darkened inspector details.");
  }
  {
    const row = reviews['Ak7Ow-NSqZQ'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/defocused-color-pools/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 80);
    assert.equal(row.motionReview.referencePeakFrame, 79);
    assert.equal(media['/component-previews/defocused-color-pools.mp4'].sha256, '8d7b49cccbd859ca005777d60c5a6e2bae61ee593e47e7a8a1d598691eaf818b');
    assert.equal(media['/component-previews/defocused-color-pools.png'].sha256, '30acabb5e6ee0060b5f0ce539edf959426d186aaca500a1c36b25c45716096e9');
    assert.equal(row.motionReview.previousMotionGap, 0.923);
    assert.equal(row.motionReview.comparedFrames, 186);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 372);
    assert.equal(row.motionReview.revisedMotionGap, 0.769);
    assert.equal(row.note, "Rebuilt the background with four independently moving lights measured outside the title area.");
  }
});

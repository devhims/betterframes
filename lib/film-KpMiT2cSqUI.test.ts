import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('KpMiT2cSqUI keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['KpMiT2cSqUI'];
  const candidates = review.segments.filter((row) => 'decision' in row && ((row.decision === 'Needs refinement' || row.decision === 'Built') || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'KpMiT2cSqUI');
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
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/inverting-editor-choice/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 117);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inverting-editor-choice.mp4'].sha256, '7f76b618b4170590302357b449b7485efc14d4728fb69c69bec47b57b775f7df');
    assert.equal(media['/component-previews/inverting-editor-choice.png'].sha256, 'ffbce9d70eb945daa6396ef7bb22c3f1e493b75a5f2aeed841b7a2d6807b0b00');
    assert.equal(row.motionReview.previousMotionGap, 0.711);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 0.706);
    assert.equal(row.note, "Typed the next numbered row, added a file tab and held back the empty pane until inversion.");
  }
});

test('verified previews use the reviewed encodes and film timing for widget-sketch-to-live-meter', () => {
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/widget-sketch-to-live-meter/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 115);
    assert.equal(row.motionReview.referencePeakFrame, 143);
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.mp4'].sha256, '63d8a722a50cd3ba4058a093f12c2eb554ce3223e1fc299377b4b051c5459276');
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.png'].sha256, '5cd20cb9fca9e48eabb639242270f58d84da44d82a2a6ed5f94b23297f50a170');
    assert.equal(row.motionReview.previousMotionGap, 1.301);
    assert.equal(row.motionReview.comparedFrames, 158);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 158);
    assert.equal(row.motionReview.revisedMotionGap, 1.032);
    assert.equal(row.note, "Typed the request, added a dashed wireframe, filled the form and tied lit dots to the reading and scale.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/publish-product-to-storefront/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 15);
    assert.equal(media['/component-previews/publish-product-to-storefront.mp4'].sha256, 'da323b34c404d15bb080479ee5aeebfd4d2948d060fa9d1df32a80d5f68c0fe6');
    assert.equal(media['/component-previews/publish-product-to-storefront.png'].sha256, '933c292780b0521bb8840fe586af7db0f494624c85a30438e19e103eaefc690a');
    assert.equal(row.motionReview.previousMotionGap, 0.785);
    assert.equal(row.motionReview.comparedFrames, 44);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 44);
    assert.equal(row.motionReview.revisedMotionGap, 0.797);
    assert.equal(row.note, "Aligned product labels, darkened the shop, advanced insertion and continued the row through the end.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/checkout-recommendation-insert/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 61);
    assert.equal(row.motionReview.referencePeakFrame, 61);
    assert.equal(media['/component-previews/checkout-recommendation-insert.mp4'].sha256, '405ab86cbabc63842e2ab7ba7a17dfd8f2be66139c375af5007feba8cb7465fd');
    assert.equal(media['/component-previews/checkout-recommendation-insert.png'].sha256, '98a55c759ee045e79aef83fcd20b8e069fe98a42e9e34cb3f2de3de752838d6d');
    assert.equal(row.motionReview.previousMotionGap, 1.583);
    assert.equal(row.motionReview.comparedFrames, 94);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 94);
    assert.equal(row.motionReview.revisedMotionGap, 1.397);
    assert.equal(row.note, "Moved the purchased row clear, delayed the shelf and kept the editor and folded background in motion.");
  }
});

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
    assert.equal(media['/component-previews/inverting-editor-choice.mp4'].sha256, '98d007056811bf2114952598cc7e7ea534e205638acb6bbea734d7ca9ce57b8d');
    assert.equal(media['/component-previews/inverting-editor-choice.png'].sha256, '21c282bde2ae2b83d1d9a9384161184aa56d4a9d3c21f6c394387300f5ff5a50');
    assert.equal(row.motionReview.previousMotionGap, 0.758);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 0.711);
    assert.equal(row.note, "Adjusted the sky horizon and the transition between the two editor choices.");
  }
});

test('verified previews use the reviewed encodes and film timing for widget-sketch-to-live-meter', () => {
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/widget-sketch-to-live-meter/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 143);
    assert.equal(row.motionReview.referencePeakFrame, 143);
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.mp4'].sha256, '3884dbf14a18f12142589fdf3397492b9d8ac42efd8223b099cdef86e8ae7407');
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.png'].sha256, 'c68efad827db2a69ffc002f6262c9747343d2f37bd53cb27758afae54277c113');
    assert.equal(row.motionReview.previousMotionGap, 1.424);
    assert.equal(row.motionReview.comparedFrames, 158);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 158);
    assert.equal(row.motionReview.revisedMotionGap, 1.301);
    assert.equal(row.note, "Kept the title in frame through the push-in and matched the timing of the generated meter value.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/publish-product-to-storefront/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 15);
    assert.equal(media['/component-previews/publish-product-to-storefront.mp4'].sha256, 'c0e33c05a5212799d72da88f26e8e19740f35a09786fc2b852118bab7c96242c');
    assert.equal(media['/component-previews/publish-product-to-storefront.png'].sha256, 'd87b27be9b08171a0444faad2c6b54b6c4292c2c7ce2992d4d021a50a93f9d33');
    assert.equal(row.motionReview.previousMotionGap, 0.595);
    assert.equal(row.motionReview.comparedFrames, 44);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 44);
    assert.equal(row.motionReview.revisedMotionGap, 0.785);
    assert.equal(row.note, "Retimed the product insertion and enlarged the product photos.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/checkout-recommendation-insert/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 20);
    assert.equal(row.motionReview.referencePeakFrame, 61);
    assert.equal(media['/component-previews/checkout-recommendation-insert.mp4'].sha256, '4883cd3b1c62b249396a995a40ef2d6286b85d4bc357e0d79edefd68a98e6f3e');
    assert.equal(media['/component-previews/checkout-recommendation-insert.png'].sha256, 'c8f7996c4c93fcd435f93c562cc60476f83cd60d63f03227e86c2168c72d2e7f');
    assert.equal(row.motionReview.previousMotionGap, 1.43);
    assert.equal(row.motionReview.comparedFrames, 94);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 94);
    assert.equal(row.motionReview.revisedMotionGap, 1.583);
    assert.equal(row.note, "Adjusted the editor wash and recommendation scroll. The total stays in view with a separate editable tax row.");
  }
});

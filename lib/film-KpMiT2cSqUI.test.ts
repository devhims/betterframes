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
    assert.equal(media['/component-previews/inverting-editor-choice.mp4'].sha256, 'a8e7c1ae0b70857f1f33e77c865964e7a7f584983e1b23579d510e2bdda21d15');
    assert.equal(media['/component-previews/inverting-editor-choice.png'].sha256, 'bfb3461a6f890b00fa236bad9c41cbefa384755071e65fbba2ea3c678f8f6bc5');
    assert.equal(row.motionReview.previousMotionGap, 0.639);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 0.638);
    assert.equal(row.note, "Aligned the typed code with the preceding rows and exposed both tab names.");
  }
});

test('verified previews use the reviewed encodes and film timing for widget-sketch-to-live-meter', () => {
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/widget-sketch-to-live-meter/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 115);
    assert.equal(row.motionReview.referencePeakFrame, 143);
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.mp4'].sha256, 'd8b8820098436344eeeea2760ab70cd68809d1c025cbe2b729a51a2f47be5bd3');
    assert.equal(media['/component-previews/widget-sketch-to-live-meter.png'].sha256, 'f1dd26c9d81f9c41712d7ee06dc9c353af3d024c3f5a85eef6e7d031f7726eef');
    assert.equal(row.motionReview.previousMotionGap, 0.999);
    assert.equal(row.motionReview.comparedFrames, 158);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 158);
    assert.equal(row.motionReview.revisedMotionGap, 1.0);
    assert.equal(row.note, "Drew the four fields and meter earlier on white and filled out the editor example.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/publish-product-to-storefront/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 13);
    assert.equal(row.motionReview.referencePeakFrame, 15);
    assert.equal(media['/component-previews/publish-product-to-storefront.mp4'].sha256, '1f4644ab262db6760abced2615271c04b18691b4d4ed7f45508c41a1b711e5de');
    assert.equal(media['/component-previews/publish-product-to-storefront.png'].sha256, '33d8b43e8dfdfb97e3cda95576ee565922b8660b72bf419f0905931195110934');
    assert.equal(row.motionReview.previousMotionGap, 0.649);
    assert.equal(row.motionReview.comparedFrames, 44);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 44);
    assert.equal(row.motionReview.revisedMotionGap, 0.638);
    assert.equal(row.note, "Separated the draft and storefront and extended the product shelf to the panel edge.");
  }
  {
    const row = reviews['KpMiT2cSqUI'].segments.find(r => 'preview' in r && r.preview === '/components/checkout-recommendation-insert/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 27);
    assert.equal(row.motionReview.referencePeakFrame, 61);
    assert.equal(media['/component-previews/checkout-recommendation-insert.mp4'].sha256, 'fd78a67f70fa5112edb74e335803de4100b519cb1e524c0e0de95236c3e1cd44');
    assert.equal(media['/component-previews/checkout-recommendation-insert.png'].sha256, '98a55c759ee045e79aef83fcd20b8e069fe98a42e9e34cb3f2de3de752838d6d');
    assert.equal(row.motionReview.previousMotionGap, 1.524);
    assert.equal(row.motionReview.comparedFrames, 94);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 94);
    assert.equal(row.motionReview.revisedMotionGap, 1.566);
    assert.equal(row.note, "Delayed the added tax row until the total moves, widened sparse shelves and softened the opening streak.");
  }
});

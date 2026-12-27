import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('DyDa7QpSf40 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['DyDa7QpSf40'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'DyDa7QpSf40');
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

test('verified previews use the reviewed encodes and film timing for bezier-letter-pullback', () => {
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/bezier-letter-pullback/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 45);
    assert.equal(row.motionReview.referencePeakFrame, 46);
    assert.equal(media['/component-previews/bezier-letter-pullback.mp4'].sha256, '5c1b2ea2207d2a7a4b1251fcdd3ea67cda1971a431bb9fb7cd2a265bc881b628');
    assert.equal(media['/component-previews/bezier-letter-pullback.png'].sha256, '43117901b98b492b07b89346ca6a5a0720254acf8db61924c4d48adbaaabbfc7');
    assert.equal(row.motionReview.previousMotionGap, 4.17);
    assert.equal(row.motionReview.comparedFrames, 60);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 60);
    assert.equal(row.motionReview.revisedMotionGap, 4.108);
    assert.equal(row.note, "Carried the pointer across the pullback and increased the blur.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/artboard-word-chase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 111);
    assert.equal(media['/component-previews/artboard-word-chase.mp4'].sha256, '55834343f7a89c70aff32864ec0be169ae6bbc00b38962dff3a8dbe2849a66b8');
    assert.equal(media['/component-previews/artboard-word-chase.png'].sha256, '5c700cf0b95c15e08c966e1147770f3622ce58eab38b0f0b0d503af2609d2fd5');
    assert.equal(row.motionReview.previousMotionGap, 14.66);
    assert.equal(row.motionReview.comparedFrames, 117);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 117);
    assert.equal(row.motionReview.revisedMotionGap, 14.889);
    assert.equal(row.note, "Filled the intervening artboard with a picture and removed duplicate words.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/collaborator-artwork-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 28);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/collaborator-artwork-review.mp4'].sha256, 'de7e6ac2f84d131e45532f9cd15b32bbb70dd5c4b01d274f238d8d3d6711584a');
    assert.equal(media['/component-previews/collaborator-artwork-review.png'].sha256, '52a4eb946b29013641c01c9108d7cc3080c79bd7075bf5d730c31fcc3eecfbb3');
    assert.equal(row.motionReview.previousMotionGap, 2.198);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 2.202);
    assert.equal(row.note, "Moved the typing box below the headline and made the typed message configurable.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/blank-artboard-to-template-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 34);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.mp4'].sha256, '0c15460c77873d4511780ff69c8582d06379f41961a9671e232baf6e1e9c7e16');
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.png'].sha256, '904c8eefca954ecf7bd4f94cf9331f5ae6e69b3dae4ff838ea7ec8969daf4db7');
    assert.equal(row.motionReview.previousMotionGap, 9.058);
    assert.equal(row.motionReview.comparedFrames, 71);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 71);
    assert.equal(row.motionReview.revisedMotionGap, 7.673);
    assert.equal(row.note, "Stretched the board on entry and kept artwork free of a duplicate title unless overlayTitle is enabled.");
  }
});

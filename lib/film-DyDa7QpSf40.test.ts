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
    assert.equal(media['/component-previews/bezier-letter-pullback.mp4'].sha256, '5e5a890a056b8a3a09c3415f8288edc64822879f269b736e7613cf39a5535848');
    assert.equal(media['/component-previews/bezier-letter-pullback.png'].sha256, '43117901b98b492b07b89346ca6a5a0720254acf8db61924c4d48adbaaabbfc7');
    assert.equal(row.motionReview.previousMotionGap, 4.526);
    assert.equal(row.motionReview.comparedFrames, 60);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 60);
    assert.equal(row.motionReview.revisedMotionGap, 4.17);
    assert.equal(row.note, "Reversed the handle motion, kept the pointer in view and aligned the edited letter with its neighbors.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/artboard-word-chase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 111);
    assert.equal(media['/component-previews/artboard-word-chase.mp4'].sha256, '45d7ef3a62f5e36b27208a057335e638e65b916be5c5c73aefe3535a094a7a14');
    assert.equal(media['/component-previews/artboard-word-chase.png'].sha256, 'e02ba6f394616095f5547a3320c003d4b2b2db1af6d9b5bb628cb3e72ebb62ee');
    assert.equal(row.motionReview.previousMotionGap, 13.247);
    assert.equal(row.motionReview.comparedFrames, 117);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 117);
    assert.equal(row.motionReview.revisedMotionGap, 14.66);
    assert.equal(row.note, "Eased each hop, tilted the moving pointer and filled the neighboring boards.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/collaborator-artwork-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 28);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/collaborator-artwork-review.mp4'].sha256, '833f5870011f12b2f55167cb5a1cae3a985a373d3db77649d5c3d69bf8b9f4c7');
    assert.equal(media['/component-previews/collaborator-artwork-review.png'].sha256, 'd623e95f5baffbfc0955103dbb649357feb3ebd76ef545385d26fa35a3988db5');
    assert.equal(row.motionReview.previousMotionGap, 2.306);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 2.198);
    assert.equal(row.note, "Slid in the headings, animated the selection and fanned out the client stack.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/blank-artboard-to-template-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 34);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.mp4'].sha256, '3b41aec4d5c840c64c00d58affa04edb9d79bd8a4e71471548c7f83dd4fa26fe');
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.png'].sha256, '904c8eefca954ecf7bd4f94cf9331f5ae6e69b3dae4ff838ea7ec8969daf4db7');
    assert.equal(row.motionReview.previousMotionGap, 6.244);
    assert.equal(row.motionReview.comparedFrames, 71);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 71);
    assert.equal(row.motionReview.revisedMotionGap, 9.058);
    assert.equal(row.note, "Wiped the type diagonally, widened the board and typed the last heading over the template wall.");
  }
});

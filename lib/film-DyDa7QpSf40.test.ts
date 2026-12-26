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
    assert.equal(media['/component-previews/bezier-letter-pullback.mp4'].sha256, '37fd1423f55f69e9ea2c2d80fdac74c523c61aa077a94a948fbc460bdc16d828');
    assert.equal(media['/component-previews/bezier-letter-pullback.png'].sha256, '0a995a5848d50c971a53dd67f96c33e208e6aafe22863fa2b4c5bea153bacf5d');
    assert.equal(row.motionReview.previousMotionGap, 4.974);
    assert.equal(row.motionReview.comparedFrames, 60);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 60);
    assert.equal(row.motionReview.revisedMotionGap, 4.526);
    assert.equal(row.note, "Restored the last frame of the lead-in over the curve, the handle direction and the cursor after the pullback.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/artboard-word-chase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 111);
    assert.equal(media['/component-previews/artboard-word-chase.mp4'].sha256, '77ca788c52bbc82ff9427722863c569c672c86c53d26e31d00b7f42ee873af47');
    assert.equal(media['/component-previews/artboard-word-chase.png'].sha256, '72304d37b0d3b90761f1afa3eb6229fd3fb8d7b8dc86c2b9c0842a0451079ad5');
    assert.equal(row.motionReview.previousMotionGap, 13.164);
    assert.equal(row.motionReview.comparedFrames, 117);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 117);
    assert.equal(row.motionReview.revisedMotionGap, 13.247);
    assert.equal(row.note, "Adjusted the word scale, ink and camera position across the type chase.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/collaborator-artwork-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 28);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/collaborator-artwork-review.mp4'].sha256, 'e30585c16696eaa31b5bf3d0f048d2aaa2c68025c3b0d6d17a145885748f78bb');
    assert.equal(media['/component-previews/collaborator-artwork-review.png'].sha256, 'd4436474622d7b191e6b08c797ed1608a948feb5a2c6849f024d4999e0e50a0a');
    assert.equal(row.motionReview.previousMotionGap, 2.432);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 2.306);
    assert.equal(row.note, "Retimed the presentation stack and enlarged the collaborator note so it remains legible on the proof.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/blank-artboard-to-template-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 34);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.mp4'].sha256, '947066b8a8efca733a22efd8b42ff30e5e33683f01c490a44cbdf03737678abc');
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.png'].sha256, '59aa711167391cb09ea76d8e5b0001db8978661bdc9980f313f2a43aaa686ae0');
    assert.equal(row.motionReview.previousMotionGap, 7.087);
    assert.equal(row.motionReview.comparedFrames, 71);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 71);
    assert.equal(row.motionReview.revisedMotionGap, 6.244);
    assert.equal(row.note, "Compressed the opening type into the artboard cut and retimed the wall title.");
  }
});

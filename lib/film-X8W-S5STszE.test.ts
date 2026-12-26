import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('X8W-S5STszE keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['X8W-S5STszE'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'X8W-S5STszE');
  assert.equal(candidates.length, 5);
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
    const row = reviews['X8W-S5STszE'].segments.find(r => 'preview' in r && r.preview === '/components/stepped-tint-tile-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/stepped-tint-tile-field.mp4'].sha256, '63b6631301817bbf880124324b0131a0bc10a4a396ece741cecbcdde5a419ed1');
    assert.equal(media['/component-previews/stepped-tint-tile-field.png'].sha256, 'ef80413aa440621ce588701f4a40ac2599132dce0d8e31b77742847748e6292a');
    assert.equal(row.motionReview.previousMotionGap, 1.896);
    assert.equal(row.motionReview.comparedFrames, 125);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 125);
    assert.equal(row.motionReview.revisedMotionGap, 2.145);
    assert.equal(row.note, "Advanced the opening color change, textured the green field and let edited colors control the opening.");
  }
});

test('verified previews use the reviewed encodes and film timing for orbiting-asset-cloud-dispersal', () => {
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/orbiting-asset-cloud-dispersal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 40);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/orbiting-asset-cloud-dispersal.mp4'].sha256, '4a14bf4b5945ef6fc9f3835c42967cb53d40ba4f62fc3f47e010ffbfafc7bd90');
    assert.equal(media['/component-previews/orbiting-asset-cloud-dispersal.png'].sha256, 'f02b939934d3ec6f91aece9e3b54fbabd57f9e8def1a309a10fc11c107227ce2');
    assert.equal(row.motionReview.previousMotionGap, 6.161);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 4.928);
    assert.equal(row.note, "Shortened the flash, accelerated the burst, added streaks and lightning, and varied the size and turn of the orbiting pieces.");
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/contact-strip-to-concept-ring/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 116);
    assert.equal(media['/component-previews/contact-strip-to-concept-ring.mp4'].sha256, '289ee45a69c8a236b8f509cbb589f1222c98aa727ef600ae9612ce0c8a4190e2');
    assert.equal(media['/component-previews/contact-strip-to-concept-ring.png'].sha256, '9b959c091b842358e048a221e44207b30356722fd832a438083b85d0dc5bfeac');
    assert.equal(row.motionReview.previousMotionGap, 5.405);
    assert.equal(row.motionReview.comparedFrames, 183);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 183);
    assert.equal(row.motionReview.revisedMotionGap, 5.319);
    assert.equal(row.note, "Re-timed the strip bending into the ring, the central image expansion and the closing title.");
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/clay-to-painted-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/clay-to-painted-turntable.mp4'].sha256, '7f56eccc08b05d8b6cd38c599d105c63c6c08b7575c4e0160670ca7c3d43dd0d');
    assert.equal(media['/component-previews/clay-to-painted-turntable.png'].sha256, '4b58f28ff329e7613b4f08588ab0c07bb436807e5da5734d8c77a6bebb9de403');
    assert.equal(row.motionReview.previousMotionGap, 2.025);
    assert.equal(row.motionReview.comparedFrames, 125);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 125);
    assert.equal(row.motionReview.revisedMotionGap, 1.483);
    assert.equal(row.note, "Added railings and windows to the rotating tower, staggered the falling letters and kept the final caption in place.");
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/model-pullback-to-world-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 209);
    assert.equal(media['/component-previews/model-pullback-to-world-title.mp4'].sha256, '834effb28534725af398e5ada862334a68e0dfeadc8190db11a5b441faf7ba82');
    assert.equal(media['/component-previews/model-pullback-to-world-title.png'].sha256, '3898a43f1fe4f20097d345b3a00be17c30d5e9e416585015ae5fdf399a9dc45a');
    assert.equal(row.motionReview.previousMotionGap, 7.704);
    assert.equal(row.motionReview.comparedFrames, 210);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 210);
    assert.equal(row.motionReview.revisedMotionGap, 8.213);
    assert.equal(row.note, "Started the camera closer to the model, added four particle formations and reframed the moving fill inside the title.");
  }
});

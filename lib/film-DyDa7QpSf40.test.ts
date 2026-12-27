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
    assert.equal(media['/component-previews/bezier-letter-pullback.mp4'].sha256, '9470245aa9949483a6e8078479742b735092b692572efdd512f5339016a901d7');
    assert.equal(media['/component-previews/bezier-letter-pullback.png'].sha256, '43117901b98b492b07b89346ca6a5a0720254acf8db61924c4d48adbaaabbfc7');
    assert.equal(row.motionReview.previousMotionGap, 3.896);
    assert.equal(row.motionReview.comparedFrames, 60);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 60);
    assert.equal(row.motionReview.revisedMotionGap, 3.939);
    assert.equal(row.note, "Shortened the motion trail on the curved letter during the pullback.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/artboard-word-chase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 111);
    assert.equal(media['/component-previews/artboard-word-chase.mp4'].sha256, '97a8805ba32740d54429d947d34fe8992a30cfa894df28f97b8b7f1bfd2f234c');
    assert.equal(media['/component-previews/artboard-word-chase.png'].sha256, 'aa92610d8e3f88f654f898be0e66e7361df91a39967142a911f581f58ead1603');
    assert.ok(row.motionReview.revisedMotionGap < 13.247);
    assert.equal(row.motionReview.previousMotionGap, 11.833);
    assert.equal(row.motionReview.comparedFrames, 117);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 117);
    assert.equal(row.motionReview.revisedMotionGap, 11.685);
    assert.equal(row.note, "Drew the tilted lettering in a single pass and kept the penultimate word inside its board.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/collaborator-artwork-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 28);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/collaborator-artwork-review.mp4'].sha256, 'd88d71f34ac4ac11d7da61388ab6c42d4edb5b15b1ef87e8f4d2d3293843e635');
    assert.equal(media['/component-previews/collaborator-artwork-review.png'].sha256, '7fb62ce1b0ba151f4543fab030a9446899a345f1753d850c4d20d07abefb4cfa');
    assert.equal(row.motionReview.previousMotionGap, 2.186);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 2.192);
    assert.equal(row.note, "Adjusted the stacked artwork shadows, selection outline and message corners.");
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/blank-artboard-to-template-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 34);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.mp4'].sha256, 'de1a390b049e9c3c21f0231ea35fe72c8ee595cd14f5f682059005f822a8dedd');
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.png'].sha256, '5cf50e1a137e185faa5bada6f8f45a4cf1186c090a7e8ba2bd18ab5b5f8eba68');
    assert.ok(row.motionReview.revisedMotionGap < 6.244);
    assert.equal(row.motionReview.previousMotionGap, 5.844);
    assert.equal(row.motionReview.comparedFrames, 71);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 71);
    assert.equal(row.motionReview.revisedMotionGap, 6.075);
    assert.equal(row.note, "Stretched the opening lettering in sections and swept the ink to grey on a diagonal before the pullback.");
  }
});

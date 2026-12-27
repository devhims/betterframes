import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('aw_NlbKzVyY keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['aw_NlbKzVyY'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'aw_NlbKzVyY');
  assert.equal(candidates.length, 3);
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

test('verified previews use the reviewed encodes and film timing for canvas-pigment-reveal', () => {
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/canvas-pigment-reveal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 98);
    assert.equal(row.motionReview.referencePeakFrame, 99);
    assert.equal(media['/component-previews/canvas-pigment-reveal.mp4'].sha256, '7dd78242c1fa959dd11745e621ef44d7ef7c8c863c8540a7ccf926bdbd8425d3');
    assert.equal(media['/component-previews/canvas-pigment-reveal.png'].sha256, '3fdd5e769f49ec42773467827cdd7112f06f36c03812db851de912ec964b32e4');
    assert.equal(row.motionReview.previousMotionGap, 1.681);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 1.814);
    assert.equal(row.note, "Started the camera earlier, positioned the mark before typing and softened the moving pigment boundary.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/design-direction-branches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 369);
    assert.equal(media['/component-previews/design-direction-branches.mp4'].sha256, '53966632dbfa107abbb2dafce18f69f247606bed8ba97149595e9a1d7ab3ac90');
    assert.equal(media['/component-previews/design-direction-branches.png'].sha256, 'c8615980e34abfaacbde105bf67676ec640ebe909903b605e38f751a32b62155');
    assert.ok(row.motionReview.revisedMotionGap < 3.974);
    assert.equal(row.motionReview.previousMotionGap, 1.656);
    assert.equal(row.motionReview.comparedFrames, 378);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 378);
    assert.equal(row.motionReview.revisedMotionGap, 1.619);
    assert.equal(row.note, "Separated the two sets of choices, cleared outgoing cards and added a dotted development stage and sliding end panels.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/template-shelf-extraction/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 113);
    assert.equal(row.motionReview.referencePeakFrame, 113);
    assert.equal(media['/component-previews/template-shelf-extraction.mp4'].sha256, 'ce3bb4badeb910035381a68f6e3577fe2b62a17e99e0fd7ab3fd04513838eada');
    assert.equal(media['/component-previews/template-shelf-extraction.png'].sha256, 'e6c8af51c928c187ac166070991d2c01a09ae384ebbae56b4a79a5658dc1da67');
    assert.equal(row.motionReview.previousMotionGap, 6.958);
    assert.equal(row.motionReview.comparedFrames, 124);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 124);
    assert.equal(row.motionReview.revisedMotionGap, 5.755);
    assert.equal(row.note, "Advanced the scroll, lifted the selection with a closing hand and delayed the final enlargement.");
  }
});

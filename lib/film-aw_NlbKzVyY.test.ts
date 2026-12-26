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
    assert.equal(row.motionReview.componentPeakFrame, 94);
    assert.equal(row.motionReview.referencePeakFrame, 99);
    assert.equal(media['/component-previews/canvas-pigment-reveal.mp4'].sha256, 'dbe1ff4c72cdd5597e17864213db29ab31e0ef47d913da514192f96143a66cde');
    assert.equal(media['/component-previews/canvas-pigment-reveal.png'].sha256, 'b8d438658cc0283966697414c3418a88d2d090203cd8c7f8f24390cec0d36aa3');
    assert.equal(row.motionReview.previousMotionGap, 1.944);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 1.681);
    assert.equal(row.note, "Aligned the opening mark, printed title and pigment spread. The closing line can be edited separately.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/design-direction-branches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 369);
    assert.equal(media['/component-previews/design-direction-branches.mp4'].sha256, '803bd6172610729d0e069a5689c7e544035922047f5c862be6b92bf7fc240a72');
    assert.equal(media['/component-previews/design-direction-branches.png'].sha256, '2a204b3e89e11d79dccb24584929921354f946a3ef13ddc43efeb4cf37eb3823');
    assert.ok(row.motionReview.revisedMotionGap < 3.974);
    assert.equal(row.motionReview.previousMotionGap, 1.72);
    assert.equal(row.motionReview.comparedFrames, 378);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 378);
    assert.equal(row.motionReview.revisedMotionGap, 1.656);
    assert.equal(row.note, "Adjusted the suggestion glow and the handoff from the selected page into the final image.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/template-shelf-extraction/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 113);
    assert.equal(media['/component-previews/template-shelf-extraction.mp4'].sha256, '8e34394bdfdba1ddb439740cce546865f0a8e1a38c57b8129d5f5119fd70bce3');
    assert.equal(media['/component-previews/template-shelf-extraction.png'].sha256, '3db8c72ccefe18c81116ea8cc8cd1f391fdbd24f1693b4437efc2c8deb32b056');
    assert.equal(row.motionReview.previousMotionGap, 6.959);
    assert.equal(row.motionReview.comparedFrames, 124);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 124);
    assert.equal(row.motionReview.revisedMotionGap, 6.958);
    assert.equal(row.note, "Adjusted shelf travel and added palette-aware category text and a selection underline. The selected card clears its title as the photo takes over.");
  }
});

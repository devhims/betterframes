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
    assert.equal(row.motionReview.componentPeakFrame, 96);
    assert.equal(row.motionReview.referencePeakFrame, 99);
    assert.equal(media['/component-previews/canvas-pigment-reveal.mp4'].sha256, '2a758982278b3e7f0221b1d7fd6cd392979f9aa47380695b0b9f0829826364f9');
    assert.equal(media['/component-previews/canvas-pigment-reveal.png'].sha256, '684c755718b3d248230a4f28c5a4fa034632fa4a5ef57d44c317fe9c66b123ce');
    assert.equal(row.note, "A feathered paper edge protects the title while the photo emerges through the pigment.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/design-direction-branches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 369);
    assert.equal(media['/component-previews/design-direction-branches.mp4'].sha256, '62218a429d8fa293860462ac4d84b08da2d12e9ef5157c138dc1c1100dd0b18c');
    assert.equal(media['/component-previews/design-direction-branches.png'].sha256, '2a204b3e89e11d79dccb24584929921354f946a3ef13ddc43efeb4cf37eb3823');
    assert.ok(row.motionReview.revisedMotionGap < 3.974);
    assert.equal(row.note, "An outlined hand selects the highlighted design. The branching stacks enter in stages and the selected layout expands into the final image. The title fades before it reaches the edge. The final motion peaks three frames later than in the film.");
  }
  {
    const row = reviews['aw_NlbKzVyY'].segments.find(r => 'preview' in r && r.preview === '/components/template-shelf-extraction/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 113);
    assert.equal(row.motionReview.referencePeakFrame, 113);
    assert.equal(media['/component-previews/template-shelf-extraction.mp4'].sha256, 'ddd041907fbd29230c8a8ba5380335c9b8d0ea58961955a4e8e765076c5c1d9e');
    assert.equal(media['/component-previews/template-shelf-extraction.png'].sha256, '0aff6823be1b7ccd782150fc5600651a80eb0f0a9965504304e61549538dffff');
    assert.equal(row.note, "The selected shelf card lifts out of the group with clearer titles against the colored examples.");
  }
});

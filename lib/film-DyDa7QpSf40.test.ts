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
    assert.equal(media['/component-previews/bezier-letter-pullback.mp4'].sha256, 'b6869dc54a8f4b28a77562e7431728f27546046b5444d55dcc0ccd9d32a5ba8e');
    assert.equal(media['/component-previews/bezier-letter-pullback.png'].sha256, '449cff60605a32497e84a3eaed98edb94c5bf105fd7976521f67b4ea7579926d');
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/artboard-word-chase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 111);
    assert.equal(row.motionReview.referencePeakFrame, 111);
    assert.equal(media['/component-previews/artboard-word-chase.mp4'].sha256, '2b9f52c0b0783bdaeb831737cc904ce1af77d1ba6f723c669d2cea0d51571f7a');
    assert.equal(media['/component-previews/artboard-word-chase.png'].sha256, 'eeb569ad9bb25cf20cce7ab5f47e4d71dce60ea1d8dc17d5f7589d52d9cbee54');
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/collaborator-artwork-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 68);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/collaborator-artwork-review.mp4'].sha256, 'a6fe05cd95a2a2e9a55dd8f887b836ca9b0cbc7a627562257109807af1462782');
    assert.equal(media['/component-previews/collaborator-artwork-review.png'].sha256, '65e512be4c25367857fd81ef2b6d35540f99ee376481da5fd8aab7c34adedeb0');
  }
  {
    const row = reviews['DyDa7QpSf40'].segments.find(r => 'preview' in r && r.preview === '/components/blank-artboard-to-template-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 34);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.mp4'].sha256, 'a5a004e4ea7fe3a04575c1b22214ffa47e81fec9460a9c55674c7cba4ee179e2');
    assert.equal(media['/component-previews/blank-artboard-to-template-wall.png'].sha256, '3720c8770a62a1e3b6b28fb8248f996daf4defaa0d8d9708f396db7e06e85ac0');
  }
});

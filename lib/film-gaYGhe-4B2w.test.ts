import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('gaYGhe-4B2w keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['gaYGhe-4B2w'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'gaYGhe-4B2w');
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

test('verified previews use the reviewed encodes and film timing for finding-to-linked-interview-notes', () => {
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/finding-to-linked-interview-notes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 39);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/finding-to-linked-interview-notes.mp4'].sha256, '72dc01dd8c79af698aef813da3ffa57691a9318d956df06291d1a9d10877a9b0');
    assert.equal(media['/component-previews/finding-to-linked-interview-notes.png'].sha256, '32237ed9e6200b467cd92e2c9c5b5b926939ed88a567a392f55d4fd096e6d93c');
    assert.equal(row.motionReview.previousMotionGap, 3.044);
    assert.equal(row.motionReview.comparedFrames, 369);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 369);
    assert.equal(row.motionReview.revisedMotionGap, 1.956);
    assert.equal(row.note, "The scroll lands on the cited finding. The camera moves in twice and the quotation advances at frames 262 and 361.");
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/workflow-stages-to-draft-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 583);
    assert.equal(row.motionReview.referencePeakFrame, 566);
    assert.equal(media['/component-previews/workflow-stages-to-draft-review.mp4'].sha256, '97edeeab2df7f922797cc71c2be65929f235e78d43d937ac9b02e9ea24cab856');
    assert.equal(media['/component-previews/workflow-stages-to-draft-review.png'].sha256, 'deff59948f711c1bc12fea93ea666009c4d0e0acb3b8dcf917e10bf547247790');
    assert.equal(row.motionReview.previousMotionGap, 1.225);
    assert.equal(row.motionReview.comparedFrames, 660);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 660);
    assert.equal(row.motionReview.revisedMotionGap, 1.195);
    assert.equal(row.note, "The request is entered before the stage changes. The assistant remains lit while the surrounding draft dims.");
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/batch-changes-into-clean-copy/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 198);
    assert.equal(row.motionReview.referencePeakFrame, 199);
    assert.equal(media['/component-previews/batch-changes-into-clean-copy.mp4'].sha256, 'ddf56adb445c13a747a6f26949a84f24dfa10b34b839a0f02eb017ff67318c37');
    assert.equal(media['/component-previews/batch-changes-into-clean-copy.png'].sha256, 'efff7acb7f9165c369aa8b3f26f6b8daee9fdfaabd1ff9c3018dcc2de082a8fe');
    assert.equal(row.motionReview.previousMotionGap, 1.617);
    assert.equal(row.motionReview.comparedFrames, 266);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 266);
    assert.equal(row.motionReview.revisedMotionGap, 1.475);
    assert.equal(row.note, "The two zooms ease towards the compact decision bar. The edited rows resolve together at frame 249.");
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/selected-metric-to-margin-comment/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 410);
    assert.equal(row.motionReview.referencePeakFrame, 410);
    assert.equal(media['/component-previews/selected-metric-to-margin-comment.mp4'].sha256, '8ad6b418031bad127aa19de611be4376042379a99d4cd92bb4c0aaed182c4e3a');
    assert.equal(media['/component-previews/selected-metric-to-margin-comment.png'].sha256, '30982e85cb8d9674ae56ed1bc7554c7d2be9a70c488c1d7b67a4263f115d84b2');
    assert.equal(row.motionReview.previousMotionGap, 0.122);
    assert.equal(row.motionReview.comparedFrames, 429);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 429);
    assert.equal(row.motionReview.revisedMotionGap, 0.103);
    assert.equal(row.note, "The column slides aside for the note. Its author, action and reply have separate positions and timing.");
  }
});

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
    assert.equal(row.motionReview.componentPeakFrame, 52);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/finding-to-linked-interview-notes.mp4'].sha256, '8c038e47028bda1bf7c06ef8f886a47a325b16ebd88753db18d5b00587b5c3eb');
    assert.equal(media['/component-previews/finding-to-linked-interview-notes.png'].sha256, '3e5ad5cda8ad4580291eb760ec8dd163c669baa873f53400d808d245ac2a6d36');
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/workflow-stages-to-draft-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 583);
    assert.equal(row.motionReview.referencePeakFrame, 566);
    assert.equal(media['/component-previews/workflow-stages-to-draft-review.mp4'].sha256, 'b4524e2af9d8eb35f02cf0d68a4ee72e91d0a5d15fdb169aff3ee5de1e0efa34');
    assert.equal(media['/component-previews/workflow-stages-to-draft-review.png'].sha256, '39001869708301c7bc0ea045244de431de9b4fe57e80b0a04089e1dcf0c029d2');
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/batch-changes-into-clean-copy/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 214);
    assert.equal(row.motionReview.referencePeakFrame, 199);
    assert.equal(media['/component-previews/batch-changes-into-clean-copy.mp4'].sha256, 'a5ea04682a60445e4f694b5358fb0c163bc93d0082ed007c0113a0bc88464ddf');
    assert.equal(media['/component-previews/batch-changes-into-clean-copy.png'].sha256, 'b5a102394aa6f11aee09099282a268a3254a3b48be9065d9196d191476bc59ed');
  }
  {
    const row = reviews['gaYGhe-4B2w'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/selected-metric-to-margin-comment/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 410);
    assert.equal(row.motionReview.referencePeakFrame, 410);
    assert.equal(media['/component-previews/selected-metric-to-margin-comment.mp4'].sha256, '500392886211db04c9d4fc4a08efa4a834fa46699893342062d52a5a97edb0ca');
    assert.equal(media['/component-previews/selected-metric-to-margin-comment.png'].sha256, '2632ce907867df86ddf6a6ac03b4f6ad91c2897110b9070c4c1065b6942d7696');
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('idtMsa_1yNk keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['idtMsa_1yNk'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'idtMsa_1yNk');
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

test('verified previews use the reviewed encodes and film timing for figure-to-reproducibility-record', () => {
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/figure-to-reproducibility-record/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 35);
    assert.equal(row.motionReview.referencePeakFrame, 35);
    assert.equal(media['/component-previews/figure-to-reproducibility-record.mp4'].sha256, '3836d3be82e2d303972e5849874b4b2054c9de418239c1bd7bfbf3c6a997314f');
    assert.equal(media['/component-previews/figure-to-reproducibility-record.png'].sha256, '5e8cabedb0815ce1773c5584351cbcaabe38168d23c0d0b1d3291456418e919a');
    assert.equal(row.motionReview.previousMotionGap, 1.048);
    assert.equal(row.motionReview.comparedFrames, 268);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 268);
    assert.equal(row.motionReview.revisedMotionGap, 1.264);
    assert.equal(row.note, "A pointer selects the inspection action. The record stays visible through the pan, with editable tabs, scrolling rows and a fourth detail view.");
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/anchored-comment-to-figure-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 119);
    assert.equal(row.motionReview.referencePeakFrame, 119);
    assert.equal(media['/component-previews/anchored-comment-to-figure-revision.mp4'].sha256, '8661167d5a7e0cbe1ef41fee2b70a06675c731c19eb853de212a189d5f07f21f');
    assert.equal(media['/component-previews/anchored-comment-to-figure-revision.png'].sha256, '1baa3f22672ee51116b2c66e881a448e4d608330a86dd9c745bcf373bd6c8224');
    assert.equal(row.motionReview.previousMotionGap, 0.941);
    assert.equal(row.motionReview.comparedFrames, 261);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 261);
    assert.equal(row.motionReview.revisedMotionGap, 0.937);
    assert.equal(row.note, "A pin leads into the comment, the panel closes before processing, and the outlined revision switches back to the original and returns.");
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/scoped-approval-to-session-jobs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 146);
    assert.equal(row.motionReview.referencePeakFrame, 146);
    assert.equal(media['/component-previews/scoped-approval-to-session-jobs.mp4'].sha256, '2caecfbc9b76be3ae5c866243f57ebc56aa0170b49dd93da8c8243ee1b85164c');
    assert.equal(media['/component-previews/scoped-approval-to-session-jobs.png'].sha256, '4ea44e54c5c06b9c72f4fab1b691146712f4508c1cead12a150fedaff4a87c07');
    assert.equal(row.motionReview.previousMotionGap, 0.681);
    assert.equal(row.motionReview.comparedFrames, 311);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 311);
    assert.equal(row.motionReview.revisedMotionGap, 1.21);
    assert.equal(row.note, "Choose the scope before approval. The card exits upward, the job details open and the session log changes into a list.");
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/reviewer-finding-to-corrected-report/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 17);
    assert.equal(row.motionReview.referencePeakFrame, 17);
    assert.equal(media['/component-previews/reviewer-finding-to-corrected-report.mp4'].sha256, '7b5f4ceee5b444e0b1eaadac80dca28062a6ad9ae3ab86c8706b81f7720a6fb2');
    assert.equal(media['/component-previews/reviewer-finding-to-corrected-report.png'].sha256, 'f40971b2bc048ebe4b728117453baeecf107e437045306bd8902fb4157862a8a');
    assert.equal(row.motionReview.previousMotionGap, 1.675);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 1.641);
    assert.equal(row.note, "The finding expands with a reason and a reviewer picker before the report splits into two views.");
  }
});

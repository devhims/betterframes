import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('y-kM5kD2nm0 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['y-kM5kD2nm0'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'y-kM5kD2nm0');
  assert.equal(candidates.length, 5);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/role-badges-to-team-title/' && m.revisedMotionGap === 0.774));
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

test('verified previews use the reviewed encodes and film timing for role-badges-to-team-title', () => {
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/role-badges-to-team-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 36);
    assert.equal(media['/component-previews/role-badges-to-team-title.mp4'].sha256, '1e8a5f3ebdb1bb0fd89ef1c0df73e9b9972ee3c1b15081de220238ed39650512');
    assert.equal(media['/component-previews/role-badges-to-team-title.png'].sha256, '4a521579a533b971d0c0e51f3cbbbd8b1a5d3d1e8a74a45b7f4cb7f3739daca5');
    assert.equal(row.motionReview.previousMotionGap, 0.537);
    assert.equal(row.motionReview.comparedFrames, 105);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 105);
    assert.equal(row.motionReview.revisedMotionGap, 0.774);
    assert.equal(row.note, "Extended the badge lift, outlined each portrait and brought up the title with a drawn underline.");
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/transcript-to-reviewed-notes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 38);
    assert.equal(row.motionReview.referencePeakFrame, 245);
    assert.equal(media['/component-previews/transcript-to-reviewed-notes.mp4'].sha256, 'fa7e37387cc6bf7fe4a2c0dfd2af612041e66826f3621b0f52492a278c4a054c');
    assert.equal(media['/component-previews/transcript-to-reviewed-notes.png'].sha256, '44b58db57f6f6aef78b220f610cff7eaa86bfb088f7eb9259d3cb3a056fd78fe');
    assert.equal(row.motionReview.previousMotionGap, 1.091);
    assert.equal(row.motionReview.comparedFrames, 299);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 299);
    assert.equal(row.motionReview.revisedMotionGap, 1.151);
    assert.equal(row.note, "Animated the bars in a traveling wave, brought the summary forward to frame 215 and pulled back to the report.");
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/source-tabs-to-cited-answer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 167);
    assert.equal(media['/component-previews/source-tabs-to-cited-answer.mp4'].sha256, '03bc6e7ebb869b96dcd8f4bf9a40a6e2d4d63655b9490f86e738c2e114616658');
    assert.equal(media['/component-previews/source-tabs-to-cited-answer.png'].sha256, '85c4635cc6374fdc15db679be51513a930588b6e094d72db1f94d98efa246437');
    assert.equal(row.motionReview.previousMotionGap, 0.607);
    assert.equal(row.motionReview.comparedFrames, 289);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 289);
    assert.equal(row.motionReview.revisedMotionGap, 0.692);
    assert.equal(row.note, "Advanced the cut to frame 53, streamed the answer and added two source tabs and the final selection.");
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/research-ledger-to-saved-report/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 172);
    assert.equal(row.motionReview.referencePeakFrame, 179);
    assert.equal(media['/component-previews/research-ledger-to-saved-report.mp4'].sha256, 'c16433c6c797abd2a799484e200eed7f6ccd11dfd487708567d8d000c8c21db5');
    assert.equal(media['/component-previews/research-ledger-to-saved-report.png'].sha256, 'ac3ffb4dbee5278a55e6f58c5daddaf16fa3682adc7eaeeedca5c323eb65d869');
    assert.equal(row.motionReview.previousMotionGap, 1.552);
    assert.equal(row.motionReview.comparedFrames, 247);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 247);
    assert.equal(row.motionReview.revisedMotionGap, 1.067);
    assert.equal(row.note, "Scrolled the status away with the report, enlarged the source count and synchronized the completion check.");
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/group-invite-to-member-stack/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/group-invite-to-member-stack.mp4'].sha256, 'cb72637363d7b34f5c1c3db93087f2653072215a18abf59c155a04b962f303b3');
    assert.equal(media['/component-previews/group-invite-to-member-stack.png'].sha256, '178d5d87778b6e7373cd687d7842dd7d817f10ddba66213c038fd75144a12898');
    assert.equal(row.motionReview.previousMotionGap, 0.576);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 0.503);
    assert.equal(row.note, "Slid the invite panel in later, advanced the group match and introduced the members and overflow count in steps.");
  }
});

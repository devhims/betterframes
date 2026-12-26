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

test('verified previews use the reviewed encodes and film timing for role-badges-to-team-title', () => {
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/role-badges-to-team-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 35);
    assert.equal(row.motionReview.referencePeakFrame, 36);
    assert.equal(media['/component-previews/role-badges-to-team-title.mp4'].sha256, '240d76ac0f3819c024586d5d0b476190e0e9f2640f7aafd48563e2ceede4d02b');
    assert.equal(media['/component-previews/role-badges-to-team-title.png'].sha256, '86e1b688c7ea799a98f4384d1dc3cf49370a5f2254d41fa5f6da6a30639b8712');
    assert.equal(row.note, "The badges collect above the team title. Replacement title colors adapt to the landing background.");
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/transcript-to-reviewed-notes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 245);
    assert.equal(row.motionReview.referencePeakFrame, 245);
    assert.equal(media['/component-previews/transcript-to-reviewed-notes.mp4'].sha256, 'a3099638ece837343d6ac8e8ab1b4e2a5745733b65959f91141f58f626ad078a');
    assert.equal(media['/component-previews/transcript-to-reviewed-notes.png'].sha256, '44b58db57f6f6aef78b220f610cff7eaa86bfb088f7eb9259d3cb3a056fd78fe');
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/source-tabs-to-cited-answer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 172);
    assert.equal(row.motionReview.referencePeakFrame, 167);
    assert.equal(media['/component-previews/source-tabs-to-cited-answer.mp4'].sha256, '2aab501b8e2642accebbadb79437e74c4b026eb408ebad0dac645ae363874019');
    assert.equal(media['/component-previews/source-tabs-to-cited-answer.png'].sha256, '6888def38e10bc4d55ff655b4f5c8128d81125e1d2256310271d6ea9650b04e2');
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/research-ledger-to-saved-report/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 178);
    assert.equal(row.motionReview.referencePeakFrame, 179);
    assert.equal(media['/component-previews/research-ledger-to-saved-report.mp4'].sha256, '22e5ae495c55e8d8126f8d81bc6576f3e54018e95d00fb77659b6ec8db617f8e');
    assert.equal(media['/component-previews/research-ledger-to-saved-report.png'].sha256, '2ffa887be927f4ca1d04257d74cd955b715d5b63515051b29708b1ad12a65e89');
  }
  {
    const row = reviews['y-kM5kD2nm0'].segments.find(r => 'preview' in r && r.preview === '/components/group-invite-to-member-stack/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/group-invite-to-member-stack.mp4'].sha256, 'b8fcd01cad11d015641f4bc666e0c6166f4502e407eb3e66d443df8d94404aa6');
    assert.equal(media['/component-previews/group-invite-to-member-stack.png'].sha256, 'a76a5c7b86147fc5c9f596141393b67d95fd042b4d2974a833e844e669d406ad');
    assert.equal(row.note, "The invite target and overflow control stay within the document during the zoom into the member list.");
  }
});

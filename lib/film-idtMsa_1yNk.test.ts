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
    assert.equal(media['/component-previews/figure-to-reproducibility-record.mp4'].sha256, 'a284fc99b669cbfe86d2e41d541ea2eb6ba63e52b81c5d3269ffcb51a8f5323f');
    assert.equal(media['/component-previews/figure-to-reproducibility-record.png'].sha256, '4ba8758e8f1cb6e7087eb9cc56dcae85c176fb78ec2794d2ef09d0bcb45548be');
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/anchored-comment-to-figure-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 119);
    assert.equal(row.motionReview.referencePeakFrame, 119);
    assert.equal(media['/component-previews/anchored-comment-to-figure-revision.mp4'].sha256, '582752872e3a970584245b69f0bd68ee9e479f38c6b97a777929428af1218f13');
    assert.equal(media['/component-previews/anchored-comment-to-figure-revision.png'].sha256, '4e9c5566f74ae8f45bc94987ffccbb9d011ed4082249074e6bb496c65e2d25c1');
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/scoped-approval-to-session-jobs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 146);
    assert.equal(row.motionReview.referencePeakFrame, 146);
    assert.equal(media['/component-previews/scoped-approval-to-session-jobs.mp4'].sha256, '7e82df930c5bceb2109c9592dd5c531f4d62f80d8fd953bbbc8b01dbc8679702');
    assert.equal(media['/component-previews/scoped-approval-to-session-jobs.png'].sha256, '15f16cd1366b4b2f1fcc747188d9d9a5e795b46571e813d475091d67fde4f3dc');
  }
  {
    const row = reviews['idtMsa_1yNk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/reviewer-finding-to-corrected-report/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 17);
    assert.equal(row.motionReview.referencePeakFrame, 17);
    assert.equal(media['/component-previews/reviewer-finding-to-corrected-report.mp4'].sha256, '3e44bc89e840c4b282d74094606f9bdc247ca39a78c442f4b69656d80c4e803b');
    assert.equal(media['/component-previews/reviewer-finding-to-corrected-report.png'].sha256, '73fe2e34f12b28938864d17f5dd6332f853e7ec8b0cbfe7600db9c09bc47a360');
  }
});

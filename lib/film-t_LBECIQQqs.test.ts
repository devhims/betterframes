import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('t_LBECIQQqs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['t_LBECIQQqs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 't_LBECIQQqs');
  assert.equal(candidates.length, 6);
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

test('verified previews use the reviewed encodes and film timing for city-route-globe', () => {
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/city-route-globe/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 158);
    assert.equal(row.motionReview.referencePeakFrame, 163);
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, 'e12ebb92f5e92bed1f365f260d7c0e55c2ad43aad99bff3def845abd286dcadb');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, '7895d2e5aaf39c74642da88086e5ebd401be5afa594d7238d141ceec860c9feb');
    assert.equal(row.motionReview.previousMotionGap, 2.892);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.766);
    assert.equal(row.note, "Reframed the globe, adjusted its turn and checked the full loop.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, 'd7a067dff05399f7ef4497b2753de7cc65f1a1a72e27d13c3315780db7bf8157');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, '809f842e53a8083ca51a3b5a5f99eca95e70ecda8216e736ab43d7e07fa90c88');
    assert.equal(row.motionReview.previousMotionGap, 3.567);
    assert.equal(row.motionReview.comparedFrames, 307);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 307);
    assert.equal(row.motionReview.revisedMotionGap, 3.58);
    assert.equal(row.note, "Added completion marks, editable panel labels and a closer view of the prototype controls.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, '0d210a5f55cb7947bb98d976804cb91bd33156ae9ae89ca55caa104096cad7c6');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, '0ddc8b945babbb0e0c69284370d6c173a497c8092a37fd8ac5b1b88b2f14b7fd');
    assert.equal(row.motionReview.previousMotionGap, 2.722);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.762);
    assert.equal(row.note, "Matched the comment toolbar framing and added a rotating progress mark with editable status text.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '2bafe7d2122efdf66c5fd837885003eb24e9792a4f27d6c6b8fd0e9379929530');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, 'd3abf47fcac9503a74411560ae03f911cee9a3ddb23fce1edb34104d86739f7d');
    assert.equal(row.motionReview.previousMotionGap, 5.389);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 5.206);
    assert.equal(row.note, "Repositioned the image request and camera for the photo change.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 47);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, '230e58b3e72e8dd5b08cbda2139b894b0d0a9140c39164af80d73fa63ffc37a7');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, '09bf92cc9c2afc2a6bbffb5793ba4211ea2e98d2b232e33e175339e33e4e2291');
    assert.equal(row.motionReview.previousMotionGap, 4.014);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 4.3);
    assert.equal(row.note, "Kept the comment visible through the close-up and adjusted the camera after the chart changes.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, 'b12c7a11bbfadb07a023d6c9db8acf5c5db1353d1fb4970493a4dfd16eaae564');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, '368deea1c29c6cdb016d259a0e87b3730fc10f8e2a8e919e6817503a833b0d67');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.equal(row.motionReview.previousMotionGap, 1.599);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.627);
    assert.equal(row.note, "Adjusted the preview pan and wrapped the share snippet inside its dialog.");
  }
});

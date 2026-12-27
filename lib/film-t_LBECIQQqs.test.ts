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
    assert.equal(row.motionReview.componentPeakFrame, 159);
    assert.equal(row.motionReview.referencePeakFrame, 163);
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, 'b53174954c0085f7f48d612e9160fcdf2e194bceebb4deaaf5f1862ddf4147ca');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, 'fb7d843ef9eaca4faf459d19bf9d3344d47cab5246bbab0492f306e5586a6946');
    assert.equal(row.motionReview.previousMotionGap, 2.713);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.707);
    assert.equal(row.note, "Projected moving meridians and parallels with the coastline and shaded the edge of the globe.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, 'f83a0c3fe20f000f3dd53f456d21cffd0657f5feef2ab1dc7e8857919891ad48');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, '7ff76737b994f9c4a028beaa73c9459ae3457936ad7f293f490a4ea20e2d5ef8');
    assert.equal(row.motionReview.previousMotionGap, 3.381);
    assert.equal(row.motionReview.comparedFrames, 307);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 307);
    assert.equal(row.motionReview.revisedMotionGap, 3.409);
    assert.equal(row.note, "Adjusted the toolbar corners and shadow along the workspace panel.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, '5977745e03dcdd1a43d66430a27fecf322810b37e3fc77553638ffcc66fc941b');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, '5b0c8361f5ee0fd96cabe83445f38fcb12ab2d60ec01a9b622abd78436e25e2c');
    assert.ok(row.motionReview.revisedMotionGap < 2.743);
    assert.equal(row.motionReview.previousMotionGap, 2.575);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.575);
    assert.equal(row.note, "Added minute marks around the dial and reduced the weight of the time display.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '54ad7eaea0fee4e325839b3118971175ef73ca194117f60443277fca5f75f205');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, 'cdc5880ceecb43677dc82ece9ee5b8e643ec878b1338e3e894346b9eb919fd62');
    assert.ok(row.motionReview.revisedMotionGap < 4.717);
    assert.equal(row.motionReview.previousMotionGap, 3.628);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 3.63);
    assert.equal(row.note, "Reduced the headline weight and separated the details with a rule.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 48);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, '12f86b657a67c5fc3a9e41c0df26985f990d18ac0a732bfe2c8984637f847d3a');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, 'bedcbc7dc7d519ee73d11ae2e863563cafac7d56ebc6c9ec0c6439e8d756fd24');
    assert.equal(row.motionReview.previousMotionGap, 3.996);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 3.995);
    assert.equal(row.note, "Lightened the metric and added reference lines behind the chart.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, '0d748abba7c65df7745274465a1248766757695647b413401a9db4ff47ec37d2');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, 'e295f4bbda616b400d3f37840ce9f2a79d64b4bce5de88458f0e06553dd19355');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.ok(row.motionReview.revisedMotionGap < 1.627);
    assert.equal(row.motionReview.previousMotionGap, 1.517);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.497);
    assert.equal(row.note, "Added a recessed screen edge and a home indicator to the phone example.");
  }
});

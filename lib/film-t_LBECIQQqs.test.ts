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
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, 'bfd31069afeb32f7949982e550f919c3acde38ad546de7365d4171419952c3ba');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, 'e5194bcbb9f6723809d05420582cfbbf1d3cf52a42bdd54e42d349e833d8d4ae');
    assert.equal(row.motionReview.previousMotionGap, 2.892);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.892);
    assert.equal(row.note, "Keep the film move through frame 213, then return the globe to its initial angle over the second half of the loop.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, 'aefb3a4b1cff70631664d5b748b9b2938289bb8d3aa8058b2ae87ddb8766b0c2');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, '82c949c36e9a817688f837df6027b975672f70fa5dd3a9a9ec564bd4f8885a0c');
    assert.equal(row.note, "The request becomes live controls while the completed build steps remain readable.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, 'c75ba16c172b3bb85d80368ec85c21382fd939bf90fcb40f75e73aba0213d1db');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, 'b0eeeff70cd2fdc917d90ce9832c027bf1096e8004c5222294b6d16fa566206c');
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '7511f489c136dd4e45b17727ba700cd37630d5feba869014f7928758f63c356f');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, '6265bb6bb4ef2972502bfc9cc4a702af61ffa5973135d4f7c24c0d899f744253');
    assert.equal(row.note, "The image change stays behind its review thread. The request field retains its contrast through the zoom.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 47);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, '0990345d72a8f10628d6f9511fd1bcb575db506ae1da148037d6f3a0027da873');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, '414f6b6dac6694021ab4ea20cd8d9c8fb0c4d797e13902629493d981b783c7f6');
    assert.equal(row.note, "The bar-to-line change stays anchored to the comment. The inactive composer text is darker against the canvas.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, 'aa49b00ba3ec66443c171944717f9859d1b630e909c877d31b65b6dc125235c3');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, 'b843e7c5ed3fcb2e1310420c26ca46373a1a267e11d48c2012143e1169411cf3');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.equal(row.note, "The menu tracks the selected project as the examples change. The handoff dialog opens on frame 108, and the dimmer clears as the camera pulls back.");
  }
});

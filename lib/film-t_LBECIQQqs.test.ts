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
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, '12b0a4ff92f9abfb8118200c150475b40e522c4333b0d65133ff83bc2e335d52');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, '968c496067a343272b995b3b329b01929919d2418272d6c57df2ffa595957313');
    assert.equal(row.motionReview.previousMotionGap, 2.698);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.713);
    assert.equal(row.note, "Kept a fixed offset for each city over the full camera path and suppressed leader lines that cross a different marker.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, '658b9e2d7d58633c4e98f56a047ec7a66b991d87edb2396536d77b914db8bbfc');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, '818ec6f62585bdf965d19c518b133764db2ac041bcc745a8904ecb40f96d0c71');
    assert.equal(row.motionReview.previousMotionGap, 3.338);
    assert.equal(row.motionReview.comparedFrames, 307);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 307);
    assert.equal(row.motionReview.revisedMotionGap, 3.381);
    assert.equal(row.note, "Removed a one-frame strip under the request bubble and stabilized city labels through the controls transition.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, 'a296a7d83e600959ca9e74fec16ca78b34401949bb176039a104162a87f72348');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, 'da1bb84dc7b8fa31df74565ebf414863df6e544eeb23305244b0f51661863eed');
    assert.ok(row.motionReview.revisedMotionGap < 2.743);
    assert.equal(row.motionReview.previousMotionGap, 2.751);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.575);
    assert.equal(row.note, "Moved the pointer into the switch before the press and brought the new row in earlier.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '3d1f74590082185b305c69f6e2bff9f21eb40ecceae42c077beb9fb3d0368c12');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, '991a8077b14e11b21e0f61ab8c0823130f176b40c84f220f48b1c03eba0c85e7');
    assert.ok(row.motionReview.revisedMotionGap < 4.717);
    assert.equal(row.motionReview.previousMotionGap, 4.813);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 3.628);
    assert.equal(row.note, "Raised the comment field to keep the typed request, Send button and click in view.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 48);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, '3eb6bb9a99589a1f3d4900b214327694ca4fcfa0667b1a3d374f78afe4a49ab6');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, '811be1ec1ab79027adb05ba08113dbb81672581b7042c9209bb65e8affe82211');
    assert.equal(row.motionReview.previousMotionGap, 3.998);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 3.996);
    assert.equal(row.note, "Anchored the export menu to its button and kept the pointer visible through handoff.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, '34f46067499712e4db297688283cbe2b79202e28b70e47b159997f9c1c25d905');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, 'b406c657147de4f664ad181b0832af51653c7b2501a8ff8d3325defe573ecf3d');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.ok(row.motionReview.revisedMotionGap < 1.627);
    assert.equal(row.motionReview.previousMotionGap, 1.517);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.517);
    assert.equal(row.note, "Added row icons and kept a single pointer active when the dialog opens.");
  }
});

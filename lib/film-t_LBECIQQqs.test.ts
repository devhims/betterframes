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
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, '6c4a6df63c71b65e8b23120864e9dccc814d3c3847cad0a6a9b1b63af03c343b');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, '841b80dc3e5c37522d91533bd9c352c1c4e74845ff787f1d820da46db2fd8717');
    assert.equal(row.motionReview.previousMotionGap, 2.762);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.753);
    assert.equal(row.note, "Filled projected land, delayed the route glow and spaced city labels across the orbit.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, 'acff23735d47bbb2779f87371c729d1eba6d6bd4decfea617549c2cc52e01642');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, 'dbea97519c059afe95bf552ca888df1665f9a9dbe42903f38b8fa57174ab778a');
    assert.equal(row.motionReview.previousMotionGap, 3.52);
    assert.equal(row.motionReview.comparedFrames, 307);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 307);
    assert.equal(row.motionReview.revisedMotionGap, 3.518);
    assert.equal(row.note, "Retained a readable sent request, slid in the full control panel and linked the sliders to the globe.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, 'b9d40ad80fdfeb42a65153f1380cee0cd50c0b4af37bf9aab57c5f7d4ed6fa8b');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, 'da1bb84dc7b8fa31df74565ebf414863df6e544eeb23305244b0f51661863eed');
    assert.equal(row.motionReview.previousMotionGap, 2.759);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.743);
    assert.equal(row.note, "Moved the pointer from Send to the night switch, with a separate press and a hard cut after the update.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '8c8029c8396ee88b6c760ed3b7f16cb67821552448ff0d7a1dce2cb0bde9c886');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, 'fa7a2cbfe93a4e31c1f9015c9531591ea8834f63e504df490bd44951b3cc4bca');
    assert.equal(row.motionReview.previousMotionGap, 4.731);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 4.717);
    assert.equal(row.note, "Wiped the new picture downwards, kept the heading visible and removed the progress strip.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 48);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, 'd4936fdbeee0ebbfac1163c99af62c5544da2d8037cc8757401132cf70dde13f');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, 'ffacf075b3d2686faf497095b20f2962a3f267f2894e9b8d95fac6af5f080ce8');
    assert.equal(row.motionReview.previousMotionGap, 4.13);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 4.022);
    assert.equal(row.note, "Grew the bars, delayed the values until each bar clears and folded the empty comment vertically.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, 'cbd06cbd4eda1fd4acc2a30a789def0ad3e19770209516611e50dbfdd8a425ef');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, '3f4d5c39bbc2ec2ac8a5171d29b7ef4e719cc2fdbc8a8fb3f61a65fd41a97d3f');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.equal(row.motionReview.previousMotionGap, 1.651);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.682);
    assert.equal(row.note, "Kept the globe round, wrapped the brief by word and tied the menu highlight to the pointer.");
  }
});

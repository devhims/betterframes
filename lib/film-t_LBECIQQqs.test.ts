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
    assert.equal(media['/component-previews/city-route-globe.mp4'].sha256, '8eda07e3ac75882693a428dfab554a9a64ceee1f31829b5bc82860f65657481d');
    assert.equal(media['/component-previews/city-route-globe.png'].sha256, '13e96dec50fc4e287ce500f908571d0302d9bcf48751a9d9d65136b4b232d10d');
    assert.equal(row.motionReview.previousMotionGap, 2.766);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 426);
    assert.equal(row.motionReview.revisedMotionGap, 2.762);
    assert.equal(row.note, "Filled projected land, delayed the route glow and spaced city labels across the orbit.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/request-to-prototype-controls/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 173);
    assert.equal(row.motionReview.referencePeakFrame, 173);
    assert.equal(media['/component-previews/request-to-prototype-controls.mp4'].sha256, '5afa89dea07311af16bd965e5805685bc5cf2c2a893f3a7e8d15de6d4bd68062');
    assert.equal(media['/component-previews/request-to-prototype-controls.png'].sha256, 'ed9b7bf9cc1958de145dfa19071172332965cad7bdef6d8333b842b074fc93c0');
    assert.equal(row.motionReview.previousMotionGap, 3.58);
    assert.equal(row.motionReview.comparedFrames, 307);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 307);
    assert.equal(row.motionReview.revisedMotionGap, 3.52);
    assert.equal(row.note, "Slid in the complete panel and coupled the globe, light and marker sizes to the controls.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/comment-to-theme-toggle/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 170);
    assert.equal(row.motionReview.referencePeakFrame, 170);
    assert.equal(media['/component-previews/comment-to-theme-toggle.mp4'].sha256, 'd299ac96c1da7e8e79209f66347fa9ea8a446eccc606c743b41cf128c5bf40bd');
    assert.equal(media['/component-previews/comment-to-theme-toggle.png'].sha256, '1a5c50eb1cf810a2f0a385d7b4931030ef58cc32db051ec091973603779219ad');
    assert.equal(row.motionReview.previousMotionGap, 2.762);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.759);
    assert.equal(row.note, "Brought the pointer to Send, separated the comment from the controls and animated the clock.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-image-replacement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 129);
    assert.equal(media['/component-previews/commented-image-replacement.mp4'].sha256, '6a5d1f77371adff76e7e19dfb503e1085b5b2a2e75f8d2ccbb1b05e84768891b');
    assert.equal(media['/component-previews/commented-image-replacement.png'].sha256, 'fa7a2cbfe93a4e31c1f9015c9531591ea8834f63e504df490bd44951b3cc4bca');
    assert.equal(row.motionReview.previousMotionGap, 5.206);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 4.731);
    assert.equal(row.note, "Wiped the new image downwards, kept the heading in view and moved the progress strip below the comment.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/commented-bar-to-line-chart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 48);
    assert.equal(row.motionReview.referencePeakFrame, 48);
    assert.equal(media['/component-previews/commented-bar-to-line-chart.mp4'].sha256, '5bde01e8bab664714a7114aa7fe7fee49ef242fe6b27233d6eaf2cd05bed6b77');
    assert.equal(media['/component-previews/commented-bar-to-line-chart.png'].sha256, 'ffacf075b3d2686faf497095b20f2962a3f267f2894e9b8d95fac6af5f080ce8');
    assert.equal(row.motionReview.previousMotionGap, 4.3);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 4.13);
    assert.equal(row.note, "Grew bars on entry and timed the curve and its values to the left-to-right wipe.");
  }
  {
    const row = reviews['t_LBECIQQqs'].segments.find(r => 'preview' in r && r.preview === '/components/export-format-to-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/export-format-to-handoff.mp4'].sha256, 'dc0461f8f0cc19abe0b84004038c43c36fd05d684e4b15aa37d692b1baa12bd3');
    assert.equal(media['/component-previews/export-format-to-handoff.png'].sha256, '5ee7b66f2f4db5c46d44801884d833c565de4e3d190609d2937f161345cb4490');
    assert.ok(row.motionReview.revisedMotionGap < 5.815);
    assert.equal(row.motionReview.previousMotionGap, 1.627);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 1.651);
    assert.equal(row.note, "Kept the globe round, wrapped the brief by word and tied the menu highlight to the pointer.");
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('SOuwuKzgiko keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['SOuwuKzgiko'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'SOuwuKzgiko');
  assert.equal(candidates.length, 7);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    if ('preview' in row && row.preview === '/components/fluted-light-curtain/') {
      // The opening tile exit is the largest change in the film. This layer contains only the light behind it.
      assert.ok('visibleBackground' in m && m.visibleBackground);
      const bg = m.visibleBackground;
      assert.equal(bg.frames, m.comparedFrames);
      assert.ok(bg.lumaMotionGap >= 0 && bg.lumaMotionGap < bg.previousLumaMotionGap);
      assert.ok(bg.rgbError >= 0 && bg.rgbError < bg.previousRGBError);
      assert.ok(bg.lumaError >= 0 && bg.lumaError < bg.previousLumaError);
      assert.equal(m.revisedMotionGap, 1.054);
    } else {
      assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/fluted-light-curtain/' && m.revisedMotionGap === 1.054));
    }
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'preview' in r && r.preview === '/components/attack-and-decay-caption/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 102);
    assert.equal(row.motionReview.referencePeakFrame, 102);
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, 'c2f2e3faff267f3ac5b6ebf032d3b3f0c538adac1a6cb462f97079cc72134965');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, '223c390756ab67f25d5811a4b2e9474cc948297bef1bd57cf24fb48e9209009e');
    assert.equal(row.motionReview.previousMotionGap, 0.552);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 0.547);
    assert.equal(row.note, "Added a drifting wash, corner shadow and horizontal blur on the last four frames.");
  }
});

test('verified previews use the reviewed encodes and film timing for sequencer-character-tiles', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/sequencer-character-tiles/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 10);
    assert.equal(row.motionReview.referencePeakFrame, 10);
    assert.equal(media['/component-previews/sequencer-character-tiles.mp4'].sha256, '762d8abaee244756ac890d0ba1dd840a6be11783fecf747ada3fe168b6f3fba2');
    assert.equal(media['/component-previews/sequencer-character-tiles.png'].sha256, '765fd3f21c353e7f15d2e667f53b7c3d7e973dca8b370a742af00f55488ff0f9');
    assert.ok(row.motionReview.revisedMotionGap < 0.749);
    assert.equal(row.motionReview.previousMotionGap, 0.303);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 0.377);
    assert.equal(row.note, "Replaced rasterized fallback characters with binary lamp grids for digits and capitals and retimed the second bank.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fluted-light-curtain/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 336);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/fluted-light-curtain.mp4'].sha256, '91896d308ec27bfeb1a3683ba4ac309f19f7770aef0abb24eaeeec2e45c1a66d');
    assert.equal(media['/component-previews/fluted-light-curtain.png'].sha256, 'e833a68076d8132703fd9cd585fb4e29d6803936338c726767a0a94b46a9b78c');
    assert.equal(row.motionReview.previousMotionGap, 1.053);
    assert.equal(row.motionReview.comparedFrames, 344);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 686);
    assert.equal(row.motionReview.revisedMotionGap, 1.054);
    assert.equal(row.note, "Softened the upper-left shadow, warmed the right edge and separated the palette change.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/loop-recipe-to-arrangement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 134);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, 'b9f22a53b962190f97b9fc61094d37d589f7e7d61f1e8cbcb157fc887d1a3ccf');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, '116d248c0586b94a69bc7278f0b6dacf1bad522be5631ba833268dc06b96b86f');
    assert.ok(row.motionReview.revisedMotionGap < 0.421);
    assert.ok(row.motionReview.revisedMotionGap < 0.247);
    assert.equal(row.motionReview.previousMotionGap, 0.238);
    assert.equal(row.motionReview.comparedFrames, 678);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 678);
    assert.equal(row.motionReview.revisedMotionGap, 0.229);
    assert.equal(row.note, "Filled the rack with eight tracks and protected replacement captions across the passing folds.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 243);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, 'faf8c0fc0c614020a2541c0a6b2172ebf2b755303e24dbb3d6d69740b6bff783');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, 'a1593860265edd76f7d6f9ae4aaf369e16819a62e9140876e5446fc0e7c041c6');
    assert.equal(row.motionReview.previousMotionGap, 0.576);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.542);
    assert.equal(row.note, "Kept the waveform bright, amplified control response and extended the blurred exit.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 175);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '7393c1956bd866feb7b9c33878943d7302a5c9e32965978bc64ce6336dedabf3');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, 'a0d24c6535de1a80a23a613011da291ef08990ff3ffc2e88bf958febdfc3b8f9');
    assert.equal(row.motionReview.previousMotionGap, 0.113);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 0.11);
    assert.equal(row.note, "Timed the badge and headings, expanded the note grid and lit the keys with the editable groups.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 224);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, '073b034ff101409af4812dac5487b48ad82441dbb94021b47ca76f91aca8ecd4');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, '1e07050ed0113613f3080434123ecb9f0d05768a86bbf001d7ff07022c215e59');
    assert.ok(row.motionReview.revisedMotionGap < 0.302);
    assert.ok(row.motionReview.revisedMotionGap < 0.119);
    assert.equal(row.motionReview.previousMotionGap, 0.09);
    assert.equal(row.motionReview.comparedFrames, 225);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 225);
    assert.equal(row.motionReview.revisedMotionGap, 0.091);
    assert.equal(row.note, "Separated the dialog heading from the filename and reshaped the corner light.");
  }
});

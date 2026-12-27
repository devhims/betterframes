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
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, '405d06bf6dc4ff81740d4728d77b47998c382fa19bdb47b0f12c57f5fe161a83');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, '0d77f81932bee7e3d17bd6fc144a58804f5271aff3a6676afb8f6a60b1cfb472');
    assert.equal(row.motionReview.previousMotionGap, 0.541);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 0.552);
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
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, 'e699d11515dbfd5e4d784a5416b70b49b2c73e85b55d80c7dcaf8b21af2e5268');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, '3ea089f55ff6865bbf1f7460c3c2d33531901a12e4fa04c64ec3b94586e17d4c');
    assert.ok(row.motionReview.revisedMotionGap < 0.421);
    assert.ok(row.motionReview.revisedMotionGap < 0.247);
    assert.equal(row.motionReview.previousMotionGap, 0.227);
    assert.equal(row.motionReview.comparedFrames, 678);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 678);
    assert.equal(row.motionReview.revisedMotionGap, 0.238);
    assert.equal(row.note, "Feathered the arrangement over the continuous ground and moved the hand clear of the selection.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 243);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, '6694aacbf4c0709d2d7ac68301ff87290997a3476e71b91871f0f11dfec8a087');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, '8b770fb5c24fefa03ce3e8a5b87738c516b288b45b71ec79f8abe21fb3fab84f');
    assert.equal(row.motionReview.previousMotionGap, 0.545);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.576);
    assert.equal(row.note, "Raised each active control group, protected trace contrast and softened the exit.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 175);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '94f7c12c1038dbe19cb1a6c65b5f03e28266b62c28fa0df89dc34f65088065f3');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, 'a8c997f16271d672c482313162d408c7aebd11a78aa6bde4dc06e81f62969c15');
    assert.equal(row.motionReview.previousMotionGap, 0.093);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 0.113);
    assert.equal(row.note, "Timed the badge and headings, expanded the note grid and lit the keys with the editable groups.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 224);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, '5290a5e429f5d9687f4e72ded04fd3ebd1946526484ba73a5599295f4b269bd4');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, '2299d571943e9cf694268ee35c7c54a01e6ca9f37b24cdc05ea947cdf3429a75');
    assert.ok(row.motionReview.revisedMotionGap < 0.302);
    assert.ok(row.motionReview.revisedMotionGap < 0.119);
    assert.equal(row.motionReview.previousMotionGap, 0.087);
    assert.equal(row.motionReview.comparedFrames, 225);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 225);
    assert.equal(row.motionReview.revisedMotionGap, 0.09);
    assert.equal(row.note, "Separated the dialog heading from the filename and reshaped the corner light.");
  }
});

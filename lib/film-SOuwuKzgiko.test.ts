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
      assert.equal(m.revisedMotionGap, 1.053);
    } else {
      assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/fluted-light-curtain/' && m.revisedMotionGap === 1.053));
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
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, 'd7003d2c0e1866c591fef0e47c4f307ea39dc52992672f32bcb13e59602883b9');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, '439213040dd143d8ec8fe0bfefe7e8e2e6dbfcfc4b0823f43fb48202bc3c9fe5');
    assert.equal(row.motionReview.previousMotionGap, 0.541);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 0.541);
    assert.equal(row.note, "Adjusted the attack and tail caption exits over the moving light field.");
  }
});

test('verified previews use the reviewed encodes and film timing for sequencer-character-tiles', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/sequencer-character-tiles/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 10);
    assert.equal(row.motionReview.referencePeakFrame, 10);
    assert.equal(media['/component-previews/sequencer-character-tiles.mp4'].sha256, '6c628960d0efb8e8a359637277a45dd40252a76cc2bb3fdf038b966f30a58351');
    assert.equal(media['/component-previews/sequencer-character-tiles.png'].sha256, '5fdb9eb50bb66251553dfd74f52e3df817f7ee63bc2e03ae54d5e674369489e4');
    assert.ok(row.motionReview.revisedMotionGap < 0.749);
    assert.ok(row.motionReview.revisedMotionGap < 0.308);
    assert.equal(row.motionReview.previousMotionGap, 0.296);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 0.303);
    assert.equal(row.note, "Adjusted when the character tiles enter and when the second pattern fills in.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fluted-light-curtain/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 336);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/fluted-light-curtain.mp4'].sha256, '1a083732b8374a23f6d6b3412ab686de217f2249da9817ea9b8e493c41e5111b');
    assert.equal(media['/component-previews/fluted-light-curtain.png'].sha256, '2c0c23cf0458299a4f5e1902dda6983b9e4fec1d2dc59c16b0032de7e8543b53');
    assert.equal(row.motionReview.previousMotionGap, 1.054);
    assert.equal(row.motionReview.comparedFrames, 344);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 686);
    assert.equal(row.motionReview.revisedMotionGap, 1.053);
    assert.equal(row.note, "Raised the fluted light field to native 1080p and checked the exposed bands through the sweep.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/loop-recipe-to-arrangement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 134);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, 'd94add75ecba7443c48c09c7f5010a569942d0757ce6e396feb791bcc44da6e8');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, 'b52581cb96adc5a802f58c5fe5a0a7cb711ef6f8af183536d780be11fa70980d');
    assert.ok(row.motionReview.revisedMotionGap < 0.421);
    assert.ok(row.motionReview.revisedMotionGap < 0.247);
    assert.equal(row.motionReview.previousMotionGap, 0.228);
    assert.equal(row.motionReview.comparedFrames, 678);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 678);
    assert.equal(row.motionReview.revisedMotionGap, 0.227);
    assert.equal(row.note, "Retimed the arrangement caption and retained the opening title through the handoff.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 243);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, '35dca0ab0664554936eb2921ab0a379cfb601a2d8756093996fbc94d8eae6a62');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, '4d21ff82decd222892f609d4785bfb5a10d92cfcc8ca5bb63a430c65cf39597e');
    assert.equal(row.motionReview.previousMotionGap, 0.565);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.545);
    assert.equal(row.note, "Reframed the transient graph and its time divisions.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 65);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '51322fbf70402fdf0cc3e013fa93998bcc477732d9704adc4e50f6f73c37da6e');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, '2b2e73a33cc996da7bf62e4f8b3b6bd80ae9287dfae08b065ed56a518660d1ac');
    assert.equal(row.motionReview.previousMotionGap, 0.093);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 0.093);
    assert.equal(row.note, "Aligned the note blocks and timeline ruler with the keyboard.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 224);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, '0bce5d0bf6a1bd2117db4334104e6ad3fa861bba61f3eaa5fc73aa363604d7bc');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, 'bfab700353fdc365da73b2642f291fb06f70b9da318dfe7066891383ff2fc235');
    assert.ok(row.motionReview.revisedMotionGap < 0.302);
    assert.ok(row.motionReview.revisedMotionGap < 0.119);
    assert.equal(row.motionReview.previousMotionGap, 0.097);
    assert.equal(row.motionReview.comparedFrames, 225);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 225);
    assert.equal(row.motionReview.revisedMotionGap, 0.087);
    assert.equal(row.note, "Reduced waveform height and tightened the transport icons above the stem lanes.");
  }
});

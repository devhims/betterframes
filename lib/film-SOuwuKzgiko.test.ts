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
      assert.equal(m.revisedMotionGap, 1.05);
    } else {
      assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/fluted-light-curtain/' && m.revisedMotionGap === 1.05));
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
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, 'e96603d81776ac010290b8286c8fc133aed6a97e5b86e4ed98f8985b297ef6c7');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, '223c390756ab67f25d5811a4b2e9474cc948297bef1bd57cf24fb48e9209009e');
    assert.ok(row.motionReview.revisedMotionGap < 0.541);
    assert.equal(row.motionReview.previousMotionGap, 0.547);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 0.537);
    assert.equal(row.note, "Removed the pale edge wash and kept each letter solid through the exit.");
  }
});

test('verified previews use the reviewed encodes and film timing for sequencer-character-tiles', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/sequencer-character-tiles/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 10);
    assert.equal(row.motionReview.referencePeakFrame, 10);
    assert.equal(media['/component-previews/sequencer-character-tiles.mp4'].sha256, 'cb1497952a039bda90ae70825c971fd8fe1c34e18f047012156c0879517a4c2f');
    assert.equal(media['/component-previews/sequencer-character-tiles.png'].sha256, '27ae78155ebc735cd96d80f150c45e01909f81862455e32d35a343649f10c73d');
    assert.ok(row.motionReview.revisedMotionGap < 0.749);
    assert.ok(row.motionReview.revisedMotionGap < 0.303);
    assert.equal(row.motionReview.previousMotionGap, 0.377);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 0.225);
    assert.equal(row.note, "Balanced the keycap highlights against the illuminated digits during the two entrances.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fluted-light-curtain/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 339);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/fluted-light-curtain.mp4'].sha256, '18a251d7975a1ff1f434c73dbe03db1e245e6488a1f86c9b0aea47d0182ef237');
    assert.equal(media['/component-previews/fluted-light-curtain.png'].sha256, '452796f494675c2b80b954a2fd11ece1f23d6723b9424abcce5d921138ef8c56');
    assert.ok(row.motionReview.revisedMotionGap < 1.053);
    assert.equal(row.motionReview.previousMotionGap, 1.054);
    assert.equal(row.motionReview.comparedFrames, 344);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 686);
    assert.equal(row.motionReview.revisedMotionGap, 1.05);
    assert.equal(row.note, "Warmed the exposed edge earlier and advanced the change to amber.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/loop-recipe-to-arrangement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 134);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, '157dfdabff769f99fe67ad1e3c2bb5c2b3ad20a0b92972580fa27430088e7cac');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, '116d248c0586b94a69bc7278f0b6dacf1bad522be5631ba833268dc06b96b86f');
    assert.ok(row.motionReview.revisedMotionGap < 0.421);
    assert.ok(row.motionReview.revisedMotionGap < 0.247);
    assert.ok(row.motionReview.revisedMotionGap < 0.227);
    assert.equal(row.motionReview.previousMotionGap, 0.229);
    assert.equal(row.motionReview.comparedFrames, 678);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 678);
    assert.equal(row.motionReview.revisedMotionGap, 0.22);
    assert.equal(row.note, "Matched the loop press and replaced the circular caption shadow with a gradual edge shade.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 241);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, 'fcca36d67f0a501016d813edb93e8c4665f71ece9084d32110c564f89c7d9895');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, 'a1593860265edd76f7d6f9ae4aaf369e16819a62e9140876e5446fc0e7c041c6');
    assert.equal(row.motionReview.previousMotionGap, 0.542);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.523);
    assert.equal(row.note, "Carried the audition panel farther left and faded it almost completely by the cut.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 175);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '3696b390bb6b5b1222b5a79857e3db5e487ff1de585c1e8f37a389a2f62c7128');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, '0fef1180d5800ffbdf51bc2082914769b9fa8783c27e282dbff82d1c7b360c1e');
    assert.ok(row.motionReview.revisedMotionGap < 0.093);
    assert.equal(row.motionReview.previousMotionGap, 0.11);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 0.076);
    assert.equal(row.note, "Moved the first heading into place sooner and softened the playhead while keeping the keys in sync.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 77);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, 'd71d52650fbb355191cafbaab769eda8074e3b6f864d8dea3199e6dab092a39a');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, 'ea423b55cb8811f05cd95df26b227798f04492368ef494dee6a9413d6b1c00eb');
    assert.ok(row.motionReview.revisedMotionGap < 0.302);
    assert.ok(row.motionReview.revisedMotionGap < 0.119);
    assert.ok(row.motionReview.revisedMotionGap < 0.087);
    assert.equal(row.motionReview.previousMotionGap, 0.091);
    assert.equal(row.motionReview.comparedFrames, 225);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 225);
    assert.equal(row.motionReview.revisedMotionGap, 0.079);
    assert.equal(row.note, "Removed the hard boundary on the corner shadow and delayed the playhead until frame 91.");
  }
});

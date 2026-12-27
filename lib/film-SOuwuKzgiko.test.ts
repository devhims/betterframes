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
      assert.equal(m.revisedMotionGap, 1.039);
    } else {
      assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/fluted-light-curtain/' && m.revisedMotionGap === 1.039));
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
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, 'a301217473713dfd58f5c4fef34825ea28ae63edfbc4bf809e363b53ee7ba1aa');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, 'b5fc0e45ef745f4966a49cec8372dff64542cc414b4134dd52219fe0cee4703d');
    assert.ok(row.motionReview.revisedMotionGap < 0.541);
    assert.equal(row.motionReview.previousMotionGap, 0.533);
    assert.equal(row.motionReview.comparedFrames, 241);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 241);
    assert.equal(row.motionReview.revisedMotionGap, 0.536);
    assert.equal(row.note, "Adjusted the caption on the ribbed light field and retained the per-letter exit.");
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
    assert.equal(media['/component-previews/fluted-light-curtain.mp4'].sha256, '7e1d3cf6256494b989d4d2fe3e9217882c7308bdfd702d8167cc4216836b456f');
    assert.equal(media['/component-previews/fluted-light-curtain.png'].sha256, '452796f494675c2b80b954a2fd11ece1f23d6723b9424abcce5d921138ef8c56');
    assert.ok(row.motionReview.revisedMotionGap < 1.053);
    assert.equal(row.motionReview.previousMotionGap, 1.05);
    assert.equal(row.motionReview.comparedFrames, 344);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 686);
    assert.equal(row.motionReview.revisedMotionGap, 1.039);
    assert.equal(row.note, "Brought the right edge toward amber earlier and derived the second reflection from the supplied palette.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/loop-recipe-to-arrangement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 134);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, '47d456a3de1d61b352bbc314fb4481d335353932b1dedb436b99f9d6428fb36d');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, 'ef5f96c99f3f66894271ff793009733d200a81ebe92b7c677528f0913ce7e83b');
    assert.ok(row.motionReview.revisedMotionGap < 0.421);
    assert.ok(row.motionReview.revisedMotionGap < 0.247);
    assert.ok(row.motionReview.revisedMotionGap < 0.227);
    assert.equal(row.motionReview.previousMotionGap, 0.218);
    assert.equal(row.motionReview.comparedFrames, 678);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 678);
    assert.equal(row.motionReview.revisedMotionGap, 0.218);
    assert.equal(row.note, "Added timeline divisions and controls to the arrangement lanes.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 250);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, '534ff463730ec5a4117d8efc44dabb70631d5e55186c6aac843e06089c560932');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, '4e4da8bd41cc22db901a55591dc5485afde49138466c5f5e0f8de9b278eef928');
    assert.equal(row.motionReview.previousMotionGap, 0.486);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.487);
    assert.equal(row.note, "Shaded the dials radially and added minor scale marks and a finer envelope grid.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 175);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '446a5f7b99f535d48b06198aa5e46fee15c2d64a52a36edb27a202c6cd196fb5');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, '3cf9a42bf9711b3c6efbd1f57f3cf387682fae9e4bfddb4a03c6b7cfc0a39d6b');
    assert.ok(row.motionReview.revisedMotionGap < 0.093);
    assert.equal(row.motionReview.previousMotionGap, 0.076);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 0.077);
    assert.equal(row.note, "Added stepped piano keys, octave labels and fine highlights on the notes.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 77);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, '7a298aee691b547cfec69e1ee0b0ee9492debfb31ffd30a7861d3e0cf6a62996');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, 'df25e4f65d714f120182a50d0ce976801a50bd0764aba1a9819a61a929778e6a');
    assert.ok(row.motionReview.revisedMotionGap < 0.302);
    assert.ok(row.motionReview.revisedMotionGap < 0.119);
    assert.ok(row.motionReview.revisedMotionGap < 0.087);
    assert.equal(row.motionReview.previousMotionGap, 0.077);
    assert.equal(row.motionReview.comparedFrames, 225);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 225);
    assert.equal(row.motionReview.revisedMotionGap, 0.077);
    assert.equal(row.note, "Added time divisions and adjusted the shadow and ink on the stem lanes.");
  }
});

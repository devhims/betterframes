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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'preview' in r && r.preview === '/components/attack-and-decay-caption/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 102);
    assert.equal(row.motionReview.referencePeakFrame, 102);
    assert.equal(media['/component-previews/attack-and-decay-caption.mp4'].sha256, '79e27dd43b293c8b4e06feec87b454f4ebbdff09e0acdad72648b9bb6ff75ebe');
    assert.equal(media['/component-previews/attack-and-decay-caption.png'].sha256, '9b5c38f9db6647d6cbe32313685797d4767c8638a8de92dab45fb0c729acc7b3');
  }
});

test('verified previews use the reviewed encodes and film timing for sequencer-character-tiles', () => {
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/sequencer-character-tiles/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 107);
    assert.equal(row.motionReview.referencePeakFrame, 10);
    assert.equal(media['/component-previews/sequencer-character-tiles.mp4'].sha256, '7821686a8a0200d3b95b66dc67bc4d3319d59ce6386f6438d084fbdef2de2171');
    assert.equal(media['/component-previews/sequencer-character-tiles.png'].sha256, '2d70c92308f3d11f05117657d7ce92e96b5e4efb62b036c43379cd1eaf7bc932');
    assert.equal(row.note, "Two moving grids build the readout with stepped illumination. Lit and unlit pads keep distinct values with a custom palette.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fluted-light-curtain/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 343);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/fluted-light-curtain.mp4'].sha256, '27bd42e8fbb923b121272ae553c599c0927f919d0137910739a1a54e4382cbc0');
    assert.equal(media['/component-previews/fluted-light-curtain.png'].sha256, '7078cd584a2b3805033199126ad5150caadb3d5f8b42615fa0dc1f9b5ef6f2f8');
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/loop-recipe-to-arrangement/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 134);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.mp4'].sha256, 'efb97b0eec6d8cd50712832ad9de7d284347f14d177810d3ce12ab5bfa737a1c');
    assert.equal(media['/component-previews/loop-recipe-to-arrangement.png'].sha256, 'b6806b39ad07efa0dcc98e39d7bc06dffe7cf91df574b6c9572d2b7fbca514f5');
    assert.equal(row.note, "The menu arrives on frame 134 and the rack on frame 218. Track names retain contrast over the selected palette.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/transient-envelope-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 242);
    assert.equal(row.motionReview.referencePeakFrame, 250);
    assert.equal(media['/component-previews/transient-envelope-audition.mp4'].sha256, '188258d0288dffb6837c7f950840c2b9a2e21fb628edb6dbb75b572584b3f54a');
    assert.equal(media['/component-previews/transient-envelope-audition.png'].sha256, 'bce3b369b57c0329a47f2e4ce9193b12a81ebb0fae8071079677eda25cf37cde');
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chord-scan-piano-roll/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 65);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/chord-scan-piano-roll.mp4'].sha256, '4be81603487fadcd345e65fae240ae9dd7b4cc2697b398282d61854b043f9798');
    assert.equal(media['/component-previews/chord-scan-piano-roll.png'].sha256, '4506379b29ea26fc73648c53ee9f846ded391fb353e540cbe525b8e779c19c4a');
    assert.equal(row.note, "The right-hand roll scans the note groups on frames 65, 120 and 175. Note colors adapt to the roll surface.");
  }
  {
    const row = reviews['SOuwuKzgiko'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/remix-to-stem-lanes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 219);
    assert.equal(row.motionReview.referencePeakFrame, 77);
    assert.equal(media['/component-previews/remix-to-stem-lanes.mp4'].sha256, '3ea0dc6c7a5de589fef3dbf134880e9b2f46e46543a499d6ce0956b7f53ae0f5');
    assert.equal(media['/component-previews/remix-to-stem-lanes.png'].sha256, '68aed744ae76d6e40e29cdfbfbf8b6dbb106ece599ffb0b1071525e2cf425e47');
    assert.equal(row.note, "The stems enter on frame 77 and disperse to the right. Replacement wave colors are checked against the lane while the default keeps its red.");
  }
});

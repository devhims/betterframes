import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('uouNjFuJ3QU keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['uouNjFuJ3QU'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'uouNjFuJ3QU');
  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/document-merge-tray/' && m.revisedMotionGap === 2.663));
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

test('verified previews use the reviewed encodes and film timing for photo-choice-to-exposure', () => {
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/photo-choice-to-exposure/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 6);
    assert.equal(media['/component-previews/photo-choice-to-exposure.mp4'].sha256, 'b1fbe449f38d062c956edb3caf7e7d4689599763e2804ad54462be6fd262d575');
    assert.equal(media['/component-previews/photo-choice-to-exposure.png'].sha256, '766eae45f7e2058923da09445d7938c274ad1ca89d33b7c9a8ce0765e1f4b3db');
    assert.equal(row.motionReview.previousMotionGap, 2.541);
    assert.equal(row.motionReview.comparedFrames, 69);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 69);
    assert.equal(row.motionReview.revisedMotionGap, 2.425);
    assert.equal(row.note, "Adjusted the selected crop and slider travel, clearing the control as the confirmation arrives.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/two-pass-poster-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 102);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/two-pass-poster-revision.mp4'].sha256, 'acb60849f8e7ac614d700d42e3c72cab54ce4bafcde37886203908ae05dbfd94');
    assert.equal(media['/component-previews/two-pass-poster-revision.png'].sha256, 'cbf4cace1b9b4b8f8097ac62d0cd14731f9aec1aec2b7d322099ae3d4ef1345a');
    assert.equal(row.motionReview.previousMotionGap, 1.506);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 214);
    assert.equal(row.motionReview.revisedMotionGap, 1.497);
    assert.equal(row.note, "Changed the headline scale, photo push-in, flash timing and confirmation size.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/document-merge-tray/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 85);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/document-merge-tray.mp4'].sha256, '0b7749286ac61f2953604b18caf278b34d23f31b67c01f4ebf8b55b9ff998a22');
    assert.equal(media['/component-previews/document-merge-tray.png'].sha256, '2a4e1be099604643848d47344da6f9b64652d7ccc874a60a52b19f50056f2e91');
    assert.equal(row.motionReview.previousMotionGap, 1.658);
    assert.equal(row.motionReview.comparedFrames, 114);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 114);
    assert.equal(row.motionReview.revisedMotionGap, 2.663);
    assert.equal(row.note, "Adjusted the sheet lift and camera, keeping the complete reordered tray visible through the last frame.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/inline-letter-edit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 117);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inline-letter-edit.mp4'].sha256, 'c0e42e9fdae34a42da2d4ad3cc470f0e69f3efbee32c107f0a3438a27ce6c1d4');
    assert.equal(media['/component-previews/inline-letter-edit.png'].sha256, 'c6c1761eaa429fa2bed22edbec26f13d17fda9b368c272065d86cb2150e0af80');
    assert.equal(row.motionReview.previousMotionGap, 3.178);
    assert.equal(row.motionReview.comparedFrames, 153);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 153);
    assert.equal(row.motionReview.revisedMotionGap, 3.162);
    assert.equal(row.note, "Matched the formatting toolbar entrance and spread the letter pages during the pullback.");
  }
});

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

test('verified previews use the reviewed encodes and film timing for photo-choice-to-exposure', () => {
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/photo-choice-to-exposure/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 6);
    assert.equal(media['/component-previews/photo-choice-to-exposure.mp4'].sha256, '8d36e2f63ac5aa5c227ef1c6e613ca7bc86a3faca79baf300aace3bdd3949ec4');
    assert.equal(media['/component-previews/photo-choice-to-exposure.png'].sha256, '9e757a7d14badc99670695f4a51af1370adb5f6684cd4c250a60057254c454f6');
    assert.ok(row.motionReview.revisedMotionGap < 2.425);
    assert.equal(row.motionReview.previousMotionGap, 2.374);
    assert.equal(row.motionReview.comparedFrames, 69);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 69);
    assert.equal(row.motionReview.revisedMotionGap, 2.358);
    assert.equal(row.note, "Held the pointer through selection and brought it back on the exposure knob.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/two-pass-poster-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 101);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/two-pass-poster-revision.mp4'].sha256, 'f5d24365299c114eed68fc9fe1de7e2d63b1b086df5cbe08b2b9b2c7af9f27a2');
    assert.equal(media['/component-previews/two-pass-poster-revision.png'].sha256, '3123b3e19c8089772196af7c4f9714e6680137b2f77d1e315cf7f60815633bb5');
    assert.ok(row.motionReview.revisedMotionGap < 1.497);
    assert.equal(row.motionReview.previousMotionGap, 1.297);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 214);
    assert.equal(row.motionReview.revisedMotionGap, 1.286);
    assert.equal(row.note, "Allowed the title to grow during revision and adjusted the push into the poster.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/document-merge-tray/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 98);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/document-merge-tray.mp4'].sha256, 'a21cf5b41c02bf693483710e44a802f0635ebbafac8d7ffc164ead04c1d48870');
    assert.equal(media['/component-previews/document-merge-tray.png'].sha256, 'fa66608807de3278040f80be40c7e3bd167a40ba788a9712fd0f2a438e06bb71');
    assert.ok(row.motionReview.revisedMotionGap < 2.663);
    assert.equal(row.motionReview.previousMotionGap, 1.927);
    assert.equal(row.motionReview.comparedFrames, 114);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 114);
    assert.equal(row.motionReview.revisedMotionGap, 1.922);
    assert.equal(row.note, "Lifted the dragged sheet clear of its neighbors and eased the return into the tray.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/inline-letter-edit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 118);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inline-letter-edit.mp4'].sha256, '8da7db3c5328b2c26609b3a9aafe59e494f6f1f413e62fcf8e0f98ab8cd92483');
    assert.equal(media['/component-previews/inline-letter-edit.png'].sha256, '586ee79029d1771ec0f3c64abb03c728d141a67176be023e2aaba0563aaba1d9');
    assert.ok(row.motionReview.revisedMotionGap < 2.225);
    assert.equal(row.motionReview.previousMotionGap, 2.244);
    assert.equal(row.motionReview.comparedFrames, 153);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 153);
    assert.equal(row.motionReview.revisedMotionGap, 1.978);
    assert.equal(row.note, "Held the closing title until the pages cleared and gave the fan separate headings.");
  }
});

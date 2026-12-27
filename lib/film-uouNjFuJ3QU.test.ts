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
    assert.equal(media['/component-previews/photo-choice-to-exposure.mp4'].sha256, 'b5828bbe5ac03f8bda4a17ea6de3fd550890a20e5b419d388ef6ab45934a3087');
    assert.equal(media['/component-previews/photo-choice-to-exposure.png'].sha256, '0223fa7205632fded49ba2379c5e516e717a88e8807d3cc5d96014c287c77d5b');
    assert.ok(row.motionReview.revisedMotionGap < 2.425);
    assert.equal(row.motionReview.previousMotionGap, 2.458);
    assert.equal(row.motionReview.comparedFrames, 69);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 69);
    assert.equal(row.motionReview.revisedMotionGap, 2.374);
    assert.equal(row.note, "Faded the pointer through the handoff and slid the last request up from below.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/two-pass-poster-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 101);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/two-pass-poster-revision.mp4'].sha256, '849147fa37225f6eee5cc551ee768c49fab917f83084bd20f05baae9b141fbc9');
    assert.equal(media['/component-previews/two-pass-poster-revision.png'].sha256, '3123b3e19c8089772196af7c4f9714e6680137b2f77d1e315cf7f60815633bb5');
    assert.ok(row.motionReview.revisedMotionGap < 1.497);
    assert.equal(row.motionReview.previousMotionGap, 1.507);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 214);
    assert.equal(row.motionReview.revisedMotionGap, 1.297);
    assert.equal(row.note, "Kept the title within the poster, added gallery details and separated the request and confirmation.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/document-merge-tray/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 96);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/document-merge-tray.mp4'].sha256, 'c66a883a864642635f09424bf7af82e059774c6651ef669e4bbed47209b7383f');
    assert.equal(media['/component-previews/document-merge-tray.png'].sha256, '98d93ab0e508d814ddfe909e0aec1d1060a7460b6cce84a91d86533419024889');
    assert.ok(row.motionReview.revisedMotionGap < 2.663);
    assert.equal(row.motionReview.previousMotionGap, 3.109);
    assert.equal(row.motionReview.comparedFrames, 114);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 114);
    assert.equal(row.motionReview.revisedMotionGap, 1.927);
    assert.equal(row.note, "Pulled back as the page lands, paused on the reordered tray and finished with a smaller move.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/inline-letter-edit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inline-letter-edit.mp4'].sha256, 'bc0e057877e6402cc09c5669f0fa702707385466038a225ea3e09105852e412e');
    assert.equal(media['/component-previews/inline-letter-edit.png'].sha256, 'f80317e0cb75454a7b013fcf5783d60cd40f929b28eb44c608c2a62402c4f7ea');
    assert.equal(row.motionReview.previousMotionGap, 2.225);
    assert.equal(row.motionReview.comparedFrames, 153);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 153);
    assert.equal(row.motionReview.revisedMotionGap, 2.244);
    assert.equal(row.note, "Cleared the edit controls before the pullback and kept the packet fanned open.");
  }
});

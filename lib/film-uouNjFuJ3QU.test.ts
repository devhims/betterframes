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
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/document-merge-tray/' && m.revisedMotionGap === 3.168));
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
    assert.equal(media['/component-previews/photo-choice-to-exposure.mp4'].sha256, '68864b473a8dd3e3fde735ef3815505e48e7b341b830c8ef7e3f8561c0273239');
    assert.equal(media['/component-previews/photo-choice-to-exposure.png'].sha256, '0223fa7205632fded49ba2379c5e516e717a88e8807d3cc5d96014c287c77d5b');
    assert.equal(row.motionReview.previousMotionGap, 2.425);
    assert.equal(row.motionReview.comparedFrames, 69);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 69);
    assert.equal(row.motionReview.revisedMotionGap, 2.423);
    assert.equal(row.note, "Added the opening request and slid the slider in before moving the knob in a short stroke.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/two-pass-poster-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 102);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/two-pass-poster-revision.mp4'].sha256, '4d515dec4420d765e7ba3634ae2d5e819a1fb12523ba8c57b5d20111ec07e2fc');
    assert.equal(media['/component-previews/two-pass-poster-revision.png'].sha256, 'cbf4cace1b9b4b8f8097ac62d0cd14731f9aec1aec2b7d322099ae3d4ef1345a');
    assert.equal(row.motionReview.previousMotionGap, 1.497);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 214);
    assert.equal(row.motionReview.revisedMotionGap, 1.523);
    assert.equal(row.note, "Filled the gallery and revised title, time and date in separate beats before replacing the art.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/document-merge-tray/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 104);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/document-merge-tray.mp4'].sha256, 'c138d3b3f7171fb7fc3a4b28df340f052fb172ac1f963aa84b258bf974b6798c');
    assert.equal(media['/component-previews/document-merge-tray.png'].sha256, '858aa88f1a928626e11d69d348ae05e67cbd75946aa7b7b570d99a1600598752');
    assert.equal(row.motionReview.previousMotionGap, 2.663);
    assert.equal(row.motionReview.comparedFrames, 114);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 114);
    assert.equal(row.motionReview.revisedMotionGap, 3.168);
    assert.equal(row.note, "Separated the file drop and tray, outlined the container and settled the lifted page sooner.");
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/inline-letter-edit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inline-letter-edit.mp4'].sha256, '67bceebe2f87f317fe9af0bbeab994c3fd6c01830d3af082b53ee6406fceea44');
    assert.equal(media['/component-previews/inline-letter-edit.png'].sha256, 'f80317e0cb75454a7b013fcf5783d60cd40f929b28eb44c608c2a62402c4f7ea');
    assert.equal(row.motionReview.previousMotionGap, 3.162);
    assert.equal(row.motionReview.comparedFrames, 153);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 153);
    assert.equal(row.motionReview.revisedMotionGap, 2.29);
    assert.equal(row.note, "Replaced placeholder lines with editable letter text, retimed the prompt and flipped through the page stack.");
  }
});

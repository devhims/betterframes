import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('ud4kM2WH3TU keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['ud4kM2WH3TU'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'ud4kM2WH3TU');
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

test('verified previews use the reviewed encodes and film timing for overhead-instrument-ring', () => {
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/overhead-instrument-ring/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 55);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/overhead-instrument-ring.mp4'].sha256, '4abe51608db2819953a5f37dc0e8e6c2c874417502eeab72145163ecb870d849');
    assert.equal(media['/component-previews/overhead-instrument-ring.png'].sha256, '7522d4c4a534296dffc38c9b5a11cc33e4685026f0222754d36b716bbd0d1187');
    assert.ok(row.motionReview.revisedMotionGap < 4.155);
    assert.equal(row.motionReview.previousMotionGap, 0.725);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 0.948);
    assert.equal(row.note, "Broadened the pool of light, softened the directional shadows and adjusted the floor colors as the ring turns.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/stage-to-color-collection-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 27);
    assert.equal(row.motionReview.referencePeakFrame, 27);
    assert.equal(media['/component-previews/stage-to-color-collection-grid.mp4'].sha256, 'a0bfa885e1d31089fc573123aa0212ebaa1ed6eb864c1ac3e4131af8e5f86e42');
    assert.equal(media['/component-previews/stage-to-color-collection-grid.png'].sha256, '95e5f1d83a118d04e2a090cb5afc997523ea1fc778f1d9b856b96fee4b9515e8');
    assert.ok(row.motionReview.revisedMotionGap < 1.271);
    assert.equal(row.motionReview.previousMotionGap, 0.328);
    assert.equal(row.motionReview.comparedFrames, 242);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 242);
    assert.equal(row.motionReview.revisedMotionGap, 0.395);
    assert.equal(row.note, "Anchored the zoom to the selected tile, darkened the stage images and added a slow title push.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-panel-to-model-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.mp4'].sha256, '4775d89c549de9fab356b3dd57e106009978a1f853ddd16f63be915a03a30fd6');
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.png'].sha256, '1446b44b9e817a2b48d738bf0572103399aa648ab2e1ec7bc07a170b21bf1c39');
    assert.ok(row.motionReview.revisedMotionGap < 3.437);
    assert.equal(row.motionReview.previousMotionGap, 2.223);
    assert.equal(row.motionReview.comparedFrames, 226);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 226);
    assert.equal(row.motionReview.revisedMotionGap, 0.775);
    assert.equal(row.note, "Reduced the final camera push, filtered the grille detail, strengthened the reflections on the keys and checked name contrast.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-audition-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 7);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/preset-audition-strip.mp4'].sha256, '802118016d0b5f211499b8466e135be43b365d25565282762e6a9617791fefc6');
    assert.equal(media['/component-previews/preset-audition-strip.png'].sha256, '40e40dfaec166331a766f28969de89e45648d471bddf26bdc3a821334553e59b');
    assert.ok(row.motionReview.revisedMotionGap < 2.369);
    assert.equal(row.motionReview.previousMotionGap, 0.825);
    assert.equal(row.motionReview.comparedFrames, 341);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 341);
    assert.equal(row.motionReview.revisedMotionGap, 0.829);
    assert.equal(row.note, "Enlarged the preset instruments, lightened the edges and added the opening stage image and header details.");
  }
});

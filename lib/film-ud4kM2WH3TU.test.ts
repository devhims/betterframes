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
    assert.equal(row.motionReview.componentPeakFrame, 12);
    assert.equal(row.motionReview.referencePeakFrame, 12);
    assert.equal(media['/component-previews/overhead-instrument-ring.mp4'].sha256, '9438dc9718bc3fa390f22fcea3777a798be30fd8d18e1d6c31fd4aead690c015');
    assert.equal(media['/component-previews/overhead-instrument-ring.png'].sha256, '10678bed24b23814a3feb977467d209baec5f4463fcee50067c260c477b99957');
    assert.ok(row.motionReview.revisedMotionGap < 4.155);
    assert.ok(row.motionReview.revisedMotionGap < 0.832);
    assert.equal(row.motionReview.previousMotionGap, 0.696);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 0.725);
    assert.equal(row.note, "Render the shared instrument surfaces with smoother satin shading and antialiased edges.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/stage-to-color-collection-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 27);
    assert.equal(row.motionReview.referencePeakFrame, 27);
    assert.equal(media['/component-previews/stage-to-color-collection-grid.mp4'].sha256, 'e4c78e5ab4eb56f299d0e9001fbb2cffa44bbeaed69a228f735aecaa56f0b0b8');
    assert.equal(media['/component-previews/stage-to-color-collection-grid.png'].sha256, 'b5cd158cfaca5e0583e76dd7593738c082d134ae92779022d98ffe98af04b7bc');
    assert.ok(row.motionReview.revisedMotionGap < 1.271);
    assert.equal(row.motionReview.previousMotionGap, 0.333);
    assert.equal(row.motionReview.comparedFrames, 242);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 242);
    assert.equal(row.motionReview.revisedMotionGap, 0.328);
    assert.equal(row.note, "Carry the revised instrument shading from the stage into the collection grid.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-panel-to-model-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.mp4'].sha256, '391583c9d8d5aa8bb156806f26181c1ac4c069a09fbbfe31188a3c21e367b092');
    assert.equal(media['/component-previews/preset-panel-to-model-turntable.png'].sha256, 'a4386f4265ab20d790ec780fd41276d0922d8e7a65c8525714a7889fdc81214e');
    assert.ok(row.motionReview.revisedMotionGap < 3.437);
    assert.equal(row.motionReview.previousMotionGap, 0.811);
    assert.equal(row.motionReview.comparedFrames, 226);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 226);
    assert.equal(row.motionReview.revisedMotionGap, 2.223);
    assert.equal(row.note, "Match the panel push before the cut and ease into the cabinet close-up with oversampled keys and smoother materials.");
  }
  {
    const row = reviews['ud4kM2WH3TU'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/preset-audition-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 7);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/preset-audition-strip.mp4'].sha256, '2f15f2d5103e78b1b1c032ce13190d55b0e4f339426f7123976c975fd23c96fa');
    assert.equal(media['/component-previews/preset-audition-strip.png'].sha256, 'e55539d5ca17ff3b2069f1056f5a5257e24ff017cee62a75841fc825ff638465');
    assert.ok(row.motionReview.revisedMotionGap < 2.369);
    assert.equal(row.motionReview.previousMotionGap, 0.948);
    assert.equal(row.motionReview.comparedFrames, 341);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 341);
    assert.equal(row.motionReview.revisedMotionGap, 0.825);
    assert.equal(row.note, "Follow the opening camera push, blend the lit panel backgrounds, and time the three editable captions independently.");
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('1IQUY2QXpjg keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['1IQUY2QXpjg'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '1IQUY2QXpjg');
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

test('verified previews use the reviewed encodes and film timing for orbital-beacon-handoff', () => {
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/orbital-beacon-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 84);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/orbital-beacon-handoff.mp4'].sha256, '035957c7a35e4eaecb9a5b6e94460030c828653411663646a1d6dc91cde59d5b');
    assert.equal(media['/component-previews/orbital-beacon-handoff.png'].sha256, 'da21880fb5ab54638a4ce2ec6ec93d58d79b013397ec92d330a2619da051298d');
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/version-panel-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 138);
    assert.equal(media['/component-previews/version-panel-comparison.mp4'].sha256, 'ad83b087c70932f0a61699f6148f7c06627c44c3c280b3a43471ebbfd7735af0');
    assert.equal(media['/component-previews/version-panel-comparison.png'].sha256, 'e34e1133239990149d796ee3427a9adb41da78180b2bb8d993b9b34925fd54b5');
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-layered-app/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 207);
    assert.equal(media['/component-previews/prompt-to-layered-app.mp4'].sha256, '9b258d27fb711780bd7196ee1c8ef778d5f2df07bfd33613a84c55e614d7ea4a');
    assert.equal(media['/component-previews/prompt-to-layered-app.png'].sha256, 'cfcb90a9c9958cb969b9f0dd1f7473c7ce3a01e521fcb0e38e7186a39ed23490');
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/testimonial-margin-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 5);
    assert.equal(media['/component-previews/testimonial-margin-wall.mp4'].sha256, 'c5483abf57b93409b3b273afe2b0cbaa8e8e74501d9fb6972e78004f5df22f37');
    assert.equal(media['/component-previews/testimonial-margin-wall.png'].sha256, '879dacf94374ed626d8af8d0686caccce2dee091f2ad5e359dd2ccdbef7f9c8f');
    assert.equal(row.note, "The type stays centered between moving panels. The neutral lettering responds to the selected background.");
  }
});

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
    assert.equal(media['/component-previews/orbital-beacon-handoff.mp4'].sha256, '6ce4c534f4e7b8b2120a568650b7ea427addd49b3e8dafaef72b5bd043931aed');
    assert.equal(media['/component-previews/orbital-beacon-handoff.png'].sha256, 'fd8f1f019fbb06dba604832d7944baa20ed71c1dba3745144e430ccce24450ed');
    assert.equal(row.motionReview.previousMotionGap, 2.683);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 2.432);
    assert.equal(row.note, "Kept the orbiting badge large through docking and added a soft pulse to the ring.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/version-panel-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 142);
    assert.equal(row.motionReview.referencePeakFrame, 138);
    assert.equal(media['/component-previews/version-panel-comparison.mp4'].sha256, 'a841fc94505c469d959a4ff9d13fd84ddd05e10d491962b7bc565c9ccbde66be');
    assert.equal(media['/component-previews/version-panel-comparison.png'].sha256, '4d9f702c317fc84c955507bc6d43e44a88606cdc67a8b09fffe65b2460165404');
    assert.equal(row.motionReview.previousMotionGap, 1.508);
    assert.equal(row.motionReview.comparedFrames, 148);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 148);
    assert.equal(row.motionReview.revisedMotionGap, 1.472);
    assert.equal(row.note, "Added an optional next panel, with the current result retained by default, and advanced the drop.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-layered-app/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 207);
    assert.equal(media['/component-previews/prompt-to-layered-app.mp4'].sha256, '2f964b80f2f701ced4d287137cef326c22d5350d2f0b3f2396dfa6ad5c8e18fe');
    assert.equal(media['/component-previews/prompt-to-layered-app.png'].sha256, '54a1c7660e599a27067b866366c5459375bf5181edd0dac0637a2eb89b119025');
    assert.equal(row.motionReview.previousMotionGap, 2.115);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 1.797);
    assert.equal(row.note, "Brought in the captions earlier at different sizes and separated layers before the phone lies flat.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/testimonial-margin-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 5);
    assert.equal(media['/component-previews/testimonial-margin-wall.mp4'].sha256, 'b6ae3de5c9d74169bcbdd19d0e5af1c898fcf5bf9e75ff503bb8bf303844fa23');
    assert.equal(media['/component-previews/testimonial-margin-wall.png'].sha256, '7922b88534028311b96e12c59802be885e4f58023f2e1806c40f0e3611f397e8');
    assert.equal(row.motionReview.previousMotionGap, 0.864);
    assert.equal(row.motionReview.comparedFrames, 100);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 100);
    assert.equal(row.motionReview.revisedMotionGap, 0.841);
    assert.equal(row.note, "Dimmed the departing stack and cleared it by frame six.");
  }
});

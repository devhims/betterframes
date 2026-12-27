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
    assert.equal(media['/component-previews/orbital-beacon-handoff.mp4'].sha256, 'db961bdf0d5f5615eedccee2fc2d5f299e90456b8518dbfda2079bba334f28c2');
    assert.equal(media['/component-previews/orbital-beacon-handoff.png'].sha256, '513d6f7b156847f5816428ccc00e7068b46c63f72fe7a4b14638ce3ff159c598');
    assert.equal(row.motionReview.previousMotionGap, 1.931);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 1.976);
    assert.equal(row.note, "Densified the points on the globe and adjusted the rings and spokes.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/version-panel-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 138);
    assert.equal(media['/component-previews/version-panel-comparison.mp4'].sha256, '2f66434147431d2b03ef7225df958cfda483f526713e52847a00725de7843b08');
    assert.equal(media['/component-previews/version-panel-comparison.png'].sha256, '481ba1d65978302ba3c1970043bc43cb7aa31c254108a4999650b56822b52dfa');
    assert.equal(row.motionReview.previousMotionGap, 1.276);
    assert.equal(row.motionReview.comparedFrames, 148);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 148);
    assert.equal(row.motionReview.revisedMotionGap, 1.295);
    assert.equal(row.note, "Added controls and keylines to the prompt and header areas.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-layered-app/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 207);
    assert.equal(media['/component-previews/prompt-to-layered-app.mp4'].sha256, 'aa2c33679df7493972aedfe6f3a1ad05d046b424c9077cc535c7a59183ab6faf');
    assert.equal(media['/component-previews/prompt-to-layered-app.png'].sha256, '98f2abb139ac71d30098dcf85e4318882a7e3abd95587ec42e25ff9e597c688d');
    assert.equal(row.motionReview.previousMotionGap, 1.778);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 1.778);
    assert.equal(row.note, "Added chart markers and values tied to the supplied data.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/testimonial-margin-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 5);
    assert.equal(media['/component-previews/testimonial-margin-wall.mp4'].sha256, '58d045d3b9ddc0374740d083ea3475ec2aa83b0cf864e3b9a14d341255a0561b');
    assert.equal(media['/component-previews/testimonial-margin-wall.png'].sha256, '99552b8c55f70dc1b833432b8cbdfa4a0dbfb641acdd50475ee4d4ce99667804');
    assert.equal(row.motionReview.previousMotionGap, 0.841);
    assert.equal(row.motionReview.comparedFrames, 100);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 100);
    assert.equal(row.motionReview.revisedMotionGap, 0.81);
    assert.equal(row.note, "Revealed the card details after the blank cards and widened the centre line.");
  }
});

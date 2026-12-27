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
    assert.equal(media['/component-previews/orbital-beacon-handoff.mp4'].sha256, '0334ebd29a3f10a893e6837a4d5a290fd3bc4701207aa0c86d802e4526ddc1a6');
    assert.equal(media['/component-previews/orbital-beacon-handoff.png'].sha256, 'fd8f1f019fbb06dba604832d7944baa20ed71c1dba3745144e430ccce24450ed');
    assert.equal(row.motionReview.previousMotionGap, 2.432);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 2.196);
    assert.equal(row.note, "Kept the feature tags in flight longer and matched the pulse to the chosen accent.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/version-panel-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 138);
    assert.equal(media['/component-previews/version-panel-comparison.mp4'].sha256, '07596e7d2dfc4ba5ce7b1fc3c685443636470ed744180762565d30f09a7d272b');
    assert.equal(media['/component-previews/version-panel-comparison.png'].sha256, 'db186d7774a0c28fa854e2699eea23edf40d2dcaaa2c2f0a8329b30e63249287');
    assert.equal(row.motionReview.previousMotionGap, 1.472);
    assert.equal(row.motionReview.comparedFrames, 148);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 148);
    assert.equal(row.motionReview.revisedMotionGap, 1.405);
    assert.equal(row.note, "Started the panel drop earlier and supplied a distinct third step with clearer selection marks.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-layered-app/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 13);
    assert.equal(row.motionReview.referencePeakFrame, 207);
    assert.equal(media['/component-previews/prompt-to-layered-app.mp4'].sha256, 'd60db7c22c3f1c8c0267db978149bc66867ded900fd72c10f1200a1733f893e7');
    assert.equal(media['/component-previews/prompt-to-layered-app.png'].sha256, '8ff671e7c09813f9987e0d3f2bf8114cfcd94377c068bd6469f91147ec8e4123');
    assert.equal(row.motionReview.previousMotionGap, 1.797);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 1.778);
    assert.equal(row.note, "Drew the chart sooner and moved the turn into the layer separation.");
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

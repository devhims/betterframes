import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('9DmebWQcBv0 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['9DmebWQcBv0'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '9DmebWQcBv0');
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'preview' in r && r.preview === '/components/flickering-letters-into-spaced-credit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 108);
    assert.equal(row.motionReview.referencePeakFrame, 65);
    assert.equal(media['/component-previews/flickering-letters-into-spaced-credit.mp4'].sha256, '31ca3f270641882b49e9ffd5d708fdb833e32821789cba28dad29449969d3091');
    assert.equal(media['/component-previews/flickering-letters-into-spaced-credit.png'].sha256, '575a579851e3c45f1326e60a65e0c31dbbe6933ffda2436fd04da96e5e35d76b');
  }
});

test('verified previews use the reviewed encodes and film timing for radial-filament-tunnel', () => {
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/radial-filament-tunnel/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 302);
    assert.equal(media['/component-previews/radial-filament-tunnel.mp4'].sha256, '7e4560595663a8de28ac3013df175579a53ec8d0a15ac27f7907b6485f06740d');
    assert.equal(media['/component-previews/radial-filament-tunnel.png'].sha256, 'ae0ca99172ba53b7435ea328ce31bc393ee20b08bb37cf4b106151f7863bb3f8');
    assert.equal(row.motionReview.previousMotionGap, 0.126);
    assert.equal(row.motionReview.comparedFrames, 475);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 591);
    assert.equal(row.motionReview.revisedMotionGap, 0.126);
    assert.equal(row.note, "Keep the original 475-frame opening and fade the rotating filaments back to black over the continuation.");
  }
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/replace-one-instrument-layer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 116);
    assert.equal(media['/component-previews/replace-one-instrument-layer.mp4'].sha256, '9efe6deee2d5a106a991f0ac24e6d6826cedbe8f897497455c8ae2cf20cf89e1');
    assert.equal(media['/component-previews/replace-one-instrument-layer.png'].sha256, '1503c5743a65e7f70f45a2d73c84dfe05dca72e5d1d44cd742a88cd8710978e5');
  }
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/orbit-timbre-pad/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 9);
    assert.equal(media['/component-previews/orbit-timbre-pad.mp4'].sha256, 'd72f35f22175ff6edda36db90f9fafa022aad687c0b9a5513e69a26fa229eb75');
    assert.equal(media['/component-previews/orbit-timbre-pad.png'].sha256, '90f1e2a6b0e670916364b08aa3dd88411fe50f9ddb75f93a489f6c305051c0b3');
  }
});

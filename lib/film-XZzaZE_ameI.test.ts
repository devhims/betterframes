import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('XZzaZE_ameI keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['XZzaZE_ameI'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'XZzaZE_ameI');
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
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/wallpaper-rail-through-phone/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 75);
    assert.equal(row.motionReview.referencePeakFrame, 101);
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.mp4'].sha256, 'dd60bc99dd7b63aebb58f8590787fc63e1fdd3bfadb0b03faf894028426b2177');
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.png'].sha256, '29e07a7df717ebc18677ef4a839635b28b48342baf73d6c79665ef5c911d42e3');
    assert.equal(row.motionReview.previousMotionGap, 2.46);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 2.509);
    assert.equal(row.note, "Foreshortened the phone on entry, exposed its edge and extended the wallpaper exit.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/weather-chip-to-forecast/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 91);
    assert.equal(row.motionReview.referencePeakFrame, 91);
    assert.equal(media['/component-previews/weather-chip-to-forecast.mp4'].sha256, '66b1b5814460b55ab70048d3452572c2cc1e81d111032670da775f92e2ad0ac8');
    assert.equal(media['/component-previews/weather-chip-to-forecast.png'].sha256, 'ae5a25ccde47163f0eedbdbd53507a3332eac6594d4f0d7847cea7563c2aa029');
    assert.equal(row.motionReview.previousMotionGap, 0.545);
    assert.equal(row.motionReview.comparedFrames, 105);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 105);
    assert.equal(row.motionReview.revisedMotionGap, 0.548);
    assert.equal(row.note, "Reversed the camera turn, cleared the range from the illustration and linked the artwork to rain.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/floating-answer-to-itinerary/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 222);
    assert.equal(row.motionReview.referencePeakFrame, 222);
    assert.equal(media['/component-previews/floating-answer-to-itinerary.mp4'].sha256, 'e17719b578338c6b683fe066198a73055fbaf8a49d92bed717a4c420f88c56ee');
    assert.equal(media['/component-previews/floating-answer-to-itinerary.png'].sha256, '5282d775bfad186cc7f630a3957d97afbed3f6fbb397e19f024c7f3e53d0aa0f');
    assert.equal(row.motionReview.previousMotionGap, 0.543);
    assert.equal(row.motionReview.comparedFrames, 286);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 286);
    assert.equal(row.motionReview.revisedMotionGap, 0.54);
    assert.equal(row.note, "Centered the follow-up question through the card lift.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/tab-list-grid-and-history/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 114);
    assert.equal(row.motionReview.referencePeakFrame, 114);
    assert.equal(media['/component-previews/tab-list-grid-and-history.mp4'].sha256, '1ce08cb68fb64f94adb177a1067522590870468ea936f4c879be3ff1d4316ec0');
    assert.equal(media['/component-previews/tab-list-grid-and-history.png'].sha256, 'abac9abd127f1b895babf5b78d9f6717203cb579e3e076da4ee0911a035566c6');
    assert.equal(row.motionReview.previousMotionGap, 0.906);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.928);
    assert.equal(row.note, "Filled the history sheet, covered the toolbar and shortened the switch to grid view.");
  }
});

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
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.mp4'].sha256, '91f597444c38035099f38040c74711bbb57d520b8d32ec83d4a6c1bf4166949b');
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.png'].sha256, '29e07a7df717ebc18677ef4a839635b28b48342baf73d6c79665ef5c911d42e3');
    assert.equal(row.motionReview.previousMotionGap, 2.821);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 2.46);
    assert.equal(row.note, "Angled the entering handset, revealed passing wallpaper through it and eased the side cards away.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/weather-chip-to-forecast/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 91);
    assert.equal(row.motionReview.referencePeakFrame, 91);
    assert.equal(media['/component-previews/weather-chip-to-forecast.mp4'].sha256, '3833e54c56e8283f711ceb179cee0bb50cc82f583f128c6c3e11eb6deaaec1e6');
    assert.equal(media['/component-previews/weather-chip-to-forecast.png'].sha256, '323150d3079675ad8257521b12a121a9351e23e8b58d5ad162cfd044ab332d6b');
    assert.equal(row.motionReview.previousMotionGap, 0.781);
    assert.equal(row.motionReview.comparedFrames, 105);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 105);
    assert.equal(row.motionReview.revisedMotionGap, 0.545);
    assert.equal(row.note, "Added a sheltered cat, puddles and longer rain, delayed the expansion and turned the handset later.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/floating-answer-to-itinerary/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 222);
    assert.equal(row.motionReview.referencePeakFrame, 222);
    assert.equal(media['/component-previews/floating-answer-to-itinerary.mp4'].sha256, '6741edc96d93fc46b3a6e158cdc78462de6faf90b98b81346468b60f14c463c2');
    assert.equal(media['/component-previews/floating-answer-to-itinerary.png'].sha256, '438e986bcea42a53a45807912455cc5df6de2e34176f4dbc69d90bc69537ff21');
    assert.equal(row.motionReview.previousMotionGap, 0.49);
    assert.equal(row.motionReview.comparedFrames, 286);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 286);
    assert.equal(row.motionReview.revisedMotionGap, 0.543);
    assert.equal(row.note, "Softened the phone behind the answer, sized the card to the reply and used a gradient outline.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/tab-list-grid-and-history/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 114);
    assert.equal(row.motionReview.referencePeakFrame, 114);
    assert.equal(media['/component-previews/tab-list-grid-and-history.mp4'].sha256, '05ecf0e572831a3128bae23bcfa6132acc0f005bb5ab72f7e1cd93bfebb64367');
    assert.equal(media['/component-previews/tab-list-grid-and-history.png'].sha256, 'abac9abd127f1b895babf5b78d9f6717203cb579e3e076da4ee0911a035566c6');
    assert.equal(row.motionReview.previousMotionGap, 0.87);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.906);
    assert.equal(row.note, "Removed the duplicate bar, centered the plus, spaced the icons and dissolved between complete tab layouts.");
  }
});

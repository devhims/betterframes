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
    assert.equal(row.motionReview.componentPeakFrame, 101);
    assert.equal(row.motionReview.referencePeakFrame, 101);
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.mp4'].sha256, '6c4a0bd5db1656ac4508f996984af2d7e090e326447e9e78d204f176883a15c1');
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.png'].sha256, '29e07a7df717ebc18677ef4a839635b28b48342baf73d6c79665ef5c911d42e3');
    assert.ok(row.motionReview.revisedMotionGap < 2.509);
    assert.equal(row.motionReview.previousMotionGap, 2.62);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 2.25);
    assert.equal(row.note, "Drew the moving wallpaper into the projected phone screen and brought icons in during the turn.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/weather-chip-to-forecast/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 91);
    assert.equal(row.motionReview.referencePeakFrame, 91);
    assert.equal(media['/component-previews/weather-chip-to-forecast.mp4'].sha256, '1d489fa5331fd58b4f0a8d034037f3de945b03b8d74d2e5c0bec8d8d4cc53498');
    assert.equal(media['/component-previews/weather-chip-to-forecast.png'].sha256, '5d15945580fff19f9d4299a89450bbebf37180966df2baee0bb3da16b784efd4');
    assert.ok(row.motionReview.revisedMotionGap < 0.548);
    assert.equal(row.motionReview.previousMotionGap, 0.558);
    assert.equal(row.motionReview.comparedFrames, 105);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 105);
    assert.equal(row.motionReview.revisedMotionGap, 0.496);
    assert.equal(row.note, "Retimed the forecast dissolve and handset tilt and shifted the foliage toward the right.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/floating-answer-to-itinerary/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 222);
    assert.equal(row.motionReview.referencePeakFrame, 222);
    assert.equal(media['/component-previews/floating-answer-to-itinerary.mp4'].sha256, 'f10a8889769cdb37cb711289009908da25a8d831d735ae2ed4ece9130f64d570');
    assert.equal(media['/component-previews/floating-answer-to-itinerary.png'].sha256, '7715bdae0cac94a5d2a5b144d88a22a48520ad29b0fdf5370972217827ee0fb2');
    assert.ok(row.motionReview.revisedMotionGap < 0.49);
    assert.equal(row.motionReview.previousMotionGap, 0.462);
    assert.equal(row.motionReview.comparedFrames, 286);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 286);
    assert.equal(row.motionReview.revisedMotionGap, 0.46);
    assert.equal(row.note, "Brought the keyboard in with the first darkening of the phone.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/tab-list-grid-and-history/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 114);
    assert.equal(row.motionReview.referencePeakFrame, 114);
    assert.equal(media['/component-previews/tab-list-grid-and-history.mp4'].sha256, 'd25bb27c78b46acf5787d8d209289fdcc64fe16a26c0f3fd12529458ac138b96');
    assert.equal(media['/component-previews/tab-list-grid-and-history.png'].sha256, 'abac9abd127f1b895babf5b78d9f6717203cb579e3e076da4ee0911a035566c6');
    assert.ok(row.motionReview.revisedMotionGap < 0.87);
    assert.equal(row.motionReview.previousMotionGap, 0.928);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.633);
    assert.equal(row.note, "Separated the list and grid labels, fitted the sheet to its rows and added perspective to the exit.");
  }
});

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
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.mp4'].sha256, '618065a6d334ae36f9fd00af555ae015a62d8c30fffae090fe5906e200770d53');
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.png'].sha256, '7b8b83b0df98cff7d073e8701c2299aa32354973221a13969303c682ddf651a7');
    assert.equal(row.note, "The rail tracks the phone wallpaper. A local shade behind the title and shortcuts preserves the image through the swipe.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/weather-chip-to-forecast/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 91);
    assert.equal(row.motionReview.referencePeakFrame, 91);
    assert.equal(media['/component-previews/weather-chip-to-forecast.mp4'].sha256, '68390fd6c5bf0b4df6ca566e3bd2e8715c608ae8cae13f26cec8b3d6f4dc1a8d');
    assert.equal(media['/component-previews/weather-chip-to-forecast.png'].sha256, 'c98878147f749222ae8f8905c4403de0baf71671d3cf30035f99d6fc4a55bc17');
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/floating-answer-to-itinerary/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 222);
    assert.equal(row.motionReview.referencePeakFrame, 222);
    assert.equal(media['/component-previews/floating-answer-to-itinerary.mp4'].sha256, 'b33c65a673dfe5adfaf36aa1da3d57104950fc9accdead6bf4167262af76b5ee');
    assert.equal(media['/component-previews/floating-answer-to-itinerary.png'].sha256, 'e2830845ba30dab6293b86ebf4755dc3c2f14958f4f9c881f45eaa85692c362a');
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/tab-list-grid-and-history/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 114);
    assert.equal(row.motionReview.referencePeakFrame, 114);
    assert.equal(media['/component-previews/tab-list-grid-and-history.mp4'].sha256, 'c77bf82d3869f178f5230ca8f502b1ae3959f32189583c390bf5c10c102e916d');
    assert.equal(media['/component-previews/tab-list-grid-and-history.png'].sha256, '424453f557a15e51e3f7897482cba835c08f38b7dee21404fadc2474671d90df');
  }
});

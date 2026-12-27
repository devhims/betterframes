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
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.mp4'].sha256, '09da0bb2cf7c790167f164434dcfe936b387e2f412152215eb4f88f638732b41');
    assert.equal(media['/component-previews/wallpaper-rail-through-phone.png'].sha256, 'c485adad513c65678253d21c62efc1c9ee456d0a1a551a2dc162ec53fe88ce3f');
    assert.ok(row.motionReview.revisedMotionGap < 2.509);
    assert.equal(row.motionReview.previousMotionGap, 2.25);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 2.24);
    assert.equal(row.note, "Narrowed the edge during rotation and kept shortcut icons visible at entry.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/weather-chip-to-forecast/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 91);
    assert.equal(row.motionReview.referencePeakFrame, 91);
    assert.equal(media['/component-previews/weather-chip-to-forecast.mp4'].sha256, 'bf10ff0508e26002d0e7fce66ad265cdd4c1c2f9bebdf352f04331a3f9914002');
    assert.equal(media['/component-previews/weather-chip-to-forecast.png'].sha256, 'c5e75bd022f375bf86e0473af5b770e7529de8991b8cb8e738e555eacbcb2cc2');
    assert.ok(row.motionReview.revisedMotionGap < 0.548);
    assert.equal(row.motionReview.previousMotionGap, 0.496);
    assert.equal(row.motionReview.comparedFrames, 105);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 105);
    assert.equal(row.motionReview.revisedMotionGap, 0.523);
    assert.equal(row.note, "Redrew the illustration, moved the ring behind the weather text and reserved more space beside the character.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/floating-answer-to-itinerary/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 222);
    assert.equal(row.motionReview.referencePeakFrame, 222);
    assert.equal(media['/component-previews/floating-answer-to-itinerary.mp4'].sha256, 'b0a48b4087e0d7bff1388cde0e352a107b15690fb286d1a573d7f7c0c49a8905');
    assert.equal(media['/component-previews/floating-answer-to-itinerary.png'].sha256, 'd3861a09d6c5eca7a9488fedf62b79666bbf3dc7a9c6355fc3e67be54d407a33');
    assert.ok(row.motionReview.revisedMotionGap < 0.49);
    assert.equal(row.motionReview.previousMotionGap, 0.46);
    assert.equal(row.motionReview.comparedFrames, 286);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 286);
    assert.equal(row.motionReview.revisedMotionGap, 0.448);
    assert.equal(row.note, "Removed the duplicate toolbar and scaled the keyboard with the handset.");
  }
  {
    const row = reviews['XZzaZE_ameI'].segments.find(r => 'preview' in r && r.preview === '/components/tab-list-grid-and-history/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 114);
    assert.equal(row.motionReview.referencePeakFrame, 114);
    assert.equal(media['/component-previews/tab-list-grid-and-history.mp4'].sha256, '38de1ad7e1bfbf7a2fbe48f40696dc0891ad2cd224d8b6eef9811c1156411d14');
    assert.equal(media['/component-previews/tab-list-grid-and-history.png'].sha256, '572bf4efc822e8642f51e1271ff6a7645bfdfb5d8cfef44df4109445362de8cb');
    assert.ok(row.motionReview.revisedMotionGap < 0.87);
    assert.equal(row.motionReview.previousMotionGap, 0.633);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.619);
    assert.equal(row.note, "Revised the phone surfaces and the reflected light during the turn.");
  }
});

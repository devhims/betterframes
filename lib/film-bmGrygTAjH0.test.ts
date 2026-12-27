import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('bmGrygTAjH0 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['bmGrygTAjH0'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'bmGrygTAjH0');
  assert.equal(candidates.length, 5);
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

test('verified previews use the reviewed encodes and film timing for lifted-glass-toolbar', () => {
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/lifted-glass-toolbar/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 3);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/lifted-glass-toolbar.mp4'].sha256, '88e15247c1124dcd29ed0d6ed6b58f0302b4a230352f7ca25c45a9a6a0b50003');
    assert.equal(media['/component-previews/lifted-glass-toolbar.png'].sha256, 'dc5bef0f9e29fcad0efdfe39783a940f1cf8d07aa4b840189975fd8921cc115d');
    assert.ok(row.motionReview.revisedMotionGap < 0.724);
    assert.equal(row.motionReview.previousMotionGap, 0.571);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.545);
    assert.equal(row.note, "Revised the glass projection, icon landing and rim shading. Custom glass can now supply its own light color.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/pearlescent-focus-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/pearlescent-focus-field.mp4'].sha256, '32b41603309a1f6cb04af201e16dad3807876bc0a2d052dc4d9712daee711554');
    assert.equal(media['/component-previews/pearlescent-focus-field.png'].sha256, 'a8282bb166c8bd4655e3b4d2f8eb42be9f078a4b105184324a7655a89f4c7b68');
    assert.ok(row.motionReview.revisedMotionGap < 0.416);
    assert.ok(row.motionReview.revisedMotionGap < 0.141);
    assert.equal(row.motionReview.previousMotionGap, 0.112);
    assert.equal(row.motionReview.comparedFrames, 231);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 304);
    assert.equal(row.motionReview.revisedMotionGap, 0.107);
    assert.equal(row.note, "Added a moving rim highlight and corrected the angular calculation in the CPU renderer.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/focus-deck-to-mini-player/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 68);
    assert.equal(row.motionReview.referencePeakFrame, 68);
    assert.equal(media['/component-previews/focus-deck-to-mini-player.mp4'].sha256, 'e3974f2897d69269dba6b717f49c2cb8b4149e343c1bac66f41cde2db855a3fa');
    assert.equal(media['/component-previews/focus-deck-to-mini-player.png'].sha256, 'b56b829d342c00c9272050ad65dc61286151e7a1453e0b9d821624b4e220e8ce');
    assert.equal(row.motionReview.previousMotionGap, 0.327);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 0.313);
    assert.equal(row.note, "Adjusted the deck refraction and narrowed the leading edge of the highlight.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/distributed-ripple-backdrop/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/distributed-ripple-backdrop.mp4'].sha256, 'b3b9d28a05ca6a3a8e9a4b83cc642e04b8a8aef1e31ea6df1364e379f58f1d2f');
    assert.equal(media['/component-previews/distributed-ripple-backdrop.png'].sha256, 'f327c6af0f2e2b15a8fb5e2bf45c6e5fb28b7bb1f4cf712c01fe4229f67cb0ea');
    assert.ok(row.motionReview.revisedMotionGap < 0.285);
    assert.ok(row.motionReview.revisedMotionGap < 0.157);
    assert.equal(row.motionReview.previousMotionGap, 0.094);
    assert.equal(row.motionReview.comparedFrames, 96);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 120);
    assert.equal(row.motionReview.revisedMotionGap, 0.082);
    assert.equal(row.note, "Added a second soft rim layer and adjusted the spacing and fade of the inner rings.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/exercise-picker-to-paced-arcs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.mp4'].sha256, 'a8c24da526a8b7071ad4f8aaf32064566cd998f6e566996c82b43e65c826f187');
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.png'].sha256, '0dd834d623120eb9fc617caeab64516189e846036709eac850efd61e6ae9cfaf');
    assert.ok(row.motionReview.revisedMotionGap < 0.522);
    assert.equal(row.motionReview.previousMotionGap, 0.408);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.416);
    assert.equal(row.note, "Removed the disc behind the breathing cue and gave the glass a layered edge reflection.");
  }
});

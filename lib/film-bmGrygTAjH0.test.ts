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
    assert.equal(media['/component-previews/lifted-glass-toolbar.mp4'].sha256, 'f59336c67b36789117628cdd7c9703bdb2c5a795022f6e1dee9e60a91b416f9c');
    assert.equal(media['/component-previews/lifted-glass-toolbar.png'].sha256, '871d1e53b745eed609a6534a0bb67a448f318f1793b2338a74cea2234167c5de');
    assert.equal(row.motionReview.previousMotionGap, 0.724);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.747);
    assert.equal(row.note, "Raised the selected disc from below the icon and held it through the cut.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/pearlescent-focus-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/pearlescent-focus-field.mp4'].sha256, 'b5ae6a5ab54bbc5609e28b3cce8a34f52543ae6085944ce32f7fc191fe4742c7');
    assert.equal(media['/component-previews/pearlescent-focus-field.png'].sha256, 'eb45eb5c862e1afa0b444b7377cba9b4f569d2d83b20a8f6c279ce8381b58945');
    assert.ok(row.motionReview.revisedMotionGap < 0.416);
    assert.ok(row.motionReview.revisedMotionGap < 0.141);
    assert.equal(row.motionReview.previousMotionGap, 0.199);
    assert.equal(row.motionReview.comparedFrames, 231);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 304);
    assert.equal(row.motionReview.revisedMotionGap, 0.112);
    assert.equal(row.note, "Moved the cool light down through the opening before the cut to the pearl.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/focus-deck-to-mini-player/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 68);
    assert.equal(row.motionReview.referencePeakFrame, 68);
    assert.equal(media['/component-previews/focus-deck-to-mini-player.mp4'].sha256, 'f0d8a838eafe94b51b0898bd83a9b60a31b5e218664d1d9912a0ca76a220c604');
    assert.equal(media['/component-previews/focus-deck-to-mini-player.png'].sha256, '7314406d8072738f92b14f090b5f801e40ef1a9db5a88bc737e8518cde3c2dd1');
    assert.equal(row.motionReview.previousMotionGap, 0.373);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 0.327);
    assert.equal(row.note, "Enlarged the opening orb, removed the jump behind the player and increased the icon contrast.");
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
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.mp4'].sha256, 'f67cf676dcf0aa3ef14c3d66d54dfd9a3151f62703c67b20f319c1a88725cad6');
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.png'].sha256, '2f70a29a54b9f87df58abc2382ed5dbc28a0a56c0e2c4402f55857b4f26f1157');
    assert.ok(row.motionReview.revisedMotionGap < 0.522);
    assert.equal(row.motionReview.previousMotionGap, 0.529);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.459);
    assert.equal(row.note, "Cleared each breathing instruction before the next appears and brought in the rings one at a time.");
  }
});

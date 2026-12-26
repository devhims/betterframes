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
    assert.equal(media['/component-previews/lifted-glass-toolbar.mp4'].sha256, 'dc0f551a1bb8eb36bc1f2df93fbcc4dad280485a264882545150f02117338500');
    assert.equal(media['/component-previews/lifted-glass-toolbar.png'].sha256, '478726b3b8b907247e702e159fbf2d143fca8cea6c09a0e8ac5bcd69cc91c73d');
    assert.equal(row.motionReview.previousMotionGap, 0.774);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.772);
    assert.equal(row.note, "Reframed the glass slab and adjusted its tint, projected angle and selected button height.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/pearlescent-focus-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/pearlescent-focus-field.mp4'].sha256, '00953a30bad42172c51244b7db268491f387df12c502a7de07098e1ed4ccef99');
    assert.equal(media['/component-previews/pearlescent-focus-field.png'].sha256, 'a4a0d16b1325e34ecce06f310d5924257d757dd2b8ada8547509689154b6b864');
    assert.ok(row.motionReview.revisedMotionGap < 0.416);
    assert.equal(row.motionReview.previousMotionGap, 0.141);
    assert.equal(row.motionReview.comparedFrames, 231);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 304);
    assert.equal(row.motionReview.revisedMotionGap, 0.141);
    assert.equal(row.note, "Adjusted the field palette and the moving edge highlights. Checked the return to the opening plate in both palettes.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/focus-deck-to-mini-player/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 68);
    assert.equal(media['/component-previews/focus-deck-to-mini-player.mp4'].sha256, '7b5ea1adb33aaad2219befc82d1703e3f2b0d448bdb99de26a146d72a485746f');
    assert.equal(media['/component-previews/focus-deck-to-mini-player.png'].sha256, '38af3273681c025da9d3c26884043fd8713eb5accb886b957ed379c93c29c0c0');
    assert.equal(row.motionReview.previousMotionGap, 0.384);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 0.38);
    assert.equal(row.note, "Adjusted the card tilt and deck position and retimed the handoff to the mini player.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/distributed-ripple-backdrop/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/distributed-ripple-backdrop.mp4'].sha256, '3b7bb237ac0a82b69bc9af7b6904907151e2cd119630ebc2494c2835bb0c30b7');
    assert.equal(media['/component-previews/distributed-ripple-backdrop.png'].sha256, '0833dd941450c745322020e4a9d1603b1a97e84e6909bf322c5d8f4dc4d696e8');
    assert.ok(row.motionReview.revisedMotionGap < 0.285);
    assert.ok(row.motionReview.revisedMotionGap < 0.157);
    assert.equal(row.motionReview.previousMotionGap, 0.099);
    assert.equal(row.motionReview.comparedFrames, 96);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 120);
    assert.equal(row.motionReview.revisedMotionGap, 0.094);
    assert.equal(row.note, "Rebalanced the moving highlights and tightened ripple spacing. Both palettes complete the loop.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/exercise-picker-to-paced-arcs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 42);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.mp4'].sha256, 'e940d2eafe0d206bd36b80bfcf52e64e74204849d06c156cb614db706e5fc23e');
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.png'].sha256, '37ddf7e834874603fa6b558e6b6e5df156983871f06cea91c7c400912d8af972');
    assert.equal(row.motionReview.previousMotionGap, 0.549);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.522);
    assert.equal(row.note, "Retimed the picker entrance, then adjusted the arc radius, highlights and label halo as the lens moves.");
  }
});

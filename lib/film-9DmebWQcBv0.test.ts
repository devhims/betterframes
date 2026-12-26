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
    assert.equal(media['/component-previews/flickering-letters-into-spaced-credit.mp4'].sha256, 'e63678a52600986f18b9b3f3ca96279c07a39a00dda65025ce49459d7e7172da');
    assert.equal(media['/component-previews/flickering-letters-into-spaced-credit.png'].sha256, 'fecf874790b79ca944b3616a591a305267f99cad65658365a27281617836e559');
    assert.equal(row.motionReview.previousMotionGap, 0.132);
    assert.equal(row.motionReview.comparedFrames, 152);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 152);
    assert.equal(row.motionReview.revisedMotionGap, 0.132);
    assert.equal(row.note, "Watch the first flickering letters at frame 19 and the gaps resolving near frame 61.");
  }
});

test('verified previews use the reviewed encodes and film timing for radial-filament-tunnel', () => {
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/radial-filament-tunnel/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 302);
    assert.equal(media['/component-previews/radial-filament-tunnel.mp4'].sha256, '80df6d67e4ddf8dc1d28b5d3b0a3c75a6a724c81281a2e0ad8967351923b4873');
    assert.equal(media['/component-previews/radial-filament-tunnel.png'].sha256, 'a878802fdd6ad933fbbd9bb35918a07003abd5d7466d56f81a86d849d6430699');
    assert.equal(row.motionReview.previousMotionGap, 0.126);
    assert.equal(row.motionReview.comparedFrames, 475);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 591);
    assert.equal(row.motionReview.revisedMotionGap, 0.107);
    assert.equal(row.note, "Brighter, sparser streaks surround the dark centre. The left light enters late and the film interval continues into a closing fade.");
  }
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/replace-one-instrument-layer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 116);
    assert.equal(media['/component-previews/replace-one-instrument-layer.mp4'].sha256, 'f240df6026aaf1de5a157cc5d066a287f919fc18efde6277ad1c931ecfa377a4');
    assert.equal(media['/component-previews/replace-one-instrument-layer.png'].sha256, '5dee953d59340ff25afdf6544b3a5562a54e644b9a4ce14a43106a4e7a9a5368');
    assert.equal(row.motionReview.previousMotionGap, 0.128);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 0.096);
    assert.equal(row.note, "The pointer reaches the chosen cell at frame 30. Its highlight persists until the title cut.");
  }
  {
    const row = reviews['9DmebWQcBv0'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/orbit-timbre-pad/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 9);
    assert.equal(media['/component-previews/orbit-timbre-pad.mp4'].sha256, '5ab3ad32188f71956a76dc2c5e7e88a67cec047aabfb9d9914fce5ff01ce3e09');
    assert.equal(media['/component-previews/orbit-timbre-pad.png'].sha256, 'a06111e54c1f619052b94bf61f3a622f8a4c12760ba5f2e9b8c112f4ae7d6675');
    assert.equal(row.motionReview.previousMotionGap, 0.562);
    assert.equal(row.motionReview.comparedFrames, 130);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 130);
    assert.equal(row.motionReview.revisedMotionGap, 0.611);
    assert.equal(row.note, "The tilted pad now grows a connected, porous glow around a bright lower stem. It responds to the handle path and stays visible with a different accent. The opening title has wider tracking.");
  }
});

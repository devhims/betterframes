import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('aYoWAJz8LFw keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['aYoWAJz8LFw'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'aYoWAJz8LFw');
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

test('verified previews use the reviewed encodes and film timing for photo-swarm-to-falling-slivers', () => {
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/photo-swarm-to-falling-slivers/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 120);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/photo-swarm-to-falling-slivers.mp4'].sha256, '77edf0bcd8add6ed317a61ad7f1677171a08b17f4cecc3c89d0f0b6c81565462');
    assert.equal(media['/component-previews/photo-swarm-to-falling-slivers.png'].sha256, 'f2584a63f7eb7957179bfbc1961a295f47918ee5181544c3608e14f61bb6d0c1');
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/instrument-digits-to-live-readings/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 28);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/instrument-digits-to-live-readings.mp4'].sha256, '50755bbb2f3586aaae29514812aafb7b2051daec5b3702e4b6578519fecaf027');
    assert.equal(media['/component-previews/instrument-digits-to-live-readings.png'].sha256, '4fb82fc8affe7c6641033106ca5b808df85984f607f123df289810aa65e5a035');
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/widget-layers-to-device-face/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 29);
    assert.equal(media['/component-previews/widget-layers-to-device-face.mp4'].sha256, '6fe512ae570987b1c26b3ebc491fb5b4ed5569c9e538785ce2c15441dd98381f');
    assert.equal(media['/component-previews/widget-layers-to-device-face.png'].sha256, 'fb5b53541ffd670cccc556f14508b0b3aab1860bc9345272ba285922d0f008b9');
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/pastel-contour-wash/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 25);
    assert.equal(row.motionReview.referencePeakFrame, 318);
    assert.equal(media['/component-previews/pastel-contour-wash.mp4'].sha256, '86a717794f8e4792ad6a45061dd878fe3ba321436590d87b992af8f3c9c4a1f1');
    assert.equal(media['/component-previews/pastel-contour-wash.png'].sha256, 'bbb872350a833e2679dbf76f86ed89a7a2791c7160784c955ff669361c078463');
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/spoken-fragments-to-clean-note/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 135);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/spoken-fragments-to-clean-note.mp4'].sha256, 'a7d79f74857e18c30b781b775b5949b08ac4ac3a366b9dfe6755ceac3356e223');
    assert.equal(media['/component-previews/spoken-fragments-to-clean-note.png'].sha256, '2900fa52d07efe6ff4f9908764c96a7297a5bd2cbd552415a3479bd78e1cc279');
  }
});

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
    assert.equal(row.motionReview.componentPeakFrame, 101);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/photo-swarm-to-falling-slivers.mp4'].sha256, 'd7d2b83d76e38bc3290867075cb613a5976be1290ffd8259ee83d350f5690799');
    assert.equal(media['/component-previews/photo-swarm-to-falling-slivers.png'].sha256, 'b9169b00381d87e6f58bf3407395b2287a7d3a0876026b13bf3ed11aff1dd80d');
    assert.equal(row.motionReview.previousMotionGap, 24.399);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 11.089);
    assert.equal(row.note, "The repeated phrase fills the frame. Photo pixels and print borders stretch together as the field breaks into falling slices.");
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/instrument-digits-to-live-readings/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 96);
    assert.equal(row.motionReview.referencePeakFrame, 28);
    assert.equal(media['/component-previews/instrument-digits-to-live-readings.mp4'].sha256, 'c8be3811eed3eac267d0f1061994d3f2841cb8d0ddc44dead1fb7f802805ff83');
    assert.equal(media['/component-previews/instrument-digits-to-live-readings.png'].sha256, '3ebe6cc45485da8f4e42065129315a6f6e3c1bc14f9951228f462def3b24ee0d');
    assert.equal(row.motionReview.previousMotionGap, 0.579);
    assert.equal(row.motionReview.comparedFrames, 218);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 218);
    assert.equal(row.motionReview.revisedMotionGap, 0.586);
    assert.equal(row.note, "Digits clear before the ground cuts at frame 96. Individual readings cycle through editable updates.");
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/widget-layers-to-device-face/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 29);
    assert.equal(row.motionReview.referencePeakFrame, 29);
    assert.equal(media['/component-previews/widget-layers-to-device-face.mp4'].sha256, '61ef5a91ec0cf5148174993498530087c7ab3a0c1e27e6a1ac46d8480a4a589d');
    assert.equal(media['/component-previews/widget-layers-to-device-face.png'].sha256, '5fb3e982f8a0b791617bbbeef2dd338f1c740a9b84f420a3426ad8861e6509c6');
    assert.equal(row.motionReview.previousMotionGap, 1.331);
    assert.equal(row.motionReview.comparedFrames, 194);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 194);
    assert.equal(row.motionReview.revisedMotionGap, 1.19);
    assert.equal(row.note, "The title travels with the photo. Outlined layers separate before folding back into the device.");
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/pastel-contour-wash/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 100);
    assert.equal(row.motionReview.referencePeakFrame, 318);
    assert.equal(media['/component-previews/pastel-contour-wash.mp4'].sha256, '1966a2fa1b203287d8df219f57fb43d2cf8ab959703087a6256ed01110a5c168');
    assert.equal(media['/component-previews/pastel-contour-wash.png'].sha256, '837fafa7eaa52b3a6f3fbc51bc53010e1b24d10182d5da33234300627cb8c3f3');
    assert.equal(row.motionReview.previousMotionGap, 1.888);
    assert.equal(row.motionReview.comparedFrames, 484);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 484);
    assert.equal(row.motionReview.revisedMotionGap, 1.824);
    assert.equal(row.note, "A blue and copper marble stage gives way to travelling contours. Inspect the two faster moves and the return to blue.");
  }
  {
    const row = reviews['aYoWAJz8LFw'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/spoken-fragments-to-clean-note/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 132);
    assert.equal(row.motionReview.referencePeakFrame, 134);
    assert.equal(media['/component-previews/spoken-fragments-to-clean-note.mp4'].sha256, '613f7d13474ca24a8ca8500ba65625a007232c4087eba4d156e5e25fda21784f');
    assert.equal(media['/component-previews/spoken-fragments-to-clean-note.png'].sha256, 'b200a7cb62b0f46039a37ad6e3774c26cb7c528c09f7a76c1c55b094e3710ea3');
    assert.equal(row.motionReview.previousMotionGap, 0.277);
    assert.equal(row.motionReview.comparedFrames, 152);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 152);
    assert.equal(row.motionReview.revisedMotionGap, 0.468);
    assert.equal(row.note, "Fragments type and rise, then the finished note wipes in from the right and the keyboard slides away.");
  }
});

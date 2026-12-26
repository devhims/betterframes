import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('X8W-S5STszE keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['X8W-S5STszE'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'X8W-S5STszE');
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'preview' in r && r.preview === '/components/stepped-tint-tile-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/stepped-tint-tile-field.mp4'].sha256, '3fa0b1024d0d4f5cacee1c78dc67ddfb094f086a72589b11732ec0824933f6ec');
    assert.equal(media['/component-previews/stepped-tint-tile-field.png'].sha256, 'c7018d294a92934053651e77372b29be39cb14c792ce6a10fa650b0d0621c7fc');
  }
});

test('verified previews use the reviewed encodes and film timing for orbiting-asset-cloud-dispersal', () => {
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/orbiting-asset-cloud-dispersal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 36);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/orbiting-asset-cloud-dispersal.mp4'].sha256, 'e6d043e68025e690f54854a46bb0d17a558968bd35731d9c91c8dd47c2994641');
    assert.equal(media['/component-previews/orbiting-asset-cloud-dispersal.png'].sha256, '8201ea1c5652b820cae50a7be0bdaf25ebfcf5c880a3261e37963ca0a6e6d2b9');
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/contact-strip-to-concept-ring/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 116);
    assert.equal(row.motionReview.referencePeakFrame, 116);
    assert.equal(media['/component-previews/contact-strip-to-concept-ring.mp4'].sha256, '8cca3b810fac3e9b9782d5d8bf2335d234a71d463e5c86e70d48cbeb3a898e45');
    assert.equal(media['/component-previews/contact-strip-to-concept-ring.png'].sha256, 'def20d46662d6d5e9ed6f973a5bb3bd78a53991edd960e1655de401d1ed3ce1c');
    assert.equal(row.note, "The strip expands into a ring and brightens on frame 116. The title color adapts as the selected model moves forward.");
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/clay-to-painted-turntable/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/clay-to-painted-turntable.mp4'].sha256, '1c6863c8719fbd2dac524ad454fa96e71e790c7b844f2b06202af13f042b56cf');
    assert.equal(media['/component-previews/clay-to-painted-turntable.png'].sha256, '6641f8e8e00a91d51560cadc84df69b69e9af0efc5aedcdcce7dac8ddac2d1a1');
    assert.equal(row.note, "The spinner blends into the pink turntable. Caption contrast adjusts to the edited background and the model keeps its position through the material change.");
  }
  {
    const row = reviews['X8W-S5STszE'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/model-pullback-to-world-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 209);
    assert.equal(media['/component-previews/model-pullback-to-world-title.mp4'].sha256, '117433750527a3e030fcb4e247d443318646249552699f628b1b7d937a3179ce');
    assert.equal(media['/component-previews/model-pullback-to-world-title.png'].sha256, '722ea1a06144fca569a8b573b619976db650b0c36e1163dadc3362bf1ee01ea3');
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('vK-hX1ScTUs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['vK-hX1ScTUs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'vK-hX1ScTUs');
  assert.equal(candidates.length, 6);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/branching-storyboard-pullback/' && m.revisedMotionGap === 3.478));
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
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'preview' in r && r.preview === '/components/gathered-particle-shell/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 107);
    assert.equal(row.motionReview.referencePeakFrame, 107);
    assert.equal(media['/component-previews/gathered-particle-shell.mp4'].sha256, 'c506c8fbac9b4150c2fea7991f4c98a40f6526425d84d745c2a80e8c1c49d119');
    assert.equal(media['/component-previews/gathered-particle-shell.png'].sha256, 'ce8fb0ff0372e8cc064abbe0adba5e699c480236b9285d592ed57087a7d817db');
    assert.equal(row.motionReview.previousMotionGap, 0.316);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 0.583);
    assert.equal(row.note, "The gathering continues towards frame 45. Larger particles follow the rim as the shell turns.");
  }
});

test('verified previews use the reviewed encodes and film timing for reference-cards-into-generation-node', () => {
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/reference-cards-into-generation-node/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 57);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/reference-cards-into-generation-node.mp4'].sha256, 'ebdfecb73aed51bdf79621c3cfa22ab990c8f1f74d60ab32a2325a622d8a67cd');
    assert.equal(media['/component-previews/reference-cards-into-generation-node.png'].sha256, '107ca6fa3f0d1a49eb1c5417f3e93f91cb825c1fabb44c49e778b588c6adb9a0');
    assert.equal(row.motionReview.previousMotionGap, 0.972);
    assert.equal(row.motionReview.comparedFrames, 101);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 101);
    assert.equal(row.motionReview.revisedMotionGap, 1.363);
    assert.equal(row.note, "The wires arrive first. A blank node grows, gains fields and an action, then highlights the selected model.");
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/shared-prompt-to-paired-variants/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 25);
    assert.equal(row.motionReview.referencePeakFrame, 51);
    assert.equal(media['/component-previews/shared-prompt-to-paired-variants.mp4'].sha256, '4d4e3aa68f1017b109dd781e860622d4a1517bd7a4cb08d533f0d5866cedab08');
    assert.equal(media['/component-previews/shared-prompt-to-paired-variants.png'].sha256, '6fee37f10f00e9a1ed261bdf2ab7c9349c3b0722784c2c6655b6025884c70167');
    assert.equal(row.motionReview.previousMotionGap, 1.458);
    assert.equal(row.motionReview.comparedFrames, 76);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 76);
    assert.equal(row.motionReview.revisedMotionGap, 1.579);
    assert.equal(row.note, "Outputs open on two branches. The prompt pans off the left, with room above and below both results. A wire extends from the first result and the pointer approaches its add button.");
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/branching-storyboard-pullback/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 66);
    assert.equal(row.motionReview.referencePeakFrame, 64);
    assert.equal(media['/component-previews/branching-storyboard-pullback.mp4'].sha256, '710ea37bcb8073e4dab6d3a116ca3274bc82ac26c2a55f037390db9612732b8a');
    assert.equal(media['/component-previews/branching-storyboard-pullback.png'].sha256, 'ea3e557958cf3490f7d595a107c3003e3f386752edc681f17c1ea523b490d797');
    assert.equal(row.motionReview.previousMotionGap, 3.478);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 0.742);
    assert.equal(row.note, "Retimed the storyboard columns, reduced the card brightness and brought the final branches together at a rotating ring of dots. The shade and ring color are editable.");
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/shared-effect-across-client-workspaces/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 81);
    assert.equal(row.motionReview.referencePeakFrame, 81);
    assert.equal(media['/component-previews/shared-effect-across-client-workspaces.mp4'].sha256, '8d3637c8808ab87f7c903f5482400a74838e3f1c4b6c847578afa772f560dd4c');
    assert.equal(media['/component-previews/shared-effect-across-client-workspaces.png'].sha256, 'b2a25f6d52113d0d65ec646df20cf5ab79ee3a11df77b4821d2cd1ae52ad64a8');
    assert.equal(row.motionReview.previousMotionGap, 3.049);
    assert.equal(row.motionReview.comparedFrames, 92);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 92);
    assert.equal(row.motionReview.revisedMotionGap, 2.456);
    assert.equal(row.note, "Only the result pane changes at frame 25. Each later cut presents the same effect in a different workspace.");
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/client-workspaces-to-mosaic/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 11);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/client-workspaces-to-mosaic.mp4'].sha256, 'd729f2d25fb074e92a74405b5fb519ebbd7b27a7150f737b554aa91d41095af2');
    assert.equal(media['/component-previews/client-workspaces-to-mosaic.png'].sha256, '8c86bbddb783b93130964348d9297a387f1c81d938b50a806f07c1f7fa7357b8');
    assert.equal(row.motionReview.previousMotionGap, 3.539);
    assert.equal(row.motionReview.comparedFrames, 35);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 35);
    assert.equal(row.motionReview.revisedMotionGap, 4.103);
    assert.equal(row.note, "The centre workspace changes twice while the surrounding windows retain their contents.");
  }
});

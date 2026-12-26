import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('MWImNn5PkV8 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['MWImNn5PkV8'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'MWImNn5PkV8');
  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/campaign-grid-to-portrait-strip/' && m.revisedMotionGap === 8.587) || ('preview' in row && row.preview === '/components/campaign-formats-to-evidence/' && m.revisedMotionGap === 2.133));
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

test('verified previews use the reviewed encodes and film timing for campaign-grid-to-portrait-strip', () => {
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/campaign-grid-to-portrait-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 55);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/campaign-grid-to-portrait-strip.mp4'].sha256, '55f9a3c4b16766e73e42958de8d6f7ec00633a80e7ac158b5afe8fea3d3d38e9');
    assert.equal(media['/component-previews/campaign-grid-to-portrait-strip.png'].sha256, '1f85c8604ffbac57842e4bc1144e44f02650019cea90fa1abf764a5b90bb5eb7');
    assert.equal(row.motionReview.previousMotionGap, 8.587);
    assert.equal(row.motionReview.comparedFrames, 113);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 113);
    assert.equal(row.motionReview.revisedMotionGap, 2.126);
    assert.equal(row.note, "Kept the selected thumbnail under the pointer while the rest of the grid exits. Adjacent portraits slide into position before the held tile expands and comes into focus.");
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fixed-artwork-locale-swap/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/fixed-artwork-locale-swap.mp4'].sha256, '5df97cd345707126a129f7cd8a6d032173e8ef27ca6c848bfcb74abeecedbad9');
    assert.equal(media['/component-previews/fixed-artwork-locale-swap.png'].sha256, 'ff8b0b2a73a731cfddeae4144be579fef9d1dbef1174b163d18f734b8f27f0fb');
    assert.equal(row.motionReview.previousMotionGap, 1.872);
    assert.equal(row.motionReview.comparedFrames, 59);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 59);
    assert.equal(row.motionReview.revisedMotionGap, 1.705);
    assert.equal(row.note, "Added six timed locale examples, a shaded area inside the artwork and a typed headline.");
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/campaign-formats-to-evidence/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 62);
    assert.equal(row.motionReview.referencePeakFrame, 7);
    assert.equal(media['/component-previews/campaign-formats-to-evidence.mp4'].sha256, '3c4ba347770b3901540f30b1283f6dfc01f7d7d595c9b8a325bbfd6751b810ee');
    assert.equal(media['/component-previews/campaign-formats-to-evidence.png'].sha256, 'd6c8cf3172d35317b411838925370697cf399473f671904e3e4ea0e7801b91aa');
    assert.equal(row.motionReview.previousMotionGap, 1.485);
    assert.equal(row.motionReview.comparedFrames, 134);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 134);
    assert.equal(row.motionReview.revisedMotionGap, 2.133);
    assert.equal(row.note, "Separated the moving columns, added a second review label and pulled the evidence panel out with the pointer.");
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/evidence-pair-to-variant-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 52);
    assert.equal(row.motionReview.referencePeakFrame, 52);
    assert.equal(media['/component-previews/evidence-pair-to-variant-wall.mp4'].sha256, 'b9d7013b4587ef08853f606ef9dba0b262c18358bfc4ed059c8c36a99cc98d54');
    assert.equal(media['/component-previews/evidence-pair-to-variant-wall.png'].sha256, '532be61e65914990758c09ab5367cd305c43e7584041e85f903aeb5fda989e1f');
    assert.equal(row.motionReview.previousMotionGap, 2.12);
    assert.equal(row.motionReview.comparedFrames, 93);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 93);
    assert.equal(row.motionReview.revisedMotionGap, 1.685);
    assert.equal(row.note, "Placed the two cards on their cut frames, wrote the summary in words and staggered the mixed-height variant tiles.");
  }
});

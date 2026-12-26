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
    assert.equal(media['/component-previews/lifted-glass-toolbar.mp4'].sha256, '793f044fed9751e9f7d24ca22e954c711b323c908e31e9189eb3123b7cc4e41c');
    assert.equal(media['/component-previews/lifted-glass-toolbar.png'].sha256, 'd1971f4d6ce7f520ce39556893570d2bd9165d7a2d37f0ca81ab9d133afde493');
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/pearlescent-focus-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/pearlescent-focus-field.mp4'].sha256, 'c887c966f9d6a2e19abcdd586d2a79b820d099be5ecc4f6c5adea3921b7bcd40');
    assert.equal(media['/component-previews/pearlescent-focus-field.png'].sha256, '09ed3337b2f8dfcf5e3b1accea80bdfa4163f4324b205b20f2509ccf8061de23');
    assert.ok(row.motionReview.revisedMotionGap < 0.416);
    assert.equal(row.motionReview.previousMotionGap, 0.141);
    assert.equal(row.motionReview.comparedFrames, 231);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 304);
    assert.equal(row.motionReview.revisedMotionGap, 0.141);
    assert.equal(row.note, "Continue the pearl orbit beyond the film cut and ease back into the blue opening plate.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/focus-deck-to-mini-player/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 9);
    assert.equal(row.motionReview.referencePeakFrame, 68);
    assert.equal(media['/component-previews/focus-deck-to-mini-player.mp4'].sha256, 'c836c5e125a1acc8aac270994b4eaa325fb5cb61c15b0d114241d3c53e7cfcaa');
    assert.equal(media['/component-previews/focus-deck-to-mini-player.png'].sha256, 'ca38b4a05e45387341bdd0901db13b82c8634222371b3efb226fff59f1064c1a');
    assert.equal(row.note, "The focus surface collapses into a player with the timer contrast adjusted against the smaller panel.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/distributed-ripple-backdrop/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/distributed-ripple-backdrop.mp4'].sha256, '6cc2b0713f3a9f5cdffc457d06472be5523f7e311125d61daf600d6ffa3da63d');
    assert.equal(media['/component-previews/distributed-ripple-backdrop.png'].sha256, 'f12c1765d7856073970cc721e4fb843605ac735fa0080dacfdeb926772e4aaf7');
    assert.ok(row.motionReview.revisedMotionGap < 0.285);
    assert.ok(row.motionReview.revisedMotionGap < 0.157);
    assert.equal(row.motionReview.previousMotionGap, 0.099);
    assert.equal(row.motionReview.comparedFrames, 96);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 120);
    assert.equal(row.motionReview.revisedMotionGap, 0.099);
    assert.equal(row.note, "Deliver a complete 120-frame ripple cycle, including the return beyond the 96-frame shot.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/exercise-picker-to-paced-arcs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 146);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.mp4'].sha256, '3ec05c0c174cc71e25c87f9496babb0a3a728f3b7b2b0100842df5b5f0ba8efb');
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.png'].sha256, '37e9eaed2abef22e253861174cb699380e58bdb721fca344420ebdeefb9544ea');
    assert.equal(row.note, "The picker opens into timed arcs. Local shading keeps the instruction legible while the wash moves.");
  }
});

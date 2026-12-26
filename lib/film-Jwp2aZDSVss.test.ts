import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('Jwp2aZDSVss keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['Jwp2aZDSVss'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'Jwp2aZDSVss');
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
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'preview' in r && r.preview === '/components/coedit-a-live-review-deck/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 29);
    assert.equal(row.motionReview.referencePeakFrame, 108);
    assert.equal(media['/component-previews/coedit-a-live-review-deck.mp4'].sha256, 'f15b87a1bd48c532bd0a709d6c84149b39d0951027d5c34a398ab605175c5b27');
    assert.equal(media['/component-previews/coedit-a-live-review-deck.png'].sha256, '2e2cc6ca7db455e74513c538c57ec90f92dd38d2f966c6ec982035cc786df6ca');
    assert.equal(row.note, "The cover, tracker and forecast move in order. Table selections and action labels adapt to the colors beneath them.");
  }
});

test('verified previews use the reviewed encodes and film timing for members-and-sources-to-shared-workspace', () => {
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/members-and-sources-to-shared-workspace/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 722);
    assert.equal(row.motionReview.referencePeakFrame, 316);
    assert.equal(media['/component-previews/members-and-sources-to-shared-workspace.mp4'].sha256, '30c938cedaf0e369970abed3f3b74b0638e6a43e0ccc348bd41714e842876cfd');
    assert.equal(media['/component-previews/members-and-sources-to-shared-workspace.png'].sha256, '7a68271422b5bc9169d6afbc3ed307fd68fad2328c4bf26729ea2d90172f69a2');
  }
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/mention-agent-to-assigned-comment-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 485);
    assert.equal(row.motionReview.referencePeakFrame, 137);
    assert.equal(media['/component-previews/mention-agent-to-assigned-comment-review.mp4'].sha256, 'bb727212850b7e133787dc8486267aad5f9cb1b37ab37dc18e7967e29fa3109c');
    assert.equal(media['/component-previews/mention-agent-to-assigned-comment-review.png'].sha256, '7d9bcabb48680593da9b4d4c6b076b846a606d063d0390f1021799c1b3f0bc2a');
  }
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/approved-deck-to-selected-chat/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 463);
    assert.equal(media['/component-previews/approved-deck-to-selected-chat.mp4'].sha256, '20a83615c6186afaeed42bf9778a6d6820082545df1c6b7894d1ff9704d872d4');
    assert.equal(media['/component-previews/approved-deck-to-selected-chat.png'].sha256, '0f986aa31ac637e2d7b46f0bb8a8070c7c934f23acbb4cb36bf9fadd4064be21');
  }
});

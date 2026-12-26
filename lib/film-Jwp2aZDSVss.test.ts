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
    assert.equal(media['/component-previews/coedit-a-live-review-deck.mp4'].sha256, 'dee69a7a0b6362c137cb134e009cb6801b46e04a27b9a3e3f0fc8efc69525ed2');
    assert.equal(media['/component-previews/coedit-a-live-review-deck.png'].sha256, '2e2cc6ca7db455e74513c538c57ec90f92dd38d2f966c6ec982035cc786df6ca');
    assert.equal(row.motionReview.previousMotionGap, 0.139);
    assert.equal(row.motionReview.comparedFrames, 857);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 857);
    assert.equal(row.motionReview.revisedMotionGap, 0.136);
    assert.equal(row.note, "Select, delete and retype the editable heading word. The caption moves below the title before the deck scrolls.");
  }
});

test('verified previews use the reviewed encodes and film timing for members-and-sources-to-shared-workspace', () => {
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/members-and-sources-to-shared-workspace/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 722);
    assert.equal(row.motionReview.referencePeakFrame, 316);
    assert.equal(media['/component-previews/members-and-sources-to-shared-workspace.mp4'].sha256, '0189a5969f93ed0449056cf40362a065a4f1adb5ffabfd8ef0cc270675bf9a88');
    assert.equal(media['/component-previews/members-and-sources-to-shared-workspace.png'].sha256, '6d0edc4999fe9dccaf66b5ccfe033736121d824d800d69801f7556499552f651');
    assert.equal(row.motionReview.previousMotionGap, 0.385);
    assert.equal(row.motionReview.comparedFrames, 959);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 959);
    assert.equal(row.motionReview.revisedMotionGap, 0.389);
    assert.equal(row.note, "Type the workspace name after the zoom. Source chips use their own titles, the picker has a selected tab and search row, and the created workspace shows cursor activity.");
  }
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/mention-agent-to-assigned-comment-review/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 485);
    assert.equal(row.motionReview.referencePeakFrame, 137);
    assert.equal(media['/component-previews/mention-agent-to-assigned-comment-review.mp4'].sha256, '8b2e684843ac2acadbf4efccf2ce5541c9ab5aee488d369b6d91b5caa1ec846f');
    assert.equal(media['/component-previews/mention-agent-to-assigned-comment-review.png'].sha256, '7d9bcabb48680593da9b4d4c6b076b846a606d063d0390f1021799c1b3f0bc2a');
    assert.equal(row.motionReview.previousMotionGap, 0.074);
    assert.equal(row.motionReview.comparedFrames, 486);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 486);
    assert.equal(row.motionReview.revisedMotionGap, 0.091);
    assert.equal(row.note, "Ease the prompt shrink, contrast the agent badge against the background and wrap the longer delegated request.");
  }
  {
    const row = reviews['Jwp2aZDSVss'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/approved-deck-to-selected-chat/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 463);
    assert.equal(media['/component-previews/approved-deck-to-selected-chat.mp4'].sha256, 'f4e11407b94a00e42cb9e125363b199f89777915605b009ec48d5d84e8bad10b');
    assert.equal(media['/component-previews/approved-deck-to-selected-chat.png'].sha256, '0f986aa31ac637e2d7b46f0bb8a8070c7c934f23acbb4cb36bf9fadd4064be21');
    assert.equal(row.motionReview.previousMotionGap, 0.171);
    assert.equal(row.motionReview.comparedFrames, 857);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 857);
    assert.equal(row.motionReview.revisedMotionGap, 0.163);
    assert.equal(row.note, "Keep the scheduling reply pending until the result cut. The sender and measured mention stay inside the chat window.");
  }
});

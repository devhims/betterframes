import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('XDYilxy1dn8 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['XDYilxy1dn8'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'XDYilxy1dn8');
  assert.equal(candidates.length, 6);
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
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'preview' in r && r.preview === '/components/hand-marked-lesson-headline/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/hand-marked-lesson-headline.mp4'].sha256, 'c990968d619e4b832ed541dfad9d7b1cdd896748aa4074f8ce4b99e2b05c48e6');
    assert.equal(media['/component-previews/hand-marked-lesson-headline.png'].sha256, 'cebffa45d826867b1d6236751fbf06107ff5c91ca6c9c33934986192f2b3e1f2');
    assert.ok(row.motionReview.revisedMotionGap < 0.13);
    assert.equal(row.motionReview.previousMotionGap, 0.091);
    assert.equal(row.motionReview.comparedFrames, 60);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 60);
    assert.equal(row.motionReview.revisedMotionGap, 0.076);
    assert.equal(row.note, "Added small diagram labels, thin colored ribs and more travel in the corner light.");
  }
});

test('verified previews use the reviewed encodes and film timing for tool-choice-to-opening-book', () => {
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/tool-choice-to-opening-book/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 6);
    assert.equal(media['/component-previews/tool-choice-to-opening-book.mp4'].sha256, '5163eb163b6b3d5276a491e868b306d4b7096f91c46c6533f683d70d6bf88f87');
    assert.equal(media['/component-previews/tool-choice-to-opening-book.png'].sha256, '2b935f72b2973864aaaa94b7f0e98b4017e6380876efe10924c407d114ddbd68');
    assert.equal(row.motionReview.previousMotionGap, 0.345);
    assert.equal(row.motionReview.comparedFrames, 99);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 99);
    assert.equal(row.motionReview.revisedMotionGap, 0.345);
    assert.equal(row.note, "Staggered the six menu rows, added icons and turned the closed book into an opening page.");
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/prismatic-study-margins/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 601);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/prismatic-study-margins.mp4'].sha256, '40b8a884ead40368a97e2f6fab163ccb8c19b41f2f377e026095b6924a673170');
    assert.equal(media['/component-previews/prismatic-study-margins.png'].sha256, 'dfa01e31ed816082c481b5f0b4373e37011c72d379175f9d5cbcc638d79ad7bd');
    assert.ok(row.motionReview.revisedMotionGap < 0.657);
    assert.ok(row.motionReview.revisedMotionGap < 0.654);
    assert.equal(row.motionReview.previousMotionGap, 0.647);
    assert.equal(row.motionReview.comparedFrames, 789);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 789);
    assert.equal(row.motionReview.revisedMotionGap, 0.639);
    assert.equal(row.note, "Broadened the lower left fan, drew its changing ribs and lifted the leaves over a dark replacement.");
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/worksheet-to-guided-calculation/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 271);
    assert.equal(row.motionReview.referencePeakFrame, 483);
    assert.equal(media['/component-previews/worksheet-to-guided-calculation.mp4'].sha256, '3f8b18361499ea7448e6360f1cc9dcae2a8b77701aa4f86bf547691f0e40cbec');
    assert.equal(media['/component-previews/worksheet-to-guided-calculation.png'].sha256, '2faa11c4f04995525245139d9c6dab9d4b28804e378c86f311fa5802f4251e24');
    assert.equal(row.motionReview.previousMotionGap, 0.452);
    assert.equal(row.motionReview.comparedFrames, 610);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 610);
    assert.equal(row.motionReview.revisedMotionGap, 0.526);
    assert.equal(row.note, "Held the same frame around the worksheet, carried the previous question into view and labeled both quantities.");
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/quiz-answer-to-teach-back/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 90);
    assert.equal(row.motionReview.referencePeakFrame, 98);
    assert.equal(media['/component-previews/quiz-answer-to-teach-back.mp4'].sha256, 'ec19ea5a35e50ad6608af9c35c4da12697f329fdad9bb8ba331fb3809e7b2b5e');
    assert.equal(media['/component-previews/quiz-answer-to-teach-back.png'].sha256, '54500df2f463b9886ec84cf850f922c590b9229717dcb4bb748b34d453f25cb6');
    assert.equal(row.motionReview.previousMotionGap, 0.489);
    assert.equal(row.motionReview.comparedFrames, 329);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 329);
    assert.equal(row.motionReview.revisedMotionGap, 0.529);
    assert.equal(row.note, "Locked the quiz panel, showed the selected answer by frame 99 and typed the question and replies.");
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/topic-to-personal-example/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 188);
    assert.equal(row.motionReview.referencePeakFrame, 125);
    assert.equal(media['/component-previews/topic-to-personal-example.mp4'].sha256, '6d0cb712e88611962772c6da37b51e0879ef0a690250f24041b241f7e391884e');
    assert.equal(media['/component-previews/topic-to-personal-example.png'].sha256, '6c9f97a403294702c100643e040b8504f65ec90286e973834341f48c271e2f9b');
    assert.equal(row.motionReview.previousMotionGap, 1.918);
    assert.equal(row.motionReview.comparedFrames, 390);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 390);
    assert.equal(row.motionReview.revisedMotionGap, 1.889);
    assert.equal(row.note, "Kept the panel still and moved the examples, supporting points and single question together on a continuous page.");
  }
});

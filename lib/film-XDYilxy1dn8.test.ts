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
    assert.equal(row.motionReview.componentPeakFrame, 59);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/hand-marked-lesson-headline.mp4'].sha256, 'ac551fa042388f790754ddba143b8005bd5246ad902b4ef153e9397464dd50b5');
    assert.equal(media['/component-previews/hand-marked-lesson-headline.png'].sha256, 'a8ed3938852766b4c5688aa3f694f4ea1f3ea74ec56dfbb406cff1a5ccff25e5');
  }
});

test('verified previews use the reviewed encodes and film timing for tool-choice-to-opening-book', () => {
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/tool-choice-to-opening-book/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 6);
    assert.equal(media['/component-previews/tool-choice-to-opening-book.mp4'].sha256, '46aafd690738560a1014db640d2f2fb98d120cae09a4fe05d550b24838ab342c');
    assert.equal(media['/component-previews/tool-choice-to-opening-book.png'].sha256, '7304899edcda902adc3692198403e15cd6664c3e097e0aa967c649ad0fa360c4');
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/prismatic-study-margins/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 61);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/prismatic-study-margins.mp4'].sha256, '98359f873d1c56e08118c43b734702d6ef431fc0eb39b6781b458e8629cba07c');
    assert.equal(media['/component-previews/prismatic-study-margins.png'].sha256, '0d7095e7c6526f2ed47d9ded48adc82fdabea1762a13b8e7e8a039292a768fd3');
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/worksheet-to-guided-calculation/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 184);
    assert.equal(row.motionReview.referencePeakFrame, 483);
    assert.equal(media['/component-previews/worksheet-to-guided-calculation.mp4'].sha256, 'b6edf57636f9ead32f10f49653637d665d510bbb3e3e986aafbeb1f9b1f9a3d7');
    assert.equal(media['/component-previews/worksheet-to-guided-calculation.png'].sha256, '8799d20c35fcddfab3f366cf346462b966f0f4036a0bad5e09e7936c036961dd');
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/quiz-answer-to-teach-back/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 103);
    assert.equal(row.motionReview.referencePeakFrame, 98);
    assert.equal(media['/component-previews/quiz-answer-to-teach-back.mp4'].sha256, 'f69f158fc4f42645bbd721fded5be5253966e0bf6e137bb5d0f3b569e7fc8854');
    assert.equal(media['/component-previews/quiz-answer-to-teach-back.png'].sha256, '3e2f011ad6e939884bd1176452718fb648ef3c4766e3db15e7d010f90ee06392');
  }
  {
    const row = reviews['XDYilxy1dn8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/topic-to-personal-example/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 124);
    assert.equal(row.motionReview.referencePeakFrame, 125);
    assert.equal(media['/component-previews/topic-to-personal-example.mp4'].sha256, '72be56c2a266678c328c8cf11c1fab292dd8af573282ab451fc070a9a2ba2ca8');
    assert.equal(media['/component-previews/topic-to-personal-example.png'].sha256, 'b304ab8e47078eae7f216e104ef2cbf28e1b7e0a111a77358a7595602d8fae46');
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('bkC265GDMKw keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['bkC265GDMKw'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'bkC265GDMKw');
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

test('verified previews use the reviewed encodes and film timing for daylight-two-color-haze', () => {
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/daylight-two-color-haze/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 50);
    assert.equal(media['/component-previews/daylight-two-color-haze.mp4'].sha256, '3a2f0e3992c2f088880a15ca7fdf7d51885653cf9ecafa0131d975290c341ee3');
    assert.equal(media['/component-previews/daylight-two-color-haze.png'].sha256, '0ff77cd5de6a896cc4f564da0077000b7e51277f5e4fc6f1a68349a210112ab0');
    assert.ok(row.motionReview.revisedMotionGap < 2.767);
    assert.ok(row.motionReview.revisedMotionGap < 2.633);
    assert.equal(row.motionReview.previousMotionGap, 2.609);
    assert.equal(row.motionReview.comparedFrames, 195);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 388);
    assert.equal(row.motionReview.revisedMotionGap, 2.609);
    assert.equal(row.note, "Complete the full 388-frame light path after the 195-frame shot, with independent warm and cool pools.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/split-photo-word-to-pill/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 2);
    assert.equal(media['/component-previews/split-photo-word-to-pill.mp4'].sha256, '884152afda1b7c28ce3964590a0be7a3f058925d983114a5ee478e4825041eea');
    assert.equal(media['/component-previews/split-photo-word-to-pill.png'].sha256, 'd675882af703e43bac59824d02cf996cf17199e8cf36d6693b5abdec2156ee4d');
    assert.equal(row.note, "The divided photo closes into the word pill. Each word retains local contrast through the staggered color change.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/stopped-tracks-to-continuing-line/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 32);
    assert.equal(row.motionReview.referencePeakFrame, 32);
    assert.equal(media['/component-previews/stopped-tracks-to-continuing-line.mp4'].sha256, '5c714f860cdc5494bbaec5b1be22d7ffb2689eae66f1fea7b7c6da999feeb0d0');
    assert.equal(media['/component-previews/stopped-tracks-to-continuing-line.png'].sha256, 'debed956bb8f7890836568517e087379de6884d51b71569d68189fe13d7573ac');
    assert.ok(row.motionReview.revisedMotionGap < 0.82);
    assert.equal(row.note, "The camera tracks the converging lines. The stop flares at frame 32, then the blue line carries the closing phrase across the frame.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/approval-button-to-sent-phrase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 38);
    assert.equal(row.motionReview.referencePeakFrame, 38);
    assert.equal(media['/component-previews/approval-button-to-sent-phrase.mp4'].sha256, '22670e137a546818dc33fcc18a235e9a58c869dfe28a936f0b1fe1ee6a562eda');
    assert.equal(media['/component-previews/approval-button-to-sent-phrase.png'].sha256, 'e1331a8be56a2f6634ccda1cdbf4ab2146f884953f2bfd9d930d53912dc452b4');
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/meeting-context-to-executed-task/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 19);
    assert.equal(row.motionReview.referencePeakFrame, 19);
    assert.equal(media['/component-previews/meeting-context-to-executed-task.mp4'].sha256, '0df760c653e80bb26df13dd3edf20ce186a572dee71651e5eed86e8df9399b6c');
    assert.equal(media['/component-previews/meeting-context-to-executed-task.png'].sha256, 'aa3377faf6f8cba16718feac10e8375ed9ccade787c21d726dd7a721a948f82f');
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/enabled-sources-to-briefing-answer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 73);
    assert.equal(row.motionReview.referencePeakFrame, 73);
    assert.equal(media['/component-previews/enabled-sources-to-briefing-answer.mp4'].sha256, '9ea9c31e90890fc15bd47daf9d1e5053992030f98ce3a0bfc7afa186c63411bf');
    assert.equal(media['/component-previews/enabled-sources-to-briefing-answer.png'].sha256, '79ff640138bd90f563bd3d6bf3fe4c47c5ed9a061f0f5619547602c3534ae8bb');
  }
});

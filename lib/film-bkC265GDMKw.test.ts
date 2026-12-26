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
    assert.equal(media['/component-previews/daylight-two-color-haze.mp4'].sha256, '22d5c156e115d00bbb62f2284b666d33ebcf06ac5a56642da8416bf52e4896a5');
    assert.equal(media['/component-previews/daylight-two-color-haze.png'].sha256, 'ca8710cacde514bb6b589363f3e2eae0154c9d91dd57fc0da19f078d5e8c5e8c');
    assert.ok(row.motionReview.revisedMotionGap < 2.767);
    assert.ok(row.motionReview.revisedMotionGap < 2.633);
    assert.equal(row.motionReview.previousMotionGap, 2.609);
    assert.equal(row.motionReview.comparedFrames, 195);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 388);
    assert.equal(row.motionReview.revisedMotionGap, 2.576);
    assert.equal(row.note, "Soft colour spill surrounds the brighter middle interval. The extension brings the field back to its opening state.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/split-photo-word-to-pill/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 2);
    assert.equal(media['/component-previews/split-photo-word-to-pill.mp4'].sha256, 'a9b91fb53c31f905b80ab73f6a766d092bc919f81ebe863f9d9e708e13bb701f');
    assert.equal(media['/component-previews/split-photo-word-to-pill.png'].sha256, '3d80c7700194c49ab722b6acc8623753ff4e5e2d3be9224d7d9dff115deaeb75');
    assert.equal(row.motionReview.previousMotionGap, 2.504);
    assert.equal(row.motionReview.comparedFrames, 50);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 50);
    assert.equal(row.motionReview.revisedMotionGap, 1.594);
    assert.equal(row.note, "The word halves keep space between them while the image closes into a gradient pill.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/stopped-tracks-to-continuing-line/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 10);
    assert.equal(row.motionReview.referencePeakFrame, 32);
    assert.equal(media['/component-previews/stopped-tracks-to-continuing-line.mp4'].sha256, '2bc01c48ec65ac0719648aa47473002a287e3e9313c8c482e4cedce3d2c27330');
    assert.equal(media['/component-previews/stopped-tracks-to-continuing-line.png'].sha256, '6049ddc9075119ac6e67edf104eacf82f29b857667ea1d214b2441f816b32a05');
    assert.ok(row.motionReview.revisedMotionGap < 0.82);
    assert.equal(row.motionReview.previousMotionGap, 0.435);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 0.614);
    assert.equal(row.note, "The stopped lines retreat and the moving tip continues. Letter-shaped glow follows the closing line.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/approval-button-to-sent-phrase/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 38);
    assert.equal(row.motionReview.referencePeakFrame, 38);
    assert.equal(media['/component-previews/approval-button-to-sent-phrase.mp4'].sha256, '63649a5407b1bbbcda785d1fbded8fd7a802701cc3626b9756df5663304ba0c0');
    assert.equal(media['/component-previews/approval-button-to-sent-phrase.png'].sha256, 'e1331a8be56a2f6634ccda1cdbf4ab2146f884953f2bfd9d930d53912dc452b4');
    assert.equal(row.motionReview.previousMotionGap, 0.424);
    assert.equal(row.motionReview.comparedFrames, 99);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 99);
    assert.equal(row.motionReview.revisedMotionGap, 0.379);
    assert.equal(row.note, "The message card fits the typed line and slides left. The approval resolves to a glowing result.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/meeting-context-to-executed-task/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 19);
    assert.equal(row.motionReview.referencePeakFrame, 19);
    assert.equal(media['/component-previews/meeting-context-to-executed-task.mp4'].sha256, '297e3c5bd0b3a3aef1a77a461c7b61923575597e26c22ded8283b8d38c3e8b50');
    assert.equal(media['/component-previews/meeting-context-to-executed-task.png'].sha256, '30fa30b6e691e3bdd48a4c5cdce56bc1666b300c56eb3c12d72bda6c20f640c6');
    assert.equal(row.motionReview.previousMotionGap, 0.714);
    assert.equal(row.motionReview.comparedFrames, 166);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 166);
    assert.equal(row.motionReview.revisedMotionGap, 0.549);
    assert.equal(row.note, "Look for the meeting tag and the checked task at frame 93. The card slides before the outcome.");
  }
  {
    const row = reviews['bkC265GDMKw'].segments.find(r => 'preview' in r && r.preview === '/components/enabled-sources-to-briefing-answer/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 73);
    assert.equal(row.motionReview.referencePeakFrame, 73);
    assert.equal(media['/component-previews/enabled-sources-to-briefing-answer.mp4'].sha256, 'c1a46e42de993edf04ea776efbec54342f3ba5be4fb7f99d3d96495786f0e192');
    assert.equal(media['/component-previews/enabled-sources-to-briefing-answer.png'].sha256, '79ff640138bd90f563bd3d6bf3fe4c47c5ed9a061f0f5619547602c3534ae8bb');
    assert.equal(row.motionReview.previousMotionGap, 1.074);
    assert.equal(row.motionReview.comparedFrames, 154);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 154);
    assert.equal(row.motionReview.revisedMotionGap, 1.035);
    assert.equal(row.note, "The source list settles before the zoom. Individual ticks grow into outlined checkboxes.");
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('UAmKyyZ-b9E keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['UAmKyyZ-b9E'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'UAmKyyZ-b9E');
  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/source-files-to-artifact-shelf/' && m.revisedMotionGap === 2.134));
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
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'preview' in r && r.preview === '/components/clarification-row-to-choice-card/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 56);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/clarification-row-to-choice-card.mp4'].sha256, '60828af3a7428e41141ce8ccb9391d1d1b5513b38b61e8d09f9c40ed337d8a93');
    assert.equal(media['/component-previews/clarification-row-to-choice-card.png'].sha256, '5ccec6189509601ffe00b83361d55bec65db70dbe1c80b0ef3ba336a21956a38');
    assert.equal(row.motionReview.previousMotionGap, 0.08);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 0.171);
    assert.equal(row.note, "Made the hover follow the pointer through the expanding choices, including a different selected answer.");
  }
});

test('verified previews use the reviewed encodes and film timing for task-tile-to-folder-brief', () => {
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/task-tile-to-folder-brief/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 184);
    assert.equal(row.motionReview.referencePeakFrame, 149);
    assert.equal(media['/component-previews/task-tile-to-folder-brief.mp4'].sha256, 'a83eef66284afe42fc8399ad39a1c4b3ad6d3debe2e008607580b913a60e3f87');
    assert.equal(media['/component-previews/task-tile-to-folder-brief.png'].sha256, 'e985df17f52ef8b20894e19f3f89764d12995bdec7a5e089c927fc98ebc6256b');
    assert.equal(row.motionReview.previousMotionGap, 1.516);
    assert.equal(row.motionReview.comparedFrames, 272);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 272);
    assert.equal(row.motionReview.revisedMotionGap, 1.523);
    assert.equal(row.note, "Kept the brief and selected folder inside the frame as the camera follows the pointer to submit.");
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/amend-a-running-checklist/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 324);
    assert.equal(row.motionReview.referencePeakFrame, 359);
    assert.equal(media['/component-previews/amend-a-running-checklist.mp4'].sha256, 'ef0086b9bdf1fef8f1faafdaf527705b34be887ad0609775d8d357fcf1b14f98');
    assert.equal(media['/component-previews/amend-a-running-checklist.png'].sha256, '0fb29b93168651406ed450b10669a943c7d82e8b5b151b4fb6e7d9727ccb5032');
    assert.ok(row.motionReview.revisedMotionGap < 0.611);
    assert.equal(row.motionReview.previousMotionGap, 0.384);
    assert.equal(row.motionReview.comparedFrames, 360);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 360);
    assert.equal(row.motionReview.revisedMotionGap, 0.41);
    assert.equal(row.note, "Adjusted the first typed message and the arrival of the follow-up requests. The reply wraps using the measured text width.");
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/source-files-to-artifact-shelf/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 148);
    assert.equal(row.motionReview.referencePeakFrame, 147);
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.mp4'].sha256, 'aa2caa8a4dbbbc9b79dd57c6751e4cb6644e2e84f3519a652b915a56ca237821');
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.png'].sha256, 'd07225e3e92c0e5705cf5071d2bff4da570c6163b33f25a008f9770fd4a68090');
    assert.equal(row.motionReview.previousMotionGap, 1.362);
    assert.equal(row.motionReview.comparedFrames, 240);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 240);
    assert.equal(row.motionReview.revisedMotionGap, 2.134);
    assert.equal(row.note, "Moved the camera toward the document and enlarged its statistic cards.");
  }
});

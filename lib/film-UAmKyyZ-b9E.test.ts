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
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'preview' in r && r.preview === '/components/clarification-row-to-choice-card/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 56);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/clarification-row-to-choice-card.mp4'].sha256, '4020c76b85edcf3d597c6edf9c06e60ca248e568285374fc64625a515bb3427c');
    assert.equal(media['/component-previews/clarification-row-to-choice-card.png'].sha256, '7792d43a362ed2af6456dc59c32d7c58e313a23ec8b06929ca07954c87401658');
    assert.ok(row.motionReview.revisedMotionGap < 0.171);
    assert.equal(row.motionReview.previousMotionGap, 0.19);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 0.107);
    assert.equal(row.note, "Drove each highlight from the pointer as it crosses the row boundaries.");
  }
});

test('verified previews use the reviewed encodes and film timing for task-tile-to-folder-brief', () => {
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/task-tile-to-folder-brief/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 147);
    assert.equal(row.motionReview.referencePeakFrame, 149);
    assert.equal(media['/component-previews/task-tile-to-folder-brief.mp4'].sha256, '52dfd6e790d266c735f0ff662785042e8583a88ca9f85b1f15325c496815a78d');
    assert.equal(media['/component-previews/task-tile-to-folder-brief.png'].sha256, '17c079f613f12f55b55e865be306870fb40dce2ad75cbde3a29ec4f191dc60fa');
    assert.ok(row.motionReview.revisedMotionGap < 1.523);
    assert.equal(row.motionReview.previousMotionGap, 1.377);
    assert.equal(row.motionReview.comparedFrames, 272);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 272);
    assert.equal(row.motionReview.revisedMotionGap, 1.256);
    assert.equal(row.note, "Held the task tiles behind the folder chooser until the move into the brief.");
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/amend-a-running-checklist/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 325);
    assert.equal(row.motionReview.referencePeakFrame, 359);
    assert.equal(media['/component-previews/amend-a-running-checklist.mp4'].sha256, '67bbb2e39c3e9dbf79cc3d840bd5804eae2c4b460457215474cbcbbbb945567d');
    assert.equal(media['/component-previews/amend-a-running-checklist.png'].sha256, '0fb29b93168651406ed450b10669a943c7d82e8b5b151b4fb6e7d9727ccb5032');
    assert.ok(row.motionReview.revisedMotionGap < 0.611);
    assert.equal(row.motionReview.previousMotionGap, 0.373);
    assert.equal(row.motionReview.comparedFrames, 360);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 360);
    assert.equal(row.motionReview.revisedMotionGap, 0.373);
    assert.equal(row.note, "Deepened the panel shadow and delayed renumbering until each insertion lands.");
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/source-files-to-artifact-shelf/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 147);
    assert.equal(row.motionReview.referencePeakFrame, 147);
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.mp4'].sha256, 'f7f8aceb7ac7cb8a282551c9d272ce02061e47fed61a5abd8b31f89757381270');
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.png'].sha256, '6e262d3b7732d1ace059a0b2cf1a036986a8048e0dc43bfed33343dd3d852f74');
    assert.equal(row.motionReview.previousMotionGap, 1.74);
    assert.equal(row.motionReview.comparedFrames, 240);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 240);
    assert.equal(row.motionReview.revisedMotionGap, 1.668);
    assert.equal(row.note, "Moved the file list up with arriving rows before revealing the shelf.");
  }
});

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
    assert.equal(media['/component-previews/clarification-row-to-choice-card.mp4'].sha256, '6954f3cd5ebeca95cae9e3f4e4342f017790316123a2e3371a3a4dfdbc60fa2d');
    assert.equal(media['/component-previews/clarification-row-to-choice-card.png'].sha256, '1f66b24326c64e8f1f0a258395c424d7a43ab3958af5bdc2dffa8710c4862675');
    assert.equal(row.note, "The clarification expands into a choice panel with keyboard numbers legible on the pale keys.");
  }
});

test('verified previews use the reviewed encodes and film timing for task-tile-to-folder-brief', () => {
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/task-tile-to-folder-brief/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 184);
    assert.equal(row.motionReview.referencePeakFrame, 149);
    assert.equal(media['/component-previews/task-tile-to-folder-brief.mp4'].sha256, '2de000f7332ceefb57bd80a9b333107805df752826ef79fedc83e25341665845');
    assert.equal(media['/component-previews/task-tile-to-folder-brief.png'].sha256, 'ce3cfd7f724897b4bfd4c46ae020894eac5d06ceb9cdbd1d85171748cc4eed37');
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/amend-a-running-checklist/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 324);
    assert.equal(row.motionReview.referencePeakFrame, 359);
    assert.equal(media['/component-previews/amend-a-running-checklist.mp4'].sha256, '7fd84212c13205da3e312bcbaba02c2c1b8fdea2d305764cda053c60f23a6e8b');
    assert.equal(media['/component-previews/amend-a-running-checklist.png'].sha256, '0fb29b93168651406ed450b10669a943c7d82e8b5b151b4fb6e7d9727ccb5032');
    assert.ok(row.motionReview.revisedMotionGap < 0.611);
    assert.equal(row.note, "The third request arrives at frame 225 while the activity indicator turns. The list closes in on the added tasks at frames 322 and 326. The existing task remains in the list.");
  }
  {
    const row = reviews['UAmKyyZ-b9E'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/source-files-to-artifact-shelf/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 148);
    assert.equal(row.motionReview.referencePeakFrame, 147);
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.mp4'].sha256, '6dc9091769f537f2a992a188e6649298c4769297463842bedb69e9bd83d950b9');
    assert.equal(media['/component-previews/source-files-to-artifact-shelf.png'].sha256, '185ddf3c7275c53114f4763772235eb04203aeed39fed609520811b1cdabc1cc');
  }
});

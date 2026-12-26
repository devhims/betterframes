import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('_NdM9YzpmQc keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['_NdM9YzpmQc'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '_NdM9YzpmQc');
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

test('verified previews use the reviewed encodes and film timing for two-pin-photo-relight', () => {
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/two-pin-photo-relight/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 23);
    assert.equal(media['/component-previews/two-pin-photo-relight.mp4'].sha256, '289c473187d83d9830384201f90218daeb7f06c192f156b6fc410168dbe78618');
    assert.equal(media['/component-previews/two-pin-photo-relight.png'].sha256, '616e8400c314c98db831d3a11acc53f1b254336d7134df2bb77f191de2260e89');
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/scrubbed-photo-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 139);
    assert.equal(row.motionReview.referencePeakFrame, 140);
    assert.equal(media['/component-previews/scrubbed-photo-comparison.mp4'].sha256, '3bf10a74db88245e760445ce316e623a05de22d6a4816c45e0cc27b48562150b');
    assert.equal(media['/component-previews/scrubbed-photo-comparison.png'].sha256, '992d3d72444921c40c329aba16796e5f93f88b5649445161ffaaaa512d0d32be');
    assert.equal(row.note, "The camera pulls back before the divider crosses. The handle adapts to its accent color. Supply wide photos to avoid extending the sides.");
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-restyle-strength/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 191);
    assert.equal(row.motionReview.referencePeakFrame, 192);
    assert.equal(media['/component-previews/prompt-to-restyle-strength.mp4'].sha256, '793f34257e1437c67f95f325c34c806952f9ec6282629c0ba95d5a62ea5c8011');
    assert.equal(media['/component-previews/prompt-to-restyle-strength.png'].sha256, '06958d6f59311d4d1f6135d3fee2f9ff9ff65f3be24cbfcc958d52432860b76e');
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/brush-away-related-elements/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 95);
    assert.equal(row.motionReview.referencePeakFrame, 95);
    assert.equal(media['/component-previews/brush-away-related-elements.mp4'].sha256, 'c4b230e9fbc7e379c41308060ad9391bf88dbf9059812a8b824f605d89a29d7c');
    assert.equal(media['/component-previews/brush-away-related-elements.png'].sha256, '14b0f2323753b2139113b7aeff15f6049c80c5b335a00429749c6fd32246e60b');
  }
  {
    const row = reviews['_NdM9YzpmQc'].segments.find(r => 'preview' in r && r.preview === '/components/assisted-edit-to-layer-stack/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 3);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/assisted-edit-to-layer-stack.mp4'].sha256, '8a1175c97e5fc6b29019ef293f13cfb33fdf59138c0ec10b11a1a24761532c74');
    assert.equal(media['/component-previews/assisted-edit-to-layer-stack.png'].sha256, '3d3c084e9961729e9b4744545b8fe844442b2dffc90dcff00e6b7bcccb2ac3c5');
  }
});

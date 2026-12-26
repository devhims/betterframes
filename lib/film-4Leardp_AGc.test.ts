import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('4Leardp_AGc keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['4Leardp_AGc'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '4Leardp_AGc');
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

test('verified previews use the reviewed encodes and film timing for phrase-fragments-to-word', () => {
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/phrase-fragments-to-word/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 120);
    assert.equal(row.motionReview.referencePeakFrame, 120);
    assert.equal(media['/component-previews/phrase-fragments-to-word.mp4'].sha256, '542551964f18ffa50420dff27c4804f9b9c0bef863a641cec1a44152f139fee0');
    assert.equal(media['/component-previews/phrase-fragments-to-word.png'].sha256, '724ad25185c59fc4a31407a79b05b7a0cde00839514f084ee14d3543d4aaf0e8');
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/selection-length-rail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/selection-length-rail.mp4'].sha256, '538ff5b076118a54449b66e73033c3c589a3763b5c9de8fc2233e24cf22b87aa');
    assert.equal(media['/component-previews/selection-length-rail.png'].sha256, '4826ae2bf058f1a8d8274ec5898787a98f7cffdc181a0575ee327d9f36360dd8');
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/suggestion-tool-to-note/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 78);
    assert.equal(row.motionReview.referencePeakFrame, 78);
    assert.equal(media['/component-previews/suggestion-tool-to-note.mp4'].sha256, 'e37b4bdd97627d432fb38f32a13af3683c5e39de145daca693e9dcf49055241b');
    assert.equal(media['/component-previews/suggestion-tool-to-note.png'].sha256, '81ff02cf54db321fc5bdbe116c0d2acfeb8a4b838b3d3c6d668d236781ae7671');
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/preview-toggle-to-catalog-detail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 137);
    assert.equal(row.motionReview.referencePeakFrame, 137);
    assert.equal(media['/component-previews/preview-toggle-to-catalog-detail.mp4'].sha256, '430f83e372cafc3ee14cb1866fc6a1d81700ea596c6ea6f53b29f852ba18eb37');
    assert.equal(media['/component-previews/preview-toggle-to-catalog-detail.png'].sha256, '67932cf35d7015cdbd73a266e37cfe02bd3d3068c879c6ed9be02b448b0a4cfb');
    assert.equal(row.note, "The toggle travels into the catalog view with separate contrast for each tab on its local surface.");
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/mode-chip-to-workspace/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 94);
    assert.equal(row.motionReview.referencePeakFrame, 96);
    assert.equal(media['/component-previews/mode-chip-to-workspace.mp4'].sha256, '446b0ee4da503ee3aa862228fdffdbc7cd2061467da5fd47191bea69f2a5b390');
    assert.equal(media['/component-previews/mode-chip-to-workspace.png'].sha256, '3b6e3302ea88663163b7fa73866e8ebd9814ace63f41b4143b39a5422eff04ed');
    assert.equal(row.note, "The glowing mode chip opens into the workspace. The star responds to the selected chip color.");
  }
});

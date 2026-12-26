import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('EOxxULOG8SI keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['EOxxULOG8SI'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'EOxxULOG8SI');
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

test('verified previews use the reviewed encodes and film timing for chromatic-edge-wave', () => {
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chromatic-edge-wave/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 87);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/chromatic-edge-wave.mp4'].sha256, 'd8e953cf6ce17a2cf60ceeb2506a4e32601843b183dbf28827f2a23f1ea9b106');
    assert.equal(media['/component-previews/chromatic-edge-wave.png'].sha256, 'ca4e365054316a635ff8552accf0958a23978372154192fd692a0d69cefae757');
    assert.equal(row.motionReview.previousMotionGap, 3.583);
    assert.equal(row.motionReview.comparedFrames, 121);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 157);
    assert.equal(row.motionReview.revisedMotionGap, 2.6);
    assert.equal(row.note, "Light travels from the upper left around a clear center, then sweeps into the lower right. The warm corner stays lit through the film cut at frame 120 and eases back to black over 36 additional frames.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/trading-day-dashboard-assembly/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 58);
    assert.equal(row.motionReview.referencePeakFrame, 58);
    assert.equal(media['/component-previews/trading-day-dashboard-assembly.mp4'].sha256, '4d6af5035d293954bf6e2140f4d5ddb25dba7680a1eae00d3ec478bb1f45eae2');
    assert.equal(media['/component-previews/trading-day-dashboard-assembly.png'].sha256, '0b44f315502cfb39735ff5a3b45fccc5dd0250572e76c86fd533a3c6acb1a47d');
    assert.equal(row.motionReview.previousMotionGap, 1.811);
    assert.equal(row.motionReview.comparedFrames, 127);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 127);
    assert.equal(row.motionReview.revisedMotionGap, 2.86);
    assert.equal(row.note, "Drifted the loose cards, extended the count through assembly and added summary values and a product strip.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/rotating-channel-placements/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 87);
    assert.equal(media['/component-previews/rotating-channel-placements.mp4'].sha256, '27471cdf33625702723b22406d99a89e2c0faccea47357c99329cf166a3be62b');
    assert.equal(media['/component-previews/rotating-channel-placements.png'].sha256, '952c78100577445e5e2d9fde00e2d010ee4410e6fa7a1723131929d97e304c7a');
    assert.equal(row.motionReview.previousMotionGap, 2.873);
    assert.equal(row.motionReview.comparedFrames, 88);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 88);
    assert.equal(row.motionReview.revisedMotionGap, 2.147);
    assert.equal(row.note, "Kept phones overlapping during the two swaps and added a broad rising arc behind them.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/local-listing-rank-change/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 97);
    assert.equal(row.motionReview.referencePeakFrame, 158);
    assert.equal(media['/component-previews/local-listing-rank-change.mp4'].sha256, '01e79c84e8b32c178f09cfa80fa4583974e99760de3df35f93e7779d27613bc3');
    assert.equal(media['/component-previews/local-listing-rank-change.png'].sha256, '2edbfefc40767983db0a0b99389dfe8a142cf13fc316b7e91a1e7c766c16731c');
    assert.equal(row.motionReview.previousMotionGap, 2.512);
    assert.equal(row.motionReview.comparedFrames, 159);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 159);
    assert.equal(row.motionReview.revisedMotionGap, 2.56);
    assert.equal(row.note, "Tilted the moving list and lifted the selected result above the reordering rows with a border, rating and action.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/same-hour-across-two-days/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 30);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/same-hour-across-two-days.mp4'].sha256, '55bbc3514cba18753ae34a0c057cab0b740c9e28990647264fcd37d041732c4b');
    assert.equal(media['/component-previews/same-hour-across-two-days.png'].sha256, 'fbb15bd31156df35542f3a8ac3eeda9399239bb3ec94d818debb3937b2d0e52b');
    assert.equal(row.motionReview.previousMotionGap, 3.636);
    assert.equal(row.motionReview.comparedFrames, 76);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 76);
    assert.equal(row.motionReview.revisedMotionGap, 3.614);
    assert.equal(row.note, "Sped up the opening, pulled back during the second day and kept the hour labels and outer bars in view.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/story-ads-to-handset-trio/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 50);
    assert.equal(row.motionReview.referencePeakFrame, 50);
    assert.equal(media['/component-previews/story-ads-to-handset-trio.mp4'].sha256, '9be5d7fa8ddc31a75dd1fb560aa07d4def272d18da26783bc796c809a9bb5bb9');
    assert.equal(media['/component-previews/story-ads-to-handset-trio.png'].sha256, 'b613000d2e932c701fe45a08fb863b7e8c9f03a446f99f00773e53bcd401ebaa');
    assert.equal(row.motionReview.previousMotionGap, 4.068);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 3.637);
    assert.equal(row.note, "Added light along the developing cards, kept the center phone in frame at the cut and angled the side phones.");
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('bXG-bS0PpJY keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['bXG-bS0PpJY'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'bXG-bS0PpJY');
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
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'preview' in r && r.preview === '/components/phrase-with-moving-audio-envelope/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 11);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/phrase-with-moving-audio-envelope.mp4'].sha256, '17435cbb1c19e23c588b1e5d566cbd8b88e6736a06e5148bdc83a065bd75c349');
    assert.equal(media['/component-previews/phrase-with-moving-audio-envelope.png'].sha256, '9a26c2f400202a812ef79d0fe4e19e38a545d8e9472c72697ba63de8ee798a3f');
  }
});

test('verified previews use the reviewed encodes and film timing for product-name-reel-and-preview', () => {
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/product-name-reel-and-preview/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 60);
    assert.equal(row.motionReview.referencePeakFrame, 43);
    assert.equal(media['/component-previews/product-name-reel-and-preview.mp4'].sha256, '74895f61818e32d6aef29330ff6a34560181b3621dd834a54a93bf72f2817536');
    assert.equal(media['/component-previews/product-name-reel-and-preview.png'].sha256, '03e76b42881c6ec07f83d3c294c44222342cc56bb695313692e92ede2b0e7f7d');
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/release-cards-gather-into-cart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 65);
    assert.equal(row.motionReview.referencePeakFrame, 65);
    assert.equal(media['/component-previews/release-cards-gather-into-cart.mp4'].sha256, 'b45194707f9528bd9bc407cec682af790147026ec6d568657710d85d13e1bc14');
    assert.equal(media['/component-previews/release-cards-gather-into-cart.png'].sha256, 'a38461a016081c7d6183a3f27a4b17b85d2976417b87166f55e560840463b924');
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/completed-periods-to-reward-voucher/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 109);
    assert.equal(row.motionReview.referencePeakFrame, 109);
    assert.equal(media['/component-previews/completed-periods-to-reward-voucher.mp4'].sha256, '355bd4989b82a7fddf39535ff967c85cf9473cfee310b75447c4274571e13b92');
    assert.equal(media['/component-previews/completed-periods-to-reward-voucher.png'].sha256, 'd9b9e7f0f1decc383410df693e6cbbacda789410e6d5b08d6f0ba9393fc4fbfa');
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fixed-voucher-over-scrolling-catalog/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 2);
    assert.equal(media['/component-previews/fixed-voucher-over-scrolling-catalog.mp4'].sha256, '95b78773078ddbf01d3ba9191acb7d5433b4fc9e99e3e59f459a0979abc51602');
    assert.equal(media['/component-previews/fixed-voucher-over-scrolling-catalog.png'].sha256, '3a4ece4d6a58725ba602c7fdfc34650b9548b204852b53d5a5ede8671ea589b8');
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/tool-purchase-pause-and-credit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 135);
    assert.equal(row.motionReview.referencePeakFrame, 135);
    assert.equal(media['/component-previews/tool-purchase-pause-and-credit.mp4'].sha256, '0e1ef8eff540a9be07b91654e62d9d729b0f76d21db63e59f7e24371378c0940');
    assert.equal(media['/component-previews/tool-purchase-pause-and-credit.png'].sha256, '55ce6184e5300cc65e2886dfa391eaa6a22362b475685e20a4916713d5a5f5f1');
  }
});
